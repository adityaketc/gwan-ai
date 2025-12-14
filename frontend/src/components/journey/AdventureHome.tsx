import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Lock, Play, Trophy, Flame, ChevronDown, Sparkles, Target } from 'lucide-react';
import { Gwan } from '../mascot';
import type { Goal } from '../../types';
import { useCheckinStore } from '../../stores/checkinStore';
import { format } from 'date-fns';

interface AdventureHomeProps {
  goals: Goal[];
  onTaskClick?: (goalId: string, dayNumber: number) => void;
  streak?: { currentStreak: number };
}

// Get the active day's task info from goal phases
function getActiveDayInfo(goal: Goal) {
  if (!goal.phases || !Array.isArray(goal.phases) || goal.phases.length === 0) return null;
  
  const currentPhaseIndex = goal.current_phase_index || 0;
  const currentWeekIndex = goal.current_week_index || 0;
  const currentPhase = goal.phases[currentPhaseIndex];
  
  if (!currentPhase) return null;
  
  // Safety check: ensure weeks is an array
  const weeks = Array.isArray(currentPhase.weeks) ? currentPhase.weeks : [];
  if (weeks.length === 0) return null;
  
  const currentWeek = weeks[currentWeekIndex];
  if (!currentWeek) return null;
  
  // Safety check: ensure days is an array
  const days = Array.isArray(currentWeek.days) ? currentWeek.days : [];
  const currentDay = days.find(d => d.status === 'current' || d.status === 'pending');
  
  return {
    phase: currentPhase,
    week: currentWeek,
    day: currentDay,
    phaseIndex: currentPhaseIndex,
    weekIndex: currentWeekIndex,
    totalPhases: goal.phases.length,
    totalWeeks: goal.estimated_weeks || 12,
  };
}

// Motivational task templates based on progress
function getPersonalizedTask(goalName: string, dayNumber: number, totalDays: number): string {
  const progress = dayNumber / totalDays;
  const dayOfWeek = (dayNumber - 1) % 7;
  
  // Extract goal type keywords
  const goalLower = goalName.toLowerCase();
  const isRunning = goalLower.includes('run') || goalLower.includes('5k') || goalLower.includes('couch');
  const isReading = goalLower.includes('read') || goalLower.includes('book');
  const isFitness = goalLower.includes('gym') || goalLower.includes('workout') || goalLower.includes('exercise') || goalLower.includes('fitness');
  const isMeditation = goalLower.includes('meditat') || goalLower.includes('mindful');
  const isLearning = goalLower.includes('learn') || goalLower.includes('study') || goalLower.includes('course');
  const isWriting = goalLower.includes('writ') || goalLower.includes('journal');
  
  // Week-based progression
  const weekNumber = Math.floor((dayNumber - 1) / 7) + 1;
  
  if (isRunning) {
    const runningTasks = [
      // Week 1 - Foundation
      ['🚶 Start with a 15-min brisk walk to warm up', '🏃 Walk 5 min, jog 1 min - repeat 3x', '🧘 Active recovery: gentle stretching', '🏃 Walk 4 min, jog 2 min - repeat 3x', '🚶 20-min power walk', '🏃 Walk 3 min, jog 2 min - repeat 4x', '😴 Rest day - hydrate well!'],
      // Week 2 - Building
      ['🏃 Walk 2 min, jog 3 min - repeat 4x', '🧘 Dynamic stretches + core work', '🏃 Walk 2 min, jog 4 min - repeat 3x', '🚶 25-min brisk walk + hill work', '🏃 Walk 1 min, jog 4 min - repeat 4x', '🧘 Recovery: foam rolling + stretch', '😴 Rest day - you\'ve earned it!'],
      // Week 3+ - Progress
      ['🏃 Jog 5 min, walk 1 min - repeat 4x', '💪 Cross-training: swimming or cycling', '🏃 Continuous 15-min jog at easy pace', '🧘 Yoga for runners: hip openers', '🏃 Jog 8 min, walk 2 min - repeat 2x', '🏃 Continuous 20-min jog', '😴 Rest and celebrate progress!'],
    ];
    const weekIdx = Math.min(weekNumber - 1, runningTasks.length - 1);
    return runningTasks[weekIdx][dayOfWeek];
  }
  
  if (isReading) {
    const pages = 10 + Math.floor(progress * 15);
    const readingTasks = [
      `📖 Read ${pages} pages - find a cozy spot`,
      `📚 Read ${pages} pages - take notes on key ideas`,
      `🎧 Try audiobook for ${15 + weekNumber * 5} minutes`,
      `📖 Read ${pages} pages - discuss with a friend`,
      `✍️ Write a short reflection on what you read`,
      `📚 Read ${pages + 5} pages - challenge yourself!`,
      `📖 Free reading - explore a new genre`,
    ];
    return readingTasks[dayOfWeek];
  }
  
  if (isFitness) {
    const fitnessTasks = [
      ['💪 Full body warm-up: 20 jumping jacks + stretch', '🏋️ Upper body focus: push-ups & planks', '🧘 Active recovery: 20-min yoga', '🦵 Lower body: squats & lunges', '💪 Core workout: 15-min abs', '🏋️ Full body circuit training', '😴 Rest day - stay active with a walk'],
      ['💪 HIIT: 20 min high intensity intervals', '🏋️ Push day: chest & shoulders', '🧘 Mobility work + foam rolling', '🦵 Pull day: back & biceps', '💪 Leg day: squats & deadlifts', '🏋️ Full body strength training', '😴 Active recovery - light stretching'],
    ];
    const weekIdx = weekNumber % 2;
    return fitnessTasks[weekIdx][dayOfWeek];
  }
  
  if (isMeditation) {
    const minutes = 5 + Math.floor(progress * 15);
    const meditationTasks = [
      `🧘 ${minutes}-min breathing meditation`,
      `🌅 Morning mindfulness: ${minutes} min`,
      `🎧 Guided meditation session`,
      `🧘 Body scan meditation: ${minutes} min`,
      `🌙 Evening gratitude practice`,
      `🧘 Walking meditation outdoors`,
      `😌 Reflective journaling + quiet time`,
    ];
    return meditationTasks[dayOfWeek];
  }
  
  if (isLearning) {
    const learningTasks = [
      `📚 Study session: ${20 + weekNumber * 5} minutes focused learning`,
      `✍️ Take notes & summarize key concepts`,
      `🎯 Practice exercises or quizzes`,
      `📖 Review yesterday's material + new content`,
      `💡 Apply learning: work on a mini-project`,
      `🗣️ Teach what you learned to someone`,
      `📝 Weekly review: consolidate knowledge`,
    ];
    return learningTasks[dayOfWeek];
  }
  
  if (isWriting) {
    const words = 200 + Math.floor(progress * 300);
    const writingTasks = [
      `✍️ Free write ${words} words - no editing`,
      `📝 Journal prompt: What are you grateful for?`,
      `✍️ Write ${words} words on your project`,
      `📝 Reflect on your progress this week`,
      `✍️ Creative writing: ${words} words`,
      `📝 Edit and refine yesterday's writing`,
      `📖 Read inspiring content + plan next week`,
    ];
    return writingTasks[dayOfWeek];
  }
  
  // Generic motivational tasks
  const genericTasks = [
    `🎯 Day ${dayNumber}: Take one focused step toward ${goalName}`,
    `💪 Day ${dayNumber}: Build momentum - 25 min focused session`,
    `🌟 Day ${dayNumber}: Mid-week push - you're doing great!`,
    `🎯 Day ${dayNumber}: Quality practice makes progress`,
    `💪 Day ${dayNumber}: Push through - the weekend is near!`,
    `🌟 Day ${dayNumber}: End the week strong!`,
    `😌 Day ${dayNumber}: Reflect on your wins this week`,
  ];
  return genericTasks[dayOfWeek];
}

// Generate display days from goal phases
function generateDaysFromGoal(goal: Goal): DayNode[] {
  const totalDays = (goal.estimated_weeks || 12) * 7;
  
  if (!goal.phases || !Array.isArray(goal.phases) || goal.phases.length === 0) {
    // Generate personalized days based on goal name
    return Array.from({ length: Math.min(21, totalDays) }, (_, i) => ({
      day: i + 1,
      date: new Date(Date.now() + i * 86400000).toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric' 
      }),
      task: getPersonalizedTask(goal.name, i + 1, totalDays),
      status: (i < 3 ? 'completed' : i === 3 ? 'current' : 'locked') as 'completed' | 'current' | 'locked',
      isWeekStart: i % 7 === 0,
      weekTheme: i === 0 ? 'Week 1: Getting Started' : i === 7 ? 'Week 2: Building Momentum' : i === 14 ? 'Week 3: Pushing Further' : undefined,
    }));
  }
  
  const days: DayNode[] = [];
  let dayCounter = 0;
  
  goal.phases.forEach((phase) => {
    // Safety check: ensure phase.weeks is an array
    const weeks = Array.isArray(phase.weeks) ? phase.weeks : [];
    if (weeks.length === 0) return;
    
    weeks.forEach((week, weekIdx) => {
      // Safety check: ensure week.days is an array
      const weekDays = Array.isArray(week.days) ? week.days : [];
      if (weekDays.length === 0) return;
      
      weekDays.forEach((day, dayIdx) => {
        const isWeekStart = dayIdx === 0;
        // Use personalized task if backend didn't provide specific task
        const taskText = day.task?.title || day.task?.description || getPersonalizedTask(goal.name, dayCounter + 1, totalDays);
        
        days.push({
          day: dayCounter + 1,
          date: day.date || new Date(Date.now() + dayCounter * 86400000).toLocaleDateString('en-US', { 
            weekday: 'short', 
            month: 'short', 
            day: 'numeric' 
          }),
          task: taskText,
          status: day.status === 'completed' ? 'completed' : day.status === 'current' || day.status === 'pending' ? 'current' : 'locked',
          isWeekStart,
          weekTheme: isWeekStart ? `${week.theme || `Week ${week.week_number}`}` : undefined,
          phaseName: isWeekStart && dayIdx === 0 && weekIdx === 0 ? phase.name : undefined,
        });
        dayCounter++;
      });
    });
  });
  
  // If no days generated, return personalized default starting from TODAY
  if (days.length === 0) {
    return Array.from({ length: Math.min(21, totalDays) }, (_, i) => ({
      day: i + 1,
      date: new Date(Date.now() + i * 86400000).toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric' 
      }),
      task: getPersonalizedTask(goal.name, i + 1, totalDays),
      // First day (today) is current, rest are locked
      status: (i === 0 ? 'current' : 'locked') as 'completed' | 'current' | 'locked',
      isWeekStart: i % 7 === 0,
      weekTheme: i === 0 ? 'Week 1: Getting Started' : i === 7 ? 'Week 2: Building Momentum' : i === 14 ? 'Week 3: Pushing Further' : undefined,
    }));
  }
  
  return days;
}

interface DayNode {
  day: number;
  date: string;
  task: string;
  status: 'completed' | 'current' | 'locked';
  isWeekStart?: boolean;
  weekTheme?: string;
  phaseName?: string;
}

// Individual goal path component
function GoalPath({ 
  goal, 
  isExpanded, 
  onToggle,
  streak = 0,
  onTaskClick,
}: { 
  goal: Goal; 
  isExpanded: boolean;
  onToggle: () => void;
  streak?: number | { currentStreak: number };
  onTaskClick?: (goalId: string, dayNumber: number) => void;
}) {
  // Normalize streak to always be a number
  const streakValue = typeof streak === 'number' ? streak : (streak?.currentStreak || 0);
  
  const checkins = useCheckinStore((state) => state.checkins);
  const hasCheckedInToday = useCheckinStore((state) => state.hasCheckedInToday);
  
  const days = useMemo(() => {
    const generatedDays = generateDaysFromGoal(goal);
    
    // Update day status based on actual check-ins
    return generatedDays.map((day, idx) => {
      // Parse the date string to get YYYY-MM-DD format
      const dayDate = new Date(Date.now() + idx * 86400000);
      const dateStr = format(dayDate, 'yyyy-MM-dd');
      
      // Check if there's a check-in for this date
      const checkin = checkins.find(c => 
        (c.goalId === goal.id || c.goalId === goal.goal_id) && 
        c.date === dateStr
      );
      
      if (checkin && checkin.completed) {
        return { ...day, status: 'completed' as 'completed' | 'current' | 'locked' };
      }
      
      return day;
    });
  }, [goal, checkins]);
  const activeInfo = getActiveDayInfo(goal);
  
  const completedCount = days.filter(d => d.status === 'completed').length;
  const progressPercent = Math.round((completedCount / days.length) * 100);
  
  return (
    <div className="mb-6">
      {/* Goal Header - Collapsible */}
      <motion.button
        onClick={onToggle}
        className="w-full"
        whileTap={{ scale: 0.99 }}
      >
        <div className={`
          relative overflow-hidden rounded-2xl p-4
          ${isExpanded 
            ? 'bg-gradient-to-br from-primary-500 via-primary-600 to-orange-500 text-white shadow-lg' 
            : 'bg-white border border-neutral-200 shadow-sm hover:shadow-md transition-shadow'
          }
        `}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`
                w-12 h-12 rounded-xl flex items-center justify-center text-2xl
                ${isExpanded ? 'bg-white/20' : 'bg-primary-100'}
              `}>
                {goal.emoji}
              </div>
              <div className="text-left">
                <h3 className={`font-bold text-lg ${isExpanded ? 'text-white' : 'text-neutral-900'}`}>
                  {goal.name}
                </h3>
                <p className={`text-sm ${isExpanded ? 'text-white/80' : 'text-neutral-500'}`}>
                  {activeInfo ? `${activeInfo.phase?.name || 'Phase 1'} • Week ${(activeInfo.weekIndex || 0) + 1}` : 'Your journey'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {/* Streak badge */}
              <div className={`
                flex items-center gap-1 px-2.5 py-1 rounded-full
                ${isExpanded ? 'bg-white/20' : 'bg-orange-100'}
              `}>
                <Flame className={`w-4 h-4 ${isExpanded ? 'text-yellow-300' : 'text-orange-500'}`} />
                <span className={`text-sm font-bold ${isExpanded ? 'text-white' : 'text-orange-600'}`}>
                  {streakValue}
                </span>
              </div>
              
              {/* Expand indicator */}
              <motion.div
                animate={{ rotate: isExpanded ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronDown className={`w-5 h-5 ${isExpanded ? 'text-white/80' : 'text-neutral-400'}`} />
              </motion.div>
            </div>
          </div>
          
          {/* Progress bar */}
          <div className="mt-3">
            <div className="flex justify-between text-xs mb-1">
              <span className={isExpanded ? 'text-white/70' : 'text-neutral-500'}>Progress</span>
              <span className={isExpanded ? 'text-white/90' : 'text-neutral-700'}>{progressPercent}%</span>
            </div>
            <div className={`h-2 rounded-full overflow-hidden ${isExpanded ? 'bg-white/20' : 'bg-neutral-200'}`}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className={`h-full rounded-full ${isExpanded ? 'bg-white' : 'bg-primary-500'}`}
              />
            </div>
          </div>
          
          {/* Decorative elements for expanded state */}
          {isExpanded && (
            <>
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
            </>
          )}
        </div>
      </motion.button>

      {/* Expanded Adventure Path */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="relative pt-6 pb-4">
              {/* Central path line */}
              <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-primary-300 via-primary-400 to-neutral-200 -translate-x-1/2 rounded-full" />
              
              {/* Day nodes */}
              <div className="relative space-y-4">
                {days.map((day, idx) => {
                  const isLeft = idx % 2 === 0;
                  const isCompleted = day.status === 'completed';
                  const isCurrent = day.status === 'current';
                  const isLocked = day.status === 'locked';

                  return (
                    <div key={`${goal.id}-day-${day.day}-${idx}`}>
                      {/* Phase indicator */}
                      {day.phaseName && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="mb-6 flex justify-center"
                        >
                          <div className="px-4 py-2 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full shadow-lg">
                            <div className="flex items-center gap-2">
                              <Sparkles className="w-4 h-4 text-white" />
                              <span className="text-sm font-bold text-white">{day.phaseName}</span>
                            </div>
                          </div>
                        </motion.div>
                      )}
                      
                      {/* Week divider */}
                      {day.isWeekStart && idx > 0 && !day.phaseName && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="mb-6 -mt-2"
                        >
                          <div className="flex items-center gap-3 justify-center">
                            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-neutral-300 to-transparent" />
                            <div className="px-3 py-1.5 bg-neutral-800 rounded-full">
                              <p className="text-xs font-semibold text-white">
                                {day.weekTheme}
                              </p>
                            </div>
                            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-neutral-300 to-transparent" />
                          </div>
                        </motion.div>
                      )}

                      {/* Day node row */}
                      <motion.div
                        initial={{ opacity: 0, x: isLeft ? -20 : 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: Math.min(idx * 0.03, 0.5) }}
                        className={`flex items-center gap-3 ${isLeft ? 'flex-row' : 'flex-row-reverse'}`}
                      >
                        {/* Task card */}
                        <motion.button
                          whileHover={!isLocked ? { scale: 1.02, y: -2 } : {}}
                          whileTap={!isLocked ? { scale: 0.98 } : {}}
                          onClick={() => !isLocked && onTaskClick?.(goal.goal_id || goal.id, day.day)}
                          disabled={isLocked}
                          className={`flex-1 ${isLeft ? 'text-right' : 'text-left'}`}
                        >
                          <div
                            className={`
                              p-3 rounded-xl transition-all border
                              ${isCurrent
                                ? 'bg-primary-50 border-primary-300 shadow-md ring-2 ring-primary-200'
                                : isCompleted
                                ? 'bg-green-50 border-green-200'
                                : isLocked
                                ? 'bg-neutral-100 border-neutral-300'
                                : 'bg-white border-neutral-200 hover:shadow-sm'
                              }
                            `}
                          >
                            <p className={`text-xs mb-0.5 ${isLocked ? 'text-neutral-400' : 'text-neutral-500'}`}>
                              {day.date}
                            </p>
                            <p className={`text-sm font-medium line-clamp-2 ${
                              isLocked ? 'text-neutral-400' : 'text-neutral-800'
                            }`}>
                              {day.task}
                            </p>
                          </div>
                        </motion.button>

                        {/* Center node circle */}
                        <div className="relative flex-shrink-0">
                          <motion.div
                            animate={isCurrent ? {
                              scale: [1, 1.1, 1],
                              boxShadow: [
                                '0 0 0 0 rgba(249, 115, 22, 0.4)',
                                '0 0 0 8px rgba(249, 115, 22, 0)',
                                '0 0 0 0 rgba(249, 115, 22, 0)',
                              ],
                            } : {}}
                            transition={{ duration: 2, repeat: isCurrent ? Infinity : 0 }}
                            className={`
                              w-12 h-12 rounded-full flex items-center justify-center border-3
                              ${isCompleted
                                ? 'bg-green-500 border-green-600'
                                : isCurrent
                                ? 'bg-primary-500 border-primary-600'
                                : 'bg-white border-neutral-300'
                              }
                            `}
                          >
                            {isCurrent ? (
                              <Play className="w-5 h-5 text-white fill-current" />
                            ) : isCompleted ? (
                              <Check className="w-5 h-5 text-white" strokeWidth={3} />
                            ) : (
                              <span className="text-sm font-bold text-neutral-400">{day.day}</span>
                            )}
                          </motion.div>

                          {/* Milestone badge (every 7 days) */}
                          {day.day % 7 === 0 && isCompleted && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="absolute -top-1 -right-1 w-5 h-5 bg-yellow-400 rounded-full flex items-center justify-center border-2 border-white shadow-sm"
                            >
                              <Trophy className="w-3 h-3 text-yellow-800" />
                            </motion.div>
                          )}
                        </div>
                      </motion.div>
                    </div>
                  );
                })}
              </div>

              {/* "More coming" indicator */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.7 }}
                className="mt-8 text-center"
              >
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-100 rounded-full">
                  <Lock className="w-4 h-4 text-neutral-500" />
                  <span className="text-sm text-neutral-600">
                    Complete tasks to unlock more
                  </span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AdventureHome({ goals, onTaskClick, streak }: AdventureHomeProps) {
  // Track which goal is expanded (first one by default)
  const [expandedGoalId, setExpandedGoalId] = useState<string | null>(
    goals.length > 0 ? goals[0].id : null
  );
  
  // Filter to only journey-enabled goals (with valid phases array)
  const journeyGoals = goals.filter(g => g.phases && Array.isArray(g.phases) && g.phases.length > 0);
  const hasJourneyGoals = journeyGoals.length > 0;
  
  // Use all active goals if no journey goals
  const displayGoals = hasJourneyGoals ? journeyGoals : goals.filter(g => g.isActive);

  if (displayGoals.length === 0) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center px-6 py-12">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center"
        >
          <div className="w-20 h-20 mx-auto mb-4">
            <Gwan state="playful" size="md" noAnimation />
          </div>
          <h2 className="text-xl font-bold text-neutral-800 mb-2">
            Ready to start your journey?
          </h2>
          <p className="text-neutral-600 mb-6 max-w-sm mx-auto">
            Chat with Gwan to set up your first goal and begin your adventure!
          </p>
          <motion.div
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Target className="w-8 h-8 text-primary-500 mx-auto" />
          </motion.div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {/* Quick Stats Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-neutral-900">Your Journey</h2>
          <p className="text-sm text-neutral-500">
            {displayGoals.length} active goal{displayGoals.length > 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-100 rounded-full">
            <Flame className="w-4 h-4 text-orange-500" />
            <span className="text-sm font-bold text-orange-600">
              {streak?.currentStreak || 0} day streak
            </span>
          </div>
        </div>
      </div>

      {/* Goal Paths */}
      {displayGoals.map((goal) => (
        <GoalPath
          key={goal.id}
          goal={goal}
          isExpanded={expandedGoalId === goal.id}
          onToggle={() => setExpandedGoalId(
            expandedGoalId === goal.id ? null : goal.id
          )}
          streak={streak?.currentStreak || 0}
          onTaskClick={onTaskClick}
        />
      ))}
    </div>
  );
}
