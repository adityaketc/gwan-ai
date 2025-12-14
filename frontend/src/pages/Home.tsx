import { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Sparkles, MessageCircle } from 'lucide-react';
import { Header } from '../components/layout';
import { Gwan } from '../components/mascot';
import { GoalCard } from '../components/goals';
import { DailyCheckin } from '../components/checkin';
import AdventureHome from '../components/journey/AdventureHome';
import { Card, Button } from '../components/ui';
import Coachmark from '../components/ui/Coachmark';
import { PaywallOverlay } from '../components/paywall';
import { useUserStore } from '../stores/userStore';
import { useGoalStore } from '../stores/goalStore';
import { useCheckinStore } from '../stores/checkinStore';
import { usePaymentStore } from '../stores/paymentStore';
import type { Goal, GwanState, Streak } from '../types';

// Helper to safely get streak values - prevents rendering objects directly
function safeStreak(streak: Streak | null | undefined): Streak {
  if (!streak || typeof streak !== 'object') {
    return { goalId: '', currentStreak: 0, longestStreak: 0, lastCompletedDate: '' };
  }
  return streak;
}

export default function Home() {
  const navigate = useNavigate();
  const user = useUserStore((state) => state.user);
  const fetchGoals = useGoalStore((state) => state.fetchGoals);
  const allGoals = useGoalStore((state) => state.goals);
  const goals = useMemo(() => allGoals.filter((g) => g.isActive), [allGoals]);
  const checkins = useCheckinStore((state) => state.checkins);
  const hasCheckedInToday = useCheckinStore((state) => state.hasCheckedInToday);
  const getStreak = useCheckinStore((state) => state.getStreak);
  
  // Payment state
  const hasPaid = usePaymentStore((state) => state.hasPaid);
  const setPaid = usePaymentStore((state) => state.setPaid);

  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [showCheckin, setShowCheckin] = useState(false);
  const [showCoachmark, setShowCoachmark] = useState(false);
  const [showPaywall, setShowPaywall] = useState(!hasPaid);
  const hasScrolled = useRef(false);
  const coachmarkShown = useRef(false);

  // Handle payment completion
  const handlePaymentComplete = () => {
    setPaid();
    setShowPaywall(false);
  };

  // Fetch goals on mount
  const fetchCheckins = useCheckinStore((state) => state.fetchCheckins);
  
  useEffect(() => {
    fetchGoals();
    fetchCheckins();
  }, [fetchGoals, fetchCheckins]);

  // Show coachmark after first scroll
  useEffect(() => {
    const handleScroll = () => {
      if (!hasScrolled.current && window.scrollY > 50 && !coachmarkShown.current) {
        hasScrolled.current = true;
        // Check if coachmark was already shown in this session
        const shown = sessionStorage.getItem('cohort_coachmark_shown');
        if (!shown) {
          setTimeout(() => {
            setShowCoachmark(true);
            coachmarkShown.current = true;
            sessionStorage.setItem('cohort_coachmark_shown', 'true');
          }, 500);
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Check if any goal has phases (journey mode)
  const hasJourneyGoals = useMemo(() => {
    return goals.some(g => g.phases && g.phases.length > 0);
  }, [goals]);

  // Calculate overall streak (max of all goals)
  const overallStreak = useMemo(() => {
    if (goals.length === 0) return { currentStreak: 0, longestStreak: 0 };
    const streaks = goals.map(g => safeStreak(getStreak(g.goal_id || g.id)));
    return {
      currentStreak: Math.max(...streaks.map(s => s.currentStreak || 0), 0),
      longestStreak: Math.max(...streaks.map(s => s.longestStreak || 0), 0),
    };
  }, [goals, getStreak]);

  // Calculate completion status for list view
  const goalsWithStatus = useMemo(() => {
    return goals.map((goal) => ({
      goal,
      streak: safeStreak(getStreak(goal.goal_id || goal.id)),
      isCompleted: hasCheckedInToday(goal.goal_id || goal.id),
    }));
  }, [goals, checkins, getStreak, hasCheckedInToday]);

  const pendingCount = goalsWithStatus.filter((g) => !g.isCompleted).length;
  const completedCount = goalsWithStatus.filter((g) => g.isCompleted).length;

  // Determine Gwan's state based on progress
  const gwanState: GwanState = useMemo(() => {
    if (completedCount === goals.length && goals.length > 0) return 'proud';
    if (goals.length === 0) return 'playful';
    const hour = new Date().getHours();
    if (hour >= 22 || hour < 6) return 'sleeping';
    if (pendingCount > 0 && hour >= 18) return 'concerned';
    return 'playful';
  }, [completedCount, pendingCount, goals.length]);

  // Gwan's message based on context
  const gwanMessage = useMemo(() => {
    if (goals.length === 0) {
      return "Let's set up your first goal and start your journey! 🚀";
    }
    if (completedCount === goals.length) {
      return "You crushed it today! All habits complete! 🎉";
    }
    if (pendingCount === 1) {
      return "Just one more to go! You've got this! 💪";
    }
    if (pendingCount > 0) {
      return `Ready to tackle ${pendingCount} habit${pendingCount > 1 ? 's' : ''} today?`;
    }
    return "Hey! How's your journey going?";
  }, [goals.length, completedCount, pendingCount]);

  const handleGoalClick = (goal: Goal) => {
    setSelectedGoal(goal);
    setShowCheckin(true);
  };

  const handleTaskClick = (goalId: string, _dayNumber: number) => {
    // Find goal by either id or goal_id
    const goal = goals.find(g => g.id === goalId || g.goal_id === goalId);
    if (goal) {
      setSelectedGoal(goal);
      setShowCheckin(true);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50/50 via-white to-primary-50/30">
      {/* Paywall Overlay - shows content behind */}
      {showPaywall && (
        <PaywallOverlay onPaymentComplete={handlePaymentComplete} />
      )}
      
      <Header />

      <div className="px-5 pb-28">
        {/* Compact Gwan Welcome - Only show if no journey goals or no goals */}
        {(!hasJourneyGoals || goals.length === 0) && (
          <Card className="mb-6 p-4 bg-gradient-to-br from-primary-50 to-orange-50 border border-primary-100">
            <div className="flex items-center gap-4">
              <div className="flex-shrink-0">
                <Gwan state={gwanState} size="sm" noAnimation />
              </div>
              <div className="flex-1">
                <p className="text-sm text-neutral-700 leading-relaxed">
                  {gwanMessage}
                </p>
                {goals.length === 0 && (
                  <Button
                    size="sm"
                    className="mt-3"
                    onClick={() => navigate('/onboarding')}
                  >
                    <Sparkles className="w-4 h-4 mr-1" />
                    Start Your Journey
                  </Button>
                )}
              </div>
            </div>
          </Card>
        )}

        {/* Main Content */}
        {hasJourneyGoals ? (
          /* Adventure Path View for Journey Goals */
          <AdventureHome 
            goals={goals}
            onTaskClick={handleTaskClick}
            streak={overallStreak}
          />
        ) : goals.length > 0 ? (
          /* List View for Simple Goals (non-journey) */
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-display font-semibold text-neutral-900">
                Today's Habits
              </h2>
              <span className="text-sm text-neutral-500">
                {completedCount}/{goals.length} done
              </span>
            </div>

            <motion.div
              className="space-y-3"
              initial="hidden"
              animate="visible"
              variants={{
                visible: {
                  transition: {
                    staggerChildren: 0.1,
                  },
                },
              }}
            >
              {/* Pending habits first */}
              {goalsWithStatus
                .filter((g) => !g.isCompleted)
                .map(({ goal, streak, isCompleted }) => (
                  <GoalCard
                    key={goal.id}
                    goal={goal}
                    streak={streak}
                    isCompleted={isCompleted}
                    onClick={() => handleGoalClick(goal)}
                  />
                ))}

              {/* Completed habits */}
              {goalsWithStatus
                .filter((g) => g.isCompleted)
                .map(({ goal, streak, isCompleted }) => (
                  <GoalCard
                    key={goal.id}
                    goal={goal}
                    streak={streak}
                    isCompleted={isCompleted}
                    onClick={() => handleGoalClick(goal)}
                  />
                ))}
            </motion.div>
          </section>
        ) : (
          /* Empty State */
          <div className="text-center py-12">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <div className="w-24 h-24 mx-auto mb-4">
                <Gwan state="playful" size="md" />
              </div>
              <h2 className="text-xl font-bold text-neutral-800 mb-2">
                No goals yet!
              </h2>
              <p className="text-neutral-500 mb-6 max-w-sm mx-auto">
                Chat with Gwan to discover and set up your first goal.
              </p>
              <Button onClick={() => navigate('/onboarding')}>
                <MessageCircle className="w-4 h-4 mr-2" />
                Chat with Gwan
              </Button>
            </motion.div>
          </div>
        )}
      </div>

      {/* Floating Action Button - Vent with Gwan (behind paywall) */}
      {!showPaywall && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/vent')}
          className="fixed bottom-24 right-5 w-14 h-14 z-30 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full shadow-lg flex items-center justify-center"
          data-testid="floating-vent-btn"
        >
          <Heart className="w-6 h-6 text-white" fill="white" />
        </motion.button>
      )}

      {/* Check-in Modal */}
      {selectedGoal && user && (
        <DailyCheckin
          isOpen={showCheckin}
          onClose={() => {
            setShowCheckin(false);
            setSelectedGoal(null);
            // Force refresh to show updated check-in status
            fetchGoals();
          }}
          goal={selectedGoal}
          streak={safeStreak(getStreak(selectedGoal.id))}
          userId={user.id}
        />
      )}

      {/* Cohort Coachmark */}
      <Coachmark
        show={showCoachmark}
        onClose={() => setShowCoachmark(false)}
        targetPosition="bottom-center"
        message="👥 Check out your Cohort tab! Find habit buddies near you and stay motivated together."
        arrow="down"
      />
    </div>
  );
}
