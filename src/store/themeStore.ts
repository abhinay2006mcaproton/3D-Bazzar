import { create } from 'zustand';
import { soundFX } from '../utils/soundFX';

export type StoreTheme = 'modern' | 'festive' | 'night';
export type QualitySetting = 'high' | 'medium' | 'low';

interface ThemeState {
  currentTheme: StoreTheme;
  quality: QualitySetting;
  autoDowngraded: boolean;
  ambiencePlaying: boolean;
  setTheme: (theme: StoreTheme) => void;
  setQuality: (quality: QualitySetting, isAuto?: boolean) => void;
  toggleQuality: () => void;
  toggleAmbience: () => void;
}

// Detect mobile devices to default to Low quality; Desktop defaults to Medium for 30-60+ fps
const isMobile = typeof window !== 'undefined' && (
  window.innerWidth < 768 ||
  /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
);

export const useThemeStore = create<ThemeState>((set) => ({
  currentTheme: 'modern',
  quality: isMobile ? 'low' : 'medium',
  autoDowngraded: false,
  ambiencePlaying: false,
  setTheme: (currentTheme) => set({ currentTheme }),
  setQuality: (quality, isAuto = false) => set({ quality, autoDowngraded: isAuto }),
  toggleQuality: () =>
    set((state) => ({
      quality: state.quality === 'low' ? 'medium' : state.quality === 'medium' ? 'high' : 'low',
      autoDowngraded: false,
    })),
  toggleAmbience: () => {
    const isPlaying = soundFX.toggleAmbience();
    set({ ambiencePlaying: isPlaying });
  }
}));
