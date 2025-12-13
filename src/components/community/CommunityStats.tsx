import { motion } from 'framer-motion';
import { Users, Flame, TrendingUp } from 'lucide-react';
import type { CommunityUser } from '../../types';
import { cn } from '../../utils/cn';

interface CommunityStatsProps {
  users: CommunityUser[];
  className?: string;
}

export default function CommunityStats({ users, className }: CommunityStatsProps) {
  const activeCount = users.filter(
    (u) => new Date(u.lastActiveAt).getTime() > Date.now() - 86400000 * 2
  ).length;

  const totalStreak = users.reduce((sum, u) => sum + u.currentStreak, 0);

  const avgStreak = users.length > 0 ? Math.round(totalStreak / users.length) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'bg-white/95 backdrop-blur-sm rounded-2xl shadow-lg border border-neutral-100',
        'px-4 py-3',
        className
      )}
    >
      <div className="flex items-center justify-between gap-4">
        {/* Active Users */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
            <Users className="w-4 h-4 text-green-600" />
          </div>
          <div>
            <p className="text-lg font-bold text-neutral-900">{activeCount}</p>
            <p className="text-xs text-neutral-500">nearby</p>
          </div>
        </div>

        {/* Divider */}
        <div className="h-10 w-px bg-neutral-200" />

        {/* Total Streak */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
            <Flame className="w-4 h-4 text-orange-600" />
          </div>
          <div>
            <p className="text-lg font-bold text-neutral-900">{totalStreak.toLocaleString()}</p>
            <p className="text-xs text-neutral-500">total days</p>
          </div>
        </div>

        {/* Divider */}
        <div className="h-10 w-px bg-neutral-200" />

        {/* Avg Streak */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
            <TrendingUp className="w-4 h-4 text-purple-600" />
          </div>
          <div>
            <p className="text-lg font-bold text-neutral-900">{avgStreak}</p>
            <p className="text-xs text-neutral-500">avg streak</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
