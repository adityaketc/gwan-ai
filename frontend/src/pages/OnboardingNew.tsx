import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Sun, Sunset, Moon, Send, Loader2, Sparkles, CheckCircle2, LogOut } from 'lucide-react';
import { Gwan, GwanSpeech } from '../components/mascot';
import { Button, Input, Card, Modal } from '../components/ui';
import { useUserStore } from '../stores/userStore';
import { useGoalStore } from '../stores/goalStore';
import { useCheckinStore } from '../stores/checkinStore';
import { useChatStore } from '../stores/chatStore';
import { onboardingAPI, authAPI } from '../services/api';
import type { GwanState } from '../types';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const pageVariants = {
  initial: { opacity: 0, x: 50 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -50 },
};

// Building plan transition screen component
function BuildingPlanScreen({ goalName }: { goalName: string }) {
  const [currentStep, setCurrentStep] = useState(0);
  const steps = [
    { icon: '🎯', text: 'Analyzing your goal...' },
    { icon: '📅', text: 'Creating your personalized schedule...' },
    { icon: '✨', text: 'Adding daily milestones...' },
    { icon: '🚀', text: 'Your journey is ready!' },
  ];

  useEffect(() => {
    const timers = steps.map((_, index) => 
      setTimeout(() => setCurrentStep(index), index * 800)
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-gradient-to-br from-primary-500 via-primary-600 to-orange-500 flex flex-col items-center justify-center z-50 px-6"
    >
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-32 h-32 bg-white/10 rounded-full"
            initial={{ 
              x: Math.random() * 400 - 200, 
              y: Math.random() * 400 - 200,
              scale: 0 
            }}
            animate={{ 
              x: Math.random() * 400 - 200, 
              y: Math.random() * 400 - 200,
              scale: [0, 1, 0.8, 1],
            }}
            transition={{ 
              duration: 3, 
              repeat: Infinity,
              delay: i * 0.3,
              ease: 'easeInOut'
            }}
            style={{ left: `${20 + i * 15}%`, top: `${10 + i * 12}%` }}
          />
        ))}
      </div>

      {/* Main content */}
      <motion.div
        initial={{ scale: 0.8, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 text-center"
      >
        {/* Gwan mascot */}
        <motion.div
          animate={{ 
            y: [0, -10, 0],
            rotate: [0, 5, -5, 0]
          }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-24 h-24 mx-auto mb-6"
        >
          <Gwan state="excited" size="lg" noAnimation />
        </motion.div>

        {/* Title */}
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-bold text-white mb-2"
        >
          Building Your Plan
        </motion.h2>
        
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-white/80 mb-8 max-w-xs mx-auto"
        >
          {goalName ? `Preparing your journey to "${goalName}"` : 'Creating your personalized journey...'}
        </motion.p>

        {/* Progress steps */}
        <div className="space-y-3 max-w-xs mx-auto">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ 
                opacity: index <= currentStep ? 1 : 0.3,
                x: 0 
              }}
              transition={{ delay: index * 0.2, duration: 0.3 }}
              className={`flex items-center gap-3 px-4 py-2 rounded-xl ${
                index <= currentStep ? 'bg-white/20' : 'bg-white/5'
              }`}
            >
              <span className="text-xl">{step.icon}</span>
              <span className={`text-sm ${index <= currentStep ? 'text-white' : 'text-white/50'}`}>
                {step.text}
              </span>
              {index < currentStep && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="ml-auto"
                >
                  <CheckCircle2 className="w-5 h-5 text-green-300" />
                </motion.div>
              )}
              {index === currentStep && index < steps.length - 1 && (
                <Loader2 className="w-5 h-5 text-white/80 animate-spin ml-auto" />
              )}
            </motion.div>
          ))}
        </div>

        {/* Sparkle animation */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          className="absolute -top-4 -right-4"
        >
          <Sparkles className="w-8 h-8 text-yellow-300" />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

export default function OnboardingNew() {
  const navigate = useNavigate();
  const completeOnboarding = useUserStore((state) => state.completeOnboarding);
  const user = useUserStore((state) => state.user);
  const resetUser = useUserStore((state) => state.reset);
  const addGoal = useGoalStore((state) => state.addGoal);
  const resetGoals = useGoalStore((state) => state.reset);
  const resetCheckins = useCheckinStore((state) => state.reset);
  const resetChat = useChatStore((state) => state.reset);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Check if this is a "Start Fresh" restart (has URL param) or first-time login
  const searchParams = new URLSearchParams(window.location.search);
  const isRestart = searchParams.get('restart') === 'true';
  
  // Skip step 1 for first-time users from login, show it for "Start Fresh"
  const [step, setStep] = useState(isRestart ? 1 : 2);
  const [userName, setUserName] = useState(user?.name || '');
  const [eveningTime, setEveningTime] = useState<'early' | 'normal' | 'late'>('normal');
  const [goalInput, setGoalInput] = useState('');
  const [gwanState, setGwanState] = useState<GwanState>('playful');
  
  // Chat state
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [showBuildingScreen, setShowBuildingScreen] = useState(false);
  const [pendingGoalName, setPendingGoalName] = useState('');
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else if (step === 3) {
      // Start AI chat with initial goal
      startAIChat();
    }
  };

  const handleBack = () => {
    if (step > 1 && step < 4) {
      setStep(step - 1);
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
    // Clear all stores
    resetUser();
    resetGoals();
    resetCheckins();
    resetChat();
    localStorage.removeItem('auth_token');
    window.location.href = '/login';
  };

  const startAIChat = async () => {
    setStep(4); // Move to chat step
    setIsLoading(true);
    setGwanState('thinking');

    try {
      // Send initial goal to AI
      const initialMessage = `I want to ${goalInput}`;
      const userMessageObj = { role: 'user' as const, content: initialMessage };
      
      setMessages([userMessageObj]);

      const response = await onboardingAPI.chat(initialMessage, [userMessageObj], {});
      
      // Use cleaned response (backend removes JSON)
      const aiMessage = response.response;
      
      // Only add message if not empty
      if (aiMessage && aiMessage.trim()) {
        const aiMessageObj = { role: 'assistant' as const, content: aiMessage };
        setMessages([userMessageObj, aiMessageObj]);
      }
      
      setGwanState('playful');

      // Check if goal is ready
      if (response.goal_ready && response.goal_data) {
        setGwanState('excited');
        setTimeout(async () => {
          await handleSaveGoal(response.goal_data);
          setIsComplete(true);
        }, 500);
      }
    } catch (error) {
      console.error('Failed to start AI chat:', error);
      setMessages([{
        role: 'assistant',
        content: "Hey! Let's talk about your goal. What would you like to achieve?"
      }]);
      setGwanState('playful');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChatSend = async () => {
    if (!chatInput.trim() || isLoading) return;

    const userMessage = chatInput.trim();
    const userMessageObj = { role: 'user' as const, content: userMessage };
    const newMessages = [...messages, userMessageObj];
    
    setMessages(newMessages);
    setChatInput('');
    setIsLoading(true);
    setGwanState('thinking');

    try {
      const response = await onboardingAPI.chat(userMessage, newMessages, {});
      
      // Use cleaned response (backend already removed JSON)
      const aiMessage = response.response;
      
      // Only add non-empty messages
      let updatedMessages = newMessages;
      if (aiMessage && aiMessage.trim()) {
        const aiMessageObj = { role: 'assistant' as const, content: aiMessage };
        updatedMessages = [...newMessages, aiMessageObj];
        setMessages(updatedMessages);
      }

      // Check if goal is ready - immediately end chat
      if (response.goal_ready && response.goal_data) {
        setGwanState('excited');
        setIsLoading(true); // Lock input immediately
        
        // Show the message briefly, then complete
        setTimeout(async () => {
          await handleSaveGoal(response.goal_data);
          setIsComplete(true);
        }, 1000);
      } else {
        setGwanState('playful');
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages([...newMessages, {
        role: 'assistant',
        content: "Hmm, I'm having trouble connecting. Could you try again?"
      }]);
      setGwanState('playful');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveGoal = async (goalData: any) => {
    try {
      console.log('💾 Saving goal with full data:', goalData);
      
      // Show the building plan screen
      const goalName = goalData.name || goalData.title || 'My Goal';
      setPendingGoalName(goalName);
      setShowBuildingScreen(true);
      
      const getFrequency = () => {
        const freq = goalData.frequency?.toLowerCase();
        switch (freq) {
          case '3x': return { type: 'weekly' as const, timesPerWeek: 3 };
          case '5x': return { type: 'weekly' as const, timesPerWeek: 5 };
          case 'weekly': return { type: 'weekly' as const, timesPerWeek: 1 };
          case 'monthly': return { type: 'weekly' as const, timesPerWeek: 1 };
          default: return { type: 'daily' as const };
        }
      };

      const goal = {
        name: goalName,
        description: goalData.description || '',
        emoji: goalData.emoji || '🎯',
        frequency: getFrequency(),
        // CRITICAL: Include phase structure from backend
        phases: goalData.phases || [],
        current_phase_index: goalData.current_phase_index || 0,
        current_week_index: goalData.current_week_index || 0,
        overall_progress: goalData.overall_progress || 0,
        estimated_weeks: goalData.estimated_weeks || 12,
      };

      console.log('💾 Saving goal with phases:', goal.phases?.length || 0, 'phases');
      const savedGoal = await addGoal(goal);
      console.log('✅ Goal saved:', savedGoal);
      
      await completeOnboarding();

      // Wait for building screen animation to complete (3.5 seconds)
      setTimeout(() => {
        navigate('/', { replace: true });
      }, 3500);
    } catch (error) {
      console.error('Failed to save goal:', error);
      setShowBuildingScreen(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleChatSend();
    }
  };

  return (
    <div className="min-h-screen bg-app-primary flex flex-col">
      {/* Header - Only show for steps 1-3 */}
      {step < 4 && (
        <header className="flex items-center px-4 py-4">
          {step > (isRestart ? 1 : 2) ? (
            <button onClick={handleBack} className="p-2 rounded-full hover:bg-neutral-100 transition-colors">
              <ArrowLeft className="w-5 h-5 text-neutral-600" />
            </button>
          ) : (
            <div className="w-9" />
          )}
          <div className="flex-1 flex justify-center gap-1.5 px-4">
            {Array.from({ length: isRestart ? 3 : 2 }).map((_, i) => {
              // Adjust progress calculation for skipped step
              const progressStep = isRestart ? step : step - 1;
              return (
                <div
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i < progressStep ? 'w-8 bg-primary-500' : 'w-4 bg-neutral-200'
                  }`}
                />
              );
            })}
          </div>
          <button 
            onClick={() => setShowLogoutModal(true)}
            className="p-2 rounded-full hover:bg-neutral-100 transition-colors"
            title="Logout"
          >
            <LogOut className="w-5 h-5 text-neutral-600" />
          </button>
        </header>
      )}

      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-8">
        <AnimatePresence mode="wait">
          {/* Step 1: Welcome */}
          {step === 1 && (
            <motion.div
              key="step1"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="flex flex-col items-center text-center max-w-md"
            >
              <Gwan state="playful" size="xl" />
              <GwanSpeech
                message="Hey there! I'm Gwan. I'm going to be your accountability partner this year. And trust me, I take that job seriously."
                className="mt-6 mb-8"
              />
              <Button size="lg" onClick={handleNext}>
                Let's do this →
              </Button>
            </motion.div>
          )}

          {/* Step 2: Name & Evening Time */}
          {step === 2 && (
            <motion.div
              key="step2"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="flex flex-col items-center w-full max-w-sm"
            >
              <Gwan state="thinking" size="lg" />
              <GwanSpeech
                message="First things first - what should I call you?"
                className="mt-4 mb-6"
                typing={false}
              />
              <Input
                placeholder="Your name"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="mb-6"
              />
              <p className="text-neutral-600 mb-4 text-center">
                And what time do you usually wind down for the night?
              </p>
              <div className="flex gap-3 mb-8">
                {[
                  { value: 'early', icon: Sun, label: 'Early', hint: 'Before 9pm' },
                  { value: 'normal', icon: Sunset, label: 'Normal', hint: '9-11pm' },
                  { value: 'late', icon: Moon, label: 'Late', hint: 'After 11pm' },
                ].map(({ value, icon: Icon, label, hint }) => (
                  <button
                    key={value}
                    onClick={() => setEveningTime(value as typeof eveningTime)}
                    className={`flex flex-col items-center gap-1 px-4 py-3 rounded-xl border-2 transition-all ${
                      eveningTime === value
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    <Icon
                      className={`w-6 h-6 ${
                        eveningTime === value ? 'text-primary-500' : 'text-neutral-400'
                      }`}
                    />
                    <span className="text-sm font-medium">{label}</span>
                    <span className="text-xs text-neutral-400">{hint}</span>
                  </button>
                ))}
              </div>
              <Button size="lg" onClick={handleNext} disabled={!userName.trim()} className="w-full">
                Continue →
              </Button>
            </motion.div>
          )}

          {/* Step 3: Write Goal */}
          {step === 3 && (
            <motion.div
              key="step3"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="flex flex-col items-center w-full max-w-sm"
            >
              <Gwan state="excited" size="lg" />
              <GwanSpeech
                message={`Great, ${userName}! Now tell me - what do you want to work on this year? Don't worry about being perfect, just write what's on your mind.`}
                className="mt-4 mb-6"
                typing={false}
              />
              <textarea
                placeholder="I want to..."
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                className="w-full h-32 px-4 py-3 rounded-xl border border-neutral-200 bg-white text-neutral-900 placeholder:text-neutral-400 resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent mb-6"
              />
              <Button
                size="lg"
                onClick={handleNext}
                disabled={!goalInput.trim()}
                className="w-full"
              >
                Let's refine this together →
              </Button>
            </motion.div>
          )}

          {/* Step 4: AI Chat */}
          {step === 4 && !isComplete && (
            <motion.div
              key="step4"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="w-full h-full flex flex-col"
            >
              {/* Chat Header */}
              <div className="flex items-center justify-between px-4 py-4 border-b bg-white">
                <div className="flex items-center gap-2">
                  <Gwan state="playful" size="xs" noAnimation />
                  <div>
                    <h1 className="font-semibold text-neutral-900">Refining with Gwan</h1>
                    <p className="text-xs text-neutral-500">Let's make your goal amazing</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowLogoutModal(true)}
                  className="p-2 rounded-full hover:bg-neutral-100 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4 text-neutral-600" />
                </button>
              </div>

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
                          <div className="flex-shrink-0 mt-1">
                            <Gwan state="playful" size="xs" noAnimation />
                          </div>
                          <Card className="p-3 bg-white">
                            <p className="text-sm text-neutral-800 whitespace-pre-wrap">
                              {message.content}
                            </p>
                          </Card>
                        </div>
                      ) : (
                        <div className="p-3 bg-primary-500 text-white max-w-[80%] rounded-2xl shadow-md">
                          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>

                {isLoading && !isComplete && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex gap-2 max-w-[80%]"
                  >
                    <div className="flex-shrink-0 mt-1">
                      <Gwan state="thinking" size="xs" noAnimation />
                    </div>
                    <Card className="p-4 bg-white">
                      <div className="flex gap-2 items-center text-neutral-500">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm">Gwan is thinking...</span>
                      </div>
                    </Card>
                  </motion.div>
                )}

                {/* Completion in chat area */}
                {isComplete && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center gap-4 py-8"
                  >
                    <motion.div
                      animate={{ rotate: [0, 10, -10, 0] }}
                      transition={{ duration: 0.5, repeat: 2 }}
                    >
                      <Gwan state="excited" size="xl" />
                    </motion.div>
                    <Card className="p-6 text-center bg-gradient-to-br from-primary-50 to-secondary-50">
                      <div className="text-5xl mb-3">🎉</div>
                      <h2 className="text-2xl font-bold text-neutral-900 mb-2">
                        Goal Created!
                      </h2>
                      <p className="text-neutral-600">
                        Taking you to your journey...
                      </p>
                    </Card>
                  </motion.div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input - hidden when complete */}
              {!isComplete && (
                <div className="border-t border-neutral-200 bg-white p-4">
                  <div className="max-w-3xl mx-auto flex gap-2">
                    <textarea
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Type your message..."
                      disabled={isLoading}
                      rows={1}
                      className="flex-1 px-4 py-3 rounded-xl border border-neutral-200 bg-white text-neutral-900 placeholder:text-neutral-400 resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:opacity-50"
                    />
                    <Button
                      onClick={handleChatSend}
                      disabled={!chatInput.trim() || isLoading}
                      size="lg"
                      className="px-6"
                    >
                      {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                    </Button>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* Completion now shown in chat area - removed duplicate */}
          {false && isComplete && (
            <motion.div
              key="complete"
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="flex flex-col items-center gap-6 py-8"
            >
              <motion.div
                animate={{
                  scale: [1, 1.1, 1],
                  rotate: [0, 5, -5, 0],
                }}
                transition={{
                  duration: 0.6,
                  repeat: 2,
                  ease: 'easeInOut',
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
                    transition={{ delay: 0.4, type: 'spring', stiffness: 200 }}
                    className="text-6xl mb-4"
                  >
                    🎉
                  </motion.div>
                  <h2 className="text-3xl font-bold text-neutral-900 mb-3">You're all set!</h2>
                  <p className="text-lg text-neutral-700 mb-2">Your goal has been created</p>
                  <p className="text-sm text-neutral-500">Let's get started on your journey...</p>
                </Card>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Building Plan Transition Screen */}
      <AnimatePresence>
        {showBuildingScreen && (
          <BuildingPlanScreen goalName={pendingGoalName} />
        )}
      </AnimatePresence>

      {/* Logout Confirmation Modal */}
      <Modal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        title="Switch Account?"
        size="sm"
      >
        <div className="p-6">
          <Gwan state="thinking" size="sm" className="mx-auto mb-4" />
          <p className="text-center text-neutral-600 mb-2">
            Want to logout and use a different account?
          </p>
          <p className="text-center text-sm text-neutral-500 mb-6">
            You can always come back and continue later.
          </p>
          <div className="flex gap-3">
            <Button
              variant="ghost"
              onClick={() => setShowLogoutModal(false)}
              className="flex-1"
              disabled={isLoggingOut}
            >
              Cancel
            </Button>
            <Button
              onClick={handleLogout}
              className="flex-1"
              disabled={isLoggingOut}
            >
              {isLoggingOut ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Logging out...
                </>
              ) : (
                'Yes, Logout'
              )}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
