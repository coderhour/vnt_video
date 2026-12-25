import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, Step, XMark, type Pt } from '../../lib/grid';
import { PACIFICO } from '../../lib/fonts';
import { Check, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-snug-triangles-21-dots';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const tx = String.raw;
const UP = C.primary;
const DOWN = C.blue;
const TILT = C.amber;
const BOX = C.violet;
const YEL = '#ffd84d';
const BEFORE = '#d6409f'; // steps before the corner; steps after it are BOX
const PX = 1000; // right panel starts here

type RC = [number, number];
type G = (r: number, i: number) => Pt;
/** The 6-row array: dot (row r from the top, i-th from the left), 150 px apart. */
const P: G = (r, i) => [520 + (i - r / 2) * 150, 130 + r * 129.9];
/** The 7-row variant array. */
const Q: G = (r, i) => [520 + (i - r / 2) * 120, 140 + r * 103.9];
const T = (g: G, pts: RC[]): Pt[] => pts.map(([r, i]) => g(r, i));
/** Snug box of side k with top dot (r, i), and the tilted triangle in it after p steps. */
const box = (r: number, i: number, k: number): RC[] => [[r, i], [r + k, i], [r + k, i + k]];
const inBox = (r: number, i: number, k: number, p: number): RC[] => [[r + k, i + p], [r + k - p, i + k - p], [r + p, i]];
/** Star example: box side 3 with top dot (1, 1). */
const STAR = box(1, 1, 3);
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

const GDots: React.FC<{ g: G; rows: number; r?: number; color?: (r: number, i: number) => string; big?: (r: number, i: number) => number }> = ({ g, rows, r = 11, color, big }) => (
  <g>
    {range(rows).flatMap((row) =>
      range(row + 1).map((i) => {
        const [cx, cy] = g(row, i);
        return <circle key={`${row}-${i}`} cx={cx} cy={cy} r={r * (big ? big(row, i) : 1)} fill={color ? color(row, i) : C.ink} />;
      }),
    )}
  </g>
);

const Ring: React.FC<{ p: Pt; o: number; r?: number; color?: string }> = ({ p, o, r = 28, color = C.amber }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r * (1 + 0.25 * Math.sin(Math.PI * Math.min(1, o)))} fill="none" stroke={color} strokeWidth={7} opacity={Math.min(1, o * 2)} />;

const Label: React.FC<{ p: Pt; o?: number; size?: number; color?: string; children: React.ReactNode }> = ({ p, o = 1, size = 48, color = C.ink, children }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} opacity={o} fill={color} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="middle">
      {children}
    </text>
  );

/** Equal-length tick across the middle of a side. */
const SideTick: React.FC<{ a: Pt; b: Pt; o: number; color?: string }> = ({ a, b, o, color = C.ink }) => {
  if (o <= 0) return null;
  const m = mid(a, b);
  const d = sub(b, a);
  const L = Math.hypot(d[0], d[1]);
  const n: Pt = [-d[1] / L, d[0] / L];
  return <line x1={m[0] - n[0] * 16} y1={m[1] - n[1] * 16} x2={m[0] + n[0] * 16} y2={m[1] + n[1] * 16} stroke={color} strokeWidth={7} strokeLinecap="round" opacity={o} />;
};

const Bracket: React.FC<{ x1: number; x2: number; y: number; label: string; o: number; color?: string }> = ({ x1, x2, y, label, o, color = C.primary }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <path d={`M ${x1} ${y - 22} V ${y} H ${x2} V ${y - 22}`} fill="none" stroke={color} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
      {label && <rect x={(x1 + x2) / 2 - 50} y={y - 32} width={100} height={64} rx={14} fill={C.bg} />}
      {label && <Label p={[(x1 + x2) / 2, y + 2]} size={54} color={color}>{label}</Label>}
    </g>
  );

const CH = ['35', '48', '55', '70', '84'];
/** Answer chips; `lit(i)` gives the frame window in which chip i is lit. */
const Chips: React.FC<{ x: number; y: number; lit?: (i: number) => [number, number] }> = ({ x, y, lit }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, ...fadeUp(f, 0, 10) }}>
      {CH.map((c, i) => {
        const w = lit ? lit(i) : [0, 0];
        const on = f >= w[0] && f < w[1];
        return (
          <div key={i} style={{ background: on ? C.primarySoft : C.card, border: `4px solid ${on ? C.primary : C.line}`, borderRadius: 18, padding: '8px 20px', fontSize: 44, fontWeight: 800, transform: `scale(${on ? 1.1 : 1})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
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

const Panel: React.FC<{ x?: number; y: number; w?: number; h: number; o?: number; children?: React.ReactNode }> = ({ x = PX, y, w = 860, h, o = 1, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: o }}>{children}</div>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 1, 0));
  const t48 = at(scene, 0, 0.5);
  const trap = at(scene, 0, 0.82);
  return (
    <>
      <Text x={PX} y={150} w={860} size={68} weight={900} style={fadeUp(f, 0)}>How many equilateral triangles?</Text>
      <Stage>
        <g opacity={out}>
          <Poly pts={T(P, [[2, 0], [4, 0], [4, 2]])} color={UP} fill={UP} progress={ease(f, 30, 20)} />
          <Poly pts={T(P, [[1, 0], [1, 1], [2, 1]])} color={DOWN} fill={DOWN} progress={ease(f, 60, 20)} />
        </g>
        <GDots g={P} rows={6} />
        {f > at(scene, 1, 0.1) && <Label p={[520, 460]} size={380} color={BOX}>{'?'}</Label>}
      </Stage>
      <div style={{ position: 'absolute', left: PX + 40, top: 360, opacity: ease(f, t48, 10) * out }}>
        <div style={{ position: 'relative', fontSize: 190, fontWeight: 900, color: C.ink, lineHeight: 1 }}>
          48
          <div style={{ position: 'absolute', left: -10, top: 100, width: `${ease(f, trap, 10) * 112}%`, height: 14, borderRadius: 7, background: C.red, transform: 'rotate(-8deg)' }} />
        </div>
      </div>
      <Pill x={PX + 380} y={410} color={C.red} style={{ opacity: ease(f, trap, 10) * out, fontSize: 56 }}>the trap!</Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = (r: number) => f >= at(scene, 0, 0.1 + r * 0.1) && f < at(scene, 1, 0);
  return (
    <>
      <div style={{ position: 'absolute', left: PX, top: 120, width: 860, background: C.card, borderRadius: 32, padding: '36px 44px', fontSize: 42, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        A triangular array of dots has <Mark on={at(scene, 0, 0.3)}>{'6\u00a0dots\u00a0on\u00a0each\u00a0side,\u00a021\u00a0dots\u00a0in\u00a0all'}</Mark>, and{' '}
        <Mark on={at(scene, 1, 0.2)}>{'neighbouring\u00a0dots\u00a0are\u00a01\u00a0apart'}</Mark>, as shown.{' '}
        How many <Mark on={at(scene, 2, 0.3)}>equilateral triangles</Mark> have{' '}
        <Mark on={at(scene, 2, 0.6)}>all three corners among these dots</Mark>?
      </div>
      <Chips x={PX} y={640} lit={(i) => [at(scene, 3, 0.2 + i * 0.15), at(scene, 3, 0.2 + (i + 1) * 0.15)]} />
      <div style={{ position: 'absolute', left: PX + 30, top: 730, ...fadeUp(f, at(scene, 4, 0)) }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 70, color: C.violet }}>Vantee</div>
      </div>
      <Stage>
        <GDots g={P} rows={6} color={(r) => (lit(r) ? UP : C.ink)} big={(r) => (lit(r) ? 1.35 : 1)} />
        <Bracket x1={145} x2={895} y={830} label="6" o={ease(f, at(scene, 0, 0.7), 12)} />
        <g opacity={ease(f, at(scene, 1, 0.2), 12)}>
          <Step a={P(5, 0)} b={P(5, 1)} label="1" color={TILT} opacity={1} dy={-30} />
        </g>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a: Pt = [1180, 520], b: Pt = [1540, 520], c: Pt = [1360, 208];
  const rot = ease(f, at(scene, 1, 0.3), 30);
  return (
    <>
      <Stage>
        <Poly pts={[a, b, c]} color={UP} fill={UP} progress={ease(f, 8, 20)} />
        {[[a, b], [b, c], [c, a]].map(([p, q], i) => <SideTick key={i} a={p} b={q} o={ease(f, at(scene, 0, 0.35 + i * 0.12), 8)} />)}
        <g opacity={ease(f, at(scene, 1, 0.3), 12)}>
          <path d="M 1660 380 A 150 150 0 0 0 1560 160" fill="none" stroke={BOX} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - rot} />
          <path d="M 1560 160 l 8 40 m -8 -40 l -38 14" stroke={BOX} strokeWidth={9} strokeLinecap="round" fill="none" opacity={rot} />
        </g>
        <Poly pts={T(P, [[3, 0], [4, 0], [4, 1]])} color={UP} fill={UP} progress={ease(f, at(scene, 1, 0.25), 16)} />
        <Poly pts={T(P, [[2, 0], [5, 0], [5, 3]])} color={UP} fill={UP} progress={ease(f, at(scene, 1, 0.6), 22)} />
        <GDots g={P} rows={6} />
      </Stage>
      <Text x={1360} y={600} w={560} size={52} weight={900} color={UP} align="center" style={fadeUp(f, at(scene, 0, 0.5))}>3 equal sides</Text>
      <Text x={1360} y={700} w={560} size={48} weight={800} color={BOX} align="center" style={fadeUp(f, at(scene, 1, 0.4))}>any size, any direction</Text>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage><GDots g={P} rows={6} /></Stage>
      <Text x={PX} y={110} w={860} size={50} weight={900} style={fadeUp(f, 4)}>How many equilateral triangles?</Text>
      <Countdown scene={scene} seconds={5} x={PX + 430} y={440} tick={TICK} />
      <Chips x={PX} y={735} />
    </>
  );
};

const Pill2: React.FC<{ y: number; color: string; start: number; children: React.ReactNode }> = ({ y, color, start, children }) => {
  const f = useCurrentFrame();
  return <Pill x={PX + 20} y={y} color={color} style={{ ...fadeUp(f, start), fontSize: 52 }}>{children}</Pill>;
};

const UPTRI = T(P, [[3, 0], [5, 0], [5, 2]]);
const DNTRI = T(P, [[2, 0], [2, 1], [3, 1]]);
const STAR1 = T(P, inBox(1, 1, 3, 1));

const Kinds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Poly pts={UPTRI} color={UP} fill={UP} progress={ease(f, at(scene, 1, 0.1), 18)} />
        <Poly pts={DNTRI} color={DOWN} fill={DOWN} progress={ease(f, at(scene, 1, 0.5), 18)} />
        <g opacity={ease(f, at(scene, 2, 0.5), 14) * 0.6}>
          <line x1={150} y1={650} x2={890} y2={650} stroke={C.muted} strokeWidth={6} strokeDasharray="4 16" strokeLinecap="round" />
        </g>
        <Poly pts={STAR1} color={TILT} fill={TILT} progress={ease(f, at(scene, 2, 0.15), 22)} />
        <GDots g={P} rows={6} />
      </Stage>
      <Pill2 y={200} color={UP} start={at(scene, 1, 0.15)}>points up</Pill2>
      <Pill2 y={330} color={DOWN} start={at(scene, 1, 0.55)}>points down</Pill2>
      <Pill2 y={460} color={TILT} start={at(scene, 2, 0.2)}>tilted</Pill2>
      <Text x={PX + 20} y={580} w={820} size={44} weight={700} color={C.muted} style={fadeUp(f, at(scene, 2, 0.55))}>its side leaves the row of dots</Text>
    </>
  );
};

const BOX3 = T(P, STAR);
const TOUCH: Pt[] = T(P, inBox(1, 1, 3, 1)); // base, right-side, left-side corner
const SLIDERS: { c: Pt; d: Pt; n: Pt; a: number; b: number }[] = [
  { c: TOUCH[0], d: [1, 0], n: [0, 1], a: -300, b: 300 },
  { c: TOUCH[1], d: [0.5, 0.866], n: [0.866, -0.5], a: -400, b: 250 },
  { c: TOUCH[2], d: [-0.5, 0.866], n: [-0.866, -0.5], a: -250, b: 400 },
];

const BoxScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const last = at(scene, 3, 0);
  const closed = ease(f, at(scene, 1, 0.82), 18);
  const gone = ease(f, last, 10);
  return (
    <>
      <Stage>
        <g opacity={1 - gone}>
          <Poly pts={STAR1} color={TILT} fill={TILT} progress={1} />
          {SLIDERS.map((s, k) => {
            const e = ease(f, at(scene, 1, 0.05 + k * 0.25), 22);
            if (e <= 0) return null;
            const off = (1 - e) * 240;
            const o = (1 - closed) * Math.min(1, e * 3);
            const p0: Pt = [s.c[0] + s.d[0] * s.a + s.n[0] * off, s.c[1] + s.d[1] * s.a + s.n[1] * off];
            const p1: Pt = [s.c[0] + s.d[0] * s.b + s.n[0] * off, s.c[1] + s.d[1] * s.b + s.n[1] * off];
            return <line key={k} x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke={BOX} strokeWidth={7} strokeDasharray="22 12" strokeLinecap="round" opacity={o} />;
          })}
          <Poly pts={BOX3} color={BOX} dashed progress={closed} width={8} />
          {TOUCH.map((p, k) => <Ring key={k} p={p} o={ease(f, at(scene, 2, 0.05 + k * 0.1), 20)} color={BOX} />)}
        </g>
        <g opacity={gone}>
          <Poly pts={UPTRI} color={UP} fill={UP} progress={1} />
          <Poly pts={UPTRI} color={BOX} dashed progress={ease(f, last + 14, 14)} width={8} />
        </g>
        <GDots g={P} rows={6} />
      </Stage>
      <Pill2 y={300} color={BOX} start={at(scene, 2, 0.2)}>1 triangle → 1 box</Pill2>
      <Text x={PX + 20} y={440} w={840} size={48} weight={800} color={UP} style={fadeUp(f, at(scene, 3, 0.2))}>points up: it is its own box</Text>
    </>
  );
};

const PIECES: RC[][] = [
  [[4, 1], [4, 2], [2, 1]], // bottom left: corner, 1 step along base, 2 along left side
  [[4, 4], [3, 3], [4, 2]], // bottom right: corner, 1 step up its side, 2 along base
  [[1, 1], [2, 1], [3, 3]], // top: corner, 1 step down the left side, 2 down the right
];
const CEN: Pt = [595, 520];
const ROT = [0, 240, 120]; // piece k turned by -ROT[k] about the centre lies on piece 0

const Inside: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dim = fadeTo(f, at(scene, 6, 0), 0.2);
  const hop = ease(f, at(scene, 2, 0.5), 3);
  const p1 = T(P, inBox(1, 1, 3, 1));
  const p2 = T(P, inBox(1, 1, 3, 2));
  const toPanel = ease(f, at(scene, 3, 0.35), 24);
  const turn = ease(f, at(scene, 3, 0.55), 34);
  const copiesOut = 1 - ease(f, at(scene, 4, 0.1), 10);
  const pieceO = ease(f, at(scene, 3, 0.05), 12) * (1 - ease(f, at(scene, 4, 0.1), 10));
  const cnt = (n: number, s: number, col: string) => {
    const e = ease(f, s, 10);
    return (
      <div key={n} style={{ position: 'absolute', left: PX + 20 + (n - 1) * 130, top: 190, width: 100, height: 100, borderRadius: '50%', background: col, color: '#fff', fontSize: 66, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${e})` }}>{n}</div>
    );
  };
  const sk = ease(f, at(scene, 6, 0.05), 14) * (1 - ease(f, at(scene, 7, 0), 10));
  const A: Pt = [1330, 322], B: Pt = [1100, 720], Cc: Pt = [1560, 720];
  const lerp = (u: Pt, v: Pt, t: number): Pt => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t];
  const sD = lerp(B, Cc, 0.2), sE = lerp(Cc, A, 0.45), sF = lerp(A, B, 0.3);
  const e7 = ease(f, at(scene, 7, 0.05), 14);
  return (
    <>
      <Stage>
        <g opacity={dim}>
          <Poly pts={BOX3} color={BOX} dashed progress={ease(f, 4, 14)} width={8} />
          <Poly pts={BOX3} color={UP} fill={UP} progress={ease(f, at(scene, 1, 0.1), 12)} width={0.01} fillOpacity={0.3} />
          <Poly pts={p1} color={TILT} fill={TILT} progress={ease(f, at(scene, 2, 0.55), 12)} />
          <Poly pts={p2} color={TILT} fill={TILT} progress={ease(f, at(scene, 5, 0.15), 12)} />
          <g opacity={pieceO}>
            {PIECES.map((pc, k) => <Poly key={k} pts={T(P, pc)} color={TILT} width={4} fill={YEL} fillOpacity={0.65} progress={1} />)}
          </g>
          <Label p={[595, 702]} o={ease(f, at(scene, 0, 0.4), 12)} color={BOX}>3</Label>
          {/* hop arrows: each corner walks one step along its side, all anticlockwise */}
          {range(3).map((k) => {
            const from = BOX3[(k === 0 ? 1 : k === 1 ? 2 : 0)];
            const o = ease(f, at(scene, 2, 0.05), 10) * (1 - hop);
            return <Step key={k} a={from} b={p1[k]} label="" color={BOX} opacity={o} />;
          })}
          {range(3).map((k) => {
            const from = BOX3[(k === 0 ? 1 : k === 1 ? 2 : 0)];
            const o = ease(f, at(scene, 2, 0.05), 6) * (1 - ease(f, at(scene, 3, 0), 8));
            if (o <= 0) return null;
            const pos = hop > 0.5 ? p1[k] : from;
            return <circle key={k} cx={pos[0]} cy={pos[1]} r={20} fill={BOX} opacity={o} />;
          })}
          <SideTick a={p1[0]} b={p1[1]} o={ease(f, at(scene, 4, 0.2), 8)} />
          <SideTick a={p1[1]} b={p1[2]} o={ease(f, at(scene, 4, 0.3), 8)} />
          <SideTick a={p1[2]} b={p1[0]} o={ease(f, at(scene, 4, 0.4), 8)} />
          {/* ghost hop back to the box corners */}
          {range(3).map((k) => {
            const o = ease(f, at(scene, 5, 0.55), 10);
            return o > 0 ? <circle key={k} cx={BOX3[k === 0 ? 1 : k === 1 ? 2 : 0][0]} cy={BOX3[k === 0 ? 1 : k === 1 ? 2 : 0][1]} r={20} fill="none" stroke={BOX} strokeWidth={6} strokeDasharray="8 8" opacity={o} /> : null;
          })}
          <GDots g={P} rows={6} />
        </g>
        {/* the pieces move to the panel and turn until they lie on each other */}
        <g opacity={copiesOut * (1 - ease(f, at(scene, 6, 0), 8))}>
          {PIECES.map((pc, k) => (
            <g key={k} transform={`translate(${900 * toPanel} ${-60 * toPanel}) rotate(${-ROT[k] * turn} ${CEN[0]} ${CEN[1]})`} opacity={toPanel > 0 ? 0.85 : 0}>
              <Poly pts={T(P, pc)} color={TILT} width={5} fill={YEL} fillOpacity={0.7} progress={1} />
            </g>
          ))}
          <Label p={[1345, 640]} o={turn} size={50} color={C.ink}>1</Label>
          <Label p={[1290, 455]} o={turn} size={50} color={C.ink}>2</Label>
          <Label p={[1215, 585]} o={turn} size={44} color={C.ink}>60°</Label>
        </g>
        {/* the unequal-steps sketch */}
        <g opacity={sk}>
          <Poly pts={[A, B, Cc]} color={BOX} dashed progress={1} width={7} />
          <Poly pts={[sD, sE, sF]} color={TILT} fill={TILT} progress={1} />
          {[[B, sD, sF], [Cc, sE, sD], [A, sF, sE]].map((t, k) => <Poly key={k} pts={t} color={C.muted} width={3} fill={YEL} fillOpacity={0.55} progress={1} />)}
          <XMark at={[1330, 560]} size={90} opacity={ease(f, at(scene, 6, 0.55), 10)} />
        </g>
        {/* tiny examples k = 1, 2 */}
        <g opacity={ease(f, at(scene, 7, 0.55), 14)}>
          <Poly pts={[[1070, 740], [1190, 740], [1130, 636]]} color={UP} fill={UP} />
          <Poly pts={[[1330, 740], [1570, 740], [1450, 532]]} color={BOX} dashed width={6} />
          <Poly pts={[[1330, 740], [1570, 740], [1450, 532]]} color={UP} fill={UP} fillOpacity={0.12} />
          <Poly pts={[[1450, 740], [1510, 636], [1390, 636]]} color={TILT} fill={TILT} />
        </g>
      </Stage>
      <Text x={PX + 20} y={110} w={860} size={46} weight={800} style={fadeUp(f, 8)}>Box of side 3: how many triangles?</Text>
      {cnt(1, at(scene, 1, 0.3), UP)}
      {cnt(2, at(scene, 4, 0.55), TILT)}
      {cnt(3, at(scene, 5, 0.4), TILT)}
      <Text x={PX + 20} y={330} w={840} size={44} weight={800} color={BOX} style={{ ...fadeUp(f, at(scene, 5, 0.6)), opacity: ease(f, at(scene, 5, 0.6), 12) * (1 - ease(f, at(scene, 6, 0), 8)) }}>same as the first, so the count stays 3</Text>
      <Text x={PX + 20} y={730} w={860} size={44} weight={800} color={C.red} style={{ opacity: ease(f, at(scene, 6, 0.4), 12) * (1 - e7) }}>unequal steps: the pieces differ</Text>
      <div style={{ position: 'absolute', left: PX + 20, top: 310, opacity: e7 }}><Tex tex={tx`\text{side }3\to 3\text{ triangles}`} size={56} /></div>
      <div style={{ position: 'absolute', left: PX + 20, top: 400, opacity: ease(f, at(scene, 7, 0.45), 12), color: BOX }}><Tex tex={tx`\text{side }k\to k\text{ triangles}`} size={56} /></div>
      <Text x={1130} y={770} w={220} size={44} weight={800} color={UP} align="center" style={{ opacity: ease(f, at(scene, 7, 0.6), 12) }}>side 1 → 1</Text>
      <Text x={1450} y={770} w={220} size={44} weight={800} color={UP} align="center" style={{ opacity: ease(f, at(scene, 7, 0.7), 12) }}>side 2 → 2</Text>
    </>
  );
};

const BOXES = [15, 10, 6, 3, 1];
const Boxes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // phase: how many rows have a box top under them
  const k = f < at(scene, 3, 0) ? 1 : f < at(scene, 4, 0) ? 2 : f < at(scene, 4, 0.34) ? 3 : f < at(scene, 4, 0.67) ? 4 : 5;
  const usable = (r: number) => (f < at(scene, 1, 0) ? true : r <= 6 - k - 1 + 0);
  const tops: RC[] = range(6).flatMap((r) => range(r + 1).map((i): RC => [r, i]));
  const spot = Math.min(14, Math.floor(Math.max(0, f - at(scene, 2, 0.35)) / 9));
  const slide = f >= at(scene, 2, 0.35) && f < at(scene, 3, 0);
  const sp = tops[spot];
  const sums = ['1+2+3+4+5=15', '1+2+3+4=10', '1+2+3=6', '1+2=3', '1'];
  const rowShow = [at(scene, 2, 0.9), at(scene, 3, 0.6), at(scene, 4, 0.1), at(scene, 4, 0.4), at(scene, 4, 0.72)];
  const sumIdx = f < at(scene, 3, 0) ? 0 : f < at(scene, 4, 0) ? 1 : f < at(scene, 4, 0.34) ? 2 : f < at(scene, 4, 0.67) ? 3 : 4;
  return (
    <>
      <Stage>
        {/* 25 px down, so row label 1 clears the chapter pill */}
        <g transform="translate(0 25)">
        <GDots g={P} rows={6} r={11} color={(r, i) => {
          if (f < at(scene, 0, 0.3)) return C.ink;
          if (!usable(r)) return '#c9cdd8';
          return f >= at(scene, 1, 0.1) ? UP : f >= at(scene, 0, 0.3) && r === 2 && i === 1 ? UP : C.ink;
        }} big={(r, i) => (f < at(scene, 1, 0) && f >= at(scene, 0, 0.3) && r === 2 && i === 1 ? 1.8 : 1)} />
        {range(6).map((r) => <Label key={r} p={[P(r, 0)[0] - 70, P(r, 0)[1]]} size={44} color={C.muted}>{r + 1}</Label>)}
        {f >= at(scene, 2, 0.05) && range(6).map((r) => {
          const show = r + 1 <= 6 - k && f >= at(scene, 2, 0.05 + r * 0.04);
          return show ? <Label key={r} p={[P(r, r)[0] + 70, P(r, r)[1]]} size={50} color={UP}>{r + 1}</Label> : null;
        })}
        {slide && sp && <Poly pts={T(P, box(sp[0], sp[1], 1))} color={BOX} fill={BOX} progress={1} />}
        {f >= at(scene, 1, 0.1) && f < at(scene, 1, 0.9) && <Label p={[P(5, 5)[0] + 150, P(5, 5)[1]]} size={36} color={C.muted}>no row below</Label>}
        </g>
      </Stage>
      <Text x={PX + 20} y={110} w={860} size={44} weight={800} color={C.muted}>box side  ·  how many boxes</Text>
      {BOXES.map((n, j) => (
        <div key={j} style={{ position: 'absolute', left: PX + 20, top: 190 + j * 90, display: 'flex', gap: 30, alignItems: 'baseline', opacity: ease(f, rowShow[j], 10), fontSize: 60, fontWeight: 900 }}>
          <span style={{ width: 200, color: C.ink }}>side {j + 1}</span>
          <span style={{ color: UP }}>{n}</span>
        </div>
      ))}
      <div style={{ position: 'absolute', left: PX + 20, top: 680, opacity: f >= at(scene, 2, 0.6) ? 1 : 0 }}><Tex tex={sums[sumIdx]} size={60} /></div>
    </>
  );
};

const PROD = [15, 20, 18, 12, 5];
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const col = (x: number, y: number, s: string, c: string, st: number, size = 58) => (
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color: c, opacity: ease(f, st, 10) }}>{s}</div>
  );
  const prodAt = [at(scene, 1, 0.1), at(scene, 1, 0.4), at(scene, 1, 0.7), at(scene, 2, 0.1), at(scene, 2, 0.5)];
  const win = at(scene, 3, 0.88);
  return (
    <>
      <Stage><g opacity={0.55}><GDots g={P} rows={6} /></g></Stage>
      <div style={{ position: 'absolute', left: PX + 20, top: 120, display: 'flex', fontSize: 36, fontWeight: 800, color: C.muted, opacity: ease(f, 4, 10) }}>
        <div style={{ width: 150 }}>side</div><div style={{ width: 170 }}>boxes</div><div style={{ width: 230 }}>in each</div><div>product</div>
      </div>
      {BOXES.map((n, j) => (
        <div key={j}>
          {col(PX + 20, 170 + j * 82, `${j + 1}`, C.ink, 4)}
          {col(PX + 170, 170 + j * 82, `${n}`, UP, 4)}
          {col(PX + 340, 170 + j * 82, `× ${j + 1}`, TILT, at(scene, 0, 0.3 + j * 0.1))}
          {col(PX + 570, 170 + j * 82, `= ${PROD[j]}`, C.ink, prodAt[j])}
        </div>
      ))}
      <div style={{ position: 'absolute', left: PX + 20, top: 600, opacity: ease(f, at(scene, 3, 0.05), 12) }}>
        <Tex tex={tx`15+20+18+12+5${f >= at(scene, 3, 0.55) ? '=70' : ''}`} size={52} />
      </div>
      {f >= win && <Pill x={PX + 20} y={700} color={UP} style={{ fontSize: 64, transform: `scale(${1 + 0.1 * Math.max(0, 1 - (f - win) / 12)})` }}>70 · D</Pill>}
      <Confetti x={PX + 700} y={740} start={win} seed={7} />
      <Chime start={win} />
    </>
  );
};

const Steps2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gap = ease(f, at(scene, 2, 0.35), 12);
  const split = ease(f, at(scene, 4, 0.3), 14);
  const colors = { below: DOWN, left: TILT, right: UP, side: BOX };
  return (
    <>
      <Stage>
        {/* the right side of the array: five steps */}
        {range(5).map((j) => {
          const a = P(j, 0), b = P(j + 1, 0);
          const m = mid(a, b);
          return <Label key={j} p={[m[0] - 55, m[1]]} o={ease(f, at(scene, 1, 0.3 + j * 0.1), 10)} size={46} color={BOX}>{j + 1}</Label>;
        })}
        <Poly pts={BOX3} color={BOX} dashed progress={ease(f, at(scene, 2, 0.05), 14)} width={8} />
        <Poly pts={STAR1} color={TILT} fill={TILT} progress={split} />
        {/* gaps: below (blue), left (amber), right (green) */}
        <g opacity={gap}>
          <Step a={[870, 650]} b={[870, 780]} label="" color={colors.below} opacity={1} />
          <Label p={[925, 715]} color={colors.below}>1</Label>
          <Step a={P(4, 0)} b={P(4, 1)} label="" color={colors.left} opacity={1} />
          <Label p={[295, 610]} color={colors.left}>1</Label>
          <Label p={[850, 600]} color={colors.right}>0</Label>
        </g>
        <g opacity={ease(f, at(scene, 3, 0.1), 12) * (1 - split)}>
          <Bracket x1={220} x2={820} y={700} label="4" o={1} color={C.muted} />
        </g>
        <g opacity={split}>
          <Bracket x1={370} x2={520} y={705} label="" o={1} color={BEFORE} />
          <Label p={[445, 748]} size={40} color={BEFORE}>1 before</Label>
          <Bracket x1={520} x2={820} y={705} label="" o={1} color={BOX} />
          <Label p={[670, 748]} size={40} color={BOX}>2 after</Label>
        </g>
        <GDots g={P} rows={6} />
      </Stage>
      <div style={{ position: 'absolute', left: PX + 20, top: 130, opacity: ease(f, 6, 12), display: 'flex', alignItems: 'center', gap: 36 }}>
        <Tex tex={tx`\dbinom{8}{4}=70`} size={84} />
      </div>
      <Text x={PX + 20} y={385} w={840} size={44} weight={700} color={C.muted} style={fadeUp(f, at(scene, 0, 0.5))}>the same 70 as Solution 1</Text>
      <Text x={PX + 20} y={455} w={840} size={44} weight={800} style={fadeUp(f, at(scene, 1, 0.1))}>5 steps along each side</Text>
      <Text x={PX + 20} y={525} w={840} size={40} weight={800} style={{ ...fadeUp(f, at(scene, 2, 0.4)), color: C.ink }}>
        <span style={{ color: colors.below }}>below</span> · <span style={{ color: colors.left }}>left</span> · <span style={{ color: colors.right }}>right</span> · <span style={{ color: colors.side }}>side</span>
      </Text>
      <div style={{ position: 'absolute', left: PX + 20, top: 585, opacity: ease(f, at(scene, 3, 0.4), 12) }}>
        <Tex tex={tx`\textcolor{#3c83f6}{1}+\textcolor{#f59f0a}{1}+\textcolor{#0cc281}{0}+\textcolor{#7b61ff}{3}=5`} size={64} />
      </div>
      <Text x={PX + 20} y={700} w={840} size={40} weight={700} color={C.muted} style={fadeUp(f, at(scene, 3, 0.15))}>the row of the box's base is 4 steps long</Text>
    </>
  );
};

const Choose: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const names = ['below', 'left', 'right', 'before', 'after'];
  const cols = [DOWN, TILT, UP, BEFORE, BOX];
  const vals = ['1', '1', '0', '1', '2'];
  const phase3 = ease(f, at(scene, 3, 0), 10);
  const slotsO = 1 - phase3;
  const cells = ['★', '|', '★', '|', '|', '★', '|', '★'];
  const groupLabels = ['below', 'left', 'right', 'before', 'after'];
  const e4 = ease(f, at(scene, 4, 0), 10);
  const e5 = ease(f, at(scene, 5, 0), 10);
  const locked = ease(f, at(scene, 2, 0.1), 12);
  return (
    <>
      <Stage>
        <g opacity={0.5 * (1 - e5)}>
          <Poly pts={BOX3} color={BOX} dashed progress={1} width={8} />
          <Poly pts={STAR1} color={TILT} fill={TILT} progress={1} />
          <GDots g={P} rows={6} />
        </g>
      </Stage>
      <div style={{ opacity: slotsO }}>
        {names.map((n, i) => (
          <div key={n} style={{ position: 'absolute', left: PX + 10 + i * 175, top: 150, width: 160, textAlign: 'center', ...fadeUp(f, 4 + i * 3) }}>
            <div style={{ fontSize: 34, fontWeight: 800, color: cols[i] }}>{n}</div>
            <div style={{ marginTop: 8, height: 120, borderRadius: 24, background: C.card, border: `5px solid ${cols[i]}`, fontSize: 76, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', color: i === 4 && locked > 0.5 ? BOX : C.ink }}>
              {i === 4 && f >= at(scene, 2, 0.1) ? '1' : vals[i]}
            </div>
            {i === 4 && locked > 0 && <div style={{ marginTop: 8, fontSize: 34, fontWeight: 900, color: BOX, opacity: locked }}>+1 locked</div>}
          </div>
        ))}
        <div style={{ position: 'absolute', left: PX + 20, top: 400, opacity: ease(f, at(scene, 0, 0.4), 12) }}>
          <Tex tex={tx`1+1+0+1+2=5`} size={68} />
        </div>
        <Text x={PX + 20} y={510} w={840} size={46} weight={800} color={BOX} style={fadeUp(f, at(scene, 1, 0.1))}>the last number is at least 1</Text>
        <Text x={PX + 20} y={580} w={840} size={42} weight={700} color={C.muted} style={{ ...fadeUp(f, at(scene, 1, 0.5)), opacity: ease(f, at(scene, 1, 0.5), 12) * (1 - locked) }}>3 before, 0 after = the box itself</Text>
        <Text x={PX + 20} y={650} w={840} size={56} weight={900} color={UP} style={fadeUp(f, at(scene, 2, 0.5))}>4 steps left to share</Text>
      </div>
      {/* stars and bars */}
      <div style={{ opacity: phase3 * (1 - e4) * (1 - e5) }}>
        {cells.map((c, i) => (
          <div key={i} style={{ position: 'absolute', left: PX + 25 + i * 105, top: 190, width: 95, height: 110, borderRadius: 18, background: C.card, border: `4px solid ${C.line}`, fontSize: 78, fontWeight: 900, color: c === '★' ? TILT : BOX, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, at(scene, 3, 0.1 + i * 0.07), 8) }}>{c}</div>
        ))}
        <div style={{ position: 'absolute', left: PX + 25, top: 320, display: 'flex', fontSize: 30, fontWeight: 800, color: C.muted, opacity: ease(f, at(scene, 3, 0.6), 12), gap: 0 }}>
          {[0, 2, 3.5, 5, 7].map((c, i) => <div key={i} style={{ position: 'absolute', left: c * 105 + 47 - 80, width: 160, textAlign: 'center', color: cols[i] }}>{groupLabels[i]}</div>)}
        </div>
        <Text x={PX + 20} y={400} w={840} size={56} weight={900} style={fadeUp(f, at(scene, 3, 0.75))}>8 spots, choose 4</Text>
      </div>
      <div style={{ opacity: e4 * (1 - e5) }}>
        <div style={{ position: 'absolute', left: PX + 20, top: 480 }}>
          <Tex tex={tx`\dfrac{8\cdot7\cdot6\cdot5}{4\cdot3\cdot2\cdot1}=\dfrac{1680}{24}=70`} size={64} />
        </div>
        <Text x={PX + 20} y={660} w={840} size={42} weight={700} color={C.muted} style={fadeUp(f, at(scene, 4, 0.3))}>24 = orders of 4 identical dividers</Text>
        <Check x={PX + 20} y={740} start={at(scene, 4, 0.7)}>matches Solution 1</Check>
      </div>
      <div style={{ opacity: e5 }}>
        <Panel y={180} h={170}><Text x={40} y={40} w={780} size={50} weight={900} color={UP}>small picture → boxes</Text></Panel>
        <Panel y={410} h={170} o={ease(f, at(scene, 5, 0.5), 12)}><Text x={40} y={40} w={780} size={50} weight={900} color={BOX}>huge picture → share steps</Text></Panel>
      </div>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards: { l: string; v: string; tex: string; note: string }[] = [
    { l: 'A', v: '35', tex: tx`15+10+6+3+1=35`, note: 'only pointing up' },
    { l: 'B', v: '48', tex: tx`35+13=48`, note: '13 point down; 22 tilted missing' },
    { l: 'C', v: '55', tex: tx`70-15=55`, note: 'side-1 boxes left out' },
    { l: 'E', v: '84', tex: tx`84-70=14`, note: '14 too many' },
  ];
  return (
    <>
      <Stage>
        <g opacity={1 - ease(f, at(scene, 3, 0), 10)}>
          <Poly pts={T(P, box(1, 0, 2))} color={UP} fill={UP} progress={ease(f, at(scene, 0, 0.4), 16)} />
          <Poly pts={DNTRI} color={DOWN} fill={DOWN} progress={ease(f, at(scene, 1, 0.3), 16)} />
          <Poly pts={STAR1} color={TILT} fill={TILT} progress={ease(f, at(scene, 1, 0.6), 16)} />
          <Poly pts={T(P, box(4, 2, 1))} color={YEL} fill={YEL} progress={ease(f, at(scene, 2, 0.4), 16)} />
          <GDots g={P} rows={6} />
        </g>
      </Stage>
      {/* finished box table */}
      <div style={{ opacity: ease(f, at(scene, 3, 0.1), 12) }}>
        <Text x={110} y={140} w={760} size={46} weight={800} color={C.muted}>every box checked</Text>
        {BOXES.map((n, j) => (
          <Check key={j} x={110} y={220 + j * 100} start={at(scene, 3, 0.2 + j * 0.1)}>
            side {j + 1}: {n} × {j + 1} = {PROD[j]}
          </Check>
        ))}
      </div>
      {cards.map((c, i) => {
        const s = at(scene, i, 0.05);
        const strike = ease(f, at(scene, i, 0.9), 10);
        const y = 105 + i * 172;
        return (
          <div key={i} style={{ opacity: ease(f, s, 12), transform: `translateY(${(1 - ease(f, s, 12)) * 20}px)` }}>
            <Panel y={y} h={156}>
              <div style={{ position: 'absolute', left: 28, top: 18, display: 'flex', alignItems: 'center', gap: 20 }}>
                <div style={{ width: 66, height: 66, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c.l}</div>
                <Tex tex={c.tex} size={52} />
              </div>
              <div style={{ position: 'absolute', left: 28, top: 100, fontSize: 34, fontWeight: 700, color: C.muted }}>{c.note}</div>
              <div style={{ position: 'absolute', left: 14, top: 74, width: `${strike * 832}px`, height: 10, borderRadius: 5, background: C.red, transform: 'rotate(-3deg)', opacity: 0.85 }} />
            </Panel>
          </div>
        );
      })}
    </>
  );
};

const VQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <GDots g={Q} rows={7} r={10} />
        <Bracket x1={160} x2={880} y={820} label="7" o={ease(f, at(scene, 0, 0.5), 12)} />
      </Stage>
      <Text x={PX + 20} y={150} w={840} size={72} weight={900} style={fadeUp(f, 6)}>7 dots a side</Text>
      <Text x={PX + 20} y={260} w={840} size={72} weight={900} color={BOX} style={fadeUp(f, at(scene, 0, 0.6))}>28 dots</Text>
      <Panel y={400} h={250} o={ease(f, at(scene, 1, 0.1), 12)}>
        <Text x={40} y={34} w={780} size={42} weight={600}>How many equilateral triangles have all three corners among these dots?</Text>
        <Text x={40} y={170} w={780} size={64} weight={900} color={UP}>= ?</Text>
      </Panel>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage><GDots g={Q} rows={7} r={10} /></Stage>
      <Text x={PX} y={110} w={860} size={50} weight={900} style={fadeUp(f, 4)}>28 dots. How many triangles?</Text>
      <Countdown scene={scene} seconds={5} x={PX + 430} y={560} tick={TICK} />
    </>
  );
};

const VBOX = [21, 15, 10, 6, 3, 1];
const VPROD = [21, 30, 30, 24, 15, 6];
const VarA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x = (j: number) => PX + 20 + j * 140;
  const win = at(scene, 3, 0.85);
  return (
    <>
      <Stage><g opacity={0.55}><GDots g={Q} rows={7} r={10} /></g></Stage>
      <Text x={PX + 20} y={110} w={200} size={36} weight={800} color={C.muted}>side</Text>
      {VBOX.map((n, j) => (
        <div key={j}>
          <div style={{ position: 'absolute', left: x(j), top: 170, fontSize: 56, fontWeight: 900, opacity: ease(f, 4, 10) }}>{j + 1}</div>
          <div style={{ position: 'absolute', left: x(j), top: 270, fontSize: 56, fontWeight: 900, color: UP, opacity: ease(f, at(scene, 0, 0.35 + j * 0.08), 10) }}>{n}</div>
          <div style={{ position: 'absolute', left: x(j), top: 370, fontSize: 56, fontWeight: 900, color: TILT, opacity: ease(f, at(scene, 1, 0.3 + j * 0.08), 10) }}>×{j + 1}</div>
          <div style={{ position: 'absolute', left: x(j), top: 470, fontSize: 56, fontWeight: 900, opacity: ease(f, at(scene, 2, 0.15 + j * 0.1), 10) }}>{VPROD[j]}</div>
        </div>
      ))}
      <Text x={PX + 20} y={555} w={600} size={34} weight={700} color={C.muted} style={fadeUp(f, at(scene, 0, 0.6))}>boxes: 1+2+3+4+5+6 = 21</Text>
      <div style={{ position: 'absolute', left: PX + 20, top: 620, opacity: ease(f, at(scene, 3, 0.1), 12) }}>
        <Tex tex={tx`21+30+30+24+15+6${f >= at(scene, 3, 0.5) ? '=126' : ''}`} size={48} />
      </div>
      {f >= win && <Pill x={PX + 20} y={725} color={UP} style={{ fontSize: 64 }}>126</Pill>}
      <Confetti x={PX + 600} y={740} start={win} seed={11} />
      <Chime start={win} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = 1 - ease(f, at(scene, 2, 0), 8);
  const snap = ease(f, at(scene, 0, 0.5), 12);
  return (
    <>
      <Stage>
        <g opacity={out}>
          <Poly pts={BOX3} color={BOX} dashed progress={snap} width={8} />
          <Poly pts={STAR1} color={TILT} fill={TILT} progress={ease(f, 8, 20)} />
          <GDots g={P} rows={6} />
        </g>
      </Stage>
      <div style={{ opacity: out }}>
        <Text x={PX + 20} y={170} w={840} size={60} weight={900} color={BOX} style={fadeUp(f, at(scene, 0, 0.3))}>tilted shape → snug box</Text>
        <Text x={PX + 20} y={330} w={840} size={56} weight={900} style={fadeUp(f, at(scene, 1, 0.1))}>boxes × shapes in each box</Text>
        <Text x={PX + 20} y={430} w={840} size={50} weight={800} color={UP} style={fadeUp(f, at(scene, 1, 0.5))}>size by size, then add</Text>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-kinds': Kinds,
  'sol1-box': BoxScene,
  'sol1-inside': Inside,
  'sol1-boxes': Boxes,
  'sol1-total': Total,
  'sol2-steps': Steps2,
  'sol2-choose': Choose,
  traps: Traps,
  'variant-q': VQ,
  try2: Pause2,
  'variant-a': VarA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the 21 dots with one plain point-up triangle, no tilted one, no box, no numbers.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Spot them', <span style={{ color: C.red }}>all</span>]}>
    <svg viewBox="90 80 860 780" style={{ width: '100%', height: '100%' }}>
      <Poly pts={T(P, [[1, 0], [3, 0], [3, 2]])} color={UP} fill={UP} progress={1} width={11} />
      <GDots g={P} rows={6} r={18} />
    </svg>
  </ThumbFrame>
);
