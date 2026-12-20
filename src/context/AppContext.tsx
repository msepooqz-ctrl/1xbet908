import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppRoute,
  CrashRoundHistory,
  GameArtworkId,
  GameItem,
  NotificationItem,
  PaymentMethodId,
  PaymentRequest,
  ToastItem,
  TransactionRecord,
  TransactionType,
  UserProfile
} from '../types';

const STORAGE_KEY = 'xbet_demo_state_v1';

const VALID_ROUTES: AppRoute[] = [
  '/',
  '/apple',
  '/crash',
  '/auth',
  '/deposit',
  '/withdraw',
  '/wallet',
  '/notifications',
  '/settings'
];

interface PersistedState {
  isAuthenticated: boolean;
  hasAuthGate?: boolean;
  user: UserProfile;
  balance: number;
  favorites: GameArtworkId[];
  transactions: TransactionRecord[];
  paymentRequests: PaymentRequest[];
  notifications: NotificationItem[];
  crashHistory: CrashRoundHistory[];
  soundEnabled: boolean;
}

function nowTimeArabic(): string {
  return new Date().toLocaleTimeString('ar-EG', {
    hour: 'numeric',
    minute: '2-digit'
  });
}

function createId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function generateNumericId(): string {
  const base = Math.floor(1000000000 + Math.random() * 8999999999);
  return String(base);
}

export function generateRandomPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  let result = '';
  for (let i = 0; i < 12; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

const DEFAULT_STATE: PersistedState = {
  isAuthenticated: false,
  hasAuthGate: true,
  user: {
    id: '1508898773',
    name: 'لاعب',
    email: 'player@xbet.demo',
    currency: 'EGP',
    city: 'القاهرة',
    avatarId: 0,
    vipLevel: 'VIP 1',
    password: 'DemoUser2026',
    createdAt: new Date().toISOString()
  },
  balance: 1000,
  favorites: ['apple', 'crash'],
  transactions: [
    {
      id: 'tx_welcome_bonus',
      type: 'deposit',
      title: 'رصيد ترحيبي افتراضي',
      amount: 1000,
      status: 'completed',
      method: 'مكافأة تجريبية',
      createdAt: nowTimeArabic()
    }
  ],
  paymentRequests: [],
  notifications: [
    {
      id: 'notif_welcome',
      title: 'مرحباً بك في xBet',
      body: 'تم إنشاء حسابك التجريبي بنجاح مع رصيد افتراضي 1,000 ج.م. استمتع بتجربة الألعاب!',
      timeLabel: nowTimeArabic(),
      dateGroup: 'اليوم',
      read: false,
      type: 'welcome'
    }
  ],
  crashHistory: [
    { id: 1042, crashPoint: 2.34, timeLabel: '7:41 م' },
    { id: 1041, crashPoint: 1.18, timeLabel: '7:40 م' },
    { id: 1040, crashPoint: 5.82, timeLabel: '7:39 م' },
    { id: 1039, crashPoint: 1.67, timeLabel: '7:38 م' },
    { id: 1038, crashPoint: 11.45, timeLabel: '7:37 م' }
  ],
  soundEnabled: true
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      // Ensure existing pre-gate sessions open on the auth screen once without clearing user data
      isAuthenticated: parsed.hasAuthGate ? Boolean(parsed.isAuthenticated) : false,
      hasAuthGate: true,
      user: {
        ...DEFAULT_STATE.user,
        ...(parsed.user ?? {})
      },
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : DEFAULT_STATE.favorites,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : DEFAULT_STATE.transactions,
      paymentRequests: Array.isArray(parsed.paymentRequests) ? parsed.paymentRequests : [],
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : DEFAULT_STATE.notifications,
      crashHistory: Array.isArray(parsed.crashHistory) ? parsed.crashHistory : DEFAULT_STATE.crashHistory
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function parseRouteFromHash(): AppRoute {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  const clean = hash.split('?')[0] as AppRoute;
  return VALID_ROUTES.includes(clean) ? clean : '/';
}

interface AppContextValue {
  route: AppRoute;
  navigate: (to: AppRoute) => void;
  isAuthenticated: boolean;
  user: UserProfile;
  balance: number;
  favorites: GameArtworkId[];
  transactions: TransactionRecord[];
  paymentRequests: PaymentRequest[];
  notifications: NotificationItem[];
  unreadCount: number;
  crashHistory: CrashRoundHistory[];
  soundEnabled: boolean;
  toggleSound: () => void;
  activeMiniGame: GameItem | null;
  openMiniGame: (game: GameItem | null) => void;
  toggleFavorite: (id: GameArtworkId) => void;
  adjustBalance: (delta: number, tx?: Omit<TransactionRecord, 'id' | 'createdAt'>) => void;
  recordCrashRound: (round: Omit<CrashRoundHistory, 'id' | 'timeLabel'>) => void;
  submitDeposit: (methodId: PaymentMethodId, methodName: string, amount: number, walletRef: string) => void;
  submitWithdraw: (methodId: PaymentMethodId, methodName: string, amount: number, walletRef: string) => boolean;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  updateProfile: (
    patch: Partial<Pick<UserProfile, 'name' | 'middleName' | 'lastName' | 'email' | 'city' | 'avatarId' | 'avatarDataUrl'>>
  ) => void;
  updatePassword: (nextPassword: string) => void;
  registerOneClick: (currency: string, promoCode?: string) => { id: string; password: string };
  registerEmail: (email: string, password: string) => { id: string; password: string };
  completeAuth: () => void;
  loginWithIdOrEmail: (identifier: string, password: string) => boolean;
  loginWithGoogleDemo: () => void;
  logout: () => void;
  toasts: ToastItem[];
  pushToast: (title: string, description?: string, tone?: ToastItem['tone']) => void;
  dismissToast: (id: string) => void;
  copyText: (text: string, label?: string) => Promise<void>;
  formatEGP: (val: number) => string;
}

const AppContext = createContext<AppContextValue | null>(null);

export function formatEGP(val: number): string {
  const safe = Number.isFinite(val) ? Math.max(0, val) : 0;
  const hasDecimals = Math.abs(safe - Math.round(safe)) > 0.005;
  return `${safe.toLocaleString('en-US', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2
  })} ج.م`;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [route, setRoute] = useState<AppRoute>(() => parseRouteFromHash());
  const [activeMiniGame, setActiveMiniGame] = useState<GameItem | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseRouteFromHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, description?: string, tone: ToastItem['tone'] = 'info') => {
      const id = createId('toast');
      setToasts((prev) => [{ id, title, description, tone }, ...prev].slice(0, 3));
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  const navigate = useCallback((to: AppRoute) => {
    setActiveMiniGame(null);
    if (window.location.hash !== `#${to}`) {
      window.location.hash = to;
    }
    setRoute(to);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const copyText = useCallback(
    async (text: string, label = 'النسخ') => {
      try {
        await navigator.clipboard.writeText(text);
        pushToast(`تم ${label}`, text, 'success');
      } catch {
        pushToast('تم تحديد النص', text, 'info');
      }
    },
    [pushToast]
  );

  const toggleSound = useCallback(() => {
    setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const toggleFavorite = useCallback(
    (id: GameArtworkId) => {
      setState((prev) => {
        const exists = prev.favorites.includes(id);
        const favorites = exists
          ? prev.favorites.filter((item) => item !== id)
          : [...prev.favorites, id];
        pushToast(exists ? 'أُزيلت من المفضلة' : 'أُضيفت للمفضلة', undefined, 'info');
        return { ...prev, favorites };
      });
    },
    [pushToast]
  );

  const adjustBalance = useCallback(
    (delta: number, tx?: Omit<TransactionRecord, 'id' | 'createdAt'>) => {
      setState((prev) => {
        const nextBalance = Math.max(0, Number((prev.balance + delta).toFixed(2)));
        const nextTransactions = tx
          ? [
              {
                ...tx,
                id: createId('tx'),
                createdAt: nowTimeArabic()
              },
              ...prev.transactions
            ].slice(0, 80)
          : prev.transactions;
        return {
          ...prev,
          balance: nextBalance,
          transactions: nextTransactions
        };
      });
    },
    []
  );

  const recordCrashRound = useCallback(
    (round: Omit<CrashRoundHistory, 'id' | 'timeLabel'>) => {
      setState((prev) => {
        const nextId = (prev.crashHistory[0]?.id ?? 1042) + 1;
        const entry: CrashRoundHistory = {
          ...round,
          id: nextId,
          timeLabel: nowTimeArabic()
        };
        return {
          ...prev,
          crashHistory: [entry, ...prev.crashHistory].slice(0, 25)
        };
      });
    },
    []
  );

  const submitDeposit = useCallback(
    (methodId: PaymentMethodId, methodName: string, amount: number, walletRef: string) => {
      const cleanAmount = Math.round(amount * 100) / 100;
      const req: PaymentRequest = {
        id: createId('dep'),
        kind: 'deposit',
        methodId,
        methodName,
        amount: cleanAmount,
        walletRef,
        status: 'completed',
        createdAt: nowTimeArabic()
      };
      const tx: TransactionRecord = {
        id: createId('tx'),
        type: 'deposit' as TransactionType,
        title: `إيداع تجريبي عبر ${methodName}`,
        amount: cleanAmount,
        status: 'completed',
        method: methodName,
        createdAt: nowTimeArabic()
      };
      const notif: NotificationItem = {
        id: createId('notif'),
        title: 'تم شحن الرصيد الافتراضي',
        body: `تمت إضافة ${formatEGP(cleanAmount)} إلى محفظتك التجريبية عبر ${methodName}.`,
        timeLabel: nowTimeArabic(),
        dateGroup: 'اليوم',
        read: false,
        type: 'wallet'
      };
      setState((prev) => ({
        ...prev,
        balance: Number((prev.balance + cleanAmount).toFixed(2)),
        paymentRequests: [req, ...prev.paymentRequests],
        transactions: [tx, ...prev.transactions],
        notifications: [notif, ...prev.notifications]
      }));
      pushToast('تم الإيداع التجريبي بنجاح', `+${formatEGP(cleanAmount)}`, 'success');
    },
    [pushToast]
  );

  const submitWithdraw = useCallback(
    (methodId: PaymentMethodId, methodName: string, amount: number, walletRef: string): boolean => {
      const cleanAmount = Math.round(amount * 100) / 100;
      if (cleanAmount <= 0 || cleanAmount > state.balance) {
        pushToast('الرصيد غير كافٍ', `المتاح: ${formatEGP(state.balance)}`, 'error');
        return false;
      }
      const req: PaymentRequest = {
        id: createId('wd'),
        kind: 'withdraw',
        methodId,
        methodName,
        amount: cleanAmount,
        walletRef,
        status: 'completed',
        createdAt: nowTimeArabic()
      };
      const tx: TransactionRecord = {
        id: createId('tx'),
        type: 'withdraw',
        title: `سحب تجريبي عبر ${methodName}`,
        amount: cleanAmount,
        status: 'completed',
        method: methodName,
        createdAt: nowTimeArabic()
      };
      const notif: NotificationItem = {
        id: createId('notif'),
        title: 'تم تسجيل طلب السحب التجريبي',
        body: `تم خصم ${formatEGP(cleanAmount)} من رصيدك الافتراضي (${methodName}).`,
        timeLabel: nowTimeArabic(),
        dateGroup: 'اليوم',
        read: false,
        type: 'wallet'
      };
      setState((prev) => ({
        ...prev,
        balance: Math.max(0, Number((prev.balance - cleanAmount).toFixed(2))),
        paymentRequests: [req, ...prev.paymentRequests],
        transactions: [tx, ...prev.transactions],
        notifications: [notif, ...prev.notifications]
      }));
      pushToast('تم تنفيذ طلب السحب التجريبي', `-${formatEGP(cleanAmount)}`, 'success');
      return true;
    },
    [state.balance, pushToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true }))
    }));
    pushToast('تم تعليم جميع الإشعارات كمقروءة', undefined, 'success');
  }, [pushToast]);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
    }));
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<Pick<UserProfile, 'name' | 'middleName' | 'lastName' | 'email' | 'city' | 'avatarId' | 'avatarDataUrl'>>) => {
      setState((prev) => ({
        ...prev,
        user: { ...prev.user, ...patch }
      }));
      pushToast('تم تحديث الملف الشخصي', undefined, 'success');
    },
    [pushToast]
  );

  const updatePassword = useCallback(
    (nextPassword: string) => {
      setState((prev) => ({
        ...prev,
        user: { ...prev.user, password: nextPassword },
        notifications: [
          {
            id: createId('notif'),
            title: 'تم تغيير كلمة المرور',
            body: 'تم تحديث كلمة المرور لحسابك التجريبي بنجاح.',
            timeLabel: nowTimeArabic(),
            dateGroup: 'اليوم',
            read: false,
            type: 'security'
          },
          ...prev.notifications
        ]
      }));
      pushToast('تم تحديث كلمة المرور', undefined, 'success');
    },
    [pushToast]
  );

  const registerOneClick = useCallback((currency: string, promoCode?: string) => {
    const newId = generateNumericId();
    const newPassword = generateRandomPassword();
    const bonus = promoCode && promoCode.trim().length > 0 ? 1500 : 1000;
    const notif: NotificationItem = {
      id: createId('notif'),
      title: 'مرحباً بك في xBet',
      body:
        bonus > 1000
          ? `تم إنشاء حسابك بنجاح وتفعيل البروموكود التجريبي برصيد ${formatEGP(bonus)}!`
          : `تم إنشاء حسابك بنجاح برصيد افتراضي ${formatEGP(bonus)}. ابدأ اللعب الآن!`,
      timeLabel: nowTimeArabic(),
      dateGroup: 'اليوم',
      read: false,
      type: 'welcome'
    };
    setState((prev) => ({
      ...prev,
      // Keep unauthenticated until user taps "التالي" on the credentials sheet so AuthPage does not unmount
      isAuthenticated: false,
      hasAuthGate: true,
      balance: bonus,
      user: {
        id: newId,
        name: 'لاعب',
        email: `${newId}@xbet.demo`,
        currency,
        city: 'القاهرة',
        avatarId: 0,
        vipLevel: 'VIP 1',
        password: newPassword,
        createdAt: new Date().toISOString()
      },
      transactions: [
        {
          id: createId('tx'),
          type: 'deposit',
          title: bonus > 1000 ? 'رصيد ترحيبي + بروموكود' : 'رصيد ترحيبي افتراضي',
          amount: bonus,
          status: 'completed',
          method: 'مكافأة تجريبية',
          createdAt: nowTimeArabic()
        }
      ],
      notifications: [notif, ...prev.notifications]
    }));
    return { id: newId, password: newPassword };
  }, []);

  const completeAuth = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      hasAuthGate: true
    }));
    navigate('/');
  }, [navigate]);

  const registerEmail = useCallback((email: string, password: string) => {
    const newId = generateNumericId();
    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
      hasAuthGate: true,
      balance: Math.max(prev.balance, 1000),
      user: {
        ...prev.user,
        id: newId,
        email,
        name: email.split('@')[0] || 'لاعب',
        password,
        createdAt: new Date().toISOString()
      },
      notifications: [
        {
          id: createId('notif'),
          title: 'مرحباً بك في xBet',
          body: 'تم تسجيل حسابك التجريبي عبر البريد الإلكتروني بنجاح.',
          timeLabel: nowTimeArabic(),
          dateGroup: 'اليوم',
          read: false,
          type: 'welcome'
        },
        ...prev.notifications
      ]
    }));
    return { id: newId, password };
  }, []);

  const loginWithIdOrEmail = useCallback(
    (identifier: string, password: string): boolean => {
      if (!identifier.trim() || password.length < 4) {
        pushToast('يرجى إدخال بيانات صحيحة', 'كلمة المرور يجب ألا تقل عن 4 أحرف', 'error');
        return false;
      }
      setState((prev) => ({
        ...prev,
        isAuthenticated: true,
        hasAuthGate: true,
        user: {
          ...prev.user,
          email: identifier.includes('@') ? identifier.trim() : prev.user.email,
          id: /^\d+$/.test(identifier.trim()) ? identifier.trim() : prev.user.id
        }
      }));
      pushToast('تم تسجيل الدخول بنجاح', undefined, 'success');
      navigate('/');
      return true;
    },
    [navigate, pushToast]
  );

  const loginWithGoogleDemo = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      hasAuthGate: true,
      balance: prev.balance > 0 ? prev.balance : 1000
    }));
    pushToast('تم تسجيل الدخول التجريبي بنجاح', undefined, 'success');
    navigate('/');
  }, [navigate, pushToast]);

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
    pushToast('تم تسجيل الخروج', undefined, 'info');
    navigate('/auth');
  }, [navigate, pushToast]);

  const unreadCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      route,
      navigate,
      isAuthenticated: state.isAuthenticated,
      user: state.user,
      balance: state.balance,
      favorites: state.favorites,
      transactions: state.transactions,
      paymentRequests: state.paymentRequests,
      notifications: state.notifications,
      unreadCount,
      crashHistory: state.crashHistory,
      soundEnabled: state.soundEnabled,
      toggleSound,
      activeMiniGame,
      openMiniGame: setActiveMiniGame,
      toggleFavorite,
      adjustBalance,
      recordCrashRound,
      submitDeposit,
      submitWithdraw,
      markAllNotificationsRead,
      markNotificationRead,
      updateProfile,
      updatePassword,
      registerOneClick,
      registerEmail,
      completeAuth,
      loginWithIdOrEmail,
      loginWithGoogleDemo,
      logout,
      toasts,
      pushToast,
      dismissToast,
      copyText,
      formatEGP
    }),
    [
      route,
      navigate,
      state,
      unreadCount,
      toggleSound,
      activeMiniGame,
      toggleFavorite,
      adjustBalance,
      recordCrashRound,
      submitDeposit,
      submitWithdraw,
      markAllNotificationsRead,
      markNotificationRead,
      updateProfile,
      updatePassword,
      registerOneClick,
      registerEmail,
      completeAuth,
      loginWithIdOrEmail,
      loginWithGoogleDemo,
      logout,
      toasts,
      pushToast,
      dismissToast,
      copyText
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
