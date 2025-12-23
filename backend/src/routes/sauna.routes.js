const express = require("express");
const router = express.Router();
const saunaController = require("../controllers/sauna.controller");
const { protect } = require("../middleware/auth.middleware");
// console.log("Protect Middleware:", protect); 
// console.log("Sauna Controller:", saunaController);
router.get("/", protect, saunaController.getMySaunaPlan);
router.post("/book", protect, saunaController.bookSauna);
router.get("/bookings", protect, saunaController.getMyBookings);
router.post("/cancel", protect, saunaController.cancelBooking);


module.exports = router;