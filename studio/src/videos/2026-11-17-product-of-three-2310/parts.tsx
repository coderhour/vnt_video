import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-17-product-of-three-2310';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const ERR = C.red;
export const OK = C.green;
export const ACC = C.violet;
export const Stg = Stage;

/** Prime colours: one meaning each, the whole video. */
export const PC: Record<number, string> = { 2: '#3c83f6', 3: '#7b61ff', 5: '#f59f0a', 7: '#14b8a6', 11: '#ec4899', 13: '#64748b' };
export const PX: Record<number, number> = { 2: 560, 3: 700, 5: 840, 7: 980, 11: 1120, 13: 1260 };
export const PRIMES = [2, 3, 5, 7, 11];

export const Fx: React.FC<{ start?: number; end?: number; dy?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ start = -99, end, dy = 16, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return <span style={{ display: 'inline-block', opacity: o, transform: `translateY(${(1 - o) * dy}px)`, whiteSpace: 'nowrap', ...style }}>{children}</span>;
};

/** Show-and-hide window for a block of absolutely positioned things. */
export const Vis: React.FC<{ a?: number; b?: number; o?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, o: base = 1, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8)) * base;
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** A flex row; (x, y) is its left-middle, or its centre with `c`. */
export const Rw: React.FC<{ x: number; y: number; c?: boolean; gap?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, c, gap = 26, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', transform: c ? 'translate(-50%,-50%)' : 'translateY(-50%)', ...style }}>{children}</div>
);

export const X: React.FC<{ tex: string; size?: number; color?: string; start?: number; end?: number }> = ({ tex, size = 50, color, start, end }) => (
  <Fx start={start} end={end}>
    <Tex tex={tex} size={size} color={color} />
  </Fx>
);

export const W: React.FC<{ size?: number; color?: string; weight?: number; start?: number; end?: number; children: React.ReactNode }> = ({ size = 46, color = C.ink, weight = 800, start, end, children }) => (
  <Fx start={start} end={end} style={{ fontSize: size, fontWeight: weight, color }}>
    {children}
  </Fx>
);

export const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x !== undefined ? 'absolute' : undefined, left: x, top: y, opacity: p, transform: `scale(${0.6 + 0.4 * p})`, flexShrink: 0 }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : ERR} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Chime: React.FC<{ at: number; volume?: number }> = ({ at, volume = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

export const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; bg?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, bg = C.card, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14), ...style }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; c?: boolean; rot?: number; children: React.ReactNode }> = ({ x, y, start, end, color = ACC, size = 42, c, rot = 0, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `${c ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px) rotate(${rot}deg)` }}>
      {children}
    </div>
  );
};

/** Red line struck through a whole row. */
export const Strike: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 22 }}>
      {children}
      <span style={{ position: 'absolute', left: -10, top: '50%', height: 6, marginTop: -3, width: `calc(${ease(f, at, 12) * 100}% + ${ease(f, at, 12) * 20}px)`, background: ERR, borderRadius: 3, opacity: 0.9 }} />
    </span>
  );
};

// ---------- prime dots ----------
/** A prime: 64 px circle with its number, centred on (x, y). */
export const Dot: React.FC<{ x: number; y: number; p: number; size?: number; o?: number; scale?: number; ring?: boolean; plain?: boolean; grey?: boolean }> = ({ x, y, p, size = 64, o = 1, scale = 1, ring, plain, grey }) => {
  if (o < 0.002) return null;
  const col = grey ? '#c4cad6' : PC[p];
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(size * 0.56), fontWeight: 900, opacity: o, transform: `scale(${scale})`, boxShadow: ring ? `0 0 0 7px ${ACC}55` : undefined, boxSizing: 'border-box' }}>
      {plain ? '' : p}
    </div>
  );
};

/** A grey placeholder slot (a prime that has not been chosen). */
export const Slot: React.FC<{ x: number; y: number; size?: number; o?: number }> = ({ x, y, size = 56, o = 1 }) => (
  <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', border: '4px dashed #b9c0cf', boxSizing: 'border-box', opacity: o }} />
);

/** A capsule: rounded outline around its dots. */
export const Capsule: React.FC<{ x: number; y: number; w: number; h?: number; o?: number; color?: string; dashed?: boolean; fill?: string }> = ({ x, y, w, h = 100, o = 1, color = 'rgba(51,51,51,0.4)', dashed, fill }) => (
  <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: h / 2, border: `4px ${dashed ? 'dashed' : 'solid'} ${color}`, background: fill, boxSizing: 'border-box', opacity: o }} />
);

/** Figure P: `2310 =` then the five primes with × between. */
export const FigP: React.FC<{ y?: number; start?: number; o?: number; plus13?: boolean; label?: string; dotsAt?: number; pos?: Record<number, [number, number]>; xo?: number; size?: number }> = ({ y = 300, start = -99, o = 1, plus13, label = '2310 =', dotsAt, pos = {}, xo = 1, size = 64 }) => {
  const f = useCurrentFrame();
  const a = ease(f, start, 12) * o;
  const ps = plus13 ? [...PRIMES, 13] : PRIMES;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: a }}>
      <div style={{ position: 'absolute', left: 60, width: 410, top: y - 48, textAlign: 'right', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', opacity: xo }}>{label}</div>
      {ps.map((p, i) => (
        <div key={p}>
          <Dot x={pos[p]?.[0] ?? PX[p]} y={pos[p]?.[1] ?? y} p={p} size={size} o={p === 13 && dotsAt !== undefined ? ease(f, dotsAt, 12) : 1} scale={p === 13 && dotsAt !== undefined ? pop(f, dotsAt) : 1} />
          {i < ps.length - 1 && (p !== 11 || (plus13 && dotsAt !== undefined ? f >= dotsAt - 4 : plus13)) && <div style={{ position: 'absolute', left: PX[p] + 70 - 20, top: y - 28, width: 40, textAlign: 'center', fontSize: 50, fontWeight: 800, color: C.muted, opacity: xo }}>×</div>}
        </div>
      ))}
    </div>
  );
};

// ---------- shape cards: groups like [3,1,1] ----------
const SS = 56;
const gw = (n: number) => Math.max(n, 1) * SS + (Math.max(n, 1) - 1) * 10 + 34;
export const shapeWidth = (groups: number[]) => groups.reduce((s, n) => s + gw(n), 0) + (groups.length - 1) * 22;

/** Capsules with placeholder slots, centred on (cx, y). Group 0 = an empty capsule (red, dashed). Slot dots may be filled with `fill`. */
export const ShapeRow: React.FC<{ cx: number; y: number; groups: number[]; o?: number; glow?: number[]; fill?: number[][]; red?: boolean; alone?: boolean; alonePrimes?: number[] }> = ({ cx, y, groups, o = 1, glow = [], fill, red }) => {
  const total = shapeWidth(groups);
  let x = cx - total / 2;
  return (
    <>
      {groups.map((n, gi) => {
        const w = gw(n);
        const gx = x + w / 2;
        x += w + 22;
        const empty = n === 0;
        return (
          <div key={gi}>
            <Capsule x={gx} y={y} w={w} h={92} o={o} dashed={empty} color={empty ? ERR : glow.includes(gi) ? ACC : red ? ERR : 'rgba(51,51,51,0.4)'} fill={glow.includes(gi) ? 'rgba(123,97,255,0.10)' : undefined} />
            {range(n).map((k) => {
              const sx = gx - ((n - 1) * (SS + 10)) / 2 + k * (SS + 10);
              const pr = fill?.[gi]?.[k];
              return pr ? <Dot key={k} x={sx} y={y} p={pr} size={SS} o={o} /> : <Slot key={k} x={sx} y={y} size={SS} o={o} />;
            })}
          </div>
        );
      })}
    </>
  );
};

/** A shape card: title + capsules. `strike` draws a red line through the whole card; `grey` dims it. */
export const ShapeCard: React.FC<{ x: number; y: number; w: number; h: number; groups: number[]; title: string; start: number; strike?: number; grey?: boolean; glow?: number[]; sub?: React.ReactNode; tint?: string; tsize?: number }> = ({ x, y, w, h, groups, title, start, strike, grey, glow, sub, tint, tsize = 56 }) => {
  const f = useCurrentFrame();
  const s = strike === undefined ? 0 : ease(f, strike, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: tint ?? C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 14) * (grey ? 0.42 : 1), transform: `translateY(${(1 - ease(f, start, 14)) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 14, textAlign: 'center', fontSize: tsize, fontWeight: 900 }}>{title}</div>
      <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h }}>
        <ShapeRow cx={w / 2} y={h - 78} groups={groups} glow={glow} />
      </div>
      {sub}
      {s > 0 && <div style={{ position: 'absolute', left: -12, top: h / 2 - 4, width: (w + 24) * s, height: 8, background: ERR, borderRadius: 4, transform: 'rotate(-3deg)', transformOrigin: 'left center' }} />}
    </div>
  );
};

// ---------- choices ----------
export const VALS = [10, 15, 25, 60, 150];
export const ChoiceRow: React.FC<{ x: number; y: number; size?: number; starts: number[]; pulse?: number[]; lit?: number; litAt?: number }> = ({ x, y, size = 44, starts, pulse = [], lit, litAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {VALS.map((v, i) => {
        const on = lit === i && f >= litAt;
        const pl = pulse[i] !== undefined && f >= pulse[i] && f < pulse[i] + 22;
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, starts[i], 10) }}>
            <div style={{ background: on ? OK : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', outline: pl ? `6px solid ${ACC}` : undefined, transform: on || pl ? 'scale(1.08)' : undefined }}>
              <span style={{ color: on ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {v}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- the "2 factors" / "3 factors" cards ----------
export const WayCard: React.FC<{ x: number; y: number; n: 2 | 3; val?: string; start?: number; pulse?: number; wobble?: number; win?: boolean; s?: number }> = ({ x, y, n, val = '?', start = -99, pulse, wobble, win, s = 1 }) => {
  const f = useCurrentFrame();
  const pl = pulse !== undefined ? Math.max(0, 1 - Math.abs(f - pulse - 10) / 12) : 0;
  const wb = wobble !== undefined && f >= wobble && f < wobble + 30 ? Math.sin((f - wobble) * 0.9) * 2.5 : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 800, height: 320, transformOrigin: '0 0', transform: `scale(${s * (1 + 0.04 * pl)}) rotate(${wb}deg)`, opacity: ease(f, start, 12) }}>
      <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', background: C.card, borderRadius: 32, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: `${win ? 8 : 6}px solid ${win ? OK : pl > 0.1 ? ACC : 'transparent'}` }}>
        <div style={{ position: 'absolute', left: 36, top: 22, fontSize: 64, fontWeight: 900 }}>{n} factors</div>
        <div style={{ position: 'absolute', left: 36, top: 130 }}>
          <Tex tex={n === 2 ? '2310 = {?} \\times {?}' : '2310 = {?} \\times {?} \\times {?}'} size={50} />
        </div>
        <div style={{ position: 'absolute', left: 36, top: 232, fontSize: 44, fontWeight: 800, color: C.muted }}>ways:</div>
        <div style={{ position: 'absolute', left: 200, top: 214, minWidth: 130, height: 84, padding: '0 22px', boxSizing: 'border-box', borderRadius: 22, background: win ? OK : '#fff', border: `5px ${val === '?' ? 'dashed' : 'solid'} ${win ? OK : ACC}`, color: win ? '#fff' : ACC, fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{val}</div>
        {win && <div style={{ position: 'absolute', right: 30, top: 24, fontSize: 70 }}>👑</div>}
      </div>
    </div>
  );
};

// ---------- three boxes (Figure B) ----------
export const BX = [180, 560, 940];
export const Box: React.FC<{ x: number; y: number; w?: number; h?: number; o?: number; color?: string; fill?: string; dashed?: boolean; sw?: number }> = ({ x, y, w = 300, h = 220, o = 1, color = '#9aa3b5', fill, dashed, sw = 8 }) => (
  <svg style={{ position: 'absolute', left: x - sw, top: y - sw, opacity: o, overflow: 'visible' }} width={w + 2 * sw} height={h + 2 * sw}>
    {fill && <rect x={sw} y={sw} width={w} height={h} rx={14} fill={fill} />}
    <path d={`M${sw},${sw} L${sw},${h + sw - 14} Q${sw},${h + sw} ${sw + 14},${h + sw} L${w + sw - 14},${h + sw} Q${w + sw},${h + sw} ${w + sw},${h + sw - 14} L${w + sw},${sw}`} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray={dashed ? '14 12' : undefined} />
  </svg>
);

/** Dots stacked 2 per row inside a box whose top-left is (bx, by). */
export const BoxDots: React.FC<{ bx: number; by: number; ps: number[]; size?: number; o?: number; w?: number; h?: number }> = ({ bx, by, ps, size = 64, o = 1, w = 300, h = 220 }) => {
  const rows = Math.ceil(ps.length / 3);
  return (
    <>
      {ps.map((p, i) => {
        const r = Math.floor(i / 3);
        const inRow = Math.min(3, ps.length - r * 3);
        const k = i % 3;
        const gap = size + 14;
        return <Dot key={p} x={bx + w / 2 - ((inRow - 1) * gap) / 2 + k * gap} y={by + h - size / 2 - 16 - (rows - 1 - r) * (size + 10)} p={p} size={size} o={o} />;
      })}
    </>
  );
};

/** A tiny three-box picture (no digits in the dots): `assign[p-index]` = box 0..2. */
export const MiniBoxes: React.FC<{ x: number; y: number; assign: number[]; empty?: number[]; o?: number; w?: number; scale?: number; names?: boolean }> = ({ x, y, assign, empty = [], o = 1, w = 300, scale = 1 }) => {
  const bw = (w / 3) * 0.86;
  const gap = (w - 3 * bw) / 2;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 110 * scale, opacity: o }}>
      {range(3).map((b) => {
        const mine = PRIMES.filter((_, i) => assign[i] === b);
        const bx = b * (bw + gap);
        const e = empty.includes(b);
        return (
          <div key={b} style={{ position: 'absolute', left: bx, top: 0, width: bw, height: 100 * scale }}>
            <Box x={0} y={0} w={bw} h={92 * scale} sw={5} color={e ? ERR : ACC} dashed={e} fill={e ? 'rgba(239,67,67,0.08)' : 'rgba(123,97,255,0.08)'} />
            {mine.map((p, i) => (
              <Dot key={p} x={(bw / 2) + ((i % 3) - (Math.min(3, mine.length) - 1) / 2) * 28} y={92 * scale - 22 - Math.floor(i / 3) * 28} p={p} size={24} plain />
            ))}
          </div>
        );
      })}
    </div>
  );
};

export const Arrow: React.FC<{ start: number; color?: string; w?: number }> = ({ start, color = C.muted, w = 90 }) => (
  <Fx start={start}>
    <svg width={w} height={30} viewBox={`0 0 ${w} 30`}>
      <path d={`M4 15 L${w - 16} 15`} stroke={color} strokeWidth={6} strokeLinecap="round" />
      <path d={`M${w - 28} 4 L${w - 6} 15 L${w - 28} 26`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </Fx>
);

export const Badge: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, color = C.primary, size = 52, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p})`, opacity: ease(f, start, 6), background: color, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};
