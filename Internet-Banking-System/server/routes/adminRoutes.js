const express = require("express");
const router = express.Router();
const {
  getDashboardStats,
  getUsers,
  approveUser,
  blockUser,
  unblockUser,
  deleteUser,
  getAllTransactions,
  sendNotification,
  getReports,
} = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/adminMiddleware");

// All routes below require a valid token AND admin role
router.use(protect, isAdmin);

router.get("/dashboard", getDashboardStats);

router.get("/users", getUsers);
router.put("/users/:id/approve", approveUser);
router.put("/users/:id/block", blockUser);
router.put("/users/:id/unblock", unblockUser);
router.delete("/users/:id", deleteUser);

router.get("/transactions", getAllTransactions);

router.post("/notifications", sendNotification);

router.get("/reports", getReports);

module.exports = router;
