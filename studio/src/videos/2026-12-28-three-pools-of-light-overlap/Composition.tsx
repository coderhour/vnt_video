import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark as HL } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-three-pools-of-light-overlap';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
// ---------- drawing helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; cap?: 'round' | 'butt' }> = ({ a, b, color, w = 8, o = 1, dash, cap = 'round' }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap={cap} opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const TexL: React.FC<{ p: Pt; tex: string; color?: string; size?: number; o?: number }> = ({ p, tex, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <foreignObject x={p[0] - 170} y={p[1] - 110} width={340} height={220} opacity={o} style={{ pointerEvents: 'none' }}>
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', textShadow: `0 0 4px ${C.bg}, 0 0 4px ${C.bg}, 0 0 4px ${C.bg}, 0 0 8px ${C.bg}` }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </foreignObject>
  );

const Tag: React.FC<{ p: Pt; text: string; bg: string; size?: number; rot?: number; o?: number }> = ({ p, text, bg, size = 34, rot = 0, o = 1 }) => {
  if (o <= 0) return null;
  const lines = text.split('\n');
  const w = Math.max(...lines.map((s) => s.length)) * size * 0.56 + 36;
  const h = lines.length * size * 1.15 + 18;
  return (
    <g transform={`translate(${p[0]} ${p[1]}) rotate(${rot})`} opacity={o}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={bg} />
      {lines.map((s, i) => (
        <text key={i} x={0} y={(i - (lines.length - 1) / 2) * size * 1.15} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{s}</text>
      ))}
    </g>
  );
};

const Poly: React.FC<{ pts: Pt[]; fill: string; o: number; stroke?: string; sw?: number; dash?: string; so?: number }> = ({ pts, fill, o, stroke, sw = 6, dash, so }) =>
  o <= 0 && !so ? null : (
    <path d={`M ${pts.map((p) => `${p[0]} ${p[1]}`).join(' L ')} Z`} fill={fill} fillOpacity={o} stroke={stroke ?? 'none'} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} strokeOpacity={so ?? Math.min(1, o * 2.5)} />
  );

const Ring: React.FC<{ p: Pt; t: number; color: string }> = ({ p, t, color }) =>
  t <= 0 || t >= 1 ? null : <circle cx={p[0]} cy={p[1]} r={26 + 36 * t} fill="none" stroke={color} strokeWidth={8} opacity={1 - t} />;

const win = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws if the phrase isn't there. */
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
// ---------- panel helpers ----------
/** KaTeX row; `post` (the result) fades in at frame `tp`, in the same place (phantom trick), so a result shows only once it is spoken. */
const Rs: React.FC<{ tex: string; post?: string; tp?: number; size: number; color: string }> = ({ tex, post, tp = 0, size, color }) => {
  const f = useCurrentFrame();
  if (!post) return <Tex tex={tex} size={size} color={color} />;
  const s = fadeUp(f, tp);
  return (
    <div style={{ position: 'relative' }}>
      <Tex tex={`${tex}\\phantom{${post}}`} size={size} color={color} />
      <div style={{ position: 'absolute', left: 0, top: 0, ...s }}>
        <Tex tex={`\\phantom{${tex}}${post}`} size={size} color={color} />
      </div>
    </div>
  );
};
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; post?: string; tp?: number }> = ({ y, tex, start, x = 920, size = 56, color = C.ink, out, post, tp }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Rs tex={tex} post={post} tp={tp} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 920, y, w = 940, start, out, border, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color, out, children, size = 48 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

/** A red-outlined chip with a strike line that grows from `strike`. */
const StrikeChip: React.FC<{ x: number; y: number; start: number; strike: number; children: React.ReactNode; size?: number; color?: string }> = ({ x, y, start, strike, children, size = 90, color = C.red }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const p = ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, border: `7px solid ${color}`, background: C.card, color, borderRadius: 28, padding: '6px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s }}>
      {children}<span style={{ opacity: p, marginLeft: 16 }}>✗</span>
    </div>
  );
};

const T = (s: string, size = 44) => <Tex tex={s} size={size} />;
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- geometry (screen px, y down; 240 px per unit, see brief.md) ----------
const GRN = '#0cc281', PUR = '#7b61ff', BLU = '#3c83f6', ORG = '#f97316', YEL = '#fbbf24';
const R = 240;
const PA: Pt = [320, 578], PB: Pt = [560, 578], PC: Pt = [440, 370.1];
const OB: Pt = [440, 785.8], OR: Pt = [680, 370.1], OL: Pt = [200, 370.1];
const CEN: Pt = [440, 508.7]; // centroid of ABC
const poly = (...p: Pt[]) => `M${p.map((q) => q.join(' ')).join(' L')} Z`;
const rot = (k: number) => `rotate(${-120 * k} ${CEN[0]} ${CEN[1]})`; // A -> B -> C
const CIRCS: [Pt, string][] = [[PA, GRN], [PB, PUR], [PC, BLU]];
const UNION = `M200 370.1 A${R} ${R} 0 0 0 440 785.8 A${R} ${R} 0 0 0 680 370.1 A${R} ${R} 0 0 0 200 370.1 Z`;
const MID = `M320 578 A${R} ${R} 0 0 0 560 578 A${R} ${R} 0 0 0 440 370.1 A${R} ${R} 0 0 0 320 578 Z`;
const LENS = `M440 370.1 A${R} ${R} 0 0 1 440 785.8 A${R} ${R} 0 0 1 440 370.1 Z`; // lens AB
const SLICE_MID = [
  `M320 578 L560 578 A${R} ${R} 0 0 0 440 370.1 Z`, // A, 0..60
  `M560 578 L440 370.1 A${R} ${R} 0 0 0 320 578 Z`, // B, 120..180
  `M440 370.1 L320 578 A${R} ${R} 0 0 0 560 578 Z`, // C, 240..300
];
const SL_A120 = `M320 578 L440 785.8 A${R} ${R} 0 0 0 440 370.1 Z`;
const SL_B120 = `M560 578 L440 370.1 A${R} ${R} 0 0 0 440 785.8 Z`;
const SL_A60 = `M320 578 L440 785.8 A${R} ${R} 0 0 0 560 578 Z`;
const HALF = [
  `M200 370.1 A${R} ${R} 0 0 0 440 785.8 Z`, // A
  `M440 785.8 A${R} ${R} 0 0 0 680 370.1 Z`, // B
  `M680 370.1 A${R} ${R} 0 0 0 200 370.1 Z`, // C
];
const SLIV_A = `M440 785.8 A${R} ${R} 0 0 0 560 578 Z`;
const SLIV_C = `M560 578 A${R} ${R} 0 0 0 680 370.1 Z`;
const BIG = poly(OL, OR, OB);
const SMALL = poly(PA, PB, PC);

const Fill: React.FC<{ d: string; color?: string; o: number; stroke?: boolean; tf?: string; sw?: number }> = ({ d, color = GRN, o, stroke, tf, sw = 4 }) =>
  o <= 0 ? null : <path d={d} transform={tf} fill={color} fillOpacity={o} stroke={stroke ? color : 'none'} strokeWidth={sw} strokeOpacity={Math.min(1, o * 2.5)} strokeLinejoin="round" />;
const Outline: React.FC<{ d: string; color?: string; p?: number; w?: number; o?: number; tf?: string; dash?: string }> = ({ d, color = C.ink, p = 1, w = 6, o = 1, tf, dash }) =>
  p <= 0 || o <= 0 ? null : <path d={d} transform={tf} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" opacity={o} pathLength={1} strokeDasharray={dash ?? 1} strokeDashoffset={dash ? 0 : 1 - p} />;
const Dot: React.FC<{ p: Pt; o?: number; r?: number; color?: string }> = ({ p, o = 1, r = 11, color = C.ink }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);
const Mark: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; o: number; color?: string }> = ({ v, a, b, r = 50, o, color = C.red }) => {
  if (o <= 0) return null;
  const u = (p: Pt): Pt => { const dx = p[0] - v[0], dy = p[1] - v[1], l = Math.hypot(dx, dy); return [v[0] + (dx / l) * r, v[1] + (dy / l) * r]; };
  const p = u(a), q = u(b);
  const cr = (a[0] - v[0]) * (b[1] - v[1]) - (a[1] - v[1]) * (b[0] - v[0]);
  return <path d={`M${p[0]} ${p[1]} A${r} ${r} 0 0 ${cr > 0 ? 1 : 0} ${q[0]} ${q[1]}`} fill="none" stroke={color} strokeWidth={7} opacity={o} />;
};
const RightAngle: React.FC<{ v: Pt; a: Pt; b: Pt; s?: number; o: number }> = ({ v, a, b, s = 26, o }) => {
  if (o <= 0) return null;
  const n = (p: Pt): Pt => { const dx = p[0] - v[0], dy = p[1] - v[1], l = Math.hypot(dx, dy); return [(dx / l) * s, (dy / l) * s]; };
  const u = n(a), w = n(b);
  return <path d={`M${v[0] + u[0]} ${v[1] + u[1]} L${v[0] + u[0] + w[0]} ${v[1] + u[1] + w[1]} L${v[0] + w[0]} ${v[1] + w[1]}`} fill="none" stroke={C.red} strokeWidth={6} opacity={o} />;
};

type FigP = { cf?: [number, number, number]; co?: [number, number, number]; light?: number; abc?: number; under?: React.ReactNode; children?: React.ReactNode; dark?: boolean };
/** Figure F: three radius-1 circles (outline + optional fill), centres A, B, C. */
const Fig: React.FC<FigP> = ({ cf = [0.06, 0.06, 0.06], co = [1, 1, 1], light = 0, abc = 0, under, children, dark }) => (
  <>
    {light > 0 && <path d={UNION} fill={YEL} fillOpacity={0.4 * light} />}
    {CIRCS.map(([p, c], i) => (co[i] > 0 ? <circle key={i} cx={p[0]} cy={p[1]} r={R} fill={c} fillOpacity={cf[i]} stroke={dark ? '#e6c76a' : c} strokeWidth={5} strokeOpacity={co[i]} /> : null))}
    {under}
    {children}
    <Lbl p={[PA[0] - 34, PA[1] + 8]} text="A" size={48} o={abc} />
    <Lbl p={[PB[0] + 34, PB[1] + 8]} text="B" size={48} o={abc} />
    <Lbl p={[PC[0], PC[1] - 38]} text="C" size={48} o={abc} />
  </>
);
const Centers: React.FC<{ o?: number }> = ({ o = 1 }) => <><Dot p={PA} o={o} r={12} /><Dot p={PB} o={o} r={12} /><Dot p={PC} o={o} r={12} /></>;
const TRI_LINE: React.FC<{ p?: number; o?: number; w?: number }> = ({ p = 1, o = 1, w = 7 }) => <Outline d={SMALL} p={p} o={o} w={w} />;

const CHS = ['\\pi+\\dfrac{3\\sqrt3}{2}', '2\\pi', '\\dfrac{3\\pi}{2}+\\sqrt3', '\\dfrac{5\\pi}{2}', '3\\pi'];
/** Five plain choice chips: A–C left column, D–E right column. Row heights fit the tall fractions (A, C, D). */
const ROW_H = [150, 76, 138];
const Choices: React.FC<{ y: number; starts: number[] }> = ({ y, starts }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHS.map((c, i) => {
        const r = i % 3;
        const top = y + ROW_H.slice(0, r).reduce((p, q) => p + q + 6, 0);
        return (
          <div key={i} style={{ ...fadeUp(f, starts[i], 10), position: 'absolute', left: i < 3 ? 880 : 1400, top, minWidth: 440, height: ROW_H[r], boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 18, background: C.card, borderRadius: 18, padding: '2px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <span style={{ position: 'relative', top: [-4, 0, -2, -4, 0][i] }}><Tex tex={c} size={50} /></span>
          </div>
        );
      })}
    </>
  );
};

/** Short question + the five choices (asked and pause scenes). */
const QBar: React.FC<{ text: string; start?: number }> = ({ text, start = 4 }) => (
  <>
    <Card x={880} y={100} w={1000} start={start} size={48}>{text}</Card>
    <Choices y={290} starts={[start + 6, start + 10, start + 14, start + 18, start + 22]} />
  </>
);
const QSHORT = 'Radius 1, side 1. What is the area inside at least one circle?';

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const glow = [ease(f, 0, 14), ease(f, 8, 14), ease(f, 16, 14)];
  const out = ease(f, c(1, 0.05), 24);
  const q = ease(f, wf(scene, 1, 'lit'), 10);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, background: '#14172b' }} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <g transform="translate(960 450) scale(0.9) translate(-440 -474)">
          {CIRCS.map(([p], i) => <circle key={i} cx={p[0]} cy={p[1]} r={R} fill={YEL} fillOpacity={0.4 * glow[i]} />)}
          <Outline d={UNION} color="#ffe9a8" p={out} w={7} />
          <Lbl p={[CEN[0], CEN[1] + 4]} text="?" size={120} color="#fff" o={q} />
          {CIRCS.map(([p], i) => {
            const lx = p[0], ly = i === 2 ? 20 : 60;
            return <g key={i} opacity={glow[i]}><path d={`M${lx - 22} ${ly} L${lx + 22} ${ly} L${lx + 34} ${ly + 38} L${lx - 34} ${ly + 38} Z`} fill="#cfd3e6" /><circle cx={lx} cy={ly + 44} r={13} fill="#fff" /></g>;
          })}
        </g>
      </svg>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const dots = ease(f, wf(scene, 0, 'centers'), 10);
  const rad = ease(f, wf(scene, 0, 'radius one', 1), 12);
  const t0 = wf(scene, 0, 'equilateral');
  const tr = ease(f, t0, Math.max(10, wf(scene, 0, 'triangle') + 12 - t0));
  const side = ease(f, wf(scene, 1, 'one'), 10);
  const pu = pulse(f, wf(scene, 2, 'at least'), wf(scene, 2, 'circles'));
  return (
    <>
      <Card x={880} y={100} w={1000} start={4} size={48}>
        Three circles of radius 1 have their centers at the corners of an equilateral triangle with side length 1. What is the area of the region that is inside <HL on={wf(scene, 2, 'at least')}>at least one</HL> of the circles?
      </Card>
      <Choices y={468} starts={[40, 52, 64, 76, 88]} />
      <Stage>
        <Fig light={0.0} abc={dots}>
          <Fill d={UNION} color={YEL} o={0.15 * pu} />
          <Outline d={UNION} color={YEL} w={6 + 10 * pu} p={pu} o={pu} />
          <TRI_LINE p={tr} />
          <Seg a={PA} b={[PA[0] - R, PA[1]]} color={C.ink} w={6} o={rad} />
          <Lbl p={[PA[0] - 120, PA[1] - 34]} text="1" size={52} o={rad} />
          <Lbl p={[CEN[0], PB[1] + 44]} text="1" size={52} o={side} />
          <Centers o={dots} />
        </Fig>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fl = ease(f, wf(scene, 0, 'whole'), 14);
  const dotAt = wf(scene, 1, 'counts');
  const dot = ease(f, dotAt, 10);
  return (
    <>
      <QBar text={QSHORT} />
      <Chip x={1360} y={570} start={wf(scene, 0, 'whole')} color={GRN} size={52}>Whole lit area = ?</Chip>
      <Chip x={1360} y={690} start={wf(scene, 1, 'once')} color={PUR} size={48}>count it 1× (not 3×)</Chip>
      <Stage>
        <Fig>
          <Fill d={UNION} color={YEL} o={0.55 * fl} />
          <Dot p={[CEN[0], CEN[1]]} o={dot} r={20} color={C.ink} />
          <Ring p={[CEN[0], CEN[1]]} t={(f - dotAt) / 24} color={C.ink} />
        </Fig>
      </Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QBar text={QSHORT} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.6)', transformOrigin: '1640px 691px' }}>
      <Countdown scene={scene} seconds={5} x={1640} y={691} tick={TICK} />
    </div>
    <Stage>
      <Fig><Fill d={UNION} color={YEL} o={0.25} /><TRI_LINE /><Centers /></Fig>
    </Stage>
  </>
);

const LENSES = [0, 1, 2];
const Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const cf: [number, number, number] = [0.3 * ease(f, wf(scene, 0, 'circle'), 12), 0.3 * ease(f, wf(scene, 0, 'so three'), 12), 0.3 * ease(f, wf(scene, 0, 'add up'), 12)];
  const lt = [wf(scene, 1, 'pair'), wf(scene, 1, 'shares'), wf(scene, 1, 'a lens')];
  const mid0 = wf(scene, 2, 'middle');
  const lensO = (k: number) => 0.55 * ease(f, lt[k], 12) * (1 - ease(f, mid0 - 4, 8));
  const mid = ease(f, mid0, 12);
  const t3 = wf(scene, 2, 'three times');
  const t4 = wf(scene, 2, 'taken');
  const cnt = f < t3 ? '' : f < t4 ? '+3' : f < wf(scene, 2, 'gone') ? '−3' : '0';
  const flash = (k: number) => pulse(f, t4 + 14 * k, t4 + 14 * k + 12);
  return (
    <>
      <Eq y={150} start={wf(scene, 0, 'three pi')} tex={'3\\times\\pi=3\\pi'} />
      <Eq y={280} start={wf(scene, 1, 'three lenses')} color={C.red} tex={'-\\ 3\\ \\text{lenses}'} />
      <Chip x={920} y={410} start={mid0} color={ORG} size={48}>the middle</Chip>
      <Eq y={560} start={wf(scene, 3, 'three pi')} tex={'3\\pi-3\\times\\text{lens}+\\text{middle}'} color={GRN} />
      <Stage>
        <Fig cf={cf}>
          {LENSES.map((k) => <Fill key={k} d={LENS} tf={rot(k)} color={C.red} o={lensO(k)} />)}
          <Fill d={MID} color={ORG} o={0.6 * mid} />
          {LENSES.map((k) => <Outline key={k} d={LENS} tf={rot(k)} color={C.red} w={9} o={flash(k)} />)}
          {cnt && <Lbl p={[CEN[0], CEN[1] + 4]} text={cnt} size={74} color={C.ink} o={mid} />}
        </Fig>
      </Stage>
    </>
  );
};

const TA: Pt = [100, 700], TB: Pt = [620, 700], TC: Pt = [360, 249.7], TF: Pt = [360, 700];
const Tri: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tr = ease(f, 0, 14);
  const alt = ease(f, wf(scene, 0, 'cut'), 14);
  const labH = ease(f, wf(scene, 0, 'one half'), 10);
  const labS = ease(f, wf(scene, 0, 'is one', 1, 0, 1), 10);
  const hh = ease(f, wf(scene, 1, 'root three over two'), 10);
  return (
    <>
      <Eq y={110} start={wf(scene, 1, 'height squared')} size={56} tex={'\\text{height}^2=1^2-\\left(\\dfrac12\\right)^2='} post={'\\dfrac34'} tp={wf(scene, 1, 'three over four')} />
      <Eq y={320} start={wf(scene, 1, 'root three over two')} size={56} tex={'\\text{height}=\\dfrac{\\sqrt3}{2}'} color={GRN} />
      <Eq y={515} start={wf(scene, 2, 'half the height')} size={56} tex={'\\dfrac12\\times1\\times\\dfrac{\\sqrt3}{2}='} post={'\\dfrac{\\sqrt3}{4}'} tp={wf(scene, 2, 'root three')} color={GRN} />
      <Stage>
        <path d={poly(TA, TB, TC)} fill={ORG} fillOpacity={0.12 * tr} />
        <Outline d={poly(TA, TB, TC)} p={tr} w={8} />
        <Seg a={TC} b={lerp(TC, TF, alt)} color={C.ink} w={6} dash="14 9" o={alt > 0 ? 1 : 0} />
        <RightAngle v={TF} a={TA} b={TC} s={30} o={alt} />
        <Lbl p={[230, 750]} text="1/2" size={52} o={labH} color={GRN} />
        <Lbl p={[200, 440]} text="1" size={56} o={labS} color={PUR} />
        <TexL p={[436, 588]} tex={'\\dfrac{\\sqrt3}{2}'} size={56} o={hh} />
      </Stage>
    </>
  );
};

const Lens: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dotsC = ease(f, wf(scene, 0, 'c'), 10);
  const dotsB = ease(f, wf(scene, 0, 'below'), 10);
  const rad = ease(f, wf(scene, 1, 'join'), 16);
  const tri = ease(f, wf(scene, 1, 'two equilateral'), 12);
  const m = ease(f, wf(scene, 2, 'sixty'), 10);
  const mOut = 1 - ease(f, wf(scene, 3, 'the same'), 8);
  const sa = ease(f, wf(scene, 2, 'that slice'), 14);
  const sb = ease(f, wf(scene, 3, 'from b'), 14);
  const dk = ease(f, wf(scene, 4, 'two triangles'), 14);
  const fin = ease(f, wf(scene, 5, 'two pi'), 14);
  const sixty2 = ease(f, wf(scene, 2, 'sixty', 0, 0, 1), 10);
  return (
    <>
      <Eq y={60} start={wf(scene, 2, 'sixty', 0, 0, 1)} tex={'60^\\circ+60^\\circ='} post={'120^\\circ'} tp={wf(scene, 2, 'one hundred twenty')} />
      <Eq y={148} start={wf(scene, 2, 'a third')} tex={'\\dfrac{120}{360}=\\dfrac13\\ \\to\\ '} post={'\\dfrac{\\pi}{3}'} tp={wf(scene, 2, 'pi over three')} color={GRN} />
      <Eq y={300} start={wf(scene, 3, 'add up')} tex={'\\dfrac{\\pi}{3}+\\dfrac{\\pi}{3}='} post={'\\dfrac{2\\pi}{3}'} tp={wf(scene, 3, 'two pi')} color={PUR} />
      <Eq y={458} start={wf(scene, 4, 'take them')} tex={'-\\,2\\times\\dfrac{\\sqrt3}{4}='} post={'-\\dfrac{\\sqrt3}{2}'} tp={wf(scene, 4, 'root three over two')} color={C.red} />
      <Card y={640} start={wf(scene, 5, 'two pi')} w={940} border={GRN} size={48}>
        <Rs tex={'\\text{lens}=\\dfrac{2\\pi}{3}'} post={'-\\dfrac{\\sqrt3}{2}'} tp={wf(scene, 5, 'minus')} size={56} color={C.ink} />
      </Card>
      <Stage>
        <Fig co={[1, 1, 0]} abc={1}>
          <Fill d={SL_A120} color={GRN} o={0.3 * sa} />
          <Fill d={SL_B120} color={PUR} o={0.3 * sb} />
          <Fill d={poly(PA, PB, PC)} color={ORG} o={0.35 * tri} />
          <Fill d={poly(PA, PB, OB)} color={ORG} o={0.35 * tri} />
          <Fill d={poly(PA, PB, PC)} color={C.ink} o={0.25 * dk} />
          <Fill d={poly(PA, PB, OB)} color={C.ink} o={0.25 * dk} />
          <Fill d={LENS} color={YEL} o={0.5 * fin} />
          <Outline d={LENS} color={ORG} w={9} o={fin} />
          {([[PA, PC], [PA, OB], [PB, PC], [PB, OB], [PA, PB]] as [Pt, Pt][]).map(([a, b], i) => (
            <Seg key={i} a={a} b={lerp(a, b, rad)} color={C.ink} w={6} o={rad > 0 ? 1 : 0} />
          ))}
          <Mark v={PA} a={PC} b={PB} o={m * mOut} />
          <Mark v={PA} a={PB} b={OB} o={sixty2 * mOut} />
          <Lbl p={[PA[0] + 90, PA[1] - 76]} text="60°" size={48} color={C.red} o={m * mOut} />
          <Lbl p={[PA[0] + 90, PA[1] + 92]} text="60°" size={48} color={C.red} o={sixty2 * mOut} />
          <Tag p={[CEN[0] - 70, PA[1] - 70]} text="2×" bg={C.ink} size={48} o={dk} />
          <Dot p={PC} o={dotsC} r={14} color={C.red} /><Dot p={OB} o={dotsB} r={14} color={C.red} />
          <Dot p={PA} o={1} r={12} /><Dot p={PB} o={1} r={12} />
        </Fig>
      </Stage>
    </>
  );
};

const Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cols = [GRN, PUR, BLU];
  const st = [wf(scene, 0, 'draw'), wf(scene, 0, 'sixty'), wf(scene, 0, 'each corner')];
  const sw = (k: number) => ease(f, st[k], 16);
  const pivots = [PA, PB, PC];
  const tri = ease(f, wf(scene, 2, 'triangle'), 12);
  const fin = ease(f, wf(scene, 3, 'middle'), 14);
  return (
    <>
      <Eq y={100} start={wf(scene, 0, 'sixth')} tex={'\\dfrac{60}{360}=\\dfrac16\\ \\to\\ '} post={'\\dfrac{\\pi}{6}\\ \\text{each}'} tp={wf(scene, 0, 'circle')} color={GRN} />
      <Eq y={275} start={wf(scene, 1, 'three slices')} tex={'3\\times\\dfrac{\\pi}{6}='} post={'\\dfrac{\\pi}{2}'} tp={wf(scene, 1, 'pi over two')} />
      <Eq y={450} start={wf(scene, 2, 'take away')} tex={'-\\,2\\times\\dfrac{\\sqrt3}{4}='} post={'-\\dfrac{\\sqrt3}{2}'} tp={wf(scene, 2, 'root three over two')} color={C.red} />
      <Card y={650} start={wf(scene, 3, 'pi over two')} w={940} border={ORG} size={48}>
        <Rs tex={'\\text{middle}=\\dfrac{\\pi}{2}'} post={'-\\dfrac{\\sqrt3}{2}'} tp={wf(scene, 3, 'minus')} size={56} color={C.ink} />
      </Card>
      <Stage>
        <Fig abc={1}>
          {SLICE_MID.map((d, k) => (
            <Fill key={k} d={d} color={cols[k]} o={0.3 * sw(k)} tf={`rotate(${-50 * (1 - sw(k))} ${pivots[k][0]} ${pivots[k][1]})`} />
          ))}
          <Fill d={SMALL} color={C.ink} o={0.3 * tri} />
          <Fill d={MID} color={ORG} o={0.45 * fin} />
          <Outline d={MID} color={ORG} w={9} o={fin} />
          <Tag p={[CEN[0], CEN[1] + 30]} text="3×" bg={C.ink} size={48} o={tri * (1 - fin)} />
          <TRI_LINE o={tri} w={6} />
        </Fig>
      </Stage>
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const fin = ease(f, wf(scene, 3, 'is c', 1), 8);
  const X = 880;
  const o2 = c(2, 0);
  return (
    <>
      <Eq x={X} y={110} start={wf(scene, 0, 'three lenses')} out={o2} size={56} tex={'3\\times\\left(\\dfrac{2\\pi}{3}-\\dfrac{\\sqrt3}{2}\\right)='} post={'2\\pi-\\dfrac{3\\sqrt3}{2}'} tp={wf(scene, 0, 'two pi')} />
      <Eq x={X} y={320} start={wf(scene, 1, 'three pi')} out={o2} size={56} tex={'3\\pi-\\left(2\\pi-\\dfrac{3\\sqrt3}{2}\\right)'} />
      <Eq x={X} y={540} start={wf(scene, 1, 'leaves')} out={o2} size={56} tex={'=\\ \\pi'} post={'+\\dfrac{3\\sqrt3}{2}'} tp={wf(scene, 1, 'three root')} color="#555" />
      <Eq x={X} y={110} start={o2 + 2} size={56} tex={'\\pi+\\dfrac{3\\sqrt3}{2}'} color="#555" />
      <Eq x={X} y={260} start={wf(scene, 2, 'add the middle')} size={56} tex={'+\\ \\text{middle}:\\ \\dfrac{\\pi}{2}-\\dfrac{\\sqrt3}{2}'} color={ORG} />
      <Eq x={X} y={430} start={wf(scene, 2, 'pi parts')} size={56} tex={'\\pi+\\dfrac{\\pi}{2}='} post={'\\dfrac{3\\pi}{2}'} tp={wf(scene, 2, 'three pi over two')} color={PUR} />
      <Eq x={X} y={600} start={wf(scene, 2, 'root parts')} size={56} tex={'\\dfrac{3\\sqrt3}{2}-\\dfrac{\\sqrt3}{2}='} post={'\\dfrac{2\\sqrt3}{2}=\\sqrt3'} tp={wf(scene, 2, 'root three')} color={GRN} />
      <Eq x={60} y={640} start={wf(scene, 3, 'three pi')} size={66} color={GRN} tex={'\\dfrac{3\\pi}{2}+\\sqrt3'} />
      <div style={{ position: 'absolute', left: 520, top: 650, width: 96, height: 96, borderRadius: 48, background: GRN, color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: fin, transform: `scale(${0.6 + 0.4 * fin})` }}>C</div>
      <Chime start={lineEnd(scene, 3)} />
      <Stage>
        <g transform="translate(60 60) scale(0.62)"><Fig><Fill d={UNION} color={YEL} o={0.35} /><TRI_LINE /></Fig></g>
      </Stage>
    </>
  );
};

const OUTER: Pt[] = [OB, OR, OL];
// [outer dot, centre 1, centre 2]
const OUTER_TRIS: [Pt, Pt, Pt][] = [[OB, PA, PB], [OR, PB, PC], [OL, PC, PA]];
const Sol2Tri: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d0 = wf(scene, 0, 'outer');
  const dots = ease(f, d0, 8);
  const rad = ease(f, wf(scene, 1, 'join'), 16);
  const tin = ease(f, wf(scene, 1, 'three more'), 14);
  const m0 = wf(scene, 2, 'three sixty');
  const w = (k: number) => ease(f, m0 + 18 * k, 10);
  const s0 = wf(scene, 2, 'straight');
  const line = (k: number) => ease(f, s0 + 12 * k, 12);
  const b0 = wf(scene, 3, 'one big');
  const big = ease(f, b0, 16);
  const aha = pulse(f, b0 + 10, b0 + 30);
  const cols = [GRN, PUR, BLU];
  const l0 = wf(scene, 4, 'each small');
  const lt = (k: number) => ease(f, l0 + 22 * k, 12);
  const sl = ease(f, wf(scene, 4, 'a slice'), 12);
  const gone = 1 - ease(f, at(scene, 4, 0.05), 8);
  const lines: [Pt, Pt][] = [[OL, OB], [OB, OR], [OR, OL]];
  return (
    <>
      <Eq y={150} start={m0} tex={'3\\times60^\\circ='} post={'180^\\circ'} tp={wf(scene, 2, 'one hundred eighty')} />
      <Chip x={920} y={290} start={s0} color={PUR} size={48}>a straight line!</Chip>
      <Chip x={920} y={410} start={wf(scene, 3, 'four')} color={GRN} size={48}>4 equal triangles = 1 big triangle</Chip>
      <Eq y={540} start={wf(scene, 3, 'sides of')} tex={'\\text{each half side}=1,\\ \\text{side}='} post={'2'} tp={wf(scene, 3, 'two')} color={ORG} />
      <Stage>
        <Fig cf={[0.04, 0.04, 0.04]}>
          {OUTER_TRIS.map(([o, a, b], k) => (
            <g key={k}>
              <Fill d={poly(o, a, b)} color={ORG} o={0.25 * tin * (1 - lt(k))} />
              <Fill d={poly(o, a, b)} color={cols[k]} o={0.35 * lt(k)} stroke />
            </g>
          ))}
          <Fill d={SMALL} color={ORG} o={0.25 * tin * (1 - ease(f, at(scene, 4, 0.05), 8))} />
          <Fill d={SL_A60} color={GRN} o={0.18 * sl} />
          <Outline d={SL_A60} color={GRN} w={6} dash="12 9" o={sl} />
          {OUTER_TRIS.map(([o, a, b], k) => (
            <g key={k}>
              <Seg a={a} b={lerp(a, o, rad)} color={C.ink} w={5} o={rad > 0 ? 1 : 0} />
              <Seg a={b} b={lerp(b, o, rad)} color={C.ink} w={5} o={rad > 0 ? 1 : 0} />
            </g>
          ))}
          <TRI_LINE o={rad} w={5} />
          {[PA, PB, PC].map((p, k) => (
            <Mark key={k} v={p} a={[OL, OB, OR][k] as Pt} b={[OB, OR, OL][k] as Pt} r={46} o={w(k) * (1 - big)} />
          ))}
          {lines.map(([a, b], k) => <Seg key={k} a={a} b={lerp(a, b, line(k))} color={C.red} w={8} o={line(k) > 0 ? 1 : 0} />)}
          <Outline d={BIG} p={big} w={9 + 8 * aha} color={ORG} />
          {[PA, PB, PC].map((p, k) => (
            <Lbl key={k} p={[(p[0] + [OL, OB, OR][k][0]) / 2 + [-34, 34, 24][k], (p[1] + [OL, OB, OR][k][1]) / 2 + [-14, 34, -34][k]]} text="1" size={48} o={big * gone} />
          ))}
          <Lbl p={[CEN[0] - 10, PC[1] - 40]} text="2" size={52} o={ease(f, wf(scene, 3, 'two'), 8) * gone} color={ORG} />
          {OUTER.map((p, k) => <g key={k}><Dot p={p} o={dots} r={15} color={C.red} /><Ring p={p} t={(f - d0 - 10 * k) / 24} color={C.red} /></g>)}
          <Centers />
        </Fig>
      </Stage>
    </>
  );
};

const Halves: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hb = ease(f, wf(scene, 0, 'middle of'), 14);
  const hbFill = ease(f, wf(scene, 0, 'half of'), 14);
  const sl = ease(f, wf(scene, 1, 'slivers'), 14) * (1 - ease(f, wf(scene, 1, 'same'), 14));
  const bigFill = ease(f, wf(scene, 2, 'big triangle'), 14);
  const halves = ease(f, wf(scene, 2, 'three half'), 14);
  const cols = [GRN, PUR, BLU];
  const tip = at(scene, 4, 0);
  return (
    <>
      <Chip x={880} y={110} start={wf(scene, 0, 'big side')} out={at(scene, 3, 0)} color={PUR} size={48}>diameter = 1 + 1 = 2</Chip>
      <Chip x={880} y={210} start={wf(scene, 1, 'inside')} out={at(scene, 3, 0)} color={C.ink} size={48}>slivers are inside it</Chip>
      <Eq y={110} start={wf(scene, 3, 'four small')} tex={'4\\times\\dfrac{\\sqrt3}{4}='} post={'\\sqrt3'} tp={wf(scene, 3, 'root three')} />
      <Eq y={275} start={wf(scene, 3, 'three half')} tex={'3\\times\\dfrac{\\pi}{2}='} post={'\\dfrac{3\\pi}{2}'} tp={wf(scene, 3, 'three pi')} />
      <Eq y={440} start={wf(scene, 3, 'same answer')} size={56} color={GRN} tex={'\\sqrt3+\\dfrac{3\\pi}{2}\\ \\checkmark'} />
      <Card x={880} y={640} start={tip} border={GRN} size={48} w={1000}>Circles through each other's centers: <b>join the crossing points</b></Card>
      <Stage>
        <Fig cf={[0.03, 0.03, 0.03]} abc={0}>
          <Fill d={BIG} color="#8a8fa0" o={0.2 * bigFill} stroke />
          <Fill d={HALF[1]} color={cols[1]} o={0.35 * hbFill} />
          {[0, 2].map((k) => <Fill key={k} d={HALF[k]} color={cols[k]} o={0.35 * halves} />)}
          <Fill d={SLIV_A} color={GRN} o={0.5 * sl} stroke />
          <Fill d={SLIV_C} color={BLU} o={0.5 * sl} stroke />
          <Outline d={BIG} color={C.ink} w={6} />
          <Seg a={OB} b={OR} color={PUR} w={12} o={hb} />
          <Lbl p={[CEN[0] + 130, 684]} text="1" size={48} color={PUR} o={hb} />
          <Lbl p={[CEN[0] + 230, 470]} text="1" size={48} color={PUR} o={hb} />
          <Dot p={PB} r={13} /><Dot p={PA} r={11} /><Dot p={PC} r={11} />
        </Fig>
      </Stage>
    </>
  );
};

const Trap: React.FC<{ y?: number; start: number; out?: number; letter: string; strike: number; children: React.ReactNode }> = ({ y = 110, start, out, letter, strike, children }) => {
  const f = useCurrentFrame();
  return (
    <Card x={880} w={1000} y={y} start={start} out={out} border={C.red} size={48}>
      <b style={{ color: C.red }}>Choice {letter}</b>
      <span style={{ color: C.red, fontWeight: 900, marginLeft: 16, opacity: ease(f, strike, 10) }}>✗</span>
      {children}
    </Card>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const s = (i: number) => c(i, 0) + 6;
  const o0 = ease(f, wf(scene, 0, 'zero'), 10) * (1 - ease(f, c(1, 0.05), 8));
  const mid = ease(f, s(0), 12) * (1 - ease(f, c(1, 0), 8));
  const dFig = ease(f, wf(scene, 1, 'one sixty'), 12) * (1 - ease(f, c(2, 0), 8));
  const dRest = ease(f, wf(scene, 1, 'bigger'), 12);
  const o2 = ease(f, wf(scene, 2, 'only adds'), 10) * (1 - ease(f, c(3, 0), 8));
  const bar = ease(f, wf(scene, 3, 'two pi'), 20);
  const bar2 = ease(f, wf(scene, 3, 'circles'), 20);
  const dOn = f >= c(1, 0) && f < c(2, 0);
  return (
    <>
      <Trap start={s(0)} out={c(1, 0)} letter="A" strike={wf(scene, 0, 'forgets')}>
        <div style={{ marginTop: 6 }}>{T('3\\pi-3\\ \\text{lenses}=\\pi+\\dfrac{3\\sqrt3}{2}', 56)}</div>
        <div style={{ fontWeight: 600 }}>the middle is never added back</div>
      </Trap>
      <Trap start={s(1)} out={c(2, 0)} letter="D" strike={wf(scene, 1, 'bigger')}>
        <div style={{ marginTop: 6, opacity: ease(f, wf(scene, 1, 'one sixty'), 10) }}>{T('3\\pi-3\\times\\dfrac{\\pi}{6}=\\dfrac{5\\pi}{2}', 56)}</div>
        <div style={{ fontWeight: 600, marginTop: 12 }}>one 60° slice per overlap</div>
      </Trap>
      <Trap start={s(2)} out={c(3, 0)} letter="E" strike={wf(scene, 2, 'never fixes')}>
        <div style={{ marginTop: 6 }}>{T('\\pi+\\pi+\\pi=3\\pi', 60)}</div>
        <div style={{ fontWeight: 600 }}>just the circles, no overlaps fixed</div>
      </Trap>
      <Trap start={s(3)} letter="B" strike={wf(scene, 3, 'too small')}>
        <div style={{ marginTop: 6, opacity: ease(f, wf(scene, 3, 'two pi'), 10) }}>{T('2\\pi\\approx6.28', 56)}</div>
        <div style={{ marginTop: 6, opacity: ease(f, wf(scene, 3, 'circles'), 10) }}>{T('\\dfrac{3\\pi}{2}+\\sqrt3\\approx6.44', 56)}</div>
        <div style={{ height: 30, width: 600 * bar * 0.975, background: C.red, borderRadius: 10, marginTop: 14 }} />
        <div style={{ height: 30, width: 600 * bar2, background: GRN, borderRadius: 10, marginTop: 10 }} />
      </Trap>
      <Stage>
        {dOn ? (
          <Fig co={[1, 1, 0]} cf={[0.08, 0.08, 0]}>
            <Fill d={LENS} color={YEL} o={0.5} />
            <Fill d={SLICE_MID[0]} color={GRN} o={0.45 * dFig} />
            <Outline d={LENS} color={C.red} w={9} o={0.4 + 0.6 * dRest} />
          </Fig>
        ) : (
          <Fig cf={[0.1, 0.1, 0.1]}>
            <Fill d={UNION} color={YEL} o={0.2} />
            <Fill d={MID} color={ORG} o={0.4 * mid} />
            <Lbl p={[CEN[0], CEN[1] + 4]} text="0×" size={80} color={C.red} o={o0} />
            <Lbl p={[CEN[0], CEN[1] + 4]} text="3×" size={80} color={C.red} o={o2} />
          </Fig>
        )}
      </Stage>
    </>
  );
};

// ---------- variant: the same picture with every length doubled (radius 2, side 2, 120 px per unit = the same pixels) ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const circ = ease(f, wf(scene, 0, 'three circles'), 20);
  const tri = ease(f, wf(scene, 0, 'equilateral'), 16);
  const rad = ease(f, wf(scene, 0, 'radius two', 1), 12);
  const side = ease(f, wf(scene, 1, 'two'), 10);
  return (
    <>
      <Card x={880} y={100} w={1000} start={4} size={48} border={PUR}>
        <b>Your turn!</b> Three circles of radius 2 have their centers at the corners of an equilateral triangle with side length 2. What is the total area they cover?
      </Card>
      <Chip x={880} y={640} start={wf(scene, 1, 'what')} color={GRN} size={52}>Total area = ?</Chip>
      <Stage>
        <Fig cf={[0.06 * circ, 0.06 * circ, 0.06 * circ]} co={[circ, circ, circ]} abc={tri}>
          <TRI_LINE p={tri} />
          <Seg a={PA} b={[PA[0] - R, PA[1]]} color={C.ink} w={6} o={rad} />
          <Lbl p={[PA[0] - 120, PA[1] - 34]} text="2" size={52} o={rad} />
          <Lbl p={[CEN[0], PB[1] + 44]} text="2" size={52} o={side} />
          <Centers o={tri} />
        </Fig>
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={880} y={100} w={1000} start={6} size={48} border={PUR}>Radius 2, side 2. What is the total area the circles cover?</Card>
      <Countdown scene={scene} seconds={5} x={1380} y={600} tick={TICK} />
      <Stage>
        <Fig><TRI_LINE /><Centers /><Lbl p={[PA[0] - 120, PA[1] - 34]} text="2" size={52} o={ease(f, 8, 8)} /><Seg a={PA} b={[PA[0] - R, PA[1]]} color={C.ink} w={6} /><Lbl p={[CEN[0], PB[1] + 44]} text="2" size={52} /></Fig>
      </Stage>
    </>
  );
};

// the same picture as figure F, drawn at 120 px per unit (side 2, radius 2): outer dots (1,-1.732), (3,1.732), (-1,1.732)
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const d0 = wf(scene, 0, 'outer');
  const dots = ease(f, d0, 8);
  const big = ease(f, wf(scene, 0, 'big triangle'), 16);
  const rside = ease(f, wf(scene, 0, 'big triangle'), 10);
  const alt0 = wf(scene, 1, 'cut');
  const o2 = c(2, 0);
  const tr = ease(f, alt0, 14);
  const alt = ease(f, wf(scene, 1, 'half'), 14);
  const l1 = ease(f, wf(scene, 1, 'is one', 1), 10);
  const l2 = ease(f, wf(scene, 1, 'is two', 1), 10);
  const lh = ease(f, wf(scene, 1, 'root three'), 10);
  const smallT = ease(f, wf(scene, 2, 'four small'), 14);
  const halves = ease(f, wf(scene, 3, 'each half'), 14);
  const fin = ease(f, lineEnd(scene, 4), 8);
  const o5 = c(5, 0);
  const sq1 = ease(f, wf(scene, 5, 'doubled'), 10);
  const grow = ease(f, wf(scene, 5, 'but'), 24);
  const cut = ease(f, wf(scene, 5, 'four times'), 14);
  // enlarged middle triangle on the right (side 2 = 400 px)
  const E0: Pt = [1450, 720], E1: Pt = [1850, 720], E2: Pt = [1650, 373.6], EF: Pt = [1650, 720];
  const cols = [GRN, PUR, BLU];
  const sqSide = 120 + 120 * grow;
  return (
    <>
      <Eq y={100} start={wf(scene, 0, 'big triangle')} out={o5} tex={'2+2='} post={'4'} tp={wf(scene, 0, 'four')} />
      <Eq y={210} start={wf(scene, 1, 'the height')} out={o2} tex={'2^2-1^2=3'} />
      <Eq y={320} start={wf(scene, 1, 'root three')} out={o2} tex={'\\text{height}=\\sqrt3'} color={GRN} />
      <Eq y={190} start={wf(scene, 2, 'half of')} out={o5} tex={'\\dfrac12\\times2\\times\\sqrt3='} post={'\\sqrt3'} tp={wf(scene, 2, 'root three', 0, 0, 1)} />
      <Eq y={340} start={wf(scene, 2, 'four small')} out={o5} tex={'4\\times\\sqrt3='} post={'4\\sqrt3'} tp={wf(scene, 2, 'four root')} color={GRN} />
      <Eq y={450} start={wf(scene, 3, 'its area')} out={o5} tex={'\\dfrac12\\times\\pi\\times2^2='} post={'2\\pi'} tp={wf(scene, 3, 'two pi')} />
      <Eq y={595} start={wf(scene, 3, 'three of')} out={o5} tex={'3\\times2\\pi='} post={'6\\pi'} tp={wf(scene, 3, 'six pi')} />
      <Eq x={920} y={720} start={wf(scene, 4, 'six pi')} size={64} color={GRN} tex={'6\\pi'} post={'+4\\sqrt3'} tp={wf(scene, 4, 'four root')} />
      <div style={{ position: 'absolute', left: 1290, top: 715, width: 96, height: 96, borderRadius: 48, background: GRN, color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: fin, transform: `scale(${0.6 + 0.4 * fin})` }}>✓</div>
      <Chime start={lineEnd(scene, 4)} />
      <Eq y={110} start={wf(scene, 5, 'four times')} tex={'4\\times\\left(\\dfrac{3\\pi}{2}+\\sqrt3\\right)=6\\pi+4\\sqrt3'} size={56} />
      <Chip x={880} y={330} start={wf(scene, 5, 'four times')} color={PUR} size={48}>lengths × 2 → area × 4</Chip>
      <Stage>
        <Fig cf={[0.04, 0.04, 0.04]}>
          {OUTER_TRIS.map(([o, a, b], k) => <Fill key={k} d={poly(o, a, b)} color={cols[k]} o={0.2 * smallT} />)}
          <Fill d={SMALL} color={ORG} o={0.2 * smallT} />
          {HALF.map((d, k) => <Fill key={k} d={d} color={cols[k]} o={0.35 * halves} />)}
          <Outline d={BIG} p={big} w={8} color={ORG} />
          <Seg a={OB} b={OR} color={C.red} w={12} o={rside} />
          {OUTER.map((p, k) => <Dot key={k} p={p} o={dots} r={15} color={C.red} />)}
          <Centers />
        </Fig>
        {/* enlarged small triangle: bottom 1 + 1, slanted side 2, height root 3 */}
        <g opacity={tr * (1 - ease(f, c(3, 0), 8))}>
          <Fill d={poly(E0, E1, E2)} color={ORG} o={0.15} />
          <Outline d={poly(E0, E1, E2)} w={8} />
          <Seg a={E2} b={lerp(E2, EF, alt)} color={C.ink} w={6} dash="14 9" o={alt > 0 ? 1 : 0} />
          <RightAngle v={EF} a={E0} b={E2} s={30} o={alt} />
          <Lbl p={[1550, 775]} text="1" size={52} color={GRN} o={l1} />
          <Lbl p={[1520, 520]} text="2" size={52} color={PUR} o={l2} />
          <TexL p={[1712, 650]} tex={'\\sqrt3'} size={56} o={lh} />
        </g>
        {/* a 1 x 1 square grows to 2 x 2 and is cut in four */}
        <g opacity={sq1} transform="translate(560 0)">
          <rect x={940} y={780 - sqSide} width={sqSide} height={sqSide} fill={ORG} fillOpacity={0.25} stroke={C.ink} strokeWidth={6} />
          <line x1={940 + sqSide / 2} y1={780 - sqSide} x2={940 + sqSide / 2} y2={780} stroke={C.ink} strokeWidth={5} opacity={cut} />
          <line x1={940} y1={780 - sqSide / 2} x2={940 + sqSide} y2={780 - sqSide / 2} stroke={C.ink} strokeWidth={5} opacity={cut} />
          <Lbl p={[940 + sqSide / 2, 816]} text={grow < 0.5 ? '1' : '2'} size={48} />
        </g>
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g1 = ease(f, wf(scene, 1, 'joining'), 14);
  const g2 = ease(f, wf(scene, 1, 'big'), 14);
  const cols = [GRN, PUR, BLU];
  return (
    <>
      <Chip x={920} y={130} start={wf(scene, 0, 'add the circles')} color={GRN} size={52}>add the circles</Chip>
      <Chip x={920} y={250} start={wf(scene, 0, 'take away')} color={C.red} size={52}>take away the overlaps</Chip>
      <Chip x={920} y={370} start={wf(scene, 0, 'then add')} color={ORG} size={52}>add the middle back</Chip>
      <Chip x={920} y={540} start={wf(scene, 1, 'joining')} color={PUR} size={48}>or join the crossing points</Chip>
      <Stage>
        <Fig cf={[0.03, 0.03, 0.03]}>
          <Fill d={BIG} color="#8a8fa0" o={0.2 * g2} />
          {HALF.map((d, k) => <Fill key={k} d={d} color={cols[k]} o={0.35 * g2} />)}
          <Outline d={BIG} p={g1} w={7} />
        </Fig>
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-plan': Plan,
  'sol1-triangle': Tri,
  'sol1-lens': Lens,
  'sol1-middle': Middle,
  'sol1-total': Total,
  'sol2-triangle': Sol2Tri,
  'sol2-halves': Halves,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-ans': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Count It Once" + three yellow light pools on a dark stage (brighter in the middle), triangle outline with side "1", a big "?". No big triangle, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Count It', <span style={{ color: C.red }}>Once</span>]}>
    <div style={{ width: '100%', height: '100%', background: '#14172b', borderRadius: 36, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg viewBox="60 110 760 730" style={{ width: '100%', height: '100%' }}>
        {CIRCS.map(([p], i) => <circle key={i} cx={p[0]} cy={p[1]} r={R} fill={YEL} fillOpacity={0.4} stroke="#ffe9a8" strokeWidth={4} strokeOpacity={0.6} />)}
        <path d={SMALL} fill="none" stroke="#fff" strokeWidth={9} strokeLinejoin="round" />
        <Lbl p={[CEN[0], PB[1] + 61]} text="1" size={64} color="#fff" />
        <text x={CEN[0]} y={CEN[1]} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={105} textAnchor="middle" dominantBaseline="central">?</text>
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
