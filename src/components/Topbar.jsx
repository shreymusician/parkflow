import React from 'react';
import { Menu, Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useNotifications } from '../contexts/NotificationsContext';
import { ThemeToggle } from './ui/ThemeToggle';

export function Topbar({ onMenuClick }) {
  const { user } = useAuth();
  const { unreadCount } = useNotifications();
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  const hasUnread = unreadCount > 0;

  return (
    <header className="h-16 flex items-center justify-between px-4 md:px-6 sticky top-0 z-30 bg-surface/80 backdrop-blur-xl border-b border-border">
      {/* Left */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="p-2 -ml-1 rounded-lg text-muted-foreground hover:bg-surface-muted hover:text-foreground transition-colors md:hidden"
        >
          <Menu size={22} />
        </button>
        <Link to="/dashboard" className="md:hidden font-display font-bold text-lg">
          <span className="text-primary">Park</span>
          <span className="text-foreground">Flow</span>
        </Link>
      </div>

      {/* Right */}
      <div className="flex items-center gap-1">
        <ThemeToggle />

        <Link
          to="/notifications"
          aria-label={hasUnread ? `Notifications, ${unreadCount} unread` : 'Notifications'}
          className="relative p-2.5 rounded-lg text-muted-foreground hover:bg-surface-muted hover:text-foreground transition-colors"
        >
          <Bell size={20} />
          {hasUnread && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-danger text-danger-foreground text-[10px] font-bold border-2 border-surface">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>

        <Link to="/profile" className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-surface-muted transition-colors">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-primary-foreground font-bold text-xs brand-gradient">
            {initials}
          </div>
          <div className="hidden md:block leading-tight">
            <p className="text-sm font-semibold text-foreground">{user?.name?.split(' ')[0]}</p>
            <p className="text-[10px] text-muted-foreground capitalize">{user?.role?.toLowerCase().replace('_', ' ')}</p>
          </div>
        </Link>
      </div>
    </header>
  );
}
