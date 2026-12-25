import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-tipped-tank-depth';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths units, y up, floor at y = 0; same numbers as verify.py) ----------
const T45 = Math.PI / 4;
const WATER = '#38a3e8';
type Mp = (p: Pt) => Pt;
const mapper = (x0: number, y0: number, u: number): Mp => (p) => [x0 + u * p[0], y0 - u * p[1]];

/** The cube's end (a square, edge E) turned by t about its lowest corner; that corner slides to x = 0 as t reaches 45 degrees. */
const squareAt = (E: number, t: number): Pt[] => {
  const px = (-E / 2) * (1 - t / T45);
  return ([[0, 0], [E, 0], [E, E], [0, E]] as Pt[]).map(([x, y]): Pt => [px + x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)]);
};
const clipBelow = (poly: Pt[], lv: number): Pt[] => {
  const out: Pt[] = [];
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length];
    const ain = a[1] <= lv;
    if (ain) out.push(a);
    if (ain !== (b[1] <= lv)) {
      const k = (lv - a[1]) / (b[1] - a[1]);
      out.push([a[0] + k * (b[0] - a[0]), lv]);
    }
  });
  return out;
};
const area = (p: Pt[]) => Math.abs(p.reduce((s, a, i) => s + a[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * a[1], 0)) / 2;
/** Level of the (always level) surface above the lowest corner: the water keeps its area E * d. */
const depthAt = (E: number, d: number, t: number) => {
  const sq = squareAt(E, t);
  let lo = 0;
  let hi = E * (Math.cos(t) + Math.sin(t));
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (area(clipBelow(sq, mid)) < E * d) lo = mid;
    else hi = mid;
  }
  return lo;
};
const waterAt = (E: number, d: number, t: number) => clipBelow(squareAt(E, t), depthAt(E, d, t));
const H1 = depthAt(12, 3, T45); // 6
const R2 = 6 * Math.SQRT2; // half full: 8.485

// ---------- drawing helpers ----------
const path = (pts: Pt[]) => `M ${pts.map((p) => p.join(' ')).join(' L ')} Z`;

const Lab: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9}>
      {text}
    </text>
  );

const Ln: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; dash?: boolean; o?: number; cap?: boolean }> = ({ a, b, color = C.ink, w = 6, dash, o = 1, cap = true }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} opacity={o} strokeDasharray={dash ? '14 12' : undefined} strokeLinecap={cap ? 'round' : 'butt'} />;

/** Arc around c from math angle a1 to a2 (degrees), radius r in px. */
const Arc: React.FC<{ c: Pt; r: number; a1: number; a2: number; color: string; o?: number }> = ({ c, r, a1, a2, color, o = 1 }) =>
  o <= 0 ? null : (
    <path
      d={`M ${range(13).map((i) => { const a = ((a1 + ((a2 - a1) * i) / 12) * Math.PI) / 180; return `${c[0] + r * Math.cos(a)} ${c[1] - r * Math.sin(a)}`; }).join(' L ')}`}
      stroke={color}
      strokeWidth={6}
      fill="none"
      opacity={o}
      strokeLinecap="round"
    />
  );

/** Right-angle square at corner c; d1, d2 are unit directions (screen) along the two sides. */
const RightMark: React.FC<{ c: Pt; d1: Pt; d2: Pt; s?: number; color?: string; o?: number }> = ({ c, d1, d2, s = 24, color = C.ink, o = 1 }) =>
  o <= 0 ? null : <path d={`M ${c[0] + d1[0] * s} ${c[1] + d1[1] * s} L ${c[0] + (d1[0] + d2[0]) * s} ${c[1] + (d1[1] + d2[1]) * s} L ${c[0] + d2[0] * s} ${c[1] + d2[1] * s}`} stroke={color} strokeWidth={5} fill="none" opacity={o} />;

/** Equal-length tick on segment a-b. */
const Tick: React.FC<{ a: Pt; b: Pt; color: string; o?: number }> = ({ a, b, color, o = 1 }) => {
  const [mx, my] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [nx, ny] = [(-(b[1] - a[1]) / len) * 16, ((b[0] - a[0]) / len) * 16];
  return o <= 0 ? null : <line x1={mx - nx} y1={my - ny} x2={mx + nx} y2={my + ny} stroke={color} strokeWidth={7} strokeLinecap="round" opacity={o} />;
};

const Floor2D: React.FC<{ x1: number; x2: number; y: number }> = ({ x1, x2, y }) => (
  <>
    <rect x={x1} y={y} width={x2 - x1} height={14} fill={C.line} />
    <Ln a={[x1, y]} b={[x2, y]} color={C.muted} w={5} cap={false} />
  </>
);

/** End view of the tank (2D): water level stays level while the square turns. */
const Tank2D: React.FC<{ E: number; d: number; t: number; m: Mp; o?: number; waterO?: number }> = ({ E, d, t, m, o = 1, waterO = 0.45 }) => {
  const sq = squareAt(E, t).map(m);
  const w = waterAt(E, d, t).map(m);
  return (
    <g opacity={o}>
      <path d={path(sq)} fill={C.card} />
      {w.length > 2 && <path d={path(w)} fill={WATER} opacity={waterO} />}
      <path d={path(sq)} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};

const chip = (txt: React.ReactNode, color: string, x: number, y: number, st: React.CSSProperties = {}) => (
  <Pill x={x} y={y} color={color} style={{ fontSize: 38, ...st }}>
    {txt}
  </Pill>
);

/** Oblique 3D: the end face at depth z is drawn shifted by (0.45 z, 0.2 z) units. */
const S3 = (E: number): Pt => [0.45 * E, 0.2 * E];
const Floor3D: React.FC<{ m: Mp; x1?: number; x2?: number }> = ({ m, x1 = -16, x2 = 17 }) => {
  const s = S3(12);
  return (
    <>
      <path d={path([m([x1, 0]), m([x2, 0]), m([x2 + s[0], s[1]]), m([x1 + s[0], s[1]])])} fill={C.line} opacity={0.9} />
      <Ln a={m([x1, 0])} b={m([x2, 0])} color={C.muted} w={4} cap={false} />
    </>
  );
};
const sideFaces = (poly: Pt[], s: Pt, m: Mp) =>
  poly
    .map((a, i) => {
      const b = poly[(i + 1) % poly.length];
      const n = [b[1] - a[1], a[0] - b[0]];
      if (n[0] * s[0] + n[1] * s[1] <= 1e-6) return null;
      return [m(a), m(b), m([b[0] + s[0], b[1] + s[1]]), m([a[0] + s[0], a[1] + s[1]])];
    })
    .filter((x): x is Pt[] => !!x);
const Tank3D: React.FC<{ E: number; d: number; t: number; m: Mp; o?: number }> = ({ E, d, t, m, o = 1 }) => {
  const s = S3(E);
  const sq = squareAt(E, t);
  const w = waterAt(E, d, t);
  return (
    <g opacity={o}>
      {sideFaces(sq, s, m).map((p, i) => <path key={i} d={path(p)} fill={C.card} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />)}
      {w.length > 2 && sideFaces(w, s, m).map((p, i) => <path key={i} d={path(p)} fill={WATER} opacity={0.5} stroke={WATER} strokeWidth={2} />)}
      <path d={path(sq.map(m))} fill={C.card} fillOpacity={0.35} />
      {w.length > 2 && <path d={path(w.map(m))} fill={WATER} opacity={0.5} />}
      <path d={path(sq.map(m))} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

/** Prompt text card + answer choices. */
const PromptCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: [number, number, number] }> = ({ x, y, w, size = 42, marks = [1e6, 1e6, 1e6] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '36px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      A closed cube-shaped tank with <Mark on={marks[0]}>edge 12</Mark> rests on a face and holds <Mark on={marks[1]}>water 3 deep</Mark>. It is tipped over to rest on one edge, with two of its faces making{' '}
      <Mark on={marks[2]}>45° angles</Mark> with the floor. How deep is the water now?
    </div>
  );
};
const CHOICE_TEX = ['3', '3\\sqrt{2}', '6', '6\\sqrt{2}', '9'];
const ChoiceList: React.FC<{ x: number; y: number; w: number; lit?: (i: number) => number }> = ({ x, y, w, lit = () => 1e6 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 18 }}>
      {CHOICE_TEX.map((c, i) => {
        const l = ease(f, lit(i), 8);
        return (
          <div key={i} style={{ ...fadeUp(f, 10 + i * 3, 10), background: l > 0 ? C.violetSoft : C.card, border: `4px solid ${l > 0 ? C.violet : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={50} />
          </div>
        );
      })}
    </div>
  );
};

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; o?: number }> = ({ y, tex, start, x = 1000, size = 56, color = C.ink, o = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

// Large single end view: u = 38, x0 = 430, y0 = 800 (K = lowest edge)
const BIG = mapper(430, 800, 38);
const EndChip: React.FC<{ o?: number }> = ({ o = 1 }) => <div style={{ position: 'absolute', left: 60, top: 130, opacity: o }}>{chip('end view', C.muted, 0, 0, { position: 'static', fontSize: 34, padding: '6px 24px' })}</div>;

// Two views side by side (u = 26)
const YT = 740; // two-view floor: labels under it stay above the captions
const UP = mapper(276, YT, 26);
const TIP = mapper(700, YT, 26);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mapper(760, 790, 32);
  return (
    <>
      <Stage>
        <Floor3D m={m} />
        <Tank3D E={12} d={3} t={T45 * ease(f, 22, 78)} m={m} />
      </Stage>
      <div style={{ position: 'absolute', left: 1260, top: 330, ...fadeUp(f, at(scene, 0, 0.72)) }}>{chip('same water', C.violet, 0, 0, { position: 'static' })}</div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mapper(400, 750, 32);
  const tipStart = at(scene, 2, 0.22);
  const t = T45 * ease(f, tipStart, 70);
  const labO = fadeTo(f, tipStart - 4, 0, 10);
  const tipped = ease(f, tipStart + 60, 10);
  const K = m([0, 0]);
  const wallA = ease(f, at(scene, 2, 0.7), 12);
  return (
    <>
      <PromptCard x={1000} y={120} w={860} marks={[at(scene, 0, 0.5), at(scene, 1, 0.45), at(scene, 2, 0.6)]} />
      <ChoiceList x={1000} y={600} w={860} lit={(i) => [at(scene, 4, 0.5), at(scene, 4, 0.75), at(scene, 4, 0.95), at(scene, 5, 0.3), at(scene, 5, 0.8)][i]} />
      <Stage>
        <Floor3D m={m} x1={-12} x2={13} />
        <Tank3D E={12} d={3} t={t} m={m} />
        {/* edge 12 under the front face, water 3 at its left */}
        <g opacity={ease(f, 8, 10) * labO}>
          <Ln a={m([-6, 0])} b={m([6, 0])} color={C.amber} w={5} />
          <Lab p={[m([0, 0])[0], m([0, 0])[1] + 52]} text="12" color={C.amber} />
        </g>
        <g opacity={ease(f, at(scene, 1, 0.35), 10) * labO}>
          <Ln a={[m([-6, 0])[0] - 28, m([0, 0])[1]]} b={[m([-6, 3])[0] - 28, m([0, 3])[1]]} color={C.violet} w={6} />
          <Lab p={[m([-6, 0])[0] - 64, m([0, 1.5])[1]]} text="3" color={C.violet} />
        </g>
        {/* the edge on the floor glows, 45° marks on the front face */}
        <Ln a={m([0, 0])} b={m([5.4, 2.4])} color={C.amber} w={10} o={0.9 * ease(f, at(scene, 2, 0.6), 12) * (1 - wallA * tipped)} />
        <Arc c={K} r={95} a1={0} a2={45} color={C.amber} o={wallA * tipped} />
        <Arc c={K} r={95} a1={135} a2={180} color={C.amber} o={wallA * tipped} />
        <Lab p={[K[0] + 140, K[1] - 34]} text="45°" color={C.amber} size={48} o={wallA * tipped} />
        <Lab p={[K[0] - 140, K[1] - 34]} text="45°" color={C.amber} size={48} o={wallA * tipped} />
        {/* depth line with ? */}
        <Ln a={m([0, 0])} b={m([0, H1])} color={C.violet} w={7} dash o={ease(f, at(scene, 3, 0.2), 12)} />
        <Lab p={[m([0, 0])[0] - 40, m([0, 3])[1]]} text="?" color={C.violet} size={64} o={ease(f, at(scene, 3, 0.35), 10)} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mapper(470, 800, 32);
  const K = m([0, 0]);
  const M = m([0, H1]);
  const p = ease(f, at(scene, 1, 0.25), 30);
  const glow = ease(f, at(scene, 1, 0.55), 12);
  return (
    <>
      <Stage>
        <Floor3D m={m} x1={-14} x2={14} />
        <Tank3D E={12} d={3} t={T45} m={m} />
        <Ln a={m([-H1, H1])} b={m([H1, H1])} color={C.violet} w={7} o={0.9 * glow} />
        <Ln a={K} b={m([0, 0.001])} color={C.violet} w={12} o={glow} />
        <Ln a={M} b={[M[0], M[1] + (K[1] - M[1]) * p]} color={C.violet} w={8} dash />
        <circle cx={M[0]} cy={M[1]} r={11} fill={C.violet} opacity={ease(f, at(scene, 1, 0.2), 8)} />
        <Lab p={[K[0] - 44, (K[1] + M[1]) / 2]} text="?" color={C.violet} size={64} o={ease(f, at(scene, 1, 0.5), 10)} />
      </Stage>
      <Text x={1000} y={230} w={820} size={54} weight={900} color={C.violet} style={fadeUp(f, at(scene, 1, 0.1))}>
        depth = straight down
      </Text>
      <Text x={1000} y={340} w={820} size={44} weight={700} color={C.muted} style={fadeUp(f, at(scene, 1, 0.4))}>
        from the water's surface to the lowest edge
      </Text>
      <div style={{ position: 'absolute', left: 1000, top: 520, ...fadeUp(f, at(scene, 2, 0.35)) }}>{chip('closed: same water', C.green, 0, 0, { position: 'static' })}</div>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? (
        <div style={{ position: 'absolute', left: 100, top: 170, width: 1000, background: C.card, borderRadius: 32, padding: '40px 48px', fontSize: 48, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
          Closed cube, edge 25, water 4 deep. Tipped onto one edge, faces at 45°. New depth?
        </div>
      ) : (
        <>
          <PromptCard x={100} y={150} w={1000} size={44} />
          <ChoiceList x={100} y={600} w={1000} />
        </>
      )}
      <Countdown scene={scene} seconds={5} x={1500} y={480} tick={TICK} />
    </>
  );
};

const SolBefore: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m3 = mapper(430, 800, 32);
  const flat = ease(f, at(scene, 0, 0.55), 20);
  const eyeO = ease(f, at(scene, 0, 0.2), 10) * (1 - flat);
  const small = mapper(1180, 760, 14);
  const small2 = mapper(1640, 760, 14);
  const s = S3(12);
  const lenMark = (m: Mp, e: number) => {
    const sq = squareAt(12, e);
    const a = sq[1]; // front lower-right corner
    return [m([a[0], a[1]]), m([a[0] + s[0], a[1] + s[1]])] as [Pt, Pt];
  };
  const [la, lb] = lenMark(small, 0);
  const sq2 = squareAt(12, T45);
  const a2 = sq2[0]; // lowest edge K front
  const l2a = small2([a2[0] + 0, a2[1]]);
  const l2b = small2([a2[0] + s[0], a2[1] + s[1]]);
  const glow = ease(f, at(scene, 1, 0.3), 12);
  return (
    <>
      <EndChip o={flat} />
      <Stage>
        <g opacity={1 - flat}>
          <Floor3D m={m3} x1={-12} x2={14} />
          <Tank3D E={12} d={3} t={0} m={m3} />
        </g>
        <g opacity={flat}>
          <Floor2D x1={60} x2={880} y={BIG([0, 0])[1]} />
          <Tank2D E={12} d={3} t={0} m={mapper(430, 800, 38)} />
          <Poly pts={[BIG([-6, 0]), BIG([6, 0]), BIG([6, 3]), BIG([-6, 3])]} color={C.blue} width={8} opacity={glow} />
          <Ln a={[BIG([-6, 0])[0], BIG([0, 12])[1] - 30]} b={[BIG([6, 0])[0], BIG([0, 12])[1] - 30]} color={C.amber} o={ease(f, at(scene, 1, 0.45), 10)} />
          <Lab p={[430, BIG([0, 12])[1] - 76]} text="12" color={C.amber} o={ease(f, at(scene, 1, 0.45), 10)} />
          <Ln a={[BIG([6, 0])[0] + 30, 800]} b={[BIG([6, 3])[0] + 30, BIG([0, 3])[1]]} color={C.violet} o={ease(f, at(scene, 1, 0.6), 10)} />
          <Lab p={[BIG([6, 0])[0] + 74, BIG([0, 1.5])[1]]} text="3" color={C.violet} o={ease(f, at(scene, 1, 0.6), 10)} />
        </g>
        {/* eye looking along the edge */}
        <g opacity={eyeO}>
          <ellipse cx={110} cy={560} rx={52} ry={30} fill={C.card} stroke={C.ink} strokeWidth={6} />
          <circle cx={110} cy={560} r={14} fill={C.ink} />
          <Ln a={[170, 580]} b={[250, 650]} color={C.muted} w={5} dash />
        </g>
        {/* small 3D tanks with the length 12 marked */}
        <g opacity={ease(f, at(scene, 3, 0.1), 14)}>
          <Floor3D m={small} x1={-8} x2={9} />
          <Tank3D E={12} d={3} t={0} m={small} />
          <Ln a={la} b={lb} color={C.amber} w={9} />
          <Lab p={[(la[0] + lb[0]) / 2 + 72, (la[1] + lb[1]) / 2 + 20]} text="12" color={C.amber} size={48} />
          <Floor3D m={small2} x1={-10} x2={9} />
          <Tank3D E={12} d={3} t={T45} m={small2} />
          <Ln a={l2a} b={l2b} color={C.amber} w={9} />
          <Lab p={[(l2a[0] + l2b[0]) / 2 + 72, (l2a[1] + l2b[1]) / 2 + 20]} text="12" color={C.amber} size={48} />
        </g>
      </Stage>
      <Eq y={190} start={at(scene, 2, 0.45)} tex="12 \times 3 = 36" color={C.blue} />
      <Eq y={300} start={at(scene, 4, 0.2)} size={52} tex="\text{volume} = \text{end area} \times 12" />
      <div style={{ position: 'absolute', left: 1000, top: 390, ...fadeUp(f, at(scene, 4, 0.6)) }}>{chip('end area = 36', C.blue, 0, 0, { position: 'static' })}</div>
    </>
  );
};

const SolShape: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = T45 * ease(f, 6, at(scene, 0, 0.8) - 6);
  const lv = depthAt(12, 3, t);
  const surf = BIG([0, lv]);
  const L = BIG([-R2, R2]);
  const R = BIG([R2, R2]);
  const tri = [BIG([0, 0]), BIG([-H1, H1]), BIG([H1, H1])];
  return (
    <>
      <EndChip />
      <Stage>
        <Floor2D x1={60} x2={880} y={800} />
        <Tank2D E={12} d={3} t={t} m={BIG} />
        {/* spirit level on the surface */}
        <Ln a={[BIG([-11, 0])[0], surf[1]]} b={[BIG([11, 0])[0], surf[1]]} color={C.violet} w={4} dash o={ease(f, 10, 10) * 0.8} />
        <Lab p={[800, surf[1] - 30]} text="level" color={C.violet} size={40} o={ease(f, at(scene, 0, 0.7), 10) * fadeTo(f, at(scene, 1), 0.0)} />
        {/* half full */}
        <Ln a={L} b={R} color={C.muted} w={5} dash o={ease(f, at(scene, 1, 0.2), 12)} />
        <Lab p={[R[0] + 120, R[1]]} text="half full" color={C.muted} size={40} o={ease(f, at(scene, 1, 0.35), 12)} />
        <Poly pts={tri} color={C.violet} width={8} opacity={ease(f, at(scene, 2, 0.5), 12)} />
        <g opacity={ease(f, at(scene, 3, 0.2), 10)}>
          <Ln a={BIG([0, 0])} b={BIG([0, H1])} color={C.violet} w={7} dash />
          <Lab p={[BIG([0, 3])[0] - 34, BIG([0, 3])[1]]} text="h" color={C.violet} size={56} />
        </g>
      </Stage>
      <Eq y={260} start={at(scene, 2, 0.3)} tex="\dfrac{3}{12} < \dfrac12" />
      <Text x={1000} y={430} w={820} size={46} weight={800} color={C.muted} style={fadeUp(f, at(scene, 2, 0.8))}>
        less than half: a triangle
      </Text>
      <Text x={1000} y={530} w={820} size={52} weight={900} color={C.violet} style={fadeUp(f, at(scene, 3, 0.2))}>
        new depth: h
      </Text>
    </>
  );
};

const SolSquare: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const K = BIG([0, 0]);
  const M = BIG([0, H1]);
  const P = BIG([-H1, H1]);
  const Q = BIG([H1, H1]);
  const halves = ease(f, at(scene, 0, 0.15), 14);
  const a1 = ease(f, at(scene, 1, 0.15), 12);
  const a2 = ease(f, at(scene, 1, 0.55), 12);
  const a3 = ease(f, at(scene, 2, 0.1), 12);
  const hl = ease(f, at(scene, 2, 0.55), 12);
  const slide = ease(f, at(scene, 3, 0.08), 24);
  const turnStart = at(scene, 3, 0.45);
  const turn = ease(f, turnStart, 36);
  const side = ease(f, at(scene, 4, 0.1), 12);
  const dx = 770;
  const dy = -100;
  const Kc: Pt = [K[0] + dx, K[1] + dy];
  const left = [K, M, P];
  const right = [K, M, Q];
  const near = (p: Pt) => `${p[0]} ${p[1]}`;
  return (
    <>
      <EndChip />
      <Stage>
        <Floor2D x1={60} x2={880} y={800} />
        <Tank2D E={12} d={3} t={T45} m={BIG} />
        <path d={path(left)} fill={C.primary} opacity={0.3 * halves * (1 - 0.6 * slide)} />
        <path d={path(right)} fill={C.blue} opacity={0.3 * halves * (1 - 0.6 * slide)} />
        <Ln a={K} b={M} color={C.violet} w={7} dash o={halves} />
        <RightMark c={M} d1={[-1, 0]} d2={[0, 1]} color={C.ink} o={halves} />
        <RightMark c={M} d1={[1, 0]} d2={[0, 1]} color={C.ink} o={halves} />
        {/* floor-wall 45 and wall-depth 45 */}
        <Arc c={K} r={80} a1={0} a2={45} color={C.amber} o={a1} />
        <Arc c={K} r={80} a1={135} a2={180} color={C.amber} o={a1} />
        <Lab p={[K[0] + 138, K[1] - 28]} text="45°" color={C.amber} size={48} o={a1} />
        <Lab p={[K[0] - 138, K[1] - 28]} text="45°" color={C.amber} size={48} o={a1} />
        <Arc c={K} r={150} a1={45} a2={90} color={C.primary} o={a2} />
        <Arc c={K} r={150} a1={90} a2={135} color={C.primary} o={a2} />
        <Lab p={[K[0] + 78, K[1] - 185]} text="45°" color={C.primary} size={48} o={a2 * (1 - a3)} />
        <Lab p={[K[0] - 78, K[1] - 185]} text="45°" color={C.primary} size={48} o={a2 * (1 - a3)} />
        <Lab p={[P[0] + 78, P[1] + 28]} text="45°" color={C.red} size={48} o={a3} />
        <Lab p={[Q[0] - 78, Q[1] + 28]} text="45°" color={C.red} size={48} o={a3} />
        <Lab p={[(M[0] + P[0]) / 2, P[1] - 34]} text="h" color={C.primary} size={52} o={hl} />
        <Lab p={[(M[0] + Q[0]) / 2, Q[1] - 34]} text="h" color={C.blue} size={52} o={hl} />
        <Lab p={[M[0] + 34, (K[1] + M[1]) / 2]} text="h" color={C.violet} size={52} o={hl} />
        {/* copies travel to the clean panel, then the left half turns 90 degrees clockwise about K */}
        {slide > 0 && (
          <g transform={`translate(${dx * slide} ${dy * slide})`}>
            <g transform={`rotate(${90 * turn} ${near(K)})`}>
              <path d={path(left)} fill={C.primary} fillOpacity={0.45} stroke={C.primary} strokeWidth={5} strokeLinejoin="round" />
            </g>
            <path d={path(right)} fill={C.blue} fillOpacity={0.45} stroke={C.blue} strokeWidth={5} strokeLinejoin="round" />
          </g>
        )}
        <g opacity={side}>
          <Lab p={[Kc[0] - 40, Kc[1] - 114]} text="h" color={C.ink} size={52} />
          <Lab p={[Kc[0] + 114, Kc[1] - 250]} text="h" color={C.ink} size={52} />
        </g>
      </Stage>
      <Eq y={640} x={1480} start={at(scene, 4, 0.35)} size={54} tex="h \times h = 36" />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const done = at(scene, 0, 0.97);
  const swap = ease(f, at(scene, 1, 0.05), 14);
  return (
    <>
      <EndChip o={1 - swap} />
      <Stage>
        <g opacity={1 - swap}>
          <Floor2D x1={60} x2={880} y={800} />
          <Tank2D E={12} d={3} t={T45} m={BIG} />
          <Ln a={BIG([0, 0])} b={BIG([0, H1])} color={C.violet} w={7} dash o={ease(f, at(scene, 0, 0.55), 10)} />
          <Lab p={[BIG([0, 3])[0] - 34, BIG([0, 3])[1]]} text="6" color={C.green} size={64} o={ease(f, at(scene, 0, 0.55), 10)} />
        </g>
        <g opacity={swap}>
          <Floor2D x1={60} x2={940} y={YT} />
          <Tank2D E={12} d={3} t={0} m={UP} />
          <Tank2D E={12} d={3} t={T45} m={TIP} />
          <Ln a={[UP([6, 0])[0] + 26, YT]} b={[UP([6, 3])[0] + 26, UP([0, 3])[1]]} color={C.violet} />
          <Lab p={[UP([6, 0])[0] + 62, UP([0, 1.5])[1]]} text="3" color={C.violet} />
          <Ln a={TIP([0, 0])} b={TIP([0, H1])} color={C.green} w={7} dash o={ease(f, at(scene, 0, 0.55), 10)} />
          <Lab p={[TIP([0, 3])[0] - 34, TIP([0, 3])[1]]} text="6" color={C.green} size={56} o={ease(f, at(scene, 0, 0.55), 10)} />
        </g>
      </Stage>
      <Eq y={190} start={at(scene, 0, 0.1)} tex="6 \times 6 = 36" />
      <Eq y={300} start={at(scene, 0, 0.55)} color={C.green} tex="h = 6" />
      <Answer x={1620} y={330} value="C" chime={CHIME} start={done} />
      <Confetti x={1620} y={330} start={done} seed={5} />
      <div style={{ position: 'absolute', left: 1000, top: 560, ...fadeUp(f, at(scene, 1, 0.5)) }}>{chip('same water, twice as deep', C.violet, 0, 0, { position: 'static' })}</div>
    </>
  );
};

/** Upright (left) and tipped (right) end views, shared by sol2-quarter / sol2-match / recap. */
const QUARTERS: Pt[][] = [
  [[-6, 0], [6, 0], [0, 6]],
  [[6, 0], [6, 12], [0, 6]],
  [[6, 12], [-6, 12], [0, 6]],
  [[-6, 12], [-6, 0], [0, 6]],
];
const QCOL = [C.green, C.violet, C.amber, C.violet];

const SolQuarter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const strips = [3, 6, 9].map((y, i) => ease(f, at(scene, 1, 0.25 + 0.2 * i), 10));
  const diag = ease(f, at(scene, 3, 0.15), 20);
  const clear = ease(f, at(scene, 3, 0.05), 10);
  const tint = ease(f, at(scene, 3, 0.6), 14);
  const q2 = ease(f, at(scene, 2, 0.35), 12);
  const q4 = ease(f, at(scene, 4, 0.1), 12);
  const C0 = UP([0, 6]);
  return (
    <>
      <Stage>
        <Floor2D x1={60} x2={940} y={YT} />
        <Tank2D E={12} d={3} t={0} m={UP} waterO={0.45 * (1 - clear)} />
        <Tank2D E={12} d={3} t={T45} m={TIP} o={ease(f, at(scene, 2, 0.05), 14)} />
        {/* brackets 3 and 12 */}
        <g opacity={ease(f, 8, 10)}>
          <Ln a={[UP([-6, 0])[0] - 28, YT]} b={[UP([-6, 12])[0] - 28, UP([0, 12])[1]]} color={C.amber} />
          <Lab p={[UP([-6, 0])[0] - 74, UP([0, 6])[1]]} text="12" color={C.amber} />
        </g>
        <g opacity={ease(f, 20, 10) * (1 - clear)}>
          <Ln a={[UP([6, 0])[0] + 26, YT]} b={[UP([6, 3])[0] + 26, UP([0, 3])[1]]} color={C.violet} />
          <Lab p={[UP([6, 0])[0] + 60, UP([0, 1.5])[1]]} text="3" color={C.violet} />
        </g>
        {[3, 6, 9].map((y, i) => <Ln key={y} a={UP([-6, y])} b={UP([6, y])} color={C.muted} w={4} dash o={strips[i] * (1 - clear)} />)}
        {/* diagonals: four triangles */}
        {QUARTERS.map((q, i) => <path key={i} d={path(q.map(UP))} fill={QCOL[i]} opacity={0.3 * tint} />)}
        <Ln a={UP([-6, 0])} b={UP([6, 12])} color={C.ink} w={5} o={diag} />
        <Ln a={UP([6, 0])} b={UP([-6, 12])} color={C.ink} w={5} o={diag} />
        {/* right angle + equal half-diagonals */}
        <RightMark c={C0} d1={[-0.7071, 0.7071]} d2={[0.7071, 0.7071]} s={30} o={q4} />
        {QUARTERS[0].slice(0, 2).map((p, i) => <Tick key={i} a={UP(p)} b={C0} color={C.ink} o={q4} />)}
        <Tick a={UP([6, 12])} b={C0} color={C.ink} o={q4} />
        <Tick a={UP([-6, 12])} b={C0} color={C.ink} o={q4} />
      </Stage>
      <Eq y={190} start={at(scene, 1, 0.1)} tex="\dfrac{3}{12} = \dfrac14" />
      {/* quarter tags */}
      {([[UP([0, 1.5]), q2 * (1 - clear), 56], [TIP([0, 4]), q2, 56], [UP([0, 2]), q4, 48], [UP([4, 6]), q4, 48], [UP([0, 10]), q4, 48], [UP([-4, 6]), q4, 48]] as [Pt, number, number][]).map(([p, o, sz], i) => (
        <Text key={i} x={p[0]} y={p[1] - sz * 0.62} w={120} size={sz} weight={900} align="center" color={C.ink} style={{ opacity: o }}>
          ¼
        </Text>
      ))}
      <Text x={1000} y={350} w={820} size={46} weight={800} color={C.muted} style={fadeUp(f, at(scene, 1, 0.55))}>
        four equal layers of the square
      </Text>
    </>
  );
};

const SolMatch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const K = TIP([0, 0]);
  const Pp = TIP([-H1, H1]);
  const Qp = TIP([H1, H1]);
  const A: Pt = UP([-6, 0]);
  const B: Pt = UP([6, 0]);
  const Ct: Pt = UP([0, 6]);
  const green = ease(f, at(scene, 1, 0.1), 14);
  const lab = ease(f, at(scene, 2, 0.35), 12);
  const t0 = at(scene, 3, 0.05);
  const slide1 = ease(f, t0, 24);
  const rot = ease(f, t0 + 28, 34);
  const slide2 = ease(f, t0 + 68, 26);
  const cx = (A[0] + B[0] + Ct[0]) / 3;
  const cy = (A[1] + B[1] + Ct[1]) / 3;
  const tx = 1000 * slide1 + (700 - 276 - 1000) * slide2 * 1; // ends at +424... see maths below
  const ty = -52 * slide2;
  const fit = ease(f, at(scene, 3, 0.7), 10);
  return (
    <>
      <Stage>
        <Floor2D x1={60} x2={940} y={YT} />
        <Tank2D E={12} d={3} t={0} m={UP} waterO={0} />
        <Tank2D E={12} d={3} t={T45} m={TIP} />
        <path d={path([A, B, Ct])} fill={C.green} opacity={0.35 * green} />
        <path d={path([K, Pp, Qp])} fill={C.green} opacity={0.35 * green} />
        <Ln a={UP([-6, 0])} b={UP([6, 12])} color={C.muted} w={4} dash o={0.7} />
        <Ln a={UP([6, 0])} b={UP([-6, 12])} color={C.muted} w={4} dash o={0.7} />
        {/* right angle at K, equal ticks KP and KQ */}
        <RightMark c={K} d1={[-0.7071, -0.7071]} d2={[0.7071, -0.7071]} s={34} o={ease(f, 6, 10)} />
        <Tick a={K} b={Pp} color={C.ink} o={ease(f, at(scene, 0, 0.5), 10)} />
        <Tick a={K} b={Qp} color={C.ink} o={ease(f, at(scene, 0, 0.5), 10)} />
        {/* labels: 12 on the base, 6 from the center down */}
        <Ln a={[A[0], YT + 36]} b={[B[0], YT + 36]} color={C.amber} o={lab} />
        <Lab p={[UP([0, 0])[0], YT + 80]} text="12" color={C.amber} o={lab} />
        <Ln a={Ct} b={UP([0, 0])} color={C.violet} w={6} dash o={ease(f, at(scene, 2, 0.8), 12)} />
        <Lab p={[Ct[0] - 34, (Ct[1] + YT) / 2]} text="6" color={C.violet} o={ease(f, at(scene, 2, 0.8), 12)} />
        <Ln a={Pp} b={Qp} color={C.amber} o={ease(f, at(scene, 2, 0.5), 10)} />
        <Lab p={[(Pp[0] + Qp[0]) / 2, Pp[1] - 40]} text="12" color={C.amber} o={ease(f, at(scene, 2, 0.5), 10)} />
        {/* the copy turns 180 degrees in empty space, then slides onto the water triangle */}
        {slide1 > 0 && fit < 1 && (
          <g transform={`translate(${tx} ${ty}) rotate(${180 * rot} ${cx} ${cy})`} opacity={1 - fit}>
            <path d={path([A, B, Ct])} fill={C.violet} fillOpacity={0.4} stroke={C.violet} strokeWidth={6} strokeLinejoin="round" />
          </g>
        )}
        <g opacity={ease(f, at(scene, 3, 0.55), 12)}>
          <Ln a={TIP([0, 0])} b={TIP([0, H1])} color={C.green} w={7} dash />
          <Lab p={[TIP([0, 3])[0] - 48, TIP([0, 4.4])[1]]} text="6" color={C.green} size={56} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 1000, top: 200, ...fadeUp(f, at(scene, 1, 0.45)) }}>{chip('same shape + same area', C.green, 0, 0, { position: 'static' })}</div>
      <div style={{ position: 'absolute', left: 1000, top: 330, ...fadeUp(f, at(scene, 3, 0.8)) }}>{chip('C  6', C.green, 0, 0, { position: 'static' })}</div>
      <div style={{ position: 'absolute', left: 1000, top: 460, ...fadeUp(f, at(scene, 4, 0.3)) }}>{chip('exactly ¼ full', C.violet, 0, 0, { position: 'static' })}</div>
    </>
  );
};

/** A small tipped end view with the surface at `lv` (wrong depths), drawn to scale. */
const MiniTipped: React.FC<{ cx: number; y0: number; lv: number; color: string; wallLen?: boolean; half?: boolean; o: number }> = ({ cx, y0, lv, color, wallLen, half, o }) => {
  const m = mapper(cx, y0, 17);
  const sq = squareAt(12, T45).map(m);
  const w = clipBelow(squareAt(12, T45), lv).map(m);
  return (
    <g opacity={o}>
      <Ln a={[cx - 160, y0]} b={[cx + 160, y0]} color={C.muted} w={5} cap={false} />
      <path d={path(sq)} fill={C.card} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <path d={path(w)} fill={WATER} opacity={0.5} />
      {half && <Ln a={m([-R2, R2])} b={m([R2, R2])} color={C.muted} w={4} dash />}
      <Ln a={m([-10, lv])} b={m([10, lv])} color={color} w={4} dash />
      {wallLen && <Ln a={m([0, 0])} b={m([lv, lv])} color={C.red} w={9} />}
      {wallLen && <Ln a={m([0, 0])} b={m([0, lv])} color={C.green} w={8} />}
    </g>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards = [
    { l: 'A  3', i: 0, line: 0 },
    { l: 'B  3√2', i: 1, line: 1 },
    { l: 'D  6√2', i: 2, line: 3 },
    { l: 'E  9', i: 3, line: 4 },
  ];
  const X = (i: number) => 60 + i * 465;
  return (
    <>
      {cards.map(({ l, i, line }) => {
        const o = ease(f, at(scene, line, 0.1), 12);
        return (
          <div key={l} style={{ position: 'absolute', left: X(i), top: 170, width: 440, height: 650, background: C.card, borderRadius: 28, border: `5px solid ${C.red}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: o, transform: `translateY(${(1 - o) * 24}px)` }}>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', fontSize: 58, fontWeight: 900, color: C.red }}>{l}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 1330, top: 96, ...fadeUp(f, at(scene, 0, 0.3)) }}>{chip('C  6', C.green, 0, 0, { position: 'static', fontSize: 32, padding: '2px 22px' })}</div>
      <Stage>
        <MiniTipped cx={X(0) + 220} y0={560} lv={3} color={C.red} o={ease(f, at(scene, 0, 0.2), 12)} />
        <MiniTipped cx={X(1) + 220} y0={560} lv={3 * Math.SQRT2} color={C.red} o={ease(f, at(scene, 1, 0.2), 12)} />
        <MiniTipped cx={X(2) + 220} y0={560} lv={6} color={C.green} wallLen o={ease(f, at(scene, 3, 0.2), 12)} />
        <MiniTipped cx={X(3) + 220} y0={560} lv={9} color={C.red} half o={ease(f, at(scene, 4, 0.2), 12)} />
      </Stage>
      <div style={{ position: 'absolute', left: X(0), width: 440, top: 600, textAlign: 'center', ...fadeUp(f, at(scene, 0, 0.55)) }}>
        <Tex tex="3 \times 3 = 9" size={50} color={C.red} />
        <div style={{ fontSize: 44, fontWeight: 800, color: C.red }}>only ¼ of 36</div>
      </div>
      <div style={{ position: 'absolute', left: X(1), width: 440, top: 600, textAlign: 'center', ...fadeUp(f, at(scene, 2, 0.1)) }}>
        <Tex tex="(3\sqrt{2})^2 = 18" size={50} color={C.red} />
        <div style={{ fontSize: 44, fontWeight: 800, color: C.red }}>only ½ of 36</div>
      </div>
      <div style={{ position: 'absolute', left: X(2), width: 440, top: 600, textAlign: 'center', ...fadeUp(f, at(scene, 3, 0.4)) }}>
        <Tex tex="\text{wall} = 6\sqrt{2}" size={50} color={C.red} />
        <div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>slanted, not depth</div>
      </div>
      <div style={{ position: 'absolute', left: X(3), width: 440, top: 600, textAlign: 'center', ...fadeUp(f, at(scene, 4, 0.4)) }}>
        <Tex tex="12 - 3 = 9" size={50} color={C.red} />
        <div style={{ opacity: ease(f, at(scene, 5, 0.2), 12) }}><Tex tex="\text{half full } 8.49 < 9" size={44} color={C.red} /></div>
      </div>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mapper(480, 800, 18);
  const t = T45 * ease(f, at(scene, 1, 0.1), 60);
  const h = depthAt(25, 4, T45);
  const labO = fadeTo(f, at(scene, 1, 0.05), 0, 10);
  const q = ease(f, at(scene, 1, 0.8), 10);
  return (
    <>
      <EndChip />
      <div style={{ position: 'absolute', left: 1000, top: 170, width: 840, background: C.card, borderRadius: 32, padding: '40px 48px', fontSize: 48, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Closed cube, <Mark on={at(scene, 0, 0.4)}>edge 25</Mark>, <Mark on={at(scene, 0, 0.7)}>water 4 deep</Mark>. Tipped onto one edge, faces at 45°. New depth?
      </div>
      <Stage>
        <Floor2D x1={40} x2={920} y={800} />
        <Tank2D E={25} d={4} t={t} m={m} />
        <g opacity={labO}>
          <Ln a={[m([-12.5, 0])[0], m([0, 25])[1] - 30]} b={[m([12.5, 0])[0], m([0, 25])[1] - 30]} color={C.amber} />
          <Lab p={[m([0, 0])[0], m([0, 25])[1] - 76]} text="25" color={C.amber} o={1} />
          <Ln a={[m([12.5, 0])[0] + 26, 800]} b={[m([12.5, 4])[0] + 26, m([0, 4])[1]]} color={C.violet} />
          <Lab p={[m([12.5, 0])[0] + 62, m([0, 2])[1]]} text="4" color={C.violet} />
        </g>
        <Ln a={m([0, 0])} b={m([0, h])} color={C.violet} w={7} dash o={q} />
        <Lab p={[m([0, 0])[0] - 44, m([0, 5.5])[1]]} text="?" color={C.violet} size={64} o={q} />
      </Stage>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mapper(480, 800, 18);
  const h = depthAt(25, 4, T45);
  const t = T45 * ease(f, at(scene, 1, 0.1), 60);
  const K = m([0, 0]);
  const M = m([0, h]);
  const P = m([-h, h]);
  const Q = m([h, h]);
  const L = m([-25 / Math.SQRT2, 25 / Math.SQRT2]);
  const R = m([25 / Math.SQRT2, 25 / Math.SQRT2]);
  const dx = 720;
  const dy = -100;
  const Kc: Pt = [K[0] + dx, K[1] + dy];
  const rect = [m([-12.5, 0]), m([12.5, 0]), m([12.5, 4]), m([-12.5, 4])];
  const slide = ease(f, at(scene, 2, 0.06), 24);
  const turn = ease(f, at(scene, 2, 0.4), 34);
  const side = ease(f, at(scene, 2, 0.8), 12);
  const left = [K, M, P];
  const right = [K, M, Q];
  const done = at(scene, 3, 0.97);
  const tipping = ease(f, at(scene, 1, 0.05), 10);
  return (
    <>
      <EndChip />
      <Stage>
        <Floor2D x1={40} x2={920} y={800} />
        <Tank2D E={25} d={4} t={t} m={m} />
        <Poly pts={rect} color={C.blue} width={8} opacity={ease(f, at(scene, 0, 0.3), 12) * (1 - tipping)} />
        <Ln a={L} b={R} color={C.muted} w={5} dash o={ease(f, at(scene, 1, 0.5), 12)} />
        <Poly pts={[K, P, Q]} color={C.violet} width={8} opacity={ease(f, at(scene, 1, 0.85), 12)} />
        {slide > 0 && (
          <g transform={`translate(${dx * slide} ${dy * slide})`}>
            <g transform={`rotate(${90 * turn} ${K[0]} ${K[1]})`}>
              <path d={path(left)} fill={C.primary} fillOpacity={0.45} stroke={C.primary} strokeWidth={5} strokeLinejoin="round" />
            </g>
            <path d={path(right)} fill={C.blue} fillOpacity={0.45} stroke={C.blue} strokeWidth={5} strokeLinejoin="round" />
          </g>
        )}
        <g opacity={side}>
          <Lab p={[Kc[0] - 36, Kc[1] - (K[1] - M[1]) / 2]} text="h" color={C.ink} size={52} />
          <Lab p={[Kc[0] + (K[1] - M[1]) / 2, Kc[1] - (K[1] - M[1]) - 30]} text="h" color={C.ink} size={52} />
        </g>
        <Lab p={[K[0] - 56, (K[1] + M[1]) / 2]} text="10" color={C.green} size={56} o={ease(f, at(scene, 3, 0.55), 10)} />
        <Ln a={K} b={M} color={C.green} w={7} dash o={ease(f, at(scene, 3, 0.55), 10)} />
      </Stage>
      <Eq y={190} start={at(scene, 0, 0.35)} tex="25 \times 4 = 100" color={C.blue} />
      <Eq y={300} start={at(scene, 1, 0.55)} tex="\dfrac{4}{25} < \dfrac12" />
      <Eq y={420} x={1450} start={at(scene, 2, 0.85)} tex="h \times h = 100" size={52} />
      <Eq y={740} start={at(scene, 3, 0.1)} tex="10 \times 10 = 100" />
      <Eq y={740} x={1500} start={at(scene, 3, 0.55)} color={C.green} tex="h = 10" />
      <Answer x={1700} y={560} value="10" chime={CHIME} start={done} />
      <Confetti x={1700} y={560} start={done} seed={9} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = T45 * ease(f, at(scene, 0, 0.2), 70);
  const cardOut = fadeTo(f, at(scene, 2));
  return (
    <>
      <EndChip />
      <Stage>
        <g opacity={cardOut}>
          <Floor2D x1={60} x2={940} y={YT} />
          <Tank2D E={12} d={3} t={0} m={UP} />
          <Tank2D E={12} d={3} t={t} m={TIP} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 1000, top: 200, opacity: cardOut, ...fadeUp(f, at(scene, 0, 0.55)) }}>{chip('same amount', C.violet, 0, 0, { position: 'static' })}</div>
      <div style={{ opacity: cardOut }}>
        <Text x={UP([0, 1.5])[0]} y={UP([0, 1.5])[1] - 36} w={200} size={56} weight={900} align="center" color={C.blue} style={fadeUp(f, at(scene, 1, 0.2))}>
          36
        </Text>
        <Text x={TIP([0, 4])[0]} y={TIP([0, 4])[1] - 36} w={200} size={56} weight={900} align="center" color={C.blue} style={fadeUp(f, at(scene, 1, 0.3))}>
          36
        </Text>
        <Text x={1000} y={330} w={820} size={50} weight={900} color={C.ink} style={fadeUp(f, at(scene, 1, 0.45))}>
          rectangle 36 = triangle 36
        </Text>
        <Text x={1000} y={430} w={820} size={46} weight={800} color={C.muted} style={fadeUp(f, at(scene, 1, 0.6))}>
          same length: 12
        </Text>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-before': SolBefore,
  'sol1-shape': SolShape,
  'sol1-square': SolSquare,
  'sol1-answer': SolAnswer,
  'sol2-quarter': SolQuarter,
  'sol2-match': SolMatch,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-25-tipped-tank-depth-thumb`): the tipped tank on the floor, the depth as a big "?"; no 6, no 12, no choices.
export const Thumb: React.FC = () => {
  const m = mapper(255, 590, 28);
  const K = m([0, 0]);
  const M = m([0, H1]);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Nobody', 'added', <span style={{ color: C.red }}>any!</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Floor3D m={m} x1={-9} x2={9} />
        <Tank3D E={12} d={3} t={T45} m={m} />
        <Ln a={K} b={M} color={C.violet} w={10} dash />
        <Lab p={[K[0] - 52, (K[1] + M[1]) / 2 + 6]} text="?" color={C.violet} size={110} />
      </svg>
    </ThumbFrame>
  );
};
