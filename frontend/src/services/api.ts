/**
 * API Service Layer
 * Handles all backend API calls
 */

const API_URL = import.meta.env.VITE_BACKEND_URL || window.location.origin;

// Helper function for API calls
async function apiCall<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_URL}${endpoint}`;
  
  const defaultOptions: RequestInit = {
    credentials: 'include', // Include cookies
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  };

  const response = await fetch(url, { ...defaultOptions, ...options });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(error.detail || `API Error: ${response.status}`);
  }

  return response.json();
}

// Authentication API
export const authAPI = {
  createSession: async (sessionId: string) => {
    return apiCall('/api/auth/session', {
      method: 'POST',
      body: JSON.stringify({ session_id: sessionId }),
    });
  },

  getMe: async () => {
    return apiCall('/api/auth/me');
  },

  logout: async () => {
    return apiCall('/api/auth/logout', {
      method: 'POST',
    });
  },

  completeOnboarding: async () => {
    return apiCall('/api/auth/onboarding', {
      method: 'PATCH',
    });
  },

  restartOnboarding: async () => {
    return apiCall('/api/auth/restart-onboarding', {
      method: 'POST',
    });
  },
};

// Goals API
export const goalsAPI = {
  getAll: async () => {
    return apiCall('/api/goals');
  },

  getOne: async (goalId: string) => {
    return apiCall(`/api/goals/${goalId}`);
  },

  create: async (goalData: any) => {
    return apiCall('/api/goals', {
      method: 'POST',
      body: JSON.stringify(goalData),
    });
  },

  update: async (goalId: string, updates: any) => {
    return apiCall(`/api/goals/${goalId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  delete: async (goalId: string) => {
    return apiCall(`/api/goals/${goalId}`, {
      method: 'DELETE',
    });
  },

  getStreak: async (goalId: string) => {
    return apiCall(`/api/goals/${goalId}/streak`);
  },
};

// Check-ins API
export const checkinsAPI = {
  getAll: async (goalId?: string) => {
    const query = goalId ? `?goal_id=${goalId}` : '';
    return apiCall(`/api/checkins${query}`);
  },

  create: async (checkinData: any) => {
    return apiCall('/api/checkins', {
      method: 'POST',
      body: JSON.stringify(checkinData),
    });
  },
};

// Posts API
export const postsAPI = {
  getAll: async () => {
    return apiCall('/api/posts');
  },

  create: async (postData: any) => {
    return apiCall('/api/posts', {
      method: 'POST',
      body: JSON.stringify(postData),
    });
  },

  cheer: async (postId: string) => {
    return apiCall(`/api/posts/${postId}/cheer`, {
      method: 'POST',
    });
  },
};

// Chat API
export const chatAPI = {
  sendMessage: async (message: string, history: any[] = []) => {
    return apiCall('/api/chat/message', {
      method: 'POST',
      body: JSON.stringify({ message, history }),
    });
  },
};

// Venting API - empathetic listening mode
export const ventAPI = {
  sendMessage: async (message: string, mood: 'vent' | 'motivation' = 'vent') => {
    return apiCall('/api/vent/message', {
      method: 'POST',
      body: JSON.stringify({ message, mood }),
    });
  },
  
  transcribeAudio: async (audioBlob: Blob) => {
    const formData = new FormData();
    formData.append('audio', audioBlob, 'audio.webm');
    
    const response = await fetch(`${API_URL}/api/transcribe`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Transcription failed' }));
      throw new Error(error.detail || 'Transcription failed');
    }
    
    return response.json();
  },
};

// Onboarding AI API - conversational goal setting
export const onboardingAPI = {
  chat: async (message: string, history: any[] = [], collectedData: any = {}) => {
    return apiCall('/api/onboarding/chat', {
      method: 'POST',
      body: JSON.stringify({ message, history, collected_data: collectedData }),
    });
  },
};

// Cohort API
export const cohortAPI = {
  updateLocation: async (latitude: number, longitude: number) => {
    return apiCall('/api/user/location', {
      method: 'POST',
      body: JSON.stringify({ latitude, longitude }),
    });
  },

  matchToCohort: async () => {
    return apiCall('/api/cohorts/match', {
      method: 'POST',
    });
  },

  getMyCohort: async () => {
    return apiCall('/api/cohorts/my-cohort');
  },

  getCohortPosts: async (cohortId: string) => {
    return apiCall(`/api/cohorts/${cohortId}/posts`);
  },

  createPost: async (cohortId: string, content: string, imageUrl?: string, postType?: string) => {
    return apiCall(`/api/cohorts/${cohortId}/posts`, {
      method: 'POST',
      body: JSON.stringify({ content, image_url: imageUrl, post_type: postType }),
    });
  },

  likePost: async (postId: string) => {
    return apiCall(`/api/cohorts/posts/${postId}/like`, {
      method: 'POST',
    });
  },

  getNearbyCohorts: async () => {
    return apiCall('/api/cohorts/nearby');
  },

  // NEW: Group chat message functions
  getMessages: async (cohortId: string, limit: number = 50) => {
    return apiCall(`/api/cohorts/${cohortId}/messages?limit=${limit}`);
  },

  sendMessage: async (
    cohortId: string,
    content: string,
    messageType: 'text' | 'image' | 'audio' = 'text',
    imageUrl?: string,
    audioUrl?: string,
    audioDuration?: number
  ) => {
    return apiCall(`/api/cohorts/${cohortId}/messages`, {
      method: 'POST',
      body: JSON.stringify({
        content,
        message_type: messageType,
        image_url: imageUrl,
        audio_url: audioUrl,
        audio_duration: audioDuration,
      }),
    });
  },

  // NEW: Admin function to add member by email
  addMember: async (cohortId: string, email: string) => {
    return apiCall(`/api/cohorts/${cohortId}/add-member`, {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  // NEW: Get cohort members
  getMembers: async (cohortId: string) => {
    return apiCall(`/api/cohorts/${cohortId}/members`);
  },

  // NEW: Quick join a cohort directly (for testing)
  quickJoin: async (cohortId: string) => {
    return apiCall(`/api/cohorts/quick-join/${cohortId}`, {
      method: 'POST',
    });
  },
};

// File Upload API
export const uploadAPI = {
  uploadFile: async (file: File, fileType: 'image' | 'audio' = 'image') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('file_type', fileType);

    const response = await fetch(`${API_URL}/api/upload`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Upload failed' }));
      throw new Error(error.detail || 'Upload failed');
    }

    return response.json();
  },
};
