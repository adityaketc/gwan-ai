import { useState } from 'react';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ChatInterface } from '../components/chat';
import { useChatStore, generateConversationId } from '../stores/chatStore';
import { useUserStore } from '../stores/userStore';
import { useGoalStore } from '../stores/goalStore';
import { useCheckinStore } from '../stores/checkinStore';
import { useAI } from '../hooks/useAI';

export default function Chat() {
  const user = useUserStore((state) => state.user);
  const allGoals = useGoalStore((state) => state.goals);
  const goals = allGoals.filter((g) => g.isActive);
  const getStreak = useCheckinStore((state) => state.getStreak);
  const addMessage = useChatStore((state) => state.addMessage);
  const messages = useChatStore((state) => state.messages);
  const setTyping = useChatStore((state) => state.setTyping);
  const setGwanState = useChatStore((state) => state.setGwanState);

  const { sendMessage, isLoading, aiStatus } = useAI();
  const [conversationId] = useState(generateConversationId);

  const handleSendMessage = async (content: string) => {
    // Add user message
    addMessage({
      conversationId,
      role: 'user',
      content,
    });

    // Show typing indicator
    setTyping(true);
    setGwanState('thinking');

    try {
      // Build context - safely access streak values
      const context = {
        userName: user?.name || 'Friend',
        goals: goals.map((g) => {
          const streak = getStreak(g.goal_id || g.id);
          return {
            name: g.name,
            emoji: g.emoji,
            streak: streak?.currentStreak || 0,
          };
        }),
      };

      // Get conversation history for this conversation
      const conversationHistory = messages
        .filter(m => m.conversationId === conversationId)
        .map(m => ({
          role: m.role,
          content: m.content
        }));

      // Get AI response with history
      const response = await sendMessage(content, context, conversationHistory);

      // Add Gwan's response
      addMessage({
        conversationId,
        role: 'assistant',
        content: response,
        gwanState: 'playful',
      });

      setGwanState('playful');
    } catch (error) {
      console.error('Chat error:', error);
      // Fallback response if AI fails
      addMessage({
        conversationId,
        role: 'assistant',
        content: "Sorry, I'm having trouble connecting right now. Let's try again in a moment!",
        gwanState: 'concerned',
      });
      setGwanState('concerned');
    } finally {
      setTyping(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-app-primary">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-3 bg-white border-b border-neutral-100">
        <Link
          to="/"
          className="p-2 -ml-2 rounded-full hover:bg-neutral-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-neutral-600" />
        </Link>
        <div className="flex items-center gap-2 flex-1">
          <span className="text-xl">🦊</span>
          <div>
            <h1 className="font-medium text-neutral-900">Chat with Gwan</h1>
            <p className="text-xs text-neutral-500">Your accountability partner</p>
          </div>
        </div>
        {aiStatus === 'not_configured' && (
          <div className="flex items-center gap-1 px-2 py-1 bg-amber-50 text-amber-700 rounded-full text-xs">
            <AlertCircle className="w-3 h-3" />
            <span>AI offline</span>
          </div>
        )}
      </header>

      {/* Chat Interface */}
      <div className="flex-1 overflow-hidden">
        <ChatInterface onSendMessage={handleSendMessage} isLoading={isLoading} />
      </div>
    </div>
  );
}
