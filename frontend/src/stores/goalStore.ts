import { create } from 'zustand';
import type { Goal, GoalFrequency } from '../types';
import { goalsAPI } from '../services/api';

interface GoalState {
  goals: Goal[];
  isLoading: boolean;
  fetchGoals: () => Promise<void>;
  addGoal: (goal: any) => Promise<Goal>;
  updateGoal: (id: string, updates: any) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  toggleGoalActive: (id: string) => Promise<void>;
  getActiveGoals: () => Goal[];
  getGoalById: (id: string) => Goal | undefined;
  reset: () => void;
}

export const useGoalStore = create<GoalState>()(
  persist(
    (set, get) => ({
      goals: [],

      addGoal: (goalData) => {
        const newGoal: Goal = {
          ...goalData,
          id: crypto.randomUUID(),
          createdAt: new Date(),
        };
        set((state) => ({ goals: [...state.goals, newGoal] }));
        return newGoal;
      },

      updateGoal: (id, updates) =>
        set((state) => ({
          goals: state.goals.map((goal) =>
            goal.id === id ? { ...goal, ...updates } : goal
          ),
        })),

      deleteGoal: (id) =>
        set((state) => ({
          goals: state.goals.filter((goal) => goal.id !== id),
        })),

      toggleGoalActive: (id) =>
        set((state) => ({
          goals: state.goals.map((goal) =>
            goal.id === id ? { ...goal, isActive: !goal.isActive } : goal
          ),
        })),

      getActiveGoals: () => get().goals.filter((goal) => goal.isActive),

      getGoalById: (id) => get().goals.find((goal) => goal.id === id),

      reset: () => set({ goals: [] }),
    }),
    {
      name: 'resolv-goals',
    }
  )
);

// Helper to create a goal
export function createGoalData(
  userId: string,
  name: string,
  description: string,
  emoji: string,
  frequency: GoalFrequency,
  backupPlan?: string
): Omit<Goal, 'id' | 'createdAt'> {
  return {
    userId,
    name,
    description,
    emoji,
    frequency,
    backupPlan,
    isActive: true,
  };
}

// Common goal templates
export const goalTemplates = [
  { name: 'Exercise more', emoji: '🏋️', category: 'fitness' },
  { name: 'Read more', emoji: '📚', category: 'learning' },
  { name: 'Save money', emoji: '💰', category: 'finance' },
  { name: 'Learn a skill', emoji: '🎯', category: 'learning' },
  { name: 'Sleep better', emoji: '😴', category: 'health' },
  { name: 'Eat healthy', emoji: '🥗', category: 'health' },
  { name: 'Meditate', emoji: '🧘', category: 'wellness' },
  { name: 'Write daily', emoji: '✍️', category: 'creative' },
];
