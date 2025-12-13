import type { ReactNode } from 'react';
import { Outlet } from 'react-router-dom';
import BottomNav from './BottomNav';
import { cn } from '../../utils/cn';

interface AppShellProps {
  children?: ReactNode;
  hideNav?: boolean;
  className?: string;
}

export default function AppShell({ children, hideNav = false, className }: AppShellProps) {
  return (
    <div className={cn('min-h-screen bg-app-primary', className)}>
      <main className={cn('pb-24', hideNav && 'pb-0')}>
        {children || <Outlet />}
      </main>
      {!hideNav && <BottomNav />}
    </div>
  );
}
