import React from 'react';
import { Headphones } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SupportFab: React.FC = () => {
  const { route, navigate, supportUnreadCount } = useApp();

  if (route === '/support') return null;

  // Lift slightly higher on mobile game/deposit/home screens so BottomNav never overlaps
  const bottomClass =
    route === '/apple' || route === '/crash'
      ? 'bottom-4 left-3 md:bottom-5 md:left-5'
      : 'bottom-[76px] left-3 md:bottom-5 md:left-5';

  return (
    <button
      type="button"
      onClick={() => navigate('/support')}
      aria-label="الدعم الفني"
      dir="rtl"
      className={`fixed ${bottomClass} z-40 inline-flex cursor-pointer items-center gap-2 rounded-full bg-emerald-600 px-3.5 py-2.5 text-xs font-extrabold text-white shadow-lg ring-2 ring-white/80 transition hover:bg-emerald-500 active:scale-95`}
    >
      <Headphones className="h-4 w-4 shrink-0" />
      <span className="whitespace-nowrap">الدعم الفني</span>
      {supportUnreadCount > 0 && (
        <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-extrabold text-white tabular-nums">
          {supportUnreadCount > 9 ? '9+' : supportUnreadCount}
        </span>
      )}
    </button>
  );
};
