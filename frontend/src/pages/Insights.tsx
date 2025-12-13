import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Flame, Trophy, TrendingUp } from 'lucide-react';
import { Card } from '../components/ui';
import { Gwan } from '../components/mascot';
import { StreakCalendar, PatternCard, samplePatterns } from '../components/insights';
import { useGoalStore } from '../stores/goalStore';
import { useCheckinStore } from '../stores/checkinStore';
import type { Streak } from '../types';

// Helper to safely get streak values
function safeStreak(streak: Streak | null | undefined): Streak {
  if (!streak || typeof streak !== 'object') {
    return { goalId: '', currentStreak: 0, longestStreak: 0, lastCompletedDate: '' };
  }
  return streak;
}

export default function Insights() {
  const allGoals = useGoalStore((state) => state.goals);
  const goals = allGoals.filter((g) => g.isActive);
  const checkins = useCheckinStore((state) => state.checkins);
  const getStreak = useCheckinStore((state) => state.getStreak);

  // Calculate stats
  const stats = useMemo(() => {
    const totalCheckins = checkins.filter((c) => c.completed).length;
    const streaks = goals.map((g) => safeStreak(getStreak(g.id)));
    const bestStreak = Math.max(...streaks.map((s) => s.currentStreak || 0), 0);
    const longestEver = Math.max(...streaks.map((s) => s.longestStreak || 0), 0);
    const completionRate =
      checkins.length > 0
        ? Math.round((checkins.filter((c) => c.completed).length / checkins.length) * 100)
        : 0;

    return { totalCheckins, bestStreak, longestEver, completionRate };
  }, [goals, checkins, getStreak]);

  // Get streak data for each goal
  const goalStreaks = useMemo(() => {
    return goals.map((goal) => ({
      goal,
      streak: safeStreak(getStreak(goal.id)),
    }));
  }, [goals, getStreak]);

  return (
    <div className="min-h-screen bg-app-primary px-5 pt-6 pb-24">
      {/* Header */}
      <h1 className="text-2xl font-display font-semibold text-neutral-900 mb-6">
        Insights
      </h1>

      {/* Week Calendar */}
      <StreakCalendar checkins={checkins} />

      {/* Gwan's Observations */}
      <section className="mt-6">
        <h2 className="text-sm font-medium text-neutral-500 uppercase tracking-wide mb-3">
          Gwan's Observations
        </h2>

        {goals.length === 0 ? (
          <Card className="p-6 text-center">
            <Gwan state="thinking" size="md" className="mx-auto" />
            <p className="text-neutral-600 mt-4">
              Start tracking your habits and I'll share insights about your patterns!
            </p>
          </Card>
        ) : samplePatterns.length > 0 ? (
          <div className="space-y-3">
            {samplePatterns.slice(0, 2).map((pattern) => (
              <PatternCard key={pattern.id} pattern={pattern} />
            ))}
          </div>
        ) : (
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <Gwan state="thinking" size="sm" />
              <p className="text-neutral-600 text-sm">
                Keep checking in! I'm looking for patterns to help you succeed.
              </p>
            </div>
          </Card>
        )}
      </section>

      {/* Stats Overview */}
      <section className="mt-6">
        <h2 className="text-sm font-medium text-neutral-500 uppercase tracking-wide mb-3">
          Your Stats
        </h2>

        <div className="grid grid-cols-2 gap-3">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="p-4 text-center">
              <Flame className="w-8 h-8 text-orange-500 mx-auto mb-2" />
              <p className="text-3xl font-bold font-mono text-neutral-800">
                {stats.bestStreak}
              </p>
              <p className="text-xs text-neutral-500 mt-1">Current best streak</p>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="p-4 text-center">
              <Trophy className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
              <p className="text-3xl font-bold font-mono text-neutral-800">
                {stats.longestEver}
              </p>
              <p className="text-xs text-neutral-500 mt-1">Longest streak ever</p>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="p-4 text-center">
              <TrendingUp className="w-8 h-8 text-green-500 mx-auto mb-2" />
              <p className="text-3xl font-bold font-mono text-neutral-800">
                {stats.completionRate}%
              </p>
              <p className="text-xs text-neutral-500 mt-1">Completion rate</p>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="p-4 text-center">
              <div className="w-8 h-8 text-2xl mx-auto mb-2">✓</div>
              <p className="text-3xl font-bold font-mono text-neutral-800">
                {stats.totalCheckins}
              </p>
              <p className="text-xs text-neutral-500 mt-1">Total check-ins</p>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Streaks by Goal */}
      {goals.length > 0 && (
        <section className="mt-6">
          <h2 className="text-sm font-medium text-neutral-500 uppercase tracking-wide mb-3">
            Streaks
          </h2>

          <Card padding="none">
            {goalStreaks.map(({ goal, streak }, index) => (
              <div
                key={goal.id}
                className={`flex items-center justify-between p-4 ${
                  index < goalStreaks.length - 1 ? 'border-b border-neutral-100' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{goal.emoji}</span>
                  <div>
                    <p className="font-medium text-neutral-800">{goal.name}</p>
                    <p className="text-xs text-neutral-400">
                      Best: {streak.longestStreak} days
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Flame
                    className={`w-5 h-5 ${
                      streak.currentStreak > 0 ? 'text-orange-500' : 'text-neutral-300'
                    }`}
                  />
                  <span
                    className={`text-xl font-bold font-mono ${
                      streak.currentStreak > 0 ? 'text-orange-600' : 'text-neutral-400'
                    }`}
                  >
                    {streak.currentStreak}
                  </span>
                </div>
              </div>
            ))}
          </Card>
        </section>
      )}
    </div>
  );
}
