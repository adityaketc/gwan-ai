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
    async (message: string, context: AIContext): Promise<string> => {
      setIsLoading(true);
      setError(null);

      try {
        // Check for API key
        const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;

        if (!apiKey) {
          // Return contextual fallback if no API key
          return getSmartFallback(message, context);
        }

        const response = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
            'anthropic-dangerous-direct-browser-access': 'true',
          },
          body: JSON.stringify({
            model: 'claude-sonnet-4-20250514',
            max_tokens: 300,
            system: GWAN_SYSTEM_PROMPT,
            messages: [
              {
                role: 'user',
                content: `${buildUserContext(context)}\n\nUser message: ${message}`,
              },
            ],
          }),
        });

        if (!response.ok) {
          throw new Error('API request failed');
        }

        const data = await response.json();
        return data.content[0].text;
      } catch (err) {
        console.error('AI Error:', err);
        setError('Failed to get response');
        return getSmartFallback(message, context);
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  return { sendMessage, isLoading, error };
}

// Smart fallback that tries to be contextually relevant
function getSmartFallback(message: string, context: AIContext): string {
  const lowerMessage = message.toLowerCase();

  // Check for common patterns
  if (lowerMessage.includes('skip') || lowerMessage.includes('miss')) {
    return `No judgment here, ${context.userName}. What got in the way? Sometimes understanding the "why" helps us plan better. 🦊`;
  }

  if (lowerMessage.includes('streak') || lowerMessage.includes('days')) {
    const bestStreak = Math.max(...context.goals.map((g) => g.streak), 0);
    if (bestStreak > 0) {
      return `Your best streak right now is ${bestStreak} days - that's real progress! What's been helping you stay consistent?`;
    }
    return "Building streaks takes time. The fact that you're here thinking about it? That's step one. What's one small win you could get today?";
  }

  if (lowerMessage.includes('help') || lowerMessage.includes('advice')) {
    return "I've got you. What specific challenge are you facing right now? The more specific, the better I can help.";
  }

  if (lowerMessage.includes('good') || lowerMessage.includes('great') || lowerMessage.includes('did it')) {
    return `That's what I like to hear, ${context.userName}! 🔥 Keep that energy going. What made today successful?`;
  }

  if (lowerMessage.includes('tired') || lowerMessage.includes('hard') || lowerMessage.includes('struggling')) {
    return "Those days happen to everyone. The fact that you're still checking in says a lot. What's one tiny thing you could do right now that would feel like a win?";
  }

  // Random fallback
  return fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
}
