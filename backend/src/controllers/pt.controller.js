const ptService = require("../services/pt.service");
const { db, admin } = require("../config/firebase");

// Helper for error response
const sendError = (res, error) => {
  console.error(error);
  res.status(500).json({ success: false, message: error.message || "Server Error" });
};

function computePtPlanExpiry(plan) {
  const now = new Date();

  let start = null;
  let end = null;

  if (plan.startDate) {
    start = plan.startDate.toDate
      ? plan.startDate.toDate()
      : new Date(plan.startDate);
  }

  if (plan.endDate) {
    end = plan.endDate.toDate
      ? plan.endDate.toDate()
      : new Date(plan.endDate);
  }

  let isExpired = false;

 
  if (start && end) {
    
    if (end < now || end < start) {
      isExpired = true;
    }
  } else if (end) {
    
    if (end < now) isExpired = true;
  }

  const computedStatus = isExpired ? "expired" : plan.status || "active";

  return { isExpired, computedStatus, start, end };
}

exports.getMemberPlan = async (req, res) => {
  try {
    const { memberId } = req.params;
    const plan = await ptService.getMemberPlan(memberId);
    if (!plan) return res.status(404).json({ success: false, message: "No active plan found" });
    res.json({ success: true, data: plan });
  } catch (err) { sendError(res, err); }
};

exports.getMemberPtPlansWithExpiry = async (req, res) => {
  const { memberId } = req.params;

  if (!memberId) {
    return res
      .status(400)
      .json({ success: false, message: "Member ID is required" });
  }

  try {
    const snap = await db
      .collection("personaltraining") 
      .where("memberId", "==", memberId)
      .get();

    if (snap.empty) {
      return res.json({
        success: true,
        active: [],
        expired: [],
      });
    }

    const active = [];
    const expired = [];
    const batch = db.batch();
    let hasUpdates = false;

    snap.forEach((doc) => {
      const data = doc.data();
      const { isExpired, computedStatus, start, end } = computePtPlanExpiry(
        data
      );

      const planResponse = {
        id: doc.id,
        ...data,
        startDate: start || null,
        endDate: end || null,
        isExpired,
        computedStatus,
      };

      if (isExpired) {
        expired.push(planResponse);

        
        if (data.status !== "expired") {
          batch.update(doc.ref, {
            status: "expired",
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          });
          hasUpdates = true;
        }
      } else {
        active.push(planResponse);

        
        if (!data.status || data.status === "expired") {
          batch.update(doc.ref, {
            status: "active",
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          });
          hasUpdates = true;
        }
      }
    });

    if (hasUpdates) {
      await batch.commit();
    }

    return res.json({
      success: true,
      active,
      expired,
    });
  } catch (err) {
    console.error("getMemberPtPlansWithExpiry error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch PT plans",
      error: err.message,
    });
  }
};

exports.getTrainerPlans = async (req, res) => {
  try {
    const { trainerId } = req.params;
    const plans = await ptService.getTrainerPlans(trainerId);
    res.json({ success: true, data: plans });
  } catch (err) { sendError(res, err); }
};

exports.getTrainerSessions = async (req, res) => {
  try {
    const { trainerId } = req.params;
    const sessions = await ptService.getSubSessions({ trainerId });
    res.json({ success: true, data: sessions });
  } catch (err) { sendError(res, err); }
};

exports.getMemberSessions = async (req, res) => {
  try {
    const { memberId } = req.params;
    const sessions = await ptService.getSubSessions({ memberId });
    res.json({ success: true, data: sessions });
  } catch (err) { sendError(res, err); }
};

exports.trainerComplete = async (req, res) => {
  try {
    const { ptId, subSessionId } = req.params;
    const { trainerNotes } = req.body;
   
    const trainerId = req.body.trainerId; 

    if(!trainerId) return res.status(400).json({success: false, message: "Trainer ID required"});

    const result = await ptService.trainerCompleteSession(ptId, subSessionId, trainerId, trainerNotes);
    res.json({ success: true, data: result });
  } catch (err) { sendError(res, err); }
};

exports.memberComplete = async (req, res) => {
  try {
    const { ptId, subSessionId } = req.params;
    const { stars, text, memberId } = req.body; // memberId ideally from req.user

    if (!stars || stars < 1 || stars > 5) {
      return res.status(400).json({ success: false, message: "Stars must be between 1 and 5" });
    }
    if(!memberId) return res.status(400).json({success: false, message: "Member ID required"});

    await ptService.memberCompleteSession(ptId, subSessionId, memberId, { stars, text });
    res.json({ success: true, message: "Session completed successfully" });
  } catch (err) { sendError(res, err); }
};

exports.memberReject = async (req, res) => {
  try {
    const { ptId, subSessionId } = req.params;
    const { reason, memberId } = req.body;

    if (!reason) return res.status(400).json({ success: false, message: "Reason is required" });
    if(!memberId) return res.status(400).json({success: false, message: "Member ID required"});

    await ptService.memberRejectSession(ptId, subSessionId, memberId, reason);
    res.json({ success: true, message: "Session rejected" });
  } catch (err) { sendError(res, err); }
};