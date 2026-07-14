const User = require("../models/User");
const Transaction = require("../models/Transaction");
const Notification = require("../models/Notification");

// @route  GET /api/admin/dashboard
// @access Private/Admin
const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: "customer" });
    const activeUsers = await User.countDocuments({ role: "customer", status: "active" });
    const blockedUsers = await User.countDocuments({ role: "customer", status: "blocked" });
    const pendingUsers = await User.countDocuments({ role: "customer", status: "pending" });

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const transactionsToday = await Transaction.countDocuments({
      createdAt: { $gte: startOfDay },
    });

    const totalDeposits = await Transaction.aggregate([
      { $match: { transactionType: "deposit" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const totalWithdrawals = await Transaction.aggregate([
      { $match: { transactionType: "withdraw" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    // Monthly transaction volume for chart (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);

    const monthlyTransactions = await Transaction.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // User growth for chart (last 6 months)
    const userGrowth = await User.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo }, role: "customer" } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.status(200).json({
      totalUsers,
      activeUsers,
      blockedUsers,
      pendingUsers,
      transactionsToday,
      totalDeposits: totalDeposits[0]?.total || 0,
      totalWithdrawals: totalWithdrawals[0]?.total || 0,
      monthlyTransactions,
      userGrowth,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @route  GET /api/admin/users
// @access Private/Admin
const getUsers = async (req, res) => {
  try {
    const { search = "", status = "" } = req.query;

    const query = { role: "customer" };
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { accountNumber: { $regex: search, $options: "i" } },
        { customerId: { $regex: search, $options: "i" } },
      ];
    }

    const users = await User.find(query).select("-password").sort({ createdAt: -1 });
    res.status(200).json({ users });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @route  PUT /api/admin/users/:id/approve
const approveUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status: "active" },
      { new: true }
    ).select("-password");

    if (!user) return res.status(404).json({ message: "User not found" });

    await Notification.create({
      userId: user._id,
      title: "Account Approved",
      message: "Your account has been approved. You can now log in.",
    });

    res.status(200).json({ message: "User approved", user });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @route  PUT /api/admin/users/:id/block
const blockUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status: "blocked" },
      { new: true }
    ).select("-password");

    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json({ message: "User blocked", user });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @route  PUT /api/admin/users/:id/unblock
const unblockUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status: "active" },
      { new: true }
    ).select("-password");

    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json({ message: "User unblocked", user });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @route  DELETE /api/admin/users/:id
const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json({ message: "User deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @route  GET /api/admin/transactions
const getAllTransactions = async (req, res) => {
  try {
    const { search = "", type = "", page = 1, limit = 15 } = req.query;

    const query = {};
    if (type) query.transactionType = type;
    if (search) {
      query.$or = [
        { senderAccountNumber: { $regex: search, $options: "i" } },
        { receiverAccountNumber: { $regex: search, $options: "i" } },
      ];
    }

    const transactions = await Transaction.find(query)
      .populate("sender", "name accountNumber")
      .populate("receiver", "name accountNumber")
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

// @route  POST /api/admin/notifications
// body: { title, message, target: "all" | userId }
const sendNotification = async (req, res) => {
  try {
    const { title, message, target } = req.body;

    if (!title || !message || !target) {
      return res.status(400).json({ message: "Title, message and target are required" });
    }

    if (target === "all") {
      const users = await User.find({ role: "customer" }).select("_id");
      const notifications = users.map((u) => ({
        userId: u._id,
        title,
        message,
      }));
      await Notification.insertMany(notifications);
    } else {
      const user = await User.findById(target);
      if (!user) return res.status(404).json({ message: "Target user not found" });

      await Notification.create({ userId: target, title, message });
    }

    res.status(201).json({ message: "Notification sent" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @route  GET /api/admin/reports
// query: type = user | transaction | monthly
const getReports = async (req, res) => {
  try {
    const { type = "monthly" } = req.query;

    if (type === "user") {
      const users = await User.find({ role: "customer" }).select("-password").sort({ createdAt: -1 });
      return res.status(200).json({ report: users });
    }

    if (type === "transaction") {
      const transactions = await Transaction.find()
        .populate("sender", "name accountNumber")
        .populate("receiver", "name accountNumber")
        .sort({ createdAt: -1 });
      return res.status(200).json({ report: transactions });
    }

    // monthly report
    const monthly = await Transaction.aggregate([
      {
        $group: {
          _id: {
            month: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
            type: "$transactionType",
          },
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.month": 1 } },
    ]);

    res.status(200).json({ report: monthly });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = {
  getDashboardStats,
  getUsers,
  approveUser,
  blockUser,
  unblockUser,
  deleteUser,
  getAllTransactions,
  sendNotification,
  getReports,
};
