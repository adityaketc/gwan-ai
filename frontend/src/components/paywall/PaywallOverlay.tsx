import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Check, Crown, Gift } from 'lucide-react';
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
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      {/* Minimal black shadow overlay */}
      <div 
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.15) 40%, rgba(0,0,0,0.4) 100%)'
        }}
      />
      
      {/* Bottom Sheet */}
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="relative bg-white rounded-t-3xl shadow-2xl"
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-2">
          <div className="w-10 h-1 bg-neutral-200 rounded-full" />
        </div>
        
        <div className="px-6 pb-8">
          {/* Tagline */}
          <p className="text-center text-sm text-neutral-600 mb-4 italic">
            "We don't do freemium. Gwan is for serious people with high intent."
          </p>
          
          {/* Header */}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-neutral-800 to-neutral-900 rounded-2xl flex items-center justify-center shadow-lg">
              <Crown className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-neutral-900">Unlock Gwan Premium</h2>
              <p className="text-sm text-neutral-500">Get full access to your journey</p>
            </div>
          </div>

          {/* Pricing Card - Dark theme */}
          <div className="bg-gradient-to-br from-neutral-800 to-neutral-900 rounded-2xl p-4 text-white mb-4 relative overflow-hidden">
            {/* Discount Badge */}
            <div className="absolute top-2 right-2 bg-yellow-400 text-yellow-900 px-2 py-0.5 rounded-full text-xs font-bold flex items-center gap-1">
              <Gift className="w-3 h-3" />
              50% OFF
            </div>
            
            <p className="text-neutral-400 text-xs mb-1">New Year Special</p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold">₹100</span>
              <span className="text-neutral-500 line-through text-sm">₹200</span>
              <span className="text-neutral-400 text-sm">/ month</span>
            </div>
            
            {/* Decorative elements */}
            <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-white/5 rounded-full" />
          </div>

          {/* Features - Compact */}
          <div className="flex flex-wrap gap-2 mb-5">
            {['AI Coach', 'Goal Tracking', 'Cohort Access', 'Daily Plans'].map((feature) => (
              <span 
                key={feature}
                className="bg-neutral-100 text-neutral-700 px-3 py-1 rounded-full text-xs font-medium"
              >
                {feature}
              </span>
            ))}
          </div>

          {/* Payment Button - Dark theme */}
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
                <p className="text-neutral-600 text-sm">Welcome to Gwan Premium</p>
              </motion.div>
            ) : (
              <motion.div key="button">
                <button
                  onClick={handlePayment}
                  disabled={isProcessing}
                  className="w-full py-4 text-base font-semibold bg-gradient-to-r from-neutral-800 to-neutral-900 text-white rounded-xl hover:from-neutral-900 hover:to-black transition-all disabled:opacity-70 flex items-center justify-center gap-2 shadow-lg"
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
                    <>
                      <Sparkles className="w-5 h-5" />
                      Pay ₹100 & Unlock
                    </>
                  )}
                </button>
                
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
