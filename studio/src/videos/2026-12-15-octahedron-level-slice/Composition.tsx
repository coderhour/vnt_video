import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-15-octahedron-level-slice';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (same numbers as verify.py; coordinates from brief.md) ----------
type V = Record<string, Pt>;
const VM: V = { T30: [665, 374], T150: [289, 411], T270: [546, 545], B90: [454, 618], B210: [335, 790], B330: [711, 752] };
const VT: V = { T30: [479, 296], T150: [139, 330], T270: [372, 451], B90: [288, 518], B210: [181, 673], B330: [521, 639] };
const LAT: [string, string][] = [['B90', 'T30'], ['B90', 'T150'], ['B210', 'T150'], ['B210', 'T270'], ['B330', 'T270'], ['B330', 'T30']];
const HANG = [['T30', 'T150', 'B90'], ['T150', 'T270', 'B210'], ['T270', 'T30', 'B330']];
const STAND = [['B90', 'B210', 'T150'], ['B210', 'B330', 'T270'], ['B330', 'B90', 'T30']];
const TOPF = ['T30', 'T150', 'T270'];
const BOTF = ['B90', 'B210', 'B330'];
const EDGES: [string, string][] = [['T30', 'T150'], ['T150', 'T270'], ['T270', 'T30'], ['B90', 'B210'], ['B210', 'B330'], ['B330', 'B90'], ...LAT];
const HIDDEN = new Set(['B90-B210', 'B90-B330', 'B90-T30', 'B90-T150']);
const isHidden = (a: string, b: string) => HIDDEN.has(`${a}-${b}`) || HIDDEN.has(`${b}-${a}`);
const HANG_HIDDEN = [true, false, false]; // T30-T150-B90 is the hidden one
const STAND_HIDDEN = [true, false, true];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lp = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
/** The level slice at height u (0 = bottom face, 1 = top face), one point on each lateral edge. */
const hexAt = (v: V, u: number): Pt[] => LAT.map(([b, t]) => lp(v[b], v[t], u));
const cen = (p: Pt[]): Pt => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
const scaleAbout = (p: Pt[], k: number): Pt[] => { const c = cen(p); return p.map((q) => [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k] as Pt); };
const faceOf = (v: V, f: string[]) => f.map((k) => v[k]);
const SLICE_DASHED = [true, true, false, false, false, true]; // sides 0,1,5 lie on hidden faces
const YT = 443; // top-face level on the oblique view (centroid y)
const YB = 720; // bottom-face level
const yAt = (u: number) => lerp(YB, YT, u);

// flat true-shape figures (50 px/unit)
const HX: Pt[] = [[1340, 760], [1540, 760], [1590, 673], [1490, 500], [1390, 500], [1290, 673]];
const BT: Pt[] = [[1240, 760], [1640, 760], [1440, 414]];
const HXV: Pt[] = [[1320, 760], [1560, 760], [1600, 691], [1480, 483], [1400, 483], [1280, 691]];
const SIDES = [4, 2, 4, 2, 4, 2];
const SIDES_V = [6, 2, 6, 2, 6, 2];
const PURPLE = C.violet;
const AMBER = C.amber;
const sideCol = (i: number) => (i % 2 === 0 ? PURPLE : AMBER);

const GREEN_FILL = 'rgba(12, 194, 129, 0.35)';
const RED_FILL = 'rgba(239, 67, 67, 0.4)';
const PURPLE_SOFT = 'rgba(123, 97, 255, 0.22)';
const PURPLE_MID = 'rgba(123, 97, 255, 0.45)';
const AMBER_SOFT = 'rgba(245, 159, 10, 0.25)';
const AMBER_MID = 'rgba(245, 159, 10, 0.5)';
const BLUE_FLASH = 'rgba(60, 131, 246, 0.38)';
const GREY_FILL = 'rgba(138, 145, 160, 0.22)';
const EDGE = '#7d879c';

const pts = (a: Pt[]) => a.map((p) => `${p[0]},${p[1]}`).join(' ');
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const away = (m: Pt, c: Pt, d: number): Pt => {
  const x = m[0] - c[0];
  const y = m[1] - c[1];
  const l = Math.hypot(x, y) || 1;
  return [m[0] + (x / l) * d, m[1] + (y / l) * d];
};

// ---------- svg primitives (inside <Stage>) ----------
const Pg: React.FC<{ p: Pt[]; fill?: string; stroke?: string; w?: number; op?: number; dash?: string }> = ({ p, fill = 'none', stroke = 'none', w = 5, op = 1, dash }) =>
  op <= 0 ? null : <polygon points={pts(p)} fill={fill} stroke={stroke} strokeWidth={w} strokeDasharray={dash} opacity={op} strokeLinejoin="round" />;

const Ln: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; dash?: string; p?: number; op?: number }> = ({ a, b, color = C.ink, w = 5, dash, p = 1, op = 1 }) =>
  p <= 0 || op <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], p)} y2={lerp(a[1], b[1], p)} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op} />
  );

const Tx: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; op?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ x, y, text, color = C.ink, size = 48, op = 1, anchor = 'middle' }) =>
  op <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={op} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

/** Parallel marks (n chevrons) at the middle of a segment, all pointing the same way for parallel segments. */
const Chev: React.FC<{ a: Pt; b: Pt; n: number; color?: string; op?: number }> = ({ a, b, n, color = C.ink, op = 1 }) => {
  if (op <= 0) return null;
  let d = [b[0] - a[0], b[1] - a[1]];
  if (d[0] < -1e-6 || (Math.abs(d[0]) < 1e-6 && d[1] < 0)) d = [-d[0], -d[1]];
  const l = Math.hypot(d[0], d[1]);
  const u = [d[0] / l, d[1] / l];
  const nr = [-u[1], u[0]];
  const c = mid(a, b);
  return (
    <g opacity={op}>
      {Array.from({ length: n }, (_, i) => {
        const o = (i - (n - 1) / 2) * 18;
        const p0 = [c[0] + u[0] * o, c[1] + u[1] * o];
        const tip = [p0[0] + u[0] * 8, p0[1] + u[1] * 8];
        const w1 = [p0[0] - u[0] * 6 + nr[0] * 11, p0[1] - u[1] * 6 + nr[1] * 11];
        const w2 = [p0[0] - u[0] * 6 - nr[0] * 11, p0[1] - u[1] * 6 - nr[1] * 11];
        return <path key={i} d={`M ${w1[0]} ${w1[1]} L ${tip[0]} ${tip[1]} L ${w2[0]} ${w2[1]}`} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />;
      })}
    </g>
  );
};

/** Small angle arc at vertex v between the neighbours a and b. */
const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; color?: string; op?: number }> = ({ v, a, b, r = 30, color = C.ink, op = 1 }) => {
  if (op <= 0) return null;
  const ua = [a[0] - v[0], a[1] - v[1]];
  const ub = [b[0] - v[0], b[1] - v[1]];
  const la = Math.hypot(ua[0], ua[1]);
  const lb = Math.hypot(ub[0], ub[1]);
  const pa = [v[0] + (ua[0] / la) * r, v[1] + (ua[1] / la) * r];
  const pb = [v[0] + (ub[0] / lb) * r, v[1] + (ub[1] / lb) * r];
  const sweep = ua[0] * ub[1] - ua[1] * ub[0] > 0 ? 1 : 0;
  return <path d={`M ${pa[0]} ${pa[1]} A ${r} ${r} 0 0 ${sweep} ${pb[0]} ${pb[1]}`} fill="none" stroke={color} strokeWidth={5} opacity={op} />;
};

/** Vertical bracket at x between two levels, with ticks. */
const VBr: React.FC<{ x: number; y0: number; y1: number; color?: string; op?: number; w?: number }> = ({ x, y0, y1, color = C.ink, op = 1, w = 5 }) =>
  op <= 0 ? null : (
    <g opacity={op} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none">
      <line x1={x} y1={y0} x2={x} y2={y1} />
      <line x1={x - 12} y1={y0} x2={x + 12} y2={y0} />
      <line x1={x - 12} y1={y1} x2={x + 12} y2={y1} />
    </g>
  );

// ---------- the octahedron ----------
type OctaProps = {
  v?: V;
  topFill?: string;
  botFill?: string;
  hang?: number[]; // opacity of the purple tint per hanging face
  stand?: number[]; // same for the amber standing faces
  flash?: number[]; // 8 faces: top, bottom, 3 hanging, 3 standing
  edgeOp?: number;
  w?: number;
  topStroke?: string;
  botStroke?: string;
  extra?: React.ReactNode;
};
const Octa: React.FC<OctaProps> = ({ v = VM, topFill, botFill, hang = [0, 0, 0], stand = [0, 0, 0], flash, edgeOp = 1, w = 5, topStroke, botStroke, extra }) => {
  const faces: [string[], string][] = [[TOPF, ''], [BOTF, ''], ...HANG.map((f) => [f, ''] as [string[], string]), ...STAND.map((f) => [f, ''] as [string[], string])];
  return (
    <g>
      {topFill && <Pg p={faceOf(v, TOPF)} fill={topFill} />}
      {botFill && <Pg p={faceOf(v, BOTF)} fill={botFill} />}
      {HANG.map((f, i) => (HANG_HIDDEN[i] ? <Pg key={`h${i}`} p={faceOf(v, f)} stroke={PURPLE} w={7} dash="16 10" op={hang[i]} /> : <Pg key={`h${i}`} p={faceOf(v, f)} fill={PURPLE_SOFT} stroke={PURPLE} w={3} op={hang[i]} />))}
      {STAND.map((f, i) => (STAND_HIDDEN[i] ? <Pg key={`s${i}`} p={faceOf(v, f)} stroke={AMBER} w={7} dash="16 10" op={stand[i]} /> : <Pg key={`s${i}`} p={faceOf(v, f)} fill={AMBER_SOFT} stroke={AMBER} w={3} op={stand[i]} />))}
      {flash && faces.map(([f], i) => <Pg key={`f${i}`} p={faceOf(v, f)} fill={BLUE_FLASH} op={flash[i] ?? 0} />)}
      {EDGES.map(([a, b], i) => (
        <line key={i} x1={v[a][0]} y1={v[a][1]} x2={v[b][0]} y2={v[b][1]} stroke={EDGE} strokeWidth={w} strokeLinecap="round" strokeDasharray={isHidden(a, b) ? '14 10' : undefined} opacity={edgeOp} />
      ))}
      {topStroke && <Pg p={faceOf(v, TOPF)} stroke={topStroke} w={w + 3} />}
      {botStroke && <Pg p={faceOf(v, BOTF)} stroke={botStroke} w={w + 3} />}
      {extra}
    </g>
  );
};

/** The slice as a filled polygon with its three hidden sides dashed. */
const Slice: React.FC<{ s: Pt[]; fill?: string; stroke?: string; w?: number; op?: number }> = ({ s, fill = GREEN_FILL, stroke = C.primary, w = 6, op = 1 }) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <Pg p={s} fill={fill} />
      {s.map((a, i) => (
        <Ln key={i} a={a} b={s[(i + 1) % 6]} color={stroke} w={w} dash={SLICE_DASHED[i] ? '14 10' : undefined} />
      ))}
    </g>
  );

/** Flat hexagon with optional coloured sides and labels. */
const FlatHex: React.FC<{ h: Pt[]; sides: number[]; fill?: string; stroke?: string; colored?: number; lab?: number; labSize?: number; w?: number; fillOp?: number }> = ({ h, sides, fill = GREEN_FILL, stroke = C.primary, colored = 0, lab = 0, labSize = 52, w = 8, fillOp = 1 }) => {
  const c = cen(h);
  return (
    <g>
      <Pg p={h} fill={fill} op={fillOp} />
      {h.map((a, i) => <Ln key={i} a={a} b={h[(i + 1) % 6]} color={stroke} w={w} />)}
      {colored > 0 && h.map((a, i) => <Ln key={`c${i}`} a={a} b={h[(i + 1) % 6]} color={sideCol(i)} w={w + 4} op={colored} />)}
      {lab > 0 && h.map((a, i) => {
        const p = away(mid(a, h[(i + 1) % 6]), c, 40);
        return <Tx key={`l${i}`} x={p[0]} y={p[1]} text={String(sides[i])} color={sideCol(i)} size={labSize} op={lab} />;
      })}
    </g>
  );
};

// ---------- html helpers ----------
const Rw: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; box?: boolean; op?: number }> = ({ x, y, tex, start, size = 52, color = C.ink, box, op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 14) * op, ...(box ? { border: `6px solid ${C.green}`, borderRadius: 20, padding: '4px 24px', background: C.card } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; size?: number; op?: number }> = ({ x, y, start, color, children, size = 44, op = 1 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0 || op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, transformOrigin: 'left center', opacity: op }}>
      {children}
    </div>
  );
};

const Snd: React.FC<{ at: number; src: string; volume?: number }> = ({ at: a, src, volume = 0.3 }) => (
  <Sequence from={Math.max(0, a)} durationInFrames={70} layout="none">
    <Audio src={src} volume={volume} />
  </Sequence>
);

/** 1 inside [s, e), eased at both ends. */
const win = (f: number, s: number, e: number) => ease(f, s, 12) * (1 - ease(f, e - 10, 10));

const CH_LET = ['A', 'B', 'C', 'D', 'E'];
const CH_TEX = ['4\\sqrt3', '6\\sqrt3', '9\\sqrt3', '13\\sqrt3', '\\dfrac{27\\sqrt3}{2}'];
const Chip: React.FC<{ x: number; y: number; i: number; start: number; size?: number }> = ({ x, y, i, start, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, background: C.card, borderRadius: 22, padding: '8px 26px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <span style={{ color: C.violet, fontWeight: 900 }}>{CH_LET[i]}</span>
      <Tex tex={CH_TEX[i]} size={size} />
    </div>
  );
};

const PromptCard: React.FC<{ x: number; y: number; w: number; size: number; children: React.ReactNode }> = ({ x, y, w, size, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 2) }}>
      {children}
    </div>
  );
};

/** Level guides + vertical bracket on the left of the oblique view: n equal parts, labels for the first two parts. */
const Levels: React.FC<{ n: number; labels?: [string, string]; op?: number; guideOp?: number }> = ({ n, labels, op = 1, guideOp = 1 }) => {
  if (op <= 0) return null;
  const x = 170;
  const ys = Array.from({ length: n + 1 }, (_, i) => lerp(YT, YB, i / n));
  return (
    <g opacity={op}>
      <VBr x={x} y0={YT} y1={YB} />
      {ys.slice(1, -1).map((y, i) => <line key={i} x1={x - 12} y1={y} x2={x + 12} y2={y} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />)}
      {[0, 1, n].map((i) => <line key={i} x1={x} y1={ys[i]} x2={i === 0 ? 270 : 292} y2={ys[i]} stroke={C.muted} strokeWidth={3} strokeDasharray="10 8" opacity={guideOp} />)}
      {labels && <Tx x={x - 36} y={(ys[0] + ys[1]) / 2} text={labels[0]} color={C.violet} size={54} anchor="end" />}
      {labels && <Tx x={x - 36} y={(ys[1] + ys[n]) / 2} text={labels[1]} color={C.primary} size={54} anchor="end" />}
    </g>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const sweep = ease(f, L(0, 0.1), Math.round(scene.lines[0].frames * 0.65));
  const u = 1 - sweep / 3;
  const s = hexAt(VM, u);
  const fillOn = ease(f, L(0, 0.78), 14);
  const planeOp = ease(f, 4, 8) * (1 - fillOn);
  const g = ease(f, L(1, 0.15), 14);
  return (
    <>
      <Stage>
        <Octa topFill="rgba(12,194,129,0.10)" botFill="rgba(138,145,160,0.14)" />
        <Pg p={scaleAbout(s, 1.45)} fill="rgba(60,131,246,0.16)" stroke="#3c83f6" w={4} dash="12 8" op={planeOp} />
        <Slice s={hexAt(VM, 2 / 3)} op={fillOn} />
        <g opacity={g}>
          <Pg p={[[940, 760], [1240, 760], [1090, 500]]} fill="rgba(12,194,129,0.10)" stroke={C.muted} w={5} dash="14 10" />
          <Tx x={1090} y={805} text="a face" color={C.muted} size={40} />
          <FlatHex h={HX} sides={SIDES} />
        </g>
      </Stage>
      <Tag x={1330} y={400} start={L(1, 0.12)} color={C.primary} size={54}>hexagon!</Tag>
    </>
  );
};

const QTEXT = 'A regular octahedron has edge length 6. A plane parallel to two opposite faces cuts it, and the plane is twice as far from one of those faces as from the other. What is the ';
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const six = ease(f, L(0, 0.4), 12);
  const faces = ease(f, L(1, 0.2), 14);
  const lev = ease(f, L(2, 0.3), 16);
  const e = VM.T150;
  const e2 = VM.T270;
  const m = away(mid(e, e2), cen(faceOf(VM, TOPF)), 40);
  return (
    <>
      <Stage>
        <Octa topStroke={faces > 0 ? C.primary : undefined} botStroke={faces > 0 ? C.muted : undefined} topFill={`rgba(12,194,129,${0.12 * faces})`} botFill={`rgba(138,145,160,${0.18 * faces})`} />
        <Slice s={hexAt(VM, 2 / 3)} op={lev} />
        <Tx x={m[0]} y={m[1]} text="6" size={56} op={six} />
        <Levels n={3} labels={['d', '2d']} op={lev} />
      </Stage>
      <Tag x={640} y={260} start={L(1, 0.3)} color={C.violet} size={42}>parallel</Tag>
      <PromptCard x={940} y={110} w={940} size={44}>
        <span>{QTEXT}<Mark on={L(3, 0.2)}>area of the cross-section</Mark>?</span>
      </PromptCard>
      {[0, 1, 2].map((i) => <Chip key={i} x={940 + i * 290} y={520} i={i} start={L(4, 0.15 + i * 0.2)} />)}
      <Chip x={940} y={650} i={3} start={L(5, 0.1)} />
      <Chip x={1240} y={650} i={4} start={L(5, 0.35)} />
    </>
  );
};

const STAR_C: Pt = [1400, 400];
const tri = (c: Pt, r: number, down: boolean): Pt[] => [0, 120, 240].map((a) => {
  const t = ((down ? 90 : -90) + a) * (Math.PI / 180);
  return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)] as Pt;
});
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const l0 = scene.lines[0];
  const fl = Array.from({ length: 8 }, (_, i) => {
    const s = L(0) + 6 + (i * (l0.frames - 40)) / 8;
    return ease(f, s, 5) * (1 - ease(f, s + 8, 8));
  });
  const one = ease(f, L(1, 0.15), 14);
  const star = win(f, L(1, 0.3), L(2, 0));
  const lv = ease(f, L(2, 0.1), 14);
  return (
    <>
      <Stage>
        <Octa flash={fl} botFill={`rgba(138,145,160,${0.3 * one})`} topFill={`rgba(12,194,129,${0.25 * one})`} />
        <Slice s={hexAt(VM, 2 / 3)} op={ease(f, L(2, 0.5), 14)} />
        <Levels n={3} op={lv} />
        <g opacity={star}>
          <Pg p={tri(STAR_C, 120, false)} fill={GREY_FILL} stroke={C.muted} w={6} />
          <Pg p={tri(STAR_C, 120, true)} fill={GREEN_FILL} stroke={C.primary} w={6} />
        </g>
      </Stage>
      <Tag x={940} y={130} start={L(0, 0.1)} color={C.violet} size={42}>8 faces, all equilateral, edge 6</Tag>
      <div style={{ opacity: star }}>
        <Tag x={940} y={600} start={L(1, 0.2)} color={C.muted} size={44}>bottom face rests here</Tag>
        <Tag x={940} y={700} start={L(1, 0.55)} color={C.primary} size={44}>top face turned the other way</Tag>
      </div>
      <Tag x={940} y={400} start={L(2, 0.5)} color={C.primary} size={54}>1/3 down</Tag>
      <Tag x={940} y={540} start={L(2, 0.8)} color={C.violet} size={54}>area = ?</Tag>
    </>
  );
};

const Pause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Octa />
        <Slice s={hexAt(VM, variant ? 0.75 : 2 / 3)} />
        {variant ? <Tx x={520} y={880} text="" /> : <Tx x={m6(VM)[0]} y={m6(VM)[1]} text="6" size={56} />}
        {variant && <Tx x={m6(VM)[0]} y={m6(VM)[1]} text="8" size={56} />}
        <Levels n={variant ? 4 : 3} labels={variant ? ['d', '3d'] : ['d', '2d']} />
      </Stage>
      <div style={{ position: 'absolute', left: 940, top: variant ? 100 : 80, width: 940, fontSize: 44, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 6) }}>
        {variant ? 'Edge 8. A plane parallel to two faces, three times as far from one as from the other. Area of the cross-section?' : 'Twice as far from one face as the other. Area?'}
      </div>
      {!variant && [0, 1, 2, 3].map((i) => <Chip key={i} x={930 + (i % 2) * 260} y={170 + Math.floor(i / 2) * 100} i={i} start={4} size={48} />)}
      {!variant && <Chip x={930} y={370} i={4} start={4} size={48} />}
      <Countdown scene={scene} seconds={5} x={variant ? 1440 : 1680} y={variant ? 560 : 540} tick={TICK} />
    </>
  );
};
const m6 = (v: V): Pt => away(mid(v.T150, v.T270), cen(faceOf(v, TOPF)), 40);

const Sol1Faces: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const l0 = scene.lines[0];
  // six slanted faces pulse in turn: hanging 0, standing 0, hanging 1, ...
  const order = [2, 5, 3, 6, 4, 7]; // indexes into the 8-face list
  const fl = Array.from({ length: 8 }, () => 0);
  order.forEach((idx, k) => {
    const s = L(0) + 8 + (k * (l0.frames - 50)) / 6;
    fl[idx] = ease(f, s, 6) * (1 - ease(f, s + 12, 10));
  });
  const h = [0, 1, 2].map((i) => ease(f, L(1, 0.3 + i * 0.15), 12));
  const st = [0, 1, 2].map((i) => ease(f, L(2, 0.3 + i * 0.15), 12));
  const ringC: Pt = [1430, 610];
  const R = 190;
  return (
    <>
      <Stage>
        <Octa flash={fl} hang={h} stand={st} />
        <circle cx={ringC[0]} cy={ringC[1]} r={R} fill="none" stroke={C.line} strokeWidth={8} opacity={ease(f, L(3, 0.05), 10)} />
      </Stage>
      <Tag x={940} y={130} start={L(1, 0.2)} color={PURPLE} size={42}>Hanging: edge on top, tip down</Tag>
      <Tag x={940} y={235} start={L(2, 0.2)} color={AMBER} size={42}>Standing: edge on bottom, tip up</Tag>
      {Array.from({ length: 6 }, (_, i) => {
        const a = (-90 + i * 60) * (Math.PI / 180);
        const cx = ringC[0] + R * Math.cos(a);
        const cy = ringC[1] + R * Math.sin(a);
        return (
          <div key={i} style={{ position: 'absolute', left: cx - 75, top: cy - 31, width: 150, textAlign: 'center' }}>
            <Tag x={0} y={0} start={L(3, 0.08 + i * 0.13)} color={i % 2 === 0 ? PURPLE : AMBER} size={40}>{i % 2 === 0 ? 'down' : 'up'}</Tag>
          </div>
        );
      })}
    </>
  );
};

// face panel (sol1-cut and recap), 50 px/unit
const HF: Pt[] = [[1150, 330], [1450, 330], [1300, 590]];
const SF: Pt[] = [[1500, 590], [1800, 590], [1650, 330]];
const Sol1Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const p0 = ease(f, L(0, 0.1), 16);
  const lvl = ease(f, L(1, 0.1), 14);
  const cutH = ease(f, L(2, 0.25), 16);
  const smallH = ease(f, L(3, 0.15), 14);
  const four = ease(f, L(4, 0.5), 10);
  const cutS = ease(f, L(5, 0.25), 16);
  const smallS = ease(f, L(6, 0.15), 14);
  const two = ease(f, L(6, 0.6), 10);
  return (
    <>
      <Stage>
        <Octa hang={[p0, p0, p0]} stand={[p0, p0, p0]} />
        <Slice s={hexAt(VM, 2 / 3)} op={0.55} w={5} />
        <g opacity={p0}>
          <Pg p={HF} fill={PURPLE_SOFT} stroke={PURPLE} w={6} />
          <Pg p={SF} fill={AMBER_SOFT} stroke={AMBER} w={6} />
          <Ln a={[1100, 330]} b={[1850, 330]} color={C.muted} w={3} dash="12 9" />
          <Ln a={[1100, 590]} b={[1850, 590]} color={C.muted} w={3} dash="12 9" />
          <Tx x={1090} y={330} text="top level" color={C.muted} size={36} anchor="end" />
          <Tx x={1090} y={590} text="bottom level" color={C.muted} size={36} anchor="end" />
        </g>
        <Ln a={[1100, 417]} b={[1850, 417]} color={C.primary} w={4} dash="12 9" p={lvl} />
        {/* hanging face */}
        <Ln a={[1150, 330]} b={[1450, 330]} color={PURPLE} w={11} op={cutH} />
        <Pg p={[[1200, 417], [1400, 417], [1300, 590]]} fill={PURPLE_MID} op={smallH} />
        <Ln a={[1200, 417]} b={[1400, 417]} color={PURPLE} w={11} p={cutH} />
        <Chev a={[1150, 330]} b={[1450, 330]} n={1} color={C.ink} op={cutH} />
        <Chev a={[1200, 417]} b={[1400, 417]} n={1} color={C.ink} op={cutH} />
        <g opacity={smallH}>
          <VBr x={1470} y0={417} y1={590} color={C.ink} />
          <VBr x={1470} y0={330} y1={417} color={C.muted} />
          <Tx x={1456} y={503} text="2/3" size={46} anchor="end" />
          <Tx x={1490} y={373} text="1/3" size={46} color={C.muted} anchor="start" />
        </g>
        <Tx x={1300} y={383} text="4" color={PURPLE} size={56} op={four} />
        {/* standing face */}
        <Pg p={[[1600, 417], [1700, 417], [1650, 330]]} fill={AMBER_MID} op={smallS} />
        <Ln a={[1600, 417]} b={[1700, 417]} color={AMBER} w={11} p={cutS} />
        <g opacity={cutS}>
          <VBr x={1765} y0={330} y1={417} color={C.ink} />
          <Tx x={1785} y={373} text="1/3" size={46} anchor="start" />
        </g>
        <Tx x={1650} y={455} text="2" color={AMBER} size={56} op={two} />
      </Stage>
      <Tag x={1230} y={190} start={L(1, 0.35)} color={C.primary} size={46}>1/3 down</Tag>
      <Rw x={1090} y={660} tex="\tfrac23\times6=4" start={L(4, 0.25)} color={PURPLE} size={58} />
      <Rw x={1500} y={660} tex="\tfrac13\times6=2" start={L(6, 0.4)} color="#c97f00" size={58} />
    </>
  );
};

const FAR: Pt[] = [[1000, 0]]; // (unused placeholder to keep the file self-describing)

const Sol1Hex: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const s = hexAt(VM, 2 / 3);
  const sd = (i: number) => ease(f, L(0, 0.12 + i * 0.13), 10);
  const g = ease(f, L(1, 0.15), 14);
  const gp = ease(f, L(2, 0.05), 12);
  const gb: Pt[] = tri([1130, 250], 100, false);
  const gt: Pt[] = tri([1400, 250], 100, true);
  const edgeDir = (t: Pt[], i: number): [Pt, Pt] => [t[i], t[(i + 1) % 3]];
  // marks per direction: horizontal 1, "\" 2, "/" 3
  const dirN = (a: Pt, b: Pt) => {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    if (Math.abs(dy) < 3) return 1;
    return dx * dy > 0 ? 2 : 3;
  };
  return (
    <>
      <Stage>
        <Octa hang={[1, 1, 1]} stand={[1, 1, 1]} />
        <Slice s={s} op={0.6} w={5} />
        {s.map((a, i) => <Ln key={i} a={a} b={s[(i + 1) % 6]} color={sideCol(i)} w={11} p={sd(i)} dash={SLICE_DASHED[i] ? '14 10' : undefined} />)}
        {/* true shape, built side by side */}
        <Pg p={HX} fill={GREEN_FILL} op={ease(f, L(0, 0.1), 14)} />
        {HX.map((a, i) => <Ln key={i} a={a} b={HX[(i + 1) % 6]} color={sideCol(i)} w={12} p={sd(i)} />)}
        {HX.map((a, i) => {
          const p = away(mid(a, HX[(i + 1) % 6]), cen(HX), 56);
          return <Tx key={i} x={p[0]} y={p[1]} text={String(SIDES[i])} color={sideCol(i)} size={52} op={sd(i)} />;
        })}
        {/* top and bottom triangles with matching parallel marks */}
        <g opacity={g}>
          <Pg p={gb} fill={GREY_FILL} stroke={C.muted} w={6} />
          <Pg p={gt} fill={GREEN_FILL} stroke={C.primary} w={6} />
          {[0, 1, 2].map((i) => {
            const [a, b] = edgeDir(gb, i);
            return <Chev key={`b${i}`} a={a} b={b} n={dirN(a, b)} color={C.ink} />;
          })}
          {[0, 1, 2].map((i) => {
            const [a, b] = edgeDir(gt, i);
            return <Chev key={`t${i}`} a={a} b={b} n={dirN(a, b)} color={C.ink} />;
          })}
          <Tx x={1130} y={385} text="bottom face" color={C.muted} size={36} />
          <Tx x={1400} y={385} text="top face" color={C.primary} size={36} />
        </g>
        {/* hexagon sides parallel to them */}
        {HX.map((a, i) => <Chev key={`h${i}`} a={a} b={HX[(i + 1) % 6]} n={dirN(a, HX[(i + 1) % 6])} color={C.ink} op={gp} />)}
        {HX.map((v, i) => <Arc key={`a${i}`} v={v} a={HX[(i + 5) % 6]} b={HX[(i + 1) % 6]} r={34} color={C.red} op={gp} />)}
      </Stage>
      <Tag x={1680} y={540} start={L(2, 0.55)} color={C.red} size={48}>120°</Tag>
    </>
  );
};
void FAR;

const Sol1Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const ext = ease(f, L(0, 0.2), 40);
  const solid = ease(f, L(1, 0.05), 8);
  const cor = ease(f, L(1, 0.3), 14);
  const bot = ease(f, L(2, 0.2), 14);
  const fin = ease(f, L(6, 0.8), 18);
  const solidNow = f >= L(1, 0.05);
  const EXT: [Pt, Pt][] = [[[1340, 760], [1240, 760]], [[1540, 760], [1640, 760]], [[1590, 673], [1640, 760]], [[1490, 500], [1440, 414]], [[1390, 500], [1440, 414]], [[1290, 673], [1240, 760]]];
  const CORN: Pt[][] = [[[1240, 760], [1340, 760], [1290, 673]], [[1540, 760], [1640, 760], [1590, 673]], [[1390, 500], [1490, 500], [1440, 414]]];
  const bigC: Pt = [1440, 645];
  const labs: [Pt, Pt][] = [[[1240, 760], [1290, 673]], [[1640, 760], [1590, 673]], [[1390, 500], [1440, 414]], [[1490, 500], [1440, 414]]];
  const hexCol = fin > 0 ? C.green : C.primary;
  return (
    <>
      <Stage>
        <Pg p={HX} fill={fin > 0.5 ? 'rgba(33,196,93,0.42)' : GREEN_FILL} />
        {HX.map((a, i) => <Ln key={i} a={a} b={HX[(i + 1) % 6]} color={fin > 0.3 ? C.green : sideCol(i)} w={9} />)}
        {CORN.map((c, i) => <Pg key={i} p={c} fill={AMBER_MID} stroke={AMBER} w={4} op={cor * (1 - fin)} />)}
        {EXT.map(([a, b], i) => <Ln key={i} a={a} b={b} color={PURPLE} w={8} p={ext} dash={solidNow ? undefined : '14 10'} op={1 - 0.0 * fin} />)}
        {labs.map(([a, b], i) => {
          const p = away(mid(a, b), bigC, 58); if (i === 2) p[0] -= 34; if (i === 3) p[0] += 34;
          return <Tx key={i} x={p[0]} y={p[1]} text="2" color="#c97f00" size={48} op={cor * (1 - fin)} />;
        })}
        <g opacity={bot * (1 - fin)}>
          <Tx x={1290} y={800} text="2" color="#c97f00" size={46} />
          <Tx x={1440} y={800} text="4" color={PURPLE} size={46} />
          <Tx x={1590} y={800} text="2" color="#c97f00" size={46} />
        </g>
        <Pg p={BT} stroke={hexCol} w={0} />
      </Stage>
      <Rw x={160} y={130} tex="2+4+2=8" start={L(2, 0.45)} size={54} />
      <Rw x={160} y={215} tex="\text{Area}=\dfrac{\sqrt3}{4}\,s^2" start={L(3, 0.4)} size={50} />
      <Rw x={160} y={345} tex="\text{big: }\dfrac{\sqrt3}{4}\cdot64=16\sqrt3" start={L(4, 0.45)} size={50} color={PURPLE} />
      <Rw x={160} y={475} tex="\text{corner: }\dfrac{\sqrt3}{4}\cdot4=\sqrt3" start={L(5, 0.4)} size={50} color="#c97f00" />
      <Rw x={160} y={610} tex="16\sqrt3-3\sqrt3=13\sqrt3" start={L(6, 0.5)} size={58} box />
      <div style={{ position: 'absolute', left: 160, top: 735, opacity: fin, transform: `scale(${0.8 + 0.2 * fin})`, transformOrigin: 'left center', background: C.green, color: '#fff', borderRadius: 999, padding: '6px 40px', display: 'flex', gap: 22, alignItems: 'center', boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>
        <span style={{ fontSize: 64, fontWeight: 900 }}>D</span>
        <Tex tex="13\sqrt3" size={72} color="#fff" />
      </div>
      <Snd at={at(scene, 6, 1) - 6} src={CHIME} volume={0.3} />
    </>
  );
};

// tile lattice for the side-2 triangles
const LAT_O: Pt = [1240, 760];
const latP = (a: number, b: number): Pt => [LAT_O[0] + 100 * a + 50 * b, LAT_O[1] - 86.6 * b];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pulse = ease(f, L(0, 0.3), 8) * (1 - ease(f, L(0, 0.75), 10));
  const grid = ease(f, L(1, 0.15), 40);
  const one = ease(f, L(2, 0.2), 12);
  const rows = [0, 1, 2].map((i) => ease(f, L(3, 0.12 + i * 0.2), 10));
  const tot = ease(f, L(3, 0.75), 12);
  const y1 = 673.4;
  const y2 = 586.8;
  const RB: Pt[][] = [
    [[1340, 760], [1540, 760], [1590, y1], [1290, y1]],
    [[1290, y1], [1590, y1], [1540, y2], [1340, y2]],
    [[1340, y2], [1540, y2], [1490, 500], [1390, 500]],
  ];
  const RC = ['rgba(60,131,246,0.28)', 'rgba(123,97,255,0.25)', 'rgba(245,159,10,0.3)'];
  const RN = [716, 630, 543];
  const lines: [Pt, Pt][] = [];
  for (let k = 0; k <= 4; k++) {
    lines.push([latP(0, k), latP(4 - k, k)]); // horizontals
    lines.push([latP(k, 0), latP(k, 4 - k)]); // "/"
    lines.push([latP(k, 0), latP(0, k)]); // "\"
  }
  const tile: Pt[] = [latP(2, 0), latP(3, 0), latP(2, 1)];
  return (
    <>
      <Stage>
        <defs>
          <clipPath id="hxclip"><polygon points={pts(HX)} /></clipPath>
        </defs>
        <Pg p={HX} fill={GREEN_FILL} />
        {RB.map((r, i) => <Pg key={i} p={r} fill={RC[i]} op={rows[i] * (1 - 0.7 * ease(f, L(4, 0.1), 10))} />)}
        <g clipPath="url(#hxclip)" opacity={grid}>
          {lines.map(([a, b], i) => <Ln key={i} a={a} b={b} color={C.ink} w={3} />)}
        </g>
        <Pg p={tile} fill="rgba(239,67,67,0.0)" />
        <Pg p={[latP(2, 0), latP(3, 0), latP(2, 1)]} fill={'rgba(33,196,93,0.55)'} stroke={C.green} w={5} op={one} />
        <text x={1490} y={738} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={30} textAnchor="middle" dominantBaseline="middle" opacity={one}>√3</text>
        {HX.map((a, i) => <Ln key={i} a={a} b={HX[(i + 1) % 6]} color={sideCol(i)} w={10} />)}
        {HX.map((a, i) => {
          const p = away(mid(a, HX[(i + 1) % 6]), cen(HX), 40);
          return <Tx key={`l${i}`} x={p[0]} y={p[1]} text={String(SIDES[i])} color={sideCol(i)} size={50} op={0.6 + 0.4 * pulse} />;
        })}
        {RN.map((y, i) => <Tx key={`n${i}`} x={1700} y={y} text={['5', '5', '3'][i]} color={C.ink} size={58} op={rows[i]} />)}
      </Stage>
      <Tag x={160} y={150} start={L(0, 0.35)} color={PURPLE} size={42}>every side: a multiple of 2</Tag>
      <Rw x={160} y={260} tex="\dfrac{\sqrt3}{4}\cdot4=\sqrt3" start={L(2, 0.4)} size={52} color={C.green} />
      <Tag x={1660} y={420} start={L(3, 0.75)} color={C.green} size={46} op={tot}>13 tiles</Tag>
      <Rw x={160} y={400} tex="13\times\sqrt3=13\sqrt3" start={L(4, 0.35)} size={56} />
      <div style={{ position: 'absolute', left: 160, top: 530, opacity: ease(f, L(4, 0.6), 12) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 48, fontWeight: 800 }}>
          <svg width={54} height={54} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          same answer
        </div>
      </div>
      <div style={{ position: 'absolute', left: 160, top: 650, maxWidth: 780, background: C.card, borderRadius: 24, padding: '16px 30px', fontSize: 44, fontWeight: 800, boxShadow: '0 6px 24px rgba(30,40,80,0.1)', ...fadeUp(f, L(5, 0.4)) }}>
        sides share a unit <span style={{ color: C.primary }}>→</span> count tiles
      </div>
    </>
  );
};

// ---------- traps ----------
const CardHead: React.FC<{ tex: string; start: number; color?: string }> = ({ tex, start, color = C.red }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 940, top: 110, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={62} color={color} />
    </div>
  );
};
const Cross: React.FC<{ x: number; y: number; op: number }> = ({ x, y, op }) =>
  op <= 0 ? null : (
    <g opacity={op} stroke={C.red} strokeWidth={12} strokeLinecap="round">
      <line x1={x - 30} y1={y - 30} x2={x + 30} y2={y + 30} />
      <line x1={x + 30} y1={y - 30} x2={x - 30} y2={y + 30} />
    </g>
  );
const regHex = (c: Pt, r: number): Pt[] => [0, 1, 2, 3, 4, 5].map((i) => [c[0] + r * Math.cos((i * Math.PI) / 3), c[1] + r * Math.sin((i * Math.PI) / 3)] as Pt);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const Cw = win(f, L(0, 0), L(2, 0));
  const Ew = win(f, L(2, 0), L(4, 0));
  const Bw = win(f, L(4, 0), L(5, 0));
  const Aw = win(f, L(5, 0), L(6, 0));
  const Sw = ease(f, L(6, 0), 12);
  const topRed = ease(f, L(0, 0.35), 12) * (1 - ease(f, L(2, 0), 10));
  // the slice climbs onto the top face and comes back
  const up = ease(f, L(1, 0.12), 26);
  const back = ease(f, L(1, 0.62), 26);
  const u = lerp(2 / 3, 1, up) - (1 / 3) * back;
  const sliceOp = (1 - ease(f, L(2, 0), 6)) * ease(f, 4, 6);
  const atTop = up * (1 - back);
  const sliceCol = atTop > 0.8 ? RED_FILL : GREEN_FILL;
  const half = ease(f, L(2, 0.2), 14);
  const cx = 1410;
  const rh = regHex([cx, 400], 130);
  const tHalf = ease(f, L(3, 0.1), 16);
  const smallHex = regHex([1200, 430], 100);
  const shift = (h: Pt[], dx: number, dy: number): Pt[] => h.map((p) => [p[0] + dx, p[1] + dy] as Pt);
  const ours = shift(HX, 160, -200);
  const bB = ease(f, L(4, 0.15), 16);
  const bO = ease(f, L(4, 0.45), 16);
  const triA: Pt[] = [[1100, 580], [1340, 580], [1220, 372]];
  const medial: Pt[] = [mid(triA[0], triA[1]), mid(triA[1], triA[2]), mid(triA[2], triA[0])];
  const aT = ease(f, L(5, 0.1), 14);
  const aC = ease(f, L(5, 0.4), 14);
  // strip chart: area never below the face line
  const x0 = 980;
  const x1 = 1840;
  const yb = 640;
  const curve: Pt[] = Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    return [lerp(x0, x1, t), yb - 440 * (2 * t - 2 * t * t)] as Pt;
  });
  const cp = ease(f, L(6, 0.15), 40);
  const shown = curve.slice(0, Math.max(2, Math.round(cp * 40) + 1));
  const chips = ease(f, L(7, 0.1), 14);
  const drop = ease(f, L(7, 0.2), 18);
  return (
    <>
      <Stage>
        <Octa topFill={`rgba(239,67,67,${0.4 * topRed})`} />
        <Slice s={hexAt(VM, u)} fill={sliceCol} stroke={atTop > 0.8 ? C.red : C.primary} op={sliceOp * (Cw > 0 || Sw === 0 ? 1 : 1) * (1 - Sw)} />
        <Slice s={hexAt(VM, 0.5)} fill={RED_FILL} stroke={C.red} op={half * Ew} />
        {/* C */}
        <Cross x={1560} y={430} op={ease(f, L(1, 0.5), 8) * Cw} />
        {/* E */}
        <g opacity={Ew * tHalf}>
          <Pg p={rh} fill={RED_FILL} stroke={C.red} w={8} />
          {rh.map((a, i) => {
            const p = away(mid(a, rh[(i + 1) % 6]), [cx, 400], 36);
            return <Tx key={i} x={p[0]} y={p[1]} text="3" color={C.red} size={44} />;
          })}
        </g>
        <Cross x={1730} y={240} op={tHalf * Ew * ease(f, L(3, 0.6), 8)} />
        {/* B */}
        <g opacity={Bw}>
          <g opacity={bB}>
            <Pg p={smallHex} fill={RED_FILL} stroke={C.red} w={8} />
            <Tx x={1200} y={430} text="2 each" color={C.red} size={40} />
            <Tx x={1200} y={580} text="regular" color={C.muted} size={36} />
          </g>
          <g opacity={bO}>
            <FlatHex h={ours} sides={SIDES} colored={1} lab={1} labSize={44} fill="rgba(12,194,129,0.2)" />
            <Tx x={1600} y={420} text="ours" color={C.primary} size={36} />
          </g>
          <Cross x={1780} y={250} op={bO} />
        </g>
        {/* A */}
        <g opacity={Aw}>
          <Pg p={triA} fill={PURPLE_SOFT} stroke={PURPLE} w={7} op={aT} />
          {[0, 1, 2].map((i) => {
            const c = [triA[i], mid(triA[i], triA[(i + 1) % 3]), mid(triA[i], triA[(i + 2) % 3])];
            return <Pg key={i} p={c} fill={RED_FILL} stroke={C.red} w={4} op={aC} />;
          })}
          <Tx x={1220} y={625} text="8" color={PURPLE} size={44} op={aT} />
          <Tx x={1085} y={495} text="4" color={C.red} size={48} op={aC} />
          <Cross x={1620} y={460} op={aC} />
        </g>
        {/* strip */}
        <g opacity={Sw}>
          <Ln a={[x0, yb]} b={[x1, yb]} color={C.muted} w={4} dash="14 10" />
          <polyline points={pts(shown)} fill="none" stroke={C.primary} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          <Tx x={x0 + 10} y={yb - 30} text="" />
          
        </g>
      </Stage>
      <div style={{ opacity: Cw }}>
        <CardHead tex="\text{C: }9\sqrt3" start={L(0, 0.05)} />
        <Rw x={940} y={230} tex="\dfrac{\sqrt3}{4}\cdot36=9\sqrt3" start={L(0, 0.45)} size={56} color={C.red} />
        <Tag x={940} y={400} start={L(1, 0.4)} color={C.red} size={42} op={ease(f, L(1, 0.4), 6)}>at a face, not 1/3 down</Tag>
      </div>
      <div style={{ opacity: Ew }}>
        <CardHead tex="\text{E: }\dfrac{27\sqrt3}{2}" start={L(2, 0.05)} />
        <Rw x={940} y={590} tex="6\times\dfrac{\sqrt3}{4}\cdot9=\dfrac{27\sqrt3}{2}" start={L(3, 0.5)} size={52} color={C.red} />
        <Tag x={940} y={740} start={L(3, 0.75)} color={C.red} size={42}>halfway, not 1/3 down</Tag>
      </div>
      <div style={{ opacity: Bw }}>
        <CardHead tex="\text{B: }6\sqrt3" start={L(4, 0.05)} />
        <Rw x={940} y={650} tex="6\times\sqrt3=6\sqrt3" start={L(4, 0.5)} size={52} color={C.red} />
        <Tag x={940} y={760} start={L(4, 0.75)} color={C.red} size={42}>only half the sides are 2</Tag>
      </div>
      <div style={{ opacity: Aw }}>
        <CardHead tex="\text{A: }4\sqrt3" start={L(5, 0.05)} />
        <Rw x={940} y={650} tex="16\sqrt3-3\cdot4\sqrt3=4\sqrt3" start={L(5, 0.5)} size={52} color={C.red} />
        <Tag x={940} y={760} start={L(5, 0.8)} color={C.red} size={42}>our corners have side 2</Tag>
      </div>
      <div style={{ opacity: Sw }}>
        <Tag x={940} y={120} start={L(6, 0.05)} color={C.primary} size={46}>level slices, face to face</Tag>
        <div style={{ position: 'absolute', left: 980, top: 668, opacity: ease(f, L(6, 0.5), 12) }}><Tex tex="\text{face }9\sqrt3" size={46} color={C.ink} /></div>
        <div style={{ position: 'absolute', right: 1920 - 1840, top: 668, opacity: ease(f, L(6, 0.5), 12) }}><Tex tex="\text{face }9\sqrt3" size={46} color={C.ink} /></div>
        <div style={{ position: 'absolute', left: 1410 - 280, top: 285, width: 560, textAlign: 'center', opacity: ease(f, L(6, 0.7), 12) }}><Tex tex="\text{halfway }\dfrac{27\sqrt3}{2}" size={46} color={C.ink} /></div>
        <div style={{ position: 'absolute', left: 940, top: 215, width: 940, textAlign: 'left', fontSize: 40, fontWeight: 800, color: C.muted, opacity: ease(f, L(6, 0.85), 12) }}>never below 9√3</div>
        {[0, 1].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 1030 + i * 230, top: 745 + drop * 0, opacity: chips, transform: `translateY(${(1 - drop) * -90}px)`, background: C.card, border: `5px solid ${C.red}`, borderRadius: 22, padding: '6px 22px', display: 'flex', gap: 12, alignItems: 'center' }}>
            <span style={{ fontWeight: 900, color: C.red, fontSize: 40 }}>{CH_LET[i]}</span>
            <Tex tex={CH_TEX[i]} size={46} color={C.red} />
          </div>
        ))}
        <div style={{ position: 'absolute', left: 1330, top: 520, opacity: chips, transform: `translateY(${(1 - drop) * -60}px)`, background: C.card, border: `5px solid ${C.green}`, borderRadius: 22, padding: '6px 22px', display: 'flex', gap: 12, alignItems: 'center' }}>
          <span style={{ fontWeight: 900, color: C.green, fontSize: 40 }}>D</span>
          <Tex tex="13\sqrt3" size={50} color={C.green} />
        </div>
        <div style={{ position: 'absolute', left: 1500, top: 765, opacity: chips }}><Tex tex="13\sqrt3>9\sqrt3" size={52} color={C.green} /></div>
      </div>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const faces = ease(f, L(1, 0.1), 14);
  const lev = ease(f, L(1, 0.5), 16);
  return (
    <>
      <Stage>
        <Octa topStroke={faces > 0 ? C.primary : undefined} botStroke={faces > 0 ? C.muted : undefined} topFill={`rgba(12,194,129,${0.12 * faces})`} botFill={`rgba(138,145,160,${0.18 * faces})`} />
        <Slice s={hexAt(VM, 0.75)} op={lev} />
        <Tx x={m6(VM)[0]} y={m6(VM)[1]} text="8" size={56} op={ease(f, L(0, 0.5), 12)} />
        <Levels n={4} labels={['d', '3d']} op={lev} />
      </Stage>
      <PromptCard x={940} y={150} w={940} size={46}>
        <span>A regular octahedron has edge length <b>8</b>. A plane parallel to two opposite faces is <b style={{ color: C.violet }}>three times as far</b> from one as from the other. What is the area of the cross-section?</span>
      </PromptCard>
      <Tag x={940} y={560} start={L(2, 0.3)} color={C.primary} size={54}>area = ?</Tag>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const br = ease(f, L(0, 0.2), 14);
  const hx = ease(f, L(3, 0.05), 16);
  const ext = ease(f, L(3, 0.25), 24);
  const lab = ease(f, L(3, 0.4), 12);
  const cor = ease(f, L(4, 0.1), 14);
  const EXT: [Pt, Pt][] = [[[1320, 760], [1240, 760]], [[1560, 760], [1640, 760]], [[1600, 691], [1640, 760]], [[1480, 483], [1440, 414]], [[1400, 483], [1440, 414]], [[1280, 691], [1240, 760]]];
  const CORN: Pt[][] = [[[1240, 760], [1320, 760], [1280, 691]], [[1560, 760], [1640, 760], [1600, 691]], [[1400, 483], [1480, 483], [1440, 414]]];
  return (
    <>
      <Stage>
        <Octa hang={[0, 0, 0]} />
        <Slice s={hexAt(VM, 0.75)} />
        <Levels n={4} op={br} />
        <g opacity={hx}>
          <Pg p={HXV} fill={GREEN_FILL} />
          {HXV.map((a, i) => <Ln key={i} a={a} b={HXV[(i + 1) % 6]} color={sideCol(i)} w={10} />)}
        </g>
        {EXT.map(([a, b], i) => <Ln key={i} a={a} b={b} color={PURPLE} w={7} p={ext} />)}
        {CORN.map((c, i) => <Pg key={i} p={c} fill={AMBER_MID} stroke={AMBER} w={4} op={cor} />)}
        {HXV.map((a, i) => {
          const p = away(mid(a, HXV[(i + 1) % 6]), cen(HXV), 68);
          return <Tx key={i} x={p[0]} y={p[1]} text={String(SIDES_V[i])} color={sideCol(i)} size={48} op={lab} />;
        })}
      </Stage>
      <Tag x={150} y={160} start={L(0, 0.4)} color={C.primary} size={44}>1/4 from the closer face</Tag>
      <Rw x={960} y={120} tex="\tfrac34\times8=6" start={L(1, 0.35)} size={54} color={PURPLE} />
      <Rw x={1400} y={120} tex="\tfrac14\times8=2" start={L(2, 0.35)} size={54} color="#c97f00" />
      <Rw x={960} y={215} tex="2+6+2=10" start={L(3, 0.45)} size={54} />
      <Rw x={930} y={318} tex="\tfrac{\sqrt3}{4}\cdot100=25\sqrt3" start={L(4, 0.05)} size={44} color={PURPLE} />
      <Rw x={1420} y={215} tex="\tfrac{\sqrt3}{4}\cdot4=\sqrt3" start={L(4, 0.2)} size={50} color="#c97f00" />
      <Rw x={1400} y={318} tex="25\sqrt3-3\sqrt3=22\sqrt3" start={L(4, 0.7)} size={44} color={C.green} />
      <Snd at={at(scene, 4, 1) - 6} src={CHIME} volume={0.3} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const a = ease(f, L(0, 0.1), 14);
  const cut = ease(f, L(0, 0.45), 14);
  const b = ease(f, L(1, 0.1), 16);
  const cor = ease(f, L(1, 0.5), 14);
  // hanging face panel scaled by 1.1 and moved to the left
  const m = (p: Pt): Pt => [(p[0] - 1150) * 1.05 + 190, (p[1] - 330) * 1.05 + 250];
  const hf = HF.map(m);
  const sm: Pt[] = [[1200, 417], [1400, 417], [1300, 590]].map((p) => m(p as Pt));
  const CORN: Pt[][] = [[[1240, 760], [1340, 760], [1290, 673]], [[1540, 760], [1640, 760], [1590, 673]], [[1390, 500], [1490, 500], [1440, 414]]];
  return (
    <>
      <Stage>
        <g opacity={a}>
          <Pg p={hf} fill={PURPLE_SOFT} stroke={PURPLE} w={6} />
          <Ln a={m([1100, 417])} b={m([1500, 417])} color={C.primary} w={4} dash="12 9" p={cut} />
          <Pg p={sm} fill={PURPLE_MID} op={cut} />
          <Ln a={m([1200, 417])} b={m([1400, 417])} color={PURPLE} w={11} p={cut} />
          <Chev a={hf[0]} b={hf[1]} n={1} op={cut} />
          <Chev a={m([1200, 417])} b={m([1400, 417])} n={1} op={cut} />
        </g>
        <g opacity={b}>
          <Pg p={BT} fill="none" stroke={PURPLE} w={7} />
          <Pg p={HX} fill={GREEN_FILL} stroke={C.primary} w={7} />
          {CORN.map((c, i) => <Pg key={i} p={c} fill={AMBER_MID} stroke={AMBER} w={4} op={cor} />)}
        </g>
      </Stage>
      <Tag x={200} y={690} start={L(0, 0.5)} color={PURPLE} size={42}>similar triangles</Tag>
      <Tag x={1180} y={300} start={L(1, 0.5)} color={C.primary} size={42}>big triangle, corners cut off</Tag>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause(false),
  'sol1-faces': Sol1Faces,
  'sol1-cut': Sol1Cut,
  'sol1-hex': Sol1Hex,
  'sol1-area': Sol1Area,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause(true),
  'variant-ans': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): octahedron, green slice with a red "?", hook "Think It's 9√3?". No answer.
export const Thumb: React.FC = () => {
  const s = hexAt(VT, 2 / 3);
  const m = away(mid(VT.T150, VT.T270), cen(faceOf(VT, TOPF)), 34);
  const c = cen(s);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="a">It&apos;s <Tex tex="9\sqrt3" size={96} color={C.red} />?</span>]}>
      <svg viewBox="100 250 470 470" style={{ width: '100%', height: '100%' }}>
        <Octa v={VT} topFill="rgba(12,194,129,0.10)" botFill="rgba(138,145,160,0.14)" w={6} />
        <Slice s={s} w={7} />
        <Tx x={m[0]} y={m[1]} text="6" size={52} />
        <Tx x={c[0] + 6} y={c[1] + 6} text="?" color={C.red} size={110} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
