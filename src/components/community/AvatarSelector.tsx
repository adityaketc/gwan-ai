import { motion } from 'framer-motion';
import type { AnimalAvatar } from '../../types';
import { AnimalAvatar as AvatarComponent, AVATAR_CONFIGS } from './avatars';
import { cn } from '../../utils/cn';

interface AvatarSelectorProps {
  selectedAvatar: AnimalAvatar | null;
  onSelect: (avatar: AnimalAvatar) => void;
  className?: string;
}

const avatarOptions: AnimalAvatar[] = ['fox', 'owl', 'bear', 'rabbit', 'deer', 'wolf', 'eagle', 'turtle'];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.8, y: 10 },
  visible: { opacity: 1, scale: 1, y: 0 },
};

export default function AvatarSelector({ selectedAvatar, onSelect, className }: AvatarSelectorProps) {
  return (
    <div className={cn('w-full', className)}>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-4 gap-4"
      >
        {avatarOptions.map((avatar) => (
          <motion.div
            key={avatar}
            variants={itemVariants}
            className="flex flex-col items-center gap-1"
          >
            <AvatarComponent
              avatar={avatar}
              size="lg"
              isSelected={selectedAvatar === avatar}
              onClick={() => onSelect(avatar)}
              animated
            />
            <span
              className={cn(
                'text-xs font-medium transition-colors',
                selectedAvatar === avatar ? 'text-primary-600' : 'text-neutral-500'
              )}
            >
              {AVATAR_CONFIGS[avatar].name}
            </span>
          </motion.div>
        ))}
      </motion.div>

      {selectedAvatar && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 text-center"
        >
          <p className="text-neutral-600">
            You'll appear as a <span className="font-semibold text-primary-600">{AVATAR_CONFIGS[selectedAvatar].name}</span> on the community map
          </p>
        </motion.div>
      )}
    </div>
  );
}
