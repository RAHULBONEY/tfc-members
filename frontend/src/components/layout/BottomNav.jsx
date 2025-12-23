import React from "react";
import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    CalendarDays,
    Dumbbell,
    CreditCard,
    User,
    Users,
    Activity,
} from "lucide-react";

const NAV_ITEMS = [
    { to: "/dashboard", label: "Home", icon: <LayoutDashboard size={26} />, exact: true },
    // { to: "/dashboard/sessions", label: "Sessions", icon: <CalendarDays size={22} /> },
    { to: "/dashboard/pt", label: "PT", icon: <Dumbbell size={26} /> },
    // { to: "/dashboard/membership", label: "Plan", icon: <CreditCard size={22} /> },
    { to: "/dashboard/community", label: "Community", icon: <Users size={26} /> },
    { to: "/dashboard/classes", label: "Classes", icon: <Activity size={26} /> },
    { to: "/dashboard/profile", label: "Profile", icon: <User size={26} /> },

];

export default function BottomNav() {
    return (
        <div className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/80 backdrop-blur-lg supports-[backdrop-filter]:bg-background/60">
            <nav className="flex h-20 items-center justify-around px-2 md:justify-center md:gap-10">
                {NAV_ITEMS.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.exact}
                        className={({ isActive }) =>
                            `flex flex-col items-center justify-center gap-1 rounded-lg p-2 transition-colors duration-200 
              ${isActive
                                ? "text-primary font-medium"
                                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                            }`
                        }
                    >
                        {item.icon}
                        <span className="text-[10px] md:text-xs">{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="h-safe-bottom bg-background/80 backdrop-blur-lg w-full" />
        </div>
    );
}