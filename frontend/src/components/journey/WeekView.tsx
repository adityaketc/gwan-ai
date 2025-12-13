import { motion } from 'framer-motion';
import { Check, Circle, Lock } from 'lucide-react';
import { Card } from '../ui';

interface Day {
  day_number: number;
  status: string; // 'pending' | 'completed' | 'skipped'
  task?: {
    title: string;
    description: string;
  };
}

interface WeekViewProps {
  weekNumber: number;
  theme: string;
  days: Day[];
  isLocked: boolean;
  completionRate: number;
}

export default function WeekView({
  weekNumber,
  theme,
  days,
  isLocked,
  completionRate,
}: WeekViewProps) {
  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  // Ensure we have 7 days
  const fullWeek = Array.from({ length: 7 }, (_, i) => ({
    day_number: i + 1,
    status: 'pending',
    ...days[i],
  }));

  return (
    <Card className={`${isLocked ? 'opacity-60' : ''}`}>
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-neutral-900">
            Week {weekNumber}: {theme}
          </h3>
          <span className="text-sm text-neutral-600">
            {Math.round(completionRate)}% complete
          </span>
        </div>

        {/* Progress bar */}
        <div className="h-1.5 bg-neutral-200 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${completionRate}%` }}
            className="h-full bg-primary-500"
          />
        </div>
      </div>

      {/* Days row */}
      <div className="flex gap-2 justify-between">
        {fullWeek.map((day, idx) => (
          <motion.div
            key={idx}
            whileHover={{ scale: 1.05 }}
            className="flex flex-col items-center gap-2 flex-1"
          >
            <span className="text-xs text-neutral-600">{dayNames[idx]}</span>

            {day.status === 'completed' ? (
              <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
                <Check className="w-5 h-5 text-white" />
              </div>
            ) : day.status === 'skipped' ? (
              <div className="w-10 h-10 rounded-full bg-neutral-300 flex items-center justify-center">
                <span className="text-lg">✗</span>
              </div>
            ) : isLocked ? (
              <div className="w-10 h-10 rounded-full bg-neutral-200 flex items-center justify-center">
                <Lock className="w-4 h-4 text-neutral-400" />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-full border-2 border-neutral-300 flex items-center justify-center">
                <Circle className="w-4 h-4 text-neutral-400" />
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {isLocked && (
        <div className="mt-4 text-center">
          <p className="text-xs text-neutral-500">
            Complete previous week to unlock
          </p>
        </div>
      )}
    </Card>
  );
}
