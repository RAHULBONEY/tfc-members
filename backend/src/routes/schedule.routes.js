const express = require("express");
const router = express.Router();
const controller = require("../controllers/schedule.controller");
const { protect } = require("../middleware/auth.middleware");

// GET /api/schedule?date=YYYY-MM-DD
router.get("/", protect, controller.getDailySessions);
router.post("/log", protect, controller.logSession);

module.exports = router;