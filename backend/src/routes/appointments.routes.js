
const express = require("express");
const router = express.Router();


const controller = require("../controllers/appointments.controller"); 
const { protect } = require("../middleware/auth.middleware");
//localhost:5000/api
console.log("🛠️ Appointment Routes Loaded");
router.get("/plan/sauna", protect, controller.getSaunaPlan);
router.get("/plan/icebath", protect, controller.getIceBathPlan);
router.post("/", protect, controller.create);
router.get("/", protect, controller.getAll);

// router.patch("/:id/accept", protect, controller.accept);
// router.patch("/:id/reject", protect, controller.reject);
router.patch("/:id/propose-reschedule", protect, controller.proposeReschedule);
router.patch("/:id/respond-reschedule", protect, controller.respondToReschedule);
router.patch("/:id/status", protect, controller.updateStatus);
router.patch("/:id/completed", protect, controller.markCompleted);

module.exports = router;