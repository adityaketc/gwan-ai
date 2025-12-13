import { useMemo } from 'react';
import { format, startOfWeek, addDays, isToday, isFuture } from 'date-fns';
import { motion } from 'framer-motion';
import type { Checkin } from '../../types';

interface StreakCalendarProps {
  checkins: Checkin[];
  goalId?: string;
}

export default function StreakCalendar({ checkins, goalId }: StreakCalendarProps) {
  // Get current week days
  const weekDays = useMemo(() => {
    const start = startOfWeek(new Date(), { weekStartsOn: 1 }); // Monday
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, []);

  // Filter checkins for this goal if specified
  const filteredCheckins = useMemo(() => {
    if (goalId) {
      return checkins.filter((c) => c.goalId === goalId);
    }
    return checkins;
  }, [checkins, goalId]);

  // Check if a day has completed checkins
  const getDayStatus = (date: Date) => {
    if (isFuture(date) && !isToday(date)) return 'future';

    const dateStr = format(date, 'yyyy-MM-dd');
    const dayCheckins = filteredCheckins.filter((c) => c.date === dateStr);

    if (dayCheckins.length === 0) {
      return isToday(date) ? 'today' : 'empty';
    }

    const hasCompleted = dayCheckins.some((c) => c.completed);
    const hasSkipped = dayCheckins.some((c) => !c.completed);

    if (hasCompleted && !hasSkipped) return 'completed';
    if (hasCompleted && hasSkipped) return 'partial';
    return 'skipped';
  };

  const statusStyles = {
    completed: 'bg-green-500 text-white',
    partial: 'bg-yellow-400 text-neutral-800',
    skipped: 'bg-neutral-200 text-neutral-500',
    today: 'border-2 border-primary-500 text-neutral-600',
    future: 'bg-neutral-50 text-neutral-300',
    empty: 'bg-neutral-100 text-neutral-400',
  };

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm">
      <h3 className="text-sm font-medium text-neutral-500 uppercase tracking-wide mb-3">
        This Week
      </h3>
      <div className="grid grid-cols-7 gap-2">
        {weekDays.map((day, index) => {
          const status = getDayStatus(day);
          return (
            <motion.div
              key={day.toISOString()}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              className="flex flex-col items-center"
            >
              <span className="text-xs text-neutral-400 mb-1">
                {format(day, 'EEE').charAt(0)}
              </span>
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${statusStyles[status]}`}
              >
                {status === 'completed' ? '✓' : format(day, 'd')}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 mt-4 pt-3 border-t border-neutral-100">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-green-500" />
          <span className="text-xs text-neutral-500">Done</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-neutral-200" />
          <span className="text-xs text-neutral-500">Missed</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full border-2 border-primary-500" />
          <span className="text-xs text-neutral-500">Today</span>
        </div>
      </div>
    </div>
  );
}
