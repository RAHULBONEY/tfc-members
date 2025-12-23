const saunaService = require("../services/sauna.service");


exports.getMySaunaPlan = async (req, res) => {
  try {
    const userId = req.user.uid; 

    if (!userId) {
      return res.status(400).json({ message: "User ID missing from token" });
    }

    const plan = await saunaService.getSaunaPlanForUser(userId);

    res.status(200).json({ 
      success: true, 
      data: plan || null 
    });

  } catch (error) {
    console.error("Sauna Controller Error:", error);
    res.status(500).json({ message: "Failed to fetch sauna plan" });
  }
};
exports.bookSauna = async (req, res) => {
  try {
    const userId = req.user.uid;
    const userBranch = req.user.branch; 
    const { date, time } = req.body;

    if (!date || !time) {
      return res.status(400).json({ message: "Date and Time are required" });
    }

    const result = await saunaService.createBookingRequest(userId, userBranch, { date, time });

    res.status(201).json({ 
      success: true, 
      message: "Booking request submitted successfully", 
      data: result 
    });

  } catch (error) {
    console.error("Booking Error:", error.message);
    res.status(400).json({ 
      success: false, 
      message: error.message || "Failed to book sauna" 
    });
  }
};
exports.getMyBookings = async (req, res) => {
    try {
        const userId = req.user.uid;
        const requests = await saunaService.getUserRequests(userId);
        res.status(200).json({ success: true, data: requests });
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch bookings" });
    }
};
exports.cancelBooking = async (req, res) => {
    try {
        const userId = req.user.uid;
        const { bookingId } = req.body; 
        if (!bookingId) {

            return res.status(400).json({ message: "Booking ID is required" });
        } 
        await saunaService.cancelBookingRequest(userId, bookingId);
        res.status(200).json({ success: true, message: "Booking cancelled successfully" });
    } catch (error) {

        res.status(500).json({ message: "Failed to cancel booking" });
    }
}