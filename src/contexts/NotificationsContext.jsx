import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import { AuthContext } from './AuthContext';
import { SocketContext } from './SocketContext';

const NotificationsContext = createContext({ unreadCount: 0, refresh: () => {} });

export function NotificationsProvider({ children }) {
  const { user } = useContext(AuthContext);
  const { socket } = useContext(SocketContext);
  const [unreadCount, setUnreadCount] = useState(0);

  const refresh = useCallback(async () => {
    if (!user?.id) {
      setUnreadCount(0);
      return;
    }
    try {
      const res = await api.get('/notifications');
      const list = Array.isArray(res.data?.data) ? res.data.data : [];
      setUnreadCount(list.filter((n) => n.deliveryStatus === 'DELIVERED').length);
    } catch {
      /* silent — badge is non-critical */
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (!socket) return;
    const onNew = () => setUnreadCount((c) => c + 1);
    socket.on('newNotification', onNew);
    return () => socket.off('newNotification', onNew);
  }, [socket]);

  return (
    <NotificationsContext.Provider value={{ unreadCount, refresh, setUnreadCount }}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationsContext);
}
