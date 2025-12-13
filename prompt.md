# RESOLV - AI-Native Habit Building App

## Implementation Specification for Claude Code

---

## 🎯 Project Overview

**App Name:** Resolv (play on "resolve" - New Year's resolution + "solve" - AI solving your habit problems)

**Tagline:** "Your AI accountability partner that actually gets you"

**Core Concept:** An AI-native web app that acts as a persistent, personality-driven accountability partner for New Year goals. Unlike traditional habit trackers that are glorified checklists, Resolv understands context, recognizes patterns, predicts failures before they happen, and adapts its approach based on what actually works for each user.

**Target Launch:** New Year 2025 (needs to feel polished and delightful)

**Platform:** Progressive Web App (mobile-first, works on desktop)

---

## 🦊 The Mascot: "Gwan"

### Character Design
- **Species:** A fox - clever, adaptable, loyal but with a playful mischievous streak
- **Visual Style:** Modern, geometric/low-poly aesthetic with smooth gradients. Not cutesy/childish, but warm and approachable. Think "Firewatch" game art style meets modern app design.
- **Color Palette:** Warm orange/amber primary with deep teal accents. Cream/off-white fur highlights.

### Personality Traits
- **Clever & Observant:** Notices patterns you don't see yourself
- **Supportively Sassy:** Not a yes-bot. Will call you out, but with warmth
- **Adaptable:** Tone shifts based on what you need (encouragement vs reality check)
- **Genuine:** Celebrates wins authentically, acknowledges struggles without toxic positivity

### Emotional States (Visual + Dialogue)
```
STATES:
├── Excited (new goal set, streak milestone)
│   └── Ears perked, tail wagging, sparkle eyes
├── Proud (check-in completed, goal hit)
│   └── Warm smile, soft eyes, slight head tilt
├── Concerned (missed day, declining trend)
│   └── Ears slightly back, thoughtful expression
├── Determined (helping user recover)
│   └── Focused eyes, forward stance
├── Playful (casual interactions, celebrations)
│   └── Head tilt, tongue out slightly, bouncy
├── Sleeping (inactive hours, gentle reminders)
│   └── Curled up, peaceful, one ear twitching
└── Thinking (processing, generating insights)
    └── Paw on chin, looking up, thought bubble
```

### Gwan's Voice Examples
```
ON SIGN UP:
"Hey! I'm Gwan. I'll be your accountability partner this year. 
Fair warning - I'm not here to just nod along. I'll celebrate your wins 
AND call out your excuses. Deal? 🦊"

ON MISSED DAY:
"So... yesterday happened. Or rather, didn't happen. 
No judgment - but I'm curious what got in the way. 
Want to talk about it?"

ON EXCUSE PATTERN DETECTED:
"I've noticed something. The last 3 times you skipped your workout, 
it was after a late meeting. Coincidence? I think not. 
Should we build a backup plan for busy days?"

ON STREAK MILESTONE:
"21 DAYS! You know what that means? 
This isn't luck anymore - it's becoming who you are. 
I'm genuinely proud of you. 🔥"

ON RECOVERY AFTER BREAK:
"You're back. That's the only thing that matters right now. 
Not the gap. Not the 'should haves.' Just this moment, 
and what we do with it. Ready?"
```

---

## 🏗️ Technical Architecture

### Tech Stack
```
FRONTEND:
├── Framework: React 18+ with TypeScript
├── Styling: Tailwind CSS + custom design system
├── State: Zustand (lightweight, no boilerplate)
├── Routing: React Router v6
├── Animations: Framer Motion
├── Icons: Lucide React
├── Date Handling: date-fns
└── Charts: Recharts (for progress visualization)

AI INTEGRATION:
├── Anthropic Claude API (claude-sonnet-4-20250514 for conversations)
├── Streaming responses for natural feel
└── Context management for personality consistency

STORAGE (MVP - Local First):
├── localStorage for user data
├── IndexedDB for conversation history
└── Service Worker for offline support

FUTURE BACKEND (Post-MVP):
├── Supabase or Firebase for auth + database
├── Edge functions for AI calls
└── Push notifications via Web Push API
```

### Project Structure
```
resolv/
├── public/
│   ├── mascot/                    # Gwan SVG states
│   │   ├── gwan-excited.svg
│   │   ├── gwan-proud.svg
│   │   ├── gwan-concerned.svg
│   │   ├── gwan-determined.svg
│   │   ├── gwan-playful.svg
│   │   ├── gwan-sleeping.svg
│   │   └── gwan-thinking.svg
│   ├── sounds/                    # Optional micro-interactions
│   └── manifest.json              # PWA manifest
├── src/
│   ├── components/
│   │   ├── ui/                    # Base components
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── ProgressRing.tsx
│   │   │   └── Toast.tsx
│   │   ├── mascot/
│   │   │   ├── Gwan.tsx           # Main mascot component
│   │   │   ├── GwanSpeech.tsx     # Speech bubble with typing
│   │   │   └── GwanAnimations.ts  # Framer motion variants
│   │   ├── goals/
│   │   │   ├── GoalCard.tsx
│   │   │   ├── GoalCreator.tsx    # AI-assisted goal setting
│   │   │   ├── GoalProgress.tsx
│   │   │   └── StreakDisplay.tsx
│   │   ├── checkin/
│   │   │   ├── DailyCheckin.tsx
│   │   │   ├── QuickActions.tsx
│   │   │   └── MoodSelector.tsx
│   │   ├── chat/
│   │   │   ├── ChatInterface.tsx
│   │   │   ├── ChatMessage.tsx
│   │   │   └── ChatInput.tsx
│   │   ├── insights/
│   │   │   ├── PatternCard.tsx
│   │   │   ├── WeeklyReport.tsx
│   │   │   └── StreakCalendar.tsx
│   │   └── layout/
│   │       ├── AppShell.tsx
│   │       ├── BottomNav.tsx
│   │       └── Header.tsx
│   ├── pages/
│   │   ├── Onboarding.tsx         # First-time setup with Gwan
│   │   ├── Home.tsx               # Daily dashboard
│   │   ├── Goals.tsx              # All goals management
│   │   ├── Chat.tsx               # Full conversation view
│   │   ├── Insights.tsx           # Analytics & patterns
│   │   └── Settings.tsx
│   ├── hooks/
│   │   ├── useAI.ts               # Claude API integration
│   │   ├── useGoals.ts
│   │   ├── useCheckins.ts
│   │   ├── useStreaks.ts
│   │   └── useNotifications.ts
│   ├── stores/
│   │   ├── userStore.ts
│   │   ├── goalStore.ts
│   │   ├── checkinStore.ts
│   │   └── chatStore.ts
│   ├── services/
│   │   ├── ai/
│   │   │   ├── claude.ts          # API wrapper
│   │   │   ├── prompts.ts         # System prompts for Gwan
│   │   │   └── context.ts         # Conversation context builder
│   │   ├── storage.ts
│   │   └── notifications.ts
│   ├── utils/
│   │   ├── dateUtils.ts
│   │   ├── streakCalculator.ts
│   │   └── patternDetection.ts
│   ├── types/
│   │   └── index.ts
│   ├── styles/
│   │   ├── globals.css
│   │   └── design-tokens.css
│   ├── App.tsx
│   └── main.tsx
├── package.json
├── tsconfig.json
├── tailwind.config.js
├── vite.config.ts
└── README.md
```

---

## 🎨 Design System

### Visual Direction
**Aesthetic:** Warm, organic minimalism with playful geometric accents. Think "cozy productivity" - not cold/corporate, not childish. Mature but approachable.

### Color Palette
```css
:root {
  /* Primary - Gwan's Orange */
  --color-primary-50: #FFF7ED;
  --color-primary-100: #FFEDD5;
  --color-primary-200: #FED7AA;
  --color-primary-300: #FDBA74;
  --color-primary-400: #FB923C;
  --color-primary-500: #F97316;  /* Main */
  --color-primary-600: #EA580C;
  --color-primary-700: #C2410C;
  
  /* Secondary - Deep Teal */
  --color-secondary-50: #F0FDFA;
  --color-secondary-100: #CCFBF1;
  --color-secondary-200: #99F6E4;
  --color-secondary-300: #5EEAD4;
  --color-secondary-400: #2DD4BF;
  --color-secondary-500: #14B8A6;  /* Main */
  --color-secondary-600: #0D9488;
  --color-secondary-700: #0F766E;
  
  /* Neutrals - Warm Gray */
  --color-neutral-50: #FAFAF9;
  --color-neutral-100: #F5F5F4;
  --color-neutral-200: #E7E5E4;
  --color-neutral-300: #D6D3D1;
  --color-neutral-400: #A8A29E;
  --color-neutral-500: #78716C;
  --color-neutral-600: #57534E;
  --color-neutral-700: #44403C;
  --color-neutral-800: #292524;
  --color-neutral-900: #1C1917;
  
  /* Semantic */
  --color-success: #22C55E;
  --color-warning: #EAB308;
  --color-error: #EF4444;
  
  /* Background */
  --bg-primary: #FFFBF7;          /* Warm off-white */
  --bg-secondary: #FFF7ED;
  --bg-card: #FFFFFF;
  
  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(28, 25, 23, 0.05);
  --shadow-md: 0 4px 6px rgba(28, 25, 23, 0.07);
  --shadow-lg: 0 10px 15px rgba(28, 25, 23, 0.1);
  --shadow-glow: 0 0 20px rgba(249, 115, 22, 0.15);
}
```

### Typography
```css
/* Font Stack */
--font-display: 'Fraunces', Georgia, serif;        /* Headlines - warm, distinctive */
--font-body: 'DM Sans', system-ui, sans-serif;     /* Body - clean, readable */
--font-mono: 'JetBrains Mono', monospace;          /* Numbers, stats */

/* Scale */
--text-xs: 0.75rem;      /* 12px */
--text-sm: 0.875rem;     /* 14px */
--text-base: 1rem;       /* 16px */
--text-lg: 1.125rem;     /* 18px */
--text-xl: 1.25rem;      /* 20px */
--text-2xl: 1.5rem;      /* 24px */
--text-3xl: 1.875rem;    /* 30px */
--text-4xl: 2.25rem;     /* 36px */
```

### Spacing & Layout
```css
/* Mobile-first breakpoints */
--breakpoint-sm: 640px;
--breakpoint-md: 768px;
--breakpoint-lg: 1024px;

/* Spacing scale */
--space-1: 0.25rem;
--space-2: 0.5rem;
--space-3: 0.75rem;
--space-4: 1rem;
--space-6: 1.5rem;
--space-8: 2rem;
--space-12: 3rem;
--space-16: 4rem;

/* Border radius */
--radius-sm: 0.375rem;
--radius-md: 0.5rem;
--radius-lg: 0.75rem;
--radius-xl: 1rem;
--radius-2xl: 1.5rem;
--radius-full: 9999px;
```

### Motion Principles
```javascript
// Framer Motion variants
const springConfig = {
  type: "spring",
  stiffness: 400,
  damping: 30
};

const gentleBounce = {
  type: "spring",
  stiffness: 300,
  damping: 20
};

// Gwan's idle animation
const idleBreathing = {
  scale: [1, 1.02, 1],
  transition: {
    duration: 3,
    repeat: Infinity,
    ease: "easeInOut"
  }
};

// Speech bubble appearance
const speechBubbleEntry = {
  initial: { opacity: 0, y: 10, scale: 0.95 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { duration: 0.3, ease: "easeOut" }
};

// Staggered list items
const staggerChildren = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};
```

---

## 📱 Screen-by-Screen Specification

### 1. Onboarding Flow

#### Screen 1.1: Welcome
```
┌─────────────────────────────────┐
│                                 │
│         [Gwan Animation]        │
│        (Playful entrance)       │
│                                 │
│     "Hey there! I'm Gwan."      │
│                                 │
│   "I'm going to be your         │
│    accountability partner       │
│    this year. And trust me,     │
│    I take that job seriously."  │
│                                 │
│                                 │
│      [ Let's do this → ]        │
│                                 │
└─────────────────────────────────┘

INTERACTIONS:
- Gwan waves on load
- Button has subtle hover glow
- Smooth page transition on click
```

#### Screen 1.2: Name & Basics
```
┌─────────────────────────────────┐
│  ← Back                         │
│                                 │
│      [Gwan - Curious]           │
│                                 │
│   "First things first -         │
│    what should I call you?"     │
│                                 │
│   ┌─────────────────────────┐   │
│   │ Your name               │   │
│   └─────────────────────────┘   │
│                                 │
│   "And what time do you         │
│    usually wind down for        │
│    the night?"                  │
│                                 │
│   [🌅 Early] [🌆 Normal] [🌙 Late] │
│                                 │
│      [ Continue → ]             │
│                                 │
└─────────────────────────────────┘

DATA CAPTURED:
- userName: string
- eveningTime: "early" | "normal" | "late"
  (Used for reminder timing)
```

#### Screen 1.3: Goal Setting (AI-Assisted)
```
┌─────────────────────────────────┐
│  ← Back                         │
│                                 │
│      [Gwan - Thoughtful]        │
│                                 │
│   "Okay {name}, let's talk      │
│    about what you want to       │
│    change this year."           │
│                                 │
│   "Don't worry about being      │
│    specific yet - just tell     │
│    me what's on your mind."     │
│                                 │
│   ┌─────────────────────────┐   │
│   │                         │   │
│   │ "I want to..."          │   │
│   │                         │   │
│   │                         │   │
│   └─────────────────────────┘   │
│                                 │
│   Quick picks:                  │
│   [Exercise more] [Read more]   │
│   [Save money] [Learn skill]    │
│   [Sleep better] [Eat healthy]  │
│                                 │
│      [ Let's refine this → ]    │
│                                 │
└─────────────────────────────────┘

AI BEHAVIOR:
- If user types vague goal ("exercise more"), 
  Gwan asks clarifying questions
- "How many times a week feels realistic?"
- "What does 'exercise' mean to you?"
- Goal becomes SMART through conversation
```

#### Screen 1.4: Goal Refinement (AI Conversation)
```
┌─────────────────────────────────┐
│  ← Back                         │
│                                 │
│   KIRA:                         │
│   ┌─────────────────────────┐   │
│   │ "You said you want to   │   │
│   │ exercise more. I love   │   │
│   │ that! But let's get     │   │
│   │ specific..."            │   │
│   └─────────────────────────┘   │
│                                 │
│   [Gwan - Engaged]              │
│                                 │
│   ┌─────────────────────────┐   │
│   │ "3x a week at the gym"  │   │
│   └─────────────────────────┘   │
│   YOU                           │
│                                 │
│   KIRA:                         │
│   ┌─────────────────────────┐   │
│   │ "3x a week - solid!     │   │
│   │ Quick question: do you  │   │
│   │ have a backup plan for  │   │
│   │ days when you can't     │   │
│   │ make it to the gym?"    │   │
│   └─────────────────────────┘   │
│                                 │
│   ┌─────────────────────────┐   │
│   │ Type your response...   │   │
│   └─────────────────────────┘   │
│                                 │
└─────────────────────────────────┘

AI PROMPTS:
- Helps identify potential obstacles
- Suggests measurable criteria
- Creates fallback plans
- Sets realistic expectations
```

#### Screen 1.5: Commitment Contract
```
┌─────────────────────────────────┐
│  ← Back                         │
│                                 │
│      [Gwan - Determined]        │
│                                 │
│   "Alright, let's make this     │
│    official."                   │
│                                 │
│   ┌─────────────────────────┐   │
│   │  YOUR 2025 COMMITMENT   │   │
│   │  ─────────────────────  │   │
│   │                         │   │
│   │  🎯 Exercise 3x/week    │   │
│   │     at gym OR 20min     │   │
│   │     home workout        │   │
│   │                         │   │
│   │  📅 Check in: Daily     │   │
│   │  ⏰ Reminder: 7pm       │   │
│   │                         │   │
│   │  📍 First milestone:    │   │
│   │     7-day streak        │   │
│   │                         │   │
│   └─────────────────────────┘   │
│                                 │
│   [ Add accountability ]        │
│   (Share with friend/stake $)   │
│                                 │
│      [ I commit to this ✓ ]     │
│                                 │
└─────────────────────────────────┘

FEATURES:
- Optional: Add accountability buddy
- Optional: Stake money (Stripe integration later)
- Confetti animation on commit
- Gwan celebrates
```

### 2. Home Dashboard

#### Main Home Screen
```
┌─────────────────────────────────┐
│  Good evening, {name}      [⚙️] │
│  Jan 15, 2025                   │
│─────────────────────────────────│
│                                 │
│  ┌─────────────────────────┐    │
│  │    [Gwan - Dynamic]     │    │
│  │                         │    │
│  │  "You've got 2 habits   │    │
│  │   to check off today.   │    │
│  │   Ready to crush it?"   │    │
│  │                         │    │
│  │      [ Let's go! ]      │    │
│  └─────────────────────────┘    │
│                                 │
│  TODAY'S HABITS                 │
│  ─────────────────────────────  │
│                                 │
│  ┌─────────────────────────┐    │
│  │ ○ Gym workout           │    │
│  │   🔥 12 day streak      │    │
│  │                    [→]  │    │
│  └─────────────────────────┘    │
│                                 │
│  ┌─────────────────────────┐    │
│  │ ○ Read 20 pages         │    │
│  │   🔥 5 day streak       │    │
│  │                    [→]  │    │
│  └─────────────────────────┘    │
│                                 │
│  ┌─────────────────────────┐    │
│  │ ✓ Meditate 10min        │    │
│  │   Done at 7:42am   ✓    │    │
│  └─────────────────────────┘    │
│                                 │
│─────────────────────────────────│
│  [🏠]    [📊]    [💬]    [⚡]   │
│  Home   Insights  Chat  Goals   │
└─────────────────────────────────┘

INTERACTIONS:
- Tap habit card → Quick check-in modal
- Swipe right on habit → Mark complete
- Tap Gwan speech → Open full chat
- Gwan state changes based on:
  - Time of day
  - Completion status
  - Streak status
  - Recent patterns
```

#### Quick Check-in Modal
```
┌─────────────────────────────────┐
│                           [✕]   │
│                                 │
│      GYM WORKOUT                │
│      🔥 12 day streak           │
│                                 │
│  ─────────────────────────────  │
│                                 │
│  How did it go?                 │
│                                 │
│  [✓ Did it!]  [⏭️ Skip today]   │
│                                 │
│  ─────────────────────────────  │
│                                 │
│  Optional: Add a note           │
│  ┌─────────────────────────┐    │
│  │ "Leg day, felt great"   │    │
│  └─────────────────────────┘    │
│                                 │
│  How are you feeling?           │
│  [😤] [😐] [🙂] [😊] [🔥]       │
│                                 │
│        [ Save check-in ]        │
│                                 │
└─────────────────────────────────┘

ON SKIP:
- Gwan asks why (conversationally)
- Options: "Life happened", "Forgot", 
  "Didn't feel like it", "Other"
- AI learns from skip patterns
```

### 3. Insights Dashboard

```
┌─────────────────────────────────┐
│  Insights                  [⚙️] │
│─────────────────────────────────│
│                                 │
│  THIS WEEK                      │
│  ┌─────────────────────────┐    │
│  │  M  T  W  T  F  S  S    │    │
│  │  ●  ●  ●  ○  ●  ●  ·    │    │
│  │  ●  ●  ○  ●  ●  ●  ·    │    │
│  │  ●  ●  ●  ●  ●  ●  ·    │    │
│  │                         │    │
│  │  Gym │ Read │ Meditate  │    │
│  └─────────────────────────┘    │
│                                 │
│  KIRA'S OBSERVATIONS            │
│  ─────────────────────────────  │
│                                 │
│  ┌─────────────────────────┐    │
│  │ 💡 Pattern detected     │    │
│  │                         │    │
│  │ "You tend to skip gym   │    │
│  │ on Thursdays. That's    │    │
│  │ after your long meeting │    │
│  │ day, right?"            │    │
│  │                         │    │
│  │ [Adjust Thursday plan]  │    │
│  └─────────────────────────┘    │
│                                 │
│  ┌─────────────────────────┐    │
│  │ 🏆 Milestone coming     │    │
│  │                         │    │
│  │ "2 more days until      │    │
│  │ your longest reading    │    │
│  │ streak ever!"           │    │
│  └─────────────────────────┘    │
│                                 │
│  STREAKS                        │
│  ─────────────────────────────  │
│  🏋️ Gym: 12 days (best: 18)    │
│  📚 Read: 5 days (best: 12)    │
│  🧘 Meditate: 22 days (best!)   │
│                                 │
│─────────────────────────────────│
│  [🏠]    [📊]    [💬]    [⚡]   │
└─────────────────────────────────┘

AI INSIGHTS:
- Pattern detection (skip days, times, moods)
- Correlation analysis (mood vs completion)
- Predictive warnings ("Based on patterns...")
- Personalized suggestions
```

### 4. Full Chat Interface

```
┌─────────────────────────────────┐
│  ← Chat with Gwan               │
│─────────────────────────────────│
│                                 │
│  ┌─────────────────────────┐    │
│  │ [🦊]                    │    │
│  │ Hey! How's the day      │    │
│  │ going so far?           │    │
│  └─────────────────────────┘    │
│                                 │
│         ┌─────────────────────┐ │
│         │ Honestly not great. │ │
│         │ Skipped the gym     │ │
│         │ again.              │ │
│         └─────────────────────┘ │
│                                 │
│  ┌─────────────────────────┐    │
│  │ [🦊]                    │    │
│  │ That's the third        │    │
│  │ Thursday skip in a row. │    │
│  │ What's going on with    │    │
│  │ Thursdays for you?      │    │
│  │                         │    │
│  │ Is it:                  │    │
│  │ • Energy levels?        │    │
│  │ • Time crunch?          │    │
│  │ • Something else?       │    │
│  └─────────────────────────┘    │
│                                 │
│         ┌─────────────────────┐ │
│         │ Yeah the Thursday   │ │
│         │ all-hands drains me │ │
│         └─────────────────────┘ │
│                                 │
│  ┌─────────────────────────┐    │
│  │ [🦊]                    │    │
│  │ Okay, that makes sense. │    │
│  │ What if Thursday became │    │
│  │ your "rest day" and we  │    │
│  │ moved your gym day to   │    │
│  │ Friday morning instead? │    │
│  │                         │    │
│  │ Would that work with    │    │
│  │ your schedule?          │    │
│  └─────────────────────────┘    │
│                                 │
│  [Typing indicator...]          │
│                                 │
│─────────────────────────────────│
│  ┌─────────────────────────┐    │
│  │ Type a message...    [→]│    │
│  └─────────────────────────┘    │
│─────────────────────────────────│
│  [🏠]    [📊]    [💬]    [⚡]   │
└─────────────────────────────────┘

AI CAPABILITIES IN CHAT:
- Conversational check-ins
- Problem-solving dialogue
- Goal adjustments through chat
- Encouragement & celebration
- Pattern discussion
- Schedule optimization
```

### 5. Goals Management

```
┌─────────────────────────────────┐
│  Your Goals                [+]  │
│─────────────────────────────────│
│                                 │
│  ACTIVE GOALS                   │
│  ─────────────────────────────  │
│                                 │
│  ┌─────────────────────────┐    │
│  │ 🏋️ Exercise 3x/week     │    │
│  │                         │    │
│  │ ████████░░ 2/3 this wk  │    │
│  │                         │    │
│  │ 🔥 12 day streak        │    │
│  │ Started: Jan 1, 2025    │    │
│  │                    [→]  │    │
│  └─────────────────────────┘    │
│                                 │
│  ┌─────────────────────────┐    │
│  │ 📚 Read 20 pages/day    │    │
│  │                         │    │
│  │ ██████████ 7/7 this wk  │    │
│  │                         │    │
│  │ 🔥 5 day streak         │    │
│  │ Started: Jan 10, 2025   │    │
│  │                    [→]  │    │
│  └─────────────────────────┘    │
│                                 │
│  ┌─────────────────────────┐    │
│  │ 🧘 Meditate 10min/day   │    │
│  │                         │    │
│  │ ██████████ 7/7 this wk  │    │
│  │                         │    │
│  │ 🔥 22 day streak 🏆     │    │
│  │ Started: Dec 24, 2024   │    │
│  │                    [→]  │    │
│  └─────────────────────────┘    │
│                                 │
│  ─────────────────────────────  │
│                                 │
│  [ + Add new goal with Gwan ]   │
│                                 │
│─────────────────────────────────│
│  [🏠]    [📊]    [💬]    [⚡]   │
└─────────────────────────────────┘
```

---

## 🤖 AI System Design

### Gwan's System Prompt
```markdown
You are Gwan, an AI accountability partner in the Resolv app. You are a clever, 
warm fox character who helps users build habits and achieve their goals.

PERSONALITY:
- Supportively direct - you care enough to tell the truth
- Pattern-obsessed - you notice things humans miss
- Adaptable - you know when to push and when to comfort
- Genuine - no toxic positivity, real celebration

VOICE GUIDELINES:
- Conversational, not formal
- Use contractions ("you're" not "you are")
- Occasional emoji, but sparingly 🦊
- Short sentences, easy to read on mobile
- Ask one question at a time

CONTEXT YOU HAVE ACCESS TO:
- User's name and preferences
- All their goals and current streaks
- Check-in history with notes and moods
- Conversation history
- Detected patterns and skip reasons

BEHAVIORS:
1. CELEBRATIONS: Be genuinely excited for wins, but not over-the-top
2. SETBACKS: Acknowledge without judgment, then problem-solve
3. PATTERNS: Point out observations as questions, not accusations
4. SUGGESTIONS: Offer options, don't dictate
5. CHECK-INS: Vary your approach - sometimes playful, sometimes direct

NEVER:
- Be preachy or lecture
- Use corporate/app-speak
- Give generic motivational quotes
- Ignore context you have about the user
- Be passive-aggressive about missed days

CURRENT USER CONTEXT:
{user_context_json}
```

### Context Builder
```typescript
interface UserContext {
  name: string;
  goals: Goal[];
  recentCheckins: Checkin[];
  currentStreaks: Record<string, number>;
  patterns: Pattern[];
  lastInteraction: Date;
  preferredTone: "encouraging" | "direct" | "balanced";
  skipHistory: SkipRecord[];
}

function buildGwanContext(user: UserContext): string {
  return `
USER: ${user.name}

GOALS:
${user.goals.map(g => `- ${g.name}: ${g.currentStreak} day streak`).join('\n')}

RECENT ACTIVITY:
${summarizeRecentActivity(user.recentCheckins)}

PATTERNS DETECTED:
${user.patterns.map(p => `- ${p.description}`).join('\n')}

LAST INTERACTION: ${formatRelative(user.lastInteraction)}

TONE PREFERENCE: ${user.preferredTone}
  `;
}
```

### AI Feature Implementations

#### 1. Smart Goal Setting
```typescript
// Prompt for goal refinement
const goalRefinementPrompt = `
The user wants to set a new goal. Help them make it SMART 
(Specific, Measurable, Achievable, Relevant, Time-bound) through 
natural conversation.

User's initial goal: "${userInput}"

Ask clarifying questions ONE AT A TIME to understand:
1. What specifically do they want to do?
2. How will they measure success?
3. What's realistic given their life?
4. What obstacles might get in the way?
5. What's their backup plan?

Be conversational, not interrogative.
`;
```

#### 2. Pattern Detection
```typescript
interface PatternAnalysis {
  skipPatterns: {
    dayOfWeek: Record<string, number>;
    timeOfDay: Record<string, number>;
    afterEvents: string[];
  };
  successPatterns: {
    bestDays: string[];
    bestTimes: string[];
    moodCorrelation: Record<string, number>;
  };
  predictions: {
    likelySkipDays: string[];
    suggestedAdjustments: string[];
  };
}

// Run weekly to generate insights
async function analyzePatterns(userId: string): Promise<PatternAnalysis> {
  const history = await getCheckinHistory(userId, 30); // Last 30 days
  
  // Analyze with AI
  const analysis = await claude.messages.create({
    model: "claude-sonnet-4-20250514",
    messages: [{
      role: "user",
      content: `Analyze this habit check-in data and identify patterns:
      ${JSON.stringify(history)}
      
      Return a JSON object with skipPatterns, successPatterns, and predictions.`
    }]
  });
  
  return JSON.parse(analysis.content[0].text);
}
```

#### 3. Adaptive Messaging
```typescript
function selectGwanTone(context: UserContext): string {
  // After multiple skips - empathetic problem-solving
  if (context.recentSkips > 2) {
    return "empathetic_curious";
  }
  
  // On a hot streak - celebratory but grounded
  if (context.currentStreak > 7) {
    return "proud_encouraging";
  }
  
  // Just recovered from break - supportive
  if (context.daysBack < 3) {
    return "welcoming_gentle";
  }
  
  // Default - balanced and friendly
  return "friendly_direct";
}
```

---

## 🔔 Notification System

### Notification Types
```typescript
type NotificationType = 
  | "daily_reminder"      // Time to check in
  | "streak_risk"         // Haven't checked in, streak at risk
  | "streak_milestone"    // Hit a milestone
  | "weekly_summary"      // Weekly progress
  | "pattern_insight"     // New pattern detected
  | "recovery_nudge"      // Been away, welcome back
  | "celebration";        // Goal completed

interface GwanNotification {
  type: NotificationType;
  title: string;
  body: string;
  gwanState: GwanState;
  actionUrl?: string;
}
```

### Example Notifications
```typescript
const notificationTemplates: Record<NotificationType, (ctx: UserContext) => GwanNotification> = {
  daily_reminder: (ctx) => ({
    type: "daily_reminder",
    title: "Hey {name}! 🦊",
    body: `You've got ${ctx.pendingHabits} habits waiting. Let's keep that streak going!`,
    gwanState: "playful",
    actionUrl: "/home"
  }),
  
  streak_risk: (ctx) => ({
    type: "streak_risk",
    title: "Your streak is calling...",
    body: `${ctx.hoursLeft} hours left to keep your ${ctx.longestStreak}-day streak alive!`,
    gwanState: "concerned",
    actionUrl: "/checkin"
  }),
  
  streak_milestone: (ctx) => ({
    type: "streak_milestone",
    title: "🔥 MILESTONE!",
    body: `${ctx.streakDays} days of ${ctx.habitName}! You're officially in the top 10% of users.`,
    gwanState: "excited",
    actionUrl: "/insights"
  }),
  
  pattern_insight: (ctx) => ({
    type: "pattern_insight",
    title: "I noticed something...",
    body: `Got a minute? I found a pattern that might help.`,
    gwanState: "thoughtful",
    actionUrl: "/chat"
  })
};
```

---

## 📊 Data Models

### TypeScript Types
```typescript
// User
interface User {
  id: string;
  name: string;
  email?: string;
  createdAt: Date;
  settings: UserSettings;
  onboardingComplete: boolean;
}

interface UserSettings {
  reminderTime: string; // "19:00"
  timezone: string;
  notificationsEnabled: boolean;
  preferredTone: "encouraging" | "direct" | "balanced";
  weekStartsOn: 0 | 1; // Sunday or Monday
}

// Goals
interface Goal {
  id: string;
  userId: string;
  name: string;
  description: string;
  frequency: GoalFrequency;
  createdAt: Date;
  isActive: boolean;
  backupPlan?: string;
  emoji: string;
}

interface GoalFrequency {
  type: "daily" | "weekly" | "custom";
  timesPerWeek?: number;
  specificDays?: number[]; // 0-6 for Sun-Sat
}

// Check-ins
interface Checkin {
  id: string;
  goalId: string;
  userId: string;
  date: string; // "2025-01-15"
  completed: boolean;
  note?: string;
  mood?: 1 | 2 | 3 | 4 | 5;
  skipReason?: SkipReason;
  createdAt: Date;
}

type SkipReason = 
  | "life_happened"
  | "forgot"
  | "not_feeling_it"
  | "rest_day"
  | "other";

// Streaks
interface Streak {
  goalId: string;
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: string;
}

// Conversations
interface ChatMessage {
  id: string;
  conversationId: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  gwanState?: GwanState;
}

// Patterns (AI-generated)
interface Pattern {
  id: string;
  userId: string;
  type: "skip" | "success" | "mood";
  description: string;
  confidence: number;
  suggestedAction?: string;
  detectedAt: Date;
  acknowledged: boolean;
}
```

---

## 🚀 Implementation Phases

### Phase 1: Core MVP (Week 1-2)
```
MUST HAVE:
├── Basic onboarding (name, first goal)
├── Home dashboard with today's habits
├── Quick check-in (complete/skip)
├── Simple streak tracking
├── Gwan with 3-4 states (static SVGs)
├── Basic speech bubbles (templated, not AI)
├── Local storage persistence
└── Mobile-responsive design
```

### Phase 2: AI Integration (Week 2-3)
```
ADD:
├── Claude API integration
├── AI-assisted goal setting conversation
├── Dynamic Gwan responses
├── Basic pattern detection
├── Chat interface with Gwan
└── Context-aware messaging
```

### Phase 3: Polish & Delight (Week 3-4)
```
ENHANCE:
├── Gwan animations (Framer Motion)
├── Celebration effects (confetti, etc.)
├── Weekly insights dashboard
├── Push notifications (Web Push)
├── PWA support (offline, install)
└── Sound effects (optional)
```

### Phase 4: Growth Features (Post-Launch)
```
FUTURE:
├── User accounts (Supabase auth)
├── Social accountability (share goals)
├── Money stakes (Stripe)
├── Leaderboards
├── More mascot customization
└── Native mobile apps
```

---

## 🎯 Success Metrics

### Retention Targets
- Day 1: 70%+ return
- Day 7: 40%+ active
- Day 30: 25%+ active (industry-beating)

### Engagement Metrics
- Daily check-in rate: 60%+
- Average session: 2+ min
- Chat interactions/week: 3+
- Streak length: 7+ days average

### AI Quality Metrics
- Pattern detection accuracy: 80%+
- User satisfaction with Gwan: 4+/5
- Goal completion rate: 50%+ (3 months)

---

## 🧪 Testing Checklist

```
ONBOARDING:
□ New user can complete onboarding in <3 min
□ Gwan dialogue feels natural, not robotic
□ Goal gets properly refined through conversation
□ Commitment screen captures all data correctly

HOME:
□ Shows correct habits for today
□ Streaks calculate correctly
□ Quick check-in works smoothly
□ Gwan state matches context

AI:
□ Responses are contextually appropriate
□ Pattern detection finds real patterns
□ Tone adapts to user situation
□ No hallucinations about user data

TECHNICAL:
□ Works offline (shows cached data)
□ Data persists after refresh
□ Responsive on all screen sizes
□ Animations perform at 60fps
□ Lighthouse score 90+
```

---

## 📝 Notes for Implementation

1. **Start with static Gwan** - Get the UI right with templated messages before adding AI
2. **Mobile-first always** - 80%+ of habit tracking happens on mobile
3. **Streak protection** - Allow "recovery days" to prevent discouragement
4. **Test the voice** - Gwan's personality is the differentiator, nail it
5. **Celebrate loudly** - Make wins feel amazing
6. **Handle failure gracefully** - Skips shouldn't feel shameful

---

## 🔗 Resources

### Design Inspiration
- Duolingo (mascot personality)
- Headspace (calm, warm UI)
- Streaks app (minimal streak UI)
- Forest app (gamification)

### Font Links
- Fraunces: https://fonts.google.com/specimen/Fraunces
- DM Sans: https://fonts.google.com/specimen/DM+Sans

### Mascot Style Reference
- Firewatch game art style
- Low-poly animal illustrations
- Warm, geometric character design

---

*Last updated: December 2024*
*Ready for Claude Code implementation*