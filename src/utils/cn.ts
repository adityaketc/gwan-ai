import { type ClassValue, clsx } from 'clsx';

// Simple clsx-like utility for combining class names
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
