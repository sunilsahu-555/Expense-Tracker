import cron from "node-cron";
import Transaction from "../models/Transaction.js";

/**
 * Runs every day at midnight.
 * Finds all recurring transactions and creates new ones if due.
 */
const startRecurringJob = () => {
  cron.schedule("0 0 * * *", async () => {
    console.log("[CRON] Running recurring transactions job...");
    try {
      const recurringTransactions = await Transaction.find({
        "recurrence.isRecurring": true,
      });

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      for (const t of recurringTransactions) {
        const lastDate = new Date(t.transactionDate);
        lastDate.setHours(0, 0, 0, 0);
        const diffDays = Math.floor((today - lastDate) / (1000 * 60 * 60 * 24));

        let shouldCreate = false;
        if (t.recurrence.frequency === "daily" && diffDays >= 1) shouldCreate = true;
        if (t.recurrence.frequency === "weekly" && diffDays >= 7) shouldCreate = true;
        if (t.recurrence.frequency === "monthly") {
          const sameDay = lastDate.getDate() === today.getDate();
          const nextMonth =
            today.getMonth() === lastDate.getMonth() + 1 ||
            (lastDate.getMonth() === 11 && today.getMonth() === 0);
          if (sameDay && nextMonth) shouldCreate = true;
        }

        if (shouldCreate) {
          await Transaction.create({
            userId: t.userId,
            title: t.title,
            amount: t.amount,
            type: t.type,
            category: t.category,
            description: t.description,
            transactionDate: today,
            recurrence: t.recurrence,
          });
          await Transaction.findByIdAndUpdate(t._id, { transactionDate: today });
          console.log(`[CRON] Created recurring: ${t.title}`);
        }
      }
    } catch (err) {
      console.error("[CRON] Error:", err.message);
    }
  });
  console.log("[CRON] Recurring job scheduled — runs daily at midnight");
};

export default startRecurringJob;
