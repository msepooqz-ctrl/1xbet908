import React from 'react';
import { ArrowDownToLine, ArrowUpFromLine, Gamepad2, Settings } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppRoute } from '../types';

const NAV_ITEMS: { route: AppRoute; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
  { route: '/', label: 'الرئيسية', icon: Gamepad2 },
  { route: '/deposit', label: 'إيداع', icon: ArrowDownToLine },
  { route: '/withdraw', label: 'سحب', icon: ArrowUpFromLine },
  { route: '/settings', label: 'الإعدادات', icon: Settings }
];

export const BottomNav: React.FC = () => {
  const { route, navigate } = useApp();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card md:hidden"
      style={{ paddingBottom: 'var(--sb-nav-inset, 0px)' }}
      aria-label="التنقل الرئيسي"
    >
      <div className="mx-auto flex max-w-2xl items-stretch">
        {NAV_ITEMS.map(({ route: itemRoute, label, icon: Icon }) => {
          const active = route === itemRoute;
          return (
            <button
              key={itemRoute}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => navigate(itemRoute)}
              className={`flex min-w-0 flex-1 flex-col items-center gap-1 px-1 pb-2.5 pt-2.5 text-[11px] font-bold transition-colors cursor-pointer ${
                active ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className="h-6 w-6 shrink-0" strokeWidth={active ? 2.5 : 2} />
              <span className="whitespace-nowrap leading-tight">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
