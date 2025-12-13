import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Square } from 'lucide-react';

interface VoiceButtonProps {
  isListening: boolean;
  isSupported: boolean;
  onToggle: () => void;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'primary' | 'ghost';
  disabled?: boolean;
  className?: string;
}

export default function VoiceButton({
  isListening, isSupported, onToggle, size = 'lg', variant = 'primary', disabled = false, className = '',
}: VoiceButtonProps) {
  const sizeClasses = { sm: 'w-10 h-10', md: 'w-12 h-12', lg: 'w-16 h-16', xl: 'w-24 h-24' };
  const iconSizes = { sm: 'w-4 h-4', md: 'w-5 h-5', lg: 'w-7 h-7', xl: 'w-10 h-10' };

  const baseClasses = `relative rounded-full flex items-center justify-center transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${disabled || !isSupported ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`;

  const variantClasses = {
    primary: isListening
      ? 'bg-red-500 text-white focus:ring-red-400 shadow-lg shadow-red-200'
      : 'bg-primary-500 text-white hover:bg-primary-600 focus:ring-primary-400 shadow-lg shadow-primary-200',
    ghost: isListening
      ? 'bg-red-100 text-red-600 hover:bg-red-200 focus:ring-red-400'
      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200 focus:ring-neutral-400',
  };

  if (!isSupported) {
    return <div className={`${sizeClasses[size]} ${baseClasses} bg-neutral-200 text-neutral-400 ${className}`}><MicOff className={iconSizes[size]} /></div>;
  }

  return (
    <motion.button whileHover={{ scale: disabled ? 1 : 1.05 }} whileTap={{ scale: disabled ? 1 : 0.95 }} onClick={onToggle} disabled={disabled || !isSupported} className={`${sizeClasses[size]} ${baseClasses} ${variantClasses[variant]} ${className}`}>
      <AnimatePresence>
        {isListening && (
          <>
            <motion.div initial={{ scale: 1, opacity: 0.5 }} animate={{ scale: 1.5, opacity: 0 }} transition={{ duration: 1.5, repeat: Infinity }} className="absolute inset-0 rounded-full bg-red-500" />
            <motion.div initial={{ scale: 1, opacity: 0.3 }} animate={{ scale: 2, opacity: 0 }} transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }} className="absolute inset-0 rounded-full bg-red-500" />
          </>
        )}
      </AnimatePresence>
      <motion.div key={isListening ? 'stop' : 'mic'} initial={{ scale: 0 }} animate={{ scale: 1 }} className="relative z-10">
        {isListening ? <Square className={`${iconSizes[size]} fill-current`} /> : <Mic className={iconSizes[size]} />}
      </motion.div>
    </motion.button>
  );
}
