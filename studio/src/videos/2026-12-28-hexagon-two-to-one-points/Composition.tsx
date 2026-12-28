import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-hexagon-two-to-one-points';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;

// ---------- spoken-word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([t, f]) => t.split('-').map((p): [string, number] => [p, f]));
};
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which match). Throws if absent. */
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

// ---------- geometry (maths coordinates, y up) ----------
const S3 = Math.sqrt(3);
const H = 1.5 * S3; // half the big height, 3√3/2
const [A, B, Cc, D, E, F]: Pt[] = [[3, 0], [1.5, H], [-1.5, H], [-3, 0], [-1.5, -H], [1.5, -H]];
const BIG: Pt[] = [A, B, Cc, D, E, F];
const O: Pt = [0, 0];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const pt = (p: Pt, q: Pt, t: number): Pt => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
const lineX = (a: Pt, b: Pt, c: Pt, d: Pt): Pt => {
  const r = [b[0] - a[0], b[1] - a[1]];
  const s = [d[0] - c[0], d[1] - c[1]];
  const den = r[0] * s[1] - r[1] * s[0];
  const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den;
  return [a[0] + t * r[0], a[1] + t * r[1]];
};
// P on CD, Q on DE, R on EF, S on FA, T on AB, U on BC; CP:PD = DQ:QE = ... = 2:1 (the first piece is the long one)
const Pp = pt(Cc, D, 2 / 3);
const Qp = pt(D, E, 2 / 3);
const Rp = pt(E, F, 2 / 3);
const Sp = pt(F, A, 2 / 3);
const Tp = pt(A, B, 2 / 3);
const Up = pt(B, Cc, 2 / 3);
const PTS: Pt[] = [Pp, Qp, Rp, Sp, Tp, Up];
const NAMES = ['P', 'Q', 'R', 'S', 'T', 'U'];
type Sg = [Pt, Pt];
const SEGS: Sg[] = [[A, Pp], [B, Qp], [Cc, Rp], [D, Sp], [E, Tp], [F, Up]];
const VSEGS: Sg[] = [[A, Up], [B, Pp], [Cc, Qp], [D, Rp], [E, Sp], [F, Tp]];
const cross = (segs: Sg[]): Pt[] => segs.map((s, i) => lineX(s[0], s[1], segs[(i + 1) % 6][0], segs[(i + 1) % 6][1]));
const SMALL = cross(SEGS);
const VSMALL = cross(VSEGS);
const X1 = lineX(F, Up, A, Pp); // F-U meets A-P
const X2 = lineX(B, Qp, A, Pp); // B-Q meets A-P
const rot = (p: Pt, deg: number): Pt => {
  const a = (deg * Math.PI) / 180;
  return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
};
/** Outward unit normal (screen px) of side k (from BIG[k] to BIG[k+1]). */
const OUTK = (k: number): Pt => {
  const a = ((30 + 60 * k) * Math.PI) / 180;
  return [Math.cos(a), -Math.sin(a)];
};

type Map = (p: Pt) => Pt;
const view = (ox: number, oy: number, k: number): Map => (p) => [ox + p[0] * k, oy - p[1] * k];
const M0 = view(520, 480, 107);
const PX = 960; // right panel x

const VIO = C.violet;
const BLU = C.blue;
const AMB = C.amber;
const cl = (hex: string, s: string) => T`{\color{${hex}}${s}}`;

// ---------- small helpers ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Ln: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; p?: number; dash?: string }> = ({ a, b, color, w = 6, o = 1, p = 1, dash }) =>
  o <= 0 || p <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} stroke={C.bg} strokeWidth={3} />);

const Poly2: React.FC<{ pts: Pt[]; fill?: string; fo?: number; stroke?: string; w?: number; o?: number; dash?: string }> = ({ pts, fill, fo = 0.2, stroke, w = 4, o = 1, dash }) =>
  o <= 0 ? null : (
    <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill ?? 'none'} fillOpacity={fo} stroke={stroke ?? 'none'} strokeWidth={w} strokeLinejoin="round" opacity={o} strokeDasharray={dash} />
  );

const Layer: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = 0, b, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = PX, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 60 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.6 + 0.4 * o})` }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.green : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Parallel mark: a small chevron on the segment pq. */
const ParMark: React.FC<{ p: Pt; q: Pt; color: string; o: number; t?: number }> = ({ p, q, color, o, t = 0.5 }) => {
  if (o <= 0) return null;
  const c = pt(p, q, t);
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
  const n = [-u[1], u[0]];
  const s = 16;
  const tip: Pt = [c[0] + u[0] * s * 0.6, c[1] + u[1] * s * 0.6];
  const l1: Pt = [c[0] - u[0] * s * 0.6 + n[0] * s, c[1] - u[1] * s * 0.6 + n[1] * s];
  const l2: Pt = [c[0] - u[0] * s * 0.6 - n[0] * s, c[1] - u[1] * s * 0.6 - n[1] * s];
  return <path d={`M ${l1.join(' ')} L ${tip.join(' ')} L ${l2.join(' ')}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
};

const Tick: React.FC<{ p: Pt; q: Pt; color: string; o: number }> = ({ p, q, color, o }) => {
  if (o <= 0) return null;
  const c = pt(p, q, 0.5);
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const n = [-(q[1] - p[1]) / L, (q[0] - p[0]) / L];
  return <line x1={c[0] - n[0] * 14} y1={c[1] - n[1] * 14} x2={c[0] + n[0] * 14} y2={c[1] + n[1] * 14} stroke={color} strokeWidth={6} strokeLinecap="round" opacity={o} />;
};

const RightAngle: React.FC<{ at: Pt; d1: Pt; d2: Pt; o: number; s?: number }> = ({ at: t, d1, d2, o, s = 24 }) => {
  if (o <= 0) return null;
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a.join(' ')} L ${b.join(' ')} L ${c.join(' ')}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

// ---------- the figure ----------
type SegStyle = { o: number; c: string; w: number; p: number };
const DEF: SegStyle = { o: 1, c: VIO, w: 4, p: 1 };

const Fig: React.FC<{
  m: Map;
  segs?: Sg[];
  small?: Pt[];
  st?: (i: number) => Partial<SegStyle>;
  smallFill?: number;
  smallW?: number;
  letters?: number | ((i: number) => number);
  fs?: number;
  under?: React.ReactNode;
  children?: React.ReactNode;
}> = ({ m, segs = SEGS, small = SMALL, st, smallFill = 0.35, smallW = 3, letters = 1, fs = 48, under, children }) => (
  <>
    <Poly2 pts={BIG.map(m)} fill={C.card} fo={1} stroke={C.ink} w={6} />
    {under}
    {smallFill > 0 && <Poly2 pts={small.map(m)} fill={C.primary} fo={smallFill} stroke={C.primary} w={smallW} />}
    {segs.map((s, i) => {
      const d = { ...DEF, ...(st ? st(i) : {}) };
      return <Ln key={i} a={m(s[0])} b={m(s[1])} color={d.c} w={d.w} o={d.o} p={d.p} />;
    })}
    {children}
    {['A', 'B', 'C', 'D', 'E', 'F'].map((t, i) => (
      <Lbl key={t} p={m([BIG[i][0] * 1.16, BIG[i][1] * 1.16])} text={t} size={fs} o={typeof letters === 'number' ? letters : letters(i)} />
    ))}
  </>
);

/** The six points P..U: dots (o) and letters (lab, default o). */
const Pts: React.FC<{ m: Map; o?: (i: number) => number; lab?: (i: number) => number; col?: (i: number) => string }> = ({ m, o = () => 1, lab, col = () => VIO }) => (
  <>
    {PTS.map((p, i) => {
      const c = m(p);
      const n = OUTK((i + 2) % 6);
      return (
        <g key={i}>
          <Dot p={c} color={col(i)} o={o(i)} r={11} />
          <Lbl p={[c[0] + n[0] * 52, c[1] + n[1] * 52]} text={NAMES[i]} color={col(i)} o={lab ? lab(i) : o(i)} />
        </g>
      );
    })}
  </>
);

/** Side k (BIG[k] -> BIG[k+1]) cut 2:1: the long piece amber with a 2, the short piece blue with a 1. */
const SideSplit: React.FC<{ m: Map; k: number; oL: number; oS: number; w?: number }> = ({ m, k, oL, oS, w = 10 }) => {
  const X = BIG[k];
  const Y = BIG[(k + 1) % 6];
  const pp = pt(X, Y, 2 / 3);
  const n = OUTK(k);
  const lab = (t: number): Pt => {
    const c = m(pt(X, Y, t));
    return [c[0] - n[0] * 44, c[1] - n[1] * 44];
  };
  return (
    <>
      <Ln a={m(X)} b={m(pp)} color={AMB} w={w} o={oL} />
      <Ln a={m(pp)} b={m(Y)} color={BLU} w={w} o={oS} />
      <Lbl p={lab(1 / 3)} text="2" color={AMB} o={oL} />
      <Lbl p={lab(5 / 6)} text="1" color={BLU} o={oS} />
    </>
  );
};

// ---------- choices ----------
const CH = [T`\dfrac{1}{57}`, T`\dfrac{1}{31}`, T`\dfrac{1}{13}`, T`\dfrac{1}{7}`, T`\dfrac{9}{49}`];
const Chips: React.FC<{ x: number; y: number; cols: number; size?: number; start: (i: number) => number; hl?: (number | undefined)[]; w?: number; pad?: string; dim?: (i: number) => number }> = ({ x, y, cols, size = 56, start, hl = [], w = 280, pad = '12px 22px', dim }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'grid', gridTemplateColumns: `repeat(${cols}, ${w}px)`, gap: 16 }}>
      {CH.map((c, i) => {
        const on = hl[i] === 1;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), ...(dim ? { opacity: (fadeUp(f, start(i), 10).opacity as number) * dim(i) } : {}), background: on ? 'rgba(33,196,93,0.16)' : C.card, border: `5px solid ${on ? C.green : 'transparent'}`, borderRadius: 18, padding: pad, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; o?: number; children: React.ReactNode }> = ({ x, y, w, o = 1, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 24, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.25, opacity: o }}>{children}</div>
);

// ======================= scenes =======================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const cut = ease(f, wf(scene, 0, 'hexagon'), 14);
  const chip = pop(f, wf(scene, 0, 'trap'));
  const sw = ease(f, wf(scene, 0, 'backwards'), 10);
  const k1 = pt(Cc, D, 1 / 3);
  const k2 = pt(Cc, D, 2 / 3);
  const tk = (p: Pt) => {
    const c = m(p);
    const n = OUTK(2);
    return <Ln a={[c[0] - n[0] * 22, c[1] - n[1] * 22]} b={[c[0] + n[0] * 22, c[1] + n[1] * 22]} color={C.ink} w={7} o={cut} />;
  };
  return (
    <>
      <Stage>
        <Fig m={m}>
          {tk(k1)}
          {tk(k2)}
        </Fig>
      </Stage>
      {chip > 0 && (
        <div style={{ position: 'absolute', left: 1000, top: 190, background: C.card, border: `6px solid ${sw > 0.5 ? C.red : C.violet}`, borderRadius: 36, padding: '8px 44px', fontSize: 112, fontWeight: 900, transform: `scale(${chip})`, transformOrigin: 'left center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'grid' }}>
          <span style={{ gridArea: '1/1', opacity: 1 - sw, color: VIO }}>2 : 1 ?</span>
          <span style={{ gridArea: '1/1', opacity: sw, color: C.red }}>1 : 2 ?</span>
        </div>
      )}
      <Text x={1000} y={450} w={820} size={56} weight={800} color={C.muted} style={fadeUp(f, wf(scene, 0, 'read'))}>
        which piece comes first?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const rd = (i: number) => 0.4 + 0.6 * ease(f, at(scene, i, 0), 8);
  const dots = ease(f, w(1, 'one point'), 12);
  const letter = (i: number) => ease(f, w(1, 'a b c d e f', i), 8);
  const base = w(2, 'other five');
  const sideAt = (j: number) => (j === 0 ? w(2, 'c p to') : base + 18 * (j - 1));
  const shortAt = (j: number) => (j === 0 ? w(2, 'to p d', 1) : base + 18 * (j - 1) + 9);
  const segStart = [w(3, 'join', 0, 6), w(3, 'b to'), w(3, 'and so'), w(3, 'and so', 0, 20), w(3, 'and so', 0, 40), w(3, 'with f', 1)];
  const small = ease(f, w(4, 'small hexagon'), 14);
  const pulse = 1 + 0.6 * Math.sin(ease(f, w(4, 'small hexagon'), 40) * Math.PI);
  const pdot = ease(f, w(2, 'p is'), 10);
  return (
    <>
      <Stage>
        <Fig m={m} letters={letter} smallFill={0.35 * small} smallW={3 + 5 * (pulse - 1)} st={(i) => ({ p: ease(f, segStart[i], 18), w: 5 })}>
          <Pts m={m} o={(i) => (i === 0 ? Math.min(dots, 1) : dots)} lab={(i) => (i === 0 ? pdot : ease(f, sideAt(i), 10))} />
          {[0, 1, 2, 3, 4, 5].map((j) => (
            <SideSplit key={j} m={m} k={(j + 2) % 6} oL={ease(f, sideAt(j), 10)} oS={ease(f, shortAt(j), 10)} w={9} />
          ))}
        </Fig>
      </Stage>
      <Card x={PX} y={110} w={900} o={ease(f, 0, 4)}>
        <div style={{ opacity: rd(1) }}>Regular hexagon ABCDEF, with P, Q, R, S, T, U on CD, DE, EF, FA, AB, BC.</div>
        <div style={{ marginTop: 8, color: VIO, opacity: rd(2) }}>CP : PD = DQ : QE = … = 2 : 1</div>
        <div style={{ marginTop: 8, opacity: rd(3) }}>AP, BQ, CR, DS, ET, FU enclose a small hexagon. Its area is what fraction of ABCDEF?</div>
      </Card>
      <Chips x={PX - 30} y={620} cols={5} w={170} pad="8px 14px" size={48} start={() => 0} dim={(i) => (i < 3 ? rd(5) : rd(6))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const aroundAt = w(0, 'so on');
  const lg = [w(0, 'c p'), w(0, 'd q')];
  const sh = [w(0, 'p d'), w(0, 'q e')];
  const goal = ease(f, w(0, 'in that'), 14);
  const sideO = (j: number, short: boolean) => (j < 2 ? ease(f, short ? sh[j] : lg[j], 10) : ease(f, aroundAt + 12 * (j - 2) + (short ? 6 : 0), 10));
  return (
    <>
      <Stage>
        <Fig m={m} st={() => ({ o: 0.35 })} smallFill={0.35}>
          <Pts m={m} />
          {[0, 1, 2, 3, 4, 5].map((j) => (
            <SideSplit key={j} m={m} k={(j + 2) % 6} oL={sideO(j, false)} oS={sideO(j, true)} />
          ))}
        </Fig>
      </Stage>
      <Eq y={100} start={lg[0]} tex={T`${cl('#f59f0a', 'CP')}:${cl('#3c83f6', 'PD')}=2:1`} />
      <Eq y={200} start={lg[1]} tex={T`${cl('#f59f0a', 'DQ')}:${cl('#3c83f6', 'QE')}=2:1`} />
      <Text x={PX} y={310} w={880} size={48} weight={800} color={C.muted} style={{ opacity: ease(f, aroundAt, 10) }}>
        then ER : RF, and so on around
      </Text>
      <Card x={PX} y={420} w={640} o={goal}>
        <Tex tex={T`\dfrac{\text{small area}}{\text{big area}}=\;?`} size={64} />
      </Card>
      <Chips x={PX - 30} y={690} cols={5} size={48} w={170} pad="8px 14px" start={() => 0} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig m={M0}>
        <Pts m={M0} />
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <SideSplit key={k} m={M0} k={k} oL={1} oS={1} w={9} />
        ))}
      </Fig>
    </Stage>
    <Countdown scene={scene} seconds={5} x={1420} y={375} tick={TICK} />
    <Text x={PX} y={618} w={900} size={48} weight={800}>
      small area ÷ big area = ?
    </Text>
    <Chips x={PX - 30} y={690} cols={5} size={48} w={170} pad="8px 14px" start={() => 0} />
  </>
);

const Axes: React.FC<{ m: Map; o: number }> = ({ m, o }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <Ln a={m([-3.2, 0])} b={m([3.2, 0])} color={C.muted} w={3} />
      <Ln a={m([0, -2.9])} b={m([0, 2.9])} color={C.muted} w={3} />
    </g>
  );

const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const turnAt = w(0, 'turn');
  const turn = ease(f, turnAt, 60) * 60;
  const land = ease(f, w(0, 'lands'), 10);
  const ghostO = ease(f, w(0, 'first'), 8) * (1 - ease(f, at(scene, 1, 0), 10));
  const land2 = land * (1 - ease(f, at(scene, 1, 0), 10));
  const t2 = ease(f, w(1, 'equal sides'), 10);
  const ax = ease(f, w(2, 'its center'), 14);
  const side3 = ease(f, w(2, 'side three', 1), 10);
  const dA = ease(f, w(3, 'a is'), 10);
  const dC = ease(f, w(3, 'c is'), 10);
  const dD = ease(f, w(3, 'd is'), 10);
  const hC = ease(f, w(3, 'three root'), 14) * (1 - ease(f, at(scene, 4, 0), 10));
  const outRows = at(scene, 4, 0);
  const sp = ease(f, w(4, 'so p'), 10);
  return (
    <>
      <Stage>
        <Fig
          m={m}
          st={(i) => (i === 1 && land > 0 && land2 > 0 ? { w: 4 + 3 * land2, c: AMB } : { o: ax > 0 ? 0.55 : 1 })}
          under={
            <>
              {ax > 0 &&
                BIG.map((p, i) => (
                  <Poly2 key={i} pts={[m(O), m(p), m(BIG[(i + 1) % 6])]} fill={VIO} fo={i % 2 ? 0.08 : 0.03} o={ax} />
                ))}
              <Axes m={m} o={ax} />
            </>
          }
        >
          {SEGS.map((s, i) => (
            <Ln key={`g${i}`} a={m(rot(s[0], turn))} b={m(rot(s[1], turn))} color={AMB} w={6} o={ghostO * (i === 0 ? 1 : 0.55)} dash={i === 0 ? undefined : '14 12'} />
          ))}
          {SMALL.map((p, i) => (
            <Tick key={i} p={m(p)} q={m(SMALL[(i + 1) % 6])} color={C.ink} o={t2} />
          ))}
          <Pts m={m} />
          <Dot p={m(A)} color={C.ink} o={dA} />
          <Dot p={m(Cc)} color={C.ink} o={dC} />
          <Dot p={m(D)} color={C.ink} o={dD} />
          <Ln a={m(Cc)} b={m([-1.5, 0])} color={C.ink} w={4} dash="10 10" o={hC} />
          <Lbl p={m([-0.55, 1.35])} text="3√3/2" o={hC} />
          <Lbl p={[m(pt(A, B, 0.3))[0] + OUTK(0)[0] * 48, m(pt(A, B, 0.3))[1] + OUTK(0)[1] * 48]} text="3" color={AMB} o={side3} />
          {sp > 0 && <SideSplit m={m} k={2} oL={ease(f, w(4, 'c p'), 10)} oS={ease(f, w(4, 'as p d', 1), 10)} />}
        </Fig>
      </Stage>
      <Layer a={w(0, 'turn')} b={at(scene, 1, 0)}>
        <Text x={PX} y={200} w={880} size={80} weight={900} color={AMB}>turn 60°</Text>
        <Text x={PX} y={310} w={880} size={48} weight={700} color={C.muted}>each segment lands on the next</Text>
      </Layer>
      <Layer a={w(1, 'regular')} b={at(scene, 2, 0)}>
        <div style={{ position: 'absolute', left: PX, top: 200, background: C.primary, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 64, fontWeight: 900 }}>regular</div>
        <Text x={PX} y={320} w={880} size={48} weight={700} color={C.muted}>6 equal sides, 6 equal angles</Text>
      </Layer>
      <Eq y={100} start={w(2, 'side three')} out={outRows} tex={T`\text{side }3,\ \text{center }(0,0)`} />
      <Eq y={190} start={w(3, 'a is')} out={outRows} tex={T`A=(3,0)`} />
      <Eq y={290} start={w(3, 'c is')} out={outRows} tex={T`C=\left(-\dfrac32,\ \dfrac{3\sqrt3}{2}\right)`} />
      <Eq y={520} start={w(3, 'd is')} out={outRows} tex={T`D=(-3,0)`} />
      <Eq y={150} start={w(4, 'from d to c')} tex={T`D\to C:\ \dfrac32\text{ right},\ \dfrac{3\sqrt3}{2}\text{ up}`} />
      <Eq y={310} start={at(scene, 5, 0)} tex={T`\text{a third: }\dfrac12\text{ right},\ \dfrac{\sqrt3}{2}\text{ up}`} />
      <Eq y={480} start={w(5, 'minus five')} tex={T`${cl('#7b61ff', 'P')}=\left(-\dfrac52,\ \dfrac{\sqrt3}{2}\right)`} />
    </>
  );
};

const AM: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const Q0: Pt = [-2.5, 0];
  const L = ease(f, w(0, 'eleven'), 20);
  const U = ease(f, w(0, 'root three'), 16);
  const sq = ease(f, w(1, 'root'), 14);
  return (
    <>
      <Stage>
        <Fig m={m} st={(i) => (i === 0 ? { w: 8 } : { o: 0.25 })} smallFill={0.2} under={<Axes m={m} o={0.7} />}>
          <Pts m={m} o={(i) => (i === 0 ? 1 : 0.3)} />
          <Ln a={m(A)} b={m(Q0)} color={BLU} w={7} p={L} />
          <Ln a={m(Q0)} b={m(Pp)} color={AMB} w={7} p={U} />
          <RightAngle at={m(Q0)} d1={[1, 0]} d2={[0, -1]} o={L} s={16} />
          <Dot p={m(A)} color={VIO} r={12} />
          <Lbl p={m([1.7, -0.33])} text="11/2" color={BLU} o={L} />
          <Lbl p={m([-1.8, 0.38])} text="√3/2" color={AMB} o={U} />
          <Lbl p={m([0.35, 0.86])} text="√31" color={VIO} o={sq} />
        </Fig>
      </Stage>
      <Eq y={110} start={0} out={at(scene, 1, 0)} tex={T`A=(3,0),\ \ P=\left(-\dfrac52,\ \dfrac{\sqrt3}{2}\right)`} />
      <Eq y={330} start={w(0, 'eleven')} out={at(scene, 1, 0)} color={BLU} tex={T`\text{across: }3-\left(-\dfrac52\right)=\dfrac{11}{2}`} />
      <Eq y={510} start={w(0, 'root three')} out={at(scene, 1, 0)} color={AMB} tex={T`\text{up: }\dfrac{\sqrt3}{2}-0=\dfrac{\sqrt3}{2}`} />
      <Eq y={100} start={at(scene, 1, 0)} tex={T`\left(\dfrac{11}{2}\right)^2+\left(\dfrac{\sqrt3}{2}\right)^2`} />
      <Eq y={300} start={w(1, 'one hundred')} tex={T`=\dfrac{121}{4}+\dfrac{3}{4}`} />
      <Eq y={450} start={w(1, 'is thirty', 0, 3)} tex={T`=\dfrac{124}{4}=31`} />
      <Eq y={600} start={w(1, 'root')} tex={T`${cl('#7b61ff', 'AP')}=\sqrt{31}`} />
    </>
  );
};

const Cross: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const hlU = ease(f, w(0, 'f to u'), 12);
  const hlQ = ease(f, w(0, 'b to q'), 12);
  const walkAt = w(1, 'walk');
  const trav = 0.3 * ease(f, walkAt, 40);
  const cur = pt(A, Pp, trav);
  const o6 = ease(f, w(5, 'so t'), 12);
  const o8 = ease(f, w(7, 'so t'), 12);
  const toBQ = at(scene, 6, 0);
  const fuOut = toBQ;
  const col = (i: number): Partial<SegStyle> =>
    i === 0 ? { w: 8 } : i === 5 ? { c: BLU, w: 4 + 3 * hlU, o: 0.2 + 0.8 * hlU } : i === 1 ? { c: AMB, w: 4 + 3 * hlQ, o: 0.2 + 0.8 * hlQ } : { o: 0.15 };
  const ring = (p: Pt, o: number, at0: number) => <circle cx={m(p)[0]} cy={m(p)[1]} r={26} fill="none" stroke={C.ink} strokeWidth={5} opacity={o * (1 - ease(f, at0 + 40, 20))} />;
  return (
    <>
      <Stage>
        <Fig m={m} st={col} smallFill={0.2} under={<Axes m={m} o={0.5} />}>
          <Pts m={m} o={(i) => (i === 0 || i === 1 || i === 5 ? 1 : 0.25)} col={(i) => (i === 5 ? BLU : i === 1 ? AMB : VIO)} />
          {trav > 0 && f < at(scene, 5, 0) && (
            <>
              <Dot p={m(cur)} color={C.ink} r={12} />
              <Lbl p={[m(cur)[0] + 8, m(cur)[1] + 52]} text="t" o={1} />
            </>
          )}
          <Dot p={m(X1)} color={C.ink} r={13} o={o6} />
          {ring(X1, o6, w(5, 'so t'))}
          <Dot p={m(X2)} color={C.ink} r={13} o={o8} />
          {ring(X2, o8, w(7, 'so t'))}
        </Fig>
      </Stage>
      <Eq y={128} start={w(1, 'then x', 1)} out={fuOut} tex={T`x=3-\dfrac{11t}{2}`} />
      <Eq y={110} x={PX + 410} start={w(2, "that's")} out={fuOut} tex={T`\text{height}=\dfrac{\sqrt3\,t}{2}`} />
      <Eq y={280} start={w(3, 'height')} out={fuOut} tex={T`${cl('#3c83f6', '\\text{FU:}')}\ \text{height}=\sqrt3\cdot\dfrac{3(1-2x)}{4}`} />
      <Eq y={452} start={w(4, 'minus')} out={w(5, 'put in')} tex={T`F:\ -\dfrac{3\sqrt3}{2}`} />
      <Eq y={452} x={PX + 440} start={w(4, 'and three')} out={w(5, 'put in')} tex={T`U:\ \dfrac{3\sqrt3}{2}`} />
      <Eq y={430} start={w(5, 'put in')} out={fuOut} tex={T`1-2x=11t-5`} />
      <Eq y={520} start={w(5, 'match the')} out={fuOut} tex={T`\dfrac t2=\dfrac{3(11t-5)}{4}`} />
      <Eq y={690} start={w(5, 'two t')} out={fuOut} tex={T`2t=33t-15`} />
      <Eq y={690} x={PX + 430} start={w(5, 'so t')} out={fuOut} tex={T`31t=15`} />
      <Eq y={661} x={PX + 700} start={w(5, 't is fifteen', 2)} out={fuOut} tex={T`t=\dfrac{15}{31}`} color={C.green} />
      <Eq y={116} start={w(6, 'height')} out={at(scene, 8, 0)} tex={T`${cl('#f59f0a', '\\text{BQ:}')}\ \text{height}=\sqrt3\cdot\dfrac{5x+3}{7}`} />
      <Eq y={280} start={w(6, 'times')} out={at(scene, 7, 0)} tex={T`B:\ x=\dfrac32\ \text{gives}\ \dfrac{3\sqrt3}{2}`} />
      <Eq y={450} start={w(6, 'plus')} out={at(scene, 7, 0)} tex={T`Q:\ x=-2\ \text{gives}\ -\sqrt3`} />
      <Eq y={266} start={w(7, 'match')} tex={T`5x+3=18-\dfrac{55t}{2}`} />
      <Eq y={402} start={w(7, 'match', 0, 14)} tex={T`\dfrac{7t}{2}=18-\dfrac{55t}{2}`} />
      <Eq y={574} start={w(7, 'seven t')} tex={T`7t=36-55t`} />
      <Eq y={574} x={PX + 430} start={w(7, 'so t')} tex={T`62t=36`} />
      <Eq y={545} x={PX + 700} start={w(7, 'eighteen')} tex={T`t=\dfrac{18}{31}`} color={C.green} />
    </>
  );
};

const Ratio: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const z = ease(f, 0, 24);
  const m = view(lerp(520, 440, z), lerp(480, 484, z), lerp(107, 126, z));
  const t1 = pt(A, Pp, 15 / 31);
  const t2 = pt(A, Pp, 18 / 31);
  const ticks = ease(f, w(0, 'crossings'), 14);
  const ticks2 = ease(f, w(0, 'crossings', 0, 10), 14);
  const piece = ease(f, w(0, 'three over'), 14);
  const a = m(A);
  const pm = m(Pp);
  const sqO = ease(f, w(2, 'shrink'), 14);
  const showB = ease(f, w(3, 'choice b', 1), 6);
  return (
    <>
      <Stage>
        <Fig m={m} letters={0} st={(i) => (i === 0 ? { w: 7 } : i === 5 || i === 1 ? { o: 0.7, c: i === 5 ? BLU : AMB, w: 4 } : { o: 0.2 })} smallFill={0.35}>
          <Ln a={m(t1)} b={m(t2)} color={C.primary} w={14} o={piece} />
          <Dot p={a} color={VIO} r={12} />
          <Dot p={pm} color={VIO} r={12} />
          <Lbl p={[a[0] + 6, a[1] + 56]} text="A" />
          <Lbl p={[pm[0] - 40, pm[1] - 34]} text="P" color={VIO} />
          {ticks > 0 && (
            <>
              <Dot p={m(t1)} color={C.ink} r={9} o={ticks} />
              <Dot p={m(t2)} color={C.ink} r={9} o={ticks2} />
              <Lbl p={[m(t1)[0] + 90, m(t1)[1] - 40]} text="15/31" o={ticks} />
              <Lbl p={[m(t2)[0] - 90, m(t2)[1] - 58]} text="18/31" o={ticks2} />
            </>
          )}
        </Fig>
      </Stage>
      <Eq y={90} size={56} start={w(0, 'three over')} out={at(scene, 2, 0)} tex={T`\dfrac{18}{31}-\dfrac{15}{31}=\dfrac{3}{31}`} />
      <Eq y={275} size={56} start={w(1, 'times')} out={at(scene, 2, 0)} tex={T`\dfrac{3}{31}\cdot\sqrt{31}=\dfrac{3}{\sqrt{31}}`} />
      <Eq y={442} size={56} start={w(1, 'the big side')} out={at(scene, 3, 0)} tex={T`\dfrac{3/\sqrt{31}}{3}`} />
      <Eq y={464} x={PX + 230} size={56} start={w(1, 'ratio is one', 2)} out={at(scene, 3, 0)} tex={T`=\dfrac{1}{\sqrt{31}}`} />
      <svg style={{ position: 'absolute', left: PX, top: 590, width: 200, height: 160, opacity: sqO * (1 - ease(f, at(scene, 3, 0), 10)) }} viewBox="0 0 200 160">
        <rect x={0} y={90} width={50} height={50} fill={VIO} fillOpacity={0.2} stroke={VIO} strokeWidth={5} />
        <rect x={80} y={50} width={100} height={100} fill={VIO} fillOpacity={0.2} stroke={VIO} strokeWidth={5} />
      </svg>
      <Eq y={745} start={w(2, 'the area')} out={at(scene, 3, 0)} tex={T`\text{lengths }\times k\Rightarrow\text{area }\times k^2`} />
      <Eq y={140} start={at(scene, 3, 0)} size={64} tex={T`\left(\dfrac{1}{\sqrt{31}}\right)^2`} />
      <Eq y={165} x={PX + 330} start={w(3, 'squared is', 1)} size={64} tex={T`=\dfrac{1}{31}`} />
      <Chips x={PX - 30} y={430} cols={5} size={48} w={170} pad="8px 14px" start={() => w(3, 'squared')} hl={[undefined, showB > 0.5 ? 1 : undefined]} />
      <Mk x={PX + 205} y={340} ok start={w(3, 'choice b', 1)} size={64} />
      <Chime start={w(3, 'choice b', 1, 8)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const len = Math.hypot(5.5, H / 3);
  const u: Pt = [5.5 / len, -(H / 3) / len]; // direction S-side to P-side reversed: from P toward A
  const e = 0.25;
  const ext = (p: Pt, s: number): Pt => [p[0] + u[0] * s, p[1] + u[1] * s];
  const q1 = ext(A, e);
  const q2 = ext(Pp, -e);
  const q3 = ext(D, -e);
  const q4 = ext(Sp, e);
  const n: Pt = [-u[1], u[0]];
  const gap = (3 * S3) / Math.sqrt(31);
  const g1: Pt = [(-n[0] * gap) / 2, (-n[1] * gap) / 2];
  const g2: Pt = [(n[0] * gap) / 2, (n[1] * gap) / 2];
  const hlA = ease(f, w(0, "a's"), 10);
  const hlD = ease(f, w(0, "d's"), 10);
  const turn = ease(f, w(1, 'half'), 90) * 180;
  const ghostO = ease(f, w(1, 'spin'), 8) * (1 - ease(f, w(1, 'parallel'), 12));
  const par = ease(f, w(1, 'parallel'), 10);
  const strip = ease(f, w(2, 'two opposite'), 16) * (1 - ease(f, at(scene, 4, 0), 10));
  const gapO = ease(f, w(2, 'the gap'), 12);
  const h = ease(f, w(3, 'from b'), 30);
  const h2 = ease(f, w(3, 'two triangle'), 12);
  const para = ease(f, w(4, 'parallelogram'), 16);
  const cornerO = ease(f, w(4, 'a p d s'), 10);
  const diag = ease(f, w(5, 'cut'), 14);
  const ph = ease(f, w(5, 'p sits'), 14);
  const flash = 1 + 0.7 * Math.sin(ease(f, w(6, 'the big'), 24) * Math.PI);
  const xb = 1.46;
  const gap2 = ease(f, w(7, 'the gap'), 12); // the gap comes back for "base AP times the gap"
  const hOut = 1 - 0.65 * ease(f, at(scene, 7, 0), 12);
  const last = at(scene, 9, 0);
  return (
    <>
      <Stage>
        <Fig
          m={m}
          st={(i) => (i === 0 ? { w: 4 + 4 * hlA, o: 0.25 + 0.75 * hlA } : i === 3 ? { w: 4 + 4 * hlD, o: 0.25 + 0.75 * hlD } : { o: 0.18 })}
          smallW={3}
          smallFill={0.3}
          under={
            <>
              <Poly2 pts={[q1, q2, q3, q4].map(m)} fill={VIO} fo={0.12} o={strip} />
              <Poly2 pts={[A, Pp, D, Sp].map(m)} fill={VIO} fo={0.18} stroke={VIO} w={4} o={para} />
            </>
          }
        >
          <Pts m={m} o={(i) => (i === 0 || i === 3 ? 1 : 0.3)} />
          {strip > 0 && (
            <>
              <Ln a={m(q1)} b={m(q2)} color={VIO} w={3} dash="12 10" o={strip} />
              <Ln a={m(q3)} b={m(q4)} color={VIO} w={3} dash="12 10" o={strip} />
              <Ln a={m(X1)} b={m(X2)} color={C.primary} w={10} o={gapO} />
              <Ln a={m(rot(X1, 180))} b={m(rot(X2, 180))} color={C.primary} w={10} o={gapO} />
              <Ln a={m(g1)} b={m(g2)} color={C.ink} w={5} o={gapO} />
              <Dot p={m(g1)} color={C.ink} r={7} o={gapO} />
              <Dot p={m(g2)} color={C.ink} r={7} o={gapO} />
            </>
          )}
          <Ln a={m(g1)} b={m(g2)} color={C.ink} w={5} o={gap2} />
          <Lbl p={m([0.9, -0.29])} text="gap" color={C.ink} o={Math.max(gapO * (1 - ease(f, at(scene, 4, 0), 10)), gap2)} />
          <Ln a={m(rot(A, turn))} b={m(rot(Pp, turn))} color={AMB} w={9} o={ghostO} />
          <ParMark p={m(Pp)} q={m(A)} color={C.ink} o={par} t={0.22} />
          <ParMark p={m(D)} q={m(Sp)} color={C.ink} o={par} t={0.22} />
          <ParMark p={m(Pp)} q={m(A)} color={C.ink} o={par} t={0.34} />
          <ParMark p={m(D)} q={m(Sp)} color={C.ink} o={par} t={0.34} />
          <g opacity={h * hOut}>
            <Ln a={m([xb, -H])} b={m([xb, H])} color={AMB} w={6} p={h} />
            <Ln a={m([xb - 0.12, 0])} b={m([xb + 0.12, 0])} color={AMB} w={5} o={h2} />
            <Lbl p={m([0.8, 1.55])} text="3√3/2" color={AMB} o={h2} />
            <Lbl p={m([0.8, -1.55])} text="3√3/2" color={AMB} o={h2} />
          </g>
          <Ln a={m(A)} b={m(D)} color={C.ink} w={5} p={diag} />
          <Lbl p={m([-0.82, 0])} text="6" color={C.ink} o={diag} />
          <Ln a={m(Pp)} b={m([-2.5, 0])} color={C.ink} w={4} dash="8 8" o={ph} />
          <Ln a={m(Sp)} b={m([2.5, 0])} color={C.ink} w={4} dash="8 8" o={ph} />
          <Lbl p={m([-1.95, 0.36])} text="√3/2" color={C.ink} o={ph} />
          <Lbl p={m([1.98, -0.36])} text="√3/2" color={C.ink} o={ph} />
          <Dot p={m(D)} color={VIO} r={11} o={cornerO} />
          <Dot p={m(A)} color={VIO} r={11} o={cornerO} />
        </Fig>
      </Stage>
      <Layer a={w(1, 'half')} b={at(scene, 3, 0)}>
        <Text x={PX} y={200} w={880} size={64} weight={900} color={VIO}>half turn ⇒ parallel</Text>
      </Layer>
      <Layer a={w(2, 'the gap')} b={at(scene, 3, 0)}>
        <Text x={PX} y={320} w={880} size={56} weight={800}>gap = small hexagon's height</Text>
      </Layer>
      <Eq y={260} start={w(3, 'two triangle')} out={at(scene, 4, 0)} tex={T`\dfrac{3\sqrt3}{2}+\dfrac{3\sqrt3}{2}`} />
      <Eq y={110} start={w(3, 'three root')} out={last} tex={T`${cl('#f59f0a', '\\text{big height}')}=3\sqrt3`} />
      <Eq y={280} start={w(6, 'one over')} out={at(scene, 8, 0)} tex={T`\dfrac12\cdot6\cdot\dfrac{\sqrt3}{2}`} />
      <Eq y={308} x={PX + 320} start={w(6, 'together')} out={at(scene, 8, 0)} tex={T`\times2=3\sqrt3`} />
      <Text x={PX} y={450} w={880} size={56} weight={900} color={AMB} style={{ opacity: ease(f, w(6, 'the big'), 10) * (1 - ease(f, at(scene, 8, 0), 10)), transform: `scale(${flash})`, transformOrigin: 'left center' }}>
        the big height!
      </Text>
      <Eq y={560} start={w(7, 'root thirty')} out={at(scene, 8, 0)} tex={T`\sqrt{31}\times\text{gap}=3\sqrt3`} />
      <Eq y={280} start={w(8, 'divided')} out={last} tex={T`\text{gap}=\dfrac{\text{big height}}{\sqrt{31}}`} />
      <Eq y={460} start={w(8, 'square')} size={64} out={last} tex={T`\left(\dfrac{1}{\sqrt{31}}\right)^2`} />
      <Eq y={489} x={PX + 330} start={w(8, 'it one over', 1)} size={64} out={last} tex={T`=\dfrac{1}{31}`} color={C.green} />
      <Layer a={0} b={last}>
        <Mk x={PX + 560} y={515} ok start={w(8, 'same answer')} size={64} />
      </Layer>
      <Chime start={w(8, 'same answer', 1, 10)} />
      <Layer a={last}>
        <div style={{ position: 'absolute', left: PX, top: 300, width: 860, background: C.card, border: `6px solid ${C.primary}`, borderRadius: 28, padding: '32px 40px', fontSize: 56, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 10px 30px rgba(30,40,80,0.1)' }}>
          <span style={{ color: C.primary }}>Tip: </span>
          parallel opposite lines → measure the gap
        </div>
      </Layer>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const s = (i: number) => at(scene, i, 0);
  const e = (i: number) => s(i + 1) - 2;
  const sw = f >= w(1, 'longer');
  // per card: [a, b] = CP : PD, the number of equal pieces, chip cue, ratio cue
  const st = [
    { a: sw ? 2 : 1, b: sw ? 1 : 2, ok: sw, chip: w(0, 'one over'), ratio: w(0, 'the ratio') },
    null,
    { a: 1, b: 1, ok: false, chip: w(2, 'one over'), ratio: w(2, 'if every') },
    { a: 3, b: 1, ok: false, chip: w(3, 'one over'), ratio: w(3, 'three to one') },
    { a: 1, b: 3, ok: false, chip: w(4, 'nine over'), ratio: w(4, 'one to three') },
  ];
  const cur = f >= s(4) ? 4 : f >= s(3) ? 3 : f >= s(2) ? 2 : 0;
  const c = st[cur]!;
  const n = c.a + c.b;
  const pf = c.a / n;
  const x0 = 1010;
  const x1 = 1780;
  const bx = (t: number) => lerp(x0, x1, t);
  const yb = 350;
  const letters = ['D', '', 'C', 'A', 'E'];
  const vals = [T`\dfrac{1}{7}`, '', T`\dfrac{1}{13}`, T`\dfrac{1}{57}`, T`\dfrac{9}{49}`];
  const cardTop = 100;
  const pF = pt(Cc, D, pf);
  const segs = BIG.map((v, k): Sg => [v, pt(BIG[(k + 2) % 6], BIG[(k + 3) % 6], pf)]); // corner k to the point on side k+2, cut at this ratio
  const cs = f >= s(4) ? s(4) : f >= s(3) ? s(3) : f >= s(2) ? s(2) : s(0);
  const ratioO = ease(f, c.ratio, 10);
  const barO = ease(f, c.ratio, 12);
  const chipO = ease(f, c.chip, 10);
  return (
    <>
      <Stage>
        <Fig m={m} segs={segs} small={cross(segs)} st={() => ({ o: 0.45 })} smallFill={0.3}>
          <Ln a={m(Cc)} b={m(D)} color={C.ink} w={9} />
          <Dot p={m(pF)} color={VIO} r={13} />
          <Lbl p={[m(pF)[0] + OUTK(2)[0] * 52, m(pF)[1] + OUTK(2)[1] * 52]} text="P" color={VIO} />
        </Fig>
        {/* the straight bar C to D, redrawn */}
        <g opacity={barO}>
          <Ln a={[x0, yb]} b={[bx(pf), yb]} color={AMB} w={16} />
          <Ln a={[bx(pf), yb]} b={[x1, yb]} color={BLU} w={16} />
          {Array.from({ length: n + 1 }, (_, j) => (
            <Ln key={j} a={[bx(j / n), yb - 22]} b={[bx(j / n), yb + 22]} color={C.ink} w={5} />
          ))}
          <Dot p={[bx(pf), yb]} color={VIO} r={15} />
          <Lbl p={[bx(pf), yb - 62]} text="P" color={VIO} />
          <Lbl p={[x0, yb + 70]} text="C" />
          <Lbl p={[x1, yb + 70]} text="D" />
          <Lbl p={[(x0 + bx(pf)) / 2, yb + 64]} text={String(c.a)} color={AMB} />
          <Lbl p={[(bx(pf) + x1) / 2, yb + 64]} text={String(c.b)} color={BLU} />
        </g>
      </Stage>
      {[0, 2, 3, 4].map((i) => {
        const a = i === 0 ? s(0) : s(i);
        const b = i === 0 ? e(1) : i === 4 ? undefined : e(i);
        return (
          <Layer key={i} a={a} b={b}>
            <div style={{ position: 'absolute', left: PX - 20, top: cardTop, width: 900, height: 600, border: `6px solid ${C.red}`, borderRadius: 32, background: 'transparent' }} />
            <div style={{ position: 'absolute', left: PX, top: cardTop + 20, display: 'flex', alignItems: 'center', gap: 24, opacity: chipO }}>
              <div style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '8px 32px', fontSize: 48, fontWeight: 900 }}>{letters[i]}</div>
              <Tex tex={vals[i]} size={56} />
            </div>
          </Layer>
        );
      })}
      <Layer a={cs}>
        <Eq y={cardTop + 380} x={PX + 30} start={c.ratio} tex={T`CP:PD=${c.a}:${c.b}`} color={c.ok ? C.green : C.ink} />
        <Mk x={PX + 570} y={cardTop + 388} ok={c.ok} start={c.ratio + 6} size={64} />
      </Layer>
      <Text x={PX + 30} y={cardTop + 490} w={820} size={48} weight={900} color={C.red} style={{ opacity: ratioO * (sw && cur === 0 ? 0 : 1) }}>
        {cur === 0 ? 'P is closer to C: backwards' : cur === 2 ? 'a midpoint, not 2 : 1' : cur === 3 ? 'four pieces, not three' : 'four pieces, and backwards'}
      </Text>
      <Text x={PX + 30} y={cardTop + 490} w={820} size={48} weight={900} color={C.green} style={{ opacity: sw && cur === 0 ? ratioO : 0 }}>
        CP is the longer piece
      </Text>
    </>
  );
};

const VF: React.FC<{ m: Map; st?: (i: number) => Partial<SegStyle>; smallFill?: number; children?: React.ReactNode; under?: React.ReactNode }> = ({ m, st, smallFill = 0.2, children, under }) => (
  <Fig m={m} segs={VSEGS} small={VSMALL} st={st} smallFill={smallFill} under={under}>
    <Pts m={m} />
    {children}
  </Fig>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const old = 1 - ease(f, w(0, 'now join'), 16);
  const starts = [w(1, 'a goes'), w(1, 'b goes'), w(1, 'and so'), w(1, 'and so', 0, 16), w(1, 'and so', 0, 32), w(1, 'and so', 0, 48)];
  const shade = ease(f, w(1, 'inner one'), 14);
  return (
    <>
      <Stage>
        <Fig m={m} segs={VSEGS} small={VSMALL} smallFill={0.2 * shade} st={(i) => ({ p: ease(f, starts[i], 18), w: 5 })} under={<Poly2 pts={SMALL.map(m)} fill={C.primary} fo={0.35 * old} stroke={C.primary} w={3} o={old} />}>
          {SEGS.map((sg, i) => (
            <Ln key={`o${i}`} a={m(sg[0])} b={m(sg[1])} color={VIO} w={4} o={old} />
          ))}
          <Pts m={m} />
        </Fig>
      </Stage>
      <Card x={PX} y={130} w={880} o={ease(f, w(0, 'now join'), 10)}>
        Join each corner to the point on the <span style={{ color: VIO, fontWeight: 900 }}>NEXT</span> side.
      </Card>
      <Card x={PX} y={340} w={880} o={ease(f, w(1, 'a goes'), 10)}>
        <span style={{ color: VIO }}>A → U, B → P, C → Q, …</span>
      </Card>
      <Card x={PX} y={500} w={700} o={ease(f, w(1, 'what fraction'), 10)}>
        <Tex tex={T`\dfrac{\text{small area}}{\text{big area}}=\;?`} size={64} />
      </Card>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <VF m={M0} />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1420} y={400} tick={TICK} />
    <Text x={PX} y={700} w={900} size={48} weight={800}>
      inner area ÷ big area = ?
    </Text>
  </>
);

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const Rp2 = Rp;
  const foot: Pt = [-0.5, 0];
  const hi = ease(f, w(0, 'strip'), 12);
  const par = ease(f, w(0, 'parallel'), 10);
  const tri = ease(f, w(1, 'seven over'), 14);
  const triOut = 1 - ease(f, at(scene, 3, 0), 10);
  const para = ease(f, w(3, 'parallelogram'), 16);
  const hts = ease(f, w(3, 'three root'), 14);
  const rows = at(scene, 3, 0);
  const gl = (9 * S3) / 38; // half the gap, 9√3/(2√19), times the unit normal (3√3/2, 7/2)/√19
  const gapO = ease(f, w(4, 'big height'), 14);
  return (
    <>
      <Stage>
        <VF
          m={m}
          smallFill={0.15}
          st={(i) => (i === 0 || i === 3 ? { w: 7, o: 1 } : { o: 0.18 + 0.05 * (1 - hi) })}
          under={<Poly2 pts={[A, Up, D, Rp2].map(m)} fill={VIO} fo={0.18} stroke={VIO} w={4} o={para} />}
        >
          <ParMark p={m(A)} q={m(Up)} color={C.ink} o={par} t={0.3} />
          <ParMark p={m(A)} q={m(Up)} color={C.ink} o={par} t={0.42} />
          <ParMark p={m(D)} q={m(Rp2)} color={C.ink} o={par} t={0.3} />
          <ParMark p={m(D)} q={m(Rp2)} color={C.ink} o={par} t={0.42} />
          <Ln a={m(A)} b={m(foot)} color={BLU} w={7} p={tri} />
          <Ln a={m(foot)} b={m(Up)} color={AMB} w={7} p={tri} />
          <RightAngle at={m(foot)} d1={[1, 0]} d2={[0, -1]} o={tri * triOut} />
          <Lbl p={m([1.25, -0.3])} text="7/2" color={BLU} o={tri * triOut} />
          <Lbl p={m([-1.45, 1.3])} text="3√3/2" color={AMB} o={ease(f, w(1, 'three root'), 12) * triOut} />
          <Lbl p={m([0.36, 1.36])} text="√19" color={VIO} o={ease(f, w(2, 'root'), 12)} />
          <Ln a={m(A)} b={m(D)} color={C.ink} w={5} p={para} />
          <Lbl p={m([1.4, -0.3])} text="6" color={C.ink} o={para} />
          <Ln a={m(Up)} b={m(foot)} color={C.ink} w={4} dash="8 8" o={hts} />
          <Ln a={m([-gl * H, -gl * 3.5])} b={m([gl * H, gl * 3.5])} color={C.primary} w={7} o={gapO} />
          <Lbl p={m([-0.12, -0.95])} text="gap" color={C.primary} o={gapO} />
          <Ln a={m(Rp2)} b={m([0.5, 0])} color={C.ink} w={4} dash="8 8" o={hts} />
        </VF>
      </Stage>
      <Eq y={110} start={at(scene, 1, 0)} out={at(scene, 2, 0)} tex={T`A=(3,0),\ \ U=\left(-\dfrac12,\ \dfrac{3\sqrt3}{2}\right)`} />
      <Eq y={330} start={w(1, 'seven')} out={at(scene, 2, 0)} color={BLU} tex={T`\text{across: }3-\left(-\dfrac12\right)=\dfrac72`} />
      <Eq y={510} start={w(1, 'three root')} out={at(scene, 2, 0)} color={AMB} tex={T`\text{up: }\dfrac{3\sqrt3}{2}`} />
      <Layer a={w(0, 'parallel')} b={at(scene, 1, 0)}>
        <Text x={PX} y={200} w={880} size={64} weight={900} color={VIO}>half turn ⇒ parallel</Text>
      </Layer>
      <Eq y={100} start={at(scene, 2, 0)} out={rows} tex={T`\left(\dfrac72\right)^2+\left(\dfrac{3\sqrt3}{2}\right)^2`} />
      <Eq y={310} start={w(2, 'forty')} out={rows} tex={T`=\dfrac{49}{4}+\dfrac{27}{4}`} />
      <Eq y={460} start={w(2, 'is nineteen')} out={rows} tex={T`=\dfrac{76}{4}=19`} />
      <Eq y={610} start={w(2, 'root')} out={rows} tex={T`${cl('#7b61ff', 'AU')}=\sqrt{19}`} />
      <Eq y={100} start={w(3, 'one over')} tex={T`\text{half: }\dfrac12\cdot6\cdot\dfrac{3\sqrt3}{2}`} />
      <Eq y={270} start={w(4, 'nine')} tex={T`9\sqrt3`} />
      <Eq y={270} x={PX + 145} start={w(4, 'three times')} tex={T`=3\times3\sqrt3`} />
      <Eq y={370} start={w(4, 'big height')} tex={T`\sqrt{19}\times\text{gap}=3\times\text{big height}`} />
      <Eq y={470} start={w(5, 'gap')} tex={T`\text{gap}=\dfrac{3}{\sqrt{19}}\times\text{big height}`} />
      <Eq y={630} start={w(5, 'square')} tex={T`\left(\dfrac{3}{\sqrt{19}}\right)^2`} color={C.green} />
      <Eq y={655} x={PX + 290} start={w(5, 'nine over')} tex={T`=\dfrac{9}{19}`} color={C.green} />
      <Chime start={w(5, 'nine over', 0, 36)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const t = ease(f, w(0, 'symmetry'), 14);
  const c1 = ease(f, w(1, 'side'), 14);
  const c2 = ease(f, w(1, 'gap'), 14);
  const sq = ease(f, w(1, 'square'), 14);
  const card = (o: number, y: number, tex: string) => (
    <div style={{ position: 'absolute', left: PX, top: y, background: C.card, borderRadius: 24, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 24}px)` }}>
      <Tex tex={tex} size={56} />
    </div>
  );
  return (
    <>
      <Stage>
        <Fig m={m} smallFill={0.35} st={() => ({ o: 0.4 })}>
          <Pts m={m} />
          {SMALL.map((p, i) => (
            <Tick key={i} p={m(p)} q={m(SMALL[(i + 1) % 6])} color={C.ink} o={t} />
          ))}
        </Fig>
      </Stage>
      <Text x={PX} y={130} w={880} size={64} weight={900} color={C.primary} style={{ opacity: t }}>symmetry ⇒ regular</Text>
      {card(c1, 250, T`\text{side: }\dfrac{1}{\sqrt{31}}`)}
      {card(c2, 450, T`\text{gap: }\dfrac{1}{\sqrt{31}}`)}
      {card(sq, 650, T`\text{square: }\dfrac{1}{31}`)}
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-setup': Setup,
  'sol1-am': AM,
  'sol1-cross': Cross,
  'sol1-ratio': Ratio,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the figure, no numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Six', 'Straight', <span key="c" style={{ color: C.red }}>Cuts</span>]}>
    <svg viewBox="0 0 660 660" style={{ width: '100%', height: '100%' }}>
      <Fig m={view(330, 330, 86)} smallFill={0.6} smallW={4} fs={46} st={() => ({ w: 6 })} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
