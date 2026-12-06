import { create } from 'zustand';
import { INITIAL_COUPONS } from '../data/offers';
import type { StoreCoupon } from '../data/offers';
import { soundFX } from '../utils/soundFX';

export interface TreasureCoupon {
  id: string;
  code: string;
  position: [number, number, number];
  aisleName: string;
  claimed: boolean;
  valueDescription: string;
}

export interface PartnerAvatar {
  id: string;
  name: string;
  color: string;
  position: [number, number, number];
  rotation: number;
  lastPing?: string; // emoji or message
}

interface SocialRoomState {
  roomId: string | null;
  userName: string;
  isHost: boolean;
  isLiveConnected: boolean;
  partnerJoinedLive: boolean;
  partner: PartnerAvatar | null;
  appliedCoupon: StoreCoupon | null;
  discoveredCoupons: string[]; // coupon codes discovered
  treasures: TreasureCoupon[];

  // Actions
  joinRoom: (roomId: string, name?: string) => void;
  leaveRoom: () => void;
  setUserName: (name: string) => void;
  setLiveConnected: (connected: boolean) => void;
  setLivePartner: (name: string, joined: boolean) => void;
  sendPing: (emoji: string) => void;
  updatePartnerPosition: (pos: [number, number, number], rot: number) => void;
  applyCoupon: (coupon: StoreCoupon | null) => void;
  claimTreasure: (id: string) => void;
}

export const useSocialStore = create<SocialRoomState>((set, get) => ({
  roomId: null,
  userName: 'You',
  isHost: true,
  isLiveConnected: false,
  partnerJoinedLive: false,
  partner: null,
  appliedCoupon: null,
  discoveredCoupons: ['DESI10'],
  treasures: [
    {
      id: 'treasure_chai',
      code: 'CHAI50',
      position: [10, 1.2, 0],
      aisleName: 'Beverages & Chai',
      claimed: false,
      valueDescription: '₹50 OFF on Chai & Drinks'
    },
    {
      id: 'treasure_staples',
      code: 'FESTIVE100',
      position: [-5, 1.2, 0],
      aisleName: 'Daily Staples & Grains',
      claimed: false,
      valueDescription: '₹100 Mega Saver Voucher'
    }
  ],

  joinRoom: (roomId, name = 'You') => {
    set({
      roomId,
      userName: name,
      partnerJoinedLive: false,
      partner: {
        id: 'buddy_1',
        name: 'Waiting for friend...',
        color: '#ec4899', // vibrant pink
        position: [-4.5, 1.58, -1.5],
        rotation: 0,
        lastPing: '🔗 Share link to shop live!'
      }
    });
  },

  leaveRoom: () => set({ roomId: null, partner: null, partnerJoinedLive: false }),
  setUserName: (userName) => set({ userName }),
  setLiveConnected: (isLiveConnected) => set({ isLiveConnected }),
  setLivePartner: (name, joined) => {
    const current = get().partner;
    if (joined) {
      set({
        partnerJoinedLive: true,
        partner: {
          id: 'buddy_1',
          name,
          color: '#ec4899',
          position: current?.position || [0, 1.58, 9.0],
          rotation: current?.rotation || 0,
          lastPing: `👋 ${name} joined!`
        }
      });
    } else {
      set({
        partnerJoinedLive: false,
        partner: current
          ? { ...current, name: 'Partner left', lastPing: '👋 Left room' }
          : null
      });
    }
  },

  sendPing: (emoji) => {
    // Set feedback or partner reaction
    const currentPartner = get().partner;
    if (currentPartner) {
      set({
        partner: {
          ...currentPartner,
          lastPing: emoji
        }
      });
    }
  },

  updatePartnerPosition: (pos, rot) => {
    const current = get().partner;
    if (!current) return;
    set({ partner: { ...current, position: pos, rotation: rot } });
  },

  applyCoupon: (coupon) => set({ appliedCoupon: coupon }),

  claimTreasure: (id) => {
    const treasures = get().treasures;
    const target = treasures.find((t) => t.id === id);
    if (!target || target.claimed) return;

    soundFX.playTreasure();

    const couponObj = INITIAL_COUPONS.find((c) => c.code === target.code);

    set({
      treasures: treasures.map((t) => (t.id === id ? { ...t, claimed: true } : t)),
      discoveredCoupons: [...get().discoveredCoupons, target.code],
      appliedCoupon: couponObj || get().appliedCoupon
    });
  }
}));
