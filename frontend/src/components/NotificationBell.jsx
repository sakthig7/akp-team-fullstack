import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { getMyNotifications, markAsRead, markAllAsRead } from '../services/notificationService';

const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const ref = useRef(null);

  const load = () => {
    getMyNotifications({ limit: 20 })
      .then(({ data }) => { setNotifications(data.data); setUnreadCount(data.unreadCount); })
      .catch(() => {});
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 20000); // poll every 20s for new alerts (live match, approvals)
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleOpen = () => setOpen((o) => !o);

  const handleItemClick = async (n) => {
    if (!n.isRead) {
      setNotifications((prev) => prev.map((x) => (x._id === n._id ? { ...x, isRead: true } : x)));
      setUnreadCount((c) => Math.max(0, c - 1));
      try { await markAsRead(n._id); } catch { /* ignore */ }
    }
  };

  const handleMarkAll = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    try { await markAllAsRead(); } catch { /* ignore */ }
  };

  return (
    <div className="relative" ref={ref}>
      <button onClick={handleOpen} className="relative rounded-full p-2 text-white hover:bg-white/10">
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-gold">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed right-4 top-16 z-50 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-neutral-800 bg-neutral-900 shadow-lg lg:absolute lg:right-0 lg:top-auto lg:mt-2 lg:w-80">
          <div className="flex items-center justify-between border-b border-neutral-800 px-4 py-2.5">
            <span className="font-display text-base text-gold">Notifications</span>
            {unreadCount > 0 && (
              <button onClick={handleMarkAll} className="text-xs text-neutral-500 hover:text-gold">Mark all read</button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="p-4 text-center text-sm text-neutral-500">No notifications yet.</p>
            ) : (
              notifications.map((n) => (
                <Link
                  key={n._id}
                  to={n.relatedMatch ? `/matches/${n.relatedMatch}` : '/profile'}
                  onClick={() => { handleItemClick(n); setOpen(false); }}
                  className={`block border-b border-neutral-800 px-4 py-3 text-sm last:border-0 hover:bg-neutral-800 ${!n.isRead ? 'bg-gold/5' : ''}`}
                >
                  <div className="flex items-start gap-2">
                    {!n.isRead && <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />}
                    <div>
                      <p className={`font-medium ${n.isRead ? 'text-neutral-300' : 'text-neutral-100'}`}>{n.title}</p>
                      <p className="mt-0.5 text-xs text-neutral-500">{n.message}</p>
                      <p className="mt-1 text-[11px] text-neutral-600">{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</p>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
