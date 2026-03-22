import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Settings {
  agencyName: string;
  tagline: string;
  address: string;
  logoUrl: string | null;
  primaryColor: string;
  secondaryColor: string;
}

interface SettingsState {
  settings: Settings;
  updateSettings: (settings: Partial<Settings>) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: {
        agencyName: 'Trip Up Cumilla',
        tagline: 'আপনার ভ্রমণের একমাত্র বিশ্বস্ত প্রতিষ্ঠান কুমিল্লা, বাংলাদেশ।',
        address: 'Cumilla, Bangladesh',
        logoUrl: null,
        primaryColor: '#ff4da6',
        secondaryColor: '#ff85c2',
      },
      updateSettings: (newSettings) => 
        set((state) => ({ settings: { ...state.settings, ...newSettings } })),
    }),
    {
      name: 'agency-settings',
    }
  )
);
