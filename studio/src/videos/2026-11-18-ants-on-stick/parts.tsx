import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, range } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-18-ants-on-stick';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const MARKS = [10, 25, 40, 60, 75, 90];
export const DIRS = [1, -1, 1, 1, -1, -1]; // question: 10, 40, 60 walk right
export const VDIRS = [-1, 1, -1, 1, 1, -1]; // variant: 25, 60, 75 walk right
export const ANT = ['#3c83f6', '#f59f0a', '#7b61ff', '#e0559b', '#14a3b8', '#b8652a'];
export const GREY = '#aab0bd';
export const WOOD = '#c99a62';
export const px = (cm: number) => 160 + 16 * cm;

export const lin = (f: number, a: number, b: number, from: number, to: number) => from + (to - from) * Math.max(0, Math.min(1, (f - a) / Math.max(1, b - a)));
export { clamp };

// ---------- the ghost model: real ants are the ghosts, sorted ----------
export type AntState = { x: number; dir: number; fell: 0 | -1 | 1; u: number; slot: number };
export const state = (dirs: number[], T: number, post = true): AntState[] => {
  const g = MARKS.map((p, i) => ({ x: p + dirs[i] * T, d: dirs[i], p }));
  const left = g.filter((a) => a.x <= 0).map((a) => a.p).sort((a, b) => a - b); // fall time = p
  const right = g.filter((a) => a.x >= 100).map((a) => 100 - a.p).sort((a, b) => a - b);
  const mid = g.filter((a) => a.x > 0 && a.x < 100).sort((a, b) => a.x - b.x || (post ? a.d - b.d : b.d - a.d));
  const out: AntState[] = [];
  for (let i = 0; i < 6; i++) {
    if (i < left.length) out.push({ x: 0, dir: -1, fell: -1, u: Math.min(1, Math.max(0, (T - left[i]) / 1.5)), slot: i });
    else if (i >= 6 - right.length) out.push({ x: 100, dir: 1, fell: 1, u: Math.min(1, Math.max(0, (T - right[5 - i]) / 1.5)), slot: 5 - i });
    else {
      const m = mid[i - left.length];
      out.push({ x: m.x, dir: m.d, fell: 0, u: 0, slot: 0 });
    }
  }
  return out;
};

// ---------- pieces ----------
export const Svg: React.FC<{ o?: number; children: React.ReactNode }> = ({ o = 1, children }) =>
  o <= 0 ? null : (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      {children}
    </svg>
  );

/** One ant glyph standing on a bar at (cx, by = top of the bar). */
export const AntGlyph: React.FC<{ cx: number; by: number; dir: number; color: string; o?: number; ghost?: boolean; s?: number }> = ({ cx, by, dir, color, o = 1, ghost, s = 1 }) => {
  const fill = ghost ? `${color}55` : color;
  const st = ghost ? color : '#2b2f3a';
  const dash = ghost ? '7 5' : undefined;
  return (
    <g opacity={o} transform={`translate(${cx} ${by}) scale(${s})`}>
      {[-14, 0, 14].map((lx) => (
        <g key={lx} stroke={st} strokeWidth={3.5} strokeLinecap="round" opacity={ghost ? 0.7 : 1}>
          <line x1={lx} y1={-24} x2={lx - 8} y2={0} />
          <line x1={lx} y1={-24} x2={lx + 8} y2={0} />
        </g>
      ))}
      <ellipse cx={-dir * 15} cy={-30} rx={19} ry={14} fill={fill} stroke={st} strokeWidth={3} strokeDasharray={dash} />
      <ellipse cx={dir * 6} cy={-32} rx={12} ry={10} fill={fill} stroke={st} strokeWidth={3} strokeDasharray={dash} />
      <circle cx={dir * 24} cy={-37} r={10} fill={fill} stroke={st} strokeWidth={3} strokeDasharray={dash} />
      <circle cx={dir * 28} cy={-40} r={2.6} fill={ghost ? st : '#fff'} />
    </g>
  );
};

export const DirArrow: React.FC<{ cx: number; y: number; dir: number; color: string; o?: number; len?: number }> = ({ cx, y, dir, color, o = 1, len = 64 }) => (
  <g opacity={o} stroke={color} fill={color} strokeWidth={8} strokeLinecap="round">
    <line x1={cx - dir * len / 2} y1={y} x2={cx + dir * (len / 2 - 6)} y2={y} />
    <polygon points={`${cx + dir * len / 2 + dir * 8},${y} ${cx + dir * (len / 2 - 14)},${y - 15} ${cx + dir * (len / 2 - 14)},${y + 15}`} stroke="none" />
  </g>
);

export type StickOpts = {
  sy: number;
  dirs?: number[];
  T?: number;
  post?: boolean;
  labels?: number; // 0..1 label opacity
  labelAt?: (i: number) => number; // per-ant label opacity (overrides labels)
  arrows?: (i: number) => number; // per-ant arrow opacity
  ants?: (i: number) => number; // per-ant body opacity
  ghost?: boolean;
  ends?: boolean;
  parked?: boolean;
  ring?: number[]; // ant indices to ring
  ringO?: number;
  bar?: boolean;
};

const PARK_Y = 150;
/** The stick, the six ants, their arrows and start-mark labels. Everything derives from T (stick time). */
export const Stick: React.FC<StickOpts> = ({ sy, dirs = DIRS, T = 0, post = true, labels = 1, labelAt, arrows, ants, ghost, ends = true, parked = true, ring, ringO = 1, bar = true }) => {
  const st = state(dirs, T, post);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {bar && <rect x={px(0) - 9} y={sy - 9} width={px(100) - px(0) + 18} height={18} rx={9} fill={WOOD} />}
        {bar && ends && (
          <>
            <line x1={px(0)} y1={sy + 9} x2={px(0)} y2={sy + 24} stroke="#8a6a3e" strokeWidth={4} />
            <line x1={px(100)} y1={sy + 9} x2={px(100)} y2={sy + 24} stroke="#8a6a3e" strokeWidth={4} />
          </>
        )}
        {ring && ringO > 0 && (() => {
          const xs = ring.map((i) => px(st[i].x));
          const a = Math.min(...xs) - 70;
          const b = Math.max(...xs) + 70;
          return <rect x={a} y={sy - 130} width={b - a} height={165} rx={60} fill="none" stroke={C.violet} strokeWidth={7} strokeDasharray="14 10" opacity={ringO} />;
        })()}
        {st.map((a, i) => {
          const o = ants ? ants(i) : 1;
          const ao = arrows ? arrows(i) : 1;
          const col = a.fell ? GREY : ANT[i];
          if (a.fell) {
            if (!parked) return null;
            const parkX = a.fell < 0 ? 70 : 1850;
            const ex = px(a.fell < 0 ? 0 : 100);
            const x = ex + (parkX - ex) * a.u;
            return <AntGlyph key={i} cx={x} by={sy + 9 + (PARK_Y + a.slot * 100) * a.u} dir={a.dir} color={GREY} o={0.75 * o} />;
          }
          return (
            <g key={i}>
              <AntGlyph cx={px(a.x)} by={sy - 9} dir={a.dir} color={col} o={o} ghost={ghost} />
              <DirArrow cx={px(a.x)} y={sy - 96} dir={a.dir} color={col} o={ao * o} />
            </g>
          );
        })}
      </svg>
      {st.map((a, i) => {
        const lo = labelAt ? labelAt(i) : labels;
        if (lo <= 0.01) return null;
        if (a.fell) {
          if (!parked || a.u < 0.05) return null;
          const left = a.fell < 0;
          return (
            <div key={i} style={{ position: 'absolute', left: left ? 125 : 1735, top: sy + 9 + (PARK_Y + a.slot * 100) * a.u - 46, width: 60, textAlign: left ? 'left' : 'right', fontSize: 48, fontWeight: 900, color: GREY, opacity: lo * a.u }}>
              {MARKS[i]}
            </div>
          );
        }
        return (
          <div key={i} style={{ position: 'absolute', left: px(a.x) - 60, width: 120, top: sy + 24 + (i % 2) * 58, textAlign: 'center', fontSize: 48, fontWeight: 900, color: ghost ? ANT[i] : ANT[i], opacity: lo * (ants ? ants(i) : 1) }}>
            {MARKS[i]}
          </div>
        );
      })}
    </>
  );
};

/** Bump markers: a spark + ordinal at (cm, sy-150) for `age` frames after trigger. */
export const Spark: React.FC<{ cm: number; sy: number; at: number; n?: number; dur?: number; color?: string; plain?: boolean }> = ({ cm, sy, at, n, dur = 54, color = C.red, plain }) => {
  const f = useCurrentFrame();
  const age = f - at;
  if (age < 0 || age > dur) return null;
  const cx = px(cm);
  const cy = sy - 132;
  const e = ease(f, at, 8);
  const fade = 1 - ease(f, at + dur - 14, 14);
  return (
    <g opacity={fade}>
      {range(8).map((k) => {
        const a = (k / 8) * Math.PI * 2;
        const r0 = 30 + 20 * e;
        const r1 = r0 + 16 + 10 * e;
        return <line key={k} x1={cx + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0} x2={cx + Math.cos(a) * r1} y2={cy + Math.sin(a) * r1} stroke={color} strokeWidth={6} strokeLinecap="round" />;
      })}
      {n !== undefined && !plain && (
        <>
          <circle cx={cx} cy={cy} r={30 * (0.6 + 0.4 * e)} fill={color} />
          <text x={cx} y={cy + 1} fontSize={38} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill="#fff">{n}</text>
        </>
      )}
      {plain && <circle cx={cx} cy={cy} r={18 * e} fill={color} />}
    </g>
  );
};

/** A semi-elliptical arc over the stick between two cm marks, drawn in with progress p. */
export const Arc: React.FC<{ a: number; b: number; y: number; p: number; color: string; o?: number; w?: number; h?: number; dash?: boolean }> = ({ a, b, y, p, color, o = 1, w = 6, h, dash }) => {
  if (p <= 0 || o <= 0) return null;
  const x1 = px(Math.min(a, b));
  const x2 = px(Math.max(a, b));
  const hh = h ?? 40 + (x2 - x1) * 0.15;
  return (
    <g opacity={o}>
      <path d={`M ${x1} ${y} A ${(x2 - x1) / 2} ${hh} 0 0 1 ${x2} ${y}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={dash ? undefined : '1'} strokeDashoffset={dash ? undefined : 1 - p} />
      <circle cx={x1} cy={y} r={8} fill={color} opacity={Math.min(1, p * 4)} />
      <circle cx={x2} cy={y} r={8} fill={color} opacity={p > 0.98 ? 1 : 0} />
    </g>
  );
};

export const Lab: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; bg?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, bg, center = true, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, calc(-50% + ${(1 - o) * 12}px))`, fontSize: size, fontWeight: 800, color, whiteSpace: 'nowrap', opacity: o, ...(bg && { background: 'rgba(255,255,255,0.92)', borderRadius: 16, padding: '2px 14px' }) }}>
      {children}
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end, size = 56, color = C.ink, center, w = 900, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: center ? w : undefined, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: 800, color, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = '#5b6475', size = 44, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end, size = 56, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 12));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: o, ...style }}>
      {children}
    </div>
  );
};

export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.28} />
  </Sequence>
);

export const Chip: React.FC<{ x: number; y: number; start: number; size?: number; children: React.ReactNode }> = ({ x, y, start, size = 84, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.green, color: '#fff', borderRadius: 28, padding: '10px 40px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: p, transform: `scale(${0.7 + 0.3 * p})`, transformOrigin: '0 50%', boxShadow: '0 14px 34px rgba(33,196,93,0.35)' }}>
      {children}
    </div>
  );
};

export const CHOICES = ['6', '7', '8', '9', '15'];
export const ChoiceRow: React.FC<{ x: number; y: number; start: number; pulse?: number; size?: number }> = ({ x, y, start, pulse, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: ease(f, start, 14) }}>
      {CHOICES.map((v, i) => {
        const pl = pulse === undefined ? 0 : Math.max(0, 1 - Math.abs(f - (pulse + i * 12)) / 12);
        return (
          <div key={i} style={{ background: C.card, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `5px solid ${C.line}`, transform: `scale(${1 + pl * 0.12})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

/** The row of 7 circles (top-right) that fill one per bump. */
export const BumpRow: React.FC<{ x: number; y: number; start: number; fills: (number | null)[] }> = ({ x, y, start, fills }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: ease(f, start, 14) }}>
      {fills.map((fr, i) => {
        const p = fr === null ? 0 : ease(f, fr, 8);
        return (
          <div key={i} style={{ width: 64, height: 64, borderRadius: '50%', boxSizing: 'border-box', border: `5px solid ${p > 0 ? C.red : C.line}`, background: `rgba(239,67,67,${p})`, color: p > 0.5 ? '#fff' : C.muted, fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {i + 1}
          </div>
        );
      })}
    </div>
  );
};

export const Cross: React.FC<{ x: number; y: number; size?: number }> = ({ x, y, size = 56 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: C.red, color: '#fff', fontSize: size * 0.7, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✗</div>
);

// ---------- bump events (exact, from verify.py) ----------
export const EVENTS = [
  { t: 7.5, cm: 17.5 },
  { t: 7.5, cm: 67.5 },
  { t: 15, cm: 75 },
  { t: 17.5, cm: 57.5 },
  { t: 25, cm: 65 },
  { t: 32.5, cm: 42.5 },
  { t: 40, cm: 50 },
];
