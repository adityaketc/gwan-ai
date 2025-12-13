import { motion } from 'framer-motion';
import { Check, Lock, Play, Star, Trophy, Flame } from 'lucide-react';
import { Gwan } from '../mascot';
import { Card } from '../ui';

interface DayNode {
  day: number;
  date: string;
  task: string;
  status: 'completed' | 'current' | 'locked';
  isWeekStart?: boolean;
  weekTheme?: string;
}

interface AdventureHomeProps {
  goalTitle: string;
  goalEmoji: string;
  currentPhase: string;
  currentWeek: number;
  totalWeeks: number;
  days: DayNode[];
  streak: number;
}

export default function AdventureHome({
  goalTitle,
  goalEmoji,
  currentPhase,
  currentWeek,
  totalWeeks,
  days,
  streak,
}: AdventureHomeProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 via-white to-secondary-50 pb-24">
      {/* Compact Header */}
      <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-neutral-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{goalEmoji}</span>
            <div>
              <h1 className="font-bold text-lg text-neutral-900">{goalTitle}</h1>
              <p className="text-xs text-neutral-600">
                {currentPhase} • Week {currentWeek}/{totalWeeks}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 px-3 py-1.5 bg-orange-100 rounded-full">
              <Flame className="w-4 h-4 text-orange-600" />
              <span className="text-sm font-bold text-orange-600">{streak}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Adventure Path */}
      <div className="relative px-6 pt-8 pb-16">
        {/* Central line */}
        <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-primary-200 via-primary-300 to-neutral-200 -translate-x-1/2" />

        {/* Day nodes */}
        <div className="relative space-y-6">
          {days.map((day, idx) => {
            const isLeft = idx % 2 === 0;
            const isCompleted = day.status === 'completed';
            const isCurrent = day.status === 'current';
            const isLocked = day.status === 'locked';

            return (
              <div key={idx}>
                {/* Week divider */}
                {day.isWeekStart && idx > 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mb-8 -mt-2"
                  >
                    <div className="flex items-center gap-3 justify-center">
                      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-neutral-300 to-transparent" />
                      <div className="px-4 py-1.5 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full">
                        <p className="text-xs font-bold text-white">
                          {day.weekTheme}
                        </p>
                      </div>
                      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-neutral-300 to-transparent" />
                    </div>
                  </motion.div>
                )}

                {/* Day node */}
                <motion.div
                  initial={{ opacity: 0, x: isLeft ? -20 : 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`flex items-center gap-4 ${
                    isLeft ? 'flex-row' : 'flex-row-reverse'
                  }`}
                >
                  {/* Task card */}
                  <motion.div
                    whileHover={!isLocked ? { scale: 1.02 } : {}}
                    className={`flex-1 ${isLeft ? 'text-right' : 'text-left'}`}
                  >
                    <Card
                      className={`p-4 transition-all ${
                        isCurrent
                          ? 'ring-2 ring-primary-500 shadow-lg bg-primary-50'
                          : isCompleted
                          ? 'bg-green-50 border-green-200'
                          : isLocked
                          ? 'opacity-50'
                          : 'hover:shadow-md'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {!isLeft && (
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                              isCompleted
                                ? 'bg-green-500'
                                : isCurrent
                                ? 'bg-primary-500'
                                : 'bg-neutral-300'
                            }`}
                          >
                            {isCompleted ? (
                              <Check className="w-5 h-5 text-white" />
                            ) : isCurrent ? (
                              <Play className="w-4 h-4 text-white" />
                            ) : (
                              <Lock className="w-4 h-4 text-neutral-500" />
                            )}
                          </div>
                        )}

                        <div className="flex-1">
                          <p className="text-xs text-neutral-500 mb-1">{day.date}</p>
                          <p
                            className={`text-sm font-medium ${
                              isLocked ? 'text-neutral-400' : 'text-neutral-900'
                            }`}
                          >
                            {day.task}
                          </p>
                        </div>

                        {isLeft && (
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                              isCompleted
                                ? 'bg-green-500'
                                : isCurrent
                                ? 'bg-primary-500'
                                : 'bg-neutral-300'
                            }`}
                          >
                            {isCompleted ? (
                              <Check className="w-5 h-5 text-white" />
                            ) : isCurrent ? (
                              <Play className="w-4 h-4 text-white" />
                            ) : (
                              <Lock className="w-4 h-4 text-neutral-500" />
                            )}
                          </div>
                        )}
                      </div>
                    </Card>
                  </motion.div>

                  {/* Center node */}
                  <div className="relative">
                    <motion.div
                      animate={
                        isCurrent
                          ? {
                              scale: [1, 1.1, 1],
                              boxShadow: [
                                '0 0 0 0 rgba(249, 115, 22, 0.4)',
                                '0 0 0 10px rgba(249, 115, 22, 0)',
                                '0 0 0 0 rgba(249, 115, 22, 0)',
                              ],
                            }
                          : {}
                      }
                      transition={{
                        duration: 2,
                        repeat: isCurrent ? Infinity : 0,
                      }}
                      className={`w-16 h-16 rounded-full flex items-center justify-center border-4 ${
                        isCompleted
                          ? 'bg-green-500 border-green-600'
                          : isCurrent
                          ? 'bg-primary-500 border-primary-600'
                          : 'bg-white border-neutral-300'
                      }`}
                    >
                      {isCurrent ? (
                        <Gwan state="playful" size="xs" noAnimation />
                      ) : isCompleted ? (
                        <Star className="w-6 h-6 text-white fill-current" />
                      ) : (
                        <div className="text-lg font-bold text-neutral-400">
                          {day.day}
                        </div>
                      )}
                    </motion.div>

                    {/* Treasure/milestone indicator */}
                    {day.day % 7 === 0 && isCompleted && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center border-2 border-white"
                      >
                        <Trophy className="w-3 h-3 text-yellow-900" />
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              </div>
            );
          })}
        </div>

        {/* Next week preview (if scrolled to bottom) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          className="mt-12 text-center"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-100 rounded-full">
            <Lock className="w-4 h-4 text-neutral-500" />
            <span className="text-sm text-neutral-600">
              Week {currentWeek + 1} unlocks when you complete this week
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
