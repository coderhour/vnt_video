import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-two-obtuse-of-four';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary;
const VIO = C.violet;
const BLUE = C.blue;
const AMB = C.amber;
const RED = C.red;
const SIDE_COL = [GREEN, VIO, BLUE, AMB]; // AB, BC, CD, DA (also the colour of ∠APB, ∠BPC, ∠CPD, ∠DPA)

// ---------- geometry (maths coords, y up, square side 2) ----------
type G = { k: number; m: (p: Pt) => Pt };
const mkG = (ox: number, oy: number, k: number): G => ({ k, m: (p) => [ox + k * p[0], oy - k * p[1]] });
const CORN: Pt[] = [[0, 0], [2, 0], [2, 2], [0, 2]]; // A B C D
const MID: Pt[] = [[1, 0], [2, 1], [1, 2], [0, 1]]; // centres of the half-disks (side midpoints)
const O: Pt = [1, 1];
const LET = ['A', 'B', 'C', 'D'];
const LOFF: Pt[] = [[-34, 30], [34, 30], [34, -30], [-34, -30]];

const G0 = mkG(150, 700, 270); // main figure
const GQ = mkG(110, 620, 200); // question / pause figure
const sub = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

const angDeg = (P: Pt, X: Pt, Y: Pt) => {
  const ux = X[0] - P[0], uy = X[1] - P[1], vx = Y[0] - P[0], vy = Y[1] - P[1];
  const c = (ux * vx + uy * vy) / Math.hypot(ux, uy) / Math.hypot(vx, vy);
  return (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI;
};
const angI = (P: Pt, i: number) => angDeg(P, CORN[i], CORN[(i + 1) % 4]);

const nrm = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};

// ---------- SVG helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 7, o = 1, dash, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 9, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />;

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 22 }) => {
  if (o <= 0) return null;
  const d1 = nrm(t, toward);
  const d2 = nrm(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

/** Filled angle sector at p between the directions to a and b (screen px points). */
const Wedge: React.FC<{ p: Pt; a: Pt; b: Pt; r: number; color: string; o?: number; fillO?: number }> = ({ p, a, b, r, color, o = 1, fillO = 0.4 }) => {
  if (o <= 0) return null;
  const a1 = Math.atan2(a[1] - p[1], a[0] - p[0]);
  const a2 = Math.atan2(b[1] - p[1], b[0] - p[0]);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const p1: Pt = [p[0] + r * Math.cos(a1), p[1] + r * Math.sin(a1)];
  const p2: Pt = [p[0] + r * Math.cos(a2), p[1] + r * Math.sin(a2)];
  return <path d={`M ${p[0]} ${p[1]} L ${p1[0]} ${p1[1]} A ${r} ${r} 0 ${Math.abs(d) > Math.PI ? 1 : 0} ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]} Z`} fill={color} fillOpacity={fillO} stroke={color} strokeWidth={4} opacity={o} />;
};

/** Square with corner letters, drawing itself on. */
const Square: React.FC<{ g: G; draw?: number; letters?: number; sides?: number; ls?: number; fill?: string; fillO?: number }> = ({ g, draw = 1, letters = 1, sides = 0, ls = 48, fill = C.card, fillO = 1 }) => {
  const pts = CORN.map(g.m) as Pt[];
  return (
    <>
      <Poly pts={pts} color={C.ink} width={6} fill={fill} fillOpacity={fillO} progress={draw} />
      {pts.map((p, i) => <Lbl key={i} p={[p[0] + LOFF[i][0] * (ls / 48), p[1] + LOFF[i][1] * (ls / 48)]} text={LET[i]} size={ls} o={letters} />)}
      <Lbl p={[(pts[0][0] + pts[1][0]) / 2, pts[0][1] + 52]} text="2" color={GREEN} o={sides} />
      <Lbl p={[pts[1][0] + 52, (pts[1][1] + pts[2][1]) / 2]} text="2" color={GREEN} o={sides} />
    </>
  );
};

const sweepOf = (p1: Pt, p2: Pt, c: Pt) => ((p1[0] - c[0]) * (p2[1] - c[1]) - (p1[1] - c[1]) * (p2[0] - c[0]) > 0 ? 1 : 0);

/** Half-disk on side i (centre = side midpoint, radius 1 unit). draw = outline progress, fillO = fill opacity. */
const HalfDisk: React.FC<{ g: G; i: number; draw?: number; fillO?: number; color?: string; w?: number; ow?: number }> = ({ g, i, draw = 1, fillO = 0, color, w = 6, ow = 1 }) => {
  const col = color ?? SIDE_COL[i];
  const X = g.m(CORN[i]);
  const Y = g.m(CORN[(i + 1) % 4]);
  const arc = `A ${g.k} ${g.k} 0 0 1 ${Y[0]} ${Y[1]}`;
  return (
    <>
      {fillO > 0 && <path d={`M ${X[0]} ${X[1]} ${arc} Z`} fill={col} fillOpacity={fillO} />}
      {draw > 0 && <path d={`M ${X[0]} ${X[1]} ${arc}`} fill="none" stroke={col} strokeWidth={w} opacity={ow} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />}
    </>
  );
};

/** Lens at corner i: from the corner to O. */
const lensD = (g: G, i: number) => {
  const K = g.m(CORN[i]);
  const Oc = g.m(O);
  const c1 = g.m(MID[(i + 3) % 4]);
  const c2 = g.m(MID[i]);
  return `M ${K[0]} ${K[1]} A ${g.k} ${g.k} 0 0 ${sweepOf(K, Oc, c1)} ${Oc[0]} ${Oc[1]} A ${g.k} ${g.k} 0 0 ${sweepOf(Oc, K, c2)} ${K[0]} ${K[1]} Z`;
};
const Lens: React.FC<{ g: G; i: number; o: number; color?: string; stroke?: boolean }> = ({ g, i, o, color = GREEN, stroke = true }) =>
  o <= 0 ? null : <path d={lensD(g, i)} fill={color} fillOpacity={0.62 * o} stroke={stroke ? color : 'none'} strokeWidth={4} strokeOpacity={o} strokeLinejoin="round" />;

/** P joined to the four corners; wedge opacities per angle (0 = none). */
const PCluster: React.FC<{ g: G; P: Pt; wedges?: number[]; r?: number; o?: number; label?: boolean; segW?: number; segs?: number[] }> = ({ g, P, wedges = [0, 0, 0, 0], r = 60, o = 1, label = true, segW = 5, segs = [0, 1, 2, 3] }) => {
  if (o <= 0) return null;
  const p = g.m(P);
  const cs = CORN.map(g.m) as Pt[];
  return (
    <g opacity={o}>
      {[0, 1, 2, 3].map((i) => <Wedge key={i} p={p} a={cs[i]} b={cs[(i + 1) % 4]} r={r} color={SIDE_COL[i]} o={wedges[i]} fillO={0.45} />)}
      {cs.map((c, i) => segs.includes(i) && <Seg key={i} a={p} b={c} color={C.ink} w={segW} o={0.85} />)}
      <Dot p={p} r={segW + 5} />
      {label && <Lbl p={[p[0] + 4, p[1] - 30]} text="P" size={42} />}
    </g>
  );
};

/** Whole circle on side AB (centre M, radius 1), clipped above the captions. `lower` = opacity of the part outside the square. */
const CircleAB: React.FC<{ g: G; id: string; up?: number; lower?: number; fillO?: number; color?: string; w?: number }> = ({ g, id, up = 1, lower = 1, fillO = 0, color = GREEN, w = 7 }) => {
  const A = g.m(CORN[0]);
  const B = g.m(CORN[1]);
  const M = g.m(MID[0]);
  return (
    <>
      <defs>
        <clipPath id={id}><rect x={0} y={0} width={1920} height={838} /></clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        {fillO > 0 && <circle cx={M[0]} cy={M[1]} r={g.k} fill={color} fillOpacity={fillO} />}
        {up > 0 && <path d={`M ${A[0]} ${A[1]} A ${g.k} ${g.k} 0 0 1 ${B[0]} ${B[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - up} />}
        {lower > 0 && <path d={`M ${B[0]} ${B[1]} A ${g.k} ${g.k} 0 0 1 ${A[0]} ${A[1]}`} fill="none" stroke={color} strokeWidth={w} strokeDasharray="14 12" opacity={lower * 0.8} />}
      </g>
    </>
  );
};

// ---------- HTML helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 860, size = 58, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color, size = 44, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: size, fontWeight: 900, ...s, opacity: o }}>
      {children}
    </div>
  );
};

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number }> = ({ x, y, ok, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  return (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.green : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

const CH_TEX = ['\\dfrac{\\pi-2}{4}', '\\dfrac{\\pi}{8}', '\\dfrac{4-\\pi}{2}', '\\dfrac{\\pi-2}{2}', '\\dfrac{\\pi}{4}'];
const Chips: React.FC<{ x: number; y: number; starts: number[]; pulses: [number, number][] }> = ({ x, y, starts, pulses }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap' }}>
      {CH_TEX.map((t, i) => {
        const pl = sub(f, pulses[i][0], pulses[i][1]);
        return (
          <div key={i} style={{ ...fadeUp(f, starts[i], 10), background: C.card, borderRadius: 18, padding: '10px 24px', fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', outline: pl > 0 ? `${6 * pl}px solid ${AMB}` : undefined, transform: `scale(${1 + 0.06 * pl})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={50} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const P0: Pt = [0.75, 1.3]; // the bank figure's P

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tag = ease(f, at(scene, 0, 0.1), 12);
  const cross = ease(f, at(scene, 0, 0.5), 10);
  const flash = pulse(f, at(scene, 1, 0.05), at(scene, 1, 0.8)) * 0.55;
  return (
    <>
      <Stage>
        <Square g={G0} />
        {[0, 1, 2, 3].map((i) => <HalfDisk key={i} g={G0} i={i} draw={ease(f, at(scene, 1, 0.05), 30)} ow={flash} />)}
        <PCluster g={G0} P={P0} />
      </Stage>
      <div style={{ position: 'absolute', left: 1000, top: 300, background: C.card, border: `6px solid ${RED}`, borderRadius: 26, padding: '14px 44px', boxShadow: '0 8px 30px rgba(239,67,67,0.18)', opacity: tag, transform: `translateX(${(1 - tag) * 90}px)` }}>
        <Tex tex="\dfrac{\pi-2}{4}\ ?" size={96} color={RED} />
        <div style={{ position: 'absolute', left: 14, top: '52%', height: 10, width: `${cross * 100 - 8}%`, background: RED, borderRadius: 5, transform: 'rotate(-6deg)' }} />
      </div>
      <Mk x={1560} y={470} ok={false} start={at(scene, 0, 0.55)} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, x = 0) => at(scene, i, x);
  const w = [0.12, 0.34, 0.56, 0.78].map((x) => pulse(f, L(2, x), L(2, x) + 400) * 1);
  const wo = [0.12, 0.34, 0.56, 0.78].map((x) => ease(f, L(2, x), 10));
  const pulses: [number, number][] = [
    [L(4, 0), L(4, 0.45)],
    [L(4, 0.5), L(4, 1)],
    [L(5, 0), L(5, 0.5)],
    [L(5, 0.5), L(5, 1)],
    [L(6, 0), L(6, 1)],
  ];
  void w;
  return (
    <>
      <Stage>
        <Square g={GQ} />
        <PCluster g={GQ} P={P0} wedges={wo} r={52} segW={4} />
      </Stage>
      <div style={{ position: 'absolute', left: 640, top: 130, width: 1220, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 44px', fontSize: 46, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        <Mark on={L(1, 0.3)}>Point <Tex tex="P" size={48} /> is chosen at random</Mark> inside square <Tex tex="ABCD" size={48} />. What is the probability that <Mark on={L(3, 0.4)}>exactly two</Mark> of the angles{' '}
        <Tex tex="\angle APB" size={48} />, <Tex tex="\angle BPC" size={48} />, <Tex tex="\angle CPD" size={48} />, <Tex tex="\angle DPA" size={48} /> are obtuse?
      </div>
      <Chips x={90} y={694} starts={[4, 8, 12, 16, 20]} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fr = [0.15, 0.32, 0.49, 0.66];
  const wo = fr.map((x) => ease(f, at(scene, 0, x), 10) * (0.55 + 0.45 * pulse(f, at(scene, 0, x), at(scene, 0, x + 0.15))));
  const p = G0.m(P0);
  const ring = ease(f, at(scene, 0, 0.8), 14);
  return (
    <>
      <Stage>
        <Square g={G0} />
        <PCluster g={G0} P={P0} wedges={wo} r={62} />
        {ring > 0 && <circle cx={p[0]} cy={p[1]} r={104} fill="none" stroke={C.ink} strokeWidth={4} strokeDasharray="10 10" opacity={ring * 0.7} />}
        <Lbl p={[p[0], p[1] + 150]} text="360°" size={50} o={ring} />
      </Stage>
      <Chip x={860} y={210} start={at(scene, 1, 0.1)} color={VIO}>obtuse: <span style={{ fontWeight: 900 }}>&gt; 90°</span></Chip>
      <Eq y={350} start={at(scene, 1, 0.5)} size={60} tex="\text{chance of exactly 2 obtuse} = \,?" />
    </>
  );
};

const makePause = (prompt: React.ReactNode): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Square g={GQ} />
        <PCluster g={GQ} P={P0} r={50} segW={4} />
      </Stage>
      <Text x={640} y={150} w={1200} size={52} style={fadeUp(f, 6)}>{prompt}</Text>
      <Countdown scene={scene} seconds={5} x={1310} y={570} tick={TICK} />
    </>
  );
};

// ---------- Solution 1: hidden half-circles ----------
const PA: Pt = [1.5, Math.sqrt(3) / 2]; // on the circle on AB: exactly 90 deg
const PB: Pt = [1.2, 0.35]; // inside: 140 deg
const PC: Pt = [1.2, 1.4]; // outside: 70 deg

const Thales: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const g = G0;
  const circ = ease(f, t(2, 0.35), 40);
  const m1 = ease(f, t(4, 0.05), 24);
  const m2 = ease(f, t(5, 0.05), 24);
  const P: Pt = f < t(5, 0.05) ? lerp(PA, PB, m1) : lerp(PB, PC, m2);
  const pOn = ease(f, t(3, 0.25), 10) * (1 - ease(f, t(6, 0), 10));
  const deg = angDeg(P, CORN[0], CORN[1]);
  const lower = ease(f, t(2, 0.35), 20) * (1 - ease(f, t(6, 0), 14));
  const diskO = ease(f, t(6, 0.1), 16) * 0.22;
  const dd = Math.round(deg);
  const state = Math.abs(deg - 90) < 0.6 ? 0 : deg > 90 ? 1 : 2;
  const p = g.m(P);
  const cs = CORN.map(g.m) as Pt[];
  const rd = ease(f, t(6, 0.2), 14);
  const d = (k: number) => ease(f, t(7, [0.08, 0.38, 0.66][k]), 28);
  return (
    <>
      <Stage>
        <Square g={g} sides={ease(f, t(0, 0.35), 10)} />
        {diskO > 0 && <HalfDisk g={g} i={0} draw={0} fillO={diskO} />}
        {[1, 2, 3].map((k) => <HalfDisk key={k} g={g} i={k} draw={d(k - 1)} fillO={0.13 * d(k - 1)} />)}
        <CircleAB g={g} id="th-clip" up={circ} lower={lower} />
        <g opacity={pOn}>
          <Wedge p={p} a={cs[0]} b={cs[1]} r={58} color={GREEN} fillO={0.5} />
          <Seg a={p} b={cs[0]} color={C.ink} w={5} />
          <Seg a={p} b={cs[1]} color={C.ink} w={5} />
          <Dot p={p} r={11} />
          <Lbl p={[p[0] + 4, p[1] - 30]} text="P" size={42} />
          {state === 0 && <RightMark at={p} toward={cs[0]} along={cs[1]} o={1} s={24} />}
        </g>
        {rd > 0 && (
          <g opacity={rd * (1 - ease(f, t(7, 0), 10))}>
            <Seg a={g.m([1, 0])} b={g.m([2, 0])} color={RED} w={9} />
            <Dot p={g.m([1, 0])} r={10} />
            <Lbl p={[g.m([1.5, 0])[0], g.m([1.5, 0])[1] - 36]} text="r = 1" size={46} color={RED} />
          </g>
        )}
      </Stage>
      <Eq y={150} start={t(1, 0.4)} size={58} tex="\text{probability} = \dfrac{\text{good area}}{4}" />
      {pOn > 0.5 && (
        <div style={{ position: 'absolute', left: 860, top: 330, opacity: pOn, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 28 }}>
          <Tex tex={`\\angle APB = ${dd}^\\circ`} size={72} />
          <span style={{ background: state === 1 ? C.green : state === 0 ? C.ink : VIO, color: '#fff', borderRadius: 999, padding: '8px 26px', fontSize: 44, fontWeight: 900 }}>
            {state === 1 ? 'obtuse: inside' : state === 0 ? 'on the circle' : 'acute: outside'}
          </span>
        </div>
      )}
      <Eq y={330} start={t(6, 0.25)} size={56} color={GREEN} tex="\text{half-disk on } AB:\ r = 1" />
      <Eq y={450} start={t(7, 0.1)} size={56} tex="\text{one on each side}" />
    </>
  );
};

const Regions: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const g = G0;
  const ab = ease(f, t(0, 0.05), 24);
  const cd = ease(f, t(1, 0.05), 24);
  const off = 1 - ease(f, t(3, 0), 12); // fills of the two half-disks go away at L3
  const bc = ease(f, t(3, 0.0), 20);
  const da = ease(f, t(4, 0.0), 20);
  const l = [ease(f, t(4, 0.5), 12), ease(f, t(3, 0.1), 14), ease(f, t(4, 0.0), 12), ease(f, t(4, 0.25), 12)]; // lens at A, B, C, D
  const lensB = Math.max(l[1], 0);
  const PL: Pt = [1.6, 0.6];
  const pOn = ease(f, t(3, 0.3), 10) * (1 - ease(f, t(4, 0), 8));
  const p = g.m(PL);
  const cs = CORN.map(g.m) as Pt[];
  const x0 = g.m([0.5, 0])[0];
  const yTop = g.m([0, 1])[1];
  const yBot = g.m([0, 0])[1];
  const mid = ease(f, t(0, 0.5), 16);
  return (
    <>
      <Stage>
        <Square g={g} />
        <HalfDisk g={g} i={0} draw={ab} fillO={0.22 * ab * off} />
        <HalfDisk g={g} i={2} draw={cd} fillO={0.22 * cd * off} />
        <HalfDisk g={g} i={1} draw={bc} />
        <HalfDisk g={g} i={3} draw={da} />
        <Seg a={g.m([0, 1])} b={g.m([2, 1])} color={C.ink} w={4} dash="12 10" p={mid} />
        <g opacity={mid * (1 - ease(f, t(3, 0), 10))}>
          <Seg a={[x0, yBot]} b={[x0, yTop]} color={RED} w={6} />
          <Seg a={[x0 - 16, yBot]} b={[x0 + 16, yBot]} color={RED} w={6} />
          <Seg a={[x0 - 16, yTop]} b={[x0 + 16, yTop]} color={RED} w={6} />
          <Lbl p={[x0 + 34, (yBot + yTop) / 2]} text="1" size={48} color={RED} />
        </g>
        <Dot p={g.m(O)} r={12} o={cd} />
        <Lbl p={[g.m(O)[0] + 4, g.m(O)[1] + 34]} text="O" size={44} o={cd * (1 - pOn) * (1 - ease(f, t(3, 0), 8))} />
        {[0, 1, 2, 3].map((i) => <Lens key={i} g={g} i={i} o={i === 1 ? lensB : l[i]} />)}
        <PCluster g={g} P={PL} o={pOn} wedges={[1, 1, 0, 0]} r={52} label={false} segW={4} segs={[0, 1, 2]} />
        <Lbl p={[p[0] + 2, p[1] - 28]} text="P" size={40} o={pOn} />
        <Dot p={cs[0]} r={0} />
      </Stage>
      <div style={{ position: 'absolute', left: 860, top: 200, ...fadeUp(f, t(2, 0.1)), opacity: ease(f, t(2, 0.1), 12) * (1 - ease(f, t(3, 0), 10)), background: C.card, border: `6px solid ${RED}`, borderRadius: 26, padding: '14px 30px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap' }}>
        3 obtuse? needs an opposite pair <span style={{ color: RED }}>✗</span>
      </div>
      <Eq y={190} start={t(3, 0.45)} size={62} color={GREEN} tex={`\\angle APB = ${Math.round(angI(PL, 0))}^\\circ`} out={t(4, 0)} />
      <Eq y={310} start={t(3, 0.6)} size={62} color={VIO} tex={`\\angle BPC = ${Math.round(angI(PL, 1))}^\\circ`} out={t(4, 0)} />
      <Chip x={860} y={440} start={t(3, 0.75)} out={t(4, 0)} color={GREEN} size={46}>two obtuse: a lens</Chip>
      <Eq y={220} start={t(4, 0.55)} size={62} color={GREEN} tex="4\ \text{lenses}" />
    </>
  );
};

// ---------- the lens, zoomed ----------
const kz = 380;
const Zm = (p: Pt): Pt => [250 + kz * (p[0] - 1), 740 - kz * p[1]]; // maths (1,0) = M
const ZM = Zm([1, 0]);
const ZB = Zm([2, 0]);
const ZN = Zm([2, 1]);
const ZO = Zm([1, 1]);

const LensZoom: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const lensO = 0.3 * ease(f, 4, 12);
  const lensD2 = `M ${ZB[0]} ${ZB[1]} A ${kz} ${kz} 0 0 0 ${ZO[0]} ${ZO[1]} A ${kz} ${kz} 0 0 0 ${ZB[0]} ${ZB[1]} Z`;
  const showMN = ease(f, t(1, 0.3), 10);
  const showB = ease(f, t(2, 0.3), 10);
  const showO = ease(f, t(3, 0.2), 10);
  const r1 = ease(f, t(3, 0.55), 14);
  const sq = ease(f, t(4, 0.1), 20);
  const rm = ease(f, t(4, 0.55), 12);
  const chord = ease(f, t(5, 0.2), 18);
  const sec = ease(f, t(6, 0.05), 16);
  const tri = ease(f, t(6, 0.45), 16);
  const whole = ease(f, t(7, 0.3), 16);
  const secD = `M ${ZM[0]} ${ZM[1]} L ${ZB[0]} ${ZB[1]} A ${kz} ${kz} 0 0 0 ${ZO[0]} ${ZO[1]} Z`;
  return (
    <>
      <Stage>
        <defs>
          <clipPath id="zoom-panel"><rect x={60} y={120} width={760} height={715} rx={28} /></clipPath>
        </defs>
        <rect x={60} y={120} width={760} height={715} rx={28} fill={C.card} stroke={C.line} strokeWidth={4} />
        <g clipPath="url(#zoom-panel)">
          <circle cx={ZM[0]} cy={ZM[1]} r={kz} fill="none" stroke={GREEN} strokeWidth={7} />
          <circle cx={ZN[0]} cy={ZN[1]} r={kz} fill="none" stroke={VIO} strokeWidth={7} />
          <path d={lensD2} fill={GREEN} fillOpacity={lensO * (1 - 0.4 * whole) + 0.3 * whole} />
          <path d={secD} fill={VIO} fillOpacity={0.3 * sec * (1 - whole)} stroke="none" />
          <path d={`M ${ZM[0]} ${ZM[1]} L ${ZB[0]} ${ZB[1]} L ${ZO[0]} ${ZO[1]} Z`} fill={RED} fillOpacity={0.42 * tri * (1 - whole)} />
          <Seg a={ZM} b={ZB} color={C.ink} w={6} p={sq} />
          <Seg a={ZB} b={ZN} color={C.ink} w={6} p={sq} />
          <Seg a={ZN} b={ZO} color={C.ink} w={6} p={Math.max(sq, r1)} />
          <Seg a={ZO} b={ZM} color={C.ink} w={6} p={Math.max(sq, r1)} />
          <Seg a={ZB} b={ZO} color={RED} w={7} p={chord} dash="14 10" />
          <RightMark at={ZM} toward={ZB} along={ZO} o={rm} s={34} />
          <RightMark at={ZB} toward={ZM} along={ZN} o={rm} s={34} />
          <RightMark at={ZN} toward={ZB} along={ZO} o={rm} s={34} />
          <RightMark at={ZO} toward={ZN} along={ZM} o={rm} s={34} />
          <Dot p={ZM} r={12} o={showMN} />
          <Dot p={ZN} r={12} o={showMN} />
          <Dot p={ZB} r={13} o={showB} color={RED} />
          <Dot p={ZO} r={13} o={showO} color={RED} />
          <Lbl p={[ZM[0] - 4, ZM[1] + 44]} text="M" o={showMN} />
          <Lbl p={[ZN[0] + 38, ZN[1] - 4]} text="N" o={showMN} />
          <Lbl p={[ZB[0] + 38, ZB[1] + 38]} text="B" o={showB} />
          <Lbl p={[ZO[0] - 34, ZO[1] - 34]} text="O" o={showO} />
          <Lbl p={[(ZM[0] + ZO[0]) / 2 - 30, (ZM[1] + ZO[1]) / 2]} text="1" color={GREEN} size={46} o={r1} />
          <Lbl p={[(ZN[0] + ZO[0]) / 2, ZN[1] - 34]} text="1" color={VIO} size={46} o={r1} />
          <Lbl p={[(ZM[0] + ZB[0]) / 2, ZM[1] - 34]} text="1" size={46} o={sq} />
          <Lbl p={[ZB[0] - 34, (ZB[1] + ZN[1]) / 2]} text="1" size={46} o={sq} />
        </g>
      </Stage>
      <Eq y={170} x={880} start={t(6, 0.35)} size={60} color={VIO} tex="\text{quarter-disk} = \dfrac{\pi}{4}" />
      <Eq y={310} x={880} start={t(6, 0.7)} size={60} color={RED} tex="\text{triangle } MBO = \dfrac{1}{2}" />
      <Eq y={490} x={880} start={t(7, 0.3)} size={58} color={GREEN} tex="\text{lens} = 2\left(\dfrac{\pi}{4}-\dfrac{1}{2}\right)" />
      <Eq y={670} x={880} start={t(7, 0.65)} size={64} color={GREEN} tex="= \dfrac{\pi}{2} - 1" />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const g = G0;
  const st = 0.75 + 0.25 * Math.sin(f * 0.25);
  const lo = (i: number) => ease(f, 4 + i * 4, 10) * (f > t(0, 0.2) ? st : 1);
  return (
    <>
      <Stage>
        <Square g={g} />
        {[0, 1, 2, 3].map((i) => <HalfDisk key={i} g={g} i={i} draw={1} ow={0.45} />)}
        {[0, 1, 2, 3].map((i) => <Lens key={i} g={g} i={i} o={lo(i)} />)}
      </Stage>
      <Eq y={170} start={t(0, 0.4)} size={62} tex="4\left(\dfrac{\pi}{2}-1\right) = 2\pi - 4" />
      <Eq y={370} start={t(1, 0.15)} size={62} tex="\dfrac{2\pi-4}{4}" />
      <Eq y={560} start={t(1, 0.55)} size={70} color={C.green} tex="= \dfrac{\pi-2}{2}" />
      <Answer x={1640} y={600} value="D" start={t(1, 0.88)} chime={CHIME} />
    </>
  );
};

// ---------- Solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const g = G0;
  const toO = ease(f, t(2, 0.05), 30);
  const P = lerp(P0, O, toO);
  const w1 = ease(f, t(1, 0.1), 12) * (1 - ease(f, t(4, 0), 10));
  const cs = CORN.map(g.m) as Pt[];
  const po = g.m(O);
  const rm = ease(f, t(2, 0.6), 12) * (1 - ease(f, t(4, 0), 10));
  const clusterO = 1 - ease(f, t(4, 0), 10);
  const reg = ease(f, t(4, 0.15), 14); // x region
  const regL = ease(f, t(4, 0.45), 14); // lenses
  const stack = ease(f, t(6, 0.1), 16);
  const dbl = ease(f, t(7, 0.3), 14);
  const xs: Pt[] = [[1, 0.22], [1.78, 1], [1, 1.78], [0.22, 1]];
  const ls: Pt[] = [[0.5, 0.5], [1.5, 0.5], [1.5, 1.5], [0.5, 1.5]];
  const fillX = reg * (1 - stack);
  return (
    <>
      <Stage>
        <Square g={g} fill={C.card} />
        {fillX > 0 && <Poly pts={CORN.map(g.m) as Pt[]} color={AMB} fill={AMB} fillOpacity={0.4 * fillX} width={0.01} progress={1} opacity={fillX} />}
        {[0, 1, 2, 3].map((i) => <Lens key={i} g={g} i={i} o={regL * (1 - stack * 0.5)} stroke={false} />)}
        {[0, 1, 2, 3].map((i) => <HalfDisk key={i} g={g} i={i} draw={stack} fillO={0.12 * stack} ow={stack} />)}
        <PCluster g={g} P={P} wedges={[w1, w1, w1, w1].map((x) => x * (toO > 0.99 ? 0 : 1))} r={60} o={clusterO} label={toO < 0.99} />
        {rm > 0 && (
          <>
            {[0, 1, 2, 3].map((i) => <RightMark key={i} at={po} toward={cs[i]} along={cs[(i + 1) % 4]} o={rm} s={34} />)}
            <Dot p={po} r={12} o={rm} />
          </>
        )}
        {xs.map((p, i) => <Lbl key={`x${i}`} p={g.m(p)} text={dbl > 0.5 ? '×1' : 'x'} size={56} color="#a06a00" o={reg * (1 - 0.0)} />)}
        {ls.map((p, i) => <Lbl key={`y${i}`} p={g.m(p)} text={dbl > 0.5 ? '×2' : 'y'} size={56} color="#087a50" o={regL} />)}
      </Stage>
      <Eq y={150} start={t(1, 0.15)} size={50} tex="\angle APB+\angle BPC+\angle CPD+\angle DPA" out={t(3, 0)} />
      <Eq y={230} start={t(1, 0.55)} size={62} color={GREEN} tex="= 360^\circ" out={t(3, 0)} />
      <Eq y={350} start={t(2, 0.55)} size={58} tex="90^\circ \times 4 = 360^\circ" out={t(3, 0)} />
      <Chip x={860} y={150} start={t(3, 0.15)} out={t(9, 0.05)} color={VIO}>1 or 2 obtuse</Chip>
      <Chip x={860} y={250} start={t(4, 0.2)} color={AMB} size={40}>x: one obtuse</Chip>
      <Chip x={1330} y={250} start={t(4, 0.55)} color={GREEN} size={40}>y: two obtuse</Chip>
      <Eq y={345} start={t(5, 0.5)} size={62} tex="x + y = 4" />
      <Eq y={450} start={t(6, 0.5)} size={60} tex="4 \times \dfrac{\pi}{2} = 2\pi" />
      <Eq y={590} start={t(7, 0.4)} size={62} tex="x + 2y = 2\pi" />
      <Eq y={700} start={t(8, 0.3)} size={66} color={C.green} tex="y = 2\pi - 4" />
      <Mk x={1330} y={715} ok start={t(8, 0.85)} />
      <Chip x={860} y={150} start={t(9, 0.2)} color={AMB}>overlap counted twice</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ start: number; out?: number; label: string; rows: string[] }> = ({ start, out, label, rows }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 860, top: 160, background: C.card, border: `6px solid ${RED}`, borderRadius: 26, padding: '18px 40px 26px', boxShadow: '0 8px 30px rgba(239,67,67,0.18)', whiteSpace: 'nowrap', ...s, opacity: o }}>
      <div style={{ fontSize: 40, fontWeight: 900, color: RED, marginBottom: 6 }}>{label} ✗</div>
      {rows.map((r, i) => <div key={i} style={{ marginTop: i ? 18 : 0 }}><Tex tex={r} size={58} /></div>)}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const g = G0;
  const A = ease(f, t(1, 0.05), 14) * (1 - ease(f, t(2, 0), 10));
  const Am = ease(f, t(1, 0.5), 14) * (1 - ease(f, t(2, 0), 10));
  const B = ease(f, t(2, 0.1), 16) * (1 - ease(f, t(3, 0), 10));
  const Cx = ease(f, t(3, 0.1), 16) * (1 - ease(f, t(4, 0), 10));
  const E = ease(f, t(4, 0.1), 20);
  const Aon = (ease(f, t(0, 0), 8) > 0) && f < t(2, 0) + 10;
  const [cx, cy] = g.m([1, 0]);
  void cx; void cy;
  return (
    <>
      <Stage>
        <Square g={g} />
        {Cx > 0 && <Poly pts={CORN.map(g.m) as Pt[]} color={RED} fill={RED} fillOpacity={0.32 * Cx} width={0.01} opacity={Cx} />}
        {[0, 1, 2, 3].map((i) => <Lens key={`cl${i}`} g={g} i={i} o={Cx} color={C.bg} stroke={false} />)}
        {Aon && [1, 3].map((i) => <Lens key={`la${i}`} g={g} i={i} o={A} />)}
        {Aon && [0, 2].map((i) => <Lens key={`lm${i}`} g={g} i={i} o={Am} color={RED} />)}
        {Aon && [0, 2].map((i) => {
          const p = g.m(i === 0 ? [0.5, 0.5] : [1.5, 1.5]);
          return <Lbl key={`mm${i}`} p={p} text="missed" size={42} color={RED} o={Am} />;
        })}
        {B > 0 && <HalfDisk g={g} i={0} draw={1} fillO={0.3 * B} color={RED} />}
        {E > 0 && <CircleAB g={g} id="tr-clip" up={E} lower={E} fillO={0.12 * E} color={RED} />}
      </Stage>
      <TrapCard start={t(0, 0.1)} out={t(2, 0)} label="Choice A" rows={['\\dfrac{\\pi-2}{4} = 2\\ \\text{lenses} \\div 4']} />
      <TrapCard start={t(2, 0.05)} out={t(3, 0)} label="Choice B" rows={['\\dfrac{\\pi}{8} = \\dfrac{\\pi}{2} \\div 4']} />
      <TrapCard start={t(3, 0.05)} out={t(4, 0)} label="Choice C" rows={['\\dfrac{4-\\pi}{2} = \\dfrac{x}{4}', '= \\dfrac{4-(2\\pi-4)}{4}']} />
      <TrapCard start={t(4, 0.05)} label="Choice E" rows={['\\dfrac{\\pi}{4} = \\dfrac{\\pi \\cdot 1^2}{4}']} />
    </>
  );
};

// ---------- variant ----------
const PV: Pt = [1.1, 0.5];
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  return (
    <>
      <Stage>
        <Square g={G0} />
        <PCluster g={G0} P={PV} wedges={[ease(f, t(1, 0.1), 12), ease(f, t(1, 0.4), 12), 0, 0]} r={58} />
      </Stage>
      <Eq y={200} start={t(1, 0.1)} size={62} color={GREEN} tex="\angle APB \text{ obtuse}" />
      <Eq y={330} start={t(1, 0.4)} size={62} color={VIO} tex="\angle BPC \text{ NOT obtuse}" />
      <Eq y={480} start={t(1, 0.7)} size={64} tex="\text{probability} = \,?" />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const g = G0;
  const ab = ease(f, t(0, 0.2), 18);
  const cut = ease(f, t(1, 0.35), 16);
  const m = g.m([1, 0.45]);
  return (
    <>
      <Stage>
        <Square g={g} />
        <HalfDisk g={g} i={0} draw={ab} fillO={0.26 * ab} />
        <HalfDisk g={g} i={1} draw={cut} ow={0.5} />
        <Lens g={g} i={1} o={cut} color={RED} />
      </Stage>
      <div style={{ position: 'absolute', left: m[0] - 90, top: m[1] - 60, width: 180, textAlign: 'center', opacity: ab * (1 - cut) }}><Tex tex="\dfrac{\pi}{2}" size={64} /></div>
      <Eq y={170} start={t(0, 0.4)} size={58} color={GREEN} tex="\text{half-disk on } AB = \dfrac{\pi}{2}" />
      <Eq y={300} start={t(1, 0.45)} size={58} color={RED} tex="\text{lens } AB \cap BC = \dfrac{\pi}{2}-1" />
      <Eq y={450} start={t(2, 0.1)} size={62} tex="\cancel{\dfrac{\pi}{2}} - \left(\cancel{\dfrac{\pi}{2}} - 1\right) = 1" />
      <Eq y={610} start={t(3, 0.3)} size={62} color={C.green} tex="\text{probability} = \dfrac{1}{4}" />
      <Answer x={1640} y={640} value="1/4" start={t(3, 0.85)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const g = G0;
  const c = ease(f, 6, 30);
  const hd = ease(f, t(1, 0.0), 26);
  const lens = ease(f, t(1, 0.4), 14);
  const PI: Pt = [1.2, 0.5];
  const p = g.m(PI);
  const cs = CORN.map(g.m) as Pt[];
  const part0 = 1 - ease(f, t(1, 0), 10);
  return (
    <>
      <Stage>
        <Square g={g} />
        <CircleAB g={g} id="rc-clip" up={c} lower={c * part0} fillO={0.12 * c * part0} />
        <g opacity={ease(f, t(0, 0.3), 10) * part0}>
          <Wedge p={p} a={cs[0]} b={cs[1]} r={56} color={GREEN} fillO={0.5} />
          <Seg a={p} b={cs[0]} color={C.ink} w={5} />
          <Seg a={p} b={cs[1]} color={C.ink} w={5} />
          <Dot p={p} r={11} />
        </g>
        {[1, 2, 3].map((i) => <HalfDisk key={i} g={g} i={i} draw={hd} fillO={0.12 * hd} />)}
        {[0, 1, 2, 3].map((i) => <Lens key={i} g={g} i={i} o={lens} />)}
      </Stage>
      <Eq y={190} start={t(0, 0.5)} out={t(1, 0)} size={62} color={GREEN} tex="\angle APB > 90^\circ" />
      <Eq y={300} start={t(0, 0.65)} out={t(1, 0)} size={62} tex="\iff P \text{ inside the circle}" />
      <Eq y={190} start={t(1, 0.3)} size={62} tex="\text{four half-disks}" />
      <Eq y={300} start={t(1, 0.5)} size={62} color={GREEN} tex="\text{overlaps} = \text{lenses}" />
      <SignOff start={t(2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('Exactly two of the four angles obtuse: what is the probability?'),
  'sol1-thales': Thales,
  'sol1-regions': Regions,
  'sol1-lens': LensZoom,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(<>Same square. <Tex tex="\angle APB" size={52} /> obtuse but <Tex tex="\angle BPC" size={52} /> not: what is the probability?</>),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap hook + the square with P joined to the corners and faint half-circle outlines. No lens fill, no answer.
export const Thumb: React.FC = () => {
  const g = mkG(70, 590, 270);
  const cs = CORN.map(g.m) as Pt[];
  const p = g.m(P0);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span key="r" style={{ color: RED, whiteSpace: 'nowrap' }}>(π−2)/4?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Poly pts={cs} color={C.ink} width={9} fill={C.card} fillOpacity={1} />
        {[0, 1, 2, 3].map((i) => <HalfDisk key={i} g={g} i={i} draw={1} ow={0.5} w={6} />)}
        {cs.map((c, i) => <Seg key={i} a={p} b={c} color={C.ink} w={7} />)}
        <Dot p={p} r={13} />
        <Lbl p={[p[0] + 6, p[1] - 36]} text="P" size={50} />
        {cs.map((c, i) => <Lbl key={i} p={[c[0] + LOFF[i][0], c[1] + LOFF[i][1]]} text={LET[i]} size={46} />)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
