import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageCircle, Zap } from 'lucide-react';
import { Gwan, GwanSpeech } from '../components/mascot';
import { Button, Card } from '../components/ui';

export default function OnboardingChoice() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-app-primary flex flex-col items-center justify-center px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center text-center max-w-md"
      >
        <Gwan state="playful" size="xl" />
        
        <GwanSpeech
          message="Hey there! I'm Gwan, your accountability buddy. Let's get you set up! How would you like to do this?"
          className="mt-6 mb-8"
        />

        <div className="w-full space-y-4">
          {/* AI Conversational Option */}
          <Card 
            className="p-6 cursor-pointer hover:shadow-lg transition-all border-2 border-transparent hover:border-primary-300"
            onClick={() => navigate('/onboarding/ai')}
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                <MessageCircle className="w-6 h-6 text-primary-600" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-semibold text-lg text-neutral-900 mb-1">
                  Chat with Gwan
                </h3>
                <p className="text-sm text-neutral-600 mb-2">
                  Have a natural conversation to discover your perfect goal. I'll ask questions and help you figure out what really matters.
                </p>
                <span className="inline-block px-3 py-1 bg-primary-50 text-primary-700 text-xs font-medium rounded-full">
                  ✨ Personalized & Thoughtful
                </span>
              </div>
            </div>
          </Card>

          {/* Quick Setup Option */}
          <Card 
            className="p-6 cursor-pointer hover:shadow-lg transition-all border-2 border-transparent hover:border-secondary-300"
            onClick={() => navigate('/onboarding/quick')}
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-secondary-100 flex items-center justify-center flex-shrink-0">
                <Zap className="w-6 h-6 text-secondary-600" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-semibold text-lg text-neutral-900 mb-1">
                  Quick Setup
                </h3>
                <p className="text-sm text-neutral-600 mb-2">
                  Follow a simple step-by-step process. Pick from templates or create your own goal in just a few taps.
                </p>
                <span className="inline-block px-3 py-1 bg-secondary-50 text-secondary-700 text-xs font-medium rounded-full">
                  ⚡ Fast & Simple
                </span>
              </div>
            </div>
          </Card>
        </div>

        <p className="text-xs text-neutral-500 mt-6">
          Don't worry - you can always change your goal later!
        </p>
      </motion.div>
    </div>
  );
}
