import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-digits-like-1334';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // dots
const VIO = C.violet; // dividers, box labels
const OK = C.green; // good steps, answers
const RED = C.red; // traps, bad steps
const MUTED = C.muted;
const DIGITS_FONT = 'Nunito, sans-serif';

const CHOICES = ['126', '330', '495', '715', '1001'];

/** Scene-relative frame of a spoken phrase in line i (words.json). Throws when the phrase isn't there. */
const wf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1] + off;
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
/** Just after the last spoken word of line i. */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
  return s.lines[i].from + Math.min(s.lines[i].frames - 4, ws[ws.length - 1][1] + 14);
};

const NEVER = 999999;

// ---------- small helpers ----------
const WinD: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to !== undefined ? fadeTo(f, to, 0, 10) : 1);
  if (o <= 0.001) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** Pill chip. `cx` centres it on that x. */
const Chip: React.FC<{ x: number; y: number; start: number; color?: string; bg?: string; size?: number; pad?: number; end?: number; cx?: boolean; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, color = C.ink, bg = C.card, size = 52, pad = 30, end, cx = false, solid = false, children }) => {
  const f = useCurrentFrame();
  const inner = (
    <div style={{ background: solid ? color : bg, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
      {children}
    </div>
  );
  return cx ? <div style={{ position: 'absolute', left: x - 800, top: y, width: 1600, display: 'flex', justifyContent: 'center' }}>{inner}</div> : <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>;
};

const TextRow: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; end?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, weight = 800, end, w, align = 'left', children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  return (
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: p, transform: `translateY(${(1 - ease(f, start, 14)) * 24}px)` }}>
      {children}
    </div>
  );
};

/** A row of Tex pieces that appear one by one, evenly spaced. */
const Eq: React.FC<{ x: number; y: number; parts: { tex: string; start: number; color?: string }[]; size?: number; end?: number }> = ({ x, y, parts, size = 66, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 22, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {parts.map((p, i) => (
        <span key={i} style={{ opacity: ease(f, p.start, 12), transform: `translateY(${(1 - ease(f, p.start, 12)) * 16}px)` }}>
          <Tex tex={p.tex} size={size} color={p.color} />
        </span>
      ))}
    </div>
  );
};

const XMark: React.FC<{ x: number; y: number; start: number; s?: number }> = ({ x, y, start, s = 30 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0) return null;
  return (
    <svg width={s * 2 + 20} height={s * 2 + 20} style={{ position: 'absolute', left: x - s - 10, top: y - s - 10, transform: `scale(${p})` }}>
      <g transform={`translate(${s + 10} ${s + 10})`} stroke={RED} strokeWidth={s * 0.3} strokeLinecap="round">
        <line x1={-s} y1={-s} x2={s} y2={s} />
        <line x1={s} y1={-s} x2={-s} y2={s} />
      </g>
    </svg>
  );
};

const TickMark: React.FC<{ x: number; y: number; start: number; s?: number }> = ({ x, y, start, s = 30 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0) return null;
  return (
    <svg width={s * 2 + 20} height={s * 2 + 20} style={{ position: 'absolute', left: x - s - 10, top: y - s - 10, transform: `scale(${p})` }}>
      <g transform={`translate(${s + 10} ${s + 10})`}>
        <circle r={s} fill={OK} />
        <path d={`M ${-s * 0.5} ${s * 0.05} L ${-s * 0.1} ${s * 0.45} L ${s * 0.55} ${-s * 0.4}`} stroke="#fff" strokeWidth={s * 0.25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number; r?: number }> = ({ x, y, value, start, size = 110, r = 115 }) => {
  const s = pop(useCurrentFrame(), start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

type FT = { t: string; at: number; cut?: number; sub?: string; subAt?: number };
/** A product over a product. Factors show when spoken; a cancelled factor gets a red stroke and, if needed, what is left above it. */
const Frac: React.FC<{ x: number; y: number; num: FT[]; den: FT[]; size?: number; bar?: number }> = ({ x, y, num, den, size = 80, bar }) => {
  const f = useCurrentFrame();
  const row = (ts: FT[]) => (
    <div style={{ display: 'flex', justifyContent: 'center', gap: size * 0.22 }}>
      {ts.map((t, i) => (
        <span key={i} style={{ display: 'flex', gap: size * 0.22, opacity: ease(f, t.at, 8) }}>
          {i > 0 && <span style={{ color: MUTED }}>×</span>}
          <span style={{ position: 'relative' }}>
            {t.t}
            {t.cut !== undefined && <span style={{ position: 'absolute', left: '-8%', top: '46%', width: `${116 * ease(f, t.cut, 10)}%`, height: 9, borderRadius: 5, background: RED, transform: 'rotate(-28deg)' }} />}
            {t.sub && t.subAt !== undefined && <span style={{ position: 'absolute', left: '50%', top: -size * 0.78, transform: 'translateX(-50%)', fontSize: Math.max(52, size * 0.72), color: GRN, opacity: ease(f, t.subAt, 8) }}>{t.sub}</span>}
          </span>
        </span>
      ))}
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, lineHeight: 1.2, whiteSpace: 'nowrap', color: C.ink }}>
      {row(num)}
      <div style={{ height: 7, borderRadius: 4, background: C.ink, margin: '6px -10px', opacity: ease(f, bar ?? den[0].at, 8) }} />
      {row(den)}
    </div>
  );
};
const ft = (a: string, t: number): FT[] => a.split(' ').map((n) => ({ t: n, at: t }));

// ---------- digit tiles ----------
type TK = 'd' | 'pad' | 'blank' | 'bad' | 'dim';
type StepK = '=' | 'u' | 'd' | null;

const StepIcon: React.FC<{ k: '=' | 'u' | 'd'; size: number }> = ({ k, size }) => (
  <svg width={size} height={size} viewBox="0 0 44 44">
    {k === '=' && (
      <g fill={OK}>
        <rect x={5} y={12} width={34} height={8} rx={4} />
        <rect x={5} y={25} width={34} height={8} rx={4} />
      </g>
    )}
    {k === 'u' && (
      <g stroke={OK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <line x1={8} y1={36} x2={34} y2={10} />
        <polyline points="16,9 35,9 35,28" />
      </g>
    )}
    {k === 'd' && (
      <g stroke={RED} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <line x1={8} y1={8} x2={34} y2={34} />
        <polyline points="16,35 35,35 35,16" />
      </g>
    )}
  </svg>
);

/** A number as a row of digit tiles. Step markers sit in the gaps. Absolute at (x, y), or in flow when x is undefined. */
const TileRow: React.FC<{ x?: number; y?: number; digits: string[]; kinds?: TK[]; steps?: StepK[]; size?: number; start?: number; starts?: number[]; stepStart?: number; stepStarts?: number[]; end?: number; o?: number; pad?: number; dy?: number }> = ({ x, y, digits, kinds, steps, size = 84, start = 0, starts, stepStart, stepStarts, end, o = 1, pad, dy = 0 }) => {
  const f = useCurrentFrame();
  const gap = pad ?? Math.round(size * 0.58);
  const p = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) * o;
  const h = Math.round(size * 1.12);
  return (
    <div style={{ position: x === undefined ? 'relative' : 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', opacity: p, transform: `translateY(${(1 - ease(f, start, 12)) * 20 + dy}px)` }}>
      {digits.map((d, i) => {
        const k = kinds?.[i] ?? 'd';
        const isPad = k === 'pad';
        const isBlank = d === '_' || k === 'blank';
        const bad = k === 'bad';
        const dim = k === 'dim';
        const st = steps?.[i];
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
            <div
              style={{
                transform: starts ? `scale(${pop(f, starts[i])})` : undefined,
                width: size,
                height: h,
                boxSizing: 'border-box',
                borderRadius: size * 0.2,
                background: isBlank ? 'transparent' : isPad ? 'rgba(123, 97, 255, 0.14)' : C.card,
                border: `5px ${isBlank ? 'dashed' : 'solid'} ${isBlank ? MUTED : isPad ? VIO : bad ? RED : dim ? C.line : '#c9cfdd'}`,
                color: isPad ? VIO : bad ? RED : dim ? MUTED : C.ink,
                fontFamily: DIGITS_FONT,
                fontWeight: 900,
                fontSize: size * 0.7,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: isBlank ? 'none' : '0 4px 14px rgba(30,40,80,0.07)',
              }}
            >
              {isBlank ? '' : d}
            </div>
            {i < digits.length - 1 && (
              <div style={{ width: gap, display: 'flex', justifyContent: 'center', opacity: st && (stepStarts || stepStart !== undefined) ? ease(f, stepStarts ? stepStarts[i] : stepStart! + i * 5, 8) : 0 }}>
                {st && <StepIcon k={st} size={Math.min(gap, 44)} />}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
const rowW = (n: number, size: number, pad?: number) => n * size + (n - 1) * (pad ?? Math.round(size * 0.58));

// ---------- question card + choices ----------
const ColMark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; m?: number; o?: number }> = ({ x, y, w, size = 50, start = 0, m = NEVER, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '24px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>
      How many four-digit numbers have each digit <ColMark on={m}>greater than or equal to</ColMark> the digit to its left, like 1334?
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; size?: number; o?: number }> = ({ x, y, start, pulse, size = 56, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: o }}>
      {CHOICES.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 26))) : 0;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '6px 24px', display: 'flex', alignItems: 'center', fontSize: size, fontWeight: 800, boxShadow: on > 0.05 ? `0 0 0 ${5 * on}px ${GRN}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: MUTED, fontSize: 48, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const QX = 140;
const QY = 150;
const QW = 1640;
const CY = 372;

// ---------- the table ----------
const COL0 = 300;
const CW = 125;
const HDR_Y = 150;
const ROW0 = 248;
const RH = 90;
const CH = 80;
const TOTX = 1450;
const TOTW = 270;
const VALS = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1],
  [9, 8, 7, 6, 5, 4, 3, 2, 1],
  [45, 36, 28, 21, 15, 10, 6, 3, 1],
  [165, 120, 84, 56, 35, 20, 10, 4, 1],
];
const TOT = [9, 45, 165, 495]; // the 4-digit total shows only at the reveal
const ROWLAB = ['1 digit', '2 digits', '3 digits', '4 digits'];
const cellX = (c: number) => COL0 + (c - 1) * CW; // c = 1..9
const rowY = (r: number) => ROW0 + (r - 1) * RH; // r = 1..4

type Hl = { r: number; c0: number; c1: number; color: string; from: number; to?: number; pulse?: boolean };
const Table: React.FC<{ gridT: number; cellT: (r: number, c: number) => number; totT: (r: number) => number; hl?: Hl[]; rowHl?: { r: number; from: number; to?: number }; totGlow?: number; showTot?: boolean }> = ({ gridT, cellT, totT, hl = [], rowHl, totGlow, showTot = true }) => {
  const f = useCurrentFrame();
  const g = ease(f, gridT, 16);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: g }}>
      <div style={{ position: 'absolute', left: 40, top: HDR_Y + 8, width: 250, fontSize: 48, fontWeight: 800, color: MUTED, textAlign: 'right' }}>first digit</div>
      {range(9).map((i) => (
        <div key={i} style={{ position: 'absolute', left: cellX(i + 1), top: HDR_Y, width: CW - 8, height: CH, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: VIO }}>
          {i + 1}
        </div>
      ))}
      {showTot && (
        <div style={{ position: 'absolute', left: TOTX, top: HDR_Y, width: TOTW, height: CH, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: GRN }}>
          total
        </div>
      )}
      {range(4).map((ri) => {
        const r = ri + 1;
        const rl = rowHl && rowHl.r === r ? ease(f, rowHl.from, 10) * (rowHl.to !== undefined ? fadeTo(f, rowHl.to, 0, 10) : 1) : 0;
        return (
          <div key={r}>
            <div style={{ position: 'absolute', left: 40, top: rowY(r), width: 250, height: CH, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: 48, fontWeight: 900, color: rl > 0.05 ? GRN : C.ink }}>
              {ROWLAB[ri]}
            </div>
            {rl > 0.01 && <div style={{ position: 'absolute', left: 30, top: rowY(r) - 6, width: showTot ? TOTX + TOTW - 30 : 1300, height: CH + 12, borderRadius: 22, border: `7px solid ${GRN}`, opacity: rl }} />}
            {range(9).map((ci) => {
              const c = ci + 1;
              const t = cellT(r, c);
              const p = pop(f, t);
              const show = t < 99999 && p > 0;
              return (
                <div key={c} style={{ position: 'absolute', left: cellX(c), top: rowY(r), width: CW - 8, height: CH, boxSizing: 'border-box', borderRadius: 16, border: `3px solid ${C.line}`, background: show ? '#fff' : 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: C.ink }}>
                  {show && <span style={{ transform: `scale(${Math.min(1.1, p)})` }}>{VALS[ri][ci]}</span>}
                </div>
              );
            })}
            {showTot && (
              <div style={{ position: 'absolute', left: TOTX, top: rowY(r), width: TOTW, height: CH, boxSizing: 'border-box', borderRadius: 16, border: `3px solid ${C.line}`, background: 'rgba(12,194,129,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, color: GRN, boxShadow: r === 4 && totGlow !== undefined ? `0 0 ${34 * ease(f, totGlow, 14)}px ${GRN}` : 'none', outline: r === 4 && totGlow !== undefined && ease(f, totGlow, 14) > 0.1 ? `6px solid ${GRN}` : 'none' }}>
                {pop(f, totT(r)) > 0 && totT(r) < 99999 && <span style={{ transform: `scale(${Math.min(1.1, pop(f, totT(r)))})` }}>{TOT[ri]}</span>}
              </div>
            )}
          </div>
        );
      })}
      {hl.map((h, i) => {
        const p = ease(f, h.from, 10) * (h.to !== undefined ? fadeTo(f, h.to, 0, 10) : 1);
        if (p < 0.01) return null;
        const pl = h.pulse ? 0.5 + 0.5 * Math.sin((f - h.from) / 5) : 1;
        return <div key={i} style={{ position: 'absolute', left: cellX(h.c0) - 4, top: rowY(h.r) - 5, width: (h.c1 - h.c0 + 1) * CW, height: CH + 10, boxSizing: 'border-box', borderRadius: 18, border: `8px solid ${h.color}`, opacity: p * (0.55 + 0.45 * pl), background: h.color === VIO ? 'rgba(123,97,255,0.12)' : 'rgba(12,194,129,0.12)' }} />;
      })}
    </div>
  );
};

const WORK3 = ['1', '1 + 2 = 3', '3 + 3 = 6', '6 + 4 = 10', '10 + 5 = 15', '15 + 6 = 21', '21 + 7 = 28', '28 + 8 = 36', '36 + 9 = 45'];
const WORK4 = ['1', '1 + 3 = 4', '4 + 6 = 10', '10 + 10 = 20', '20 + 15 = 35', '35 + 21 = 56', '56 + 28 = 84', '84 + 36 = 120', '120 + 45 = 165'];

/** Working strip: shows the latest started working text. */
const Working: React.FC<{ times: number[]; items: string[]; y: number; end?: number }> = ({ times, items, y, end }) => {
  const f = useCurrentFrame();
  let k = -1;
  times.forEach((t, i) => {
    if (f >= t) k = i;
  });
  if (k < 0) return null;
  const o = end !== undefined ? fadeTo(f, end, 0, 10) : 1;
  return (
    <div style={{ position: 'absolute', left: 0, top: y, width: 1920, display: 'flex', justifyContent: 'center', opacity: o }}>
      <div key={k} style={{ ...fadeUp(f, times[k], 6), background: C.card, border: `5px solid ${GRN}`, borderRadius: 999, padding: '4px 44px', fontSize: 64, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>{items[k]}</div>
    </div>
  );
};

// ---------- scenes ----------
const EX = ['1', '3', '3', '4'];
const EXS: StepK[] = ['u', '=', 'u'];
const BIG = 120;
const EXX = 960 - rowW(4, BIG) / 2;

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (p: string, off = 0, nth = 0) => wf(scene, 0, p, off, nth);
  const card = w('can you');
  const d = [w('one', -12), w('three'), w('three', 0, 1), w('four')];
  return (
    <>
      <QCard x={QX} y={QY} w={QW} start={card} />
      <ChoiceRow x={QX} y={CY} start={(i) => w('count') + i * 5} />
      <TileRow x={EXX} y={580} digits={EX} steps={EXS} size={BIG} start={-30} starts={d} stepStarts={[d[1] + 6, d[2] + 6, d[3] + 6]} dy={-220 * (1 - ease(f, card - 6, 20))} />
      <TextRow x={EXX + rowW(4, BIG) + 60} y={560} start={w('count')} size={130} color={GRN} weight={900}>?</TextRow>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = wf(scene, 2, 'one three three four');
  return (
    <>
      <QCard x={QX} y={QY} w={QW} start={-30} m={wf(scene, 1, 'greater than')} />
      <ChoiceRow x={QX} y={CY} start={() => -30} pulse={(i) => wf(scene, 2, 'choices') + i * 5} />
      <TileRow x={EXX} y={580} digits={EX} steps={EXS} size={BIG} start={-30} stepStart={-60} dy={-16 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - l2) / 30)))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (p: string, off = 0, nth = 0) => wf(scene, 0, p, off, nth);
  const b = (p: string, off = 0, nth = 0) => wf(scene, 1, p, off, nth);
  const d = [b('one'), b('three'), b('four'), b('three', 0, 1)];
  const last = b('last three');
  return (
    <>
      <QCard x={QX} y={QY} w={QW} start={-30} />
      <ChoiceRow x={QX} y={CY} start={() => -30} />
      <Chip x={960} y={500} start={a('stay')} color={GRN} size={56} cx>
        <span>same</span>
        <span style={{ opacity: ease(f, a('get bigger'), 8) }}>or bigger,</span>
        <span style={{ opacity: ease(f, a('never drop'), 8), color: RED }}>never drop</span>
      </Chip>
      <TileRow x={170} y={670} digits={EX} steps={EXS} size={100} start={a('moving')} stepStarts={[a('get bigger'), a('stay'), a('get bigger')]} />
      <TickMark x={820} y={726} start={a('never drop')} s={30} />
      <WinD from={d[0] - 6}>
        <TileRow x={1060} y={670} digits={['1', '3', '4', '3']} kinds={['d', 'd', 'd', f >= last ? 'bad' : 'd']} steps={['u', 'u', 'd']} size={100} start={-30} starts={d} stepStarts={[d[1] + 4, d[2] + 4, last]} />
        <XMark x={1715} y={726} start={b('out')} s={30} />
      </WinD>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={150} w={1080} size={52} start={-30} />
    <ChoiceRow x={90} y={530} start={() => -30} size={50} />
    <TileRow x={90 + 540 - rowW(4, 110) / 2} y={680} digits={EX} steps={EXS} size={110} start={-30} stepStart={-60} />
    <Countdown scene={scene} seconds={5} x={1540} y={480} tick={TICK} />
  </>
);

const Zero: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b = (p: string, off = 0, nth = 0) => wf(scene, 1, p, off, nth);
  const ask = wf(scene, 0, 'zero');
  const none = b('no zeros');
  const sx = 960 - rowW(10, 100, 50) / 2;
  return (
    <>
      <TileRow x={sx} y={170} digits={range(10).map(String)} kinds={range(10).map((i) => (i === 0 && f >= none ? 'bad' : 'd'))} size={100} pad={50} start={wf(scene, 0, 'welcome', -4)} />
      <TextRow x={sx + 50} y={295} start={ask} end={b('the first', -6)} size={120} color={GRN} weight={900} w={100} align="center">?</TextRow>
      <WinD from={b('the first')}>
        <TileRow x={300} y={350} digits={['0', '_', '_', '_']} kinds={['bad', 'blank', 'blank', 'blank']} size={100} start={b('first digit')} />
        <XMark x={940} y={406} start={b("can't")} s={30} />
        <TextRow x={1020} y={372} start={b("can't")} size={56} color={RED}>can't start with 0</TextRow>
      </WinD>
      <TileRow x={300} y={530} digits={['3', '0']} kinds={['d', 'bad']} steps={['d']} size={100} start={b('no digit after')} stepStart={b('smaller')} />
      <XMark x={940} y={586} start={b('smaller')} s={30} />
      <TextRow x={1020} y={552} start={b('smaller')} size={56} color={RED}>can't drop to 0</TextRow>
      <XMark x={sx + 50} y={226} start={none} s={44} />
      <Chip x={960} y={715} start={b('zeros')} color={GRN} size={58} pad={36} cx>digits 1 to 9 only</Chip>
    </>
  );
};

/** Numbers that pop in one after another between two frames. */
const NumList: React.FC<{ from: number; dur: number; nums: number[]; y: number }> = ({ from, dur, nums, y }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, top: y, width: 1920, display: 'flex', justifyContent: 'center', gap: 44, fontSize: 60, fontWeight: 900, color: VIO }}>
      {nums.map((n, i) => <span key={n} style={{ opacity: ease(f, from + (i * dur) / nums.length, 6) }}>{n}</span>)}
    </div>
  );
};

const TableShort: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const six = w(3, 'six');
  const one = w(3, 'one');
  const c2 = [NEVER, w(2, 'nine ways'), w(3, 'eight ways'), w(3, 'seven'), six, ...[1, 2, 3, 4].map((k) => six + ((one - six) * k) / 5), one];
  const cellT = (r: number, c: number) => (r === 1 ? w(1, 'one through') + (c - 1) * 3 : r === 2 ? c2[c] : NEVER);
  const totT = (r: number) => (r === 1 ? w(1, 'nine numbers') : r === 2 ? w(3, 'forty five') : NEVER);
  return (
    <>
      <Table gridT={w(0, 'build')} cellT={cellT} totT={totT} rowHl={{ r: 1, from: w(0, 'each row'), to: w(0, 'each column') }}
        hl={[{ r: 0, c0: 1, c1: 9, color: VIO, from: w(0, 'column'), to: w(1, 'with') }, { r: 1, c0: 1, c1: 9, color: GRN, from: w(1, 'one in each'), to: w(2, 'two') }, { r: 2, c0: 1, c1: 1, color: VIO, from: w(2, 'one'), to: w(3, 'starting') }, { r: 2, c0: 2, c1: 2, color: VIO, from: w(3, 'two'), to: w(3, 'seven') }]} />
      <WinD from={w(2, 'one through')} to={w(3, 'starting')}>
        <NumList from={w(2, 'one through')} dur={40} nums={range(9).map((i) => 11 + i)} y={690} />
      </WinD>
      <WinD from={w(3, 'two')} to={w(3, 'nine plus', -10)}>
        <NumList from={w(3, 'two')} dur={24} nums={range(8).map((i) => 22 + i)} y={690} />
      </WinD>
      <Eq x={560} y={690} size={72} parts={[
        { tex: '9', start: w(3, 'nine plus') },
        { tex: '+ \\ 8', start: w(3, 'eight', 0, 1) },
        { tex: '+ \\ \\cdots', start: w(3, 'down to one', 0, 1) },
        { tex: '+ \\ 1', start: w(3, 'one', 0, 1) },
        { tex: '{}= 45', start: w(3, 'forty five'), color: GRN },
      ]} />
    </>
  );
};

const TableTrick: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const run = ['forty five', 'thirty six', 'twenty eight', 'twenty one', 'fifteen', 'ten', 'six', 'three', 'one'].map((p) => w(3, p)); // column 1 first
  const six = w(1, 'six');
  const cellT = (r: number, c: number) => (r <= 2 ? -999 : r === 3 ? (c === 7 ? six : run[c - 1]) : NEVER);
  const totT = (r: number) => (r <= 2 ? -999 : NEVER);
  const hl: Hl[] = [
    { r: 3, c0: 7, c1: 7, color: GRN, from: w(0, 'seven'), to: w(3, 'running') },
    { r: 2, c0: 7, c1: 9, color: VIO, from: w(1, 'the two digit row'), to: w(3, 'running') },
    ...run.map((t, i): Hl => ({ r: 2, c0: i + 1, c1: 9, color: VIO, from: t - 4, to: (i === 0 ? NEVER : run[i - 1]) - 8 })),
  ];
  const ex: [string, string, number][] = [['7', '7', 0], ['7', '8', 0], ['7', '9', 0], ['8', '8', 1], ['8', '9', 1], ['9', '9', 2]];
  const grp = [w(1, 'seven'), w(1, 'eight'), w(1, 'nine')];
  return (
    <>
      <Table gridT={-30} cellT={cellT} totT={totT} hl={hl} />
      <WinD from={w(0, 'three digits')} to={grp[0] - 6}>
        <TileRow x={960 - rowW(3, 100) / 2} y={680} digits={['7', '_', '_']} kinds={['pad', 'blank', 'blank']} size={100} start={-30} starts={[w(0, 'seven'), w(0, 'three digits'), w(0, 'three digits', 5)]} />
      </WinD>
      <WinD from={grp[0]} to={w(1, 'three', -8)}>
        {ex.map(([a, b, g], i) => (
          <TileRow key={i} x={120 + i * 290} y={690} digits={['7', a, b]} kinds={['pad', 'd', 'd']} size={74} pad={8} start={grp[g] + (i % 3) * 4} />
        ))}
      </WinD>
      <Eq x={660} y={690} size={76} end={w(2, 'adds', -8)} parts={[
        { tex: '3', start: w(1, 'three') },
        { tex: '+ \\ 2', start: w(1, 'two', 0, 1) },
        { tex: '+ \\ 1', start: w(1, 'one') },
        { tex: '{}= 6', start: six, color: GRN },
      ]} />
      <TextRow x={960} y={700} start={w(2, 'adds')} end={run[8] - 8} size={56} w={1700} align="center">
        add the row above, from its own column to the right
      </TextRow>
      <Working times={[...run].reverse()} items={WORK3} y={690} />
    </>
  );
};

const TableFour: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const run = ['one hundred sixty five', 'one hundred twenty', 'eighty four', 'fifty six', 'thirty five', 'twenty', 'ten', 'four', 'one'].map((p) => w(1, p));
  const said = w(5, 'numbers');
  const cellT = (r: number, c: number) => (r <= 3 ? -999 : run[c - 1]);
  const totT = (r: number) => (r <= 2 ? -999 : r === 3 ? run[0] : said);
  const go = w(2, 'one hundred sixty five');
  const small = w(3, 'thirty five');
  const hl: Hl[] = [
    ...run.map((t, i): Hl => ({ r: 3, c0: i + 1, c1: 9, color: VIO, from: t - 4, to: (i === 0 ? w(2, 'now') + 8 : run[i - 1]) - 8 })),
    { r: 4, c0: 1, c1: 2, color: GRN, from: go, to: w(3, 'eighty four') },
    { r: 4, c0: 3, c1: 4, color: GRN, from: w(3, 'eighty four'), to: small },
    { r: 4, c0: 5, c1: 9, color: GRN, from: small, to: w(4, 'so') },
  ];
  return (
    <>
      <Table gridT={-30} cellT={cellT} totT={totT} hl={hl} rowHl={{ r: 4, from: w(0, 'four digits'), to: w(1, "that's") }} totGlow={said} />
      <TextRow x={960} y={700} start={w(0, 'running')} end={w(1, "that's")} size={56} w={1700} align="center">
        running totals of the 3-digit row, from the right
      </TextRow>
      <Working times={[...run].reverse()} items={WORK4} y={690} end={w(2, 'start with')} />
      <Eq x={90} y={606} size={60} parts={[
        { tex: '165', start: go },
        { tex: '+ \\ 120', start: w(2, 'one hundred twenty') },
        { tex: '{}= 285', start: w(2, 'two hundred eighty five'), color: GRN },
      ]} />
      <Eq x={760} y={606} size={60} parts={[
        { tex: '84', start: w(3, 'eighty four') },
        { tex: '+ \\ 56', start: w(3, 'fifty six') },
        { tex: '{}= 140', start: w(3, 'one hundred forty'), color: GRN },
      ]} />
      <Eq x={90} y={686} size={60} parts={[
        { tex: '35', start: small },
        { tex: '+ \\ 20', start: w(3, 'twenty') },
        { tex: '+ \\ 10', start: w(3, 'ten') },
        { tex: '+ \\ 4', start: w(3, 'four', 0, 1) },
        { tex: '+ \\ 1', start: w(3, 'one', 0, 1) },
        { tex: '{}= 70', start: w(3, 'seventy'), color: GRN },
      ]} />
      <Eq x={90} y={768} size={66} parts={[
        { tex: '285', start: w(4, 'two hundred') },
        { tex: '+ \\ 140', start: w(4, 'one hundred') },
        { tex: '+ \\ 70', start: w(4, 'seventy') },
        { tex: '{}= 495', start: said, color: OK },
      ]} />
      <Chip x={1080} y={758} start={w(5, 'choice c')} color={OK} size={54} solid>Choice C</Chip>
      <Confetti x={1590} y={735} start={w(5, 'choice c')} seed={7} />
      <Badge x={1590} y={735} value="495" start={said} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- solution 2 ----------
const Forced: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const S = 120;
  const pitch = S + Math.round(S * 0.58);
  const x0 = 960 - rowW(4, S) / 2;
  const loose: [string, number, number][] = [['3', w(1, 'three'), 1], ['4', w(1, 'four'), 3], ['1', w(1, 'one'), 0], ['3', w(1, 'three', 0, 1), 2]];
  const slide = w(1, 'never drops');
  const placed = w(1, 'one three three four');
  return (
    <>
      <WinD from={w(0, 'skip')} to={w(1, 'say')}>
        <TileRow x={x0} y={210} digits={['_', '_', '_', '_']} size={S} start={w(0, 'skip')} />
        <TileRow x={960 - rowW(9, 100, 50) / 2} y={450} digits={range(9).map((i) => String(i + 1))} size={100} pad={50} start={w(0, 'one')} />
        <Chip x={960} y={640} start={w(0, 'repeats')} color={GRN} size={56} cx>repeats OK</Chip>
      </WinD>
      <WinD from={w(1, 'three', -4)}>
        {loose.map(([d, t, to], i) => {
          const p = ease(f, slide + i * 4, 24);
          return <TileRow key={i} x={x0 + (i + (to - i) * p) * pitch} y={200 + 180 * p} digits={[d]} size={S} start={t} />;
        })}
        {EXS.map((k, i) => k && (
          <div key={i} style={{ position: 'absolute', left: x0 + i * pitch + S + (pitch - S - 44) / 2, top: 380 + 45, opacity: ease(f, placed + i * 6, 8) }}><StepIcon k={k} size={44} /></div>
        ))}
      </WinD>
      <TextRow x={960} y={190} start={w(2, 'order')} size={64} color={GRN} weight={900} w={1400} align="center">the order is forced</TextRow>
      <TextRow x={960} y={560} start={w(2, 'how many')} size={56} color={MUTED} w={1400} align="center">how many of each digit?</TextRow>
      {[['1', 'one'], ['3', 'two'], ['4', 'one']].map(([d, n], i) => (
        <Chip key={d} x={960 + (i - 1) * 400} y={670} start={w(2, 'each digit', i * 6)} color={VIO} size={60} pad={36} cx>
          <span>{d}:</span><span>{n}</span>
        </Chip>
      ))}
    </>
  );
};

// ---------- dots, boxes and dividers ----------
const BY = 230;
const BH = 150;
/** Boxes with dots; the walls between boxes are the dividers. At `slideT` boxes fade and everything slides into one row of spots. */
const BoxRow: React.FC<{ labels: string[]; sym: string; boxT: (i: number) => number; labelT: (i: number) => number; dotT: (i: number) => number; landT?: (i: number) => number; wallT: number; slideT: number; spotT: number }> = ({ labels, sym, boxT, labelT, dotT, landT, wallT, slideT, spotT }) => {
  const f = useCurrentFrame();
  const n = labels.length;
  const pitch = Math.min(180, 1640 / n);
  const bw = pitch - 32;
  const x0 = 960 - (n * pitch - 32) / 2;
  const bc = (i: number) => x0 + i * pitch + bw / 2;
  const sp = 120;
  const sc = (k: number) => 960 + (k - (sym.length - 1) / 2) * sp;
  const mv = ease(f, slideT, 24);
  const lerp = (a: number, b: number) => a + (b - a) * mv;
  const cy = BY + BH / 2;
  let box = 0;
  const dots: { k: number; b: number }[] = [];
  const walls: number[] = [];
  [...sym].forEach((c, k) => {
    if (c === '|') { walls.push(k); box++; } else dots.push({ k, b: box });
  });
  if (walls.length !== n - 1) throw new Error('one divider between each pair of boxes');
  return (
    <Stage>
      <g opacity={1 - mv}>
        {labels.map((l, i) => (
          <g key={l}>
            <rect x={x0 + i * pitch} y={BY} width={bw} height={BH} rx={22} fill={C.card} stroke="#c9cfdd" strokeWidth={5} opacity={ease(f, boxT(i), 10)} />
            <text x={bc(i)} y={BY + BH + 56} textAnchor="middle" fontFamily={DIGITS_FONT} fontWeight={900} fontSize={58} fill={VIO} opacity={ease(f, labelT(i), 8)}>{l}</text>
          </g>
        ))}
      </g>
      {walls.map((k, i) => (
        <rect key={k} x={lerp(x0 + (i + 1) * pitch - 16, sc(k)) - 8} y={BY + 5} width={16} height={BH - 10} rx={8} fill={VIO} opacity={ease(f, wallT + i * 3, 8)} />
      ))}
      {dots.map((d, i) => {
        const same = dots.filter((e) => e.b === d.b);
        const tx = bc(d.b) + (same.indexOf(d) - (same.length - 1) / 2) * 62;
        const lp = landT ? ease(f, landT(i), 16) : 1;
        const hx = 960 + (i - 1.5) * 100;
        const p = pop(f, dotT(i));
        return p > 0 ? <circle key={d.k} cx={lerp(hx + (tx - hx) * lp, sc(d.k))} cy={175 + (cy - 175) * lp} r={27 * Math.min(1.1, p)} fill={GRN} /> : null;
      })}
      {[...sym].map((_, k) => (
        <text key={k} x={sc(k)} y={BY + BH + 56} textAnchor="middle" fontFamily={DIGITS_FONT} fontWeight={900} fontSize={50} fill={MUTED} opacity={ease(f, spotT + k * 2, 6)}>{k + 1}</text>
      ))}
    </Stage>
  );
};

const NINE = range(9).map((i) => String(i + 1));

const Dots: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const land = [w(1, 'one dot'), w(1, 'two in'), w(1, 'two in', 8), w(1, 'one in')];
  const l4 = w(4, 'choose');
  const l6 = w(6, 'divide');
  const l8 = w(8, 'when the table');
  const c12 = w(6, 'twelve');
  const ten = w(6, 'ten');
  const again = w(7, 'again');
  return (
    <>
      <WinD from={-20} to={l6}>
        <BoxRow labels={NINE} sym="•||••|•|||||" boxT={(i) => w(0, 'nine boxes', i * 2 - 6)} labelT={(i) => w(0, 'one to nine', i * 2)} dotT={(i) => w(0, 'four dots', i * 5)} landT={(i) => land[i]}
          wallT={w(2, 'eight dividers')} slideT={w(2, 'nine boxes', 6)} spotT={w(2, 'twelve')} />
      </WinD>
      <WinD from={w(1, 'one')} to={w(2, 'write')}>
        <TileRow x={960 - rowW(4, 110) / 2} y={560} digits={EX} size={110} start={-30} />
      </WinD>
      <Chip x={960} y={470} start={w(2, 'twelve')} end={l4} color={GRN} size={58} pad={40} cx>4 dots + 8 dividers = 12 spots</Chip>
      <WinD from={w(3, 'every')} to={l4}>
        <Stage>
          <path d="M 960 590 V 670 M 934 614 L 960 588 L 986 614 M 934 646 L 960 672 L 986 646" stroke={MUTED} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, w(3, 'makes one row'), 8)} />
        </Stage>
        <TileRow x={960 - rowW(4, 110) / 2} y={700} digits={EX} size={110} start={w(3, 'every')} />
      </WinD>
      <WinD from={l4} to={l6}>
        <Eq x={330} y={490} size={80} parts={[
          { tex: '12', start: w(4, 'twelve') },
          { tex: '\\times \\ 11', start: w(4, 'eleven') },
          { tex: '\\times \\ 10', start: w(4, 'ten') },
          { tex: '\\times \\ 9', start: w(4, 'nine') },
        ]} />
        <TextRow x={1080} y={500} start={w(4, 'choices')} size={54} color={MUTED}>dot spots, in order</TextRow>
        <TextRow x={330} y={620} start={w(5, 'each set')} size={54} color={VIO}>the same 4 spots, in every order:</TextRow>
        <Eq x={330} y={720} size={80} parts={[
          { tex: '4', start: w(5, 'four times'), color: VIO },
          { tex: '\\times \\ 3', start: w(5, 'three'), color: VIO },
          { tex: '\\times \\ 2', start: w(5, 'two'), color: VIO },
          { tex: '\\times \\ 1', start: w(5, 'one'), color: VIO },
          { tex: '{}= 24', start: w(5, 'twenty four'), color: VIO },
        ]} />
      </WinD>
      <WinD from={l6} to={l8}>
        <Frac x={560} y={270} size={100} bar={l6}
          num={[{ t: '12', at: l6, cut: c12 }, { t: '11', at: l6 }, { t: '10', at: l6, cut: ten, sub: '5', subAt: w(6, 'five') }, { t: '9', at: l6 }]}
          den={[{ t: '4', at: l6, cut: w(6, 'four', 0, 1) }, { t: '3', at: l6, cut: w(6, 'three') }, { t: '2', at: l6, cut: w(6, 'two') }, { t: '1', at: l6 }]} />
        <Eq x={560} y={640} size={96} parts={[
          { tex: '{}= 11', start: w(7, 'eleven') },
          { tex: '\\times \\ 5', start: w(7, 'five') },
          { tex: '\\times \\ 9', start: w(7, 'nine') },
          { tex: '{}= 495', start: again, color: OK },
        ]} />
        <TickMark x={1680} y={700} start={again + 6} s={42} />
        <Chime start={lineEnd(scene, 7)} />
      </WinD>
      <WinD from={l8}>
        <Chip x={960} y={210} start={w(8, 'when the table')} color={GRN} size={58} pad={36} cx>table too tall? count dots and dividers</Chip>
        <Chip x={960} y={400} start={w(8, 'stars')} color={VIO} size={110} pad={70} cx solid>stars and bars</Chip>
        <div style={{ position: 'absolute', left: 520, top: 640, display: 'flex', alignItems: 'center', gap: 22, fontSize: 60, fontWeight: 800, ...fadeUp(f, w(8, 'stars', 6)) }}>
          <svg width={60} height={60}><circle cx={30} cy={30} r={26} fill={GRN} /></svg>= stars
        </div>
        <div style={{ position: 'absolute', left: 1100, top: 640, display: 'flex', alignItems: 'center', gap: 22, fontSize: 60, fontWeight: 800, ...fadeUp(f, w(8, 'bars')) }}>
          <svg width={30} height={90}><rect x={5} y={0} width={20} height={90} rx={10} fill={VIO} /></svg>= bars
        </div>
      </WinD>
    </>
  );
};

// ---------- traps ----------
/** One trap at a time: letter, value and the wrong idea, struck when the voice says why it fails. */
const Trap: React.FC<{ letter: string; value: string; from: number; to?: number; valueT: number; idea: string; ideaT: number; strike: number; children: React.ReactNode }> = ({ letter, value, from, to, valueT, idea, ideaT, strike, children }) => {
  const f = useCurrentFrame();
  return (
    <WinD from={from} to={to}>
      <div style={{ position: 'absolute', left: 80, top: 140, width: 1760, height: 690, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <div style={{ position: 'absolute', left: 130, top: 170, display: 'flex', alignItems: 'center', gap: 34, whiteSpace: 'nowrap', fontWeight: 900 }}>
        <span style={{ background: RED, color: '#fff', borderRadius: 18, padding: '2px 26px', fontSize: 64 }}>{letter}</span>
        <span style={{ fontSize: 88, lineHeight: 1.1, opacity: ease(f, valueT, 8) }}>{value}</span>
        <span style={{ position: 'relative', marginLeft: 40, fontSize: 60, color: RED, opacity: ease(f, ideaT, 8) }}>
          {idea}
          <span style={{ position: 'absolute', left: -10, top: '50%', height: 9, borderRadius: 5, background: RED, width: `calc(${ease(f, strike, 14)} * (100% + 20px))` }} />
        </span>
      </div>
      {children}
    </WinD>
  );
};

/** Labelled boxes in a row with numbered walls between them. */
const Walls: React.FC<{ labels: string[]; x0: number; pitch: number; y: number; start: number; wallT: (i: number) => number; countT?: (i: number) => number }> = ({ labels, x0, pitch, y, start, wallT, countT }) => {
  const f = useCurrentFrame();
  const bw = pitch - 34;
  return (
    <g opacity={ease(f, start, 10)}>
      {labels.map((l, i) => (
        <g key={l}>
          <rect x={x0 + i * pitch} y={y} width={bw} height={130} rx={20} fill="#fff" stroke="#c9cfdd" strokeWidth={5} />
          <text x={x0 + i * pitch + bw / 2} y={y + 190} textAnchor="middle" fontFamily={DIGITS_FONT} fontWeight={900} fontSize={56} fill={MUTED}>{l}</text>
          {i < labels.length - 1 && (
            <g opacity={ease(f, wallT(i), 6)}>
              <rect x={x0 + (i + 1) * pitch - 25} y={y - 8} width={16} height={146} rx={8} fill={VIO} />
              {countT && <text x={x0 + (i + 1) * pitch - 17} y={y - 26} textAnchor="middle" fontFamily={DIGITS_FONT} fontWeight={900} fontSize={54} fill={VIO} opacity={ease(f, countT(i), 6)}>{i + 1}</text>}
            </g>
          )}
        </g>
      ))}
    </g>
  );
};

const DEN = '4 3 2 1';
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const L = [0, 1, 2, 3].map((i) => w(i, 'choice'));
  const two = w(0, 'two threes');
  const tenth = w(4, 'only nine');
  const noBox = w(4, 'no box');
  const T = 114;
  const tx = 1080;
  const third = tx + 2 * (T + Math.round(T * 0.58)) + T / 2;
  return (
    <>
      <Trap letter="A" value="126" from={L[0]} to={L[1]} valueT={w(0, 'one hundred')} idea="all four digits different" ideaT={w(0, 'all four')} strike={w(0, 'but')}>
        <Frac x={150} y={390} size={74} num={ft('9 8 7 6', w(0, 'different'))} den={ft(DEN, w(0, 'different'))} />
        <Eq x={620} y={450} size={74} parts={[{ tex: '{}= 126', start: w(0, 'different', 10) }]} />
        <TileRow x={tx} y={420} digits={EX} size={T} start={w(0, 'one three three')} />
        <Stage>
          <rect x={third - T * 2.08 - 22} y={398} width={T * 2.58 + 44} height={172} rx={36} fill="none" stroke={OK} strokeWidth={9} opacity={ease(f, two, 8)} />
        </Stage>
        <TextRow x={third - (T * 1.58) / 2} y={620} start={two} size={60} color={OK} weight={900} w={600} align="center">repeats allowed ✓</TextRow>
      </Trap>
      <Trap letter="B" value="330" from={L[1]} to={L[2]} valueT={w(1, 'three hundred')} idea="7 dividers" ideaT={w(1, 'seven dividers')} strike={w(1, 'nine digits')}>
        <TextRow x={150} y={325} start={w(1, 'seven dividers')} size={60}>4 dots + 7 dividers = 11 spots</TextRow>
        <Frac x={1050} y={300} size={68} num={ft('11 10 9 8', w(1, 'dividers', 8))} den={ft(DEN, w(1, 'dividers', 8))} />
        <Eq x={1555} y={350} size={68} parts={[{ tex: '{}= 330', start: w(1, 'dividers', 18) }]} />
        <Stage><Walls labels={NINE.slice(0, 8)} x0={150} pitch={170} y={560} start={w(1, "that's")} wallT={() => w(1, "that's")} /></Stage>
        <TileRow x={1560} y={565} digits={['9']} kinds={['bad']} size={110} start={w(1, 'nine digits')} />
        <TextRow x={1615} y={705} start={w(1, 'nine digits')} size={54} color={RED} w={300} align="center">no box!</TextRow>
      </Trap>
      <Trap letter="D" value="715" from={L[2]} to={L[3]} valueT={w(2, 'seven hundred')} idea="zeros allowed" ideaT={w(2, 'also')} strike={w(2, 'but')}>
        <Chip x={150} y={330} start={w(2, 'ten boxes')} color={VIO} size={56}>10 boxes, 9 dividers</Chip>
        <TextRow x={860} y={338} start={w(2, 'thirteen')} size={60}>4 dots + 9 dividers = 13 spots</TextRow>
        <TileRow x={240} y={560} digits={['0', '3', '3', '4']} kinds={['bad', 'd', 'd', 'd']} size={T} start={-30} starts={[w(2, 'zero'), w(2, 'three'), w(2, 'three', 0, 1), w(2, 'four')]} />
        <Stage><path d="M 960 624 h 100 M 1032 596 l 30 28 l -30 28" stroke={MUTED} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, w(2, 'only make'), 8)} /></Stage>
        <TileRow x={1130} y={560} digits={['3', '3', '4']} size={T} pad={20} start={w(2, 'three hundred')} />
        <TextRow x={1130 + rowW(3, T, 20) / 2} y={715} start={w(2, 'three hundred', 20)} size={60} color={RED} weight={900} w={600} align="center">only 3 digits ✗</TextRow>
      </Trap>
      <Trap letter="E" value="1001" from={L[3]} valueT={w(3, 'one thousand')} idea="10 boxes, 10 dividers" ideaT={w(3, 'ten boxes')} strike={tenth}>
        <WinD from={w(3, 'ten boxes')}>
          <TextRow x={960} y={690} start={w(3, 'fourteen')} end={w(4, 'only nine')} size={64} w={1600} align="center">4 dots + 10 dividers = 14 spots</TextRow>
          <Stage>
            <Walls labels={range(10).map(String)} x0={130} pitch={160} y={440} start={w(3, 'ten boxes')} wallT={(i) => w(3, 'ten dividers', i * 2)} countT={(i) => w(4, 'only nine', i * 3)} />
            <rect x={130 + 1600 - 25} y={432} width={16} height={146} rx={8} fill={VIO} opacity={ease(f, w(3, 'ten dividers', 18), 6) * (1 - 0.6 * ease(f, tenth + 24, 8))} />
          </Stage>
          <XMark x={130 + 1600 - 17} y={505} start={tenth + 24} s={30} />
          <TextRow x={960} y={690} start={w(4, 'walls')} size={58} w={1600} align="center" end={w(4, 'and zero')}>10 boxes, only 9 walls between them</TextRow>
          <XMark x={130 + 63} y={505} start={noBox} s={50} />
          <TextRow x={960} y={690} start={w(4, 'and zero', 10)} size={58} color={RED} w={1600} align="center">and 0 needs no box here</TextRow>
        </WinD>
      </Trap>
    </>
  );
};

// ---------- variant ----------
const VX = ['1', '1', '5', '7'];
const VXS: StepK[] = ['=', 'u', 'u'];
const VariantCard: React.FC<{ x: number; y: number; w: number; start?: number; size?: number }> = ({ x, y, w, start = -30, size = 60 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '30px 46px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', textAlign: 'center', ...fadeUp(f, start) }}>
      How many four-digit numbers never drop and use <span style={{ color: GRN, fontWeight: 900 }}>only odd digits</span>, like 1157?
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const w = (p: string, off = 0, nth = 0) => wf(scene, 0, p, off, nth);
  const d = [w('one'), w('one', 8), w('five'), w('seven', 8)];
  return (
    <>
      <VariantCard x={210} y={180} w={1500} start={w('your')} />
      <Chip x={960} y={450} start={w('only odd')} color={GRN} size={58} pad={36} cx>1, 3, 5, 7, 9</Chip>
      <TileRow x={EXX} y={620} digits={VX} steps={VXS} size={BIG} start={-30} starts={d} stepStarts={d.slice(1).map((t) => t + 4)} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard x={90} y={190} w={1080} />
    <TileRow x={90 + 540 - rowW(4, BIG) / 2} y={600} digits={VX} steps={VXS} size={BIG} start={-30} stepStart={-60} />
    <Countdown scene={scene} seconds={5} x={1540} y={480} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  const odd = ['one', 'three', 'five', 'seven', 'nine'].map((p) => w(0, p));
  const eight = w(1, 'eight spots');
  const done = w(4, 'seventy', 10);
  return (
    <>
      <BoxRow labels={['1', '3', '5', '7', '9']} sym="••||•|•|" boxT={(i) => odd[i] - 4} labelT={(i) => odd[i]} dotT={(i) => w(1, 'four dots', i * 5)} wallT={w(1, 'four dividers')} slideT={w(1, 'dividers make')} spotT={eight} />
      <Chip x={960} y={490} start={w(0, 'just five')} end={w(1, 'four dots', -4)} color={VIO} size={60} pad={40} cx>5 boxes</Chip>
      <Chip x={960} y={470} start={eight} color={GRN} size={58} pad={40} cx>4 dots + 4 dividers = 8 spots</Chip>
      <Frac x={250} y={640} size={76}
        num={[{ t: '8', at: w(2, 'eight'), cut: w(3, 'eight') }, { t: '7', at: w(2, 'seven') }, { t: '6', at: w(2, 'six'), cut: w(3, 'six'), sub: '2', subAt: w(3, 'two', 0, 1) }, { t: '5', at: w(2, 'five') }]}
        den={[{ t: '4', at: w(2, 'four', 0, 1), cut: w(3, 'four') }, { t: '3', at: w(2, 'three'), cut: w(3, 'three') }, { t: '2', at: w(2, 'two'), cut: w(3, 'two') }, { t: '1', at: w(2, 'one') }]} bar={w(2, 'over')} />
      <Eq x={760} y={688} size={84} parts={[
        { tex: '{}= 7', start: w(3, 'seven') },
        { tex: '\\times \\ 2', start: w(3, 'two', 0, 2) },
        { tex: '\\times \\ 5', start: w(3, 'five') },
        { tex: '{}= 70', start: done, color: OK },
      ]} />
      <Confetti x={1740} y={715} start={done} seed={11} />
      <Badge x={1740} y={715} value="70" start={done} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, off, nth);
  return (
    <>
      <TextRow x={960} y={180} start={w(0, 'how many')} size={72} color={GRN} weight={900} w={1500} align="center">how many of each digit?</TextRow>
      <TileRow x={200} y={390} digits={EX} steps={EXS} size={110} start={w(0, 'big')} stepStart={w(0, 'number')} />
      <Stage>
        <path d="M 900 452 h 80 M 926 426 l -26 26 l 26 26 M 954 426 l 26 26 l -26 26" stroke={MUTED} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, w(0, 'decided'), 10)} />
        {[['1', 1], ['3', 2], ['4', 1]].map(([d, n], i) => {
          const cx = 1140 + i * 250;
          return (
            <g key={d} opacity={ease(f, w(0, 'how many', i * 8), 12)}>
              <rect x={cx - 100} y={385} width={200} height={130} rx={22} fill={C.card} stroke="#c9cfdd" strokeWidth={5} />
              {range(Number(n)).map((k) => <circle key={k} cx={cx + (k - (Number(n) - 1) / 2) * 66} cy={450} r={26} fill={GRN} />)}
              <text x={cx} y={578} textAnchor="middle" fontFamily={DIGITS_FONT} fontWeight={900} fontSize={58} fill={VIO}>{d}</text>
            </g>
          );
        })}
      </Stage>
      <Chip x={510} y={680} start={w(1, 'each allowed')} color={VIO} size={54} cx>one box per allowed digit</Chip>
      <Chip x={1410} y={680} start={w(1, 'count dots')} color={GRN} size={54} cx>count dots and dividers</Chip>
      <SignOff start={at(scene, 2)} text="Stay level or step up!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  zero: Zero,
  'table-short': TableShort,
  'table-trick': TableTrick,
  'table-four': TableFour,
  forced: Forced,
  dots: Dots,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail (`<slug>-thumb`): the example's tiles with step markers. No answer, no choices, no method.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Same or', <span key="b" style={{ color: RED }}>Bigger?</span>]}>
    <TileRow digits={EX} steps={EXS} size={112} start={-99} stepStart={-99} />
  </ThumbFrame>
);
