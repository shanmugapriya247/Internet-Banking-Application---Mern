const bcrypt = require("bcrypt");
const { validationResult } = require("express-validator");
const User = require("../models/User");
const Notification = require("../models/Notification");
const generateToken = require("../utils/generateToken");
const {
  generateCustomerId,
  generateAccountNumber,
} = require("../utils/accountGenerator");

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_TIME = 15 * 60 * 1000; // 15 minutes

// @route  POST /api/auth/register
// @access Public
const registerUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { name, email, phone, dob, address, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email is already registered" });
    }

    // Ensure account number uniqueness
    let accountNumber = generateAccountNumber();
    while (await User.findOne({ accountNumber })) {
      accountNumber = generateAccountNumber();
    }

    let customerId = generateCustomerId();
    while (await User.findOne({ customerId })) {
      customerId = generateCustomerId();
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      customerId,
      accountNumber,
      name,
      email,
      phone,
      dob,
      address,
      password: hashedPassword,
      status: "pending", // requires admin approval before login
    });

    res.status(201).json({
      message:
        "Registration successful! Your account is pending admin approval.",
      customerId: user.customerId,
      accountNumber: user.accountNumber,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @route  POST /api/auth/login
// @access Public
const loginUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (user.isLocked()) {
      const minsLeft = Math.ceil((user.lockUntil - Date.now()) / 60000);
      return res.status(403).json({
        message: `Account locked due to multiple failed attempts. Try again in ${minsLeft} minute(s).`,
      });
    }

    if (user.status === "blocked") {
      return res.status(403).json({ message: "Your account has been blocked. Contact bank support." });
    }

    if (user.status === "pending") {
      return res.status(403).json({ message: "Your account is pending admin approval." });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      user.failedLoginAttempts += 1;

      if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
        user.lockUntil = Date.now() + LOCK_TIME;
        user.failedLoginAttempts = 0;
        await user.save();
        return res.status(403).json({
          message: "Account locked due to 5 failed login attempts. Try again in 15 minutes.",
        });
      }

      await user.save();
      return res.status(401).json({
        message: `Invalid email or password. ${MAX_FAILED_ATTEMPTS - user.failedLoginAttempts} attempt(s) left.`,
      });
    }

    // Successful login - reset security counters
    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id, user.role);

    res.status(200).json({
      token,
      user: {
        id: user._id,
        customerId: user.customerId,
        accountNumber: user.accountNumber,
        name: user.name,
        email: user.email,
        role: user.role,
        balance: user.balance,
        lastLogin: user.lastLogin,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @route  PUT /api/auth/change-password
// @access Private
const changePassword = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Old password is incorrect" });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    await Notification.create({
      userId: user._id,
      title: "Password Changed",
      message: "Your account password was changed successfully.",
    });

    res.status(200).json({ message: "Password changed successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @route  GET /api/auth/me
// @access Private
const getMe = async (req, res) => {
  res.status(200).json({ user: req.user });
};

module.exports = { registerUser, loginUser, changePassword, getMe };
