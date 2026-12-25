import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-ten-corner-sliced-cube';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary, VIO = C.violet, RED = C.red, AMB = C.amber, INK = '#4a5163', GREY = '#9aa3b5', BLU = '#6b7fa8';
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;

type Pt = [number, number];
// Figure 1 (cube) and figure 2 (prism, names start with v), pixels as in brief.md
const K: Record<string, Pt> = {
  A: [130, 800], B: [560, 800], C: [784, 645], D: [354, 645], E: [130, 370], G: [784, 215], H: [354, 215],
  P: [431, 370], Q: [560, 499], R: [627, 324], F: [560, 370],
  vA: [130, 800], vB: [580, 800], vC: [775, 620], va: [130, 425], vb: [580, 425], vc: [775, 245], vP: [400, 425], vQ: [580, 575], vR: [658, 353],
};
const xy = (n: string) => K[n];
const FACES: Record<string, string> = {
  bottom: 'A B C D', left: 'A D H E', back: 'D C G H', front: 'A B Q P E', top: 'E P R G H', right: 'B C G R Q', tri: 'P Q R',
  vfront: 'vA vB vQ vP va', vright: 'vB vC vc vR vQ', vtop: 'va vP vR vc', vback: 'vA vC vc va', vbot: 'vA vB vC', vtri: 'vP vQ vR',
  vwtop: 'va vb vc',
};
const OLD_SD = ['A G', 'B H', 'C E'];
const NEW_SD = ['P C', 'P D', 'Q D', 'Q H', 'R A', 'R D'];

// ---------- primitives (all frames local to the scene; a = start, b = end) ----------
const vis = (f: number, a: number, b: number, d = 8) => ease(f, a, d) * (b >= INF ? 1 : 1 - ease(f, b - d, d));

const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

const Ln: React.FC<{ e: string; a?: number; b?: number; c?: string; sw?: number; dash?: string; dur?: number; op?: number; dx?: number; dy?: number }> = ({ e, a = -50, b = INF, c = INK, sw = 4, dash, dur = 12, op = 1, dx = 0, dy = 0 }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const [p, q] = e.split(' ').map(xy);
  const k = ease(f, a, dur);
  const o = op * (1 - ease(f, b - 8, 8));
  return <line x1={p[0] + dx} y1={p[1] + dy} x2={p[0] + dx + (q[0] - p[0]) * k} y2={p[1] + dy + (q[1] - p[1]) * k} stroke={c} strokeWidth={sw} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};
const Dt: React.FC<{ n: string; a?: number; b?: number; c?: string; r?: number; ring?: boolean; dx?: number; dy?: number }> = ({ n, a = -50, b = INF, c = '#333', r = 9, ring = false, dx = 0, dy = 0 }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const s = Math.max(0.001, pop(f, a));
  const [x, y] = xy(n);
  const o = 1 - ease(f, b - 8, 8);
  return ring ? <circle cx={x + dx} cy={y + dy} r={(r + 10) * s} fill="none" stroke={c} strokeWidth={5} opacity={o} /> : <circle cx={x + dx} cy={y + dy} r={r * s} fill={c} stroke="#fff" strokeWidth={2} opacity={o} />;
};
const Pg: React.FC<{ face: string; a?: number; b?: number; fill?: string; fo?: number; stroke?: string; sw?: number; dx?: number; dy?: number }> = ({ face, a = -50, b = INF, fill = GRN, fo = 0.2, stroke, sw = 0, dx = 0, dy = 0 }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const pts = (FACES[face] ?? face).split(' ').map((n) => xy(n)).map(([x, y]) => `${x + dx},${y + dy}`).join(' ');
  const o = vis(f, a, b);
  return <polygon points={pts} fill={fill} fillOpacity={fo * o} stroke={stroke ?? 'none'} strokeWidth={sw} strokeOpacity={o} strokeLinejoin="round" />;
};
const Tg: React.FC<{ x: number; y: number; a?: number; b?: number; size?: number; c?: string; children: React.ReactNode; anchor?: 'start' | 'middle' | 'end' }> = ({ x, y, a = 0, b = INF, size = 48, c = C.ink, children, anchor = 'middle' }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  return <text x={x} y={y} fontSize={size} fontWeight={900} fill={c} textAnchor={anchor} dominantBaseline="central" stroke="#fff" strokeWidth={9} paintOrder="stroke" strokeLinejoin="round" opacity={vis(f, a, b)}>{children}</text>;
};
const Tx: React.FC<{ x: number; y: number; a?: number; b?: number; size?: number; color?: string; w?: number; children: React.ReactNode }> = ({ x, y, a = 0, b = INF, size = 48, color = C.ink, w, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const p = ease(f, a, 10);
  return <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateY(${(1 - p) * 14}px)`, opacity: p * (1 - ease(f, b - 7, 7)), whiteSpace: w ? 'normal' : 'nowrap', fontSize: size, fontWeight: 800, lineHeight: 1.2, color }}>{children}</div>;
};
const Q: React.FC<{ x: number; y: number; a?: number; b?: number; tex: string; size?: number; color?: string }> = ({ x, y, a = 0, b = INF, tex, size = 64, color = C.ink }) => (
  <Tx x={x} y={y} a={a} b={b} color={color}><Tex tex={tex} size={size} color={color} /></Tx>
);
const Chip: React.FC<{ x: number; y: number; a?: number; b?: number; color: string; soft?: boolean; size?: number; w?: number; scale?: number; children: React.ReactNode }> = ({ x, y, a = 0, b = INF, color, soft = false, size = 50, w, scale = 1, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', transform: `scale(${pop(f, a) * scale})`, transformOrigin: '0 50%', opacity: ease(f, a, 6) * (1 - ease(f, b - 7, 7)),
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: w ? 36 : 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, lineHeight: 1.2, whiteSpace: w ? 'normal' : 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{children}</div>
  );
};
const Box: React.FC<{ x: number; y: number; w: number; h: number; a?: number; b?: number; color?: string }> = ({ x, y, w, h, a = 0, b = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, a, 8) * (1 - ease(f, b - 7, 7)) }} />;
};

// ---------- the sliced cube ----------
/** Cube edges. `cut` = frame where the slice appears (default: already sliced). `stub` = opacity of the cut-off stubs F–P/Q/R. */
const Cube: React.FC<{ cut?: number; stub?: number; sw?: number }> = ({ cut = -50, stub = 0, sw = 4 }) => (
  <>
    <Pg face="tri" a={cut} fill={AMB} fo={0.35} />
    {['A B', 'B C', 'A E', 'B Q', 'C G', 'E P', 'G R', 'G H', 'H E'].map((e) => <Ln key={e} e={e} sw={sw} />)}
    {['D A', 'D C', 'D H'].map((e) => <Ln key={e} e={e} sw={sw} dash={`${sw * 3} ${sw * 2.5}`} c={GREY} />)}
    {['P Q', 'Q R', 'R P'].map((e) => <Ln key={e} e={e} sw={sw * 1.2} c={AMB} a={cut} />)}
    {stub > 0 && ['Q F', 'P F', 'R F'].map((e) => <Ln key={e} e={e} sw={sw} op={stub} />)}
  </>
);
const Corners: React.FC<{ names?: string[]; a?: number; step?: number; amber?: boolean }> = ({ names = ['A', 'B', 'C', 'D', 'E', 'G', 'H', 'P', 'Q', 'R'], a = -50, step = 0, amber = true }) => (
  <>{names.map((n, i) => <Dt key={n} n={n} a={a + i * step} c={amber && 'PQR'.includes(n) ? AMB : '#333'} />)}</>
);
const SD: React.FC<{ list: string[]; a: number; step?: number; c?: string; sw?: number; op?: number; b?: number }> = ({ list, a, step = 8, c = GRN, sw = 6, op = 1, b = INF }) => (
  <>{list.map((e, i) => <Ln key={e} e={e} a={a + i * step} b={b} c={c} sw={sw} op={op} dur={14} />)}</>
);
const Ends: React.FC<{ e: string; a: number; c: string }> = ({ e, a, c }) => (
  <>{e.split(' ').map((n) => <Dt key={n} n={n} a={a} b={a + 28} c={c} r={14} ring />)}</>
);

// ---------- the question card ----------
const QCard: React.FC<{ s: Scene; x: number; y: number; w: number; size?: number; hl?: number[] }> = ({ s, x, y, w, size = 44, hl = [] }) => {
  const f = useCurrentFrame();
  const H = (i: number, children: React.ReactNode) => {
    const k = hl[i] === undefined ? 0 : ease(f, hl[i], 12);
    return <span style={{ background: `linear-gradient(90deg, rgba(245,159,10,0.32) ${k * 100}%, transparent ${k * 100}%)`, borderRadius: 6 }}>{children}</span>;
  };
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.32, ...fadeUp(f, 0, 10) }}>
      {H(0, <>One corner of a cube is sliced off by a flat cut near that corner, making a solid with <b>10</b> corners. </>)}
      {H(1, <>A <b style={{ color: GRN }}>space diagonal</b> of this solid is a segment joining two corners that do not lie on the same face. </>)}
      {H(2, <>How many space diagonals does it have?</>)}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; gap?: number; size?: number; w?: number }> = ({ x, y, start, gap = 16, size = 52, w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexWrap: 'wrap', width: w, gap }}>
      {['4', '6', '9', '12', '15'].map((t, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '6px 18px', display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 40, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          <span style={{ fontSize: size, fontWeight: 900 }}>{t}</span>
        </div>
      ))}
    </div>
  );
};

// ---------- intro ----------
const PIECE = ['P F', 'Q F', 'R F'];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut = at(scene, 0, 0.35);
  const k = ease(f, cut + 8, 34);
  const dx = 70 * k, dy = -70 * k;
  const po = 1 - ease(f, at(scene, 0, 0.92), 14);
  const pulse = (a: number) => 1 + 0.12 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / 24)));
  const q = at(scene, 1, 0.15);
  return (
    <>
      <Stage>
        <Cube cut={cut} />
        {/* the corner piece F-P-Q-R lifts off */}
        <g opacity={po}>
          {(['P Q F', 'Q R F', 'R P F']).map((fc) => <Pg key={fc} face={fc} a={-50} fill={AMB} fo={0.45} dx={dx} dy={dy} />)}
          {[...PIECE, 'P Q', 'Q R', 'R P'].map((e) => <Ln key={e} e={e} dx={dx} dy={dy} sw={4} c={AMB} />)}
        </g>
        <Corners names={['A', 'B', 'C', 'E', 'G', 'H', 'D']} />
      </Stage>
      <div style={{ position: 'absolute', left: 900, top: 230, display: 'flex', gap: 50, alignItems: 'center' }}>
        <div style={{ transform: `scale(${pulse(q)})`, background: GRN, color: '#fff', borderRadius: 40, padding: '30px 50px', fontSize: 80, fontWeight: 900, ...fadeUp(f, at(scene, 0, 0.5)) }}>gain</div>
        <div style={{ fontSize: 110, fontWeight: 900, color: C.muted, opacity: ease(f, at(scene, 0, 0.6), 10) }}>?</div>
        <div style={{ transform: `scale(${pulse(q + 8)})`, background: RED, color: '#fff', borderRadius: 40, padding: '30px 50px', fontSize: 80, fontWeight: 900, ...fadeUp(f, at(scene, 0, 0.55)) }}>lose</div>
      </div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = at(scene, 0, 0.55);
  const n = Math.max(0, Math.min(10, Math.floor((f - a0) / 7) + 1));
  return (
    <>
      <Stage>
        <Cube />
        <Pg face="tri" a={at(scene, 0, 0.45)} fill={AMB} fo={0.5} />
        <Corners a={a0} step={7} />
      </Stage>
      {f >= a0 && <Tx x={140} y={125} size={64} color={AMB}>corners: <span style={{ color: C.ink }}>{n}</span></Tx>}
      <QCard s={scene} x={880} y={90} w={980} hl={[-100, at(scene, 1, 0.05), at(scene, 2, 0.05)]} />
      <ChoiceRow x={880} y={640} start={(i) => at(scene, 3, 0.1) + i * 26} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const a1 = at(scene, 1, 0.1), a2 = at(scene, 1, 0.5), a3 = at(scene, 2, 0.12);
  return (
    <>
      <Stage>
        <Pg face="front" a={a2} b={a3} fill={BLU} fo={0.2} />
        <Cube />
        <Ln e="A B" a={a1} c={RED} sw={10} />
        <Ln e="B E" a={a2} c={RED} sw={8} />
        <Ln e="B H" a={a3} c={GRN} sw={9} dur={18} />
        {['bottom', 'front', 'right'].map((fc) => <Pg key={fc} face={fc} a={at(scene, 2, 0.62)} b={at(scene, 2, 0.62) + 40} fill={BLU} fo={0.28} />)}
        <Corners names={['A', 'B', 'C', 'D', 'E', 'G', 'H', 'P', 'Q', 'R']} />
      </Stage>
      <Chip x={900} y={180} a={a1} color={RED} soft>edge  ✗</Chip>
      <Chip x={900} y={330} a={a2} color={RED} soft>on a face  ✗</Chip>
      <Chip x={900} y={480} a={a3} color={GRN} soft>through the inside  ✓</Chip>
    </>
  );
};

// ---------- pause 1 ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Stage><Cube /><Corners /></Stage>
    <QCard s={scene} x={850} y={90} w={560} size={34} />
    <ChoiceRow x={850} y={620} start={() => -50} gap={12} size={50} w={560} />
    <Countdown scene={scene} seconds={5} x={1665} y={540} tick={TICK} />
  </>
);

// ---------- sol1-pairs ----------
const OTHERS = ['A', 'B', 'C', 'E', 'G', 'H', 'P', 'Q', 'R'];
const Pairs: SceneComponent = ({ scene }) => {
  const r0 = at(scene, 1, 0.12);
  const fl = at(scene, 2, 0.1);
  const rEnd = at(scene, 2, 0.75);
  return (
    <>
      <Stage>
        <Cube />
        {OTHERS.map((n, i) => <Ln key={n} e={`D ${n}`} a={r0 + i * 4} b={rEnd} c={BLU} sw={3} op={0.55} dur={10} />)}
        <Corners />
        <Ln e="B H" a={fl} b={fl + 36} c={RED} sw={8} />
        <Dt n="B" a={fl} b={fl + 36} c={RED} r={15} ring /><Dt n="H" a={fl} b={fl + 36} c={RED} r={15} ring />
        <Dt n="D" a={r0} c={VIO} r={13} />
      </Stage>
      <Tx x={880} y={150} a={at(scene, 0, 0.35)} size={52} w={980}>all pairs − edges − face diagonals</Tx>
      <Q x={880} y={290} a={at(scene, 1, 0.6)} tex={T`10 \times 9 = 90`} size={72} />
      <Q x={880} y={430} a={at(scene, 2, 0.55)} tex={T`\dfrac{90}{2} = 45`} size={72} color={VIO} />
    </>
  );
};
const T = String.raw;

// ---------- sol1-edges ----------
const EDGES12 = ['A B', 'B C', 'C D', 'D A', 'A E', 'B Q', 'C G', 'D H', 'E P', 'G R', 'G H', 'H E'];
const Edges: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c0 = at(scene, 1, 0.38);
  const step = 11;
  const n12 = Math.max(0, Math.min(12, Math.floor((f - c0) / step) + 1));
  const t0 = at(scene, 2, 0.15);
  const n3 = Math.max(0, Math.min(3, Math.floor((f - t0) / 22) + 1));
  const shown = f >= t0 ? 12 + n3 : f >= c0 ? n12 : 0;
  return (
    <>
      <Stage>
        <Pg face="front" a={at(scene, 0, 0.35)} b={at(scene, 1, 0)} fill={BLU} fo={0.2} />
        <Cube cut={-50} stub={f >= at(scene, 1, 0.3) && f < t0 ? 0.28 : 0} />
        {f >= at(scene, 1, 0.3) && f < t0 && ['Q F', 'P F', 'R F'].map((e) => <Ln key={e} e={e} sw={3} dash="8 8" c={GREY} op={0.6} />)}
        {EDGES12.map((e, i) => <Ln key={e} e={e} a={c0 + i * step} c={BLU} sw={9} dur={8} />)}
        {['E P', 'B Q', 'G R'].map((e) => <Ln key={e} e={e} a={at(scene, 1, 0.55)} b={t0} c={AMB} sw={11} />)}
        {['P Q', 'Q R', 'R P'].map((e, i) => <Ln key={e} e={e} a={t0 + i * 22} c={AMB} sw={11} dur={10} />)}
        <Ln e="A B" a={at(scene, 0, 0.45)} b={at(scene, 1, 0)} c={GRN} sw={11} />
        <Ln e="B E" a={at(scene, 0, 0.7)} b={at(scene, 1, 0)} c={VIO} sw={8} />
        <Corners />
      </Stage>
      <Chip x={900} y={200} a={at(scene, 0, 0.45)} b={at(scene, 1, 0)} color={GRN} soft>edge</Chip>
      <Chip x={900} y={340} a={at(scene, 0, 0.7)} b={at(scene, 1, 0)} color={VIO} soft>face diagonal</Chip>
      {shown > 0 && <Tx x={900} y={160} size={110} color={f >= t0 ? AMB : BLU}>{shown}</Tx>}
      <Tx x={1080} y={190} a={c0} size={52} color={C.muted}>{f >= t0 ? 'edges' : 'edges so far'}</Tx>
      <Q x={900} y={420} a={at(scene, 2, 0.7)} tex={T`12 + 3 = 15`} size={76} color={AMB} />
    </>
  );
};

// ---------- sol1-faces ----------
const FLAT: Record<string, Pt> = { a: [1000, 800], b: [1380, 800], q: [1380, 534], p: [1266, 420], e: [1000, 420] };
const FlatLn: React.FC<{ u: string; v: string; a: number; b?: number; c?: string; sw?: number }> = ({ u, v, a, b = INF, c = GRN, sw = 7 }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const k = ease(f, a, 12);
  const [p, q] = [FLAT[u], FLAT[v]];
  return <line x1={p[0]} y1={p[1]} x2={p[0] + (q[0] - p[0]) * k} y2={p[1] + (q[1] - p[1]) * k} stroke={c} strokeWidth={sw} strokeLinecap="round" opacity={1 - ease(f, b - 8, 8)} />;
};
const SQ_DIAG = ['A C', 'B D', 'A H', 'D E', 'D G', 'C H'];
const Faces: SceneComponent = ({ scene }) => {
  const panelOn = at(scene, 3, 0.02), panelOff = at(scene, 5, 0.02);
  const flatPts = Object.values(FLAT).map(([x, y]) => `${x},${y}`).join(' ');
  const labels: [string, number, number, number][] = [['A', 92, 800, 1], ['B', 606, 822, 2], ['Q', 612, 499, 3], ['P', 431, 322, 4], ['E', 92, 370, 5]];
  const L2 = at(scene, 2, 0.3);
  const diag5: [string, string][] = [['b', 'p'], ['b', 'e'], ['q', 'e'], ['a', 'q'], ['a', 'p']];
  const d4 = at(scene, 3, 0.7);
  const d5 = at(scene, 4, 0.1);
  return (
    <>
      <Stage>
        <Pg face="bottom" a={at(scene, 0, 0.35)} b={at(scene, 2, 0.05)} fill={GRN} fo={0.2} />
        <Pg face="left" a={at(scene, 0, 0.55)} b={at(scene, 2, 0.05)} fill={GRN} fo={0.2} />
        <Pg face="back" a={at(scene, 0, 0.75)} b={at(scene, 2, 0.05)} fill={GRN} fo={0.2} />
        <Pg face="front" a={at(scene, 2, 0.05)} b={at(scene, 5, 0)} fill={VIO} fo={0.3} />
        <Pg face="top" a={at(scene, 2, 0.12)} b={at(scene, 5, 0)} fill={VIO} fo={0.18} />
        <Pg face="right" a={at(scene, 2, 0.2)} b={at(scene, 5, 0)} fill={VIO} fo={0.24} />
        <Cube />
        <SDiagGroup scene={scene} list={SQ_DIAG} />
        <Pg face="tri" a={at(scene, 5, 0.45)} fill={AMB} fo={0.6} stroke={AMB} sw={6} />
        <Pg face="front" a={at(scene, 6, 0.15)} fill={VIO} fo={0.25} />
        <Pg face="top" a={at(scene, 6, 0.15)} fill={BLU} fo={0.25} />
        <Ln e="E P" a={at(scene, 6, 0.55)} c={AMB} sw={13} />
        <Corners />
        {labels.map(([n, x, y, i]) => <Tg key={n} x={x} y={y} a={L2 + i * 12} b={at(scene, 3, 0.02)} c={VIO}>{i}</Tg>)}
        <Ln e="Q F" a={-50} b={L2} sw={3} dash="8 8" c={GREY} /><Ln e="P F" a={-50} b={L2} sw={3} dash="8 8" c={GREY} />
        <Dt n="F" a={-50} b={L2} c={GREY} />
        {/* the front face, seen flat */}
        <FlatPanel a={panelOn} b={panelOff} pts={flatPts} />
        <FlatNeighbors a={d4 - 20} b={d5} />
        <FlatLn u="a" v="q" a={d4} b={panelOff} />
        <FlatLn u="a" v="p" a={d4 + 10} b={panelOff} />
        {diag5.slice(0, 3).map(([u, v], i) => <FlatLn key={u + v} u={u} v={v} a={d5 + i * 14} b={panelOff} />)}
        {Object.entries(FLAT).map(([k, [x, y]]) => <FlatDot key={k} x={x} y={y} a={panelOn} b={panelOff} />)}
      </Stage>
      {/* tally */}
      <Chip x={880} y={125} a={at(scene, 0, 0.1)} color={GRN} soft size={48}>3 squares</Chip>
      <Chip x={1180} y={125} a={at(scene, 2, 0.1)} color={VIO} soft size={48}>3 five-sided</Chip>
      <Chip x={1530} y={125} a={at(scene, 5, 0.4)} color={AMB} soft size={48}>1 triangle</Chip>
      <Q x={880} y={225} a={at(scene, 1, 0.6)} tex={T`3 \times 2 = 6`} size={64} color={GRN} />
      <Tx x={1030} y={330} a={panelOn} b={panelOff} size={48} color={C.muted}>front face, seen flat</Tx>
      <Q x={1450} y={450} a={at(scene, 4, 0.55)} b={panelOff} tex={T`5 \times 2 = 10`} size={64} />
      <Q x={1450} y={570} a={at(scene, 4, 0.78)} b={panelOff} tex={T`\dfrac{10}{2} = 5`} size={64} color={VIO} />
      <Q x={880} y={315} a={at(scene, 5, 0.2)} tex={T`3 \times 5 = 15`} size={64} color={VIO} />
      <Tx x={1300} y={325} a={at(scene, 5, 0.5)} size={56} color={AMB}>triangle: 0</Tx>
      <Q x={880} y={405} a={at(scene, 6, 0.12)} tex={T`6 + 15 + 0 = 21`} size={64} />
      <Tx x={900} y={510} a={at(scene, 6, 0.55)} size={48} color={AMB} w={700}>only the edge they share</Tx>
    </>
  );
};
const SDiagGroup: React.FC<{ scene: Scene; list: string[] }> = ({ scene, list }) => (
  <>{list.map((e, i) => <Ln key={e} e={e} a={at(scene, 1, 0.1) + i * 10} c={GRN} sw={6} dur={10} b={at(scene, 2, 0.4)} />)}</>
);
const FlatPanel: React.FC<{ a: number; b: number; pts: string }> = ({ a, b, pts }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  return <polygon points={pts} fill={VIO} fillOpacity={0.12 * vis(f, a, b)} stroke={VIO} strokeWidth={6} strokeOpacity={vis(f, a, b)} strokeLinejoin="round" />;
};
const FlatDot: React.FC<{ x: number; y: number; a: number; b: number }> = ({ x, y, a, b }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  return <circle cx={x} cy={y} r={11} fill="#333" opacity={vis(f, a, b)} />;
};
const FlatNeighbors: React.FC<{ a: number; b: number }> = ({ a, b }) => (
  <>
    <FlatLn u="a" v="b" a={a} b={b} c={GREY} sw={14} />
    <FlatLn u="a" v="e" a={a} b={b} c={GREY} sw={14} />
  </>
);

// ---------- sol1-answer ----------
const Answer1: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 0);
  const d0 = at(scene, 0, 0.78);
  return (
    <>
      <Stage>
        <Cube /><Corners />
        <SD list={[...OLD_SD, ...NEW_SD]} a={d0} step={3} c={GRN} sw={5} />
      </Stage>
      <Q x={900} y={130} a={at(scene, 0, 0.1)} tex={T`45 - 15 = 30`} size={80} />
      <Q x={900} y={260} a={at(scene, 0, 0.47)} tex={T`30 - 21 \phantom{= 9}`} size={80} color={VIO} />
      <Q x={900} y={260} a={at(scene, 0, 0.76)} tex={T`\phantom{30 - 21} = 9`} size={80} color={VIO} />
      <Answer x={1500} y={560} value="C" start={end} chime={CHIME} />
      <Chip x={1650} y={512} a={end} color={GRN} soft size={80}>9</Chip>
      <Confetti x={1500} y={560} start={end} seed={25} />
    </>
  );
};

// ---------- sol2-old ----------
const Old: SceneComponent = ({ scene }) => {
  const cut = at(scene, 2, 0.35);
  const s1 = at(scene, 1, 0.2);
  const fl = (i: number) => s1 + i * 14;
  return (
    <>
      <Stage>
        <Cube cut={cut} stub={1 - ease(useCurrentFrame(), cut, 10)} />
        <SD list={OLD_SD} a={s1} step={14} c={GRN} sw={7} />
        <Ln e="D F" a={s1 + 42} b={cut} c={GRN} sw={7} dur={14} />
        <Ln e="D F" a={cut} b={cut + 24} c={RED} sw={7} dur={1} />
        {OLD_SD.concat(['D F']).map((e, i) => <Ends key={e} e={e} a={fl(i) + 14} c={GRN} />)}
        <Dt n="F" a={-50} b={cut + 4} c="#333" />
        <Pg face="bottom" a={at(scene, 3, 0.1)} b={at(scene, 3, 0.5)} fill={BLU} fo={0.2} />
        <Ln e="A C" a={at(scene, 3, 0.1)} b={at(scene, 3, 0.5)} c={BLU} sw={7} />
        <Corners names={['A', 'B', 'C', 'D', 'E', 'G', 'H']} />
        <Corners names={['P', 'Q', 'R']} a={cut} />
      </Stage>
      <OldCounter scene={scene} cut={cut} />
      <Chip x={900} y={420} a={at(scene, 3, 0.1)} b={at(scene, 3, 0.5)} color={BLU} soft>still on a face</Chip>
    </>
  );
};
const OldCounter: React.FC<{ scene: Scene; cut: number }> = ({ scene, cut }) => {
  const f = useCurrentFrame();
  const n = f < at(scene, 1, 0.3) ? 0 : f < at(scene, 1, 0.3) + 14 * 3 + 20 ? Math.min(4, 1 + Math.floor((f - at(scene, 1, 0.3)) / 14)) : 4;
  return (
    <>
      {n > 0 && f < cut && <Tx x={900} y={150} size={120} color={GRN}>{n}</Tx>}
      {f < cut && n > 0 && <Tx x={1030} y={190} size={52} color={C.muted}>space diagonals</Tx>}
      <Q x={900} y={150} a={at(scene, 2, 0.6)} tex={T`4 - 1 = 3`} size={88} color={GRN} />
    </>
  );
};

// ---------- sol2-new ----------
const New: SceneComponent = ({ scene }) => {
  const ring = at(scene, 1, 0.4);
  const pc = at(scene, 2, 0.45);
  const q0 = at(scene, 3, 0.1), r0 = at(scene, 3, 0.58);
  return (
    <>
      <Stage>
        <Pg face="front" a={at(scene, 1, 0.12)} b={q0 - 4} fill={VIO} fo={0.18} />
        <Pg face="top" a={at(scene, 1, 0.12)} b={q0 - 4} fill={BLU} fo={0.18} />
        <Pg face="front" a={q0} b={r0} fill={VIO} fo={0.18} />
        <Pg face="right" a={q0 + 6} b={at(scene, 4, 0)} fill={GRN} fo={0.18} />
        <Pg face="top" a={r0} b={at(scene, 4, 0)} fill={BLU} fo={0.18} />
        <Pg face="tri" a={at(scene, 5, 0.15)} fill={AMB} fo={0.6} stroke={AMB} sw={6} />
        <Cube />
        <SD list={OLD_SD} a={-50} c={GRN} sw={5} op={0.3} />
        <SD list={['P C', 'P D']} a={pc} step={14} c={VIO} sw={7} />
        <SD list={['Q D', 'Q H']} a={q0 + 8} step={14} c={VIO} sw={7} />
        <SD list={['R A', 'R D']} a={r0 + 8} step={14} c={VIO} sw={7} />
        {['A', 'B', 'E', 'G', 'H'].map((n) => <Dt key={n} n={n} a={ring + 3} b={q0} c={GREY} r={12} ring />)}
        {['C', 'D'].map((n) => <Dt key={n} n={n} a={at(scene, 2, 0.2)} b={at(scene, 2, 0.2) + 40} c={VIO} r={14} ring />)}
        <Corners />
        <Dt n="P" a={at(scene, 0, 0.5)} b={q0} c={AMB} r={17} />
        <Dt n="Q" a={q0} b={r0} c={AMB} r={17} />
        <Dt n="R" a={r0} b={at(scene, 4, 0)} c={AMB} r={17} />
        {([['A', 92, 800], ['B', 606, 822], ['C', 826, 645], ['E', 92, 370], ['G', 826, 215], ['H', 354, 170], ['D', 318, 612]] as [string, number, number][]).map(([n, x, y]) => <Tg key={n} x={x} y={y} a={at(scene, 1, 0)} b={at(scene, 4, 0)}>{n}</Tg>)}
        {['P Q', 'Q R', 'R P'].map((e) => <Ln key={e} e={e} a={at(scene, 5, 0.3)} b={at(scene, 5, 0.3) + 60} c={RED} sw={12} />)}
        <Tg x={431} y={325} a={at(scene, 0, 0.5)} b={q0} c={AMB} size={56}>this one</Tg>
      </Stage>
      <Tx x={900} y={140} a={ring} b={q0} size={52} color={VIO} w={900}>on the front and the top face: A, B, E, G, H</Tx>
      <Tx x={900} y={290} a={at(scene, 2, 0.1)} b={q0} size={52} color={VIO} w={900}>C and D are left over: 2 diagonals</Tx>
      <Tx x={900} y={140} a={q0} b={r0} size={52} color={VIO} w={900}>front + right: misses D, H</Tx>
      <Tx x={900} y={140} a={r0} b={at(scene, 4, 0)} size={52} color={VIO} w={900}>top + right: misses A, D</Tx>
      <Q x={900} y={200} a={at(scene, 4, 0.3)} tex={T`3 \times 2 = 6`} size={88} color={VIO} />
      <Chip x={900} y={380} a={at(scene, 5, 0.35)} color={RED} soft>same face  ✗</Chip>
    </>
  );
};

// ---------- sol2-answer ----------
const Answer2: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 0);
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0.1);
  const l2 = at(scene, 2, 0.08);
  const pul = (a: number) => 1 + 0.1 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / 24)));
  return (
    <>
      <Stage>
        <Cube /><Corners />
        <SD list={OLD_SD} a={-50} c={GRN} sw={6} />
        <SD list={NEW_SD} a={-50} c={VIO} sw={6} />
      </Stage>
      <div style={{ position: 'absolute', left: 900, top: 100, ...fadeUp(f, at(scene, 0, 0.1)) }}><Tex tex={T`\textcolor{#0cc281}{3} + \textcolor{#7b61ff}{6} = 9`} size={88} color={C.ink} /></div>
      <Answer x={1700} y={290} value="C" start={end} chime={CHIME} />
      <Chip x={900} y={270} a={l1} color={RED} size={64} scale={pul(l1 + 6)}>lose 1</Chip>
      <Chip x={1200} y={270} a={l1 + 10} color={GRN} size={64} scale={pul(l1 + 24)}>gain 6</Chip>
      <Q x={900} y={400} a={l1 + 24} tex={T`4 - 1 + 6 = 9`} size={76} />
      <Box x={880} y={560} w={450} h={250} a={l2} color={GRN} />
      <Box x={1400} y={560} w={450} h={250} a={l2 + 14} color={VIO} />
      <Tx x={905} y={575} a={l2 + 6} size={38} w={400}><b style={{ color: GRN }}>Count all, take away:</b> works for any solid with flat faces and no dents</Tx>
      <Tx x={1425} y={575} a={l2 + 20} size={38} w={400}><b style={{ color: VIO }}>Watch what changes:</b> a small cut on a shape you know</Tx>
    </>
  );
};

// ---------- traps ----------
const CardFig: React.FC<{ x: number; y: number; a: number; children: React.ReactNode }> = ({ x, y, a, children }) => {
  const f = useCurrentFrame();
  return <g transform={`translate(${x},${y}) scale(0.42)`} opacity={ease(f, a, 8)}>{children}</g>;
};
const Traps: SceneComponent = ({ scene }) => {
  const X = [60, 520, 980, 1440];
  const T0 = [0, 1, 2, 3].map((i) => at(scene, i, 0.05));
  const fx = (i: number) => X[i] + 18;
  return (
    <>
      {X.map((x, i) => <Box key={i} x={x} y={130} w={420} h={620} a={T0[i]} color={RED} />)}
      <Stage>
        <CardFig x={fx(0)} y={130} a={T0[0]}>
          <Cube cut={INF} stub={1} sw={9} />
          <SD list={[...OLD_SD, 'D F']} a={T0[0] + 10} step={8} c={GRN} sw={14} />
        </CardFig>
        <CardFig x={fx(1)} y={130} a={T0[1]}>
          {['bottom', 'left', 'back'].map((fc, i) => <Pg key={fc} face={fc} a={T0[1] + i * 6} fill={GRN} fo={0.22} />)}
          <Cube sw={9} />
          <SD list={SQ_DIAG} a={T0[1] + 14} step={6} c={RED} sw={14} />
        </CardFig>
        <CardFig x={fx(2)} y={130} a={T0[2]}>
          <Pg face="tri" a={T0[2]} fill={AMB} fo={0.5} />
          <Cube sw={9} />
          {['P Q', 'Q R', 'R P'].map((e) => <Ln key={e} e={e} a={T0[2] + 10} c={AMB} sw={26} />)}
        </CardFig>
        <CardFig x={fx(3)} y={130} a={T0[3]}>
          <Cube sw={9} />
          {[...EDGES12, 'P Q', 'Q R', 'R P'].map((e, i) => <Ln key={e} e={e} a={T0[3] + 6 + i * 3} c={BLU} sw={20} dur={8} />)}
        </CardFig>
      </Stage>
      {['A', 'B', 'D', 'E'].map((l, i) => <Tx key={l} x={X[i] + 350} y={132} a={T0[i]} size={64} color={RED}>{l}</Tx>)}
      <Q x={X[0] + 150} y={480} a={T0[0] + 10} tex={T`4`} size={72} color={RED} />
      <Tx x={X[0] + 24} y={590} a={T0[0] + 10} size={44} w={380}>the whole cube's count</Tx>
      <Q x={X[1] + 40} y={480} a={T0[1] + 14} tex={T`3 \times 2 = 6`} size={64} color={RED} />
      <Tx x={X[1] + 24} y={590} a={T0[1] + 14} size={44} w={380}>these stay on a face</Tx>
      <Q x={X[2] + 30} y={470} a={T0[2] + 10} tex={T`45 - 12 - 21`} size={52} color={RED} />
      <Q x={X[2] + 30} y={535} a={T0[2] + 10} tex={T`= 12`} size={52} color={RED} />
      <Tx x={X[2] + 24} y={620} a={T0[2] + 10} size={44} w={380}>3 new edges missed</Tx>
      <Q x={X[3] + 24} y={485} a={T0[3] + 10} tex={T`12 + 3 = 15`} size={54} color={RED} />
      <Tx x={X[3] + 24} y={590} a={T0[3] + 10} size={44} w={380}>edges, not diagonals</Tx>
      <Chip x={1500} y={755} color={GRN} size={48} a={at(scene, 3, 0.7)}>C  9</Chip>
    </>
  );
};

// ---------- variant: the sliced prism ----------
const PRISM_EDGES = ['vA vB', 'vB vC', 'vA va', 'vB vQ', 'vC vc', 'va vP', 'va vc', 'vc vR'];
const Prism: React.FC<{ cut?: number; stub?: number; sw?: number }> = ({ cut = -50, stub = 0, sw = 4 }) => (
  <>
    <Pg face="vtri" a={cut} fill={AMB} fo={0.35} />
    {PRISM_EDGES.map((e) => <Ln key={e} e={e} sw={sw} />)}
    <Ln e="vA vC" sw={sw} dash={`${sw * 3} ${sw * 2.5}`} c={GREY} />
    {['vP vQ', 'vQ vR', 'vR vP'].map((e) => <Ln key={e} e={e} sw={sw * 1.2} c={AMB} a={cut} />)}
    {stub > 0 && ['vQ vb', 'vP vb', 'vR vb'].map((e) => <Ln key={e} e={e} sw={sw} op={stub} />)}
  </>
);
const PCORNERS = ['vA', 'vB', 'vC', 'va', 'vc', 'vP', 'vQ', 'vR'];
const PDots: React.FC<{ a?: number; step?: number }> = ({ a = -50, step = 0 }) => (
  <>{PCORNERS.map((n, i) => <Dt key={n} n={n} a={a + i * step} c={'PQR'.includes(n[1]) ? AMB : '#333'} />)}</>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut = at(scene, 1, 0.1);
  const n = Math.max(0, Math.min(8, Math.floor((f - at(scene, 1, 0.45)) / 9) + 1));
  return (
    <>
      <Stage>
        <Pg face="vbot" a={at(scene, 0, 0.35)} b={cut} fill={BLU} fo={0.22} />
        <Pg face="vwtop" a={at(scene, 0, 0.35)} b={cut} fill={BLU} fo={0.22} />
        <Prism cut={cut} stub={1 - ease(f, cut + 4, 10)} />
        {f < cut + 14 && <Dt n="vb" a={-50} b={cut + 14} c="#333" />}
        <Ln e="vb va" a={-50} b={cut + 6} /><Ln e="vb vc" a={-50} b={cut + 6} /><Ln e="vb vB" a={-50} b={cut + 6} />
        <Dt n="vA" /><Dt n="vB" /><Dt n="vC" /><Dt n="va" /><Dt n="vc" />
        {['vP', 'vQ', 'vR'].map((nm, i) => <Dt key={nm} n={nm} a={at(scene, 1, 0.45) + (5 + i) * 9} c={AMB} />)}
      </Stage>
      {n > 0 && <Tx x={140} y={125} size={64} color={AMB}>corners: <span style={{ color: C.ink }}>{n}</span></Tx>}
      <Tx x={900} y={200} a={at(scene, 0, 0.3)} b={cut} size={52} color={BLU} w={900}>top and bottom: triangles</Tx>
      <Tx x={900} y={370} a={at(scene, 2, 0.1)} size={60} w={900}>Sliced prism, 8 corners. How many space diagonals?</Tx>
    </>
  );
};
const Pause2S: SceneComponent = ({ scene }) => (
  <>
    <Stage><Prism /><PDots /></Stage>
    <Tx x={850} y={190} size={50} w={560}>Sliced prism, 8 corners. How many space diagonals?</Tx>
    <Countdown scene={scene} seconds={5} x={1665} y={540} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 5);
  const s6 = at(scene, 6, 0.15);
  return (
    <>
      <Stage>
        <Pg face="vfront" a={at(scene, 2, 0.35)} b={at(scene, 3, 0)} fill={VIO} fo={0.22} />
        <Pg face="vright" a={at(scene, 2, 0.5)} b={at(scene, 3, 0)} fill={GRN} fo={0.22} />
        <Pg face="vtop" a={at(scene, 3, 0.2)} b={at(scene, 4, 0)} fill={BLU} fo={0.22} />
        <Pg face="vback" a={at(scene, 3, 0.5)} b={at(scene, 4, 0)} fill={AMB} fo={0.22} />
        <Pg face="vbot" a={at(scene, 4, 0.1)} b={at(scene, 5, 0)} fill={BLU} fo={0.3} />
        <Pg face="vtri" a={at(scene, 4, 0.3)} b={at(scene, 5, 0)} fill={AMB} fo={0.6} stroke={AMB} sw={5} />
        <Prism />
        {['vP vQ', 'vQ vR', 'vR vP'].map((e) => <Ln key={e} e={e} a={at(scene, 1, 0.5)} b={at(scene, 2, 0)} c={AMB} sw={12} />)}
        <PDots />
        <Ln e="vP vC" a={s6} c={VIO} sw={8} dur={16} />
        <Ln e="vR vA" a={s6 + 24} c={VIO} sw={8} dur={16} />
      </Stage>
      <Q x={900} y={70} a={at(scene, 0, 0.18)} tex={T`8 \times 7 = 56`} size={60} />
      <Q x={900} y={150} a={at(scene, 0, 0.62)} tex={T`56 \div 2 = 28`} size={60} />
      <Q x={900} y={240} a={at(scene, 1, 0.3)} tex={T`9 + 3 = 12`} size={60} color={AMB} />
      <Q x={900} y={330} a={at(scene, 2, 0.5)} tex={T`5 + 5 = 10`} size={60} color={VIO} />
      <Q x={900} y={420} a={at(scene, 3, 0.55)} tex={T`2 + 2 = 4`} size={60} color={BLU} />
      <Q x={900} y={510} a={at(scene, 4, 0.5)} tex={T`10 + 4 = 14`} size={60} color={AMB} />
      <Q x={900} y={610} a={at(scene, 5, 0.12)} tex={T`28 - 12 = 16`} size={60} />
      <Q x={900} y={700} a={at(scene, 5, 0.56)} tex={T`16 - 14 \phantom{= 2}`} size={60} color={VIO} />
      <Q x={900} y={700} a={at(scene, 5, 0.92)} tex={T`\phantom{16 - 14} = 2`} size={60} color={VIO} />
      <Answer x={1600} y={620} value="2" start={end} chime={CHIME} />
      <Confetti x={1600} y={620} start={end} seed={26} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Stage><Cube /><Corners /></Stage>
    <Tx x={900} y={150} a={at(scene, 0, 0.2)} size={58} w={940} color={VIO}>all pairs − edges − face diagonals</Tx>
    <Chip x={900} y={400} a={at(scene, 1, 0.2)} color={RED} soft size={56}>loses: 1 corner</Chip>
    <Chip x={900} y={530} a={at(scene, 1, 0.55)} color={GRN} soft size={56}>gains: 3 corners</Chip>
    <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-pairs': Pairs,
  'sol1-edges': Edges,
  'sol1-faces': Faces,
  'sol1-answer': Answer1,
  'sol2-old': Old,
  'sol2-new': New,
  'sol2-answer': Answer2,
  traps: Traps,
  variant: Variant,
  try2: Pause2S,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// ---------- thumbnail: sliced cube, amber triangle, the corner piece floating, ONE green line B-H ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['More or', <span key="f" style={{ color: RED }}>Fewer?</span>]}>
    <svg width={660} height={640} style={{ display: 'block' }}>
      <g transform="translate(-60,-100) scale(0.86)">
        <Pg face="tri" a={-50} fill={AMB} fo={0.45} />
        {(['P Q F', 'Q R F', 'R P F']).map((fc) => <Pg key={fc} face={fc} a={-50} fill={AMB} fo={0.45} dx={60} dy={-60} />)}
        {[...PIECE, 'P Q', 'Q R', 'R P'].map((e) => <Ln key={e} e={e} dx={60} dy={-60} sw={5} c={AMB} />)}
        <Cube sw={6} />
        <Ln e="B H" c={GRN} sw={11} dur={1} />
        <Dt n="B" c={GRN} r={13} /><Dt n="H" c={GRN} r={13} />
      </g>
    </svg>
  </ThumbFrame>
);

export type { Scene };
void ease;
