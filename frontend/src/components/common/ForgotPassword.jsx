import { useState } from "react";
import { X, Mail, KeyRound, Lock, CheckCircle } from "lucide-react";
import api from "../../api/axios.js";
import toast from "react-hot-toast";

// 4 steps: email → otp → new password → success
const STEPS = { EMAIL: 1, OTP: 2, PASSWORD: 3, SUCCESS: 4 };

const ForgotPassword = ({ onClose }) => {
  const [step, setStep] = useState(STEPS.EMAIL);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Step 1 — Send OTP
  const handleSendOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/auth/forgot-password", { email });
      toast.success("OTP sent to your email!");
      setStep(STEPS.OTP);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  // OTP box input handler — auto-advance to next box
  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const updated = [...otp];
    updated[index] = value.slice(-1);
    setOtp(updated);
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  // Step 2 — Verify OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    const otpString = otp.join("");
    if (otpString.length !== 6) {
      toast.error("Please enter the complete 6-digit OTP");
      return;
    }
    setLoading(true);
    try {
      await api.post("/auth/verify-otp", { email, otp: otpString });
      toast.success("OTP verified!");
      setStep(STEPS.PASSWORD);
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  // Step 3 — Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await api.post("/auth/reset-password", {
        email,
        otp: otp.join(""),
        newPassword,
      });
      toast.success("Password reset successfully!");
      setStep(STEPS.SUCCESS);
    } catch (err) {
      toast.error(err.response?.data?.message || "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="animate-fade-in w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-gray-800">

        {/* Header */}
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            {step === STEPS.EMAIL && "Forgot Password"}
            {step === STEPS.OTP && "Enter OTP"}
            {step === STEPS.PASSWORD && "Set New Password"}
            {step === STEPS.SUCCESS && "All Done!"}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
            <X size={20} />
          </button>
        </div>

        {/* Step indicators */}
        {step !== STEPS.SUCCESS && (
          <div className="mb-6 flex items-center gap-2">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center gap-2">
                <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                  step >= s ? "bg-primary-600 text-white" : "bg-gray-200 text-gray-400 dark:bg-gray-700"
                }`}>
                  {s}
                </div>
                {s < 3 && <div className={`h-0.5 w-8 ${step > s ? "bg-primary-600" : "bg-gray-200 dark:bg-gray-700"}`} />}
              </div>
            ))}
            <span className="ml-2 text-xs text-gray-400">
              {step === STEPS.EMAIL && "Enter email"}
              {step === STEPS.OTP && "Verify OTP"}
              {step === STEPS.PASSWORD && "New password"}
            </span>
          </div>
        )}

        {/* ── Step 1: Email ── */}
        {step === STEPS.EMAIL && (
          <form onSubmit={handleSendOTP} className="space-y-4">
            <div className="rounded-xl bg-blue-50 p-3 text-sm text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
              Enter your registered email address and we'll send you a 6-digit OTP.
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
                Email Address
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full rounded-lg border border-gray-300 py-2.5 pl-9 pr-3 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-primary-600 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
            >
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>
          </form>
        )}

        {/* ── Step 2: OTP ── */}
        {step === STEPS.OTP && (
          <form onSubmit={handleVerifyOTP} className="space-y-4">
            <div className="rounded-xl bg-green-50 p-3 text-sm text-green-700 dark:bg-green-900/30 dark:text-green-300">
              OTP sent to <strong>{email}</strong>. Check your inbox and enter the 6-digit code below.
            </div>
            <div>
              <label className="mb-3 block text-sm font-medium text-gray-600 dark:text-gray-300">
                Enter 6-digit OTP
              </label>
              <div className="flex justify-center gap-2">
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    id={`otp-${i}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(i, e)}
                    className="h-12 w-12 rounded-xl border-2 border-gray-300 bg-gray-50 text-center text-lg font-bold text-gray-900 focus:border-primary-600 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                ))}
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-primary-600 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </button>
            <button
              type="button"
              onClick={() => { setStep(STEPS.EMAIL); setOtp(["","","","","",""]); }}
              className="w-full text-center text-sm text-gray-400 hover:text-primary-600"
            >
              Didn't receive OTP? Go back
            </button>
          </form>
        )}

        {/* ── Step 3: New Password ── */}
        {step === STEPS.PASSWORD && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="rounded-xl bg-purple-50 p-3 text-sm text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
              OTP verified! Now set your new password.
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">New Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="password"
                  required
                  minLength={6}
                  maxLength={20}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="6-20 characters"
                  className="w-full rounded-lg border border-gray-300 py-2.5 pl-9 pr-3 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Confirm Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="password"
                  required
                  maxLength={20}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="w-full rounded-lg border border-gray-300 py-2.5 pl-9 pr-3 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-primary-600 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          </form>
        )}

        {/* ── Step 4: Success ── */}
        {step === STEPS.SUCCESS && (
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <div className="rounded-full bg-green-100 p-4 dark:bg-green-900/30">
              <CheckCircle size={40} className="text-green-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Password Reset!</h3>
            <p className="text-sm text-gray-400">
              Your password has been updated successfully. You can now login with your new password.
            </p>
            <button
              onClick={onClose}
              className="w-full rounded-lg bg-primary-600 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
            >
              Go to Login
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default ForgotPassword;
