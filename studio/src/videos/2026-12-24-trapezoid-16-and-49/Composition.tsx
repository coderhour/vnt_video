import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, Poly, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-trapezoid-16-and-49';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const GRN = C.primary; // DCE
const VIO = C.violet; // ABE
const AMB = '#f5a524'; // side triangles AED, BEC
const OK = C.green;
const ROSE = '#d6336c';
const RED = C.red;
const MUTED = C.muted;
const INK = '#333333';
const RX = 970; // right panel left edge

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const unit = (a: Pt, b: Pt): Pt => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
/** Foot of the perpendicular from p onto line a-b. */
const foot = (p: Pt, a: Pt, b: Pt): Pt => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
  return [a[0] + t * dx, a[1] + t * dy];
};

// ---------- small SVG helpers ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number }> = ({ a, b, color, w = 7, o = 1 }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;

const Dash: React.FC<{ a: Pt; b: Pt; p?: number; color?: string; w?: number; o?: number }> = ({ a, b, p = 1, color = INK, w = 5, o = 1 }) =>
  p <= 0 || o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray="12 10" strokeLinecap="round" opacity={o} />;

/** Right-angle mark at vertex `at`, between directions d1 and d2 (unit vectors). */
const RightAngle: React.FC<{ at: Pt; d1: Pt; d2: Pt; s?: number; o?: number }> = ({ at: v, d1, d2, s = 22, o = 1 }) =>
  o <= 0 ? null : (
    <path d={`M ${v[0] + d1[0] * s} ${v[1] + d1[1] * s} L ${v[0] + (d1[0] + d2[0]) * s} ${v[1] + (d1[1] + d2[1]) * s} L ${v[0] + d2[0] * s} ${v[1] + d2[1] * s}`} fill="none" stroke={INK} strokeWidth={4} opacity={o} />
  );

/** n concentric arcs at vertex v between the rays toward a and b. */
const Ang: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; n?: number; color: string; o?: number }> = ({ v, a, b, r = 50, n = 1, color, o = 1 }) => {
  if (o <= 0) return null;
  const a1 = Math.atan2(a[1] - v[1], a[0] - v[0]);
  const a2 = Math.atan2(b[1] - v[1], b[0] - v[0]);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const sweep = d > 0 ? 1 : 0;
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const rr = r + i * 11;
        return <path key={i} d={`M ${v[0] + rr * Math.cos(a1)} ${v[1] + rr * Math.sin(a1)} A ${rr} ${rr} 0 0 ${sweep} ${v[0] + rr * Math.cos(a2)} ${v[1] + rr * Math.sin(a2)}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" />;
      })}
    </g>
  );
};

// ---------- HTML helpers ----------
const Eq: React.FC<{ x: number; y: number; parts: { node: React.ReactNode; start: number }[]; end?: number; gap?: number }> = ({ x, y, parts, end, gap = 16 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {parts.map((p, i) => (
        <span key={i} style={{ opacity: ease(f, p.start, 12), transform: `translateY(${(1 - ease(f, p.start, 12)) * 16}px)` }}>
          {p.node}
        </span>
      ))}
    </div>
  );
};

const TexRow: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number }> = ({ x = RX, y, tex, start, size = 56, color, end }) => (
  <Eq x={x} y={y} end={end} parts={[{ start, node: <Tex tex={tex} size={size} color={color} /> }]} />
);

/** Pill chip. `cx` centres it on that x instead of anchoring the left edge at x. */
const Chip: React.FC<{ x: number; y: number; start: number; color?: string; bg?: string; size?: number; pad?: number; end?: number; cx?: boolean; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, color = C.ink, bg = C.card, size = 52, pad = 30, end, cx = false, solid = false, children }) => {
  const f = useCurrentFrame();
  const inner = (
    <div style={{ background: solid ? color : bg, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
      {children}
    </div>
  );
  return cx ? <div style={{ position: 'absolute', left: x - 500, top: y, width: 1000, display: 'flex', justifyContent: 'center' }}>{inner}</div> : <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>;
};

/** Red strike line through its children (draws left to right at `start`). */
const Strike: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', whiteSpace: 'nowrap', flexShrink: 0 }}>
      {children}
      <span style={{ position: 'absolute', left: -8, top: '50%', marginTop: -4, height: 8, width: `calc(${p * 100}% + ${p * 16}px)`, background: RED, borderRadius: 4 }} />
    </span>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- geometry (px; verify.py) ----------
type NodeName = 'A' | 'B' | 'C' | 'D' | 'E';
type Geo = Record<NodeName, Pt>;
const mkGeo = (A: Pt, B: Pt, C_: Pt, D: Pt): Geo => {
  // E = crossing of AC and BD
  const d = (A[0] - C_[0]) * (B[1] - D[1]) - (A[1] - C_[1]) * (B[0] - D[0]);
  const t = ((A[0] - B[0]) * (B[1] - D[1]) - (A[1] - B[1]) * (B[0] - D[0])) / d;
  return { A, B, C: C_, D, E: [A[0] + t * (C_[0] - A[0]), A[1] + t * (C_[1] - A[1])] };
};
const lerpGeo = (a: Geo, b: Geo, p: number): Geo => {
  const l = (u: Pt, v: Pt): Pt => [u[0] + (v[0] - u[0]) * p, u[1] + (v[1] - u[1]) * p];
  return mkGeo(l(a.A, b.A), l(a.B, b.B), l(a.C, b.C), l(a.D, b.D));
};
const OFF = mkGeo([160, 780], [860, 780], [730, 230], [230, 230]); // not to scale (before the pause)
const TRUE = mkGeo([160, 780], [860, 780], [660, 340], [260, 340]); // DC : AB = 4 : 7 (height 440: the diagonals must not look perpendicular)
const VOFF = mkGeo([160, 780], [860, 780], [740, 330], [240, 330]);
const VTRUE = mkGeo([160, 780], [860, 780], [660, 330], [240, 330]); // DC : AB = 3 : 5

type K = 'dce' | 'abe' | 'aed' | 'bec';
const PIECE: Record<K, NodeName[]> = { dce: ['D', 'C', 'E'], abe: ['A', 'B', 'E'], aed: ['A', 'E', 'D'], bec: ['B', 'E', 'C'] };
const COL: Record<K, string> = { dce: GRN, abe: VIO, aed: AMB, bec: AMB };
const ptsOf = (g: Geo, k: K): Pt[] => PIECE[k].map((n) => g[n]);
const cen = (g: Geo, k: K): Pt => {
  const p = ptsOf(g, k);
  return [(p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3];
};
const pstr = (p: Pt[]) => p.map((q) => q.join(',')).join(' ');
const pulse = (f: number, start: number, dur = 30) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / dur)));
const win = (f: number, a: number, b = 1e9) => ease(f, a, 10) * (1 - ease(f, b - 8, 8));

const Fig: React.FC<{
  g: Geo;
  draw?: number;
  diag?: number;
  letters?: number;
  ticks?: number;
  fill?: Partial<Record<K, number>>;
  grey?: Partial<Record<K, number>>;
  num?: Partial<Record<K, [string, number, string?]>>;
  glow?: number;
  children?: React.ReactNode;
}> = ({ g, draw = 1, diag = 1, letters = 1, ticks = 0, fill = {}, grey = {}, num = {}, glow = 0, children }) => {
  const out: Pt[] = [g.A, g.B, g.C, g.D];
  const chev = (c: Pt) => <path d={`M ${c[0] - 9} ${c[1] - 14} L ${c[0] + 9} ${c[1]} L ${c[0] - 9} ${c[1] + 14}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={ticks} />;
  const nodes: [NodeName, Pt][] = [
    ['A', [-34, 46]],
    ['B', [34, 46]],
    ['C', [34, -30]],
    ['D', [-34, -30]],
  ];
  const keys: K[] = ['dce', 'abe', 'aed', 'bec'];
  return (
    <g>
      {keys.map((k) => (
        <g key={k}>
          {(fill[k] ?? 0) > 0 && <polygon points={pstr(ptsOf(g, k))} fill={COL[k]} opacity={0.3 * fill[k]!} />}
          {(grey[k] ?? 0) > 0 && <polygon points={pstr(ptsOf(g, k))} fill="#8a91a0" opacity={0.3 * grey[k]!} />}
        </g>
      ))}
      {glow > 0 && <Poly pts={out} color={GRN} width={24} opacity={glow * 0.4} />}
      <Poly pts={out} progress={draw} color={INK} width={7} />
      <Seg a={g.A} b={g.C} color={INK} w={5} o={diag * (draw > 0.8 ? 1 : 0)} />
      <Seg a={g.B} b={g.D} color={INK} w={5} o={diag * (draw > 0.8 ? 1 : 0)} />
      {ticks > 0 && chev(mid(g.A, g.B))}
      {ticks > 0 && chev(mid(g.D, g.C))}
      {children}
      {keys.map((k) => {
        const n = num[k];
        return n ? <Lbl key={k} p={cen(g, k)} text={n[0]} o={n[1]} color={n[2] ?? INK} size={56} /> : null;
      })}
      <circle cx={g.E[0]} cy={g.E[1]} r={9} fill={INK} opacity={letters} />
      <Lbl p={[g.E[0] + 40, g.E[1] - 2]} text="E" o={letters} />
      {nodes.map(([n, d]) => (
        <Lbl key={n} p={[g[n][0] + d[0], g[n][1] + d[1]]} text={n} o={letters} />
      ))}
    </g>
  );
};

/** DCE turned 180° about E and grown onto ABE (p 0→1). */
const Ghost: React.FC<{ g: Geo; k: number; p: number; o: number }> = ({ g, k, p, o }) =>
  o <= 0 ? null : (
    <g transform={`translate(${g.E[0]} ${g.E[1]}) rotate(${180 * p}) scale(${1 + (k - 1) * p}) translate(${-g.E[0]} ${-g.E[1]})`} opacity={o}>
      <polygon points={pstr(ptsOf(g, 'dce'))} fill={GRN} fillOpacity={0.25} stroke={GRN} strokeWidth={5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </g>
  );

/** A square with sides cut a + b: the four areas. */
const Square: React.FC<{ a: number; b: number; u: number; x: number; y: number; draw: number; cut: number; nums: number }> = ({ a, b, u, x, y, draw, cut, nums }) => {
  const L = (a + b) * u;
  const tiles: [number, number, number, number, string][] = [
    [0, 0, a, a, GRN],
    [a, 0, b, a, AMB],
    [0, a, a, b, AMB],
    [a, a, b, b, VIO],
  ];
  return draw <= 0 ? null : (
    <g transform={`translate(${x} ${y})`} opacity={draw}>
      {tiles.map(([tx, ty, w, h, col], i) => (
        <g key={i}>
          <rect x={tx * u} y={ty * u} width={w * u} height={h * u} fill={col} opacity={0.3 * cut} />
          <rect x={tx * u} y={ty * u} width={w * u} height={h * u} fill="none" stroke={INK} strokeWidth={5} opacity={cut} />
          <Lbl p={[(tx + w / 2) * u, (ty + h / 2) * u]} text={String(w * h)} o={nums} size={56} />
        </g>
      ))}
      <rect width={L} height={L} fill="none" stroke={INK} strokeWidth={7} />
      <Lbl p={[(a * u) / 2, -36]} text={String(a)} o={cut} />
      <Lbl p={[a * u + (b * u) / 2, -36]} text={String(b)} o={cut} />
      <Lbl p={[-36, (a * u) / 2]} text={String(a)} o={cut} />
      <Lbl p={[-36, a * u + (b * u) / 2]} text={String(b)} o={cut} />
    </g>
  );
};

// ---------- choices + question card ----------
const CHOICES = ['65', '93', '121', '130', '163'];
type CMark = { i: number; from: number; color: string };
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; marks?: CMark[] }> = ({ x, y, start, pulse: pl, marks = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
      {CHOICES.map((v, i) => {
        const on = pl ? pulse(f, pl(i), 26) : 0;
        let ring = on > 0.05 ? `0 0 0 ${5 * on}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)';
        let bg: string = C.card;
        let fg: string = C.ink;
        for (const m of marks) {
          if (m.i !== i) continue;
          const p = ease(f, m.from, 8);
          if (p > 0.05) {
            ring = `0 0 0 ${7 * p}px ${m.color}`;
            bg = m.color;
            fg = '#fff';
          }
        }
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: bg, color: fg, borderRadius: 18, padding: '6px 16px', display: 'flex', alignItems: 'center', fontSize: 50, fontWeight: 800, boxShadow: ring, transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: bg === C.card ? MUTED : '#fff', fontSize: 48, fontWeight: 800, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const ColMark: React.FC<{ on: number; bg: string; children: React.ReactNode }> = ({ on, bg, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${bg}, ${bg})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>;
};

const QCard: React.FC<{ start?: number; m?: [number, number, number, number] }> = ({ start = -30, m = [-999, -999, -999, -999] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: RX - 10, top: 120, width: 920, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '22px 34px', fontSize: 48, fontWeight: 600, lineHeight: 1.34, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      The diagonals of trapezoid ABCD meet at E, with <ColMark on={m[0]} bg="rgba(245,165,36,0.28)">AB parallel to DC</ColMark>. <ColMark on={m[1]} bg={C.primarySoft}>Triangle DCE has area 16</ColMark> and <ColMark on={m[2]} bg={C.violetSoft}>triangle ABE has area 49</ColMark>. What is the <ColMark on={m[3]} bg="rgba(245,165,36,0.28)">area of the trapezoid</ColMark>?
    </div>
  );
};

const PauseBits: React.FC<{ scene: Scene }> = ({ scene }) => (
  <>
    <Chip x={RX} y={705} start={4} color={GRN} size={52}>Pause &amp; try it!</Chip>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.48)', transformOrigin: '1600px 772px' }}>
      <Countdown scene={scene} seconds={5} x={1600} y={772} tick={TICK} label={<></>} />
    </div>
  </>
);

const TOTAL = (x: number, y: number, start: number) => (
  <Chip x={x} y={y} start={start} color={GRN} size={60} solid>total = ?</Chip>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const a = wf(s, 0, 'sixteen');
  const b = wf(s, 0, 'forty-nine');
  return (
    <>
      <Stage>
        <Fig g={OFF} draw={ease(f, 0, 16)} diag={ease(f, 8, 12)} letters={ease(f, 10, 10)} fill={{ dce: ease(f, a, 8), abe: ease(f, b, 8) }} num={{ dce: ['16', ease(f, a, 8)], abe: ['49', ease(f, b, 8)] }} />
      </Stage>
      {TOTAL(1100, 420, wf(s, 0, 'how big'))}
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const par = wf(s, 1, 'parallel');
  const ePt = wf(s, 2, 'meet');
  const dce = wf(s, 2, 'triangle');
  const n16 = wf(s, 2, 'sixteen');
  const abe = wf(s, 2, 'triangle', 0, 0, 1);
  const n49 = wf(s, 2, 'forty-nine');
  const ch = [wf(s, 4, 'sixty-five'), wf(s, 4, 'ninety-three'), wf(s, 4, 'one hundred twenty-one'), wf(s, 4, 'one hundred thirty'), wf(s, 4, 'one hundred sixty-three')];
  return (
    <>
      <Stage>
        <Fig g={OFF} ticks={ease(f, par, 10)} fill={{ dce: ease(f, dce, 10), abe: ease(f, abe, 10) }} num={{ dce: ['16', ease(f, n16, 8)], abe: ['49', ease(f, n49, 8)] }} glow={pulse(f, wf(s, 3, 'area'), 45)}>
          {pulse(f, ePt) > 0.01 && <circle cx={OFF.E[0]} cy={OFF.E[1]} r={14 + 24 * pulse(f, ePt)} fill="none" stroke={OK} strokeWidth={8} />}
        </Fig>
      </Stage>
      <QCard start={2} m={[par, n16, n49, wf(s, 3, 'area')]} />
      <ChoiceRow x={RX - 10} y={590} start={(i) => 8 + i * 3} pulse={(i) => ch[i]} />
      <Chip x={RX} y={700} start={dce} end={wf(s, 5, 'hi')} color={MUTED} size={48}>not drawn to scale</Chip>
      <div style={{ position: 'absolute', left: RX, top: 700, ...fadeUp(f, wf(s, 5, 'hi')) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 84, color: VIO }}>Vantee</span>
        <span style={{ fontSize: 48, fontWeight: 700, color: MUTED, marginLeft: 20 }}>your math tutor</span>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const t0 = wf(s, 0, 'four');
  const keys: K[] = ['dce', 'bec', 'abe', 'aed'];
  const at4 = (i: number) => t0 + i * 10;
  const back = ease(f, wf(s, 1, 'top'), 10);
  const fills = Object.fromEntries(keys.map((k) => [k, k === 'dce' || k === 'abe' ? 1 : 0.6 * pulse(f, at4(keys.indexOf(k)), 24)]));
  const q = ease(f, wf(s, 1, 'all four'), 10);
  return (
    <>
      <Stage>
        <Fig g={OFF} ticks={1} fill={fills} grey={{ aed: 0.6 * back * q, bec: 0.6 * back * q }} num={{ dce: ['16', 1], abe: ['49', 1], aed: ['?', q], bec: ['?', q] }} />
      </Stage>
      <QCard />
      <Chip x={RX} y={600} start={t0} color={MUTED} size={56}>4 triangles</Chip>
      {TOTAL(RX, 720, wf(s, 1, 'together'))}
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig g={OFF} ticks={1} fill={{ dce: 1, abe: 1 }} num={{ dce: ['16', 1], abe: ['49', 1], aed: ['?', 1], bec: ['?', 1] }} />
    </Stage>
    <QCard />
    <ChoiceRow x={RX - 10} y={575} start={() => -30} />
    <PauseBits scene={scene} />
  </>
);

// ---- Solution 1 ----
const Sol1: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const g = lerpGeo(OFF, TRUE, ease(f, s.lines[0].from, 30));
  const same = wf(s, 0, 'same shape');
  const gp = ease(f, same, 45);
  const ghostO = ease(f, same - 4, 8) * (1 - ease(f, s.lines[1].from, 12));
  const par = wf(s, 1, 'parallel');
  const ac = wf(s, 1, 'diagonal');
  const bd = wf(s, 1, 'so does');
  const vert = wf(s, 2, 'opposite');
  const fade = 1 - ease(f, s.lines[3].from, 12);
  const num3 = s.lines[3].from;
  const l4 = s.lines[4].from;
  const l5 = wf(s, 5, 'scale') - 10; // area rows stay readable into line 5
  const hiBase = win(f, wf(s, 3, 'bottom'), l4);
  const ae = wf(s, 6, 'a e');
  return (
    <>
      <Stage>
        <Fig g={g} ticks={1} fill={{ dce: 1, abe: 1 }} num={{ dce: ['16', 1], abe: ['49', 1] }}>
          <Seg a={g.A} b={g.B} color={VIO} w={14} o={Math.max(hiBase, win(f, par, ac))} />
          <Seg a={g.D} b={g.C} color={GRN} w={14} o={Math.max(hiBase, win(f, par, ac))} />
          <Seg a={g.E} b={g.C} color={GRN} w={14} o={ease(f, ae, 10)} />
          <Seg a={g.A} b={g.E} color={VIO} w={14} o={ease(f, ae, 10)} />
          <Ghost g={g} k={7 / 4} p={gp} o={ghostO} />
          <Ang v={g.A} a={g.B} b={g.C} color={C.blue} o={ease(f, ac, 10) * fade} />
          <Ang v={g.C} a={g.D} b={g.A} color={C.blue} o={ease(f, ac, 10) * fade} />
          <Ang v={g.B} a={g.A} b={g.D} n={2} color={RED} o={ease(f, bd, 10) * fade} />
          <Ang v={g.D} a={g.C} b={g.B} n={2} color={RED} o={ease(f, bd, 10) * fade} />
          <Ang v={g.E} a={g.A} b={g.B} r={40} n={3} color={OK} o={ease(f, vert, 10) * fade} />
          <Ang v={g.E} a={g.C} b={g.D} r={40} n={3} color={OK} o={ease(f, vert, 10) * fade} />
        </Fig>
      </Stage>
      <Chip x={RX} y={160} start={same} end={s.lines[1].from} color={GRN} size={54}>same shape, upside down</Chip>
      <TexRow y={170} tex={T`\angle DCA = \angle CAB`} start={ac} end={num3} color={C.blue} />
      <TexRow y={290} tex={T`\angle CDB = \angle DBA`} start={bd} end={num3} color={RED} />
      <TexRow y={410} tex={T`\angle CED = \angle AEB`} start={vert} end={num3} color={OK} />
      <Chip x={RX} y={560} start={wf(s, 2, 'same shape')} end={num3} color={GRN} size={52} solid>same angles = same shape</Chip>
      <Chip x={RX} y={150} start={wf(s, 3, 'scale')} color={VIO} size={50}>ABE side = DCE side × scale</Chip>
      <TexRow y={300} tex={T`\text{base} \times \text{scale}`} start={wf(s, 4, 'base')} end={l5} />
      <TexRow y={420} tex={T`\text{height} \times \text{scale}`} start={wf(s, 4, 'height')} end={l5} />
      <TexRow y={560} tex={T`\text{area} \times \text{scale} \times \text{scale}`} start={wf(s, 4, 'area')} end={l5} color={OK} />
      <Eq x={RX} y={270} parts={[
        { start: wf(s, 5, 'scale'), node: <Tex tex={T`\text{scale} \times \text{scale} =`} size={56} /> },
        { start: wf(s, 5, 'scale') + 8, node: <Tex tex={T`\dfrac{49}{16}`} size={60} /> },
        { start: wf(s, 5, 'seven times seven'), node: <Tex tex={T`= \dfrac{7 \times 7}{4 \times 4}`} size={60} /> },
      ]} />
      <TexRow y={460} tex={T`\text{scale} = \dfrac{7}{4}`} start={wf(s, 6, 'seven over four')} color={OK} size={60} />
      <TexRow y={650} tex={T`AE = \dfrac{7}{4} \times EC`} start={ae} color={VIO} size={60} />
    </>
  );
};

const Sol1Sides: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const g = TRUE;
  const l2 = s.lines[2].from;
  const l3 = s.lines[3].from;
  const left = win(f, wf(s, 0, 'left'), l2);
  const right = win(f, l2, l3);
  const h = wf(s, 0, 'share');
  const fD = foot(g.D, g.A, g.C);
  const fC = foot(g.C, g.B, g.D);
  const p1 = wf(s, 1, 'twenty-eight');
  const p2 = wf(s, 2, 'twenty-eight');
  const ans = wf(s, 4, 'one hundred');
  const [n1, n2, n3, n4] = sq(s, 3, 'sixteen twenty twenty forty');
  return (
    <>
      <Stage>
        <Fig g={g} ticks={1} fill={{ dce: 1, abe: 1 - 0.7 * Math.max(left, right), aed: ease(f, wf(s, 0, 'left'), 10) * (1 - right * 0.8), bec: ease(f, l2, 10) }}
          num={{ dce: ['16', 1], abe: ['49', 1], aed: ['28', ease(f, p1, 8)], bec: ['28', ease(f, p2, 8)] }}>
          <Seg a={g.A} b={g.E} color={VIO} w={13} o={left} />
          <Seg a={g.E} b={g.C} color={GRN} w={13} o={left} />
          <Dash a={g.D} b={fD} p={ease(f, h, 14)} o={left} color={ROSE} w={9} />
          <RightAngle at={fD} d1={unit(fD, g.D)} d2={unit(fD, g.C)} s={18} o={ease(f, h + 10, 8) * left} />
          <Seg a={g.B} b={g.E} color={VIO} w={13} o={right} />
          <Seg a={g.E} b={g.D} color={GRN} w={13} o={right} />
          <Dash a={g.C} b={fC} p={ease(f, wf(s, 2, 'shared'), 14)} o={right} color={ROSE} w={9} />
          <RightAngle at={fC} d1={unit(fC, g.C)} d2={unit(fC, g.D)} s={18} o={ease(f, wf(s, 2, 'shared') + 10, 8) * right} />
        </Fig>
      </Stage>
      <Chip x={RX} y={128} start={h} end={l3} color={ROSE} size={50}>same tip = same height</Chip>
      <Eq x={RX} y={280} end={l3} parts={[
        { start: wf(s, 1, 'a e'), node: <Tex tex={T`AE = \dfrac{7}{4} \times EC`} size={56} color={VIO} /> },
      ]} />
      <Eq x={1460} y={278} end={l3} parts={[
        { start: wf(s, 1, 'sixteen'), node: <Tex tex={T`16 \times \dfrac{7}{4} =`} size={60} /> },
        { start: p1, node: <Tex tex="28" size={68} color={OK} /> },
      ]} />
      <Eq x={RX} y={540} end={l3} parts={[{ start: wf(s, 2, 'b e'), node: <Tex tex={T`BE = \dfrac{7}{4} \times ED`} size={56} color={VIO} /> }]} />
      <Eq x={1460} y={538} end={l3} parts={[
        { start: wf(s, 2, 'tip'), node: <Tex tex={T`16 \times \dfrac{7}{4} =`} size={60} /> },
        { start: p2, node: <Tex tex="28" size={68} color={OK} /> },
      ]} />
      <Eq x={RX} y={300} parts={[
        { start: n1, node: <Tex tex="16" size={68} color={GRN} /> },
        { start: n2, node: <Tex tex="+\, 28" size={68} /> },
        { start: n3, node: <Tex tex="+\, 28" size={68} /> },
        { start: n4, node: <Tex tex="+\, 49" size={68} color={VIO} /> },
      ]} />
      <Eq x={RX} y={440} parts={[
        { start: n4 + 8, node: <Tex tex="=" size={68} /> },
        { start: n4 + 8, node: <span style={{ position: 'relative', display: 'inline-block', minWidth: 150 }}>
          <span style={{ opacity: 1 - ease(f, ans, 6) }}><Tex tex="?" size={80} /></span>
          <span style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, ans, 6) }}><Tex tex="121" size={80} color={OK} /></span>
        </span> },
      ]} />
      <ChoiceRow x={RX - 10} y={730} start={() => l3} marks={[{ i: 2, from: wf(s, 4, 'choice'), color: OK }]} />
      <Confetti x={1620} y={480} start={ans} seed={7} />
      <Answer x={1620} y={520} value="121" start={ans} chime={CHIME} />
    </>
  );
};

// ---- Solution 2 ----
const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const g = TRUE;
  const L = (i: number) => s.lines[i].from;
  const adc = wf(s, 0, 'a d c');
  const bdc = wf(s, 0, 'b d c');
  const base = wf(s, 1, 'base');
  const tall = wf(s, 1, 'equally');
  const lift = ease(f, wf(s, 2, 'off'), 24);
  const hA: Pt = [g.A[0], g.D[1]];
  const hB: Pt = [g.B[0], g.D[1]];
  const hs = win(f, tall, L(2));
  const tipD = win(f, wf(s, 3, 'tip'), L(4));
  const tipB = win(f, wf(s, 4, 'tip'), L(5));
  const segs = win(f, wf(s, 3, 'a e'), L(5));
  const S28 = wf(s, 6, 'twenty-eight');
  const sO = ease(f, L(3) + 8, 10) * (1 - ease(f, S28 - 6, 6));
  const l8 = L(8) + 16; // the 121 row stays 2 s
  const e2 = wf(s, 3, 'over') - 12; // so does AED = BEC
  return (
    <>
      <Stage>
        <Fig g={g} ticks={1} fill={{ dce: 1 - 0.8 * win(f, L(2) + 20, L(3)), abe: 1, aed: ease(f, L(2) + 20, 10), bec: ease(f, L(2) + 20, 10) }}
          num={{
            dce: ['16', 1 - win(f, L(2) + 10, L(3))], abe: ['49', 1],
            aed: f < S28 ? ['S', sO] : ['28', ease(f, S28, 8)], bec: f < S28 ? ['S', sO] : ['28', ease(f, S28, 8)],
          }}>
          <Poly pts={[g.A, g.D, g.C]} color={C.blue} width={11} progress={ease(f, adc, 20)} opacity={1 - ease(f, L(2), 10)} />
          <Poly pts={[g.B, g.D, g.C]} color={ROSE} width={11} dashed progress={ease(f, bdc, 20)} opacity={1 - ease(f, L(2), 10)} />
          <Seg a={g.D} b={g.C} color={GRN} w={15} o={win(f, base, L(2))} />
          <line x1={hA[0]} y1={hA[1]} x2={hB[0]} y2={hB[1]} stroke={INK} strokeWidth={4} strokeDasharray="6 12" opacity={hs} />
          <Dash a={g.A} b={hA} p={ease(f, tall, 14)} o={hs} />
          <Dash a={g.B} b={hB} p={ease(f, tall, 14)} o={hs} />
          <RightAngle at={hA} d1={[1, 0]} d2={[0, 1]} o={hs} />
          <RightAngle at={hB} d1={[-1, 0]} d2={[0, 1]} o={hs} />
          <g transform={`translate(0 ${-60 * lift})`} opacity={win(f, wf(s, 2, 'take'), wf(s, 2, "what's"))}>
            <polygon points={pstr(ptsOf(g, 'dce'))} fill={GRN} opacity={0.55} stroke={GRN} strokeWidth={6} />
          </g>
          <Seg a={g.A} b={g.E} color={VIO} w={13} o={segs} />
          <Seg a={g.E} b={g.C} color={GRN} w={13} o={segs} />
          <circle cx={g.D[0]} cy={g.D[1]} r={15} fill="none" stroke={ROSE} strokeWidth={8} opacity={tipD} />
          <circle cx={g.B[0]} cy={g.B[1]} r={15} fill="none" stroke={ROSE} strokeWidth={8} opacity={tipB} />
        </Fig>
      </Stage>
      <TexRow y={200} tex={T`\triangle ADC`} start={adc} end={L(1)} color={C.blue} size={64} />
      <TexRow y={330} tex={T`\triangle BDC`} start={bdc} end={L(1)} color={ROSE} size={64} />
      <Chip x={RX} y={200} start={base} end={L(2)} color={GRN} size={52}>same base DC</Chip>
      <Chip x={RX} y={330} start={tall} end={L(2)} color={INK} size={52}>same height</Chip>
      <TexRow y={480} tex={T`\triangle ADC = \triangle BDC`} start={wf(s, 1, 'areas')} end={L(2)} color={OK} size={60} />
      <TexRow y={220} tex={T`\triangle ADC - \triangle DCE = \triangle AED`} start={wf(s, 2, 'off')} end={e2} />
      <TexRow y={360} tex={T`\triangle BDC - \triangle DCE = \triangle BEC`} start={wf(s, 2, "what's")} end={e2} />
      <TexRow y={520} tex={T`\triangle AED = \triangle BEC`} start={wf(s, 2, 'equal')} end={e2} color={OK} size={64} />
      <TexRow y={180} tex={T`\dfrac{S}{16} = \dfrac{AE}{EC}`} start={wf(s, 3, 'over')} end={L(5)} size={64} />
      <Chip x={1400} y={220} start={wf(s, 3, 'tip')} end={L(5)} color={ROSE} size={48}>shared tip D</Chip>
      <TexRow y={430} tex={T`\dfrac{49}{S} = \dfrac{AE}{EC}`} start={wf(s, 4, 'over')} end={L(5)} size={64} />
      <Chip x={1400} y={470} start={wf(s, 4, 'tip')} end={L(5)} color={ROSE} size={48}>shared tip B</Chip>
      <TexRow y={150} tex={T`\dfrac{S}{16} = \dfrac{49}{S}`} start={wf(s, 5, 's over')} end={l8} size={60} />
      <TexRow y={340} tex={T`S \times S = 16 \times 49`} start={wf(s, 5, 'that means')} end={l8} />
      <TexRow y={440} tex={T`S \times S = 4 \times 4 \times 7 \times 7`} start={wf(s, 6, 'four')} end={l8} />
      <TexRow y={540} tex={T`S \times S = (4 \times 7) \times (4 \times 7)`} start={wf(s, 6, 'so s')} end={l8} />
      <TexRow y={640} tex={T`S = 28`} start={S28} end={l8} color={OK} />
      <Eq x={RX} y={740} end={l8} parts={[
        { start: L(7), node: <Tex tex={T`16 + 28 + 28 + 49 =`} size={56} /> },
        { start: wf(s, 7, 'one hundred'), node: <Tex tex={T`121 \; \checkmark`} size={64} color={OK} /> },
      ]} />
      <Stage>
        <Square a={4} b={7} u={40} x={1220} y={230} draw={ease(f, l8, 12)} cut={ease(f, wf(s, 8, 'four plus seven'), 14)} nums={ease(f, wf(s, 8, 'same four'), 10)} />
      </Stage>
      <Eq x={1190} y={720} parts={[
        { start: wf(s, 9, 'eleven times'), node: <Tex tex={T`11 \times 11 =`} size={64} /> },
        { start: wf(s, 9, 'one hundred'), node: <Tex tex="121" size={72} color={OK} /> },
      ]} />
    </>
  );
};

// ---- Traps ----
const TCard: React.FC<{ y: number; start: number; head: string; strike: number; a: React.ReactNode; b: React.ReactNode; bAt: number }> = ({ y, start, head, strike, a, b, bAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: RX - 40, top: y, width: 950, height: 168, background: C.card, border: `6px solid ${RED}`, borderRadius: 24, display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', boxSizing: 'border-box', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start, 12) }}>
      <span style={{ fontSize: 48, fontWeight: 900, color: RED, width: 178, flexShrink: 0, whiteSpace: 'nowrap' }}>
        <Strike start={strike}>{head}</Strike>
      </span>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 0, lineHeight: 1.1, whiteSpace: 'nowrap' }}>
        <div>{a}</div>
        <div style={{ fontSize: 48, fontWeight: 800, color: MUTED, opacity: ease(f, bAt, 10) }}>{b}</div>
      </div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const g = TRUE;
  const L = (i: number) => s.lines[i].from;
  const inB = f >= L(1) && f < L(2);
  const inE = win(f, L(4), L(5));
  const last = win(f, L(5));
  const fill = {
    dce: 1 - 0.8 * last,
    abe: 1,
    aed: Math.max(win(f, L(1), L(2)), win(f, L(2), L(4)), inE, last),
    bec: Math.max(win(f, L(2), L(4)), inE),
  };
  const side: [string, number, string?] = f >= L(4) && f < L(5) ? ['49', ease(f, wf(s, 4, 'uses'), 8), RED] : ['28', 1];
  return (
    <>
      <Stage>
        <Fig g={g} ticks={1} fill={fill} num={{
          dce: ['16', 1], abe: ['49', 1],
          aed: f < L(1) ? undefined : side,
          bec: f < L(1) || f >= L(5) ? undefined : inB ? ['?', 1, RED] : side,
        }}>
          {inB && <polygon points={pstr(ptsOf(g, 'bec'))} fill="none" stroke={RED} strokeWidth={10} opacity={pulse(f, wf(s, 1, 'there'), 40)} />}
          <Seg a={g.D} b={g.E} color={GRN} w={14} o={ease(f, wf(s, 5, 'd e'), 10)} />
          <Seg a={g.E} b={g.B} color={VIO} w={14} o={ease(f, wf(s, 5, 'd e'), 10)} />
          <circle cx={g.A[0]} cy={g.A[1]} r={15} fill="none" stroke={ROSE} strokeWidth={8} opacity={ease(f, wf(s, 5, 'tip'), 10)} />
        </Fig>
      </Stage>
      <TCard y={114} start={L(0)} head="A · 65" strike={wf(s, 0, 'leaves')} a={<Tex tex={T`16 + 49 = 65`} size={56} />} b="side triangles missing" bAt={wf(s, 0, 'leaves')} />
      <TCard y={291} start={L(1)} head="B · 93" strike={wf(s, 1, 'just one')} a={<Tex tex={T`65 + 28 = 93`} size={56} />} b="only one side counted" bAt={wf(s, 1, 'just one')} />
      <TCard y={468} start={L(2)} head="D · 130" strike={wf(s, 3, 'fifty-six')} a={<Tex tex={T`2 \times 65 = 130`} size={56} />} b={<Tex tex={T`28 + 28 = 56, \text{ not } 65`} size={50} />} bAt={wf(s, 3, 'add')} />
      <TCard y={645} start={L(4)} head="E · 163" strike={wf(s, 5, 'smaller')} a={<Tex tex={T`16 + 49 + 49 + 49 = 163`} size={50} />} b={<Tex tex={T`DE < EB, \text{ so } AED < ABE`} size={48} />} bAt={wf(s, 5, 'd e')} />
    </>
  );
};

// ---- Variant ----
const VCard: React.FC<{ start: number; total: number }> = ({ start, total }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: RX, top: 170, width: 900, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '28px 40px', fontSize: 56, fontWeight: 800, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', borderLeft: `14px solid ${VIO}`, ...fadeUp(f, start) }}>
      AB is parallel to DC.
      <div style={{ opacity: ease(f, total, 10), color: VIO, fontWeight: 900 }}>Area of the trapezoid?</div>
    </div>
  );
};

const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const a = wf(s, 1, 'nine');
  const b = wf(s, 1, 'twenty-five');
  const par = wf(s, 0, 'parallel');
  return (
    <>
      <Stage>
        <Fig g={VOFF} draw={ease(f, 0, 24)} diag={ease(f, 12, 12)} letters={ease(f, 14, 10)} ticks={ease(f, par, 10)} fill={{ dce: ease(f, a, 8), abe: ease(f, b, 8) }} num={{ dce: ['9', ease(f, a, 8)], abe: ['25', ease(f, b, 8)] }} />
      </Stage>
      <VCard start={par} total={wf(s, 1, 'what')} />
      <Chip x={RX} y={440} start={s.lines[1].from} color={MUTED} size={48}>not drawn to scale</Chip>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig g={VOFF} ticks={1} fill={{ dce: 1, abe: 1 }} num={{ dce: ['9', 1], abe: ['25', 1], aed: ['?', 1], bec: ['?', 1] }} />
    </Stage>
    <VCard start={-30} total={-30} />
    <Countdown scene={scene} seconds={5} x={1420} y={660} tick={TICK} />
  </>
);

const VSol: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const g = lerpGeo(VOFF, VTRUE, ease(f, s.lines[0].from, 30));
  const L = (i: number) => s.lines[i].from;
  const fifteen = wf(s, 1, 'fifteen');
  const [n1, n2, n3, n4] = sq(s, 2, 'nine fifteen fifteen twenty');
  const ans = wf(s, 3, 'sixty-four');
  const l4 = L(4) + 24; // 64 stays 2 s
  return (
    <>
      <Stage>
        <Fig g={g} ticks={1} fill={{ dce: 1, abe: 1, aed: ease(f, L(1), 10), bec: ease(f, L(1), 10) }} num={{ dce: ['9', 1], abe: ['25', 1], aed: ['15', ease(f, fifteen, 8)], bec: ['15', ease(f, fifteen, 8)] }} />
      </Stage>
      <TexRow y={200} tex={T`\dfrac{25}{9} = \dfrac{5 \times 5}{3 \times 3}`} start={wf(s, 0, 'five times five')} end={L(2)} size={60} />
      <TexRow y={380} tex={T`\text{scale} = \dfrac{5}{3}`} start={wf(s, 0, 'five over three')} end={L(2)} color={OK} size={60} />
      <Eq x={RX} y={560} end={L(2)} parts={[
        { start: wf(s, 1, 'five thirds'), node: <Tex tex={T`9 \times \dfrac{5}{3} =`} size={60} /> },
        { start: fifteen, node: <Tex tex="15" size={68} color={OK} /> },
      ]} />
      <Eq x={RX} y={230} end={l4} parts={[
        { start: n1, node: <Tex tex="9" size={68} color={GRN} /> },
        { start: n2, node: <Tex tex="+\, 15" size={68} /> },
        { start: n3, node: <Tex tex="+\, 15" size={68} /> },
        { start: n4, node: <Tex tex="+\, 25" size={68} color={VIO} /> },
      ]} />
      <Eq x={RX} y={370} end={l4} parts={[
        { start: n4 + 8, node: <Tex tex="=" size={68} /> },
        { start: n4 + 8, node: <span style={{ position: 'relative', display: 'inline-block', minWidth: 120 }}>
          <span style={{ opacity: 1 - ease(f, ans, 6) }}><Tex tex="?" size={80} /></span>
          <span style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, ans, 6) }}><Tex tex="64" size={80} color={OK} /></span>
        </span> },
      ]} />
      {f < l4 && <Confetti x={1450} y={620} start={ans} seed={11} />}
      {f < l4 && <Answer x={1450} y={640} value="64" start={ans} chime={CHIME} />}
      <Stage>
        <Square a={3} b={5} u={55} x={1220} y={230} draw={ease(f, l4, 12)} cut={ease(f, wf(s, 4, 'three plus five'), 14)} nums={ease(f, wf(s, 4, 'three plus five') + 20, 10)} />
      </Stage>
      <Eq x={1230} y={730} parts={[
        { start: wf(s, 4, 'eight times'), node: <Tex tex={T`8 \times 8 =`} size={64} /> },
        { start: wf(s, 4, 'sixty-four'), node: <Tex tex="64" size={72} color={OK} /> },
      ]} />
    </>
  );
};

// ---- Recap ----
const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const g = TRUE;
  const same = wf(s, 0, 'same shape');
  const sides = wf(s, 1, 'two side');
  const card = (y: number, start: number, col: string, text: string) => (
    <div style={{ position: 'absolute', left: RX, top: y, width: 900, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 44px', borderLeft: `14px solid ${col}`, fontSize: 52, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {text}
    </div>
  );
  return (
    <>
      <Stage>
        <Fig g={g} ticks={1} fill={{ dce: 1, abe: 1, aed: ease(f, sides, 10), bec: ease(f, sides, 10) }} num={{ dce: ['16', 1], abe: ['49', 1], aed: ['=', ease(f, sides, 10)], bec: ['=', ease(f, sides, 10)] }} />
      </Stage>
      {card(130, same, GRN, 'Top and bottom triangles have the same shape.')}
      {card(340, wf(s, 1, 'scale'), VIO, 'Find the scale from their areas.')}
      {card(500, sides, AMB, 'The two side triangles are always equal.')}
      <SignOff start={s.lines[2].from + 4} text="Draw your own trapezoid!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-sides': Sol1Sides,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: off-scale trapezoid with the two known areas. No answer, no side areas.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["What's", 'the', <span key="n" style={{ color: RED }}>total?</span>]}>
    <svg viewBox="100 170 820 690" style={{ width: '100%', height: '100%' }}>
      <Fig g={OFF} ticks={1} fill={{ dce: 1, abe: 1 }} num={{ dce: ['16', 1], abe: ['49', 1], aed: ['?', 1, RED], bec: ['?', 1, RED] }} />
    </svg>
  </ThumbFrame>
);
