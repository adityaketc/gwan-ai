import { useState, useCallback, useEffect } from 'react';
import type { GwanState } from '../types';
import { chatAPI } from '../services/api';

interface AIContext {
  userName: string;
  goals: Array<{ name: string; emoji: string; streak: number }>;
}

// AI service status
type AIStatus = 'checking' | 'ready' | 'not_configured' | 'error';

export function useAI() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<AIStatus>('checking');

  // Check AI service status on mount
  useEffect(() => {
    const checkAIStatus = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL || window.location.origin}/api/health/ai`, {
          credentials: 'include'
        });
        const data = await response.json();
        if (data.status === 'configured') {
          setAiStatus('ready');
        } else {
          setAiStatus('not_configured');
          console.warn('AI Service:', data.message);
        }
      } catch (err) {
        console.error('Failed to check AI status:', err);
        setAiStatus('error');
      }
    };
    checkAIStatus();
  }, []);

  const sendMessage = useCallback(
    async (message: string, context: AIContext, history: any[] = []): Promise<string> => {
      setIsLoading(true);
      setError(null);

      // If AI is not configured, return helpful message
      if (aiStatus === 'not_configured') {
        setIsLoading(false);
        setError('AI service not configured');
        return "I'm having trouble connecting to my brain right now. The AI service needs to be configured. Please check that ANTHROPIC_API_KEY is set in the backend.";
      }

      try {
        // Call backend chat API
        const response = await chatAPI.sendMessage(message, history);
        setIsLoading(false);
        return response.response;
      } catch (err: any) {
        console.error('AI Error:', err);
        const errorMessage = err.message || 'Failed to get response';
        setError(errorMessage);
        setIsLoading(false);

        // Return more helpful error message
        if (errorMessage.includes('not configured')) {
          return "Hmm, looks like my AI brain isn't set up yet. Please make sure the ANTHROPIC_API_KEY is configured in the backend.";
        }
        if (errorMessage.includes('timeout')) {
          return "I'm taking too long to think! Let's try that again in a moment.";
        }
        if (errorMessage.includes('credit balance')) {
          return "My AI credits need a top-up! Please add credits to the Anthropic account.";
        }
        return `Sorry, I ran into an issue: ${errorMessage}. Let's try again!`;
      }
    },
    [aiStatus]
  );

  return {
    sendMessage,
    isLoading,
    error,
    aiStatus,
  };
}
