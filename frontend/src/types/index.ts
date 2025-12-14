// Gwan's emotional states
export type GwanState =
  | 'excited'
  | 'proud'
  | 'concerned'
  | 'determined'
  | 'playful'
  | 'sleeping'
  | 'thinking';

// User
export interface User {
  id?: string;
  user_id?: string; // Backend uses this
  name: string;
  email?: string;
  picture?: string;
  createdAt?: Date;
  created_at?: string; // Backend uses this
  settings: UserSettings;
  onboardingComplete: boolean;
}

export interface UserSettings {
  reminderTime: string; // "19:00"
  timezone: string;
  notificationsEnabled: boolean;
  preferredTone: 'encouraging' | 'direct' | 'balanced';
  weekStartsOn: 0 | 1; // Sunday or Monday
  eveningTime: 'early' | 'normal' | 'late';
}

// Journey structure
export interface DailyTask {
  title: string;
  description: string;
  duration_minutes?: number;
  difficulty?: string;
}

export interface Day {
  day_number: number;
  date?: string;
  task?: DailyTask;
  status: string;
  completed_at?: string;
}

export interface Week {
  week_number: number;
  theme: string;
  days: Day[];
  is_locked: boolean;
  completion_rate: number;
}

export interface Milestone {
  title: string;
  description: string;
  is_completed: boolean;
}

export interface Phase {
  phase_id: string;
  name: string;
  description: string;
  week_count: number;
  weeks?: Week[];
  milestone: Milestone;
  is_locked: boolean;
  is_completed: boolean;
  order: number;
}

// Goals
export interface Goal {
  id: string;
  goal_id?: string; // Backend may return this
  userId: string;
  name: string;
  description: string;
  frequency: GoalFrequency;
  createdAt: Date;
  isActive: boolean;
  backupPlan?: string;
  emoji: string;
  
  // Phase-based journey
  phases?: Phase[];
  current_phase_index?: number;
  current_week_index?: number;
  overall_progress?: number;
  estimated_weeks?: number;
}

export interface GoalFrequency {
  type: 'daily' | 'weekly' | 'custom';
  timesPerWeek?: number;
  specificDays?: number[]; // 0-6 for Sun-Sat
}

// Check-ins
export interface Checkin {
  id: string;
  goalId: string;
  userId: string;
  date: string; // "2025-01-15"
  completed: boolean;
  note?: string;
  mood?: 1 | 2 | 3 | 4 | 5;
  skipReason?: SkipReason;
  createdAt: Date;
}

export type SkipReason =
  | 'life_happened'
  | 'forgot'
  | 'not_feeling_it'
  | 'rest_day'
  | 'other';

// Streaks
export interface Streak {
  goalId: string;
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: string;
}

// Conversations
export interface ChatMessage {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  gwanState?: GwanState;
}

// Patterns (AI-generated)
export interface Pattern {
  id: string;
  userId: string;
  type: 'skip' | 'success' | 'mood';
  description: string;
  confidence: number;
  suggestedAction?: string;
  detectedAt: Date;
  acknowledged: boolean;
}

// Notifications
export type NotificationType =
  | 'daily_reminder'
  | 'streak_risk'
  | 'streak_milestone'
  | 'weekly_summary'
  | 'pattern_insight'
  | 'recovery_nudge'
  | 'celebration';

export interface GwanNotification {
  type: NotificationType;
  title: string;
  body: string;
  gwanState: GwanState;
  actionUrl?: string;
}

// Onboarding state
export interface OnboardingState {
  step: number;
  userName: string;
  eveningTime: 'early' | 'normal' | 'late';
  initialGoal: string;
  refinedGoal?: Goal;
}

// Context for AI
export interface UserContext {
  name: string;
  goals: Goal[];
  recentCheckins: Checkin[];
  currentStreaks: Record<string, number>;
  patterns: Pattern[];
  lastInteraction: Date;
  preferredTone: 'encouraging' | 'direct' | 'balanced';
  skipHistory: Checkin[];
}

// ============================================
// Community Feature Types
// ============================================

// Animal avatar types for user representation
export type AnimalAvatar =
  | 'fox'
  | 'owl'
  | 'bear'
  | 'rabbit'
  | 'deer'
  | 'wolf'
  | 'eagle'
  | 'turtle';

// Achievement post - shared when completing a check-in
export interface AchievementPost {
  id: string;
  ownerId: string;
  goalId: string;
  goalName: string;
  goalEmoji: string;
  content: string;
  imageUrl?: string;
  createdAt: Date;
  cheers: number;
  cheeredByCurrentUser: boolean;
}

// Community user (representation on map)
export interface CommunityUser {
  id: string;
  name: string;
  avatar: AnimalAvatar;
  location: {
    lat: number;
    lng: number;
  };
  activeGoalCount: number;
  currentStreak: number;
  totalCheckins: number;
  lastActiveAt: Date;
  goalTypes: string[];
  recentPosts: AchievementPost[];
}

// Current user's community profile
export interface UserCommunityProfile {
  avatar: AnimalAvatar;
  shareLocation: boolean;
  location?: { lat: number; lng: number };
  isVisible: boolean;
}
