import { useState } from 'react';
import { useGuestStore } from '../store/useGuestStore';
import { useEventStore } from '../store/useEventStore';
import { motion } from 'motion/react';
import { Search, Phone, MapPin, Calendar, ExternalLink } from 'lucide-react';
import { formatCurrency, formatDate } from '../lib/utils';
import { Link } from 'react-router-dom';

export default function Guests() {
  const { guests } = useGuestStore();
  const { events } = useEventStore();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredGuests = guests.filter(g => 
    g.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    g.phone.includes(searchTerm)
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Guests</h1>
        <p className="text-gray-500">View and manage all guests across your events.</p>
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredGuests.map((guest) => {
          const event = events.find(e => e.id === guest.eventId);
          const totalAmount = guest.seatsCount * (event?.seatPrice || 0);
          const dueAmount = totalAmount - guest.advancePaid;

          return (
            <motion.div
              key={guest.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-[#1a1a24] rounded-3xl border border-white/5 p-6 space-y-4 hover:border-[#ff4da6]/30 transition-all group"
            >
              <div className="flex justify-between items-start">
                <div className="flex gap-4">
                  <img 
                    src={`https://api.dicebear.com/7.x/initials/svg?seed=${guest.name}`} 
                    alt={guest.name} 
                    className="w-12 h-12 rounded-xl"
                  />
                  <div>
                    <h3 className="font-bold text-lg group-hover:text-[#ff4da6] transition-colors">{guest.name}</h3>
                    <div className="flex items-center gap-2 text-gray-500 text-xs mt-1">
                      <Phone className="w-3 h-3" />
                      {guest.phone}
                    </div>
                  </div>
                </div>
                {event && (
                  <Link to={`/events/${event.id}`} className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors">
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <Calendar className="w-4 h-4 text-[#ff4da6]" />
                  <span>Event: {event?.name || 'Unknown Event'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <MapPin className="w-4 h-4 text-[#ff4da6]" />
                  <span className="truncate">{guest.address}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-white/5 flex justify-between items-center">
                <div>
                  <p className="text-xs text-gray-500 uppercase mb-1">Seats</p>
                  <p className="font-bold">{guest.seatsCount}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500 uppercase mb-1">Payment Status</p>
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-500 font-bold">{formatCurrency(guest.advancePaid)}</span>
                    <span className="text-gray-500">/</span>
                    <span className="text-orange-500 font-bold">{formatCurrency(dueAmount)}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
