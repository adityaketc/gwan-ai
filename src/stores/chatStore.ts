import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ChatMessage, KiraState } from '../types';

interface ChatState {
  messages: ChatMessage[];
  isTyping: boolean;
  currentKiraState: KiraState;
  addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => ChatMessage;
  setTyping: (isTyping: boolean) => void;
  setKiraState: (state: KiraState) => void;
  getRecentMessages: (count: number) => ChatMessage[];
  clearChat: () => void;
  reset: () => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      messages: [],
      isTyping: false,
      currentKiraState: 'playful',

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

      setKiraState: (state) => set({ currentKiraState: state }),

      getRecentMessages: (count) => {
        const messages = get().messages;
        return messages.slice(-count);
      },

      clearChat: () => set({ messages: [] }),

      reset: () =>
        set({ messages: [], isTyping: false, currentKiraState: 'playful' }),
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
