import React from 'react';
import { Star } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import Card from './Card';

export default function PtSessionCard({ session }) {
  const { theme } = useTheme();
  return (
    <Card className="mb-4">
      <div className="flex justify-between items-start mb-2">
        <h3 className={`font-bold ${theme.text}`}>{session.focus}</h3>
        <span className={`text-xs ${theme.textMuted}`}>{session.date}</span>
      </div>
      <p className={`text-sm ${theme.textMuted} mb-3`}>{session.notes}</p>
      <div className="flex text-yellow-500">
        {[...Array(5)].map((_, i) => (
          <Star key={i} size={14} fill={i < session.rating ? "currentColor" : "none"} className={i >= session.rating ? "text-gray-300" : ""} />
        ))}
      </div>
    </Card>
  );
}