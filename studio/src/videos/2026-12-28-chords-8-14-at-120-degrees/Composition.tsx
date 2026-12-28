import { createContext, useContext } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Pill, Text } from '../../lib/ui';
import { C as K } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-chords-8-14-at-120-degrees';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- spoken-word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i; `skip` = which word of the phrase, `nth` = which occurrence. Throws when absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of words said in this order in line i (other words may sit between them). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    cur = -1;
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((w, j) => ws[k + j][0] === w)) { cur = k + t.length; break; }
    }
    if (cur < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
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

// ---------- geometry (px on the 1920x1080 frame, y down; exact values from verify.py) ----------
type G = { A: Pt; B: Pt; C: Pt; M: Pt; F: Pt; P: Pt; O: Pt; r: number; tA: string; tB: string; lA: Pt; lB: Pt; lM: Pt; lC: Pt; pA: Pt; pB: Pt };
const MAIN: G = { A: [246, 411], B: [382, 176], C: [858, 176], M: [484, 117], F: [484, 176], P: [586, 176], O: [620, 470], r: 379, tA: '8', tB: '14', lA: [200, 420], lB: [345, 150], lM: [472, 78], lC: [905, 170], pA: [252, 257], pB: [640, 215] };
// Before the pause: angle 120 and MA = MC are kept, but MB is drawn too long to measure (verify.py section 8).
const OFF: G = { A: [250, 388], B: [364, 191], C: [876, 191], M: [506, 109], F: [506, 191], P: [648, 191], O: [620, 470], r: 379, tA: '8', tB: '14', lA: [204, 397], lB: [326, 165], lM: [494, 70], lC: [922, 185], pA: [245, 253], pB: [586, 232] };
const VAR: G = { A: [345, 635], B: [345, 305], C: [895, 305], M: [455, 195], F: [455, 305], P: [565, 305], O: [620, 470], r: 321, tA: '6', tB: '10', lA: [300, 650], lB: [305, 282], lM: [435, 155], lC: [942, 300], pA: [262, 470], pB: [700, 350] };
// zoom inset for triangle MBP (80 px per unit)
const IB: Pt = [380, 680];
const IP: Pt = [860, 680];
const IM: Pt = [620, 541];
const IF: Pt = [620, 680];

const GREEN = K.primary; // chord AB
const VIO = K.violet; // chord BC
const RED = K.red;
const OK = K.green;
const AMB = K.amber;
const BLU = K.blue;
const GREY = '#9aa1b2';

const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

// ---------- drawing helpers (inside <Stage>) ----------
/** The solution scenes shrink the figure so M and its label clear the long chapter pill; text keeps its size. */
const TextScale = createContext(1);
const SOL_SCALE = 0.905;
const SolFig: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <TextScale.Provider value={1 / SOL_SCALE}>
    <g transform={`translate(58.9 69.7) scale(${SOL_SCALE})`}>{children}</g>
  </TextScale.Provider>
);

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; cap?: 'round' | 'butt' }> = ({ a, b, color, w = 10, o = 1, dash, cap = 'round' }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap={cap} opacity={o} strokeDasharray={dash} />;

const Poly: React.FC<{ pts: Pt[]; fill: string; o?: number }> = ({ pts, fill, o = 1 }) =>
  o <= 0 ? null : <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} opacity={o} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = K.ink, size = 48, o = 1 }) => {
  const k = useContext(TextScale);
  return o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size * k} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={K.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );
};

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);
const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 34 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />);

/** n equal tick marks across the middle of segment pq. */
const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  const [mx, my] = mid(p, q);
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c = (i - (n - 1) / 2) * 15;
        const cx = mx + ux * c;
        const cy = my + uy * c;
        return <line key={i} x1={cx - uy * 17} y1={cy + ux * 17} x2={cx + uy * 17} y2={cy - ux * 17} />;
      })}
    </g>
  );
};

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 22 }) => {
  if (o <= 0) return null;
  const n = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward);
  const d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={K.ink} strokeWidth={5} opacity={o} />;
};

/** Clockwise (on screen) arc of the circle from p to q; `prog` draws it. */
const arcD = (g: G, p: Pt, q: Pt) => {
  const a = Math.atan2(p[1] - g.O[1], p[0] - g.O[0]);
  const b = Math.atan2(q[1] - g.O[1], q[0] - g.O[0]);
  let d = b - a;
  while (d < 0) d += Math.PI * 2;
  return `M ${p[0]} ${p[1]} A ${g.r} ${g.r} 0 ${d > Math.PI ? 1 : 0} 1 ${q[0]} ${q[1]}`;
};
const Arc: React.FC<{ g: G; p: Pt; q: Pt; color: string; w?: number; prog: number; o?: number }> = ({ g, p, q, color, w = 14, prog, o = 1 }) =>
  prog <= 0 || o <= 0 ? null : <path d={arcD(g, p, q)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog} opacity={o} />;

/** Angle wedge at vertex v between directions to p1 and p2. */
const bis = (v: Pt, p1: Pt, p2: Pt, d: number): Pt => {
  const n = (p: Pt): Pt => {
    const l = Math.hypot(p[0] - v[0], p[1] - v[1]);
    return [(p[0] - v[0]) / l, (p[1] - v[1]) / l];
  };
  const a = n(p1), b = n(p2);
  const s: Pt = [a[0] + b[0], a[1] + b[1]];
  const l = Math.hypot(s[0], s[1]);
  return [v[0] + (s[0] / l) * d, v[1] + (s[1] / l) * d];
};

const Wedge: React.FC<{ v: Pt; p1: Pt; p2: Pt; r?: number; color: string; o: number; label?: string; lab?: Pt; fillOp?: number }> = ({ v, p1, p2, r = 150, color, o, label, lab, fillOp = 0 }) => {
  if (o <= 0) return null;
  const u = (p: Pt): Pt => {
    const l = Math.hypot(p[0] - v[0], p[1] - v[1]);
    return [(p[0] - v[0]) / l, (p[1] - v[1]) / l];
  };
  const u1 = u(p1);
  const u2 = u(p2);
  let d = Math.atan2(u2[1], u2[0]) - Math.atan2(u1[1], u1[0]);
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  const a: Pt = [v[0] + u1[0] * r, v[1] + u1[1] * r];
  const b: Pt = [v[0] + u2[0] * r, v[1] + u2[1] * r];
  return (
    <g opacity={o}>
      {fillOp > 0 && <path d={`M ${v[0]} ${v[1]} L ${a[0]} ${a[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${b[0]} ${b[1]} Z`} fill={color} fillOpacity={fillOp} stroke="none" />}
      <path d={`M ${a[0]} ${a[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${b[0]} ${b[1]}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" />
      {fillOp > 0 && <path d={`M ${a[0]} ${a[1]} L ${v[0]} ${v[1]} L ${b[0]} ${b[1]}`} fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" opacity={0.9} />}
      {label && lab && (
        <>
          <circle cx={lab[0]} cy={lab[1]} r={34} fill="#fff" stroke={color} strokeWidth={6} />
          <Lbl p={lab} text={label} color={color} size={52} />
        </>
      )}
    </g>
  );
};


/** A white label chip for an angle, centred on p. */
const AngPill: React.FC<{ p: Pt; text: string; color?: string; o: number; size?: number }> = ({ p, text, color = K.ink, o, size: base = 48 }) => {
  const size = base * useContext(TextScale);
  if (o <= 0) return null;
  const w = text.length * size * 0.56 + 22;
  const h = size + 16;
  return (
    <g opacity={o}>
      <rect x={p[0] - w / 2} y={p[1] - h / 2} width={w} height={h} rx={h / 2} fill="#fff" stroke={color} strokeWidth={5} />
      <text x={p[0]} y={p[1]} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">
        {text}
      </text>
    </g>
  );
};

type FigOpts = { g?: G; ls?: number; t8?: number; t14?: number; letters?: number; mb?: number; mbColor?: string; mbW?: number; dim?: number; under?: React.ReactNode; children?: React.ReactNode };

/** The circle with chords AB (green), BC (purple), M with chord MB, and labels. Overlays go in `children`. */
const Fig: React.FC<FigOpts> = ({ g = MAIN, ls = 48, t8 = 0, t14 = 0, letters = 1, mb = 1, mbColor = K.ink, mbW, dim = 1, under, children }) => {
  const { A, B, C, M, O, r } = g;
  const big = ls > 48;
  return (
    <g opacity={dim}>
      <circle cx={O[0]} cy={O[1]} r={r} fill={K.card} stroke="#c3c8d6" strokeWidth={big ? 10 : 6} />
      {under}
      <Seg a={A} b={B} color={GREEN} w={big ? 14 : 10} />
      <Seg a={B} b={C} color={VIO} w={big ? 14 : 10} />
      <Seg a={M} b={B} color={mbColor} w={mbW ?? (big ? 16 : 12)} o={mb} />
      <Dot p={M} color={K.ink} r={big ? 14 : 11} />
      <Lbl p={g.lA} text="A" size={ls} o={letters} />
      <Lbl p={g.lB} text="B" size={ls} o={letters} />
      <Lbl p={g.lM} text="M" size={ls} o={letters} />
      <Lbl p={g.lC} text="C" size={ls} o={letters} />
      <Lbl p={g.pA} text={g.tA} color={GREEN} size={ls} o={t8} />
      <Lbl p={g.pB} text={g.tB} color={VIO} size={ls} o={t14} />
      {children}
    </g>
  );
};

/** 120 degrees at B (wedge + chip). */
const B120: React.FC<{ o: number; g?: G; p?: Pt }> = ({ o, g = MAIN, p = [g.B[0] + 106, g.B[1] + 54] }) => (
  <>
    <Wedge v={g.B} p1={g.A} p2={g.C} r={62} color={K.ink} o={o} fillOp={0.18} />
    <AngPill p={p} text="120°" o={o} />
  </>
);

/** MA and MC (amber), single ticks. `draw` grows them out of M. */
const Rays: React.FC<{ g?: G; draw?: number; tick?: number; w?: number }> = ({ g = MAIN, draw = 1, tick = 1, w = 9 }) => (
  <>
    <Seg a={g.M} b={lerp(g.M, g.A, draw)} color={AMB} w={w} o={draw > 0 ? 1 : 0} />
    <Seg a={g.M} b={lerp(g.M, g.C, draw)} color={AMB} w={w} o={draw > 0 ? 1 : 0} />
    <Ticks p={g.M} q={g.A} n={1} color={AMB} o={tick} />
    <Ticks p={g.M} q={g.C} n={1} color={AMB} o={tick} />
  </>
);

/** The zoom inset: triangle MBP (B' P' on the left/right, M' on top, F' the foot). */
const Inset: React.FC<{ o: number; ticks?: number; perp?: number; foot?: number; six?: number; half?: number; a30?: number; a60?: number; a90?: number; hiMF?: number; badSq?: number; a120?: number; link?: number }> = ({
  o, ticks = 0, perp = 0, foot = 0, six = 1, half = 0, a30 = 0, a60 = 0, a90 = 0, hiMF = 0, badSq = 0, a120 = 0, link = 1,
}) => {
  if (o <= 0) return null;
  const g = MAIN;
  return (
    <g opacity={o}>
      <Seg a={g.B} b={IB} color={GREY} w={4} dash="10 10" o={0.55 * link} />
      <Seg a={g.P} b={IP} color={GREY} w={4} dash="10 10" o={0.55 * link} />
      <Lbl p={[470, 500]} text="zoom" color={GREY} size={48} o={link} />
      <Poly pts={[IM, IB, IP]} fill="rgba(60,131,246,0.16)" />
      <Seg a={IB} b={IP} color={VIO} w={12} />
      <Seg a={IM} b={IB} color={BLU} w={12} />
      <Seg a={IM} b={IP} color={BLU} w={12} />
      <Ticks p={IM} q={IB} n={3} color={BLU} o={ticks} />
      <Ticks p={IM} q={IP} n={3} color={BLU} o={ticks} />
      <Seg a={IM} b={lerp(IM, IF, perp)} color={K.ink} w={10} dash="14 10" cap="butt" o={perp > 0 ? 1 : 0} />
      <Seg a={IM} b={IF} color={RED} w={16} o={hiMF} />
      <RightMark at={IF} toward={IM} along={IP} o={foot} s={26} />
      <RightMark at={IM} toward={IB} along={IP} o={badSq} s={40} />
      <Dot p={IB} color={K.ink} r={11} />
      <Dot p={IP} color={K.ink} r={11} />
      <Dot p={IM} color={K.ink} r={11} />
      <Lbl p={[338, 690]} text="B" />
      <Lbl p={[905, 690]} text="P" />
      <Lbl p={[620, 497]} text="M" />
      <Lbl p={[675, 712]} text="F" o={foot} />
      <Lbl p={[620, 742]} text="6" color={VIO} o={six * (1 - half)} />
      <Lbl p={[500, 742]} text="3" color={VIO} o={half} />
      <Lbl p={[740, 742]} text="3" color={VIO} o={half} />
      <AngPill p={[500, 652]} text="30°" color={OK} o={a30} />
      <AngPill p={[588, 584]} text="60°" color={OK} o={a60} />
      <AngPill p={[706, 646]} text="90°" color={K.ink} o={a90} />
      <AngPill p={[620, 610]} text="120°" color={RED} o={a120} />
    </g>
  );
};

// ---------- right-panel helpers ----------
const PX = 1060;

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = PX, size = 56, color = K.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Note: React.FC<{ y: number; start: number; children: React.ReactNode; color?: string; size?: number; x?: number; w?: number; out?: number }> = ({ y, start, children, color = K.ink, size = 48, x = PX, w = 820, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} style={{ ...s, opacity: (s.opacity as number) * o }}>
      {children}
    </Text>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = OK }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: 20, opacity: ease(f, start, 12) }} />;
};

const Title: React.FC<{ children: React.ReactNode; color?: string; y?: number }> = ({ children, color = VIO, y = 120 }) => {
  const f = useCurrentFrame();
  return (
    <Text x={PX} y={y} w={820} size={56} weight={900} color={color} style={fadeUp(f, 4)}>
      {children}
    </Text>
  );
};

/** A soft card (HTML) with a coloured border. */
const Card: React.FC<{ y: number; start: number; color: string; out?: number; children: React.ReactNode }> = ({ y, start, color, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: PX, top: y, width: 820, boxSizing: 'border-box', background: K.card, border: `5px solid ${color}`, borderRadius: 24, padding: '12px 28px', fontSize: 48, fontWeight: 800, lineHeight: 1.3, ...s, opacity: o }}>
      {children}
    </div>
  );
};

const CH = ['\\sqrt3', '2\\sqrt3', '3\\sqrt3', '4\\sqrt3', '2\\sqrt{31}'];
/** The answer-choice row. states: 0 plain, 1 red, 2 green. hi: 0..1 outline per chip. */
const ChoiceRow: React.FC<{ states?: number[]; hi?: number[]; start?: number }> = ({ states = [0, 0, 0, 0, 0], hi = [0, 0, 0, 0, 0], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', width: 820, gap: 8, ...fadeUp(f, start, 10) }}>
      {CH.map((c, i) => {
        const st = states[i] ?? 0;
        return (
          <div key={c} style={{ background: st === 2 ? OK : st === 1 ? RED : K.card, color: st ? '#fff' : K.ink, borderRadius: 18, padding: '6px 10px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 6, border: `5px solid rgba(123,97,255,${hi[i] ?? 0})` }}>
            <span style={{ opacity: 0.6 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={48} color={st ? '#fff' : K.ink} />
          </div>
        );
      })}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const TX = (s: string) => <Tex tex={s} size={50} />;

/** The question card (full question, marks on the spoken parts) with the choice row under it. */
const QuestionCard: React.FC<{ marks?: number[]; hi?: number[]; states?: number[]; choices?: boolean; y?: number }> = ({ marks = [0, 0, 0, 0, 0, 0], hi, states, choices = true, y = 100 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: y, width: 820, display: 'flex', flexDirection: 'column', gap: 20, ...fadeUp(f, 0) }}>
      <div style={{ boxSizing: 'border-box', background: K.card, borderRadius: 32, padding: '22px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        Points {TX('A')}, {TX('B')} and {TX('C')} lie on a circle with <Mark on={marks[0]}>{TX('AB=8')}</Mark>, <Mark on={marks[1]}>{TX('BC=14')}</Mark> and <Mark on={marks[2]}>{TX('\\angle ABC=120^\\circ')}</Mark>. Point {TX('M')} is on the circle with{' '}
        <Mark on={marks[3]}>{TX('MA=MC')}</Mark>, <Mark on={marks[4]}>on the same side of line {TX('AC')} as {TX('B')}</Mark>. What is <Mark on={marks[5]}>{TX('MB')}</Mark>?
      </div>
      {choices && <ChoiceRow hi={hi} states={states} />}
    </div>
  );
};

/** The 5 s countdown, scaled to 0.75: a 345 x 383 box centred on x = cx, starting at y = top. */
const PauseCountdown: React.FC<{ scene: Scene; cx: number; top: number }> = ({ scene, cx, top }) => (
  <div style={{ position: 'absolute', left: cx, top: top + 195, width: 0, height: 0, transform: 'scale(0.75)', transformOrigin: '0 0' }}>
    <Countdown scene={scene} seconds={5} x={0} y={0} tick={TICK} />
  </div>
);

// ---------- scenes ----------
const SideTri = (g: G) => ({ MAB: [g.M, g.A, g.B] as Pt[], MCP: [g.M, g.C, g.P] as Pt[], MBP: [g.M, g.B, g.P] as Pt[], MAC: [g.M, g.A, g.C] as Pt[] });
const OFF_ARC_AC = `${arcD(OFF, OFF.A, OFF.C)} Z`;

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = OFF;
  const [mbF] = sq(scene, 0, 'm b');
  const halfF = wf(scene, 0, 'half');
  const pMB = pulse(f, mbF, mbF + 40);
  const pHalf = pulse(f, halfF, halfF + 60);
  const q = ease(f, wf(scene, 0, 'is'), 10);
  const scale = ease(f, wf(scene, 1, 'not drawn to scale'), 10);
  return (
    <>
      <Stage>
        <Fig g={g} mb={1}>
          <Seg a={g.M} b={g.B} color={RED} w={20} o={pMB} />
          <Seg a={g.A} b={mid(g.A, g.B)} color={AMB} w={20} o={pHalf} />
          <Lbl p={[412, 104]} text="?" color={RED} size={72} o={q} />
        </Fig>
      </Stage>
      <Text x={PX} y={150} w={820} size={120} weight={900} style={fadeUp(f, 6)}>
        <Tex tex={'MB = \\;?'} size={120} />
      </Text>
      <Text x={PX} y={330} w={820} size={56} weight={800} color={K.muted} style={fadeUp(f, 12)}>
        compared with half of <span style={{ color: GREEN }}>AB</span>
      </Text>
      <Pill x={PX} y={470} color={BLU} style={{ ...fadeUp(f, wf(scene, 1, 'not drawn to scale')), fontSize: 52, opacity: scale }}>
        not drawn to scale
      </Pill>
      <Pill x={PX} y={620} color={VIO} style={{ ...fadeUp(f, wf(scene, 0, 'longer')), fontSize: 52 }}>
        longer
      </Pill>
      <Pill x={PX + 270} y={620} color={AMB} style={{ ...fadeUp(f, wf(scene, 0, 'shorter')), fontSize: 52 }}>
        shorter
      </Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = OFF;
  const [pAs, pBs, pCs] = [wf(scene, 1, 'points a', 1), wf(scene, 1, 'a b', 1), wf(scene, 1, 'and c', 1)];
  const eight = wf(scene, 2, 'eight');
  const fourteen = wf(scene, 2, 'fourteen');
  const deg = wf(scene, 2, 'one hundred twenty');
  const raysF = wf(scene, 3, 'with m', 1);
  const equal = wf(scene, 3, 'equal');
  const side = wf(scene, 4, 'same side');
  const mbF = wf(scene, 4, 'm b');
  const marks = [eight, fourteen, deg, equal, side, mbF];
  const hiS = [wf(scene, 5, 'choice a'), wf(scene, 5, 'choice b'), wf(scene, 5, 'choice c'), wf(scene, 6, 'choice d'), wf(scene, 6, 'choice e')];
  const hi = hiS.map((s) => pulse(f, s, s + 52));
  const sh = ease(f, side, 14);
  return (
    <>
      <Stage>
        <Fig g={g} t8={ease(f, eight, 8)} t14={ease(f, fourteen, 8)}>
          <Path_ d={OFF_ARC_AC} fill="rgba(60,131,246,0.14)" o={sh} />
          <Seg a={g.A} b={g.C} color={GREY} w={8} dash="14 10" o={sh} />
          <Ring p={g.A} color={K.ink} o={pulse(f, pAs, pAs + 24)} />
          <Ring p={g.B} color={K.ink} o={pulse(f, pBs, pBs + 24)} />
          <Ring p={g.C} color={K.ink} o={pulse(f, pCs, pCs + 24)} />
          <Seg a={g.A} b={g.B} color={GREEN} w={20} o={pulse(f, eight - 6, eight + 24)} />
          <Seg a={g.B} b={g.C} color={VIO} w={20} o={pulse(f, fourteen - 6, fourteen + 30)} />
          <B120 g={g} o={ease(f, deg, 10)} />
          <Ring p={g.M} color={AMB} o={pulse(f, wf(scene, 3, 'point m', 1), wf(scene, 3, 'point m', 1) + 24)} r={40} />
          <Rays g={g} draw={ease(f, raysF, 22)} tick={ease(f, equal, 8)} />
          <Seg a={g.M} b={g.B} color={K.ink} w={22} o={pulse(f, mbF, mbF + 50)} />
          <Lbl p={[650, 62]} text="MB = ?" color={K.ink} size={56} o={ease(f, mbF + 6, 10)} />
          <Lbl p={[620, 430]} text="not to scale" color={GREY} />
        </Fig>
      </Stage>
      <QuestionCard marks={marks} hi={hi} />
    </>
  );
};

const Path_: React.FC<{ d: string; fill: string; o: number }> = ({ d, fill, o }) => (o <= 0 ? null : <path d={d} fill={fill} opacity={o} />);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = OFF;
  const a = wf(scene, 0, 'from a', 1);
  const b2 = wf(scene, 0, 'b to c', 1);
  const p1 = ease(f, a, 18);
  const p2 = ease(f, b2, 30);
  const bend = pulse(f, wf(scene, 0, 'bends'), wf(scene, 0, 'bends') + 40);
  const eq = wf(scene, 1, 'equally');
  const pMA = pulse(f, eq, eq + 50);
  const mbF = wf(scene, 1, 'm to b', 2);
  return (
    <>
      <Stage>
        <Fig g={g} t8={1} t14={1}>
          <Seg a={g.A} b={lerp(g.A, g.B, p1)} color={GREEN} w={22} o={p1 > 0 ? 0.9 : 0} />
          <Seg a={g.B} b={lerp(g.B, g.C, p2)} color={VIO} w={22} o={p2 > 0 ? 0.9 : 0} />
          <Ring p={g.B} color={K.ink} o={bend} r={42} />
          <B120 g={g} o={1} />
          <Rays g={g} />
          <Seg a={g.M} b={g.A} color={AMB} w={20} o={pMA} />
          <Seg a={g.M} b={g.C} color={AMB} w={20} o={pMA} />
          <Seg a={g.M} b={g.B} color={K.ink} w={22} o={pulse(f, mbF, mbF + 50)} />
          <Lbl p={[620, 640]} text="bent path: 8 + 14" color={K.ink} size={52} o={ease(f, wf(scene, 0, 'its two pieces'), 10)} />
          <Lbl p={[620, 715]} text="MA = MC" color={AMB} size={52} o={ease(f, eq, 10)} />
          <Lbl p={[620, 790]} text="MB = ?" color={K.ink} size={56} o={ease(f, mbF, 10)} />
          <Lbl p={[620, 430]} text="not to scale" color={GREY} />
        </Fig>
      </Stage>
      <QuestionCard marks={[0, 0, 0, 0, 0, 0]} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const g = OFF;
  return (
    <>
      <Stage>
        <Fig g={g} t8={1} t14={1}>
          <B120 g={g} o={1} />
          <Rays g={g} />
          <Lbl p={[620, 430]} text="not to scale" color={GREY} />
        </Fig>
      </Stage>
      <QuestionCard />
      <PauseCountdown scene={scene} cx={620} top={468} />
    </>
  );
};

// ---------- Solution 1 ----------
const Sol1Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const copy = wf(scene, 0, 'copy the short piece');
  const slide = ease(f, copy, 45);
  const ghostO = (f >= copy ? 1 : 0) * (1 - ease(f, at(scene, 1, 0), 10));
  const gA = lerp(g.A, g.P, slide);
  const gB = lerp(g.B, g.C, slide);
  const draw = wf(scene, 1, 'draw');
  const chords = ease(f, draw, 24);
  const solid = ease(f, wf(scene, 1, 'the question'), 12);
  const tick = ease(f, wf(scene, 1, 'equal'), 8);
  const pF = wf(scene, 2, 'point p', 1);
  const eight = wf(scene, 2, 'eight');
  const six = wf(scene, 3, 'six');
  const pO = ease(f, pF, 10);
  const pc = ease(f, eight, 12);
  const bp = ease(f, six, 12);
  return (
    <>
      <Stage>
        <SolFig>
        <Fig g={g} t8={1} t14={1 - ease(f, pF, 8)}>
          <B120 o={1 - ease(f, at(scene, 3, 0), 8)} p={[472, 234]} />
          <Seg a={gA} b={gB} color={GREEN} w={14} o={ghostO * 0.75} />
          <Seg a={g.M} b={lerp(g.M, g.A, chords)} color={GREY} w={8} dash="14 10" o={(1 - solid) * (chords > 0 ? 1 : 0)} />
          <Seg a={g.M} b={lerp(g.M, g.C, chords)} color={GREY} w={8} dash="14 10" o={(1 - solid) * (chords > 0 ? 1 : 0)} />
          <Seg a={g.M} b={g.A} color={AMB} w={9} o={solid} />
          <Seg a={g.M} b={g.C} color={AMB} w={9} o={solid} />
          <Ticks p={g.M} q={g.A} n={1} color={AMB} o={tick} />
          <Ticks p={g.M} q={g.C} n={1} color={AMB} o={tick} />
          <Seg a={g.P} b={g.C} color={GREEN} w={18} o={pc} />
          <Seg a={g.B} b={g.P} color={VIO} w={18} o={bp} />
          <Dot p={g.P} color={K.ink} r={11} o={pO} />
          <Lbl p={[g.P[0], g.P[1] + 46]} text="P" o={pO} />
          <Lbl p={[722, 224]} text="8" color={GREEN} o={pc} />
          <Lbl p={[484, 224]} text="6" color={VIO} o={bp} />
          <Lbl p={[620, 520]} text="now drawn to scale" color={GREY} o={ease(f, 6, 10)} />
        </Fig>
        </SolFig>
      </Stage>
      <Title>Copy the short piece</Title>
      <Eq y={260} start={wf(scene, 1, 'equal')} tex={'MA = MC'} />
      <Eq y={380} start={eight} tex={'CP = AB = 8'} />
      <Eq y={500} start={wf(scene, 3, 'fourteen')} tex={'BP = 14 - 8 = 6'} />
    </>
  );
};

const Sol1Congruent: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const t = SideTri(g);
  const [mab, mcp] = [wf(scene, 0, 'm a b'), wf(scene, 0, 'm c p')];
  const fillA = ease(f, mab, 16);
  const fillC = ease(f, mcp, 16);
  const tk1 = ease(f, wf(scene, 1, 'equals'), 8);
  const eqAB = wf(scene, 1, 'a b equals');
  const tk2 = ease(f, eqAB, 8);
  const wA = wf(scene, 2, 'm a b');
  const wC = wf(scene, 2, 'm c p');
  const wq = ease(f, wA, 10);
  const arcF = wf(scene, 3, 'arc m b');
  const hl = ease(f, arcF, 30);
  const same = ease(f, wf(scene, 4, 'equal'), 12);
  const cong = wf(scene, 5, 'congruent');
  const flash = pulse(f, cong - 20, cong + 40);
  return (
    <>
      <Stage>
        <SolFig>
        <Fig
          g={g}
          t8={1}
          t14={0}
          under={
            <>
              <Poly pts={t.MAB} fill="rgba(12,194,129,0.30)" o={fillA} />
              <Poly pts={t.MCP} fill="rgba(123,97,255,0.22)" o={fillC} />
              <Poly pts={t.MAB} fill="rgba(245,159,10,0.35)" o={flash} />
              <Poly pts={t.MCP} fill="rgba(245,159,10,0.35)" o={flash} />
            </>
          }
        >
          <Seg a={g.M} b={g.A} color={AMB} w={9} />
          <Seg a={g.M} b={g.C} color={AMB} w={9} />
          <Seg a={g.M} b={g.P} color={GREY} w={7} dash="12 9" o={fillC} />
          <Seg a={g.P} b={g.C} color={GREEN} w={14} />
          <Seg a={g.B} b={g.P} color={VIO} w={12} />
          <Dot p={g.P} color={K.ink} r={11} />
          <Lbl p={[g.P[0], g.P[1] + 46]} text="P" />
          <Lbl p={[722, 224]} text="8" color={GREEN} />
          <Lbl p={[484, 224]} text="6" color={VIO} />
          <Ticks p={g.M} q={g.A} n={1} color={AMB} o={tk1} />
          <Ticks p={g.M} q={g.C} n={1} color={AMB} o={tk1} />
          <Ticks p={g.A} q={g.B} n={2} color={GREEN} o={tk2} />
          <Ticks p={g.P} q={g.C} n={2} color={GREEN} o={tk2} />
          <Arc g={g} p={g.B} q={g.M} color={AMB} w={22} prog={hl} />
          <Wedge v={g.A} p1={g.M} p2={g.B} r={250} color={RED} o={wq * (1 - same) * (f >= wA ? 1 : 0)} fillOp={0.35} label="?" lab={bis(g.A, g.M, g.B, 200)} />
          <Wedge v={g.C} p1={g.M} p2={g.P} r={250} color={RED} o={ease(f, wC, 10) * (1 - same)} fillOp={0.35} label="?" lab={bis(g.C, g.M, g.P, 200)} />
          <Wedge v={g.A} p1={g.M} p2={g.B} r={250} color={AMB} o={same} fillOp={0.4} />
          <Wedge v={g.C} p1={g.M} p2={g.P} r={250} color={AMB} o={same} fillOp={0.4} />
        </Fig>
        </SolFig>
      </Stage>
      <Eq y={130} start={wf(scene, 1, 'equals')} tex={'MA = MC'} />
      <Eq y={235} start={eqAB} tex={'AB = CP = 8'} />
      <Eq y={360} start={wf(scene, 4, 'equal')} tex={'\\angle MAB = \\angle MCP'} />
      <Eq y={480} start={cong} tex={'\\triangle MAB \\cong \\triangle MCP'} size={60} color={OK} />
      <Pill x={PX} y={610} color={VIO} style={{ ...fadeUp(f, wf(scene, 5, 'two sides')), fontSize: 52 }}>
        SAS
      </Pill>
      <Note y={700} start={wf(scene, 3, 'both angles')} out={wf(scene, 4, 'angles')} color={AMB}>
        both angles cut off arc MB
      </Note>
    </>
  );
};

const Sol1Angle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const t = SideTri(g);
  const open = ease(f, 0, 14);
  const mbmp = wf(scene, 0, 'm b equals m p');
  const lower = wf(scene, 1, 'cuts off');
  const abcF = wf(scene, 1, 'angle a b c');
  const degF = wf(scene, 1, 'one hundred twenty');
  const acF = wf(scene, 2, 'triangle m a c');
  const sixty = wf(scene, 2, 'sixty');
  const [th1] = sq(scene, 3, 'thirty');
  const [, th2] = sq(scene, 3, 'thirty thirty');
  const arcMC = wf(scene, 4, 'arc m c');
  const th4 = wf(scene, 4, 'thirty');
  const soThat = wf(scene, 4, 'so that');
  const acO = ease(f, acF, 14) * (1 - ease(f, soThat, 10));
  const arc1 = ease(f, lower, 40) * (1 - ease(f, acF, 14));
  const arc2 = ease(f, arcMC, 30) * (1 - ease(f, soThat + 30, 14));
  const pill120 = ease(f, abcF, 8) * (1 - ease(f, acF, 10));
  return (
    <>
      <Stage>
        <SolFig>
        <Fig
          g={g}
          t8={1}
          t14={0}
          under={
            <>
              <Poly pts={t.MAC} fill="rgba(245,159,10,0.22)" o={acO} />
              <Poly pts={t.MBP} fill="rgba(60,131,246,0.30)" o={open} />
            </>
          }
        >
          <Seg a={g.M} b={g.A} color={AMB} w={8} o={0.6} />
          <Seg a={g.M} b={g.C} color={AMB} w={8} o={0.6} />
          <Seg a={g.M} b={g.P} color={BLU} w={9} o={open} />
          <Seg a={g.B} b={g.P} color={VIO} w={12} />
          <Ticks p={g.M} q={g.B} n={3} color={BLU} o={ease(f, mbmp, 8)} />
          <Ticks p={g.M} q={g.P} n={3} color={BLU} o={ease(f, mbmp + 20, 8)} />
          <Dot p={g.P} color={K.ink} r={11} />
          <Arc g={g} p={g.C} q={g.A} color={AMB} w={22} prog={arc1} />
          <Arc g={g} p={g.M} q={g.C} color={BLU} w={22} prog={arc2} />
          <Seg a={g.A} b={g.C} color={K.ink} w={9} o={acO} />
          <B120 o={pill120} p={[452, 234]} />
          <Wedge v={g.M} p1={g.A} p2={g.C} r={70} color={K.ink} o={ease(f, degF, 8) * (1 - ease(f, soThat, 10))} fillOp={0.18} />
          <AngPill p={[593, 220]} text="120°" o={ease(f, degF, 8) * (1 - ease(f, soThat, 10))} />
          <AngPill p={[420, 300]} text="30°" color={OK} o={ease(f, th2, 8) * (1 - ease(f, soThat, 10))} />
          <AngPill p={[735, 208]} text="30°" color={OK} o={ease(f, th1, 8) * (1 - ease(f, soThat, 10))} />
        </Fig>
        <Inset o={open} ticks={ease(f, mbmp, 8)} a30={ease(f, th4, 8)} a120={0} />
        </SolFig>
      </Stage>
      <Eq y={130} start={mbmp} tex={'MB = MP'} />
      <Eq y={240} start={degF} tex={'\\angle AMC = \\angle ABC = 120^\\circ'} />
      <Eq y={350} start={sixty} tex={'180^\\circ - 120^\\circ = 60^\\circ'} />
      <Eq y={460} start={th1} tex={'60^\\circ \\div 2 = 30^\\circ'} />
      <Eq y={570} start={soThat} tex={'\\angle MBC = \\angle MAC = 30^\\circ'} color={OK} />
    </>
  );
};

const Sol1Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const t = SideTri(g);
  const perpF = wf(scene, 0, 'perpendicular');
  const footF = wf(scene, 1, 'foot f', 1);
  const threeF = wf(scene, 1, 'which is three', 2);
  const thirty = wf(scene, 2, 'thirty');
  const sixty = wf(scene, 2, 'sixty');
  const ninety = wf(scene, 2, 'ninety');
  const rootF = wf(scene, 3, 'root three times');
  const overF = wf(scene, 3, 'three over root three');
  const twoRoot = wf(scene, 4, 'two root three');
  const chB = wf(scene, 4, 'choice b');
  const about = wf(scene, 5, 'about');
  const shorter = wf(scene, 5, 'shorter');
  const l5 = ease(f, about, 10);
  const rowOut = at(scene, 5, 0);
  const mfPulse = ease(f, perpF, 10);
  return (
    <>
      <Stage>
        <SolFig>
        <Fig g={g} t8={1} t14={0} under={<Poly pts={t.MBP} fill="rgba(60,131,246,0.30)" />}>
          <Seg a={g.M} b={g.A} color={AMB} w={8} o={0.35} />
          <Seg a={g.M} b={g.C} color={AMB} w={8} o={0.35} />
          <Seg a={g.M} b={g.P} color={BLU} w={9} />
          <Seg a={g.B} b={g.P} color={VIO} w={12} />
          <Seg a={g.M} b={g.F} color={K.ink} w={8} dash="8 6" cap="butt" o={mfPulse} />
          <Seg a={g.M} b={g.B} color={BLU} w={12} />
          <Ticks p={g.M} q={g.B} n={3} color={BLU} o={1} />
          <Ticks p={g.M} q={g.P} n={3} color={BLU} o={1} />
          <Dot p={g.P} color={K.ink} r={11} />
          <Seg a={g.A} b={mid(g.A, g.B)} color={AMB} w={22} o={pulse(f, shorter - 10, shorter + 60)} />
          <Seg a={g.M} b={g.B} color={RED} w={22} o={pulse(f, shorter - 10, shorter + 60)} />
        </Fig>
        <Inset o={1} ticks={1} perp={ease(f, perpF, 30)} foot={ease(f, footF, 10)} half={ease(f, threeF, 10)} a30={1} a60={ease(f, sixty, 8)} a90={ease(f, ninety, 8)} />
        </SolFig>
      </Stage>
      <div style={{ opacity: 1 - ease(f, rowOut, 10) }}>
        <Note y={130} start={perpF} size={48} color={BLU} out={footF}>
          two equal sides: the perpendicular halves the base
        </Note>
        <Eq y={130} start={threeF} tex={'BF = 6 \\div 2 = 3'} />
        <Eq y={235} start={rootF} tex={'BF = \\sqrt3 \\cdot MF'} />
        <Eq y={340} start={overF} tex={'MF = \\dfrac{3}{\\sqrt3} = \\sqrt3'} />
      </div>
      <Eq y={540} start={twoRoot} tex={'MB = 2 \\cdot MF = 2\\sqrt3'} size={64} color={OK} x={PX + 20} />
      <Boxed x={PX} y={524} w={780} h={104} start={twoRoot + 4} />
      <div style={{ position: 'absolute', left: PX, top: 650, ...fadeUp(f, chB) }}>
        <ChoiceRow states={[0, 2, 0, 0, 0]} />
      </div>
      <Chime start={lineEnd(scene, 4)} />
      <Eq y={330} start={about} tex={'2\\sqrt3 \\approx 3.46 < 4'} />
      <div style={{ position: 'absolute', left: PX, top: 140, opacity: l5 }}>
        <div style={{ width: 320, height: 60, background: AMB, borderRadius: 14, color: '#fff', fontSize: 48, fontWeight: 900, padding: '0 16px', display: 'flex', alignItems: 'center' }}>half of AB</div>
        <div style={{ width: 277, height: 60, background: RED, borderRadius: 14, color: '#fff', fontSize: 48, fontWeight: 900, padding: '0 16px', display: 'flex', alignItems: 'center', marginTop: 16 }}>MB</div>
      </div>
      <Pill x={PX + 540} y={325} color={OK} style={{ ...fadeUp(f, shorter), fontSize: 52 }}>
        shorter
      </Pill>
    </>
  );
};

/** Several maths parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqParts: React.FC<{ y: number; parts: [string, number][]; size?: number; out?: number; x?: number }> = ({ y, parts, size = 56, out, x = PX }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (f < parts[0][1] || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: o }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={K.ink} />
        </span>
      ))}
    </div>
  );
};

// ---------- Solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const t = SideTri(g);
  const [pa, pb, pm, pc] = sq(scene, 0, 'a b m c', 'order is');
  const quad = wf(scene, 1, 'four sided');
  const rule = wf(scene, 2, 'multiply');
  const xF = wf(scene, 3, 'x');
  const diag = wf(scene, 3, 'm a and b c');
  const fourteen = wf(scene, 3, 'fourteen');
  const abF = wf(scene, 4, 'a b');
  const mcF = wf(scene, 4, 'm c');
  const eight = wf(scene, 4, 'eight');
  const mbF = wf(scene, 5, 'm b');
  const acF = wf(scene, 5, 'triangle m a c');
  const [th1] = sq(scene, 5, 'thirty');
  const th2 = wf(scene, 5, 'thirty', 0, 1);
  const deg = wf(scene, 5, 'one hundred twenty');
  const cutF = wf(scene, 6, 'cut it');
  const halfF = wf(scene, 6, 'x root three over two');
  const soAC = wf(scene, 6, 'so a c');
  const l7 = wf(scene, 7, 'fourteen');
  const eq7 = sq(scene, 7, 'equals eight plus', 'fourteen x');
  const l8 = wf(scene, 8, 'divide');
  const six8 = wf(scene, 8, 'six');
  const so8 = wf(scene, 8, 'so m b');
  const two8 = wf(scene, 8, 'two root three');
  const l9 = wf(scene, 9, 'when');
  const H: Pt = [551.8, 293.6];
  const acO = ease(f, acF, 14);
  const quadO = ease(f, quad, 14);
  const ringO = (s: number) => pulse(f, s, s + 22);
  const dg = pulse(f, diag, diag + 70);
  const ab = pulse(f, abF, abF + 50);
  const mb = pulse(f, mbF, mbF + 50);
  return (
    <>
      <Stage>
        <SolFig>
        <Fig g={g} t8={1} t14={1 - acO}>
          <Poly pts={[g.A, g.B, g.M, g.C]} fill="rgba(60,131,246,0.14)" o={quadO} />
          <Seg a={g.A} b={g.B} color={BLU} w={12} o={quadO} />
          <Seg a={g.B} b={g.M} color={BLU} w={12} o={quadO} />
          <Seg a={g.M} b={g.C} color={BLU} w={12} o={quadO} />
          <Seg a={g.C} b={g.A} color={BLU} w={12} o={quadO} />
          <Ring p={g.A} color={K.ink} o={ringO(pa)} />
          <Ring p={g.B} color={K.ink} o={ringO(pb)} />
          <Ring p={g.M} color={K.ink} o={ringO(pm)} />
          <Ring p={g.C} color={K.ink} o={ringO(pc)} />
          <Rays g={g} tick={0} />
          <Lbl p={[404, 250]} text="x" color={AMB} size={56} o={ease(f, xF, 8)} />
          <Lbl p={[671, 104]} text="x" color={AMB} size={56} o={ease(f, xF + 8, 8)} />
          <Seg a={g.M} b={g.A} color={RED} w={20} o={dg} />
          <Seg a={g.B} b={g.C} color={RED} w={20} o={dg} />
          <Seg a={g.A} b={g.B} color={RED} w={20} o={ab} />
          <Seg a={g.M} b={g.C} color={RED} w={20} o={pulse(f, mcF, mcF + 50)} />
          <Seg a={g.M} b={g.B} color={RED} w={22} o={mb} />
          <Poly pts={t.MAC} fill="rgba(245,159,10,0.18)" o={acO} />
          <Seg a={g.A} b={g.C} color={K.ink} w={9} o={acO} />
          <Seg a={g.M} b={lerp(g.M, H, ease(f, cutF, 20))} color={K.ink} w={8} dash="12 9" cap="butt" o={ease(f, cutF, 6)} />
          <AngPill p={[410, 320]} text="30°" color={OK} o={ease(f, th1, 8)} />
          <AngPill p={[646, 214]} text="30°" color={OK} o={ease(f, th2, 8)} />
          <AngPill p={[516, 214]} text="120°" o={ease(f, deg, 8)} />
        </Fig>
        </SolFig>
      </Stage>
      <Card y={120} start={rule} color={VIO} out={at(scene, 7, 0)}>
        <Tex tex={'AB \\cdot MC + MB \\cdot AC'} size={56} />
        <br />
        <Tex tex={'= MA \\cdot BC'} size={56} />
      </Card>
      <Eq y={360} start={fourteen} tex={'x \\cdot 14 = 14x'} out={at(scene, 7, 0)} />
      <Eq y={450} start={eight} tex={'8 \\cdot x = 8x'} out={at(scene, 7, 0)} />
      <Eq y={540} start={halfF} tex={'\\dfrac{AC}{2} = \\dfrac{x\\sqrt3}{2}'} out={at(scene, 7, 0)} />
      <Eq y={720} start={soAC} tex={'AC = x\\sqrt3'} out={at(scene, 7, 0)} />
      <EqParts y={130} out={undefined} parts={[['14x', l7], ['=', eq7[0]], ['8x', eq7[1]], ['+ \\,MB \\cdot x\\sqrt3', eq7[2]]]} />
      <Eq y={250} start={l8} tex={'14 = 8 + MB \\cdot \\sqrt3'} />
      <Eq y={350} start={six8} tex={'MB \\cdot \\sqrt3 = 6'} />
      <Eq y={468} start={so8} tex={'MB = \\dfrac{6}{\\sqrt3} = 2\\sqrt3'} size={64} color={OK} x={PX + 20} />
      <Boxed x={PX} y={446} w={740} h={212} start={two8} />
      <Chime start={lineEnd(scene, 8)} />
      <Card y={676} start={l9} color={AMB}>
        four points on a circle + two equal lengths
      </Card>
    </>
  );
};

// ---------- Traps ----------
const TrapCard: React.FC<{ start: number; out?: number; letter: string; tex: string; strike?: boolean; tex2?: string; start2?: number; note?: React.ReactNode }> = ({ start, out, letter, tex, strike, tex2, start2 = 0, note }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: PX, top: 110, width: 820, boxSizing: 'border-box', background: K.card, border: `6px solid ${RED}`, borderRadius: 28, padding: '18px 36px', boxShadow: '0 8px 30px rgba(239,67,67,0.15)', ...s, opacity: o }}>
      <div style={{ fontSize: 48, fontWeight: 900, color: RED, marginBottom: 4 }}>Choice {letter}</div>
      <div style={{ position: 'relative', display: 'inline-block' }}>
        <Tex tex={tex} size={64} color={RED} />
        {strike && <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 8, background: K.ink, borderRadius: 4, opacity: 0.85 }} />}
      </div>
      {note && <div style={{ fontSize: 48, fontWeight: 800, color: K.ink, marginTop: 8, lineHeight: 1.25 }}>{note}</div>}
      {tex2 && (
        <div style={{ opacity: ease(f, start2, 10), marginTop: 8 }}>
          <Tex tex={tex2} size={64} color={OK} />
        </div>
      )}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const [l1, l2, l3] = [at(scene, 1, 0), at(scene, 2, 0), at(scene, 3, 0)];
  const mf = wf(scene, 0, 'm f');
  const ra = wf(scene, 1, 'right angle');
  const deg = wf(scene, 1, 'one hundred twenty');
  const six = wf(scene, 2, 'uses six');
  const belongs = wf(scene, 2, 'belongs');
  const mc = wf(scene, 3, 'm c');
  const inset = 1 - ease(f, l3, 10);
  const states = [f >= at(scene, 0, 0) ? 1 : 0, f >= l3 ? 2 : 0, f >= l1 ? 1 : 0, f >= l2 ? 1 : 0, f >= l3 ? 1 : 0];
  return (
    <>
      <Stage>
        <Fig g={{ ...g, pB: [700, 215] }} t8={1} t14={1}>
          <Rays g={g} tick={0} w={7} />
          <Seg a={g.M} b={g.C} color={RED} w={22} o={ease(f, mc, 10)} />
          <Seg a={g.M} b={g.B} color={OK} w={22} o={ease(f, l3 + 20, 10)} />
          <Lbl p={[700, 64]} text="MC" color={RED} size={56} o={ease(f, mc, 10)} />
        </Fig>
        <Inset o={inset} ticks={1} perp={1} foot={1} six={0} half={1} a30={1} a60={1 - ease(f, l1, 8)} hiMF={pulse(f, mf, mf + 80) * (1 - ease(f, l1, 8)) + 0}
          badSq={ease(f, ra, 8) * (1 - ease(f, deg, 8))} a120={ease(f, deg, 8) * (1 - ease(f, l2, 8))} />
        <Seg a={IB} b={IP} color={RED} w={20} o={ease(f, six, 10) * (1 - ease(f, belongs + 30, 10)) * inset} />
      </Stage>
      <TrapCard letter="A" start={at(scene, 0, 0.15)} out={l1} tex={'MF = \\sqrt3'} note={<>the distance from M to line BC, not to B</>} />
      <TrapCard letter="C" start={l1 + 6} out={l2} tex={'\\angle BMP = 90^\\circ'} strike note={<>it gives {TX('6\\sqrt3 \\div 2 = 3\\sqrt3')}</>} tex2={'\\angle BMP = 120^\\circ'} start2={deg} />
      <TrapCard letter="D" start={l2 + 6} out={l3} tex={'BF = 6'} strike note={<>it gives {TX('2 \\cdot 6 \\div \\sqrt3 = 4\\sqrt3')}</>} tex2={'BF = 6 \\div 2 = 3'} start2={belongs} />
      <TrapCard letter="E" start={l3 + 6} tex={'MC = 2\\sqrt{31} \\approx 11.1'} note={<>MC is the long chord. MB is short.</>} />
      <div style={{ position: 'absolute', left: PX, top: 640 }}>
        <ChoiceRow states={states} />
      </div>
    </>
  );
};

// ---------- Variant ----------
const VarQuestion: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: 100, width: 820, boxSizing: 'border-box', background: K.card, borderRadius: 32, padding: '22px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      Now {TX('AB=6')}, {TX('BC=10')} and {TX('\\angle ABC=90^\\circ')}. {TX('MA=MC')}, with {TX('M')} on {TX('B')}'s side of line {TX('AC')}. What is {TX('MB')}?
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VAR;
  const six = wf(scene, 0, 'six');
  const ten = wf(scene, 0, 'ten');
  const ninety = wf(scene, 0, 'ninety');
  const still = wf(scene, 1, 'still');
  const equals = wf(scene, 1, 'equals');
  const mbF = wf(scene, 1, 'm b');
  return (
    <>
      <Stage>
        <Fig g={g} t8={ease(f, six, 8)} t14={ease(f, ten, 8)}>
          <RightMark at={g.B} toward={g.A} along={g.C} o={ease(f, ninety, 8)} s={34} />
          <Rays g={g} draw={ease(f, still, 22)} tick={ease(f, equals, 8)} />
          <Lbl p={[290, 232]} text="MB = ?" color={K.ink} size={56} o={ease(f, mbF, 10)} />
        </Fig>
      </Stage>
      <Title color={K.ink}>Your turn</Title>
      <Eq y={230} start={six} tex={'AB = 6'} size={64} color={GREEN} />
      <Eq y={340} start={ten} tex={'BC = 10'} size={64} color={VIO} />
      <Eq y={450} start={ninety} tex={'\\angle ABC = 90^\\circ'} size={64} />
      <Eq y={570} start={mbF} tex={'MB = \\;?'} size={64} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const g = VAR;
  return (
    <>
      <Stage>
        <Fig g={g} t8={1} t14={1}>
          <RightMark at={g.B} toward={g.A} along={g.C} o={1} s={34} />
          <Rays g={g} />
        </Fig>
      </Stage>
      <VarQuestion />
      <PauseCountdown scene={scene} cx={1470} top={470} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VAR;
  const pF = wf(scene, 0, 'mark p', 1);
  const cpF = wf(scene, 0, 'c p equal', 0);
  const six = wf(scene, 0, 'six');
  const four = wf(scene, 0, 'four');
  const nin = wf(scene, 1, 'ninety');
  const fortyA = wf(scene, 1, 'forty', 0);
  const mac = wf(scene, 1, 'm a c');
  const mbc = wf(scene, 1, 'm b c');
  const fF = wf(scene, 2, 'f cuts');
  const bf = wf(scene, 2, 'b f is two');
  const mf = wf(scene, 2, 'm f is two');
  const fin = wf(scene, 3, 'two root two');
  const p = ease(f, pF, 10);
  const hv = ease(f, fF + 30, 12);
  const sqF = ease(f, fF, 10);
  const acO = ease(f, nin - 10, 12);
  return (
    <>
      <Stage>
        <Fig g={g} t8={1} t14={1 - ease(f, pF, 8)}>
          <RightMark at={g.B} toward={g.A} along={g.C} o={1} s={34} />
          <Rays g={g} />
          <Seg a={g.P} b={g.C} color={GREEN} w={18} o={ease(f, cpF, 12)} />
          <Seg a={g.B} b={g.P} color={VIO} w={18} o={ease(f, four, 12)} />
          <Dot p={g.P} color={K.ink} r={11} o={p} />
          <Lbl p={[g.P[0] + 20, g.P[1] + 55]} text="P" o={p} />
          <Lbl p={[730, 362]} text="6" color={GREEN} o={ease(f, six, 10)} />
          <Lbl p={[455, 362]} text="4" color={VIO} o={ease(f, four, 10) * (1 - hv)} />
          <Lbl p={[376, 380]} text="2" color={VIO} o={hv} />
          <Lbl p={[515, 375]} text="2" color={VIO} o={hv} />
          <Seg a={g.A} b={g.C} color={GREY} w={8} dash="14 10" o={acO} />
          <RightMark at={g.M} toward={g.A} along={g.C} o={ease(f, nin, 8)} s={34} />
          <Wedge v={g.A} p1={g.M} p2={g.C} r={70} color={OK} o={ease(f, mac, 8)} fillOp={0.25} />
          <AngPill p={[442, 508]} text="45°" color={OK} o={ease(f, mac, 8)} />
          <Wedge v={g.B} p1={g.M} p2={g.C} r={56} color={OK} o={ease(f, mbc, 8)} fillOp={0.25} />
          <AngPill p={[322, 206]} text="45°" color={OK} o={ease(f, mbc, 8)} />
          <Seg a={g.M} b={g.F} color={K.ink} w={8} dash="10 8" cap="butt" o={sqF} />
          <RightMark at={g.F} toward={g.M} along={g.C} o={sqF} s={22} />
          <Lbl p={[455, 340]} text="F" o={sqF} />
        </Fig>
      </Stage>
      <Eq y={130} start={cpF} tex={'CP = 6'} />
      <Eq y={235} start={four} tex={'BP = 10 - 6 = 4'} />
      <Eq y={370} start={wf(scene, 1, 'forty')} tex={'90^\\circ \\div 2 = 45^\\circ'} />
      <Eq y={490} start={bf} tex={'BF = 2'} />
      <Eq y={590} start={mf} tex={'MF = 2'} />
      <Eq y={700} start={fin} tex={'MB = 2\\sqrt2'} size={72} color={OK} x={PX + 24} />
      <Boxed x={PX} y={682} w={470} h={112} start={fin + 4} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- Recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const t = SideTri(g);
  const copy = wf(scene, 0, 'copy');
  const tri = ease(f, copy - 20, 16);
  const arcs = ease(f, wf(scene, 1, 'matching arcs'), 14);
  const half = ease(f, wf(scene, 1, 'half the base'), 12);
  const card = (y: number, start: number, color: string, node: React.ReactNode) => (
    <div style={{ position: 'absolute', left: PX, top: y, width: 820, boxSizing: 'border-box', background: K.card, borderLeft: `10px solid ${color}`, borderRadius: 24, padding: '16px 30px', fontSize: 48, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      {node}
    </div>
  );
  return (
    <>
      <Stage>
        <Fig g={g} t8={1} t14={0} under={<><Poly pts={t.MAB} fill="rgba(12,194,129,0.30)" o={tri} /><Poly pts={t.MCP} fill="rgba(123,97,255,0.22)" o={tri} /></>}>
          <Seg a={g.M} b={g.A} color={AMB} w={9} />
          <Seg a={g.M} b={g.C} color={AMB} w={9} />
          <Seg a={g.P} b={g.C} color={GREEN} w={14} o={tri} />
          <Seg a={g.M} b={g.P} color={GREY} w={7} dash="12 9" o={tri} />
          <Dot p={g.P} color={K.ink} r={11} o={tri} />
          <Lbl p={[g.P[0], g.P[1] + 46]} text="P" o={tri} />
          <Wedge v={g.A} p1={g.M} p2={g.B} r={250} color={AMB} o={arcs} fillOp={0.4} />
          <Wedge v={g.C} p1={g.M} p2={g.P} r={250} color={AMB} o={arcs} fillOp={0.4} />
          <Seg a={g.M} b={g.F} color={K.ink} w={8} dash="8 6" cap="butt" o={half} />
          <Lbl p={[433, 224]} text="3" color={VIO} o={half} />
          <Lbl p={[535, 224]} text="3" color={VIO} o={half} />
        </Fig>
      </Stage>
      {card(130, wf(scene, 0, 'is a point'), AMB, <>Equally far from two points? <span style={{ color: VIO }}>Copy</span> a triangle</>)}
      {card(340, wf(scene, 1, 'matching arcs'), GREEN, <>Same arc, equal angles</>)}
      {card(500, wf(scene, 1, 'half the base'), VIO, <>Half the base gives the length</>)}
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-setup': Sol1Setup,
  'sol1-congruent': Sol1Congruent,
  'sol1-angle': Sol1Angle,
  'sol1-finish': Sol1Finish,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the figure and a short hook, no answer, no P / F / 3.
export const Thumb: React.FC = () => {
  const g = OFF;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How', <span key="s" style={{ color: RED }}>Short?</span>]}>
      <svg viewBox="165 40 880 830" style={{ width: '100%', height: '100%' }}>
        <Fig g={g} ls={68} t8={1} t14={1} mbColor={RED} mbW={24}>
          <B120 g={g} o={1} />
          <Lbl p={[408, 98]} text="?" color={RED} size={120} />
        </Fig>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
