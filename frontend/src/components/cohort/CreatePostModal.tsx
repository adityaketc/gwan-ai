import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Image, CheckCircle, MessageSquare, Award, Loader2 } from 'lucide-react';
import { Button, Card } from '../ui';

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (content: string, imageUrl?: string, postType?: string) => Promise<void>;
  userName: string;
}

type PostType = 'text' | 'checkin' | 'milestone';

export default function CreatePostModal({ isOpen, onClose, onSubmit, userName }: CreatePostModalProps) {
  const [content, setContent] = useState('');
  const [postType, setPostType] = useState<PostType>('text');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!content.trim()) return;

    setIsSubmitting(true);
    try {
      await onSubmit(content, undefined, postType);
      setContent('');
      setPostType('text');
      onClose();
    } catch (error) {
      console.error('Error creating post:', error);
      alert('Failed to create post. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const postTypes = [
    { type: 'text' as PostType, icon: MessageSquare, label: 'Update', color: 'primary' },
    { type: 'checkin' as PostType, icon: CheckCircle, label: 'Check-in', color: 'green' },
    { type: 'milestone' as PostType, icon: Award, label: 'Milestone', color: 'orange' },
  ];

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/40 flex items-end sm:items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg"
        >
          <Card className="p-6 bg-white">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-neutral-900">Share with your cohort</h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-neutral-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-neutral-600" />
              </button>
            </div>

            {/* Post Type Selector */}
            <div className="flex gap-2 mb-4">
              {postTypes.map(({ type, icon: Icon, label, color }) => (
                <button
                  key={type}
                  onClick={() => setPostType(type)}
                  className={`flex-1 py-2 px-3 rounded-lg border-2 transition-all ${
                    postType === type
                      ? `border-${color}-500 bg-${color}-50`
                      : 'border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 mx-auto mb-1 ${
                      postType === type ? `text-${color}-600` : 'text-neutral-400'
                    }`}
                  />
                  <span className="text-xs font-medium">{label}</span>
                </button>
              ))}
            </div>

            {/* User Info */}
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                <span className="text-lg">🏃</span>
              </div>
              <div>
                <p className="font-semibold text-neutral-900">{userName}</p>
                <p className="text-xs text-neutral-500">
                  {postType === 'checkin' && 'Checking in'}
                  {postType === 'milestone' && 'Achieved a milestone'}
                  {postType === 'text' && 'Sharing an update'}
                </p>
              </div>
            </div>

            {/* Content Input */}
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={
                postType === 'checkin'
                  ? "Completed my habit today! 💪"
                  : postType === 'milestone'
                  ? "Just hit a major milestone! 🎉"
                  : "What's on your mind?"
              }
              rows={4}
              className="w-full px-4 py-3 rounded-xl border border-neutral-200 bg-white text-neutral-900 placeholder:text-neutral-400 resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent mb-4"
            />

            {/* Character Count */}
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs text-neutral-500">
                {content.length}/500 characters
              </p>
              {/* Image upload placeholder */}
              <button
                disabled
                className="flex items-center gap-2 text-sm text-neutral-400 cursor-not-allowed"
              >
                <Image className="w-5 h-5" />
                <span>Add photo (coming soon)</span>
              </button>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                onClick={onClose}
                variant="outline"
                className="flex-1"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                className="flex-1"
                disabled={!content.trim() || isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    Posting...
                  </>
                ) : (
                  'Post'
                )}
              </Button>
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
