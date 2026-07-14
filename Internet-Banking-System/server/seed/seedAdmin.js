// Run with: node seed/seedAdmin.js
// Creates the first admin account using credentials from .env
require("dotenv").config();
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");
const {
  generateCustomerId,
  generateAccountNumber,
} = require("../utils/accountGenerator");

const seedAdmin = async () => {
  await connectDB();

  try {
    const existingAdmin = await User.findOne({ email: process.env.ADMIN_EMAIL });

    if (existingAdmin) {
      console.log("Admin already exists:", existingAdmin.email);
      process.exit(0);
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD, salt);

    const admin = await User.create({
      customerId: generateCustomerId(),
      accountNumber: generateAccountNumber(),
      name: process.env.ADMIN_NAME,
      email: process.env.ADMIN_EMAIL,
      phone: "9999999999",
      dob: new Date("1990-01-01"),
      address: "Bank Head Office",
      password: hashedPassword,
      role: "admin",
      status: "active",
    });

    console.log("Admin created successfully:", admin.email);
    process.exit(0);
  } catch (error) {
    console.error("Error seeding admin:", error.message);
    process.exit(1);
  }
};

seedAdmin();
