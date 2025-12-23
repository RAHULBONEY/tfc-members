
import React from "react";
import { useTheme } from "../../context/ThemeContext"; 

export default function ProgressBar({ current, total }) {
  const { mode } = useTheme();

  const percentage = total > 0 ? Math.min(100, (current / total) * 100) : 0;
  const barColor = mode === "dark" ? "bg-[#F8B319]" : "bg-orange-500";

  return (
    <div className="w-full h-2.5 bg-gray-200 dark:bg-zinc-700 rounded-full mt-2 overflow-hidden">
      <div
        className={`h-full ${barColor} transition-all duration-500`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}
