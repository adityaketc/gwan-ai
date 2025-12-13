import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface CoachmarkProps {
  show: boolean;
  onClose: () => void;
  targetPosition?: 'bottom-center' | 'top-center';
  message: string;
  arrow?: 'down' | 'up';
}

export default function Coachmark({ 
  show, 
  onClose, 
  targetPosition = 'bottom-center',
  message,
  arrow = 'down'
}: CoachmarkProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (show) {
      setMounted(true);
    }
  }, [show]);

  if (!mounted) return null;

  const positionStyles = targetPosition === 'bottom-center'
    ? 'bottom-20 left-1/2 -translate-x-1/2'
    : 'top-20 left-1/2 -translate-x-1/2';

  return (
    <AnimatePresence>
      {show && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-40"
            onClick={onClose}
          />

          {/* Coachmark */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: arrow === 'down' ? 20 : -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: arrow === 'down' ? 20 : -20 }}
            className={`fixed ${positionStyles} z-50 max-w-xs`}
          >
            {/* Arrow pointing to target */}
            {arrow === 'down' && (
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white rotate-45 shadow-lg" />
            )}
            {arrow === 'up' && (
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white rotate-45 shadow-lg" />
            )}

            {/* Content */}
            <div className="relative bg-white rounded-xl shadow-2xl p-4 border-2 border-primary-500">
              <button
                onClick={onClose}
                className="absolute top-2 right-2 p-1 hover:bg-neutral-100 rounded-full transition-colors"
              >
                <X className="w-4 h-4 text-neutral-600" />
              </button>

              <div className="pr-6">
                <p className="text-sm font-medium text-neutral-900 leading-relaxed">
                  {message}
                </p>
              </div>

              <button
                onClick={onClose}
                className="mt-3 w-full py-2 bg-primary-500 text-white rounded-lg font-medium text-sm hover:bg-primary-600 transition-colors"
              >
                Got it!
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
