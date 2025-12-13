import { motion } from 'framer-motion';
import type { GwanState } from '../../types';
import { gwanEntrance, stateAnimations, idleBreathing } from './GwanAnimations';
import { cn } from '../../utils/cn';

interface GwanProps {
  state?: GwanState;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  onClick?: () => void;
  noAnimation?: boolean;
}

// SVG components for each Gwan state
function GwanBase({ state }: { state: GwanState }) {
  // Eye expressions based on state
  const getEyeExpression = () => {
    switch (state) {
      case 'excited':
        return { eyeScale: 1.2, sparkle: true };
      case 'proud':
        return { eyeScale: 1, curved: true };
      case 'concerned':
        return { eyeScale: 0.9, worried: true };
      case 'determined':
        return { eyeScale: 1.1, focused: true };
      case 'playful':
        return { eyeScale: 1, wink: true };
      case 'sleeping':
        return { closed: true };
      case 'thinking':
        return { eyeScale: 1, lookUp: true };
      default:
        return { eyeScale: 1 };
    }
  };

  const eyeExpr = getEyeExpression();

  return (
    <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Background glow for excited state */}
      {state === 'excited' && (
        <circle cx="100" cy="100" r="90" fill="url(#glowGradient)" opacity="0.3" />
      )}

      {/* Body - warm orange fox shape */}
      <ellipse cx="100" cy="130" rx="55" ry="45" fill="#F97316" />

      {/* Chest fur - cream colored */}
      <ellipse cx="100" cy="140" rx="30" ry="25" fill="#FFF7ED" />

      {/* Head */}
      <circle cx="100" cy="85" r="45" fill="#F97316" />

      {/* Face mask - cream */}
      <path
        d="M70 85 Q100 115 130 85 Q115 100 100 100 Q85 100 70 85"
        fill="#FFF7ED"
      />

      {/* Left ear */}
      <motion.path
        d="M55 55 L65 20 L85 55 Z"
        fill="#F97316"
        animate={state === 'concerned' ? { rotate: -10 } : { rotate: 0 }}
        style={{ originX: '70px', originY: '55px' }}
      />
      <path d="M60 52 L67 28 L78 52 Z" fill="#FDBA74" />

      {/* Right ear */}
      <motion.path
        d="M145 55 L135 20 L115 55 Z"
        fill="#F97316"
        animate={state === 'concerned' ? { rotate: 10 } : { rotate: 0 }}
        style={{ originX: '130px', originY: '55px' }}
      />
      <path d="M140 52 L133 28 L122 52 Z" fill="#FDBA74" />

      {/* Eyes */}
      {eyeExpr.closed ? (
        // Sleeping - closed eyes
        <>
          <path d="M75 80 Q82 85 90 80" stroke="#44403C" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M110 80 Q118 85 125 80" stroke="#44403C" strokeWidth="3" strokeLinecap="round" fill="none" />
        </>
      ) : eyeExpr.curved ? (
        // Proud - happy curved eyes
        <>
          <path d="M75 82 Q82 75 90 82" stroke="#44403C" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M110 82 Q118 75 125 82" stroke="#44403C" strokeWidth="3" strokeLinecap="round" fill="none" />
        </>
      ) : eyeExpr.wink ? (
        // Playful - one eye winking
        <>
          <circle cx="82" cy="78" r={8} fill="#44403C" />
          <circle cx="84" cy="76" r="2" fill="white" />
          <path d="M110 80 Q118 85 125 80" stroke="#44403C" strokeWidth="3" strokeLinecap="round" fill="none" />
        </>
      ) : (
        // Normal eyes
        <>
          <motion.circle
            cx="82"
            cy={eyeExpr.lookUp ? 75 : 78}
            r={8 * (eyeExpr.eyeScale || 1)}
            fill="#44403C"
            animate={state === 'excited' ? { scale: [1, 1.1, 1] } : {}}
            transition={{ duration: 0.5, repeat: Infinity }}
          />
          <circle cx="84" cy={eyeExpr.lookUp ? 73 : 76} r="2" fill="white" />
          <motion.circle
            cx="118"
            cy={eyeExpr.lookUp ? 75 : 78}
            r={8 * (eyeExpr.eyeScale || 1)}
            fill="#44403C"
            animate={state === 'excited' ? { scale: [1, 1.1, 1] } : {}}
            transition={{ duration: 0.5, repeat: Infinity }}
          />
          <circle cx="120" cy={eyeExpr.lookUp ? 73 : 76} r="2" fill="white" />
        </>
      )}

      {/* Sparkle eyes for excited */}
      {eyeExpr.sparkle && (
        <>
          <motion.path
            d="M78 68 L80 72 L84 70 L80 74 L78 78 L76 74 L72 70 L76 72 Z"
            fill="#FCD34D"
            animate={{ scale: [1, 1.2, 1], opacity: [1, 0.8, 1] }}
            transition={{ duration: 0.5, repeat: Infinity }}
          />
          <motion.path
            d="M118 68 L120 72 L124 70 L120 74 L118 78 L116 74 L112 70 L116 72 Z"
            fill="#FCD34D"
            animate={{ scale: [1, 1.2, 1], opacity: [1, 0.8, 1] }}
            transition={{ duration: 0.5, repeat: Infinity, delay: 0.2 }}
          />
        </>
      )}

      {/* Eyebrows for concerned/determined */}
      {eyeExpr.worried && (
        <>
          <path d="M72 68 L90 72" stroke="#44403C" strokeWidth="2" strokeLinecap="round" />
          <path d="M128 68 L110 72" stroke="#44403C" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {eyeExpr.focused && (
        <>
          <path d="M72 72 L90 68" stroke="#44403C" strokeWidth="2" strokeLinecap="round" />
          <path d="M128 72 L110 68" stroke="#44403C" strokeWidth="2" strokeLinecap="round" />
        </>
      )}

      {/* Nose */}
      <ellipse cx="100" cy="95" rx="5" ry="4" fill="#44403C" />

      {/* Mouth - changes based on state */}
      {state === 'excited' || state === 'playful' ? (
        <path
          d="M92 102 Q100 112 108 102"
          stroke="#44403C"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />
      ) : state === 'concerned' ? (
        <path
          d="M94 105 Q100 102 106 105"
          stroke="#44403C"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
      ) : state === 'sleeping' ? (
        <path
          d="M95 103 Q100 105 105 103"
          stroke="#44403C"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
      ) : (
        <path
          d="M94 103 Q100 108 106 103"
          stroke="#44403C"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
      )}

      {/* Tongue for playful */}
      {state === 'playful' && (
        <ellipse cx="100" cy="108" rx="4" ry="5" fill="#FDA4AF" />
      )}

      {/* Whiskers */}
      <g stroke="#D6D3D1" strokeWidth="1.5" strokeLinecap="round">
        <line x1="55" y1="90" x2="70" y2="92" />
        <line x1="55" y1="95" x2="70" y2="95" />
        <line x1="55" y1="100" x2="70" y2="98" />
        <line x1="145" y1="90" x2="130" y2="92" />
        <line x1="145" y1="95" x2="130" y2="95" />
        <line x1="145" y1="100" x2="130" y2="98" />
      </g>

      {/* Tail */}
      <motion.path
        d="M40 145 Q20 120 35 100 Q50 85 55 110 Q60 135 55 150 Q50 160 40 155 Z"
        fill="#F97316"
        animate={state === 'excited' ? { rotate: [-15, 15, -15] } : { rotate: [-3, 3, -3] }}
        transition={{ duration: state === 'excited' ? 0.3 : 2, repeat: Infinity }}
        style={{ originX: '55px', originY: '145px' }}
      />
      {/* Tail tip - white */}
      <motion.path
        d="M35 105 Q45 95 40 110 Q38 118 32 115 Q25 110 35 105"
        fill="#FFF7ED"
        animate={state === 'excited' ? { rotate: [-15, 15, -15] } : { rotate: [-3, 3, -3] }}
        transition={{ duration: state === 'excited' ? 0.3 : 2, repeat: Infinity }}
        style={{ originX: '55px', originY: '145px' }}
      />

      {/* Front paws */}
      <ellipse cx="75" cy="165" rx="12" ry="8" fill="#F97316" />
      <ellipse cx="125" cy="165" rx="12" ry="8" fill="#F97316" />

      {/* Thinking bubble */}
      {state === 'thinking' && (
        <g>
          <motion.circle
            cx="155"
            cy="50"
            r="5"
            fill="#E7E5E4"
            animate={{ scale: [0.8, 1, 0.8], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          <motion.circle
            cx="165"
            cy="35"
            r="8"
            fill="#E7E5E4"
            animate={{ scale: [0.8, 1, 0.8], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
          />
          <motion.circle
            cx="178"
            cy="18"
            r="12"
            fill="#E7E5E4"
            animate={{ scale: [0.8, 1, 0.8], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }}
          />
        </g>
      )}

      {/* Sleeping Zs */}
      {state === 'sleeping' && (
        <g fill="#A8A29E">
          <motion.text
            x="140"
            y="55"
            fontSize="16"
            fontWeight="bold"
            animate={{ y: [55, 45, 55], opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            z
          </motion.text>
          <motion.text
            x="155"
            y="40"
            fontSize="20"
            fontWeight="bold"
            animate={{ y: [40, 30, 40], opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
          >
            z
          </motion.text>
          <motion.text
            x="172"
            y="25"
            fontSize="24"
            fontWeight="bold"
            animate={{ y: [25, 15, 25], opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 2, repeat: Infinity, delay: 1 }}
          >
            Z
          </motion.text>
        </g>
      )}

      {/* Gradient definitions */}
      <defs>
        <radialGradient id="glowGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="100%" stopColor="#FCD34D" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}

export default function Gwan({ state = 'playful', size = 'md', className, onClick, noAnimation = false }: GwanProps) {
  const sizes = {
    xs: 'w-8 h-8',
    sm: 'w-24 h-24',
    md: 'w-36 h-36',
    lg: 'w-48 h-48',
    xl: 'w-64 h-64',
  };

  const animation = noAnimation ? undefined : (stateAnimations[state] || idleBreathing);

  if (noAnimation) {
    return (
      <div className={cn(sizes[size], 'select-none', className)} onClick={onClick}>
        <GwanBase state={state} />
      </div>
    );
  }

  return (
    <motion.div
      variants={gwanEntrance}
      initial="initial"
      animate="animate"
      exit="exit"
      className={cn(sizes[size], 'cursor-pointer select-none', className)}
      onClick={onClick}
    >
      <motion.div
        variants={animation}
        animate="animate"
        className="w-full h-full"
      >
        <GwanBase state={state} />
      </motion.div>
    </motion.div>
  );
}
