import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { AchievementPost } from '../../types';
import { cn } from '../../utils/cn';

interface AchievementPostCardProps {
  post: AchievementPost;
  onCheer: () => void;
  compact?: boolean;
}

export default function AchievementPostCard({ post, onCheer, compact = false }: AchievementPostCardProps) {
  const timeAgo = formatDistanceToNow(new Date(post.createdAt), { addSuffix: true });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'bg-white rounded-xl border border-neutral-100',
        compact ? 'p-3' : 'p-4'
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">{post.goalEmoji}</span>
        <span className={cn('font-medium text-neutral-800', compact ? 'text-sm' : 'text-base')}>
          {post.goalName}
        </span>
        <span className="text-neutral-400 text-xs ml-auto">{timeAgo}</span>
      </div>

      {/* Image */}
      {post.imageUrl && (
        <div className={cn('rounded-lg overflow-hidden mb-3', compact ? '-mx-1' : '-mx-2')}>
          <img
            src={post.imageUrl}
            alt="Achievement"
            className="w-full h-40 object-cover"
            loading="lazy"
          />
        </div>
      )}

      {/* Content */}
      <p className={cn('text-neutral-700', compact ? 'text-sm' : 'text-base')}>
        {post.content}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-neutral-50">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={onCheer}
          disabled={post.cheeredByCurrentUser}
          className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all',
            post.cheeredByCurrentUser
              ? 'bg-pink-100 text-pink-600'
              : 'bg-neutral-100 text-neutral-600 hover:bg-pink-50 hover:text-pink-500 active:bg-pink-100'
          )}
        >
          <Heart
            className={cn('w-4 h-4', post.cheeredByCurrentUser && 'fill-current')}
          />
          <span>{post.cheers}</span>
        </motion.button>

        {post.cheeredByCurrentUser && (
          <span className="text-xs text-pink-500">You cheered!</span>
        )}
      </div>
    </motion.div>
  );
}
