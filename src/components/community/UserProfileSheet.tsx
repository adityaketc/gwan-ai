import { useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { X, Flame, Target, Calendar, UserPlus, UserCheck } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { CommunityUser } from '../../types';
import { AnimalAvatar } from './avatars';
import AchievementPostCard from './AchievementPostCard';
import { useCommunityStore } from '../../stores/communityStore';

interface UserProfileSheetProps {
  user: CommunityUser | null;
  isOpen: boolean;
  onClose: () => void;
  onCheerPost: (postId: string) => void;
}

export default function UserProfileSheet({ user, isOpen, onClose, onCheerPost }: UserProfileSheetProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const scrollY = useMotionValue(0);

  // Follow state
  const following = useCommunityStore((state) => state.following);
  const followUser = useCommunityStore((state) => state.followUser);
  const unfollowUser = useCommunityStore((state) => state.unfollowUser);
  const isFollowingUser = user ? following.includes(user.id) : false;

  // Smooth spring for scroll value
  const smoothScrollY = useSpring(scrollY, { stiffness: 300, damping: 30 });

  // Calculate progress (0 = expanded, 1 = collapsed)
  // Transition happens over first 100px of scroll
  const progress = useTransform(smoothScrollY, [0, 100], [0, 1]);

  // Avatar size interpolation (80px -> 40px)
  const avatarScale = useTransform(progress, [0, 1], [1, 0.5]);

  // Header height interpolation
  const headerHeight = useTransform(progress, [0, 1], [220, 56]);

  // Avatar position - move up as header collapses
  const avatarY = useTransform(progress, [0, 1], [0, 4]);

  // Name position adjustments - moves closer to avatar when collapsed
  const nameY = useTransform(progress, [0, 1], [0, -56]);
  const nameX = useTransform(progress, [0, 1], [0, -20]);
  const nameScale = useTransform(progress, [0, 1], [1, 0.8]);

  // Active text opacity - must be defined at top level, not inline
  const activeTextOpacity = useTransform(progress, [0, 0.5], [1, 0]);

  // Stats opacity and transform
  const statsGridOpacity = useTransform(progress, [0, 0.5], [1, 0]);
  const statsGridScale = useTransform(progress, [0, 0.5], [1, 0.8]);
  const statsInlineOpacity = useTransform(progress, [0.5, 1], [0, 1]);

  // Border opacity
  const borderOpacity = useTransform(progress, [0.8, 1], [0, 1]);

  const handleScroll = useCallback(() => {
    if (!scrollRef.current) return;
    scrollY.set(scrollRef.current.scrollTop);
  }, [scrollY]);

  // Reset scroll position when sheet opens
  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = 0;
      scrollY.set(0);
    }
  }, [isOpen, scrollY]);

  // Early return AFTER all hooks
  if (!user) return null;

  const lastActive = formatDistanceToNow(new Date(user.lastActiveAt), { addSuffix: true });

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 z-40"
            onClick={onClose}
          />

          {/* Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl z-50 max-h-[85vh] min-h-[50vh] flex flex-col shadow-2xl"
          >
            {/* Handle */}
            <div className="flex justify-center py-3 flex-shrink-0">
              <div className="w-10 h-1 rounded-full bg-neutral-300" />
            </div>

            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-neutral-100 flex items-center justify-center hover:bg-neutral-200 transition-colors z-10"
            >
              <X className="w-4 h-4 text-neutral-600" />
            </button>

            {/* Animated Sticky Header */}
            <motion.div
              style={{ height: headerHeight }}
              className="flex-shrink-0 px-5 bg-white relative overflow-hidden"
            >
              {/* Border at bottom */}
              <motion.div
                style={{ opacity: borderOpacity }}
                className="absolute bottom-0 left-0 right-0 h-px bg-neutral-200"
              />

              {/* Avatar Container */}
              <motion.div
                style={{ scale: avatarScale, y: avatarY }}
                className="absolute top-4 left-5 origin-top-left"
              >
                <AnimalAvatar avatar={user.avatar} size="lg" showBorder={false} />
              </motion.div>

              {/* Name and Active Status */}
              <motion.div
                style={{ y: nameY, x: nameX, scale: nameScale }}
                className="absolute top-6 left-24 origin-top-left"
              >
                <div className="flex items-center gap-3">
                  <h3 className="text-xl font-display font-semibold text-neutral-900">
                    {user.name}
                  </h3>
                  <motion.button
                    style={{ opacity: activeTextOpacity }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => isFollowingUser ? unfollowUser(user.id) : followUser(user.id)}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all ${
                      isFollowingUser
                        ? 'bg-primary-100 text-primary-700'
                        : 'bg-primary-500 text-white hover:bg-primary-600'
                    }`}
                  >
                    {isFollowingUser ? (
                      <>
                        <UserCheck className="w-3.5 h-3.5" />
                        Following
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-3.5 h-3.5" />
                        Follow
                      </>
                    )}
                  </motion.button>
                </div>
                <motion.p
                  style={{ opacity: activeTextOpacity }}
                  className="text-sm text-neutral-500"
                >
                  Active {lastActive}
                </motion.p>
              </motion.div>

              {/* Inline Stats (visible when collapsed) */}
              <motion.div
                style={{ opacity: statsInlineOpacity }}
                className="absolute top-4 right-14 flex items-center gap-3"
              >
                <span className="flex items-center gap-1 text-orange-600 font-medium text-xs">
                  <Flame className="w-3.5 h-3.5" />
                  {user.currentStreak}
                </span>
                <span className="flex items-center gap-1 text-blue-600 font-medium text-xs">
                  <Target className="w-3.5 h-3.5" />
                  {user.activeGoalCount}
                </span>
                <span className="flex items-center gap-1 text-green-600 font-medium text-xs">
                  <Calendar className="w-3.5 h-3.5" />
                  {user.totalCheckins}
                </span>
              </motion.div>

              {/* Stats Grid (visible when expanded) */}
              <motion.div
                style={{ opacity: statsGridOpacity, scale: statsGridScale }}
                className="absolute top-28 left-5 right-5 origin-top"
              >
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-orange-50 rounded-xl p-3 text-center">
                    <Flame className="w-5 h-5 text-orange-500 mx-auto mb-1" />
                    <p className="text-xl font-bold text-neutral-900">{user.currentStreak}</p>
                    <p className="text-xs text-neutral-500">day streak</p>
                  </div>
                  <div className="bg-blue-50 rounded-xl p-3 text-center">
                    <Target className="w-5 h-5 text-blue-500 mx-auto mb-1" />
                    <p className="text-xl font-bold text-neutral-900">{user.activeGoalCount}</p>
                    <p className="text-xs text-neutral-500">goals</p>
                  </div>
                  <div className="bg-green-50 rounded-xl p-3 text-center">
                    <Calendar className="w-5 h-5 text-green-500 mx-auto mb-1" />
                    <p className="text-xl font-bold text-neutral-900">{user.totalCheckins}</p>
                    <p className="text-xs text-neutral-500">check-ins</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>

            {/* Scrollable Content */}
            <div
              ref={scrollRef}
              onScroll={handleScroll}
              className="flex-1 overflow-y-auto"
            >
              {/* Spacer to account for collapsed content */}
              <div className="h-4" />

              {/* Goal Types */}
              <div className="px-5 mb-6">
                <h4 className="text-sm font-medium text-neutral-500 uppercase tracking-wide mb-2">
                  Working On
                </h4>
                <div className="flex flex-wrap gap-2">
                  {user.goalTypes.map((type) => (
                    <span
                      key={type}
                      className="px-3 py-1 bg-neutral-100 rounded-full text-sm text-neutral-700 capitalize"
                    >
                      {type}
                    </span>
                  ))}
                </div>
              </div>

              {/* Recent Posts */}
              <div className="px-5 pb-8">
                {user.recentPosts.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-neutral-500 uppercase tracking-wide mb-3">
                      Recent Wins
                    </h4>
                    <div className="space-y-3">
                      {user.recentPosts.map((post) => (
                        <AchievementPostCard
                          key={post.id}
                          post={post}
                          onCheer={() => onCheerPost(post.id)}
                          compact
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Empty state if no posts */}
                {user.recentPosts.length === 0 && (
                  <div className="text-center py-8 text-neutral-400">
                    <p>No posts yet</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
