
const { db } = require("../config/firebase");


exports.getClassesForMember = async (req, res) => {
  try {
    const user = req.user || {};
    const branch = user.branch || null;

    console.log("[GET /api/classes] user:", user.id || user.uid, "branch:", branch);

    
    let query = db.collection("gym_classes");

   
    if (branch) {
      query = query.where("branch", "==", branch);
    }

    const snap = await query.get();

    const classes = snap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return res.json({
      success: true,
      branch,
      count: classes.length,
      classes,
    });
  } catch (err) {
    console.error("[GET /api/classes] ERROR:", err);
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to fetch classes",
    });
  }
};


exports.getEnrolledClassesForCurrentMember = async (req, res) => {
  try {
    const user = req.user || {};
    const memberId = user.uid || user.id;
    const branch = user.branch || null;

    if (!memberId) {
      return res.status(400).json({
        success: false,
        message: "User id missing on token",
      });
    }

    console.log("[GET /api/classes/enrolled] memberId:", memberId, "branch:", branch);

    let query = db.collection("gym_classes");
    if (branch) {
      query = query.where("branch", "==", branch);
    }

    const snap = await query.get();

    const all = snap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    
    const enrolled = all.filter(
      (cls) =>
        Array.isArray(cls.members) &&
        cls.members.some((m) => m.userId === memberId)
    );

    return res.json({
      success: true,
      memberId,
      branch,
      count: enrolled.length,
      classes: enrolled,
    });
  } catch (err) {
    console.error("[GET /api/classes/enrolled] ERROR:", err);
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to fetch enrolled classes",
    });
  }
};


exports.getEnrolledClassesByMemberId = async (req, res) => {
  try {
    const { memberId } = req.params;
    const user = req.user || {};
    const branch = user.branch || null;

    if (!memberId) {
      return res.status(400).json({
        success: false,
        message: "memberId param is required",
      });
    }

    console.log(
      "[GET /api/classes/member/:memberId] memberId:",
      memberId,
      "branch filter:",
      branch
    );

    let query = db.collection("gym_classes");
    if (branch) {
      query = query.where("branch", "==", branch);
    }

    const snap = await query.get();

    const all = snap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    const enrolled = all.filter(
      (cls) =>
        Array.isArray(cls.members) &&
        cls.members.some((m) => m.userId === memberId)
    );

    return res.json({
      success: true,
      memberId,
      branch,
      count: enrolled.length,
      classes: enrolled,
    });
  } catch (err) {
    console.error("[GET /api/classes/member/:memberId] ERROR:", err);
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to fetch enrolled classes",
    });
  }
};
