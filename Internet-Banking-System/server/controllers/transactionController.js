const { validationResult } = require("express-validator");
const User = require("../models/User");
const Transaction = require("../models/Transaction");
const Notification = require("../models/Notification");

// @route  POST /api/transactions/deposit
// @access Private
const deposit = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { amount } = req.body;
    const user = await User.findById(req.user._id);

    user.balance += Number(amount);
    await user.save();

    const transaction = await Transaction.create({
      receiver: user._id,
      receiverAccountNumber: user.accountNumber,
      amount,
      transactionType: "deposit",
      status: "success",
    });

    await Notification.create({
      userId: user._id,
      title: "Deposit Successful",
      message: `₹${amount} was deposited to your account. New balance: ₹${user.balance}.`,
    });

    res.status(200).json({
      message: "Deposit successful",
      balance: user.balance,
      transaction,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @route  POST /api/transactions/withdraw
// @access Private
const withdraw = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { amount } = req.body;
    const user = await User.findById(req.user._id);

    if (user.balance < amount) {
      return res.status(400).json({ message: "Insufficient balance" });
    }

    user.balance -= Number(amount);
    await user.save();

    const transaction = await Transaction.create({
      sender: user._id,
      senderAccountNumber: user.accountNumber,
      amount,
      transactionType: "withdraw",
      status: "success",
    });

    await Notification.create({
      userId: user._id,
      title: "Withdrawal Successful",
      message: `₹${amount} was withdrawn from your account. New balance: ₹${user.balance}.`,
    });

    res.status(200).json({
      message: "Withdrawal successful",
      balance: user.balance,
      transaction,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @route  POST /api/transactions/transfer
// @access Private
const transfer = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { receiverAccountNumber, amount } = req.body;

    const sender = await User.findById(req.user._id);
    const receiver = await User.findOne({ accountNumber: receiverAccountNumber });

    if (!receiver) {
      return res.status(404).json({ message: "Receiver account does not exist" });
    }

    if (sender.accountNumber === receiver.accountNumber) {
      return res.status(400).json({ message: "Sender and receiver cannot be the same account" });
    }

    if (sender.balance < amount) {
      return res.status(400).json({ message: "Insufficient balance" });
    }

    sender.balance -= Number(amount);
    receiver.balance += Number(amount);

    await sender.save();
    await receiver.save();

    const transaction = await Transaction.create({
      sender: sender._id,
      receiver: receiver._id,
      senderAccountNumber: sender.accountNumber,
      receiverAccountNumber: receiver.accountNumber,
      amount,
      transactionType: "transfer",
      status: "success",
    });

    await Notification.create([
      {
        userId: sender._id,
        title: "Money Sent",
        message: `₹${amount} was transferred to account ${receiver.accountNumber}.`,
      },
      {
        userId: receiver._id,
        title: "Money Received",
        message: `₹${amount} was received from account ${sender.accountNumber}.`,
      },
    ]);

    res.status(200).json({
      message: "Transfer successful",
      balance: sender.balance,
      transaction,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @route  GET /api/transactions/history
// @access Private
// Supports ?search=&type=&page=&limit=
const getHistory = async (req, res) => {
  try {
    const { search = "", type = "", page = 1, limit = 10 } = req.query;

    const query = {
      $or: [{ sender: req.user._id }, { receiver: req.user._id }],
    };

    if (type) {
      query.transactionType = type;
    }

    if (search) {
      query.$and = [
        {
          $or: [
            { senderAccountNumber: { $regex: search, $options: "i" } },
            { receiverAccountNumber: { $regex: search, $options: "i" } },
          ],
        },
      ];
    }

    const transactions = await Transaction.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Transaction.countDocuments(query);

    res.status(200).json({
      transactions,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @route  GET /api/transactions/summary
// @access Private
const getSummary = async (req, res) => {
  try {
    const userId = req.user._id;

    const deposits = await Transaction.aggregate([
      { $match: { receiver: userId, transactionType: "deposit" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const withdrawals = await Transaction.aggregate([
      { $match: { sender: userId, transactionType: "withdraw" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const transfersSent = await Transaction.aggregate([
      { $match: { sender: userId, transactionType: "transfer" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const recentTransactions = await Transaction.find({
      $or: [{ sender: userId }, { receiver: userId }],
    })
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      totalDeposits: deposits[0]?.total || 0,
      totalWithdrawals: withdrawals[0]?.total || 0,
      totalTransfers: transfersSent[0]?.total || 0,
      recentTransactions,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = { deposit, withdraw, transfer, getHistory, getSummary };