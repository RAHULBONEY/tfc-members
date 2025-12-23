const express = require("express");
const router = express.Router();
const profileController = require("../controllers/profile.controller");
const { protect } = require("../middleware/auth.middleware");

// GET /api/profile
router.get("/", protect, profileController.getProfile);

// PATCH /api/profile/update
router.patch("/update", protect, profileController.updateProfile);

module.exports = router;