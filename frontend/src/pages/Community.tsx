import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Navigation, RefreshCw, Users, Globe } from 'lucide-react';
import {
  CommunityMap,
  UserProfileSheet,
  CommunityStats,
  LocationPermissionPrompt,
} from '../components/community';
import { useCommunityStore } from '../stores/communityStore';

export default function Community() {
  const {
    communityUsers,
    userProfile,
    locationPermission,
    selectedUserId,
    generateMockUsers,
    selectUser,
    setLocationPermission,
    setUserProfile,
    cheerPost,
  } = useCommunityStore();

  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showLocationPrompt, setShowLocationPrompt] = useState(false);
  const [showCohortOnly, setShowCohortOnly] = useState(false);

  // Request location permission
  const requestLocation = useCallback(() => {
    setIsLoading(true);

    if (!navigator.geolocation) {
      setLocationPermission('denied');
      setIsLoading(false);
      // Use default location
      const defaultLocation = { lat: 40.7128, lng: -74.0060 };
      setUserLocation(defaultLocation);
      generateMockUsers(defaultLocation.lat, defaultLocation.lng);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setUserLocation(location);
        setLocationPermission('granted');

        // Set default avatar if not set
        if (!userProfile) {
          setUserProfile({
            avatar: 'fox',
            shareLocation: true,
            location,
            isVisible: true,
          });
        }

        // Generate mock users around the user
        generateMockUsers(location.lat, location.lng);
        setIsLoading(false);
      },
      (error) => {
        console.error('Location error:', error);
        setLocationPermission('denied');
        // Use default location
        const defaultLocation = { lat: 40.7128, lng: -74.0060 };
        setUserLocation(defaultLocation);
        generateMockUsers(defaultLocation.lat, defaultLocation.lng);
        setIsLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5 minutes
      }
    );
  }, [generateMockUsers, setLocationPermission, setUserProfile, userProfile]);

  // Check location on mount
  useEffect(() => {
    if (locationPermission === 'pending') {
      setShowLocationPrompt(true);
    } else if (locationPermission === 'granted') {
      requestLocation();
    } else {
      // Denied - use default
      const defaultLocation = { lat: 40.7128, lng: -74.0060 };
      setUserLocation(defaultLocation);
      generateMockUsers(defaultLocation.lat, defaultLocation.lng);
      setIsLoading(false);
    }
  }, [locationPermission, requestLocation, generateMockUsers]);

  // Get selected user
  const selectedUser = selectedUserId
    ? communityUsers.find((u) => u.id === selectedUserId) || null
    : null;

  // Filter users based on cohort toggle
  // For demo, mark first 5 users as cohort members
  const displayedUsers = showCohortOnly 
    ? communityUsers.filter((u, index) => index < 5) 
    : communityUsers;

  // Handle location permission
  const handleEnableLocation = () => {
    setShowLocationPrompt(false);
    requestLocation();
  };

  const handleSkipLocation = () => {
    setShowLocationPrompt(false);
    setLocationPermission('denied');
    // Use default location
    const defaultLocation = { lat: 40.7128, lng: -74.0060 };
    setUserLocation(defaultLocation);
    generateMockUsers(defaultLocation.lat, defaultLocation.lng);
    setIsLoading(false);
  };

  // Center on user location
  const handleCenterOnUser = () => {
    if (locationPermission === 'granted') {
      requestLocation();
    } else {
      setShowLocationPrompt(true);
    }
  };

  // Refresh users
  const handleRefresh = () => {
    if (userLocation) {
      // Add some randomization to positions
      useCommunityStore.setState({ communityUsers: [] });
      generateMockUsers(userLocation.lat, userLocation.lng);
    }
  };

  return (
    <div className="h-screen w-full relative bg-neutral-100">
      {/* Location Permission Prompt */}
      <AnimatePresence>
        {showLocationPrompt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          >
            <LocationPermissionPrompt
              onEnable={handleEnableLocation}
              onSkip={handleSkipLocation}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading state */}
      {isLoading && !showLocationPrompt && (
        <div className="absolute inset-0 z-40 bg-white flex items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          >
            <RefreshCw className="w-8 h-8 text-primary-500" />
          </motion.div>
        </div>
      )}

      {/* Map */}
      {!isLoading && userLocation && (
        <CommunityMap
          users={displayedUsers}
          userProfile={userProfile}
          userLocation={userLocation}
          onUserClick={(userId) => selectUser(userId)}
          className="w-full h-full"
        />
      )}

      {/* Stats overlay */}
      {!isLoading && communityUsers.length > 0 && (
        <div className="absolute top-4 left-4 right-4 z-30">
          <CommunityStats users={communityUsers} />
        </div>
      )}

      {/* Filter Toggle */}
      <div className="absolute top-28 left-4 right-4 z-30">
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex gap-2 bg-white rounded-full p-1 shadow-lg max-w-xs"
        >
          <button
            onClick={() => setShowCohortOnly(false)}
            className={`flex-1 py-2 px-4 rounded-full font-medium text-sm transition-colors ${
              !showCohortOnly
                ? 'bg-primary-500 text-white'
                : 'text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            <Globe className="w-4 h-4 inline mr-1" />
            All Users
          </button>
          <button
            onClick={() => setShowCohortOnly(true)}
            className={`flex-1 py-2 px-4 rounded-full font-medium text-sm transition-colors ${
              showCohortOnly
                ? 'bg-primary-500 text-white'
                : 'text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            <Users className="w-4 h-4 inline mr-1" />
            My Cohort
          </button>
        </motion.div>
      </div>

      {/* Control buttons */}
      <div className="absolute bottom-24 right-4 z-30 flex flex-col gap-2">
        {/* Center on user */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleCenterOnUser}
          className="w-12 h-12 rounded-full bg-white shadow-lg flex items-center justify-center hover:bg-neutral-50 transition-colors"
        >
          <Navigation className="w-5 h-5 text-primary-600" />
        </motion.button>

        {/* Refresh */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleRefresh}
          className="w-12 h-12 rounded-full bg-white shadow-lg flex items-center justify-center hover:bg-neutral-50 transition-colors"
        >
          <RefreshCw className="w-5 h-5 text-neutral-600" />
        </motion.button>
      </div>

      {/* User Profile Sheet */}
      <UserProfileSheet
        user={selectedUser}
        isOpen={!!selectedUser}
        onClose={() => selectUser(null)}
        onCheerPost={(postId) => {
          if (selectedUserId) {
            cheerPost(selectedUserId, postId);
          }
        }}
      />
    </div>
  );
}
