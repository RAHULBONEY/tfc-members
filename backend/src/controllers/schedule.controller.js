const sessionService = require("../services/schedule.service");

exports.getDailySessions = async (req, res) => {
  try {
    const { date } = req.query; 
    const memberId = req.user.uid;

    if (!date) {
      return res.status(400).json({ success: false, message: "Date is required" });
    }

    const sessions = await sessionService.fetchDailySessions(memberId, date);
    res.json({ success: true, data: sessions });
  } catch (error) {
    console.error("Fetch Sessions Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
exports.logSession = async (req, res) => {
  try {
    const { ptId, activityType, notes } = req.body;
    const userId = req.user.uid; 
    if (!ptId) return res.status(400).json({ success: false, message: "PT ID is required" });
    const result = await sessionService.logPTSession(userId, ptId, { activityType, notes });
    res.status(201).json(result);

  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};