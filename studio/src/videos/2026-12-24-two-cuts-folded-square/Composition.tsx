import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-two-cuts-folded-square';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INK = '#333333';
const MUTED = C.muted;
const RED = C.red;
const OK = C.green;
const CUT1 = C.violet; // PQ
const CUT2 = C.blue; // SR
const PAPER = '#fffdf5';
const BACK = '#f1e8cf';
/** part tints: center O, PS part, E part, K part */
const TINT = ['#0cc281', '#f5a524', '#5bc0eb', '#b9a6ff'];
const GREY = '#c4c8d4';

// ---------- word cues ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (words.json). */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const L = (s: Scene, i: number) => s.lines[i].from;
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry (paper units, y up, O = center) ----------
type P = [number, number];
type Geo = { m: (p: P) => Pt; k: number };
const mk = (ox: number, oy: number, k: number): Geo => ({ k, m: ([x, y]) => [ox + k * x, oy - k * y] });
const pts = (a: Pt[]) => a.map((p) => p.join(',')).join(' ');
const gp = (g: Geo, a: P[]) => pts(a.map(g.m));
/** the 8 copies (unfolding): sign changes and x<->y swap */
const D8: ((p: P) => P)[] = [
  ([x, y]) => [x, y], ([x, y]) => [y, x], ([x, y]) => [-y, x], ([x, y]) => [-x, y],
  ([x, y]) => [-x, -y], ([x, y]) => [-y, -x], ([x, y]) => [y, -x], ([x, y]) => [x, -y],
];
const ROT: ((p: P) => P)[] = [D8[0], D8[2], D8[4], D8[6]];

type Fold = { half: number; tri: P[]; cut1: [P, P]; cut2: [P, P]; parts: P[][] };
/** main puzzle: parts = center, PS, E, K */
const MAIN: Fold = {
  half: 6,
  tri: [[0, 0], [6, 0], [6, 6]],
  cut1: [[2, 0], [6, 4]],
  cut2: [[4, 0], [4, 4]],
  parts: [
    [[0, 0], [2, 0], [4, 2], [4, 4]],
    [[2, 0], [4, 0], [4, 2]],
    [[4, 0], [6, 0], [6, 4], [4, 2]],
    [[4, 2], [6, 4], [6, 6], [4, 4]],
  ],
};
const VAR: Fold = {
  half: 8,
  tri: [[0, 0], [8, 0], [8, 8]],
  cut1: [[2, 0], [6, 6]],
  cut2: [[4, 0], [4, 4]],
  parts: [
    [[0, 0], [2, 0], [4, 3], [4, 4]],
    [[2, 0], [4, 0], [4, 3]],
    [[4, 0], [8, 0], [8, 8], [6, 6], [4, 3]],
    [[4, 3], [6, 6], [4, 4]],
  ],
};

type Piece = { kind: number; poly: P[] };
const rotAll = (kind: number, poly: P[]): Piece[] => ROT.map((r) => ({ kind, poly: poly.map(r) }));
// the 13 unfolded pieces, built from the folded parts (mirrored over OE or OK, then turned)
const mirE = D8[7];
const mirK = D8[1];
const STAR: P[] = ROT.flatMap((r) => ([[2, 0], [4, 2], [4, 4], [2, 4]] as P[]).map(r));
const PIECES: Piece[] = [
  { kind: 0, poly: STAR },
  ...rotAll(1, [[2, 0], [4, 2], mirE([4, 2])]),
  ...rotAll(2, [[4, 2], [6, 4], mirE([6, 4]), mirE([4, 2])]),
  ...rotAll(3, [[4, 2], [6, 4], [6, 6], mirK([6, 4]), mirK([4, 2]), [4, 4]]),
];
const centroid = (a: P[]): P => [a.reduce((s, p) => s + p[0], 0) / a.length, a.reduce((s, p) => s + p[1], 0) / a.length];
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const pulse = (f: number, s: number, d = 30) => Math.sin(Math.PI * clamp01((f - s) / d));

const flipT = (p: Pt, q: Pt, phi: number) => {
  const th = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI;
  const c = Math.cos(phi);
  const sc = Math.abs(c) < 0.002 ? 0.002 : c;
  return `translate(${p[0]} ${p[1]}) rotate(${th}) scale(1 ${sc}) rotate(${-th}) translate(${-p[0]} ${-p[1]})`;
};

// ---------- small SVG helpers ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = INK, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; p?: number; dash?: boolean }> = ({ a, b, color, w = 7, o = 1, p = 1, dash = false }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash ? '14 12' : undefined} />;

const Scissors: React.FC<{ x: number; y: number; rot?: number; open?: number; s?: number; o?: number }> = ({ x, y, rot = 0, open = 1, s = 1, o = 1 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o} stroke={INK} strokeWidth={8} strokeLinecap="round" fill="none">
      {[1, -1].map((d) => (
        <g key={d} transform={`rotate(${d * (8 + 16 * open)})`}>
          <line x1={0} y1={0} x2={70} y2={0} />
          <line x1={0} y1={0} x2={-34} y2={-d * 6} />
          <circle cx={-52} cy={-d * 12} r={20} stroke={RED} />
        </g>
      ))}
    </g>
  );

// ---------- the folded triangle ----------
const Tri: React.FC<{
  g: Geo;
  d?: Fold;
  cut1?: number;
  cut2?: number;
  dashed?: number; // OE, OK become fold dashes
  tints?: number[]; // opacity per part
  labels?: number; // O E K
  pl?: number; // P S letters, R Q
  nums?: number; // 2 2 2 and 4
  six?: number;
  children?: React.ReactNode;
}> = ({ g, d = MAIN, cut1 = 1, cut2 = 1, dashed = 0, tints, labels = 1, pl = 0, nums = 0, six = 0, children }) => {
  const m = g.m;
  const h = d.half;
  const [O, E, K] = d.tri.map(m);
  return (
    <g>
      <polygon points={pts([O, E, K])} fill={PAPER} />
      {tints && d.parts.map((p, i) => (tints[i] > 0 ? <polygon key={i} points={gp(g, p)} fill={TINT[i]} opacity={0.65 * tints[i]} /> : null))}
      <Seg a={E} b={K} color={INK} />
      <Seg a={O} b={E} color={INK} o={1 - dashed} />
      <Seg a={O} b={K} color={INK} o={1 - dashed} />
      <Seg a={O} b={E} color={MUTED} o={dashed} dash />
      <Seg a={O} b={K} color={MUTED} o={dashed} dash />
      <Seg a={m(d.cut1[0])} b={m(d.cut1[1])} color={CUT1} w={11} p={cut1} />
      <Seg a={m(d.cut2[0])} b={m(d.cut2[1])} color={CUT2} w={11} p={cut2} />
      <Lbl p={[O[0] - 38, O[1] + 4]} text="O" o={labels} />
      <Lbl p={[E[0] + 38, E[1] + 4]} text="E" o={labels} />
      <Lbl p={[K[0] + 20, K[1] - 32]} text="K" o={labels} />
      {pl > 0 && (
        <>
          <Lbl p={[m([2, 0])[0], O[1] + 44]} text="P" o={pl} color={CUT1} />
          <Lbl p={[m([4, 0])[0], O[1] + 44]} text="S" o={pl} color={CUT2} />
          <Lbl p={[m([4, 4])[0] + 32, m([4, 4])[1] + 30]} text="R" o={pl} color={CUT2} />
          <Lbl p={[m([h, 4])[0] + 38, m([h, 4])[1]]} text="Q" o={pl} color={CUT1} />
        </>
      )}
      {six > 0 && (
        <>
          <Lbl p={[m([3, 0])[0], O[1] + 44]} text="6" o={six} />
          <Lbl p={[E[0] + 44, (E[1] + K[1]) / 2]} text="6" o={six} />
        </>
      )}
      {nums > 0 && (
        <>
          {[1, 3, 5].map((x) => (
            <Lbl key={x} p={[m([x, 0])[0], O[1] + 44]} text="2" o={nums} />
          ))}
          <path d={`M ${E[0] + 62} ${E[1]} h 14 V ${m([6, 4])[1]} h -14`} fill="none" stroke={INK} strokeWidth={5} opacity={nums} />
          <Lbl p={[E[0] + 108, (E[1] + m([6, 4])[1]) / 2]} text="4" o={nums} />
        </>
      )}
      {children}
    </g>
  );
};

/** flat square folding in half, in half, (zoom), along the diagonal. Ends exactly on mk(ox, oy, k) triangle. */
const Folding: React.FC<{ ox: number; oy: number; k: number; half?: number; q1: number; q2: number; z: number; q3: number; o?: number }> = ({ ox, oy, k, half = 6, q1, q2, z, q3, o = 1 }) => {
  if (o <= 0) return null;
  const s = (k * half) / 2; // small half-side before the zoom
  const side = k * half;
  // O before zoom: center of the flat square, which spans (ox..ox+side, oy-side..oy)
  const c: Pt = [ox + side / 2, oy - side / 2];
  const corner: Pt = [ox + side, oy - side];
  const poly = (a: Pt[], fill = PAPER) => <polygon points={pts(a)} fill={fill} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
  const flapFill = (q: number) => (q > 0.5 ? BACK : PAPER);
  if (q2 < 1) {
    const l = c[0] - s;
    const r = c[0] + s;
    const t = c[1] - s;
    const b = c[1] + s;
    return (
      <g opacity={o}>
        {q1 <= 0 ? (
          poly([[l, t], [r, t], [r, b], [l, b]])
        ) : q1 < 1 ? (
          <>
            {poly([[c[0], t], [r, t], [r, b], [c[0], b]])}
            <g transform={flipT([c[0], t], [c[0], b], Math.PI * q1)}>{poly([[l, t], [c[0], t], [c[0], b], [l, b]], flapFill(q1))}</g>
          </>
        ) : (
          <>
            {poly([[c[0], t], [r, t], [r, c[1]], [c[0], c[1]]], BACK)}
            <g transform={flipT([c[0], c[1]], [r, c[1]], Math.PI * q2)}>{poly([[c[0], c[1]], [r, c[1]], [r, b], [c[0], b]], BACK)}</g>
          </>
        )}
      </g>
    );
  }
  // quarter (c .. corner) zoomed by 2 about its top-right corner
  const zz = 1 + z;
  const tr = (p: Pt): Pt => [corner[0] + (p[0] - corner[0]) * zz, corner[1] + (p[1] - corner[1]) * zz];
  const Oz = tr(c);
  const E = tr([corner[0], c[1]]);
  const K = corner;
  const U = tr([c[0], corner[1]]);
  return (
    <g opacity={o}>
      {poly([Oz, E, K], q3 < 1 ? BACK : PAPER)}
      {q3 < 1 && <g transform={flipT(Oz, K, Math.PI * q3)}>{poly([Oz, K, U], q3 > 0.5 ? PAPER : BACK)}</g>}
    </g>
  );
};

/** The flat square: cuts, fills, folds. */
const Paper: React.FC<{ g: Geo; half?: number; o?: number; folds?: number; children?: React.ReactNode }> = ({ g, half = 6, o = 1, folds = 0.25, children }) => {
  const h = half;
  const sq = gp(g, [[-h, -h], [h, -h], [h, h], [-h, h]]);
  return (
    <g opacity={o}>
      <polygon points={sq} fill={PAPER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {folds > 0 &&
        ([[[-h, 0], [h, 0]], [[0, -h], [0, h]], [[-h, -h], [h, h]], [[-h, h], [h, -h]]] as [P, P][]).map(([a, b], i) => <Seg key={i} a={g.m(a)} b={g.m(b)} color={MUTED} w={3} o={folds} dash />)}
      {children}
    </g>
  );
};
/** all 8 copies of both cuts of a fold */
const AllCuts: React.FC<{ g: Geo; d?: Fold; w?: number; o?: number }> = ({ g, d = MAIN, w = 7, o = 1 }) => (
  <g>
    {D8.map((t, i) => (
      <g key={i}>
        <Seg a={g.m(t(d.cut1[0]))} b={g.m(t(d.cut1[1]))} color={CUT1} w={w} o={o} />
        <Seg a={g.m(t(d.cut2[0]))} b={g.m(t(d.cut2[1]))} color={CUT2} w={w} o={o} />
      </g>
    ))}
  </g>
);
/** separate pieces, drifted apart by `gap` x centroid */
const Pieces: React.FC<{ g: Geo; gap?: number; fill: (p: Piece, i: number) => string; op?: (p: Piece, i: number) => number }> = ({ g, gap = 0, fill, op }) => (
  <g>
    {PIECES.map((p, i) => {
      const [cx, cy] = centroid(p.poly);
      const o = op ? op(p, i) : 1;
      return (
        <g key={i} transform={`translate(${cx * gap * g.k} ${-cy * gap * g.k})`}>
          <polygon points={gp(g, p.poly)} fill={PAPER} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <polygon points={gp(g, p.poly)} fill={fill(p, i)} opacity={o} />
          <polygon points={gp(g, p.poly)} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        </g>
      );
    })}
  </g>
);

// ---------- HTML helpers ----------
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; end?: number; last?: string }> = ({ x, y, parts, size = 60, end, last }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 16, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 10), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={last && i === parts.length - 1 ? last : INK} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; end?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, color = INK, size = 48, end, solid = false, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y }}>
      <div style={{ background: solid ? color : C.card, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
        {children}
      </div>
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, start = -30, size = 48, color, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '22px 36px', fontSize: size, fontWeight: 600, lineHeight: 1.33, borderLeft: color ? `14px solid ${color}` : undefined, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const CHOICES = ['9', '13', '16', '17', '25'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulses?: number[]; right?: number }> = ({ x, y, start, pulses, right }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CHOICES.map((v, i) => {
        const on = pulses ? pulse(f, pulses[i], 26) : 0;
        const g = i === 1 && right !== undefined ? ease(f, right, 8) : 0;
        const green = g > 0.05;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: green ? OK : C.card, color: green ? '#fff' : C.ink, borderRadius: 18, padding: '6px 24px', display: 'flex', alignItems: 'center', fontSize: 52, fontWeight: 800, boxShadow: on > 0.05 ? `0 0 0 ${6 * on}px ${CUT1}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: green ? '#fff' : MUTED, fontSize: 48, fontWeight: 800, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const Hi: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>;
};

const NO = 1e9;
const QCard: React.FC<{ start?: number; m?: number[] }> = ({ start = -30, m = [NO, NO, NO, NO, NO, NO, NO] }) => (
  <Card x={730} y={125} w={1140} start={start}>
    A <Hi on={m[0]}>12 by 12</Hi> square of paper is <Hi on={m[1]}>folded in half, in half again,</Hi> and then <Hi on={m[2]}>along a diagonal,</Hi> to make the triangle <i>OEK</i> shown. <i>O</i> is the center of the square, and <Hi on={m[3]}><i>OE</i> = <i>EK</i> = 6</Hi>. <Hi on={m[4]}>Two straight cuts</Hi> are made through all the layers: one from <i>P</i> to <i>Q</i>, and one from <i>S</i> straight up to <i>R</i>, where <Hi on={m[5]}><i>OP</i> = <i>PS</i> = <i>SE</i> = 2 and <i>EQ</i> = 4</Hi>. After unfolding, <Hi on={m[6]}>how many pieces are there?</Hi>
  </Card>
);

const GQ = mk(100, 760, 80); // main folded triangle

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = 85;
  const [ox, oy] = [460, 800];
  const g = mk(ox, oy, k);
  const snip = wf(scene, 0, 'two');
  const q1 = ease(f, 2, 11);
  const q2 = ease(f, 13, 10);
  const z = ease(f, 23, 7);
  const q3 = ease(f, 30, snip - 30);
  const done = q3 >= 1;
  const c1 = ease(f, snip, 14);
  const c2 = ease(f, snip + 14, 14);
  const [a, b] = [g.m([2, 0]), g.m([6, 4])];
  const [c, d] = [g.m([4, 0]), g.m([4, 4])];
  return (
    <>
      <Stage>
        {!done && <Folding ox={ox} oy={oy} k={k} q1={q1} q2={q2} z={z} q3={q3} />}
        {done && <Tri g={g} cut1={c1} cut2={c2} labels={0} />}
        {c1 > 0 && c1 < 1 && <Scissors x={a[0] + (b[0] - a[0]) * c1} y={a[1] + (b[1] - a[1]) * c1} rot={-45} open={Math.abs(Math.sin(f * 0.6))} />}
        {c2 > 0 && c2 < 1 && <Scissors x={c[0] + (d[0] - c[0]) * c2} y={c[1] + (d[1] - c[1]) * c2} rot={-90} open={Math.abs(Math.sin(f * 0.6))} />}
      </Stage>
      <Chip x={1140} y={430} start={wf(scene, 0, 'how many')} color={CUT1} size={96}>
        ? pieces
      </Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2);
  const ox = 100;
  const oy = 760;
  const q1 = ease(f, wf(scene, 1, 'half'), 26);
  const q2 = ease(f, wf(scene, 1, 'half', 1) - 4, 26);
  const q3 = ease(f, wf(scene, 2, 'diagonal'), 26);
  const z = ease(f, l2, 18);
  const main = ease(f, wf(scene, 2, 'diagonal') + 28, 10);
  const inset = ease(f, 4, 8);
  const twelve = ease(f, wf(scene, 1, 'twelve'), 8) * (1 - ease(f, wf(scene, 1, 'half') - 6, 6));
  return (
    <>
      <Stage>
        {main < 1 && <Folding ox={ox} oy={oy} k={80} q1={q1} q2={q2} z={z} q3={q3} o={inset} />}
        <Lbl p={[340, 248]} text="12" o={twelve} />
        <Lbl p={[58, 520]} text="12" o={twelve} />
        {main > 0 && (
          <g opacity={main}>
            <Tri
              g={GQ}
              cut1={ease(f, wf(scene, 3, 'from p'), 24)}
              cut2={ease(f, wf(scene, 3, 'from s'), 24)}
              labels={ease(f, wf(scene, 2, 'triangle'), 10)}
              pl={ease(f, wf(scene, 3, 'from p'), 10)}
              six={ease(f, wf(scene, 2, 'six'), 8) * (1 - ease(f, wf(scene, 3, 'from p') - 8, 8))}
              nums={ease(f, wf(scene, 4, 'two'), 10)}
            />
          </g>
        )}
      </Stage>
      <QCard
        start={2}
        m={[wf(scene, 1, 'twelve'), wf(scene, 1, 'half'), wf(scene, 2, 'diagonal'), wf(scene, 2, 'six'), wf(scene, 3, 'two straight'), wf(scene, 4, 'two'), wf(scene, 5, 'how many')]}
      />
      <ChoiceRow x={790} y={750} start={(i) => 6 + i * 3} pulses={['nine', 'thirteen', 'sixteen', 'seventeen', 'twenty'].map((w) => wf(scene, 5, w))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const spread = ease(f, wf(scene, 0, 'every'), 20);
  const snip = wf(scene, 0, 'cut');
  const c = ease(f, snip, 40);
  return (
    <>
      <Stage>
        {[7, 6, 5, 4, 3, 2, 1].map((i) => (
          <g key={i} transform={`translate(${-5 * i * spread} ${-6 * i * spread})`}>
            <polygon points={gp(GQ, MAIN.tri)} fill={PAPER} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          </g>
        ))}
        <Tri g={GQ} pl={1} />
        {c > 0 && c < 1 && <Scissors x={240 + 340 * c} y={720 - 330 * c} rot={-45} open={Math.abs(Math.sin(f * 0.5))} s={1.3} />}
      </Stage>
      <Chip x={60} y={135} start={wf(scene, 1, 'count')} color={CUT1}>
        How many pieces?
      </Chip>
      <QCard />
      <ChoiceRow x={790} y={750} start={() => -30} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Tri g={GQ} pl={1} nums={1} />
    </Stage>
    <QCard />
    <ChoiceRow x={790} y={750} start={() => -30} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.75)', transformOrigin: '245px 320px' }}>
      <Countdown scene={scene} seconds={5} x={245} y={320} tick={TICK} />
    </div>
  </>
);

// ---- Solution 1: unfold ----
const F: Geo = mk(560, 530, 48); // flat square, O in the middle

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = F.m;
  const [O, E, K] = MAIN.tri.map(m);
  const open1 = ease(f, wf(scene, 2, 'open'), 36);
  const open2 = ease(f, wf(scene, 3, 'open'), 26);
  const open3 = ease(f, wf(scene, 3, 'four'), 30);
  const tri = (fill: string) => <polygon points={pts([O, E, K])} fill={fill} stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
  const quarter: Pt[] = [O, E, K, m([0, 6])];
  const qp = (fill: string) => <polygon points={pts(quarter)} fill={fill} stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
  const halfTop: Pt[] = [m([-6, 0]), m([6, 0]), m([6, 6]), m([-6, 6])];
  const creases = ([[0, 6], [6, 6], [-6, 6]] as P[]).map((c) => <Seg key={c[0]} a={O} b={m(c)} color={MUTED} w={3} o={0.6} dash />);
  const layers = [
    { n: 2, t: wf(scene, 1, 'two') },
    { n: 4, t: wf(scene, 1, 'four') },
    { n: 8, t: wf(scene, 1, 'eight') },
  ];
  const mini = mk(1560, 520, 40);
  return (
    <>
      <Stage>
        {open3 >= 1 ? (
          <Paper g={F} />
        ) : open2 >= 1 ? (
          <g>
            <polygon points={pts(halfTop)} fill={PAPER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            {creases}
            {open3 > 0 && (
              <>
                <g transform={flipT(m([-6, 0]), m([6, 0]), Math.PI * open3)}>
                  <polygon points={pts(halfTop)} fill={open3 < 0.5 ? BACK : PAPER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
                  {creases}
                </g>
                <Seg a={m([-6, 0])} b={m([6, 0])} color={PAPER} w={8} />
                <Seg a={m([-6, 0])} b={m([6, 0])} color={MUTED} w={3} o={0.6} dash />
              </>
            )}
          </g>
        ) : open2 > 0 ? (
          <g>
            <g transform={flipT(O, m([0, 6]), Math.PI * open2)}>{qp(open2 < 0.5 ? BACK : PAPER)}</g>
            {qp(PAPER)}
            <Seg a={O} b={m([0, 6])} color={PAPER} w={8} />
            <Seg a={O} b={m([0, 6])} color={MUTED} w={3} o={0.6} dash />
            <Seg a={O} b={K} color={MUTED} w={3} o={0.6} dash />
          </g>
        ) : open1 >= 1 ? (
          <g>
            {qp(PAPER)}
            <Seg a={O} b={K} color={MUTED} w={3} o={0.6} dash />
          </g>
        ) : (
          <g>
            {tri(PAPER)}
            {open1 > 0 && (
              <g transform={flipT(O, K, Math.PI * (1 - open1))}>
                <polygon points={pts([O, K, m([0, 6])])} fill={open1 < 0.5 ? BACK : PAPER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
              </g>
            )}
          </g>
        )}
        <Seg a={m(MAIN.cut1[0])} b={m(MAIN.cut1[1])} color={CUT1} w={9} />
        <Seg a={m(MAIN.cut2[0])} b={m(MAIN.cut2[1])} color={CUT2} w={9} />
        <Lbl p={[O[0] - 34, O[1] + (open2 > 0 ? 34 : 4)]} text="O" />
        <Lbl p={[E[0] + 34, E[1] + 4]} text="E" />
        <Lbl p={[K[0] + 26, K[1] - 26]} text="K" />
        {/* a flat square of 8 triangles */}
        <g opacity={ease(f, wf(scene, 1, 'eight copies') - 6, 10)}>
          {Array.from({ length: 8 }, (_, i) => (
            <polygon key={i} points={gp(mini, MAIN.tri.map(D8[i]))} fill={i % 2 ? TINT[2] : TINT[3]} stroke={INK} strokeWidth={4} strokeLinejoin="round" opacity={ease(f, wf(scene, 1, 'eight copies') + i * 3, 8)} />
          ))}
        </g>
      </Stage>
      {layers.map(({ n, t }, i) => (
        <Chip key={n} x={950} y={300 + 150 * i} start={t} color={n === 8 ? CUT1 : INK} size={56}>
          {n} layers
        </Chip>
      ))}
    </>
  );
};

/** V with its tip on a copy of P: arms to the mirror copies of Q */
const VS: [P, P, P][] = ROT.map((r) => [r([2, 0]), r([6, 4]), r([6, -4])]);

const Sol1Lines: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = F.m;
  const join = wf(scene, 0, 'eight copies');
  const pairs = wf(scene, 1, 'pairs');
  const trace = wf(scene, 2, 'starts');
  const run = ease(f, trace, 60);
  return (
    <>
      <Stage>
        <Paper g={F}>
          <Seg a={m(MAIN.cut1[0])} b={m(MAIN.cut1[1])} color={CUT1} w={9} />
          <Seg a={m(MAIN.cut2[0])} b={m(MAIN.cut2[1])} color={CUT2} w={9} />
          {D8.map((t, i) => (
            <Seg key={i} a={m(t([4, 0]))} b={m(t([4, 4]))} color={CUT2} w={9} p={ease(f, join + i * 7, 10)} />
          ))}
          {VS.map(([tip, a, b], i) => {
            const at = i === 0 ? wf(scene, 1, 'copies') : pairs + (i - 1) * 16;
            const q = ease(f, at, 16);
            return (
              <g key={i}>
                <Seg a={m(tip)} b={m(a)} color={CUT1} w={9} p={q} />
                <Seg a={m(tip)} b={m(b)} color={CUT1} w={9} p={q} />
                <circle cx={m(tip)[0]} cy={m(tip)[1]} r={14} fill={CUT1} opacity={ease(f, at, 8)} />
              </g>
            );
          })}
          <Seg a={m([2, 0])} b={m([6, 4])} color={TINT[1]} w={18} p={run} o={0.85} />
          <Seg a={m([2, 0])} b={m([6, -4])} color={TINT[1]} w={18} p={run} o={0.85} />
          <Lbl p={m([0, 0])} text="O" />
          <Lbl p={m([1.25, 0])} text="P" color={CUT1} />
          <Lbl p={[m([6, 4])[0] + 32, m([6, 4])[1]]} text="Q" color={CUT1} />
          <Lbl p={m([4.65, -0.55])} text="S" color={CUT2} />
          <Lbl p={m([4.65, 4.55])} text="R" color={CUT2} />
        </Paper>
      </Stage>
      <Chip x={950} y={220} start={wf(scene, 0, 'square')} color={CUT2} size={52}>
        cut SR → one square
      </Chip>
      <Chip x={950} y={360} start={wf(scene, 1, 'four v')} color={CUT1} size={52}>
        cut PQ → four V shapes
      </Chip>
      <Chip x={950} y={500} start={wf(scene, 2, 'edge')} color="#b97400" size={52}>
        each V runs to the edge
      </Chip>
    </>
  );
};

/** 4 small triangles inside the blue square */
const INNER = PIECES.map((p, i) => ({ p, i })).filter((x) => x.p.kind === 1);
/** the 8 places the V arms cross the blue square */
const CROSS: P[] = [[4, 2], [2, 4], [-2, 4], [-4, 2], [-4, -2], [-2, -4], [2, -4], [4, -2]];
const tickPos = ([x, y]: P): P => (Math.abs(x) === 4 ? [x * 1.25, y * 0.62] : [x * 0.62, y * 1.25]);
const frameIdx = PIECES.map((p, i) => ({ p, i })).filter((x) => x.p.kind >= 2);
const ang = (p: Piece) => { const [x, y] = centroid(p.poly); return Math.atan2(y, x) < -0.1 ? Math.atan2(y, x) + 2 * Math.PI : Math.atan2(y, x); };
const FRAME_ORDER = [...frameIdx].sort((a, b) => ang(a.p) - ang(b.p)).map((x) => x.i);

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = F.m;
  const tris = wf(scene, 0, 'snips');
  const triN = wf(scene, 0, 'four triangles');
  const lit = (k: number) => tris + Math.round((k * (triN - tris)) / 3);
  const star = wf(scene, 1, 'joined');
  const shade = wf(scene, 2, 'frame');
  const t0 = wf(scene, 2, 'v', 0);
  const t1 = wf(scene, 2, 'places');
  const tick = (i: number) => t0 + Math.round((i * (t1 - t0)) / 7);
  const slide = ease(f, L(scene, 3) + 6, 24);
  const c0 = wf(scene, 3, 'falls');
  const c1 = wf(scene, 3, 'pieces');
  const ct = (i: number) => c0 + Math.round((i * (c1 - c0)) / 7);
  const ans = wf(scene, 5, 'thirteen');
  const drift = ease(f, ans, 26);
  const chip = wf(scene, 5, 'choice');
  const frameGap = 0.1 * slide + 0.04 * drift;
  return (
    <>
      <Stage>
        {PIECES.map((p, i) => {
          const [cx, cy] = centroid(p.poly);
          const gap = p.kind >= 2 ? frameGap : 0.14 * drift;
          const fr = p.kind >= 2;
          const k = INNER.findIndex((x) => x.i === i);
          const fill = p.kind === 0 ? TINT[0] : fr ? '#9aa1b2' : TINT[1];
          const op = p.kind === 0 ? 0.6 * ease(f, star, 12) : fr ? 0.4 * ease(f, shade, 12) : 0.7 * ease(f, lit(k), 8);
          return (
            <g key={i} transform={`translate(${cx * gap * F.k} ${-cy * gap * F.k})`}>
              <polygon points={gp(F, p.poly)} fill={PAPER} />
              <polygon points={gp(F, p.poly)} fill={fill} opacity={op} />
              <polygon points={gp(F, p.poly)} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            </g>
          );
        })}
        {INNER.map(({ p }, k) => (
          <g key={k} transform={`translate(${centroid(p.poly)[0] * 0.14 * drift * F.k} ${-centroid(p.poly)[1] * 0.14 * drift * F.k})`}>
            <Lbl p={m(centroid(p.poly))} text={`${k + 1}`} o={ease(f, lit(k), 8) * (1 - ease(f, L(scene, 2) - 6, 8))} />
          </g>
        ))}
        {CROSS.map((c, i) => (
          <g key={i} opacity={1 - ease(f, L(scene, 3) - 6, 8)}>
            <circle cx={m(c)[0]} cy={m(c)[1]} r={13} fill={RED} opacity={ease(f, tick(i), 6)} />
            <Lbl p={m(tickPos(c))} text={`${i + 1}`} color={RED} o={ease(f, tick(i), 6)} />
          </g>
        ))}
        {FRAME_ORDER.map((pi, n) => {
          const p = PIECES[pi];
          const [cx, cy] = centroid(p.poly);
          const out = p.kind === 3 ? 0.45 : 0; // clear of the inner corner
          const at: P = [cx * (1 + frameGap) + out * Math.sign(cx), cy * (1 + frameGap) + out * Math.sign(cy)];
          return <Lbl key={pi} p={m(at)} text={`${n + 1}`} o={ease(f, ct(n), 6) * (1 - ease(f, L(scene, 5) - 4, 8))} />;
        })}
        <Lbl p={m([0, 0])} text="O" />
      </Stage>
      <Eq x={960} y={170} parts={[[T`4`, triN], [T`+\,1`, wf(scene, 1, 'one more')], [T`=5`, wf(scene, 1, 'five')]]} size={64} end={L(scene, 4) - 8} />
      <Chip x={960} y={300} start={shade} color="#5a6275" end={L(scene, 4) - 8}>
        the frame
      </Chip>
      <Chip x={960} y={420} start={wf(scene, 2, 'eight places')} color={RED} end={L(scene, 4) - 8}>
        8 cuts through the ring
      </Chip>
      <Chip x={960} y={540} start={c1} color="#5a6275" end={L(scene, 4) - 8}>
        8 pieces
      </Chip>
      <Eq x={960} y={250} parts={[[T`5`, wf(scene, 4, 'five')], [T`+\,8`, wf(scene, 4, 'eight')], [T`= 13`, ans]]} size={84} last={OK} />
      <Chip x={960} y={420} start={L(scene, 4)} color={MUTED} end={ans - 6}>
        inside + frame
      </Chip>
      <Chip x={960} y={420} start={chip} color={OK} solid size={56}>
        Choice B: 13
      </Chip>
      <Confetti x={1250} y={600} start={ans} seed={7} />
      <ChoiceRow x={960} y={720} start={() => L(scene, 4)} right={chip} />
      <Chime at={lineEnd(scene, 5)} />
    </>
  );
};

// ---- Solution 2: count the copies ----
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R = mk(1450, 500, 42);
  const split = wf(scene, 0, 'split');
  const tint = (i: number) => ease(f, split + i * 8, 10);
  const fan = wf(scene, 1, 'eight');
  const glue = wf(scene, 1, 'meet');
  const g = ease(f, glue, 24);
  const dash = wf(scene, 2, 'folds');
  const paperEdge = wf(scene, 2, 'edge');
  const p3 = L(scene, 3);
  const p5 = L(scene, 5);
  const t4 = wf(scene, 4, 'eight over');
  const starAt = wf(scene, 3, 'next');
  const one = wf(scene, 3, 'one piece');
  const pairAt = wf(scene, 4, 'join');
  const eAt = wf(scene, 5, 'e touches');
  const kAt = wf(scene, 5, 'k touches');
  const fours = wf(scene, 5, 'four pieces');
  const ans = wf(scene, 6, 'thirteen');
  const tip = wf(scene, 7, 'unfolding');
  const shown = ease(f, p3 - 8, 10);
  const appear = [starAt, pairAt, eAt, kAt];
  const gapOf = ease(f, p3, 20) * 0.1;
  const main = 1 - ease(f, tip - 8, 10);
  return (
    <>
      <Stage>
        <Tri g={GQ} tints={[tint(0), tint(1), tint(2), tint(3)]} dashed={ease(f, dash, 10)} pl={1}>
          {[0, 1].map((i) => (
            <Seg key={i} a={GQ.m([0, 0])} b={GQ.m(i ? [6, 6] : [6, 0])} color={RED} w={18} o={0.6 * pulse(f, dash, 45)} />
          ))}
          <Seg a={GQ.m([6, 0])} b={GQ.m([6, 6])} color={INK} w={16} o={ease(f, paperEdge, 8) * (1 - ease(f, p3 - 8, 8))} />
        </Tri>
        {/* 8 copies fan out, then two mirror copies glue at a fold */}
        {f < p3 && (
          <g opacity={1 - ease(f, p3 - 8, 8)}>
            {D8.map((t, i) => {
              const tri = MAIN.tri.map(t);
              const [cx, cy] = centroid(tri);
              const gap = 0.3 * (i < 2 ? 1 - g : 1);
              return (
                <g key={i} transform={`translate(${cx * gap * R.k} ${-cy * gap * R.k})`} opacity={ease(f, fan + i * 4, 8)}>
                  <polygon points={gp(R, tri)} fill={i < 2 ? TINT[2] : PAPER} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
                  {i < 2 && <Seg a={R.m([0, 0])} b={R.m([6, 6])} color={OK} w={10} o={g} />}
                </g>
              );
            })}
          </g>
        )}
        {shown > 0 && (
          <g opacity={shown * main}>
            <Pieces g={R} gap={gapOf} fill={(p) => TINT[p.kind]} op={(p) => 0.7 * ease(f, appear[p.kind], 12)} />
            <Lbl p={R.m([0, 0])} text="O" />
          </g>
        )}
      </Stage>
      <Chip x={720} y={170} start={split} color={INK} end={L(scene, 1) - 6}>
        4 parts
      </Chip>
      <Chip x={720} y={170} start={wf(scene, 1, 'eight copies')} color={CUT1} end={p3 - 6}>
        8 copies each
      </Chip>
      <Chip x={660} y={300} start={dash} color={MUTED} end={p3 - 6}>
        OE, OK: folds
      </Chip>
      <Chip x={660} y={420} start={paperEdge} color={INK} end={p3 - 6}>
        EK: paper edge
      </Chip>
      <Chip x={680} y={150} start={one} color="#078a5c" end={tip - 8}>
        center: 1
      </Chip>
      <Chip x={680} y={270} start={wf(scene, 4, 'four pieces')} color="#b97400" end={tip - 8}>
        PS part: 4
      </Chip>
      <Eq x={680} y={385} parts={[[T`8 \div 2`, t4], [T`= 4`, wf(scene, 4, 'is four')]]} size={56} end={p5 - 6} />
      <Chip x={680} y={390} start={fours} color="#14789f" end={tip - 8}>
        E part: 4
      </Chip>
      <Chip x={680} y={510} start={fours + 8} color="#6a4fe0" end={tip - 8}>
        K part: 4
      </Chip>
      <Eq x={650} y={660} parts={[[T`1 + 3 \times 4`, L(scene, 6) + 4], [T`= 13`, ans]]} size={64} last={OK} end={tip - 8} />
      <Confetti x={1450} y={500} start={ans} seed={5} />
      <Chime at={lineEnd(scene, 6)} />
      <div style={{ position: 'absolute', left: 720, top: 300, width: 1100, opacity: ease(f, tip, 10) }}>
        <Card x={0} y={0} w={1080} start={tip} size={64} color={OK}>
          <div style={{ fontWeight: 900 }}>Unfolding hard to picture?</div>
          <div style={{ fontWeight: 900, color: '#078a5c', marginTop: 24, opacity: ease(f, wf(scene, 7, 'which'), 10) }}>Which folds does each part touch?</div>
        </Card>
      </div>
    </>
  );
};

// ---- Traps ----
const RedCard: React.FC<{ from: number; to?: number; chip: string; children: React.ReactNode }> = ({ from, to, chip, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 8) * (to === undefined ? 1 : fadeTo(f, to - 8, 0, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: 90, top: 140, width: 1740, height: 700, background: C.card, borderRadius: 32, borderLeft: `16px solid ${RED}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <div style={{ position: 'absolute', left: 1000, top: 180, background: RED, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 64, fontWeight: 900 }}>{chip}</div>
      {children}
    </div>
  );
};
const TR = mk(470, 490, 46);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => L(scene, i);
  const miss = wf(scene, 0, 'missed');
  const split = wf(scene, 1, 'into four');
  const pairAt = wf(scene, 5, 'joined');
  const g = ease(f, pairAt, 26);
  // two mirror copies of the PS part
  const big = mk(150, 490, 150);
  const half1: P[] = [[2, 0], [4, 0], [4, 2]];
  const half2: P[] = half1.map(mirE);
  return (
    <>
      <RedCard from={0} to={l(1)} chip="A 9">
        <Stage>
          <Pieces g={TR} gap={0.1} fill={(p) => (p.kind === 2 && f >= miss ? GREY : TINT[p.kind])} op={(p) => (p.kind === 2 && f >= miss ? 1 : 0.7)} />
        </Stage>
        <Chip x={1000} y={330} start={miss} color={RED}>
          missed one set of 4
        </Chip>
        <Eq x={1000} y={480} parts={[[T`1`, miss], [T`+\,4`, miss + 10], [T`+\,4`, miss + 20], [T`= 9`, miss + 36]]} size={76} />
      </RedCard>
      <RedCard from={l(1)} to={l(3)} chip="C 16">
        <Stage>
          <Pieces g={TR} gap={0.1} fill={(p) => TINT[p.kind]} op={() => 0.7} />
          <g opacity={ease(f, split, 8) * (1 - ease(f, l(2), 12))}>
            <Seg a={TR.m([-4, -4])} b={TR.m([4, 4])} color={RED} w={10} dash />
            <Seg a={TR.m([-4, 4])} b={TR.m([4, -4])} color={RED} w={10} dash />
          </g>
          <polygon points={gp(TR, STAR)} fill="none" stroke={OK} strokeWidth={14} strokeLinejoin="round" opacity={ease(f, l(2) + 6, 10)} />
          <Lbl p={TR.m([0, 0])} text="O" />
        </Stage>
        <Eq x={1000} y={360} parts={[[T`4 \times 4`, wf(scene, 1, 'four pieces')], [T`= 16`, wf(scene, 1, 'four pieces') + 24]]} size={76} />
        <Chip x={1000} y={540} start={wf(scene, 2, 'one piece')} color="#078a5c" size={56}>
          around O: 1 piece
        </Chip>
      </RedCard>
      <RedCard from={l(3)} to={l(4)} chip="D 17">
        <Stage>
          <Pieces g={TR} gap={0.1} fill={(p) => TINT[p.kind]} op={() => 0.7} />
          <g opacity={ease(f, wf(scene, 3, 'all four'), 8)}>
            <Seg a={TR.m([-4, -4])} b={TR.m([4, 4])} color={RED} w={10} dash />
            <Seg a={TR.m([-4, 4])} b={TR.m([4, -4])} color={RED} w={10} dash />
          </g>
        </Stage>
        <Eq x={1000} y={360} parts={[[T`4 \times 4`, wf(scene, 3, 'all four')], [T`+\,1`, wf(scene, 3, 'all four') + 20], [T`= 17`, wf(scene, 3, 'all four') + 40]]} size={76} />
        <Chip x={1000} y={540} start={wf(scene, 3, 'all four') + 48} color={RED}>
          the center counted twice
        </Chip>
      </RedCard>
      <RedCard from={l(4)} to={l(5)} chip="E 25">
        <Stage>
          <Pieces g={TR} gap={0.1} fill={(p) => TINT[p.kind]} op={() => 0.7} />
        </Stage>
        <Eq x={1000} y={360} parts={[[T`1`, wf(scene, 4, 'each part')], [T`+\,3 \times 8`, wf(scene, 4, 'one fold')], [T`= 25`, wf(scene, 4, 'eight pieces')]]} size={76} />
        <Chip x={1000} y={540} start={wf(scene, 4, 'eight pieces')} color={RED}>
          8 pieces per part?
        </Chip>
      </RedCard>
      <RedCard from={l(5)} chip="E 25">
        <Stage>
          <g transform={`translate(${-150} 0)`}>
            <g transform={`translate(0 ${-40 * (1 - g)})`}>
              <polygon points={gp(big, half1)} fill={TINT[1]} fillOpacity={0.7} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            </g>
            <g transform={`translate(0 ${40 * (1 - g)})`}>
              <polygon points={gp(big, half2)} fill={TINT[1]} fillOpacity={0.7} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            </g>
            <Seg a={big.m([2, 0])} b={big.m([4, 0])} color={MUTED} w={8} o={g} dash />
          </g>
        </Stage>
        <Chip x={1000} y={340} start={l(5) + 4} color={INK}>
          2 copies = 1 piece
        </Chip>
        <Eq x={1000} y={500} parts={[[T`8 \div 2 = 4`, wf(scene, 5, 'four')]]} size={76} />
      </RedCard>
    </>
  );
};

// ---- Variant ----
const GV = mk(100, 760, 60);
const VCard: React.FC<{ s2: number }> = ({ s2 }) => {
  const f = useCurrentFrame();
  return (
    <Card x={720} y={200} w={1140} size={56}>
      <div>A <b>16 by 16</b> square of paper is folded the same way.</div>
      <div style={{ opacity: ease(f, s2, 12), marginTop: 26 }}>
        Two straight cuts run from side <i>OE</i> to side <i>OK</i>, crossing once inside. After unfolding, <b>how many pieces</b> are there?
      </div>
    </Card>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Tri g={GV} d={VAR} cut1={ease(f, wf(scene, 1, 'cuts'), 20)} cut2={ease(f, wf(scene, 1, 'cuts') + 16, 20)} />
      </Stage>
      <VCard s2={L(scene, 1)} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Tri g={GV} d={VAR} />
    </Stage>
    <VCard s2={-30} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.55)', transformOrigin: '1290px 765px' }}>
      <Countdown scene={scene} seconds={5} x={1290} y={765} tick={TICK} label="" />
    </div>
  </>
);

const VF = mk(1570, 500, 36);
const VSTAR: P[] = ROT.flatMap((r) => ([[2, 0], [4, 3], [4, 4], [3, 4]] as P[]).map(r));
const VINNER: P[] = ROT.flatMap((r) => ([[4, 0], [4, 3], [6, 6], [3, 4]] as P[]).map(r));
const VPIECES: Piece[] = [
  { kind: 0, poly: VSTAR },
  ...rotAll(1, [[2, 0], [4, 3], [4, -3]]),
  ...rotAll(3, [[4, 3], [6, 6], [3, 4], [4, 4]]),
];
const poly = (g: Geo, a: P[]) => `M ${gp(g, a).split(' ').join(' L ')} Z`;

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const split = wf(scene, 0, 'four parts');
  const tint = (i: number) => ease(f, split + i * 6, 10);
  const a1 = wf(scene, 1, 'one piece');
  const a2 = wf(scene, 2, 'on');
  const a3 = wf(scene, 2, 'other');
  const a4 = wf(scene, 3, 'ring');
  const appear = [a1, a2, a4, a3];
  const sum = L(scene, 4);
  const ans = wf(scene, 5, 'ten');
  const gap = 0.07;
  return (
    <>
      <Stage>
        <Tri g={mk(100, 720, 52)} d={VAR} tints={[tint(0), tint(1), tint(2), tint(3)]} />
        <Paper g={VF} half={8} folds={0.2} o={ease(f, wf(scene, 0, 'eight'), 10)}>
          <AllCuts g={VF} d={VAR} w={4} o={0.6} />
          <path d={`${poly(VF, [[-8, -8], [8, -8], [8, 8], [-8, 8]])} ${poly(VF, VINNER)}`} fillRule="evenodd" fill={TINT[2]} opacity={0.7 * ease(f, a4, 14)} />
          <path d={`${poly(VF, [[-8, -8], [8, -8], [8, 8], [-8, 8]])} ${poly(VF, VINNER)}`} fillRule="evenodd" fill="none" stroke={INK} strokeWidth={5} opacity={ease(f, a4, 14)} />
        </Paper>
        {VPIECES.map((p, i) => {
          const [cx, cy] = centroid(p.poly);
          const q = ease(f, appear[p.kind], 14);
          return q <= 0 ? null : (
            <g key={i} transform={`translate(${cx * gap * VF.k * q} ${-cy * gap * VF.k * q})`} opacity={q}>
              <polygon points={gp(VF, p.poly)} fill={PAPER} />
              <polygon points={gp(VF, p.poly)} fill={TINT[p.kind]} opacity={0.75} />
              <polygon points={gp(VF, p.poly)} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            </g>
          );
        })}
      </Stage>
      <Chip x={620} y={180} start={a1} color="#078a5c">
        center: 1
      </Chip>
      <Chip x={620} y={300} start={wf(scene, 2, 'four pieces')} color="#b97400">
        on OE: 4
      </Chip>
      <Chip x={620} y={420} start={wf(scene, 2, 'four pieces') + 8} color="#6a4fe0">
        on OK: 4
      </Chip>
      <Chip x={620} y={540} start={wf(scene, 3, 'one piece')} color="#14789f">
        ring: 1
      </Chip>
      <Eq x={610} y={690} parts={[[T`1+4+4+1`, sum], [T`= 10`, ans]]} size={60} last={OK} />
      <Confetti x={820} y={720} start={ans} seed={3} />
      <Chime at={lineEnd(scene, 5)} />
    </>
  );
};

// ---- Recap ----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fx = 960;
  const [y0, y1, yc, nt, hw] = [250, 750, 500, 90, 340];
  const fa: Pt = [fx, y0];
  const fb: Pt = [fx, y1];
  const half: Pt[] = [[fx - hw, y0], [fx, y0], [fx, yc - nt], [fx - nt, yc], [fx, yc + nt], [fx, y1], [fx - hw, y1]];
  const edge: Pt[] = [[fx, y0], [fx - hw, y0], [fx - hw, y1], [fx, y1]];
  const notch: Pt[] = [[fx, yc - nt], [fx - nt, yc], [fx, yc + nt]];
  const q = ease(f, wf(scene, 0, 'open'), 30);
  const foldOff = ease(f, wf(scene, 0, 'open') + 32, 10);
  const l1 = L(scene, 1);
  const sign = L(scene, 2);
  return (
    <>
      <Stage>
        <g opacity={fadeTo(f, l1 - 8, 0, 8)}>
          <g transform={`translate(${Math.round(170 * (1 - q))} 0)`}>
            <g opacity={0.45}>
              <polygon points={pts(half)} fill={TINT[0]} />
              <g transform={flipT(fa, fb, Math.PI * q)}>
                <polygon points={pts(half)} fill={TINT[0]} />
              </g>
            </g>
            {[0, 1].map((i) => (
              <g key={i} transform={i ? flipT(fa, fb, Math.PI * q) : undefined}>
                <polyline points={pts(edge)} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
                <polyline points={pts(notch)} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
              </g>
            ))}
            <Seg a={fa} b={[fx, yc - nt]} color={INK} w={6} o={1 - foldOff} dash />
            <Seg a={[fx, yc + nt]} b={fb} color={INK} w={6} o={1 - foldOff} dash />
          </g>
        </g>
      </Stage>
      <div style={{ opacity: ease(f, l1, 10) * fadeTo(f, sign - 6, 0, 8) }}>
        <Card x={260} y={260} w={1400} start={l1} size={72} color={OK}>
          <div style={{ fontWeight: 900, textAlign: 'center' }}>part on one fold → 4 pieces</div>
          <div style={{ fontWeight: 900, textAlign: 'center', color: '#078a5c', marginTop: 40, opacity: ease(f, wf(scene, 1, 'both'), 10) }}>part on both folds → 1 piece</div>
          <div style={{ fontSize: 52, textAlign: 'center', color: MUTED, marginTop: 40 }}>for this 8-layer fold</div>
        </Card>
      </div>
      <SignOff start={sign} text="Happy folding!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-lines': Sol1Lines,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: the folded triangle with both cuts and scissors, ghost flat square behind. No unfolded cuts, no numbers.
export const Thumb: React.FC = () => {
  const g = mk(70, 530, 80);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Snip,', 'Snip…', <span key="n" style={{ color: RED }}>Open!</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        <rect x={70} y={50} width={480} height={480} fill="none" stroke={GREY} strokeWidth={6} strokeDasharray="16 14" />
        <Tri g={g} labels={0} />
        <Scissors x={562} y={185} rot={135} s={1.2} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
