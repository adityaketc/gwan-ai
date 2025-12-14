import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, UserPlus, Loader2, Mail, CheckCircle } from 'lucide-react';
import { Button, Card } from '../ui';
import { cohortAPI } from '../../services/api';

interface AddMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  cohortId: string;
  cohortName: string;
  onMemberAdded?: () => void;
}

export default function AddMemberModal({ 
  isOpen, 
  onClose, 
  cohortId,
  cohortName,
  onMemberAdded 
}: AddMemberModalProps) {
  const [email, setEmail] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [addedName, setAddedName] = useState('');

  const handleSubmit = async () => {
    if (!email.trim()) {
      setError('Please enter an email address');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setIsAdding(true);
    setError('');

    try {
      const response = await cohortAPI.addMember(cohortId, email.toLowerCase().trim());
      setAddedName(response.member?.name || email);
      setSuccess(true);
      
      // Notify parent and close after delay
      setTimeout(() => {
        if (onMemberAdded) onMemberAdded();
        handleClose();
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Failed to add member. Please try again.');
    } finally {
      setIsAdding(false);
    }
  };

  const handleClose = () => {
    setEmail('');
    setError('');
    setSuccess(false);
    setAddedName('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
        onClick={handleClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md"
        >
          <Card className="p-6 bg-white">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                  <UserPlus className="w-5 h-5 text-primary-600" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-neutral-900">Add Member</h2>
                  <p className="text-xs text-neutral-500">{cohortName}</p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="p-2 hover:bg-neutral-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-neutral-600" />
              </button>
            </div>

            {success ? (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="py-8 text-center"
              >
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-neutral-900 mb-2">Member Added!</h3>
                <p className="text-sm text-neutral-600">
                  <span className="font-medium">{addedName}</span> has been added to the cohort.
                </p>
              </motion.div>
            ) : (
              <>
                {/* Description */}
                <p className="text-neutral-600 text-sm mb-4">
                  Enter the email address of the person you want to add to this cohort. They must already have an account.
                </p>

                {/* Email Input */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setError('');
                      }}
                      onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                      placeholder="user@example.com"
                      disabled={isAdding}
                      className="w-full pl-10 pr-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all disabled:bg-neutral-50 disabled:text-neutral-500"
                    />
                  </div>
                  
                  {/* Error Message */}
                  {error && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-red-500 text-sm mt-2"
                    >
                      {error}
                    </motion.p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  <Button
                    variant="ghost"
                    onClick={handleClose}
                    disabled={isAdding}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={isAdding || !email.trim()}
                    className="flex-1"
                  >
                    {isAdding ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Adding...
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4 mr-2" />
                        Add Member
                      </>
                    )}
                  </Button>
                </div>

                {/* Note */}
                <p className="text-xs text-neutral-400 text-center mt-4">
                  Only you (admin) can add members manually.
                </p>
              </>
            )}
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
