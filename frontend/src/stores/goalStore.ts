import { create } from 'zustand';
import type { Goal, GoalFrequency } from '../types';
import { goalsAPI } from '../services/api';

type GoalInput = Omit<Goal, 'id' | 'createdAt'>;
type GoalUpdate = Partial<Omit<Goal, 'id' | 'userId' | 'createdAt'>>;

interface GoalState {
  goals: Goal[];
  isLoading: boolean;
  fetchGoals: () => Promise<void>;
  addGoal: (goal: GoalInput) => Promise<Goal>;
  updateGoal: (id: string, updates: GoalUpdate) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  toggleGoalActive: (id: string) => Promise<void>;
  getActiveGoals: () => Goal[];
  getGoalById: (id: string) => Goal | undefined;
  reset: () => void;
}

export const useGoalStore = create<GoalState>()((set, get) => ({
  goals: [],
  isLoading: false,

  fetchGoals: async () => {
    set({ isLoading: true });
    try {
      const goals = await goalsAPI.getAll();
      set({ goals, isLoading: false });
    } catch (error) {
      console.error('Failed to fetch goals:', error);
      set({ isLoading: false });
    }
  },

  addGoal: async (goalData) => {
    try {
      const newGoal = await goalsAPI.create(goalData);
      set((state) => ({ goals: [...state.goals, newGoal] }));
      return newGoal;
    } catch (error) {
      console.error('Failed to add goal:', error);
      throw error;
    }
  },

  updateGoal: async (id, updates) => {
    try {
      const updatedGoal = await goalsAPI.update(id, updates);
      set((state) => ({
        goals: state.goals.map((goal) =>
          goal.goal_id === id ? updatedGoal : goal
        ),
      }));
    } catch (error) {
      console.error('Failed to update goal:', error);
      throw error;
    }
  },

  deleteGoal: async (id) => {
    try {
      await goalsAPI.delete(id);
      set((state) => ({
        goals: state.goals.filter((goal) => goal.goal_id !== id),
      }));
    } catch (error) {
      console.error('Failed to delete goal:', error);
      throw error;
    }
  },

  toggleGoalActive: async (id) => {
    const goal = get().goals.find((g) => g.goal_id === id);
    if (goal) {
      await get().updateGoal(id, { isActive: !goal.isActive });
    }
  },

  getActiveGoals: () => get().goals.filter((goal) => goal.isActive),

  getGoalById: (id) => get().goals.find((goal) => goal.goal_id === id),

  reset: () => set({ goals: [], isLoading: false }),
}));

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
