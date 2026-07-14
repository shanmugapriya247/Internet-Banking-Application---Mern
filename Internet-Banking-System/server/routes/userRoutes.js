const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const { getProfile, updateProfile } = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
const { NAME_REGEX, PHONE_REGEX } = require("../utils/regexPatterns");

router.get("/profile", protect, getProfile);

router.put(
  "/profile",
  protect,
  upload.single("profilePicture"),
  [
    body("name").optional().matches(NAME_REGEX).withMessage("Name must contain only alphabets"),
    body("phone").optional().matches(PHONE_REGEX).withMessage("Phone number must be exactly 10 digits"),
  ],
  updateProfile
);

module.exports = router;
