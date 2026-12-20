import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronsDown,
  Clock,
  Copy,
  RotateCw,
  X
} from 'lucide-react';
import { PAYMENT_METHODS } from '../data/games';
import { useApp } from '../context/AppContext';
import { PaymentMethod } from '../types';
import { BottomNav } from '../components/BottomNav';
import { PaymentBadge } from '../components/PaymentBadge';
import { PlatformFooter } from '../components/PlatformFooter';

const PRESET_AMOUNTS = [350, 700, 1750];

export const WithdrawPage: React.FC = () => {
  const { navigate, user, balance, paymentRequests, submitWithdraw, copyText, formatEGP, pushToast } = useApp();
  const [selected, setSelected] = useState<PaymentMethod | null>(null);
  const [sheetLoading, setSheetLoading] = useState(false);
  const [amount, setAmount] = useState('350');
  const [walletRef, setWalletRef] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const historyRef = useRef<HTMLElement>(null);

  const withdrawHistory = paymentRequests.filter((r) => r.kind === 'withdraw');
  const hasCompletedDeposit = paymentRequests.some((r) => r.kind === 'deposit');

  const handleRefresh = () => {
    setRefreshing(true);
    pushToast('تم تحديث البيانات', undefined, 'info');
    window.setTimeout(() => setRefreshing(false), 550);
  };

  const handleOpenMethod = (method: PaymentMethod) => {
    setSelected(method);
    setAmount('350');
    setWalletRef('');
    setSheetLoading(true);
    window.setTimeout(() => setSheetLoading(false), 320);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    if (!hasCompletedDeposit) {
      pushToast('يجب إتمام أول إيداع قبل تفعيل السحب', undefined, 'error');
      return;
    }
    const num = parseFloat(amount);
    if (!Number.isFinite(num) || num < selected.minAmount) {
      pushToast(`الحد الأدنى للسحب ${selected.minAmount} ج.م`, undefined, 'error');
      return;
    }
    const ok = submitWithdraw(selected.id, selected.name, num, walletRef.trim() || 'محفظة تجريبية');
    if (ok) {
      setSelected(null);
      setWalletRef('');
    }
  };

  return (
    <div className="min-h-screen bg-card pb-24" dir="rtl">
      {/* Exact minimal top header matching video 00:45-00:46 */}
      <header className="sticky top-0 z-40 border-b border-border bg-card">
        <div className="mx-auto grid h-14 max-w-3xl grid-cols-[auto_minmax(0,1fr)_auto] items-center px-2">
          <button
            type="button"
            aria-label="رجوع"
            onClick={() => navigate('/')}
            className="flex h-11 w-11 cursor-pointer items-center justify-center text-muted-foreground hover:text-foreground"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
          <h1 className="truncate text-center text-xl font-normal text-muted-foreground">
            سحب الأموال
          </h1>
          <button
            type="button"
            aria-label="تحديث"
            onClick={handleRefresh}
            className="flex h-11 w-11 cursor-pointer items-center justify-center text-primary/60 hover:text-primary"
          >
            <RotateCw className={`h-5 w-5 transition-transform ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl">
        <div className="px-3 pt-4 md:px-4">
          <p className="text-lg text-foreground">سحب الأموال من الحساب</p>
          <span className="inline-flex items-center gap-2">
            <b className="text-xl font-semibold tabular-nums text-foreground" dir="ltr">
              {user.id}
            </b>
            <button
              type="button"
              aria-label="نسخ رقم الحساب"
              onClick={() => copyText(user.id, 'نسخ رقم الحساب')}
              className="flex h-9 w-9 cursor-pointer items-center justify-center text-success hover:opacity-80"
            >
              <Copy className="h-5 w-5" />
            </button>
          </span>
          <p className="mt-1 text-sm text-muted-foreground">
            الرصيد المتاح: <b className="tabular-nums text-foreground">{formatEGP(balance)}</b>
          </p>

          <div className="mt-3">
            <h2 className="inline-block bg-primary px-4 py-2.5 text-sm font-normal text-primary-foreground">
              أنواع أنظمة الدفع
            </h2>
          </div>

          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={() => historyRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="inline-flex cursor-pointer items-center gap-2 bg-success px-4 py-2.5 text-sm text-success-foreground hover:opacity-95"
            >
              طلبات السحب
              <ChevronsDown className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Exact gray band payment grid */}
        <section className="mt-5 bg-border px-3 pb-4 pt-3 md:px-4">
          <p className="mb-3 text-center text-sm text-muted-foreground">موصى به</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {PAYMENT_METHODS.map((method) => (
              <button
                key={method.id}
                type="button"
                onClick={() => handleOpenMethod(method)}
                className="block cursor-pointer overflow-hidden text-center transition hover:opacity-95 active:scale-[0.98]"
              >
                <span className="flex h-[74px] w-full items-center justify-center bg-white px-7 py-3">
                  <PaymentBadge id={method.id} variant="wide" />
                </span>
                <span className="block truncate bg-primary px-2 py-3.5 text-[15px] text-primary-foreground">
                  {method.name}
                </span>
              </button>
            ))}
          </div>
        </section>

        <div className="px-3 md:px-4">
          <section id="withdraw-history" ref={historyRef} className="mt-6 scroll-mt-16">
            <h2 className="display mb-2 px-1 text-sm font-bold text-muted-foreground">
              سجل طلبات السحب
            </h2>
            <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border shadow-[var(--shadow-card)]">
              {withdrawHistory.length === 0 ? (
                <div className="p-8 text-center text-sm text-muted-foreground">
                  لا توجد طلبات سحب بعد
                </div>
              ) : (
                <div className="divide-y divide-border/70">
                  {withdrawHistory.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-3 px-4 py-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <PaymentBadge id={item.methodId} size="sm" />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold text-foreground">
                            {item.methodName}
                          </div>
                          <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            <span>{item.createdAt}</span>
                          </div>
                        </div>
                      </div>
                      <div className="shrink-0 text-end">
                        <div className="text-sm font-black tabular-nums text-foreground" dir="ltr">
                          -{formatEGP(item.amount)}
                        </div>
                        <div className="flex items-center justify-end gap-0.5 text-[10px] font-bold text-success">
                          <CheckCircle2 className="h-3 w-3" />
                          <span>مكتمل</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <PlatformFooter />
        </div>
      </main>

      {/* Exact Withdraw Modal Sheet matching video 00:47-00:50 */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3"
          onClick={() => setSelected(null)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="payment-dialog-in relative max-h-[90dvh] w-full max-w-[340px] overflow-y-auto rounded-xl bg-white p-4 shadow-2xl"
          >
            <button
              type="button"
              aria-label="إغلاق"
              onClick={() => setSelected(null)}
              className="absolute left-3 top-3 flex h-7 w-7 cursor-pointer items-center justify-center text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mx-auto mb-3 flex h-[62px] w-36 items-center justify-center px-3 py-1">
              <PaymentBadge id={selected.id} variant="wide" />
            </div>

            {sheetLoading ? (
              <div className="flex min-h-[120px] items-center justify-center">
                <span className="loading-balls" dir="ltr" aria-hidden="true">
                  <i style={{ background: '#488dd2' }} />
                  <i style={{ background: '#488dd2' }} />
                  <i style={{ background: '#488dd2' }} />
                  <i style={{ background: '#488dd2' }} />
                  <i style={{ background: '#488dd2' }} />
                  <i style={{ background: '#488dd2' }} />
                  <i style={{ background: '#488dd2' }} />
                  <i style={{ background: '#488dd2' }} />
                </span>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Light blue info box */}
                <div className="rounded-xl border border-primary/25 bg-primary/10 px-3 py-2.5 text-center text-[11px] font-bold leading-relaxed text-primary">
                  اكتب المبلغ وبيانات الاستلام، وسيتم مراجعة طلب السحب وتحويل المبلغ إليك.
                </div>

                {/* Available balance line */}
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-muted-foreground">الرصيد المتاح</span>
                  <span className="tabular-nums text-foreground">{formatEGP(balance)}</span>
                </div>

                {/* Amount input + presets including MAX */}
                <div>
                  <label className="mb-1 block text-xs font-bold text-foreground">
                    المبلغ (الحد الأدنى {selected.minAmount} ج.م)
                  </label>
                  <input
                    type="number"
                    required
                    min={selected.minAmount}
                    max={Math.max(selected.minAmount, balance)}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="h-10 w-full rounded-md border border-primary/60 bg-white px-3 text-right text-sm font-bold tabular-nums text-foreground outline-none focus:border-primary"
                  />
                  <div className="mt-2 grid grid-cols-4 gap-1.5">
                    {PRESET_AMOUNTS.map((p) => {
                      const active = Number(amount) === p;
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setAmount(String(p))}
                          className={`h-8 cursor-pointer rounded-md border text-xs font-bold tabular-nums transition ${
                            active
                              ? 'border-primary bg-primary/15 text-primary'
                              : 'border-border bg-muted/60 text-foreground hover:bg-muted'
                          }`}
                        >
                          {p}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => setAmount(String(Math.max(selected.minAmount, Math.floor(balance))))}
                      className="h-8 cursor-pointer rounded-md border border-border bg-muted/60 text-xs font-bold text-foreground hover:bg-muted"
                    >
                      MAX
                    </button>
                  </div>
                </div>

                {/* Recipient wallet input + 0/11 counter */}
                <div>
                  <label className="mb-1 block text-xs font-bold text-foreground">
                    اكتب رقم محفظتك المستلم:
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={11}
                    value={walletRef}
                    onChange={(e) => setWalletRef(e.target.value.replace(/\D/g, '').slice(0, 11))}
                    placeholder={selected.accountHint}
                    dir="ltr"
                    className="h-10 w-full rounded-md border border-border bg-white px-3 text-right text-sm font-semibold tabular-nums text-foreground outline-none focus:border-primary"
                  />
                  <div className="mt-0.5 text-left text-[10px] font-semibold text-muted-foreground tabular-nums">
                    {walletRef.length}/11
                  </div>
                </div>

                {/* Amber warning banner matching video 00:48-00:49 */}
                {!hasCompletedDeposit && (
                  <div className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-center text-[11px] font-bold text-amber-800">
                    يجب إتمام أول إيداع قبل تفعيل السحب.{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(null);
                        navigate('/deposit');
                      }}
                      className="cursor-pointer font-extrabold underline"
                    >
                      اذهب للإيداع
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!hasCompletedDeposit}
                  className="h-11 w-full cursor-pointer rounded-md bg-success text-sm font-extrabold text-success-foreground shadow-sm hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-55"
                >
                  التأكيد
                </button>
              </div>
            )}
          </form>
        </div>
      )}

      <BottomNav />
    </div>
  );
};
