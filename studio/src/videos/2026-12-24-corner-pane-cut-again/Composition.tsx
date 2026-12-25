import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-corner-pane-cut-again';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;
const GRY = C.muted;
const L = at;

// ---------- geometry (brief.md: units, y up, big square 0..4) ----------
type Pt = [number, number];
type LK = 'vx2' | 'hy2' | 'sx3' | 'sy3' | 'vx1' | 'hy1';
const LN: Record<LK, [Pt, Pt]> = {
  vx2: [[2, 0], [2, 4]], hy2: [[0, 2], [4, 2]],
  sx3: [[3, 2], [3, 4]], sy3: [[2, 3], [4, 3]],
  vx1: [[1, 0], [1, 2]], hy1: [[0, 1], [2, 1]],
};
type LS = Partial<Record<LK, { start: number; end?: number }>>;
const ALL1: LS = { vx2: { start: -30 }, hy2: { start: -30 }, sx3: { start: -30 }, sy3: { start: -30 } };
const ALL2: LS = { ...ALL1, vx1: { start: -30 }, hy1: { start: -30 } };

type Rect = { x0: number; x1: number; y0: number; y1: number; start: number; end?: number; color: string; fill?: number; dash?: boolean; sw?: number };
type XSeg = { a: Pt; b: Pt; start: number; end?: number; color: string; w?: number; dash?: boolean; arrow?: boolean };
type Dot = { p: Pt; start: number; end?: number; color: string };
type Mk = { p: Pt; dx?: number; dy?: number; text: string; start: number; end?: number; color: string; size?: number };
const rc = (x0: number, x1: number, y0: number, y1: number, start: number, color: string, end?: number, o: Partial<Rect> = {}): Rect => ({ x0, x1, y0, y1, start, end, color, ...o });
/** One rectangle at a time: rect i shows from frames[i] until frames[i+1] (the last until `last`). */
const steps = (rs: [number, number, number, number][], frames: number[], color: string, last?: number, o: Partial<Rect> = {}): Rect[] =>
  rs.map((r, i) => rc(r[0], r[1], r[2], r[3], frames[i], color, frames[i + 1] ?? last, o));

const useW = (f: number, start: number, end?: number, fade = 8) => ease(f, start, fade) * (end === undefined ? 1 : 1 - ease(f, end - 6, 6));

const Fig: React.FC<{
  s: number; ox: number; oy: number; lines?: LS; rects?: Rect[]; segs?: XSeg[]; dots?: Dot[]; marks?: Mk[];
  clip?: [number, number, number, number]; sw?: number; thumb?: boolean; opacity?: number;
}> = ({ s, ox, oy, lines = ALL1, rects = [], segs = [], dots = [], marks = [], clip, sw = 6, thumb = false, opacity = 1 }) => {
  const f = useCurrentFrame();
  const px = (p: Pt): Pt => [ox + p[0] * s, oy - p[1] * s];
  const cid = 'clip-' + SLUG;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, fontFamily: 'inherit', opacity }}>
      {clip && (
        <clipPath id={cid}>
          <rect x={ox + clip[0] * s - 6} y={oy - clip[3] * s - 6} width={(clip[2] - clip[0]) * s + 12} height={(clip[3] - clip[1]) * s + 12} />
        </clipPath>
      )}
      <g clipPath={clip ? `url(#${cid})` : undefined}>
        {rects.map((r, i) => {
          const w = useW(f, r.start, r.end, 10);
          if (w <= 0.01) return null;
          const [x, y] = px([r.x0, r.y1]);
          return <rect key={'f' + i} x={x} y={y} width={(r.x1 - r.x0) * s} height={(r.y1 - r.y0) * s} fill={r.color} opacity={(r.fill ?? 0.28) * w} />;
        })}
        <rect x={ox} y={oy - 4 * s} width={4 * s} height={4 * s} fill="none" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
        {(Object.keys(lines) as LK[]).map((k) => {
          const l = lines[k]!;
          const p = ease(f, l.start, 18);
          if (p <= 0) return null;
          const [a, b] = LN[k].map(px) as [Pt, Pt];
          const e = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
          return <line key={k} x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={INK} strokeWidth={sw} strokeLinecap="round" opacity={l.end === undefined ? 1 : 1 - ease(f, l.end - 6, 6)} />;
        })}
        {rects.map((r, i) => {
          const w = useW(f, r.start, r.end, 10);
          if (w <= 0.01) return null;
          const [x, y] = px([r.x0, r.y1]);
          return <rect key={'o' + i} x={x} y={y} width={(r.x1 - r.x0) * s} height={(r.y1 - r.y0) * s} fill="none" stroke={r.color} strokeWidth={r.sw ?? 8} strokeDasharray={r.dash ? '16 12' : undefined} strokeLinejoin="round" opacity={w} />;
        })}
        {segs.map((g, i) => {
          const p = ease(f, g.start, 14);
          if (p <= 0) return null;
          const a = px(g.a), b = px(g.b);
          const e: Pt = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
          const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
          const op = g.end === undefined ? 1 : 1 - ease(f, g.end - 6, 6);
          return (
            <g key={'g' + i} opacity={op}>
              <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={g.color} strokeWidth={g.w ?? 12} strokeLinecap="round" strokeDasharray={g.dash ? '14 12' : undefined} />
              {g.arrow && p > 0.95 && (
                <polygon points={`${b[0]},${b[1]} ${b[0] - 30 * Math.cos(ang - 0.5)},${b[1] - 30 * Math.sin(ang - 0.5)} ${b[0] - 30 * Math.cos(ang + 0.5)},${b[1] - 30 * Math.sin(ang + 0.5)}`} fill={g.color} />
              )}
            </g>
          );
        })}
        {dots.map((d, i) => {
          const w = useW(f, d.start, d.end, 8);
          if (w <= 0.01) return null;
          const [x, y] = px(d.p);
          return <circle key={'d' + i} cx={x} cy={y} r={(thumb ? 20 : 17) * (1 + 0.3 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - d.start) / 24))))} fill={d.color} stroke="#fff" strokeWidth={4} opacity={w} />;
        })}
        {marks.map((m, i) => {
          const w = useW(f, m.start, m.end, 8);
          if (w <= 0.01) return null;
          const [x, y] = px(m.p);
          const sz = m.size ?? 64;
          return <text key={'m' + i} x={x + (m.dx ?? 0)} y={y + (m.dy ?? 0) + sz * 0.35} textAnchor="middle" fontSize={sz} fontWeight={900} fill={m.color} stroke="#f6f7fb" strokeWidth={10} paintOrder="stroke" opacity={w}>{m.text}</text>;
        })}
      </g>
    </svg>
  );
};

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; soft?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color = VIO, soft = false, size = 56, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, weight = 800, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.25, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>;
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;
/** A counter that goes up by one at each frame in `frames`. */
const Cnt: React.FC<{ x: number; y: number; label: string; frames: number[]; color: string }> = ({ x, y, label, frames, color }) => {
  const f = useCurrentFrame();
  const n = frames.filter((t) => f >= t).length;
  if (f < frames[0] - 6) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: 60, fontWeight: 800, opacity: ease(f, frames[0] - 6, 8) }}>
      {label} <span style={{ color, fontWeight: 900, fontSize: 72 }}>{n}</span>
    </div>
  );
};

const CH = [13, 16, 17, 19, 36];
const LET = 'ABCDE';
const Q: React.FC<{ w: number; x?: number; y?: number; sz?: number; m?: number[] }> = ({ w, x = 60, y = 110, sz = 48, m = [] }) => {
  const f = useCurrentFrame();
  const mk = (i: number, ch: React.ReactNode) => (m[i] === undefined ? <span>{ch}</span> : <Mark on={m[i]}>{ch}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      A square is cut into 4 equal squares, and the top right one is cut again into 4 equal squares, as shown. How many rectangles of {mk(0, 'any size')} are in the figure? ({mk(1, 'Squares count')} as rectangles.)
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 18px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{LET[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const RedChoices: React.FC<{ x: number; y: number; reds: Record<number, number> }> = ({ x, y, reds }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, whiteSpace: 'nowrap' }}>
      {CH.map((c, i) => {
        const red = reds[i] !== undefined && f >= reds[i];
        return (
          <div key={i} style={{ background: red ? RED : C.card, color: red ? '#fff' : C.ink, borderRadius: 18, padding: '6px 18px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ color: red ? '#fff' : C.muted, marginRight: 10 }}>{LET[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

const SOL = { s: 140, ox: 100, oy: 720 };
const RX = 800;
const P = (x: number, y: number, F = SOL): Pt => [F.ox + x * F.s, F.oy - y * F.s];
// the same four rectangle groups used in several scenes
const QUARTERS: [number, number, number, number][] = [[0, 2, 0, 2], [2, 4, 0, 2], [0, 2, 2, 4], [2, 4, 2, 4]];
const HALVES: [number, number, number, number][] = [[0, 4, 2, 4], [0, 4, 0, 2], [0, 2, 0, 4], [2, 4, 0, 4]];
const TINY: [number, number, number, number][] = [[2, 3, 2, 3], [3, 4, 2, 3], [2, 3, 3, 4], [3, 4, 3, 4]];
const PAIRS: [number, number, number, number][] = [[2, 4, 2, 3], [2, 4, 3, 4], [2, 3, 2, 4], [3, 4, 2, 4]];
const LONG: [number, number, number, number][] = [[0, 3, 2, 4], [2, 4, 0, 3]];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => (
  <Fig s={160} ox={640} oy={790} lines={{ vx2: { start: L(scene, 0, 0.12) }, hy2: { start: L(scene, 0, 0.3) }, sx3: { start: L(scene, 0, 0.55) }, sy3: { start: L(scene, 0, 0.72) } }} sw={7} />
);

const Question: SceneComponent = ({ scene }) => {
  const pul = [0.12, 0.3, 0.5, 0.7, 0.86].map((t) => L(scene, 4, t));
  const F = { s: 120, ox: 70, oy: 620 };
  return (
    <>
      <Fig {...F} lines={{ vx2: { start: L(scene, 1, 0.3) }, hy2: { start: L(scene, 1, 0.55) }, sx3: { start: L(scene, 2, 0.35) }, sy3: { start: L(scene, 2, 0.6) } }} />
      <Q x={640} y={120} w={1240} m={[L(scene, 3, 0.35), L(scene, 3, 0.68)]} />
      <ChoiceRow x={640} y={500} pulses={pul} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const F = { s: 90, ox: 100, oy: 830 };
  const tr = [0.25, 0.4, 0.55, 0.7].map((t) => L(scene, 0, t));
  const sq: [Pt, Pt][] = [[[2, 2], [3, 2]], [[3, 2], [3, 3]], [[3, 3], [2, 3]], [[2, 3], [2, 2]]];
  return (
    <>
      <Q w={1800} y={122} />
      <ChoiceRow x={60} y={345} />
      <Fig {...F}
        rects={[rc(2, 3, 2, 3, L(scene, 0, 0.82), VIO, L(scene, 1, 0.05), { fill: 0.22, sw: 3 })]}
        segs={[
          ...sq.map((g, i): XSeg => ({ a: g[0], b: g[1], start: tr[i], end: L(scene, 1, 0.05), color: VIO, w: 14 })),
          { a: [3, 2], b: [3, 4], start: L(scene, 1, 0.3), color: AMB, w: 14 },
          { a: [2, 3], b: [4, 3], start: L(scene, 1, 0.45), color: AMB, w: 14 },
        ]}
        dots={[{ p: [3, 2], start: L(scene, 1, 0.5), color: RED }, { p: [2, 3], start: L(scene, 1, 0.6), color: RED }]} />
      <Label x={540} y={520} w={1300} start={L(scene, 0, 0.2)} end={L(scene, 1)}>A rectangle needs all 4 sides drawn.</Label>
      <Label x={540} y={520} w={1300} start={L(scene, 1, 0.3)}>Each short line stops at a long line.</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Q w={1800} y={122} />
    <ChoiceRow x={60} y={345} />
    <Fig s={90} ox={100} oy={830} lines={ALL1} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

const Sol1Big: SceneComponent = ({ scene }) => {
  const q = [0.02, 0.1, 0.18, 0.26].map((t) => L(scene, 2, t));
  const h = [0.4, 0.5, 0.6, 0.7].map((t) => L(scene, 2, t));
  const w = L(scene, 2, 0.85);
  const gone = L(scene, 0, 0.5);
  return (
    <>
      <Fig {...SOL} lines={{ vx2: { start: -30 }, hy2: { start: -30 }, sx3: { start: -30, end: gone }, sy3: { start: -30, end: gone } }}
        rects={[...steps(QUARTERS, q, GRN, h[0]), ...steps(HALVES, h, VIO, w), rc(0, 4, 0, 4, w, AMB, L(scene, 3, 0.1))]} />
      <Label x={RX} y={170} start={L(scene, 1, 0.1)} color={GRY}>a big 2 × 2 grid</Label>
      <Cnt x={RX} y={250} label="single squares" frames={q} color={GRN} />
      <Cnt x={RX} y={350} label="halves" frames={h} color={VIO} />
      <Cnt x={RX} y={450} label="the whole square" frames={[w]} color={AMB} />
      <Eq x={RX} y={600} size={80} parts={[[T`4 + 4 + 1`, L(scene, 3, 0.1)], [T`= 9`, L(scene, 3, 0.6)]]} lastColor={OK} />
    </>
  );
};

const Sol1Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const IN = { s: 220, ox: 340, oy: 1060 };
  const glow = L(scene, 1, 0.55);
  return (
    <>
      <Fig {...SOL} lines={{ vx2: { start: -30 }, hy2: { start: -30 }, sx3: { start: L(scene, 0, 0.05) }, sy3: { start: L(scene, 0, 0.1) } }}
        rects={[rc(2, 4, 2, 4, L(scene, 0, 0.3), AMB, glow, { fill: 0, dash: true, sw: 6 }), rc(2, 4, 2, 4, glow, AMB, undefined, { fill: 0.35 })]} />
      <Fig {...IN} lines={ALL1} clip={[2, 2, 4, 4]} sw={8} opacity={ease(f, L(scene, 0, 0.35), 14)}
        rects={[rc(2, 4, 2, 4, glow, AMB, undefined, { fill: 0.35 })]} />
      <Label x={100} y={745} size={48} start={L(scene, 1, 0.5)} color={GRY}>big grid&apos;s list</Label>
      <Label x={780} y={650} size={48} start={L(scene, 1, 0.6)} color={GRY}>small grid&apos;s list</Label>
      <Chip x={1280} y={180} start={L(scene, 0, 0.75)} color={GRN} size={60}>9 rectangles</Chip>
      <Eq x={1280} y={320} size={64} parts={[[T`9 + 9`, L(scene, 1, 0.1)], [T`= 18`, L(scene, 1, 0.45)]]} />
      <Eq x={1280} y={440} size={64} parts={[[T`18 - 1`, L(scene, 2, 0.2)], [T`= 17`, L(scene, 2, 0.6)]]} lastColor={OK} />
    </>
  );
};

const Sol1Mixed: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 7);
  const L8 = L(scene, 7);
  const dim = [0.35, 0.55, 0.75].map((t) => L(scene, 4, t));
  return (
    <>
      <Fig {...SOL}
        rects={[
          rc(0, 3, 2, 4, L(scene, 2, 0.35), VIO, L(scene, 3), { fill: 0.25 }),
          rc(0, 3, 2, 3, L(scene, 3, 0.45), RED, L(scene, 4), { dash: true, fill: 0.05, sw: 6 }),
          ...steps([[3, 4, 2, 3], [3, 4, 3, 4], [3, 4, 2, 4]], dim, GRY, L(scene, 5), { fill: 0.25, sw: 6 }),
          rc(0, 3, 2, 4, L(scene, 6, 0.05), VIO, undefined, { fill: 0.25 }),
          rc(2, 4, 0, 3, L(scene, 5, 0.5), AMB, undefined, { fill: 0.25 }),
        ]}
        segs={[
          { a: [3, 2], b: [3, 4], start: L(scene, 1, 0.1), end: L(scene, 2, 0.4), color: VIO, w: 16 },
          { a: [3, 3.5], b: [0, 3.5], start: L(scene, 1, 0.55), end: L(scene, 2, 0.4), color: VIO, w: 8, dash: true, arrow: true },
          { a: [0, 3], b: [2, 3], start: L(scene, 3, 0.4), end: L(scene, 4), color: RED, w: 10, dash: true },
          { a: [3, 2], b: [3, 4], start: L(scene, 4, 0.1), end: L(scene, 4, 0.9), color: VIO, w: 16 },
          { a: [2, 3], b: [4, 3], start: L(scene, 5, 0.1), end: L(scene, 5, 0.9), color: AMB, w: 16 },
        ]}
        marks={[{ p: [1, 3], text: '✗', start: L(scene, 3, 0.6), end: L(scene, 4), color: RED, size: 90 }]} />
      <Chip x={RX} y={170} start={L(scene, 0, 0.45)} end={L(scene, 1)} color={AMB} soft size={64}>17 … done?</Chip>
      <Label x={RX} y={170} w={1060} start={L(scene, 1, 0.1)} end={L(scene, 2, 0.4)} color={VIO}>The short line is the right side.</Label>
      <Label x={RX} y={170} w={1060} start={L(scene, 2, 0.4)} end={L(scene, 3)} color={VIO}>New: the left three quarters of the top half</Label>
      <Label x={RX} y={170} w={1060} start={L(scene, 3, 0.1)} end={L(scene, 4)} color={RED}>No line at that height on the left, so no rectangle.</Label>
      <Label x={RX} y={170} w={1060} start={L(scene, 4, 0.1)} end={L(scene, 5)} color={GRY}>As a left side: only small-grid rectangles, already counted.</Label>
      <Label x={RX} y={170} w={1060} start={L(scene, 5, 0.4)} end={L(scene, 6)} color={AMB}>New: the bottom three quarters of the right half</Label>
      <Eq x={RX} y={380} size={80} end={L8} parts={[[T`17 + 2`, L(scene, 6, 0.3)], [T`= ?`, L(scene, 6, 0.65)]]} />
      <Eq x={RX} y={380} size={90} parts={[[T`17 + 2 = 19`, L8]]} lastColor={OK} />
      <ChoiceRow x={RX} y={520} greenAt={end} start={L8} />
      <Confetti x={1700} y={780} start={end} seed={5} />
      <Badge x={1700} y={780} value="19" start={end} />
      <Chime start={end} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const cl = [L(scene, 1, 0.12), L(scene, 1, 0.58), L(scene, 2, 0.33), L(scene, 3, 0.1), L(scene, 3, 0.42), L(scene, 3, 0.76)];
  const L5 = L(scene, 4);
  const cols = [GRN, VIO, AMB, RED, GRN, VIO];
  const groups = [TINY, PAIRS, QUARTERS, LONG, HALVES, [[0, 4, 0, 4]] as [number, number, number, number][]];
  const rects: Rect[] = [rc(2, 3, 2, 3, L(scene, 0, 0.7), GRN, cl[0], { fill: 0.3 })];
  groups.forEach((g, gi) => g.forEach((r) => rects.push(rc(r[0], r[1], r[2], r[3], cl[gi], cols[gi], gi === 5 ? L5 : cl[gi + 1], { fill: 0.16, sw: 6 }))));
  const rows: [string, string][] = [['1', '4'], ['2', '4'], ['4', '4'], ['6', '2'], ['8', '4'], ['16', '1']];
  return (
    <>
      <Fig {...SOL} rects={rects} />
      <Label x={RX} y={150} size={52} color={GRY} start={L(scene, 0, 0.5)}>size (tiny squares) → how many</Label>
      {rows.map(([a, b], i) => (
        <Eq key={i} x={RX} y={235 + 76 * i} size={58} parts={[[T`\text{size } ${a}`, cl[i] + 4], [T`\rightarrow ${b}`, cl[i] + 12]]} lastColor={cols[i]} />
      ))}
      <Eq x={RX} y={705} size={56} parts={[[T`4 + 4 + 4 + 2 + 4 + 1`, L(scene, 4, 0.2)], [T`= 19`, L(scene, 4, 0.7)]]} lastColor={OK} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const CX = 760, CW = 1120;
  const reds: Record<number, number> = { 2: L(scene, 0, 0.1), 0: L(scene, 1, 0.1), 1: L(scene, 2, 0.1), 4: L(scene, 3, 0.1) };
  const gone = L(scene, 4, 0.85);
  return (
    <>
      <Fig {...SOL}
        rects={[
          rc(0, 3, 2, 4, L(scene, 0, 0.25), RED, L(scene, 1), { fill: 0.12, dash: true }), rc(2, 4, 0, 3, L(scene, 0, 0.35), RED, L(scene, 1), { fill: 0.12, dash: true }),
          ...TINY.map((r) => rc(r[0], r[1], r[2], r[3], L(scene, 1, 0.5), RED, L(scene, 2), { fill: 0.25 })),
        ]}
        segs={[
          { a: [3, 2], b: [3, 0], start: L(scene, 3, 0.2), end: gone, color: RED, w: 8, dash: true },
          { a: [2, 3], b: [0, 3], start: L(scene, 3, 0.3), end: gone, color: RED, w: 8, dash: true },
        ]}
        marks={[{ p: [1, 3], text: 'missed', start: L(scene, 0, 0.55), end: L(scene, 1), color: RED, size: 56, dx: 0, dy: 0 }]} />
      <RedChoices x={CX} y={150} reds={reds} />
      <Card x={CX} y={260} w={CW} h={370} start={0} />
      <Label x={CX + 30} y={290} w={CW - 60} size={52} color={RED} start={L(scene, 0, 0.3)} end={L(scene, 1)}>Missed the two long rectangles that end at a short line.</Label>
      <Eq x={CX + 30} y={300} end={L(scene, 2)} size={64} parts={[[T`9 + 4`, L(scene, 1, 0.45)], [T`= 13`, L(scene, 1, 0.75)]]} />
      <Label x={CX + 30} y={420} w={CW - 60} size={52} color={RED} start={L(scene, 1, 0.55)} end={L(scene, 2)}>only the 4 tiny squares added</Label>
      <Eq x={CX + 30} y={300} end={L(scene, 3)} size={64} parts={[[T`9 + 9 - 1 - 1`, L(scene, 2, 0.35)], [T`= 16`, L(scene, 2, 0.8)]]} />
      <Label x={CX + 30} y={420} w={CW - 60} size={52} color={RED} start={L(scene, 2, 0.5)} end={L(scene, 3)}>long ones missed, shared square taken off twice</Label>
      <Label x={CX + 30} y={290} w={CW - 60} size={52} color={RED} start={L(scene, 3, 0.3)} end={L(scene, 4)}>The short lines would run all the way across.</Label>
      <Label x={CX + 30} y={290} size={56} start={L(scene, 4, 0.1)}>4 lines each way</Label>
      <Label x={CX + 30} y={400} size={56} start={L(scene, 4, 0.35)}>6 pairs each way</Label>
      <Eq x={CX + 30} y={500} size={72} parts={[[T`6 \times 6`, L(scene, 4, 0.6)], [T`= 36`, L(scene, 4, 0.75)]]} lastColor={RED} />
    </>
  );
};

const VARL = (scene: Scene): LS => ({
  vx2: { start: L(scene, 0, 0.5) }, hy2: { start: L(scene, 0, 0.7) },
  sx3: { start: L(scene, 1, 0.3) }, sy3: { start: L(scene, 1, 0.4) }, vx1: { start: L(scene, 1, 0.6) }, hy1: { start: L(scene, 1, 0.7) },
});
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig {...SOL} lines={VARL(scene)} />
    <Card x={RX} y={170} w={1060} h={290} start={L(scene, 2, 0.1)} color={VIO} />
    <Label x={RX + 40} y={195} w={980} size={56} weight={800} start={L(scene, 2, 0.15)}>Top right and bottom left both cut again.</Label>
    <Label x={RX + 40} y={340} w={980} size={56} weight={900} color={VIO} start={L(scene, 2, 0.4)}>Rectangles of any size: ?</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig {...SOL} lines={ALL2} />
    <Card x={RX} y={170} w={1060} h={170} start={0} color={VIO} />
    <Label x={RX + 40} y={200} w={980} size={56} weight={900} start={4}>Rectangles of any size: ?</Label>
    <Countdown scene={scene} seconds={5} x={1330} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 4);
  const L5 = L(scene, 4);
  const g1 = L(scene, 0, 0.1), g2 = L(scene, 0, 0.45), g3 = L(scene, 0, 0.75);
  const lf = [0.28, 0.45, 0.62, 0.78].map((t) => L(scene, 3, t));
  return (
    <>
      <Fig {...SOL} lines={ALL2}
        rects={[
          rc(0, 4, 0, 4, g1, GRN, L(scene, 1), { fill: 0.1 }), rc(2, 4, 2, 4, g2, VIO, L(scene, 1), { fill: 0.2 }), rc(0, 2, 0, 2, g3, AMB, L(scene, 1), { fill: 0.2 }),
          rc(2, 4, 2, 4, L(scene, 1, 0.1), VIO, L(scene, 3), { fill: 0.3 }), rc(0, 2, 0, 2, L(scene, 1, 0.1), VIO, L(scene, 3), { fill: 0.3 }),
          ...steps([[0, 3, 2, 4], [2, 4, 0, 3], [1, 4, 0, 2], [0, 2, 1, 4]], lf, AMB, L5, { fill: 0.25 }),
        ]}
        dots={[{ p: [2, 2], start: L(scene, 2, 0.4), end: L(scene, 3), color: RED }]} />
      <Eq x={RX} y={170} size={64} parts={[[T`9 + 9 + 9`, L(scene, 0, 0.4)], [T`= 27`, L(scene, 0, 0.85)]]} />
      <Eq x={RX} y={290} size={64} parts={[[T`27 - 2`, L(scene, 1, 0.45)], [T`= 25`, L(scene, 1, 0.8)]]} />
      <Label x={RX} y={400} w={1060} size={52} color={GRY} start={L(scene, 2, 0.3)} end={L(scene, 3)}>they meet at one dot only</Label>
      <Eq x={RX} y={450} size={80} end={L5} parts={[[T`25 + 4`, L(scene, 3, 0.6)], [T`= ?`, L(scene, 3, 0.85)]]} />
      <Eq x={RX} y={450} size={90} parts={[[T`25 + 4 = 29`, L5]]} lastColor={OK} />
      <Confetti x={1700} y={780} start={end} seed={9} />
      <Badge x={1700} y={780} value="29" start={end} />
      <Chime start={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <>
    <Fig {...SOL}
      rects={[
        rc(0, 4, 0, 4, L(scene, 0, 0.2), GRN, L(scene, 1), { fill: 0.1 }), rc(2, 4, 2, 4, L(scene, 0, 0.45), VIO, L(scene, 1), { fill: 0.25 }),
        rc(0, 3, 2, 4, L(scene, 1, 0.3), VIO, L(scene, 2), { fill: 0.25 }), rc(2, 4, 0, 3, L(scene, 1, 0.6), AMB, L(scene, 2), { fill: 0.25 }),
      ]} />
    <Eq x={RX} y={200} size={80} parts={[[T`9 + 9 - 1`, L(scene, 0, 0.3)]]} />
    <Label x={RX} y={340} w={1060} size={52} color={GRY} start={L(scene, 1, 0.1)} end={L(scene, 2)}>short lines that reach outside their grid</Label>
    <SignOff start={at(scene, 2, 0.1)} text="Have fun spotting!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause,
  'sol1-big': Sol1Big, 'sol1-small': Sol1Small, 'sol1-mixed': Sol1Mixed,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Pause2, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the bare figure, no highlighted rectangle, no number.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Spot Them', <span key="b" style={{ color: RED }}>All</span>]}>
    <Fig s={130} ox={660} oy={620} lines={ALL1} sw={10} thumb />
  </ThumbFrame>
);

export type { Scene };
