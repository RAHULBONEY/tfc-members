const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");


router.get("/me", authController.getMe);
router.post("/send-otp", authController.sendOtp);
router.post("/verify-otp", authController.verifyOtp);
router.post("/logout", authController.logout);

module.exports = router;