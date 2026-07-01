import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Sends a budget alert email to the user.
 * Called from analyticsController when budget threshold is hit.
 */
export const sendBudgetAlertEmail = async ({ name, email, spent, budget, currency, symbol }) => {
  const percent = Math.round((spent / budget) * 100);
  const exceeded = spent >= budget;

  await transporter.sendMail({
    from: `"Expense Tracker" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: exceeded
      ? `🚨 Budget Exceeded! You've crossed your ${currency} budget`
      : `⚠️ Budget Warning! You've used ${percent}% of your ${currency} budget`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px; background: #f8fafc; border-radius: 12px;">
        <div style="text-align: center; margin-bottom: 24px;">
          <div style="background: #2563eb; display: inline-block; padding: 12px 20px; border-radius: 12px;">
            <span style="color: white; font-size: 18px; font-weight: bold;">💰 Expense Tracker</span>
          </div>
        </div>

        <h2 style="color: #1e293b; text-align: center;">
          ${exceeded ? "🚨 Budget Exceeded!" : "⚠️ Budget Warning!"}
        </h2>

        <p style="color: #64748b; text-align: center;">
          Hi <strong>${name}</strong>, here's your monthly budget status:
        </p>

        <div style="background: ${exceeded ? "#fef2f2" : "#fffbeb"}; border: 1px solid ${exceeded ? "#fca5a5" : "#fcd34d"}; border-radius: 12px; padding: 20px; margin: 20px 0; text-align: center;">
          <p style="margin: 0; font-size: 14px; color: #64748b;">Amount Spent</p>
          <p style="margin: 4px 0 12px; font-size: 32px; font-weight: bold; color: ${exceeded ? "#dc2626" : "#d97706"};">
            ${symbol}${spent.toLocaleString()}
          </p>
          <div style="background: #e5e7eb; border-radius: 999px; height: 10px; margin: 0 auto; max-width: 300px;">
            <div style="background: ${exceeded ? "#dc2626" : "#f59e0b"}; width: ${Math.min(percent, 100)}%; height: 10px; border-radius: 999px;"></div>
          </div>
          <p style="margin: 8px 0 0; font-size: 13px; color: #64748b;">
            ${symbol}${spent.toLocaleString()} of ${symbol}${budget.toLocaleString()} (${percent}%)
          </p>
        </div>

        <p style="color: #64748b; text-align: center; font-size: 14px;">
          ${exceeded
            ? "You have exceeded your monthly budget. Consider reviewing your expenses."
            : "You are close to your monthly budget limit. Spend carefully!"}
        </p>

        <p style="color: #94a3b8; font-size: 11px; text-align: center; margin-top: 24px;">
          This is an automated alert from Expense Tracker. Login to review your transactions.
        </p>
      </div>
    `,
  });
};
