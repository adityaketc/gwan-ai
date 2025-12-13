import { motion } from 'framer-motion';
import { Lightbulb, TrendingUp, AlertTriangle, Award } from 'lucide-react';
import { Card, Button } from '../ui';
import type { Pattern } from '../../types';

interface PatternCardProps {
  pattern: Pattern;
  onAcknowledge?: () => void;
  onAction?: () => void;
}

export default function PatternCard({
  pattern,
  onAcknowledge,
  onAction,
}: PatternCardProps) {
  const getIcon = () => {
    switch (pattern.type) {
      case 'success':
        return <TrendingUp className="w-5 h-5 text-green-500" />;
      case 'skip':
        return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      case 'mood':
        return <Award className="w-5 h-5 text-blue-500" />;
      default:
        return <Lightbulb className="w-5 h-5 text-primary-500" />;
    }
  };

  const getBgColor = () => {
    switch (pattern.type) {
      case 'success':
        return 'bg-green-50 border-green-100';
      case 'skip':
        return 'bg-amber-50 border-amber-100';
      case 'mood':
        return 'bg-blue-50 border-blue-100';
      default:
        return 'bg-primary-50 border-primary-100';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card className={`border ${getBgColor()}`}>
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 mt-0.5">{getIcon()}</div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-medium uppercase tracking-wide text-neutral-500">
                {pattern.type === 'success'
                  ? 'Pattern detected'
                  : pattern.type === 'skip'
                  ? 'Heads up'
                  : 'Insight'}
              </span>
              {pattern.confidence > 0.8 && (
                <span className="px-1.5 py-0.5 text-xs bg-white rounded text-neutral-400">
                  High confidence
                </span>
              )}
            </div>
            <p className="text-neutral-800 text-sm leading-relaxed">
              {pattern.description}
            </p>
            {pattern.suggestedAction && (
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" onClick={onAction}>
                  {pattern.suggestedAction}
                </Button>
                {!pattern.acknowledged && (
                  <Button size="sm" variant="ghost" onClick={onAcknowledge}>
                    Got it
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

// Sample patterns for demo
export const samplePatterns: Pattern[] = [
  {
    id: '1',
    userId: 'user1',
    type: 'skip',
    description:
      "You tend to skip gym on Thursdays. That's after your long meeting day, right?",
    confidence: 0.85,
    suggestedAction: 'Adjust Thursday plan',
    detectedAt: new Date(),
    acknowledged: false,
  },
  {
    id: '2',
    userId: 'user1',
    type: 'success',
    description:
      '2 more days until your longest reading streak ever!',
    confidence: 1,
    suggestedAction: 'View streak',
    detectedAt: new Date(),
    acknowledged: false,
  },
  {
    id: '3',
    userId: 'user1',
    type: 'mood',
    description:
      'You complete 80% more habits on days when you rate your mood as "Good" or higher.',
    confidence: 0.72,
    detectedAt: new Date(),
    acknowledged: true,
  },
];
