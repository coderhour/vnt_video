import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-toy-car-wheels';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // right wheels / outside lane
const VIO = C.violet; // left wheels / inside lane
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const BLU = C.blue;
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- the track (full-stage coordinates) ----------
const P_C = 'M 689 733 L 1259 775 A 80 80 0 0 0 1340 722 L 1426 482 A 130 130 0 0 0 1320 309 L 845 248 A 95 95 0 0 0 749 297 L 601 571 A 110 110 0 0 0 689 733 Z';
const P_R = 'M 687 771 L 1256 813 A 118 118 0 0 0 1376 735 L 1462 495 A 168 168 0 0 0 1325 272 L 849 211 A 133 133 0 0 0 716 279 L 567 553 A 148 148 0 0 0 687 771 Z';
const P_L = 'M 692 695 L 1262 738 A 42 42 0 0 0 1305 710 L 1390 469 A 92 92 0 0 0 1315 347 L 840 286 A 57 57 0 0 0 782 315 L 634 589 A 72 72 0 0 0 692 695 Z';
const MX = 1015; // mirror axis
const S0 = 211.6; // arc length of the car's start (900, 750)
const tAt = (cx: number, cy: number, s: number) => ({ tx: cx - MX * s, ty: cy - 512 * s, s });

let PATH_EL: SVGPathElement | null = null;
let PLEN = 0;
const pathEl = () => {
  if (!PATH_EL) {
    PATH_EL = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    PATH_EL.setAttribute('d', P_C);
    PLEN = PATH_EL.getTotalLength();
  }
  return PATH_EL;
};
const plen = () => {
  pathEl();
  return PLEN;
};
const pose = (s: number, mirror = false) => {
  const el = pathEl();
  const L = PLEN;
  const m = (v: number) => ((v % L) + L) % L;
  const a = el.getPointAtLength(m(s - 3));
  const b = el.getPointAtLength(m(s + 3));
  const p = el.getPointAtLength(m(s));
  let ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  let x = p.x;
  if (mirror) {
    x = 2 * MX - p.x;
    ang = 180 - ang;
  }
  return { x, y: p.y, ang };
};

/** Top-down toy car, heading +x. Wheel centre lines 76 apart, wheels 64 x 24, body 110 x 100: drawn OFF scale on purpose. */
const CarBody: React.FC = () => (
  <g>
    <rect x={-55} y={-50} width={110} height={100} rx={26} fill="#fff" stroke="#9aa3b8" strokeWidth={5} />
    <rect x={6} y={-32} width={28} height={64} rx={9} fill="#cfd8ee" />
    <circle cx={50} cy={-26} r={8} fill={AMB} />
    <circle cx={50} cy={26} r={8} fill={AMB} />
    <rect x={-32} y={-50} width={64} height={24} rx={9} fill={VIO} stroke="#fff" strokeWidth={2} />
    <rect x={-32} y={26} width={64} height={24} rx={9} fill={GRN} stroke="#fff" strokeWidth={2} />
  </g>
);
const CarAt: React.FC<{ x: number; y: number; ang?: number; k?: number; o?: number }> = ({ x, y, ang = 0, k = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${k})`} opacity={o}>
    <CarBody />
  </g>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    {children}
  </svg>
);

/** The road, with optional dashed wheel lanes; the car (if `carS` is given) is drawn at that arc length. */
const Track: React.FC<{
  tx: number; ty: number; s: number; mirror?: boolean; lanes?: number; laneW?: number; o?: number;
  carS?: number | null; carO?: number; hi?: number; children?: React.ReactNode;
}> = ({ tx, ty, s, mirror = false, lanes = 0, laneW = 7, o = 1, carS = null, carO = 1, hi = 0, children }) => {
  const out = mirror ? VIO : GRN;
  const inn = mirror ? GRN : VIO;
  plen();
  const car = carS === null ? null : pose(carS, mirror);
  return (
    <g transform={`translate(${tx} ${ty}) scale(${s})`} opacity={o}>
      <g transform={mirror ? `translate(${2 * MX} 0) scale(-1 1)` : undefined}>
        <path d={P_C} fill="none" stroke="#e6e8ec" strokeWidth={130} strokeLinejoin="round" />
        <path d={P_C} fill="none" stroke="#fff" strokeWidth={4} strokeDasharray="26 22" opacity={0.9} />
        {hi > 0 && <path d="M 689 733 L 1259 775" stroke={AMB} strokeWidth={130} opacity={0.3 * hi} fill="none" />}
        {lanes > 0 && (
          <>
            <path d={P_R} fill="none" stroke={out} strokeWidth={laneW} strokeDasharray="22 14" opacity={lanes} />
            <path d={P_L} fill="none" stroke={inn} strokeWidth={laneW} strokeDasharray="22 14" opacity={lanes} />
          </>
        )}
      </g>
      {children}
      {car && <CarAt x={car.x} y={car.y} ang={car.ang} o={carO} />}
    </g>
  );
};

// ---------- text building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX; nodes are text at `fs` px. */
const Parts: React.FC<{ x: number; y: number; parts: Part[]; size?: number; fs?: number; center?: boolean; end?: number; gap?: number; color?: string }> = ({
  x, y, parts, size = 60, fs = 52, center = false, end = INF, gap = 14, color = INK,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: fs, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Two-headed dimension arrow (vertical) between y1 and y2 at x. */
const DimV: React.FC<{ x: number; y1: number; y2: number; o: number; ext?: [number, number] }> = ({ x, y1, y2, o, ext }) => (
  <g opacity={o} stroke={INK} strokeWidth={4} fill={INK}>
    {ext && (
      <>
        <line x1={ext[0]} y1={y1} x2={ext[1]} y2={y1} strokeDasharray="8 6" strokeWidth={3} />
        <line x1={ext[0]} y1={y2} x2={ext[1]} y2={y2} strokeDasharray="8 6" strokeWidth={3} />
      </>
    )}
    <line x1={x} y1={y1 + 8} x2={x} y2={y2 - 8} />
    <polygon points={`${x},${y1} ${x - 9},${y1 + 20} ${x + 9},${y1 + 20}`} stroke="none" />
    <polygon points={`${x},${y2} ${x - 9},${y2 - 20} ${x + 9},${y2 - 20}`} stroke="none" />
  </g>
);

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; at?: number; m?: number[] }> = ({ x = 60, y = 110, w, sz = 48, at: a0 = 0, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, a0, 8) }}>
      A toy car drives {mk(g(0), 'once around a closed track')} and ends where it started, {mk(g(1), 'facing the same way')}. The track only {mk(g(2), 'goes straight or curves to the left')}. The car&apos;s left and right wheels are {mk(g(3), '10 cm apart')}, and every wheel has {mk(g(4), 'a radius of 2 cm')}. How many more full turns does each right wheel make than each left wheel?
    </div>
  );
};
const CHOICES = ['0', '1', '5', '10', '20'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- corner wedges (shares of a full turn) ----------
const ANG = [114.2, 74.7, 102.2, 68.9];
const CUM = [0, 114.2, 188.9, 291.1];
const WCOL = [AMB, BLU, '#e879a8', '#14b8a6'];
const sector = (a0: number, a1: number, r: number) => {
  const p = (a: number): [number, number] => [r * Math.cos((a * Math.PI) / 180), r * Math.sin((a * Math.PI) / 180)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  return `M0 0 L${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1} Z`;
};
const CORNERS: [number, number][] = [[1300, 750], [1390, 400], [800, 265], [650, 650]]; // track-space corner points
const OFFS: [number, number][] = [[85, 45], [95, -25], [-25, -80], [-100, 35]];
const Wedges: React.FC<{ tr: { tx: number; ty: number; s: number }; mirror?: boolean; appear: number[]; fly: number; flyDur?: number; cx: number; cy: number; R?: number }> = ({ tr, mirror = false, appear, fly, flyDur = 40, cx, cy, R = 110 }) => {
  const f = useCurrentFrame();
  const e = ease(f, fly, flyDur);
  return (
    <>
      {CORNERS.map(([x0, y0], i) => {
        const xm = mirror ? 2 * MX - x0 : x0;
        const ox = mirror ? -OFFS[i][0] : OFFS[i][0];
        const sx = tr.tx + tr.s * xm + ox;
        const sy = tr.ty + tr.s * y0 + OFFS[i][1];
        const px = sx + (cx - sx) * e;
        const py = sy + (cy - sy) * e;
        const r = 54 + (R - 54) * e;
        return (
          <g key={i} transform={`translate(${px} ${py}) rotate(${CUM[i] * e})`} opacity={ease(f, appear[i], 8)}>
            <path d={sector(0, ANG[i], r)} fill={WCOL[i]} stroke="#fff" strokeWidth={3} />
          </g>
        );
      })}
    </>
  );
};

// ======================================================= scenes
// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = plen();
  const t0 = wf(scene, 0, 'only turns');
  const t1 = scene.lines[0].frames + 20;
  const u = interpolate(f, [t0, t1], [0, 1], clamp);
  const sArc = S0 + u * L;
  const tr = tAt(1000, 500, 1);
  const p = pose(sArc);
  return (
    <>
      <Svg>
        <Track {...tr} carS={sArc} />
      </Svg>
      <Label x={tr.tx + p.x} y={tr.ty + p.y - 130} start={4} size={48} weight={900} color={INK}>Nico</Label>
      <Chip x={1000} y={450} center start={wf(scene, 0, 'guess')} color={VIO} size={64}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = plen();
  const k = ease(f, 0, 28);
  const s = 1 - 0.38 * k;
  const tr = tAt(1000 + (390 - 1000) * k, 500 + (440 - 500) * k, s);
  const l2s = at(scene, 1), l3s = at(scene, 2);
  const lap = interpolate(f, [l2s + 10, l2s + scene.lines[1].frames], [0, 1], clamp);
  const sArc = S0 + lap * L;
  const trackO = 1 - ease(f, l3s - 4, 10);
  const pulses = [wf(scene, 4, 'zero'), wf(scene, 4, 'one'), wf(scene, 4, 'five'), wf(scene, 4, 'ten'), wf(scene, 4, 'twenty')];
  const dimT = wf(scene, 2, 'ten');
  const wheelT = wf(scene, 3, 'radius');
  const KC = 1.8;
  const cx = 250, cy = 440;
  const wcx = 250, wcy = 650;
  return (
    <>
      <Svg>
        <Track {...tr} o={trackO} carS={sArc} />
        {f >= l3s - 4 && (
          <g opacity={ease(f, l3s, 10)}>
            <CarAt x={cx} y={cy} k={KC} />
            <DimV x={cx + 125} y1={cy - 38 * KC} y2={cy + 38 * KC} o={ease(f, dimT, 10)} ext={[cx, cx + 135]} />
          </g>
        )}
        {f >= wheelT && (
          <g opacity={ease(f, wheelT, 10)}>
            <circle cx={wcx} cy={wcy} r={32 * KC} fill="#fff" stroke={GRN} strokeWidth={8} />
            <circle cx={wcx} cy={wcy} r={7} fill={INK} />
            <line x1={wcx} y1={wcy} x2={wcx + 32 * KC} y2={wcy} stroke={INK} strokeWidth={5} />
          </g>
        )}
      </Svg>
      <Label x={cx + 150} y={cy - 34} start={dimT} size={52} weight={900} center={false}>10 cm</Label>
      <Label x={wcx + 32 * KC + 30} y={wcy - 34} start={wheelT} size={52} weight={900} center={false}>r = 2 cm</Label>
      <QCard x={740} y={110} w={1140} m={[wf(scene, 1, 'once around'), wf(scene, 1, 'facing the same'), wf(scene, 2, 'straight or'), dimT, wheelT]} at={10} />
      <ChoiceRow x={740} y={700} start={14} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const CurveArrow: React.FC<{ x: number; y: number; dir: 1 | -1; color: string; o?: number }> = ({ x, y, dir, color, o = 1 }) => (
  <svg width={110} height={80} viewBox="0 0 110 80" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
    <g transform={dir === 1 ? undefined : 'translate(110 0) scale(-1 1)'}>
      <path d="M10 70 Q10 14 70 14" fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" />
      <polygon points="64,-6 100,14 64,34" fill={color} />
    </g>
  </svg>
);
const LoopCar: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) => (
  <svg width={130} height={90} viewBox="0 0 130 90" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
    <path d="M65 8 A 52 34 0 1 0 108 28" fill="none" stroke={BLU} strokeWidth={7} strokeLinecap="round" />
    <polygon points="116,10 118,40 90,30" fill={BLU} />
    <CarAt x={65} y={45} k={0.45} />
  </svg>
);
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [t1a, t1b, t1c] = [wf(scene, 0, 'one full'), wf(scene, 0, 'back to'), wf(scene, 0, 'facing the same')];
  const t2 = wf(scene, 1, 'every bend'), t2b = wf(scene, 1, 'no right');
  const [g1, g2, g3, g4] = [wf(scene, 2, "a right wheel's"), wf(scene, 2, 'minus'), wf(scene, 2, "a left wheel's"), wf(scene, 2, 'turns', 0, 0, 1)];
  const Y = [600, 685, 770];
  return (
    <>
      <QCard w={1800} />
      <ChoiceRow x={60} y={492} />
      <LoopCar x={60} y={Y[0] - 14} o={ease(f, t1a, 8)} />
      <Parts x={210} y={Y[0]} fs={50} parts={[['1 lap', t1a], ['·', t1b - 2], ['back at the start', t1b], ['·', t1c - 2], ['facing the same way', t1c]].map(([t, s]) => [<span key={String(t)}>{t}</span>, s as number] as Part)} />
      <CurveArrow x={80} y={Y[1] - 6} dir={-1} color={BLU} o={ease(f, t2, 8)} />
      <Parts x={210} y={Y[1]} fs={50} parts={[[<span key="a">Every bend turns <b style={{ color: BLU }}>LEFT</b></span>, t2]]} />
      <CurveArrow x={900} y={Y[1] - 6} dir={1} color="#b9bfcc" o={ease(f, t2b, 8)} />
      <Strike x={885} y={Y[1] + 30} w={140} start={t2b + 8} />
      <Parts x={1030} y={Y[1]} fs={50} parts={[[<span key="b">no right turns</span>, t2b]]} />
      <Parts x={80} y={Y[2]} fs={50} parts={[
        [<span key="1" style={{ color: GRN }}>right wheel turns</span>, g1],
        [<span key="2">−</span>, g2],
        [<span key="3" style={{ color: VIO }}>left wheel turns</span>, g3],
        [<span key="4">= ?</span>, g4],
      ]} />
    </>
  );
};

// ---------- pause cards ----------
const SmallTrack: React.FC<{ cx: number; cy: number; s: number; mirror?: boolean }> = ({ cx, cy, s, mirror = false }) => {
  const f = useCurrentFrame();
  const L = plen();
  const tr = tAt(cx, cy, s);
  return (
    <Svg>
      <Track {...tr} mirror={mirror} carS={S0 + ((f / 300) % 1) * L} />
    </Svg>
  );
};
const Pause: SceneComponent = ({ scene }) => (
  <>
    <SmallTrack cx={1090} cy={725} s={0.4} />
    <QCard w={1300} />
    <ChoiceRow x={60} y={640} />
    <Countdown scene={scene} seconds={5} x={1600} y={620} tick={TICK} />
  </>
);

// ---------- solution 1: straight ----------
const Straight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tr = tAt(1000, 500, 1);
  const hiT = wf(scene, 0, 'straight') - 20;
  const carS = interpolate(f, [30, scene.lines[0].frames + 40], [S0, 540], clamp);
  const [b0, b1] = sq(scene, 1, 'roll same');
  const gapT = wf(scene, 1, 'gap');
  const bw = (t: number) => 460 * ease(f, t, 26);
  return (
    <>
      <Svg>
        <Track {...tr} lanes={ease(f, 0, 20)} carS={carS} hi={ease(f, hiT, 12)} />
        <rect x={760} y={420} width={bw(b0)} height={26} rx={13} fill={GRN} />
        <rect x={760} y={540} width={bw(b0)} height={26} rx={13} fill={VIO} />
      </Svg>
      <Label x={760} y={355} start={b0 - 6} size={48} color={GRN} center={false}>right wheels</Label>
      <Label x={760} y={475} start={b0 - 6} size={48} color={VIO} center={false}>left wheels</Label>
      <Label x={1300} y={455} start={b1} size={90} weight={900} center>=</Label>
      <Chip x={1000} y={585} center start={gapT} color={AMB} soft size={56}>gap 0</Chip>
    </>
  );
};

// ---------- solution 1: one bend ----------
const OX = 560, OY = 660, RI = 192, RO = 256;
const arcTop = (r: number) => `M ${OX + r} ${OY} A ${r} ${r} 0 0 0 ${OX - r} ${OY}`;
const Bend: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const grey = ease(f, wf(scene, 5, 'thirty'), 10);
  // runners (line 1)
  const run = ease(f, wf(scene, 0, 'runners'), 100);
  const ell = (rx: number, ry: number, a: number) => [960 + rx * Math.cos(a), 450 - ry * Math.sin(a)];
  const a0 = Math.PI * 0.05 + run * Math.PI * 0.9;
  const [ox, oy] = ell(400, 240, a0);
  const [ix, iy] = ell(310, 170, a0);
  const outT = ease(f, wf(scene, 1, 'outside'), 12);
  return (
    <>
      <Svg>
        {f < L2 + 6 && (
          <g opacity={ease(f, 4, 10) * (1 - ease(f, L2 - 8, 8))}>
            <ellipse cx={960} cy={450} rx={400} ry={240} fill="none" stroke={GRN} strokeWidth={7} strokeDasharray="22 14" />
            <ellipse cx={960} cy={450} rx={310} ry={170} fill="none" stroke={VIO} strokeWidth={7} strokeDasharray="22 14" />
            <circle cx={ox} cy={oy} r={24} fill={GRN} />
            <circle cx={ix} cy={iy} r={24} fill={VIO} />
          </g>
        )}
        {f >= L2 - 2 && (
          <g opacity={ease(f, L2, 10)}>
            <path d={arcTop((RI + RO) / 2)} fill="none" stroke="#e6e8ec" strokeWidth={RO - RI + 20} strokeLinecap="butt" />
            <path d={arcTop(RI)} fill="none" stroke={VIO} strokeWidth={8} strokeDasharray="22 14" />
            <path d={arcTop(RO)} fill="none" stroke={GRN} strokeWidth={8 + 6 * outT} strokeDasharray="22 14" />
            <CarAt x={OX} y={OY - (RI + RO) / 2} ang={180} />
          </g>
        )}
        {f >= L3 && (
          <g opacity={ease(f, L3, 10)}>
            <line x1={OX} y1={OY} x2={OX - RI} y2={OY} stroke={VIO} strokeWidth={6} />
            <circle cx={OX} cy={OY} r={10} fill={INK} />
          </g>
        )}
        {f >= L5 && (
          <g opacity={ease(f, wf(scene, 4, 'ten'), 10)}>
            <line x1={OX - RI} y1={OY} x2={OX - RO} y2={OY} stroke={GRN} strokeWidth={10} />
          </g>
        )}
      </Svg>
      <Label x={960} y={725} start={wf(scene, 0, 'outside')} end={L2} size={52} color={INK}>the outside lane is longer</Label>
      <Label x={OX} y={310} start={wf(scene, 1, 'right wheels')} end={L5} size={48} color={GRN}>right wheels: outside lane</Label>
      <Label x={OX} y={560} start={wf(scene, 1, 'left')} end={L3} size={48} color={VIO}>left wheels</Label>
      <Label x={OX - RI / 2 + 10} y={675} start={wf(scene, 2, 'thirty')} end={L6} size={48} color={VIO} weight={900}>r = 30</Label>
      <Label x={OX - RI / 2 + 10} y={675} start={L6} size={48} color="#b0b6c4" weight={900}>r = 30</Label>
      <Label x={OX - (RI + RO) / 2 - 20} y={715} start={wf(scene, 4, 'ten')} size={52} color={GRN} weight={900}>+10</Label>
      <Label x={OX - 100} y={750} start={wf(scene, 4, 'forty')} size={48} color={GRN} weight={900}>r = 40</Label>
      {/* rows */}
      <div style={{ opacity: 1 - 0.65 * grey }}>
        <Parts x={940} y={190} parts={[[<span key="l" style={{ color: VIO, fontWeight: 900 }}>left:</span>, wf(scene, 3, 'the left')], [T`\dfrac{1}{2}`, wf(scene, 3, 'half')], [T`\times 2\pi`, wf(scene, 3, 'two')], [T`\times 30`, wf(scene, 3, 'thirty')], [T`= 30\pi`, wf(scene, 3, "that's thirty", 1)]]} />
      </div>
      <Parts x={940} y={360} parts={[[<span key="r" style={{ color: GRN, fontWeight: 900 }}>right:</span>, wf(scene, 4, 'half', 0, -6)], [T`\dfrac{1}{2}`, wf(scene, 4, 'half')], [T`\times 2\pi`, wf(scene, 4, 'two')], [T`\times 40`, wf(scene, 4, 'forty', 0, 0, 1)], [T`= 40\pi`, wf(scene, 4, 'forty', 0, 0, 2)]]} />
      <Parts x={940} y={515} parts={[[<span key="g" style={{ fontWeight: 900 }}>gap:</span>, wf(scene, 5, 'the gap')], [T`40\pi - 30\pi`, wf(scene, 5, 'gap', 0, 6)], [T`= 10\pi`, wf(scene, 5, 'ten')]]} />
      <Parts x={940} y={640} parts={[
        [T`=\dfrac{1}{2}\times 2\pi\times`, wf(scene, 5, 'two')],
        [<span key="ten" style={{ background: AMB, color: '#fff', borderRadius: 14, padding: '0 18px', fontSize: 64, boxShadow: `0 0 ${14 + 10 * Math.sin(f / 5)}px ${AMB}` }}>10</span>, wf(scene, 5, 'ten', 0, 0, 1)],
      ]} />
    </>
  );
};

// ---------- solution 1: add up the bends ----------
const TOTAL_TR = tAt(430, 470, 0.6);
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const app = [10, 24, 38, 52].map((d) => wf(scene, 0, 'bend') + d);
  const fly = wf(scene, 1, 'bends');
  const glow = ease(f, wf(scene, 2, 'roll'), 14);
  const [t1, t2] = sq(scene, 0, 'times times');
  return (
    <>
      <Svg>
        <Track {...TOTAL_TR} lanes={ease(f, 0, 10)} laneW={7 + 8 * glow} />
        <Wedges tr={TOTAL_TR} appear={app} fly={fly} cx={1420} cy={540} />
        {f >= wf(scene, 1, 'exactly one') && <circle cx={1420} cy={540} r={113} fill="none" stroke={INK} strokeWidth={5} opacity={ease(f, wf(scene, 1, 'exactly one'), 10)} />}
      </Svg>
      <Parts x={850} y={140} end={L3} fs={52} parts={[[<span key="a">gap on a bend =</span>, wf(scene, 0, 'the gap')], [<span key="b" style={{ border: `4px solid ${AMB}`, borderRadius: 999, padding: '2px 24px' }}>its share of a full turn</span>, wf(scene, 0, 'share')]]} />
      <Parts x={850} y={235} end={L3} parts={[[T`\times 2\pi`, t1], [T`\times 10`, t2]]} />
      <Label x={1420} y={685} start={wf(scene, 1, 'exactly one')} end={INF} size={56} weight={900}>1 full turn</Label>
      <Parts x={900} y={150} fs={52} parts={[[T`1`, wf(scene, 2, 'one')], [T`\times 2\pi`, wf(scene, 2, 'two')], [T`\times 10`, wf(scene, 2, 'ten')], [T`= 20\pi`, wf(scene, 2, 'twenty')]]} size={64} />
      <Label x={900} y={250} start={wf(scene, 2, 'the right')} size={50} color={GRN} center={false}>right wheels roll 20π cm farther</Label>
    </>
  );
};

// ---------- solution 1: the wheel ----------
const Wheel: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const R = 90, G = 640;
  const circ = 2 * Math.PI * R;
  const roll = interpolate(f, [wf(scene, 0, 'rolls'), wf(scene, 0, 'rim', 0, 14)], [0, 1], clamp);
  const wx = 260 + circ * roll;
  const [p1, p2, p3] = sq(scene, 0, 'two two four');
  const [d1, d2] = sq(scene, 1, 'twenty four');
  const pieceT = (i: number) => L3 - 24 + i * 6;
  const SW = 1500;
  const e = lineEnd(scene, 2);
  return (
    <>
      <Svg>
        {f < L2 + 6 && (
          <g opacity={(1 - ease(f, L2 - 8, 8)) * ease(f, 2, 10)}>
            <line x1={160} y1={G} x2={880} y2={G} stroke="#cfd4e2" strokeWidth={8} strokeLinecap="round" />
            <line x1={260} y1={G} x2={wx} y2={G} stroke={GRN} strokeWidth={14} strokeLinecap="round" />
            <g transform={`translate(${wx} ${G - R}) rotate(${roll * 360})`}>
              <circle r={R} fill="#fff" stroke={GRN} strokeWidth={9} />
              <circle r={9} fill={INK} />
              <line x1={0} y1={0} x2={0} y2={R} stroke={INK} strokeWidth={6} />
              <circle cx={0} cy={R} r={13} fill={AMB} />
            </g>
          </g>
        )}
        {f >= L2 - 2 && (
          <g opacity={ease(f, L2, 10)}>
            <g opacity={ease(f, d1, 8)}>
              <rect x={210} y={400} width={SW} height={80} rx={14} fill={GRN} />
              <text x={210 + SW / 2} y={456} textAnchor="middle" fontSize={56} fontWeight={900} fill="#fff">20π</text>
            </g>
            <g opacity={ease(f, d2, 8)}>
              <rect x={210} y={400} width={SW / 5 - 6} height={80} rx={14} fill="none" stroke="#7be0b6" strokeWidth={8} />
              <text x={210 + (SW / 5 - 6) / 2} y={456} textAnchor="middle" fontSize={50} fontWeight={900} fill="#fff">4π</text>
            </g>
            {[0, 1, 2, 3, 4].map((i) => (
              <g key={i} opacity={ease(f, pieceT(i), 6)}>
                <rect x={210 + (SW / 5) * i} y={400} width={SW / 5 - 6} height={80} rx={14} fill={i % 2 ? '#7be0b6' : GRN} />
                <text x={210 + (SW / 5) * i + (SW / 5 - 6) / 2} y={456} textAnchor="middle" fontSize={50} fontWeight={900} fill="#fff">4π</text>
              </g>
            ))}
          </g>
        )}
      </Svg>
      <Label x={wx} y={G - 2 * R - 70} start={p2} end={L2} size={48} color={INK} weight={900}>r = 2</Label>
      <Parts x={260} y={680} end={L2} parts={[[T`2\pi`, p1], [T`\times 2`, p2], [T`= 4\pi`, p3]]} />
      <Parts x={960} y={200} center end={INF} size={72} parts={[[T`20\pi \div`, d1], [T`4\pi =`, d2], [<span key="q" style={{ color: OK, fontSize: 90, fontWeight: 900 }}>{f >= at(scene, 2) ? '5' : '?'}</span>, d2 + 8]]} />
      <Label x={960} y={330} start={d1 + 6} end={INF} size={48} color={GRN}>20π cut into 4π pieces</Label>
      <ChoiceRow x={330} y={600} start={L3} greenAt={L3 + 6} />
      <Confetti x={1500} y={330} start={e} seed={5} />
      <Chime start={e} />
    </>
  );
};

// ---------- solution 2: spin in place ----------
const CX2 = 560, CY2 = 520;
const Spin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const shrinkT = wf(scene, 1, 'shrink'), shrinkE = wf(scene, 1, 'wheels', 0, 0, 0) + 40;
  const rho = 260 - (260 - 38) * ease(f, shrinkT - L2, shrinkE - shrinkT);
  // keep the shrink in scene frames
  const k = interpolate(f, [shrinkT, shrinkE], [0, 1], clamp);
  const r = 260 - 222 * (k * k * (3 - 2 * k));
  void rho;
  const z = 1 + ease(f, shrinkE, 30);
  const start = wf(scene, 1, 'a circle');
  const phi = Math.PI / 2 - Math.max(0, f - start) * 0.045;
  const px = CX2 + r * Math.cos(phi), py = CY2 + r * Math.sin(phi);
  const ang = (Math.atan2(-Math.cos(phi), Math.sin(phi)) * 180) / Math.PI;
  const thumbT = wf(scene, 0, "track's");
  const th = (i: number) => (i === 0 ? thumbT : i === 1 ? thumbT + 8 : thumbT + 16);
  const tagT = wf(scene, 0, 'shape');
  const ringT = wf(scene, 2, 'right wheels');
  const radT = wf(scene, 2, 'ten');
  const ring = ease(f, ringT, 40);
  const [a1, a2] = sq(scene, 3, 'two twenty');
  const fiveT = wf(scene, 3, 'five');
  const [q1, q2] = [wf(scene, 3, 'two', 0, 0), wf(scene, 3, 'divided')];
  return (
    <>
      <Svg>
        {/* line 1: three tracks */}
        {f < L2 + 6 && (
          <g opacity={1 - ease(f, L2 - 8, 8)}>
            <g opacity={ease(f, th(0), 10)}>
              <rect x={70} y={200} width={540} height={340} rx={28} fill="#fff" stroke={C.line} strokeWidth={4} />
              <g transform="translate(-165 114) scale(0.5)"><path d={P_C} fill="none" stroke="#c9ccd6" strokeWidth={80} strokeLinejoin="round" /></g>
            </g>
            <g opacity={ease(f, th(1), 10)}>
              <rect x={690} y={200} width={540} height={340} rx={28} fill="#fff" stroke={C.line} strokeWidth={4} />
              <path d="M 800 300 L 1120 300 A 70 70 0 0 1 1120 440 L 800 440 A 70 70 0 0 1 800 300 Z" fill="none" stroke="#c9ccd6" strokeWidth={60} strokeLinejoin="round" />
            </g>
            <g opacity={ease(f, th(2), 10)}>
              <rect x={1310} y={200} width={540} height={340} rx={28} fill="#fff" stroke={C.line} strokeWidth={4} />
              <path d="M 1430 300 C 1560 220 1720 250 1760 340 C 1790 420 1700 480 1580 470 C 1480 465 1400 420 1400 360 C 1400 330 1410 312 1430 300 Z" fill="none" stroke="#c9ccd6" strokeWidth={60} strokeLinejoin="round" />
            </g>
          </g>
        )}
        {/* lines 2-5: the circle track that shrinks */}
        {f >= L2 - 2 && (
          <g opacity={ease(f, L2, 10)} transform={`translate(${CX2} ${CY2}) scale(${z}) translate(${-CX2} ${-CY2})`}>
            <circle cx={CX2} cy={CY2} r={r} fill="none" stroke="#e6e8ec" strokeWidth={130} />
            <circle cx={CX2} cy={CY2} r={r + 38} fill="none" stroke={GRN} strokeWidth={7} strokeDasharray="22 14" opacity={1 - ease(f, ringT - 6, 8)} />
            {r > 40 && <circle cx={CX2} cy={CY2} r={Math.max(0, r - 38)} fill="none" stroke={VIO} strokeWidth={7} strokeDasharray="22 14" />}
            {f >= ringT - 6 && <circle cx={CX2} cy={CY2} r={76} fill="none" stroke={GRN} strokeWidth={9} strokeDasharray={`${478 * ring} 600`} transform={`rotate(-90 ${CX2} ${CY2})`} />}
            <CarAt x={px} y={py} ang={ang} />
            <circle cx={CX2} cy={CY2} r={12} fill={VIO} opacity={ease(f, shrinkE - 20, 10)} />
            {f >= radT && <DimH x1={CX2} x2={CX2 + 76} y={CY2 + 0} o={ease(f, radT, 10)} />}
          </g>
        )}
      </Svg>
      <Label x={960} y={130} start={wf(scene, 0, 'solution')} end={L2} size={56} weight={900} color={VIO}>Solution 1: any track</Label>
      {[340, 960, 1580].map((x, i) => (
        <Chip key={i} x={x} y={580} center start={tagT + i * 8} end={L2} color={OK} soft size={52}>same answer</Chip>
      ))}
      <Label x={CX2 + 76 * z + 24} y={CY2 - 34} start={radT} size={56} weight={900} color={GRN} center={false}>10</Label>
      <Label x={CX2} y={CY2 + 230} start={wf(scene, 2, 'left')} end={L4} size={48} color={VIO} center>left wheels stay on a dot</Label>
      <Parts x={1000} y={180} parts={[[T`2\pi`, a1], [T`\times 10`, wf(scene, 3, 'ten')], [T`= 20\pi`, wf(scene, 3, 'twenty')]]} size={62} />
      <Parts x={1000} y={300} parts={[[T`20\pi \div`, q2], [T`4\pi =`, wf(scene, 3, 'four')], [<span key="5" style={{ color: OK, fontSize: 78, fontWeight: 900 }}>5</span>, fiveT]]} size={62} />
      <Chip x={1000} y={500} start={wf(scene, 4, 'when')} color={VIO} size={52}>When to use it</Chip>
      <Label x={1000} y={600} start={wf(scene, 4, 'the answer')} size={50} center={false} w={880}>The answer can&apos;t depend on the shape: try the simplest case</Label>
      <div style={{ display: 'none' }}>{L3}{L5}{a2}{q1}</div>
    </>
  );
};
const DimH: React.FC<{ x1: number; x2: number; y: number; o: number }> = ({ x1, x2, y, o }) => (
  <g opacity={o} stroke={INK} strokeWidth={4} fill={INK}>
    <line x1={x1 + 8} y1={y} x2={x2 - 8} y2={y} />
    <polygon points={`${x2},${y} ${x2 - 20},${y - 9} ${x2 - 20},${y + 9}`} stroke="none" />
  </g>
);

// ---------- traps ----------
const CW = 870, CH = 350;
const CARDS: [number, number][] = [[60, 120], [990, 120], [60, 490], [990, 490]];
const TrapCard: React.FC<{ i: number; letter: string; start: number; dimAt: number; children: React.ReactNode }> = ({ i, letter, start, dimAt, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const [x, y] = CARDS[i];
  const d = 1 - 0.62 * ease(f, dimAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: CW, height: CH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * d }}>
      <div style={{ position: 'absolute', left: 22, top: 14, width: 72, height: 72, borderRadius: '50%', background: RED, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ position: 'absolute', left: -x - 6, top: -y - 6 }}>{children}</div>
    </div>
  );
};
const ValChip: React.FC<{ i: number; start: number; strikeAt?: number; children: React.ReactNode }> = ({ i, start, strikeAt = INF, children }) => {
  const f = useCurrentFrame();
  const [x, y] = CARDS[i];
  if (f < start) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x + 112, top: y + 14, height: 72, padding: '0 28px', borderRadius: 999, border: `5px solid ${RED}`, color: RED, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', background: '#fff', transform: `scale(${pop(f, start)})`, opacity: 1 }}>{children}</div>
      <Strike x={x + 100} y={y + 48} w={110} start={strikeAt} />
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const [cx0, cy0] = CARDS[0], [cx1, cy1] = CARDS[1], [cx2, cy2] = CARDS[2], [cx3, cy3] = CARDS[3];
  const rollX = 40 + ((f - wf(scene, 3, 'one')) * 3.2) % 400;
  void rollX;
  const wr = interpolate(f, [L(3), L(3) + scene.lines[3].frames], [0, 1], clamp);
  return (
    <>
      <TrapCard i={0} letter="A" start={0} dimAt={L(2)}><span /></TrapCard>
      <TrapCard i={1} letter="B" start={L(2)} dimAt={L(4)}><span /></TrapCard>
      <TrapCard i={2} letter="D" start={L(4)} dimAt={L(6)}><span /></TrapCard>
      <TrapCard i={3} letter="E" start={L(6)} dimAt={INF}><span /></TrapCard>
      {/* values */}
      <ValChip i={0} start={wf(scene, 0, 'zero')} strikeAt={wf(scene, 1, 'longer')}>0</ValChip>
      <ValChip i={1} start={wf(scene, 2, 'one')} strikeAt={wf(scene, 3, 'several')}>1</ValChip>
      <ValChip i={2} start={wf(scene, 4, 'ten')}>10</ValChip>
      <ValChip i={3} start={wf(scene, 6, 'twenty')}>20</ValChip>
      {/* A */}
      <div style={{ opacity: 1 - 0.62 * ease(f, L(2), 10) }}>
        <Label x={cx0 + 30} y={cy0 + 100} start={wf(scene, 0, 'both')} size={48} center={false}>same distance on both sides</Label>
      </div>
      {/* B */}
      <div style={{ opacity: 1 - 0.62 * ease(f, L(4), 10) }}>
        <Parts x={cx1 + 30} y={cy1 + 100} fs={48} parts={[[<span key="a">the car turns</span>, wf(scene, 2, "car's")], [<span key="b">1 time</span>, wf(scene, 2, 'one', 0, 0, 1)]]} />
      </div>
      {/* D */}
      <div style={{ opacity: 1 - 0.62 * ease(f, L(6), 10) }}>
        <Parts x={cx2 + 30} y={cy2 + 92} size={56} parts={[[T`\textcolor{#ef4343}{20\pi}`, wf(scene, 4, 'twenty')], [T`\textcolor{#ef4343}{\div 2\pi}`, wf(scene, 4, 'two')], [T`\textcolor{#ef4343}{= 10}`, wf(scene, 4, 'pi', 0, 6, 1)]]} />
        <Strike x={cx2 + 20} y={cy2 + 128} w={420} start={wf(scene, 5, 'only')} end={L(6)} />
        <Parts x={cx2 + 30} y={cy2 + 152} size={56} parts={[[T`2\pi`, wf(scene, 5, 'two')], [T`\times 2`, wf(scene, 5, 'two', 0, 0, 1)], [T`= 4\pi`, wf(scene, 5, 'four')]]} />
        <Parts x={cx2 + 30} y={cy2 + 222} size={56} parts={[[T`2\pi`, wf(scene, 5, 'two', 0, 0, 2)], [T`= \text{half turn}`, wf(scene, 5, 'half')]]} />
      </div>
      {/* E */}
      <Parts x={cx3 + 30} y={cy3 + 98} size={60} parts={[[T`20\pi`, wf(scene, 6, 'twenty', 0, 0, 1)], [T`\to\ \textcolor{#ef4343}{20}`, wf(scene, 6, 'dropped')]]} />
      <Strike x={cx3 + 102} y={cy3 + 124} w={52} start={wf(scene, 6, 'dropped')} end={L(7)} />
      <Strike x={cx3 + 258} y={cy3 + 130} w={84} start={wf(scene, 7, 'not')} />
      <Parts x={cx3 + 30} y={cy3 + 190} size={56} parts={[[T`20\pi\ \text{cm}`, wf(scene, 7, 'twenty')], [T`= \text{a distance}`, wf(scene, 7, 'a distance')]]} />
      <Parts x={cx3 + 30} y={cy3 + 262} size={56} parts={[[T`\to\ \div`, wf(scene, 7, 'divide')], [T`4\pi`, wf(scene, 7, 'four')]]} />
      <Svg>
        {/* A pictures */}
        {f >= wf(scene, 1, 'true') && (
          <g opacity={(1 - 0.62 * ease(f, L(2), 10)) * ease(f, wf(scene, 1, 'true'), 8)}>
            <rect x={cx0 + 30} y={cy0 + 215} width={220} height={22} rx={11} fill={GRN} />
            <rect x={cx0 + 30} y={cy0 + 249} width={220} height={22} rx={11} fill={VIO} />
            <circle cx={cx0 + 292} cy={cy0 + 243} r={24} fill={OK} />
            <path d={`M ${cx0 + 280} ${cy0 + 243} l 9 9 l 17 -19`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
        {f >= wf(scene, 1, 'but') && (
          <g opacity={(1 - 0.62 * ease(f, L(2), 10)) * ease(f, wf(scene, 1, 'but'), 8)}>
            <path d={`M ${cx0 + 700 + 90} ${cy0 + 325} A 90 90 0 0 0 ${cx0 + 700 - 90} ${cy0 + 325}`} fill="none" stroke={GRN} strokeWidth={10} />
            <path d={`M ${cx0 + 700 + 50} ${cy0 + 325} A 50 50 0 0 0 ${cx0 + 700 - 50} ${cy0 + 325}`} fill="none" stroke={VIO} strokeWidth={10} />
          </g>
        )}
        {/* B pictures */}
        {f >= L(3) && (
          <g opacity={(1 - 0.62 * ease(f, L(4), 10)) * ease(f, L(3), 10)}>
            <CarAt x={cx1 + 85} y={cy1 + 285} k={0.6} />
            <path d={`M ${cx1 + 135} ${cy1 + 262} A 50 50 0 1 0 ${cx1 + 38} ${cy1 + 258}`} fill="none" stroke={BLU} strokeWidth={6} strokeLinecap="round" />
            <polygon points={`${cx1 + 135},${cy1 + 274} ${cx1 + 148},${cy1 + 250} ${cx1 + 116},${cy1 + 252}`} fill={BLU} />
            <rect x={cx1 + 400} y={cy1 + 300} width={430} height={20} rx={10} fill="#cfd4e2" />
            <g transform={`translate(${cx1 + 430 + 340 * wr} ${cy1 + 300 - 28}) rotate(${wr * 1080})`}>
              <circle r={28} fill="#fff" stroke={GRN} strokeWidth={7} />
              <line x1={0} y1={0} x2={0} y2={28} stroke={INK} strokeWidth={5} />
            </g>
          </g>
        )}
        {/* D half wheel */}
        {f >= wf(scene, 5, 'half') && (
          <g opacity={(1 - 0.62 * ease(f, L(6), 10)) * ease(f, wf(scene, 5, 'half'), 8)} transform={`translate(${cx2 + 700} ${cy2 + 285})`}>
            <path d="M -40 14 A 40 40 0 0 1 40 14 Z" fill="#fff" stroke={GRN} strokeWidth={7} />
          </g>
        )}
      </Svg>
      <Label x={cx1 + 190} y={cy1 + 250} start={L(3)} end={L(4)} size={48} color={BLU} center={false}>1 turn</Label>
      <Label x={cx1 + 615} y={cy1 + 215} start={wf(scene, 3, 'twenty')} end={L(4)} size={48} color={GRN} center>20π</Label>
      <Label x={cx0 + 700} y={cy0 + 160} start={wf(scene, 1, 'longer')} end={L(2)} size={48} color={GRN} center>longer</Label>
      <Label x={cx0 + 335} y={cy0 + 218} start={wf(scene, 1, 'true')} end={L(2)} size={48} color={OK} center={false}>true here</Label>
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ w: number; sz: number; x?: number; y?: number }> = ({ w, sz, x = 60, y = 150 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Now the track only curves to the <b>RIGHT</b>. The wheels are 12 cm apart and every wheel has a radius of 3 cm. How many more turns does each <b style={{ color: VIO }}>LEFT</b> wheel make?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = plen();
  const tr = tAt(380, 440, 0.62);
  const sArc = S0 + (f / (scene.frames + 30)) * L;
  const rightT = wf(scene, 0, 'right');
  const twT = wf(scene, 0, 'twelve');
  const thT = wf(scene, 1, 'three');
  const KC = 1.8;
  const cx = 850, cy = 400;
  return (
    <>
      <Svg>
        <Track {...tr} mirror carS={sArc} />
        <CarAt x={cx} y={cy} k={KC} />
        <DimV x={cx + 125} y1={cy - 38 * KC} y2={cy + 38 * KC} o={ease(f, twT, 10)} ext={[cx, cx + 135]} />
        {f >= thT && (
          <g opacity={ease(f, thT, 10)}>
            <circle cx={1480} cy={cy} r={32 * KC} fill="#fff" stroke={GRN} strokeWidth={8} />
            <circle cx={1480} cy={cy} r={7} fill={INK} />
            <line x1={1480} y1={cy} x2={1480 + 32 * KC} y2={cy} stroke={INK} strokeWidth={5} />
          </g>
        )}
      </Svg>
      <Chip x={760} y={140} start={rightT} color={BLU} size={56}>RIGHT turns only</Chip>
      <Label x={cx + 150} y={cy - 34} start={twT} size={52} weight={900} center={false}>12 cm</Label>
      <Label x={1480 + 32 * KC + 24} y={cy - 34} start={thT} size={52} weight={900} center={false}>r = 3 cm</Label>
      <Label x={760} y={620} start={wf(scene, 1, 'how many')} size={56} weight={800} center={false}>Extra turns of each <span style={{ color: VIO }}>LEFT</span> wheel?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <SmallTrack cx={330} cy={690} s={0.5} mirror />
    <VQ w={1300} sz={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={620} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const app = [10, 24, 38, 52].map((d) => wf(scene, 0, 'bends') + d - 14);
  const fly = wf(scene, 0, 'add up');
  const end = lineEnd(scene, 3);
  const [e1, e2] = sq(scene, 1, 'two two');
  return (
    <>
      <Svg>
        <Track {...TOTAL_TR} mirror lanes={1} />
        <g opacity={1 - ease(f, L2 - 6, 8)}>
          <Wedges tr={TOTAL_TR} mirror appear={app} fly={fly} cx={1420} cy={540} />
          {f >= wf(scene, 0, 'one full') && <circle cx={1420} cy={540} r={113} fill="none" stroke={INK} strokeWidth={5} opacity={ease(f, wf(scene, 0, 'one full'), 10)} />}
        </g>
      </Svg>
      <Label x={960} y={150} start={wf(scene, 0, 'the left')} end={L2} size={48} color={VIO} center={false}>left wheels: now the outside lane</Label>
      <Label x={1420} y={685} start={wf(scene, 0, 'one full')} end={L2 - 6} size={56} weight={900}>1 full turn</Label>
      <Parts x={860} y={190} size={62} parts={[[<span key="x" style={{ fontSize: 52, color: GRN, fontWeight: 900 }}>extra:</span>, wf(scene, 1, 'extra')], [T`2\pi`, wf(scene, 1, 'two')], [T`\times 12`, wf(scene, 1, 'twelve')], [T`= 24\pi`, wf(scene, 1, 'twenty-four')]]} />
      <Parts x={860} y={310} size={62} parts={[[<span key="x" style={{ fontSize: 52, color: VIO, fontWeight: 900 }}>1 turn:</span>, wf(scene, 1, 'one')], [T`2\pi`, e2], [T`\times 3`, wf(scene, 1, 'three')], [T`= 6\pi`, wf(scene, 1, 'six')]]} />
      <Parts x={900} y={470} size={70} parts={[[T`24\pi\div`, wf(scene, 2, 'twenty-four')], [T`6\pi =`, wf(scene, 2, 'six')], [<span key="a" style={{ color: OK, fontSize: 90, fontWeight: 900 }}>{f >= L4 ? '4' : '?'}</span>, wf(scene, 2, 'six', 0, 12)]]} />
      <Chip x={1180} y={640} center start={L4 + 6} color={OK} size={62}>4 more turns</Chip>
      <Confetti x={1180} y={680} start={end} seed={4} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L3}{e1}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const sign = wf(scene, 2, 'happy') - 6;
  const ring = ease(f, wf(scene, 0, 'extra'), 30);
  return (
    <>
      <Svg>
        <circle cx={1450} cy={470} r={150} fill="none" stroke={GRN} strokeWidth={12} strokeDasharray={`${942 * ring} 1000`} transform="rotate(-90 1450 470)" opacity={ease(f, wf(scene, 0, 'outside'), 10)} />
        <circle cx={1450} cy={470} r={24} fill={VIO} opacity={ease(f, wf(scene, 0, 'outside'), 10)} />
      </Svg>
      <Parts x={100} y={230} end={L2} fs={58} parts={[[<span key="a" style={{ fontWeight: 900 }}>1 full lap</span>, wf(scene, 0, 'one')], [<span key="b">→</span>, wf(scene, 0, 'the', 0, 0, 1)]]} />
      <Label x={100} y={330} start={wf(scene, 0, 'outside')} end={L2} size={58} color={GRN} center={false} w={1150}>the outside wheels roll 1 extra circle</Label>
      <Label x={100} y={230} start={wf(scene, 1, 'its')} size={58} weight={900} color={VIO} center={false}>radius = wheel spacing</Label>
      <Label x={100} y={330} start={wf(scene, 1, 'divide')} size={58} color={GRN} weight={900} center={false}>÷ one wheel&apos;s rim</Label>
      <Label x={100} y={430} start={wf(scene, 1, "track's")} size={58} weight={900} center={false}>the shape never matters</Label>
      <SignOff start={sign} text="Happy driving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-straight': Straight,
  'sol1-bend': Bend,
  'sol1-total': Total,
  'sol1-wheel': Wheel,
  sol2: Spin,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the track with the car on a bend, "?" by each side. No answer, no choices.
export const Thumb: React.FC = () => {
  plen();
  const p = pose(650);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Left vs', <span key="u" style={{ color: RED }}>Right?</span>]}>
      <svg width={680} height={480} viewBox="480 160 1100 740">
        <path d={P_C} fill="none" stroke="#e6e8ec" strokeWidth={130} strokeLinejoin="round" />
        <path d={P_R} fill="none" stroke={GRN} strokeWidth={12} strokeDasharray="26 16" />
        <path d={P_L} fill="none" stroke={VIO} strokeWidth={12} strokeDasharray="26 16" />
        <CarAt x={p.x} y={p.y} ang={p.ang} k={1.9} />
        <text x={1490} y={820} fontSize={170} fontWeight={900} fill={GRN} textAnchor="middle">?</text>
        <text x={1030} y={560} fontSize={170} fontWeight={900} fill={VIO} textAnchor="middle">?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
