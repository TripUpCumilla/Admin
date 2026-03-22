import { create } from 'zustand';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  onSnapshot, 
  query, 
  where,
  Timestamp
} from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface Event {
  id: string;
  userId: string;
  name: string;
  destination: string;
  departureDate: string;
  returnDate: string;
  seatPrice: number;
  totalSeats: number;
  hosts: string[];
  status: 'upcoming' | 'ongoing' | 'completed';
  createdAt: any;
}

interface EventState {
  events: Event[];
  loading: boolean;
  fetchEvents: (userId: string) => () => void;
  addEvent: (event: Omit<Event, 'id' | 'createdAt'>) => Promise<void>;
  updateEvent: (id: string, event: Partial<Event>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
}

export const useEventStore = create<EventState>((set) => ({
  events: [],
  loading: false,
  fetchEvents: (userId) => {
    set({ loading: true });
    const q = query(collection(db, 'events'), where('userId', '==', userId));
    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const events = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Event[];
        set({ events, loading: false });
      },
      (error) => {
        console.error('Events subscription error:', error);
        set({ loading: false });
      }
    );
    return unsubscribe;
  },
  addEvent: async (eventData) => {
    await addDoc(collection(db, 'events'), {
      ...eventData,
      status: 'upcoming',
      createdAt: Timestamp.now(),
    });
  },
  updateEvent: async (id, eventData) => {
    const eventRef = doc(db, 'events', id);
    await updateDoc(eventRef, eventData);
  },
  deleteEvent: async (id) => {
    await deleteDoc(doc(db, 'events', id));
  },
}));
