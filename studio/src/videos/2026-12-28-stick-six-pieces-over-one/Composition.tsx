import { Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { NUNITO } from '../../lib/fonts';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Choices, Mark, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-stick-six-pieces-over-one';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = '#0cc281'; // left piece / x-wall
const PURPLE = '#7b61ff'; // middle piece / slanted wall
const ORANGE = '#f59f0a'; // right piece / y-wall
const COL = [GREEN, PURPLE, ORANGE];
const RED = C.red;
const GREY = '#9aa3b5';
const OKG = C.green;
const INF = 1e9;

// ---------- word timing (words.json: frame of every spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i; `skip` = which word of the phrase, `nth` = which occurrence. Throws when absent. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry (maths coordinates, y up; numbers checked in verify.py) ----------
type M = (x: number, y: number) => Pt;
const M0: M = (x, y) => [260 + 113 * x, 800 - 113 * y]; // stick 6: 0..6 -> 678 px
const M8: M = (x, y) => [260 + 85 * x, 800 - 85 * y]; // variant, stick 8: 0..8 -> 680 px
const tp = (ps: Pt[], m: M): Pt[] => ps.map((p) => m(p[0], p[1]));
const pathOf = (ps: Pt[]) => `M ${ps.map((p) => p.join(' ')).join(' L ')} Z`;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpPt = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const centroid = (ps: Pt[]): Pt => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];

const bigOf = (n: number): Pt[] => [[0, 0], [0, n], [n, n]];
const BIG = bigOf(6);
const COPY: Pt[] = [[1, 2], [1, 5], [4, 5]];
const HEX: Pt[] = [[1, 3], [2, 3], [3, 4], [3, 5], [2, 5], [1, 4]];
const CORN_R: Pt[] = [[3, 4], [3, 5], [4, 5]]; // x >= 3 (left piece too long)
const CORN_M: Pt[] = [[1, 4], [1, 5], [2, 5]]; // y - x >= 3 (middle too long)
const CORN_B: Pt[] = [[1, 2], [1, 3], [2, 3]]; // 6 - y >= 3 (right too long)
const MID: Pt[] = [[0, 3], [3, 3], [3, 6]];
const TINY: Pt[][] = [[[0, 3], [1, 3], [1, 4]], [[2, 3], [3, 3], [3, 4]], [[2, 5], [3, 5], [3, 6]]];
const VCOPY: Pt[] = [[1, 2], [1, 7], [6, 7]];
const VCORN: Pt[][] = [[[4, 5], [4, 7], [6, 7]], [[1, 5], [1, 7], [3, 7]], [[1, 2], [1, 4], [3, 4]]];

// ---------- small helpers ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a result shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 56, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  const sz = Math.max(56, size);
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 18, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => {
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: sz, fontWeight: 800, color: col }}>
            {typeof t === 'string' ? <Tex tex={t} size={sz} color={col} /> : t}
          </span>
        );
      })}
    </div>
  );
};
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number }> = ({ tex, start, ...r }) => <EqSplit parts={[[tex, start]]} {...r} />;
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; opacity?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color = C.ink, size = 48, opacity = 1, w, center, children }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: Math.max(48, size), fontWeight: 900, color, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};
const Pg: React.FC<{ pts: Pt[]; fill?: string; fo?: number; stroke?: string; sw?: number; op?: number; dash?: string }> = ({ pts, fill = 'none', fo = 1, stroke = 'none', sw = 5, op = 1, dash }) =>
  op <= 0 ? null : <path d={pathOf(pts)} fill={fill} fillOpacity={fo} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} opacity={op} />;
const Ln: React.FC<{ a: Pt; b: Pt; color?: string; sw?: number; op?: number; dash?: string; prog?: number }> = ({ a, b, color = C.ink, sw = 4, op = 1, dash, prog = 1 }) => {
  if (op <= 0 || prog <= 0) return null;
  const e = lerpPt(a, b, prog);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray={dash} opacity={op} />;
};
const T: React.FC<{ x: number; y: number; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; op?: number; halo?: boolean; children: React.ReactNode }> = ({ x, y, size = 48, fill = C.ink, anchor = 'middle', weight = 900, op = 1, halo = true, children }) =>
  op <= 0 ? null : (
    <text x={x} y={y} fontFamily={NUNITO} fontSize={Math.max(48, size)} fontWeight={weight} fill={fill} textAnchor={anchor} dominantBaseline="middle" opacity={op} stroke={halo ? C.bg : 'none'} strokeWidth={halo ? 8 : 0} paintOrder="stroke">
      {children}
    </text>
  );
const Dot: React.FC<{ p: Pt; r?: number; color?: string; op?: number }> = ({ p, r = 15, color = C.ink, op = 1 }) =>
  op <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={4} opacity={op} />;
/** A dimension bracket between screen points a and b, pushed (dx, dy) away; label at the middle pushed (lx, ly) further. */
const Bracket: React.FC<{ a: Pt; b: Pt; dx: number; dy: number; lx: number; ly: number; label: string; op: number; color?: string; size?: number }> = ({ a, b, dx, dy, lx, ly, label, op, color = C.ink, size = 48 }) => {
  if (op <= 0) return null;
  const A: Pt = [a[0] + dx, a[1] + dy], B: Pt = [b[0] + dx, b[1] + dy];
  const tk = 14;
  const ux = dx / (Math.hypot(dx, dy) || 1), uy = dy / (Math.hypot(dx, dy) || 1);
  return (
    <g opacity={op}>
      <Ln a={A} b={B} color={color} sw={6} />
      <Ln a={[A[0] - ux * tk, A[1] - uy * tk]} b={[A[0] + ux * tk, A[1] + uy * tk]} color={color} sw={6} />
      <Ln a={[B[0] - ux * tk, B[1] - uy * tk]} b={[B[0] + ux * tk, B[1] + uy * tk]} color={color} sw={6} />
      <T x={(A[0] + B[0]) / 2 + lx} y={(A[1] + B[1]) / 2 + ly} size={size} fill={color}>{label}</T>
    </g>
  );
};
const Okay: React.FC<{ x: number; y: number; r?: number; op?: number }> = ({ x, y, r = 27, op = 1 }) => (
  <g opacity={op}>
    <circle cx={x} cy={y} r={r} fill={OKG} />
    <path d={`M ${x - r * 0.45} ${y + r * 0.04} L ${x - r * 0.11} ${y + r * 0.37} L ${x + r * 0.48} ${y - r * 0.37}`} stroke="#fff" strokeWidth={r * 0.22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
const Badge: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, background: OKG, color: '#fff', borderRadius: 999, padding: '10px 50px', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {children}
        </div>
      )}
    </>
  );
};

// ---------- the stick (a, b = cut points as fractions of its length) ----------
const Stick: React.FC<{
  x0: number; y: number; w: number; a: number; b: number; h?: number; gap?: number; opacity?: number; neutral?: number;
  labels?: React.ReactNode[]; lsize?: number; marks?: { v: number; label: string }[]; ruler?: number; redLast?: boolean; crack?: number;
}> = ({ x0, y, w, a, b, h = 50, gap = 0, opacity = 1, neutral = 0, labels = [], lsize = 50, marks = [], ruler, redLast, crack = 0 }) => {
  if (opacity <= 0) return null;
  const bounds = [0, a, b, 1];
  return (
    <div style={{ opacity }}>
      <Stage>
        {[0, 1, 2].map((i) => {
          const px = x0 + bounds[i] * w + (i - 1) * gap;
          const pw = (bounds[i + 1] - bounds[i]) * w;
          return (
            <g key={i}>
              <rect x={px + 1} y={y} width={Math.max(0, pw - 2)} height={h} rx={10} fill={GREY} opacity={neutral} />
              <rect x={px + 1} y={y} width={Math.max(0, pw - 2)} height={h} rx={10} fill={COL[i]} opacity={1 - neutral} stroke={redLast && i === 2 ? RED : 'none'} strokeWidth={8} />
            </g>
          );
        })}
        {ruler && Array.from({ length: Math.round(1 / ruler) + 1 }, (_, k) => k * ruler).map((v, k) => (
          <Ln key={k} a={[x0 + v * w, y + h + 8]} b={[x0 + v * w, y + h + 26]} color={C.muted} sw={4} />
        ))}
        {marks.map((m, i) => (
          <g key={i}>
            <Ln a={[x0 + m.v * w, y - 10]} b={[x0 + m.v * w, y + h + 8]} color={C.ink} sw={6} />
            <T x={x0 + m.v * w} y={y - 34} size={48}>{m.label}</T>
          </g>
        ))}
        {crack > 0 && [a, b].map((v, i) => (
          <path key={i} d={`M ${x0 + v * w + (i === 0 ? 0 : gap) - 14} ${y - 22} l 14 18 l -14 18 l 14 18 l -14 18 l 14 18`} stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={crack} />
        ))}
      </Stage>
      {labels.map((l, i) =>
        l === null || l === undefined ? null : (
          <div key={i} style={{ position: 'absolute', left: x0 + ((bounds[i] + bounds[i + 1]) / 2) * w + (i - 1) * gap, top: y - 8, transform: 'translate(-50%, -100%)', fontSize: Math.max(48, lsize), fontWeight: 900, color: i === 2 && redLast ? RED : COL[i], whiteSpace: 'nowrap' }}>
            {l}
          </div>
        ),
      )}
    </div>
  );
};
const PANEL = { x0: 1080, y: 170, w: 740 };

// ---------- the plane ----------
const TicksAxes: React.FC<{ m: M; n?: number; op?: number }> = ({ m, n = 6, op = 1 }) => (
  <g opacity={op}>
    {Array.from({ length: n + 1 }, (_, v) => (
      <g key={v}>
        <T x={m(v, 0)[0]} y={m(0, 0)[1] + 26} size={48} fill={C.muted} weight={800} halo={false}>{String(v)}</T>
        {v > 0 && <T x={m(0, 0)[0] - 16} y={m(0, v)[1] + (v === n ? 28 : 0)} size={48} fill={C.muted} weight={800} anchor="end" halo={false}>{String(v)}</T>}
      </g>
    ))}
  </g>
);
/** square (faint), big triangle (top half), diagonal. `bottom` dims the lower half. */
const Base: React.FC<{ m: M; n?: number; sq?: number; tri?: number; diag?: number; bottom?: number; glow?: number }> = ({ m, n = 6, sq = 1, tri = 1, diag = 1, bottom = 1, glow = 0 }) => (
  <>
    <Pg pts={tp([[0, 0], [n, 0], [n, n], [0, n]], m)} fill={GREY} fo={0.1 * bottom} stroke={C.ink} sw={5} op={sq} />
    <Pg pts={tp(bigOf(n), m)} fill={C.blue} fo={0.16} stroke={C.blue} sw={5 + 6 * glow} op={tri} />
    <Ln a={m(0, 0)} b={m(n, n)} color={C.ink} sw={6} prog={diag} />
  </>
);
const Corner: React.FC<{ pts: Pt[]; m: M; start: number; f: number }> = ({ pts, m, start, f }) => {
  const p = ease(f, start, 14);
  return <Pg pts={tp(pts, m)} fill={RED} fo={0.38 * p} stroke={RED} sw={5} op={p} />;
};
const Wall: React.FC<{ a: Pt; b: Pt; color: string; m: M; f: number; start: number; sw?: number }> = ({ a, b, color, m, f, start, sw = 9 }) => (
  <Ln a={m(a[0], a[1])} b={m(b[0], b[1])} color={color} sw={sw} prog={ease(f, start, 18)} />
);
/** faint lattice x = k, y = k, y - x = k: splits the big triangle into 36 equal small triangles */
const Lattice: React.FC<{ m: M; op: number }> = ({ m, op }) => (
  <g opacity={op}>
    {[1, 2, 3, 4, 5].map((k) => (
      <g key={k}>
        <Ln a={m(k, k)} b={m(k, 6)} color={C.muted} sw={2.5} />
        <Ln a={m(0, k)} b={m(k, k)} color={C.muted} sw={2.5} />
        <Ln a={m(0, k)} b={m(6 - k, 6)} color={C.muted} sw={2.5} />
      </g>
    ))}
  </g>
);

// ---------- Scene: intro ----------
const triPts = (a: number, b: number, c: number, s: number): Pt[] => {
  // sides: A-B = c (base), A-C = b, B-C = a
  const cx = (b * b + c * c - a * a) / (2 * c), cy = Math.sqrt(Math.max(0, b * b - cx * cx));
  return [[0, 0], [c * s, 0], [cx * s, -cy * s]];
};
/** Two rule cards (triangle / every piece > 1) with the chance under each and a "Tie?" circle between them. */
const HookCards: React.FC<{ x: number; y: number; f: number; start: number; q?: [string, string]; tie?: number }> = ({ x, y, f, start, q = ['?', '?'], tie = 0 }) => {
  const p = ease(f, start, 16);
  const W = 760, H = 440, G = 170;
  const tri = triPts(0.34, 0.36, 0.3, 560);
  const bars = [1.2, 2.7, 2.1];
  const bx = 70, bw = 620, u = bw / 6;
  return (
    <Stage>
      <g opacity={p} transform={`translate(0 ${(1 - p) * 20})`}>
        {[0, 1].map((k) => (
          <rect key={k} x={x + k * (W + G)} y={y} width={W} height={H} rx={36} fill={C.card} stroke={tie > 0 ? OKG : C.line} strokeWidth={tie > 0 ? 10 : 4} />
        ))}
        <T x={x + W / 2} y={y + 56} size={54} halo={false}>Triangle?</T>
        <T x={x + W + G + W / 2} y={y + 56} size={54} halo={false}>Every piece {'>'} 1?</T>
        {/* left: pieces form a triangle */}
        <g transform={`translate(${x + W / 2 - 84} ${y + 330})`}>
          <Ln a={tri[0]} b={tri[1]} color={COL[2]} sw={20} />
          <Ln a={tri[0]} b={tri[2]} color={COL[0]} sw={20} />
          <Ln a={tri[1]} b={tri[2]} color={COL[1]} sw={20} />
        </g>
        {/* right: pieces over a ruler, the tick at 1 in red */}
        <g transform={`translate(${x + W + G + bx} ${y + 130})`}>
          {bars.map((v, i) => {
            const x0 = bars.slice(0, i).reduce((s, q2) => s + q2, 0) * u + i * 16;
            return <rect key={i} x={x0} y={0} width={v * u} height={52} rx={10} fill={COL[i]} />;
          })}
          <Ln a={[0, 100]} b={[bw + 32, 100]} color={C.muted} sw={5} />
          {Array.from({ length: 7 }, (_, k) => (
            <Ln key={k} a={[k * u, 100]} b={[k * u, k === 1 ? 134 : 120]} color={k === 1 ? RED : C.muted} sw={k === 1 ? 8 : 4} />
          ))}
          <T x={u} y={172} size={52} fill={RED} halo={false}>1</T>
        </g>
        {[0, 1].map((k) => (
          <T key={k} x={x + k * (W + G) + W / 2} y={y + H - 38} size={q[k].length > 2 ? 60 : 78} fill={tie > 0 ? OKG : PURPLE} halo={false}>{q[k]}</T>
        ))}
        <circle cx={x + W + G / 2} cy={y + H / 2} r={78} fill={tie > 0 ? OKG : PURPLE} />
        <T x={x + W + G / 2} y={y + H / 2 + 2} size={54} fill="#fff" halo={false}>{tie > 0 ? 'Tie!' : 'Tie?'}</T>
        <Okay x={x + 2 * W + G - 52} y={y + 56} r={34} op={tie} />
        <Okay x={x + W - 52} y={y + 56} r={34} op={tie} />
      </g>
    </Stage>
  );
};
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const snap = at(scene, 0, 0.5);
  const l2 = at(scene, 1, 0.0);
  const s2 = ease(f, l2 + 4, 24);
  const gap = ease(f, snap, 16) * 20;
  const x0 = lerp(360, 610, s2), w = lerp(1200, 700, s2), y = lerp(440, 180, s2);
  const pulse = 1 + 0.06 * Math.sin(((f - wf(scene, 1, 'tie')) / 30) * 2 * Math.PI);
  return (
    <>
      <Stick x0={x0} y={y} w={w} a={0.24} b={0.68} gap={gap * (1 - 0.4 * s2)} neutral={1 - ease(f, snap, 8)} crack={ease(f, snap - 6, 6) * (1 - s2)} />
      <Stage>
        <Bracket a={[x0, y + 50]} b={[x0 + w, y + 50]} dx={0} dy={40} lx={0} ly={50} label="6" op={(1 - s2) * (1 - ease(f, snap, 8))} size={64} />
      </Stage>
      <HookCards x={100} y={265} f={f} start={l2 + 14} />
      <Tag x={0} y={725} w={1920} center start={wf(scene, 1, 'tie')} size={60} color={PURPLE}>
        <span style={{ display: 'inline-block', transform: `scale(${pulse})` }}>Guess now!</span>
      </Tag>
    </>
  );
};

// ---------- Scene: question ----------
/** Constant weight inside a Mark, so the text doesn't rewrap when the highlight comes on. */
const Heavy: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontWeight: 800 }}>{children}</span>;
const PROMPT = 'A stick of length 6 is cut at 2 points, chosen independently and uniformly at random along it, making 3 pieces. What is the probability that every piece is ';
const CHOICES = ['\\dfrac1{12}', '\\dfrac19', '\\dfrac16', '\\dfrac14', '\\dfrac13'];
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number) => Math.min(at(scene, 1, 0) + 4 + 8 * i, 230);
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 120, width: 1720, height: 500, background: C.card, borderRadius: 36, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) }} />
      <Text x={150} y={135} w={600} size={48} color={C.primary} weight={900} style={fadeUp(f, 4)}>Question</Text>
      <Text x={150} y={195} w={1560} size={48} weight={700} style={{ ...fadeUp(f, 8), lineHeight: 1.38 }}>
        {PROMPT}
        <Mark on={wf(scene, 1, 'longer than')}><Heavy>longer than 1</Heavy></Mark> and the 3 pieces are the side lengths of a <Mark on={wf(scene, 1, 'triangle')}><Heavy>triangle</Heavy></Mark>?
      </Text>
      <Stick x0={360} y={540} w={1200} a={0.28} b={0.66} opacity={ease(f, wf(scene, 0, 'stick'), 14)} />
      <Choices x={160} y={670} start={c} items={CHOICES.map((t) => <Tex key={t} tex={t} size={56} />)} />
    </>
  );
};

// ---------- the pinned rule card ----------
const RuleCard: React.FC<{ start: number; op?: number; x?: number; y?: number }> = ({ start, op = 1, x = 1000, y = 250 }) => {
  const f = useCurrentFrame();
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 820, height: 84, boxSizing: 'border-box', background: C.violetSoft, border: `4px solid ${PURPLE}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: (fadeUp(f, start).opacity as number) * op }}>
      <Tex tex={'1<\\text{each piece}<3'} size={56} />
    </div>
  );
};

// ---------- Scene: asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = 900, X = 130;
  const pc = [0.25, 0.35, 0.4];
  return (
    <>
      <Stage>
        {/* the three pieces, then the longest laid beside the other two end to end */}
        <rect x={X} y={170} width={pc[2] * S} height={50} rx={10} fill={COL[2]} />
        {[0, 1].map((i) => (
          <rect key={i} x={X + (i === 0 ? 0 : pc[0] * S) + 1} y={290} width={pc[i] * S - 2} height={50} rx={10} fill={COL[i]} opacity={ease(f, wf(scene, 0, 'other two'), 14)} />
        ))}
        <Okay x={X + 0.65 * S + 90} y={315} r={34} op={ease(f, wf(scene, 0, 'together'), 10)} />
      </Stage>
      <Tag x={X + pc[2] * S + 30} y={155} start={wf(scene, 0, 'each one')} size={48} color={COL[2]}>longest piece</Tag>
      <Tag x={X} y={355} start={wf(scene, 0, 'other two')} size={48}>the other two, end to end: they reach past it</Tag>
      <Eq x={X} y={450} start={wf(scene, 1, 'add up')} size={60} tex={'\\text{other two}=6-\\text{piece}'} />
      <EqSplit x={X} y={535} size={60} parts={[['\\text{piece}<6-\\text{piece}', wf(scene, 1, 'so every')], ['\\Rightarrow\\;\\text{piece}<3', wf(scene, 1, 'less than three', 2)]]} />
      <RuleCard start={wf(scene, 2, 'longer than')} y={650} x={X} />
    </>
  );
};

// ---------- pause ----------
const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={100} y={150} w={1100} size={48} style={{ ...fadeUp(f, 4), lineHeight: 1.35 }}>
        {variant ? (
          <>Stick of length <b>8</b>, every piece longer than <b>1</b>. What is the chance the pieces make a <b>triangle</b> AND pass this rule?</>
        ) : (
          <>A stick of length <b>6</b> is cut at 2 random points. What is the chance every piece is longer than <b>1</b> AND the 3 pieces make a <b>triangle</b>?</>
        )}
      </Text>
      <Stick x0={100} y={460} w={900} a={variant ? 0.3 : 0.28} b={variant ? 0.65 : 0.66} opacity={ease(f, 8, 12)} ruler={variant ? 1 / 8 : undefined} />
      <Stage>
        <Bracket a={[100, 510]} b={[1000, 510]} dx={0} dy={variant ? 50 : 40} lx={0} ly={50} label={variant ? '8' : '6'} op={ease(f, 12, 12)} size={56} />
      </Stage>
      {!variant && <Choices x={100} y={640} start={() => 10} items={CHOICES.map((t) => <Tex key={t} tex={t} size={56} />)} />}
      <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
    </>
  );
};

// ---------- Scene: sol1-setup ----------
const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = wf(scene, 1, 'each pair'), l3 = at(scene, 2, 0), l4 = at(scene, 3, 0);
  const m = M0;
  const s2 = ease(f, l2, 28);
  const hop = (t: number, a: Pt, b: Pt) => lerpPt(a, b, interpolate(f, [t, t + 22], [0, 1], clamp));
  const d1: Pt = [1.8, 4.2], d2: Pt = [4.5, 1.5], d3: Pt = [3, 5.1];
  let d = d1;
  if (f < l3) {
    const t1 = at(scene, 1, 0.45), t2 = at(scene, 1, 0.62), t3 = at(scene, 1, 0.8);
    if (f >= t3) d = hop(t3, d3, d1);
    else if (f >= t2) d = hop(t2, d2, d3);
    else if (f >= t1) d = hop(t1, d1, d2);
  }
  const lo = Math.min(d[0], d[1]), hi = Math.max(d[0], d[1]);
  const pm = m(d[0], d[1]);
  const x0 = lerp(360, PANEL.x0, s2), w = lerp(1200, PANEL.w, s2), y = lerp(430, PANEL.y, s2);
  const dimB = 1 - 0.7 * ease(f, l3 + 30, 24);
  const glowAt = wf(scene, 3, 'every chance');
  return (
    <>
      <Stage>
        <g opacity={ease(f, l2 + 12, 16)}>
          <Base m={m} tri={ease(f, l3 + 4, 20)} diag={ease(f, l3 + 4, 24)} bottom={dimB} glow={ease(f, glowAt, 12) * (1 - ease(f, glowAt + 110, 20))} />
          <TicksAxes m={m} />
          <T x={m(6, 0)[0] + 50} y={m(0, 0)[1] + 26} size={48} fill={C.ink}>x</T>
          <T x={m(0, 0)[0] - 85} y={m(0, 6)[1] + 26} size={48} fill={C.ink}>y</T>
          <Ln a={pm} b={m(d[0], 0)} color={C.muted} sw={4} dash="10 10" />
          <Ln a={pm} b={m(0, d[1])} color={C.muted} sw={4} dash="10 10" />
          <Dot p={pm} r={17} op={ease(f, l2 + 30, 8)} />
        </g>
      </Stage>
      <Tag x={m(2.4, 0)[0]} y={m(0, 1.6)[1] - 40} start={l3 + 40} size={48} color={C.muted}>mirror image</Tag>
      <Stick x0={x0} y={y} w={w} a={lo / 6} b={hi / 6} labels={f >= l4 ? ['x', 'y − x', '6 − y'] : []} lsize={50} marks={f < l4 ? [{ v: d[0] / 6, label: 'x' }, { v: d[1] / 6, label: 'y' }] : []} />
      <RuleCard start={0} op={f >= l2 + 20 ? 1 : 0} />
      <Tag x={1000} y={380} start={glowAt} size={50} color={BLUE_TXT}>
        chance = share of<br />this triangle's area
      </Tag>
    </>
  );
};
const BLUE_TXT = '#2c6fd6';

// ---------- Scene: sol1-shrink ----------
const Shrink: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const s = (i: number, t = 0) => at(scene, i, t);
  const wl = wf(scene, 1, 'puts up'), wr = wf(scene, 2, 'six minus'), wm = wf(scene, 3, 'y minus'), cp = wf(scene, 4, 'smaller copy');
  const strips: { pts: Pt[]; from: number }[] = [
    { pts: [[0, 0], [0, 6], [1, 6], [1, 1]], from: wl },
    { pts: [[0, 5], [5, 5], [6, 6], [0, 6]], from: wr },
    { pts: [[0, 0], [0, 1], [5, 6], [6, 6]], from: wm },
  ];
  const l6 = wf(scene, 6, 'half the side');
  return (
    <>
      <Stage>
        <Base m={m} />
        <TicksAxes m={m} />
        {strips.map((st, i) => <Pg key={i} pts={tp(st.pts, m)} fill={GREY} fo={0.4 * ease(f, st.from, 16)} op={ease(f, st.from, 16)} />)}
        <Pg pts={tp(COPY, m)} fill={GREEN} fo={0.32 * ease(f, cp, 18)} stroke={GREEN} sw={8} op={ease(f, cp, 18)} />
        <Wall a={[1, 1]} b={[1, 6]} color={GREEN} m={m} f={f} start={wl} />
        <Wall a={[0, 5]} b={[5, 5]} color={ORANGE} m={m} f={f} start={wr} />
        <Wall a={[0, 1]} b={[5, 6]} color={PURPLE} m={m} f={f} start={wm} />
        <Bracket a={m(1, 5)} b={m(4, 5)} dx={0} dy={34} lx={0} ly={40} label="3" op={ease(f, wf(scene, 5, 'three long'), 14)} />
        <Bracket a={m(0, 6)} b={m(6, 6)} dx={0} dy={32} lx={0} ly={40} label="6" op={ease(f, wf(scene, 5, 'side is six'), 14)} />
      </Stage>
      <Stick x0={PANEL.x0} y={PANEL.y} w={PANEL.w} a={0.3} b={0.7} labels={f >= wf(scene, 0, 'longer than') ? ['> 1', '> 1', '> 1'] : []} lsize={50} />
      <RuleCard start={0} />
      <Tag x={1000} y={352} start={s(0, 0.05)} size={48} end={wf(scene, 1, 'x to be')}>Rule 1: every piece {'>'} 1</Tag>
      <Eq x={1000} y={352} start={wf(scene, 1, 'x to be')} size={56} color={GREEN} tex={'x>1'} />
      <Eq x={1000} y={432} start={wf(scene, 2, 'six minus')} size={56} color={ORANGE} tex={'6-y>1\\;\\Rightarrow\\;y<5'} />
      <Eq x={1000} y={512} start={wf(scene, 3, 'y minus')} size={56} color={PURPLE} tex={'y-x>1'} />
      <EqSplit x={1000} y={610} size={60} parts={[['\\left(\\dfrac12\\right)^2', l6 + 20], ['=\\dfrac14', wf(scene, 6, "that's one")]]} lastColor={OKG} />
    </>
  );
};

// ---------- Scene: sol1-cut ----------
const Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const s = (i: number, t = 0) => at(scene, i, t);
  const lift = wf(scene, 6, 'take away');
  const apart = ease(f, lift, 24);
  const outward: Pt[] = [[1, 0], [-1, 1], [-0.4, -1]];
  const cs = [CORN_R, CORN_M, CORN_B];
  const starts = [wf(scene, 1, 'cuts off'), wf(scene, 4, 'middle piece'), wf(scene, 4, 'right piece')];
  const hexAt = wf(scene, 7, 'six over');
  const hexOn = ease(f, hexAt, 20);
  const stickOn = ease(f, s(5, 0), 12) * (1 - ease(f, s(6, 0), 12));
  const fin = lineEnd(scene, 7);
  const out6 = s(6, 0);
  return (
    <>
      <Stage>
        <Base m={m} />
        <TicksAxes m={m} />
        <Lattice m={m} op={ease(f, wf(scene, 2, 'one long'), 20) * 0.5} />
        <Pg pts={tp(COPY, m)} fill={GREEN} fo={0.22 * (1 - hexOn)} stroke={GREEN} sw={6} op={1 - hexOn} />
        {cs.map((pts, i) => <g key={i} transform={`translate(${outward[i][0] * 22 * apart} ${-outward[i][1] * 22 * apart})`}><Corner pts={pts} m={m} start={starts[i]} f={f} /></g>)}
        <Pg pts={tp(HEX, m)} fill={GREEN} fo={0.42} stroke={GREEN} sw={8} op={hexOn} />
        {/* walls: x = 3 (green), y - x = 3 (purple), y = 3 (orange) */}
        <Wall a={[3, 4]} b={[3, 5]} color={GREEN} m={m} f={f} start={starts[0] - 6} />
        <Wall a={[1, 4]} b={[2, 5]} color={PURPLE} m={m} f={f} start={starts[1] - 6} />
        <Wall a={[1, 3]} b={[2, 3]} color={ORANGE} m={m} f={f} start={starts[2] - 6} />
        <Bracket a={m(3, 5)} b={m(4, 5)} dx={0} dy={-26} lx={0} ly={-32} label="1" op={ease(f, wf(scene, 2, "that's one"), 14) * (1 - apart)} />
        {cs.map((pts, i) => {
          const c = centroid(pts);
          const q = m(c[0], c[1]);
          const on = i === 0 ? wf(scene, 3, 'thirty six') : starts[i] + 20;
          return <T key={i} x={q[0] + outward[i][0] * 22 * apart} y={q[1] - outward[i][1] * 22 * apart + 2} size={48} fill={RED} op={ease(f, on, 10)}>1/36</T>;
        })}
      </Stage>
      <Stick x0={PANEL.x0} y={PANEL.y} w={PANEL.w} a={0.5} b={1} redLast labels={['3', '3', '0']} lsize={50} opacity={stickOn} />
      <RuleCard start={0} />
      <Tag x={1000} y={346} start={wf(scene, 0, 'rule two')} size={48} end={out6}>Rule 2: every piece {'<'} 3</Tag>
      <Eq x={1000} y={405} start={wf(scene, 1, 'three')} size={56} color={RED} tex={'x\\ge 3:\\ \\text{too long}'} end={out6} />
      <EqSplit x={1000} y={490} size={56} end={out6} parts={[['\\left(\\dfrac16\\right)^2', wf(scene, 3, 'one over six')], ['=\\dfrac1{36}', wf(scene, 3, 'thirty six')]]} />
      <EqSplit x={1000} y={370} size={56} parts={[['\\dfrac14', wf(scene, 6, 'one over four')], ['=\\dfrac9{36}', wf(scene, 6, 'nine')]]} />
      <EqSplit x={1000} y={545} size={56} parts={[['9-3', lift], ['=6', wf(scene, 6, 'and six')]]} />
      <EqSplit x={1000} y={650} size={60} lastColor={OKG} parts={[['\\dfrac6{36}', hexAt], ['=\\dfrac16', wf(scene, 7, 'one over six')]]} />
      <Badge x={1440} y={790} start={fin}>
        <span>C</span>
        <span>1/6</span>
      </Badge>
    </>
  );
};

// ---------- Scene: sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const s = (i: number, t = 0) => at(scene, i, t);
  const cardsOn = ease(f, s(9, 0), 14);
  const hexAt = wf(scene, 8, 'six over');
  const hexOn = ease(f, hexAt, 18);
  const midOn = ease(f, wf(scene, 2, 'middle triangle'), 18);
  const tinyS = [wf(scene, 5, 'tiny triangle'), wf(scene, 6, 'other two'), wf(scene, 6, 'other two', 0, 10)];
  const l7 = wf(scene, 7, 'two tiny');
  const stickOn = ease(f, l7, 12) * (1 - ease(f, s(8, 0), 12));
  const halves = fadeTo(f, s(9, 0), 0, 8);
  const trim = wf(scene, 4, 'trim');
  const tieAt = wf(scene, 9, 'tie');
  const valAt = wf(scene, 9, 'one over four');
  return (
    <>
      <div style={{ opacity: halves }}>
        <Stage>
          <Base m={m} />
          <TicksAxes m={m} />
          <Pg pts={tp(MID, m)} fill={GREEN} fo={0.3 * midOn * (1 - hexOn)} stroke={GREEN} sw={6} op={midOn * (1 - hexOn)} />
          <Wall a={[3, 3]} b={[3, 6]} color={GREEN} m={m} f={f} start={wf(scene, 1, 'x below')} />
          <Wall a={[0, 3]} b={[3, 3]} color={ORANGE} m={m} f={f} start={wf(scene, 1, 'y above')} />
          <Wall a={[0, 3]} b={[3, 6]} color={PURPLE} m={m} f={f} start={wf(scene, 2, 'y minus')} />
          {[[0, 3], [3, 6], [3, 3]].map((p, i) => <Dot key={i} p={m(p[0], p[1])} r={11} op={ease(f, wf(scene, 2, 'midpoints') + i * 5, 8)} />)}
          {TINY.map((pts, i) => <Corner key={i} pts={pts} m={m} start={tinyS[i]} f={f} />)}
          <Wall a={[1, 3]} b={[1, 4]} color={GREEN} m={m} f={f} start={tinyS[0] + 10} sw={8} />
          <Wall a={[2, 3]} b={[3, 4]} color={PURPLE} m={m} f={f} start={tinyS[1] + 10} sw={8} />
          <Wall a={[2, 5]} b={[3, 5]} color={ORANGE} m={m} f={f} start={tinyS[2] + 10} sw={8} />
          <Pg pts={tp(HEX, m)} fill={GREEN} fo={0.42} stroke={GREEN} sw={8} op={hexOn} />
          <Bracket a={m(0, 3)} b={m(1, 3)} dx={0} dy={34} lx={0} ly={40} label="1" op={ease(f, wf(scene, 6, 'one out'), 14)} size={48} />
          <Bracket a={m(3, 3)} b={m(3, 6)} dx={30} dy={0} lx={44} ly={0} label="3" op={ease(f, wf(scene, 3, 'half as'), 14) * (1 - hexOn)} size={48} />
        </Stage>
        <Stick x0={PANEL.x0} y={PANEL.y} w={PANEL.w} a={1 / 6} b={2 / 6} redLast labels={['1', '1', f >= wf(scene, 7, 'four') ? '4' : null]} lsize={50} opacity={stickOn} />
        <RuleCard start={0} />
        <Tag x={1000} y={346} start={wf(scene, 0, 'triangle rule')} size={48}>triangle rule alone</Tag>
        <EqSplit x={1000} y={410} size={60} parts={[['\\left(\\dfrac12\\right)^2', wf(scene, 3, 'one over two')], ['=\\dfrac14', wf(scene, 3, "that's one")]]} />
        <Tag x={1000} y={605} start={wf(scene, 4, 'famous')} size={48} color={C.muted} end={s(5, 0)}>famous answer</Tag>
        <Tag x={1000} y={665} start={trim} size={48} end={s(5, 0)}>trim pieces of 1 or less</Tag>
        <EqSplit x={1000} y={605} size={56} parts={[['\\left(\\dfrac16\\right)^2', wf(scene, 6, 'one over thirty', 0)], ['=\\dfrac1{36}', wf(scene, 6, 'thirty six')]]} end={s(8, 0)} />
        <EqSplit x={1000} y={640} size={56} lastColor={OKG} parts={[['\\dfrac9{36}-\\dfrac3{36}', wf(scene, 8, 'nine')], ['=\\dfrac6{36}', hexAt], ['=\\dfrac16', wf(scene, 8, 'one over six')]]} />
      </div>
      {cardsOn > 0 && (
        <>
          <div style={{ position: 'absolute', left: 0, top: 110, width: 1920, height: 710, background: C.bg, opacity: cardsOn }} />
          <HookCards x={100} y={200} f={f} start={s(9, 0)} q={f >= valAt ? ['1/4', '1/4'] : ['?', '?']} tie={ease(f, tieAt, 10)} />
          <Tag x={0} y={705} w={1920} center start={wf(scene, 10, 'when you')} size={52} color={PURPLE}>Pick this way when you already know 1/4</Tag>
        </>
      )}
    </>
  );
};

// ---------- Scene: traps ----------
const TrapCard: React.FC<{ letter: string; value: string; y?: number; start: number }> = ({ letter, value, y = 170, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1000, top: y, display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, start) }}>
      <div style={{ width: 84, height: 84, borderRadius: 42, background: RED, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <span style={{ fontSize: 72, fontWeight: 900, color: RED }}>{value}</span>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const s = (i: number, t = 0) => at(scene, i, t);
  const which = f < s(1) ? 0 : f < s(3) ? 1 : f < s(4) ? 2 : 3;
  const show = (k: number) => (which === k ? 1 : 0);
  const mini = (ox: number): M => (x, y) => [ox + 62 * x, 717 - 62 * y];
  const mL = mini(1000), mR = mini(1440);
  const redOn = ease(f, wf(scene, 1, 'three corners'), 14);
  const sideAt = wf(scene, 5, 'side two'), hexAt = wf(scene, 5, 'hexagon');
  const strike = ease(f, wf(scene, 3, 'twelve'), 10);
  const ln = [1000, 1760];
  const nl = (v: number) => lerp(ln[0], ln[1], v / 6);
  return (
    <>
      <Stage>
        <Base m={m} />
        <TicksAxes m={m} />
        {/* A: only the three cut-off corners (also E, which adds them) */}
        <g opacity={show(1) + show(2)}>
          <Pg pts={tp(COPY, m)} fill={GREEN} fo={0.22} stroke={GREEN} sw={6} />
          {[CORN_R, CORN_M, CORN_B].map((pts, i) => <Pg key={i} pts={tp(pts, m)} fill={RED} fo={0.45 * redOn} stroke={RED} sw={5} op={redOn} />)}
        </g>
        {/* B: a side-2 triangle (4 small triangles) next to the hexagon (6) */}
        <g opacity={show(3)}>
          <Lattice m={m} op={ease(f, wf(scene, 5, 'a triangle'), 14) * 0.6} />
          <Pg pts={tp(HEX, m)} fill={GREEN} fo={0.4} stroke={GREEN} sw={8} op={ease(f, hexAt, 16)} />
          <Pg pts={tp([[1, 3], [1, 5], [3, 5]], m)} fill={RED} fo={0.28 * ease(f, sideAt, 14) * (1 - 0.6 * ease(f, hexAt, 16))} stroke={RED} sw={7} dash="16 10" op={ease(f, sideAt, 14)} />
        </g>
        {/* D: the copy and the middle triangle, side by side */}
        <g opacity={show(0)}>
          <Pg pts={tp(BIG, mL)} fill={C.blue} fo={0.12} stroke={C.blue} sw={4} op={ease(f, wf(scene, 0, 'uses only'), 14)} />
          <Pg pts={tp(COPY, mL)} fill={GREEN} fo={0.35} stroke={GREEN} sw={6} op={ease(f, wf(scene, 0, 'uses only'), 14)} />
          <Pg pts={tp(BIG, mR)} fill={C.blue} fo={0.12} stroke={C.blue} sw={4} op={ease(f, wf(scene, 0, 'uses only'), 14)} />
          <Pg pts={tp(MID, mR)} fill={PURPLE} fo={0.35} stroke={PURPLE} sw={6} op={ease(f, wf(scene, 0, 'uses only'), 14)} />
          <T x={1186} y={310} size={48} fill={GREEN} op={ease(f, wf(scene, 0, 'uses only'), 14)}>length rule</T>
          <T x={1626} y={310} size={48} fill={PURPLE} op={ease(f, wf(scene, 0, 'uses only'), 14)}>triangle rule</T>
          <T x={1186} y={770} size={60} fill={RED} op={ease(f, wf(scene, 0, 'either rule'), 10)}>1/4</T>
          <T x={1626} y={770} size={60} fill={RED} op={ease(f, wf(scene, 0, 'either rule'), 10)}>1/4</T>
        </g>
        {/* B: the gap between 1 and 3 on a number line */}
        <g opacity={show(3) * (1 - ease(f, wf(scene, 5, 'a triangle'), 10))}>
          <Ln a={[ln[0], 440]} b={[ln[1], 440]} color={C.ink} sw={6} />
          {Array.from({ length: 7 }, (_, v) => (
            <g key={v}>
              <Ln a={[nl(v), 424]} b={[nl(v), 456]} color={C.ink} sw={5} />
              <T x={nl(v)} y={496} size={48} fill={C.muted} weight={800} halo={false}>{String(v)}</T>
            </g>
          ))}
          <Bracket a={[nl(1), 440]} b={[nl(3), 440]} dx={0} dy={-40} lx={0} ly={-46} label="2" op={ease(f, wf(scene, 4, 'between'), 14)} color={RED} size={56} />
        </g>
      </Stage>
      <RuleCard start={0} op={0} />
      {/* right panel */}
      <div style={{ opacity: show(0) }}>
        <TrapCard letter="D" value="1/4" start={s(0, 0.03)} />
      </div>
      <div style={{ opacity: show(1) }}>
        <TrapCard letter="A" value="1/12" start={s(1, 0.03)} />
        <Tag x={1000} y={300} start={wf(scene, 1, 'keeping only')} size={48} color={RED}>only the 3 cut-off corners</Tag>
        <Eq x={1000} y={380} start={wf(scene, 2, 'three over')} size={60} color={RED} tex={'3/36'} />
        <Tag x={1000} y={480} start={wf(scene, 2, 'throw out')} size={50} color={RED}>these dots are thrown out</Tag>
      </div>
      <div style={{ opacity: show(2) }}>
        <TrapCard letter="E" value="1/3" start={s(3, 0.03)} />
        <EqSplit x={1000} y={320} size={60} parts={[
          ['\\dfrac9{36}', wf(scene, 3, 'adding')],
          [<span key="p" style={{ position: 'relative', display: 'inline-block' }}><Tex tex={'+'} size={60} /><span style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 8, background: RED, borderRadius: 4, transform: `rotate(-30deg) scaleX(${strike})` }} /></span>, wf(scene, 3, 'adding')],
          ['\\dfrac3{36}', wf(scene, 3, 'adding')],
          ['=\\dfrac{12}{36}', wf(scene, 3, 'twelve')],
        ]} />
        <Tag x={1000} y={500} start={wf(scene, 3, 'twelve')} size={48} color={RED}>corners come off, not added</Tag>
      </div>
      <div style={{ opacity: show(3) }}>
        <TrapCard letter="B" value="1/9" start={s(4, 0.03)} />
        <EqSplit x={1000} y={565} size={60} lastColor={OKG} parts={[
          ['\\left(\\dfrac26\\right)^2', wf(scene, 4, 'two over six')],
          [<Tex key="a" tex={'=\\dfrac4{36}'} size={60} color={RED} />, wf(scene, 5, 'four over')],
          ['\\text{vs}\\;\\dfrac6{36}', hexAt],
        ]} />
        <Tag x={1000} y={772} start={wf(scene, 5, 'a triangle')} size={48} color={RED} end={hexAt}>side-2 triangle: 4 small ones</Tag>
        <Tag x={1000} y={772} start={hexAt} size={48} color={OKG}>our hexagon: 6 small ones</Tag>
      </div>
    </>
  );
};

// ---------- Scene: variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 150, width: 1640, height: 600, background: C.card, borderRadius: 36, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) }} />
      <Text x={200} y={175} w={1500} size={64} weight={900} color={PURPLE} style={fadeUp(f, 4)}>Your turn!</Text>
      <Text x={200} y={270} w={1520} size={54} weight={800} style={{ ...fadeUp(f, wf(scene, 0, 'now the')), lineHeight: 1.3 }}>
        Stick of length 8, every piece <Mark on={wf(scene, 0, 'longer than')}><Heavy>longer than 1</Heavy></Mark>, and the pieces make a <Mark on={wf(scene, 1, 'triangle')}><Heavy>triangle</Heavy></Mark>. Chance = ?
      </Text>
      <Stick x0={360} y={540} w={1200} a={0.3} b={0.65} ruler={1 / 8} opacity={ease(f, wf(scene, 0, 'stick'), 14)} />
      <Stage>
        <Bracket a={[360, 590]} b={[1560, 590]} dx={0} dy={50} lx={0} ly={50} label="8" op={ease(f, wf(scene, 0, 'eight'), 14)} size={56} />
      </Stage>
    </>
  );
};

// ---------- Scene: variant-answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M8;
  const stripsOn = ease(f, wf(scene, 0, 'small copy'), 16);
  const fin = lineEnd(scene, 4);
  const c2 = wf(scene, 2, 'from four'), c3 = wf(scene, 3, 'three corners');
  return (
    <>
      <Stage>
        <Base m={m} n={8} />
        <TicksAxes m={m} n={8} />
        {[[[0, 0], [0, 8], [1, 8], [1, 1]], [[0, 7], [7, 7], [8, 8], [0, 8]], [[0, 0], [0, 1], [7, 8], [8, 8]]].map((pts, i) => (
          <Pg key={i} pts={tp(pts as Pt[], m)} fill={GREY} fo={0.4 * stripsOn} op={stripsOn} />
        ))}
        <Pg pts={tp(VCOPY, m)} fill={GREEN} fo={0.3} stroke={GREEN} sw={8} op={ease(f, wf(scene, 0, 'runs from'), 18)} />
        <Wall a={[1, 1]} b={[1, 8]} color={GREEN} m={m} f={f} start={wf(scene, 0, 'small copy')} />
        <Wall a={[0, 7]} b={[7, 7]} color={ORANGE} m={m} f={f} start={wf(scene, 0, 'small copy', 0, 6)} />
        <Wall a={[0, 1]} b={[7, 8]} color={PURPLE} m={m} f={f} start={wf(scene, 0, 'small copy', 0, 12)} />
        <Bracket a={m(1, 7)} b={m(6, 7)} dx={0} dy={34} lx={0} ly={40} label="5" op={ease(f, wf(scene, 0, 'five'), 14) * (1 - ease(f, c2, 10))} />
        {VCORN.map((pts, i) => <Corner key={i} pts={pts} m={m} start={i === 0 ? c2 : c3 + 6 * i} f={f} />)}
        <Wall a={[4, 5]} b={[4, 7]} color={GREEN} m={m} f={f} start={c2 - 8} sw={8} />
        <Wall a={[1, 5]} b={[3, 7]} color={PURPLE} m={m} f={f} start={c3 + 6} sw={8} />
        <Wall a={[1, 4]} b={[3, 4]} color={ORANGE} m={m} f={f} start={c3 + 12} sw={8} />
        <Bracket a={m(4, 7)} b={m(6, 7)} dx={0} dy={-26} lx={0} ly={-32} label="2" op={ease(f, wf(scene, 2, 'to six'), 14)} size={48} />
      </Stage>
      <EqSplit x={1000} y={140} size={56} parts={[['\\left(\\dfrac58\\right)^2', wf(scene, 1, 'five over')], ['=\\dfrac{25}{64}', wf(scene, 1, 'twenty five')]]} />
      <EqSplit x={1000} y={328} size={56} parts={[['\\left(\\dfrac28\\right)^2', wf(scene, 3, 'two over')], ['=\\dfrac4{64}', wf(scene, 3, 'four over')]]} />
      <EqSplit x={1000} y={520} size={56} parts={[['3\\times 4', c3], ['=12', wf(scene, 3, 'twelve')]]} />
      <EqSplit x={1000} y={610} size={60} lastColor={OKG} parts={[['25-12', wf(scene, 4, 'twenty five')], ['=13', wf(scene, 4, 'is thirteen', 1)]]} />
      <Badge x={1440} y={785} start={fin}>
        <span>13</span>
        <span>/</span>
        <span>64</span>
      </Badge>
    </>
  );
};

// ---------- Scene: recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const m2: M = (x, y) => [680 + 86 * x, 780 - 86 * y];
  const icons = fadeTo(f, s(1, 0), 0, 10);
  const cornersP = [CORN_R, CORN_M, CORN_B];
  const pl = ease(f, s(1, 0.05), 14) * fadeTo(f, s(2, 0), 0, 10);
  const stickAt = wf(scene, 0, 'two random'), dotAt = wf(scene, 0, 'random dot'), triAt = wf(scene, 0, 'in a triangle');
  return (
    <>
      <Stage>
        <g opacity={icons}>
          <g opacity={ease(f, stickAt, 12)}>
            {[0.3, 0.4, 0.3].map((v, i) => {
              const x0 = 160 + [0, 0.3, 0.7][i] * 480 + i * 8;
              return <rect key={i} x={x0} y={380} width={v * 480} height={44} rx={9} fill={COL[i]} />;
            })}
          </g>
          <T x={400} y={475} size={48} fill={C.muted} halo={false} op={ease(f, stickAt, 12)}>2 cuts</T>
          <path d="M 700 402 L 790 402 M 770 382 L 790 402 L 770 422" stroke={C.muted} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, dotAt - 10, 10)} />
          <g opacity={ease(f, dotAt, 12)}>
            <Pg pts={tp([[0, 0], [1, 0], [1, 1], [0, 1]], (x, y) => [840 + 200 * x, 530 - 200 * y])} fill={GREY} fo={0.12} stroke={C.ink} sw={5} />
            <Dot p={[840 + 200 * 0.3, 530 - 200 * 0.7]} r={13} />
          </g>
          <T x={940} y={575} size={48} fill={C.muted} halo={false} op={ease(f, dotAt, 12)}>a dot</T>
          <path d="M 1080 402 L 1170 402 M 1150 382 L 1170 402 L 1150 422" stroke={C.muted} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, triAt - 10, 10)} />
          <g opacity={ease(f, triAt, 12)}>
            <Pg pts={tp(BIG, (x, y) => [1260 + 66 * x, 590 - 66 * y])} fill={C.blue} fo={0.2} stroke={C.blue} sw={6} />
            <Dot p={[1260 + 66 * 1.8, 590 - 66 * 4.2]} r={13} />
          </g>
          <T x={1460} y={635} size={48} fill={C.muted} halo={false} op={ease(f, triAt, 12)}>this triangle</T>
        </g>
        <g opacity={pl}>
          <Base m={m2} />
          <Pg pts={tp(COPY, m2)} fill={GREEN} fo={0.3} stroke={GREEN} sw={7} />
          {cornersP.map((pts, i) => <Corner key={i} pts={pts} m={m2} f={f} start={wf(scene, 1, 'corner copy') + 12 * i} />)}
        </g>
      </Stage>
      <Tag x={1240} y={300} start={wf(scene, 1, 'smaller copy')} size={50} color={GREEN} opacity={fadeTo(f, s(2, 0), 0, 10)}>smaller copy</Tag>
      <Tag x={1240} y={400} start={wf(scene, 1, 'corner copy')} size={50} color={RED} opacity={fadeTo(f, s(2, 0), 0, 10)}>corner copies</Tag>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', opacity: ease(f, wf(scene, 2, 'shrinks'), 12) * fadeTo(f, s(3, 0), 0, 6) }}>
        <div style={{ background: C.card, border: `5px solid ${PURPLE}`, borderRadius: 36, padding: '40px 70px', boxShadow: '0 10px 40px rgba(30,40,80,0.08)' }}>
          <Tex tex={'\\text{side}\\times k\\;\\Rightarrow\\;\\text{area}\\times k^2'} size={90} />
        </div>
      </div>
      <SignOff start={at(scene, 3, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-setup': Setup,
  'sol1-shrink': Shrink,
  'sol1-cut': Cut,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the stick cut in three, scissors at the gaps, a block of length 1. No chances, no answer.
export const Thumb: React.FC = () => {
  const bounds = [0, 0.3, 0.7, 1];
  const x0 = 30, w = 570, h = 100, y = 200, g = 26;
  const u = w / 6;
  const scissors = (cx: number) => (
    <g transform={`translate(${cx} 120)`} stroke={C.ink} strokeWidth={9} fill="none" strokeLinecap="round">
      <circle cx={-24} cy={-44} r={17} />
      <circle cx={24} cy={-44} r={17} />
      <path d="M -16 -30 L 30 60 M 16 -30 L -30 60" />
    </g>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Long', <span key="e" style={{ color: RED }}>Enough?</span>]}>
      <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
        {[0, 1, 2].map((i) => (
          <rect key={i} x={x0 + bounds[i] * w + (i - 1) * g} y={y} width={(bounds[i + 1] - bounds[i]) * w} height={h} rx={16} fill={COL[i]} />
        ))}
        {scissors(x0 + bounds[1] * w - g / 2)}
        {scissors(x0 + bounds[2] * w + g / 2)}
        <Ln a={[x0, 380]} b={[x0 + w, 380]} color={C.muted} sw={6} />
        {Array.from({ length: 7 }, (_, k) => <Ln key={k} a={[x0 + k * u, 380]} b={[x0 + k * u, k === 1 ? 420 : 404]} color={k === 1 ? RED : C.muted} sw={k === 1 ? 8 : 5} />)}
        <rect x={x0} y={440} width={u} height={80} rx={12} fill={RED} />
        <text x={x0 + u + 24} y={482} fontSize={84} fontWeight={900} fill={RED} fontFamily={NUNITO} dominantBaseline="middle">= 1</text>
      </svg>
    </ThumbFrame>
  );
};
