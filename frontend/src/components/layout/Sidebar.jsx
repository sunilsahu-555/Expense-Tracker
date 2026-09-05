import { NavLink } from "react-router-dom";
import { LayoutDashboard, Receipt, PieChart, User, X, Wallet } from "lucide-react";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/transactions", label: "Transactions", icon: Receipt },
  { to: "/analytics", label: "Analytics", icon: PieChart },
  { to: "/profile", label: "Profile", icon: User },
];

const Sidebar = ({ open, onClose }) => (
  <>
    {open && (
      <div className="fixed inset-0 z-30 bg-ink-900/30 md:hidden" onClick={onClose} />
    )}
    <aside
      className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-ink-300/20 bg-card transition-transform duration-200 md:static md:translate-x-0 ${
        open ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="flex items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-primary-600 p-1.5 text-white">
            <Wallet size={18} />
          </div>
          <span className="text-lg font-bold text-ink-900">ExpenseTracker</span>
        </div>
        <button onClick={onClose} className="md:hidden">
          <X size={20} className="text-ink-500" />
        </button>
      </div>

      <nav className="mt-2 flex flex-col gap-1 px-3">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary-50 text-primary-700"
                  : "text-ink-500 hover:bg-primary-50/60"
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  </>
);

export default Sidebar;
