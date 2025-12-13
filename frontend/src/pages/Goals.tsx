import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, ChevronRight, Flame } from 'lucide-react';
import { Card, Button, Modal, Input } from '../components/ui';
import { Gwan, GwanSpeech } from '../components/mascot';
import { useGoalStore, createGoalData, goalTemplates } from '../stores/goalStore';
import { useCheckinStore } from '../stores/checkinStore';
import { useUserStore } from '../stores/userStore';
import type { Streak } from '../types';

// Helper to safely get streak values
function safeStreak(streak: Streak | null | undefined): Streak {
  if (!streak || typeof streak !== 'object') {
    return { goalId: '', currentStreak: 0, longestStreak: 0, lastCompletedDate: '' };
  }
  return streak;
}

export default function Goals() {
  const user = useUserStore((state) => state.user);
  const goals = useGoalStore((state) => state.goals);
  const activeGoals = goals.filter((g) => g.isActive);
  const addGoal = useGoalStore((state) => state.addGoal);
  const deleteGoal = useGoalStore((state) => state.deleteGoal);
  const toggleGoalActive = useGoalStore((state) => state.toggleGoalActive);
  const getStreak = useCheckinStore((state) => state.getStreak);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [newGoalName, setNewGoalName] = useState('');
  const [newGoalEmoji, setNewGoalEmoji] = useState('🎯');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const handleAddGoal = () => {
    if (!user || (!newGoalName.trim() && !selectedTemplate)) return;

    const goalName = newGoalName.trim() || selectedTemplate || '';
    const template = goalTemplates.find((t) => t.name === selectedTemplate);

    const goalData = createGoalData(
      user.id,
      goalName,
      `Goal: ${goalName}`,
      template?.emoji || newGoalEmoji,
      { type: 'daily' }
    );

    addGoal(goalData);
    setShowAddModal(false);
    setNewGoalName('');
    setNewGoalEmoji('🎯');
    setSelectedTemplate(null);
  };

  const handleDeleteGoal = (goalId: string) => {
    deleteGoal(goalId);
    setShowDeleteConfirm(null);
  };

  return (
    <div className="min-h-screen bg-app-primary px-5 pt-6 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-display font-semibold text-neutral-900">
          Your Goals
        </h1>
        <Button onClick={() => setShowAddModal(true)} size="sm">
          <Plus className="w-4 h-4 mr-1" /> Add
        </Button>
      </div>

      {/* Active Goals */}
      <section className="mb-8">
        <h2 className="text-sm font-medium text-neutral-500 uppercase tracking-wide mb-3">
          Active Goals
        </h2>

        {activeGoals.length === 0 ? (
          <Card className="p-6 text-center">
            <Gwan state="playful" size="md" className="mx-auto" />
            <p className="text-neutral-600 mt-4 mb-2">No goals yet!</p>
            <p className="text-sm text-neutral-400 mb-4">
              Let's create your first goal together
            </p>
            <Button onClick={() => setShowAddModal(true)}>
              <Plus className="w-4 h-4 mr-2" /> Add your first goal
            </Button>
          </Card>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {activeGoals.map((goal) => {
                const streak = safeStreak(getStreak(goal.id));
                return (
                  <motion.div
                    key={goal.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                  >
                    <Card className="p-4">
                      <div className="flex items-center gap-4">
                        <span className="text-3xl">{goal.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-neutral-800 truncate">
                            {goal.name}
                          </h3>
                          <div className="flex items-center gap-3 mt-1">
                            {streak.currentStreak > 0 && (
                              <div className="flex items-center gap-1">
                                <Flame className="w-4 h-4 text-orange-500" />
                                <span className="text-sm text-orange-600">
                                  {streak.currentStreak} days
                                </span>
                              </div>
                            )}
                            <span className="text-xs text-neutral-400">
                              Best: {streak.longestStreak} days
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setShowDeleteConfirm(goal.id)}
                            className="p-2 rounded-full hover:bg-red-50 text-neutral-400 hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <ChevronRight className="w-5 h-5 text-neutral-300" />
                        </div>
                      </div>

                      {/* Progress bar */}
                      {goal.frequency.type === 'weekly' && goal.frequency.timesPerWeek && (
                        <div className="mt-4 pt-3 border-t border-neutral-100">
                          <div className="flex items-center justify-between text-xs text-neutral-500 mb-1">
                            <span>This week</span>
                            <span>0/{goal.frequency.timesPerWeek}</span>
                          </div>
                          <div className="h-2 bg-neutral-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary-500 rounded-full"
                              style={{ width: '0%' }}
                            />
                          </div>
                        </div>
                      )}
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </section>

      {/* Inactive/Paused Goals */}
      {goals.filter((g) => !g.isActive).length > 0 && (
        <section>
          <h2 className="text-sm font-medium text-neutral-500 uppercase tracking-wide mb-3">
            Paused Goals
          </h2>
          <div className="space-y-3">
            {goals
              .filter((g) => !g.isActive)
              .map((goal) => (
                <Card key={goal.id} className="p-4 opacity-60">
                  <div className="flex items-center gap-4">
                    <span className="text-2xl">{goal.emoji}</span>
                    <div className="flex-1">
                      <h3 className="font-medium text-neutral-600">{goal.name}</h3>
                      <p className="text-xs text-neutral-400">Paused</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleGoalActive(goal.id)}
                    >
                      Resume
                    </Button>
                  </div>
                </Card>
              ))}
          </div>
        </section>
      )}

      {/* Add Goal Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setNewGoalName('');
          setSelectedTemplate(null);
        }}
        title="Add a new goal"
      >
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <Gwan state="excited" size="sm" />
            <GwanSpeech
              message="What do you want to work on?"
              typing={false}
              className="flex-1"
            />
          </div>

          <Input
            placeholder="I want to..."
            value={newGoalName}
            onChange={(e) => {
              setNewGoalName(e.target.value);
              setSelectedTemplate(null);
            }}
            className="mb-4"
          />

          <p className="text-sm text-neutral-500 mb-3">Or pick a suggestion:</p>
          <div className="flex flex-wrap gap-2 mb-6">
            {goalTemplates.map((template) => (
              <button
                key={template.name}
                onClick={() => {
                  setSelectedTemplate(template.name);
                  setNewGoalEmoji(template.emoji);
                  setNewGoalName('');
                }}
                className={`px-3 py-2 rounded-full text-sm font-medium transition-all ${
                  selectedTemplate === template.name
                    ? 'bg-primary-500 text-white'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                {template.emoji} {template.name}
              </button>
            ))}
          </div>

          <Button
            onClick={handleAddGoal}
            disabled={!newGoalName.trim() && !selectedTemplate}
            className="w-full"
          >
            Add Goal
          </Button>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(null)}
        title="Delete Goal"
        size="sm"
      >
        <div className="p-6">
          <Gwan state="concerned" size="sm" className="mx-auto mb-4" />
          <p className="text-center text-neutral-600 mb-6">
            Are you sure you want to delete this goal? This can't be undone.
          </p>
          <div className="flex gap-3">
            <Button
              variant="ghost"
              onClick={() => setShowDeleteConfirm(null)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={() => showDeleteConfirm && handleDeleteGoal(showDeleteConfirm)}
              className="flex-1 bg-red-500 hover:bg-red-600"
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
