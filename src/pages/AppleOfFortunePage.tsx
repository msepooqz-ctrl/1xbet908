import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Info, Volume2, VolumeX, X } from 'lucide-react';
import { APPLE_BAD_COUNT_PER_ROW, APPLE_MULTIPLIERS } from '../data/games';
import { useApp } from '../context/AppContext';
import { AppHeader } from '../components/AppHeader';
import { sfx } from '../utils/sound';
const JUNGLE_BG = '/assets/aistudio/jungle-apple-background.png';

const MIN_STAKE = 10;
const MAX_STAKE = 10000;
const COLS = 5;
const ROWS = APPLE_MULTIPLIERS.length;

const STAGE_W = 887;
const STAGE_H = 1790;
const CELL_SIZE = 156;
const CELL_STEP = 159;
const BOARD_LEFT = 124;

const WOOD_IMG = '/assets/aistudio/jungle-apple-wood_98754520.png';
const MUSHROOM_IMG = '/assets/aistudio/jungle-apple-mushroom_16b27ec4.png';
const GOOD_APPLE_IMG = '/assets/aistudio/1000007982_f30ffdf0.png';
const ROTTEN_APPLE_IMG = '/assets/aistudio/1000007983_e2255dda.png';
const SETTINGS_ICON = '/assets/aistudio/settings_1_47ff51b5.png';
const BOLT_ICON = '/assets/aistudio/settings_2_bda9850c.png';

type GamePhase = 'idle' | 'playing' | 'won' | 'lost';

interface CellState {
  revealed: boolean;
  isBad: boolean;
  picked: boolean;
}

function generateBoard(): CellState[][] {
  return APPLE_MULTIPLIERS.map((_, rowIdx) => {
    const badCount = APPLE_BAD_COUNT_PER_ROW[rowIdx];
    const indices = [0, 1, 2, 3, 4];
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    const badSet = new Set(indices.slice(0, badCount));
    return Array.from({ length: COLS }, (__, colIdx) => ({
      revealed: false,
      isBad: badSet.has(colIdx),
      picked: false
    }));
  });
}

export const AppleOfFortunePage: React.FC = () => {
  const { balance, adjustBalance, pushToast, soundEnabled, toggleSound, formatEGP } = useApp();
  const [board, setBoard] = useState<CellState[][]>(() => generateBoard());
  const [phase, setPhase] = useState<GamePhase>('idle');
  const [activeRow, setActiveRow] = useState(0);
  const [stakeText, setStakeText] = useState('20');
  const [currentStake, setCurrentStake] = useState(0);
  const [oneClick, setOneClick] = useState(false);
  const [presetStake, setPresetStake] = useState('20');
  const [infoOpen, setInfoOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [lastResultPayout, setLastResultPayout] = useState(0);

  const sceneRef = useRef<HTMLDivElement | null>(null);
  const [stageScale, setStageScale] = useState(0.35122);
  const [stageOffsetY, setStageOffsetY] = useState(-52.6829);

  useEffect(() => {
    const el = sceneRef.current;
    if (!el) return;

    const computeLayout = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;

      // Exact visible stage window matching reference HTML (y: 150..1790, height: 1640)
      const visibleW = 952;
      const visibleH = 1640;
      const s = Math.min(w / visibleW, h / visibleH);
      const offsetY = (h - visibleH * s) / 2 - 150 * s;
      setStageScale(Number(s.toFixed(5)));
      setStageOffsetY(Number(offsetY.toFixed(4)));
    };

    computeLayout();
    const ro = new ResizeObserver(computeLayout);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const numericStake = useMemo(() => {
    const val = parseFloat(stakeText.replace(/,/g, ''));
    return Number.isFinite(val) ? val : 0;
  }, [stakeText]);

  const currentMultiplier = activeRow > 0 ? APPLE_MULTIPLIERS[activeRow - 1] : 1;
  const potentialWin = Number((currentStake * currentMultiplier).toFixed(2));

  const boardScrollY = useMemo(() => {
    const targetRow = phase === 'idle' ? 0 : Math.min(activeRow, ROWS - 1);
    return Math.min(512, Math.max(0, (targetRow - 2) * CELL_STEP));
  }, [activeRow, phase]);

  const startRound = (overrideStake?: number) => {
    setErrorMsg('');
    const amt = Math.round((overrideStake ?? numericStake) * 100) / 100;
    if (amt < MIN_STAKE || amt > MAX_STAKE) {
      setErrorMsg(`min ${MIN_STAKE} ج.م - max ${MAX_STAKE.toLocaleString('en-US')} ج.م`);
      return;
    }
    if (amt > balance) {
      setErrorMsg('Insufficient balance');
      pushToast('الرصيد غير كافٍ', `المتاح: ${formatEGP(balance)}`, 'error');
      return;
    }

    if (soundEnabled) sfx.click();
    adjustBalance(-amt, {
      type: 'bet',
      title: 'رهان Apple Of Fortune',
      amount: amt,
      status: 'completed',
      game: 'Apple Of Fortune'
    });
    setBoard(generateBoard());
    setCurrentStake(amt);
    setActiveRow(0);
    setLastResultPayout(0);
    setPhase('playing');
  };

  const handleCellPick = (rowIdx: number, colIdx: number) => {
    if (phase !== 'playing' || rowIdx !== activeRow) return;
    const cell = board[rowIdx][colIdx];
    if (cell.revealed) return;

    const updated = board.map((r, rI) =>
      r.map((c, cI) => {
        if (rI === rowIdx) {
          return {
            ...c,
            revealed: cI === colIdx ? true : c.revealed,
            picked: cI === colIdx
          };
        }
        return c;
      })
    );

    if (cell.isBad) {
      const revealedAll = updated.map((r) => r.map((c) => ({ ...c, revealed: true })));
      setBoard(revealedAll);
      setPhase('lost');
      setLastResultPayout(0);
      if (soundEnabled) sfx.lose();
      return;
    }

    const nextRow = rowIdx + 1;
    if (nextRow >= ROWS) {
      const payout = Number((currentStake * APPLE_MULTIPLIERS[ROWS - 1]).toFixed(2));
      const revealedAll = updated.map((r) => r.map((c) => ({ ...c, revealed: true })));
      setBoard(revealedAll);
      setActiveRow(nextRow);
      setPhase('won');
      setLastResultPayout(payout);
      adjustBalance(payout, {
        type: 'win',
        title: `فوز Apple Of Fortune (x${APPLE_MULTIPLIERS[ROWS - 1]})`,
        amount: payout,
        status: 'completed',
        game: 'Apple Of Fortune'
      });
      if (soundEnabled) sfx.jackpot();
      pushToast('فوز أسطوري!', `+${formatEGP(payout)}`, 'success');
      return;
    }

    setBoard(updated);
    setActiveRow(nextRow);
    if (soundEnabled) sfx.win();
  };

  const handleCashout = () => {
    if (phase !== 'playing' || activeRow === 0) return;
    const mult = APPLE_MULTIPLIERS[activeRow - 1];
    const payout = Number((currentStake * mult).toFixed(2));
    const revealedAll = board.map((r) => r.map((c) => ({ ...c, revealed: true })));
    setBoard(revealedAll);
    setPhase('won');
    setLastResultPayout(payout);
    adjustBalance(payout, {
      type: 'win',
      title: `سحب Apple Of Fortune (x${mult})`,
      amount: payout,
      status: 'completed',
      game: 'Apple Of Fortune'
    });
    if (soundEnabled) sfx.cashout();
    pushToast('تم سحب الأرباح الافتراضية', `+${formatEGP(payout)}`, 'success');
  };

  const applyStakePreset = (mode: 'min' | 'double' | 'half' | 'max') => {
    if (phase === 'playing') return;
    setErrorMsg('');
    if (soundEnabled) sfx.click();
    let next = numericStake || MIN_STAKE;
    if (mode === 'min') next = MIN_STAKE;
    if (mode === 'double') next = Math.min(MAX_STAKE, Math.min(Math.max(balance, MIN_STAKE), next * 2));
    if (mode === 'half') next = Math.max(MIN_STAKE, Math.floor(next / 2));
    if (mode === 'max') next = Math.min(MAX_STAKE, Math.max(MIN_STAKE, Math.floor(balance)));
    setStakeText(String(next));
  };

  const handleOneClickToggle = () => {
    const next = !oneClick;
    setOneClick(next);
    if (next && phase === 'idle') {
      const val = Math.min(MAX_STAKE, Math.max(MIN_STAKE, parseFloat(presetStake) || MIN_STAKE));
      setStakeText(String(val));
      pushToast('تم تفعيل اللعب بنقرة واحدة', `الرهان الافتراضي: ${formatEGP(val)}`, 'info');
    }
  };

  const handleStakeClick = () => {
    if (oneClick) {
      startRound(parseFloat(presetStake) || numericStake);
    } else {
      startRound();
    }
  };

  const stakeInputChars = Math.max(2.3, stakeText.length * 0.65 + 0.6);

  return (
    <div className="ja-game">
      <div className="sticky top-0 z-40" dir="rtl">
        <AppHeader compact showBack />
      </div>

      <div
        ref={sceneRef}
        className="ja-scene"
        style={{
          backgroundImage: `url("${JUNGLE_BG}")`
        }}
      >
        <div
          className="ja-stage"
          dir="ltr"
          style={{
            width: `${STAGE_W}px`,
            height: `${STAGE_H}px`,
            marginLeft: `-${STAGE_W / 2}px`,
            transform: `translateY(${stageOffsetY}px) scale(${stageScale})`,
            opacity: 1
          }}
        >
          <h1
            className="ja-abs"
            style={{
              left: '0px',
              right: '0px',
              textAlign: 'center',
              fontWeight: 400,
              top: '164px',
              fontSize: '31px',
              lineHeight: '40px'
            }}
          >
            APPLE OF FORTUNE
          </h1>

          <button
            type="button"
            aria-label="Info"
            onClick={() => setInfoOpen(true)}
            className="ja-press ja-abs cursor-pointer"
            style={{ left: '800px', top: '158px', width: '52px', height: '52px' }}
          >
            <Info className="h-full w-full" aria-hidden="true" />
          </button>

          {/* 10x5 Board viewport mask (exact reference coordinates) */}
          <div
            className="ja-abs"
            style={{
              left: '-38px',
              right: '-38px',
              top: '203px',
              height: '1080px',
              overflow: 'hidden',
              touchAction: 'none'
            }}
          >
            <div
              className="ja-abs ja-board-move"
              style={{
                left: '38px',
                right: '38px',
                top: '-512px',
                height: '1590px',
                willChange: 'transform',
                transform: `translate3d(0px, ${boardScrollY}px, 0px)`
              }}
            >
              {board.map((rowCells, rowIdx) => {
                const rowTop = (ROWS - 1 - rowIdx) * CELL_STEP;
                const mult = APPLE_MULTIPLIERS[rowIdx];
                const isActiveRow = phase === 'playing' && rowIdx === activeRow;
                const isIdleFirstRow = phase === 'idle' && rowIdx === 0;
                const isPassedRow = rowIdx < activeRow && phase !== 'idle';
                const isFutureFaded =
                  phase === 'idle' ? rowIdx >= 3 : phase === 'playing' ? rowIdx > activeRow + 2 : false;

                return (
                  <div
                    key={rowIdx}
                    className="ja-abs"
                    style={{
                      left: '0px',
                      right: '0px',
                      top: `${rowTop}px`,
                      height: `${CELL_SIZE}px`
                    }}
                  >
                    <div
                      className={`ja-abs ja-pill ${
                        isActiveRow || isIdleFirstRow || isPassedRow ? 'is-active' : ''
                      } ${isFutureFaded ? 'is-faded' : ''}`}
                      style={{
                        left: '-14px',
                        width: '122px',
                        height: '62px',
                        top: '47px',
                        fontSize: '25px'
                      }}
                    >
                      x{mult}
                    </div>

                    {rowCells.map((cell, colIdx) => {
                      const cellLeft = BOARD_LEFT + colIdx * CELL_STEP;
                      const disabled = phase !== 'playing' || rowIdx !== activeRow || cell.revealed;
                      const showActiveCover = isActiveRow || isIdleFirstRow;
                      const imgOpacity = cell.revealed
                        ? cell.picked
                          ? 1
                          : 0.72
                        : showActiveCover || (phase === 'idle' && rowIdx < 3)
                          ? 1
                          : isFutureFaded
                            ? 0.55
                            : 1;

                      return (
                        <button
                          key={colIdx}
                          type="button"
                          disabled={disabled}
                          onClick={() => handleCellPick(rowIdx, colIdx)}
                          aria-label={`Row ${rowIdx + 1} cell ${colIdx + 1}`}
                          className="ja-press ja-abs ja-cell"
                          style={{
                            top: '0px',
                            left: `${cellLeft}px`,
                            width: `${CELL_SIZE}px`,
                            height: `${CELL_SIZE}px`,
                            cursor: disabled ? 'default' : 'pointer'
                          }}
                        >
                          {cell.revealed ? (
                            <img
                              alt={cell.isBad ? 'Bitten apple core' : 'Fresh red apple'}
                              draggable={false}
                              loading="eager"
                              decoding="sync"
                              src={cell.isBad ? ROTTEN_APPLE_IMG : GOOD_APPLE_IMG}
                              className={cell.picked ? 'animate-apple-pop' : ''}
                              style={{ opacity: imgOpacity }}
                            />
                          ) : (
                            <img
                              alt=""
                              draggable={false}
                              loading="eager"
                              decoding="sync"
                              src={showActiveCover ? MUSHROOM_IMG : WOOD_IMG}
                              style={{ opacity: imgOpacity }}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Win / Loss overlay: two stacked wide rounded panels matching the reference link */}
          {(phase === 'won' || phase === 'lost') && (
            <div
              className="ja-abs ja-anim-overlay ja-viewport-scrim ja-pass"
              style={{ inset: 0, zIndex: 30 }}
            >
              {/* Top translucent/outlined display box */}
              <div
                dir="rtl"
                className="ja-abs ja-new-stake ja-anim-text flex flex-col items-center justify-center text-center px-8"
                style={{
                  left: '-18px',
                  top: '1422px',
                  width: '923px',
                  height: '124px',
                  borderRadius: '22px',
                  background: 'oklch(0% 0 0 / 0.56)',
                  border: '2px solid oklch(100% 0 0 / 0.85)'
                }}
              >
                {phase === 'won' ? (
                  <>
                    <span
                      style={{
                        fontSize: '25px',
                        fontWeight: 600,
                        opacity: 0.88,
                        lineHeight: 1.2
                      }}
                    >
                      المبلغ الإجمالي
                    </span>
                    <div className="flex items-baseline gap-4 mt-1">
                      <span
                        className="ja-win-text tabular-nums"
                        style={{ fontSize: '46px', fontWeight: 900, lineHeight: 1.1 }}
                      >
                        {formatEGP(lastResultPayout)}
                      </span>
                      <span
                        dir="ltr"
                        style={{ fontSize: '28px', fontWeight: 700, opacity: 0.9 }}
                      >
                        x{currentMultiplier.toFixed(2)}
                      </span>
                    </div>
                  </>
                ) : (
                  <span
                    style={{
                      fontSize: '40px',
                      fontWeight: 800,
                      lineHeight: 1.2
                    }}
                  >
                    حظ أوفر المرة القادمة
                  </span>
                )}
              </div>

              {/* Bottom solid action button */}
              <button
                type="button"
                dir="rtl"
                onClick={() => {
                  setPhase('idle');
                  setBoard(generateBoard());
                  setActiveRow(0);
                }}
                className="ja-press ja-abs ja-btn ja-btn-shadow cursor-pointer flex items-center justify-center"
                style={{
                  left: '-18px',
                  top: '1566px',
                  width: '923px',
                  height: '112px',
                  borderRadius: '22px',
                  fontSize: '38px',
                  fontWeight: 800
                }}
              >
                رهان جديد
              </button>
            </div>
          )}

          {/* IDLE: Exact reference betting panel */}
          {phase === 'idle' && (
            <div className="ja-anim-overlay ja-abs ja-pass" style={{ inset: 0 }}>
              <button
                type="button"
                onClick={() => applyStakePreset('min')}
                className="ja-press ja-abs ja-btn cursor-pointer"
                style={{ left: '-14px', top: '1355px', width: '215px', height: '94px', fontSize: '34px' }}
              >
                MIN
              </button>
              <button
                type="button"
                disabled={balance < numericStake * 2}
                onClick={() => applyStakePreset('double')}
                className="ja-press ja-abs ja-btn cursor-pointer"
                style={{ left: '222px', top: '1355px', width: '215px', height: '94px', fontSize: '34px' }}
              >
                X2
              </button>
              <button
                type="button"
                onClick={() => applyStakePreset('half')}
                className="ja-press ja-abs ja-btn cursor-pointer"
                style={{ left: '458px', top: '1355px', width: '215px', height: '94px', fontSize: '34px' }}
              >
                X/2
              </button>
              <button
                type="button"
                disabled={balance < MIN_STAKE}
                onClick={() => applyStakePreset('max')}
                className="ja-press ja-abs ja-btn cursor-pointer"
                style={{ left: '694px', top: '1355px', width: '215px', height: '94px', fontSize: '34px' }}
              >
                MAX
              </button>

              <div
                className="ja-abs ja-panel"
                style={{ left: '-18px', top: '1459px', width: '923px', height: '195px' }}
              >
                <label
                  className="ja-abs ja-stake-line"
                  style={{
                    left: '20px',
                    top: '30px',
                    width: '626px',
                    height: '62px',
                    gap: '10px',
                    display: 'flex',
                    alignItems: 'flex-end'
                  }}
                >
                  <input
                    type="text"
                    inputMode="decimal"
                    aria-label="Stake amount"
                    className="ja-stake-input tabular-nums"
                    value={stakeText}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^0-9.]/g, '');
                      setStakeText(val);
                      setErrorMsg('');
                    }}
                    style={{ fontSize: '44px', width: `${stakeInputChars}ch` }}
                  />
                  <span style={{ fontSize: '42px', paddingBottom: '4px' }}>ج.م</span>
                </label>

                <p
                  className={`ja-abs ${errorMsg ? 'ja-error' : 'ja-hint'}`}
                  style={{
                    left: '20px',
                    top: '118px',
                    width: '626px',
                    fontSize: '23px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {errorMsg || `min ${MIN_STAKE} ج.م - max ${MAX_STAKE.toLocaleString('en-US')} ج.م`}
                </p>

                <button
                  type="button"
                  onClick={handleStakeClick}
                  className="ja-press ja-abs ja-btn ja-btn-shadow cursor-pointer"
                  style={{
                    left: '668px',
                    top: '48px',
                    width: '235px',
                    height: '101px',
                    fontSize: '34px'
                  }}
                >
                  STAKE
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="ja-press ja-abs cursor-pointer"
                style={{
                  left: '136px',
                  top: '1680px',
                  height: '52px',
                  gap: '18px',
                  fontSize: '28px',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <img alt="" src={SETTINGS_ICON} style={{ width: '40px', height: '40px' }} />
                SETTINGS
              </button>

              <span
                className="ja-abs ja-divider"
                style={{ left: '436px', top: '1678px', width: '2px', height: '56px' }}
              />

              <button
                type="button"
                aria-pressed={oneClick}
                onClick={handleOneClickToggle}
                className={`ja-press ja-abs cursor-pointer ${oneClick ? 'ja-accent' : ''}`}
                style={{
                  left: '522px',
                  top: '1680px',
                  height: '52px',
                  gap: '22px',
                  fontSize: '28px',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                {oneClick ? (
                  <span
                    className="ja-bolt-active"
                    style={{
                      width: '34px',
                      height: '40px',
                      WebkitMaskImage: `url("${BOLT_ICON}")`,
                      maskImage: `url("${BOLT_ICON}")`
                    }}
                  />
                ) : (
                  <img alt="" src={BOLT_ICON} style={{ width: '34px', height: '40px' }} />
                )}
                ONE-CLICK
              </button>
            </div>
          )}

          {/* PLAYING: Two stacked wide rounded panels — translucent total amount on top, cashout button below */}
          {phase === 'playing' && (
            <div className="ja-anim-overlay ja-abs ja-pass" style={{ inset: 0 }}>
              {activeRow > 0 ? (
                <>
                  <div
                    dir="rtl"
                    className="ja-abs ja-new-stake flex flex-col items-center justify-center text-center px-8"
                    style={{
                      left: '-18px',
                      top: '1422px',
                      width: '923px',
                      height: '124px',
                      borderRadius: '22px',
                      background: 'oklch(0% 0 0 / 0.56)',
                      border: '2px solid oklch(100% 0 0 / 0.85)'
                    }}
                  >
                    <span
                      style={{
                        fontSize: '25px',
                        fontWeight: 600,
                        opacity: 0.88,
                        lineHeight: 1.2
                      }}
                    >
                      المبلغ الإجمالي
                    </span>
                    <span
                      className="tabular-nums mt-1"
                      style={{ fontSize: '46px', fontWeight: 900, lineHeight: 1.1 }}
                    >
                      {formatEGP(potentialWin)}
                    </span>
                  </div>

                  <button
                    type="button"
                    dir="rtl"
                    onClick={handleCashout}
                    className="ja-press ja-abs ja-btn ja-btn-shadow cursor-pointer flex items-center justify-center"
                    style={{
                      left: '-18px',
                      top: '1566px',
                      width: '923px',
                      height: '112px',
                      borderRadius: '22px',
                      fontSize: '38px',
                      fontWeight: 800
                    }}
                  >
                    اسحب الأرباح
                  </button>
                </>
              ) : (
                <div
                  className="ja-abs ja-center"
                  dir="rtl"
                  style={{
                    top: '1520px',
                    fontSize: '30px',
                    fontWeight: 600,
                    opacity: 0.88
                  }}
                >
                  اختر قرصاً من الصف النشط
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Rules Modal */}
      {infoOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 ja-scrim ja-anim-overlay"
          onClick={() => setInfoOpen(false)}
        >
          <div
            className="ja-rules w-full max-w-sm text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ja-rules-head px-5 py-4">
              <h2 className="text-base font-black">قواعد Apple Of Fortune</h2>
              <button
                type="button"
                onClick={() => setInfoOpen(false)}
                aria-label="إغلاق"
                className="p-1 text-white/75 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="ja-rules-body space-y-3 p-5 text-sm leading-relaxed text-white/90">
              <p>1. اختر قيمة الرهان الافتراضي واضغط <strong>STAKE</strong> لبدء الجولة (تختفي لوحة الرهان أثناء اللعب).</p>
              <p>2. في كل صف توجد 5 أقراص خشبية؛ اختر التفاحة السليمة للصعود إلى الصف التالي وزيادة المضاعف.</p>
              <p>3. يمكنك سحب مكاسبك الافتراضية في أي وقت بعد الصف الأول بالضغط على <strong>اسحب الأرباح</strong>.</p>
              <p>4. إذا كشفت تفاحة فاسدة تنتهي الجولة. أقصى مضاعف عند الصف العاشر هو <strong>x349.68</strong>.</p>
              <p className="ja-muted text-xs">
                ملاحظة: اللعبة تعمل برصيد افتراضي تجريبي لأغراض الترفيه فقط.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Settings Bottom Sheet */}
      {settingsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center ja-scrim ja-anim-overlay"
          onClick={() => setSettingsOpen(false)}
        >
          <div
            className="ja-sheet ja-settings-slide w-full max-w-md p-5 pb-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ja-handle mx-auto mb-4 h-1.5 w-10 rounded-full" />
            <h2 className="ja-sheet-title mb-4 pb-3 text-center text-base font-black">
              إعدادات اللعبة
            </h2>

            <div className="space-y-4">
              <div>
                <label className="ja-settings-muted mb-2 block text-xs font-bold">
                  الرهان الافتراضي (لوضع ONE-CLICK)
                </label>
                <input
                  type="number"
                  min={MIN_STAKE}
                  max={MAX_STAKE}
                  value={presetStake}
                  onChange={(e) => setPresetStake(e.target.value)}
                  className="ja-settings-input h-12 w-full text-lg font-mono text-white"
                />
              </div>

              <button
                type="button"
                onClick={toggleSound}
                className="flex w-full items-center justify-between rounded-2xl bg-white/10 px-4 py-3 text-sm font-bold text-white hover:bg-white/15 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  {soundEnabled ? (
                    <Volume2 className="h-4 w-4 text-[#8fe85c]" />
                  ) : (
                    <VolumeX className="h-4 w-4 text-white/60" />
                  )}
                  المؤثرات الصوتية
                </span>
                <span className={`text-xs font-extrabold ${soundEnabled ? 'text-[#8fe85c]' : 'text-white/50'}`}>
                  {soundEnabled ? 'مفعّل' : 'مكتوم'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const val = Math.min(MAX_STAKE, Math.max(MIN_STAKE, parseFloat(presetStake) || MIN_STAKE));
                  setPresetStake(String(val));
                  setStakeText(String(val));
                  setSettingsOpen(false);
                }}
                className="ja-btn h-11 w-full text-sm cursor-pointer"
              >
                حفظ وإغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
