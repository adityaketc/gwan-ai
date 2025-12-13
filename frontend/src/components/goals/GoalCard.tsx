import { motion } from 'framer-motion';
import { ChevronRight, Flame } from 'lucide-react';
import { Card } from '../ui';
import type { Goal, Streak } from '../../types';

interface GoalCardProps {
  goal: Goal;
  streak: Streak;
  isCompleted: boolean;
  onClick: () => void;
}

export default function GoalCard({ goal, streak, isCompleted, onClick }: GoalCardProps) {
  // Safely get streak value - prevent rendering object directly
  const currentStreakValue = typeof streak?.currentStreak === 'number' ? streak.currentStreak : 0;
  
  return (
    <motion.div
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card
        hover
        onClick={onClick}
        className={`relative overflow-hidden ${
          isCompleted ? 'bg-green-50 border border-green-200' : ''
        }`}
      >
        <div className="flex items-center gap-4">
          {/* Checkbox */}
          <div
            className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
              isCompleted
                ? 'bg-green-500 border-green-500'
                : 'border-neutral-300 hover:border-primary-400'
            }`}
          >
            {isCompleted && (
              <motion.svg
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-5 h-5 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d="M5 13l4 4L19 7"
                />
              </motion.svg>
            )}
          </div>

          {/* Goal info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-lg">{goal.emoji}</span>
              <h3
                className={`font-medium truncate ${
                  isCompleted ? 'text-green-700' : 'text-neutral-800'
                }`}
              >
                {goal.name}
              </h3>
            </div>
            {streak.currentStreak > 0 && (
              <div className="flex items-center gap-1 mt-1">
                <Flame className="w-4 h-4 text-orange-500" />
                <span className="text-sm text-orange-600 font-medium">
                  {streak.currentStreak} day streak
                </span>
              </div>
            )}
            {isCompleted && (
              <p className="text-sm text-green-600 mt-1">
                Done today ✓
              </p>
            )}
          </div>

          {/* Arrow */}
          <ChevronRight className="w-5 h-5 text-neutral-400" />
        </div>

        {/* Progress indicator for weekly goals */}
        {goal.frequency.type === 'weekly' && goal.frequency.timesPerWeek && (
          <div className="mt-3 pt-3 border-t border-neutral-100">
            <div className="flex items-center justify-between text-sm text-neutral-500 mb-1">
              <span>This week</span>
              <span>0/{goal.frequency.timesPerWeek}</span>
            </div>
            <div className="h-2 bg-neutral-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary-500 rounded-full transition-all"
                style={{ width: '0%' }}
              />
            </div>
          </div>
        )}
      </Card>
    </motion.div>
  );
}
