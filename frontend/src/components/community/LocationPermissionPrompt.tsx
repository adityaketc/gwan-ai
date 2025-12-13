import { motion } from 'framer-motion';
import { MapPin, Shield } from 'lucide-react';
import { Button } from '../ui';

interface LocationPermissionPromptProps {
  onEnable: () => void;
  onSkip: () => void;
}

export default function LocationPermissionPrompt({ onEnable, onSkip }: LocationPermissionPromptProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-2xl shadow-xl p-6 max-w-sm mx-auto"
    >
      {/* Icon */}
      <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center mx-auto mb-4">
        <MapPin className="w-8 h-8 text-primary-600" />
      </div>

      {/* Title */}
      <h3 className="text-xl font-display font-semibold text-neutral-900 text-center mb-2">
        Enable Location
      </h3>

      {/* Description */}
      <p className="text-neutral-600 text-center mb-4">
        See other people crushing their goals nearby and get motivated by your community!
      </p>

      {/* Privacy note */}
      <div className="flex items-start gap-2 p-3 bg-neutral-50 rounded-lg mb-6">
        <Shield className="w-5 h-5 text-neutral-500 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-neutral-600">
          Your exact location is never shared. We only show an approximate area to protect your privacy.
        </p>
      </div>

      {/* Buttons */}
      <div className="space-y-3">
        <Button variant="primary" className="w-full" onClick={onEnable}>
          Enable Location
        </Button>
        <Button variant="ghost" className="w-full" onClick={onSkip}>
          Maybe Later
        </Button>
      </div>
    </motion.div>
  );
}
