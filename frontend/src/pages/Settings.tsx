import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, Clock, Palette, LogOut, Info, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, Button, Modal } from '../components/ui';
import { Gwan } from '../components/mascot';
import { useUserStore } from '../stores/userStore';
import { useGoalStore } from '../stores/goalStore';
import { useCheckinStore } from '../stores/checkinStore';
import { useChatStore } from '../stores/chatStore';
import { authAPI } from '../services/api';

export default function Settings() {
  const navigate = useNavigate();
  const user = useUserStore((state) => state.user);
  const setUser = useUserStore((state) => state.setUser);
  const updateSettings = useUserStore((state) => state.updateSettings);
  const resetUser = useUserStore((state) => state.reset);
  const resetGoals = useGoalStore((state) => state.reset);
  const resetCheckins = useCheckinStore((state) => state.reset);
  const resetChat = useChatStore((state) => state.reset);

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showStartFreshConfirm, setShowStartFreshConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleStartFresh = async () => {
    setIsLoading(true);
    try {
      await authAPI.restartOnboarding();
      // Reset local stores
      resetGoals();
      resetCheckins();
      resetChat();
      // Update user state
      if (user) {
        setUser({ ...user, onboardingComplete: false });
      }
      // Navigate to onboarding with restart parameter
      navigate('/onboarding?restart=true', { replace: true });
    } catch (error) {
      console.error('Failed to restart onboarding:', error);
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      // Call logout API
      await authAPI.logout();
    } catch (error) {
      console.error('Logout API error:', error);
    }
    // Reset all local stores
    resetUser();
    resetGoals();
    resetCheckins();
    resetChat();
    // Clear any stored tokens
    localStorage.removeItem('auth_token');
    // Redirect to login
    window.location.href = '/login';
  };

  const toneOptions = [
    { value: 'encouraging', label: 'Encouraging', desc: 'Extra supportive' },
    { value: 'balanced', label: 'Balanced', desc: 'Mix of support & honesty' },
    { value: 'direct', label: 'Direct', desc: 'Tell it like it is' },
  ] as const;

  return (
    <div className="min-h-screen bg-app-primary">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-4 bg-white border-b border-neutral-100">
        <Link
          to="/"
          className="p-2 -ml-2 rounded-full hover:bg-neutral-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-neutral-600" />
        </Link>
        <h1 className="text-xl font-display font-semibold text-neutral-900">
          Settings
        </h1>
      </header>

      <div className="px-5 py-6 space-y-6">
        {/* Profile */}
        <section>
          <h2 className="text-sm font-medium text-neutral-500 uppercase tracking-wide mb-3">
            Profile
          </h2>
          <Card className="p-4">
            <div className="flex items-center gap-4">
              <Gwan state="playful" size="sm" />
              <div>
                <p className="font-medium text-neutral-800">{user?.name}</p>
                <p className="text-sm text-neutral-500">
                  Member since{' '}
                  {user?.createdAt
                    ? new Date(user.createdAt).toLocaleDateString()
                    : 'today'}
                </p>
              </div>
            </div>
          </Card>
        </section>

        {/* Notifications */}
        <section>
          <h2 className="text-sm font-medium text-neutral-500 uppercase tracking-wide mb-3">
            Notifications
          </h2>
          <Card padding="none">
            <div className="flex items-center justify-between p-4 border-b border-neutral-100">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-neutral-400" />
                <div>
                  <p className="font-medium text-neutral-800">Daily Reminders</p>
                  <p className="text-sm text-neutral-500">Get reminded to check in</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={user?.settings.notificationsEnabled || false}
                  onChange={(e) =>
                    updateSettings({ notificationsEnabled: e.target.checked })
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
              </label>
            </div>
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-neutral-400" />
                <div>
                  <p className="font-medium text-neutral-800">Reminder Time</p>
                  <p className="text-sm text-neutral-500">
                    {user?.settings.reminderTime || '7:00 PM'}
                  </p>
                </div>
              </div>
              <select
                value={user?.settings.reminderTime || '19:00'}
                onChange={(e) => updateSettings({ reminderTime: e.target.value })}
                className="px-3 py-2 rounded-lg border border-neutral-200 bg-white text-sm"
              >
                <option value="06:00">6:00 AM</option>
                <option value="07:00">7:00 AM</option>
                <option value="08:00">8:00 AM</option>
                <option value="18:00">6:00 PM</option>
                <option value="19:00">7:00 PM</option>
                <option value="20:00">8:00 PM</option>
                <option value="21:00">9:00 PM</option>
              </select>
            </div>
          </Card>
        </section>

        {/* Gwan's Tone */}
        <section>
          <h2 className="text-sm font-medium text-neutral-500 uppercase tracking-wide mb-3">
            Gwan's Personality
          </h2>
          <Card padding="none">
            {toneOptions.map((option, index) => (
              <button
                key={option.value}
                onClick={() => updateSettings({ preferredTone: option.value })}
                className={`w-full flex items-center justify-between p-4 text-left ${
                  index < toneOptions.length - 1 ? 'border-b border-neutral-100' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <Palette className="w-5 h-5 text-neutral-400" />
                  <div>
                    <p className="font-medium text-neutral-800">{option.label}</p>
                    <p className="text-sm text-neutral-500">{option.desc}</p>
                  </div>
                </div>
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    user?.settings.preferredTone === option.value
                      ? 'border-primary-500 bg-primary-500'
                      : 'border-neutral-300'
                  }`}
                >
                  {user?.settings.preferredTone === option.value && (
                    <div className="w-2 h-2 bg-white rounded-full" />
                  )}
                </div>
              </button>
            ))}
          </Card>
        </section>

        {/* Start Fresh */}
        <section>
          <h2 className="text-sm font-medium text-neutral-500 uppercase tracking-wide mb-3">
            Goals
          </h2>
          <Card className="p-4 border border-primary-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <RefreshCw className="w-5 h-5 text-primary-400" />
                <div>
                  <p className="font-medium text-neutral-800">Start Fresh</p>
                  <p className="text-sm text-neutral-500">
                    Re-do onboarding with new goals
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowStartFreshConfirm(true)}
                className="border-primary-300 text-primary-600 hover:bg-primary-50"
              >
                Start Over
              </Button>
            </div>
          </Card>
        </section>

        {/* About */}
        <section>
          <h2 className="text-sm font-medium text-neutral-500 uppercase tracking-wide mb-3">
            About
          </h2>
          <Card className="p-4">
            <div className="flex items-center gap-3 mb-3">
              <Info className="w-5 h-5 text-neutral-400" />
              <p className="font-medium text-neutral-800">Gwan</p>
            </div>
            <p className="text-sm text-neutral-500">
              Your AI accountability partner for building lasting habits.
              Version 1.0.0
            </p>
          </Card>
        </section>

        {/* Logout */}
        <section>
          <h2 className="text-sm font-medium text-neutral-500 uppercase tracking-wide mb-3">
            Account
          </h2>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <LogOut className="w-5 h-5 text-neutral-400" />
                <div>
                  <p className="font-medium text-neutral-800">Logout</p>
                  <p className="text-sm text-neutral-500">
                    Sign out of your account
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowLogoutConfirm(true)}
                className="border-neutral-300 text-neutral-600 hover:bg-neutral-50"
              >
                Logout
              </Button>
            </div>
          </Card>
        </section>
      </div>

      {/* Start Fresh Confirmation Modal */}
      <Modal
        isOpen={showStartFreshConfirm}
        onClose={() => setShowStartFreshConfirm(false)}
        title="Start Fresh?"
        size="sm"
      >
        <div className="p-6">
          <Gwan state="excited" size="sm" className="mx-auto mb-4" />
          <p className="text-center text-neutral-600 mb-2">
            This will clear your current goals and take you through onboarding again.
          </p>
          <p className="text-center text-sm text-neutral-500 mb-6">
            Perfect for setting new goals or changing direction!
          </p>
          <div className="flex gap-3">
            <Button
              variant="ghost"
              onClick={() => setShowStartFreshConfirm(false)}
              className="flex-1"
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleStartFresh}
              className="flex-1"
              disabled={isLoading}
            >
              {isLoading ? 'Starting...' : "Let's Go!"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Logout Confirmation Modal */}
      <Modal
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        title="How would you like to logout?"
        size="sm"
      >
        <div className="p-6">
          <Gwan state="playful" size="sm" className="mx-auto mb-4" />
          <p className="text-center text-neutral-600 mb-6">
            Choose how you want to proceed
          </p>
          
          <div className="space-y-3">
            {/* Just Logout */}
            <button
              onClick={handleLogout}
              disabled={isLoading}
              className="w-full p-4 rounded-xl border-2 border-neutral-200 hover:border-primary-300 hover:bg-primary-50 transition-all text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <LogOut className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-semibold text-neutral-900">Just Logout</p>
                  <p className="text-sm text-neutral-600">
                    Keep all your progress and data
                  </p>
                </div>
              </div>
            </button>

            {/* Logout & Clear Data */}
            <button
              onClick={async () => {
                await handleStartFresh();
                await handleLogout();
              }}
              disabled={isLoading}
              className="w-full p-4 rounded-xl border-2 border-neutral-200 hover:border-red-300 hover:bg-red-50 transition-all text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                  <RefreshCw className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="font-semibold text-neutral-900">Logout & Clear Data</p>
                  <p className="text-sm text-neutral-600">
                    Remove all your goals and progress
                  </p>
                </div>
              </div>
            </button>
          </div>

          <button
            onClick={() => setShowLogoutConfirm(false)}
            disabled={isLoading}
            className="w-full mt-4 py-2 text-neutral-600 hover:text-neutral-900 text-sm"
          >
            Cancel
          </button>
        </div>
      </Modal>
    </div>
  );
}
