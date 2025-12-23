import React, { useState } from "react";
import { Menu, Bell, Search, Sun, Moon, LogOut, User } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { useMember } from "../context/MemberContext";
import { useNavigate } from "react-router-dom";

const MemberHeader = ({ setSidebarOpen }) => {
  const { theme, mode, toggleTheme } = useTheme();
  const { logout } = useAuth();
  const { member } = useMember();
  const navigate = useNavigate();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const isDark = mode === 'dark';


  const getInitials = () => {
    if (member?.name) {
      return member.name.substring(0, 2).toUpperCase();
    }
    return "M";
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const handleProfile = () => {
    setIsDropdownOpen(false);
    navigate("/dashboard/profile");
  };

  return (
    <header
      className={`sticky top-0 z-40 h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8 border-b ${theme.border} ${isDark ? "bg-zinc-950/80" : "bg-white/80"} backdrop-blur-md transition-colors duration-300`}
    >
      {/* Left: Mobile Menu Trigger */}
      <div className="flex items-center gap-4">
        {/* {setSidebarOpen && (
          <button
            onClick={() => setSidebarOpen(true)}
            className={`lg:hidden p-2 rounded-md ${theme.textMuted} hover:bg-slate-100 dark:hover:bg-zinc-800`}
          >
            <Menu className="w-6 h-6" />
          </button>
        )} */}
        <h1 className={`text-lg font-bold tracking-tight ${theme.text}`}>Tungsten</h1>
      </div>

      {/* Center: Search (Desktop) */}
      <div className="hidden md:flex items-center flex-1 max-w-md mx-8">
        <div className="relative w-full group">
          <Search
            className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 ${theme.textMuted}`}
          />
          <input
            type="text"
            placeholder="Search classes, trainers..."
            className={`w-full pl-10 pr-4 py-2 text-sm rounded-full border focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${isDark
              ? "bg-zinc-900 border-zinc-800 text-white placeholder-zinc-500"
              : "bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400"
              }`}
          />
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className={`p-2 rounded-full transition-colors ${theme.textMuted} hover:bg-slate-100 dark:hover:bg-zinc-800`}
        >
          {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Notifications */}
        <button
          className={`relative p-2 rounded-full transition-colors ${theme.textMuted} hover:bg-slate-100 dark:hover:bg-zinc-800`}
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-2 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white dark:ring-zinc-950 animate-pulse"></span>
        </button>

        {/* --- USER DROPDOWN --- */}
        <div className="relative">
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="w-9 h-9 rounded-full bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center text-white text-xs font-bold shadow-md hover:shadow-lg transition-all active:scale-95"
          >
            {getInitials()}
          </button>

          {/* Dropdown Menu */}
          {isDropdownOpen && (
            <>
              {/* Invisible backdrop to close menu when clicking outside */}
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsDropdownOpen(false)}
              />

              <div className={`absolute right-0 mt-2 w-48 rounded-xl shadow-lg ring-1 ring-black ring-opacity-5 z-50 overflow-hidden transform transition-all duration-200 origin-top-right ${isDark ? "bg-zinc-900 border border-zinc-800" : "bg-white border border-slate-100"}`}>

                {/* User Info (Small Header in Dropdown) */}
                <div className={`px-4 py-3 border-b ${isDark ? "border-zinc-800" : "border-slate-100"}`}>
                  <p className={`text-sm font-medium ${theme.text}`}>{member?.name || "Member"}</p>
                  <p className={`text-xs truncate ${theme.textMuted}`}>{member?.email || "user@tungsten.com"}</p>
                </div>

                <div className="py-1">
                  <button
                    onClick={handleProfile}
                    className={`w-full flex items-center px-4 py-2 text-sm gap-2 transition-colors ${isDark ? "text-zinc-300 hover:bg-zinc-800 hover:text-white" : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"}`}
                  >
                    <User className="w-4 h-4" />
                    Profile
                  </button>

                  <button
                    onClick={handleLogout}
                    className={`w-full flex items-center px-4 py-2 text-sm gap-2 transition-colors text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10`}
                  >
                    <LogOut className="w-4 h-4" />
                    Log out
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default MemberHeader;