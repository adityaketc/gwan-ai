import { motion } from 'framer-motion';
import { Flame, Trophy } from 'lucide-react';
import type { Streak } from '../../types';

interface StreakDisplayProps {
  streak: Streak;
  compact?: boolean;
}

export default function StreakDisplay({ streak, compact = false }: StreakDisplayProps) {
  // Safely get streak values - prevent rendering objects
  const currentStreakValue = typeof streak?.currentStreak === 'number' ? streak.currentStreak : 0;
  const longestStreakValue = typeof streak?.longestStreak === 'number' ? streak.longestStreak : 0;
  const isPersonalBest = currentStreakValue >= longestStreakValue && currentStreakValue > 0;

  if (compact) {
    return (
      <div className="flex items-center gap-1">
        <Flame className="w-4 h-4 text-orange-500" />
        <span className="text-sm font-medium text-orange-600">
          {currentStreakValue}
        </span>
        {isPersonalBest && currentStreakValue > 7 && (
          <Trophy className="w-3 h-3 text-yellow-500" />
        )}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="flex items-center gap-3 px-4 py-2 rounded-xl bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-100"
    >
      <div className="relative">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <Flame className="w-8 h-8 text-orange-500" />
        </motion.div>
        {isPersonalBest && streak.currentStreak > 7 && (
          <Trophy className="w-4 h-4 text-yellow-500 absolute -top-1 -right-1" />
        )}
      </div>
      <div>
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold font-mono text-orange-600">
            {streak.currentStreak}
          </span>
          <span className="text-sm text-orange-500">day streak</span>
        </div>
        {streak.longestStreak > streak.currentStreak && (
          <p className="text-xs text-neutral-500">
            Best: {streak.longestStreak} days
          </p>
        )}
        {isPersonalBest && streak.currentStreak > 7 && (
          <p className="text-xs text-yellow-600 font-medium">
            Personal best! 🎉
          </p>
        )}
      </div>
    </motion.div>
  );
}
