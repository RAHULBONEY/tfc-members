const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");

dotenv.config();

const authRoutes = require("./src/routes/auth.routes");
const memberRoutes = require("./src/routes/member.routes");
const scheduleRoutes = require("./src/routes/schedule.routes");

const saunaRoutes = require("./src/routes/sauna.routes");
const appointmentRoutes = require("./src/routes/appointments.routes");
const classesRoutes = require("./src/routes/classes.routes");
const profileRoutes = require("./src/routes/profile.routes");
const ptRoutes = require("./src/routes/pt.routes");
const ptCronJobs = require("./cron/ptSubSession.js");  
const appointmentsController = require("./src/controllers/appointments.controller");
const { protect } = require("./src/middleware/auth.middleware");
// console.log("Auth Route:", authRoutes);
// console.log("Sauna Route:", saunaRoutes);
const app = express();
const PORT = process.env.PORT || 5000;
// const PATH=process.env.PATH || "/api";

// middlewares
app.use(
  cors({
    origin: [
      "http://localhost:5174",
      "http://127.0.0.1:5174",
      "https://tfc-gym-members.web.app",
    ],
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

app.use((req, res, next) => {
  // console.log(`📥 Request received: ${req.method} ${req.url}`);
  next();
});
//  toutes
app.use("/api/auth", authRoutes);
app.use("/api/sauna", saunaRoutes);
app.use("/api/appointments", appointmentRoutes);
app.get("/api/plan/sauna", protect, appointmentsController.getSaunaPlan);
// app.use("/api/sessions", sessionRoutes);
app.use("/api/pt", ptRoutes);
app.use("/api/profile", profileRoutes);
ptCronJobs.start();
console.log("PT SubSession Cron Job scheduled for 00:05 daily.");
app.use("/api/classes", classesRoutes);    
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
