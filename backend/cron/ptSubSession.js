const cron = require("node-cron");
const ptService = require("../src/services/pt.service");

//cron job to generate daily PT subsessions at 00:05 AM(12:05 am)
const job = cron.schedule("5 0 * * *", async () => {
  console.log("[CRON] Starting Daily PT Session Generation...");
  try {
    const result = await ptService.generateDailySessions();
    console.log(`[CRON] Complete. Generated ${result.generated} sessions.`);
  } catch (error) {
    console.error("[CRON] Failed:", error);
  }
}, {
  scheduled: false
});



module.exports = job;