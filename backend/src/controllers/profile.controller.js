const profileService = require("../services/profile.service");

exports.getProfile = async (req, res) => {
  try {
    const userId = req.user.uid;
    const data = await profileService.getProfileData(userId);
    res.json({ success: true, data });
  } catch (error) {
    console.error("Get Profile Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.uid;
    const { name, email, phone } = req.body;

    
    if (!name || !phone) {
      return res.status(400).json({ success: false, message: "Name and Phone are required" });
    }

    await profileService.updateProfile(userId, { name, email, phone });
    res.json({ success: true, message: "Profile updated successfully" });
  } catch (error) {
    console.error("Update Profile Error:", error);
    res.status(500).json({ success: false, message: "Failed to update profile" });
  }
};