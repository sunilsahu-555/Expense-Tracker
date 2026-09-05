import { LogOut, Menu } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-ink-300/20 bg-surface/90 px-4 py-3 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="md:hidden">
          <Menu size={22} className="text-ink-500" />
        </button>
        <h1 className="text-sm font-medium text-ink-500 sm:text-base">
          Welcome back, <span className="font-semibold text-ink-900">{user?.name}</span>
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <img
          src={user?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "U")}&background=1D3355&color=fff`}
          alt="Profile"
          className="h-8 w-8 rounded-full object-cover"
        />
        <button
          onClick={logout}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-ink-500 hover:bg-primary-50"
        >
          <LogOut size={16} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
