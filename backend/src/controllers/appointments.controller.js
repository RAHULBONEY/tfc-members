
const appointmentService = require("../services/appointment.service");


const getValidMemberId = (req) => {
  let id = req.query.memberId;
  
  if (!id || id === "undefined" || id === "null") {
    return req.user ? req.user.uid : null;
  }
  return id;
};

exports.create = async (req, res) => {
  try {
    const userId = req.user.uid;
    const userBranch = req.user.branch || "DEFAULT_BRANCH"; 
    const result = await appointmentService.createAppointment(userId, userBranch, req.body);
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    console.error("❌ Create Appointment Error:", err);
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.getAll = async (req, res) => {
  try {
    const memberId = getValidMemberId(req);

    if (!memberId) {
        return res.json({ success: true, data: [] });
    }

    const filters = {
      memberId,
      branch: req.query.branch || req.user.branch,
      date: req.query.date || null
    };

    const data = await appointmentService.getAppointments(filters);
    res.json({ success: true, data });
  } catch (err) {
    console.error(" Get Appointments Error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getSaunaPlan = async (req, res) => {
  try {
    
    const memberId = getValidMemberId(req);
    const branch = req.query.branch || req.user?.branch || null;
    // console.log(`Using Member ID: ${memberId},and Branch: ${branch || "NONE"}`);


    if (!memberId) {
       throw new Error("No Member ID found in request or token.");
    }

    const plan = await appointmentService.getActiveSaunaPlan(memberId);
    // console.log("Plan found:", plan ? "Yes" : "No (Null)");
    
    res.json({ success: true, data: plan });
  } catch (err) {
    console.error(" SAUNA PLAN ERROR:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};
// exports.accept = async (req, res) => {
//   try {
//     const result = await appointmentService.acceptAppointment(req.params.id, req.user.uid);
//     res.json({ success: true, data: result });
//   } catch (err) {
//     res.status(400).json({ success: false, message: err.message });
//   }
// };

// exports.reject = async (req, res) => {
//   try {
//     const { reason } = req.body;
//     const result = await appointmentService.rejectAppointment(req.params.id, req.user.uid, reason);
//     res.json({ success: true, data: result });
//   } catch (err) {
//     res.status(400).json({ success: false, message: err.message });
//   }
// };
// src/controllers/appointments.controller.js

exports.getIceBathPlan = async (req, res) => {
  try {
    const memberId = getValidMemberId(req);
    const branch = req.query.branch || req.user?.branch || null;

    if (!memberId) {
       throw new Error("No Member ID found in request or token.");
    }

    const plan = await appointmentService.getActiveIceBathPlan(memberId, branch);
    
    res.json({ success: true, data: plan });
  } catch (err) {
    console.error(" ICE BATH PLAN ERROR:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.proposeReschedule = async (req, res) => {
  try {
    const { start, end } = req.body;
    const result = await appointmentService.proposeReschedule(req.params.id, req.user.uid, start, end);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
exports.respondToReschedule = async (req, res) => {
  try {
    const { action, reason } = req.body; 

    if (!["accept", "reject"].includes(action)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid action. Use accept/reject." });
    }

    const result = await appointmentService.respondToReschedule(
      req.params.id,
      req.user.uid,
      action,
      reason || ""
    );

    res.json({ success: true, data: result });
  } catch (err) {
    console.error("respondToReschedule error:", err);
    res.status(400).json({ success: false, message: err.message });
  }
};


exports.markCompleted = async (req, res) => {
  try {
    const result = await appointmentService.markCompleted(
      req.params.id,
      req.user.uid
    );

    res.json({ success: true, data: result });
  } catch (err) {
    console.error("markCompleted error:", err);
    res.status(400).json({ success: false, message: err.message });
  }
};


exports.updateStatus = async (req, res) => {
  try {
    const { action } = req.body;
    const result = await appointmentService.updateStatus(
      req.params.id,
      action,
      req.user.uid
    );
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
