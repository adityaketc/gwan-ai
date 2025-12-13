import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AnimalAvatar, AchievementPost, CommunityUser, UserCommunityProfile } from '../types';

// Mock data generators
const AVATAR_OPTIONS: AnimalAvatar[] = ['fox', 'owl', 'bear', 'rabbit', 'deer', 'wolf', 'eagle', 'turtle'];

const MOCK_NAMES = [
  'Alex', 'Jordan', 'Sam', 'Riley', 'Casey', 'Morgan', 'Taylor', 'Quinn',
  'Avery', 'Parker', 'Drew', 'Skyler', 'Reese', 'Finley', 'Rowan', 'Sage',
  'River', 'Phoenix', 'Blake', 'Cameron', 'Dakota', 'Emerson', 'Hayden', 'Jamie',
  'Kendall', 'Logan', 'Marley', 'Nico', 'Oakley', 'Peyton', 'Quinn', 'Remy',
];

const GOAL_TYPES = ['exercise', 'meditation', 'reading', 'learning', 'sleep', 'nutrition', 'finance', 'writing'];

const MOCK_POST_CAPTIONS = [
  "Day {streak} of my journey! Feeling great!",
  "Another day, another win! Keep pushing!",
  "Small steps lead to big changes",
  "Consistency is key - {streak} days strong!",
  "This is becoming second nature now",
  "Proud of myself for showing up today",
  "The hardest part was starting",
  "Who else is crushing their goals?",
  "Grateful for this community!",
  "Progress over perfection",
  "One day at a time",
  "Making it happen!",
  "No excuses, just results",
  "Building better habits daily",
  "This streak won't break itself!",
];

const GOAL_EMOJIS: Record<string, string> = {
  exercise: '🏃',
  meditation: '🧘',
  reading: '📚',
  learning: '🎓',
  sleep: '😴',
  nutrition: '🥗',
  finance: '💰',
  writing: '✍️',
};

function generateMockPosts(userId: string, count: number, streak: number): AchievementPost[] {
  const posts: AchievementPost[] = [];
  const now = Date.now();

  for (let i = 0; i < count; i++) {
    const goalType = GOAL_TYPES[Math.floor(Math.random() * GOAL_TYPES.length)];
    const captionTemplate = MOCK_POST_CAPTIONS[Math.floor(Math.random() * MOCK_POST_CAPTIONS.length)];
    const caption = captionTemplate.replace('{streak}', String(streak - i));

    posts.push({
      id: `post-${userId}-${i}`,
      ownerId: userId,
      goalId: `goal-${userId}-${goalType}`,
      goalName: goalType.charAt(0).toUpperCase() + goalType.slice(1),
      goalEmoji: GOAL_EMOJIS[goalType] || '🎯',
      content: caption,
      imageUrl: Math.random() > 0.6 ? `https://picsum.photos/seed/${userId}-${i}/400/300` : undefined,
      createdAt: new Date(now - (i * 86400000) - Math.random() * 43200000), // Spread over days
      cheers: Math.floor(Math.random() * 45) + 1,
      cheeredByCurrentUser: Math.random() > 0.7,
    });
  }

  return posts;
}

function generateMockUsers(centerLat: number, centerLng: number, count: number = 35): CommunityUser[] {
  const users: CommunityUser[] = [];

  for (let i = 0; i < count; i++) {
    const streak = Math.floor(Math.random() * 80) + 1;
    const userId = `mock-user-${i}`;

    // Create location within ~8km radius with some clustering
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.random() * 0.07 + 0.01; // 0.01-0.08 degrees (~1-8km)
    const lat = centerLat + Math.cos(angle) * distance;
    const lng = centerLng + Math.sin(angle) * distance * 1.3; // Adjust for longitude compression

    const numGoalTypes = Math.floor(Math.random() * 3) + 1;
    const shuffledGoals = [...GOAL_TYPES].sort(() => Math.random() - 0.5);

    users.push({
      id: userId,
      name: MOCK_NAMES[i % MOCK_NAMES.length],
      avatar: AVATAR_OPTIONS[Math.floor(Math.random() * AVATAR_OPTIONS.length)],
      location: { lat, lng },
      activeGoalCount: numGoalTypes,
      currentStreak: streak,
      totalCheckins: streak + Math.floor(Math.random() * 150) + 10,
      lastActiveAt: new Date(Date.now() - Math.random() * 86400000 * 2), // Last 2 days
      goalTypes: shuffledGoals.slice(0, numGoalTypes),
      recentPosts: generateMockPosts(userId, Math.floor(Math.random() * 4) + 1, streak),
    });
  }

  return users;
}

interface CommunityState {
  // Community users (simulated)
  communityUsers: CommunityUser[];

  // Current user's community profile
  userProfile: UserCommunityProfile | null;

  // Current user's posts
  myPosts: AchievementPost[];

  // Selected user for viewing profile
  selectedUserId: string | null;

  // Location permission status
  locationPermission: 'pending' | 'granted' | 'denied';

  // Users the current user is following
  following: string[];

  // Actions
  setUserProfile: (profile: UserCommunityProfile) => void;
  updateLocation: (lat: number, lng: number) => void;
  setAvatar: (avatar: AnimalAvatar) => void;
  toggleVisibility: () => void;
  addPost: (post: Omit<AchievementPost, 'id' | 'cheers' | 'cheeredByCurrentUser' | 'createdAt'>) => void;
  cheerPost: (userId: string, postId: string) => void;
  selectUser: (userId: string | null) => void;
  generateMockUsers: (centerLat: number, centerLng: number) => void;
  setLocationPermission: (status: 'pending' | 'granted' | 'denied') => void;
  followUser: (userId: string) => void;
  unfollowUser: (userId: string) => void;
  isFollowing: (userId: string) => boolean;
  reset: () => void;
}

const initialState = {
  communityUsers: [],
  userProfile: null,
  myPosts: [],
  selectedUserId: null,
  locationPermission: 'pending' as const,
  following: [] as string[],
};

export const useCommunityStore = create<CommunityState>()(
  persist(
    (set, get) => ({
      ...initialState,

      setUserProfile: (profile) => set({ userProfile: profile }),

      updateLocation: (lat, lng) => set((state) => ({
        userProfile: state.userProfile
          ? { ...state.userProfile, location: { lat, lng } }
          : null,
      })),

      setAvatar: (avatar) => set((state) => ({
        userProfile: state.userProfile
          ? { ...state.userProfile, avatar }
          : { avatar, shareLocation: false, isVisible: true },
      })),

      toggleVisibility: () => set((state) => ({
        userProfile: state.userProfile
          ? { ...state.userProfile, isVisible: !state.userProfile.isVisible }
          : null,
      })),

      addPost: (postData) => set((state) => ({
        myPosts: [
          {
            ...postData,
            id: `my-post-${Date.now()}`,
            cheers: 0,
            cheeredByCurrentUser: false,
            createdAt: new Date(),
          },
          ...state.myPosts,
        ].slice(0, 50), // Keep last 50 posts
      })),

      cheerPost: (userId, postId) => set((state) => {
        // If it's the current user's post
        if (userId === 'current-user') {
          return {
            myPosts: state.myPosts.map((post) =>
              post.id === postId && !post.cheeredByCurrentUser
                ? { ...post, cheers: post.cheers + 1, cheeredByCurrentUser: true }
                : post
            ),
          };
        }

        // If it's another community user's post
        return {
          communityUsers: state.communityUsers.map((user) =>
            user.id === userId
              ? {
                  ...user,
                  recentPosts: user.recentPosts.map((post) =>
                    post.id === postId && !post.cheeredByCurrentUser
                      ? { ...post, cheers: post.cheers + 1, cheeredByCurrentUser: true }
                      : post
                  ),
                }
              : user
          ),
        };
      }),

      selectUser: (userId) => set({ selectedUserId: userId }),

      generateMockUsers: (centerLat, centerLng) => {
        const existingUsers = get().communityUsers;
        // Only regenerate if we don't have users or location changed significantly
        if (existingUsers.length === 0) {
          set({ communityUsers: generateMockUsers(centerLat, centerLng) });
        }
      },

      setLocationPermission: (status) => set({ locationPermission: status }),

      followUser: (userId) => set((state) => ({
        following: state.following.includes(userId)
          ? state.following
          : [...state.following, userId],
      })),

      unfollowUser: (userId) => set((state) => ({
        following: state.following.filter((id) => id !== userId),
      })),

      isFollowing: (userId) => get().following.includes(userId),

      reset: () => set(initialState),
    }),
    {
      name: 'resolv-community',
      partialize: (state) => ({
        userProfile: state.userProfile,
        myPosts: state.myPosts.slice(0, 20), // Only persist last 20 posts
        locationPermission: state.locationPermission,
        following: state.following,
      }),
    }
  )
);

// Export avatar options for use in components
export const AVATAR_OPTIONS_LIST = AVATAR_OPTIONS;
