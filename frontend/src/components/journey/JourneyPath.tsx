import { motion } from 'framer-motion';
import { Lock, Check, Target } from 'lucide-react';
import { Gwan } from '../mascot';
import { Card } from '../ui';

interface Phase {
  phase_id: string;
  name: string;
  description: string;
  week_count: number;
  is_locked: boolean;
  is_completed: boolean;
  order: number;
  milestone: {
    title: string;
    is_completed: boolean;
  };
}

interface JourneyPathProps {
  phases: Phase[];
  currentPhaseIndex: number;
  currentWeekIndex: number;
  goalTitle: string;
  goalEmoji: string;
}

export default function JourneyPath({
  phases,
  currentPhaseIndex,
  currentWeekIndex,
  goalTitle,
  goalEmoji,
}: JourneyPathProps) {
  // Safety check
  if (!phases || phases.length === 0) {
    return (
      <div className="w-full max-w-4xl mx-auto">
        <div className="text-center py-8">
          <p className="text-neutral-500">No journey phases available yet</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold text-neutral-900 mb-2">
          {goalEmoji} {goalTitle}
        </h2>
        <p className="text-sm text-neutral-600">
          Your Journey • {phases.length} Phases
        </p>
      </div>

      <div className="space-y-6">
        {phases.map((phase, idx) => {
          const isCurrent = idx === currentPhaseIndex;
          const isPast = idx < currentPhaseIndex;
          const isFuture = idx > currentPhaseIndex;

          return (
            <motion.div
              key={phase.phase_id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card
                className={`relative overflow-hidden ${
                  isCurrent
                    ? 'ring-2 ring-primary-500 shadow-lg'
                    : phase.is_completed
                    ? 'bg-gradient-to-r from-green-50 to-emerald-50'
                    : phase.is_locked
                    ? 'opacity-60'
                    : ''
                }`}
              >
                {/* Phase Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    {phase.is_completed ? (
                      <div className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center">
                        <Check className="w-6 h-6 text-white" />
                      </div>
                    ) : phase.is_locked ? (
                      <div className="w-12 h-12 rounded-full bg-neutral-200 flex items-center justify-center">
                        <Lock className="w-6 h-6 text-neutral-400" />
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-primary-500 flex items-center justify-center">
                        <Target className="w-6 h-6 text-white" />
                      </div>
                    )}

                    <div>
                      <h3 className="font-semibold text-lg text-neutral-900">
                        Phase {phase.order}: {phase.name}
                      </h3>
                      <p className="text-sm text-neutral-600">
                        {phase.week_count} weeks
                      </p>
                    </div>
                  </div>

                  {isCurrent && (
                    <motion.div
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="flex items-center gap-2 px-3 py-1 bg-primary-100 rounded-full"
                    >
                      <Gwan state="playful" size="xs" noAnimation />
                      <span className="text-xs font-medium text-primary-700">
                        You are here
                      </span>
                    </motion.div>
                  )}
                </div>

                {/* Phase Description */}
                <p className="text-sm text-neutral-700 mb-4">
                  {phase.description}
                </p>

                {/* Progress Bar (if current or completed) */}
                {(isCurrent || isPast) && !phase.is_locked && (
                  <div className="mb-4">
                    <div className="flex justify-between text-xs text-neutral-600 mb-2">
                      <span>Progress</span>
                      <span>
                        {isPast
                          ? '100%'
                          : `Week ${currentWeekIndex + 1}/${phase.week_count}`}
                      </span>
                    </div>
                    <div className="h-2 bg-neutral-200 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{
                          width: isPast
                            ? '100%'
                            : `${((currentWeekIndex + 1) / phase.week_count) * 100}%`,
                        }}
                        transition={{ duration: 0.5 }}
                        className={`h-full ${
                          isPast ? 'bg-green-500' : 'bg-primary-500'
                        }`}
                      />
                    </div>
                  </div>
                )}

                {/* Milestone */}
                {phase.milestone && (
                  <div
                    className={`flex items-center gap-2 p-3 rounded-lg ${
                      phase.milestone?.is_completed
                        ? 'bg-green-100'
                        : 'bg-neutral-100'
                    }`}
                  >
                    <Target
                      className={`w-4 h-4 ${
                        phase.milestone?.is_completed
                          ? 'text-green-600'
                          : 'text-neutral-500'
                      }`}
                    />
                    <span className="text-sm font-medium text-neutral-800">
                      Milestone: {phase.milestone?.title || 'Complete this phase'}
                    </span>
                  </div>
                )}

                {/* Locked Overlay */}
                {phase.is_locked && (
                  <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center">
                    <div className="text-center">
                      <Lock className="w-8 h-8 text-neutral-400 mx-auto mb-2" />
                      <p className="text-sm font-medium text-neutral-600">
                        Complete Phase {phase.order - 1} to unlock
                      </p>
                    </div>
                  </div>
                )}
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
