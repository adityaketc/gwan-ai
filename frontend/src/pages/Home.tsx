import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Flame, Map, List } from 'lucide-react';
import { Header } from '../components/layout';
import { Gwan, GwanSpeechWithAction } from '../components/mascot';
import { GoalCard } from '../components/goals';
import { DailyCheckin } from '../components/checkin';
import { StreakCalendar } from '../components/insights';
import { JourneyPath, WeekView } from '../components/journey';
import AdventureHome from '../components/journey/AdventureHome';
import { Card, Button } from '../components/ui';
import { useUserStore } from '../stores/userStore';
import { useGoalStore } from '../stores/goalStore';
import { useCheckinStore } from '../stores/checkinStore';
import type { Goal, GwanState } from '../types';

export default function Home() {
  const navigate = useNavigate();
  const user = useUserStore((state) => state.user);
  const fetchGoals = useGoalStore((state) => state.fetchGoals);
  // Get the raw goals array and filter in useMemo to avoid creating new arrays on each render
  const allGoals = useGoalStore((state) => state.goals);
  const goals = useMemo(() => allGoals.filter((g) => g.isActive), [allGoals]);
  const checkins = useCheckinStore((state) => state.checkins);
  const hasCheckedInToday = useCheckinStore((state) => state.hasCheckedInToday);
  const getStreak = useCheckinStore((state) => state.getStreak);

  // State declarations - must come before any code that uses them
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [showCheckin, setShowCheckin] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'journey'>('list');

  // Fetch goals on mount
  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  // Check if any goal has phases (journey mode)
  const hasJourneyGoals = useMemo(() => {
    console.log('🔍 Checking for journey goals:', goals.map(g => ({
      name: g.name,
      hasPhases: !!g.phases,
      phaseCount: g.phases?.length || 0
    })));
    return goals.some(g => g.phases && g.phases.length > 0);
  }, [goals]);

  // Auto-switch to journey view if goals have phases
  useEffect(() => {
    if (hasJourneyGoals && viewMode === 'list') {
      setViewMode('journey');
    }
  }, [hasJourneyGoals, viewMode]);

  // Calculate completion status
  const goalsWithStatus = useMemo(() => {
    return goals.map((goal) => ({
      goal,
      streak: getStreak(goal.goal_id || goal.id),
      isCompleted: hasCheckedInToday(goal.goal_id || goal.id),
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goals, checkins]);

  const pendingCount = goalsWithStatus.filter((g) => !g.isCompleted).length;
  const completedCount = goalsWithStatus.filter((g) => g.isCompleted).length;

  // Determine Gwan's state based on progress
  const gwanState: GwanState = useMemo(() => {
    if (completedCount === goals.length && goals.length > 0) return 'proud';
    if (pendingCount === 0) return 'playful';
    const hour = new Date().getHours();
    if (hour >= 22 || hour < 6) return 'sleeping';
    if (pendingCount > 0 && hour >= 18) return 'concerned';
    return 'playful';
  }, [completedCount, pendingCount, goals.length]);

  // Gwan's message based on context
  const gwanMessage = useMemo(() => {
    if (goals.length === 0) {
      return "Looks like you haven't set any goals yet! Let's add one to get started.";
    }
    if (completedCount === goals.length) {
      return "You crushed it today! All habits complete. I'm genuinely proud of you. 🎉";
    }
    if (pendingCount === 1) {
      return "Just one more to go! You've got this.";
    }
    if (pendingCount > 0) {
      return `You've got ${pendingCount} habit${pendingCount > 1 ? 's' : ''} to check off today. Ready to crush it?`;
    }
    return "Hey! How's it going today?";
  }, [goals.length, completedCount, pendingCount]);

  const handleGoalClick = (goal: Goal) => {
    setSelectedGoal(goal);
    setShowCheckin(true);
  };

  return (
    <div className="min-h-screen bg-app-primary">
      <Header />

      <div className="px-5 pb-8">
        {/* Gwan Section */}
        <Card className="mb-6 p-5 bg-gradient-to-br from-primary-50 to-orange-50 border border-primary-100">
          <div className="flex flex-col items-center text-center">
            <Gwan state={gwanState} size="lg" />
            <GwanSpeechWithAction
              message={gwanMessage}
              typing={false}
              className="mt-4"
              actionLabel={goals.length === 0 ? "Add a goal" : pendingCount > 0 ? "Let's go!" : undefined}
              onAction={() => {
                if (goals.length === 0) {
                  // Navigate to goals page
                } else if (pendingCount > 0) {
                  // Focus on first incomplete goal
                  const firstPending = goalsWithStatus.find((g) => !g.isCompleted);
                  if (firstPending) {
                    handleGoalClick(firstPending.goal);
                  }
                }
              }}
            />
          </div>
        </Card>

        {/* Adventure Journey View */}
        {hasJourneyGoals ? (
          <section>
            {goals
              .filter(g => g.phases && g.phases.length > 0)
              .map(goal => {
                // Generate mock daily tasks for demo
                const currentPhase = goal.phases?.[goal.current_phase_index || 0];
                const days = Array.from({ length: 21 }, (_, i) => ({
                  day: i + 1,
                  date: new Date(Date.now() + i * 86400000).toLocaleDateString('en-US', { 
                    weekday: 'short', 
                    month: 'short', 
                    day: 'numeric' 
                  }),
                  task: i < 7 
                    ? '20-min easy run' 
                    : i < 14 
                    ? '30-min steady pace' 
                    : '40-min progression run',
                  status: i < 3 ? 'completed' : i === 3 ? 'current' : 'locked',
                  isWeekStart: i % 7 === 0,
                  weekTheme: i === 0 
                    ? 'Week 1: Getting Started' 
                    : i === 7 
                    ? 'Week 2: Building Momentum' 
                    : i === 14 
                    ? 'Week 3: Pushing Further' 
                    : undefined,
                } as any));

                return (
                  <AdventureHome
                    key={goal.id}
                    goalTitle={goal.name}
                    goalEmoji={goal.emoji}
                    currentPhase={currentPhase?.name || 'Foundation'}
                    currentWeek={1}
                    totalWeeks={12}
                    days={days}
                    streak={getStreak(goal.id)}
                  />
                );
              })}
          </section>
        ) : (
          /* List View */
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-display font-semibold text-neutral-900">
                Today's Habits
              </h2>
              {goals.length > 0 && (
                <span className="text-sm text-neutral-500">
                  {completedCount}/{goals.length} done
                </span>
              )}
            </div>

          {goals.length === 0 ? (
            <Card className="p-6 text-center">
              <p className="text-neutral-500 mb-2">No habits yet!</p>
              <p className="text-sm text-neutral-400">
                Add your first goal to start tracking
              </p>
            </Card>
          ) : (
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
          )}
          </section>
        )}

        {/* Week Overview */}
        {goals.length > 0 && (
          <section className="mt-6">
            <h2 className="text-lg font-display font-semibold text-neutral-900 mb-3">
              This Week
            </h2>
            <StreakCalendar checkins={checkins} />
          </section>
        )}

        {/* Quick Stats */}
        {goals.length > 0 && (
          <section className="mt-6">
            <h2 className="text-lg font-display font-semibold text-neutral-900 mb-3">
              Your Streaks
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {goalsWithStatus.slice(0, 4).map(({ goal, streak }) => (
                <Card key={goal.id} padding="sm" className="text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <span className="text-2xl">{goal.emoji}</span>
                    {streak.currentStreak > 0 && (
                      <Flame className="w-4 h-4 text-orange-500" />
                    )}
                  </div>
                  <p className="text-xs text-neutral-500 truncate">{goal.name}</p>
                  <p className="text-lg font-bold font-mono text-primary-600 mt-1">
                    {streak.currentStreak}
                  </p>
                  <p className="text-xs text-neutral-400">days</p>
                </Card>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Check-in Modal */}
      {selectedGoal && user && (
        <DailyCheckin
          isOpen={showCheckin}
          onClose={() => {
            setShowCheckin(false);
            setSelectedGoal(null);
          }}
          goal={selectedGoal}
          streak={getStreak(selectedGoal.id)}
          userId={user.id}
        />
      )}

      {/* Floating Vent Button - Gwan with microphone */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => navigate('/vent')}
        className="fixed bottom-24 right-5 w-16 h-16 z-30"
        data-testid="floating-vent-btn"
      >
        <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-xl">
          {/* Main face circle */}
          <circle cx="32" cy="36" r="24" fill="#F97316" />
          {/* Left ear */}
          <path d="M8 28 L16 8 L26 24" fill="#F97316" />
          <path d="M12 24 L16 12 L22 22" fill="#FFEDD5" />
          {/* Right ear */}
          <path d="M56 28 L48 8 L38 24" fill="#F97316" />
          <path d="M52 24 L48 12 L42 22" fill="#FFEDD5" />
          {/* Eyes */}
          <ellipse cx="24" cy="34" rx="4" ry="5" fill="#1F1F1F" />
          <ellipse cx="40" cy="34" rx="4" ry="5" fill="#1F1F1F" />
          {/* Eye shine */}
          <circle cx="25.5" cy="32.5" r="1.5" fill="white" />
          <circle cx="41.5" cy="32.5" r="1.5" fill="white" />
          {/* Nose */}
          <ellipse cx="32" cy="42" rx="3" ry="2" fill="#1F1F1F" />
          {/* Mouth smile */}
          <path d="M28 46 Q32 50 36 46" stroke="#1F1F1F" strokeWidth="2" strokeLinecap="round" fill="none" />
          {/* Microphone indicator */}
          <circle cx="52" cy="16" r="10" fill="white" stroke="#F97316" strokeWidth="2" />
          <rect x="49" y="11" width="6" height="8" rx="3" fill="#F97316" />
          <path d="M47 17 Q47 22 52 22 Q57 22 57 17" stroke="#F97316" strokeWidth="1.5" fill="none" />
          <line x1="52" y1="22" x2="52" y2="24" stroke="#F97316" strokeWidth="1.5" />
        </svg>
      </motion.button>
    </div>
  );
}
