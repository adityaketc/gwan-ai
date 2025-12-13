import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ChatMessage, GwanState } from '../types';

interface ChatState {
  messages: ChatMessage[];
  isTyping: boolean;
  currentGwanState: GwanState;
  addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => ChatMessage;
  setTyping: (isTyping: boolean) => void;
  setGwanState: (state: GwanState) => void;
  getRecentMessages: (count: number) => ChatMessage[];
  clearChat: () => void;
  reset: () => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      messages: [],
      isTyping: false,
      currentGwanState: 'playful',

      addMessage: (messageData) => {
        const newMessage: ChatMessage = {
          ...messageData,
          id: crypto.randomUUID(),
          timestamp: new Date(),
        };
        set((state) => ({ messages: [...state.messages, newMessage] }));
        return newMessage;
      },

      setTyping: (isTyping) => set({ isTyping }),

      setGwanState: (state) => set({ currentGwanState: state }),

      getRecentMessages: (count) => {
        const messages = get().messages;
        return messages.slice(-count);
      },

      clearChat: () => set({ messages: [] }),

      reset: () =>
        set({ messages: [], isTyping: false, currentGwanState: 'playful' }),
    }),
    {
      name: 'resolv-chat',
      partialize: (state) => ({
        messages: state.messages.slice(-100), // Only persist last 100 messages
      }),
    }
  )
);

// Generate a conversation ID
export function generateConversationId(): string {
  return `conv_${Date.now()}_${crypto.randomUUID().slice(0, 8)}`;
}
