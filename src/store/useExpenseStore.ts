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

export interface Expense {
  id: string;
  eventId: string;
  userId: string;
  title: string;
  amount: number;
  date: string;
  notes: string;
  createdAt: any;
}

interface ExpenseState {
  expenses: Expense[];
  loading: boolean;
  fetchExpenses: (userId: string, eventId?: string) => () => void;
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt'>) => Promise<void>;
  updateExpense: (id: string, expense: Partial<Expense>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
}

export const useExpenseStore = create<ExpenseState>((set) => ({
  expenses: [],
  loading: false,
  fetchExpenses: (userId, eventId) => {
    set({ loading: true });
    let q = query(collection(db, 'expenses'), where('userId', '==', userId));
    if (eventId) {
      q = query(q, where('eventId', '==', eventId));
    }
    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const expenses = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Expense[];
        set({ expenses, loading: false });
      },
      (error) => {
        console.error('Expenses subscription error:', error);
        set({ loading: false });
      }
    );
    return unsubscribe;
  },
  addExpense: async (expenseData) => {
    await addDoc(collection(db, 'expenses'), {
      ...expenseData,
      createdAt: Timestamp.now(),
    });
  },
  updateExpense: async (id, expenseData) => {
    const expenseRef = doc(db, 'expenses', id);
    await updateDoc(expenseRef, expenseData);
  },
  deleteExpense: async (id) => {
    await deleteDoc(doc(db, 'expenses', id));
  },
}));
