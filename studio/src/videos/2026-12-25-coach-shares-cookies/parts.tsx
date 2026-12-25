import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-coach-shares-cookies';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const T = String.raw;
export const NEVER = 1e9;
export const INK = C.ink;
export const PUR = C.violet;
export const GRN = C.primary;
export const RED = C.red;
export const OK = C.green;
export const ORG = '#f59e0b';
export const TAN = '#e8b866';
export const OUT = '#5a4130';
export const BAGC = '#9a6b3f';
export const BAKED = '#b9791f';
/** KaTeX: the orange "+1" / "1". */
export const O1 = String.raw`\textcolor{#f59e0b}{1}`;
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export type Pt = [number, number];

// ---------------------------------------------------------------- figure layout
export const KX = 260;
export const RX = [440, 560, 680];
export const RY = [250, 400, 550];
export const CY = 700;
export const BAG: Pt = [900, 700];

export const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080}>{children}</svg>
);

export const Cookie: React.FC<{ x: number; y: number; r?: number; start?: number; end?: number; go?: { t: number; to: Pt; dur?: number }; purple?: number; orange?: number; ghost?: boolean }> = ({
  x, y, r = 46, start = -99, end, go, purple = NEVER, orange = NEVER, ghost,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const k = go ? ease(f, go.t, go.dur ?? 24) : 0;
  const px = go ? x + (go.to[0] - x) * k : x;
  const py = go ? y + (go.to[1] - y) * k : y;
  const pu = ease(f, purple, 10), or = ease(f, orange, 10);
  const sc = start > 0 ? Math.min(1.1, pop(f, start)) : 1;
  const chips: Pt[] = [[-0.35, -0.3], [0.3, -0.2], [-0.05, 0.35], [0.4, 0.4], [-0.5, 0.2]];
  return (
    <svg width={r * 2 + 12} height={r * 2 + 12} viewBox={`${-r - 6} ${-r - 6} ${r * 2 + 12} ${r * 2 + 12}`} style={{ position: 'absolute', left: px - r - 6, top: py - r - 6, opacity: o * (ghost ? 0.35 : 1), transform: `scale(${sc})`, overflow: 'visible' }}>
      <circle r={r} fill={TAN} />
      <circle r={r} fill={PUR} opacity={pu} />
      <circle r={r} fill={ORG} opacity={or} />
      <circle r={r} fill="none" stroke={OUT} strokeWidth={4} />
      {chips.map((c, i) => <circle key={i} cx={c[0] * r} cy={c[1] * r} r={r * 0.1} fill={OUT} opacity={0.55} />)}
    </svg>
  );
};

export const Avatar: React.FC<{ x: number; y: number; coach?: boolean; label?: string; start?: number; glow?: number; dim?: number }> = ({ x, y, coach, label, start = -99, glow = NEVER, dim = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start) * dim;
  if (o <= 0) return null;
  const g = ease(f, glow, 10);
  return (
    <div style={{ position: 'absolute', left: x - 70, top: y - 56, width: 140, opacity: o, textAlign: 'center' }}>
      <svg width={140} height={112} viewBox="-70 -56 140 112" style={{ overflow: 'visible' }}>
        {g > 0 && <circle r={58} fill="none" stroke={PUR} strokeWidth={6} opacity={g} />}
        <circle r={44} fill="#fff4e0" stroke={coach ? PUR : OUT} strokeWidth={5} />
        <circle cx={-15} cy={-6} r={5} fill={OUT} />
        <circle cx={15} cy={-6} r={5} fill={OUT} />
        <path d="M-16 14 Q0 28 16 14" stroke={OUT} strokeWidth={5} fill="none" strokeLinecap="round" />
        {coach && (
          <>
            <path d="M-40 -18 Q0 -78 40 -18 Z" fill={PUR} />
            <rect x={-26} y={-24} width={70} height={10} rx={5} fill={PUR} />
          </>
        )}
      </svg>
      {label && <div style={{ position: 'absolute', left: 0, right: 0, top: 104, fontSize: 30, fontWeight: 800, color: C.muted, lineHeight: 1 }}>{label}</div>}
    </div>
  );
};

export const Bag: React.FC<{ x?: number; y?: number; start?: number; dim?: number; glow?: number; scale?: number }> = ({ x = BAG[0], y = BAG[1], start = -99, dim = 0, glow = NEVER, scale = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  const k = ease(f, start, 16);
  const bounce = f > start + 16 ? Math.max(0, 14 * Math.sin((f - start - 16) / 2.4) * (1 - ease(f, start + 16, 22))) : 0;
  const dy = (1 - k) * -320 - bounce;
  const g = ease(f, glow, 10);
  return (
    <div style={{ position: 'absolute', left: x - 70 * scale, top: y - 80 * scale + dy, width: 140 * scale, height: 160 * scale, opacity: o * (1 - 0.6 * dim) }}>
      <svg width={140 * scale} height={160 * scale} viewBox="-70 -80 140 160" style={{ overflow: 'visible' }}>
        {g > 0 && <circle r={96} fill="none" stroke={PUR} strokeWidth={7} opacity={g} />}
        <path d="M-28 -52 Q-44 -78 -22 -76 L22 -76 Q44 -78 28 -52 Z" fill={BAGC} stroke={OUT} strokeWidth={4} />
        <path d="M-30 -52 Q-70 -10 -62 40 Q-58 74 0 74 Q58 74 62 40 Q70 -10 30 -52 Z" fill={BAGC} stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
        <rect x={-34} y={-58} width={68} height={12} rx={6} fill="#c48a52" stroke={OUT} strokeWidth={3} />
        <text x={0} y={22} textAnchor="middle" dominantBaseline="central" fontSize={78} fontWeight={900} fill="#fff" fontFamily="Nunito, sans-serif">k</text>
      </svg>
    </div>
  );
};

/** The cookie figure: 3 kid rows of 3, the coach row, optional hand-over. */
export const Fig: React.FC<{
  start?: number; lit?: number[]; litEnd?: number; hand?: number; orange?: number; done?: boolean; orangeGo?: { t: number; to: Pt }; dim?: number; kidGlow?: number;
}> = ({ start = -99, lit = [], litEnd, hand = NEVER, orange = NEVER, done, orangeGo, dim = 1, kidGlow }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: dim }}>
      {[0, 1, 2].map((r) => <Avatar key={r} x={KX} y={RY[r]} label="kid" start={start} glow={kidGlow} />)}
      <Avatar x={KX} y={CY} coach label="coach" start={start} glow={kidGlow} />
      <Ov>
        {RX.map((x) => <circle key={x} cx={x} cy={CY} r={46} fill="none" stroke="#c8cddb" strokeWidth={4} strokeDasharray="10 9" opacity={win(f, start)} />)}
        {lit.map((t, r) => {
          const o = win(f, t, litEnd);
          return o > 0 ? <rect key={r} x={382} y={RY[r] - 62} width={366} height={124} rx={34} fill="none" stroke={GRN} strokeWidth={7} opacity={o} /> : null;
        })}
      </Ov>
      {[0, 1, 2].flatMap((r) =>
        [0, 1, 2].map((c) => {
          const isLast = c === 2;
          if (!isLast) return <Cookie key={`${r}${c}`} x={RX[c]} y={RY[r]} start={start} />;
          const t = hand + r * 16;
          if (done) {
            return r === 2
              ? <Cookie key={`${r}${c}`} x={RX[2]} y={CY} start={start} purple={-99} orange={-99} go={orangeGo ? { t: orangeGo.t, to: orangeGo.to, dur: 28 } : undefined} />
              : <Cookie key={`${r}${c}`} x={RX[r]} y={CY} start={start} purple={-99} />;
          }
          return <Cookie key={`${r}${c}`} x={RX[2]} y={RY[r]} start={start} purple={hand - 6} orange={r === 2 ? orange : NEVER} go={{ t, to: [RX[r], CY] }} />;
        }),
      )}
    </div>
  );
};

// ---------------------------------------------------------------- overlays
export const Pulse: React.FC<{ p: Pt; start: number; color?: string; r?: number }> = ({ p, start, color = RED, r = 56 }) => {
  const f = useCurrentFrame();
  const k = (f - start) / 40;
  if (k < 0 || k > 2) return null;
  const kk = k % 1;
  return <circle cx={p[0]} cy={p[1]} r={14 + r * kk} fill="none" stroke={color} strokeWidth={6} opacity={(1 - kk) * 0.9} />;
};

export const Cross: React.FC<{ p: Pt; start: number; size?: number; color?: string; end?: number }> = ({ p, start, size = 40, color = RED, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const s = size * (0.5 + 0.5 * ease(f, start, 10));
  return (
    <g transform={`translate(${p[0]} ${p[1]})`} opacity={o}>
      <path d={`M${-s} ${-s} L${s} ${s} M${s} ${-s} L${-s} ${s}`} stroke={color} strokeWidth={10} strokeLinecap="round" />
    </g>
  );
};

export const Arrow: React.FC<{ a: Pt; b: Pt; start: number; end?: number; color?: string; w?: number }> = ({ a, b, start, end, color = INK, w = 8 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const k = ease(f, start, 14);
  const e: Pt = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hd = (da: number): string => `${e[0] - 24 * Math.cos(ang + da)},${e[1] - 24 * Math.sin(ang + da)}`;
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none" strokeLinejoin="round">
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} />
      {k > 0.8 && <polyline points={`${hd(0.5)} ${e[0]},${e[1]} ${hd(-0.5)}`} />}
    </g>
  );
};

/** Bracket with a label. dir "up": ticks point up (bracket sits below its subject). */
export const Brace: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string; up?: boolean }> = ({ x1, x2, y, start, end, color = PUR, up }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const d = up ? -14 : 14;
  const w = (x2 - x1) * ease(f, start, 14);
  return <Ov><path d={`M${x1} ${y + d} L${x1} ${y} L${x1 + w} ${y} L${x1 + w} ${y + d}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={o} /></Ov>;
};
export const VBrace: React.FC<{ y1: number; y2: number; x: number; start: number; end?: number; color?: string }> = ({ y1, y2, x, start, end, color = PUR }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const h = (y2 - y1) * ease(f, start, 14);
  return <Ov><path d={`M${x - 14} ${y1} L${x} ${y1} L${x} ${y1 + h} L${x - 14} ${y1 + h}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={o} /></Ov>;
};

// ---------------------------------------------------------------- html helpers
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; center?: boolean; weight?: number; children: React.ReactNode }> = ({
  x, y, start, end, color = INK, size = 50, w, center = false, weight = 800, children,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${Math.min(1.12, pop(f, start))})`, transformOrigin: '0 50%', whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, color = C.line, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 26, padding: '12px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>;
};

/** A maths row; `tex2` replaces `tex` from frame `at2`. */
export const Row: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string; tex2?: string; at2?: number; center?: boolean; w?: number }> = ({ x, y, tex, start, end, size = 56, color, box, tex2, at2 = NEVER, center, w = 800 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const inner = (
    <div style={{ whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, ...(box ? { border: `6px solid ${box}`, borderRadius: 22, padding: '6px 24px', background: '#fff' } : {}) }}>
      <Tex tex={tex2 !== undefined && f >= at2 ? tex2 : tex} size={size} color={color} />
    </div>
  );
  return center
    ? <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, display: 'flex', justifyContent: 'center' }}>{inner}</div>
    : <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>;
};

/** Square-ish tile with two lines of maths. */
export const Tile: React.FC<{ x: number; y: number; w?: number; h?: number; top: string; bot?: string; start: number; end?: number; color?: string; fill?: string; dashed?: boolean; size?: number; hot?: number; hotColor?: string }> = ({
  x, y, w = 170, h = 165, top, bot, start, end, color = C.line, fill = '#fff', dashed, size = 48, hot, hotColor = RED,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const h1 = hot === undefined ? 0 : ease(f, hot, 10);
  const col = h1 > 0 ? hotColor : color;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, border: `6px ${dashed ? 'dashed' : 'solid'} ${col}`, background: h1 > 0 ? 'rgba(239,67,67,0.10)' : fill, opacity: o, transform: `scale(${Math.min(1.08, pop(f, start))})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, color: h1 > 0 ? hotColor : INK, whiteSpace: 'nowrap' }}>
      <Tex tex={top} size={size} />
      {bot && <Tex tex={bot} size={size - 2} />}
    </div>
  );
};

export const Fade: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = win(f, from, to);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

export const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

export const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 120 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 80, width: 240, height: 160, borderRadius: 50, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>;
};

export const CH = ['2', '3', '4', '5', '6'];
export const Choices: React.FC<{ x: number; y: number; start: (i: number) => number; w?: number; size?: number; green?: number; greenT?: number }> = ({ x, y, start, w = 200, size = 54, green, greenT = NEVER }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <>
      {CH.map((c, i) => {
        const isG = green === i && g > 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (w + 20), top: y, width: w, height: 84, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', ...fadeUp(f, start(i), 10), background: isG ? OK : '#fff', color: isG ? '#fff' : INK, borderRadius: 22, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `4px solid ${isG ? OK : C.line}` }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size }}>{c}</span>
          </div>
        );
      })}
    </>
  );
};

/** The question text card (marks = frames for: how many k, exactly 4 n, fraction, is an integer). */
export const QCard: React.FC<{ x: number; y: number; w: number; size: number; marks?: number[]; frac?: number }> = ({ x, y, w, size, marks = [], frac = 84 }) => {
  const m = (i: number) => marks[i] ?? NEVER;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ whiteSpace: 'nowrap' }}>For <Hl on={m(0)}>how many integers <Tex tex="k" size={size} /></Hl> with <Tex tex={T`1 \le k \le 1000`} size={size} /> are there</div>
      <div style={{ whiteSpace: 'nowrap' }}><Hl on={m(1)}>exactly 4 positive integers <Tex tex="n" size={size} /></Hl> for which</div>
      <div style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 20 }}>
        <Hl on={m(2)}><Tex tex={T`\dfrac{n^2+k}{n+1}`} size={frac} /></Hl>
        <Hl on={m(3)}>is an integer</Hl>?
      </div>
    </div>
  );
};

/** The variant card. */
export const VCard: React.FC<{ x: number; y: number; w: number; size: number; m200?: number; m2?: number; ask?: number; frac?: number }> = ({ x, y, w, size, m200 = NEVER, m2 = NEVER, ask = NEVER, frac = 84 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    Same fraction <Tex tex={T`\dfrac{n^2+k}{n+1}`} size={frac} />, but now <Hl on={m200}><Tex tex={T`1 \le k \le 200`} size={size} /></Hl>.{' '}
    How many <Hl on={ask}>k</Hl> have <Hl on={m2}>exactly 2 positive integers <Tex tex="n" size={size} /></Hl> that make it an integer?
  </div>
);
