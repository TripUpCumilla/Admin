import React, { useState } from 'react';
import { useEventStore, Event } from '../store/useEventStore';
import { useAuthStore } from '../store/useAuthStore';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Search, 
  MoreVertical, 
  Calendar, 
  MapPin, 
  Users, 
  Trash2, 
  Edit2, 
  Eye,
  X
} from 'lucide-react';
import { formatCurrency, formatDate } from '../lib/utils';
import { Link } from 'react-router-dom';

export default function Events() {
  const { events, addEvent, updateEvent, deleteEvent } = useEventStore();
  const { user } = useAuthStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    destination: '',
    departureDate: '',
    returnDate: '',
    seatPrice: 0,
    totalSeats: 45,
    hosts: [''],
    status: 'upcoming' as 'upcoming' | 'ongoing' | 'completed',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const data = {
      ...formData,
      userId: user.uid,
      hosts: formData.hosts.filter(h => h.trim() !== ''),
    };

    if (editingEvent) {
      await updateEvent(editingEvent.id, data);
    } else {
      await addEvent(data);
    }

    handleCloseModal();
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingEvent(null);
    setFormData({
      name: '',
      destination: '',
      departureDate: '',
      returnDate: '',
      seatPrice: 0,
      totalSeats: 45,
      hosts: [''],
      status: 'upcoming',
    });
  };

  const handleEdit = (event: Event) => {
    setEditingEvent(event);
    setFormData({
      name: event.name,
      destination: event.destination,
      departureDate: event.departureDate,
      returnDate: event.returnDate,
      seatPrice: event.seatPrice,
      totalSeats: event.totalSeats,
      hosts: event.hosts.length > 0 ? event.hosts : [''],
      status: event.status || 'upcoming',
    });
    setIsModalOpen(true);
  };

  const filteredEvents = events.filter(e => 
    e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.destination.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Events</h1>
          <p className="text-gray-500">Manage your travel events and packages.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-[#ff4da6] hover:bg-[#ff85c2] text-white px-6 py-3 rounded-xl flex items-center gap-2 font-bold transition-all shadow-lg shadow-[#ff4da6]/20"
        >
          <Plus className="w-5 h-5" />
          Create New Event
        </button>
      </div>

      <div className="flex items-center gap-4 bg-[#1a1a24] px-4 py-3 rounded-2xl border border-white/5 max-w-md">
        <Search className="w-5 h-5 text-gray-500" />
        <input
          type="text"
          placeholder="Search events..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-transparent border-none outline-none text-sm w-full placeholder:text-gray-500"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEvents.map((event) => (
          <motion.div
            key={event.id}
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#1a1a24] rounded-3xl border border-white/5 overflow-hidden group hover:border-[#ff4da6]/30 transition-all"
          >
            <div className="p-6 space-y-4">
              <div className="flex justify-between items-start">
                <div className="w-12 h-12 rounded-2xl bg-[#ff4da6]/10 flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-[#ff4da6]" />
                </div>
                <div className="flex gap-2">
                  <div className={cn(
                    "px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider",
                    event.status === 'completed' ? "bg-emerald-500/10 text-emerald-500" :
                    event.status === 'ongoing' ? "bg-blue-500/10 text-blue-500" :
                    "bg-[#ff4da6]/10 text-[#ff4da6]"
                  )}>
                    {event.status || 'upcoming'}
                  </div>
                  <button 
                    onClick={() => handleEdit(event)}
                    className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => deleteEvent(event.id)}
                    className="p-2 rounded-lg hover:bg-red-500/10 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-xl font-bold mb-1 group-hover:text-[#ff4da6] transition-colors">{event.name}</h3>
                <div className="flex items-center gap-2 text-gray-500 text-sm">
                  <MapPin className="w-4 h-4" />
                  {event.destination}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 py-4 border-y border-white/5">
                <div>
                  <p className="text-xs text-gray-500 uppercase mb-1">Departure</p>
                  <p className="text-sm font-medium">{formatDate(event.departureDate)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase mb-1">Return</p>
                  <p className="text-sm font-medium">{formatDate(event.returnDate)}</p>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 uppercase mb-1">Price per seat</p>
                  <p className="text-lg font-bold text-emerald-500">{formatCurrency(event.seatPrice)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500 uppercase mb-1">Total Seats</p>
                  <div className="flex items-center gap-1 font-bold">
                    <Users className="w-4 h-4" />
                    {event.totalSeats}
                  </div>
                </div>
              </div>

              <Link
                to={`/events/${event.id}`}
                className="w-full bg-white/5 hover:bg-white/10 text-white py-3 rounded-xl flex items-center justify-center gap-2 transition-all font-medium"
              >
                <Eye className="w-4 h-4" />
                View Details
              </Link>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Create/Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseModal}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-[#1a1a24] rounded-3xl border border-white/10 shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-white/5 flex items-center justify-between">
                <h2 className="text-xl font-bold">{editingEvent ? 'Edit Event' : 'Create New Event'}</h2>
                <button onClick={handleCloseModal} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-400">Event Name</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-[#0f0f14] border border-white/5 rounded-xl py-3 px-4 outline-none focus:border-[#ff4da6] transition-colors"
                      placeholder="e.g. Sajek Valley Tour"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-400">Destination</label>
                    <input
                      type="text"
                      required
                      value={formData.destination}
                      onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                      className="w-full bg-[#0f0f14] border border-white/5 rounded-xl py-3 px-4 outline-none focus:border-[#ff4da6] transition-colors"
                      placeholder="e.g. Rangamati"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-400">Departure Date</label>
                    <input
                      type="date"
                      required
                      value={formData.departureDate}
                      onChange={(e) => setFormData({ ...formData, departureDate: e.target.value })}
                      className="w-full bg-[#0f0f14] border border-white/5 rounded-xl py-3 px-4 outline-none focus:border-[#ff4da6] transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-400">Return Date</label>
                    <input
                      type="date"
                      required
                      value={formData.returnDate}
                      onChange={(e) => setFormData({ ...formData, returnDate: e.target.value })}
                      className="w-full bg-[#0f0f14] border border-white/5 rounded-xl py-3 px-4 outline-none focus:border-[#ff4da6] transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-400">Seat Price (BDT)</label>
                    <input
                      type="number"
                      required
                      value={formData.seatPrice}
                      onChange={(e) => setFormData({ ...formData, seatPrice: Number(e.target.value) })}
                      className="w-full bg-[#0f0f14] border border-white/5 rounded-xl py-3 px-4 outline-none focus:border-[#ff4da6] transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-400">Total Seats</label>
                    <input
                      type="number"
                      required
                      value={formData.totalSeats}
                      onChange={(e) => setFormData({ ...formData, totalSeats: Number(e.target.value) })}
                      className="w-full bg-[#0f0f14] border border-white/5 rounded-xl py-3 px-4 outline-none focus:border-[#ff4da6] transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-400">Event Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                      className="w-full bg-[#0f0f14] border border-white/5 rounded-xl py-3 px-4 outline-none focus:border-[#ff4da6] transition-colors text-white"
                    >
                      <option value="upcoming">Upcoming</option>
                      <option value="ongoing">Ongoing</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-gray-400">Host Names</label>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, hosts: [...formData.hosts, ''] })}
                      className="text-xs text-[#ff4da6] hover:underline"
                    >
                      + Add Host
                    </button>
                  </div>
                  {formData.hosts.map((host, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={host}
                        onChange={(e) => {
                          const newHosts = [...formData.hosts];
                          newHosts[index] = e.target.value;
                          setFormData({ ...formData, hosts: newHosts });
                        }}
                        className="flex-1 bg-[#0f0f14] border border-white/5 rounded-xl py-3 px-4 outline-none focus:border-[#ff4da6] transition-colors"
                        placeholder="Host Name"
                      />
                      {formData.hosts.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const newHosts = formData.hosts.filter((_, i) => i !== index);
                            setFormData({ ...formData, hosts: newHosts });
                          }}
                          className="p-3 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500/20 transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="pt-6 border-t border-white/5 flex gap-4">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="flex-1 bg-white/5 hover:bg-white/10 text-white font-bold py-4 rounded-xl transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-[#ff4da6] hover:bg-[#ff85c2] text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-[#ff4da6]/20"
                  >
                    {editingEvent ? 'Update Event' : 'Create Event'}
                  </button>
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
