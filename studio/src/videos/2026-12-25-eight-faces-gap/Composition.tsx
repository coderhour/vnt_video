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

export const SLUG = '2026-12-25-eight-faces-gap';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (coordinates from brief.md) ----------
type V = Record<string, Pt>;
const ST: V = { T: [480, 202], Bt: [480, 758], P: [566, 567], Q: [760, 454], R: [394, 393], U: [200, 506] };
const O: Pt = [480, 480];
const M: Pt = [663, 510];
const N: Pt = [297, 450];
const F: Pt = [602, 407];
const G: Pt = [358, 553];
const IS: V = { T: [560, 180], Bt: [560, 760], P: [646, 509], Q: [840, 458], R: [474, 431], U: [280, 482] };
const IL: V = { T: [1105, 437], Bt: [1555, 749], P: [1513, 447], Q: [1372, 393], R: [1147, 739], U: [1288, 793] };
const TH: V = { T: [96, 274], Bt: [564, 576], P: [521, 293], Q: [373, 194], R: [139, 557], U: [287, 656] };
const HID_STAND: string[][] = [['R', 'T'], ['Q', 'R'], ['R', 'U'], ['Bt', 'R']];
const HID_LYING: string[][] = [['Bt', 'Q'], ['Bt', 'R'], ['Q', 'R']];
const EDGES: [string, string][] = [['T', 'P'], ['T', 'Q'], ['T', 'R'], ['T', 'U'], ['Bt', 'P'], ['Bt', 'Q'], ['Bt', 'R'], ['Bt', 'U'], ['P', 'Q'], ['Q', 'R'], ['R', 'U'], ['U', 'P']];
const FACES: string[][] = [['T', 'P', 'Q'], ['T', 'Q', 'R'], ['T', 'R', 'U'], ['T', 'U', 'P'], ['Bt', 'P', 'Q'], ['Bt', 'Q', 'R'], ['Bt', 'R', 'U'], ['Bt', 'U', 'P']];
const key = (a: string[]) => a.join('-');
const skey = (a: string, b: string) => [a, b].sort().join('-');

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const away = (m: Pt, c: Pt, d: number): Pt => {
  const x = m[0] - c[0];
  const y = m[1] - c[1];
  const l = Math.hypot(x, y) || 1;
  return [m[0] + (x / l) * d, m[1] + (y / l) * d];
};
const pts = (a: Pt[]) => a.map((p) => `${p[0]},${p[1]}`).join(' ');
const cen3 = (v: V, f: string[]): Pt => [f.reduce((s, k) => s + v[k][0], 0) / f.length, f.reduce((s, k) => s + v[k][1], 0) / f.length];

const PURPLE = C.violet;
const AMBER = C.amber;
const GREEN_FILL = 'rgba(12, 194, 129, 0.35)';
const GREEN_SOFT = 'rgba(12, 194, 129, 0.2)';
const RED_FILL = 'rgba(239, 67, 67, 0.3)';
const PURPLE_SOFT = 'rgba(123, 97, 255, 0.2)';
const PURPLE_MID = 'rgba(123, 97, 255, 0.4)';
const AMBER_SOFT = 'rgba(245, 159, 10, 0.28)';
const BLUE_SOFT = 'rgba(60, 131, 246, 0.26)';
const BLUE = '#3c83f6';
const EDGE = '#7d879c';

// ---------- svg primitives (inside <Stage>) ----------
const Pg: React.FC<{ p: Pt[]; fill?: string; stroke?: string; w?: number; op?: number; dash?: string }> = ({ p, fill = 'none', stroke = 'none', w = 5, op = 1, dash }) =>
  op <= 0 ? null : <polygon points={pts(p)} fill={fill} stroke={stroke} strokeWidth={w} strokeDasharray={dash} opacity={op} strokeLinejoin="round" />;

const Ln: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; dash?: string; p?: number; op?: number }> = ({ a, b, color = C.ink, w = 5, dash, p = 1, op = 1 }) =>
  p <= 0 || op <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], p)} y2={lerp(a[1], b[1], p)} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op} />;

const Dot: React.FC<{ p: Pt; color?: string; r?: number; op?: number }> = ({ p, color = C.ink, r = 9, op = 1 }) => (op <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={op} />);

const Tx: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; op?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ x, y, text, color = C.ink, size = 48, op = 1, anchor = 'middle' }) =>
  op <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={op} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

/** Right-angle mark at v between the directions to a and b. */
const Rt: React.FC<{ v: Pt; a: Pt; b: Pt; s?: number; color?: string; op?: number }> = ({ v, a, b, s = 26, color = C.ink, op = 1 }) => {
  if (op <= 0) return null;
  const ua = [a[0] - v[0], a[1] - v[1]];
  const ub = [b[0] - v[0], b[1] - v[1]];
  const la = Math.hypot(ua[0], ua[1]);
  const lb = Math.hypot(ub[0], ub[1]);
  const p1 = [v[0] + (ua[0] / la) * s, v[1] + (ua[1] / la) * s];
  const p2 = [p1[0] + (ub[0] / lb) * s, p1[1] + (ub[1] / lb) * s];
  const p3 = [v[0] + (ub[0] / lb) * s, v[1] + (ub[1] / lb) * s];
  return <path d={`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]}`} fill="none" stroke={color} strokeWidth={4} opacity={op} />;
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
type Fc = { fill?: string; stroke?: string; dash?: string; w?: number; op?: number };
const Solid: React.FC<{ v: V; hid: string[][]; fc?: Record<string, Fc>; sep?: number; edgeOp?: number; w?: number; baseFill?: string; extra?: React.ReactNode }> = ({ v, hid, fc = {}, sep = 0, edgeOp = 1, w = 5, baseFill, extra }) => {
  const hs = new Set(hid.map(([a, b]) => skey(a, b)));
  const grp = (names: string[]) => (names.includes('T') ? -sep : names.includes('Bt') ? sep : 0);
  return (
    <g>
      {baseFill && sep > 0 && <Pg p={[v.P, v.Q, v.R, v.U]} fill={baseFill} stroke={PURPLE} w={5} dash="12 8" />}
      {FACES.map((f) => {
        const c = fc[key(f)];
        if (!c) return null;
        return (
          <g key={key(f)} transform={`translate(0 ${grp(f)})`}>
            <Pg p={f.map((k) => v[k])} fill={c.fill ?? 'none'} stroke={c.stroke ?? 'none'} w={c.w ?? 7} dash={c.dash} op={c.op ?? 1} />
          </g>
        );
      })}
      {EDGES.map(([a, b]) => (
        <g key={a + b} transform={`translate(0 ${grp([a, b])})`}>
          <line x1={v[a][0]} y1={v[a][1]} x2={v[b][0]} y2={v[b][1]} stroke={EDGE} strokeWidth={w} strokeLinecap="round" strokeDasharray={hs.has(skey(a, b)) ? '14 10' : undefined} opacity={edgeOp} />
        </g>
      ))}
      {extra}
    </g>
  );
};
const NEAR = 'T-P-Q';
const FAR = 'Bt-R-U';
const nearFar = (a = 1): Record<string, Fc> => ({ [NEAR]: { fill: GREEN_FILL, op: a }, [FAR]: { fill: PURPLE_SOFT, stroke: PURPLE, dash: '14 10', w: 6, op: a } });
const upperFaces = (fill: string, op = 1): Record<string, Fc> => Object.fromEntries(FACES.filter((f) => f[0] === 'T').map((f) => [key(f), { fill, op }]));
const lowerFaces = (fill: string, op = 1): Record<string, Fc> => Object.fromEntries(FACES.filter((f) => f[0] === 'Bt').map((f) => [key(f), { fill, op }]));

// ---------- html helpers ----------
const Rw: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; moveAt?: number; y2?: number; size?: number; color?: string; box?: boolean; c?: boolean; bg?: boolean }> = ({ x, y, tex, start, end, moveAt, y2, size = 48, color = C.ink, box, c, bg }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  const yy = moveAt === undefined || y2 === undefined ? y : lerp(y, y2, ease(f, moveAt, 16));
  return (
    <div style={{ position: 'absolute', left: x, top: yy, whiteSpace: 'nowrap', opacity: o, transform: `${c ? 'translate(-50%,-50%) ' : ''}translateY(${(1 - ease(f, start, 14)) * 24}px)`, ...(bg ? { background: 'rgba(246,247,251,0.9)', borderRadius: 14, padding: '0 10px' } : {}), ...(box ? { border: `6px solid ${C.green}`, borderRadius: 20, padding: '4px 24px', background: C.card } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color: string; children: React.ReactNode; size?: number }> = ({ x, y, start, end, color, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  const op = end === undefined ? 1 : 1 - ease(f, end, 10);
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

const win = (f: number, s: number, e: number) => ease(f, s, 12) * (1 - ease(f, e - 10, 10));

const CH_LET = ['A', 'B', 'C', 'D', 'E'];
const CH_TEX = ['3\\sqrt3', '6', '3\\sqrt6', '6\\sqrt2', '9\\sqrt2'];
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

/** Inset transform: the stage view (centre O) shrunk to scale k, centred at c. */
const inset = (c: Pt, k: number, o: Pt = O) => `translate(${c[0]} ${c[1]}) scale(${k}) translate(${-o[0]} ${-o[1]})`;

const SIDES9: [string, string][] = [['T', 'P'], ['T', 'Q'], ['T', 'U'], ['Bt', 'P'], ['Bt', 'Q'], ['Bt', 'U'], ['P', 'Q'], ['U', 'P']];

// flat true-shape rhombus (50 px/unit)
const RH: Pt[] = [[480, 152], [705, 470], [480, 788], [255, 470]];
const RC: Pt = [480, 470];
const GAP: [Pt, Pt] = [[630, 364], [330, 576]];
const FlatRhombus: React.FC<{ sides?: number; diag?: number; gap?: number; fill?: string }> = ({ sides = 0, diag = 1, gap = 0, fill = BLUE_SOFT }) => (
  <g>
    <Pg p={RH} fill={fill} stroke={BLUE} w={6} />
    <Ln a={RH[0]} b={RH[2]} color={C.muted} w={4} dash="12 9" p={diag} />
    <Ln a={RH[3]} b={RH[1]} color={C.muted} w={4} dash="12 9" p={diag} />
    <Ln a={RH[0]} b={RH[1]} color={C.primary} w={12} op={sides} />
    <Ln a={RH[2]} b={RH[3]} color={PURPLE} w={12} op={sides} />
    <Ln a={GAP[0]} b={GAP[1]} color={AMBER} w={8} p={gap} />
    <Rt v={GAP[0]} a={GAP[1]} b={RH[1]} color={C.ink} op={gap} />
    <Rt v={GAP[1]} a={GAP[0]} b={RH[3]} color={C.ink} op={gap} />
  </g>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const lay = ease(f, L(0, 0.55), 14);
  const l1 = ease(f, L(1, 0.2), 16);
  const l2 = ease(f, L(1, 0.5), 16);
  const br = ease(f, L(1, 0.7), 14);
  return (
    <>
      <Stage>
        <line x1={120} y1={760} x2={1760} y2={760} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
        <Solid v={IS} hid={HID_STAND} />
        <g opacity={lay} transform={`translate(0 ${-20 * (1 - lay)})`}>
          <Solid v={IL} hid={HID_LYING} />
        </g>
        <Ln a={[560, 180]} b={[1700, 180]} color={C.muted} w={3} dash="10 8" p={l1} />
        <Ln a={[1105, 426]} b={[1700, 426]} color={C.muted} w={3} dash="10 8" p={l2} />
        <VBr x={1620} y0={426} y1={760} color={AMBER} op={br} />
        <Tx x={1700} y={593} text="?" color={AMBER} size={100} op={br} />
      </Stage>
    </>
  );
};

const QTEXT = 'A solid has eight faces, each an equilateral triangle with side 9. It is made of two square pyramids joined at their square bases. What is the ';
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const nine = ease(f, L(0, 0.55), 12);
  const flash = ease(f, L(0, 0.5), 8) * (1 - ease(f, L(0, 0.78), 10));
  const sep = 30 * (ease(f, L(1, 0.35), 14) * (1 - ease(f, L(1, 0.75), 14)));
  const base = ease(f, L(1, 0.3), 14) * (1 - ease(f, L(1, 0.9), 14));
  const nf = ease(f, L(2, 0.2), 14);
  const lab = away(mid(ST.P, ST.Q), O, 44);
  const fc: Record<string, Fc> = {};
  FACES.forEach((fa) => { fc[key(fa)] = { fill: BLUE_SOFT, op: flash }; });
  if (nf > 0) Object.assign(fc, nearFar(nf));
  return (
    <>
      <Stage>
        <Solid v={ST} hid={HID_STAND} sep={sep} baseFill={base > 0.05 ? `rgba(123,97,255,${0.25 * base})` : undefined} fc={fc} />
        <Tx x={lab[0]} y={lab[1]} text="9" size={56} op={nine} />
      </Stage>
      <PromptCard x={1000} y={110} w={880} size={40}>
        <span>{QTEXT}<Mark on={L(2, 0.3)}>distance between two opposite faces</Mark> of this solid?</span>
      </PromptCard>
      {[0, 1, 2].map((i) => <Chip key={i} x={1000 + i * 290} y={500} i={i} start={L(3, 0.2 + i * 0.22)} />)}
      <Chip x={1000} y={620} i={3} start={L(4, 0.1)} />
      <Chip x={1290} y={620} i={4} start={L(4, 0.45)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const labsOut = 1 - ease(f, L(1, 0.15), 10);
  const lines = ease(f, L(1, 0.15), 24);
  const far = ease(f, L(1, 0.5), 14);
  const gp = ease(f, L(2, 0.3), 16);
  const fc: Record<string, Fc> = far > 0 ? nearFar(far) : {};
  const lc = (L(0, 0.9) - L(0, 0.05)) / 8;
  return (
    <>
      <Stage>
        <Solid v={ST} hid={HID_STAND} fc={fc} />
        {SIDES9.map(([a, b], i) => {
          const p = away(mid(ST[a], ST[b]), O, 36);
          return <Tx key={a + b} x={p[0]} y={p[1]} text="9" size={46} op={ease(f, L(0, 0.05) + i * lc, 8) * labsOut} />;
        })}
        <Ln a={ST.T} b={ST.Bt} color={PURPLE} w={4} dash="12 9" p={lines} />
        <Ln a={ST.P} b={ST.R} color={PURPLE} w={4} dash="12 9" p={lines} />
        <Ln a={ST.Q} b={ST.U} color={PURPLE} w={4} dash="12 9" p={lines} />
        <Dot p={O} color={PURPLE} r={10} op={lines} />
        <Ln a={F} b={G} color={AMBER} w={8} dash="14 9" p={gp} />
        <g transform={inset([1600, 575], 0.5, [1330, 600])} opacity={ease(f, L(2, 0.4), 14)}>
          <Solid v={IL} hid={HID_LYING} fc={{ [NEAR]: { fill: GREEN_FILL }, [FAR]: { fill: PURPLE_SOFT } }} w={7} />
          <VBr x={1620} y0={426} y1={760} color={AMBER} w={8} />
          <Tx x={1665} y={593} text="?" color={AMBER} size={110} />
        </g>
      </Stage>
      <Tag x={1000} y={110} start={L(0, 0.55)} color={C.violet} size={46}>regular octahedron</Tag>
      <Tag x={1000} y={230} start={L(1, 0.55)} color={C.primary} size={46}>opposite faces are parallel</Tag>
      <Tag x={1000} y={350} start={L(2, 0.45)} color={AMBER} size={52}>gap = ?</Tag>
    </>
  );
};

const Pause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Solid v={ST} hid={HID_STAND} fc={nearFar()} />
        {variant ? (
          <>
            <VBr x={130} y0={202} y1={758} />
            <Tx x={86} y={480} text="6" size={56} />
          </>
        ) : (
          <Tx x={away(mid(ST.P, ST.Q), O, 44)[0]} y={away(mid(ST.P, ST.Q), O, 44)[1]} text="9" size={56} />
        )}
      </Stage>
      <div style={{ position: 'absolute', left: 960, top: 120, width: 920, fontSize: 44, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 6) }}>
        {variant ? 'Tip to tip is 6. What is the distance between two opposite faces?' : 'Edge 9. What is the distance between two opposite faces?'}
      </div>
      {!variant && [0, 1, 2, 3, 4].map((i) => <Chip key={i} x={960} y={260 + i * 98} i={i} start={4} size={48} />)}
      <Countdown scene={scene} seconds={5} x={variant ? 1440 : 1560} y={variant ? 560 : 560} tick={TICK} />
    </>
  );
};

const Sol1Height: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const up = ease(f, L(0, 0.2), 14);
  const sq = ease(f, L(1, 0.05), 14);
  const dg = ease(f, L(1, 0.35), 24);
  const half = ease(f, L(2, 0.25), 16);
  const tri = ease(f, L(3, 0.2), 16);
  const SQ: Pt[] = [[1050, 190], [1320, 190], [1320, 460], [1050, 460]];
  const TR: Pt[] = [[1480, 460], [1671, 460], [1480, 269]];
  const fc: Record<string, Fc> = { ...upperFaces(PURPLE_SOFT, up) };
  return (
    <>
      <Stage>
        <Solid v={ST} hid={HID_STAND} fc={fc} />
        <Pg p={[O, ST.P, ST.T]} fill={AMBER_SOFT} op={tri} />
        <Ln a={O} b={ST.T} color={AMBER} w={8} dash="14 9" p={up} />
        <Dot p={O} color={AMBER} r={10} op={up} />
        <Tx x={452} y={330} text="height ?" color={AMBER} size={44} op={up} anchor="end" />
        <g transform="translate(0 -80)">
        <g opacity={sq}>
          <Pg p={SQ} fill={GREEN_SOFT} stroke={C.primary} w={6} />
          <Tx x={1185} y={158} text="9" size={46} />
          <Tx x={1360} y={325} text="9" size={46} />
        </g>
        <Ln a={SQ[3]} b={SQ[1]} color={C.ink} w={6} p={dg} />
        <Ln a={[1185, 325]} b={SQ[1]} color={AMBER} w={12} p={half} />
        <Dot p={[1185, 325]} color={AMBER} op={half} />
        <g opacity={tri}>
          <Pg p={TR} fill={AMBER_SOFT} stroke={C.ink} w={6} />
          <Rt v={TR[0]} a={TR[1]} b={TR[2]} s={30} />
          <Tx x={1640} y={330} text="9" size={50} />
        </g>
        </g>
      </Stage>
      <Rw x={1240} y={335} tex="9\sqrt2" c start={L(1, 0.5)} bg size={44} />
      <Rw x={1135} y={178} tex="\dfrac{9\sqrt2}{2}" c start={L(2, 0.3)} bg size={42} color="#c97f00" />
      <Rw x={1575} y={448} tex="\dfrac{9\sqrt2}{2}" c start={L(3, 0.35)} size={42} color="#c97f00" />
      <Rw x={1415} y={340} tex="\dfrac{9\sqrt2}{2}" c start={L(5, 0.55)} size={42} color={C.green} />
      <Rw x={1000} y={500} tex="9^2=81" start={L(4, 0.2)} end={L(5, 0)} size={48} />
      <Rw x={1000} y={565} tex="\left(\dfrac{9\sqrt2}{2}\right)^2=\dfrac{162}{4}=\dfrac{81}{2}" start={L(4, 0.45)} end={L(5, 0)} size={48} color="#c97f00" />
      <Rw x={1000} y={600} tex="81-\dfrac{81}{2}=\dfrac{81}{2}" start={L(5, 0.25)} size={48} color={C.green} />
    </>
  );
};

const Sol1Volume: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const up = ease(f, L(0, 0.35), 14);
  const lo = ease(f, L(1, 0.2), 14);
  return (
    <>
      <Stage>
        <Solid v={ST} hid={HID_STAND} fc={{ ...upperFaces(PURPLE_SOFT, up), ...lowerFaces(AMBER_SOFT, lo) }} />
      </Stage>
      <Rw x={1000} y={260} tex="\dfrac13\cdot81\cdot\dfrac{9\sqrt2}{2}=\dfrac{243\sqrt2}{2}" start={L(0, 0.4)} size={48} />
      <Rw x={1000} y={100} tex="V=243\sqrt2" start={L(1, 0.5)} size={56} box />
    </>
  );
};

const PYR: Pt[][] = [[O, ST.T, ST.P], [O, ST.P, ST.Q], [O, ST.Q, ST.T], [ST.T, ST.P, ST.Q]];
const DV: Pt = [77, -46];
const sh = (p: Pt, k = 1): Pt => [p[0] + DV[0] * k, p[1] + DV[1] * k];
const Sol1Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const six = ease(f, L(0, 0.35), 24);
  const sl = ease(f, L(1, 0.25), 20);
  const hh = ease(f, L(2, 0.3), 14);
  const corners = [ST.T, ST.Bt, ST.P, ST.Q, ST.R, ST.U];
  const k = sl;
  return (
    <>
      <Stage>
        <Solid v={ST} hid={HID_STAND} />
        {corners.map((c, i) => <Ln key={i} a={O} b={c} color={C.muted} w={4} dash="12 9" p={six} op={1 - 0.5 * sl} />)}
        <Dot p={O} color={C.muted} op={six} />
        <g opacity={sl}>
          {PYR.map((t, i) => <Pg key={i} p={t.map((p) => sh(p, k))} fill={i === 3 ? GREEN_FILL : GREEN_SOFT} stroke={C.primary} w={5} />)}
        </g>
        <Ln a={sh(O, k)} b={sh(F, k)} color={AMBER} w={9} p={hh} />
        <Tx x={sh(F, k)[0] + 44} y={sh(F, k)[1] + 14} text="d" color={AMBER} size={56} op={hh} />
        <Rt v={sh(F, k)} a={sh(O, k)} b={sh(ST.P, k)} s={22} op={hh} />
        <g opacity={hh}>
          <Ln a={[1060, 700]} b={[1460, 700]} color={C.primary} w={9} />
          <Ln a={[1060, 700]} b={[1260, 440]} color={C.primary} w={5} />
          <Ln a={[1460, 700]} b={[1260, 440]} color={C.primary} w={5} />
          <Ln a={[1260, 440]} b={[1260, 700]} color={AMBER} w={9} dash="14 9" />
          <Rt v={[1260, 700]} a={[1260, 440]} b={[1460, 700]} s={26} />
          <Tx x={1292} y={575} text="d" color={AMBER} size={56} anchor="start" />
          <Tx x={1260} y={745} text="one face = the base" color={C.muted} size={36} />
        </g>
      </Stage>
      <Tag x={1000} y={120} start={L(1, 0.4)} color={C.violet} size={56}>× 8</Tag>
      <Tag x={1000} y={330} start={L(2, 0.05)} color={AMBER} size={44} end={L(2, 0.99)}>side view of one pyramid</Tag>
      <Rw x={1000} y={235} tex="\text{face}=\dfrac{\sqrt3}{4}\cdot81=\dfrac{81\sqrt3}{4}" start={L(3, 0.35)} size={48} />
    </>
  );
};

const Sol1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g1 = ease(f, L(5, 0.1), 14);
  const g2 = ease(f, L(5, 0.55), 14);
  const A = (i: number) => ({ start: L(i, 0.25) });
  return (
    <>
      <Stage>
        <Solid v={ST} hid={HID_STAND} fc={nearFar(0.8)} />
        <Ln a={F} b={O} color={AMBER} w={8} dash="14 9" p={g1} />
        <Ln a={O} b={G} color={AMBER} w={8} dash="14 9" p={g2} />
        <Dot p={O} color={AMBER} r={10} op={g1} />
        <Tx x={572} y={398} text="d" color={AMBER} size={54} op={g1} />
        <Tx x={425} y={548} text="d" color={AMBER} size={54} op={g2} />
      </Stage>
      <Rw x={1000} y={90} tex="V=243\sqrt2" start={0} size={52} box />
      <Rw x={1000} y={215} tex="8\cdot\dfrac13\cdot\text{face}\cdot d=V" {...A(0)} end={L(4, 0)} size={48} />
      <Rw x={1000} y={345} tex="\dfrac83\cdot\dfrac{81\sqrt3}{4}=54\sqrt3" {...A(1)} end={L(4, 0)} size={48} />
      <Rw x={1000} y={485} tex="54\sqrt3\,d=243\sqrt2" {...A(2)} end={L(4, 0)} size={48} />
      <Rw x={1000} y={570} tex="d=\dfrac{243\sqrt2}{54\sqrt3}=\dfrac{9\sqrt2}{2\sqrt3}" {...A(3)} moveAt={L(4, 0)} y2={215} end={L(6, 0)} size={48} />
      <Rw x={1000} y={705} tex="243\div54=\dfrac92" {...A(3)} end={L(4, 0)} size={48} color={C.muted} />
      <Rw x={1000} y={385} tex="\dfrac{9\sqrt2}{2\sqrt3}\cdot\dfrac{\sqrt3}{\sqrt3}=\dfrac{9\sqrt6}{6}=\dfrac{3\sqrt6}{2}" {...A(4)} size={44} />
      <Rw x={1000} y={545} tex="2d=3\sqrt6" start={L(6, 0.25)} size={56} color={C.green} />
      <Tag x={1000} y={660} start={L(6, 0.45)} color={C.green} size={70}>C &nbsp;3√6</Tag>
      <Snd at={at(scene, 6, 1) - 6} src={CHIME} />
    </>
  );
};

const Sol2Slice: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const dots = ease(f, L(0, 0.35), 10);
  const rh = ease(f, L(0, 0.6), 16);
  const flat = ease(f, L(1, 0.1), 18);
  const stg = 1 - flat;
  const labs = ease(f, L(1, 0.5), 14) * (1 - ease(f, L(4, 0.1), 10));
  const hl = ease(f, L(2, 0.25), 14);
  const rm = ease(f, L(3, 0.35), 14);
  const sd = ease(f, L(4, 0.15), 14);
  const gp = ease(f, L(4, 0.5), 16);
  const sl: Pt[] = [ST.T, M, ST.Bt, N];
  const SliceShape: React.FC<{ a: number }> = ({ a }) => (
    <g opacity={a}>
      <Pg p={sl} fill={BLUE_SOFT} />
      <Ln a={ST.T} b={M} color={BLUE} w={6} />
      <Ln a={M} b={ST.Bt} color={BLUE} w={6} />
      <Ln a={ST.Bt} b={N} color={BLUE} w={6} dash="12 8" />
      <Ln a={N} b={ST.T} color={BLUE} w={6} dash="12 8" />
    </g>
  );
  return (
    <>
      <Stage>
        <g opacity={stg}>
          <Solid v={ST} hid={HID_STAND} />
          <Dot p={M} color={BLUE} op={dots} />
          <Dot p={N} color={BLUE} op={dots} />
          <SliceShape a={rh} />
        </g>
        <g opacity={flat}>
          <FlatRhombus sides={sd} gap={gp} />
          <Ln a={RH[3]} b={RH[1]} color={C.ink} w={4} dash="12 9" op={labs} />
        </g>
        <g opacity={flat} transform={inset([1560, 470], 0.5)}>
          <Solid v={ST} hid={HID_STAND} w={7} />
          <SliceShape a={1} />
          <Ln a={ST.T} b={M} color={AMBER} w={12} p={hl} />
          <Ln a={N} b={M} color={C.ink} w={6} dash="10 8" op={rm} />
          <Rt v={M} a={ST.Q} b={N} s={46} op={rm} />
          <Rt v={M} a={ST.P} b={ST.T} s={46} op={rm} />
        </g>
        <Ln a={RH[0]} b={RH[1]} color={AMBER} w={12} p={hl} op={flat * (1 - sd)} />
        <Tx x={480} y={444} text="9" size={48} op={labs} />
      </Stage>
      <Rw x={480} y={610} tex="9\sqrt2" c start={L(1, 0.65)} bg size={44} end={L(4, 0.1)} />
      <Rw x={690} y={265} tex="\dfrac{9\sqrt3}{2}" c start={L(2, 0.35)} size={42} color="#c97f00" end={L(4, 0.1)} />
      <Rw x={530} y={535} tex="\text{gap}" c start={L(4, 0.55)} size={50} color="#c97f00" />
      <Tag x={1000} y={730} start={L(1, 0.75)} color={C.muted} size={36}>9 across = a side of the square</Tag>
    </>
  );
};

const Sol2Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pulse = ease(f, L(1, 0.2), 10) * (1 - ease(f, L(1, 0.7), 14));
  return (
    <>
      <Stage>
        <FlatRhombus sides={1} gap={1} />
        <Ln a={RH[0]} b={RH[1]} color={C.primary} w={12 + 8 * pulse} />
        <Tx x={480} y={420} text="9" size={46} op={ease(f, 0, 8) * (1 - ease(f, L(1, 0), 8))} />
      </Stage>
      <Rw x={470} y={560} tex="\text{gap}" c start={0} size={50} color="#c97f00" />
      <Rw x={1000} y={110} tex="\dfrac12\cdot9\cdot9\sqrt2=\dfrac{81\sqrt2}{2}" start={L(0, 0.35)} size={48} />
      <Rw x={1000} y={260} tex="\dfrac{9\sqrt3}{2}\cdot\text{gap}=\dfrac{81\sqrt2}{2}" start={L(1, 0.25)} size={48} />
      <Rw x={1000} y={420} tex="\text{gap}=\dfrac{9\sqrt2}{\sqrt3}=\dfrac{9\sqrt6}{3}=3\sqrt6" start={L(2, 0.3)} size={48} color={C.green} />
      <Tag x={1000} y={600} start={L(2, 0.7)} color={C.green} size={44}>same answer as Solution 1</Tag>
      <Tag x={1000} y={720} start={L(3, 0.4)} color={C.violet} size={42}>true length in one flat slice</Tag>
      <Snd at={at(scene, 2, 1) - 6} src={CHIME} />
    </>
  );
};

const TCard: React.FC<{ y: number; start: number; letter: string; tex: string; note: string; color?: string; tex2?: string; t2?: number; noteAt?: number; tex3?: string; t3?: number }> = ({ y, start, letter, tex, note, color = C.red, tex2, t2, noteAt, tex3, t3 }) => {
  const f = useCurrentFrame();
  if (ease(f, start, 12) <= 0) return null;
  const na = noteAt === undefined ? 1 : ease(f, noteAt, 12);
  return (
    <div style={{ position: 'absolute', left: 980, top: y, width: 900, background: C.card, borderRadius: 24, padding: '8px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', borderLeft: `10px solid ${color}`, ...fadeUp(f, start) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap', fontSize: 38, fontWeight: 800 }}>
        <span style={{ color: C.violet, fontWeight: 900, fontSize: 44 }}>{letter}</span>
        <Tex tex={tex} size={48} />
        <span style={{ color, fontWeight: 900, fontSize: 44 }}>✗</span>
        <span style={{ opacity: na, color: C.ink }}>{note}</span>
      </div>
      {tex2 && t2 !== undefined && ease(f, t2, 12) > 0 && (
        <div style={{ opacity: ease(f, t2, 12), marginTop: 2 }}><Tex tex={tex2} size={48} color={C.ink} /></div>
      )}
      {tex3 && t3 !== undefined && ease(f, t3, 12) > 0 && (
        <div style={{ opacity: ease(f, t3, 12), marginTop: 2 }}><Tex tex={tex3} size={48} color={C.green} /></div>
      )}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const e = ease(f, L(0, 0.35), 14);
  const a = ease(f, L(1, 0.4), 14);
  const aOff = 1 - ease(f, L(3, 0), 10);
  const b = ease(f, L(3, 0.35), 14);
  const pulse = ease(f, L(4, 0.0), 8) * (1 - ease(f, L(4, 0.4), 10));
  const real = ease(f, L(4, 0.5), 14);
  const h1 = ease(f, L(7, 0.2), 14);
  const h2 = ease(f, L(7, 0.65), 14);
  const F2: Pt = [415, 610];
  const fc: Record<string, Fc> = {};
  if (b > 0 && real < 1) { fc[NEAR] = { fill: RED_FILL, op: b * (1 - real) }; fc['Bt-U-P'] = { fill: RED_FILL, op: b * (1 - real) }; }
  if (real > 0) Object.assign(fc, nearFar(real));
  return (
    <>
      <Stage>
        <Solid v={ST} hid={HID_STAND} fc={fc} />
        <Ln a={ST.T} b={ST.Bt} color={C.red} w={9} p={e} op={1 - ease(f, L(1, 0), 10)} />
        <Ln a={F} b={ST.P} color={C.red} w={9} p={a} op={aOff} />
        <Dot p={F} color={C.red} op={a * aOff} />
        <Dot p={F} color={C.red} op={b * (1 - real)} r={11} />
        <Dot p={F2} color={C.red} op={b * (1 - real)} r={11} />
        <Ln a={F} b={F2} color={C.red} w={8} dash="12 8" p={b} op={1 - real} />
        <Tx x={560} y={520} text="6" color={C.red} size={54} op={b * (1 - real)} />
        <Dot p={ST.P} color={AMBER} r={9 + 14 * pulse} op={Math.max(pulse, b * (1 - real) * 0.8)} />
        <Ln a={F} b={O} color={C.red} w={9} p={h1} op={1 - h2} />
        <Dot p={O} color={AMBER} r={10 + 8 * (h1 * (1 - h2))} op={h1} />
        <Ln a={O} b={G} color={C.green} w={9} p={h2} />
        <Ln a={F} b={O} color={C.red} w={9} op={h2} />
        <Dot p={G} color={C.green} op={h2} />
      </Stage>
      <TCard y={110} start={L(0, 0.3)} letter="E" tex="9\sqrt2" note="tip to tip" />
      <TCard y={200} start={L(1, 0.35)} letter="A" tex="3\sqrt3" note="stays inside one face" noteAt={L(2, 0.2)} tex2="(9\sqrt3\div2)\times2\div3=3\sqrt3" t2={L(1, 0.5)} />
      <TCard y={365} start={L(3, 0.3)} letter="B" tex="6" note="faces share a corner" noteAt={L(3, 0.7)} />
      <TCard y={460} start={L(5, 0.3)} letter="D" tex="6\sqrt2" note="" tex2="9\sqrt2\times2\div3=6\sqrt2" t2={L(5, 0.45)} tex3="9\sqrt2\div\sqrt3=3\sqrt6" t3={L(6, 0.35)} />
      <TCard y={688} start={L(7, 0.15)} letter="½" tex="\dfrac{3\sqrt6}{2}" note="only to the center" color={AMBER} />
      <Tag x={60} y={110} start={L(4, 0.5)} end={L(5, 0)} color={C.green} size={40}>no shared corner</Tag>
    </>
  );
};

const VQ = 'Another solid: eight equilateral triangle faces, all the same size, made of two square pyramids joined at their bases. Tip to tip it measures 6. What is the ';
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const br = ease(f, L(1, 0.5), 14);
  const fa = ease(f, L(2, 0.25), 14);
  return (
    <>
      <Stage>
        <Solid v={ST} hid={HID_STAND} fc={fa > 0 ? nearFar(fa) : {}} />
        <VBr x={130} y0={202} y1={758} op={br} />
        <Tx x={86} y={480} text="6" size={56} op={br} />
      </Stage>
      <PromptCard x={1000} y={110} w={880} size={40}>
        <span>{VQ}<Mark on={L(2, 0.3)}>distance between two opposite faces</Mark>?</span>
      </PromptCard>
      <Tag x={1000} y={520} start={L(2, 0.5)} color={AMBER} size={56}>gap = ?</Tag>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const lab = ease(f, L(0, 0.15), 14);
  const g1 = ease(f, L(3, 0.6), 14);
  return (
    <>
      <Stage>
        <Solid v={ST} hid={HID_STAND} fc={nearFar(0.7)} />
        <Ln a={O} b={ST.T} color={AMBER} w={8} dash="14 9" p={lab} />
        <Ln a={O} b={ST.P} color={AMBER} w={8} dash="14 9" p={lab} />
        <Dot p={O} color={AMBER} r={10} op={lab} />
        <Tx x={448} y={340} text="3" color={AMBER} size={54} op={lab} />
        <Tx x={545} y={540} text="3" color={AMBER} size={54} op={lab} />
        <Ln a={F} b={G} color={AMBER} w={8} dash="14 9" p={g1} />
      </Stage>
      <Rw x={1000} y={90} tex="3^2+3^2=18" start={L(0, 0.35)} end={L(2, 0)} size={48} />
      <Rw x={1000} y={185} tex="\text{edge}=\sqrt{18}=3\sqrt2" start={L(0, 0.65)} end={L(2, 0)} size={48} />
      <Rw x={1000} y={280} tex="(3\sqrt2)^2=18" start={L(1, 0.25)} end={L(2, 0)} size={48} />
      <Rw x={1000} y={375} tex="V=2\cdot\dfrac13\cdot18\cdot3=36" start={L(1, 0.55)} end={L(3, 0)} size={48} />
      <Rw x={1000} y={80} tex="\dfrac{\sqrt3}{4}\cdot18=\dfrac{9\sqrt3}{2}" start={L(2, 0.3)} size={48} />
      <Rw x={1000} y={238} tex="\dfrac83\cdot\dfrac{9\sqrt3}{2}=12\sqrt3" start={L(3, 0.1)} size={48} />
      <Rw x={1000} y={388} tex="12\sqrt3\,d=36" start={L(3, 0.3)} size={48} />
      <Rw x={1000} y={472} tex="d=\dfrac{36}{12\sqrt3}=\dfrac{3}{\sqrt3}=\sqrt3" start={L(3, 0.55)} size={48} />
      <Rw x={1000} y={665} tex="2d=2\sqrt3" start={L(4, 0.3)} size={60} color={C.green} box />
      <Snd at={at(scene, 4, 1) - 6} src={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const six = ease(f, L(0, 0.2), 20);
  const sl = ease(f, L(0, 0.55), 18) * (1 - ease(f, L(1, 0.02), 14));
  const dd = ease(f, L(1, 0.15), 18);
  const dd2 = ease(f, L(1, 0.55), 14);
  const corners = [ST.T, ST.Bt, ST.P, ST.Q, ST.R, ST.U];
  return (
    <>
      <Stage>
        <Solid v={ST} hid={HID_STAND} />
        {corners.map((c, i) => <Ln key={i} a={O} b={c} color={C.muted} w={4} dash="12 9" p={six} op={1 - 0.5 * sl} />)}
        <g opacity={sl}>
          {PYR.map((t, i) => <Pg key={i} p={t.map((p) => sh(p, sl))} fill={i === 3 ? GREEN_FILL : GREEN_SOFT} stroke={C.primary} w={5} />)}
        </g>
        <Ln a={F} b={O} color={AMBER} w={9} p={dd} />
        <Ln a={O} b={G} color={AMBER} w={9} p={dd2} />
        <Tx x={572} y={398} text="d" color={AMBER} size={54} op={dd} />
        <Tx x={425} y={548} text="d" color={AMBER} size={54} op={dd2} />
      </Stage>
      <Rw x={1000} y={200} tex="V=(\text{pyramids})\cdot\dfrac13\cdot\text{face}\cdot d" start={L(0, 0.6)} size={48} />
      <Rw x={1000} y={380} tex="\text{gap}=d+d" start={L(1, 0.6)} size={56} color="#c97f00" />
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause(false),
  'sol1-height': Sol1Height,
  'sol1-volume': Sol1Volume,
  'sol1-split': Sol1Split,
  'sol1-solve': Sol1Solve,
  'sol2-slice': Sol2Slice,
  'sol2-area': Sol2Area,
  traps: Traps,
  variant: Variant,
  try2: Pause(true),
  'variant-ans': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the octahedron lying on a face, a "?" on its height. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Face to', <span key="a" style={{ color: C.red }}>Face?</span>]}>
    <svg viewBox="60 170 660 510" style={{ width: '100%', height: '100%' }}>
      <Solid v={TH} hid={HID_LYING} fc={{ [NEAR]: { fill: GREEN_FILL } }} w={7} />
      <VBr x={610} y0={254} y1={596} color={AMBER} w={9} />
      <Tx x={650} y={425} text="?" color={AMBER} size={110} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
