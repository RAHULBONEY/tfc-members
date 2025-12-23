import React from 'react';
import { useTheme } from '../../context/ThemeContext';

export default function ProfileStatsRow({ label, value }) {
  const { theme } = useTheme();
  return (
    <div className={`p-4 rounded-xl border ${theme.border} text-center`}>
      <p className={`text-xs uppercase font-semibold ${theme.textMuted}`}>{label}</p>
      <p className={`text-lg font-bold ${theme.text} mt-1`}>{value || "—"}</p>
    </div>
  );
}