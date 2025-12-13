import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in React Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface CohortMapProps {
  members: Array<{
    user_id: string;
    name: string;
    emoji: string;
    habit: string;
    streak: number;
  }>;
  centerLat: number;
  centerLon: number;
  userLocation?: { lat: number; lon: number };
}

export default function CohortMap({ members, centerLat, centerLon, userLocation }: CohortMapProps) {
  // Create custom icon for members
  const createMemberIcon = (emoji: string) => {
    return L.divIcon({
      html: `<div style="
        background: white;
        border-radius: 50%;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.15);
        border: 3px solid #FF6B35;
      ">${emoji}</div>`,
      className: 'custom-marker',
      iconSize: [40, 40],
      iconAnchor: [20, 20],
    });
  };

  // Create user icon
  const userIcon = L.divIcon({
    html: `<div style="
      background: #4F46E5;
      border-radius: 50%;
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      box-shadow: 0 4px 12px rgba(79, 70, 229, 0.4);
      border: 3px solid white;
    ">📍</div>`,
    className: 'custom-marker',
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  });

  // Generate random positions within 1km radius
  const getRandomPosition = (index: number) => {
    // Create a predictable but varied distribution
    const angle = (index * 137.5) % 360; // Golden angle for even distribution
    const distance = 0.003 + (Math.sin(index) * 0.004); // 300-700m radius
    
    const latOffset = distance * Math.cos(angle * Math.PI / 180);
    const lonOffset = distance * Math.sin(angle * Math.PI / 180);
    
    return {
      lat: centerLat + latOffset,
      lon: centerLon + lonOffset,
    };
  };

  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden">
      <MapContainer
        center={[centerLat, centerLon]}
        zoom={15}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* 1km radius circle */}
        <Circle
          center={[centerLat, centerLon]}
          radius={1000}
          pathOptions={{
            color: '#FF6B35',
            fillColor: '#FF6B35',
            fillOpacity: 0.1,
            weight: 2,
            dashArray: '5, 10',
          }}
        />

        {/* User location marker */}
        {userLocation && (
          <Marker
            position={[userLocation.lat, userLocation.lon]}
            icon={userIcon}
          >
            <Popup>
              <div className="text-center p-2">
                <p className="font-bold text-primary-600">You</p>
                <p className="text-xs text-neutral-600">Your location</p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Member markers */}
        {members.map((member, index) => {
          const position = getRandomPosition(index);
          return (
            <Marker
              key={member.user_id}
              position={[position.lat, position.lon]}
              icon={createMemberIcon(member.emoji)}
            >
              <Popup>
                <div className="p-2">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">{member.emoji}</span>
                    <div>
                      <p className="font-bold text-neutral-900">{member.name}</p>
                      <p className="text-xs text-neutral-600">
                        {member.habit.replace(/_/g, ' ')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t">
                    <span className="text-xs text-neutral-500">Current streak:</span>
                    <span className="text-sm font-bold text-primary-600">
                      {member.streak} days 🔥
                    </span>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Map Legend */}
      <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-3 z-[1000]">
        <p className="text-xs font-semibold text-neutral-900 mb-2">Map Legend</p>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-primary-500 rounded-full"></div>
            <span className="text-xs text-neutral-600">You</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-white border-2 border-primary-500 rounded-full"></div>
            <span className="text-xs text-neutral-600">Cohort members</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-primary-500 border-dashed rounded-full"></div>
            <span className="text-xs text-neutral-600">1km radius</span>
          </div>
        </div>
      </div>
    </div>
  );
}
