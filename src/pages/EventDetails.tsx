import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useEventStore } from '../store/useEventStore';
import { useGuestStore, Guest } from '../store/useGuestStore';
import { useExpenseStore, Expense } from '../store/useExpenseStore';
import { useAuthStore } from '../store/useAuthStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Users, 
  Receipt, 
  Wallet, 
  Plus, 
  Download, 
  Trash2, 
  Edit2, 
  X,
  Phone,
  MapPin,
  Info,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { formatCurrency, formatDate } from '../lib/utils';
import jsPDF from 'jspdf';
import domtoimage from 'dom-to-image-more';

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { events, updateEvent } = useEventStore();
  const { guests, addGuest, updateGuest, deleteGuest } = useGuestStore();
  const { expenses, addExpense, deleteExpense } = useExpenseStore();
  const { user } = useAuthStore();
  const { settings } = useSettingsStore();

  const [activeTab, setActiveTab] = useState<'guests' | 'expenses' | 'seats'>('guests');
  const [isGuestModalOpen, setIsGuestModalOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);

  const event = events.find(e => e.id === id);
  const eventGuests = guests.filter(g => g.eventId === id);
  const eventExpenses = expenses.filter(e => e.eventId === id);

  const totalRevenue = eventGuests.reduce((sum, g) => sum + (g.seatsCount * (event?.seatPrice || 0)), 0);
  const totalAdvance = eventGuests.reduce((sum, g) => sum + g.advancePaid, 0);
  const totalDue = totalRevenue - totalAdvance;
  const totalExpense = eventExpenses.reduce((sum, e) => sum + e.amount, 0);
  const profit = totalRevenue - totalExpense;

  const bookedSeats = useMemo(() => {
    const seats = new Set<string>();
    eventGuests.forEach(g => g.seatNumbers.forEach(s => seats.add(s)));
    return seats;
  }, [eventGuests]);

  const seatLayout = useMemo(() => {
    const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K'];
    return rows.map(row => {
      const count = row === 'K' ? 5 : 4;
      return {
        row,
        seats: Array.from({ length: count }, (_, i) => `${row}${i + 1}`)
      };
    });
  }, []);

  const handleSeatClick = async (seatNum: string) => {
    const guest = eventGuests.find(g => g.seatNumbers.includes(seatNum));
    if (guest) {
      if (confirm(`Unbook seat ${seatNum} from ${guest.name}?`)) {
        const newSeats = guest.seatNumbers.filter(s => s !== seatNum);
        if (newSeats.length === 0) {
          await deleteGuest(guest.id);
        } else {
          await updateGuest(guest.id, { 
            seatNumbers: newSeats,
            seatsCount: newSeats.length
          });
        }
      }
    } else {
      setEditingGuest(null);
      setGuestForm({
        name: '',
        phone: '',
        address: '',
        seatsCount: 1,
        seatNumbers: [seatNum],
        advancePaid: 0,
        notes: '',
      });
      setIsGuestModalOpen(true);
    }
  };

  const [guestForm, setGuestForm] = useState({
    name: '',
    phone: '',
    address: '',
    seatsCount: 1,
    seatNumbers: [] as string[],
    advancePaid: 0,
    notes: '',
  });

  const [expenseForm, setExpenseForm] = useState({
    title: '',
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  if (!event) return <div>Event not found</div>;

  const handleGuestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !id) return;

    const data = {
      ...guestForm,
      userId: user.uid,
      eventId: id,
    };

    if (editingGuest) {
      await updateGuest(editingGuest.id, data);
    } else {
      await addGuest(data);
    }
    setIsGuestModalOpen(false);
    setEditingGuest(null);
    setGuestForm({ name: '', phone: '', address: '', seatsCount: 1, seatNumbers: [], advancePaid: 0, notes: '' });
  };

  const handleExpenseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !id) return;

    await addExpense({
      ...expenseForm,
      userId: user.uid,
      eventId: id,
    });
    setIsExpenseModalOpen(false);
    setExpenseForm({ title: '', amount: 0, date: new Date().toISOString().split('T')[0], notes: '' });
  };

  const exportPDF = async () => {
    const element = document.getElementById('pdf-report-container');
    if (!element) return;

    // Show the hidden element temporarily for capture
    element.style.display = 'block';

    try {
      const dataUrl = await domtoimage.toPng(element, {
        bgcolor: '#ffffff',
        quality: 1,
        style: {
          'font-family': 'sans-serif',
          'color': '#000000'
        }
      });

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const imgProps = pdf.getImageProperties(dataUrl);
      const h = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, h);
      pdf.save(`${event.name}-Guest-List.pdf`);
    } catch (error) {
      console.error('PDF Export failed:', error);
      alert('PDF Export failed. Please try again.');
    } finally {
      element.style.display = 'none';
    }
  };

  return (
    <div className="space-y-8">
      {/* Hidden element for PDF Export */}
      <div id="pdf-report-container" style={{ display: 'none', width: '210mm', minHeight: '297mm', backgroundColor: 'white', color: 'black', position: 'relative' }}>
        {/* Header Section */}
        <div style={{ padding: '60px 40px 20px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <h1 style={{ fontSize: '36px', fontWeight: 'bold', color: '#0f172a', margin: 0, letterSpacing: '-0.04em' }}>Trip Up Cumilla</h1>
            <p style={{ fontSize: '14px', color: '#64748b', margin: '4px 0 0 0', fontWeight: '500' }}>Your One and Only Trusted Travel Partner</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: '12px', color: '#64748b', margin: 0, fontWeight: 'bold' }}>{new Date().toLocaleDateString()}</p>
            <p style={{ fontSize: '10px', color: '#94a3b8', margin: '2px 0 0 0' }}>{user?.email}</p>
          </div>
        </div>

        <div style={{ padding: '20px 40px' }}>
          {/* Section: Event Overview */}
          <div style={{ marginBottom: '40px' }}>
            <div style={{ marginBottom: '20px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#0f172a', margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Event Overview</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '30px' }}>
              <div>
                <p style={{ fontSize: '11px', color: '#64748b', margin: 0, textTransform: 'uppercase', fontWeight: '600' }}>Event Name</p>
                <p style={{ fontSize: '16px', color: '#1e293b', margin: '4px 0 0 0', fontWeight: 'bold' }}>{event.name}</p>
              </div>
              <div>
                <p style={{ fontSize: '11px', color: '#64748b', margin: 0, textTransform: 'uppercase', fontWeight: '600' }}>Destination</p>
                <p style={{ fontSize: '16px', color: '#1e293b', margin: '4px 0 0 0', fontWeight: 'bold' }}>{event.destination}</p>
              </div>
              <div>
                <p style={{ fontSize: '11px', color: '#64748b', margin: 0, textTransform: 'uppercase', fontWeight: '600' }}>Departure Date</p>
                <p style={{ fontSize: '14px', color: '#1e293b', margin: '4px 0 0 0', fontWeight: 'bold' }}>{formatDate(event.departureDate)}</p>
              </div>
              <div>
                <p style={{ fontSize: '11px', color: '#64748b', margin: 0, textTransform: 'uppercase', fontWeight: '600' }}>Return Date</p>
                <p style={{ fontSize: '14px', color: '#1e293b', margin: '4px 0 0 0', fontWeight: 'bold' }}>{formatDate(event.returnDate)}</p>
              </div>
            </div>
          </div>

          {/* Section: Guest List */}
          <div style={{ marginTop: '20px' }}>
            <div style={{ padding: '0 0 15px 0', marginBottom: '10px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#0f172a', margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Guest List & Seat Assignments</h2>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#f1f5f9' }}>
                  <th style={{ textAlign: 'left', padding: '12px 24px', fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: '700', borderBottom: '1px solid #e2e8f0' }}>Guest Name</th>
                  <th style={{ textAlign: 'left', padding: '12px 24px', fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: '700', borderBottom: '1px solid #e2e8f0' }}>Phone</th>
                  <th style={{ textAlign: 'left', padding: '12px 24px', fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: '700', borderBottom: '1px solid #e2e8f0' }}>Seats</th>
                  <th style={{ textAlign: 'right', padding: '12px 24px', fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: '700', borderBottom: '1px solid #e2e8f0' }}>Paid</th>
                  <th style={{ textAlign: 'right', padding: '12px 24px', fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: '700', borderBottom: '1px solid #e2e8f0' }}>Due</th>
                </tr>
              </thead>
              <tbody>
                {eventGuests.map((guest, idx) => (
                  <tr key={guest.id} style={{ backgroundColor: idx % 2 === 0 ? 'white' : '#f8fafc' }}>
                    <td style={{ padding: '16px 24px', fontSize: '13px', fontWeight: 'bold', color: '#1e293b', borderBottom: '1px solid #f1f5f9' }}>{guest.name}</td>
                    <td style={{ padding: '16px 24px', fontSize: '13px', color: '#475569', borderBottom: '1px solid #f1f5f9' }}>{guest.phone}</td>
                    <td style={{ padding: '16px 24px', fontSize: '13px', borderBottom: '1px solid #f1f5f9' }}>
                      <span style={{ backgroundColor: '#eff6ff', color: '#2563eb', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                        {guest.seatNumbers.join(', ')}
                      </span>
                    </td>
                    <td style={{ padding: '16px 24px', fontSize: '13px', textAlign: 'right', fontWeight: 'bold', color: '#10b981', borderBottom: '1px solid #f1f5f9' }}>{formatCurrency(guest.advancePaid)}</td>
                    <td style={{ padding: '16px 24px', fontSize: '13px', textAlign: 'right', fontWeight: 'bold', color: '#ef4444', borderBottom: '1px solid #f1f5f9' }}>
                      {formatCurrency((guest.seatsCount * event.seatPrice) - guest.advancePaid)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Section */}
        <div style={{ position: 'absolute', bottom: 0, width: '100%', padding: '20px 40px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8fafc' }}>
          <p style={{ fontSize: '10px', color: '#94a3b8', margin: 0, fontWeight: '500' }}>Trip Up Cumilla - Professional Travel Management System</p>
          <p style={{ fontSize: '10px', color: '#94a3b8', margin: 0, fontWeight: '500' }}>Page 1 of 1</p>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <button 
          onClick={() => navigate('/events')}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Events
        </button>
        <button
          onClick={exportPDF}
          className="bg-white/5 hover:bg-white/10 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-all border border-white/5"
        >
          <Download className="w-4 h-4" />
          Export PDF
        </button>
      </div>

      <div id="pdf-content" className="space-y-8 p-4">
        {/* Event Header */}
        <div className="bg-[#1a1a24] p-8 rounded-3xl border border-white/5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#ff4da6]/5 blur-3xl rounded-full -mr-32 -mt-32" />
          <div className="relative flex flex-col md:flex-row justify-between gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ff4da6]/10 text-[#ff4da6] text-xs font-bold uppercase tracking-wider">
                  Event Details
                </div>
                <select
                  value={event.status || 'upcoming'}
                  onChange={async (e) => {
                    await updateEvent(event.id, { status: e.target.value as any });
                  }}
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border-none outline-none cursor-pointer",
                    event.status === 'completed' ? "bg-emerald-500/10 text-emerald-500" :
                    event.status === 'ongoing' ? "bg-blue-500/10 text-blue-500" :
                    "bg-[#ff4da6]/10 text-[#ff4da6]"
                  )}
                >
                  <option value="upcoming" className="bg-[#1a1a24]">Upcoming</option>
                  <option value="ongoing" className="bg-[#1a1a24]">Ongoing</option>
                  <option value="completed" className="bg-[#1a1a24]">Completed</option>
                </select>
              </div>
              <h1 className="text-4xl font-bold">{event.name}</h1>
              <div className="flex flex-wrap gap-6 text-gray-400">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#ff4da6]" />
                  {event.destination}
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#ff4da6]" />
                  {bookedSeats.size} / {event.totalSeats} Seats Booked
                </div>
                <div className="flex items-center gap-2">
                  <Info className="w-4 h-4 text-[#ff4da6]" />
                  Hosts: {event.hosts.join(', ')}
                </div>
              </div>
            </div>
            <div className="bg-[#0f0f14] p-6 rounded-2xl border border-white/5 min-w-[240px]">
              <p className="text-gray-500 text-sm mb-1">Total Possible Revenue</p>
              <h2 className="text-3xl font-bold text-emerald-500">{formatCurrency(event.seatPrice * event.totalSeats)}</h2>
              <div className="mt-4 pt-4 border-t border-white/5 flex justify-between text-sm">
                <span className="text-gray-500">Price per seat:</span>
                <span className="font-bold">{formatCurrency(event.seatPrice)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Financial Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-[#1a1a24] p-6 rounded-3xl border border-white/5">
            <p className="text-gray-500 text-sm mb-1">Current Revenue</p>
            <h3 className="text-2xl font-bold text-emerald-500">{formatCurrency(totalRevenue)}</h3>
          </div>
          <div className="bg-[#1a1a24] p-6 rounded-3xl border border-white/5">
            <p className="text-gray-500 text-sm mb-1">Total Expenses</p>
            <h3 className="text-2xl font-bold text-red-500">{formatCurrency(totalExpense)}</h3>
          </div>
          <div className="bg-[#1a1a24] p-6 rounded-3xl border border-white/5">
            <p className="text-gray-500 text-sm mb-1">Net Profit</p>
            <h3 className={cn("text-2xl font-bold", profit >= 0 ? "text-[#ff4da6]" : "text-red-500")}>
              {formatCurrency(profit)}
            </h3>
          </div>
          <div className="bg-[#1a1a24] p-6 rounded-3xl border border-white/5">
            <p className="text-gray-500 text-sm mb-1">Total Due</p>
            <h3 className="text-2xl font-bold text-orange-500">{formatCurrency(totalDue)}</h3>
          </div>
        </div>

        {/* Tabs */}
        <div className="space-y-6">
          <div className="flex gap-4 border-b border-white/5">
            {[
              { id: 'guests', label: 'Guests', icon: Users },
              { id: 'expenses', label: 'Expenses', icon: Receipt },
              { id: 'seats', label: 'Seat Map', icon: Wallet },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all relative",
                  activeTab === tab.id ? "text-[#ff4da6]" : "text-gray-500 hover:text-white"
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#ff4da6]" />
                )}
              </button>
            ))}
          </div>

          {activeTab === 'guests' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold">Guest List ({eventGuests.length})</h3>
                <button 
                  onClick={() => setIsGuestModalOpen(true)}
                  className="bg-[#ff4da6] hover:bg-[#ff85c2] text-white px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-bold transition-all"
                >
                  <Plus className="w-4 h-4" />
                  Add Guest
                </button>
              </div>
              <div className="grid gap-4">
                {eventGuests.map((guest) => (
                  <div key={guest.id} className="bg-[#1a1a24] p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row justify-between gap-6 group">
                    <div className="flex gap-4">
                      <div className="w-12 h-12 rounded-xl bg-[#0f0f14] flex items-center justify-center font-bold text-[#ff4da6]">
                        {guest.name[0]}
                      </div>
                      <div>
                        <h4 className="font-bold text-lg">{guest.name}</h4>
                        <div className="flex flex-wrap gap-4 mt-1 text-sm text-gray-500">
                          <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {guest.phone}</span>
                          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {guest.address}</span>
                        </div>
                        <div className="mt-3 flex gap-2">
                          {guest.seatNumbers.map(s => (
                            <span key={s} className="px-2 py-1 rounded-lg bg-[#ff4da6]/10 text-[#ff4da6] text-xs font-bold">Seat {s}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col md:items-end justify-between gap-4">
                      <div className="text-right">
                        <p className="text-xs text-gray-500 uppercase mb-1">Payment Status</p>
                        <div className="flex items-center gap-2">
                          <span className="font-bold">{formatCurrency(guest.advancePaid)} paid</span>
                          <span className="text-gray-500">/</span>
                          <span className="text-orange-500 font-bold">{formatCurrency((guest.seatsCount * event.seatPrice) - guest.advancePaid)} due</span>
                        </div>
                      </div>
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => {
                            setEditingGuest(guest);
                            setGuestForm({ ...guest });
                            setIsGuestModalOpen(true);
                          }}
                          className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => deleteGuest(guest.id)}
                          className="p-2 rounded-lg hover:bg-red-500/10 text-gray-400 hover:text-red-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'expenses' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold">Expenses</h3>
                <button 
                  onClick={() => setIsExpenseModalOpen(true)}
                  className="bg-[#ff4da6] hover:bg-[#ff85c2] text-white px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-bold transition-all"
                >
                  <Plus className="w-4 h-4" />
                  Add Expense
                </button>
              </div>
              <div className="bg-[#1a1a24] rounded-2xl border border-white/5 overflow-hidden">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-[#0f0f14] text-gray-500 text-xs uppercase tracking-wider">
                      <th className="px-6 py-4 font-bold">Title</th>
                      <th className="px-6 py-4 font-bold">Date</th>
                      <th className="px-6 py-4 font-bold">Amount</th>
                      <th className="px-6 py-4 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {eventExpenses.map((exp) => (
                      <tr key={exp.id} className="hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4">
                          <p className="font-bold">{exp.title}</p>
                          <p className="text-xs text-gray-500">{exp.notes}</p>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-400">{formatDate(exp.date)}</td>
                        <td className="px-6 py-4 font-bold text-red-500">{formatCurrency(exp.amount)}</td>
                        <td className="px-6 py-4 text-right">
                          <button 
                            onClick={() => deleteExpense(exp.id)}
                            className="p-2 rounded-lg hover:bg-red-500/10 text-gray-400 hover:text-red-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'seats' && (
            <div className="bg-[#1a1a24] p-8 rounded-3xl border border-white/5">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-xl font-bold">Bus Seat Layout</h3>
                  <p className="text-sm text-gray-500">Click a seat to book or unbook.</p>
                </div>
                <div className="flex gap-4 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-[#ff4da6]" />
                    <span>Booked</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-[#0f0f14] border border-white/10" />
                    <span>Available</span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4 max-w-md mx-auto bg-[#0f0f14]/50 p-8 rounded-3xl border border-white/5">
                {/* Driver Section */}
                <div className="flex justify-between items-center mb-12 pb-6 border-b border-white/5">
                  <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-gray-500">
                    <Users className="w-6 h-6" />
                  </div>
                  <div className="text-xs font-bold text-gray-600 uppercase tracking-widest">Front / Entrance</div>
                  <div className="w-12 h-12 rounded-xl bg-[#ff4da6]/10 flex items-center justify-center text-[#ff4da6] border border-[#ff4da6]/20">
                    <Info className="w-6 h-6" />
                  </div>
                </div>

                {seatLayout.map((rowGroup) => (
                  <div key={rowGroup.row} className="flex justify-center gap-4">
                    {/* Left side (2 seats) */}
                    <div className="flex gap-2">
                      {rowGroup.seats.slice(0, 2).map(seatNum => {
                        const isBooked = bookedSeats.has(seatNum);
                        return (
                          <button
                            key={seatNum}
                            onClick={() => handleSeatClick(seatNum)}
                            className={cn(
                              "w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xs transition-all border",
                              isBooked 
                                ? "bg-[#ff4da6] border-[#ff4da6] text-white shadow-lg shadow-[#ff4da6]/20" 
                                : "bg-[#0f0f14] border-white/10 text-gray-500 hover:border-[#ff4da6]/50"
                            )}
                          >
                            {seatNum}
                          </button>
                        );
                      })}
                    </div>
                    
                    {/* Aisle or middle seat for row K */}
                    {rowGroup.row === 'K' ? (
                      <button
                        onClick={() => handleSeatClick(rowGroup.seats[2])}
                        className={cn(
                          "w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xs transition-all border",
                          bookedSeats.has(rowGroup.seats[2])
                            ? "bg-[#ff4da6] border-[#ff4da6] text-white shadow-lg shadow-[#ff4da6]/20" 
                            : "bg-[#0f0f14] border-white/10 text-gray-500 hover:border-[#ff4da6]/50"
                        )}
                      >
                        {rowGroup.seats[2]}
                      </button>
                    ) : (
                      <div className="w-12 flex items-center justify-center">
                        <div className="w-1 h-8 bg-white/5 rounded-full" />
                      </div>
                    )}

                    {/* Right side (2 seats) */}
                    <div className="flex gap-2">
                      {rowGroup.seats.slice(rowGroup.row === 'K' ? 3 : 2).map(seatNum => {
                        const isBooked = bookedSeats.has(seatNum);
                        return (
                          <button
                            key={seatNum}
                            onClick={() => handleSeatClick(seatNum)}
                            className={cn(
                              "w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xs transition-all border",
                              isBooked 
                                ? "bg-[#ff4da6] border-[#ff4da6] text-white shadow-lg shadow-[#ff4da6]/20" 
                                : "bg-[#0f0f14] border-white/10 text-gray-500 hover:border-[#ff4da6]/50"
                            )}
                          >
                            {seatNum}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
                
                <div className="mt-12 pt-6 border-t border-white/5 text-center">
                  <p className="text-xs text-gray-600 font-bold uppercase tracking-widest">Back of Bus</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Guest Modal */}
      <AnimatePresence>
        {isGuestModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsGuestModalOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="relative w-full max-w-lg bg-[#1a1a24] rounded-3xl border border-white/10 shadow-2xl overflow-hidden">
              <div className="p-6 border-b border-white/5 flex items-center justify-between">
                <h2 className="text-xl font-bold">{editingGuest ? 'Edit Guest' : 'Add Guest'}</h2>
                <button onClick={() => setIsGuestModalOpen(false)} className="p-2 hover:bg-white/5 rounded-lg transition-colors"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={handleGuestSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-400">Guest Name</label>
                  <input type="text" required value={guestForm.name} onChange={e => setGuestForm({...guestForm, name: e.target.value})} className="w-full bg-[#0f0f14] border border-white/5 rounded-xl py-3 px-4 outline-none focus:border-[#ff4da6]" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-400">Phone</label>
                    <input type="text" required value={guestForm.phone} onChange={e => setGuestForm({...guestForm, phone: e.target.value})} className="w-full bg-[#0f0f14] border border-white/5 rounded-xl py-3 px-4 outline-none focus:border-[#ff4da6]" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-400">Seats Count</label>
                    <input type="number" required value={guestForm.seatsCount} onChange={e => setGuestForm({...guestForm, seatsCount: Number(e.target.value)})} className="w-full bg-[#0f0f14] border border-white/5 rounded-xl py-3 px-4 outline-none focus:border-[#ff4da6]" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-400">Seat Numbers (Comma separated)</label>
                  <input type="text" required value={guestForm.seatNumbers.join(',')} onChange={e => setGuestForm({...guestForm, seatNumbers: e.target.value.split(',').map(s => s.trim())})} className="w-full bg-[#0f0f14] border border-white/5 rounded-xl py-3 px-4 outline-none focus:border-[#ff4da6]" placeholder="e.g. 1,2,3" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-400">Advance Paid (BDT)</label>
                  <input type="number" required value={guestForm.advancePaid} onChange={e => setGuestForm({...guestForm, advancePaid: Number(e.target.value)})} className="w-full bg-[#0f0f14] border border-white/5 rounded-xl py-3 px-4 outline-none focus:border-[#ff4da6]" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-400">Address</label>
                  <textarea value={guestForm.address} onChange={e => setGuestForm({...guestForm, address: e.target.value})} className="w-full bg-[#0f0f14] border border-white/5 rounded-xl py-3 px-4 outline-none focus:border-[#ff4da6] h-20 resize-none" />
                </div>
                <div className="pt-4 flex gap-4">
                  <button type="button" onClick={() => setIsGuestModalOpen(false)} className="flex-1 bg-white/5 hover:bg-white/10 py-3 rounded-xl font-bold">Cancel</button>
                  <button type="submit" className="flex-1 bg-[#ff4da6] hover:bg-[#ff85c2] py-3 rounded-xl font-bold shadow-lg shadow-[#ff4da6]/20">{editingGuest ? 'Update' : 'Add Guest'}</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Expense Modal */}
      <AnimatePresence>
        {isExpenseModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsExpenseModalOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="relative w-full max-w-md bg-[#1a1a24] rounded-3xl border border-white/10 shadow-2xl overflow-hidden">
              <div className="p-6 border-b border-white/5 flex items-center justify-between">
                <h2 className="text-xl font-bold">Add Expense</h2>
                <button onClick={() => setIsExpenseModalOpen(false)} className="p-2 hover:bg-white/5 rounded-lg transition-colors"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={handleExpenseSubmit} className="p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-400">Expense Title</label>
                  <input type="text" required value={expenseForm.title} onChange={e => setExpenseForm({...expenseForm, title: e.target.value})} className="w-full bg-[#0f0f14] border border-white/5 rounded-xl py-3 px-4 outline-none focus:border-[#ff4da6]" placeholder="e.g. Bus Rent" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-400">Amount (BDT)</label>
                  <input type="number" required value={expenseForm.amount} onChange={e => setExpenseForm({...expenseForm, amount: Number(e.target.value)})} className="w-full bg-[#0f0f14] border border-white/5 rounded-xl py-3 px-4 outline-none focus:border-[#ff4da6]" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-400">Date</label>
                  <input type="date" required value={expenseForm.date} onChange={e => setExpenseForm({...expenseForm, date: e.target.value})} className="w-full bg-[#0f0f14] border border-white/5 rounded-xl py-3 px-4 outline-none focus:border-[#ff4da6]" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-400">Notes</label>
                  <textarea value={expenseForm.notes} onChange={e => setExpenseForm({...expenseForm, notes: e.target.value})} className="w-full bg-[#0f0f14] border border-white/5 rounded-xl py-3 px-4 outline-none focus:border-[#ff4da6] h-20 resize-none" />
                </div>
                <div className="pt-4 flex gap-4">
                  <button type="button" onClick={() => setIsExpenseModalOpen(false)} className="flex-1 bg-white/5 hover:bg-white/10 py-3 rounded-xl font-bold">Cancel</button>
                  <button type="submit" className="flex-1 bg-[#ff4da6] hover:bg-[#ff85c2] py-3 rounded-xl font-bold shadow-lg shadow-[#ff4da6]/20">Add Expense</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
