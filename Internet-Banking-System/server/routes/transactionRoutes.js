const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const {
  deposit,
  withdraw,
  transfer,
  getHistory,
  getSummary,
} = require("../controllers/transactionController");
const { protect } = require("../middleware/authMiddleware");

const amountValidator = body("amount")
  .isFloat({ gt: 0 })
  .withMessage("Amount must be greater than 0");

router.post("/deposit", protect, [amountValidator], deposit);
router.post("/withdraw", protect, [amountValidator], withdraw);

router.post(
  "/transfer",
  protect,
  [
    amountValidator,
    body("receiverAccountNumber").notEmpty().withMessage("Receiver account number is required"),
  ],
  transfer
);

router.get("/history", protect, getHistory);
router.get("/summary", protect, getSummary);

module.exports = router;
