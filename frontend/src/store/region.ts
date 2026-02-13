import { create } from 'zustand';
import type { Region } from '@/lib/i18n/types';

interface RegionState {
  region: Region;
  setRegion: (region: Region) => void;
}

function getInitialRegion(): Region {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('region');
    if (stored === 'cn' || stored === 'na') return stored;
  }
  return 'cn';
}

export const useRegionStore = create<RegionState>((set) => ({
  region: getInitialRegion(),
  setRegion: (region: Region) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('region', region);
    }
    set({ region });
  },
}));
