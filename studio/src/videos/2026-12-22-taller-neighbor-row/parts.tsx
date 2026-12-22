import { staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-22-taller-neighbor-row';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

/** Frame (scene-relative) of 0-based line i, a fraction t into it (same numbering as the brief). */
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const NEVER = 1e9;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const RED = C.red;
export const GREEN = '#0cc281'; // kid 7
export const GREY = '#94a3c4';
export const PURPLE = '#7b61ff';
export const ORANGE = '#f59e0b';
export const NAVY = '#1e3a8a';
export const tR = (s: string) => `{\\color{#ef4343}${s}}`;
export const tG = (s: string) => `{\\color{#21c45d}${s}}`;

// ---------------------------------------------------------------- generic bits
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 700, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; solid?: boolean; end?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 44, solid, end, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number; end?: number }> = ({ x, y, ok, start, size = 56, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** One KaTeX expression that fades in (and optionally out). `box` outlines it. */
export const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; w?: number; box?: string; glow?: number }> = ({ x, y, tex, start, end, size = 56, color, w, box, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: w ? x - w / 2 : x, top: y, width: w, display: 'flex', justifyContent: w ? 'center' : undefined, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.06 * g})`, ...(box ? { border: `5px solid ${box}`, background: `${box}22`, borderRadius: 16, padding: '0 16px', width: w ? w : undefined } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Highlighted phrase inside a question card. */
export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: 800 }}>
      {children}
    </span>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; size?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, size = 48, start, end, color, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.3, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...(color ? { border: `5px solid ${color}` } : {}) }}>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- kids (bars)
export type Geo = { fy: number; hs: number; cx0: number; sp: number; w: number; top: number; h: (k: number) => number };
export const hOf = (k: number) => 90 + 50 * k;
export const G0: Geo = { fy: 640, hs: 1, cx0: 540, sp: 140, w: 110, top: 7, h: hOf };
export const geo = (o: Partial<Geo>): Geo => ({ ...G0, ...o });
export const sx = (g: Geo, s: number) => g.cx0 + g.sp * s;
export const bh = (g: Geo, k: number) => g.h(k) * g.hs;
export const barTop = (g: Geo, k: number, fy = g.fy) => fy - bh(g, k);

export const Bar: React.FC<{ k: number; g: Geo; x: number; fy?: number; lift?: number; color?: string; op?: number; label?: number; ghost?: boolean; ring?: string; labelSize?: number; text?: string }> = ({
  k, g, x, fy = g.fy, lift = 0, color, op = 1, label = 1, ghost, ring, labelSize = 56, text,
}) => {
  if (op <= 0.01) return null;
  const col = color ?? (k === g.top ? GREEN : GREY);
  const h = bh(g, k);
  const top = fy - lift - h;
  return (
    <>
      <div style={{ position: 'absolute', left: x - g.w / 2, top, width: g.w, height: h, boxSizing: 'border-box', borderRadius: '20px 20px 8px 8px', background: ghost ? `${col}33` : col, border: ghost ? `5px dashed ${col}` : '3px solid #ffffff99', opacity: op, boxShadow: ring ? `0 0 0 7px ${ring}` : lift > 4 ? '0 14px 24px rgba(30,40,80,0.2)' : '0 3px 8px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: ghost ? col : '#fff' }}>
        {text}
      </div>
      {label > 0.01 && (
        <div style={{ position: 'absolute', left: x - 60, top: fy - lift + 12, width: 120, textAlign: 'center', fontSize: labelSize, fontWeight: 900, color: ghost ? col : C.ink, opacity: op * label, lineHeight: 1.1 }}>{k}</div>
      )}
    </>
  );
};

/** Floor line. */
export const Floor: React.FC<{ g: Geo; x0?: number; x1?: number; fy?: number; o?: number }> = ({ g, x0 = 300, x1 = 1620, fy = g.fy, o = 1 }) => (
  <div style={{ position: 'absolute', left: x0, top: fy, width: x1 - x0, height: 6, borderRadius: 3, background: '#c5cbd9', opacity: o }} />
);

/** Dashed seat outline on the floor. */
export const Seat: React.FC<{ g: Geo; s: number; o?: number; fy?: number }> = ({ g, s, o = 1, fy = g.fy }) => (
  <div style={{ position: 'absolute', left: sx(g, s) - g.w / 2, top: fy - 70, width: g.w, height: 70, boxSizing: 'border-box', borderRadius: '16px 16px 6px 6px', border: `5px dashed ${GREY}`, background: '#ffffff88', opacity: o }} />
);

export type Mv = { t: number; to: number; dur?: number; lift?: number };
/** Slot position (fractional) and lift of a kid that starts in `start` and follows `moves` (lift, slide, drop). */
export const track = (f: number, start: number, moves: Mv[]): { s: number; lift: number } => {
  let cur = start;
  let lift = 0;
  for (const m of moves) {
    const d = m.dur ?? 18;
    const p = ease(f, m.t, d);
    const lp = Math.min(1, Math.max(0, (f - m.t) / d));
    lift = Math.max(lift, (m.lift ?? 70) * Math.min(1, Math.sin(lp * Math.PI) * 2.2));
    cur = cur + (m.to - cur) * p;
  }
  return { s: cur, lift };
};

/** Arrow (arc over the bars) between two points, drawn in as it appears. */
export const Arc: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; bulge?: number; w?: number }> = ({ x1, y1, x2, y2, start, end, color = GREEN, bulge = 60, w = 8 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const mx = (x1 + x2) / 2;
  const my = Math.min(y1, y2) - bulge;
  const p = ease(f, start, 14);
  const d = `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`;
  // arrow head at the end, along the tangent
  const ax = x2 - mx, ay = y2 - my;
  const len = Math.hypot(ax, ay) || 1;
  const ux = ax / len, uy = ay / len;
  const hx = [x2, x2 - 26 * ux + 14 * uy, x2 - 26 * ux - 14 * uy];
  const hy = [y2, y2 - 26 * uy - 14 * ux, y2 - 26 * uy + 14 * ux];
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
      {p > 0.9 && <polygon points={`${hx[0]},${hy[0]} ${hx[1]},${hy[1]} ${hx[2]},${hy[2]}`} fill={color} />}
    </svg>
  );
};

/** Triangle marker above a bar. */
export const Tri: React.FC<{ x: number; y: number; color: string; start: number; end?: number }> = ({ x, y, color, start, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x - 30, top: y - 34, opacity: o, transform: `scale(${pop(f, start, fps)})` }} width={60} height={60} viewBox="0 0 60 60">
      <polygon points="30,52 6,8 54,8" fill={color} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
    </svg>
  );
};

/** Round "2" chip (or any text) with optional cross-out. */
export const Dot: React.FC<{ x: number; y: number; d?: number; color?: string; start: number; end?: number; cross?: number; size?: number; children: React.ReactNode }> = ({ x, y, d = 84, color = NAVY, start, end, cross, size = 52, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const c = cross === undefined ? 0 : ease(f, cross, 10);
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: c > 0.5 ? '#fde4e4' : color, color: c > 0.5 ? RED : '#fff', border: c > 0.5 ? `5px solid ${RED}` : '5px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, opacity: o, transform: `scale(${pop(f, start, fps)})`, boxShadow: '0 4px 10px rgba(30,40,80,0.15)' }}>
      {children}
      {c > 0 && <svg style={{ position: 'absolute', left: 0, top: 0 }} width={d} height={d}><line x1={8} y1={d - 8} x2={8 + (d - 16) * c} y2={d - 8 - (d - 16) * c} stroke={RED} strokeWidth={8} strokeLinecap="round" /></svg>}
    </div>
  );
};

/** Mountain silhouette over a row: polyline through bar tops, filled down to the floor. */
export const Mountain: React.FC<{ g: Geo; row: number[]; xs?: number[]; start: number; fillAt?: number; fy?: number; lineOnly?: boolean }> = ({ g, row, xs, start, fillAt = NEVER, fy = g.fy, lineOnly }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 40);
  if (p <= 0) return null;
  const fo = ease(f, fillAt, 18);
  const px = xs ?? row.map((_, i) => sx(g, i));
  const pts = row.map((k, i) => [px[i], barTop(g, k, fy)] as [number, number]);
  const line = pts.map((q) => q.join(',')).join(' ');
  const poly = `${px[0]},${fy} ${line} ${px[px.length - 1]},${fy}`;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {!lineOnly && fo > 0 && <polygon points={poly} fill={GREEN} opacity={0.22 * fo} />}
      <polyline points={line} fill="none" stroke={PURPLE} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
    </svg>
  );
};

export const CHOICES = [30, 32, 62, 64, 128];
/** Choice pills; `start(i)` = pop frame, `green` = index turned green at `greenT`. */
export const ChoicePills: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; gap?: number; green?: number; greenT?: number; always?: boolean }> = ({ x, y, start, size = 44, gap = 22, green, greenT = NEVER, always }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const isG = green === i && g > 0;
        const o = always ? 1 : ease(f, start(i), 10);
        return (
          <div key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 14}px)`, background: isG ? C.green : C.card, color: isG ? '#fff' : C.ink, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

export const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number[]; text?: 'main' | 'variant' }> = ({ x, y, w, size, hl = [], text = 'main' }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    {text === 'main' ? (
      <>Seven kids of <Hl on={hl[0] ?? NEVER}>different heights</Hl> stand in a row. Every kid except the tallest must stand <Hl on={hl[1] ?? NEVER}>right next to someone taller</Hl> than them. How many rows are possible?</>
    ) : (
      <>Eight kids of <Hl on={hl[0] ?? NEVER}>different heights</Hl> stand in a row, same rule. This time the tallest may <b style={{ color: RED }}>NOT</b> stand at either end. How many rows are possible?</>
    )}
  </div>
);
void [range, Tex];
