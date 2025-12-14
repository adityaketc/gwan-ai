import { useState, useEffect, useRef } from 'react';
import { Play, Pause } from 'lucide-react';

interface AudioPlayerProps {
  audioUrl: string;
  duration?: number;
  isOwn: boolean;
}

export default function AudioPlayer({ audioUrl, duration = 0, isOwn }: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(duration);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Create audio element
    const audio = new Audio(audioUrl);
    audioRef.current = audio;

    // Handle metadata loaded
    audio.onloadedmetadata = () => {
      if (audio.duration && isFinite(audio.duration)) {
        setTotalDuration(audio.duration);
      }
    };

    // Handle time update
    audio.ontimeupdate = () => {
      setCurrentTime(audio.currentTime);
      if (audio.duration && isFinite(audio.duration)) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    };

    // Handle ended
    audio.onended = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      setProgress(0);
    };

    // Handle error
    audio.onerror = () => {
      console.error('Audio error:', audioUrl);
      setIsPlaying(false);
    };

    return () => {
      audio.pause();
      audio.src = '';
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    };
  }, [audioUrl]);

  const togglePlayPause = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    try {
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
      } else {
        await audio.play();
        setIsPlaying(true);
      }
    } catch (error) {
      console.error('Playback error:', error);
      setIsPlaying(false);
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !audio.duration) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const clickProgress = clickX / width;
    const newTime = clickProgress * audio.duration;
    
    audio.currentTime = newTime;
    setCurrentTime(newTime);
    setProgress(clickProgress * 100);
  };

  const formatTime = (seconds: number) => {
    if (!isFinite(seconds) || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const displayTime = isPlaying ? totalDuration - currentTime : totalDuration;

  return (
    <div className="flex items-center gap-3 min-w-[200px]">
      {/* Play/Pause Button */}
      <button
        onClick={togglePlayPause}
        className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${
          isOwn 
            ? 'bg-white/20 hover:bg-white/30' 
            : 'bg-primary-100 hover:bg-primary-200'
        }`}
      >
        {isPlaying ? (
          <Pause className={`w-5 h-5 ${isOwn ? 'text-white' : 'text-primary-600'}`} />
        ) : (
          <Play className={`w-5 h-5 ${isOwn ? 'text-white' : 'text-primary-600'}`} />
        )}
      </button>

      {/* Progress Section */}
      <div className="flex-1 min-w-0">
        {/* Progress Bar */}
        <div 
          className={`h-1.5 rounded-full cursor-pointer ${isOwn ? 'bg-white/30' : 'bg-neutral-200'}`}
          onClick={handleProgressClick}
        >
          <div 
            className={`h-1.5 rounded-full transition-all duration-100 ${isOwn ? 'bg-white' : 'bg-primary-500'}`}
            style={{ width: `${progress}%` }}
          />
        </div>
        
        {/* Time Display */}
        <div className="flex justify-between mt-1">
          <span className={`text-xs ${isOwn ? 'text-white/80' : 'text-neutral-500'}`}>
            {formatTime(currentTime)}
          </span>
          <span className={`text-xs ${isOwn ? 'text-white/80' : 'text-neutral-500'}`}>
            {formatTime(totalDuration)}
          </span>
        </div>
      </div>
    </div>
  );
}
