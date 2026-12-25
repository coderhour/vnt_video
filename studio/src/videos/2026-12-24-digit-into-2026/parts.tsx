import { staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at as Z, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { GRN, NEVER, RED, VIO, AMB, win } from '../2026-11-15-abcabc-div-88/parts';

export const SLUG = '2026-12-24-digit-into-2026';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export { Z, NEVER };
export type { Scene };

export const TW = 120;
export const TH = 150;
export const STEP = 170;
export const TEAM = [GRN, VIO, GRN, VIO, GRN];
export const x0 = (n: number) => 960 - (((n - 1) * STEP + TW) / 2);

export type Cell = { t: string; c?: string; y?: boolean; o?: number; num?: boolean; dash?: boolean };
/** Digit tiles. y = the yellow new tile; c = team colour (border + digit); num = small muted spot number. */
export const Strip: React.FC<{ x: number; y: number; cells: Cell[]; s?: number; o?: number }> = ({ x, y, cells, s = 1, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: '0 0', opacity: o }}>
    {cells.map((c, i) => (
      <div key={i} style={{ position: 'absolute', left: i * STEP, top: 0, width: TW, height: TH, boxSizing: 'border-box', opacity: c.o ?? 1, background: c.y ? '#fff1b8' : c.dash ? 'transparent' : '#fff', border: `5px ${c.dash ? 'dashed' : 'solid'} ${c.y ? AMB : c.c ?? C.line}`, borderRadius: 18, boxShadow: c.dash ? undefined : '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: c.num ? 72 : 96, fontWeight: 900, color: c.num ? (c.c ?? C.muted) : c.c ?? C.ink, lineHeight: 1 }}>
        {c.t}
      </div>
    ))}
  </div>
);

/** Build tiles for base string s with digit d put at index k. d = '?' for the unknown. team colours by final spot. */
export const cellsOf = (s: string, k: number, d: string, team = false, base = false): Cell[] => {
  const arr = [...s.slice(0, k), d, ...s.slice(k)];
  return arr.map((t, i) => ({ t, y: i === k, c: team ? TEAM[i] : undefined }));
};
export const baseCells = (s: string): Cell[] => [...s].map((t) => ({ t }));

/** The "+" slots around the n base tiles at (y). start(k) = frame each appears. numStart = frame the spot numbers appear. blink = [a, b] pulse window. */
export const Slots: React.FC<{ y: number; n: number; start: (k: number) => number; numStart?: number; blink?: [number, number]; marks?: (k: number) => React.ReactNode; color?: boolean; o?: number }> = ({ y, n, start, numStart = NEVER, blink, marks, color, o = 1 }) => {
  const f = useCurrentFrame();
  const left = x0(n);
  const cx = (k: number) => (k < n ? left + k * STEP - 25 : left + (n - 1) * STEP + TW + 25);
  return (
    <>
      {Array.from({ length: n + 1 }, (_, k) => {
        const p = ease(f, start(k), 10) * o;
        const pulse = blink ? win(f, blink[0] + 8 * k, blink[0] + 8 * k + 26) : 0;
        const col = color ? TEAM[k] : AMB;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: cx(k) - 24, top: y + TH / 2 - 24, width: 48, height: 48, boxSizing: 'border-box', borderRadius: 999, border: `4px solid ${col}`, background: pulse > 0.2 ? '#fff1b8' : '#fff', color: col, fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, transform: `scale(${1 + 0.35 * pulse})`, lineHeight: 1 }}>+</div>
            <div style={{ position: 'absolute', left: cx(k) - 30, width: 60, top: y + TH + 20, textAlign: 'center', fontSize: 48, fontWeight: 900, color: color ? col : C.muted, opacity: ease(f, numStart, 10) * o }}>{k + 1}</div>
            {marks && <div style={{ position: 'absolute', left: cx(k) - 28, top: y + TH + 90 }}>{marks(k)}</div>}
          </div>
        );
      })}
    </>
  );
};

export type RowItem = { label: string; num?: string; start: number; bad?: boolean };
/** The list of numbers found, one row per spot, at the left. */
export const Rows: React.FC<{ items: RowItem[]; title?: string; x?: number; y?: number; hl?: number }> = ({ items, title = 'numbers found', x = 90, y = 140, hl }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 440 }}>
      <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginBottom: 10 }}>{title}</div>
      {items.map((r, i) => {
        const o = ease(f, r.start, 10);
        const g = hl ? ease(f, hl, 12) : 0;
        return (
          <div key={i} style={{ height: 94, display: 'flex', alignItems: 'center', gap: 20, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
            <span style={{ fontSize: 40, fontWeight: 800, color: C.muted, width: 150 }}>{r.label}</span>
            <span style={{ fontSize: 56, fontWeight: 900, color: r.bad ? RED : C.ink, padding: '0 14px', borderRadius: 14, background: !r.bad && g > 0.5 ? C.primarySoft : undefined, border: `4px solid ${r.bad ? RED : !r.bad && g > 0.5 ? GRN : 'transparent'}` }}>{r.bad ? 'none' : r.num}</span>
          </div>
        );
      })}
    </div>
  );
};

export const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; o?: number; variant?: boolean }> = ({ x, y, w, size, o = 1, variant }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
    {variant ? (
      <>Put one more digit into <Tex tex="486" size={size} /> to make a four-digit number. How many different numbers made this way are divisible by <Tex tex="11" size={size} />?</>
    ) : (
      <>Put one more digit into <Tex tex="2026" size={size} /> (at the front, at the end, or between two digits) to make a five-digit number. How many different five-digit numbers made this way are divisible by <Tex tex="11" size={size} />?</>
    )}
  </div>
);

export const CHOICES = [2, 3, 4, 5, 8];
export type CMark = { c: 'red' | 'green'; a: number };
export const ChoiceRow: React.FC<{ x: number; y: number; size?: number; marks?: Record<number, CMark>; show?: (i: number) => number }> = ({ x, y, size = 56, marks = {}, show = () => -30 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24 }}>
      {CHOICES.map((c, i) => {
        const o = ease(f, show(i), 10);
        const m = marks[i];
        const p = m ? ease(f, m.a, 8) : 0;
        const on = p > 0.5;
        const green = on && m.c === 'green';
        return (
          <div key={c} style={{ opacity: o, transform: `translateY(${(1 - o) * 16}px) scale(${1 + 0.06 * p})` }}>
            <div style={{ background: green ? C.green : on ? 'rgba(239,67,67,0.12)' : C.card, border: `5px solid ${green ? C.green : on ? RED : C.line}`, borderRadius: 20, padding: '8px 24px', fontSize: size, fontWeight: 800, color: green ? '#fff' : C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
              <span style={{ color: green ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {c}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Shows its children (absolutely placed) only between frames a and b. */
export const Ph: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0.001) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
