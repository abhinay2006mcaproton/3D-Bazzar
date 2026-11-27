import { create } from 'zustand';

export type StoreTheme = 'modern' | 'festive' | 'night';

interface ThemeState {
  currentTheme: StoreTheme;
  ambiencePlaying: boolean;
  setTheme: (theme: StoreTheme) => void;
  toggleAmbience: () => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  currentTheme: 'modern',
  ambiencePlaying: false,
  setTheme: (currentTheme) => set({ currentTheme }),
  toggleAmbience: () => {
    // Dynamic import to prevent circular or early init issues
    import('../utils/soundFX').then(({ soundFX }) => {
      const isPlaying = soundFX.toggleAmbience();
      set({ ambiencePlaying: isPlaying });
    });
  }
}));
