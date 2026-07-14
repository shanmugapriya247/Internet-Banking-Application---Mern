const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const {
  registerUser,
  loginUser,
  changePassword,
  getMe,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const {
  NAME_REGEX,
  EMAIL_REGEX,
  PHONE_REGEX,
  PASSWORD_REGEX,
} = require("../utils/regexPatterns");

router.post(
  "/register",
  [
    body("name").matches(NAME_REGEX).withMessage("Name must contain only alphabets (3-50 chars)"),
    body("email").matches(EMAIL_REGEX).withMessage("Enter a valid email address"),
    body("phone").matches(PHONE_REGEX).withMessage("Phone number must be exactly 10 digits"),
    body("dob").notEmpty().withMessage("Date of birth is required"),
    body("address").notEmpty().withMessage("Address is required"),
    body("password")
      .matches(PASSWORD_REGEX)
      .withMessage(
        "Password must be at least 8 characters and include uppercase, lowercase, number and special character"
      ),
    body("confirmPassword").custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error("Passwords do not match");
      }
      return true;
    }),
  ],
  registerUser
);

router.post(
  "/login",
  [
    body("email").matches(EMAIL_REGEX).withMessage("Enter a valid email address"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  loginUser
);

router.put(
  "/change-password",
  protect,
  [
    body("oldPassword").notEmpty().withMessage("Old password is required"),
    body("newPassword")
      .matches(PASSWORD_REGEX)
      .withMessage(
        "New password must be at least 8 characters and include uppercase, lowercase, number and special character"
      ),
    body("confirmPassword").custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error("Passwords do not match");
      }
      return true;
    }),
  ],
  changePassword
);

router.get("/me", protect, getMe);

module.exports = router;
