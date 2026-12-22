import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Choices, Confetti, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-hexagon-sides-one-to-six';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (screen px, y down) ----------
const D2R = Math.PI / 180;
const GEN = [2, 4, 4, 3, 3, 5]; // generic teaching hexagon: sides AB..FA, no 1..6 order, not mirror-symmetric
const SC = 55;
const DY = -50; // whole figure shifted up so braces and labels stay above the captions
/** Vertices of the equiangular hexagon with sides s (AB first, going right, then counter-clockwise on screen). */
const verts = (s: number[], sc: number, ox: number, oy: number): Pt[] => {
  const out: Pt[] = [];
  let x = ox, y = oy;
  s.forEach((L, k) => {
    out.push([x, y]);
    x += L * sc * Math.cos(60 * k * D2R);
    y -= L * sc * Math.sin(60 * k * D2R);
  });
  return out;
};
const V = verts(GEN, SC, 435, 800 + DY); // A..F
const NAMES = ['AB', 'BC', 'CD', 'DE', 'EF', 'FA'];
const LET = ['A', 'B', 'C', 'D', 'E', 'F'];
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
const mul = (a: Pt, k: number): Pt => [a[0] * k, a[1] * k];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const unit = (v: Pt): Pt => {
  const l = Math.hypot(v[0], v[1]);
  return [v[0] / l, v[1] / l];
};
const inter = (a: Pt, b: Pt, c: Pt, d: Pt): Pt => {
  const r = sub(b, a), s = sub(d, c);
  const den = r[0] * s[1] - r[1] * s[0];
  const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den;
  return [a[0] + t * r[0], a[1] + t * r[1]];
};
const centroid = (w: Pt[]): Pt => [w.reduce((s, p) => s + p[0], 0) / w.length, w.reduce((s, p) => s + p[1], 0) / w.length];
const sideOf = (w: Pt[], i: number): [Pt, Pt] => [w[i], w[(i + 1) % 6]];
const outward = (w: Pt[], i: number): Pt => {
  const [a, b] = sideOf(w, i);
  return unit(sub(lerp(a, b, 0.5), centroid(w)));
};

// big triangle from extending AB, CD, EF
const [A, B, Cc, D, E, F] = V;
const Q = inter(A, B, Cc, D);
const R = inter(Cc, D, E, F);
const P = inter(E, F, A, B);
const BIG = [P, Q, R];
const CORNERS: Pt[][] = [[B, Q, Cc], [D, R, E], [F, A, P]]; // sides BC, DE, FA
const COL_BC = C.blue, COL_DE = C.amber, COL_FA = '#d6409f';
const TEAL = C.primary, PURP = C.violet;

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

const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; color: string; opacity?: number; width?: number; text?: string; tsize?: number; dash?: boolean }> = ({ v, a, b, r = 40, color, opacity = 1, width = 6, text, tsize = 40, dash }) => {
  if (opacity <= 0) return null;
  const ua = unit(sub(a, v)), ub = unit(sub(b, v));
  const p1: Pt = [v[0] + ua[0] * r, v[1] + ua[1] * r];
  const p2: Pt = [v[0] + ub[0] * r, v[1] + ub[1] * r];
  const sweep = ua[0] * ub[1] - ua[1] * ub[0] > 0 ? 1 : 0;
  const bis = unit([ua[0] + ub[0], ua[1] + ub[1]]);
  return (
    <g opacity={opacity}>
      <path d={`M ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${sweep} ${p2[0]} ${p2[1]}`} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeDasharray={dash ? '8 8' : undefined} />
      {text && <Label p={[v[0] + bis[0] * (r + 40), v[1] + bis[1] * (r + 40)]} text={text} color={color} size={tsize} />}
    </g>
  );
};

/** 120° arcs at every corner of hexagon w. */
const HexArcs: React.FC<{ w?: Pt[]; opacity: number; r?: number; width?: number; labelAt?: number }> = ({ w = V, opacity, r = 34, width = 6, labelAt = -1 }) => (
  <g>
    {range(6).map((i) => (
      <Arc key={i} v={w[i]} a={w[(i + 5) % 6]} b={w[(i + 1) % 6]} r={r} color={PURP} opacity={opacity} width={width} text={i === labelAt ? '120°' : undefined} tsize={36} />
    ))}
  </g>
);

type HexProps = {
  w?: Pt[];
  prog?: number;
  colors?: Record<number, string>;
  labels?: Record<number, string>; // side index -> text ("1", "?", "AB", ...)
  labelColors?: Record<number, string>;
  labelSize?: number;
  labelOff?: number;
  letters?: number; // opacity of the vertex letters A..F
  fill?: string;
  opacity?: number;
  width?: number;
};
const HexFig: React.FC<HexProps> = ({ w = V, prog = 1, colors = {}, labels = {}, labelColors = {}, labelSize = 48, labelOff = 42, letters = 1, fill = C.card, opacity = 1, width = 7 }) => {
  const c = centroid(w);
  return (
    <g opacity={opacity}>
      <Poly pts={w} color={C.ink} width={width} fill={fill} fillOpacity={1} progress={prog} />
      {Object.entries(colors).map(([i, col]) => {
        const [a, b] = sideOf(w, Number(i));
        return <Seg key={i} a={a} b={b} color={col} width={width + 5} p={prog} />;
      })}
      {Object.entries(labels).map(([i, t]) => {
        const [a, b] = sideOf(w, Number(i));
        const n = outward(w, Number(i));
        return <Label key={i} p={add(lerp(a, b, 0.5), mul(n, labelOff))} text={t} size={labelSize} color={labelColors[Number(i)] ?? colors[Number(i)] ?? C.ink} opacity={prog} />;
      })}
      {letters > 0 && w.map((p, i) => <Label key={i} p={add(p, mul(unit(sub(p, c)), 34))} text={LET[i]} size={40} color={C.muted} opacity={letters * prog} />)}
    </g>
  );
};

const Tick: React.FC<{ a: Pt; b: Pt; n: number; color: string; opacity?: number }> = ({ a, b, n, color, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const mid = lerp(a, b, 0.5);
  const d = unit(sub(b, a));
  const nn: Pt = [-d[1], d[0]];
  return (
    <g opacity={opacity} stroke={color} strokeWidth={5} strokeLinecap="round">
      {range(n).map((k) => {
        const c = add(mid, mul(d, (k - (n - 1) / 2) * 13));
        return <line key={k} x1={c[0] - nn[0] * 14} y1={c[1] - nn[1] * 14} x2={c[0] + nn[0] * 14} y2={c[1] + nn[1] * 14} />;
      })}
    </g>
  );
};

/** A bracket parallel to a→b, `off` px outward (n), with a label. */
const Brace: React.FC<{ a: Pt; b: Pt; n: Pt; off?: number; label: string; color?: string; opacity: number; size?: number }> = ({ a, b, n, off = 30, label, color = C.ink, opacity, size = 42 }) => {
  if (opacity <= 0) return null;
  const a2 = add(a, mul(n, off)), b2 = add(b, mul(n, off));
  const a3 = add(a, mul(n, off - 10)), b3 = add(b, mul(n, off - 10));
  return (
    <g opacity={opacity}>
      <path d={`M ${a3[0]} ${a3[1]} L ${a2[0]} ${a2[1]} L ${b2[0]} ${b2[1]} L ${b3[0]} ${b3[1]}`} stroke={color} strokeWidth={5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <Label p={add(lerp(a, b, 0.5), mul(n, off + 36))} text={label} color={color} size={size} />
    </g>
  );
};

const DoubleArrow: React.FC<{ a: Pt; b: Pt; color: string; opacity: number }> = ({ a, b, color, opacity }) => {
  if (opacity <= 0) return null;
  const d = unit(sub(b, a));
  const nn: Pt = [-d[1], d[0]];
  const head = (tip: Pt, s: number) => {
    const p1 = add(tip, add(mul(d, -s * 20), mul(nn, 11)));
    const p2 = add(tip, add(mul(d, -s * 20), mul(nn, -11)));
    return `M ${p1[0]} ${p1[1]} L ${tip[0]} ${tip[1]} L ${p2[0]} ${p2[1]}`;
  };
  return (
    <g opacity={opacity} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={head(b, 1)} />
      <path d={head(a, -1)} />
    </g>
  );
};

const OkIcon: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 60 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={C.primary} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const NoIcon: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 60 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={C.red} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

/** KaTeX with side names (AB, FA, ...) set upright. */
const tx = (s: string) => s.replace(/\b([A-F]{2})\b/g, '\\mathrm{$1}');
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = 900, size = 54, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tx(tex)} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; opacity?: number; children: React.ReactNode }> = ({ x, y, start, color = C.violet, size = 52, opacity = 1, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: C.card, border: `4px solid ${color}`, color, borderRadius: 18, padding: '2px 22px', fontSize: size, fontWeight: 900, ...s, opacity: (s.opacity as number) * opacity }}>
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

const SHORT_FIRST = [0, 2, 4]; // AB, CD, EF are the short sides
const shortCols = (): Record<number, string> => ({ 0: TEAL, 1: PURP, 2: TEAL, 3: PURP, 4: TEAL, 5: PURP });

/** A true-shape hexagon for an order of side lengths (AB first), bottom-centred at (cx, bottom). */
const orderPts = (order: number[], sc: number, cx: number, bottom: number): Pt[] => {
  const raw = verts(order, sc, 0, 0);
  const xs = raw.map((p) => p[0]);
  const bx = (Math.min(...xs) + Math.max(...xs)) / 2;
  return raw.map((p): Pt => [p[0] - bx + cx, p[1] + bottom]);
};
const OrderHex: React.FC<{ order: number[]; sc?: number; cx: number; bottom: number; start: number; textSize?: number; numbers?: boolean; color?: string; textColor?: string; textGap?: number }> = ({ order, sc = 28, cx, bottom, start, textSize = 48, numbers = false, color, textColor = C.ink, textGap = 12 }) => {
  const f = useCurrentFrame();
  const w = orderPts(order, sc, cx, bottom);
  const p = ease(f, start, 18);
  return (
    <>
      <Stage>
        <Poly pts={w} color={C.ink} width={6} fill={color ?? C.card} fillOpacity={color ? 0.12 : 1} progress={p} />
        {range(6).map((i) => {
          const [a, b] = sideOf(w, i);
          return <Seg key={i} a={a} b={b} color={i % 2 === 0 ? TEAL : PURP} width={10} p={p} />;
        })}
        {numbers && range(6).map((i) => {
          const [a, b] = sideOf(w, i);
          return <Label key={i} p={add(lerp(a, b, 0.5), mul(outward(w, i), 38))} text={String(order[i])} size={48} color={i % 2 === 0 ? TEAL : PURP} opacity={p} />;
        })}
      </Stage>
      <div style={{ position: 'absolute', left: cx - 300, top: bottom + textGap, width: 600, textAlign: 'center', whiteSpace: 'nowrap', opacity: p }}>
        <Tex tex={order.join(',\\,')} size={textSize} color={textColor} />
      </div>
    </>
  );
};

const AnswerChip: React.FC<{ x: number; y: number; start: number; text: string; chime?: boolean }> = ({ x, y, start, text, chime = true }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      {chime && (
        <Sequence from={start} durationInFrames={60} layout="none">
          <Audio src={CHIME} volume={0.3} />
        </Sequence>
      )}
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 190, top: y - 70, width: 380, height: 140, borderRadius: 70, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 92, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', whiteSpace: 'nowrap' }}>
          {text}
        </div>
      )}
    </>
  );
};

// ---------- scenes ----------
const Boards: React.FC<{ opacity?: number; tag: (i: number) => string; pulse?: number }> = ({ opacity = 1, tag, pulse = 0 }) => (
  <g opacity={opacity}>
    {range(6).map((i) => {
      const [a, b] = sideOf(V, i);
      const mid = lerp(a, b, 0.5);
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
      const n = outward(V, i);
      return (
        <g key={i}>
          <rect x={mid[0] - (len - 10) / 2} y={mid[1] - 20} width={len - 10} height={40} rx={9} fill="#c8935a" stroke="#8a5a2b" strokeWidth={5} transform={`rotate(${ang} ${mid[0]} ${mid[1]})`} />
          <Label p={add(mid, mul(n, 58))} text={tag(i)} color={i === 0 ? TEAL : PURP} size={48} />
        </g>
      );
    })}
    {void pulse}
  </g>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.08 * Math.sin(Math.max(0, f - at(scene, 1, 0)) / 5);
  return (
    <>
      <Stage>
        <Boards tag={(i) => (i === 0 ? '1 ft' : '? ft')} />
        {range(6).map((k) => (
          <g key={k}>
            <rect x={1000} y={170 + k * 88} width={(k + 1) * 70} height={44} rx={9} fill="#c8935a" stroke="#8a5a2b" strokeWidth={5} opacity={ease(f, 4 + k * 3, 10)} />
            <Label p={[1000 + (k + 1) * 70 + 70, 192 + k * 88]} text={`${k + 1} ft`} color={C.muted} size={46} opacity={ease(f, 4 + k * 3, 10)} />
          </g>
        ))}
      </Stage>
      <div style={{ position: 'absolute', left: 1000, top: 730, ...fadeUp(f, at(scene, 1, 0.1)), transform: `scale(${pulse})`, transformOrigin: 'left center', fontSize: 70, fontWeight: 900, color: C.violet, whiteSpace: 'nowrap' }}>
        How many orders? <span style={{ color: C.red }}>?</span>
      </div>
    </>
  );
};

const QuestionHex: React.FC<{ showOne: number; arcs?: number }> = ({ showOne, arcs = 0 }) => (
  <Stage>
    <HexFig labels={{ 0: showOne > 0 ? '1' : '?', 1: '?', 2: '?', 3: '?', 4: '?', 5: '?' }} labelColors={{ 0: showOne > 0 ? TEAL : PURP, 1: PURP, 2: PURP, 3: PURP, 4: PURP, 5: PURP }} colors={showOne > 0 ? { 0: TEAL } : {}} />
    <HexArcs opacity={arcs} />
  </Stage>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const one = ease(f, at(scene, 2, 0.5), 10);
  return (
    <>
      <QuestionHex showOne={one} />
      <div style={{ position: 'absolute', left: 870, top: 110, width: 990, height: 700, background: C.card, borderRadius: 36, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', ...fadeUp(f, 4) }} />
      <Text x={910} y={140} w={920} size={52} weight={800} style={fadeUp(f, 6)}>
        Hexagon ABCDEF, <span style={{ color: PURP }}>equal angles</span>
      </Text>
      <Text x={910} y={225} w={920} size={48} weight={700} style={fadeUp(f, at(scene, 1, 0))}>
        Sides, in some order:
      </Text>
      {range(6).map((k) => (
        <Chip key={k} x={910 + k * 142} y={300} start={at(scene, 1, 0.3 + k * 0.1)} color={PURP}>
          {k + 1}
        </Chip>
      ))}
      <Text x={910} y={420} w={920} size={54} weight={900} color={TEAL} style={fadeUp(f, at(scene, 2, 0.45))}>
        AB = 1. How many orders?
      </Text>
      <Choices x={910} y={560} start={(i) => [at(scene, 3, 0.05), at(scene, 3, 0.45), at(scene, 3, 0.8), at(scene, 4, 0.05), at(scene, 4, 0.6)][i]} items={['2', '4', '6', '8', '12']} />
      <Vantee x={1360} y={690} start={at(scene, 5, 0.1)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const arcs = ease(f, at(scene, 0, 0.15), 14);
  const l1 = at(scene, 1, 0);
  const walk = (f - at(scene, 1, 0.25)) / ((scene.lines[1].frames * 0.6) / 5); // which of BC..FA is lit
  const cur = Math.floor(walk);
  const slotStart = at(scene, 1, 0.05);
  return (
    <>
      <Stage>
        <HexFig labels={{ 0: '1' }} colors={{ 0: TEAL, ...(Object.fromEntries(range(5).map((k) => [k + 1, k <= cur && walk >= 0 ? C.amber : undefined]).filter((e) => e[1])) as Record<number, string>) }} />
        <HexArcs opacity={arcs} labelAt={3} />
        {walk >= 0 && cur < 5 && (() => {
          const [a, b] = sideOf(V, cur + 1);
          const m = lerp(a, b, 0.5);
          const d = unit(sub(b, a));
          const n: Pt = [-d[1], d[0]];
          const tip = add(m, mul(d, 24));
          return <path d={`M ${add(m, add(mul(d, -16), mul(n, 18))).join(' ')} L ${tip.join(' ')} L ${add(m, add(mul(d, -16), mul(n, -18))).join(' ')}`} stroke={C.red} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
        })()}
      </Stage>
      <Text x={900} y={150} w={900} size={60} weight={900} color={PURP} style={fadeUp(f, at(scene, 0, 0.3))}>
        every corner: 120°
      </Text>
      <Text x={900} y={290} w={900} size={46} weight={800} color={C.muted} style={fadeUp(f, slotStart)}>
        an order, going around from B:
      </Text>
      {range(6).map((k) => (
        <div key={k} style={{ position: 'absolute', left: 900 + k * 150, top: 360, width: 120, ...fadeUp(f, slotStart + 6 + k * 3, 10) }}>
          <div style={{ fontSize: 36, fontWeight: 800, color: C.muted, textAlign: 'center' }}>{NAMES[k]}</div>
          <div style={{ height: 110, borderRadius: 18, border: `4px solid ${k === 0 ? TEAL : k - 1 === cur && walk >= 0 ? C.amber : C.line}`, background: C.card, textAlign: 'center', fontSize: 70, fontWeight: 900, color: k === 0 ? TEAL : C.muted, lineHeight: '104px' }}>
            {k === 0 ? '1' : '_'}
          </div>
        </div>
      ))}
      {void l1}
    </>
  );
};

const makePause = (prompt: string, withHex = true): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {withHex && (
        <Stage>
          <HexFig labels={{ 0: '1' }} colors={{ 0: TEAL }} />
          <HexArcs opacity={1} />
        </Stage>
      )}
      <Text x={1330} y={110} w={900} size={50} align="center" weight={800} style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <Countdown scene={scene} seconds={5} x={1330} y={560} tick={TICK} />
    </>
  );
};

const Sol1Snip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ext = ease(f, at(scene, 1, 0.15), 50);
  const arcs = ease(f, at(scene, 2, 0.5), 14);
  const baseArcs = ease(f, at(scene, 2, 0.05), 14);
  const fills = ease(f, at(scene, 2, 0.4), 18);
  const l3 = ease(f, at(scene, 3, 0.15), 14);
  const green = ease(f, at(scene, 4, 0.3), 14);
  const bot = ease(f, at(scene, 5, 0.3), 14);
  const rgt = ease(f, at(scene, 6, 0.0), 14);
  const lft = ease(f, at(scene, 6, 0.5), 14);
  const cols = [COL_BC, COL_DE, COL_FA];
  const colored = { 1: COL_BC, 3: COL_DE, 5: COL_FA };
  const sideCols = l3 > 0 ? colored : {};
  const cen = centroid(BIG);
  const nrm = (a: Pt, b: Pt): Pt => unit(sub(lerp(a, b, 0.5), cen));
  const bn = nrm(P, Q), rn = nrm(Q, R), ln = nrm(R, P);
  // pieces of the big sides: bottom P-A-B-Q, right Q-C-D-R, left R-E-F-P
  const bottomPts = [P, A, B, Q], rightPts = [Q, Cc, D, R], leftPts = [R, E, F, P];
  const bottomL = [['FA', COL_FA], ['AB', C.ink], ['BC', COL_BC]] as const;
  const rightL = [['BC', COL_BC], ['CD', C.ink], ['DE', COL_DE]] as const;
  const leftL = [['DE', COL_DE], ['EF', C.ink], ['FA', COL_FA]] as const;
  return (
    <>
      <Stage>
        <HexFig colors={sideCols} letters={fadeTo(f, at(scene, 5, 0.1), 0)} />
        {/* extensions */}
        <Seg a={A} b={P} color={C.muted} dash width={6} p={ext} />
        <Seg a={B} b={Q} color={C.muted} dash width={6} p={ext} />
        <Seg a={Cc} b={Q} color={C.muted} dash width={6} p={ext} />
        <Seg a={D} b={R} color={C.muted} dash width={6} p={ext} />
        <Seg a={E} b={R} color={C.muted} dash width={6} p={ext} />
        <Seg a={F} b={P} color={C.muted} dash width={6} p={ext} />
        {ext >= 1 && (
          <>
            <Label p={add(P, [-34, 20])} text="P" color={C.muted} size={42} />
            <Label p={add(Q, [34, 20])} text="Q" color={C.muted} size={42} />
            <Label p={add(R, [0, -36])} text="R" color={C.muted} size={42} />
          </>
        )}
        {range(3).map((k) => (
          <Poly key={k} pts={CORNERS[k]} color={cols[k]} width={4} fill={cols[k]} fillOpacity={0.3} opacity={fills} />
        ))}
        {[[B, Q, Cc], [Cc, Q, B], [D, R, E], [E, R, D], [F, A, P], [A, P, F]].map(([v, o, t], k) => (
          <Arc key={`ba${k}`} v={v as Pt} a={o as Pt} b={t as Pt} r={30} color={C.red} opacity={baseArcs} width={5} />
        ))}
        {range(3).map((k) => (
          <Arc key={k} v={BIG[k]} a={BIG[(k + 1) % 3]} b={BIG[(k + 2) % 3]} r={56} color={C.red} opacity={arcs} text="60°" tsize={36} />
        ))}
        {/* equal sides of the corner triangles, tick-marked on the big sides */}
        {[[B, Q, Cc, 1], [D, R, E, 2], [F, A, P, 3]].map(([x, y, z, n], k) => {
          const pts = [x, y, z] as Pt[];
          const col = cols[k];
          return (
            <g key={k}>
              <Tick a={pts[0]} b={pts[1]} n={n as number} color={col} opacity={l3} />
              <Tick a={pts[1]} b={pts[2]} n={n as number} color={col} opacity={l3} />
              <Tick a={pts[2]} b={pts[0]} n={n as number} color={col} opacity={l3} />
            </g>
          );
        })}
        {/* big triangle outline turns green */}
        {range(3).map((k) => (
          <Seg key={k} a={BIG[k]} b={BIG[(k + 1) % 3]} color={C.green} width={9} p={green} />
        ))}
        {/* braces */}
        {range(3).map((k) => <Brace key={`b${k}`} a={bottomPts[k]} b={bottomPts[k + 1]} n={bn} off={30} label={bottomL[k][0]} color={bottomL[k][1]} opacity={bot} />)}
        {range(3).map((k) => <Brace key={`r${k}`} a={rightPts[k]} b={rightPts[k + 1]} n={rn} off={30} label={rightL[k][0]} color={rightL[k][1]} opacity={rgt} />)}
        {range(3).map((k) => <Brace key={`l${k}`} a={leftPts[k]} b={leftPts[k + 1]} n={ln} off={30} label={leftL[k][0]} color={leftL[k][1]} opacity={lft} />)}
      </Stage>
      <Text x={920} y={120} w={900} size={52} weight={800} color={C.muted} style={fadeUp(f, at(scene, 0, 0.5))}>
        draw a bigger, friendlier shape
      </Text>
      <Text x={920} y={205} w={900} size={52} weight={800} color={C.red} style={fadeUp(f, at(scene, 2, 0.1))}>
        outside angle: 180° − 120° = 60°
      </Text>
      <Text x={920} y={285} w={900} size={52} weight={800} color={PURP} style={fadeUp(f, at(scene, 2, 0.6))}>
        corner triangles: equilateral
      </Text>
      <Text x={920} y={365} w={900} size={52} weight={800} color={C.green} style={fadeUp(f, at(scene, 4, 0.3))}>
        big triangle: equilateral too
      </Text>
      <Eq y={470} x={920} size={60} color={C.ink} start={at(scene, 5, 0.3)} tex="FA + AB + BC" />
      <Eq y={560} x={920} size={60} color={C.ink} start={at(scene, 6, 0.0)} tex="BC + CD + DE" />
      <Eq y={650} x={920} size={60} color={C.ink} start={at(scene, 6, 0.5)} tex="DE + EF + FA" />
    </>
  );
};

const Sol1Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 3, 0);
  const strike1 = ease(f, at(scene, 0, 0.45), 10);
  const strike2 = ease(f, at(scene, 2, 0.35), 10);
  const arrows = ease(f, at(scene, 3, 0.5), 14);
  const mids = range(6).map((i) => lerp(...sideOf(V, i), 0.5));
  const pairs: [number, number, string][] = [[0, 3, TEAL], [2, 5, C.amber], [4, 1, PURP]];
  return (
    <>
      <Stage>
        <HexFig labels={Object.fromEntries(NAMES.map((n, i) => [i, n]))} labelSize={40} labelOff={40} letters={0.0} />
        {pairs.map(([i, j, col], k) => (
          <DoubleArrow key={k} a={lerp(mids[i], mids[j], 0.2)} b={lerp(mids[i], mids[j], 0.8)} color={col} opacity={arrows * ease(f, l3 + 30 + k * 18, 10)} />
        ))}
      </Stage>
      <div style={{ position: 'absolute', left: 880, top: 105, whiteSpace: 'nowrap', ...fadeUp(f, 4) }}>
        <div style={{ position: 'relative' }}>
          <div style={{ opacity: 1 - strike1 }}><Tex tex={tx('FA + AB + BC = BC + CD + DE')} size={46} /></div>
          <div style={{ position: 'absolute', left: 0, top: 0, opacity: strike1 }}><Tex tex={tx('FA + AB + \\cancel{BC} = \\cancel{BC} + CD + DE')} size={46} /></div>
        </div>
      </div>
      <Eq y={180} x={880} size={46} start={at(scene, 0, 0.7)} tex="FA + AB = CD + DE" />
      <Eq y={260} x={880} size={46} start={at(scene, 1, 0.5)} tex="AB - DE = CD - FA" color={C.violet} />
      <div style={{ position: 'absolute', left: 880, top: 345, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 2, 0.05)) }}>
        <div style={{ position: 'relative' }}>
          <div style={{ opacity: 1 - strike2 }}><Tex tex={tx('BC + CD + DE = DE + EF + FA')} size={46} /></div>
          <div style={{ position: 'absolute', left: 0, top: 0, opacity: strike2 }}><Tex tex={tx('BC + CD + \\cancel{DE} = \\cancel{DE} + EF + FA')} size={46} /></div>
        </div>
      </div>
      <Eq y={420} x={880} size={46} start={at(scene, 2, 0.5)} tex="BC + CD = EF + FA" />
      <Eq y={500} x={880} size={46} start={at(scene, 2, 0.7)} tex="CD - FA = EF - BC" color={C.violet} />
      <div style={{ position: 'absolute', left: 870, top: 610, border: `6px solid ${C.green}`, borderRadius: 24, padding: '12px 26px', background: C.card, whiteSpace: 'nowrap', ...fadeUp(f, l3 + 6) }}>
        <Tex tex={tx('AB - DE = CD - FA = EF - BC')} size={50} color={C.green} />
      </div>
      <Text x={880} y={740} w={950} size={42} weight={800} color={C.muted} style={fadeUp(f, l3 + 40)}>
        same gap, across the hexagon
      </Text>
    </>
  );
};

type PairRowDef = { partner: number; gap: number; items: { tex: string; color?: string }[]; ok: boolean };
const ROWS_MAIN: PairRowDef[] = [
  { partner: 2, gap: 1, items: [{ tex: '(1,2)' }, { tex: '(3,4)' }, { tex: '(5,6)' }], ok: true },
  { partner: 3, gap: 2, items: [{ tex: '(1,3)' }, { tex: '(2,4)' }, { tex: '5 \\text{ needs } 7', color: C.red }], ok: false },
  { partner: 4, gap: 3, items: [{ tex: '(1,4)' }, { tex: '(2,5)' }, { tex: '(3,6)' }], ok: true },
  { partner: 5, gap: 4, items: [{ tex: '(1,5)' }, { tex: '(2,6)' }, { tex: '3 \\text{ alone}', color: C.red }], ok: false },
  { partner: 6, gap: 5, items: [{ tex: '(1,6)' }, { tex: '\\text{nobody else}', color: C.red }], ok: false },
];
const PairRow: React.FC<{ def: PairRowDef; y: number; start: number; end: number; x?: number; gapX?: number; itemsX?: number; itemW?: number; size?: number; iconX?: number }> = ({ def, y, start, end, x = 110, gapX = 330, itemsX = 560, itemW = 270, size = 56, iconX }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color: C.ink, ...fadeUp(f, start) }}>1 ↔ {def.partner}</div>
      <div style={{ position: 'absolute', left: gapX, top: y + 6, whiteSpace: 'nowrap', fontSize: Math.max(size - 4, 48), fontWeight: 800, color: C.muted, ...fadeUp(f, start + 6) }}>gap {def.gap}</div>
      {def.items.map((it, k) => {
        const s = start + 10 + Math.round(((end - start) * (0.15 + k * 0.22)));
        return (
          <div key={k} style={{ position: 'absolute', left: itemsX + k * itemW, top: y, whiteSpace: 'nowrap', ...fadeUp(f, s, 10) }}>
            <Tex tex={it.tex} size={size} color={it.color ?? C.ink} />
          </div>
        );
      })}
      {def.ok ? <OkIcon x={iconX ?? itemsX + 3 * itemW + 20} y={y + 4} start={start + Math.round((end - start) * 0.8)} /> : <NoIcon x={iconX ?? itemsX + 3 * itemW + 20} y={y + 4} start={start + Math.round((end - start) * 0.8)} />}
    </>
  );
};

const Sol1Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={110} y={138} w={900} size={56} weight={900} color={PURP} style={fadeUp(f, at(scene, 1, 0.1))}>
        Who sits across from 1?
      </Text>
      {range(6).map((k) => (
        <Chip key={k} x={1000 + k * 120} y={138} start={at(scene, 0, 0.2 + k * 0.1)} color={k === 0 ? TEAL : PURP} size={54}>
          {k + 1}
        </Chip>
      ))}
      {ROWS_MAIN.map((r, i) => (
        <PairRow key={i} def={r} y={250 + i * 95} start={at(scene, 2 + i, 0.02)} end={at(scene, 2 + i, 0.95)} />
      ))}
      <div style={{ position: 'absolute', left: 560, top: 730, ...fadeUp(f, at(scene, 6, 0.75)), whiteSpace: 'nowrap', background: C.green, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 54, fontWeight: 900 }}>
        2 splits: gap 1 and gap 3
      </div>
    </>
  );
};

const Sol1Place: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cols = f >= at(scene, 1, 0.4) ? shortCols() : { 0: TEAL };
  const leftO = 1 - 0.85 * ease(f, at(scene, 4, 0.0), 14);
  const gone = 1 - ease(f, at(scene, 6, 0.1), 12);
  const panel1 = fadeTo(f, at(scene, 3, 0.0), 0, 10);
  const sweepAt = (i: number) => at(scene, 2, 0.1 + i * 0.12);
  const big = 1.0;
  const h2 = ease(f, at(scene, 5, 0.0), 14);
  const answerAt = at(scene, 6, 0.9);
  return (
    <>
      <div style={{ opacity: leftO * gone }}>
        <Stage>
          <HexFig labels={f < at(scene, 1, 0.4) ? { 0: '1' } : { 0: 'short', 1: 'long', 2: 'short', 3: 'long', 4: 'short', 5: 'long' }} labelSize={f < at(scene, 1, 0.4) ? 48 : 38} labelOff={f < at(scene, 1, 0.4) ? 42 : 66} colors={cols} letters={f < at(scene, 1, 0.4) ? 1 : 0} />
          {f >= at(scene, 2, 0.05) && f < at(scene, 3, 0) + 10 && range(6).map((i) => {
            const [a, b] = sideOf(V, i);
            const o = ease(f, sweepAt(i), 6) * (1 - ease(f, sweepAt(i) + 12, 8));
            return <Seg key={i} a={a} b={b} color={i % 2 === 0 ? TEAL : PURP} width={20} opacity={o * 0.7} />;
          })}
        </Stage>
      </div>
      <div style={{ opacity: panel1 * gone }}>
        <Eq y={140} x={920} size={66} start={at(scene, 0, 0.5)} tex="AB < DE" />
        <Eq y={240} x={920} size={66} start={at(scene, 1, 0.1)} tex="CD < FA" />
        <Eq y={340} x={920} size={66} start={at(scene, 1, 0.5)} tex="EF < BC" />
        <Text x={920} y={470} w={900} size={52} weight={900} color={TEAL} style={fadeUp(f, at(scene, 1, 0.75))}>
          short: AB, CD, EF
        </Text>
        <Text x={920} y={550} w={900} size={52} weight={900} color={PURP} style={fadeUp(f, at(scene, 1, 0.8))}>
          long: BC, DE, FA
        </Text>
        <Text x={920} y={650} w={900} size={52} weight={900} color={C.ink} style={fadeUp(f, at(scene, 2, 0.5))}>
          short sides: every other side
        </Text>
      </div>
      {/* the four hexagons, 2 x 2 */}
      <Text x={900} y={92} w={980} size={46} weight={900} style={fadeUp(f, at(scene, 3, 0.3))}>
        Gap 1: short sides <span style={{ color: TEAL }}>1, 3, 5</span>, long <span style={{ color: PURP }}>2, 4, 6</span>
      </Text>
      <OrderHex order={[1, 4, 5, 2, 3, 6]} cx={1100} bottom={375} start={at(scene, 4, 0.1)} sc={28} />
      <OrderHex order={[1, 6, 3, 2, 5, 4]} cx={1560} bottom={375} start={at(scene, 4, 0.5)} sc={28} />
      <Text x={900} y={470} w={980} size={46} weight={900} style={fadeUp(f, at(scene, 5, 0.05))}>
        Gap 3: short sides <span style={{ color: TEAL }}>1, 2, 3</span>, long <span style={{ color: PURP }}>4, 5, 6</span>
      </Text>
      <OrderHex order={[1, 5, 3, 4, 2, 6]} cx={1100} bottom={745} start={at(scene, 5, 0.25)} sc={28} />
      <OrderHex order={[1, 6, 2, 4, 3, 5]} cx={1560} bottom={745} start={at(scene, 5, 0.6)} sc={28} />
      <Text x={430} y={300} w={640} size={130} weight={900} align="center" color={C.ink} style={fadeUp(f, at(scene, 6, 0.05))}>
        2 + 2 = 4
      </Text>
      <Text x={430} y={440} w={640} size={48} weight={800} align="center" color={C.muted} style={fadeUp(f, at(scene, 6, 0.3))}>
        orders, all real hexagons
      </Text>
      <AnswerChip x={430} y={620} start={answerAt} text="B  4" />
      <Confetti x={430} y={620} start={answerAt} seed={5} />
      {void big}
      {void h2}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stubs = ease(f, at(scene, 1, 0.3), 12);
  const stubsL = ease(f, at(scene, 2, 0.3), 12);
  const lines = ease(f, at(scene, 0, 0.5), 14);
  const br = ease(f, at(scene, 3, 0.2), 14);
  const left = 1 - ease(f, at(scene, 5, 0.0), 14);
  const ord = [1, 6, 2, 4, 3, 5];
  const stub = (v: Pt, dir: number): Pt => [v[0] + dir * 70, v[1]];
  const yBot = A[1], yTop = D[1];
  const hl: Record<number, string> = {};
  if (stubs > 0) { hl[1] = COL_BC; hl[2] = COL_BC; }
  if (stubsL > 0) { hl[5] = COL_DE; hl[4] = COL_DE; }
  const bal = at(scene, 6, 0.55);
  return (
    <>
      <div style={{ opacity: left }}>
        <Stage>
          <HexFig colors={{ 0: TEAL, 3: TEAL, ...hl }} labels={{ 0: 'AB', 3: 'DE' }} labelSize={40} />
          {/* level lines */}
          <Seg a={[120, yBot]} b={[800, yBot]} color={C.muted} dash width={4} opacity={lines} />
          <Seg a={[120, yTop]} b={[800, yTop]} color={C.muted} dash width={4} opacity={lines} />
          {/* right wall: BC, CD */}
          <Seg a={B} b={stub(B, 1)} color={C.muted} dash width={4} opacity={stubs} />
          <Arc v={B} a={stub(B, 1)} b={Cc} r={50} color={C.red} opacity={stubs} text="60°" tsize={34} />
          <Seg a={Cc} b={stub(Cc, -1)} color={C.muted} dash width={4} opacity={stubs} />
          <Arc v={Cc} a={stub(Cc, -1)} b={D} r={50} color={C.red} opacity={stubs} text="60°" tsize={34} />
          {/* left wall: FA, EF */}
          <Seg a={A} b={stub(A, -1)} color={C.muted} dash width={4} opacity={stubsL} />
          <Arc v={A} a={stub(A, -1)} b={F} r={50} color={C.red} opacity={stubsL} text="60°" tsize={34} />
          <Seg a={F} b={stub(F, 1)} color={C.muted} dash width={4} opacity={stubsL} />
          <Arc v={F} a={stub(F, 1)} b={E} r={50} color={C.red} opacity={stubsL} text="60°" tsize={34} />
          {/* equal height brackets */}
          {[[110, 'left'], [800, 'right']].map(([x, s]) => (
            <g key={s as string} opacity={br}>
              <line x1={x as number} y1={yBot} x2={x as number} y2={yTop} stroke={C.green} strokeWidth={6} />
              <path d={`M ${(x as number) - 14} ${yBot - 8} L ${x} ${yBot} L ${(x as number) + 14} ${yBot - 8}`} stroke={C.green} strokeWidth={6} fill="none" strokeLinecap="round" />
              <path d={`M ${(x as number) - 14} ${yTop + 8} L ${x} ${yTop} L ${(x as number) + 14} ${yTop + 8}`} stroke={C.green} strokeWidth={6} fill="none" strokeLinecap="round" />
            </g>
          ))}
          <Label p={[800, (yBot + yTop) / 2]} text="height" color={C.green} size={36} opacity={br} />
        </Stage>
      </div>
      <Stage>
        {ease(f, at(scene, 5, 0.1), 16) > 0 && (
          <g opacity={ease(f, at(scene, 5, 0.1), 16)}>
            {(() => {
              const w = orderPts(ord, 55, 360, 760);
              return (
                <>
                  <Poly pts={w} color={C.ink} width={7} fill={C.card} fillOpacity={1} />
                  {range(6).map((i) => {
                    const [a, b] = sideOf(w, i);
                    return (
                      <g key={i}>
                        <Seg a={a} b={b} color={i % 2 === 0 ? TEAL : PURP} width={11} />
                        <Label p={add(lerp(a, b, 0.5), mul(outward(w, i), 40))} text={String(ord[i])} size={48} color={i % 2 === 0 ? TEAL : PURP} />
                      </g>
                    );
                  })}
                </>
              );
            })()}
          </g>
        )}
      </Stage>
      {/* equations on the right */}
      <Eq y={105} x={900} size={50} start={at(scene, 3, 0.4)} tex="BC + CD = EF + FA" />
      <Eq y={185} x={900} size={50} start={at(scene, 4, 0.15)} tex="AB + BC = DE + EF" />
      <Eq y={265} x={900} size={50} start={at(scene, 4, 0.35)} tex="CD + DE = FA + AB" />
      <Text x={900} y={345} w={800} size={38} weight={800} color={C.muted} style={fadeUp(f, at(scene, 4, 0.2))}>
        turn the hexagon, repeat
      </Text>
      <div style={{ position: 'absolute', left: 890, top: 410, border: `6px solid ${C.green}`, borderRadius: 24, padding: '10px 24px', background: C.card, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 4, 0.7)) }}>
        <Tex tex={tx('AB - DE = CD - FA = EF - BC')} size={46} color={C.green} />
      </div>
      <Eq y={525} x={900} size={50} start={at(scene, 6, 0.0)} tex="1 + 6 = 4 + 3 = 7" color={C.violet} />
      <Eq y={595} x={900} size={50} start={at(scene, 6, 0.55)} tex="6 + 2 = 3 + 5 = 8" color={C.violet} />
      <Eq y={665} x={900} size={50} start={at(scene, 6, 0.75)} tex="2 + 4 = 5 + 1 = 6" color={C.violet} />
      {[105, 185, 265].map((y, k) => <OkIcon key={k} x={1700} y={y + 2} start={bal + k * 8} size={56} />)}
      <div style={{ position: 'absolute', left: 890, top: 745, width: 940, background: C.card, border: `5px solid ${C.amber}`, borderRadius: 26, padding: '12px 24px', fontSize: 40, whiteSpace: 'nowrap', fontWeight: 800, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 7, 0.1)) }}>
        <span style={{ color: C.amber }}>Tip:</span> to test an order fast, check the balances.
      </div>
    </>
  );
};

type TrapDef = { start: number; end: number; letter: string; value: string };
const TrapCard: React.FC<{ t: TrapDef; children: React.ReactNode }> = ({ t, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, t.start, 12) * (1 - ease(f, t.end - 12, 12));
  if (o <= 0) return null;
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: 150, top: 110, width: 1620, height: 700, background: C.card, borderRadius: 36, border: `6px solid ${C.red}`, boxShadow: '0 10px 40px rgba(239,67,67,0.12)' }} />
      <div style={{ position: 'absolute', left: 190, top: 130, whiteSpace: 'nowrap', background: C.red, color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 58, fontWeight: 900 }}>
        Choice {t.letter}: {t.value}
      </div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA: TrapDef = { start: at(scene, 0, 0), end: at(scene, 2, 0), letter: 'A', value: '2' };
  const tC: TrapDef = { start: at(scene, 2, 0), end: at(scene, 4, 0), letter: 'C', value: '6' };
  const tD: TrapDef = { start: at(scene, 4, 0), end: at(scene, 6, 0), letter: 'D', value: '8' };
  const tE: TrapDef = { start: at(scene, 6, 0), end: scene.frames + 40, letter: 'E', value: '12' };
  const gaps = [['(1,6)', 5], ['(2,5)', 3], ['(3,4)', 1]] as const;
  return (
    <>
      <TrapCard t={tA}>
        <Eq y={250} x={220} size={66} start={at(scene, 0, 0.3)} tex="2 \text{ splits} \times 1 \text{ placement} = 2" color={C.red} />
        <Text x={220} y={345} w={1500} size={44} weight={800} color={C.muted} style={fadeUp(f, at(scene, 1, 0.5))}>
          swap the short sides: a mirror image, a new order
        </Text>
        <OrderHex order={[1, 6, 2, 4, 3, 5]} cx={640} bottom={640} start={at(scene, 1, 0.1)} sc={26} textSize={46} />
        <OrderHex order={[1, 5, 3, 4, 2, 6]} cx={1280} bottom={640} start={at(scene, 1, 0.3)} sc={26} textSize={46} />
        <div style={{ position: 'absolute', left: 830, top: 480, fontSize: 80, fontWeight: 900, color: C.violet, ...fadeUp(f, at(scene, 1, 0.35)) }}>⇄</div>
      </TrapCard>
      <TrapCard t={tC}>
        <Eq y={250} x={220} size={60} start={at(scene, 2, 0.3)} tex="(1,6)\;(2,5)\;(3,4)\quad \text{each adds to } 7" />
        <div style={{ position: 'absolute', left: 220, top: 350, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 2, 0.6)) }}>
          <span style={{ opacity: 1 - ease(f, at(scene, 3, 0.7), 10) * 0.0 }}>
            <Tex tex="3 \text{ splits} \times 2 = 6" size={60} color={C.red} />
          </span>
          <div style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 9, borderRadius: 5, background: C.red, transformOrigin: 'left center', transform: `scaleX(${ease(f, at(scene, 3, 0.8), 10)})` }} />
        </div>
        {gaps.map(([pair, g], k) => (
          <div key={k} style={{ position: 'absolute', left: 260 + k * 480, top: 500, textAlign: 'center', width: 400, ...fadeUp(f, at(scene, 3, 0.15 + k * 0.2), 10) }}>
            <Tex tex={pair} size={64} />
            <div style={{ fontSize: 60, fontWeight: 900, color: C.red }}>gap {g}</div>
          </div>
        ))}
        <Text x={720} y={690} w={600} size={54} weight={900} color={C.red} style={fadeUp(f, at(scene, 3, 0.8))}>
          the gaps are not equal
        </Text>
        <NoIcon x={640} y={690} start={at(scene, 3, 0.85)} size={64} />
      </TrapCard>
      <TrapCard t={tD}>
        <Eq y={250} x={220} size={66} start={at(scene, 4, 0.4)} tex="4 \text{ orders} + 4 \text{ read backwards} = 8" color={C.red} />
        <OrderHex order={[1, 6, 2, 4, 3, 5]} cx={560} bottom={640} start={at(scene, 5, 0.0)} sc={26} textSize={46} />
        <OrderHex order={[1, 5, 3, 4, 2, 6]} cx={1260} bottom={640} start={at(scene, 5, 0.25)} sc={26} textSize={46} />
        <Text x={910} y={520} w={400} size={40} weight={800} color={C.violet} align="center" style={fadeUp(f, at(scene, 5, 0.2))}>
          backwards →
        </Text>
        <Text x={1420} y={470} w={330} size={44} weight={900} color={C.green} style={fadeUp(f, at(scene, 5, 0.6))}>
          already in our four
        </Text>
      </TrapCard>
      <TrapCard t={tE}>
        <Eq y={250} x={220} size={66} start={at(scene, 6, 0.4)} tex="2 \text{ splits} \times 3 \cdot 2 \cdot 1 = 12" color={C.red} />
        <Eq y={400} x={220} size={60} start={at(scene, 7, 0.1)} tex="AB = 1 \;\Rightarrow\; \text{pins the pair } (1,\text{ partner})" />
        <Text x={220} y={540} w={1450} size={54} weight={900} color={TEAL} style={fadeUp(f, at(scene, 7, 0.5))}>
          short sides: every other side
        </Text>
      </TrapCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <HexFig labels={{ 0: '1', 1: '?', 2: '?', 3: '?', 4: '?', 5: '?' }} labelColors={{ 0: TEAL, 1: PURP, 2: PURP, 3: PURP, 4: PURP, 5: PURP }} colors={{ 0: TEAL }} />
        <HexArcs opacity={1} />
      </Stage>
      <Text x={910} y={150} w={900} size={52} weight={800} style={fadeUp(f, 6)}>
        All six angles equal. Sides:
      </Text>
      {[1, 2, 3, 5, 6, 7].map((n, k) => (
        <Chip key={k} x={910 + k * 142} y={250} start={at(scene, 0, 0.35 + k * 0.08)} color={PURP}>
          {n}
        </Chip>
      ))}
      <Text x={910} y={390} w={900} size={56} weight={900} color={TEAL} style={fadeUp(f, at(scene, 1, 0.05))}>
        AB = 1
      </Text>
      <Text x={910} y={480} w={900} size={60} weight={900} color={PURP} style={fadeUp(f, at(scene, 1, 0.4))}>
        How many orders?
      </Text>
    </>
  );
};

const VROWS: PairRowDef[] = [
  { partner: 2, gap: 1, items: [{ tex: '(1,2)' }, { tex: '3 \\text{ stuck}', color: C.red }], ok: false },
  { partner: 3, gap: 2, items: [{ tex: '(1,3)' }, { tex: '2 \\text{ needs } 4', color: C.red }], ok: false },
  { partner: 6, gap: 5, items: [{ tex: '(1,6)' }, { tex: '(2,7)' }, { tex: '3 \\text{ needs } 8', color: C.red }], ok: false },
  { partner: 7, gap: 6, items: [{ tex: '(1,7)' }, { tex: '2 \\text{ needs } 8', color: C.red }], ok: false },
];
const VYES: PairRowDef = { partner: 5, gap: 4, items: [{ tex: '(1,5)' }, { tex: '(2,6)' }, { tex: '(3,7)' }], ok: true };

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const done = at(scene, 2, 0.88);
  const hexO = ease(f, at(scene, 2, 0.1), 12);
  return (
    <>
      <Text x={110} y={100} w={900} size={52} weight={900} color={PURP} style={fadeUp(f, 4)}>
        Across from 1, sides 1 2 3 5 6 7
      </Text>
      {VROWS.map((r, i) => (
        <PairRow key={i} def={r} y={210 + i * 100} start={at(scene, 0, 0.1 + i * 0.2)} end={at(scene, 0, 0.3 + i * 0.2)} x={110} gapX={290} itemsX={470} itemW={170} size={46} iconX={1090} />
      ))}
      <div style={{ position: 'absolute', left: 90, top: 600, width: 1040, height: 120, borderRadius: 24, border: `5px solid ${C.green}`, opacity: ease(f, at(scene, 1, 0.0), 10) }} />
      <PairRow def={VYES} y={625} start={at(scene, 1, 0.02)} end={at(scene, 1, 0.9)} x={110} gapX={290} itemsX={470} itemW={170} size={46} iconX={1090} />
      <Text x={110} y={760} w={880} size={46} weight={900} color={TEAL} style={fadeUp(f, at(scene, 2, 0.05))}>
        short sides: 1, 2, 3
      </Text>
      <div style={{ opacity: hexO }}>
        <OrderHex order={[1, 6, 3, 5, 2, 7]} cx={1560} bottom={295} start={at(scene, 2, 0.2)} sc={24} textSize={48} />
        <OrderHex order={[1, 7, 2, 5, 3, 6]} cx={1560} bottom={585} start={at(scene, 2, 0.5)} sc={24} textSize={48} />
      </div>
      <AnswerChip x={1560} y={765} start={done} text="2 orders" />
      <Confetti x={1560} y={765} start={done} seed={7} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 1, 0.05), 0);
  const steps = [
    { n: '1', t: 'Equal angles: equal gaps across', c: PURP },
    { n: '2', t: 'Split into pairs', c: C.amber },
    { n: '3', t: 'Short sides every other', c: TEAL },
  ];
  const mini = (cx: number, cy: number) => orderPts(GEN, 26, cx, cy);
  return (
    <>
      <div style={{ opacity: out }}>
        {steps.map((s, i) => (
          <div key={i} style={{ position: 'absolute', left: 110 + i * 590, top: 190, width: 540, height: 560, background: C.card, borderRadius: 36, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 0, 0.1 + i * 0.28), 14) }}>
            <div style={{ position: 'absolute', left: 36, top: 30, width: 76, height: 76, borderRadius: 38, background: s.c, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{s.n}</div>
            <div style={{ position: 'absolute', left: 36, top: 130, width: 470, fontSize: 48, fontWeight: 900, lineHeight: 1.2, color: s.c }}>{s.t}</div>
          </div>
        ))}
      </div>
      <div style={{ opacity: out }}>
        <Stage>
          {(() => {
            const w0 = mini(380, 700);
            const mids = range(6).map((k) => lerp(...sideOf(w0, k), 0.5));
            const w2 = mini(1560, 700);
            return (
              <>
                <Poly pts={w0} color={C.ink} width={6} fill={C.card} fillOpacity={1} />
                {[[0, 3, TEAL], [2, 5, C.amber], [4, 1, PURP]].map(([i, j, col], k) => (
                  <DoubleArrow key={k} a={lerp(mids[i as number], mids[j as number], 0.2)} b={lerp(mids[i as number], mids[j as number], 0.8)} color={col as string} opacity={ease(f, at(scene, 0, 0.3), 12)} />
                ))}
                <Poly pts={w2} color={C.ink} width={6} fill={C.card} fillOpacity={1} />
                {range(6).map((i) => {
                  const [a, b] = sideOf(w2, i);
                  return <Seg key={i} a={a} b={b} color={i % 2 === 0 ? TEAL : PURP} width={10} p={ease(f, at(scene, 0, 0.8), 14)} />;
                })}
              </>
            );
          })()}
        </Stage>
        <div style={{ position: 'absolute', left: 700, top: 500, width: 540, textAlign: 'center', whiteSpace: 'nowrap', opacity: ease(f, at(scene, 0, 0.55), 12) }}>
          <Tex tex="(1,2)\,(3,4)\,(5,6)" size={46} color={C.amber} />
          <div style={{ height: 24 }} />
          <Tex tex="(1,4)\,(2,5)\,(3,6)" size={46} color={C.amber} />
        </div>
      </div>
      <SignOff start={at(scene, 1, 0.1)} text="Happy solving!" />
      <Confetti x={960} y={380} start={at(scene, 1, 0.2)} seed={3} />
      {void SHORT_FIRST}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('How many orders? Six equal angles, sides 1 to 6, AB = 1.'),
  'sol1-snip': Sol1Snip,
  'sol1-rule': Sol1Rule,
  'sol1-pairs': Sol1Pairs,
  'sol1-place': Sol1Place,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause('Sides 1, 2, 3, 5, 6, 7 and AB = 1: how many orders?'),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: the generic hexagon, bottom side "1", the other sides "?", 120° arcs. No answer.
export const Thumb: React.FC = () => {
  const sc = 70;
  const w = verts(GEN, sc, 300, 585);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span key="a"><span style={{ color: C.red }}>2</span>?</span>]}>
      <svg viewBox="0 0 700 660" style={{ width: '100%', height: '100%' }}>
        <Poly pts={w} color={C.ink} width={12} fill={C.card} fillOpacity={0.7} />
        <Seg a={w[0]} b={w[1]} color={C.green} width={18} />
        {range(6).map((i) => {
          const [a, b] = sideOf(w, i);
          return <Label key={i} p={add(lerp(a, b, 0.5), mul(outward(w, i), 52))} text={i === 0 ? '1' : '?'} size={78} color={i === 0 ? C.green : PURP} />;
        })}
        {range(6).map((i) => (
          <Arc key={i} v={w[i]} a={w[(i + 5) % 6]} b={w[(i + 1) % 6]} r={42} color={PURP} width={9} />
        ))}
      </svg>
    </ThumbFrame>
  );
};
