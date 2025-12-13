import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Map, MessageSquare, Heart, Loader2, MapPin, TrendingUp, Plus } from 'lucide-react';
import { Button, Card } from '../components/ui';
import LocationPrompt from '../components/cohort/LocationPrompt';
import CreatePostModal from '../components/cohort/CreatePostModal';
import CohortMap from '../components/cohort/CohortMap';
import { cohortAPI } from '../services/api';
import { useUserStore } from '../stores/userStore';

type ViewMode = 'feed' | 'map';

interface Post {
  post_id: string;
  user_id: string;
  user_name: string;
  content: string;
  image_url?: string;
  post_type: string;
  likes: string[];
  comments: any[];
  created_at: string;
}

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
  const [viewMode, setViewMode] = useState<ViewMode>('feed');
  const [showLocationPrompt, setShowLocationPrompt] = useState(false);
  const [isLocationLoading, setIsLocationLoading] = useState(false);
  const [hasLocation, setHasLocation] = useState(false);
  const [cohort, setCohort] = useState<Cohort | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMatching, setIsMatching] = useState(false);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | undefined>();
  const user = useUserStore((state) => state.user);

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
        // Load posts
        const postsResponse = await cohortAPI.getCohortPosts(response.cohort.cohort_id);
        setPosts(postsResponse.posts);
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
          // Save user location for map
          setUserLocation({
            lat: position.coords.latitude,
            lon: position.coords.longitude
          });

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
        // Load posts
        const postsResponse = await cohortAPI.getCohortPosts(response.cohort.cohort_id);
        setPosts(postsResponse.posts);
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
    // TODO: Show waiting list or alternative view
  };

  const handleLikePost = async (postId: string) => {
    try {
      await cohortAPI.likePost(postId);
      // Update local state
      setPosts(posts.map(post => {
        if (post.post_id === postId) {
          const isLiked = post.likes.includes(user?.user_id || '');
          return {
            ...post,
            likes: isLiked
              ? post.likes.filter(id => id !== user?.user_id)
              : [...post.likes, user?.user_id || '']
          };
        }
        return post;
      }));
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const handleCreatePost = async (content: string, imageUrl?: string, postType?: string) => {
    if (!cohort) return;

    try {
      const newPost = await cohortAPI.createPost(cohort.cohort_id, content, imageUrl, postType);
      // Add new post to the top of the feed
      setPosts([newPost, ...posts]);
    } catch (error) {
      console.error('Error creating post:', error);
      throw error;
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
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

  // Show no cohort state
  if (!cohort) {
    return (
      <div className="min-h-screen bg-app-primary flex flex-col items-center justify-center p-4">
        <div className="text-center max-w-md">
          <Users className="w-16 h-16 text-neutral-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-neutral-900 mb-2">No Cohort Yet</h2>
          <p className="text-neutral-600 mb-6">
            We're looking for habit buddies in your area. You'll be notified when we find a match!
          </p>
          <Button onClick={matchToCohort}>
            Try Matching Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-app-primary">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-xl font-bold text-neutral-900">{cohort.name}</h1>
              <p className="text-sm text-neutral-600">
                {cohort.member_count} members • {cohort.locality}
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <TrendingUp className="w-4 h-4 text-green-500" />
              <span className="font-medium text-neutral-900">{cohort.health_score}% active</span>
            </div>
          </div>

          {/* View Toggle */}
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode('feed')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                viewMode === 'feed'
                  ? 'bg-primary-500 text-white'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
              }`}
            >
              <MessageSquare className="w-4 h-4 inline mr-2" />
              Feed
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                viewMode === 'map'
                  ? 'bg-primary-500 text-white'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
              }`}
            >
              <Map className="w-4 h-4 inline mr-2" />
              Map
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        {viewMode === 'feed' && (
          <motion.div
            key="feed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="max-w-3xl mx-auto p-4 space-y-4"
          >
            {/* Create Post Button */}
            <Card className="p-4">
              <button
                onClick={() => setShowCreatePost(true)}
                className="w-full flex items-center gap-3 p-3 rounded-xl bg-neutral-50 hover:bg-neutral-100 transition-colors text-left"
              >
                <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-lg">🏃</span>
                </div>
                <span className="text-neutral-500">Share your progress...</span>
                <Plus className="w-5 h-5 text-primary-500 ml-auto" />
              </button>
            </Card>

            {posts.length === 0 ? (
              <Card className="p-8 text-center">
                <MessageSquare className="w-12 h-12 text-neutral-400 mx-auto mb-3" />
                <h3 className="font-semibold text-neutral-900 mb-2">No posts yet</h3>
                <p className="text-neutral-600 text-sm mb-4">
                  Be the first to share your progress!
                </p>
                <Button onClick={() => setShowCreatePost(true)} size="sm">
                  Create First Post
                </Button>
              </Card>
            ) : (
              posts.map((post) => {
                const postTypeConfig = {
                  checkin: { bg: 'bg-green-50', text: 'text-green-700', label: '✓ Check-in' },
                  milestone: { bg: 'bg-orange-50', text: 'text-orange-700', label: '🏆 Milestone' },
                  text: { bg: 'bg-blue-50', text: 'text-blue-700', label: '💭 Update' },
                };
                const config = postTypeConfig[post.post_type as keyof typeof postTypeConfig] || postTypeConfig.text;

                return (
                  <Card key={post.post_id} className="p-4">
                    {/* Post Header */}
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                        <span className="text-lg">🏃</span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-neutral-900">{post.user_name}</h4>
                          <span className={`px-2 py-0.5 rounded-full text-xs ${config.bg} ${config.text}`}>
                            {config.label}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-500">{formatTimeAgo(post.created_at)}</p>
                      </div>
                    </div>

                    {/* Post Content */}
                    <p className="text-neutral-800 mb-3">{post.content}</p>

                    {/* Post Actions */}
                    <div className="flex items-center gap-4 pt-3 border-t">
                      <button
                        onClick={() => handleLikePost(post.post_id)}
                        className="flex items-center gap-2 text-sm text-neutral-600 hover:text-red-500 transition-colors"
                      >
                        <Heart
                          className={`w-5 h-5 ${
                            post.likes.includes(user?.user_id || '')
                              ? 'fill-red-500 text-red-500'
                              : ''
                          }`}
                        />
                        <span>{post.likes.length}</span>
                      </button>
                    </div>
                  </Card>
                );
              })
            )}
          </motion.div>
        )}

        {viewMode === 'map' && (
          <motion.div
            key="map"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-[calc(100vh-180px)] p-4"
          >
            <div className="h-full w-full max-w-3xl mx-auto">
              <CohortMap
                members={cohort.members}
                centerLat={cohort.center_lat}
                centerLon={cohort.center_lon}
                userLocation={userLocation}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create Post Modal */}
      <CreatePostModal
        isOpen={showCreatePost}
        onClose={() => setShowCreatePost(false)}
        onSubmit={handleCreatePost}
        userName={user?.name || 'You'}
      />
    </div>
  );
}
