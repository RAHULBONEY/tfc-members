const express = require("express");
const router = express.Router();

const {
  getClassesForMember,
  getEnrolledClassesForCurrentMember,
  getEnrolledClassesByMemberId,
} = require("../controllers/classes.controller");
const { protect } = require("../middleware/auth.middleware");

// All classes for member's branch
router.get("/", protect, getClassesForMember);

// Only classes where current logged-in member is enrolled
router.get("/enrolled", protect, getEnrolledClassesForCurrentMember);

// Only classes where specific memberId is enrolled (admin/coach)
router.get("/member/:memberId", protect, getEnrolledClassesByMemberId);
module.exports = router;
