import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Check, Crown, Gift, Lock } from 'lucide-react';
import { Button } from '../ui';
import confetti from 'canvas-confetti';

interface PaywallOverlayProps {
  onPaymentComplete: () => void;
}

export default function PaywallOverlay({ onPaymentComplete }: PaywallOverlayProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  const handlePayment = async () => {
    setIsProcessing(true);
    
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Show success
    setIsComplete(true);
    
    // Trigger confetti
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
    
    // Wait a bit then close
    await new Promise(resolve => setTimeout(resolve, 2500));
    
    onPaymentComplete();
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end pointer-events-none">
      {/* Semi-transparent overlay - allows content to be seen */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent pointer-events-auto" />
      
      {/* Lock indicator at top */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute top-20 left-0 right-0 flex justify-center pointer-events-none"
      >
        <div className="bg-white/90 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg flex items-center gap-2">
          <Lock className="w-4 h-4 text-primary-600" />
          <span className="text-sm font-medium text-neutral-800">Premium Content</span>
        </div>
      </motion.div>
      
      {/* Bottom Sheet */}
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="relative bg-white rounded-t-3xl shadow-2xl pointer-events-auto"
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-2">
          <div className="w-10 h-1 bg-neutral-200 rounded-full" />
        </div>
        
        <div className="px-6 pb-8">
          {/* Header */}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Crown className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-neutral-900">Unlock Resolv Premium</h2>
              <p className="text-sm text-neutral-500">Get full access to your journey</p>
            </div>
          </div>

          {/* Pricing Card */}
          <div className="bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl p-4 text-white mb-4 relative overflow-hidden">
            {/* Discount Badge */}
            <div className="absolute top-2 right-2 bg-yellow-400 text-yellow-900 px-2 py-0.5 rounded-full text-xs font-bold flex items-center gap-1">
              <Gift className="w-3 h-3" />
              50% OFF
            </div>
            
            <p className="text-primary-100 text-xs mb-1">New Year Special</p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold">₹100</span>
              <span className="text-primary-200 line-through text-sm">₹200</span>
              <span className="text-primary-100 text-sm">/ month</span>
            </div>
            
            {/* Decorative elements */}
            <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-white/10 rounded-full" />
          </div>

          {/* Features - Compact */}
          <div className="flex flex-wrap gap-2 mb-5">
            {['AI Coach', 'Goal Tracking', 'Cohort Access', 'Daily Plans'].map((feature) => (
              <span 
                key={feature}
                className="bg-primary-50 text-primary-700 px-3 py-1 rounded-full text-xs font-medium"
              >
                {feature}
              </span>
            ))}
          </div>

          {/* Payment Button */}
          <AnimatePresence mode="wait">
            {isComplete ? (
              <motion.div
                key="complete"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex flex-col items-center py-3"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200 }}
                  className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mb-2"
                >
                  <Check className="w-7 h-7 text-green-600" />
                </motion.div>
                <h3 className="text-base font-bold text-neutral-900">Payment Successful!</h3>
                <p className="text-neutral-600 text-sm">Welcome to Premium</p>
              </motion.div>
            ) : (
              <motion.div key="button">
                <Button
                  onClick={handlePayment}
                  disabled={isProcessing}
                  size="lg"
                  className="w-full py-4 text-base font-semibold"
                >
                  {isProcessing ? (
                    <motion.div className="flex items-center gap-2">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                      />
                      Processing...
                    </motion.div>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5" />
                      Pay ₹100 & Unlock
                    </span>
                  )}
                </Button>
                
                <p className="text-center text-xs text-neutral-400 mt-3">
                  🔒 Secure payment • Cancel anytime
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
