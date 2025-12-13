import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Send, Loader2 } from 'lucide-react';
import { Gwan } from '../components/mascot';
import { Button, Card } from '../components/ui';
import { useUserStore } from '../stores/userStore';
import { useGoalStore } from '../stores/goalStore';
import { onboardingAPI } from '../services/api';
import type { GwanState } from '../types';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function OnboardingAI() {
  const navigate = useNavigate();
  const completeOnboarding = useUserStore((state) => state.completeOnboarding);
  const addGoal = useGoalStore((state) => state.addGoal);
  const user = useUserStore((state) => state.user);

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [gwanState, setGwanState] = useState<GwanState>('playful');
  const [isComplete, setIsComplete] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [collectedData, setCollectedData] = useState({});

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Send initial greeting
    const startConversation = async () => {
      setIsLoading(true);
      try {
        const response = await onboardingAPI.chat("Hi", [], {});
        setMessages([{ role: 'assistant', content: response.response }]);
        setGwanState('excited');
      } catch (error) {
        console.error('Failed to start conversation:', error);
        setMessages([{ 
          role: 'assistant', 
          content: "Hey! I'm Gwan, and I'm here to help you set up your first goal. What would you like to work on?" 
        }]);
      } finally {
        setIsLoading(false);
      }
    };
    startConversation();
  }, []);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    
    // Add user message FIRST before clearing input
    const newMessages = [...messages, { role: 'user' as const, content: userMessage }];
    setMessages(newMessages);
    
    // Clear input AFTER adding to messages
    setInput('');
    setIsLoading(true);
    setGwanState('thinking');

    try {
      const response = await onboardingAPI.chat(userMessage, newMessages, collectedData);
      const aiMessage = response.response;

      // Check if goal is ready to save
      if (aiMessage.includes('---GOAL_READY---')) {
        const parts = aiMessage.split('---GOAL_READY---');
        const displayMessage = parts[0].trim();
        const jsonPart = parts[1].split('---END_GOAL---')[0].trim();

        console.log('Goal ready! JSON part:', jsonPart);
        
        try {
          const goalData = JSON.parse(jsonPart);
          console.log('Parsed goal data:', goalData);
          
          // Show the completion message
          setMessages([...newMessages, { role: 'assistant', content: displayMessage }]);
          
          // Save the goal
          await handleSaveGoal(goalData.data);
          setIsComplete(true);
          setGwanState('excited');
        } catch (error) {
          console.error('Failed to parse goal data:', error);
          console.error('JSON part was:', jsonPart);
          setMessages([...newMessages, { 
            role: 'assistant', 
            content: displayMessage + "\n\nLet me help you finalize this goal!" 
          }]);
          setGwanState('playful');
        }
      } else {
        // Regular conversation
        setMessages([...newMessages, { role: 'assistant', content: aiMessage }]);
        setGwanState('playful');
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages([...newMessages, { 
        role: 'assistant', 
        content: "Hmm, I'm having trouble connecting right now. Could you try saying that again?" 
      }]);
      setGwanState('playful');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveGoal = async (goalData: any) => {
    try {
      const getFrequency = () => {
        const freq = goalData.frequency?.toLowerCase();
        switch (freq) {
          case '3x': return { type: 'weekly' as const, timesPerWeek: 3 };
          case '5x': return { type: 'weekly' as const, timesPerWeek: 5 };
          case 'weekly': return { type: 'weekly' as const, timesPerWeek: 1 };
          case 'monthly': return { type: 'weekly' as const, timesPerWeek: 1 };
          case 'per_activity':
          case 'custom':
            return { type: 'daily' as const };
          default: return { type: 'daily' as const };
        }
      };

      const goal = {
        name: goalData.name,
        description: goalData.description,
        emoji: goalData.emoji || '🎯',
        frequency: getFrequency(),
      };

      await addGoal(goal);
      await completeOnboarding();

      // Show success animation and navigate
      setTimeout(() => {
        navigate('/', { replace: true });
      }, 3000);
    } catch (error) {
      console.error('Failed to save goal:', error);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="min-h-screen bg-app-primary flex flex-col">
      {/* Header */}
      <header className="flex items-center px-4 py-4 bg-white border-b border-neutral-200">
        <button
          onClick={() => navigate('/onboarding')}
          className="p-2 rounded-full hover:bg-neutral-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-neutral-600" />
        </button>
        <div className="flex-1 flex items-center justify-center gap-3">
          <Gwan state={gwanState} size="sm" />
          <div>
            <h1 className="font-semibold text-neutral-900">Chat with Gwan</h1>
            <p className="text-xs text-neutral-500">Let's discover your goal together</p>
          </div>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        <AnimatePresence>
          {messages.map((message, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {message.role === 'assistant' ? (
                <div className="flex gap-2 max-w-[80%]">
                  <div className="flex-shrink-0 w-6 h-6 mt-1">
                    <Gwan state="playful" size="sm" />
                  </div>
                  <Card className="p-3 bg-white">
                    <p className="text-sm text-neutral-800 whitespace-pre-wrap">{message.content}</p>
                  </Card>
                </div>
              ) : (
                <Card className="p-3 bg-primary-500 text-white max-w-[80%]">
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                </Card>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-3 max-w-[85%]"
          >
            <div className="flex-shrink-0 w-8 h-8">
              <Gwan state="thinking" size="sm" />
            </div>
            <Card className="p-4 bg-white">
              <div className="flex gap-2 items-center text-neutral-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">Gwan is thinking...</span>
              </div>
            </Card>
          </motion.div>
        )}

        {isComplete && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="flex flex-col items-center gap-6 py-8"
          >
            <motion.div
              animate={{ 
                scale: [1, 1.1, 1],
                rotate: [0, 5, -5, 0]
              }}
              transition={{ 
                duration: 0.6,
                repeat: 2,
                ease: "easeInOut"
              }}
            >
              <Gwan state="excited" size="xl" />
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="p-8 text-center max-w-md bg-gradient-to-br from-primary-50 to-secondary-50 border-2 border-primary-200">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.4, type: "spring", stiffness: 200 }}
                  className="text-6xl mb-4"
                >
                  🎉
                </motion.div>
                <h2 className="text-3xl font-bold text-neutral-900 mb-3">
                  You're all set!
                </h2>
                <p className="text-lg text-neutral-700 mb-2">
                  Your goal has been created
                </p>
                <p className="text-sm text-neutral-500">
                  Let's get started on your journey...
                </p>
              </Card>
            </motion.div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      {!isComplete && (
        <div className="border-t border-neutral-200 bg-white p-4">
          <div className="max-w-3xl mx-auto flex gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              disabled={isLoading}
              rows={1}
              className="flex-1 px-4 py-3 rounded-xl border border-neutral-200 bg-white text-neutral-900 placeholder:text-neutral-400 resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <Button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              size="lg"
              className="px-6"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </Button>
          </div>
          <p className="text-xs text-neutral-500 text-center mt-2">
            Press Enter to send, Shift+Enter for new line
          </p>
        </div>
      )}
    </div>
  );
}
