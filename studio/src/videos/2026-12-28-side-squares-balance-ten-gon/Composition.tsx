import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage as BaseStage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-side-squares-balance-ten-gon';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- word timing (words.json) ----------
const WMAP: Record<string, (string | number)[][]> = WORDS;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = WMAP[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([a, b]) => String(a).split('-').map((p): [string, number] => [p, Number(b)]));
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (nth = which occurrence, skip = word inside the phrase). Throws if absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of words said in this order, after the phrase `after` (others in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    const k = ws.findIndex((_, k0) => t.every((w, j) => ws[k0 + j] && ws[k0 + j][0] === w));
    if (k < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
    cur = k + t.length;
  }
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const Chime: React.FC<{ t: number }> = ({ t }) => (
  <Sequence from={t} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- geometry (pixels, y down; vertex k at screen angle -90 + 360k/n, clockwise from the top) ----------
type G = { cx: number; cy: number; R: number; n: number };
const G10: G = { cx: 520, cy: 450, R: 330, n: 10 };
const G6: G = { cx: 520, cy: 450, R: 330, n: 6 };
const vp = (g: G, k: number): Pt => {
  const a = ((-90 + (360 * k) / g.n) * Math.PI) / 180;
  return [g.cx + g.R * Math.cos(a), g.cy + g.R * Math.sin(a)];
};
const V = (k: number) => vp(G10, k);
const inter = (p1: Pt, p2: Pt, p3: Pt, p4: Pt): Pt => {
  const d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]);
  const a = p1[0] * p2[1] - p1[1] * p2[0];
  const b = p3[0] * p4[1] - p3[1] * p4[0];
  return [(a * (p3[0] - p4[0]) - (p1[0] - p2[0]) * b) / d, (a * (p3[1] - p4[1]) - (p1[1] - p2[1]) * b) / d];
};
const mix = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// hero quadrilateral: A = V0, B = V1, C = V4, D = V8 (gaps p, q, r, s = 1, 3, 4, 2)
const H = [0, 1, 4, 8];
const TILT = [0, 1, 4, 7];
const P_HERO = inter(V(0), V(4), V(1), V(8));
const P_TILT = inter(V(0), V(4), V(1), V(7));

const PURPLE = C.violet;
const GREEN = C.primary;
const ORANGE = C.amber;
const BLUE = C.blue;
const GREY = '#c6cbd8';
const T = String.raw;
const oc = (s: string) => T`\textcolor{#f59f0a}{${s}}`;
const bc = (s: string) => T`\textcolor{#3c83f6}{${s}}`;
const sideCol = (i: number) => (i % 2 === 0 ? ORANGE : BLUE);

/** The figure layer, 14 px down so V0's dot clears the chapter pill. */
const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <BaseStage>
    <g transform="translate(0 14)">{children}</g>
  </BaseStage>
);

// ---------- drawing helpers (inside <Stage>) ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Board: React.FC<{ g?: G; o?: number; dots?: boolean; r?: number }> = ({ g = G10, o = 1, dots = true, r = 7 }) => {
  if (o <= 0) return null;
  const pts = range(g.n).map((k) => vp(g, k));
  return (
    <g opacity={o}>
      <circle cx={g.cx} cy={g.cy} r={g.R} fill="none" stroke={GREY} strokeWidth={3} />
      <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill="none" stroke={GREY} strokeWidth={2} strokeLinejoin="round" />
      {dots && pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={r} fill="#8d94a6" />)}
    </g>
  );
};

const Ch: React.FC<{ a: Pt; b: Pt; color: string; w?: number; p?: number; o?: number; dash?: string }> = ({ a, b, color, w = 5, p = 1, o = 1, dash }) => {
  if (p <= 0 || o <= 0) return null;
  const e = mix(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};
const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);
const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 24 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={6} opacity={o} />);

/** Thick arc on the circle from step a clockwise to step b (drawn `p` of the way). */
const Arc: React.FC<{ g?: G; a: number; b: number; color: string; w?: number; p?: number; o?: number }> = ({ g = G10, a, b, color, w = 9, p = 1, o = 1 }) => {
  if (p <= 0 || o <= 0) return null;
  const steps = (((b - a) % g.n) + g.n) % g.n || g.n;
  const A = vp(g, a);
  const B = vp(g, b);
  return (
    <path
      d={`M ${A[0]} ${A[1]} A ${g.R} ${g.R} 0 ${steps * 2 > g.n ? 1 : 0} 1 ${B[0]} ${B[1]}`}
      fill="none"
      stroke={color}
      strokeWidth={w}
      opacity={o}
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - p}
    />
  );
};
const arcMid = (g: G, a: number, b: number, d: number): Pt => {
  const steps = (((b - a) % g.n) + g.n) % g.n || g.n;
  const ang = ((-90 + (360 * (a + steps / 2)) / g.n) * Math.PI) / 180;
  return [g.cx + (g.R + d) * Math.cos(ang), g.cy + (g.R + d) * Math.sin(ang)];
};

/** Right-angle square at t, in the angle between the rays toward a and b. */
const RM: React.FC<{ at: Pt; a: Pt; b: Pt; o?: number; s?: number; color?: string }> = ({ at: t, a, b, o = 1, s = 17, color = C.ink }) => {
  if (o <= 0) return null;
  const n = (u: Pt, v: Pt): Pt => {
    const l = dist(u, v);
    return [(v[0] - u[0]) / l, (v[1] - u[1]) / l];
  };
  const d1 = n(t, a);
  const d2 = n(t, b);
  const p1: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const p3: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  const p2: Pt = [p1[0] + d2[0] * s, p1[1] + d2[1] * s];
  return <path d={`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]}`} fill="none" stroke={color} strokeWidth={5} strokeLinejoin="miter" opacity={o} />;
};

/** Filled wedge for the angle at t between the rays toward a and b. */
const Wedge: React.FC<{ at: Pt; a: Pt; b: Pt; r: number; color: string; o?: number }> = ({ at: t, a, b, r, color, o = 1 }) => {
  if (o <= 0) return null;
  const a1 = Math.atan2(a[1] - t[1], a[0] - t[0]);
  let d = Math.atan2(b[1] - t[1], b[0] - t[0]) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const a2 = a1 + d;
  const s: Pt = [t[0] + r * Math.cos(a1), t[1] + r * Math.sin(a1)];
  const e: Pt = [t[0] + r * Math.cos(a2), t[1] + r * Math.sin(a2)];
  return <path d={`M ${t[0]} ${t[1]} L ${s[0]} ${s[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${e[0]} ${e[1]} Z`} fill={color} fillOpacity={0.45} stroke={color} strokeWidth={4} opacity={o} />;
};

/** A quadrilateral on the 10-gon: coloured sides (AB, CD orange; BC, DA blue) and the two diagonals. */
const Hero: React.FC<{ v?: number[]; sides?: number; diags?: number; o?: number; glow?: number[]; dw?: number; sw?: number }> = ({ v = H, sides = 1, diags = 0, o = 1, glow = [0, 0, 0, 0], dw = 5, sw = 6 }) => (
  <g opacity={o}>
    {range(4).map((i) => {
      const p = Math.max(0, Math.min(1, sides * 4 - i));
      return <Ch key={i} a={V(v[i])} b={V(v[(i + 1) % 4])} color={sideCol(i)} w={sw + glow[i] * 7} p={p} />;
    })}
    <Ch a={V(v[0])} b={V(v[2])} color={PURPLE} w={dw} p={Math.min(1, diags * 2)} />
    <Ch a={V(v[1])} b={V(v[3])} color={GREEN} w={dw} p={Math.max(0, Math.min(1, diags * 2 - 1))} />
  </g>
);

const letterPos = (vtx: number): Pt => {
  if (vtx === 0) return [497, 178]; // inside: the chapter pill covers the space above V0
  const g = G10;
  const a = ((-90 + (360 * vtx) / g.n) * Math.PI) / 180;
  return [g.cx + (g.R + 52) * Math.cos(a), g.cy + (g.R + 52) * Math.sin(a)];
};
const Letters: React.FC<{ v?: number[]; o?: number | number[]; names?: string }> = ({ v = H, o = 1, names = 'ABCD' }) => (
  <>
    {range(4).map((k) => (
      <Lbl key={k} p={letterPos(v[k])} text={names[k]} o={Array.isArray(o) ? o[k] : o} />
    ))}
  </>
);
const P_LBL: Pt = [522, 303];
const P_LBL_TILT: Pt = [546, 370];

// ---------- the balance ----------
const KSQ = 0.255; // both tilt-example squares (2 x 534) still fit one 300 px pan
/** Beam balance. Left pan: squares on AB and CD (orange); right pan: BC and DA (blue). tilt > 0 sinks the right pan. */
const Balance: React.FC<{ cx: number; cy: number; s?: number; tilt?: number; o?: number; v?: number[]; sq?: number }> = ({ cx, cy, s = 1, tilt = 0, o = 1, v = H, sq = 1 }) => {
  if (o <= 0) return null;
  const len = range(4).map((i) => dist(V(v[i]), V(v[(i + 1) % 4])) * KSQ);
  const th = (tilt * Math.PI) / 180;
  const ends: Pt[] = [
    [-200 * Math.cos(th), -200 * Math.sin(th)],
    [200 * Math.cos(th), 200 * Math.sin(th)],
  ];
  const pan = (e: Pt, a: number, b: number, col: string, k: number) => {
    const y = e[1] + 270;
    const w = len[a] + len[b] + 24;
    const x0 = e[0] - w / 2;
    return (
      <g key={k}>
        <line x1={e[0]} y1={e[1]} x2={e[0] - 150} y2={y} stroke="#8d94a6" strokeWidth={4} />
        <line x1={e[0]} y1={e[1]} x2={e[0] + 150} y2={y} stroke="#8d94a6" strokeWidth={4} />
        <rect x={e[0] - 150} y={y} width={300} height={16} rx={8} fill="#8d94a6" />
        <g opacity={sq}>
          <rect x={x0} y={y - len[a] * sq} width={len[a]} height={len[a] * sq} fill={col} fillOpacity={0.85} stroke={col} strokeWidth={4} />
          <rect x={x0 + len[a] + 24} y={y - len[b] * sq} width={len[b]} height={len[b] * sq} fill={col} fillOpacity={0.85} stroke={col} strokeWidth={4} />
        </g>
      </g>
    );
  };
  return (
    <g opacity={o} transform={`translate(${cx} ${cy}) scale(${s})`}>
      <path d="M 0 0 L -70 400 L 70 400 Z" fill="#d6dae6" />
      <line x1={ends[0][0]} y1={ends[0][1]} x2={ends[1][0]} y2={ends[1][1]} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
      <circle cx={0} cy={0} r={16} fill={C.ink} />
      {pan(ends[0], 0, 2, ORANGE, 0)}
      {pan(ends[1], 1, 3, BLUE, 1)}
    </g>
  );
};

// ---------- html helpers ----------
const Eq: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; out?: number; c?: boolean }> = ({ x, y, start, tex, size = 58, color = C.ink, out, c }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (f < start - 2 || o <= 0) return null;
  const inner = (
    <div style={{ whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
  return c ? (
    <div style={{ position: 'absolute', left: x - 700, width: 1400, top: y, display: 'flex', justifyContent: 'center' }}>{inner}</div>
  ) : (
    <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>
  );
};
/** Several KaTeX parts on one baseline, each appearing when its word is said. */
const Eqp: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; out?: number; c?: boolean }> = ({ x, y, parts, size = 58, color = C.ink, out, c }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (f < parts[0][1] - 2 || o <= 0) return null;
  const inner = (
    <div style={{ display: 'flex', gap: size * 0.28, whiteSpace: 'nowrap', opacity: o }}>
      {parts.map(([t, s], i) => (
        <div key={i} style={{ opacity: ease(f, s, 10), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 ? color : C.ink} />
        </div>
      ))}
    </div>
  );
  return c ? (
    <div style={{ position: 'absolute', left: x - 700, width: 1400, top: y, display: 'flex', justifyContent: 'center' }}>{inner}</div>
  ) : (
    <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>
  );
};
const Note: React.FC<{ x: number; y: number; start: number; w?: number; size?: number; color?: string; out?: number; children: React.ReactNode }> = ({ x, y, start, w = 900, size = 50, color = C.ink, out, children }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (f < start - 2 || o <= 0) return null;
  return (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} style={{ ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>
      {children}
    </Text>
  );
};

const VALS = ['20', '40', '50', '60', '100'];
const CHIP_POS: [number, number][] = [[0, 0], [190, 0], [380, 0], [0, 100], [190, 100]];
const Chips: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number; hlAt?: number; pulse?: number[]; only?: number[] }> = ({ x, y, start, hl, hlAt = 0, pulse, only }) => {
  const f = useCurrentFrame();
  const win = hl !== undefined ? ease(f, hlAt, 8) : 0;
  return (
    <>
      {VALS.map((v, i) => {
        if (only && !only.includes(i)) return null;
        const on = hl === i && win > 0;
        const pu = pulse ? ease(f, pulse[i], 6) * (1 - ease(f, pulse[i] + 20, 10)) : 0;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x + CHIP_POS[i][0],
              top: y + CHIP_POS[i][1],
              ...fadeUp(f, start(i), 10),
              background: on ? C.green : C.card,
              color: on ? '#fff' : C.ink,
              border: `4px solid ${pu > 0.05 ? PURPLE : 'transparent'}`,
              transform: `scale(${1 + pu * 0.12})`,
              borderRadius: 18,
              padding: '8px 22px',
              fontSize: 48,
              fontWeight: 800,
              boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 48, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </>
  );
};
const TrapChip: React.FC<{ x: number; y: number; i: number; start: number; out?: number }> = ({ x, y, i, start, out }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (f < start - 2) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * o, background: '#fde8e8', color: C.red, border: `4px solid ${C.red}`, borderRadius: 18, padding: '6px 20px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>
      <span style={{ fontSize: 48, marginRight: 10 }}>{'ABCDE'[i]}</span>
      {VALS[i]}
    </div>
  );
};

const CardText: React.FC<{ x: number; y: number; w: number; start: number; text: string; tex: string }> = ({ x, y, w, start, text, tex }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 24, padding: '20px 26px', fontSize: 48, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      {text}
      <div style={{ marginTop: 6 }}>
        <Tex tex={tex} size={56} />
      </div>
    </div>
  );
};
const EQ_TEX = T`${oc('AB^2 + CD^2')} = ${bc('BC^2 + DA^2')}`;
const Q_TEXT = 'Four corners of a regular 10-gon are labeled A, B, C, D in order. For how many choices is';

/** The pause countdown at 70%: label 69 px so it reads 48 px. */
const SmallCount: React.FC<{ scene: Scene; x: number; y: number }> = ({ scene, x, y }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(0.7)', transformOrigin: `${x}px ${y - 260}px` }}>
    <Countdown scene={scene} seconds={5} x={x} y={y} tick={TICK} label={<span style={{ display: 'block', width: 640, marginLeft: -90, fontSize: 69, whiteSpace: 'nowrap' }}>Pause &amp; try it<span style={{ color: C.primary }}>!</span></span>} />
  </div>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tSq = wf(scene, 0, 'squares');
  const bal = ease(f, wf(scene, 0, 'their'), 12);
  return (
    <>
      <Stage>
        <Board />
        <Hero />
        {H.map((k) => <Dot key={k} p={V(k)} color={C.ink} r={9} />)}
        <Balance cx={1420} cy={330} s={0.95} o={bal} sq={ease(f, tSq, 20)} />
      </Stage>
      <Eq x={1420} y={140} c start={wf(scene, 0, 'their')} tex={EQ_TEX} size={60} />
      <Pill x={1130} y={735} color={C.violet} style={{ ...fadeUp(f, at(scene, 1, 0.1)), fontSize: 56, padding: '14px 44px' }}>
        How many shapes?
      </Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [tc0, tc1, tc2, tc3] = sq(scene, 0, 'a b c d', 'labeled');
  const tCorn = wf(scene, 0, 'four corners');
  const sqs = [wf(scene, 1, 'squared', 0, -22, 0), wf(scene, 1, 'squared', 0, -22, 1), wf(scene, 1, 'squared', 0, -22, 2), wf(scene, 1, 'squared', 0, -22, 3)];
  const g = (i: number) => ease(f, sqs[i], 8) * (1 - ease(f, sqs[i] + 40, 12));
  const letters = [tc0, tc1, tc2, tc3].map((t) => ease(f, t, 8));
  const pulse = sq(scene, 2, 'twenty forty fifty sixty hundred').map((t) => t - 4);
  const ring = ease(f, tCorn, 8) * (1 - ease(f, tCorn + 30, 14));
  return (
    <>
      <Stage>
        <Board />
        <Hero o={0.5} glow={[g(0), g(2), g(1), g(3)]} />
        {H.map((k) => (
          <g key={k}>
            <Ring p={V(k)} color={ORANGE} o={ring} r={24} />
            <Dot p={V(k)} color={C.ink} r={9} o={ease(f, tCorn, 8)} />
          </g>
        ))}
        <Letters o={letters} />
      </Stage>
      <CardText x={950} y={105} w={915} start={-20} text={Q_TEXT} tex={EQ_TEX} />
      <Chips x={960} y={440} start={() => -20} pulse={pulse} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tAll = wf(scene, 0, 'all four sides');
  const step = wf(scene, 1, 'another corner');
  const back = wf(scene, 1, 'so');
  const shifted = f >= step + 14 && f < back ? 1 : 0;
  const v = shifted ? [1, 4, 8, 0] : H;
  const sw = Math.min(ease(f, step, 6), 1 - ease(f, back, 6));
  return (
    <>
      <Stage>
        <Board />
        <Hero v={v} glow={[0, 0, 0, 0].map(() => sw * 0.5)} />
        {v.map((k, i) => <Ring key={i} p={V(k)} color={C.red} o={sw * (1 - ease(f, step + 40, 14) * (shifted ? 1 : 0))} r={22} />)}
        {v.map((k) => <Dot key={k} p={V(k)} color={C.ink} r={9} />)}
        <Letters v={v} />
        <Balance cx={1420} cy={245} s={0.7} v={v} sq={ease(f, tAll, 24)} />
      </Stage>
      <Eq x={1420} y={140} c start={0} tex={EQ_TEX} size={60} />
      <Chips x={960} y={560} start={() => -20} />
      <Pill x={1340} y={662} color={C.violet} style={{ ...fadeUp(f, wf(scene, 1, 'count')), fontSize: 52 }}>
        count the shapes
      </Pill>
    </>
  );
};

const makePause = (g: G, chips: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Board g={g} />
        {chips && <Hero o={0.5} />}
        {chips && H.map((k) => <Dot key={k} p={V(k)} color={C.ink} r={9} />)}
        {chips && <Letters />}
        {!chips && range(6).map((k) => <Dot key={k} p={vp(g, k)} color="#8d94a6" r={10} />)}
      </Stage>
      {chips ? (
        <>
          <CardText x={950} y={105} w={915} start={-20} text={Q_TEXT} tex={EQ_TEX} />
          <Chips x={960} y={440} start={() => -20} />
          <SmallCount scene={scene} x={1680} y={700} />
        </>
      ) : (
        <>
          <CardText x={950} y={105} w={915} start={-20} text="A regular hexagon has 6 corners. Four are labeled A, B, C, D in order. For how many choices is" tex={EQ_TEX} />
          <SmallCount scene={scene} x={1420} y={700} />
        </>
      )}
      <div style={{ opacity: 0 * f }} />
    </>
  );
};

// ----- key-right -----
const Tri: React.FC<{ pts: Pt[]; o: number; color: string }> = ({ pts, o, color }) =>
  o <= 0 ? null : <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} fillOpacity={0.4 * o} />;

const KeyRight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = P_HERO;
  const A = V(0);
  const B = V(1);
  const Cc = V(4);
  const D = V(8);
  const tDraw = wf(scene, 0, 'draw');
  const tCross = wf(scene, 0, 'cross');
  const tP = wf(scene, 0, 'point p');
  const diags = ease(f, tDraw, 40);
  const tNinety = wf(scene, 1, 'ninety');
  const tFour = wf(scene, 1, 'four small triangles');
  const [r1, r2] = [wf(scene, 2, 'a b squared'), wf(scene, 2, 'c d squared')];
  const [r3, r4] = [wf(scene, 3, 'b c'), wf(scene, 3, 'd a')];
  const tSame = wf(scene, 3, 'same four pieces');
  const tPair = wf(scene, 3, 'paired');
  const tTrue = wf(scene, 3, 'true');
  const win = (a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 10));
  // tint windows: PAB, PBC, PCD, PDA
  const q = range(4).map((i) => tFour + 20 + i * 24);
  const tint = [
    win(q[0], q[1]) + win(r1, r2),
    win(q[1], q[2]) + win(r3, r4),
    win(q[2], q[3]) + win(r2, r3 - 4),
    win(q[3], q[3] + 28) + win(r4, tSame),
  ];
  return (
    <>
      <Stage>
        <Board />
        <Tri pts={[P, A, B]} o={tint[0]} color={ORANGE} />
        <Tri pts={[P, B, Cc]} o={tint[1]} color={BLUE} />
        <Tri pts={[P, Cc, D]} o={tint[2]} color={ORANGE} />
        <Tri pts={[P, D, A]} o={tint[3]} color={BLUE} />
        <Hero diags={diags} />
        <RM at={P} a={A} b={B} o={ease(f, tNinety, 8)} s={20} />
        <Dot p={P} color={C.ink} r={8} o={ease(f, tCross, 8)} />
        {H.map((k) => <Dot key={k} p={V(k)} color={C.ink} r={9} />)}
        <Letters />
        <Lbl p={P_LBL} text="P" o={ease(f, tP, 8)} />
        <Lbl p={[648, 300]} text="90°" color={C.green} size={52} o={ease(f, tNinety, 8)} />
      </Stage>
      <Eq x={960} y={135} start={r1} tex={T`${oc('AB^2')} = PA^2 + PB^2`} />
      <Eq x={960} y={210} start={r2} tex={T`${oc('CD^2')} = PC^2 + PD^2`} />
      <Eq x={960} y={285} start={r3} tex={T`${bc('BC^2')} = PB^2 + PC^2`} />
      <Eq x={960} y={360} start={r4} tex={T`${bc('DA^2')} = PD^2 + PA^2`} />
      <Eq x={950} y={465} start={tSame} tex={T`S = PA^2\!+\!PB^2\!+\!PC^2\!+\!PD^2`} />
      <Eq x={960} y={545} start={tSame + 16} tex={T`${oc('AB^2 + CD^2')} = S`} />
      <Eq x={960} y={620} start={tPair} tex={T`${bc('BC^2 + DA^2')} = S`} />
      <Eq x={950} y={725} start={tTrue} tex={T`${oc('AB^2 + CD^2')} \;\textcolor{#21c45d}{=}\; ${bc('BC^2 + DA^2')}`} size={58} />
    </>
  );
};

// ----- key-tilt -----
const KeyTilt: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tTilt = wf(scene, 0, 'tilted');
  const tLess = wf(scene, 0, 'less');
  const tFace = wf(scene, 1, 'face');
  const tMore = wf(scene, 2, 'more');
  const tBack = wf(scene, 3, 'so');
  const tRule = wf(scene, 3, 'exactly');
  const tilted = f >= tTilt + 6 && f < tBack;
  const v = tilted ? TILT : H;
  const P = tilted ? P_TILT : P_HERO;
  const A = V(0);
  const B = V(1);
  const Cc = V(4);
  const D = V(v[3]);
  const lessO = ease(f, tLess, 10) * (1 - ease(f, tBack, 8));
  const moreO = ease(f, tMore, 10) * (1 - ease(f, tBack, 8));
  const rows = (1 - ease(f, tBack, 10));
  const [e1, e2] = [wf(scene, 1, 'a b'), wf(scene, 1, 'c d')];
  const [e3, e4] = [wf(scene, 2, 'b c'), wf(scene, 2, 'd a')];
  const tip = ease(f, wf(scene, 1, 'too short'), 30);
  return (
    <>
      <Stage>
        <Board />
        <Hero v={v} diags={1} />
        <Wedge at={P} a={A} b={V(1)} r={46} color={GREEN} o={lessO} />
        <Wedge at={P} a={Cc} b={D} r={46} color={GREEN} o={lessO} />
        <Wedge at={P} a={V(1)} b={Cc} r={46} color={C.red} o={moreO} />
        <Wedge at={P} a={D} b={A} r={46} color={C.red} o={moreO} />
        <RM at={P_HERO} a={A} b={V(1)} o={tilted ? 0 : ease(f, tBack, 8)} s={20} />
        {v.map((k) => <Dot key={k} p={V(k)} color={C.ink} r={9} />)}
        <Dot p={P} color={C.ink} r={8} />
        <Letters v={v} />
        <Lbl p={tilted ? P_LBL_TILT : P_LBL} text="P" />
        <Lbl p={[622, 198]} text="<90°" color={GREEN} size={48} o={lessO} />
        <Lbl p={[560, 480]} text="<90°" color={GREEN} size={48} o={lessO} />
        <Lbl p={[653, 344]} text=">90°" color={C.red} size={48} o={moreO} />
        <Lbl p={[444, 322]} text=">90°" color={C.red} size={48} o={moreO} />
        <Balance cx={1420} cy={470} s={0.62} v={TILT} tilt={10 * tip * rows} o={rows * ease(f, tFace, 10)} />
      </Stage>
      <Eq x={960} y={125} start={e1} tex={T`${oc('AB^2')} < PA^2 + PB^2`} out={tBack} />
      <Eq x={960} y={200} start={e2} tex={T`${oc('CD^2')} < PC^2 + PD^2`} out={tBack} />
      <Eq x={960} y={275} start={e3} tex={T`${bc('BC^2')} > PB^2 + PC^2`} out={tBack} />
      <Eq x={960} y={350} start={e4} tex={T`${bc('DA^2')} > PD^2 + PA^2`} out={tBack} />
      <Note x={960} y={745} start={e4} size={48} color={C.muted} out={tBack}>
        tilted the other way: same, swapped
      </Note>
      <div style={{ position: 'absolute', left: 960, top: 250, width: 900, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.green}`, borderRadius: 28, padding: '22px 10px', opacity: ease(f, tRule, 12), textAlign: 'center', whiteSpace: 'nowrap' }}>
        <Tex tex={EQ_TEX} size={56} />
        <div>
          <Tex tex={T`\Longleftrightarrow\; \textcolor{#7b61ff}{AC} \perp \textcolor{#0cc281}{BD}`} size={64} />
        </div>
      </div>
    </>
  );
};

// ----- solution 1 -----
const SolGaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L0 = scene.lines[0].frames;
  const arcsFade = 1 - ease(f, at(scene, 1, 0.0), 10);
  const hero = ease(f, at(scene, 1, 0.05), 10);
  const [tp, tq, tr, ts] = sq(scene, 1, 'p q r s');
  const [n1, n3, n4, n2] = sq(scene, 1, 'one three four two', 'here');
  const lab = [tp, tq, tr, ts];
  const nums = [n1, n3, n4, n2];
  const gaps: [number, number, string, string, string][] = [
    [0, 1, 'p', '1', ORANGE],
    [1, 4, 'q', '3', BLUE],
    [4, 8, 'r', '4', ORANGE],
    [8, 10, 's', '2', BLUE],
  ];
  return (
    <>
      <Stage>
        <Board />
        {range(10).map((k) => {
          const st = at(scene, 0, 0.05) + Math.round((k / 10) * L0 * 0.75);
          return <Arc key={k} a={k} b={k + 1} color={k % 2 ? BLUE : ORANGE} w={12} p={ease(f, st, 8)} o={arcsFade * 0.55} />;
        })}
        {H.map((k) => <Dot key={k} p={V(k)} color={C.ink} r={10} o={hero} />)}
        {gaps.map(([a, b, l, n, col], i) => (
          <g key={l}>
            <Arc a={a} b={b} color={col} w={12} p={ease(f, lab[i], 12)} />
            <Lbl p={arcMid(G10, a, b, 46)} text={f >= nums[i] ? n : l} color={col} o={ease(f, lab[i], 8)} size={52} />
          </g>
        ))}
        <Letters o={hero} />
      </Stage>
      <Eq x={960} y={170} start={wf(scene, 0, 'thirty')} tex={T`10 \text{ steps, } 36^\circ \text{ each}`} size={62} />
      <Eq x={960} y={290} start={wf(scene, 1, 'steps')} tex={T`${oc('p')} + ${bc('q')} + ${oc('r')} + ${bc('s')} = 10`} size={62} />
      <Eqp x={960} y={410} parts={[[oc('1'), n1], ['+', n3 - 4], [bc('3'), n3], ['+', n4 - 4], [oc('4'), n4], ['+', n2 - 4], [bc('2'), n2], ['= 10', n2 + 8]]} size={62} />
    </>
  );
};

const SolAngle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = V(0);
  const B = V(1);
  const Cc = V(4);
  const P = P_HERO;
  const tTri = wf(scene, 0, 'triangle');
  const tOut = wf(scene, 0, 'outside');
  const tIn = wf(scene, 0, 'angles at b');
  const tEq = wf(scene, 0, 'added');
  const tHalf = wf(scene, 1, 'half');
  const tStep = wf(scene, 1, 'eighteen');
  const tC = wf(scene, 2, 'angle at c');
  const t18 = wf(scene, 2, 'eighteen');
  const tB = wf(scene, 3, 'angle at b');
  const t72 = wf(scene, 3, 'seventy-two'.split('-')[0]);
  const t90 = wf(scene, 4, 'ninety');
  const tGen = wf(scene, 5, 'in general');
  const tPR = wf(scene, 5, 'p plus r', 0, 0, 1);
  const tFive = wf(scene, 5, 'five');
  const win = (a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 10));
  const glowP = ease(f, tC, 10) * (1 - ease(f, tB, 10) * 0.75);
  const glowR = ease(f, tB, 10);
  const showPR = ease(f, tGen, 10);
  const arcP = Math.max(glowP, showPR * 0.9);
  const arcR = Math.max(glowR, showPR * 0.9);
  const flash = ease(f, t90, 6);
  return (
    <>
      <Stage>
        <Board />
        <Arc a={1} b={4} color={BLUE} w={8} o={0.3} />
        <Arc a={8} b={10} color={BLUE} w={8} o={0.3} />
        <Arc a={0} b={1} color={ORANGE} w={8 + arcP * 6} o={0.35 + arcP * 0.65} />
        <Arc a={4} b={8} color={ORANGE} w={8 + arcR * 6} o={0.35 + arcR * 0.65} />
        <polygon points={`${P[0]},${P[1]} ${B[0]},${B[1]} ${Cc[0]},${Cc[1]}`} fill="#fde68a" fillOpacity={0.55 * ease(f, tTri, 14)} />
        <Hero diags={1} />
        <Wedge at={P} a={A} b={B} r={52} color={GREEN} o={ease(f, tOut, 12)} />
        <Wedge at={B} a={P} b={Cc} r={70} color={ORANGE} o={ease(f, tIn, 12)} />
        <Wedge at={Cc} a={P} b={B} r={110} color={ORANGE} o={ease(f, tIn, 12)} />
        <RM at={P} a={A} b={B} o={flash} s={30} />
        {H.map((k) => <Dot key={k} p={V(k)} color={C.ink} r={9} />)}
        <Letters />
        <Lbl p={P_LBL} text="P" />
        <Lbl p={[780, 650]} text="18°" color={ORANGE} o={ease(f, t18, 10)} size={50} />
        <Lbl p={[650, 292]} text="72°" color={ORANGE} o={ease(f, t72, 10)} size={50} />
        <Lbl p={arcMid(G10, 0, 1, 50)} text="p = 1" color={ORANGE} o={ease(f, tC, 10)} size={48} />
        <Lbl p={arcMid(G10, 4, 8, 56)} text="r = 4" color={ORANGE} o={glowR} size={48} />
        <Lbl p={arcMid(G10, 1, 4, 44)} text="q" color={BLUE} o={showPR} size={48} />
        <Lbl p={arcMid(G10, 8, 10, 44)} text="s" color={BLUE} o={showPR} size={48} />
      </Stage>
      <Eq x={960} y={125} start={tEq} tex={T`\angle APB = \angle B + \angle C`} size={58} />
      <Eq x={960} y={210} start={tHalf} tex={T`\text{angle on the circle} = \dfrac{1}{2}\,\text{arc}`} size={58} />
      <Eq x={960} y={345} start={tStep} tex={T`36^\circ \text{ step} \to 18^\circ`} size={58} />
      <Eq x={960} y={440} start={t90 - 14} tex={T`18^\circ + 72^\circ = 90^\circ`} size={64} color={C.green} />
      <Eq x={960} y={540} start={tGen} tex={T`\text{angle} = 18^\circ \times (p + r)`} size={58} />
      <Eq x={960} y={635} start={tPR} tex={T`18^\circ \times (p + r) = 90^\circ`} size={58} />
      <Eq x={960} y={735} start={tFive} tex={T`p + r = 5`} size={64} color={C.green} />
    </>
  );
};

const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pairsT = sq(scene, 0, 'one four two three three two four one', 'be').filter((_, i) => i % 2 === 1);
  const pairs = ['(1, 4)', '(2, 3)', '(3, 2)', '(4, 1)'];
  const tQS = wf(scene, 1, 'q and s');
  const tSixteen = wf(scene, 1, 'sixteen');
  const tTen = wf(scene, 2, 'ten times');
  const tStart = wf(scene, 2, 'start');
  const tH = wf(scene, 2, 'hundred');
  const t3 = wf(scene, 3, 'counted');
  const t4Div = wf(scene, 4, 'divided');
  const t40 = wf(scene, 4, 'forty');
  const tB = wf(scene, 4, 'choice');
  const L2 = scene.lines[2];
  const seg = Math.min(9, Math.max(0, Math.floor(((f - tStart) / (tTen - tStart + 6)) * 10)));
  const showShift = f >= tStart && f < tH - 10;
  const shift = H.map((k) => (k + seg) % 10);
  const inL3 = f >= at(scene, 3, 0) && f < at(scene, 4, 0);
  const patIdx = Math.min(3, Math.max(0, Math.floor((f - at(scene, 3, 0.25)) / (scene.lines[3].frames * 0.18))));
  const patList = ['(1, 3, 4, 2)', '(3, 4, 2, 1)', '(4, 2, 1, 3)', '(2, 1, 3, 4)'];
  const hl = ease(f, at(scene, 0, 0.1), 10);
  const left4 = 1 - ease(f, at(scene, 4, 0.0), 10);
  const l4 = ease(f, at(scene, 4, 0.0), 10);
  const chipB = ease(f, tB, 8);
  return (
    <>
      <Stage>
        <Board />
        <Hero o={showShift ? 0 : 0.45} />
        <Arc a={0} b={1} color={ORANGE} w={12} o={hl * (f < tStart ? 1 : 0)} />
        <Arc a={4} b={8} color={ORANGE} w={12} o={hl * (f < tStart ? 1 : 0)} />
        {showShift && (
          <g>
            {shift.map((k, i) => <Ch key={i} a={V(k)} b={V(shift[(i + 1) % 4])} color={ORANGE} w={6} />)}
            {shift.map((k, i) => <Dot key={i} p={V(k)} color={ORANGE} r={11} />)}
            <Ring p={V(shift[0])} color={C.red} o={1} r={22} />
          </g>
        )}
        {inL3 && (
          <g>
            {H.map((k, i) => <Ring key={k} p={V(k)} color={i === patIdx ? C.red : 'transparent'} o={1} r={24} />)}
            <Lbl p={letterPos(H[patIdx])} text={'ABCD'[patIdx]} />
          </g>
        )}
        {H.map((k) => <Dot key={k} p={V(k)} color={C.ink} r={9} o={showShift ? 0.3 : 1} />)}
      </Stage>
      <div style={{ position: 'absolute', left: 960, top: 130, display: 'flex', gap: 22, fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', opacity: left4 }}>
        {pairs.map((p, i) => (
          <span key={p} style={{ ...fadeUp(f, pairsT[i], 10) }}>
            <Tex tex={T`\text{${p}}`.replace(',', T`,\,`)} size={56} />
          </span>
        ))}
      </div>
      <Note x={960} y={70} start={at(scene, 0, 0.05)} size={48} color={C.muted} out={at(scene, 4, 0)}>
        (p, r) pairs
      </Note>
      <Eq x={960} y={235} start={tQS} tex={T`q + s = 10 - 5 = 5`} out={at(scene, 4, 0)} />
      <Eq x={960} y={320} start={tSixteen} tex={T`4 \times 4 = 16 \text{ patterns}`} out={at(scene, 4, 0)} />
      <Eqp x={960} y={405} parts={[[T`10 \times 16`, tTen], ['= 160', tH]]} size={62} out={at(scene, 4, 0)} />
      <div style={{ position: 'absolute', left: 960, top: 495, display: 'grid', gridTemplateColumns: '360px 360px', rowGap: 12, opacity: left4 }}>
        {patList.map((p, i) => (
          <div key={p} style={{ ...fadeUp(f, at(scene, 3, 0.25 + i * 0.18), 10), color: i === patIdx && inL3 ? C.red : C.ink, whiteSpace: 'nowrap' }}>
            <Tex tex={T`\text{${p}}`.replace(/, /g, T`,\,`)} size={56} />
          </div>
        ))}
      </div>
      <Note x={960} y={690} start={t3} size={50} color={C.red} out={at(scene, 4, 0)}>
        counted 4 times
      </Note>
      <Eqp x={960} y={470} parts={[[T`160 \div 4 =`, t4Div], ['40', t40]]} size={72} color={C.green} />
      <div style={{ opacity: l4 }}>
        <Chips x={960} y={620} start={() => 0} hl={1} hlAt={tB} />
      </div>
      <Confetti x={1640} y={720} start={tB + 4} seed={5} />
      <Chime t={lineEnd(scene, 4)} />
      <div style={{ opacity: 0 * (chipB + L2.frames) }} />
    </>
  );
};

// ----- solution 2 -----
const SolOne: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = V(0);
  const b = V(4);
  const diag = ease(f, wf(scene, 0, 'diagonal'), 20);
  const tJump = wf(scene, 1, 'jumps');
  const tShort = wf(scene, 1, 'short');
  const tFlip = wf(scene, 2, 'flip');
  const tMid = wf(scene, 2, 'center');
  const tLand = wf(scene, 2, 'lands');
  const tMeet = wf(scene, 3, 'lines');
  const tRight = wf(scene, 3, 'right');
  const tEvery = wf(scene, 4, 'every');
  const tPart = wf(scene, 4, 'three', 0, 0, 1);
  const pairs: [number, number][] = [[1, 8], [2, 7], [3, 6]];
  const th = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  const flip = ease(f, tFlip + 16, 40);
  const sc = 1 - 2 * flip;
  const ghost = ease(f, tFlip + 10, 10) * (1 - ease(f, tLand + 24, 14));
  const par = [V(0), V(4)];
  const ax: Pt = [(par[1][0] - par[0][0]) / 628, (par[1][1] - par[0][1]) / 628];
  const c: Pt = [G10.cx, G10.cy];
  return (
    <>
      <Stage>
        <Board />
        <Ch a={[c[0] - ax[0] * 340, c[1] - ax[1] * 340]} b={[c[0] + ax[0] * 340, c[1] + ax[1] * 340]} color="#8d94a6" w={4} dash="14 12" p={ease(f, tMid - 6, 20)} />
        <g opacity={ghost * 0.6} transform={`translate(${c[0]} ${c[1]}) rotate(${th}) scale(1 ${sc}) rotate(${-th}) translate(${-c[0]} ${-c[1]})`}>
          <path d={`M ${range(10).map((k) => V(k).join(' ')).join(' L ')} Z`} fill={PURPLE} fillOpacity={0.12} stroke={PURPLE} strokeWidth={4} />
          {range(10).map((k) => <Dot key={k} p={V(k)} color={PURPLE} r={9} />)}
        </g>
        {pairs.map(([s, e]) => <Ch key={`g${s}`} a={V(s)} b={V(e)} color={GREEN} w={5} p={ease(f, tMeet, 24)} />)}
        {pairs.map(([s, e]) => <RM key={`m${s}`} at={inter(a, b, V(s), V(e))} a={a} b={V(s)} o={ease(f, tRight, 8)} s={16} />)}
        <Ch a={a} b={b} color={PURPLE} w={6} p={diag} />
        {[1, 2, 3].map((k) => <Ring key={k} p={V(k)} color={ORANGE} o={ease(f, tShort, 10) * (1 - ease(f, tFlip, 10) * 0.5)} />)}
        {[8, 7, 6].map((k) => <Ring key={k} p={V(k)} color={ORANGE} o={ease(f, tLand, 10)} />)}
        {[0, 4].map((k) => <Dot key={k} p={V(k)} color={PURPLE} r={10} o={diag} />)}
        <Lbl p={[800, 770]} text="jump 4" color={PURPLE} size={50} o={ease(f, tJump, 10)} />
      </Stage>
      <Eq x={960} y={170} start={tShort} tex={T`3 \text{ corners on the short side}`} size={60} />
      <Eq x={960} y={290} start={tEvery} tex={T`3 \text{ corners} \to 3 \text{ partners}`} size={64} color={C.green} />
      <div style={{ opacity: 0 * tPart }} />
    </>
  );
};

const partnersOf = (j: number): [number, number][] => range(j - 1).map((i) => [i + 1, (((j + 5 - (i + 1)) % 10) + 10) % 10]);

const SolTable: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const jt = sq(scene, 0, 'two one three two four three five four', 'so');
  const rows = [
    { j: 2, p: 1, d: 10 },
    { j: 3, p: 2, d: 10 },
    { j: 4, p: 3, d: 10 },
    { j: 5, p: 4, d: 5 },
  ];
  const jumpAt = [jt[0], jt[2], jt[4], jt[6]];
  const partAt = [jt[1], jt[3], jt[5], jt[7]];
  const tTen = wf(scene, 1, 'ten diagonals');
  const tOnly = wf(scene, 1, 'only five');
  const act = jumpAt.filter((t) => f >= t - 2).length - 1;
  const y0 = 190;
  const dcol = [tTen, tTen, tTen, tOnly + 6];
  const [e1, e2, e3, e4] = [wf(scene, 2, 'ten'), wf(scene, 2, 'is', 0, 0, 0), wf(scene, 2, 'eighty'), wf(scene, 3, 'each')];
  const tHalf = wf(scene, 3, 'forty');
  const tDiam = ease(f, tOnly, 14);
  const l1 = f >= at(scene, 1, 0);
  const dgs = ease(f, tTen, 12) * (1 - tDiam);
  return (
    <>
      <Stage>
        <Board />
        {!l1 && act >= 0 && (() => {
          const j = rows[act].j;
          return (
            <g>
              <Ch a={V(0)} b={V(j)} color={PURPLE} w={6} />
              {partnersOf(j).map(([s, e]) => (
                <g key={s}>
                  <Ch a={V(s)} b={V(e)} color={GREEN} w={5} />
                  <RM at={inter(V(0), V(j), V(s), V(e))} a={V(j)} b={V(s)} s={15} />
                </g>
              ))}
              <Dot p={V(0)} color={PURPLE} r={10} />
              <Dot p={V(j)} color={PURPLE} r={10} />
            </g>
          );
        })()}
        {l1 && (
          <g>
            <g opacity={dgs * 0.55}>{range(10).map((k) => <Ch key={k} a={V(k)} b={V((k + 4) % 10)} color={PURPLE} w={4} />)}</g>
            <g opacity={tDiam}>{range(5).map((k) => <Ch key={k} a={V(k)} b={V(k + 5)} color={PURPLE} w={6} />)}</g>
          </g>
        )}
      </Stage>
      <div style={{ position: 'absolute', left: 980, top: 118, width: 880, display: 'flex', fontSize: 48, fontWeight: 800, color: C.muted, ...fadeUp(f, jt[0] - 6) }}>
        <div style={{ width: 200 }}>jump</div>
        <div style={{ width: 300 }}>partners</div>
        <div style={{ opacity: ease(f, tTen - 6, 10) }}>diagonals</div>
      </div>
      {rows.map((r, i) => (
        <div key={r.j} style={{ position: 'absolute', left: 980, top: y0 + i * 66, width: 880, display: 'flex', fontSize: 54, fontWeight: 900 }}>
          <div style={{ width: 200, opacity: ease(f, jumpAt[i], 10) }}>{r.j}</div>
          <div style={{ width: 300, color: GREEN, opacity: ease(f, partAt[i], 10) }}>{r.p}</div>
          <div style={{ color: PURPLE, opacity: ease(f, dcol[i], 10) }}>{r.d}</div>
        </div>
      ))}
      <Eqp x={960} y={490} parts={[[T`10 \times (1 + 2 + 3) + 5 \times 4`, e1]]} size={58} />
      <Eqp x={960} y={565} parts={[[T`= 60 + 20 =`, e2], ['80', e3]]} size={58} />
      <Eqp x={960} y={650} parts={[[T`80 \div 2 =`, e4], ['40', tHalf]]} size={66} color={C.green} />
      <Pill x={1130} y={745} color={C.violet} style={{ ...fadeUp(f, at(scene, 4, 0.2)), fontSize: 48 }}>
        one picture or a formula
      </Pill>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = wf(scene, 1, 'twenty');
  const tNever = wf(scene, 1, 'never');
  const tF = wf(scene, 2, 'forty');
  const tS = wf(scene, 2, 'sixty');
  const tShare = wf(scene, 3, 'share');
  const tDiam = wf(scene, 3, 'diameter');
  const t5 = wf(scene, 4, 'five');
  const t40 = wf(scene, 4, 'forty');
  const tE60 = wf(scene, 5, 'sixty');
  const tE100 = wf(scene, 5, 'hundred');
  const tC = wf(scene, 6, 'fifty');
  const tTen = wf(scene, 6, 'ten');
  const tNotFive = wf(scene, 6, 'not five');
  const L6 = at(scene, 6, 0) - 10;
  const apart = ease(f, tNever, 12) * (1 - ease(f, at(scene, 3, 0), 10));
  const corner = ease(f, tShare, 12) * (1 - ease(f, L6, 10));
  const diams = ease(f, t5, 12) * (1 - ease(f, L6, 10));
  const l6 = ease(f, tTen, 12);
  const cr = ease(f, tNotFive, 8);
  return (
    <>
      <Stage>
        <Board />
        <g opacity={apart}>
          <Ch a={V(0)} b={V(2)} color={C.red} w={6} />
          <Ch a={V(3)} b={V(4)} color={C.red} w={6} />
          <Dot p={V(0)} color={C.red} r={9} />
          <Dot p={V(2)} color={C.red} r={9} />
          <Dot p={V(3)} color={C.red} r={9} />
          <Dot p={V(4)} color={C.red} r={9} />
        </g>
        <g opacity={corner}>
          <Ch a={V(0)} b={V(5)} color="#8d94a6" w={4} dash="14 12" p={ease(f, tDiam, 20)} />
          <Ch a={V(0)} b={V(2)} color={C.red} w={6} />
          <Ch a={V(2)} b={V(5)} color={C.red} w={6} />
          <RM at={V(2)} a={V(0)} b={V(5)} s={22} color={C.red} />
        </g>
        <g opacity={diams}>{range(5).map((k) => <Ch key={k} a={V(k)} b={V(k + 5)} color="#8d94a6" w={4} dash="14 12" />)}</g>
        <g opacity={l6}>{range(5).map((k) => <Ch key={k} a={V(k)} b={V(k + 5)} color={PURPLE} w={5} />)}</g>
      </Stage>
      <Note x={960} y={115} start={at(scene, 0, 0.3)} size={48} color={C.violet} w={900} out={L6}>
        Perpendicular, but not our diagonals
      </Note>
      <TrapChip x={960} y={215} i={0} start={tA} out={L6} />
      <TrapChip x={960} y={310} i={3} start={tS} out={L6} />
      <Eqp x={1230} y={308} parts={[[T`40 + 20 =`, tF], ['60', tS]]} size={58} out={L6} />
      <Eqp x={960} y={430} parts={[[T`5 \times 8 =`, t5], ['40', t40]]} size={62} out={L6} />
      <Note x={960} y={515} start={t40 + 10} size={48} color={C.muted} out={L6}>
        same as the answer by coincidence
      </Note>
      <TrapChip x={960} y={665} i={4} start={tE100} out={L6} />
      <Eqp x={1230} y={663} parts={[[T`60 + 40 =`, tE60], ['100', tE100]]} size={58} out={L6} />
      <TrapChip x={960} y={310} i={2} start={tC} />
      <div style={{ position: 'absolute', left: 960, top: 215, opacity: l6, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 16 }}>
        <Tex tex={T`\text{jump } 5\text{:}`} size={58} />
        <div style={{ position: 'relative' }}>
          <Tex tex={T`\textcolor{#ef4343}{10}`} size={64} />
          <div style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 7, background: C.red, opacity: cr, borderRadius: 4 }} />
        </div>
        <span style={{ opacity: cr }}>
          <Tex tex={T`\to \textcolor{#21c45d}{5}`} size={64} />
        </span>
      </div>
      <Eqp x={960} y={405} parts={[[T`10 \times (1 + 2 + 3 + 4) = 100`, tTen + 10]]} size={58} />
      <Eqp x={960} y={500} parts={[[T`100 \div 2 =`, tTen + 40], ['50', tC]]} size={64} color={C.red} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Board g={G6} r={9} />
      </Stage>
      <Pill x={960} y={140} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.1)), fontSize: 54 }}>
        Your turn: a regular hexagon
      </Pill>
      <CardText x={960} y={290} w={900} start={at(scene, 1, 0.1)} text="Regular hexagon, corners A, B, C, D in order: for how many choices is" tex={EQ_TEX} />
    </>
  );
};

const KITE = [0, 1, 2, 4];
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G6;
  const W = (k: number) => vp(g, k);
  const q = KITE.map(W);
  const X = inter(q[0], q[2], q[1], q[3]);
  const tDiag = wf(scene, 0, 'diagonals');
  const tHalf = wf(scene, 0, 'half');
  const tThree = wf(scene, 0, 'three');
  const [t12, t21] = sq(scene, 1, 'one two');
  const tSame = wf(scene, 1, 'same');
  const [t22, t4] = [wf(scene, 2, 'two times two'), wf(scene, 2, 'four patterns')];
  const [t6, t24] = [wf(scene, 2, 'six'), wf(scene, 2, 'twenty')];
  const tDiv = wf(scene, 3, 'divide');
  const tSix = wf(scene, 3, 'six');
  const l4 = at(scene, 4, 0);
  const draw = ease(f, tDiag - 10, 40);
  const arcs = ease(f, tHalf - 20, 20);
  const mk = ease(f, tHalf, 8);
  const minis = range(6).map((i) => ease(f, l4 + 60 + i * 18, 12));
  const mc: Pt[] = [[1090, 330], [1420, 330], [1750, 330], [1090, 600], [1420, 600], [1750, 600]];
  const out = l4;
  return (
    <>
      <Stage>
        <Board g={g} r={9} />
        {q.map((p, i) => <Ch key={i} a={p} b={q[(i + 1) % 4]} color={sideCol(i)} w={6} p={Math.max(0, Math.min(1, draw * 4 - i))} />)}
        <Ch a={q[0]} b={q[2]} color={PURPLE} w={5} p={Math.min(1, draw * 2)} />
        <Ch a={q[1]} b={q[3]} color={GREEN} w={5} p={Math.max(0, Math.min(1, draw * 2 - 1))} />
        <Arc g={g} a={0} b={1} color={ORANGE} w={12} p={arcs} />
        <Arc g={g} a={2} b={4} color={ORANGE} w={12} p={arcs} />
        <Arc g={g} a={1} b={2} color={BLUE} w={8} o={0.35 * arcs} />
        <Arc g={g} a={4} b={6} color={BLUE} w={8} o={0.35 * arcs} />
        <RM at={X} a={q[0]} b={q[1]} o={mk} s={17} />
        <Lbl p={arcMid(g, 0, 1, 40)} text="p" color={ORANGE} o={arcs} />
        <Lbl p={arcMid(g, 2, 4, -44)} text="r" color={ORANGE} o={arcs} />
        {KITE.map((k) => <Dot key={k} p={W(k)} color={C.ink} r={10} />)}
        {range(6).map((i) => {
          const cx = mc[i][0];
          const cy = mc[i][1];
          const gg: G = { cx, cy, R: 105, n: 6 };
          const pts = KITE.map((k) => vp(gg, (k + i) % 6));
          return (
            <g key={i} opacity={minis[i]}>
              <path d={`M ${range(6).map((k) => vp(gg, k).join(' ')).join(' L ')} Z`} fill="none" stroke={GREY} strokeWidth={3} />
              {pts.map((p, k) => <Ch key={k} a={p} b={pts[(k + 1) % 4]} color={sideCol(k)} w={5} />)}
              {pts.map((p, k) => <Dot key={k} p={p} color={C.ink} r={7} />)}
            </g>
          );
        })}
      </Stage>
      <Eq x={960} y={140} start={tHalf - 30} tex={T`90^\circ \Rightarrow \text{half the circle}`} out={out} />
      <Eq x={960} y={225} start={tThree} tex={T`p + r = 3`} color={ORANGE} out={out} />
      <Eq x={960} y={330} start={t12} tex={T`(p, r):\ (1, 2)\ \ (2, 1)`} out={out} />
      <Eq x={960} y={415} start={tSame} tex={T`\text{same for } (q, s)`} out={out} />
      <Eqp x={960} y={510} parts={[[T`2 \times 2 =`, t22], ['4', t4]]} out={out} />
      <Eqp x={960} y={595} parts={[[T`4 \times 6 =`, t6], ['24', t24]]} out={out} />
      <Eqp x={960} y={690} parts={[[T`24 \div 4 =`, tDiv], ['6', tSix]]} size={68} color={C.green} out={out} />
      <Confetti x={1700} y={560} start={lineEnd(scene, 3)} seed={9} />
      <Chime t={lineEnd(scene, 3)} />
      <div style={{ opacity: 0 * (t21 + t12) }} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tBal = wf(scene, 0, 'balance');
  const tPerp = wf(scene, 0, 'perpendicular');
  const glow = ease(f, at(scene, 1, 0.2), 14);
  return (
    <>
      <Stage>
        <Board />
        <Arc a={1} b={4} color={BLUE} w={8} o={0.3} />
        <Arc a={8} b={10} color={BLUE} w={8} o={0.3} />
        <Arc a={0} b={1} color={ORANGE} w={14} p={glow} />
        <Arc a={4} b={8} color={ORANGE} w={14} p={glow} />
        <Hero diags={1} />
        <RM at={P_HERO} a={V(0)} b={V(1)} s={20} o={ease(f, tPerp, 8)} />
        {H.map((k) => <Dot key={k} p={V(k)} color={C.ink} r={9} />)}
        <Letters />
        <Balance cx={1420} cy={440} s={0.7} o={ease(f, tBal - 20, 12)} />
      </Stage>
      <Eq x={1420} y={150} c start={tBal - 10} tex={EQ_TEX} size={60} />
      <Eq x={1420} y={230} c start={tPerp} tex={T`\Longleftrightarrow\; \textcolor{#7b61ff}{AC} \perp \textcolor{#0cc281}{BD}`} size={62} />
      <Note x={960} y={755} start={wf(scene, 1, 'half')} size={50} color={C.green}>
        p + r = half the circle
      </Note>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(G10, true),
  'key-right': KeyRight,
  'key-tilt': KeyTilt,
  'sol1-gaps': SolGaps,
  'sol1-angle': SolAngle,
  'sol1-count': SolCount,
  'sol2-one': SolOne,
  'sol2-table': SolTable,
  traps: Traps,
  variant: Variant,
  try2: makePause(G6, false),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 10-gon with the lopsided quadrilateral, orange and blue sides, no diagonals, no answer.
export const Thumb: React.FC = () => {
  const g: G = { cx: 330, cy: 330, R: 290, n: 10 };
  const q = H.map((k) => vp(g, k));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Do They', <span style={{ color: C.red }}>Balance?</span>]}>
      <svg viewBox="0 0 680 660" style={{ width: '100%', height: '100%' }}>
        <circle cx={g.cx} cy={g.cy} r={g.R} fill="none" stroke={GREY} strokeWidth={5} />
        {q.map((p, i) => <Ch key={i} a={p} b={q[(i + 1) % 4]} color={sideCol(i)} w={14} />)}
        {q.map((p, i) => <Dot key={i} p={p} color={C.ink} r={14} />)}
      </svg>
    </ThumbFrame>
  );
};
