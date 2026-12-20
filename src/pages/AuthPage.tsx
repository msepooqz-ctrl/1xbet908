import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Eye,
  EyeOff,
  FileText,
  Mail,
  Share2,
  Shield,
  X,
  Zap
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Logo } from '../components/Logo';

type AuthView = 'choices' | 'oneclick' | 'email' | 'login';

export const AuthPage: React.FC = () => {
  const {
    registerOneClick,
    registerEmail,
    completeAuth,
    loginWithIdOrEmail,
    loginWithGoogleDemo,
    copyText,
    pushToast
  } = useApp();

  const [view, setView] = useState<AuthView>('choices');
  const [currency, setCurrency] = useState('EGP');
  const [promoCode, setPromoCode] = useState('');
  const [agreed, setAgreed] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [credsSheet, setCredsSheet] = useState<{ id: string; password: string } | null>(null);
  const [legalModal, setLegalModal] = useState<'terms' | 'privacy' | null>(null);
  const [creating, setCreating] = useState(false);

  const handleOneClickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed || creating) {
      if (!agreed) pushToast('يرجى الموافقة على الشروط والأحكام أولاً', undefined, 'error');
      return;
    }
    setCreating(true);
    window.setTimeout(() => {
      const creds = registerOneClick(currency, promoCode);
      setCreating(false);
      setCredsSheet(creds);
    }, 450);
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || password.length < 4) {
      pushToast('أدخل بريداً إلكترونياً وكلمة مرور صحيحة', undefined, 'error');
      return;
    }
    const creds = registerEmail(email.trim(), password);
    setCredsSheet(creds);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginWithIdOrEmail(identifier, password);
  };

  const handleShareCreds = async () => {
    if (!credsSheet) return;
    const text = `بيانات حساب xBet التجريبي:\nاسم المستخدم: ${credsSheet.id}\nكلمة المرور: ${credsSheet.password}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'بيانات حساب xBet', text });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    await copyText(text, 'نسخ البيانات للمشاركة');
  };

  return (
    <main className="auth-shell min-h-dvh flex flex-col justify-between pb-6" dir="rtl">
      <div className="mx-auto w-full max-w-lg">
        {view === 'oneclick' ? (
          <header className="relative bg-card px-14 py-4 text-center">
            <button
              type="button"
              onClick={() => setView('choices')}
              aria-label="رجوع"
              className="absolute start-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted/60 cursor-pointer"
            >
              <ArrowRight className="h-6 w-6" />
            </button>
            <h1 className="text-xl font-bold text-muted-foreground">التسجيل</h1>
            <p className="mt-0.5 text-xs text-muted-foreground">بنقرة واحدة</p>
          </header>
        ) : view === 'choices' ? (
          <>
            <div className="auth-art" aria-hidden="true">
              <img
                width={640}
                height={640}
                alt=""
                decoding="async"
                src="/assets/aistudio/C67jEQJJ_e763f21a.webp"
              />
            </div>
            <div className="auth-enter px-5 pb-4 pt-2">
              <div className="mb-3 flex">
                <Logo height={40} />
              </div>
              <h1 className="display text-4xl font-extrabold leading-tight text-foreground">التسجيل</h1>
            </div>
          </>
        ) : (
          <div className="relative mx-auto max-w-lg px-5 pt-4 pb-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setView('choices')}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-foreground shadow-sm cursor-pointer"
              aria-label="رجوع"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
            <Logo height={34} />
            <div className="w-10" />
          </div>
        )}

        <section className={`px-5 pb-8 ${view === 'oneclick' ? 'pt-4' : ''}`}>
          {view === 'choices' && (
            <div className="auth-step space-y-3">
              <button
                type="button"
                onClick={() => setView('oneclick')}
                className="auth-choice flex h-[72px] w-full items-center gap-4 rounded-3xl bg-card px-4 text-start text-base font-semibold text-muted-foreground cursor-pointer"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-background text-primary">
                  <Zap className="h-5 w-5" />
                </span>
                بنقرة واحدة
              </button>

              <button
                type="button"
                onClick={() => setView('email')}
                className="auth-choice flex h-[72px] w-full items-center gap-4 rounded-3xl bg-card px-4 text-start text-base font-semibold text-muted-foreground cursor-pointer"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-background text-primary">
                  <Mail className="h-5 w-5" />
                </span>
                عبر البريد الإلكتروني
              </button>

              <button
                type="button"
                onClick={loginWithGoogleDemo}
                className="auth-choice flex h-[72px] w-full items-center gap-4 rounded-3xl bg-card px-4 text-start text-base font-semibold text-muted-foreground cursor-pointer"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-background text-primary">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                    <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
                    <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
                  </svg>
                </span>
                عبر Google
              </button>

              <p className="pt-5 text-center text-sm text-muted-foreground">
                لديك حساب من قبل؟{' '}
                <button
                  type="button"
                  onClick={() => setView('login')}
                  className="ps-2 text-sm font-bold text-primary underline-offset-4 hover:underline cursor-pointer"
                >
                  تسجيل الدخول
                </button>
              </p>
              <p className="auth-enter mt-6 text-center text-[11px] text-muted-foreground">
                +18 · العب بمسؤولية
              </p>
            </div>
          )}

          {view === 'oneclick' && (
            <form onSubmit={handleOneClickSubmit} className="space-y-4">
              <div className="rounded-3xl bg-card p-5 space-y-4 shadow-[var(--shadow-card)]">
                <div>
                  <label className="block text-[11px] font-bold text-muted-foreground mb-1">
                    عملة *
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="h-10 w-full border-b border-border bg-transparent text-sm font-bold text-foreground outline-none focus:border-primary cursor-pointer"
                  >
                    <option value="EGP">(EGP) جنيه مصري</option>
                    <option value="USD">(USD) دولار أمريكي</option>
                    <option value="SAR">(SAR) ريال سعودي</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-muted-foreground mb-1">
                    بروموكود
                  </label>
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="أدخل البروموكود (اختياري)"
                    className="h-10 w-full border-b border-border bg-transparent text-sm font-semibold text-foreground outline-none focus:border-primary"
                  />
                  <p className="text-[11px] text-muted-foreground mt-1.5">
                    يمكنك ترك هذه الخانة فارغة وإكمال التسجيل
                  </p>
                </div>

                <div className="flex flex-col gap-2.5 pt-1 text-xs font-bold text-primary">
                  <button
                    type="button"
                    onClick={() => setLegalModal('terms')}
                    className="flex items-center gap-2 text-start hover:underline cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-muted-foreground" />
                    <span>الأحكام والشروط</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLegalModal('privacy')}
                    className="flex items-center gap-2 text-start hover:underline cursor-pointer"
                  >
                    <Shield className="w-4 h-4 text-muted-foreground" />
                    <span>سياسة الخصوصية</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setAgreed((v) => !v)}
                  className="flex items-start gap-2.5 text-start w-full pt-1 cursor-pointer"
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                      agreed
                        ? 'bg-primary border-primary text-white'
                        : 'border-muted-foreground/40 bg-transparent'
                    }`}
                  >
                    {agreed && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                  <span className="text-[11px] leading-relaxed text-foreground/85 font-medium">
                    إن عمري يتجاوز 18 عاماً وأؤكد أنني قرأت ووافقت على شروط والأحكام الشركة وسياسة الخصوصية
                  </span>
                </button>
              </div>

              <div
                dir="rtl"
                className="fixed inset-x-0 bottom-0 z-30 rounded-t-3xl bg-card px-5 pt-4 shadow-[0_-6px_24px_-12px_color-mix(in_oklab,var(--foreground)_25%,transparent)]"
                style={{ paddingBottom: 'calc(16px + env(safe-area-inset-bottom, 0px))' }}
              >
                <div className="mx-auto w-full max-w-lg">
                  <button
                    type="submit"
                    disabled={creating || !agreed}
                    className={`inline-flex h-[52px] w-full items-center justify-center rounded-2xl px-4 py-2 text-base font-bold text-success-foreground shadow transition-colors cursor-pointer ${
                      creating
                        ? 'bg-success/60 cursor-wait'
                        : 'bg-success hover:bg-success/90'
                    } disabled:opacity-50`}
                  >
                    {creating ? 'جاري الإنشاء...' : 'التسجيل'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {view === 'email' && (
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <h1 className="text-2xl font-black text-center text-foreground">
                التسجيل عبر البريد
              </h1>
              <div className="rounded-2xl bg-card border border-border p-4 space-y-4 shadow-[var(--shadow-card)]">
                <div>
                  <label className="block text-xs font-bold text-muted-foreground mb-1">
                    البريد الإلكتروني
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="auth-input"
                    dir="ltr"
                  />
                </div>
                <div className="relative">
                  <label className="block text-xs font-bold text-muted-foreground mb-1">
                    كلمة المرور
                  </label>
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    minLength={4}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="auth-input pe-10"
                    dir="ltr"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute end-0 bottom-2.5 p-1 text-muted-foreground cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                className="w-full h-12 rounded-2xl bg-success text-white font-extrabold text-base shadow-md hover:brightness-105 cursor-pointer"
              >
                إنشاء الحساب
              </button>
            </form>
          )}

          {view === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <h1 className="text-2xl font-black text-center text-foreground">
                تسجيل الدخول
              </h1>
              <div className="rounded-2xl bg-card border border-border p-4 space-y-4 shadow-[var(--shadow-card)]">
                <div>
                  <label className="block text-xs font-bold text-muted-foreground mb-1">
                    المعرّف (ID) أو البريد الإلكتروني
                  </label>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="1508898773"
                    className="auth-input"
                    dir="ltr"
                  />
                </div>
                <div className="relative">
                  <label className="block text-xs font-bold text-muted-foreground mb-1">
                    كلمة المرور
                  </label>
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="auth-input pe-10"
                    dir="ltr"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute end-0 bottom-2.5 p-1 text-muted-foreground cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                className="w-full h-12 rounded-2xl bg-primary text-white font-extrabold text-base shadow-md hover:brightness-105 cursor-pointer"
              >
                دخول
              </button>
              <div className="text-center text-xs text-muted-foreground">
                ليس لديك حساب؟{' '}
                <button
                  type="button"
                  onClick={() => setView('choices')}
                  className="font-bold text-primary underline cursor-pointer"
                >
                  التسجيل
                </button>
              </div>
            </form>
          )}
        </section>
      </div>

      {view !== 'choices' && view !== 'oneclick' && (
        <footer className="text-center text-[11px] font-semibold text-muted-foreground mt-8 px-4">
          +18 · العب بمسؤولية
        </footer>
      )}

      {/* Generated Credentials Sheet (verbatim from b88bc8f6.html) */}
      {credsSheet && (
        <>
          <div className="fixed inset-0 z-50 bg-black/80" />
          <div
            role="dialog"
            aria-modal="true"
            dir="rtl"
            className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[92dvh] max-w-lg overflow-y-auto rounded-t-[28px] border-0 bg-card px-5 pb-6 pt-8 shadow-lg account-credentials-sheet"
          >
            <button
              type="button"
              onClick={() => {
                setCredsSheet(null);
                completeAuth();
              }}
              className="absolute right-4 top-4 rounded-sm opacity-70 transition-opacity hover:opacity-100 cursor-pointer"
              aria-label="إغلاق"
            >
              <X className="h-4 w-4 text-foreground" />
            </button>

            <div className="flex flex-col items-center space-y-2 text-center">
              <span className="mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-success/15">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-success text-success-foreground">
                  <Check className="h-6 w-6 stroke-[3.5]" />
                </span>
              </span>
              <h2 className="display text-2xl font-extrabold text-foreground">
                تم التسجيل بنجاح
              </h2>
              <p className="text-sm text-muted-foreground">
                احتفظ ببياناتك في مكان آمن. لن تظهر مرة أخرى بعد إغلاق هذه النافذة.
              </p>
            </div>

            <dl className="mt-5 space-y-4 rounded-3xl bg-background p-5">
              <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                <dt className="text-base text-muted-foreground">اسم المستخدم:</dt>
                <dd
                  dir="ltr"
                  className="min-w-0 truncate text-left text-lg font-extrabold text-foreground tabular-nums"
                >
                  {credsSheet.id}
                </dd>
              </div>
              <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                <dt className="text-base text-muted-foreground">كلمة المرور:</dt>
                <dd
                  dir="ltr"
                  className="min-w-0 truncate text-left text-lg font-extrabold text-foreground"
                >
                  {credsSheet.password}
                </dd>
              </div>
            </dl>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  copyText(`ID: ${credsSheet.id}\nPass: ${credsSheet.password}`, 'نسخ بيانات الحساب')
                }
                className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-background px-4 py-2 text-base font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground cursor-pointer"
              >
                <Copy className="h-5 w-5" />
                نسخ
              </button>
              <button
                type="button"
                onClick={handleShareCreds}
                className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-background px-4 py-2 text-base font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground cursor-pointer"
              >
                <Share2 className="h-5 w-5" />
                شارك
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setCredsSheet(null);
                completeAuth();
              }}
              className="mt-4 inline-flex h-[52px] w-full items-center justify-center rounded-2xl bg-success px-4 py-2 text-base font-bold text-success-foreground shadow transition-colors hover:bg-success/90 cursor-pointer"
            >
              التالي
            </button>
          </div>
        </>
      )}

      {/* Terms / Privacy Modal */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="terms-dialog-panel w-full max-w-sm rounded-2xl bg-card border border-border p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-black text-foreground">
                {legalModal === 'terms' ? 'الأحكام والشروط' : 'سياسة الخصوصية'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="p-1 text-muted-foreground cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {legalModal === 'terms'
                ? 'تعمل هذه المنصة كبيئة ترفيه وتجربة ألعاب باستخدام رصيد افتراضي تجريبي فقط داخل المتصفح، ولا يتم تحصيل أو تحويل أي أموال حقيقية.'
                : 'يتم حفظ جميع إعداداتك وسجل العمليات التجريبية محلياً على جهازك فقط عبر التخزين المحلي للمتصفح دون إرسال بياناتك لأي خادم خارجي.'}
            </p>
          </div>
        </div>
      )}
    </main>
  );
};
