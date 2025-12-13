import { create } from 'zustand';
import type { User, UserSettings } from '../types';
import { authAPI } from '../services/api';

interface UserState {
  user: User | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  updateSettings: (settings: Partial<UserSettings>) => void;
  completeOnboarding: () => Promise<void>;
  logout: () => Promise<void>;
  reset: () => void;
}

const defaultSettings: UserSettings = {
  reminderTime: '19:00',
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  notificationsEnabled: false,
  preferredTone: 'balanced',
  weekStartsOn: 1,
  eveningTime: 'normal',
};

export const useUserStore = create<UserState>()((set) => ({
  user: null,
  isLoading: false,

  setUser: (user) => set({ user }),

  updateSettings: (settings) =>
    set((state) => ({
      user: state.user
        ? {
            ...state.user,
            settings: { ...state.user.settings, ...settings },
          }
        : null,
    })),

  completeOnboarding: async () => {
    try {
      await authAPI.completeOnboarding();
      set((state) => ({
        user: state.user
          ? { ...state.user, onboardingComplete: true }
          : null,
      }));
    } catch (error) {
      console.error('Failed to complete onboarding:', error);
      throw error;
    }
  },

  logout: async () => {
    try {
      await authAPI.logout();
      set({ user: null, isLoading: false });
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout failed:', error);
    }
  },

  reset: () => set({ user: null, isLoading: false }),
}));

// Helper to create a new user
export function createUser(name: string, eveningTime: 'early' | 'normal' | 'late'): User {
  return {
    id: crypto.randomUUID(),
    name,
    createdAt: new Date(),
    settings: { ...defaultSettings, eveningTime },
    onboardingComplete: false,
  };
}
