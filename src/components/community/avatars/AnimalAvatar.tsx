import { motion } from 'framer-motion';
import type { AnimalAvatar as AnimalAvatarType } from '../../../types';
import { AVATAR_CONFIGS } from './index';
import { cn } from '../../../utils/cn';

interface AnimalAvatarProps {
  avatar: AnimalAvatarType;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showBorder?: boolean;
  isSelected?: boolean;
  onClick?: () => void;
  className?: string;
  animated?: boolean;
}

const sizeClasses = {
  xs: 'w-8 h-8 text-base',
  sm: 'w-10 h-10 text-lg',
  md: 'w-14 h-14 text-2xl',
  lg: 'w-20 h-20 text-4xl',
  xl: 'w-28 h-28 text-5xl',
};

export default function AnimalAvatar({
  avatar,
  size = 'md',
  showBorder = true,
  isSelected = false,
  onClick,
  className,
  animated = false,
}: AnimalAvatarProps) {
  const config = AVATAR_CONFIGS[avatar];

  const content = (
    <div
      className={cn(
        'rounded-full flex items-center justify-center',
        'transition-all duration-200',
        sizeClasses[size],
        showBorder && 'border-2',
        isSelected
          ? 'border-primary-500 ring-2 ring-primary-200 scale-110'
          : showBorder
            ? 'border-white shadow-md'
            : '',
        onClick && 'cursor-pointer hover:scale-105 active:scale-95',
        className
      )}
      style={{ backgroundColor: config.bgColor, borderColor: isSelected ? undefined : config.color }}
      onClick={onClick}
    >
      <span className="select-none" role="img" aria-label={config.name}>
        {config.emoji}
      </span>
    </div>
  );

  if (animated) {
    return (
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      >
        {content}
      </motion.div>
    );
  }

  return content;
}
