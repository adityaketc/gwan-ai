import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Check, Crown, Gift, Zap, Target, Users } from 'lucide-react';
import { Button } from '../ui';
import confetti from 'canvas-confetti';

interface PaywallModalProps {
  onPaymentComplete: () => void;
}

export default function PaywallModal({ onPaymentComplete }: PaywallModalProps) {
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

  const features = [
    { icon: Target, text: 'AI-Powered Goal Setting' },
    { icon: Zap, text: 'Personalized Daily Plans' },
    { icon: Users, text: 'Join Goal-Focused Cohorts' },
    { icon: Sparkles, text: 'AI Coach Guidance' },
  ];

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-primary-50 to-white z-50 flex flex-col">
      {/* Header */}
      <div className="pt-12 pb-6 px-6 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="w-20 h-20 bg-gradient-to-br from-primary-400 to-primary-600 rounded-3xl mx-auto mb-4 flex items-center justify-center shadow-lg"
        >
          <Crown className="w-10 h-10 text-white" />
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-2xl font-bold text-neutral-900 mb-2"
        >
          Unlock Resolv Premium
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-neutral-600"
        >
          Start your transformation journey today
        </motion.p>
      </div>

      {/* Features */}
      <div className="flex-1 px-6 overflow-y-auto">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="space-y-3 mb-6"
        >
          {features.map((feature, index) => (
            <motion.div
              key={feature.text}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              className="flex items-center gap-3 bg-white rounded-xl p-4 shadow-sm border border-neutral-100"
            >
              <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                <feature.icon className="w-5 h-5 text-primary-600" />
              </div>
              <span className="font-medium text-neutral-800">{feature.text}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* Pricing Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl p-6 text-white mb-6 relative overflow-hidden"
        >
          {/* Discount Badge */}
          <div className="absolute top-3 right-3 bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
            <Gift className="w-3 h-3" />
            50% OFF
          </div>
          
          <p className="text-primary-100 text-sm mb-1">New Year Special</p>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-4xl font-bold">₹100</span>
            <span className="text-primary-200 line-through text-lg">₹200</span>
          </div>
          <p className="text-primary-100 text-sm">Lifetime access • One-time payment</p>
          
          {/* Decorative elements */}
          <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/10 rounded-full" />
          <div className="absolute -top-6 -left-6 w-20 h-20 bg-white/5 rounded-full" />
        </motion.div>
      </div>

      {/* Payment Button */}
      <div className="p-6 bg-white border-t border-neutral-100">
        <AnimatePresence mode="wait">
          {isComplete ? (
            <motion.div
              key="complete"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex flex-col items-center py-4"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200 }}
                className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-3"
              >
                <Check className="w-8 h-8 text-green-600" />
              </motion.div>
              <h3 className="text-lg font-bold text-neutral-900">Payment Successful!</h3>
              <p className="text-neutral-600 text-sm">Welcome to Resolv Premium</p>
            </motion.div>
          ) : (
            <motion.div key="button">
              <Button
                onClick={handlePayment}
                disabled={isProcessing}
                size="lg"
                className="w-full py-4 text-lg font-semibold"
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
    </div>
  );
}
