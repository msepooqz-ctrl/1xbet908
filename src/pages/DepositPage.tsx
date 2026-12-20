import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Copy,
  Plus,
  RotateCw,
  X
} from 'lucide-react';
import { PAYMENT_METHODS } from '../data/games';
import { useApp } from '../context/AppContext';
import { PaymentMethod, PaymentMethodId } from '../types';
import { BottomNav } from '../components/BottomNav';
import { PaymentBadge } from '../components/PaymentBadge';
import { PlatformFooter } from '../components/PlatformFooter';

const PRESET_AMOUNTS = [400, 700, 1750, 3500];

const DEMO_WALLET_NUMBERS: Record<PaymentMethodId, string> = {
  vodafone: '01098688815',
  etisalat: '01098688815',
  orange: '01098688815',
  wepay: '01098688815',
  axis: '01098688815'
};

export const DepositPage: React.FC = () => {
  const { navigate, user, paymentRequests, submitDeposit, copyText, formatEGP, pushToast } = useApp();
  const [selected, setSelected] = useState<PaymentMethod | null>(null);
  const [checkingOverlay, setCheckingOverlay] = useState(false);
  const [sheetLoading, setSheetLoading] = useState(false);
  const [amount, setAmount] = useState('400');
  const [senderNumber, setSenderNumber] = useState('');
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const receiptInputRef = useRef<HTMLInputElement>(null);

  const depositHistory = paymentRequests.filter((r) => r.kind === 'deposit');

  const handleRefresh = () => {
    setRefreshing(true);
    pushToast('تم تحديث البيانات', undefined, 'info');
    window.setTimeout(() => setRefreshing(false), 550);
  };

  const handleOpenMethod = (method: PaymentMethod) => {
    setCheckingOverlay(true);
    window.setTimeout(() => {
      setCheckingOverlay(false);
      setSelected(method);
      setAmount('400');
      setSenderNumber('');
      setReceiptPreview(null);
      setSheetLoading(true);
      window.setTimeout(() => setSheetLoading(false), 320);
    }, 340);
  };

  const handleReceiptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      pushToast('حجم الملف يتجاوز 5 ميغا بايت', undefined, 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setReceiptPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    const num = parseFloat(amount);
    if (!Number.isFinite(num) || num < selected.minAmount || num > selected.maxAmount) {
      pushToast(
        `المبلغ يجب أن يكون بين ${selected.minAmount} و ${selected.maxAmount.toLocaleString('en-US')} ج.م`,
        undefined,
        'error'
      );
      return;
    }
    submitDeposit(selected.id, selected.name, num, senderNumber.trim() || 'حساب تجريبي');
    setSelected(null);
    setSenderNumber('');
    setReceiptPreview(null);
  };

  return (
    <div className="min-h-screen bg-card pb-24" dir="rtl">
      {/* Exact minimal top header matching video 00:31-00:32 */}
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
            إيداعات الحساب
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
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-foreground">إعادة تعبئة الحساب</span>
            <button
              type="button"
              aria-label="نسخ رقم الحساب"
              onClick={() => copyText(user.id, 'نسخ رقم الحساب')}
              className="flex h-7 w-7 cursor-pointer items-center justify-center text-success hover:opacity-80"
            >
              <Copy className="h-4 w-4" />
            </button>
            <b className="text-xl font-semibold tabular-nums text-foreground" dir="ltr">
              {user.id}
            </b>
          </div>

          <div className="mt-3">
            <h2 className="inline-block bg-primary px-4 py-2.5 text-sm font-normal text-primary-foreground">
              أنواع أنظمة الدفع
            </h2>
          </div>
        </div>

        {/* Exact gray band payment grid */}
        <section className="mt-4 bg-border px-3 pb-4 pt-3 md:px-4">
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
          <section className="mt-6">
            <h2 className="mb-2 px-1 text-sm font-bold text-muted-foreground">
              سجل الإيداعات
            </h2>
            <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border shadow-[var(--shadow-card)]">
              {depositHistory.length === 0 ? (
                <div className="p-6 text-center text-sm text-muted-foreground">
                  لا توجد طلبات إيداع بعد
                </div>
              ) : (
                <div className="divide-y divide-border/70">
                  {depositHistory.map((item) => (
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
                        <div className="text-sm font-black tabular-nums text-success" dir="ltr">
                          +{formatEGP(item.amount)}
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

      {/* Pre-check spinner overlay matching video 00:33 */}
      {checkingOverlay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[1px]">
          <div className="flex items-center gap-2.5 rounded-xl bg-white px-5 py-3 shadow-xl">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/25 border-t-primary" />
            <span className="text-sm font-bold text-foreground">جاري التحقق من طلباتك...</span>
          </div>
        </div>
      )}

      {/* Exact Deposit Modal Sheet matching video 00:34-00:39 */}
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

            {/* Centered provider logo */}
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
                {/* Blue instructions banner */}
                <div className="rounded-xl border border-primary/25 bg-primary/10 px-3 py-2.5 text-center text-[11px] font-bold leading-relaxed text-primary">
                  قم بتحويل الأموال في غضون 10 دقيقة قبل إنشاء طلب باستخدام تفاصيل الدفع المقدمة أدناه.
                </div>

                {/* Demo provider wallet number + green copy icon */}
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-foreground">رقم {selected.name}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold tabular-nums text-foreground" dir="ltr">
                      {DEMO_WALLET_NUMBERS[selected.id]}
                    </span>
                    <button
                      type="button"
                      aria-label="نسخ الرقم"
                      onClick={() => copyText(DEMO_WALLET_NUMBERS[selected.id], 'نسخ الرقم')}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center text-success hover:opacity-80"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Amount field + 4 presets */}
                <div>
                  <label className="mb-1 block text-xs font-bold text-foreground">
                    المبلغ (الحد الأدنى {selected.minAmount} ج.م)
                  </label>
                  <input
                    type="number"
                    required
                    min={selected.minAmount}
                    max={selected.maxAmount}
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
                  </div>
                </div>

                {/* Sender wallet number with 0/11 counter */}
                <div>
                  <label className="mb-1 block text-xs font-bold text-foreground">
                    اكتب رقمك الذي ارسلت منه:
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={11}
                    value={senderNumber}
                    onChange={(e) => setSenderNumber(e.target.value.replace(/\D/g, '').slice(0, 11))}
                    placeholder="01XXXXXXXXX"
                    dir="ltr"
                    className="h-10 w-full rounded-md border border-border bg-white px-3 text-right text-sm font-semibold tabular-nums text-foreground outline-none focus:border-primary"
                  />
                  <div className="mt-0.5 text-left text-[10px] font-semibold text-muted-foreground tabular-nums">
                    {senderNumber.length}/11
                  </div>
                </div>

                {/* Screenshot upload box */}
                <div>
                  <p className="mb-1.5 text-[11px] font-bold leading-snug text-foreground">
                    من فضلك قم بتحميل السكرين شوت لعملية التحويل الناجحة:
                  </p>
                  <input
                    ref={receiptInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png"
                    className="hidden"
                    onChange={handleReceiptChange}
                  />
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => receiptInputRef.current?.click()}
                      className="flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-md border border-border bg-muted text-muted-foreground hover:bg-accent"
                      aria-label="رفع صورة الإيصال"
                    >
                      {receiptPreview ? (
                        <img
                          src={receiptPreview}
                          alt="إيصال التحويل"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Plus className="h-6 w-6" />
                      )}
                    </button>
                    <p className="text-[10px] leading-relaxed text-muted-foreground">
                      (.jpg, .jpeg, .png — الحجم الأقصى للملف هو 5 ميغا بايت)
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  className="h-11 w-full cursor-pointer rounded-md bg-success text-sm font-extrabold text-success-foreground shadow-sm hover:opacity-95"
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
