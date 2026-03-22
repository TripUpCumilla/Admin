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

export interface Guest {
  id: string;
  eventId: string;
  userId: string;
  name: string;
  phone: string;
  address: string;
  seatsCount: number;
  seatNumbers: string[];
  advancePaid: number;
  notes: string;
  createdAt: any;
}

interface GuestState {
  guests: Guest[];
  loading: boolean;
  fetchGuests: (userId: string, eventId?: string) => () => void;
  addGuest: (guest: Omit<Guest, 'id' | 'createdAt'>) => Promise<void>;
  updateGuest: (id: string, guest: Partial<Guest>) => Promise<void>;
  deleteGuest: (id: string) => Promise<void>;
}

export const useGuestStore = create<GuestState>((set) => ({
  guests: [],
  loading: false,
  fetchGuests: (userId, eventId) => {
    set({ loading: true });
    let q = query(collection(db, 'guests'), where('userId', '==', userId));
    if (eventId) {
      q = query(q, where('eventId', '==', eventId));
    }
    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const guests = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Guest[];
        set({ guests, loading: false });
      },
      (error) => {
        console.error('Guests subscription error:', error);
        set({ loading: false });
      }
    );
    return unsubscribe;
  },
  addGuest: async (guestData) => {
    await addDoc(collection(db, 'guests'), {
      ...guestData,
      createdAt: Timestamp.now(),
    });
  },
  updateGuest: async (id, guestData) => {
    const guestRef = doc(db, 'guests', id);
    await updateDoc(guestRef, guestData);
  },
  deleteGuest: async (id) => {
    await deleteDoc(doc(db, 'guests', id));
  },
}));
