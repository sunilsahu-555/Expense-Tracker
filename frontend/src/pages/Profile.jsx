import { useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../api/axios.js";
import toast from "react-hot-toast";
import { CURRENCIES } from "../utils/currency.js";
import { compressImage } from "../utils/compressImage.js";

// Confirmation popup when user tries to change currency
const CurrencyConfirmModal = ({ fromCurrency, toCurrency, onConfirm, onCancel }) => {
  const from = CURRENCIES.find(c => c.code === fromCurrency);
  const to = CURRENCIES.find(c => c.code === toCurrency);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="animate-fade-in w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl dark:bg-gray-800">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="rounded-full bg-amber-100 p-2 dark:bg-amber-900/30">
              <AlertTriangle size={18} className="text-amber-600" />
            </div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white">Change Currency?</h3>
          </div>
          <button onClick={onCancel}>
            <X size={18} className="text-gray-400" />
          </button>
        </div>

        <div className="mb-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-800 dark:bg-amber-900/20 dark:text-amber-300">
          <p className="mb-2 font-semibold">⚠️ Please read before continuing:</p>
          <ul className="space-y-1.5 text-xs">
            <li>• Switching from <strong>{from?.symbol} {from?.code}</strong> to <strong>{to?.symbol} {to?.code}</strong> will only change the currency symbol shown on screen.</li>
            <li>• Your existing transaction <strong>amounts will NOT be converted</strong>.</li>
            <li>• Example: ₹500 will show as $500 — the number stays the same.</li>
            <li>• Your balance and charts may show incorrect values if you switch mid-use.</li>
          </ul>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 rounded-lg border border-gray-300 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 rounded-lg bg-amber-500 py-2.5 text-sm font-semibold text-white hover:bg-amber-600"
          >
            Yes, Change
          </button>
        </div>
      </div>
    </div>
  );
};

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    currency: user?.currency || "INR",
    monthlyBudget: user?.monthlyBudget || 0,
  });

  // Track pending currency change for confirmation
  const [pendingCurrency, setPendingCurrency] = useState(null);
  const [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "" });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // When user selects a different currency → show confirmation first
  const handleCurrencyChange = (e) => {
    const selected = e.target.value;
    if (selected !== form.currency) {
      setPendingCurrency(selected); // show popup
    }
  };

  // User confirmed currency change
  const handleCurrencyConfirm = () => {
    setForm((f) => ({ ...f, currency: pendingCurrency }));
    setPendingCurrency(null);
    toast.success(`Currency changed to ${pendingCurrency}`);
  };

  // User cancelled → revert dropdown
  const handleCurrencyCancel = () => {
    setPendingCurrency(null);
    // Force re-render with original currency (dropdown reverts)
    setForm((f) => ({ ...f, currency: f.currency }));
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await api.put("/auth/profile", form);
      updateUser(data.data);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setSavingPassword(true);
    try {
      await api.put("/auth/change-password", passwordForm);
      toast.success("Password updated");
      setPasswordForm({ currentPassword: "", newPassword: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to change password");
    } finally {
      setSavingPassword(false);
    }
  };

  const handleImageChange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  try {
    const compressedImage = await compressImage(file);

    const { data } = await api.put("/auth/profile", { profileImage: compressedImage });
    updateUser(data.data);
    toast.success("Profile picture updated");
  } catch (err) {
    toast.error(err.response?.data?.message || "Failed to update picture");
  }
};

  const handleRemovePhoto = async () => {
    try {
      const { data } = await api.put("/auth/profile", { profileImage: "" });
      updateUser(data.data);
      toast.success("Profile picture removed");
    } catch {
      toast.error("Failed to remove picture");
    }
  };

  const currentCurrencyInfo = CURRENCIES.find(c => c.code === form.currency);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-xl font-bold text-gray-900 dark:text-white">Profile & Settings</h1>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
        <div className="mb-5 flex items-center gap-4">
          <img
            src={user?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "U")}&background=2563eb&color=fff`}
            alt="Profile"
            className="h-16 w-16 rounded-full object-cover"
          />
          <div className="flex gap-2">
            <label className="cursor-pointer rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300">
              Change Photo
              <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
            </label>
            {user?.profileImage && (
              <button
                type="button"
                onClick={handleRemovePhoto}
                className="rounded-lg border border-red-300 px-3 py-1.5 text-sm font-medium text-red-500 hover:bg-red-50 dark:border-red-700 dark:text-red-400 dark:hover:bg-red-900/20"
              >
                Remove
              </button>
            )}
          </div>
        </div>

        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Email</label>
            <input
              value={user?.email || ""}
              disabled
              className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-400 dark:border-gray-700 dark:bg-gray-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
                Currency
              </label>
              <select
                value={pendingCurrency || form.currency}
                onChange={handleCurrencyChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.symbol} {c.code} — {c.name}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-gray-400">
                All amounts show in {currentCurrencyInfo?.symbol} {currentCurrencyInfo?.code}
              </p>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
                Monthly Budget
              </label>
              <input
                type="number"
                min="0"
                value={form.monthlyBudget}
                onChange={(e) => setForm({ ...form, monthlyBudget: Number(e.target.value) })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
          >
            {savingProfile ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
        <h2 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">Change Password</h2>
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <input
            type="password"
            required
            maxLength={20}
            placeholder="Current password"
            value={passwordForm.currentPassword}
            onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          />
          <input
            type="password"
            required
            minLength={6}
            maxLength={20}
            placeholder="New password (6-20 characters)"
            value={passwordForm.newPassword}
            onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          />
          <button
            type="submit"
            disabled={savingPassword}
            className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-900 disabled:opacity-60 dark:bg-gray-700"
          >
            {savingPassword ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>

      {/* Currency change confirmation popup */}
      {pendingCurrency && (
        <CurrencyConfirmModal
          fromCurrency={form.currency}
          toCurrency={pendingCurrency}
          onConfirm={handleCurrencyConfirm}
          onCancel={handleCurrencyCancel}
        />
      )}
    </div>
  );
};

export default Profile;
