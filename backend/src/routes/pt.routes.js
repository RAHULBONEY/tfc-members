const express = require("express");
const router = express.Router();
const ptController = require("../controllers/pt.controller");

// plan Fetching
router.get("/member/:memberId/plan", ptController.getMemberPlan);
router.get("/trainer/:trainerId/plans", ptController.getTrainerPlans);

// subsession Fetching
router.get("/trainer/:trainerId/subsessions", ptController.getTrainerSessions);
router.get("/member/:memberId/subsessions", ptController.getMemberSessions);


// subsession Updates .trainer marks session as completed
router.patch("/pt-plans/:ptId/subsessions/:subSessionId/trainer-complete", ptController.trainerComplete);

// member marks session as completed or rejected
router.patch("/pt-plans/:ptId/subsessions/:subSessionId/member-complete", ptController.memberComplete);
router.patch("/pt-plans/:ptId/subsessions/:subSessionId/member-reject", ptController.memberReject);

// fetch expired plans
router.get("/member/:memberId/expired-plans",ptController.getMemberPtPlansWithExpiry);

module.exports = router;