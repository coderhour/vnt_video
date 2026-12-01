import { useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { staticFile } from 'remotion';

export const SLUG = '2026-12-01-snipped-triangle-hexagons';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y up) ----------
const S3 = Math.sqrt(3);
const SIDES = [6, 3, 4, 4, 5, 2]; // side 1 … side 6, counter-clockwise, turning 60° left each time
const D2R = Math.PI / 180;

/** Vertices of the equiangular hexagon with the given sides, starting at (x0, 0). */
const hexFrom = (s: number[], x0: number): Pt[] => {
  const out: Pt[] = [];
  let x = x0, y = 0;
  s.forEach((L, k) => {
    out.push([x, y]);
    x += L * Math.cos(60 * k * D2R);
    y += L * Math.sin(60 * k * D2R);
  });
  return out;
};
const H = hexFrom(SIDES, 2);
const K0 = [4, 3, 5, 4, 3, 5]; // a hexagon whose opposite sides match (k = 0)
const HK = hexFrom(K0, 4);

type M = ((p: Pt) => Pt) & { u: number };
const mk = (ox: number, oy: number, u: number): M => Object.assign((p: Pt): Pt => [ox + p[0] * u, oy - p[1] * u], { u });
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const unit = (v: Pt): Pt => {
  const l = Math.hypot(v[0], v[1]);
  return [v[0] / l, v[1] / l];
};
const sideOf = (w: Pt[], i: number): [Pt, Pt] => [w[i - 1], w[i % 6]]; // side i = 1…6
const inter = (w: Pt[], i: number, j: number): Pt => {
  const [a, b] = sideOf(w, i);
  const [c, d] = sideOf(w, j);
  const r = sub(b, a), s = sub(d, c);
  const den = r[0] * s[1] - r[1] * s[0];
  const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den;
  return [a[0] + t * r[0], a[1] + t * r[1]];
};
/** Big triangle through sides (1,3,5) [odd] or (2,4,6) [even]: its tips and the corner triangles that get snipped. */
const bigTri = (w: Pt[], odd: boolean) => {
  const q = odd ? ([[1, 3], [3, 5], [5, 1]] as const) : ([[2, 4], [4, 6], [6, 2]] as const);
  const tips = q.map(([i, j]) => inter(w, i, j));
  // the snipped side lies between the two sides: (1,3) → side 2, (3,5) → 4, (5,1) → 6; (2,4) → 3, (4,6) → 5, (6,2) → 1
  const snip = q.map(([i]) => (i % 6) + 1);
  const corners = tips.map((t, k) => [sideOf(w, snip[k])[0], t, sideOf(w, snip[k])[1]] as Pt[]);
  return { tips, snip, corners };
};
const T1 = bigTri(H, true);
const T2 = bigTri(H, false);
const sideNormal = (w: Pt[], i: number): Pt => {
  const [a, b] = sideOf(w, i);
  const d = unit(sub(b, a));
  return [d[1], -d[0]]; // outward for a counter-clockwise polygon
};

// ---------- drawing helpers ----------
const Label: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number }> = ({ p, text, color = C.ink, size = 44, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; width?: number; dash?: boolean; p?: number; opacity?: number }> = ({ a, b, color, width = 6, dash, p = 1, opacity = 1 }) =>
  p <= 0 || opacity <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash ? '16 12' : undefined} opacity={opacity} />
  );

/** Interior angle arc at vertex v between neighbours a and b (maths coordinates). */
const Arc: React.FC<{ m: M; v: Pt; a: Pt; b: Pt; r?: number; color: string; opacity?: number; width?: number; text?: string; tsize?: number }> = ({ m, v, a, b, r = 44, color, opacity = 1, width = 6, text, tsize = 40 }) => {
  if (opacity <= 0) return null;
  const V = m(v), A = m(a), B = m(b);
  const ua = unit(sub(A, V)), ub = unit(sub(B, V));
  const p1: Pt = [V[0] + ua[0] * r, V[1] + ua[1] * r];
  const p2: Pt = [V[0] + ub[0] * r, V[1] + ub[1] * r];
  const sweep = ua[0] * ub[1] - ua[1] * ub[0] > 0 ? 1 : 0;
  const bis = unit([ua[0] + ub[0], ua[1] + ub[1]]);
  return (
    <g opacity={opacity}>
      <path d={`M ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${sweep} ${p2[0]} ${p2[1]}`} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" />
      {text && <Label p={[V[0] + bis[0] * (r + 46), V[1] + bis[1] * (r + 46)]} text={text} color={color} size={tsize} />}
    </g>
  );
};

/** Arcs at the hexagon's corners (interior angle, 120°). */
const HexArcs: React.FC<{ m: M; w?: Pt[]; opacity: number; which?: number[]; r?: number; labelAt?: number; width?: number }> = ({ m, w = H, opacity, which = [0, 1, 2, 3, 4, 5], r = 38, labelAt = -1, width = 6 }) => (
  <g>
    {which.map((i) => (
      <Arc key={i} m={m} v={w[i]} a={w[(i + 5) % 6]} b={w[(i + 1) % 6]} r={r} color={C.violet} opacity={opacity} width={width} text={i === labelAt ? '120°' : undefined} />
    ))}
  </g>
);

const Tag: React.FC<{ m: M; w: Pt[]; i: number; opacity: number; color?: string; off?: number }> = ({ m, w, i, opacity, color = C.muted, off = 44 }) => {
  if (opacity <= 0) return null;
  const [a, b] = sideOf(w, i);
  const mid = m(lerp(a, b, 0.5));
  const n = sideNormal(w, i);
  const p: Pt = [mid[0] + n[0] * off, mid[1] - n[1] * off];
  return (
    <g opacity={opacity}>
      <circle cx={p[0]} cy={p[1]} r={28} fill={C.card} stroke={color} strokeWidth={4} />
      <Label p={p} text={String(i)} color={color} size={36} />
    </g>
  );
};

const Len: React.FC<{ m: M; w: Pt[]; i: number; text: string; opacity: number; color?: string; off?: number }> = ({ m, w, i, text, opacity, color = C.ink, off = 36 }) => {
  if (opacity <= 0) return null;
  const [a, b] = sideOf(w, i);
  const mid = m(lerp(a, b, 0.5));
  const n = sideNormal(w, i);
  return <Label p={[mid[0] - n[0] * off, mid[1] + n[1] * off]} text={text} color={color} size={44} opacity={opacity} />;
};

type HexProps = {
  m: M;
  w?: Pt[];
  sides?: number[];
  prog?: number;
  tags?: number;
  lens?: number;
  colors?: Record<number, string>;
  fill?: string;
  fillO?: number;
  opacity?: number;
  tagColors?: Record<number, string>;
};
const HexFig: React.FC<HexProps> = ({ m, w = H, sides = SIDES, prog = 1, tags = 0, lens = 1, colors = {}, fill = C.card, fillO = 1, opacity = 1, tagColors = {} }) => (
  <g opacity={opacity}>
    <Poly pts={w.map(m)} color={C.ink} width={7} fill={fill} fillOpacity={fillO} progress={prog} />
    {Object.entries(colors).map(([i, col]) => {
      const [a, b] = sideOf(w, Number(i));
      return <Seg key={i} a={m(a)} b={m(b)} color={col} width={11} />;
    })}
    {range(6).map((k) => (
      <g key={k}>
        <Tag m={m} w={w} i={k + 1} opacity={tags} color={tagColors[k + 1]} />
        <Len m={m} w={w} i={k + 1} text={String(sides[k])} opacity={lens * prog} color={colors[k + 1] ?? C.ink} />
      </g>
    ))}
  </g>
);

/** Dashed big triangle, drawn side by side from p. */
const BigTri: React.FC<{ m: M; tips: Pt[]; p?: number; color?: string; opacity?: number; solid?: boolean }> = ({ m, tips, p = 1, color = C.muted, opacity = 1, solid }) => (
  <g>
    {range(3).map((k) => (
      <Seg key={k} a={m(tips[k])} b={m(tips[(k + 1) % 3])} color={color} width={solid ? 8 : 6} dash={!solid} p={Math.min(1, Math.max(0, p * 3 - k))} opacity={opacity} />
    ))}
  </g>
);

const Corners: React.FC<{ m: M; corners: Pt[][]; color: string; opacity: number }> = ({ m, corners, color, opacity }) =>
  opacity <= 0 ? null : (
    <g>
      {corners.map((c, k) => (
        <Poly key={k} pts={c.map(m)} color={color} width={4} fill={color} fillOpacity={0.3} opacity={opacity} />
      ))}
    </g>
  );

/** Snip-size badge in the (outer) corner of a big triangle. */
const Snip: React.FC<{ m: M; w: Pt[]; tri: ReturnType<typeof bigTri>; k: number; text?: string; color?: string; opacity: number; off?: number }> = ({ m, w, tri, k, text, color = C.violet, opacity, off = 0.3 }) => {
  if (opacity <= 0) return null;
  const c = tri.corners[k];
  const cen: Pt = [(c[0][0] + c[1][0] + c[2][0]) / 3, (c[0][1] + c[1][1] + c[2][1]) / 3];
  const p = m(cen);
  void off;
  return <Label p={p} text={text ?? String(SIDES[tri.snip[k] - 1])} color={color} size={40} opacity={opacity} />;
};

/** A line of maths on the right panel. */
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = 880, size = 54, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; opacity?: number; children: React.ReactNode }> = ({ x, y, start, color = C.violet, size = 36, opacity = 1, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: C.card, border: `3px solid ${color}`, color, borderRadius: 14, padding: '2px 14px', fontSize: size, fontWeight: 800, ...s, opacity: (s.opacity as number) * opacity }}>
      {children}
    </div>
  );
};

const Vantee: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start) }}>
      <div style={{ fontFamily: PACIFICO, fontSize: 64, color: C.violet }}>Vantee</div>
    </div>
  );
};

/** Hexagon points rotated by k·60° and optionally mirrored, centred on (0, 0). */
const copyPts = (k: number, flip: boolean): Pt[] => {
  const cx = H.reduce((s, p) => s + p[0], 0) / 6, cy = H.reduce((s, p) => s + p[1], 0) / 6;
  return H.map((p): Pt => {
    const x = p[0] - cx, y = p[1] - cy;
    const a = k * 60 * D2R;
    const r: Pt = [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
    return flip ? [-r[0], r[1]] : r;
  });
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(110, 690, 60);
  const cps: [number, boolean][] = [[1, false], [3, true], [2, true], [4, false]];
  return (
    <>
      <Stage>
        <HexFig m={m} lens={1} />
        {cps.map(([k, fl], i) => {
          const cm = mk(930 + i * 235, 560, 24);
          return (
            <g key={i} opacity={ease(f, at(scene, 1, 0.1 + i * 0.12), 12)}>
              <Poly pts={copyPts(k, fl).map(cm)} color={C.violet} width={6} fill={C.violet} fillOpacity={0.12} />
              {i < 3 && <Label p={[930 + i * 235 + 118, 560]} text="=" color={C.muted} size={48} />}
            </g>
          );
        })}
      </Stage>
      <div style={{ position: 'absolute', left: 1100, top: 150, background: C.red, color: '#fff', borderRadius: 40, padding: '10px 54px', fontSize: 150, fontWeight: 900, ...fadeUp(f, 4) }}>133?</div>
      <div style={{ position: 'absolute', left: 1080, top: 225, width: 490, height: 14, borderRadius: 7, background: '#fff', transform: 'rotate(-12deg)', opacity: ease(f, at(scene, 0, 0.7), 8) }} />
      <Text x={1290} y={690} w={900} size={60} weight={900} align="center" color={C.violet} style={fadeUp(f, at(scene, 1, 0.5))}>
        same hexagon, many lists
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(110, 690, 64);
  return (
    <>
      <Stage>
        <HexFig m={m} />
        <HexArcs m={m} opacity={ease(f, at(scene, 0, 0.3), 14)} labelAt={3} />
      </Stage>
      <Text x={880} y={130} w={960} size={50} weight={800} style={fadeUp(f, 4)}>
        Every angle is <span style={{ color: C.violet }}>120°</span>.
      </Text>
      <Text x={880} y={205} w={960} size={50} weight={800} style={fadeUp(f, 4)}>
        Whole-number sides, perimeter <span style={{ color: C.primary }}>24</span>.
      </Text>
      <Text x={880} y={280} w={960} size={50} weight={800} style={fadeUp(f, 4)}>
        How many different hexagons? Turned or flipped copies are the same.
      </Text>
      <Choices x={860} y={560} start={(i) => [at(scene, 3, 0.05), at(scene, 3, 0.4), at(scene, 3, 0.7), at(scene, 4, 0.05), at(scene, 4, 0.55)][i]} items={['11', '23', '34', '44', '133']} />
      <Vantee x={1300} y={720} start={at(scene, 5, 0.1)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(110, 690, 64);
  const hm = mk(930, 720, 38);
  const fm = mk(1450, 720, 38);
  const cx = H.reduce((s, p) => s + p[0], 0) / 6;
  const fl = H.map((p): Pt => [2 * cx - p[0], p[1]]);
  return (
    <>
      <Stage>
        <HexFig m={m} />
        <HexArcs m={m} opacity={1} r={30} />
        <g opacity={ease(f, at(scene, 1, 0.1), 14)}>
          <Poly pts={H.map(hm)} color={C.ink} width={6} fill={C.card} fillOpacity={1} />
          <Poly pts={fl.map(fm)} color={C.ink} width={6} fill={C.violet} fillOpacity={0.12} />
          <Label p={[1390, 600]} text="=" color={C.primary} size={90} />
        </g>
      </Stage>
      <Text x={880} y={130} w={960} size={54} weight={600} style={fadeUp(f, 4)}>
        Angles: <Mark on={at(scene, 0, 0.12)}>120°</Mark>
      </Text>
      <Text x={880} y={215} w={960} size={54} weight={600} style={fadeUp(f, 12)}>
        Sides: <Mark on={at(scene, 0, 0.45)}>whole numbers</Mark>
      </Text>
      <Text x={880} y={300} w={960} size={54} weight={600} style={fadeUp(f, 20)}>
        Perimeter: <Mark on={at(scene, 0, 0.75)}>24</Mark>
      </Text>
      <Text x={1130} y={410} w={900} size={56} weight={900} align="center" color={C.primary} style={fadeUp(f, at(scene, 1, 0.05))}>
        count shapes, not lists
      </Text>
    </>
  );
};

const makePause = (prompt: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(120, 700, 60);
  return (
    <>
      <Stage>
        <HexFig m={m} lens={prompt.includes('30') ? 0 : 1} />
        <HexArcs m={m} opacity={1} r={30} />
      </Stage>
      <Text x={560} y={110} w={900} size={50} align="center" weight={800} style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <Countdown scene={scene} seconds={5} x={1330} y={520} tick={TICK} />
    </>
  );
};

const Sol1Snip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(150, 740, 56);
  const l12 = at(scene, 1, 0.1);
  const ext = ease(f, l12, 110);
  const l13 = at(scene, 2, 0.05);
  const arcs = ease(f, at(scene, 2, 0.1), 14);
  const sh = ease(f, at(scene, 2, 0.6), 18);
  const l14 = at(scene, 3, 0.1);
  const tagO = ease(f, at(scene, 0, 0.3), 12) * fadeTo(f, at(scene, 2, 0.5), 0);
  const snips = ease(f, l14 + 20, 14);
  const l15 = at(scene, 4, 0);
  const tp = T1.tips;
  const zoomO = ease(f, l15, 12) * fadeTo(f, at(scene, 5, 0.05), 0);
  const zm = mk(960, 700, 140);
  const A: Pt = [0, 0], P: Pt = [2, 0], Q: Pt = [1, S3];
  const l17 = at(scene, 6, 0);
  const rot = Math.min(3, Math.floor((f - l17 - 20) / 22));
  const snipSets = [[2, 3, 4], [4, 2, 3], [3, 4, 2], [2, 4, 3]];
  const ss = snipSets[Math.max(0, rot)];
  const tm = mk(1180, 800, 34);
  const eqO = ease(f, at(scene, 5, 0.05), 12);
  return (
    <>
      <Stage>
        <HexFig m={m} tags={tagO} lens={ease(f, 6, 10)} />
        <BigTri m={m} tips={tp} p={ext} />
        <HexArcs m={m} opacity={0} />
        {range(3).map((k) => (
          <Arc key={k} m={m} v={tp[k]} a={tp[(k + 1) % 3]} b={tp[(k + 2) % 3]} r={60} color={C.red} opacity={arcs} />
        ))}
        <Corners m={m} corners={T1.corners} color={C.violet} opacity={sh} />
        {range(3).map((k) => (
          <Snip key={k} m={m} w={H} tri={T1} k={k} opacity={snips} />
        ))}
        {/* zoom on corner A */}
        <g opacity={zoomO}>
          <Poly pts={[A, P, Q].map(zm)} color={C.violet} width={5} fill={C.violet} fillOpacity={0.18} />
          <Seg a={zm(A)} b={zm(P)} color={C.red} width={11} p={ease(f, l15 + 8, 14)} />
          <Seg a={zm(A)} b={zm(Q)} color={C.red} width={11} p={ease(f, l15 + 20, 14)} />
          <Seg a={zm(P)} b={zm(Q)} color={C.green} width={11} p={ease(f, at(scene, 4, 0.55), 14)} />
          <Label p={zm([1, -0.3])} text="2" color={C.red} opacity={ease(f, l15 + 14, 8)} />
          <Label p={zm([0.1, 1.0])} text="2" color={C.red} opacity={ease(f, l15 + 26, 8)} />
          <Label p={zm([1.78, 1.0])} text="2" color={C.green} opacity={ease(f, at(scene, 4, 0.6), 8)} />
        </g>
        {/* rotating snipped triangle */}
        <g opacity={ease(f, l17 + 6, 12)}>
          {(() => {
            const t: Pt[] = [[0, 0], [11, 0], [5.5, 5.5 * S3]];
            const cs: Pt[][] = [
              [[0, 0], [ss[0], 0], [ss[0] / 2, (ss[0] * S3) / 2]],
              [[11, 0], [11 - ss[1] / 2, (ss[1] * S3) / 2], [11 - ss[1], 0]],
              [[5.5, 5.5 * S3], [5.5 - ss[2] / 2, 5.5 * S3 - (ss[2] * S3) / 2], [5.5 + ss[2] / 2, 5.5 * S3 - (ss[2] * S3) / 2]],
            ];
            return (
              <>
                <Poly pts={t.map(tm)} color={C.muted} width={6} dashed />
                {cs.map((c, k) => (
                  <Poly key={k} pts={c.map(tm)} color={C.violet} width={3} fill={C.violet} fillOpacity={0.4} />
                ))}
                <Label p={tm([-0.9, -0.5])} text={String(ss[0])} color={C.violet} size={48} />
                <Label p={tm([11.9, -0.5])} text={String(ss[1])} color={C.violet} size={48} />
                <Label p={tm([5.5, 5.5 * S3 + 0.9])} text={String(ss[2])} color={C.violet} size={48} />
              </>
            );
          })()}
        </g>
      </Stage>
      <Text x={880} y={130} w={960} size={52} weight={800} style={{ ...fadeUp(f, 6), opacity: ease(f, 6, 14) * fadeTo(f, l14, 0) }}>
        Wrap the hexagon in a bigger shape.
      </Text>
      <Eq y={225} x={880} size={50} color={C.red} start={l13 + 10} opacity={ease(f, l13 + 10, 10) * fadeTo(f, l14, 0.0)} tex="180^\circ - 120^\circ = 60^\circ" />
      <Eq y={225} x={880} size={50} color={C.violet} start={l14 + 6} opacity={fadeTo(f, l15, 0)} tex="\text{triangle} - 3 \text{ snipped corners}" />
      <Text x={1320} y={330} w={460} size={56} weight={900} color={C.red} style={{ ...fadeUp(f, at(scene, 4, 0.2)), opacity: ease(f, at(scene, 4, 0.2), 10) * zoomO }}>
        −2 −2 = −4
      </Text>
      <Text x={1320} y={420} w={460} size={56} weight={900} color={C.green} style={{ ...fadeUp(f, at(scene, 4, 0.6)), opacity: ease(f, at(scene, 4, 0.6), 10) * zoomO }}>
        +2 back
      </Text>
      <Eq y={130} size={56} start={at(scene, 5, 0.05)} tex="\text{perimeter} = 3T - \text{snip total}" />
      <Eq y={220} size={60} color={C.green} start={at(scene, 5, 0.55)} tex="3 \times 11 - 9 = 24" />
      <Text x={1000} y={320} w={800} size={46} weight={800} color={C.violet} style={{ ...fadeUp(f, l17 + 20), opacity: ease(f, l17 + 20, 10) * eqO }}>
        turn it, flip it: the snip sizes are what matter
      </Text>
      <Text x={880} y={310} w={900} size={40} weight={700} color={C.muted} style={{ ...fadeUp(f, at(scene, 5, 0.7)), opacity: ease(f, at(scene, 5, 0.7), 10) * fadeTo(f, at(scene, 6, 0), 0) }}>
        T = big side, here 11
      </Text>
    </>
  );
};

const Sol1Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(222, 531, 48);
  const tp = T2.tips;
  const ext = ease(f, at(scene, 0, 0.25), 90);
  const sh = ease(f, at(scene, 1, 0.15), 18);
  const tagCol: Record<number, string> = { 2: C.amber, 4: C.amber, 6: C.amber };
  return (
    <>
      <Stage>
        <HexFig m={m} tags={ease(f, 4, 10) * fadeTo(f, at(scene, 1, 0.1), 0)} tagColors={tagCol} lens={fadeTo(f, at(scene, 1, 0.1), 0)} />
        <BigTri m={m} tips={tp} p={ext} color={C.amber} />
        <Corners m={m} corners={T2.corners} color={C.amber} opacity={sh} />
        {range(3).map((k) => (
          <Snip key={k} m={m} w={H} tri={T2} k={k} color={C.amber} opacity={sh} />
        ))}
      </Stage>
      <Text x={880} y={130} w={960} size={50} weight={800} style={fadeUp(f, 6)}>
        Extend sides 2, 4 and 6 instead.
      </Text>
      <Chip x={880} y={235} start={at(scene, 2, 0.1)} color={C.violet} size={50}>
        Triangle 1: snips 2 + 3 + 4 = 9
      </Chip>
      <Chip x={880} y={335} start={at(scene, 2, 0.5)} color={C.amber} size={50}>
        Triangle 2: snips 6 + 4 + 5 = 15
      </Chip>
      <Eq y={460} size={72} color={C.green} start={at(scene, 3, 0.35)} tex="9 + 15 = 24" />
      <Text x={880} y={560} w={900} size={40} color={C.muted} style={fadeUp(f, at(scene, 3, 0.55))}>
        sides 1 to 6, each used once
      </Text>
      <Eq y={640} size={56} color={C.primary} start={at(scene, 4, 0.35)} tex="\text{lighter snip} \le 12" />
    </>
  );
};

const parts3 = (n: number) =>
  range(n - 1).flatMap((i) => {
    const p = i + 1;
    return range(n).filter((q) => q >= p && n - p - q >= q && n - p - q >= 1).map((q) => [p, q, n - p - q]);
  });
const GROUP = [C.primary, C.violet, C.blue, C.amber];

const Sol1Rows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cols = [
    { s: 3, T: 9, x: 100, line: 3 },
    { s: 6, T: 10, x: 400, line: 4 },
    { s: 9, T: 11, x: 690, line: 5 },
    { s: 12, T: 12, x: 1250, line: 6 },
  ];
  return (
    <>
      <Eq x={130} y={112} size={50} start={4} tex="3T - s = 24 \;\Rightarrow\; s = 3T - 24" />
      <Text x={1200} y={120} w={620} size={40} weight={700} color={C.muted} style={fadeUp(f, 14)}>
        s = snip total
      </Text>
      {cols.map((c, i) => {
        const hs = at(scene, 1, 0.08 + i * 0.2);
        const list = parts3(c.s);
        const st = at(scene, c.line, 0.12);
        return (
          <div key={c.s}>
            <Eq x={c.x} y={196} size={50} start={hs} tex={`s = ${c.s}`} />
            <Eq x={c.x} y={260} size={48} color={C.violet} start={hs + 14} tex={`T = ${c.T}`} />
            <div style={{ position: 'absolute', left: c.x + 200, top: 252, width: 76, height: 76, borderRadius: 38, background: C.green, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, at(scene, c.line, 0.85), 10) }}>
              {list.length}
            </div>
            {list.map((t, j) => {
              const g = t[0] - 1;
              const two = list.length > 5;
              const n0 = list.filter((q) => q[0] === 1).length;
              const nG = list.filter((q) => q[0] < t[0]).length; // chips before this group
              const col = two && g >= 1 ? 1 : 0;
              const row = two ? (g === 0 ? j : nG - n0 + (j - nG)) : j;
              const gaps = two ? (g >= 2 ? g - 1 : 0) : g;
              return (
                <Chip key={j} x={c.x + col * 275} y={345 + row * 66 + gaps * 14} start={st + Math.round((j * scene.lines[c.line].frames * 0.65) / list.length)} color={GROUP[g % 4]} size={48}>
                  {`${t[2]}, ${t[1]}, ${t[0]}`}
                </Chip>
              );
            })}
          </div>
        );
      })}
      <Text x={100} y={640} w={560} size={48} weight={800} color={C.ink} style={fadeUp(f, at(scene, 2, 0.15))}>
        two snips &lt; s ≤ T, so every middle piece is at least 1
      </Text>
    </>
  );
};

const Tri12: React.FC<{ ox: number; oy: number; u: number; color: string; opacity: number; w?: Pt[]; odd?: boolean; tsize?: number }> = ({ ox, oy, u, color, opacity, w, odd = true, tsize = 44 }) => {
  const m = mk(ox, oy, u);
  const hh = w ?? HK;
  const tri = bigTri(hh, odd);
  return (
    <g opacity={opacity}>
      <HexFig m={m} w={hh} sides={K0} lens={0} fill={color} fillO={0.12} />
      <BigTri m={m} tips={tri.tips} color={C.muted} />
      {tri.corners.map((c, k) => {
        const cen: Pt = [(c[0][0] + c[1][0] + c[2][0]) / 3, (c[0][1] + c[1][1] + c[2][1]) / 3];
        return <Label key={k} p={m(cen)} text={String(K0[tri.snip[k] - 1])} color={color} size={tsize} />;
      })}
    </g>
  );
};

const T1b = bigTri(HK, true);
const T2b = bigTri(HK, false);
const Sol1Tie: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l31 = at(scene, 1, 0);
  const l33 = at(scene, 3, 0);
  const l34 = at(scene, 4, 0);
  const p1 = fadeTo(f, l31, 0);
  const hm = mk(150, 700, 62);
  const mid = ease(f, l31 + 6, 14) * fadeTo(f, l33, 0);
  const opp: [number, string][] = [[1, C.primary], [2, C.violet], [3, C.blue]];
  const oc = ease(f, at(scene, 2, 0.55), 14);
  const colors: Record<number, string> = {};
  opp.forEach(([i, col]) => {
    colors[i] = col;
    colors[i + 3] = col;
  });
  const done = at(scene, 4, 1) - 22;
  const c1 = 260 + (26 * T1b.tips.reduce((a, t) => a + t[0], 0)) / 3;
  const c2 = 820 + (26 * T2b.tips.reduce((a, t) => a + t[0], 0)) / 3;
  return (
    <>
      <Stage>
        <g opacity={p1}>
          <Tri12 ox={260} oy={560} u={26} color={C.violet} opacity={1} />
          <Tri12 ox={820} oy={560} u={26} color={C.amber} opacity={1} w={HK} odd={false} />
          <Label p={[c1, 260]} text="s = 12" color={C.violet} size={56} />
          <Label p={[c2, 260]} text="s = 12" color={C.amber} size={56} />
        </g>
        <g opacity={mid}>
          <HexFig m={hm} w={HK} sides={K0} tags={1} colors={f > at(scene, 2, 0.55) ? colors : {}} />
          {opp.map(([i, col]) => {
            const [a, b] = sideOf(HK, i);
            const [c, d] = sideOf(HK, i + 3);
            const pa = hm(lerp(a, b, 0.5)), pb = hm(lerp(c, d, 0.5));
            return <Seg key={i} a={pa} b={pb} color={col} width={5} dash opacity={oc} />;
          })}
        </g>
        <g opacity={ease(f, l33 + 4, 16) * fadeTo(f, l34, 0)}>
          <Tri12 ox={260} oy={620} u={26} color={C.violet} opacity={1} />
          <Tri12 ox={820} oy={620} u={26} color={C.amber} opacity={1} w={HK} odd={false} />
        </g>
      </Stage>
      <Pill x={600} y={110} color={C.amber} style={{ ...fadeUp(f, 6), opacity: ease(f, 6, 10) * p1, fontSize: 52 }}>
        counted twice?
      </Pill>
      <Text x={c1} y={700} w={780} size={46} weight={800} color={C.violet} align="center" style={{ opacity: p1 * ease(f, 20, 10) }}>
        Triangle 1: snip 12
      </Text>
      <Text x={c2} y={700} w={780} size={46} weight={800} color={C.amber} align="center" style={{ opacity: p1 * ease(f, 30, 10) }}>
        Triangle 2: snip 12
      </Text>
      <div style={{ opacity: mid }}>
        <Eq x={880} y={170} size={54} start={l31 + 14} opacity={fadeTo(f, l33, 0)} tex="s_6 + s_1 + s_2 = 12" />
        <Eq x={880} y={260} size={54} start={l31 + 50} opacity={fadeTo(f, l33, 0)} tex="s_1 + s_2 + s_3 = 12" />
        <Eq x={880} y={380} size={54} color={C.red} start={at(scene, 2, 0.15)} opacity={fadeTo(f, l33, 0)} tex="s_6 + \cancel{s_1} + \cancel{s_2} = \cancel{s_1} + \cancel{s_2} + s_3" />
        <Eq x={880} y={480} size={64} color={C.green} start={at(scene, 2, 0.45)} opacity={fadeTo(f, l33, 0)} tex="s_6 = s_3" />
        <Text x={880} y={600} w={900} size={44} weight={800} color={C.primary} style={{ ...fadeUp(f, at(scene, 2, 0.6)), opacity: ease(f, at(scene, 2, 0.6), 10) * fadeTo(f, l33, 0) }}>
          opposite sides match
        </Text>
      </div>
      <div style={{ opacity: ease(f, l33 + 4, 16) * fadeTo(f, l34, 0) }}>
        <Text x={c1} y={760} w={780} size={46} weight={800} color={C.violet} align="center">snips {T1b.snip.map((s) => K0[s - 1]).join(', ')}</Text>
        <Text x={c2} y={760} w={780} size={46} weight={800} color={C.amber} align="center">snips {T2b.snip.map((s) => K0[s - 1]).join(', ')}</Text>
        <Text x={1250} y={380} w={560} size={52} weight={900} color={C.green} style={fadeUp(f, l33 + 40)}>same snips: counted once</Text>
      </div>
      <Eq x={360} y={300} size={110} color={C.green} start={at(scene, 4, 0.3)} tex="1 + 3 + 7 + 12 = 23" />
      <Answer x={1000} y={620} value="B" chime={CHIME} start={done} />
      <Confetti x={1000} y={620} start={done} seed={5} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(150, 740, 56);
  const tp = T1.tips;
  const sh = (i: number) => at(scene, i, 0);
  const aO = fadeTo(f, sh(2), 0);
  const bO = ease(f, sh(2) + 6, 8) * fadeTo(f, sh(4), 0);
  const cO = ease(f, sh(4) + 6, 8) * fadeTo(f, sh(5), 0);
  const dO = ease(f, sh(5) - 4, 10);
  const big = at(scene, 0, 0.1);
  const ctr = (() => { const q = tp.map(m); return [(q[0][0] + q[1][0] + q[2][0]) / 3, (q[0][1] + q[1][1] + q[2][1]) / 3] as Pt; })();
  const tlab = (pa: Pt, pb: Pt): Pt => { const md: Pt = [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2]; const u = unit(sub(md, ctr)); return [md[0] + u[0] * 48, md[1] + u[1] * 48]; };
  const colors: Record<number, string> = f < sh(2)
    ? (f > sh(1) ? { 6: C.blue, 1: C.blue, 2: C.amber, 3: C.violet, 4: C.violet } : {})
    : f < sh(5)
    ? { 1: C.blue, 4: C.blue, 3: C.violet, 6: C.violet, 5: C.green, 2: C.green }
    : f < sh(7)
    ? { 2: C.primary, 4: C.primary, 6: C.primary }
    : {};
  const arrows: [number, number, string][] = [[1, 4, C.blue], [3, 6, C.violet], [5, 2, C.green]];
  const arrO = ease(f, at(scene, 3, 0.1), 16) * fadeTo(f, sh(5), 0);
  const kk = at(scene, 8, 0);
  const rowsK = [[0, 12, 12], [2, 9, 7], [4, 6, 3], [6, 3, 1]];
  const rowStart = [at(scene, 7, 0.45), at(scene, 8, 0.3), at(scene, 8, 0.55), at(scene, 8, 0.78)];
  void kk;
  return (
    <>
      <Stage>
        <HexFig m={m} tags={ease(f, sh(1), 10)} lens={1} colors={colors} />
        <BigTri m={m} tips={tp} opacity={f < sh(5) ? 1 : 0.35} />
        {f < sh(1) && (
          <>
            {([['T', 0, 1], ['T', 1, 2], ['T', 2, 0]] as [string, number, number][]).map(([t, a, b], k) => {
              const pa = m(tp[a]), pb = m(tp[b]);
              return (
                <g key={k} opacity={ease(f, big + k * 12, 10)}>
                  <Seg a={pa} b={pb} color={C.amber} width={9} />
                  <Label p={tlab(pa, pb)} text={t} color={C.amber} size={52} />
                </g>
              );
            })}
          </>
        )}
        {arrows.map(([i, j, col]) => {
          const [a, b] = sideOf(H, i);
          const [c, d] = sideOf(H, j);
          return <Seg key={i} a={m(lerp(a, b, 0.5))} b={m(lerp(c, d, 0.5))} color={col} width={6} dash opacity={arrO} />;
        })}
      </Stage>
      <div style={{ opacity: aO }}>
        <Eq y={130} size={52} start={big} tex="\text{each big side} = T" />
        <Eq y={230} size={50} start={sh(1) + 20} tex="s_6 + s_1 + s_2 = s_2 + s_3 + s_4" />
        <Eq y={320} size={50} color={C.muted} start={sh(1) + 70} tex="2 + 6 + 3 = 3 + 4 + 4" />
      </div>
      <div style={{ opacity: bO }}>
        <Eq y={130} size={50} start={sh(2) + 4} tex="s_6 + s_1 + \cancel{s_2} = \cancel{s_2} + s_3 + s_4" />
        <Eq y={230} size={54} color={C.violet} start={sh(2) + 70} tex="s_1 - s_4 = s_3 - s_6" />
        <Eq y={320} size={54} color={C.muted} start={sh(2) + 120} tex="6 - 4 = 4 - 2" />
        <Eq y={430} size={54} color={C.violet} start={at(scene, 3, 0.12)} tex="s_1 - s_4 = s_3 - s_6 = s_5 - s_2 = k" />
        <Eq y={520} size={54} color={C.green} start={at(scene, 3, 0.5)} tex="6 - 4 = 4 - 2 = 5 - 3 = 2 = k" />
      </div>
      <div style={{ opacity: cO }}>
        <Eq y={170} size={56} start={sh(4) + 8} tex="\text{turn one step: } k \to -k" />
        <Eq y={270} size={56} color={C.primary} start={sh(4) + 60} tex="\text{so make } k \ge 0" />
      </div>
      <div style={{ opacity: dO * fadeTo(f, sh(7) - 8, 0) }}>
        <Eq y={130} size={50} start={sh(5) + 6} tex="2 \times (\text{short sides}) + 3k = 24" />
        <Eq y={220} size={50} color={C.muted} start={sh(5) + 56} tex="2 \times 9 + 3 \times 2 = 24" />
        <Eq y={340} size={52} start={sh(6) + 16} tex="3k \text{ even and } 3k \le 18" />
        <Eq y={440} size={60} color={C.green} start={sh(6) + 100} tex="k \in \{0, 2, 4, 6\}" />
      </div>
      <div style={{ opacity: ease(f, sh(7) - 6, 10) }}>
        {['k', 'short total', 'ways'].map((h, i) => (
          <Text key={h} x={[940, 1240, 1580][i]} y={125} w={320} size={44} weight={800} color={C.muted} align="center" style={fadeUp(f, sh(7))}>{h}</Text>
        ))}
        {rowsK.map((r, i) =>
          r.map((v, j) => (
            <Text key={`${i}-${j}`} x={[940, 1240, 1580][j]} y={215 + i * 85} w={320} size={60} weight={900} color={i === 0 ? C.amber : C.ink} align="center" style={fadeUp(f, rowStart[i])}>{v}</Text>
          )),
        )}
        <Eq y={590} size={52} color={C.green} start={at(scene, 9, 0.1)} tex="\text{Solution 2: } 12 + 7 + 3 + 1 = 23" />
        <Eq y={680} size={52} color={C.violet} start={at(scene, 9, 0.4)} tex="\text{Solution 1: } 1 + 3 + 7 + 12 = 23" />
      </div>
    </>
  );
};

const Card: React.FC<{ x: number; y: number; start: number; letter: string; value: string; children: React.ReactNode }> = ({ x, y, start, letter, value, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 860, height: 330, background: C.card, border: `5px solid ${C.red}`, borderRadius: 28, boxShadow: '0 8px 30px rgba(239,67,67,0.12)', ...fadeUp(f, start, 12) }}>
      <div style={{ position: 'absolute', left: 28, top: 20, background: C.red, color: '#fff', fontSize: 44, fontWeight: 900, borderRadius: 999, padding: '6px 30px' }}>
        {letter} · {value} ✗
      </div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = [60, 980];
  return (
    <>
      <Card x={X[0]} y={130} start={4} letter="E" value="133">
        <Text x={30} y={105} w={800} size={46} weight={800}>every ordered list counts</Text>
        <Eq x={30} y={170} size={50} color={C.red} start={at(scene, 1, 0.2)} tex="6 \text{ turns} \times 2 \text{ flips} = 12 \text{ lists}" />
        <svg viewBox="0 0 860 330" style={{ position: 'absolute', left: 0, top: 0, width: 860, height: 330 }}>
          {range(12).map((i) => {
            const cm = mk(60 + i * 68, 278, 6);
            return (
              <g key={i} opacity={ease(f, at(scene, 1, 0.1 + i * 0.05), 8)}>
                <Poly pts={copyPts(i % 6, i >= 6).map(cm)} color={C.red} width={3} fill={C.red} fillOpacity={0.12} />
              </g>
            );
          })}
        </svg>
      </Card>
      <Card x={X[1]} y={130} start={at(scene, 2, 0)} letter="D" value="44">
        <Eq x={30} y={110} size={54} color={C.red} start={at(scene, 2, 0.25)} tex="133 \div 3 \approx 44.3" />
        <Eq x={30} y={205} size={46} start={at(scene, 3, 0.25)} tex="\text{copies: } 1, 2, 3, 6 \text{ or } 12" />
      </Card>
      <Card x={X[0]} y={490} start={at(scene, 4, 0)} letter="C" value="34">
        <Text x={30} y={105} w={800} size={46} weight={800}>turns only, no flips</Text>
        <Eq x={30} y={190} size={50} color={C.red} start={at(scene, 5, 0.3)} tex="11 \times 2 + 12 = 34" />
      </Card>
      <Card x={X[1]} y={490} start={at(scene, 6, 0)} letter="A" value="11">
        <Eq x={30} y={110} size={56} start={at(scene, 6, 0.2)} tex="1 + 3 + 7 \;{\color{#c4c9d4} + 12} = 11" />
        <Text x={30} y={215} w={800} size={44} weight={800} color={C.muted} style={fadeUp(f, at(scene, 6, 0.5))}>row 12 forgotten</Text>
      </Card>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(120, 700, 60);
  return (
    <>
      <Stage>
        <HexFig m={m} lens={0} />
        <HexArcs m={m} opacity={1} r={30} />
      </Stage>
      <Text x={1000} y={200} w={820} size={64} weight={900} color={C.violet} style={fadeUp(f, 6)}>Your turn!</Text>
      <Text x={1000} y={310} w={820} size={54} weight={800} style={fadeUp(f, at(scene, 0, 0.35))}>Same 120° angles, whole-number sides.</Text>
      <Eq x={1000} y={470} size={90} color={C.primary} start={at(scene, 0, 0.6)} tex="\text{perimeter} = 30" />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const done = at(scene, 3, 1) - 25;
  const cards = [
    { s: 3, n: '1' },
    { s: 6, n: '3' },
    { s: 9, n: '7' },
    { s: 12, n: '12' },
    { s: 15, n: '19' },
  ];
  const top = ease(f, 0, 6) * fadeTo(f, at(scene, 1, 0.2), 0.35);
  return (
    <>
      <div style={{ opacity: top }}>
        <Eq x={130} y={130} size={52} start={4} tex="s = 3T - 30" />
        <Eq x={130} y={207} size={52} start={at(scene, 0, 0.2)} tex="s \le 15, \text{ in steps of } 3" />
        <Eq x={130} y={284} size={52} color={C.violet} start={at(scene, 0, 0.5)} tex="s = 3, 6, 9, 12, 15" />
        <Eq x={130} y={361} size={52} color={C.violet} start={at(scene, 0, 0.75)} tex="T = 11, 12, 13, 14, 15" />
      </div>
      {cards.map((c, i) => {
        const isNew = i === 4;
        const st = isNew ? at(scene, 1, 0.55) : at(scene, 1, 0.12 + i * 0.1);
        const x = 130 + i * 345;
        const show = isNew ? (f >= at(scene, 2, 0.4) ? c.n : '?') : c.n;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: 480, width: 320, height: 150, background: C.card, border: `5px solid ${isNew ? C.amber : C.line}`, borderRadius: 24, textAlign: 'center', ...fadeUp(f, st, 12) }}>
            <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginTop: 6 }}>s = {c.s}</div>
            <div style={{ fontSize: 76, fontWeight: 900, color: isNew ? C.amber : C.primary, lineHeight: 1.05 }}>{show}</div>
          </div>
        );
      })}
      <Eq x={400} y={665} size={54} color={C.amber} start={at(scene, 2, 0.5)} tex="15: \; 7 + 5 + 4 + 2 + 1 = 19" />
      <Eq x={190} y={745} size={60} color={C.green} start={at(scene, 3, 0.35)} tex="1 + 3 + 7 + 12 + 19 = 42" />
      <Answer x={1640} y={290} value="42" chime={CHIME} start={done} />
      <Confetti x={1640} y={290} start={done} seed={9} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 1, 0.05), 0);
  const steps = [
    { n: '1', t: 'Snip a big triangle', c: C.violet },
    { n: '2', t: 'Keep the lighter snip', c: C.amber },
    { n: '3', t: 'List snip sizes row by row', c: C.primary },
  ];
  const tm = mk(0, 0, 22);
  return (
    <>
      <div style={{ opacity: out }}>
        {steps.map((s, i) => (
          <div key={i} style={{ position: 'absolute', left: 110 + i * 590, top: 230, width: 540, height: 470, background: C.card, borderRadius: 36, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 0, 0.15 + i * 0.25), 14) }}>
            <div style={{ position: 'absolute', left: 36, top: 30, width: 76, height: 76, borderRadius: 38, background: s.c, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{s.n}</div>
            <div style={{ position: 'absolute', left: 36, top: 140, width: 470, fontSize: 52, fontWeight: 900, lineHeight: 1.2, color: s.c }}>{s.t}</div>
            <svg viewBox="0 0 540 470" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
              {i === 0 && (
                <g transform="translate(170 440)">
                  <Poly pts={([[0, 0], [11, 0], [5.5, 5.5 * S3]] as Pt[]).map((p) => [p[0] * 18, -p[1] * 18] as Pt)} color={C.muted} width={5} dashed />
                  <Poly pts={H.map((p) => [(p[0]) * 18, -p[1] * 18] as Pt)} color={C.ink} width={5} fill={C.violet} fillOpacity={0.15} />
                </g>
              )}
              {i === 1 && <text x={270} y={370} fontFamily={NUNITO} fontWeight={900} fontSize={110} fill={C.amber} textAnchor="middle">≤ 12</text>}
              {i === 2 && range(3).map((j) => <rect key={j} x={110} y={310 + j * 46} width={320 - j * 70} height={30} rx={10} fill={C.primary} opacity={0.35 + j * 0.2} />)}
            </svg>
          </div>
        ))}
        {void tm}
      </div>
      <SignOff start={at(scene, 1, 0.1)} text="Now try perimeter 36 without me!" />
      <Confetti x={960} y={380} start={at(scene, 1, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('How many different hexagons? Perimeter 24, every angle 120°.'),
  'sol1-snip': Sol1Snip,
  'sol1-two': Sol1Two,
  'sol1-rows': Sol1Rows,
  'sol1-tie': Sol1Tie,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause('Same angles, perimeter 30: how many hexagons?'),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the hexagon with its big triangle dashed around it, snips shaded, two 120° arcs. No answer.
export const Thumb: React.FC = () => {
  const m = mk(50, 600, 52);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span key="a"><span style={{ color: C.red }}>133</span>?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <BigTri m={m} tips={T1.tips} color={C.muted} />
        <Corners m={m} corners={T1.corners} color={C.violet} opacity={1} />
        <Poly pts={H.map(m)} color={C.ink} width={10} fill={C.card} fillOpacity={0.6} />
        <HexArcs m={m} w={H} opacity={1} which={[2, 4]} r={50} width={12} />
      </svg>
    </ThumbFrame>
  );
};
