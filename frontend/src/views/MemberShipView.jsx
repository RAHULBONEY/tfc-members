import React from 'react';
import { MOCK_DATA } from '../data/mock';
import { useTheme } from '../context/ThemeContext';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '@/components/ui/Button';
import InvoiceRow from '../components/ui/InvoiceRow';

export default function MembershipView() {
  const { theme } = useTheme();
  const { membership } = MOCK_DATA;
  const isActive = membership.status === "Active";

  return (
    <div className="space-y-6">
      <h2 className={`text-xl font-bold ${theme.text}`}>Membership</h2>


      <Card>
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4">
          <div>

            <div className="flex items-center gap-2 mb-1">
              <span className={`text-sm font-medium ${theme.textMuted}`}>Current Plan</span>
              <Badge status={membership.status} />
            </div>
            <h2 className={`text-2xl font-bold ${theme.text}`}>{membership.plan}</h2>
            <p className={`text-lg font-medium ${theme.textMuted}`}>{membership.price}</p>
          </div>

          {isActive && (
            <div className="flex gap-2 w-full sm:w-auto">
              <Button className="flex-1 sm:flex-none">Renew</Button>
              <Button variant="outline" className="flex-1 sm:flex-none">Freeze</Button>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className={theme.textMuted}>
            {isActive
              ? `Renews automatically on ${membership.renewalDate}`
              : "Your membership is currently inactive."}
          </span>
        </div>
      </Card>


      <div>
        <h3 className={`font-semibold ${theme.text} mb-3`}>Payment History</h3>
        <Card className="p-0 overflow-hidden">
          {membership.invoices.map(inv => (
            <div key={inv.id} className="px-5">
              <InvoiceRow invoice={inv} />
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}