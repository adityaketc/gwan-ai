import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../utils/cn';

interface GwanSpeechProps {
  message: string;
  typing?: boolean;
  typingSpeed?: number;
  className?: string;
  onTypingComplete?: () => void;
}

export default function GwanSpeech({
  message,
  typing = true,
  typingSpeed = 30,
  className,
  onTypingComplete,
}: GwanSpeechProps) {
  const [displayedText, setDisplayedText] = useState(typing ? '' : message);
  const [isComplete, setIsComplete] = useState(!typing);
  const onTypingCompleteRef = useRef(onTypingComplete);

  // Keep ref updated
  useEffect(() => {
    onTypingCompleteRef.current = onTypingComplete;
  }, [onTypingComplete]);

  useEffect(() => {
    if (!typing) {
      setDisplayedText(message);
      setIsComplete(true);
      // Use setTimeout to avoid calling during render
      setTimeout(() => onTypingCompleteRef.current?.(), 0);
      return;
    }

    setDisplayedText('');
    setIsComplete(false);
    let index = 0;

    const timer = setInterval(() => {
      if (index < message.length) {
        setDisplayedText(message.slice(0, index + 1));
        index++;
      } else {
        clearInterval(timer);
        setIsComplete(true);
        onTypingCompleteRef.current?.();
      }
    }, typingSpeed);

    return () => clearInterval(timer);
  }, [message, typing, typingSpeed]);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10, scale: 0.95 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className={cn(
          'relative bg-white rounded-2xl px-5 py-4 shadow-lg',
          'border border-neutral-100',
          'max-w-sm',
          className
        )}
      >
        {/* Speech bubble pointer */}
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-b border-r border-neutral-100 rotate-45" />

        {/* Message text */}
        <p className="text-neutral-800 text-base leading-relaxed relative z-10">
          {displayedText}
          {/* Typing cursor */}
          {!isComplete && (
            <motion.span
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.5, repeat: Infinity }}
              className="inline-block w-0.5 h-5 bg-primary-500 ml-0.5 align-middle"
            />
          )}
        </p>
      </motion.div>
    </AnimatePresence>
  );
}

// Variant with action button
interface GwanSpeechWithActionProps extends GwanSpeechProps {
  actionLabel?: string;
  onAction?: () => void;
}

export function GwanSpeechWithAction({
  message,
  typing = true,
  typingSpeed = 30,
  className,
  actionLabel,
  onAction,
  onTypingComplete,
}: GwanSpeechWithActionProps) {
  const [displayedText, setDisplayedText] = useState(typing ? '' : message);
  const [isComplete, setIsComplete] = useState(!typing);
  const [showAction, setShowAction] = useState(!typing);
  const onTypingCompleteRef = useRef(onTypingComplete);

  // Keep ref updated
  useEffect(() => {
    onTypingCompleteRef.current = onTypingComplete;
  }, [onTypingComplete]);

  useEffect(() => {
    if (!typing) {
      setDisplayedText(message);
      setIsComplete(true);
      setShowAction(true);
      // Use setTimeout to avoid calling during render
      setTimeout(() => onTypingCompleteRef.current?.(), 0);
      return;
    }

    setDisplayedText('');
    setIsComplete(false);
    setShowAction(false);
    let index = 0;

    const timer = setInterval(() => {
      if (index < message.length) {
        setDisplayedText(message.slice(0, index + 1));
        index++;
      } else {
        clearInterval(timer);
        setIsComplete(true);
        setShowAction(true);
        onTypingCompleteRef.current?.();
      }
    }, typingSpeed);

    return () => clearInterval(timer);
  }, [message, typing, typingSpeed]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={cn(
        'relative bg-white rounded-2xl px-5 py-4 shadow-lg',
        'border border-neutral-100',
        'max-w-sm',
        className
      )}
    >
      {/* Speech bubble pointer */}
      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-b border-r border-neutral-100 rotate-45" />

      <div className="relative z-10">
        {/* Message text */}
        <p className="text-neutral-800 text-base leading-relaxed">
          {displayedText}
          {/* Typing cursor */}
          {!isComplete && (
            <motion.span
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.5, repeat: Infinity }}
              className="inline-block w-0.5 h-5 bg-primary-500 ml-0.5 align-middle"
            />
          )}
        </p>

        {/* Action button */}
        {showAction && actionLabel && (
          <motion.button
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            onClick={onAction}
            className="mt-3 w-full py-2.5 px-4 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors"
          >
            {actionLabel}
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}
