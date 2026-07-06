import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Zap, Car, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export function BottomNav() {
  const { user } = useAuth();

  if (user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN') return null;

  const links = [
    { to: '/dashboard', icon: Home, label: 'Home' },
    { to: '/request-parking', icon: Zap, label: 'Book' },
    { to: '/vehicles', icon: Car, label: 'Vehicles' },
    { to: '/profile', icon: User, label: 'Profile' },
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 flex justify-around items-center h-16 z-40 bg-surface/90 backdrop-blur-xl border-t border-border pb-safe"
      aria-label="Primary"
    >
      {links.map((link) => {
        const Icon = link.icon;
        return (
          <NavLink
            key={link.to}
            to={link.to}
            className="flex flex-col items-center justify-center w-full h-full gap-0.5"
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={22}
                  className={isActive ? 'text-primary' : 'text-muted-foreground'}
                  strokeWidth={isActive ? 2.5 : 2}
                />
                <span className={`text-[10px] font-semibold ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
                  {link.label}
                </span>
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}
