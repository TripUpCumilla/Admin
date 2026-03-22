import { useState } from 'react';
import { useGuestStore } from '../store/useGuestStore';
import { useEventStore } from '../store/useEventStore';
import { motion } from 'motion/react';
import { Search, Phone, MapPin, History, User } from 'lucide-react';
import { formatDate } from '../lib/utils';

export default function GuestDatabase() {
  const { guests } = useGuestStore();
  const { events } = useEventStore();
  const [searchTerm, setSearchTerm] = useState('');

  // Group guests by phone number to see global history
  const globalGuests = Array.from(new Set(guests.map(g => g.phone))).map(phone => {
    const guestHistory = guests.filter(g => g.phone === phone);
    const latestGuest = guestHistory[guestHistory.length - 1];
    return {
      ...latestGuest,
      history: guestHistory
    };
  });

  const filteredGuests = globalGuests.filter(g => 
    g.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    g.phone.includes(searchTerm)
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Guest Database</h1>
        <p className="text-gray-500">Global repository of all guests and their travel history.</p>
      </div>

      <div className="flex items-center gap-4 bg-[#1a1a24] px-4 py-3 rounded-2xl border border-white/5 max-w-md">
        <Search className="w-5 h-5 text-gray-500" />
        <input
          type="text"
          placeholder="Search by name or phone..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-transparent border-none outline-none text-sm w-full placeholder:text-gray-500"
        />
      </div>

      <div className="grid grid-cols-1 gap-6">
        {filteredGuests.map((guest) => (
          <motion.div
            key={guest.phone}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#1a1a24] rounded-3xl border border-white/5 p-8"
          >
            <div className="flex flex-col md:flex-row justify-between gap-8">
              <div className="flex gap-6">
                <div className="w-20 h-20 rounded-3xl bg-[#ff4da6]/10 flex items-center justify-center">
                  <User className="w-10 h-10 text-[#ff4da6]" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold mb-2">{guest.name}</h3>
                  <div className="space-y-1 text-gray-400">
                    <p className="flex items-center gap-2"><Phone className="w-4 h-4" /> {guest.phone}</p>
                    <p className="flex items-center gap-2"><MapPin className="w-4 h-4" /> {guest.address}</p>
                  </div>
                </div>
              </div>

              <div className="flex-1 max-w-md">
                <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <History className="w-4 h-4" />
                  Travel History ({guest.history.length} Trips)
                </h4>
                <div className="space-y-3">
                  {guest.history.map((h, i) => {
                    const event = events.find(e => e.id === h.eventId);
                    return (
                      <div key={i} className="bg-[#0f0f14] p-3 rounded-xl border border-white/5 flex justify-between items-center">
                        <div>
                          <p className="text-sm font-bold">{event?.name || 'Unknown Event'}</p>
                          <p className="text-xs text-gray-500">{event ? formatDate(event.departureDate) : 'N/A'}</p>
                        </div>
                        <span className="text-xs px-2 py-1 rounded-lg bg-[#ff4da6]/10 text-[#ff4da6] font-bold">
                          {h.seatsCount} Seats
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
