// src/components/SessionListItem.jsx
import React from "react";
import Badge from "./Badge";
import { useTheme } from "../../context/ThemeContext";

export default function SessionListItem({ session }) {
  const { theme } = useTheme();

  return (
    <div className="mb-3">
      <div
        className={`flex items-center justify-between px-4 py-3 rounded-xl border ${theme.border} bg-white dark:bg-zinc-900 shadow-sm`}
      >
        <div>
          <p className={`font-medium ${theme.text}`}>{session.type}</p>
          <p className={`text-xs ${theme.textMuted}`}>
            {session.date} • {session.time}
          </p>
        </div>
        <Badge status={session.status} />
      </div>
    </div>
  );
}
