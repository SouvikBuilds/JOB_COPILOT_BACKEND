import cron from "node-cron";
import { runDailyPipeline } from "../services/pipeline.service.js";

export const startCron = () => {
  cron.schedule("0 8 * * *", runDailyPipeline, {
    timezone: "Asia/Kolkata",
  });

  console.log("Daily pipeline scheduled for 8 AM (Asia/Kolkata)");
};
