import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-lamp-rows-and-columns';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const L = (s: Scene, i: number, t = 0) => at(s, i, t);

export const GOLD = '#ffd23f';
export const SLATE = '#4a5568';
export const PURPLE = '#7b61ff';
export const ORANGE = '#f59e0b';
export const DGREY = '#8a91a0';

// ---------------------------------------------------------------- one lamp
export const Lamp: React.FC<{ x: number; y: number; on: boolean; r?: number; op?: number }> = ({ x, y, on, r = 46, op = 1 }) => (
  <g opacity={op}>
    {on && (
      <>
        <circle cx={x} cy={y} r={r * 1.55} fill={GOLD} opacity={0.22} />
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI) / 4;
          return <line key={i} x1={x + Math.cos(a) * r * 1.18} y1={y + Math.sin(a) * r * 1.18} x2={x + Math.cos(a) * r * 1.42} y2={y + Math.sin(a) * r * 1.42} stroke={GOLD} strokeWidth={r / 7} strokeLinecap="round" />;
        })}
      </>
    )}
    <circle cx={x} cy={y} r={r} fill={on ? GOLD : SLATE} stroke={on ? '#d9a400' : '#2d3748'} strokeWidth={on ? r / 9 : r / 14} />
    {on && <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.22} fill="#fff" opacity={0.6} />}
  </g>
);

// ---------------------------------------------------------------- the grid
export type Press = { f: number; k: 'r' | 'c'; i: number };
export const pr = (k: 'r' | 'c', i: number, f: number): Press => ({ f, k, i });
export type St = 'und' | 'press' | 'skip' | 'x2' | 'q';
export type Out = { k: 'r' | 'c'; i: number; from: number; to?: number; color?: string };
export type RingSpec = { r: number; c: number; from: number; to?: number; color?: string };

export const lx = (c: number) => 330 + 130 * (c - 1);
export const ly = (r: number) => 300 + 130 * (r - 1);
export const rbx = 170; // row button x
export const cby = 170; // column button y

const effective = (presses: Press[], resets: number[], f: number) => {
  const last = Math.max(-1, ...resets.filter((x) => x <= f));
  return presses.filter((p) => p.f > last && p.f <= f + 40);
};
const flipAt = (p: Press, r: number, c: number) => p.f + 3 + 2 * (p.k === 'r' ? c - 1 : r - 1);
/** picture of the grid at frame f: rows of 0/1 */
export const picAt = (R: number, Cn: number, presses: Press[], resets: number[], f: number) => {
  const ps = effective(presses, resets, f);
  return Array.from({ length: R }, (_, ri) =>
    Array.from({ length: Cn }, (_, ci) => {
      const r = ri + 1, c = ci + 1;
      return ps.filter((p) => (p.k === 'r' ? p.i === r : p.i === c) && flipAt(p, r, c) <= f).length % 2;
    }),
  );
};

const Btn: React.FC<{ x: number; y: number; st: St; arrow: string; size?: number }> = ({ x, y, st, arrow, size = 72 }) => {
  const fill = st === 'press' ? PURPLE : '#fff';
  const col = st === 'press' ? '#fff' : st === 'x2' || st === 'skip' ? DGREY : C.ink;
  const text = st === 'x2' ? '×2' : st === 'skip' ? '–' : arrow;
  return (
    <g>
      <rect x={x - size / 2} y={y - size / 2} width={size} height={size} rx={size * 0.22} fill={st === 'skip' ? '#e9ebf1' : fill} stroke={st === 'press' || st === 'x2' ? PURPLE : '#b6bcc9'} strokeWidth={5} />
      <text x={x} y={y + 2} textAnchor="middle" dominantBaseline="central" fontSize={st === 'x2' ? 36 : 46} fontWeight={900} fill={col}>{text}</text>
    </g>
  );
};

export const LampGrid: React.FC<{
  R?: number; Cn?: number; tx?: number; ty?: number; s?: number; from?: number; presses?: Press[]; resets?: number[];
  dim?: (r: number, f: number) => number; outs?: Out[]; rings?: RingSpec[]; bst?: (b: number, f: number) => St | undefined;
  pic?: { rows: string[]; from: number; to?: number }; dots?: number; dotsTo?: number; noButtons?: boolean;
}> = ({ R = 4, Cn = 4, tx = 0, ty = 0, s = 1, from = 0, presses = [], resets = [], dim, outs = [], rings = [], bst, pic, dots = NEVER, dotsTo = NEVER, noButtons }) => {
  const f = useCurrentFrame();
  const base = picAt(R, Cn, presses, resets, f);
  const useOv = pic && f >= pic.from && f < (pic.to ?? NEVER);
  const ps = effective(presses, resets, f);
  const state = (b: number): St => {
    const o = bst?.(b, f);
    if (o) return o;
    const k = b < R ? 'r' : 'c', i = b < R ? b + 1 : b - R + 1;
    const n = ps.filter((p) => p.k === k && p.i === i && p.f <= f).length;
    return n === 0 ? 'und' : n % 2 ? 'press' : 'x2';
  };
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, from, 10) }}>
      <g transform={`translate(${tx} ${ty}) scale(${s})`}>
        {!noButtons && Array.from({ length: R }, (_, ri) => <Btn key={`r${ri}`} x={rbx} y={ly(ri + 1)} st={state(ri)} arrow="→" />)}
        {!noButtons && Array.from({ length: Cn }, (_, ci) => <Btn key={`c${ci}`} x={lx(ci + 1)} y={cby} st={state(R + ci)} arrow="↓" />)}
        {base.map((row, ri) => row.map((v, ci) => {
          const on = useOv ? pic!.rows[ri][ci] === '#' : v === 1;
          return <Lamp key={`${ri}-${ci}`} x={lx(ci + 1)} y={ly(ri + 1)} on={on} op={dim ? dim(ri + 1, f) : 1} />;
        }))}
        {presses.filter((p) => f >= p.f && f < p.f + 14 && !resets.some((x) => x > p.f && x <= f)).map((p, n) => {
          const t = (f - p.f) / 14;
          return p.k === 'r'
            ? <rect key={n} x={lx(1) - 60 + t * (lx(Cn) - lx(1) + 120) - 20} y={ly(p.i) - 56} width={40} height={112} rx={20} fill="#fff" opacity={0.75 * (1 - t * 0.4)} />
            : <rect key={n} x={lx(p.i) - 56} y={ly(1) - 60 + t * (ly(R) - ly(1) + 120) - 20} width={112} height={40} rx={20} fill="#fff" opacity={0.75 * (1 - t * 0.4)} />;
        })}
        {outs.map((o, n) => {
          const op = ease(f, o.from, 8) * (1 - ease(f, o.to ?? NEVER, 8));
          if (op <= 0) return null;
          const col = o.color ?? PURPLE;
          return o.k === 'r'
            ? <rect key={n} x={lx(1) - 64} y={ly(o.i) - 64} width={lx(Cn) - lx(1) + 128} height={128} rx={64} fill="none" stroke={col} strokeWidth={9} opacity={op} />
            : <rect key={n} x={lx(o.i) - 64} y={ly(1) - 64} width={128} height={ly(R) - ly(1) + 128} rx={64} fill="none" stroke={col} strokeWidth={9} opacity={op} />;
        })}
        {rings.map((g, n) => {
          const op = ease(f, g.from, 8) * (1 - ease(f, g.to ?? NEVER, 8));
          if (op <= 0) return null;
          return <circle key={n} cx={lx(g.c)} cy={ly(g.r)} r={64} fill="none" stroke={g.color ?? '#ef4343'} strokeWidth={9} opacity={op} />;
        })}
        {f >= dots && f < dotsTo && Array.from({ length: R * Cn }, (_, n) => {
          const r = Math.floor(n / Cn) + 1, c = (n % Cn) + 1;
          return <circle key={n} cx={lx(c) + 34} cy={ly(r) + 34} r={14} fill={PURPLE} stroke="#fff" strokeWidth={4} opacity={ease(f, dots + n * 1.2, 6)} />;
        })}
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------- strips of press / skip slots
export const slotX = (x: number, R: number, b: number) => x + 92 * b + (b >= R ? 40 : 0) + 38;
export const Strip: React.FC<{
  x?: number; y: number; R?: number; Cn?: number; st: (b: number, f: number) => St; from: number; end?: number; labels?: boolean; twos?: number; tag?: string;
}> = ({ x = 1050, y, R = 4, Cn = 4, st, from, end = NEVER, labels = false, twos = NEVER, tag }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
        {Array.from({ length: R + Cn }, (_, b) => {
          const s = st(b, f), cx = slotX(x, R, b);
          const fill = s === 'press' || s === 'x2' ? PURPLE : s === 'skip' ? '#e9ebf1' : '#fff';
          const text = s === 'skip' ? '–' : s === 'x2' ? '×2' : s === 'q' ? '?' : s === 'press' ? '✓' : '';
          return (
            <g key={b}>
              <rect x={cx - 38} y={y} width={76} height={76} rx={16} fill={fill} stroke={s === 'press' || s === 'x2' ? PURPLE : '#b6bcc9'} strokeWidth={5} />
              <text x={cx} y={y + 40} textAnchor="middle" dominantBaseline="central" fontSize={s === 'x2' ? 36 : 48} fontWeight={900} fill={s === 'press' || s === 'x2' ? '#fff' : s === 'skip' ? DGREY : C.ink}>{text}</text>
              {f >= twos && <text x={cx} y={y + 126} textAnchor="middle" fontSize={48} fontWeight={900} fill={PURPLE} opacity={ease(f, twos + b * 1.5, 6)}>2</text>}
            </g>
          );
        })}
      </svg>
      {labels && (
        <>
          <div style={{ position: 'absolute', left: x, top: y - 54, width: 4 * 92, fontSize: 40, fontWeight: 800, color: C.muted, opacity: o, textAlign: 'center' }}>rows</div>
          <div style={{ position: 'absolute', left: x + R * 92 + 40, top: y - 54, width: Cn * 92, fontSize: 40, fontWeight: 800, color: C.muted, opacity: o, textAlign: 'center' }}>columns</div>
        </>
      )}
      {tag && <div style={{ position: 'absolute', left: x - 150, top: y + 16, width: 130, textAlign: 'right', fontSize: 40, fontWeight: 800, color: PURPLE, opacity: o }}>{tag}</div>}
    </>
  );
};

/** symbols between / over strip slots */
export const Marks: React.FC<{ x?: number; y: number; R?: number; items: { b: number; from: number; to?: number; sym: string; color: string }[]; size?: number }> = ({ x = 1050, y, R = 4, items, size = 60 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((m, n) => {
        const o = ease(f, m.from, 8) * (1 - ease(f, m.to ?? NEVER, 8));
        if (o <= 0) return null;
        return <div key={n} style={{ position: 'absolute', left: slotX(x, R, m.b) - 40, top: y, width: 80, textAlign: 'center', fontSize: size, fontWeight: 900, color: m.color, lineHeight: 1, opacity: o }}>{m.sym}</div>;
      })}
    </>
  );
};

// ---------------------------------------------------------------- small pictures
/** a row of small lamps from a string like "#.#." */
export const LampRow: React.FC<{ x: number; y: number; s: string; r?: number; gap?: number; start: number; end?: number; op?: number }> = ({ x, y, s, r = 24, gap = 16, start, end = NEVER, op = 1 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 8)) * op;
  if (o <= 0) return null;
  const step = 2 * r + gap, W = s.length * step;
  return (
    <svg width={W} height={2 * r * 1.6} viewBox={`0 ${-r * 1.6} ${W} ${2 * r * 1.6}`} style={{ position: 'absolute', left: x, top: y, opacity: o, overflow: 'visible' }}>
      {s.split('').map((ch, i) => <Lamp key={i} x={r * 1.6 + i * step} y={0} r={r} on={ch === '#'} />)}
    </svg>
  );
};
export const Pic: React.FC<{ x: number; y: number; rows: string[]; r?: number; gap?: number; start: number; end?: number; frame?: string }> = ({ x, y, rows, r = 15, gap = 14, start, end = NEVER, frame }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  const step = 2 * r + gap, W = rows[0].length * step + 20, H = rows.length * step + 20;
  return (
    <svg width={W + 40} height={H + 40} style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <rect x={4} y={4} width={W + 32} height={H + 32} rx={22} fill="#fff" stroke={frame ?? '#d7dbe6'} strokeWidth={frame ? 8 : 4} />
      {rows.map((row, ri) => row.split('').map((ch, ci) => <Lamp key={`${ri}${ci}`} x={30 + r + ci * step} y={30 + r + ri * step} r={r} on={ch === '#'} />))}
    </svg>
  );
};

// ---------------------------------------------------------------- text and cards
export const Txt: React.FC<{ y: number; x?: number; w?: number; start: number; end?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({ y, x = 1000, w = 880, start, end = NEVER, size = 56, color = C.ink, weight = 800, align = 'left', style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, whiteSpace: 'nowrap', opacity: o, transform: fadeUp(f, start, 14).transform, ...style }}>{children}</div>;
};

export const Card: React.FC<{ y: number; x?: number; w?: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ y, x = 1000, w = 880, start, end = NEVER, color = C.violet, size = 50, children, style }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderLeft: `12px solid ${color}`, borderRadius: 20, padding: '10px 26px', fontSize: size, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: o, transform: fadeUp(f, start, 14).transform, ...style }}>
      {children}
    </div>
  );
};

export const Sup: React.FC<{ children: React.ReactNode }> = ({ children }) => <sup style={{ fontSize: '0.62em' }}>{children}</sup>;

/** green answer badge with a chime at `chimeAt`; centred on x */
export const AnswerPill: React.FC<{ x: number; y: number; w: number; text: string; start: number; chimeAt: number; end?: number }> = ({ x, y, w, text, start, chimeAt, end = NEVER }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30) * (1 - ease(f, end, 8));
  return (
    <>
      <Sequence from={chimeAt} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0.01 && (
        <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, textAlign: 'center', transform: `scale(${s})`, background: C.green, color: '#fff', borderRadius: 999, padding: '10px 0', fontSize: 80, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{text}</div>
      )}
    </>
  );
};

/** one big lamp that flips at the given frames */
export const BigLamp: React.FC<{ x: number; y: number; flips: number[]; end?: number }> = ({ x, y, flips, end = NEVER }) => {
  const f = useCurrentFrame();
  const on = flips.filter((q) => q + 3 <= f).length % 2 === 1;
  const o = 1 - ease(f, end, 8);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <Lamp x={x} y={y} on={on} r={100} />
    </svg>
  );
};

/** pause countdown scaled to sit at (x, y) above the caption band */
export const SmallCountdown: React.FC<{ scene: Scene; x: number; y: number; s?: number }> = ({ scene, x, y, s = 0.62 }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${s})`, transformOrigin: `${x}px ${y}px` }}>
    <Countdown scene={scene} seconds={5} x={x} y={y} tick={TICK} />
  </div>
);
