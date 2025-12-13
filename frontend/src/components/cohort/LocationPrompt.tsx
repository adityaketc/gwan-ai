import { motion } from 'framer-motion';
import { MapPin, Loader2 } from 'lucide-react';
import { Button, Card } from '../ui';

interface LocationPromptProps {
  onEnable: () => void;
  onSkip: () => void;
  isLoading?: boolean;
}

export default function LocationPrompt({ onEnable, onSkip, isLoading = false }: LocationPromptProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="w-full max-w-md mx-auto"
    >
      <Card className="p-6 bg-white shadow-xl">
        {/* Icon */}
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center">
            <MapPin className="w-8 h-8 text-primary-600" />
          </div>
        </div>

        {/* Title */}
        <h2 className="text-2xl font-bold text-center text-neutral-900 mb-2">
          Join Your Local Cohort
        </h2>

        {/* Description */}
        <p className="text-neutral-600 text-center mb-6">
          Share your location to find habit buddies within 1km of you. We'll match you with people who share similar goals!
        </p>

        {/* Benefits */}
        <div className="space-y-2 mb-6">
          <div className="flex items-start gap-2">
            <span className="text-green-500">✓</span>
            <p className="text-sm text-neutral-700">Find accountability partners nearby</p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-green-500">✓</span>
            <p className="text-sm text-neutral-700">Meet up for group activities</p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-green-500">✓</span>
            <p className="text-sm text-neutral-700">Stay motivated with local support</p>
          </div>
        </div>

        {/* Buttons */}
        <div className="space-y-3">
          <Button
            onClick={onEnable}
            disabled={isLoading}
            className="w-full"
            size="lg"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin mr-2" />
                Getting location...
              </>
            ) : (
              <>
                <MapPin className="w-5 h-5 mr-2" />
                Share My Location
              </>
            )}
          </Button>

          <button
            onClick={onSkip}
            disabled={isLoading}
            className="w-full py-2 text-neutral-600 hover:text-neutral-900 text-sm"
          >
            Skip for now
          </button>
        </div>

        {/* Privacy note */}
        <p className="text-xs text-neutral-500 text-center mt-4">
          🔒 Your location is only used for matching and is never shared publicly
        </p>
      </Card>
    </motion.div>
  );
}
