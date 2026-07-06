import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  LayoutDashboard, Car, Map, History, User, LogOut,
  Settings, ShieldAlert, FileText, Bell, Zap, Home, Square,
} from 'lucide-react';

export function Sidebar({ onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userLinks = [
    { to: '/dashboard', icon: Home, label: 'Dashboard' },
    { to: '/request-parking', icon: Zap, label: 'Book Spot' },
    { to: '/heatmap', icon: Map, label: 'Live Map' },
    { to: '/vehicles', icon: Car, label: 'My Vehicles' },
    { to: '/reservations', icon: FileText, label: 'Reservations' },
    { to: '/sessions', icon: History, label: 'Sessions' },
    { to: '/notifications', icon: Bell, label: 'Notifications' },
    { to: '/profile', icon: User, label: 'Profile' },
  ];

  const adminLinks = [
    { to: '/admin', icon: ShieldAlert, label: 'Operations Center' },
    { to: '/simulation', icon: Settings, label: 'Simulation' },
    { to: '/demo', icon: LayoutDashboard, label: 'Demo Overview' },
    { to: '/heatmap', icon: Map, label: 'Live Map' },
    { to: '/notifications', icon: Bell, label: 'Alerts' },
  ];

  const links = (user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN') ? adminLinks : userLinks;
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <div className="w-64 h-full flex flex-col overflow-hidden bg-[#0b1220] text-white">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center brand-gradient">
            <Square size={15} className="text-white fill-white/90" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight">
            <span className="text-primary-400">Park</span>
            <span className="text-white">Flow</span>
          </span>
        </div>
      </div>

      {/* User Profile */}
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.06]">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0 brand-gradient">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.name || 'User'}</p>
            <p className="text-xs text-white/50 truncate capitalize">{user?.role?.toLowerCase().replace('_', ' ')}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1" aria-label="Primary">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.to;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={onClose}
              className={`sidebar-link ${isActive ? 'active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={18} className="flex-shrink-0" />
              {link.label}
            </NavLink>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/60 hover:text-danger hover:bg-danger-soft transition-colors"
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </div>
  );
}
