import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, UserSettings } from '../types';

interface UserState {
  user: User | null;
  isLoading: boolean;
  setUser: (user: User) => void;
  updateSettings: (settings: Partial<UserSettings>) => void;
  completeOnboarding: () => void;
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

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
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

      completeOnboarding: () =>
        set((state) => ({
          user: state.user
            ? { ...state.user, onboardingComplete: true }
            : null,
        })),

      reset: () => set({ user: null, isLoading: false }),
    }),
    {
      name: 'resolv-user',
    }
  )
);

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
