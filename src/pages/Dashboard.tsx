import { useEventStore } from '../store/useEventStore';
import { useGuestStore } from '../store/useGuestStore';
import { useExpenseStore } from '../store/useExpenseStore';
import { motion } from 'motion/react';
import { 
  Users, 
  Calendar, 
  TrendingUp, 
  Wallet, 
  ArrowUpRight, 
  ArrowDownRight 
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { formatCurrency, formatDate } from '../lib/utils';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { events } = useEventStore();
  const { guests } = useGuestStore();
  const { expenses } = useExpenseStore();

  const totalRevenue = guests.reduce((sum, guest) => {
    const event = events.find(e => e.id === guest.eventId);
    return sum + (guest.seatsCount * (event?.seatPrice || 0));
  }, 0);

  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const totalProfit = totalRevenue - totalExpenses;

  const stats = [
    { label: 'Total Events', value: events.length, icon: Calendar, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Total Guests', value: guests.length, icon: Users, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { label: 'Total Revenue', value: formatCurrency(totalRevenue), icon: TrendingUp, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: 'Total Profit', value: formatCurrency(totalProfit), icon: Wallet, color: 'text-[#ff4da6]', bg: 'bg-[#ff4da6]/10' },
  ];

  const chartData = events.slice(-6).map(event => {
    const eventGuests = guests.filter(g => g.eventId === event.id);
    const eventExpenses = expenses.filter(e => e.eventId === event.id);
    const revenue = eventGuests.reduce((sum, g) => sum + (g.seatsCount * event.seatPrice), 0);
    const expense = eventExpenses.reduce((sum, e) => sum + e.amount, 0);
    return {
      name: event.name.substring(0, 10),
      revenue,
      expense,
      profit: revenue - expense
    };
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-500">Welcome back to Trip Up Cumilla management portal.</p>
        </div>
        <div className="flex items-center gap-2 bg-[#1a1a24] px-4 py-2 rounded-xl border border-white/5">
          <span className="text-sm text-gray-400">Today:</span>
          <span className="text-sm font-medium">{formatDate(new Date())}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-[#1a1a24] p-6 rounded-3xl border border-white/5 relative overflow-hidden group"
          >
            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110", stat.bg)}>
              <stat.icon className={cn("w-6 h-6", stat.color)} />
            </div>
            <p className="text-gray-500 text-sm mb-1">{stat.label}</p>
            <h3 className="text-2xl font-bold">{stat.value}</h3>
            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
              <ArrowUpRight className="w-5 h-5 text-gray-600" />
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-[#1a1a24] p-8 rounded-3xl border border-white/5"
        >
          <h3 className="text-xl font-bold mb-6">Revenue vs Expenses</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="name" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `৳${value/1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1a1a24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#10b981" fillOpacity={1} fill="url(#colorRevenue)" strokeWidth={3} />
                <Area type="monotone" dataKey="expense" stroke="#ef4444" fillOpacity={1} fill="url(#colorExpense)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-[#1a1a24] p-8 rounded-3xl border border-white/5"
        >
          <h3 className="text-xl font-bold mb-6">Profit Analysis</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="name" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `৳${value/1000}k`} />
                <Tooltip 
                  cursor={{ fill: '#ffffff05' }}
                  contentStyle={{ backgroundColor: '#1a1a24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Bar dataKey="profit" fill="#ff4da6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-[#1a1a24] p-8 rounded-3xl border border-white/5">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold">Upcoming Events</h3>
            <Link to="/events" className="text-[#ff4da6] text-sm hover:underline">View All</Link>
          </div>
          <div className="space-y-4">
            {events.slice(0, 4).map((event) => (
              <div key={event.id} className="flex items-center justify-between p-4 rounded-2xl bg-[#0f0f14] border border-white/5 hover:border-[#ff4da6]/30 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#1a1a24] flex flex-col items-center justify-center text-xs">
                    <span className="text-[#ff4da6] font-bold">{new Date(event.departureDate).getDate()}</span>
                    <span className="text-gray-500 uppercase">{new Date(event.departureDate).toLocaleString('default', { month: 'short' })}</span>
                  </div>
                  <div>
                    <h4 className="font-bold">{event.name}</h4>
                    <p className="text-sm text-gray-500">{event.destination}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold">{formatCurrency(event.seatPrice)}</p>
                  <p className="text-xs text-gray-500">{event.totalSeats} seats</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#1a1a24] p-8 rounded-3xl border border-white/5">
          <h3 className="text-xl font-bold mb-6">Recent Guests</h3>
          <div className="space-y-6">
            {guests.slice(0, 5).map((guest) => (
              <div key={guest.id} className="flex items-center gap-4">
                <img 
                  src={`https://api.dicebear.com/7.x/initials/svg?seed=${guest.name}`} 
                  alt={guest.name} 
                  className="w-10 h-10 rounded-xl"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold truncate">{guest.name}</h4>
                  <p className="text-xs text-gray-500 truncate">{guest.phone}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-500">Paid</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
