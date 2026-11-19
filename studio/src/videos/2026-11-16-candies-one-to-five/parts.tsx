import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-16-candies-one-to-five';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

export const LOCK = '#bcc5d1';
export const KIDX = [420, 800, 1180, 1560];
export const PY0 = 390; // centre of a pile's first candy
export const STEP = 40;

// ---------- kids ----------
const KC = ['#ffb9a3', '#9fd0ff', '#ffd978', '#c4b5ff'];
export const Kid: React.FC<{ x: number; y: number; n: number; s?: number; o?: number; q?: boolean }> = ({ x, y, n, s = 1, o = 1, q }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-54} y={26} width={108} height={96} rx={38} fill={q ? '#d5dae3' : KC[n - 1]} />
    <circle cy={-18} r={46} fill="#ffe1c8" />
    <circle cx={-16} cy={-24} r={5} fill={C.ink} />
    <circle cx={16} cy={-24} r={5} fill={C.ink} />
    <path d="M-16 -4 Q0 8 16 -4" stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
    <text y={98} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={C.ink}>
      {q ? '?' : n}
    </text>
  </g>
);

// ---------- candy ----------
export const Candy: React.FC<{ x: number; y: number; s?: number; color?: string; o?: number; lock?: boolean }> = ({ x, y, s = 0.75, color = C.primary, o = 1, lock }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M-20 0 L-44 -16 L-44 16 Z M20 0 L44 -16 L44 16 Z" fill={color} />
    <circle r={26} fill={color} />
    <path d="M-14 -14 Q0 -22 14 -14" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7} />
    {lock && (
      <g transform="translate(0 4)">
        <path d="M-9 -4 L-9 -11 Q-9 -19 0 -19 Q9 -19 9 -11 L9 -4" stroke={C.ink} strokeWidth={4} fill="none" />
        <rect x={-13} y={-4} width={26} height={19} rx={4} fill={C.ink} />
      </g>
    )}
  </g>
);

export type PItem = { t: number; k: 'lock' | 'x' | 'red' };

/** A kid's pile of candies, stacked downward from PY0. */
export const Pile: React.FC<{ x: number; items: PItem[]; y0?: number; s?: number }> = ({ x, items, y0 = PY0, s = 0.75 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {items.map((it, i) => {
        const p = pop(f, it.t);
        if (p <= 0.02) return null;
        return <Candy key={i} x={x} y={y0 + i * STEP * (s / 0.75)} s={s * Math.min(p, 1.1)} color={it.k === 'lock' ? LOCK : it.k === 'red' ? C.red : C.primary} lock={it.k === 'lock'} />;
      })}
    </g>
  );
};

/** Dashed red limit line across a pile at "5 candies in total". */
export const Limit: React.FC<{ x: number; o?: number; w?: number }> = ({ x, o = 1, w = 95 }) => (
  <line x1={x - w} x2={x + w} y1={PY0 + 4 * STEP + 22} y2={PY0 + 4 * STEP + 22} stroke={C.red} strokeWidth={5} strokeDasharray="14 10" opacity={o} />
);

export const Glow: React.FC<{ x: number; o: number; h?: number }> = ({ x, o, h = 330 }) => (
  <rect x={x - 100} y={PY0 - 30} width={200} height={h} rx={28} fill={C.red} opacity={0.14 * o} stroke={C.red} strokeWidth={5} strokeOpacity={o} />
);

// ---------- stars and bars ----------
export const SLOT = 80;
export type RowState = { t: number; s: string }; // s: '*' candy, '|' divider, one char per slot
const slotsOf = (s: string) => {
  const stars: number[] = [];
  const bars: number[] = [];
  [...s].forEach((c, i) => (c === '*' ? stars : bars).push(i));
  return { stars, bars };
};
const at8 = 8;

/** One row of candies and dividers; items slide one slot at a time between the given states. */
export const SBRow: React.FC<{ x0: number; y: number; states: RowState[]; starsAt: number; barsAt: number; hl?: number[]; hlAt?: number; o?: number }> = ({ x0, y, states, starsAt, barsAt, hl = [], hlAt = 0, o = 1 }) => {
  const f = useCurrentFrame();
  let j = 0;
  states.forEach((st, i) => {
    if (f >= st.t) j = i;
  });
  const cur = slotsOf(states[j].s);
  const prev = slotsOf(states[Math.max(0, j - 1)].s);
  const k = j === 0 ? 1 : ease(f, states[j].t, at8);
  const prev_ = (a: number[], b: number[], i: number, kk: number) => b[i] + (a[i] - b[i]) * kk;
  const cx = (slot: number) => x0 + slot * SLOT + SLOT / 2;
  return (
    <g opacity={o}>
      {cur.stars.map((sl, i) => {
        const p = pop(f, starsAt + i * 3);
        if (p <= 0.02) return null;
        return <Candy key={`s${i}`} x={cx(prev_(cur.stars, prev.stars, i, k))} y={y} s={0.8 * Math.min(p, 1.1)} />;
      })}
      {cur.bars.map((sl, i) => {
        const bo = ease(f, barsAt + i * 6, 10);
        if (bo <= 0.01) return null;
        return <rect key={`b${i}`} x={cx(prev_(cur.bars, prev.bars, i, k)) - 6} y={y - 45} width={12} height={90} rx={5} fill={C.violet} opacity={bo} />;
      })}
      {hl.map((sl, i) => (
        <rect key={`h${i}`} x={cx(sl) - SLOT / 2 + 4} y={y - 56} width={SLOT - 8} height={112} rx={16} fill="none" stroke={C.violet} strokeWidth={6} opacity={ease(f, hlAt + i * 8, 10)} />
      ))}
    </g>
  );
};

/** Brackets under a row, one per kid (segments between dividers), labelled 1 to 4. */
export const Brackets: React.FC<{ x0: number; y: number; s: string; o?: number }> = ({ x0, y, s, o = 1 }) => {
  const segs: { a: number; b: number }[] = [];
  let a = 0;
  [...s].forEach((c, i) => {
    if (c === '|') {
      segs.push({ a, b: i });
      a = i + 1;
    }
  });
  segs.push({ a, b: s.length });
  return (
    <g opacity={o}>
      {segs.map((sg, i) => {
        const empty = sg.b <= sg.a;
        const xa = x0 + sg.a * SLOT + (empty ? -SLOT / 2 + 14 : 8);
        const xb = x0 + sg.b * SLOT - (empty ? -SLOT / 2 + 14 : 8);
        return (
          <g key={i}>
            <path d={`M ${xa} ${y} L ${xa} ${y + 14} L ${xb} ${y + 14} L ${xb} ${y}`} stroke={C.muted} strokeWidth={4} fill="none" />
            <text x={(xa + xb) / 2} y={y + 62} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={C.ink}>
              {i + 1}
            </text>
          </g>
        );
      })}
    </g>
  );
};

// ---------- cards and chips ----------
export const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; o?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, o = 1, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14) * o, ...style }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; o?: number; children: React.ReactNode }> = ({ x, y, start, color = C.violet, size = 46, o = 1, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, 0) translateY(${(1 - ease(f, start, 14)) * 20}px)`, opacity: ease(f, start, 14) * o, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

/** Centered text line (plain). */
export const Say: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; o?: number; align?: 'center' | 'left'; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, o = 1, align = 'center', children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: align === 'center' ? 'translateX(-50%)' : undefined, opacity: ease(f, start, 14) * o, fontSize: size, fontWeight: 800, color, whiteSpace: 'nowrap' }}>{children}</div>
  );
};

/** Maths on one line that appears at `start` (x is the centre when center=true). */
export const TexAt: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; o?: number; center?: boolean }> = ({ x, y, start, tex, size = 56, color = C.ink, o = 1, center = true }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - p) * 24}px)`, opacity: p * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A row of maths pieces that pop in one by one (each piece carries its own spacing). */
export const Steps: React.FC<{ x: number; y: number; size?: number; items: { tex: string; t: number; color?: string }[]; o?: number }> = ({ x, y, size = 54, items, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 8, alignItems: 'center', whiteSpace: 'nowrap', opacity: o }}>
      {items.map((it, i) => (
        <div key={i} style={{ opacity: ease(f, it.t, 8), transform: `translateY(${(1 - ease(f, it.t, 8)) * 14}px)` }}>
          <Tex tex={it.tex} size={size} color={it.color ?? C.ink} />
        </div>
      ))}
    </div>
  );
};

export const rd = (s: string) => `\\textcolor{${C.red}}{${s}}`;
export const gr = (s: string) => `\\textcolor{${C.green}}{${s}}`;
export const vi = (s: string) => `\\textcolor{${C.violet}}{${s}}`;

export const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 60 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: p }} width={size} height={size} viewBox="0 0 60 60">
      <path d="M8 8 L52 52 M52 8 L8 52" stroke={C.red} strokeWidth={10} strokeLinecap="round" />
    </svg>
  );
};

export const CHOICES = ['65', '80', '85', '125', '165'];
