import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Sun, Sunset, Moon } from 'lucide-react';
import { Gwan, GwanSpeech } from '../components/mascot';
import { Button, Input, Card } from '../components/ui';
import { AvatarSelector } from '../components/community';
import { useUserStore, createUser } from '../stores/userStore';
import { useGoalStore, createGoalData, goalTemplates } from '../stores/goalStore';
import { useCommunityStore } from '../stores/communityStore';
import type { GwanState, AnimalAvatar } from '../types';

const pageVariants = {
  initial: { opacity: 0, x: 50 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -50 },
};

export default function Onboarding() {
  const navigate = useNavigate();
  const user = useUserStore((state) => state.user);
  const setUser = useUserStore((state) => state.setUser);
  const completeOnboarding = useUserStore((state) => state.completeOnboarding);
  const addGoal = useGoalStore((state) => state.addGoal);
  const setUserProfile = useCommunityStore((state) => state.setUserProfile);

  const [step, setStep] = useState(1);
  const [userName, setUserName] = useState('');
  const [eveningTime, setEveningTime] = useState<'early' | 'normal' | 'late'>('normal');
  const [goalInput, setGoalInput] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [gwanState, setGwanState] = useState<GwanState>('playful');
  const [trackingType, setTrackingType] = useState<string | null>(null);
  const [selectedAvatar, setSelectedAvatar] = useState<AnimalAvatar | null>(null);

  const totalSteps = 6;

  // Get tracking options based on goal type
  const getTrackingOptions = () => {
    const goalText = (goalInput || selectedTemplate || '').toLowerCase();

    // Activity-based goals (exercise, meditate, read, write, learn)
    if (goalText.includes('exercise') || goalText.includes('meditat') ||
        goalText.includes('read') || goalText.includes('write') ||
        goalText.includes('learn') || goalText.includes('workout') ||
        goalText.includes('run') || goalText.includes('gym')) {
      return {
        question: "How many times a week feels realistic?",
        options: [
          { value: '3x', label: '3x/week', hint: 'Easy start' },
          { value: '5x', label: '5x/week', hint: 'Solid habit' },
          { value: 'daily', label: 'Daily', hint: 'All in!' },
        ],
        tip: "Starting with 3x/week is usually more sustainable. You can always increase later!"
      };
    }

    // Continuous goals (eating healthy, sleep better)
    if (goalText.includes('eat') || goalText.includes('sleep') ||
        goalText.includes('diet') || goalText.includes('healthy')) {
      return {
        question: "How do you want to track this?",
        options: [
          { value: 'daily', label: 'Daily check-in', hint: 'Stay mindful' },
          { value: 'meals', label: 'Per meal', hint: '3x daily' },
          { value: 'weekly', label: 'Weekly review', hint: 'Big picture' },
        ],
        tip: "Daily check-ins help build awareness. Even a quick 'How did I do today?' works!"
      };
    }

    // Financial goals (save money)
    if (goalText.includes('save') || goalText.includes('money') ||
        goalText.includes('budget') || goalText.includes('spend')) {
      return {
        question: "How do you want to track your progress?",
        options: [
          { value: 'daily', label: 'Daily', hint: 'Track spending' },
          { value: 'weekly', label: 'Weekly', hint: 'Budget review' },
          { value: 'monthly', label: 'Monthly', hint: 'Big goals' },
        ],
        tip: "Weekly reviews work great for money goals - enough detail without burnout!"
      };
    }

    // Default options
    return {
      question: "How often do you want to check in?",
      options: [
        { value: '3x', label: '3x/week', hint: 'Flexible' },
        { value: 'daily', label: 'Daily', hint: 'Build momentum' },
        { value: 'weekly', label: 'Weekly', hint: 'Reflect & adjust' },
      ],
      tip: "Pick what feels sustainable. Consistency beats intensity!"
    };
  };

  const trackingOptions = getTrackingOptions();

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
      updateGwanState(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
      updateGwanState(step - 1);
    }
  };

  const updateGwanState = (newStep: number) => {
    switch (newStep) {
      case 1:
        setGwanState('playful');
        break;
      case 2:
        setGwanState('thinking');
        break;
      case 3:
        setGwanState('excited');
        break;
      case 4:
        setGwanState('thinking');
        break;
      case 5:
        setGwanState('excited');
        break;
      case 6:
        setGwanState('determined');
        break;
    }
  };

  const handleComplete = () => {
    // Create user with onboardingComplete already set to true
    const user = createUser(userName, eveningTime);
    user.onboardingComplete = true;
    setUser(user);

    // Set up community profile with selected avatar
    if (selectedAvatar) {
      setUserProfile({
        avatar: selectedAvatar,
        shareLocation: false,
        isVisible: true,
      });
    }

    // Create initial goal with appropriate frequency
    const goalText = goalInput || selectedTemplate || 'Build a new habit';
    const template = goalTemplates.find((t) => t.name === selectedTemplate);

    // Convert tracking type to frequency
    const getFrequency = () => {
      switch (trackingType) {
        case '3x':
          return { type: 'weekly' as const, timesPerWeek: 3 };
        case '5x':
          return { type: 'weekly' as const, timesPerWeek: 5 };
        case 'weekly':
          return { type: 'weekly' as const, timesPerWeek: 1 };
        case 'monthly':
          return { type: 'custom' as const };
        case 'meals':
          return { type: 'daily' as const }; // Track as daily with note about meals
        default:
          return { type: 'daily' as const };
      }
    };

    const goalData = createGoalData(
      user.id,
      goalText,
      `My goal is to ${goalText.toLowerCase()}`,
      template?.emoji || '🎯',
      getFrequency()
    );
    addGoal(goalData);

    setGwanState('excited');

    // Navigate to home after celebration
    setTimeout(() => {
      navigate('/', { replace: true });
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-app-primary flex flex-col">
      {/* Header */}
      <header className="flex items-center px-4 py-4">
        {step > 1 && (
          <button
            onClick={handleBack}
            className="p-2 rounded-full hover:bg-neutral-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-neutral-600" />
          </button>
        )}
        {/* Progress indicator */}
        <div className="flex-1 flex justify-center gap-1.5 px-4">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i < step
                  ? 'w-8 bg-primary-500'
                  : i === step
                  ? 'w-8 bg-primary-300'
                  : 'w-4 bg-neutral-200'
              }`}
            />
          ))}
        </div>
      </header>

      {/* Content */}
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
              className="flex flex-col items-center text-center"
            >
              <Gwan state={gwanState} size="xl" />
              <GwanSpeech
                message="Hey there! I'm Gwan. I'm going to be your accountability partner this year. And trust me, I take that job seriously."
                className="mt-6 mb-8"
              />
              <Button size="lg" onClick={handleNext}>
                Let's do this →
              </Button>
            </motion.div>
          )}

          {/* Step 2: Name & Time */}
          {step === 2 && (
            <motion.div
              key="step2"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="flex flex-col items-center w-full max-w-sm"
            >
              <Gwan state={gwanState} size="lg" />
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

              <Button
                size="lg"
                onClick={handleNext}
                disabled={!userName.trim()}
                className="w-full"
              >
                Continue →
              </Button>
            </motion.div>
          )}

          {/* Step 3: Goal Selection */}
          {step === 3 && (
            <motion.div
              key="step3"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="flex flex-col items-center w-full max-w-sm"
            >
              <Gwan state={gwanState} size="lg" />
              <GwanSpeech
                message={`Okay ${userName}, let's talk about what you want to change this year. Don't worry about being specific yet - just tell me what's on your mind.`}
                className="mt-4 mb-6"
                typing={false}
              />

              <textarea
                placeholder="I want to..."
                value={goalInput}
                onChange={(e) => {
                  setGoalInput(e.target.value);
                  setSelectedTemplate(null);
                }}
                className="w-full h-24 px-4 py-3 rounded-xl border border-neutral-200 bg-white text-neutral-900 placeholder:text-neutral-400 resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent mb-4"
              />

              <p className="text-sm text-neutral-500 mb-3">Or pick a quick start:</p>

              <div className="flex flex-wrap gap-2 mb-8 justify-center">
                {goalTemplates.map((template) => (
                  <button
                    key={template.name}
                    onClick={() => {
                      setSelectedTemplate(template.name);
                      setGoalInput('');
                    }}
                    className={`px-3 py-2 rounded-full text-sm font-medium transition-all ${
                      selectedTemplate === template.name
                        ? 'bg-primary-500 text-white'
                        : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                    }`}
                  >
                    {template.emoji} {template.name}
                  </button>
                ))}
              </div>

              <Button
                size="lg"
                onClick={handleNext}
                disabled={!goalInput.trim() && !selectedTemplate}
                className="w-full"
              >
                Let's refine this →
              </Button>
            </motion.div>
          )}

          {/* Step 4: Goal Refinement */}
          {step === 4 && (
            <motion.div
              key="step4"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="flex flex-col items-center w-full max-w-sm"
            >
              <Gwan state={gwanState} size="md" />

              <div className="w-full space-y-4 mt-4">
                <Card className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                      <span className="text-lg">🦊</span>
                    </div>
                    <p className="text-neutral-700">
                      You want to <span className="font-medium text-primary-600">{(goalInput || selectedTemplate || '').toLowerCase()}</span>.
                      Love it! {trackingOptions.question}
                    </p>
                  </div>
                </Card>

                <div className="flex gap-2 justify-center">
                  {trackingOptions.options.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setTrackingType(option.value)}
                      className={`flex flex-col items-center px-4 py-3 rounded-xl border-2 transition-all min-w-[100px] ${
                        trackingType === option.value
                          ? 'border-primary-500 bg-primary-50 shadow-sm'
                          : 'border-neutral-200 bg-white hover:border-primary-300'
                      }`}
                    >
                      <span className={`font-semibold ${
                        trackingType === option.value ? 'text-primary-600' : 'text-neutral-800'
                      }`}>
                        {option.label}
                      </span>
                      <span className={`text-xs mt-1 ${
                        trackingType === option.value ? 'text-primary-500' : 'text-neutral-400'
                      }`}>
                        {option.hint}
                      </span>
                    </button>
                  ))}
                </div>

                <Card className="p-4 bg-secondary-50 border border-secondary-200">
                  <p className="text-sm text-secondary-700">
                    💡 {trackingOptions.tip}
                  </p>
                </Card>
              </div>

              <Button
                size="lg"
                onClick={handleNext}
                disabled={!trackingType}
                className="w-full mt-8"
              >
                Make it official →
              </Button>
            </motion.div>
          )}

          {/* Step 5: Avatar Selection */}
          {step === 5 && (
            <motion.div
              key="step5"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="flex flex-col items-center w-full max-w-sm"
            >
              <Gwan state={gwanState} size="md" />
              <GwanSpeech
                message={`Almost there, ${userName}! One more thing - pick your spirit animal for the community map. This is how other people will see you!`}
                className="mt-4 mb-6"
                typing={false}
              />

              <AvatarSelector
                selectedAvatar={selectedAvatar}
                onSelect={setSelectedAvatar}
                className="mb-6"
              />

              <Button
                size="lg"
                onClick={handleNext}
                disabled={!selectedAvatar}
                className="w-full"
              >
                Love it! →
              </Button>
            </motion.div>
          )}

          {/* Step 6: Commitment */}
          {step === 6 && (
            <motion.div
              key="step6"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="flex flex-col items-center w-full max-w-sm"
            >
              <Gwan state={gwanState} size="lg" />
              <GwanSpeech
                message="Alright, let's make this official."
                className="mt-4 mb-6"
                typing={false}
              />

              <Card className="w-full p-6 mb-8">
                <h3 className="text-center font-display text-lg font-semibold text-neutral-900 mb-4">
                  YOUR 2025 COMMITMENT
                </h3>
                <div className="border-t border-neutral-200 pt-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">
                      {goalTemplates.find((t) => t.name === selectedTemplate)?.emoji || '🎯'}
                    </span>
                    <span className="font-medium text-neutral-800">
                      {goalInput || selectedTemplate || 'Build a new habit'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-neutral-600">
                    <span>📅</span>
                    <span>
                      Check in: {
                        trackingType === 'daily' ? 'Every day' :
                        trackingType === '3x' ? '3 times a week' :
                        trackingType === '5x' ? '5 times a week' :
                        trackingType === 'weekly' ? 'Weekly' :
                        trackingType === 'monthly' ? 'Monthly' :
                        trackingType === 'meals' ? 'Per meal (3x daily)' :
                        'Daily'
                      }
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-neutral-600">
                    <span>⏰</span>
                    <span>
                      Reminder:{' '}
                      {eveningTime === 'early'
                        ? '6pm'
                        : eveningTime === 'normal'
                        ? '7pm'
                        : '9pm'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-neutral-600">
                    <span>📍</span>
                    <span>
                      First milestone: {
                        trackingType === 'weekly' || trackingType === 'monthly'
                          ? '4 weeks completed'
                          : '7-day streak'
                      }
                    </span>
                  </div>
                </div>
              </Card>

              <Button size="lg" onClick={handleComplete} className="w-full">
                I commit to this ✓
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
