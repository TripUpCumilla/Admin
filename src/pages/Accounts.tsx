import { useEventStore } from '../store/useEventStore';
import { useGuestStore } from '../store/useGuestStore';
import { useExpenseStore } from '../store/useExpenseStore';
import { motion } from 'motion/react';
import { Wallet, TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { Link } from 'react-router-dom';

export default function Accounts() {
  const { events } = useEventStore();
  const { guests } = useGuestStore();
  const { expenses } = useExpenseStore();

  const eventStats = events.map(event => {
    const eventGuests = guests.filter(g => g.eventId === event.id);
    const eventExpenses = expenses.filter(e => e.eventId === event.id);
    
    const revenue = eventGuests.reduce((sum, g) => sum + (g.seatsCount * event.seatPrice), 0);
    const expense = eventExpenses.reduce((sum, e) => sum + e.amount, 0);
    const profit = revenue - expense;
    
    return {
      ...event,
      revenue,
      expense,
      profit
    };
  });

  const totalRevenue = eventStats.reduce((sum, s) => sum + s.revenue, 0);
  const totalExpense = eventStats.reduce((sum, s) => sum + s.expense, 0);
  const totalProfit = totalRevenue - totalExpense;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Accounts</h1>
          <p className="text-gray-500">Financial overview and profit/loss analysis.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#1a1a24] p-8 rounded-3xl border border-white/5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-4">
            <TrendingUp className="w-6 h-6 text-emerald-500" />
          </div>
          <p className="text-gray-500 text-sm mb-1">Total Revenue</p>
          <h3 className="text-3xl font-bold text-emerald-500">{formatCurrency(totalRevenue)}</h3>
        </div>
        <div className="bg-[#1a1a24] p-8 rounded-3xl border border-white/5">
          <div className="w-12 h-12 rounded-2xl bg-red-500/10 flex items-center justify-center mb-4">
            <TrendingDown className="w-6 h-6 text-red-500" />
          </div>
          <p className="text-gray-500 text-sm mb-1">Total Expenses</p>
          <h3 className="text-3xl font-bold text-red-500">{formatCurrency(totalExpense)}</h3>
        </div>
        <div className="bg-[#1a1a24] p-8 rounded-3xl border border-white/5">
          <div className="w-12 h-12 rounded-2xl bg-[#ff4da6]/10 flex items-center justify-center mb-4">
            <Wallet className="w-6 h-6 text-[#ff4da6]" />
          </div>
          <p className="text-gray-500 text-sm mb-1">Total Net Profit</p>
          <h3 className={cn("text-3xl font-bold", totalProfit >= 0 ? "text-[#ff4da6]" : "text-red-500")}>
            {formatCurrency(totalProfit)}
          </h3>
        </div>
      </div>

      <div className="bg-[#1a1a24] rounded-3xl border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-[#0f0f14] text-gray-500 text-xs uppercase tracking-wider">
                <th className="px-8 py-5 font-bold">Event Name</th>
                <th className="px-8 py-5 font-bold">Revenue</th>
                <th className="px-8 py-5 font-bold">Expense</th>
                <th className="px-8 py-5 font-bold">Profit/Loss</th>
                <th className="px-8 py-5 font-bold text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {eventStats.map((stat) => (
                <tr key={stat.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-8 py-5 font-bold">{stat.name}</td>
                  <td className="px-8 py-5 text-emerald-500 font-medium">{formatCurrency(stat.revenue)}</td>
                  <td className="px-8 py-5 text-red-500 font-medium">{formatCurrency(stat.expense)}</td>
                  <td className="px-8 py-5">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-xs font-bold",
                      stat.profit >= 0 ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500"
                    )}>
                      {formatCurrency(stat.profit)}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <Link to={`/events/${stat.id}`} className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white inline-flex items-center gap-2">
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
