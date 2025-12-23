import React, { useState } from "react";
import {
  X,
  Dumbbell,
  Crown,
  LayoutDashboard,
  Calendar,
  CreditCard,
  User,
  Activity,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: <LayoutDashboard size={20} /> },
  { to: "/dashboard/sessions", label: "My Sessions", icon: <Calendar size={20} /> },
  { to: "/dashboard/pt", label: "Personal Training", icon: <Dumbbell size={20} /> },
  { to: "/dashboard/membership", label: "Membership", icon: <CreditCard size={20} /> },
  { to: "/dashboard/profile", label: "Profile", icon: <User size={20} /> },
  { to: "/dashboard/classes", label: "Classes", icon: <Activity size={20} /> },
];

const MemberSidebar = ({ sidebarOpen, setSidebarOpen }) => {
  const { mode } = useTheme();
  const isDark = mode === "dark";

  const [isCollapsed, setIsCollapsed] = useState(true);

  const themeClasses = isDark
    ? "bg-zinc-950 border-zinc-800 text-zinc-300"
    : "bg-white border-slate-200 text-slate-600";

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={`fixed inset-0 z-20 bg-black/50 lg:hidden transition-opacity ${sidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        onClick={() => setSidebarOpen(false)}
      />

      <div
        className={`fixed inset-y-0 left-0 z-30 transform transition-all duration-300 ease-in-out lg:translate-x-0
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        ${isCollapsed ? "lg:w-20" : "lg:w-64"} w-64`}
        onMouseEnter={() => setIsCollapsed(false)}
        onMouseLeave={() => setIsCollapsed(true)}
      >
        <div className={`flex h-full flex-col overflow-y-auto no-scrollbar border-r ${themeClasses}`}>

          {/* Close button mobile */}
          <button
            onClick={() => setSidebarOpen(false)}
            className={`absolute top-4 right-4 lg:hidden ${isDark ? "text-zinc-400 hover:text-white" : "text-slate-500 hover:text-slate-800"
              }`}
          >
            <X className="h-6 w-6" />
          </button>

          {/* Logo */}
          <div
            className={`flex items-center space-x-3 p-4 h-20 ${isDark ? "border-b border-zinc-800" : "border-b border-slate-200"
              }`}
          >
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-500 text-white shadow-sm">
              <Dumbbell className="h-6 w-6" />
              <div className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-yellow-400">
                <Crown className="h-2 w-2 text-yellow-900" />
              </div>
            </div>

            <div
              className={`flex-1 overflow-hidden transition-opacity duration-200 ${isCollapsed ? "lg:opacity-0 lg:w-0" : "opacity-100"
                }`}
            >
              <h1 className={`text-lg font-bold whitespace-nowrap ${isDark ? "text-white" : "text-slate-900"}`}>Tungsten</h1>
              <p className="text-sm font-medium text-orange-500 whitespace-nowrap">Fitness Club</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-4 space-y-1">
            {!isCollapsed && (
              <div className="mb-4 px-3">
                <h3 className={`text-xs font-semibold uppercase tracking-wider ${isDark ? "text-zinc-500" : "text-slate-400"}`}>
                  Menu
                </h3>
              </div>
            )}

            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/dashboard"}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `w-full flex items-center rounded-lg px-3 py-3 text-sm font-medium transition-colors ${isActive
                    ? "bg-orange-500 text-white shadow-sm"
                    : isDark
                      ? "hover:bg-zinc-800 hover:text-white"
                      : "hover:bg-slate-100 hover:text-slate-900"
                  }`
                }
                title={item.label}
              >
                <span className="shrink-0">{item.icon}</span>

                <span
                  className={`flex-1 ml-3 whitespace-nowrap transition-opacity duration-200 ${isCollapsed ? "lg:opacity-0 lg:w-0 hidden lg:block" : "opacity-100"
                    }`}
                >
                  {item.label}
                </span>


                <span className="lg:hidden ml-3">{item.label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Footer */}
          {!isCollapsed && (
            <div className={`p-4 ${isDark ? "border-t border-zinc-800" : "border-t border-slate-200"}`}>
              <div className={`rounded-xl p-4 ${isDark ? "bg-zinc-900" : "bg-orange-50"}`}>
                <h4 className={`text-sm font-bold mb-1 ${isDark ? "text-white" : "text-slate-900"}`}>Need Help?</h4>
                <button className="w-full mt-2 py-2 text-xs font-semibold text-orange-600 bg-white rounded-lg shadow-sm hover:bg-orange-50">
                  Support
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default MemberSidebar;
