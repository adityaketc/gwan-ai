import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Loader2, MapPin, Users, TrendingUp, Zap } from 'lucide-react';
import { Button, Card } from '../components/ui';
import LocationPrompt from '../components/cohort/LocationPrompt';
import GroupChat from '../components/cohort/GroupChat';
import AddMemberModal from '../components/cohort/AddMemberModal';
import { cohortAPI } from '../services/api';
import { useUserStore } from '../stores/userStore';

const ADMIN_EMAIL = 'adityak2920@gmail.com';
const TEST_COHORT_ID = 'cohort_test_bangalore';

interface Cohort {
  cohort_id: string;
  name: string;
  description: string;
  locality: string;
  members: any[];
  member_count: number;
  health_score: number;
  primary_habit: string;
}

export default function Cohort() {
  const [showLocationPrompt, setShowLocationPrompt] = useState(false);
  const [isLocationLoading, setIsLocationLoading] = useState(false);
  const [hasLocation, setHasLocation] = useState(false);
  const [cohort, setCohort] = useState<Cohort | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMatching, setIsMatching] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [isQuickJoining, setIsQuickJoining] = useState(false);
  const user = useUserStore((state) => state.user);

  const isAdmin = user?.email === ADMIN_EMAIL;

  useEffect(() => {
    checkLocationAndLoadCohort();
  }, []);

  const checkLocationAndLoadCohort = async () => {
    try {
      // Check if user has cohort
      const response = await cohortAPI.getMyCohort();
      
      if (response.cohort) {
        setCohort(response.cohort);
        setHasLocation(true);
      } else {
        // Show location prompt
        setShowLocationPrompt(true);
      }
    } catch (error) {
      console.error('Error loading cohort:', error);
      setShowLocationPrompt(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEnableLocation = async () => {
    setIsLocationLoading(true);

    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      setIsLocationLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          // Save location to backend
          await cohortAPI.updateLocation(
            position.coords.latitude,
            position.coords.longitude
          );

          setHasLocation(true);
          setShowLocationPrompt(false);
          
          // Try to match to cohort
          await matchToCohort();
        } catch (error) {
          console.error('Error saving location:', error);
          alert('Failed to save location. Please try again.');
        } finally {
          setIsLocationLoading(false);
        }
      },
      (error) => {
        console.error('Location error:', error);
        alert('Unable to get your location. Please enable location services.');
        setIsLocationLoading(false);
      }
    );
  };

  const matchToCohort = async () => {
    setIsMatching(true);
    try {
      const response = await cohortAPI.matchToCohort();
      
      if (response.matched) {
        setCohort(response.cohort);
      } else {
        // No cohort found - show waiting state
        alert(response.message);
      }
    } catch (error: any) {
      console.error('Matching error:', error);
      if (error.response?.data?.detail) {
        alert(error.response.data.detail);
      }
    } finally {
      setIsMatching(false);
    }
  };

  const handleSkipLocation = () => {
    setShowLocationPrompt(false);
  };

  const handleQuickJoin = async () => {
    setIsQuickJoining(true);
    try {
      const response = await cohortAPI.quickJoin(TEST_COHORT_ID);
      if (response.success) {
        setCohort(response.cohort);
        setHasLocation(true);
        setShowLocationPrompt(false);
      }
    } catch (error: any) {
      console.error('Quick join error:', error);
      alert(error.message || 'Failed to join cohort');
    } finally {
      setIsQuickJoining(false);
    }
  };

  const handleMemberAdded = () => {
    // Refresh cohort data
    checkLocationAndLoadCohort();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-app-primary flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  // Show location prompt
  if (showLocationPrompt) {
    return (
      <div className="min-h-screen bg-app-primary flex items-center justify-center p-4">
        <LocationPrompt
          onEnable={handleEnableLocation}
          onSkip={handleSkipLocation}
          isLoading={isLocationLoading}
        />
      </div>
    );
  }

  // Show matching state
  if (isMatching) {
    return (
      <div className="min-h-screen bg-app-primary flex flex-col items-center justify-center p-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary-500 mb-4" />
        <h2 className="text-xl font-bold text-neutral-900">Finding your cohort...</h2>
        <p className="text-neutral-600 mt-2">Matching you with nearby habit buddies</p>
      </div>
    );
  }

  // Show preview/demo state if no real cohort
  if (!cohort) {
    return (
      <div className="min-h-screen bg-app-primary">
        {/* Preview Banner */}
        <div className="bg-gradient-to-r from-orange-500 to-primary-500 text-white px-4 py-3 text-center">
          <p className="text-sm font-medium">
            👀 Preview Mode: Share your location to join a real cohort
          </p>
        </div>

        {/* Demo Content */}
        <div className="max-w-3xl mx-auto p-4">
          <Card className="p-6 bg-gradient-to-r from-primary-50 to-orange-50 border-2 border-primary-200">
            <div className="text-center">
              <Users className="w-12 h-12 text-primary-500 mx-auto mb-4" />
              <h3 className="font-bold text-lg text-neutral-900 mb-2">Join Your Habit Squad</h3>
              <p className="text-neutral-600 text-sm mb-4">
                Connect with people nearby who share your goals. Chat, share progress, and stay motivated together!
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button onClick={() => setShowLocationPrompt(true)} size="lg">
                  <MapPin className="w-5 h-5 mr-2" />
                  Find My Cohort
                </Button>
                
                {/* Admin Quick Join - for testing */}
                {isAdmin && (
                  <Button 
                    onClick={handleQuickJoin} 
                    size="lg" 
                    variant="secondary"
                    disabled={isQuickJoining}
                  >
                    {isQuickJoining ? (
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    ) : (
                      <Zap className="w-5 h-5 mr-2" />
                    )}
                    Quick Join Test Cohort
                  </Button>
                )}
              </div>
              
              {isAdmin && (
                <p className="text-xs text-primary-600 mt-3">
                  ⚡ Admin: Use Quick Join to instantly access the test cohort
                </p>
              )}
            </div>
          </Card>

          {/* Feature highlights */}
          <div className="mt-6 space-y-3">
            <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-neutral-100">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <span className="text-xl">💬</span>
              </div>
              <div>
                <h4 className="font-semibold text-neutral-900">Group Chat</h4>
                <p className="text-sm text-neutral-600">Chat with your cohort in real-time</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-neutral-100">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <span className="text-xl">📸</span>
              </div>
              <div>
                <h4 className="font-semibold text-neutral-900">Share Progress</h4>
                <p className="text-sm text-neutral-600">Send photos and voice notes</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-neutral-100">
              <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                <span className="text-xl">🎯</span>
              </div>
              <div>
                <h4 className="font-semibold text-neutral-900">Stay Accountable</h4>
                <p className="text-sm text-neutral-600">Celebrate wins and support each other</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Main cohort view with group chat
  return (
    <div className="fixed inset-0 bg-app-primary flex flex-col" style={{ bottom: '64px' }}>
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10 flex-shrink-0">
        <div className="max-w-3xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold text-neutral-900">{cohort.name}</h1>
              <p className="text-xs text-neutral-500">
                {cohort.member_count} members • {cohort.locality}
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <TrendingUp className="w-4 h-4 text-green-500" />
              <span className="font-medium text-neutral-900">{cohort.health_score}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Group Chat */}
      <div className="flex-1 overflow-hidden">
        <GroupChat
          cohortId={cohort.cohort_id}
          currentUserId={user?.user_id || ''}
          currentUserName={user?.name || 'You'}
          currentUserEmail={user?.email || ''}
          cohortName={cohort.name}
          onShowAddMember={() => setShowAddMember(true)}
        />
      </div>

      {/* Add Member Modal */}
      <AddMemberModal
        isOpen={showAddMember}
        onClose={() => setShowAddMember(false)}
        cohortId={cohort.cohort_id}
        cohortName={cohort.name}
        onMemberAdded={handleMemberAdded}
      />
    </div>
  );
}
