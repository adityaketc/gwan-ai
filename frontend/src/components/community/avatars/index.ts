import type { AnimalAvatar } from '../../../types';

// SVG paths for each animal avatar - designed to be simple and recognizable
// Each avatar is designed for a 64x64 viewBox

interface AvatarConfig {
  name: string;
  color: string;
  bgColor: string;
  emoji: string;
}

export const AVATAR_CONFIGS: Record<AnimalAvatar, AvatarConfig> = {
  fox: {
    name: 'Fox',
    color: '#F97316',
    bgColor: '#FFF7ED',
    emoji: '🦊',
  },
  owl: {
    name: 'Owl',
    color: '#8B5CF6',
    bgColor: '#F5F3FF',
    emoji: '🦉',
  },
  bear: {
    name: 'Bear',
    color: '#92400E',
    bgColor: '#FEF3C7',
    emoji: '🐻',
  },
  rabbit: {
    name: 'Rabbit',
    color: '#EC4899',
    bgColor: '#FCE7F3',
    emoji: '🐰',
  },
  deer: {
    name: 'Deer',
    color: '#B45309',
    bgColor: '#FEF9C3',
    emoji: '🦌',
  },
  wolf: {
    name: 'Wolf',
    color: '#6B7280',
    bgColor: '#F3F4F6',
    emoji: '🐺',
  },
  eagle: {
    name: 'Eagle',
    color: '#1D4ED8',
    bgColor: '#DBEAFE',
    emoji: '🦅',
  },
  turtle: {
    name: 'Turtle',
    color: '#059669',
    bgColor: '#D1FAE5',
    emoji: '🐢',
  },
};

// Simple avatar component that uses emoji in a styled circle
export { default as AnimalAvatar } from './AnimalAvatar';
