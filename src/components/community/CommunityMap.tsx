import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import type { CommunityUser, UserCommunityProfile } from '../../types';
import { AVATAR_CONFIGS } from './avatars';
import { cn } from '../../utils/cn';

// Fix for default marker icons in Leaflet with bundlers
import 'leaflet/dist/leaflet.css';

interface CommunityMapProps {
  users: CommunityUser[];
  userProfile: UserCommunityProfile | null;
  userLocation: { lat: number; lng: number } | null;
  onUserClick: (userId: string) => void;
  className?: string;
}

// Custom marker icon creator
function createAvatarIcon(emoji: string, streak: number, isCurrentUser: boolean = false) {
  const size = Math.min(48 + Math.floor(streak / 10) * 2, 64); // Scale with streak
  const badgeSize = size * 0.4;

  const html = `
    <div style="
      position: relative;
      width: ${size}px;
      height: ${size}px;
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <div style="
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        background: ${isCurrentUser ? '#F97316' : 'white'};
        border: 3px solid ${isCurrentUser ? '#EA580C' : '#E5E5E5'};
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: ${size * 0.5}px;
      ">
        ${emoji}
      </div>
      <div style="
        position: absolute;
        top: -4px;
        right: -4px;
        min-width: ${badgeSize}px;
        height: ${badgeSize}px;
        border-radius: ${badgeSize}px;
        background: linear-gradient(135deg, #F97316 0%, #EA580C 100%);
        color: white;
        font-size: ${badgeSize * 0.6}px;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0 4px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.2);
      ">
        ${streak}
      </div>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'custom-avatar-marker',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

// Component to recenter map
function MapController({ center }: { center: [number, number] }) {
  const map = useMap();

  useEffect(() => {
    if (center[0] !== 0 && center[1] !== 0) {
      map.setView(center, 14);
    }
  }, [center, map]);

  return null;
}

export default function CommunityMap({
  users,
  userProfile,
  userLocation,
  onUserClick,
  className,
}: CommunityMapProps) {
  const center: [number, number] = useMemo(() => {
    if (userLocation) {
      return [userLocation.lat, userLocation.lng];
    }
    // Default to a central location if no user location
    return [40.7128, -74.0060]; // NYC as fallback
  }, [userLocation]);

  // Create markers for community users
  const userMarkers = useMemo(() => {
    return users.map((user) => {
      const config = AVATAR_CONFIGS[user.avatar];
      const icon = createAvatarIcon(config.emoji, user.currentStreak);

      return {
        user,
        icon,
        position: [user.location.lat, user.location.lng] as [number, number],
      };
    });
  }, [users]);

  // Current user marker
  const currentUserMarker = useMemo(() => {
    if (!userProfile || !userLocation) return null;

    const config = AVATAR_CONFIGS[userProfile.avatar];
    const icon = createAvatarIcon(config.emoji, 0, true);

    return {
      icon,
      position: [userLocation.lat, userLocation.lng] as [number, number],
    };
  }, [userProfile, userLocation]);

  return (
    <div className={cn('w-full h-full', className)}>
      <MapContainer
        center={center}
        zoom={14}
        className="w-full h-full"
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />

        <MapController center={center} />

        {/* Community user markers */}
        {userMarkers.map(({ user, icon, position }) => (
          <Marker
            key={user.id}
            position={position}
            icon={icon}
            eventHandlers={{
              click: () => onUserClick(user.id),
            }}
          />
        ))}

        {/* Current user marker */}
        {currentUserMarker && (
          <Marker
            position={currentUserMarker.position}
            icon={currentUserMarker.icon}
          >
            <Popup>
              <div className="text-center p-1">
                <p className="font-semibold">You are here</p>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>

      {/* Custom styles for markers */}
      <style>{`
        .custom-avatar-marker {
          background: transparent !important;
          border: none !important;
        }
        .leaflet-popup-content-wrapper {
          border-radius: 12px;
          padding: 0;
        }
        .leaflet-popup-content {
          margin: 8px 12px;
        }
        .leaflet-container {
          z-index: 1 !important;
        }
        .leaflet-pane {
          z-index: 1 !important;
        }
        .leaflet-top, .leaflet-bottom {
          z-index: 10 !important;
        }
      `}</style>
    </div>
  );
}
