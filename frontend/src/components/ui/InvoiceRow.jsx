import React from 'react';
import { Badge } from './Badge';
import { useTheme } from '../../context/ThemeContext';

export default function InvoiceRow({ invoice }) {
  const { theme } = useTheme();
  return (
    <div className={`flex justify-between items-center py-3 border-b ${theme.border} last:border-0`}>
      <div>
        <p className={`text-sm font-medium ${theme.text}`}>{invoice.amount}</p>
        <p className={`text-xs ${theme.textMuted}`}>{invoice.date}</p>
      </div>
      <Badge status={invoice.status} />
    </div>
  );
}