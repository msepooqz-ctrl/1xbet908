import React, { useEffect, useRef, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ToastHost } from './components/ToastHost';
import { MiniGameModal } from './components/MiniGameModal';
import { LoadingScreen } from './components/LoadingScreen';
import { HomePage } from './pages/HomePage';
import { AppleOfFortunePage } from './pages/AppleOfFortunePage';
import { CrashPage } from './pages/CrashPage';
import { AuthPage } from './pages/AuthPage';
import { WalletPage } from './pages/WalletPage';
import { DepositPage } from './pages/DepositPage';
import { WithdrawPage } from './pages/WithdrawPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { SettingsPage } from './pages/SettingsPage';

const AppRouter: React.FC = () => {
  const { route, isAuthenticated, settings } = useApp();
  const [bootPhase, setBootPhase] = useState<'verifying' | 'loading' | 'done'>('verifying');
  const [gameLoading, setGameLoading] = useState(false);
  const prevRouteRef = useRef(route);

  useEffect(() => {
    const t1 = window.setTimeout(() => setBootPhase('loading'), 650);
    const t2 = window.setTimeout(() => setBootPhase('done'), 1500);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    const prev = prevRouteRef.current;
    prevRouteRef.current = route;
    if (
      bootPhase === 'done' &&
      isAuthenticated &&
      prev !== route &&
      (route === '/apple' || route === '/crash')
    ) {
      setGameLoading(true);
      const timer = window.setTimeout(() => setGameLoading(false), 600);
      return () => window.clearTimeout(timer);
    }
  }, [route, bootPhase, isAuthenticated]);

  if (bootPhase === 'verifying') {
    return <LoadingScreen verifying />;
  }

  if (bootPhase === 'loading') {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return (
      <>
        <AuthPage />
        <ToastHost />
      </>
    );
  }

  if (gameLoading && (route === '/apple' || route === '/crash')) {
    return <LoadingScreen withHeader />;
  }

  const renderPage = () => {
    switch (route) {
      case '/apple':
        return <AppleOfFortunePage />;
      case '/crash':
        return <CrashPage />;
      case '/auth':
        return <AuthPage />;
      case '/wallet':
        return <WalletPage />;
      case '/deposit':
        return <DepositPage />;
      case '/withdraw':
        return <WithdrawPage />;
      case '/notifications':
        return <NotificationsPage />;
      case '/settings':
        return <SettingsPage />;
      case '/':
      default:
        return <HomePage />;
    }
  };

  return (
    <>
      {settings.maintenanceMode && (
        <div
          dir="rtl"
          className="bg-amber-500 px-3 py-2 text-center text-xs font-bold text-slate-950"
        >
          المنصة في وضع الصيانة المؤقت حالياً — اللعب متوقف حتى إشعار آخر
        </div>
      )}
      {!settings.maintenanceMode && settings.announcementText && (
        <div
          dir="rtl"
          className="bg-primary px-3 py-1.5 text-center text-xs font-bold text-primary-foreground"
        >
          {settings.announcementText}
        </div>
      )}
      {renderPage()}
      <MiniGameModal />
      <ToastHost />
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
