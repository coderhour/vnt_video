import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-fifty-thirty-remainder';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const TEAL = C.primary;
/** KaTeX colour helpers: x-part violet, plain number teal, dropped grey, trap red. */
export const V = (s: string) => `\\textcolor{#7b61ff}{${s}}`;
export const T = (s: string) => `\\textcolor{#0cc281}{${s}}`;
export const G = (s: string) => `\\textcolor{#aab0be}{${s}}`;
export const R = (s: string) => `\\textcolor{#ef4343}{${s}}`;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.25} /></Sequence>
);

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 1000, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A row of tex + an optional teal box (empty until `fill`, which then shows `value`). */
export const BoxRow: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; fill?: number; value?: string; ok?: boolean }> = ({ x, y, start, end, tex, size = 72, fill = NEVER, value = '', ok }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  const p = ease(f, fill, 10);
  if (o <= 0) return null;
  const col = ok && p > 0 ? C.green : TEAL;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} />
      <div style={{ minWidth: size * 1.9, height: size * 1.25, boxSizing: 'border-box', border: `6px solid ${col}`, borderRadius: 18, background: p > 0 ? 'rgba(33,196,93,0.12)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 16px' }}>
        {p > 0 && <span style={{ opacity: p, transform: `scale(${0.8 + 0.2 * p})` }}><Tex tex={value} size={size} color={col} /></span>}
      </div>
      {ok && p > 0 && <span style={{ fontSize: size, fontWeight: 900, color: C.green, opacity: p }}>✓</span>}
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '14px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 56 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Arrow: React.FC<{ x: number; y1: number; y2: number; start: number; color?: string }> = ({ x, y1, y2, start, color = C.muted }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0) return null;
  const yy = y1 + (y2 - y1) * p;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <line x1={x} y1={y1} x2={x} y2={yy} stroke={color} strokeWidth={10} strokeLinecap="round" />
      <path d={`M ${x - 22} ${yy - 26} L ${x} ${yy} L ${x + 22} ${yy - 26}`} stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------------------------------------------------------------- the division bar (Figure A)
export const FigA: React.FC<{ top: string; pulse?: number; minus?: number }> = ({ top, pulse = NEVER, minus = NEVER }) => {
  const f = useCurrentFrame();
  const pl = 1 + 0.18 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - pulse) / 40)) * Math.PI));
  const hi = ease(f, minus, 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 260, top: 140, width: 1400, height: 310, boxSizing: 'border-box', background: '#fff', borderRadius: 36, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: `4px solid ${C.line}` }} />
      <div style={{ position: 'absolute', left: 260, top: 155, width: 1400, textAlign: 'center', transform: `scale(${1 + 0.04 * hi})` }}><Tex tex={top} size={110} /></div>
      <div style={{ position: 'absolute', left: 260, top: 325, width: 1400, textAlign: 'center' }}><Tex tex={'\\div\\;(x^2-2x+1)'} size={72} color={C.violet} /></div>
      <Arrow x={960} y1={465} y2={525} start={0} />
      <div style={{ position: 'absolute', left: 660, top: 540, width: 600, height: 130, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, background: '#fff', borderRadius: 999, border: `4px solid ${C.line}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        <Tex tex={'a\\,x\\,+'} size={80} />
        <div style={{ transform: `scale(${pl})`, width: 120, height: 100, border: `6px solid ${TEAL}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: TEAL, background: '#fff' }}>?</div>
      </div>
      <Lbl x={960} y={680} w={600} align="center" size={44} color={TEAL} start={0} end={NEVER}>b is the plain number</Lbl>
    </>
  );
};

// ---------------------------------------------------------------- question card + choices
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: number[] }> = ({ x, y, w, size = 48, marks = [NEVER, NEVER, NEVER] }) => {
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      When <Mark on={marks[0]}><Tex tex={'x^{50}+x^{30}'} size={size} /></Mark> is divided by <span style={{ whiteSpace: 'nowrap' }}><Mark on={marks[1]}><Tex tex={'x^2-2x+1'} size={size} /></Mark>,</span> the remainder is <Mark on={marks[2]}><Tex tex={'ax+b'} size={size} /></Mark>. What is <Tex tex="b" size={size} />?
    </div>
  );
};

export const CH = ['-80', '-79', '-78', '2', '78'];
/** Choices A-E, neutral until `green` (C turns green with a check). `show(i)` = the frame choice i enters. */
export const Choices: React.FC<{ x: number; y: number; size?: number; vertical?: boolean; show?: (i: number) => number; green?: number }> = ({ x, y, size = 52, vertical, show = () => 0, green = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: vertical ? 'column' : 'row', gap: 16 }}>
      {CH.map((c, i) => {
        const o = ease(f, show(i), 10);
        const g = i === 2 ? ease(f, green, 10) : 0;
        const col = g > 0 ? C.green : C.muted;
        return (
          <div key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.06 * g})`, background: g > 0 ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${g > 0 ? C.green : C.line}`, borderRadius: 20, padding: '4px 22px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: col, fontSize: 40, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
            {g > 0 && <span style={{ color: C.green, fontSize: 48, fontWeight: 900 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

/** The swap card, docked top right through s1-climb / s1-pattern. */
export const SwapCard: React.FC<{ start: number; end?: number }> = ({ start, end }) => (
  <>
    <Card x={1400} y={100} w={440} start={start} end={end} border={C.violet} size={44}>
      <div style={{ fontSize: 34, color: C.muted, marginBottom: -6 }}>swap</div>
      <div style={{ textAlign: 'center' }}><Tex tex={'x^2\\to 2x-1'} size={56} /></div>
    </Card>
  </>
);
