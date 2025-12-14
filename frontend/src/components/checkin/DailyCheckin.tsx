import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { X, Flame, Camera } from 'lucide-react';
import { Modal, Button } from '../ui';
import { Gwan, GwanSpeech } from '../mascot';
import { useCheckinStore, createCheckinData } from '../../stores/checkinStore';
import { useCommunityStore } from '../../stores/communityStore';
import type { Goal, Streak, SkipReason, GwanState } from '../../types';

interface DailyCheckinProps {
  isOpen: boolean;
  onClose: () => void;
  goal: Goal;
  streak: Streak;
  userId: string;
}

const moodEmojis = [
  { value: 1, emoji: '😤', label: 'Rough' },
  { value: 2, emoji: '😐', label: 'Meh' },
  { value: 3, emoji: '🙂', label: 'Okay' },
  { value: 4, emoji: '😊', label: 'Good' },
  { value: 5, emoji: '🔥', label: 'Great' },
] as const;

const skipReasons = [
  { value: 'life_happened', label: 'Life happened', emoji: '🌊' },
  { value: 'forgot', label: 'Forgot', emoji: '🤔' },
  { value: 'not_feeling_it', label: "Didn't feel like it", emoji: '😴' },
  { value: 'rest_day', label: 'Rest day', emoji: '🧘' },
  { value: 'other', label: 'Other', emoji: '📝' },
] as const;

export default function DailyCheckin({
  isOpen,
  onClose,
  goal,
  streak,
  userId,
}: DailyCheckinProps) {
  const addCheckin = useCheckinStore((state) => state.addCheckin);
  const addPost = useCommunityStore((state) => state.addPost);
  const [step, setStep] = useState<'main' | 'skip' | 'success' | 'share'>('main');
  const [note, setNote] = useState('');
  const [mood, setMood] = useState<1 | 2 | 3 | 4 | 5 | undefined>();
  const [skipReason, setSkipReason] = useState<SkipReason | undefined>();
  const [gwanState, setGwanState] = useState<GwanState>('playful');
  const [shareCaption, setShareCaption] = useState('');
  const [shareImage, setShareImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Safely get streak value - prevent rendering objects directly
  const currentStreakValue = typeof streak?.currentStreak === 'number' ? streak.currentStreak : 0;

  const handleComplete = async () => {
    try {
      // Use goal_id if available, fallback to id
      const goalId = goal.goal_id || goal.id;
      await addCheckin(createCheckinData(goalId, userId, true, note, mood));
      setGwanState('excited');
      setStep('success');
    } catch (error) {
      console.error('Failed to save check-in:', error);
      // Still show success to user, as it's saved locally
      setGwanState('excited');
      setStep('success');
    }
  };

  const handleGoToShare = () => {
    // Auto-generate a caption suggestion
    const newStreak = currentStreakValue + 1;
    setShareCaption(`Day ${newStreak} of ${goal.name.toLowerCase()}! ${newStreak > 7 ? '🔥' : '💪'}`);
    setStep('share');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setShareImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSharePost = () => {
    addPost({
      ownerId: userId,
      goalId: goal.id,
      goalName: goal.name,
      goalEmoji: goal.emoji,
      content: shareCaption,
      imageUrl: shareImage || undefined,
    });
    handleClose();
  };

  const handleSkip = () => {
    setGwanState('concerned');
    setStep('skip');
  };

  const handleConfirmSkip = async () => {
    try {
      // Use goal_id if available, fallback to id
      const goalId = goal.goal_id || goal.id;
      await addCheckin(createCheckinData(goalId, userId, false, note, mood, skipReason));
    } catch (error) {
      console.error('Failed to save skip:', error);
    }
    onClose();
    resetState();
  };

  const resetState = () => {
    setStep('main');
    setNote('');
    setMood(undefined);
    setSkipReason(undefined);
    setGwanState('playful');
    setShareCaption('');
    setShareImage(null);
  };

  const handleClose = () => {
    onClose();
    setTimeout(resetState, 300);
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} showClose={false}>
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-display font-semibold text-neutral-900 flex items-center gap-2">
              <span>{goal.emoji}</span> {goal.name}
            </h2>
            {currentStreakValue > 0 && (
              <div className="flex items-center gap-1 mt-1">
                <Flame className="w-4 h-4 text-orange-500" />
                <span className="text-sm text-orange-600 font-medium">
                  {currentStreakValue} day streak
                </span>
              </div>
            )}
          </div>
          <button
            onClick={handleClose}
            className="p-2 rounded-full hover:bg-neutral-100 transition-colors"
          >
            <X className="w-5 h-5 text-neutral-500" />
          </button>
        </div>

        {/* Main Step */}
        {step === 'main' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <p className="text-neutral-600 mb-4">How did it go?</p>

            <div className="flex gap-3 mb-6">
              <Button
                size="lg"
                onClick={handleComplete}
                className="flex-1"
              >
                ✓ Did it!
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={handleSkip}
                className="flex-1"
              >
                ⏭️ Skip today
              </Button>
            </div>

            <div className="border-t border-neutral-100 pt-4">
              <p className="text-sm text-neutral-500 mb-2">Add a note (optional)</p>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="How was it? Any wins or struggles?"
                className="w-full h-20 px-3 py-2 rounded-xl border border-neutral-200 bg-white text-neutral-900 placeholder:text-neutral-400 resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
              />

              <p className="text-sm text-neutral-500 mt-4 mb-2">How are you feeling?</p>
              <div className="flex justify-between">
                {moodEmojis.map(({ value, emoji, label }) => (
                  <button
                    key={value}
                    onClick={() => setMood(value)}
                    className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
                      mood === value
                        ? 'bg-primary-100 scale-110'
                        : 'hover:bg-neutral-100'
                    }`}
                  >
                    <span className="text-2xl">{emoji}</span>
                    <span className="text-xs text-neutral-500">{label}</span>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Skip Step */}
        {step === 'skip' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <Gwan state={gwanState} size="sm" />
              <GwanSpeech
                message="No judgment - but I'm curious what got in the way. Want to share?"
                typing={false}
                className="flex-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 mb-4">
              {skipReasons.map(({ value, label, emoji }) => (
                <button
                  key={value}
                  onClick={() => setSkipReason(value)}
                  className={`flex items-center gap-2 px-3 py-3 rounded-xl border-2 transition-all text-left ${
                    skipReason === value
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <span>{emoji}</span>
                  <span className="text-sm font-medium">{label}</span>
                </button>
              ))}
            </div>

            <div className="flex gap-3">
              <Button
                variant="ghost"
                onClick={() => setStep('main')}
                className="flex-1"
              >
                ← Back
              </Button>
              <Button
                onClick={handleConfirmSkip}
                disabled={!skipReason}
                className="flex-1"
              >
                Continue
              </Button>
            </div>
          </motion.div>
        )}

        {/* Success Step */}
        {step === 'success' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-4"
          >
            <Gwan state={gwanState} size="lg" className="mx-auto" />
            <h3 className="text-xl font-display font-semibold text-neutral-900 mt-4">
              {currentStreakValue > 7
                ? '🔥 You\'re on fire!'
                : currentStreakValue > 0
                ? 'Nice work!'
                : 'Great start!'}
            </h3>
            <p className="text-neutral-600 mt-2 mb-6">
              {currentStreakValue > 0
                ? `${currentStreakValue + 1} day streak! Keep it going!`
                : "That's your first day! Let's build that streak!"}
            </p>
            <div className="flex flex-col gap-3">
              <Button onClick={handleGoToShare} variant="primary" className="w-full">
                📣 Share your win
              </Button>
              <Button onClick={handleClose} variant="ghost" className="w-full">
                Maybe later
              </Button>
            </div>
          </motion.div>
        )}

        {/* Share Step */}
        {step === 'share' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <Gwan state="excited" size="sm" />
              <p className="text-neutral-700 text-sm">
                Let your community know you're crushing it! 🎉
              </p>
            </div>

            {/* Hidden file input */}
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={handleImageUpload}
              className="hidden"
            />

            {/* Image preview or upload button */}
            {shareImage ? (
              <div className="relative mb-4">
                <img
                  src={shareImage}
                  alt="Preview"
                  className="w-full h-48 object-cover rounded-xl"
                />
                <button
                  onClick={() => setShareImage(null)}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-32 border-2 border-dashed border-neutral-300 rounded-xl flex flex-col items-center justify-center gap-2 text-neutral-500 hover:border-primary-400 hover:text-primary-500 transition-colors mb-4"
              >
                <Camera className="w-8 h-8" />
                <span className="text-sm font-medium">Add a photo (optional)</span>
              </button>
            )}

            {/* Caption */}
            <div className="mb-4">
              <label className="text-sm text-neutral-500 mb-1 block">Caption</label>
              <textarea
                value={shareCaption}
                onChange={(e) => setShareCaption(e.target.value)}
                placeholder="Share your experience..."
                className="w-full h-20 px-3 py-2 rounded-xl border border-neutral-200 bg-white text-neutral-900 placeholder:text-neutral-400 resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
              />
            </div>

            {/* Post preview */}
            <div className="bg-neutral-50 rounded-xl p-3 mb-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{goal.emoji}</span>
                <span className="font-medium text-sm text-neutral-800">{goal.name}</span>
              </div>
              <p className="text-sm text-neutral-600 line-clamp-2">{shareCaption || 'Your caption...'}</p>
            </div>

            <div className="flex gap-3">
              <Button
                variant="ghost"
                onClick={() => setStep('success')}
                className="flex-1"
              >
                ← Back
              </Button>
              <Button
                onClick={handleSharePost}
                disabled={!shareCaption.trim()}
                className="flex-1"
              >
                Share 🎉
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </Modal>
  );
}
