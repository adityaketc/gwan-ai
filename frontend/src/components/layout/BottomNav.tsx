import { NavLink } from 'react-router-dom';
import { Home, Users, Map } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

const navItems = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/cohort', icon: Users, label: 'Cohort' },
  { to: '/community', icon: Map, label: 'Community' },
];

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-100 safe-area-bottom z-40">
      <div className="flex items-center justify-around py-2 px-4">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center justify-center gap-1 py-2 px-6 rounded-xl transition-colors relative',
                isActive
                  ? 'text-primary-600'
                  : 'text-neutral-400 hover:text-neutral-600'
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute inset-0 bg-primary-50 rounded-xl"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <Icon className="w-6 h-6 relative z-10" />
                <span className="text-xs font-medium relative z-10">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
