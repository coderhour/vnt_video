import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-pentagon-square-ring';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const INK = C.ink;
const RX = 1390; // centre of the right-hand text panel

// ---------- spoken-word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (the nth match; `skip` = which word of the phrase). A phrase that is not found throws. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry: a regular n-gon (flat bottom) with a square on each side ----------
type Pt = [number, number];
const RAD = Math.PI / 180;
const dir = (a: Pt, b: Pt) => Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD;
const polar = (c: Pt, deg: number, r: number): Pt => [c[0] + r * Math.cos(deg * RAD), c[1] + r * Math.sin(deg * RAD)];
const pstr = (a: Pt[]) => a.map((p) => p.join(',')).join(' ');
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
type G = { n: number; side: number; cx: number; cy: number; P: Pt[]; O: Pt[]; Sq: Pt[][] };
/** P = polygon corners (clockwise on screen, P0 bottom right), O = the 2n outer square corners in order (O[2k], O[2k+1] on the square of side k), Sq = the squares. */
const geom = (n: number, side: number, cx: number, cy: number): G => {
  const R = side / (2 * Math.sin(Math.PI / n));
  const P: Pt[] = Array.from({ length: n }, (_, k) => polar([cx, cy], 90 - 180 / n + (360 / n) * k, R));
  const O: Pt[] = [];
  const Sq: Pt[][] = [];
  for (let k = 0; k < n; k++) {
    const A = P[k], B = P[(k + 1) % n];
    const m = mid(A, B);
    const l = Math.hypot(m[0] - cx, m[1] - cy);
    const nx = ((m[0] - cx) / l) * side, ny = ((m[1] - cy) / l) * side;
    const A2: Pt = [A[0] + nx, A[1] + ny], B2: Pt = [B[0] + nx, B[1] + ny];
    O.push(A2, B2);
    Sq.push([A, B, B2, A2]);
  }
  return { n, side, cx, cy, P, O, Sq };
};
const gapTri = (g: G, k: number): Pt[] => [g.P[k], g.O[2 * k], g.O[(2 * k + 2 * g.n - 1) % (2 * g.n)]];

const G_MID = geom(5, 154, 960, 500);
const G_R = geom(5, 154, 1500, 500);
const G_L = geom(5, 154, 520, 500);
const G_S = geom(5, 86, 1238, 420);
const H_R = geom(6, 150, 1500, 520);
const H_L = geom(6, 150, 520, 520);
const H_S = geom(6, 79, 1238, 420);
// the close-up of one corner (P0) and the two squares beside it: CU = pentagon, HU = hexagon
const CUX = 420, CUY = 470;
const closeGeom = (n: number) => {
  const g0 = geom(n, 308, 0, 0);
  return geom(n, 308, CUX - g0.P[0][0], CUY - g0.P[0][1]);
};
const CU = closeGeom(5);
const HU = closeGeom(6);

// ---------- building blocks ----------
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = INK, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; color?: string }> = ({ x, y, w, h, start = 0, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const Dot: React.FC<{ x: number; y: number; value: string; start: number; color: string; size?: number; end?: number }> = ({ x, y, value, start, color, size = 110, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.58, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{value}</div>
  );
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.34, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A text equation (unicode signs), parts appear one by one when spoken; `strike` crosses a part out in red. */
type EP = { t: string; s: number; strike?: number; c?: string };
const EqRow: React.FC<{ x?: number; y: number; parts: EP[]; size?: number; end?: number; color?: string }> = ({ x = RX, y, parts, size = 66, end = INF, color = INK }) => {
  const f = useCurrentFrame();
  if (f < parts[0].s || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', whiteSpace: 'nowrap', display: 'flex', gap: 20, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map((p, i) => (
        <span key={i} style={{ fontSize: size, fontWeight: 900, color: p.c ?? color, opacity: ease(f, p.s, 8), transform: `translateY(${(1 - ease(f, p.s, 10)) * 14}px)`,
          textDecoration: p.strike !== undefined && f >= p.strike ? 'line-through' : 'none', textDecorationColor: RED, textDecorationThickness: 8 }}>{p.t}</span>
      ))}
    </div>
  );
};

// ---------- svg pieces (children of <Fig> or <svg>) ----------
const Pip: React.FC<{ p: Pt; start: number; end?: number; color?: string; r?: number }> = ({ p, start, end = INF, color = GRN, r = 13 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * Math.min(1.2, pop(f, start))} fill={color} stroke="#fff" strokeWidth={4} opacity={1 - ease(f, end - 7, 7)} />;
};
const Seg: React.FC<{ a: Pt; b: Pt; start: number; end?: number; color?: string; w?: number; dash?: string }> = ({ a, b, start, end = INF, color = VIO, w = 6, dash }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={1 - ease(f, end - 7, 7)} />;
};
const Poly: React.FC<{ pts: Pt[]; start: number; end?: number; fill: string; stroke?: string; w?: number }> = ({ pts, start, end = INF, fill, stroke, w = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <polygon points={pstr(pts)} fill={fill} stroke={stroke} strokeWidth={stroke ? w : 0} strokeLinejoin="round" opacity={ease(f, start, 10) * (1 - ease(f, end - 7, 7))} />;
};
/** One equal-side tick across the middle of side a-b. */
const Tick: React.FC<{ a: Pt; b: Pt; start: number; color?: string }> = ({ a, b, start, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const m = mid(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
  return <line x1={m[0] - nx * 19} y1={m[1] - ny * 19} x2={m[0] + nx * 19} y2={m[1] + ny * 19} stroke={color} strokeWidth={9} strokeLinecap="round" opacity={ease(f, start, 6)} />;
};
/** The angle at c between the rays to p and q (always the smaller one): arc, pale wedge, and a label that can change (last started wins). */
const AngleArc: React.FC<{ c: Pt; p: Pt; q: Pt; r?: number; start: number; end?: number; color?: string; labels?: [string, number][]; lr?: number; lsize?: number; fill?: boolean; lcolor?: string; w?: number; lo?: number }> = ({
  c, p, q, r = 60, start, end = INF, color = VIO, labels = [], lr = 120, lsize = 54, fill = true, lcolor, w = 8, lo = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let a1 = dir(c, p);
  const a2 = dir(c, q);
  let d = (((a2 - a1) % 360) + 360) % 360;
  if (d > 180) { a1 = a2; d = 360 - d; }
  const dd = d * ease(f, start, 12);
  const s0 = polar(c, a1, r), s1 = polar(c, a1 + dd, r);
  const arc = `A ${r} ${r} 0 ${dd > 180 ? 1 : 0} 1 ${s1[0]} ${s1[1]}`;
  const act = labels.filter(([, a]) => f >= a);
  const lab = act.length ? act[act.length - 1] : undefined;
  const lp = polar(c, a1 + d / 2 + lo, lr);
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      {fill && <path d={`M ${c[0]} ${c[1]} L ${s0[0]} ${s0[1]} ${arc} Z`} fill={color} opacity={0.16} />}
      <path d={`M ${s0[0]} ${s0[1]} ${arc}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      {lab && <text x={lp[0]} y={lp[1]} textAnchor="middle" dominantBaseline="central" fontSize={lsize} fontWeight={900} fill={lcolor ?? color} stroke="#fff" strokeWidth={10} paintOrder="stroke" opacity={ease(f, lab[1], 6)}>{lab[0]}</text>}
    </g>
  );
};
const RightMark: React.FC<{ c: Pt; p: Pt; q: Pt; s?: number; start: number; end?: number; color?: string }> = ({ c, p, q, s = 52, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const lp = Math.hypot(p[0] - c[0], p[1] - c[1]), lq = Math.hypot(q[0] - c[0], q[1] - c[1]);
  const u: Pt = [((p[0] - c[0]) / lp) * s, ((p[1] - c[1]) / lp) * s], v: Pt = [((q[0] - c[0]) / lq) * s, ((q[1] - c[1]) / lq) * s];
  const pts: Pt[] = [c, [c[0] + u[0], c[1] + u[1]], [c[0] + u[0] + v[0], c[1] + u[1] + v[1]], [c[0] + v[0], c[1] + v[1]]];
  return <polygon points={pstr(pts)} fill="none" stroke={color} strokeWidth={8} strokeDasharray="12 8" opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />;
};

// ---------- the figure: polygon, squares, ten-sided outline ----------
type FigP = {
  g: G; pen?: number; sq?: number; sqStep?: number; sqOp?: number; out?: number; hiOut?: number; gaps?: number; gapsEnd?: number; gapOne?: number;
  ticksP?: number; ticksS?: number; mark?: number;
};
const FigBody: React.FC<FigP> = ({ g, pen = -99, sq = -99, sqStep = 6, sqOp = 1, out = -99, hiOut, gaps, gapsEnd = INF, gapOne, ticksP, ticksS, mark }) => {
  const f = useCurrentFrame();
  const n = g.n;
  const pp = ease(f, pen, 10);
  const outline = g.O.map((o, j) => [o, g.O[(j + 1) % (2 * n)]] as [Pt, Pt]);
  return (
    <>
      {g.Sq.map((s, k) => {
        const p = ease(f, sq + k * sqStep, 10);
        if (p <= 0) return null;
        const m = mid(s[0], s[1]);
        return (
          <g key={k} style={{ transformOrigin: `${m[0]}px ${m[1]}px`, transform: `scale(${p})` }} opacity={p * sqOp}>
            <polygon points={pstr(s)} fill={mark !== undefined && k === 0 && f >= mark ? 'rgba(123,97,255,0.32)' : NEU} stroke={MET} strokeWidth={5} strokeLinejoin="round" />
          </g>
        );
      })}
      {gaps !== undefined && Array.from({ length: n }, (_, k) => {
        const p = ease(f, gaps + k * 5, 10) * (1 - ease(f, gapsEnd, 10));
        const one = k === 0 && gapOne !== undefined && f >= gapOne;
        return p > 0 ? <polygon key={k} points={pstr(gapTri(g, k))} fill={one ? 'rgba(123,97,255,0.55)' : 'rgba(123,97,255,0.28)'} stroke={one ? VIO : 'none'} strokeWidth={8} strokeLinejoin="round" opacity={p} /> : null;
      })}
      {pp > 0 && (
        <g style={{ transformOrigin: `${g.cx}px ${g.cy}px`, transform: `scale(${pp})` }} opacity={pp}>
          <polygon points={pstr(g.P)} fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g>
      )}
      {outline.map(([a, b], j) => {
        const p = ease(f, out + j * 4, 10);
        if (p <= 0) return null;
        return <line key={j} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={VIO} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={p < 1 ? `${p} 1` : '0.045 0.03'} />;
      })}
      {hiOut !== undefined && (
        <polygon points={pstr(g.O)} fill="rgba(123,97,255,0.08)" stroke={VIO} strokeWidth={11} strokeLinejoin="round" opacity={ease(f, hiOut, 10)} />
      )}
      {ticksP !== undefined && g.P.map((a, k) => <Tick key={`p${k}`} a={a} b={g.P[(k + 1) % n]} start={ticksP + k * 6} />)}
      {ticksS !== undefined && g.Sq.map((s, k) => <Tick key={`s${k}`} a={s[3]} b={s[2]} start={ticksS + k * 6} />)}
    </>
  );
};
/** Full-screen svg with the figure (optionally turned / flipped about its centre) and unturned overlay children. */
const Fig: React.FC<FigP & { rot?: number; flip?: number; children?: React.ReactNode }> = ({ rot = 0, flip = 1, children, ...p }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
    <g transform={`translate(${p.g.cx} ${p.g.cy}) scale(${flip} 1) rotate(${rot}) translate(${-p.g.cx} ${-p.g.cy})`}>
      <FigBody {...p} />
    </g>
    {children}
  </svg>
);

/** The close-up of corner P0: wedge of the polygon, the squares on its two sides, optional gap triangle. */
const CloseUp: React.FC<{ g?: G; start?: number; gap?: number; gapStrong?: boolean; sqOp?: number }> = ({ g = CU, start = 0, gap, gapStrong = false, sqOp = 1 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  const [P0, P1, Pl] = [g.P[0], g.P[1], g.P[g.n - 1]];
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <g opacity={o}>
        <polygon points={pstr(g.Sq[0])} fill={NEU} stroke={MET} strokeWidth={6} strokeLinejoin="round" opacity={sqOp} />
        <polygon points={pstr(g.Sq[g.n - 1])} fill={NEU} stroke={MET} strokeWidth={6} strokeLinejoin="round" opacity={sqOp} />
        <polygon points={pstr([P0, P1, Pl])} fill="#fff" />
        {gap !== undefined && <polygon points={pstr(gapTri(g, 0))} fill={gapStrong ? 'rgba(123,97,255,0.45)' : 'rgba(123,97,255,0.28)'} stroke={gapStrong ? VIO : 'none'} strokeWidth={8} strokeLinejoin="round" opacity={ease(f, gap, 10)} />}
        <polyline points={pstr([P1, P0, Pl])} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
      </g>
    </svg>
  );
};

// ---------- the question card and the choices ----------
const VALS = ['108°', '126°', '135°', '144°', '162°'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const QBlock: React.FC<{ w: number; m?: number[]; pulses?: number[]; green?: number; t0?: number }> = ({ w, m = [], pulses = [], green = INF, t0 = 0 }) => {
  const f = useCurrentFrame();
  const mk = (i: number, c: React.ReactNode) => (m[i] === undefined ? <span>{c}</span> : <Mark on={m[i]}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: 60, top: 160, width: w, display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div style={{ background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, t0, 8) }}>
        {mk(0, 'A square is drawn outward on each side')} of a {mk(1, 'regular pentagon')}. The {mk(2, '10 outer corners')} of the squares are joined to make a ten-sided shape, as shown. What is each {mk(3, 'interior angle')} of the ten-sided shape?
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, ...fadeUp(f, t0 + 4, 8) }}>
        {VALS.map((v, i) => {
          const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
          const gr = i === 3 && f >= green;
          return (
            <div key={i} style={{ whiteSpace: 'nowrap', background: gr ? OK : C.card, color: gr ? '#fff' : C.ink, border: `4px solid ${gr ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (gr ? Math.min(1.12, pop(f, green)) : 1)})` }}>
              <span style={{ color: gr ? '#fff' : VIO }}>{LET[i]}</span> {v}{gr ? ' ✓' : ''}
            </div>
          );
        })}
      </div>
    </div>
  );
};
/** "?" on the angle at outer corner O0 (inside the ten-sided shape). */
const QArc: React.FC<{ g: G; start: number; r?: number; lr?: number; size?: number }> = ({ g, start, r = 50, lr = 105, size = 64 }) => (
  <AngleArc c={g.O[0]} p={g.O[1]} q={g.O[2 * g.n - 1]} r={r} start={start} labels={[['?', start + 4]]} lr={lr} lsize={size} color={VIO} />
);

/** The figure has to be true (regular polygon, real squares), so "not drawn to scale" would be false: ask for reasoning instead. */
const NoMeasure: React.FC<{ start?: number }> = ({ start = -99 }) => <Label x={1490} y={160} start={start} size={48} color={VIO}>Work it out, don't measure!</Label>;

// ---------- intro / question / asked / pause ----------
const Intro: SceneComponent = ({ scene }) => <Fig g={G_MID} pen={-99} sq={wf(scene, 0, 'squares')} sqStep={6} out={wf(scene, 0, 'ten sided')} />;

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geom(5, 154, 960 + 540 * ease(f, 0, 22), 500); // the figure glides from the middle to the right
  const tCorners = wf(scene, 2, 'corners');
  const tAng = wf(scene, 3, 'angle');
  const L3 = at(scene, 3);
  const pulses = ['eight', 'twenty six', 'thirty five', 'forty four', 'sixty two'].map((w) => wf(scene, 4, w, 0, w === 'eight' ? 0 : -8));
  return (
    <>
      <QBlock w={1100} t0={16} m={[wf(scene, 1, 'drawn'), wf(scene, 1, 'regular'), wf(scene, 2, 'ten'), tAng]} pulses={pulses} />
      <Fig g={g} out={-99} sq={-99} pen={-99}>
        {g.O.map((p, j) => <Pip key={j} p={p} start={tCorners + j * 3} end={L3 + 20} />)}
        {f >= L3 - 1 && <QArc g={g} start={tAng} />}
      </Fig>
      <NoMeasure start={tAng} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const g = G_R;
  const tQ = wf(scene, 1, 'outer');
  return (
    <>
      <QBlock w={1100} />
      <Fig g={g} out={-99} sq={-99} pen={-99} ticksP={wf(scene, 0, 'sides')} ticksS={wf(scene, 0, 'squares')} hiOut={wf(scene, 1, 'inside')}>
        <Pip p={g.O[0]} start={tQ} color={VIO} r={17} />
        <QArc g={g} start={tQ + 6} />
      </Fig>
      <NoMeasure />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QBlock w={1000} />
    <Fig g={G_S} out={-99} sq={-99} pen={-99}>
      <QArc g={G_S} start={0} r={26} lr={56} size={48} />
    </Fig>
    <NoMeasure />
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SolCorner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G_L;
  const L1 = at(scene, 1);
  const tGap = wf(scene, 0, 'gap'), tTri = wf(scene, 0, 'triangle');
  const tOwn = wf(scene, 1, "pentagon's"), tCorner = wf(scene, 1, 'corner', 0, 0, 1), tThree = wf(scene, 1, 'three');
  const [P0, P1, P2, P3, P4] = g.P;
  const fan = ['rgba(12,194,129,0.20)', 'rgba(123,97,255,0.20)', 'rgba(245,165,36,0.28)'];
  return (
    <>
      <Fig g={g} out={-99} sq={-99} pen={-99} gaps={tGap} gapsEnd={L1} gapOne={tTri} sqOp={1 - 0.65 * ease(f, tOwn, 14)}>
        {[[P1, P2, P0], [P2, P3, P0], [P3, P4, P0]].map((t, i) => <Poly key={i} pts={[t[2], t[0], t[1]]} start={tThree + i * 7} fill={fan[i]} />)}
        <Seg a={P0} b={P2} start={tCorner} color={INK} w={6} />
        <Seg a={P0} b={P3} start={tCorner + 8} color={INK} w={6} />
        <AngleArc c={P0} p={P1} q={P4} r={40} start={wf(scene, 2, 'one hundred eight')} color={GRN} />
      </Fig>
      <EqRow y={330} parts={[{ t: '3 ×', s: wf(scene, 2, 'three') }, { t: '180', s: wf(scene, 2, 'one hundred eighty') }, { t: '= 540', s: wf(scene, 2, 'five hundred forty') }]} />
      <EqRow y={460} parts={[{ t: '540 ÷', s: wf(scene, 2, 'shared') }, { t: '5', s: wf(scene, 2, 'five', 0, 0, 1) }, { t: '= 108', s: wf(scene, 2, 'one hundred eight') }]} />
    </>
  );
};

/** The four arcs around corner P0 in the close-up. */
const around = (start: number[], lab: Record<string, [string, number][]> = {}, end = INF, g = CU) => {
  const [P0, P1, P4, O0, O9] = [g.P[0], g.P[1], g.P[g.n - 1], g.O[0], g.O[2 * g.n - 1]];
  return (
    <>
      <AngleArc c={P0} p={P1} q={P4} r={64} start={start[0]} end={end} color={GRN} labels={lab.pen} lr={125} />
      <AngleArc c={P0} p={P1} q={O0} r={64} start={start[1]} end={end} color={AMB} labels={lab.sq0} lr={125} />
      <AngleArc c={P0} p={O0} q={O9} r={64} start={start[2]} end={end} color={VIO} labels={lab.gap} lr={125} />
      <AngleArc c={P0} p={O9} q={P4} r={64} start={start[3]} end={end} color={AMB} labels={lab.sq4} lr={125} />
    </>
  );
};

const SolGap: SceneComponent = ({ scene }) => {
  const four = wf(scene, 0, 'angles');
  const lab = {
    pen: [['108', wf(scene, 1, 'one hundred eight')]] as [string, number][],
    sq0: [['90', wf(scene, 1, 'ninety')]] as [string, number][],
    sq4: [['90', wf(scene, 1, 'ninety', 0, 0, 1)]] as [string, number][],
    gap: [['?', wf(scene, 1, 'gap')], ['72', wf(scene, 2, 'seventy two')]] as [string, number][],
  };
  const nn = (k: number) => wf(scene, 2, 'ninety', 0, 0, k);
  return (
    <>
      <CloseUp />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <Pip p={CU.P[0]} start={wf(scene, 0, 'corner')} color={INK} r={14} />
        {around([four, four + 6, four + 12, four + 18], lab)}
      </svg>
      <EqRow y={330} parts={[{ t: '360', s: wf(scene, 2, 'three hundred sixty') }, { t: '− 108', s: wf(scene, 2, 'one hundred eight') }, { t: '− 90', s: nn(0) }, { t: '− 90', s: nn(1) }]} />
      <EqRow y={450} parts={[{ t: '= 72', s: wf(scene, 2, 'seventy two'), c: VIO }]} />
    </>
  );
};

const SolBase: SceneComponent = ({ scene }) => {
  const [P0, O0, O9] = [CU.P[0], CU.O[0], CU.O[9]];
  const tAng = wf(scene, 0, 'angles');
  const t54 = wf(scene, 2, 'fifty four');
  return (
    <>
      <CloseUp gap={-99} gapStrong sqOp={0.55} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <AngleArc c={P0} p={O0} q={O9} r={64} start={-99} color={VIO} labels={[['72', -99]]} lr={125} />
        <Tick a={P0} b={O0} start={wf(scene, 0, 'squares')} />
        <Tick a={P0} b={O9} start={wf(scene, 0, 'squares', 0, 8)} />
        <AngleArc c={O0} p={P0} q={O9} r={64} start={tAng} color={GRN} labels={[['54', t54]]} lr={100} />
        <AngleArc c={O9} p={P0} q={O0} r={64} start={tAng + 4} color={GRN} labels={[['54', t54]]} lr={114} />
      </svg>
      <EqRow y={330} parts={[{ t: '180', s: wf(scene, 1, 'one hundred eighty') }, { t: '− 72', s: wf(scene, 1, 'seventy two') }, { t: '= 108', s: wf(scene, 1, 'one hundred eight') }]} />
      <EqRow y={450} parts={[{ t: '108 ÷ 2', s: wf(scene, 2, 'half') }, { t: '= 54', s: t54, c: GRN }]} />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const [P0, O0, O1, O9] = [CU.P[0], CU.O[0], CU.O[1], CU.O[9]];
  const t144 = wf(scene, 2, 'one hundred forty four');
  return (
    <>
      <CloseUp gap={-99} gapStrong sqOp={0.55} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <Pip p={O0} start={wf(scene, 0, 'outer')} color={INK} r={14} />
        <AngleArc c={O0} p={O1} q={P0} r={64} start={wf(scene, 0, "square's")} color={AMB} labels={[['90', wf(scene, 0, 'right')]]} lr={110} />
        <AngleArc c={O0} p={P0} q={O9} r={64} start={wf(scene, 0, "gap's")} color={GRN} labels={[['54', wf(scene, 0, 'fifty four')]]} lr={110} />
        <AngleArc c={O0} p={O1} q={O9} r={150} start={t144} color={OK} fill={false} w={12} labels={[['144', t144 + 4]]} lr={205} lsize={60} />
      </svg>
      <EqRow y={330} parts={[{ t: '90', s: wf(scene, 1, 'ninety') }, { t: '+ 54', s: wf(scene, 1, 'fifty four') }]} />
      <EqRow y={450} parts={[{ t: '= 144', s: t144, c: OK }]} />
      <Chip x={RX} y={580} center start={wf(scene, 3, 'choice')} color={OK} size={64}>D  144° ✓</Chip>
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G_L;
  const tTurn = wf(scene, 0, 'fifth');
  const tFlip = wf(scene, 1, 'flip');
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const rot = 72 * ease(f, tTurn, 40);
  const flip = Math.cos(Math.PI * ease(f, tFlip + 6, 24));
  const tSwap = wf(scene, 2, 'swap');
  const sw = ease(f, wf(scene, 2, 'corners'), 24);
  const [A, B] = [g.O[0], g.O[1]];
  const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const tTen = wf(scene, 2, 'ten');
  const tFan = wf(scene, 3, 'cut'), tEight = wf(scene, 3, 'eight');
  const t144 = wf(scene, 5, 'one hundred forty four');
  const tTen2 = wf(scene, 5, 'ten');
  const cols = ['rgba(123,97,255,0.18)', 'rgba(12,194,129,0.20)'];
  const corner = (j: number, start: number, end: number, labels?: [string, number][]) => (
    <AngleArc key={`${start}-${j}`} c={g.O[j]} p={g.O[(j + 9) % 10]} q={g.O[(j + 1) % 10]} r={38} start={start + j * 2} end={end} fill={false} w={7} labels={labels} lr={104} lsize={56} lcolor={OK} />
  );
  return (
    <>
      <Fig g={g} out={-99} sq={-99} pen={-99} rot={rot} flip={flip} mark={f < L3 ? tTurn - 30 : undefined}>
        <polygon points={pstr(g.Sq[0])} fill="none" stroke={VIO} strokeWidth={5} strokeDasharray="12 10" opacity={ease(f, tTurn - 30, 10) * (1 - ease(f, wf(scene, 1, 'matches'), 10))} />
        {f >= tSwap && <path d={`M ${A[0] - 8} ${A[1] + 46} Q ${(A[0] + B[0]) / 2} ${A[1] + 100} ${B[0] + 8} ${B[1] + 46}`} fill="none" stroke={MET} strokeWidth={7} opacity={ease(f, tSwap, 8) * (1 - ease(f, L3, 8))} />}
        {f >= tSwap && f < L3 && <Pip p={lerp(A, B, sw)} start={tSwap} color={GRN} r={18} />}
        {f >= tSwap && f < L3 && <Pip p={lerp(B, A, sw)} start={tSwap} color={VIO} r={18} />}
        {Array.from({ length: 10 }, (_, j) => corner(j, tTen, tFan))}
        {Array.from({ length: 10 }, (_, j) => corner(j, tTen2, INF, j === 0 ? [['144', t144]] : undefined))}
        {Array.from({ length: 7 }, (_, i) => <Seg key={`d${i}`} a={g.O[0]} b={g.O[i + 2]} start={tFan + i * 4} end={L5} color={VIO} w={5} />)}
        {Array.from({ length: 8 }, (_, i) => <Poly key={`t${i}`} pts={[g.O[0], g.O[i + 1], g.O[i + 2]]} start={tEight + i * 3} end={L5} fill={cols[i % 2]} />)}
      </Fig>
      <Label x={RX} y={300} start={wf(scene, 0, 'one fifth')} end={at(scene, 1)} color={VIO}>one fifth of a turn</Label>
      <Chip x={RX} y={300} center start={wf(scene, 1, 'itself')} end={tFlip - 4} color={OK} size={56}>same picture!</Chip>
      <Label x={RX} y={300} start={wf(scene, 1, 'flip')} end={L2} color={VIO}>flip left to right</Label>
      <Chip x={RX} y={400} center start={wf(scene, 1, 'matches')} end={L2} color={OK} size={56}>matches again</Chip>
      <Label x={RX} y={300} start={L2} end={L3} color={INK}>turn: squares change places</Label>
      <Label x={RX} y={400} start={tSwap} end={L3} color={INK}>flip: swaps the two outer corners</Label>
      <Chip x={RX} y={520} center start={wf(scene, 2, 'all')} end={tFan} color={OK} size={56}>all ten angles match</Chip>
      <EqRow y={330} parts={[{ t: '8 ×', s: wf(scene, 4, 'eight') }, { t: '180', s: wf(scene, 4, 'one hundred eighty') }, { t: '= 1440', s: wf(scene, 4, 'one thousand') }]} />
      <EqRow y={450} parts={[{ t: '1440 ÷', s: wf(scene, 5, 'shared') }, { t: '10', s: wf(scene, 5, 'ten') }, { t: '= 144', s: t144, c: OK }]} />
      <Chip x={RX - 20} y={620} center start={wf(scene, 6, 'sure')} color={VIO} size={52}>Equal angles? Share the total.</Chip>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const [P0, O0, O9] = [CU.P[0], CU.O[0], CU.O[9]];
  const hdr = (l: string, v: string, a: number, b: number, e: number, y = 220) => (
    <>
      <Chip x={940} y={y} start={a} end={e} color={RED} size={56}>{l}</Chip>
      <Chip x={1070} y={y} start={b} end={e} color={RED} size={56}>{v}</Chip>
    </>
  );
  const bis = polar(P0, (dir(P0, O0) + dir(P0, O9)) / 2, 235);
  const tOnly = wf(scene, 2, 'only');
  const tHalf = wf(scene, 3, 'half');
  return (
    <>
      <Card x={900} y={190} w={960} h={640} start={0} />
      <CloseUp gap={wf(scene, 1, 'guesses')} sqOp={0.7} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {/* A */}
        <AngleArc c={P0} p={CU.P[1]} q={CU.P[4]} r={64} start={wf(scene, 0, "pentagon's")} end={L[1]} color={RED} labels={[['108', wf(scene, 0, "pentagon's")]]} lr={125} />
        {/* C */}
        <AngleArc c={O0} p={P0} q={O9} r={64} start={wf(scene, 1, 'forty five')} end={tOnly} color={RED} labels={[['45', wf(scene, 1, 'forty five')]]} lr={110} />
        <RightMark c={P0} p={O0} q={O9} start={wf(scene, 2, 'right')} end={wf(scene, 2, 'seventy two')} />
        <AngleArc c={P0} p={O0} q={O9} r={64} start={wf(scene, 2, 'seventy two')} end={tHalf} color={VIO} labels={[['72', wf(scene, 2, 'seventy two')]]} lr={125} />
        {/* B: the 72 is cut into two halves, each half gets its own 36 */}
        {[O0, O9].map((o, i) => <AngleArc key={i} c={P0} p={o} q={bis} r={64} start={tHalf} end={L[4]} color={RED} labels={[['36', wf(scene, 3, 'thirty six')]]} lr={150} />)}
        <Seg a={P0} b={bis} start={tHalf} end={L[4]} color={RED} w={7} dash="14 10" />
        {/* E, and the wrong corner for both */}
        <AngleArc c={P0} p={O0} q={O9} r={64} start={L[4]} color={RED} labels={[['72', wf(scene, 4, 'seventy two')]]} lr={125} />
        {/* right corner */}
        <AngleArc c={O0} p={P0} q={O9} r={64} start={wf(scene, 5, 'outer')} color={GRN} labels={[['54', wf(scene, 5, 'fifty four')]]} lr={110} />
      </svg>
      {/* A 108 */}
      {hdr('A', '108°', wf(scene, 0, 'choice a'), wf(scene, 0, 'one hundred eight'), L[1])}
      <Label x={1380} y={350} start={wf(scene, 0, "pentagon's")} end={L[1]} color={INK}>the pentagon's own corner</Label>
      <Label x={1380} y={470} start={wf(scene, 0, 'question')} end={L[1]} color={RED}>not the outer shape</Label>
      <Dot x={1760} y={290} value="✗" start={wf(scene, 0, 'question')} color={RED} end={L[1]} />
      {/* C 135 */}
      {hdr('C', '135°', wf(scene, 1, 'choice c'), wf(scene, 1, 'one hundred thirty five'), L[3])}
      <Label x={1380} y={350} start={wf(scene, 1, 'half')} end={L[3]} color={INK}>half a right angle</Label>
      <EqRow x={1380} y={450} end={L[3]} parts={[{ t: '45', s: wf(scene, 1, 'adds'), strike: tOnly }, { t: '+ 90', s: wf(scene, 1, 'ninety') }]} />
      <Label x={1380} y={580} start={wf(scene, 2, 'needs')} end={L[3]} color={INK}>needs a right angle there</Label>
      <Label x={1380} y={690} start={wf(scene, 2, 'seventy two')} end={L[3]} color={RED}>but the gap has 72°</Label>
      <Dot x={1760} y={290} value="✗" start={tOnly} color={RED} end={L[3]} />
      {/* B 126 and E 162 stay together: the last line is about both */}
      {hdr('B', '126°', wf(scene, 3, 'choice b'), wf(scene, 3, 'one hundred twenty six'), INF)}
      <EqRow x={1480} y={222} parts={[{ t: '90', s: wf(scene, 3, 'ninety') }, { t: '+ 36', s: wf(scene, 3, 'thirty six') }]} />
      <EqRow x={1380} y={325} parts={[{ t: '72', s: wf(scene, 3, 'seventy two') }, { t: '÷ 2', s: tHalf }, { t: '= 36', s: wf(scene, 3, 'thirty six') }]} />
      <Dot x={1760} y={262} size={90} value="✗" start={wf(scene, 3, 'thirty six', 0, 12)} color={RED} />
      {hdr('E', '162°', wf(scene, 4, 'choice e'), wf(scene, 4, 'one hundred sixty two'), INF, 450)}
      <EqRow x={1480} y={452} parts={[{ t: '72', s: wf(scene, 4, 'seventy two') }, { t: '+ 90', s: wf(scene, 4, 'ninety') }]} />
      <Dot x={1760} y={492} size={90} value="✗" start={wf(scene, 4, 'ninety', 0, 12)} color={RED} />
      <Label x={1380} y={585} start={wf(scene, 5, 'wrong')} color={RED}>wrong corner: 72°</Label>
      <Chip x={1380} y={695} center start={wf(scene, 5, 'fifty four')} color={GRN} size={56}>outer corner: 54°</Chip>
    </>
  );
};

// ---------- variant: hexagon ----------
const VCard: React.FC<{ w: number; start?: number }> = ({ w, start = -99 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 270, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      <div>A square is drawn outward on each side of a regular hexagon.</div>
      <div style={{ marginTop: 12 }}>The 12 outer corners are joined. What is each interior angle of the 12-sided shape?</div>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const g = H_R;
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard w={1100} start={0} />
      <Fig g={g} pen={0} sq={wf(scene, 0, 'square')} sqStep={5} out={wf(scene, 1, 'join')}>
        <QArc g={g} start={wf(scene, 1, 'inside')} />
      </Fig>
      <NoMeasure start={wf(scene, 1, 'inside')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard w={1000} />
    <Fig g={H_S} out={-99} sq={-99} pen={-99}>
      <QArc g={H_S} start={0} r={26} lr={53} size={48} />
    </Fig>
    <NoMeasure />
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = H_L;
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const [P0, P1, P2, P3, P4, P5] = g.P;
  const tSplit = wf(scene, 0, 'splits');
  const tFour = wf(scene, 0, 'four');
  const t120 = wf(scene, 0, 'one hundred twenty');
  const nn = (k: number) => wf(scene, 1, 'ninety', 0, 0, k);
  const t60 = wf(scene, 1, 'sixty', 0, 0, 1); // the first "sixty" is in "three hundred sixty"
  const t60b = wf(scene, 2, 'sixty');
  const t90 = wf(scene, 2, 'ninety');
  const t150 = wf(scene, 3, 'one hundred fifty');
  const fan = ['rgba(12,194,129,0.20)', 'rgba(123,97,255,0.20)', 'rgba(245,165,36,0.28)', 'rgba(12,194,129,0.20)'];
  const [Q0, O0, O1, Ol] = [HU.P[0], HU.O[0], HU.O[1], HU.O[11]]; // in the close-up
  return (
    <>
      {f < L1 && (
        <Fig g={g} out={-99} sq={-99} pen={-99} sqOp={1 - 0.65 * ease(f, tSplit, 14)}>
          {[[P1, P2], [P2, P3], [P3, P4], [P4, P5]].map((t, i) => <Poly key={i} pts={[P0, t[0], t[1]]} start={tFour + i * 6} fill={fan[i]} />)}
          {[P2, P3, P4].map((p, i) => <Seg key={i} a={P0} b={p} start={tSplit + i * 10} color={INK} w={6} />)}
          <AngleArc c={P0} p={P1} q={P5} r={36} start={t120} color={GRN} />
        </Fig>
      )}
      {f >= L1 && <CloseUp g={HU} start={L1} gap={t60 - 6} gapStrong={f >= L2} sqOp={0.8} />}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {around([wf(scene, 1, 'one hundred twenty'), nn(0), t60, nn(1)], { pen: [['120', wf(scene, 1, 'one hundred twenty')]], sq0: [['90', nn(0)]], gap: [['60', t60]], sq4: [['90', nn(1)]] }, t90, HU)}
        <AngleArc c={O0} p={Q0} q={Ol} r={64} start={wf(scene, 2, 'angles')} color={GRN} labels={[['60', t60b]]} lr={110} />
        <AngleArc c={Ol} p={Q0} q={O0} r={64} start={wf(scene, 2, 'angles', 0, 4)} color={GRN} labels={[['60', t60b]]} lr={114} />
        <AngleArc c={O0} p={O1} q={Q0} r={64} start={t90} color={AMB} labels={[['90', t90]]} lr={110} />
        <AngleArc c={O0} p={O1} q={Ol} r={150} start={t150} color={OK} fill={false} w={12} labels={[['150', t150 + 4]]} lr={205} lsize={60} />
      </svg>
      <EqRow y={330} end={L1} parts={[{ t: '4 × 180', s: tFour }, { t: '= 720', s: wf(scene, 0, 'seven hundred twenty') }]} />
      <EqRow y={450} end={wf(scene, 1, 'one hundred twenty')} parts={[{ t: '720 ÷', s: wf(scene, 0, 'shared') }, { t: '6', s: wf(scene, 0, 'six') }, { t: '= 120', s: wf(scene, 0, 'one hundred twenty') }]} />
      <EqRow y={330} end={L2} parts={[{ t: '360', s: wf(scene, 1, 'three hundred sixty') }, { t: '− 120', s: wf(scene, 1, 'one hundred twenty') }, { t: '− 90', s: nn(0) }, { t: '− 90', s: nn(1) }]} />
      <EqRow y={450} end={L2} parts={[{ t: '= 60', s: t60, c: VIO }]} />
      <EqRow y={330} parts={[{ t: '120 ÷ 2', s: wf(scene, 2, 'share') }, { t: '= 60', s: t60b }]} />
      <EqRow y={450} parts={[{ t: '90', s: t90 }, { t: '+ 60', s: t90 + 12 }, { t: '= 150', s: t150, c: OK }]} />
      <Badge x={RX} y={680} value="150°" start={L3} size={220} />
      <Confetti x={RX} y={680} start={L3} seed={11} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const [P0, O0, O9] = [CU.P[0], CU.O[0], CU.O[9]];
  const t360 = wf(scene, 0, 'three hundred sixty');
  const pt = wf(scene, 0, 'point');
  return (
    <>
      <CloseUp gap={wf(scene, 0, 'gap')} gapStrong sqOp={0.7} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {around([pt, pt + 5, pt + 10, pt + 15])}
        <Tick a={P0} b={O0} start={wf(scene, 1, 'equal')} />
        <Tick a={P0} b={O9} start={wf(scene, 1, 'equal', 0, 6)} />
        <AngleArc c={O0} p={P0} q={O9} r={64} start={wf(scene, 1, 'angles')} color={GRN} lr={110} />
        <AngleArc c={O0} p={CU.O[1]} q={P0} r={64} start={wf(scene, 1, 'ninety')} color={AMB} labels={[['90', wf(scene, 1, 'ninety')]]} lr={110} />
      </svg>
      <EqRow y={330} end={L1} parts={[{ t: 'Around a point:', s: wf(scene, 0, 'angles') }, { t: '360°', s: t360 }]} />
      <Chip x={RX} y={470} center start={wf(scene, 0, 'gives')} end={L1} color={VIO} size={56}>that gives the gap</Chip>
      <EqRow y={330} parts={[{ t: 'Equal sides, equal angles', s: wf(scene, 1, 'equal') }]} size={56} />
      <EqRow y={450} parts={[{ t: '+ 90° from the square', s: wf(scene, 1, 'adds') }]} size={56} />
      <SignOff start={at(scene, 2, 0.02)} text="Cut out paper squares and build it yourself!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-corner': SolCorner,
  'sol1-gap': SolGap,
  'sol1-base': SolBase,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the pentagon with five squares and the ten-sided outline, one big "?" at an outer corner. No answer, no choices.
const TG = geom(5, 150, 310, 300);
export const Thumb: React.FC = () => {
  const sc = mid(TG.Sq[0][0], TG.Sq[0][2]);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Find', 'This', 'Corner']}>
      <svg width={620} height={600} viewBox="0 0 620 600">
        <FigBody g={TG} />
        <AngleArc c={TG.O[0]} p={TG.O[1]} q={TG.O[9]} r={42} start={-99} color={RED} />
        <text x={sc[0]} y={sc[1] - 8} textAnchor="middle" dominantBaseline="central" fontSize={130} fontWeight={900} fill={RED} stroke="#fff" strokeWidth={14} paintOrder="stroke">?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
