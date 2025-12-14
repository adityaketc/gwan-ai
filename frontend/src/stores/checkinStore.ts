import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { format, parseISO, differenceInDays, subDays } from 'date-fns';
import type { Checkin, SkipReason, Streak } from '../types';
import { checkinsAPI } from '../services/api';

interface CheckinState {
  checkins: Checkin[];
  fetchCheckins: () => Promise<void>;
  addCheckin: (checkin: Omit<Checkin, 'id' | 'createdAt'>) => Promise<Checkin>;
  updateCheckin: (id: string, updates: Partial<Checkin>) => void;
  getCheckinsByGoal: (goalId: string) => Checkin[];
  getCheckinsByDate: (date: string) => Checkin[];
  getTodaysCheckins: () => Checkin[];
  getStreak: (goalId: string) => Streak;
  hasCheckedInToday: (goalId: string) => boolean;
  getRecentCheckins: (days: number) => Checkin[];
  reset: () => void;
}

export const useCheckinStore = create<CheckinState>()(
  persist(
    (set, get) => ({
      checkins: [],

      fetchCheckins: async () => {
        try {
          const data = await checkinsAPI.getAll();
          const checkins = data.map((c: any) => ({
            id: c.checkin_id,
            goalId: c.goal_id,
            userId: c.user_id,
            date: c.date,
            completed: c.completed,
            note: c.note,
            mood: c.mood,
            skipReason: c.skipReason,
            createdAt: c.created_at ? new Date(c.created_at) : new Date(),
          }));
          set({ checkins });
        } catch (error) {
          console.error('Failed to fetch check-ins:', error);
        }
      },

      addCheckin: async (checkinData) => {
        try {
          // Convert camelCase to snake_case for backend
          const backendData = {
            goal_id: checkinData.goalId,
            date: checkinData.date,
            completed: checkinData.completed,
            note: checkinData.note || undefined,
            mood: checkinData.mood || undefined,
            skipReason: checkinData.skipReason || undefined,
          };
          
          console.log('Creating check-in with data:', backendData);
          
          // Call backend API to create check-in
          const savedCheckin = await checkinsAPI.create(backendData);
          
          // Add to local state (convert snake_case back to camelCase)
          const newCheckin: Checkin = {
            id: savedCheckin.checkin_id,
            goalId: savedCheckin.goal_id,
            userId: savedCheckin.user_id,
            date: savedCheckin.date,
            completed: savedCheckin.completed,
            note: savedCheckin.note,
            mood: savedCheckin.mood,
            skipReason: savedCheckin.skipReason,
            createdAt: savedCheckin.created_at ? new Date(savedCheckin.created_at) : new Date(),
          };
          set((state) => ({ checkins: [...state.checkins, newCheckin] }));
          return newCheckin;
        } catch (error: any) {
          console.error('Failed to create check-in:', error);
          console.error('Error details:', error.message, error.response);
          // Fallback to local-only if API fails
          const newCheckin: Checkin = {
            ...checkinData,
            id: crypto.randomUUID(),
            createdAt: new Date(),
          };
          set((state) => ({ checkins: [...state.checkins, newCheckin] }));
          return newCheckin;
        }
      },

      updateCheckin: (id, updates) =>
        set((state) => ({
          checkins: state.checkins.map((checkin) =>
            checkin.id === id ? { ...checkin, ...updates } : checkin
          ),
        })),

      getCheckinsByGoal: (goalId) =>
        get().checkins.filter((c) => c.goalId === goalId),

      getCheckinsByDate: (date) =>
        get().checkins.filter((c) => c.date === date),

      getTodaysCheckins: () => {
        // Use UTC to match backend
        const today = format(new Date(), 'yyyy-MM-dd');
        return get().checkins.filter((c) => c.date === today);
      },

      getStreak: (goalId) => {
        const checkins = get()
          .checkins.filter((c) => c.goalId === goalId && c.completed)
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        if (checkins.length === 0) {
          return { goalId, currentStreak: 0, longestStreak: 0, lastCompletedDate: '' };
        }

        let currentStreak = 0;
        let longestStreak = 0;
        let tempStreak = 0;
        const today = format(new Date(), 'yyyy-MM-dd');
        const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd');

        // Calculate current streak
        const lastCheckin = checkins[0];
        if (lastCheckin.date === today || lastCheckin.date === yesterday) {
          currentStreak = 1;
          let checkDate = lastCheckin.date === today ? subDays(new Date(), 1) : subDays(new Date(), 2);

          for (let i = 1; i < checkins.length; i++) {
            const expectedDate = format(checkDate, 'yyyy-MM-dd');
            if (checkins[i].date === expectedDate) {
              currentStreak++;
              checkDate = subDays(checkDate, 1);
            } else {
              break;
            }
          }
        }

        // Calculate longest streak
        const allDates = checkins.map((c) => c.date).sort();
        tempStreak = 1;
        longestStreak = 1;

        for (let i = 1; i < allDates.length; i++) {
          const prevDate = parseISO(allDates[i - 1]);
          const currDate = parseISO(allDates[i]);
          const diff = differenceInDays(currDate, prevDate);

          if (diff === 1) {
            tempStreak++;
            longestStreak = Math.max(longestStreak, tempStreak);
          } else if (diff > 1) {
            tempStreak = 1;
          }
        }

        longestStreak = Math.max(longestStreak, currentStreak);

        return {
          goalId,
          currentStreak,
          longestStreak,
          lastCompletedDate: lastCheckin.date,
        };
      },

      hasCheckedInToday: (goalId) => {
        const today = format(new Date(), 'yyyy-MM-dd');
        return get().checkins.some((c) => c.goalId === goalId && c.date === today);
      },

      getRecentCheckins: (days) => {
        const cutoff = subDays(new Date(), days);
        return get().checkins.filter(
          (c) => new Date(c.createdAt) >= cutoff
        );
      },

      reset: () => set({ checkins: [] }),
    }),
    {
      name: 'resolv-checkins',
    }
  )
);

// Helper to create a checkin
export function createCheckinData(
  goalId: string,
  userId: string,
  completed: boolean,
  note?: string,
  mood?: 1 | 2 | 3 | 4 | 5,
  skipReason?: SkipReason
): Omit<Checkin, 'id' | 'createdAt'> {
  // Use local date for user's timezone - this is correct for their perspective
  // The backend will handle this date string correctly
  return {
    goalId,
    userId,
    date: format(new Date(), 'yyyy-MM-dd'),
    completed,
    note,
    mood,
    skipReason,
  };
}
