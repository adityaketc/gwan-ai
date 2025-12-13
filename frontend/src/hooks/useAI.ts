import { useState, useCallback } from 'react';
import type { GwanState } from '../types';
import { chatAPI } from '../services/api';

interface AIContext {
  userName: string;
  goals: Array<{ name: string; emoji: string; streak: number }>;
}

// Fallback responses for when API is unavailable
const fallbackResponses = [
  "I'm here for you! What's on your mind about your goals?",
  "Tell me more - I'm listening! 🦊",
  "That's interesting! How does that connect to what you're working on?",
  "I hear you. What would help most right now?",
  "Let's figure this out together. What's the first small step?",
];

export function useAI() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = useCallback(
    async (message: string, context: AIContext, history: any[] = []): Promise<string> => {
      setIsLoading(true);
      setError(null);

      try {
        // Call backend chat API
        const response = await chatAPI.sendMessage(message, history);
        setIsLoading(false);
        return response.response;
      } catch (err: any) {
        console.error('AI Error:', err);
        setError(err.message || 'Failed to get response');
        setIsLoading(false);
        
        // Return contextual fallback on error
        return getSmartFallback(message, context);
      }
    },
    []
  );

  return {
    sendMessage,
    isLoading,
    error,
  };
}

// Keep the smart fallback function for error cases
function getSmartFallback(message: string, context: AIContext): string {
  const lowerMessage = message.toLowerCase();

  // Pattern matching for contextual responses
  if (lowerMessage.includes('skip') || lowerMessage.includes('miss')) {
    return `No judgment here, ${context.userName}. What got in the way? 🦊`;
  }

  if (lowerMessage.includes('streak') || lowerMessage.includes('days')) {
    const bestStreak = Math.max(...Object.values(context.currentStreaks));
    if (bestStreak > 0) {
      return `Your best streak right now is ${bestStreak} days - that's real progress! Keep going! 🔥`;
    }
  }

  if (lowerMessage.includes('help') || lowerMessage.includes('advice')) {
    return "I've got you. What specific challenge are you facing? Let's break it down together.";
  }

  if (lowerMessage.includes('good') || lowerMessage.includes('great') || lowerMessage.includes('proud')) {
    return `That's what I like to hear! ${context.userName}, you're building something real here. 🎉`;
  }

  if (lowerMessage.includes('tired') || lowerMessage.includes('hard') || lowerMessage.includes('difficult')) {
    return "I hear you - it's tough sometimes. But you've shown up before and you can do it again. What's one small thing you could do today?";
  }

  // Default contextual response
  if (context.activeGoals > 0) {
    return `You've got ${context.activeGoals} goals in progress. Want to talk about any of them?`;
  }

  return fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
}
