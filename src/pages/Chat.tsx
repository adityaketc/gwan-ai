import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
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
  const setTyping = useChatStore((state) => state.setTyping);
  const setKiraState = useChatStore((state) => state.setKiraState);

  const { sendMessage, isLoading } = useAI();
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
    setKiraState('thinking');

    try {
      // Build context
      const context = {
        userName: user?.name || 'Friend',
        goals: goals.map((g) => ({
          name: g.name,
          emoji: g.emoji,
          streak: getStreak(g.id).currentStreak,
        })),
      };

      // Get AI response
      const response = await sendMessage(content, context);

      // Add Kira's response
      addMessage({
        conversationId,
        role: 'assistant',
        content: response,
        kiraState: 'playful',
      });

      setKiraState('playful');
    } catch (error) {
      // Fallback response if AI fails
      addMessage({
        conversationId,
        role: 'assistant',
        content: "Sorry, I'm having trouble connecting right now. Let's try again in a moment!",
        kiraState: 'concerned',
      });
      setKiraState('concerned');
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
        <div className="flex items-center gap-2">
          <span className="text-xl">🦊</span>
          <div>
            <h1 className="font-medium text-neutral-900">Chat with Kira</h1>
            <p className="text-xs text-neutral-500">Your accountability partner</p>
          </div>
        </div>
      </header>

      {/* Chat Interface */}
      <div className="flex-1 overflow-hidden">
        <ChatInterface onSendMessage={handleSendMessage} isLoading={isLoading} />
      </div>
    </div>
  );
}
