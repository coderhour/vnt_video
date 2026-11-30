import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Stage } from '../../lib/grid';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import SEGS from './segs.json';

export const SLUG = '2026-11-19-share-one-bike';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const GT = 'rgba(12, 194, 129, 0.34)';
const VIO = C.violet;
const BLU = C.blue;
const AMB = C.amber;
const RED = C.red;
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;

// ---------- timing from the WAVs: voiced segments per line (segs.json), phrase position by character share ----------
const SG = SEGS as unknown as Record<string, [number, number][]>;
const clean = (t: string) => t.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').toLowerCase();
/** Scene-relative frame where `phrase` starts being spoken in line i (estimate, slightly late on purpose). */
const wf = (s: Scene, i: number, phrase: string, off = 4) => {
  const t = clean(s.lines[i].text);
  const k = t.indexOf(phrase.toLowerCase());
  if (k < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  const segs = SG[`${s.id}:${i}`];
  const V = segs.reduce((a, [x, y]) => a + (y - x), 0);
  let target = (k / t.length) * V;
  for (const [a, b] of segs) {
    if (target <= b - a) return s.lines[i].from + a + target + off;
    target -= b - a;
  }
  return s.lines[i].from + segs[segs.length - 1][1];
};
/** Start of the k-th voiced segment of line i (use after a <short pause>). */
const segStart = (s: Scene, i: number, k: number, off = 3) => s.lines[i].from + SG[`${s.id}:${i}`][k][0] + off;
/** Frame just after the last voiced sound of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const segs = SG[`${s.id}:${i}`];
  return s.lines[i].from + segs[segs.length - 1][1] + 2;
};


// ---------- small building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 62, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A row built piece by piece: each part appears at its own frame. */
const Build: React.FC<{ x: number; y: number; parts: [string, number][]; end?: number; size?: number; gap?: number; color?: string }> = ({ x, y, parts, end = INF, size = 64, gap = 22, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f >= end || f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([tex, st], i) => (
        <div key={i} style={{ opacity: ease(f, st, 8), transform: `translateY(${(1 - ease(f, st, 10)) * 14}px)` }}>
          <Tex tex={tex} size={size} color={color} />
        </div>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; rot?: number; pulse?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, rot = 0, pulse, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const bump = pulse === undefined ? 0 : Math.max(0, Math.sin(((f - pulse) / 26) * Math.PI)) * (f >= pulse && f < pulse + 26 ? 1 : 0);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg) scale(${1 + 0.28 * bump})`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.25, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; size?: number; color?: string; border?: string; children: React.ReactNode }> = ({ x, y, w, start, end = INF, size = 48, color = C.ink, border, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '20px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.28, color, border: border ? `5px solid ${border}` : 'none', boxShadow: '0 6px 22px rgba(30,40,80,0.09)', ...fadeUp(f, start), opacity: ease(f, start, 12) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: RED }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; end?: number }> = ({ x, y, value, start, end = INF }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CheckMark: React.FC<{ x: number; y: number; start: number; color?: string; size?: number }> = ({ x, y, start, color = C.green, size = 70 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={color} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- figures: the road ----------
const WALK = '#6b7385';
type Rd = { L: number; u: number; x0: number; y: number };
const Q24: Rd = { L: 24, u: 60, x0: 240, y: 705 };
const Q36: Rd = { L: 36, u: 40, x0: 240, y: 705 };
const S24: Rd = { L: 24, u: 60, x0: 240, y: 515 };
const S36: Rd = { L: 36, u: 40, x0: 240, y: 515 };
const AY = 290; // Amy's lane (solution scenes)
const BY = 450; // Ben's lane
const kx = (r: Rd, km: number) => r.x0 + r.u * km;
const oo = (f: number, start: number, end: number) => ease(f, start, 10) * (1 - ease(f, end - 7, 7));

const BikeIcon: React.FC<{ x: number; y: number; s?: number; color?: string; opacity?: number }> = ({ x, y, s = 1, color = '#3b4256', opacity = 1 }) => (
  <svg style={{ position: 'absolute', left: x - 60 * s, top: y - 40 * s, opacity }} width={120 * s} height={80 * s} viewBox="0 0 120 80">
    <g fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
      <circle cx={24} cy={52} r={18} />
      <circle cx={96} cy={52} r={18} />
      <path d="M24 52 L50 52 L40 26 L82 26 L96 52 M50 52 L72 26 M36 24 L48 24 M78 20 L90 20 L82 26" />
    </g>
  </svg>
);

const Tok: React.FC<{ x: number; y: number; letter: string; color: string; r?: number; bump?: number }> = ({ x, y, letter, color, r = 26, bump = 0 }) => (
  <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', fontSize: r * 1.15, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(30,40,80,0.18)', transform: `scale(${1 + 0.3 * bump})` }}>
    {letter}
  </div>
);
const bumpAt = (f: number, p: number) => (f >= p && f < p + 26 ? Math.max(0, Math.sin(((f - p) / 26) * Math.PI)) : 0);

/** Trail of one rider (solid = bike, dashed = walk) up to `pos` km. */
const Trail: React.FC<{ r: Rd; yy: number; drop: number; pos: number; bikeFirst: boolean; color: string; w?: number }> = ({ r, yy, drop, pos, bikeFirst, color, w = 12 }) => {
  const seg = (a: number, b: number, solid: boolean, k: string) =>
    b > a ? <line key={k} x1={kx(r, a)} y1={yy} x2={kx(r, b)} y2={yy} stroke={color} strokeWidth={w} strokeLinecap={solid ? 'round' : 'butt'} strokeDasharray={solid ? undefined : '16 12'} /> : null;
  return (
    <>
      {seg(0, Math.min(pos, drop), bikeFirst, 'a')}
      {seg(drop, pos, !bikeFirst, 'b')}
    </>
  );
};

/** Question-scene road: the road, riders at the start, the bike at an (unlabelled) drop point. */
const QRoad: React.FC<{
  r: Rd; drop: number; label?: string; labelStart?: number; labelPulse?: number; tokBump?: number;
  amy?: number; ben?: number; trails?: boolean; bikeX?: number; bikeOp?: number; ghost?: boolean; q?: number; lbl?: boolean;
}> = ({ r, drop, label, labelStart = 0, labelPulse, tokBump = 0, amy = 0, ben = 0, trails = false, bikeX, bikeOp = 1, ghost = false, q, lbl = true }) => {
  const f = useCurrentFrame();
  const x1 = kx(r, r.L);
  const bx = bikeX ?? kx(r, drop);
  const lb = labelPulse === undefined ? 0 : bumpAt(f, labelPulse);
  return (
    <>
      <Stage>
        <line x1={r.x0} y1={r.y} x2={x1} y2={r.y} stroke="#cfd5e3" strokeWidth={16} strokeLinecap="round" />
        {trails && <Trail r={r} yy={r.y - 30} drop={drop} pos={amy} bikeFirst color={C.primary} />}
        {trails && <Trail r={r} yy={r.y + 30} drop={drop} pos={ben} bikeFirst={false} color={C.violet} />}
        <line x1={r.x0} y1={r.y - 50} x2={r.x0} y2={r.y + 50} stroke="#6b7385" strokeWidth={5} />
        <line x1={x1} y1={r.y - 50} x2={x1} y2={r.y + 50} stroke="#6b7385" strokeWidth={5} />
      </Stage>
      {ghost && <BikeIcon x={kx(r, drop)} y={r.y} s={0.9} opacity={0.22} />}
      <BikeIcon x={bx} y={r.y} s={0.9} opacity={bikeOp} />
      <Tok x={kx(r, amy)} y={r.y - 30} letter="A" color={C.primary} bump={tokBump} />
      <Tok x={kx(r, ben)} y={r.y + 30} letter="B" color={C.violet} bump={tokBump} />
      {q !== undefined && <Label x={bx} y={r.y - 120} start={q} size={70} color={C.amber} weight={900}>?</Label>}
      {lbl && <Label x={r.x0} y={r.y + 62} start={0} size={38} color={C.muted}>Start</Label>}
      {lbl && <Label x={x1} y={r.y + 62} start={0} size={38} color={C.muted}>Finish</Label>}
      {label && <Label x={(r.x0 + x1) / 2} y={r.y + 62} start={labelStart} size={50} color={C.ink} pulse={labelPulse} weight={900}>{label}</Label>}
      {lb > 0 && null}
    </>
  );
};

// ---------- solution-scene lanes (to scale) ----------
type LL = { lane: 'a' | 'b'; seg: 0 | 1; text: string; start: number; end?: number };
const Lanes: React.FC<{ r: Rd; drop: number; start: number; end?: number; labels?: LL[]; amyWalk?: boolean; wide?: boolean; guide?: boolean }> = ({ r, drop, start, end = INF, labels = [], guide = true }) => {
  const f = useCurrentFrame();
  const x1 = kx(r, r.L);
  const xd = kx(r, drop);
  const o = oo(f, start, end);
  if (o <= 0) return null;
  return (
    <>
      <Stage>
        <g opacity={o}>
          <line x1={r.x0} y1={r.y} x2={x1} y2={r.y} stroke="#cfd5e3" strokeWidth={16} strokeLinecap="round" />
          {guide && <line x1={xd} y1={AY - 20} x2={xd} y2={r.y} stroke="#aab2c3" strokeWidth={3} strokeDasharray="8 8" />}
          <line x1={r.x0} y1={AY} x2={xd} y2={AY} stroke={C.primary} strokeWidth={18} strokeLinecap="round" />
          <line x1={xd} y1={AY} x2={x1} y2={AY} stroke={C.primary} strokeWidth={14} strokeDasharray="22 16" />
          <line x1={r.x0} y1={BY} x2={xd} y2={BY} stroke={C.violet} strokeWidth={14} strokeDasharray="22 16" />
          <line x1={xd} y1={BY} x2={x1} y2={BY} stroke={C.violet} strokeWidth={18} strokeLinecap="round" />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 40, top: AY - 30, width: 180, textAlign: 'right', fontSize: 46, fontWeight: 900, color: C.primary, opacity: o }}>Amy</div>
      <div style={{ position: 'absolute', left: 40, top: BY - 30, width: 180, textAlign: 'right', fontSize: 46, fontWeight: 900, color: C.violet, opacity: o }}>Ben</div>
      <div style={{ position: 'absolute', left: 40, top: r.y - 22, width: 180, textAlign: 'right', fontSize: 34, fontWeight: 700, color: C.muted, opacity: o }}>Start</div>
      <div style={{ position: 'absolute', left: x1 + 24, top: r.y - 22, fontSize: 34, fontWeight: 700, color: C.muted, opacity: o }}>Finish</div>
      {labels.map((l, k) => {
        const a = l.seg === 0 ? 0 : drop;
        const b = l.seg === 0 ? drop : r.L;
        const cx = (kx(r, a) + kx(r, b)) / 2;
        const col = l.lane === 'a' ? C.primary : C.violet;
        return <Label key={k} x={cx} y={l.lane === 'a' ? AY + 14 : BY - 72} start={l.start} end={l.end ?? INF} size={46} color={col} weight={900}>{l.text}</Label>;
      })}
    </>
  );
};
const SBike: React.FC<{ r: Rd; km: number; start: number; end?: number; q?: boolean }> = ({ r, km, start, end = INF, q }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: kx(r, km) - 44, top: r.y - 38, width: 88, height: 76, borderRadius: 20, background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.15)', transform: `scale(${0.8 + 0.2 * Math.min(p, 1.1)})` }} />
      <BikeIcon x={kx(r, km)} y={r.y} s={0.62} />
      {q && <Label x={kx(r, km)} y={r.y - 100} start={start} size={64} color={C.amber} weight={900}>?</Label>}
    </div>
  );
};

// ---------- seesaw ----------
const Seesaw: React.FC<{ cx: number; cy: number; half: number; deg: number; start: number; end?: number; tri?: boolean; r?: number }> = ({ cx, cy, half, deg, start, end = INF, tri = true, r = 30 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = oo(f, start, end);
  return (
    <Stage>
      <g opacity={o}>
        {tri && <polygon points={`${cx - 30},${cy + 56} ${cx + 30},${cy + 56} ${cx},${cy + 6}`} fill="#aab2c3" />}
        <g transform={`rotate(${deg} ${cx} ${cy})`}>
          <rect x={cx - half} y={cy - 9} width={2 * half} height={18} rx={9} fill="#6b7385" />
          <circle cx={cx - half + r + 10} cy={cy - 9 - r} r={r} fill={C.primary} />
          <text x={cx - half + r + 10} y={cy - 9 - r} textAnchor="middle" dominantBaseline="central" fontSize={r * 1.1} fontWeight={900} fill="#fff">A</text>
          <circle cx={cx + half - r - 10} cy={cy - 9 - r} r={r} fill={C.violet} />
          <text x={cx + half - r - 10} y={cy - 9 - r} textAnchor="middle" dominantBaseline="central" fontSize={r * 1.1} fontWeight={900} fill="#fff">B</text>
        </g>
      </g>
    </Stage>
  );
};

// ---------- question card, choices, small helpers ----------
const QCard: React.FC<{ w?: number; size?: number }> = ({ w = 1130, size = 38 }) => (
  <Card x={100} y={160} w={w} start={0} size={size} color={C.ink}>
    <span style={{ fontWeight: 600 }}>
      Amy and Ben must go <b>24 km</b> and share one bike. Each walks at <b>4 km per hour</b> and bikes at <b>12 km per hour</b>. They start together. Amy bikes part of the way, leaves the bike by the road, and walks the rest, while Ben walks to the bike and then bikes. What is the shortest time, in hours, until both have arrived?
    </span>
  </Card>
);
const CH = ['2', '3', '4', '5', '6'];
const ChoiceRow: React.FC<{ x: number; y: number; lit?: number[]; win?: number; winAt?: number; size?: number; gap?: number }> = ({ x, y, lit = [], win, winAt = INF, size = 48, gap = 18 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => {
        const b = lit[i] !== undefined ? bumpAt(f, lit[i]) : 0;
        const w = win === i && f >= winAt;
        return (
          <div key={i} style={{ background: w ? C.green : C.card, color: w ? '#fff' : C.ink, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: w ? '0 8px 26px rgba(33,196,93,0.45)' : '0 4px 14px rgba(30,40,80,0.07)', border: `4px solid ${b > 0 ? C.primary : 'transparent'}`, transform: `scale(${1 + 0.14 * b + (w ? 0.08 : 0)})` }}>
            <span style={{ color: w ? '#fff' : C.muted, fontSize: size * 0.68, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Clock: React.FC<{ x: number; y: number; start: number; end?: number; color: string; name: string }> = ({ x, y, start, end = INF, color, name }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, background: C.card, border: `5px solid ${color}`, borderRadius: 999, padding: '8px 30px 8px 18px', fontSize: 52, fontWeight: 900, color, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: ease(f, start, 6), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <svg width={54} height={54} viewBox="0 0 54 54"><circle cx={27} cy={27} r={23} fill="none" stroke={color} strokeWidth={5} /><path d="M27 12 V27 L38 33" stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" /></svg>
      {name}: ? h
    </div>
  );
};

const Badge2: React.FC<{ x: number; y: number; value: string; sub: string; start: number }> = ({ x, y, value, sub, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <div style={{ fontSize: 130, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 56, lineHeight: 1 }}>{sub}</div>
    </div>
  );
};
const rc = (s: string) => T`\textcolor{#ef4343}{${s}}`;
const GRNs = (s: string) => T`\textcolor{#0cc281}{${s}}`;
const R1 = 575, R2 = 655, R3 = 735, X1 = 240, X2 = 1050, X2V = 1000;
const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// ---------- Intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <QRoad r={Q24} drop={16.8} label="24 km" labelStart={6} />
    <Label x={960} y={230} start={wf(scene, 0, 'who should')} size={88} weight={900} w={1500}>Who rides, and how far?</Label>
  </>
);

// ---------- Question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = 16.8;
  const a0 = wf(scene, 2, 'amy bikes', 0), a1 = lineEnd(scene, 2), am = a0 + Math.round((a1 - a0) * 0.42);
  const b0 = wf(scene, 3, 'ben walks', 0), b1 = lineEnd(scene, 3), bm = b0 + Math.round((b1 - b0) * 0.6);
  const amy = interpolate(f, [a0, am, a1], [0, d, 24], cl);
  const ben = interpolate(f, [b0, bm, b1], [0, d, 24], cl);
  const bike = f < am ? (f < a0 ? d : amy) : f < bm ? d : ben;
  return (
    <>
      <QCard />
      <ChoiceRow x={100} y={540} lit={['two,', 'three,', 'four,', 'five,', 'six'].map((p) => wf(scene, 4, p, 0))} />
      <QRoad r={Q24} drop={d} label="24 km" labelPulse={wf(scene, 0, 'twenty-four', 0)} tokBump={bumpAt(f, wf(scene, 0, 'riders are', 0))} amy={amy} ben={ben} trails={f >= a0} bikeX={kx(Q24, bike)} ghost={f >= a0 && f < am} />
      <Chip x={1290} y={200} start={wf(scene, 1, 'each walks', 0)} color={AMB} soft size={46}>walk 4 km/h</Chip>
      <Chip x={1290} y={300} start={wf(scene, 1, 'bikes at', 0)} color={BLU} soft size={46}>bike 12 km/h</Chip>
    </>
  );
};

// ---------- Asked ----------
const POS = [16.8, 6, 20.4, 3.6, 18.6, 16.8]; // never 9-15 km: that would measure close to the answer
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 1, 'we get', 0);
  const k = f < t0 ? 0 : Math.min(POS.length - 1, Math.floor((f - t0) / 24));
  return (
    <>
      <QRoad r={Q24} drop={POS[k]} label="24 km" q={wf(scene, 1, 'where', 0)} />
      <Clock x={240} y={330} start={wf(scene, 1, 'each choice', 0)} color={GRN} name="Amy" />
      <Clock x={760} y={330} start={wf(scene, 1, 'arrival', 0)} color={VIO} name="Ben" />
      <Card x={240} y={190} w={820} start={wf(scene, 2, 'done when', 0)} size={54} border={VIO}>Done = <b style={{ color: VIO }}>LATER</b> arrival</Card>
      <Chip x={240} y={450} start={wf(scene, 2, 'we want', 0)} color={GRN} soft size={44}>make the later arrival as small as possible</Chip>
    </>
  );
};

// ---------- Pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <ChoiceRow x={100} y={540} />
    <QRoad r={Q24} drop={16.8} label="24 km" />
    <Countdown scene={scene} seconds={5} x={1540} y={450} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={240} y={230} start={0} color={GRN} soft size={52}>Amy walks 4 km/h</Chip>
    <Chip x={240} y={330} start={0} color={VIO} soft size={52}>Ben walks 6 km/h</Chip>
    <Chip x={240} y={430} start={0} color={BLU} soft size={52}>bike 12 km/h</Chip>
    <Chip x={240} y={530} start={0} color={AMB} soft size={52}>shortest time = ? h</Chip>
    <QRoad r={Q36} drop={14.4} label="36 km" />
    <Countdown scene={scene} seconds={5} x={1480} y={450} tick={TICK} />
  </>
);

// ---------- Solution 1: try a drop point ----------
const Sol1Try: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const t0 = at(scene, 0, 0.35);
  const L5 = w(5, 'later one', 0);
  const boxO = oo(useCurrentFrame(), w(5, 'later one', 0), INF);
  return (
    <>
      <Lanes r={S24} drop={18} start={t0} labels={[
        { lane: 'a', seg: 0, text: '18 km', start: w(1, 'eighteen kilometers') },
        { lane: 'a', seg: 1, text: '6 km', start: w(2, 'the last six') },
        { lane: 'b', seg: 0, text: '18 km', start: w(3, 'eighteen kilometers') },
        { lane: 'b', seg: 1, text: '6 km', start: w(4, 'the last six') },
      ]} />
      <SBike r={S24} km={18} start={t0 + 8} />
      <Build x={X1} y={R1} color={GRN} parts={[[T`18 \div 12`, w(1, 'at twelve')], [T`= 1.5\text{ h}`, w(1, "that's one")]]} />
      <Build x={X1} y={R2} color={GRN} parts={[[T`6 \div 4`, w(2, 'at four')], [T`= 1.5\text{ h}`, w(2, 'another one')]]} />
      <Build x={X1} y={R3} color={GRN} parts={[[T`\text{Amy:}`, w(2, 'so three')], [T`1.5 + 1.5`, w(2, 'so three', 6)], [T`= 3\text{ h}`, w(2, 'in all')]]} />
      <Build x={X2} y={R1} parts={[[T`18 \div 4`, w(3, 'at four')], [T`= ${rc('4.5\\text{ h}')}`, w(3, "that's four")]]} color={VIO} />
      <Build x={X2} y={R2} color={VIO} parts={[[T`6 \div 12`, w(4, 'the last six')], [T`= 0.5\text{ h}`, w(4, 'half an hour')]]} />
      <Build x={X2} y={R3} color={VIO} parts={[[T`\text{Ben:}`, w(4, 'ben arrives')], [T`4.5 + 0.5`, w(4, 'ben arrives', 8)], [T`= 5\text{ h}`, w(4, 'at five')]]} />
      <div style={{ position: 'absolute', left: X2 - 18, top: R3 - 8, width: 740, height: 92, borderRadius: 20, border: `6px solid ${RED}`, opacity: boxO }} />
      <Card x={240} y={150} w={640} start={w(5, 'done only')} size={52} border={VIO}>Done = <b style={{ color: VIO }}>LATER</b> arrival</Card>
      <Card x={1000} y={150} w={560} start={w(5, 'this plan takes', 0)} size={52} border={RED}>plan takes <b style={{ color: RED }}>5 h</b></Card>
      {L5 < 0 && null}
    </>
  );
};

// ---------- Solution 1: balance ----------
const Sol1Balance: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const t2 = w(2, 'halfway', 0);
  const d = f >= t2 ? 12 : 18;
  const tie = w(1, 'two times tie', 0);
  const s1 = at(scene, 1, 0.05);
  const deg = interpolate(f, [s1, s1 + 50, tie - 2, tie + 14], [12, -12, -12, 0], cl);
  const tTot = segStart(scene, 6, 0);
  const arrowO = oo(f, w(0, 'moving'), at(scene, 2, 0.1));
  const xd = kx(S24, 18);
  return (
    <>
      <Lanes r={S24} drop={d} start={0} labels={[
        { lane: 'a', seg: 0, text: '12 km', start: t2 + 6 }, { lane: 'a', seg: 1, text: '12 km', start: w(2, 'bikes twelve') },
        { lane: 'b', seg: 0, text: '12 km', start: t2 + 6 }, { lane: 'b', seg: 1, text: '12 km', start: w(2, 'walks twelve') },
      ]} />
      <SBike r={S24} km={d} start={0} />
      <Stage>
        <g opacity={arrowO}>
          <line x1={xd - 40} y1={S24.y + 60} x2={xd - 230} y2={S24.y + 60} stroke={AMB} strokeWidth={14} strokeLinecap="round" />
          <path d={`M${xd - 250} ${S24.y + 60} l30 -24 v48 z`} fill={AMB} />
        </g>
      </Stage>
      <Label x={X1} y={R1} start={w(0, 'makes amy')} end={at(scene, 1)} size={54} color={GRN} center={false} weight={900}>Amy later</Label>
      <Label x={X1 + 340} y={R1} start={w(0, 'ben earlier')} end={at(scene, 1)} size={54} color={VIO} center={false} weight={900}>Ben earlier</Label>
      <Seesaw cx={1560} cy={200} half={190} deg={f < s1 ? 0 : deg} start={s1} />
      <Label x={X1} y={R1 + 20} start={w(1, 'right where')} end={at(scene, 3)} size={58} color={C.ink} center={false} weight={900}>best = where they tie</Label>
      <Build x={X1} y={R1} color={GRN} parts={[[T`12 \div 12`, w(3, 'biking twelve')], [T`= 1\text{ h}`, w(3, 'one hour')]]} />
      <Build x={X1} y={R2} color={C.ink} parts={[[T`12 \div 4`, w(3, 'walking twelve')], [T`= 3\text{ h}`, w(3, 'three hours')]]} />
      <Build x={X2} y={R1} color={GRN} parts={[[T`\text{Amy:}`, w(4, 'one plus')], [T`1 + 3`, w(4, 'one plus')], [T`= 4\text{ h}`, tTot]]} />
      <Build x={X2} y={R2} color={VIO} parts={[[T`\text{Ben:}`, w(4, 'the same')], [T`3 + 1`, w(4, 'the same')], [T`= 4\text{ h}`, tTot]]} />
      <ChoiceRow x={240} y={150} win={2} winAt={tTot} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- Solution 2: add the two times ----------
const Band: React.FC<{ r: Rd; km: number; start: number; end?: number; tag: string; tagStart: number }> = ({ r, km, start, end = INF, tag, tagStart }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x = kx(r, km);
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: AY - 46, width: r.u, height: r.y - AY + 70, background: 'rgba(245,159,10,0.28)', border: `4px solid ${AMB}`, borderRadius: 10, boxSizing: 'border-box', opacity: ease(f, start, 10) }} />
      <Label x={x + r.u / 2} y={AY - 112} start={tagStart} end={end} size={42} color={AMB} weight={900}>1 biker + 1 walker</Label>
    </>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const e4 = at(scene, 4) + 4, e5 = at(scene, 5) + 4, e6 = at(scene, 6) + 4;
  const tb = segStart(scene, 5, 0, 0);
  return (
    <>
      <Lanes r={S24} drop={12} start={0} />
      <SBike r={S24} km={12} start={0} />
      <Band r={S24} km={4} start={w(0, 'single kilometer')} end={e4} tag="" tagStart={w(1, 'before the drop')} />
      <Band r={S24} km={16} start={w(1, 'after it')} end={e4} tag="" tagStart={w(1, 'one biker')} />
      <Label x={kx(S24, 4.5)} y={S24.y + 30} start={w(0, 'single kilometer')} end={at(scene, 2)} size={44} color={AMB} weight={900}>1 km</Label>
      <Build x={X1} y={R1} end={e4} color={GRN} parts={[[T`\text{bike: }60 \div 12`, w(2, 'over twelve')], [T`= 5\text{ min}`, w(2, 'five minutes')]]} />
      <Build x={X1} y={R2} end={e4} color={VIO} parts={[[T`\text{walk: }60 \div 4`, w(2, 'over four')], [T`= 15\text{ min}`, w(2, 'fifteen')]]} />
      <Build x={1060} y={R1} size={54} end={e4} parts={[[T`5 + 15`, at(scene, 3, 0.05)], [T`= 20\text{ min per km}`, w(3, 'twenty minutes')]]} />
      <Build x={1060} y={R2} size={54} end={e4} parts={[[T`20 \times 24`, w(3, 'times twenty')], [T`= 480\text{ min}`, w(3, 'four hundred')]]} />
      <Build x={1060} y={R3} size={54} end={e4} parts={[[T`480\text{ min}`, w(3, 'minutes, eight', 0)], [T`= 8\text{ h}`, w(3, 'eight hours')]]} />
      <Build x={X1} y={R1 - 10} end={e6 + 400} size={80} parts={[[T`\text{Amy} + \text{Ben}`, w(4, 'their two times')], [T`= 8\text{ h}`, w(4, 'eight hours')]]} />
      <Label x={1300} y={R1 - 4} start={w(4, 'always')} end={e5} size={72} color={RED} weight={900} rot={-8} center={false}>ALWAYS</Label>
      <Build x={X1} y={R2 + 20} end={e6} color={C.ink} parts={[[T`\text{later} \ge 8 \div 2`, w(4, 'the later one')], [T`= 4\text{ h}`, w(4, 'half, four')]]} />
      <Build x={1200} y={R2 + 20} end={e6 + 400} color={GRN} parts={[[T`4 + 4 = 8`, w(5, 'halfway drop')]]} />
      <Card x={1200} y={R1 - 10} w={580} start={w(5, 'no plan')} end={e6 + 400} size={52} border={GRN}>can&apos;t beat <b style={{ color: GRN }}>4 h</b></Card>
      <CheckMark x={1700} y={R2 + 24} start={w(5, 'no plan', 10)} size={64} />
      <Chip x={240} y={768} start={w(6, 'when would')} color={VIO} soft size={40}>Pick it when you need to prove nothing does better.</Chip>
      {tb < 0 && null}
    </>
  );
};

// ---------- Common traps ----------
const TrapPill: React.FC<{ letter: string; val: string; start: number; end?: number }> = ({ letter, val, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 240, top: 165, background: RED, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: oo(f, start, end) }}>
      {letter}<span style={{ opacity: 0.6, margin: '0 18px' }}>·</span>{val}
    </div>
  );
};
const Bar: React.FC<{ x: number; y: number; w: number; start: number; end?: number; solid: boolean; color: string; h?: number }> = ({ x, y, w, start, end = INF, solid, color, h = 26 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: oo(f, start, end) }} width={w + 4} height={h} viewBox={`0 0 ${w + 4} ${h}`}>
      <line x1={h / 2} y1={h / 2} x2={h / 2 + (w - h) * p} y2={h / 2} stroke={color} strokeWidth={solid ? h : h * 0.6} strokeLinecap={solid ? 'round' : 'butt'} strokeDasharray={solid ? undefined : '20 14'} />
    </svg>
  );
};
const MiniRoad: React.FC<{ r: Rd; drop: number; start: number; end?: number; walkFirst: boolean; color: string; lblStart: number; time: string; timeStart: number }> = ({ r, drop, start, end = INF, walkFirst, color, lblStart, time, timeStart }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = kx(r, r.L);
  return (
    <>
      <Stage>
        <g opacity={oo(f, start, end)}>
          <line x1={r.x0} y1={r.y} x2={x1} y2={r.y} stroke="#cfd5e3" strokeWidth={14} strokeLinecap="round" />
          <line x1={r.x0} y1={r.y} x2={kx(r, drop)} y2={r.y} stroke={color} strokeWidth={walkFirst ? 10 : 16} strokeLinecap={walkFirst ? 'butt' : 'round'} strokeDasharray={walkFirst ? '16 12' : undefined} />
          <line x1={kx(r, drop)} y1={r.y} x2={x1} y2={r.y} stroke={color} strokeWidth={walkFirst ? 16 : 10} strokeLinecap={walkFirst ? 'round' : 'butt'} strokeDasharray={walkFirst ? undefined : '16 12'} />
        </g>
      </Stage>
      <BikeIcon x={kx(r, drop)} y={r.y - 56} s={0.8} opacity={oo(f, start, end)} />
      <Label x={kx(r, drop)} y={r.y - 160} start={lblStart} end={end} size={46} color={color} weight={900}>{`bike at ${drop} km`}</Label>
      <Label x={x1} y={r.y + 30} start={timeStart} end={end} size={52} color={RED} weight={900}>{time}</Label>
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const e = (i: number) => at(scene, i) + 4;
  return (
    <>
      <TrapPill letter="A" val="2" start={w(0, 'choice a', 0)} end={e(1)} />
      <Build x={240} y={290} end={e(1)} size={80} parts={[[T`24 \div 12 = 2`, w(0, 'twenty-four')]]} />
      <Bar x={240} y={450} w={1200} start={w(0, 'only the bike')} end={e(1)} solid color={GRN} />
      <Label x={240} y={500} start={w(0, 'timing only')} end={e(1)} size={52} color={RED} weight={900} center={false}>timing only the bike</Label>

      <TrapPill letter="B" val="3" start={w(1, 'choice b', 0)} end={e(3)} />
      <Label x={240} y={265} start={w(1, 'averaging')} end={e(2)} size={48} color={C.muted} weight={800} center={false}>average of the speeds</Label>
      <Build x={240} y={330} end={e(3)} size={72} parts={[[T`(12 + 4) \div 2`, w(1, 'twelve and four')], [T`= 8\text{ km/h}`, w(1, 'to eight')]]} />
      <Build x={240} y={430} end={e(3)} size={72} color={C.muted} parts={[[T`24 \div 8 = 3`, w(2, 'twenty-four over eight')]]} />
      <Strike x={230} y={484} w={430} start={w(2, 'but each friend')} end={e(3)} />
      <Bar x={240} y={590} w={900} start={w(2, 'walks for three')} end={e(3)} solid={false} color={WALK} />
      <Bar x={1160} y={590} w={300} start={w(2, 'bikes for only one')} end={e(3)} solid color={BLU} />
      <Label x={690} y={625} start={w(2, 'walks for three')} end={e(3)} size={48} color={WALK} weight={900}>3 h walking</Label>
      <Label x={1310} y={625} start={w(2, 'bikes for only one')} end={e(3)} size={48} color={BLU} weight={900}>1 h biking</Label>

      <TrapPill letter="D" val="5" start={w(3, 'choice d', 0)} end={e(4)} />
      <MiniRoad r={{ L: 24, u: 32, x0: 200, y: 460 }} drop={18} start={w(3, 'eighteen kilometers')} end={e(4)} walkFirst color={VIO} lblStart={w(3, 'eighteen kilometers')} time="5 h" timeStart={w(3, 'is the time', 0)} />
      <MiniRoad r={{ L: 24, u: 32, x0: 1020, y: 460 }} drop={6} start={w(3, 'or at six')} end={e(4)} walkFirst={false} color={GRN} lblStart={w(3, 'or at six')} time="5 h" timeStart={w(3, 'or at six', 8)} />
      <Label x={960} y={610} start={w(3, 'someone walks')} end={e(4)} size={60} color={RED} weight={900}>someone walks 18 km</Label>

      <TrapPill letter="E" val="6" start={w(4, 'choice e', 0)} />
      <Build x={240} y={290} size={80} parts={[[T`24 \div 4 = 6`, w(4, 'twenty-four kilometers')]]} />
      <Bar x={240} y={450} w={1200} start={w(4, 'nobody')} solid={false} color={WALK} />
      <Label x={240} y={500} start={w(4, 'nobody')} size={52} color={RED} weight={900} center={false}>nobody uses the bike</Label>
    </>
  );
};

// ---------- Variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  return (
    <>
      <Chip x={240} y={230} start={w(0, 'amy still')} color={GRN} soft size={52}>Amy walks 4 km/h</Chip>
      <Chip x={240} y={330} start={w(0, 'ben walks')} color={VIO} soft size={52}>Ben walks 6 km/h</Chip>
      <Label x={830} y={338} start={w(0, 'faster')} size={54} color={VIO} weight={900} center={false}>faster!</Label>
      <Chip x={240} y={430} start={w(1, 'both bike')} color={BLU} soft size={52}>bike 12 km/h</Chip>
      <Chip x={240} y={530} start={w(1, 'shortest time')} color={AMB} soft size={52}>shortest time = ? h</Chip>
      <QRoad r={Q36} drop={14.4} label="36 km" labelStart={w(1, 'thirty-six')} />
    </>
  );
};

// ---------- Variant answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const e = (i: number) => at(scene, i) + 4;
  const tStep = w(5, 'six more kilometers', 0) + 16;
  const d = f >= tStep ? 24 : 18;
  const tie = w(8, 'they tie', 0);
  const deg = interpolate(f, [tie - 2, tie + 16], [-11, 0], cl);
  const t9 = segStart(scene, 10, 0);
  const xd = kx(S36, d);
  return (
    <>
      <Lanes r={S36} drop={d} start={0} labels={[
        { lane: 'a', seg: 0, text: '18 km', start: w(0, 'bikes eighteen'), end: e(2) },
        { lane: 'a', seg: 1, text: '18 km', start: w(0, 'walks eighteen'), end: e(2) },
        { lane: 'b', seg: 0, text: '18 km', start: w(1, 'walks eighteen'), end: e(2) },
        { lane: 'b', seg: 1, text: '18 km', start: w(1, 'bikes eighteen'), end: e(2) },
        { lane: 'a', seg: 0, text: '24 km', start: w(6, 'bikes twenty-four') },
        { lane: 'a', seg: 1, text: '12 km', start: w(6, 'walks twelve') },
        { lane: 'b', seg: 0, text: '24 km', start: w(7, 'walks twenty-four') },
        { lane: 'b', seg: 1, text: '12 km', start: w(7, 'bikes twelve') },
      ]} />
      <SBike r={S36} km={d} start={0} />
      <Stage>
        <g opacity={oo(f, w(2, 'give her more'), e(3))}>
          <line x1={xd + 50} y1={AY - 56} x2={xd + 230} y2={AY - 56} stroke={AMB} strokeWidth={14} strokeLinecap="round" />
          <path d={`M${xd + 250} ${AY - 56} l-30 -24 v48 z`} fill={AMB} />
        </g>
      </Stage>
      <Label x={kx(S36, 21)} y={AY - 96} start={w(5, 'six more kilometers')} end={e(6)} size={46} color={AMB} weight={900}>+6 km</Label>
      <Seesaw cx={1560} cy={200} half={190} deg={f < tie - 2 ? -11 : deg} start={w(2, 'amy is late')} />
      {/* Amy, halfway */}
      <Build x={X1} y={R1} end={e(2)} color={GRN} parts={[[T`18 \div 12`, w(0, 'bikes eighteen', 10)], [T`= 1.5\text{ h}`, w(0, 'one and a half')]]} />
      <Build x={X1} y={R2} end={e(2)} color={GRN} parts={[[T`18 \div 4`, w(0, 'walks eighteen', 10)], [T`= 4.5\text{ h}`, w(0, 'four and a half')]]} />
      <Build x={X1} y={R3} end={e(3)} color={GRN} parts={[[T`\text{Amy:}`, w(0, 'six hours')], [T`6\text{ h}`, w(0, 'six hours')]]} />
      {/* Ben, halfway */}
      <Build x={X2V} y={R1} end={e(2)} color={VIO} parts={[[T`18 \div 6`, w(1, 'at six')], [T`= 3\text{ h}`, w(1, 'three hours')]]} />
      <Build x={X2V} y={R2} end={e(2)} color={VIO} parts={[[T`18 \div 12`, w(1, 'bikes eighteen', 10)], [T`= 1.5\text{ h}`, w(1, 'one and a half')]]} />
      <Build x={X2V} y={R3} end={e(3)} color={VIO} parts={[[T`\text{Ben:}`, w(1, 'four and a half hours')], [T`4.5\text{ h}`, w(1, 'four and a half hours')]]} />
      <Build x={X1} y={R1} end={e(3)} size={58} parts={[[T`\text{gap} = 6 - 4.5`, w(2, 'amy is late')], [T`= 1.5\text{ h}`, w(2, 'one and a half')], [T`= 90\text{ min}`, w(2, 'ninety')]]} />
      <Build x={X1} y={R1} end={e(6)} size={50} color={GRN} parts={[[T`\text{Amy: saves }10\text{ min}`, w(3, 'saves amy')], [T`(5\text{ min biking instead of }15\text{ walking})`, w(3, 'five minutes')]]} />
      <Build x={X1} y={R2} end={e(6)} size={50} color={VIO} parts={[[T`\text{Ben: }60 \div 6`, w(4, 'sixty over six')], [T`= 10\text{ min}`, w(4, 'ten minutes')], [T`\text{instead of }5\text{ min,}`, w(4, 'instead of')], [T`${rc('\\text{loses }5\\text{ min}')}`, w(4, 'he loses')]]} />
      <Build x={X1} y={R3} end={e(6)} parts={[[T`10 + 5`, w(5, 'each kilometer')], [T`= 15\text{ min per km}`, w(5, 'fifteen minutes')]]} />
      <Build x={1180} y={R3} end={e(6)} parts={[[T`90 \div 15`, w(5, 'ninety over')], [T`= 6\text{ km}`, w(5, 'six more')]]} />
      {/* the new plan */}
      <Build x={X1} y={R1} color={GRN} parts={[[T`24 \div 12`, w(6, 'bikes twenty-four', 10)], [T`= 2\text{ h}`, w(6, 'two hours')]]} />
      <Build x={X1} y={R2} color={GRN} parts={[[T`12 \div 4`, w(6, 'walks twelve', 10)], [T`= 3\text{ h}`, w(6, 'three hours')]]} />
      <Build x={X2V} y={R1} color={VIO} parts={[[T`24 \div 6`, w(7, 'at six')], [T`= 4\text{ h}`, w(7, 'four hours')]]} />
      <Build x={X2V} y={R2} color={VIO} parts={[[T`12 \div 12`, w(7, 'bikes twelve', 10)], [T`= 1\text{ h}`, w(7, 'one hour')]]} />
      <Build x={X1} y={R3} color={GRN} parts={[[T`\text{Amy:}`, w(8, 'two plus')], [T`2 + 3`, w(8, 'two plus')], [T`= 5\text{ h}`, t9]]} />
      <Build x={X2V} y={R3} color={VIO} parts={[[T`\text{Ben:}`, w(8, 'four plus')], [T`4 + 1`, w(8, 'four plus')], [T`= 5\text{ h}`, t9]]} />
      <Confetti x={1745} y={700} start={t9 - 6} seed={31} />
      <Badge2 x={1745} y={700} value="5" sub="hours" start={t9 + 2} />
      <Chime start={lineEnd(scene, 10)} />
    </>
  );
};

// ---------- Recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const t0 = at(scene, 0, 0.1);
  const lvl = ease(f, w(1, 'same time', 0), 16);
  const deg = (1 - lvl) * 12 * Math.sin(((f - t0) / 90) * Math.PI * 2);
  return (
    <>
      <Seesaw cx={960} cy={470} half={430} deg={f < t0 ? 0 : deg} start={0} r={46} />
      <BikeIcon x={960 + deg * 14} y={600} s={1.3} />
      <Label x={960} y={190} start={w(0, 'moving the drop')} end={at(scene, 2)} size={66} weight={900} w={1500}>move the drop: one gains, one loses</Label>
      <Chip x={960} y={700} center start={w(1, 'so the best plan')} end={at(scene, 2)} color={GRN} soft size={56}>best plan: they arrive together</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-try': Sol1Try,
  'sol1-balance': Sol1Balance,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail: the off-scale road (bike unlabelled at 70 %), Amy and Ben at the start, "? hours" at the finish. No answer, no choices.
export const Thumb: React.FC = () => {
  const x0 = 50, x1 = 550, y = 260, bx = x0 + 0.7 * (x1 - x0);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['One Bike,', <span key="t" style={{ fontSize: 84 }}>Two Riders</span>]}>
      <div style={{ position: 'relative', width: 600, height: 440 }}>
        <svg width={600} height={440} viewBox="0 0 600 440" style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={x0} y1={y} x2={x1} y2={y} stroke="#cfd5e3" strokeWidth={24} strokeLinecap="round" />
          <line x1={x0} y1={y - 26} x2={bx} y2={y - 26} stroke={GRN} strokeWidth={14} strokeLinecap="round" />
          <line x1={bx} y1={y - 26} x2={x1} y2={y - 26} stroke={GRN} strokeWidth={10} strokeDasharray="18 12" />
          <line x1={x0} y1={y + 26} x2={bx} y2={y + 26} stroke={VIO} strokeWidth={10} strokeDasharray="18 12" />
          <line x1={bx} y1={y + 26} x2={x1} y2={y + 26} stroke={VIO} strokeWidth={14} strokeLinecap="round" />
          <line x1={x1} y1={y - 60} x2={x1} y2={y + 60} stroke="#6b7385" strokeWidth={7} />
          <text x={(x0 + x1) / 2} y={y + 120} textAnchor="middle" fontSize={54} fontWeight={900} fill={C.ink}>24 km</text>
          <text x={x1 + 20} y={y - 100} textAnchor="end" fontSize={72} fontWeight={900} fill={AMB}>? hours</text>
        </svg>
        <BikeIcon x={bx} y={y} s={1.1} />
        <Tok x={x0} y={y - 26} letter="A" color={GRN} r={34} />
        <Tok x={x0} y={y + 26} letter="B" color={VIO} r={34} />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
