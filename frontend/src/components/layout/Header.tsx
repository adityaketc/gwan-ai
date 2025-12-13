import { Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { useUserStore } from '../../stores/userStore';

interface HeaderProps {
  showSettings?: boolean;
}

export default function Header({ showSettings = true }: HeaderProps) {
  const user = useUserStore((state) => state.user);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <header className="flex items-center justify-between px-5 py-4">
      <div>
        <h1 className="text-xl font-display font-semibold text-neutral-900">
          {getGreeting()}, {user?.name || 'Friend'}
        </h1>
        <p className="text-sm text-neutral-500">
          {format(new Date(), 'EEEE, MMMM d, yyyy')}
        </p>
      </div>
      {showSettings && (
        <Link
          to="/settings"
          className="p-2 rounded-full hover:bg-neutral-100 transition-colors"
          aria-label="Settings"
        >
          <Settings className="w-6 h-6 text-neutral-600" />
        </Link>
      )}
    </header>
  );
}
