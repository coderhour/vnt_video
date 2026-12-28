import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-28-two-incenters-legs-15-20';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const GRN_D = '#0a9e68';
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const ORG = '#e8590c';
const INK = '#333333';
const F = (f: number, a: number, d = 12) => ease(f, a, d);
const vis = (f: number, s: number, e?: number, fi = 12, fo = 10) => F(f, s, fi) * (e === undefined ? 1 : 1 - F(f, e, fo));
const pulse = (f: number, s: number, d = 28) => {
  const t = (f - s) / d;
  return t <= 0 || t >= 1 ? 0 : Math.sin(Math.PI * t);
};
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mid = (a: Pt, b: Pt): Pt => lerp(a, b, 0.5);

// ---------------------------------------------------------------- word timing (words.json)
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (phrase: string) => phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i; throws when the phrase is not there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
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
const pf = (s: Scene) => (i: number, phrase: string, skip = 0, off = 0, nth = 0) => wf(s, i, phrase, skip, off, nth);

// ---------------------------------------------------------------- geometry (32 px per unit; the variant is the same pixels at 32/3 px per unit)
const A: Pt = [100, 700];
const B: Pt = [900, 700];
const Cc: Pt = [388, 316];
const Dd: Pt = [388, 700];
const I1: Pt = [292, 604];
const I2: Pt = [516, 572];
const R1 = 96;
const R2 = 128;
const IBIG: Pt = [420, 540];
const RBIG = 160;
const T1a: Pt = [292, 700]; // small circle on DA
const T1c: Pt = [388, 604]; // small circle on DC
const T2b: Pt = [516, 700]; // big circle on DB
const T2c: Pt = [388, 572]; // big circle on DC
const H1: Pt = [215.2, 546.4]; // small circle on AC
const SQ1: Pt[] = [Dd, T1a, I1, T1c];
const SQ2: Pt[] = [Dd, T2b, I2, T2c];
const RA_C: [Pt, Pt] = [[-0.6, 0.8], [0.8, 0.6]];
const S2 = 0.7071;
const CW = 3; // circle stroke: the real circles miss each other by 2.3 px, keep them thin

// ---------------------------------------------------------------- figure pieces
const Seg: React.FC<{ a: Pt; b: Pt; color?: string; start?: number; end?: number; w?: number; dash?: string; o?: number; dur?: number }> = ({ a, b, color = INK, start = -50, end, w = 8, dash, o = 1, dur = 14 }) => {
  const f = useCurrentFrame();
  const p = F(f, start, dur);
  const vo = o * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (p <= 0 || vo <= 0) return null;
  const q = lerp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={vo} />;
};

const Dot: React.FC<{ p: Pt; start?: number; end?: number; color?: string; r?: number }> = ({ p, start = -50, end, color = INK, r = 9 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (s <= 0.01) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * s} fill={color} stroke="#fff" strokeWidth={3} />;
};

const Circ: React.FC<{ c: Pt; r: number; color: string; w?: number; start?: number; end?: number; fa?: number; glow?: number; dash?: string }> = ({ c, r, color, w = CW, start = -50, end, fa = 0, glow = 0, dash }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      {fa > 0 && <circle cx={c[0]} cy={c[1]} r={r} fill={color} fillOpacity={fa} />}
      {glow > 0 && <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={AMB} strokeWidth={w + 12} opacity={glow * 0.55} />}
      <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={color} strokeWidth={w + glow * 4} strokeDasharray={dash} />
    </g>
  );
};

const Poly: React.FC<{ pts: Pt[]; color: string; a?: number; start?: number; end?: number; stroke?: string; sw?: number }> = ({ pts, color, a = 0.18, start = -50, end, stroke, sw = 5 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} fillOpacity={a * o} stroke={stroke ?? 'none'} strokeWidth={sw} strokeOpacity={o} strokeLinejoin="round" />;
};

/** Right-angle mark at p; d1, d2 = screen unit directions of the two legs. */
const RA: React.FC<{ p: Pt; d1: Pt; d2: Pt; s?: number; start?: number; end?: number; color?: string; w?: number; glow?: number }> = ({ p, d1, d2, s = 26, start = -50, end, color = INK, w = 5, glow = 0 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 10, 8);
  if (o <= 0) return null;
  const k = s * (1 + glow * 0.5);
  const d = `M ${p[0] + d1[0] * k} ${p[1] + d1[1] * k} L ${p[0] + (d1[0] + d2[0]) * k} ${p[1] + (d1[1] + d2[1]) * k} L ${p[0] + d2[0] * k} ${p[1] + d2[1] * k}`;
  return <path d={d} fill="none" stroke={glow > 0 ? AMB : color} strokeWidth={w + glow * 3} strokeLinejoin="miter" opacity={o} />;
};

/** Label with a white pill, centred on p + o. */
const Lb: React.FC<{ p: Pt; text: string; o?: Pt; start?: number; end?: number; color?: string; size?: number; glow?: number }> = ({ p, text, o: off = [0, 0], start = -50, end, color = INK, size = 52, glow = 0 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 10, 8);
  if (o <= 0) return null;
  const x = p[0] + off[0];
  const y = p[1] + off[1];
  const w = Math.max(size * 1.0, text.length * size * 0.52 + 30);
  return (
    <g opacity={o}>
      <rect x={x - w / 2} y={y - size * 0.68} width={w} height={size * 1.36} rx={size * 0.4} fill="rgba(255,255,255,0.94)" stroke={glow > 0 ? AMB : 'none'} strokeWidth={glow > 0 ? 6 : 0} />
      <text x={x} y={y} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

/** Arc around c, angles in degrees, y up. */
const Arc: React.FC<{ c: Pt; r: number; a0: number; a1: number; color: string; start?: number; end?: number; w?: number }> = ({ c, r, a0, a1, color, start = -50, end, w = 7 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  const pts = Array.from({ length: 25 }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / 24) * Math.PI) / 180;
    return [c[0] + r * Math.cos(a), c[1] - r * Math.sin(a)];
  });
  return <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; start: number; end?: number; w?: number }> = ({ a, b, color, start, end, w = 9 }) => {
  const f = useCurrentFrame();
  const p = F(f, start, 16);
  const vo = end === undefined ? 1 : 1 - F(f, end, 8);
  if (p <= 0 || vo <= 0) return null;
  const q = lerp(a, b, p);
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = 26;
  const hp = [q, [q[0] - h * Math.cos(ang - 0.45), q[1] - h * Math.sin(ang - 0.45)], [q[0] - h * Math.cos(ang + 0.45), q[1] - h * Math.sin(ang + 0.45)]];
  return (
    <g opacity={vo}>
      <line x1={a[0]} y1={a[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={hp.map((x) => x.join(',')).join(' ')} fill={color} />
    </g>
  );
};

/** n short tick marks across the middle of a segment (equal-length marks). */
const Tick: React.FC<{ a: Pt; b: Pt; n: number; color: string; start: number; end?: number }> = ({ a, b, n, color, start, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 8);
  if (o <= 0) return null;
  const m = mid(a, b);
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: Pt = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const v: Pt = [-u[1], u[0]];
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c: Pt = [m[0] + u[0] * (i - (n - 1) / 2) * 14, m[1] + u[1] * (i - (n - 1) / 2) * 14];
        return <line key={i} x1={c[0] - v[0] * 14} y1={c[1] - v[1] * 14} x2={c[0] + v[0] * 14} y2={c[1] + v[1] * 14} />;
      })}
    </g>
  );
};

// ---------------------------------------------------------------- the shared figure
const Base: React.FC<{ rd?: number; labels?: boolean; dLabel?: boolean; glowTri?: number; glowCD?: number; glowRC?: number; glowRD?: number; lw?: number }> = ({ rd, labels = true, dLabel = true, glowTri = 0, glowCD = 0, glowRC = 0, glowRD = 0, lw = 6 }) => {
  const tri = [A, B, Cc].map((p) => p.join(',')).join(' ');
  return (
    <>
      {glowTri > 0 && <polygon points={tri} fill="none" stroke={AMB} strokeWidth={lw + 16} strokeLinejoin="round" opacity={glowTri * 0.55} />}
      <polygon points={tri} fill="none" stroke={INK} strokeWidth={lw} strokeLinejoin="round" />
      {glowCD > 0 && <line x1={Cc[0]} y1={Cc[1]} x2={Dd[0]} y2={Dd[1]} stroke={AMB} strokeWidth={lw + 16} strokeLinecap="round" opacity={glowCD * 0.55} />}
      <line x1={Cc[0]} y1={Cc[1]} x2={Dd[0]} y2={Dd[1]} stroke={INK} strokeWidth={lw - 1} strokeLinecap="round" />
      <RA p={Cc} d1={RA_C[0]} d2={RA_C[1]} glow={glowRC} />
      {rd !== undefined && <RA p={Dd} d1={[-1, 0]} d2={[0, -1]} start={rd} glow={glowRD} />}
      {rd !== undefined && <RA p={Dd} d1={[1, 0]} d2={[0, -1]} start={rd} glow={glowRD} />}
      {labels && (
        <>
          <Lb p={[65, 715]} text="A" />
          <Lb p={[930, 715]} text="B" />
          <Lb p={[388, 280]} text="C" />
          {dLabel && <Lb p={[388, 752]} text="D" />}
        </>
      )}
    </>
  );
};

const Tags: React.FC<{ a?: string; b?: string; ga?: number; gb?: number; start?: number; end?: number }> = ({ a = '15', b = '20', ga = 0, gb = 0, start = -50, end }) => (
  <>
    <Lb p={[195, 475]} text={a} color={GRN_D} glow={ga} start={start} end={end} />
    <Lb p={[690, 475]} text={b} color={VIO} glow={gb} start={start} end={end} />
  </>
);

const Circles: React.FC<{ g1?: number; g2?: number; fa1?: number; fa2?: number; start?: number; end?: number }> = ({ g1 = 0, g2 = 0, fa1 = 0, fa2 = 0, start = -50, end }) => (
  <>
    <Circ c={I1} r={R1} color={GRN} glow={g1} fa={fa1} start={start} end={end} />
    <Circ c={I2} r={R2} color={VIO} glow={g2} fa={fa2} start={start} end={end} />
  </>
);

/** Centre dots, the dashed (or bold) line between them and its "?". */
const Gap: React.FC<{ glow?: number; q?: boolean; bold?: boolean; ds?: number; ls?: number }> = ({ glow = 0, q = true, bold = false, ds = -50, ls = ds }) => (
  <>
    {glow > 0 && <line x1={I1[0]} y1={I1[1]} x2={I2[0]} y2={I2[1]} stroke={AMB} strokeWidth={22} strokeLinecap="round" opacity={glow * 0.6} />}
    <Seg a={I1} b={I2} color={INK} w={bold ? 10 : 5} dash={bold ? undefined : '14 10'} start={ls} />
    <Dot p={I1} start={ds} />
    <Dot p={I2} start={ds} />
    {q && <Lb p={mid(I1, I2)} text="?" o={[0, -50]} size={64} color={RED} start={ls} glow={glow} />}
  </>
);

// ---------------------------------------------------------------- right-panel pieces
const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; box?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, end, size = 50, color = C.ink, weight = 800, w = 880, box, style, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', fontSize: size, fontWeight: weight, color, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, ...(box && { background: '#fff', borderRadius: 24, padding: '16px 30px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)' }), ...style }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; box?: boolean; edge?: string }> = ({ x, y, start, end, tex, size = 56, color = C.ink, box, edge }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, ...(box && { background: '#fff', borderRadius: 22, padding: '8px 28px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', border: edge ? `6px solid ${edge}` : undefined }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A table cell centred on x. */
const Cell: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; w?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, w = 190, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 12, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, textAlign: 'center', fontSize: 58, fontWeight: 900, color, opacity: o, whiteSpace: 'nowrap', transform: `translateY(${(1 - F(f, start, 12)) * 16}px)` }}>
      {children}
    </div>
  );
};

const Head: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 12, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, background: RED, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------------------------------------------------------------- question card + choices
const Mark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px' }}>
      {children}
    </span>
  );
};
const QCard: React.FC<{ start?: number; marks?: number[] }> = ({ start = 0, marks = [] }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, undefined, 14);
  if (o <= 0) return null;
  const M = (i: number, children: React.ReactNode) => <Mark on={marks[i] ?? 1e9}>{children}</Mark>;
  const T = (s: string) => <Tex tex={s} size={48} />;
  return (
    <div style={{ position: 'absolute', left: 980, top: 110, width: 900, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '24px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.09)', opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)` }}>
      {M(0, <>In right triangle {T('ABC')}, {T('\\angle C = 90^\\circ')},</>)}{' '}
      {M(1, <>{T('AC = 15')} and {T('BC = 20')}.</>)}{' '}
      {M(2, <>Point {T('D')} is on {T('\\overline{AB}')} with {T('\\overline{CD} \\perp \\overline{AB}')}.</>)}{' '}
      {M(3, <>{T('I_1')} and {T('I_2')} are the incenters of triangles {T('ACD')} and {T('BCD')}. What is {T('I_1I_2')}?</>)}
    </div>
  );
};

const CHOICES = ['1', '7', '5\\sqrt{2}', '7\\sqrt{2}', '12'];
const Chs: React.FC<{ x: number; y: number; start?: number; hi?: number[]; tick?: number; size?: number }> = ({ x, y, start = 0, hi = [], tick, size = 48 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, undefined, 14);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10, whiteSpace: 'nowrap', opacity: o }}>
      {CHOICES.map((c, i) => {
        const h = F(f, hi[i] ?? 1e9, 10);
        const k = i === 2 && tick !== undefined ? pop(f, tick) : 0;
        const bg = k > 0 ? C.green : h > 0 ? C.primarySoft : '#fff';
        return (
          <div key={i} style={{ background: bg, color: k > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 14px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `4px solid ${h > 0 || k > 0 ? GRN : 'transparent'}`, display: 'flex', alignItems: 'center', transform: `scale(${1 + 0.06 * h * (1 - F(f, (hi[i] ?? 1e9) + 12, 14)) + 0.08 * k})` }}>
            <span style={{ color: k > 0 ? '#fff' : C.muted, fontSize: size * 0.75, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
            {k > 0 && <span style={{ marginLeft: 10 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = pf(scene);
  return (
    <>
      <Stage>
        <Base />
        <Tags />
        <Circles g1={pulse(f, P(0, 'touch'), 36)} g2={pulse(f, P(0, 'touch', 0, 6), 36)} />
      </Stage>
      <Tx x={1000} y={200} start={P(0, 'two circles')} size={64} w={860}>Two circles inside a right triangle.</Tx>
      <Tx x={1000} y={400} start={P(0, 'touch')} size={72} box w={400} color={RED}>Touch?</Tx>
      <Tx x={1000} y={540} start={P(0, 'or just miss')} size={72} box w={560} color={VIO}>or just miss?</Tx>
      <Tx x={1000} y={700} start={P(0, 'guess now')} size={72} w={600} color={GRN_D}>Guess now!</Tx>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = pf(scene);
  const gRC = pulse(f, P(1, 'right angle'), 40);
  return (
    <>
      <Stage>
        <Base rd={P(3, 'right angle')} glowTri={pulse(f, P(1, 'triangle'), 40)} glowRC={gRC} glowCD={pulse(f, P(3, 'altitude'), 40)} glowRD={pulse(f, P(3, 'right angle'), 36)} />
        <Tags ga={pulse(f, P(2, 'fifteen'), 36)} gb={pulse(f, P(2, 'twenty'), 36)} />
        <Circles />
        <Gap ds={P(4, 'incenters')} ls={P(4, 'incenters', 0, 14)} glow={pulse(f, P(4, 'incenters', 0, 14), 40)} />
      </Stage>
      <QCard start={-12} marks={[P(1, 'right angle'), P(2, 'side'), P(3, 'c d'), P(4, 'incenters')]} />
      <Chs x={990} y={640} start={-12} hi={[P(5, 'choice a'), P(5, 'choice b'), P(5, 'choice c'), P(6, 'choice d'), P(6, 'choice e')]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = pf(scene);
  const g = pulse(f, P(0, 'circle'), 40);
  return (
    <>
      <Stage>
        <Poly pts={[A, Cc, Dd]} color={GRN} a={0.2} start={P(1, 'each')} />
        <Poly pts={[B, Cc, Dd]} color={VIO} a={0.18} start={P(1, 'each', 0, 14)} />
        <Base rd={-30} />
        <Tags />
        <Circles g1={g + pulse(f, P(1, 'small'), 36)} g2={pulse(f, P(1, 'those circles'), 36)} />
        <Dot p={T1a} start={P(0, 'touches')} color={GRN_D} r={11} />
        <Dot p={T1c} start={P(0, 'all')} color={GRN_D} r={11} />
        <Dot p={H1} start={P(0, 'three')} color={GRN_D} r={11} />
        <Seg a={I1} b={[292, 762]} color={GRN_D} w={4} dash="8 8" start={P(0, 'incenter')} />
        <Dot p={I1} start={P(0, 'incenter')} />
        <Lb p={[225, 795]} text="incenter" size={48} color={GRN_D} start={P(0, 'incenter')} />
        <Gap ds={P(1, 'gap')} ls={P(1, 'gap')} glow={pulse(f, P(1, 'gap'), 40)} />
      </Stage>
      <QCard start={-30} marks={[-30, -30, -30, -30]} />
      <Chs x={990} y={640} start={-30} />
      <Tx x={990} y={533} start={P(1, 'gap')} size={50} w={560} box>distance = <span style={{ color: RED }}>?</span></Tx>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Poly pts={[A, Cc, Dd]} color={GRN} a={0.2} />
      <Poly pts={[B, Cc, Dd]} color={VIO} a={0.18} />
      <Base rd={-30} />
      <Tags />
      <Circles />
      <Gap />
    </Stage>
    <Tx x={1000} y={95} start={-30} size={48} w={860} weight={700}>Legs 15 and 20. How far apart are the two incenters?</Tx>
    <Chs x={990} y={738} start={-30} />
    <Countdown scene={scene} seconds={5} x={1430} y={480} tick={TICK} />
  </>
);

// ---- solution 1
const Sides: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = pf(scene);
  return (
    <>
      <Stage>
        <Poly pts={[A, B, Cc]} color={AMB} a={0.2} start={P(2, 'half')} />
        <Base rd={-30} glowCD={pulse(f, P(3, 'c d'), 36)} />
        <Tags />
        <Lb p={[500, 795]} text="25" color={INK} start={P(1, 'twenty-five', 0, 0, 1)} />
        <Lb p={[445, 510]} text="12" color={RED} start={P(3, 'twelve')} />
        <Lb p={[244, 762]} text="9" color={GRN_D} start={P(4, 'nine')} />
        <Lb p={[644, 762]} text="16" color={VIO} start={P(4, 'sixteen')} />
      </Stage>
      <Eq x={1000} y={105} start={P(1, 'six hundred')} tex={'15^2 + 20^2 = 625'} />
      <Eq x={1530} y={105} start={P(1, 'twenty-five', 0, 0, 1)} tex={'625 = 25^2'} />
      <Eq x={1000} y={195} start={P(2, 'one hundred fifty')} tex={'\\dfrac12 \\cdot 15 \\cdot 20 = 150'} />
      <Eq x={1000} y={360} start={P(3, 'twenty-five')} tex={'\\dfrac12 \\cdot 25 \\cdot CD = 150'} />
      <Eq x={1000} y={525} start={P(3, 'twelve')} tex={'CD = 12'} box edge={RED} />
      <Eq x={1000} y={653} start={P(4, 'eighty-one')} tex={'15^2 - 12^2 = 81'} />
      <Eq x={1000} y={743} start={P(4, 'nine')} tex={'81 = 9^2'} />
      <Eq x={1400} y={743} start={P(4, 'sixteen')} tex={'25 - 9 = 16'} />
    </>
  );
};

const Radius: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = pf(scene);
  const l8 = P(8, 'same');
  const three = P(7, 'three');
  const four = P(8, 'four');
  return (
    <>
      <Stage>
        <Poly pts={SQ1} color={GRN} a={0.28} stroke={GRN_D} start={P(3, 'square')} />
        <Poly pts={SQ2} color={VIO} a={0.24} stroke={VIO} start={four} />
        <Base rd={P(0, 'both')} glowRD={pulse(f, P(0, 'both'), 34)} />
        <Tags />
        <Circ c={I1} r={R1} color={GRN} glow={pulse(f, P(1, 'small circle', 0, 0), 36)} />
        <Circ c={I2} r={R2} color={VIO} end={P(1, 'small')} />
        <Circ c={I2} r={R2} color={VIO} start={l8} />
        {/* L1: the sides it touches */}
        <Seg a={Dd} b={A} color={GRN} w={11} start={P(1, 'd a')} end={P(2, 'a')} />
        <Seg a={Dd} b={Cc} color={GRN} w={11} start={P(1, 'd c')} end={P(2, 'a')} />
        <Dot p={T1a} start={P(1, 'd a', 0, 14)} color={GRN_D} r={11} />
        <Dot p={T1c} start={P(1, 'd c', 0, 14)} color={GRN_D} r={11} />
        {/* L2: radii and right angles */}
        <Seg a={I1} b={T1a} color={GRN_D} w={8} start={P(2, 'radius')} />
        <Seg a={I1} b={T1c} color={GRN_D} w={8} start={P(2, 'radius', 0, 10)} />
        <RA p={T1a} d1={[1, 0]} d2={[0, -1]} s={22} start={P(2, 'right angle')} />
        <RA p={T1c} d1={[-1, 0]} d2={[0, 1]} s={22} start={P(2, 'right angle', 0, 8)} />
        {/* L4: the leftovers on DA and DC, and the radius r */}
        <Seg a={A} b={T1a} color={AMB} w={13} start={P(4, 'nine')} end={l8} />
        <Seg a={T1c} b={Cc} color={ORG} w={13} start={P(4, 'twelve')} end={l8} />
        <Lb p={[210, 765]} text="9 − r" size={48} color={ORG} start={P(4, 'nine')} end={l8} />
        <Lb p={[490, 500]} text="12 − r" size={48} color={ORG} start={P(4, 'twelve')} end={l8} />
        <Lb p={[255, 655]} text="r" color={GRN_D} start={P(4, 'radius')} end={three} />
        <Lb p={[340, 576]} text="r" color={GRN_D} start={P(4, 'radius', 0, 20)} end={three} />
        <Lb p={[255, 655]} text="3" color={GRN_D} start={three} />
        <Lb p={[340, 576]} text="3" color={GRN_D} start={three} />
        {/* L5: equal tangent pieces */}
        <Dot p={H1} start={P(5, 'both')} end={l8} color={GRN_D} r={11} />
        <Tick a={A} b={T1a} n={1} color={INK} start={P(5, 'both')} end={l8} />
        <Tick a={A} b={H1} n={1} color={INK} start={P(5, 'both', 0, 10)} end={l8} />
        <Tick a={Cc} b={T1c} n={2} color={INK} start={P(5, 'same')} end={l8} />
        <Tick a={Cc} b={H1} n={2} color={INK} start={P(5, 'same', 0, 10)} end={l8} />
        {/* L6: both leftovers on the hypotenuse AC */}
        <Seg a={A} b={H1} color={AMB} w={13} start={P(6, 'leftovers')} end={l8} />
        <Seg a={H1} b={Cc} color={ORG} w={13} start={P(6, 'leftovers', 0, 12)} end={l8} />
        {/* L8: the big circle */}
        <Seg a={I2} b={T2b} color={VIO} w={8} start={P(8, 'radius')} />
        <Seg a={I2} b={T2c} color={VIO} w={8} start={P(8, 'radius', 0, 8)} />
        <RA p={T2b} d1={[-1, 0]} d2={[0, -1]} s={22} start={P(8, 'radius')} />
        <RA p={T2c} d1={[1, 0]} d2={[0, 1]} s={22} start={P(8, 'radius', 0, 8)} />
        <Lb p={[552, 640]} text="4" color={VIO} start={four} />
        <Lb p={[452, 608]} text="4" color={VIO} start={four} />
      </Stage>
      <Tx x={1000} y={110} start={P(0, 'both')} end={l8} size={48} box w={860} style={{ whiteSpace: 'nowrap' }}>right angle at <span style={{ color: RED }}>D</span> (in both)</Tx>
      <Tx x={1000} y={220} start={P(2, 'radius')} end={l8} size={48} box w={860} style={{ whiteSpace: 'nowrap' }}>radius ⟂ side at the touching point</Tx>
      <Tx x={1000} y={330} start={P(3, 'square')} end={l8} size={48} box w={860} style={{ whiteSpace: 'nowrap' }}><span style={{ color: GRN_D }}>r × r</span> square at D</Tx>
      <Eq x={1000} y={450} start={P(6, 'two')} end={l8} tex={'15 = 9 + 12 - 2r'} />
      <Eq x={1000} y={540} start={P(7, 'six')} end={l8} tex={'2r = 6'} />
      <Eq x={1000} y={630} start={three} end={l8} tex={'r = 3'} box edge={GRN_D} color={GRN_D} />
      <Eq x={1000} y={110} start={l8 + 6} tex={'r = 3'} box edge={GRN_D} color={GRN_D} />
      <Eq x={1000} y={260} start={P(8, 'eight')} tex={'16 + 12 - 20 = 8'} />
      <Eq x={1000} y={350} start={P(8, 'so')} tex={'2r = 8'} />
      <Eq x={1000} y={440} start={four} tex={'r = 4'} box edge={VIO} color={VIO} />
    </>
  );
};

const Dist: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = pf(scene);
  const done = lineEnd(scene, 6);
  const drawn = P(4, 'draw');
  return (
    <>
      <Stage>
        <Poly pts={SQ1} color={GRN} a={0.1} stroke={GRN_D} sw={3} />
        <Poly pts={SQ2} color={VIO} a={0.1} stroke={VIO} sw={3} />
        <Base dLabel={false} rd={-30} />
        <Circles />
        <Gap q={false} bold={f >= drawn} />
        <Dot p={Dd} r={14} start={P(0, 'home')} />
        <Lb p={[388, 770]} text="D = home base" size={48} start={P(0, 'home')} end={P(1, 'the', 0, 10)} />
        {/* L1-L2: across */}
        <Lb p={[388, 800]} text="D" start={P(1, 'the', 0, 14)} />
        <Seg a={[292, 745]} b={I1} color={GRN_D} w={4} dash="6 8" start={P(1, 'three')} o={0.6} />
        <Seg a={[516, 745]} b={I2} color={VIO} w={4} dash="6 8" start={P(1, 'four')} o={0.6} />
        <Arrow a={[388, 745]} b={[292, 745]} color={GRN_D} start={P(1, 'three')} />
        <Arrow a={[388, 745]} b={[516, 745]} color={VIO} start={P(1, 'four')} />
        <Lb p={[255, 800]} text="3 left" size={48} color={GRN_D} start={P(1, 'left')} />
        <Lb p={[530, 800]} text="4 right" size={48} color={VIO} start={P(1, 'right')} />
        {/* L3: heights and the gap of 1 */}
        <Seg a={I1} b={T1a} color={GRN_D} w={8} start={P(3, 'three')} />
        <Seg a={I2} b={T2b} color={VIO} w={8} start={P(3, 'four')} />
        <Lb p={[262, 652]} text="3" color={GRN_D} start={P(3, 'three')} />
        <Lb p={[486, 656]} text="4" color={VIO} start={P(3, 'four')} />
        <Seg a={[516, 572]} b={[548, 572]} color={INK} w={4} dash="6 6" start={P(3, 'gap')} />
        <Seg a={[516, 604]} b={[548, 604]} color={INK} w={4} dash="6 6" start={P(3, 'gap')} />
        <Seg a={[548, 572]} b={[548, 604]} color={INK} w={9} start={P(3, 'gap', 0, 8)} end={drawn} />
        <Lb p={[592, 588]} text="1" size={56} start={P(3, 'gap of one', 2)} />
        {/* L4: the right triangle */}
        <Seg a={I1} b={[516, 604]} color={INK} w={9} start={drawn} />
        <Seg a={[516, 604]} b={I2} color={INK} w={9} start={drawn + 12} />
        <RA p={[516, 604]} d1={[-1, 0]} d2={[0, -1]} s={22} start={drawn + 22} />
        <Lb p={[404, 652]} text="7" size={56} start={P(4, 'seven')} />
        <Lb p={[592, 588]} text="1" size={56} start={P(4, 'one')} />
        <Lb p={mid(I1, I2)} text="5√2" size={52} color={RED} o={[-40, -62]} start={P(6, 'five root')} />
      </Stage>
      <Eq x={1000} y={110} start={P(2, 'seven')} tex={'3 + 4 = 7'} />
      <Eq x={1000} y={200} start={P(3, 'gap of one', 2)} tex={'4 - 3 = 1'} />
      <Eq x={1000} y={300} start={P(5, 'forty-nine')} tex={'7^2 = 49'} />
      <Eq x={1000} y={390} start={P(5, 'fifty')} tex={'49 + 1 = 50'} />
      <Eq x={1000} y={480} start={P(5, 'root')} tex={'\\sqrt{50}'} />
      <Eq x={1300} y={480} start={P(6, 'twenty-five')} tex={'50 = 25 \\times 2'} />
      <Eq x={1000} y={580} start={P(6, 'five root')} tex={'\\sqrt{25}\\cdot\\sqrt{2} = 5\\sqrt{2}'} size={62} box edge={C.green} color={C.green} />
      <Chs x={990} y={738} tick={done} />
      <Chime at={done} />
    </>
  );
};

// ---- solution 2
/** A 3-4-5 triangle whose sides each turn into "x root two". */
const SideCard: React.FC<{ start: number; swap: number; swap5: number; end: number }> = ({ start, swap, swap5, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  const P0: Pt = [1060, 700];
  const P1: Pt = [1360, 700];
  const P2: Pt = [1060, 475];
  const lab = (p: Pt, a: string, b: string, c: string, s = F(f, swap, 14)) => (
    <>
      <text x={p[0]} y={p[1]} fill={c} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central" opacity={1 - s}>{a}</text>
      <text x={p[0]} y={p[1]} fill={c} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central" opacity={s}>{b}</text>
    </>
  );
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o }}>
      <polygon points={[P0, P1, P2].map((p) => p.join(',')).join(' ')} fill={AMB} fillOpacity={0.2} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={`M ${P0[0] + 24} ${P0[1]} L ${P0[0] + 24} ${P0[1] - 24} L ${P0[0]} ${P0[1] - 24}`} fill="none" stroke={INK} strokeWidth={5} />
      {lab([P0[0] - 62, 588], '3', '3√2', GRN_D)}
      {lab([1210, 662], '4', '4√2', VIO)}
      {/* never "5" beside 3√2 and 4√2: it is "?" until the answer is spoken */}
      {f < swap5 ? lab([1330, 560], '5', '?', RED) : lab([1330, 560], '?', '5√2', RED, F(f, swap5, 14))}
    </svg>
  );
};

const Slick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = pf(scene);
  const done = lineEnd(scene, 7);
  const tipAt = P(8, 'when');
  const tableOut = P(5, 'a right', 0, -10); // the radii stay readable for 2 s and more
  const wholeOut = P(4, 'now');
  const sq2 = P(7, 'times');
  return (
    <>
      <Stage>
        <Poly pts={[A, Cc, Dd]} color={GRN} a={0.16} start={P(2, 'each')} />
        <Poly pts={[B, Cc, Dd]} color={VIO} a={0.14} start={P(2, 'each', 0, 10)} />
        <Poly pts={SQ1} color={GRN} a={0.28} stroke={GRN_D} start={P(4, 'each')} />
        <Poly pts={SQ2} color={VIO} a={0.24} stroke={VIO} start={P(4, 'each', 0, 10)} />
        <Poly pts={[Dd, I1, I2]} color={AMB} a={0.3} start={P(7, 'distance')} />
        <Base rd={-30} />
        <Tags end={P(1, 'fifteen')} />
        <Circ c={IBIG} r={RBIG} color={INK} dash="14 10" start={P(0, 'circle')} end={wholeOut} />
        <Circles start={P(2, 'each')} />
        <Gap q={false} bold={f >= P(7, 'distance')} ds={P(4, 'each')} ls={P(7, "it's")} />
        {/* L2: the shared angles */}
        <Arc c={A} r={70} a0={0} a1={53.13} color={GRN_D} w={9} start={P(2, 'shares')} />
        <Arc c={A} r={90} a0={0} a1={53.13} color={INK} w={9} start={P(2, 'shares', 0, 10)} />
        <Arc c={B} r={70} a0={143.13} a1={180} color={VIO} w={9} start={P(2, 'big')} />
        <Arc c={B} r={90} a0={143.13} a1={180} color={INK} w={9} start={P(2, 'big', 0, 10)} />
        {/* L4: diagonals and 45 degree marks */}
        <Seg a={Dd} b={I1} color={GRN_D} w={10} start={P(4, 'diagonal')} />
        <Seg a={Dd} b={I2} color={VIO} w={10} start={P(4, 'diagonal', 0, 10)} />
        <Arc c={Dd} r={62} a0={135} a1={90} color={GRN_D} start={P(4, 'forty-five')} end={P(5, 'a right')} />
        <Arc c={Dd} r={62} a0={90} a1={45} color={VIO} start={P(4, 'forty-five', 0, 12)} end={P(5, 'a right')} />
        <Lb p={[319, 534]} text="45°" size={48} color={GRN_D} start={P(4, 'forty-five')} end={P(5, 'a right')} />
        <Lb p={[457, 534]} text="45°" size={48} color={VIO} start={P(4, 'forty-five', 0, 12)} end={P(5, 'a right')} />
        {/* L5: the right angle between them */}
        <Arc c={Dd} r={95} a0={135} a1={45} color={AMB} start={P(5, 'forty-five', 0, 0, 1)} end={P(5, 'a right')} w={9} />
        <RA p={Dd} d1={[-S2, -S2]} d2={[S2, -S2]} s={46} color={AMB} w={8} start={P(5, 'a right')} />
        {/* L6: the diagonal lengths */}
        <Lb p={lerp(Dd, I1, 0.58)} text="3√2" size={48} color={GRN_D} o={[-50, 20]} start={P(6, 'root', 0, 0, 0)} />
        <Lb p={lerp(Dd, I2, 0.58)} text="4√2" size={48} color={VIO} o={[56, 22]} start={P(6, 'root', 0, 0, 1)} />
        <Lb p={mid(I1, I2)} text="5√2" size={52} color={RED} o={[-40, -62]} start={P(7, 'five root')} end={tipAt} />
      </Stage>
      {/* L1 */}
      <Eq x={1000} y={110} start={P(1, 'ten')} end={tipAt} tex={'15 + 20 - 25 = 10'} />
      <Eq x={1600} y={110} start={P(1, 'is five')} end={tipAt} tex={'r = 5'} box edge={INK} />
      {/* L3: hypotenuse over radius */}
      <Cell x={1330} y={280} start={P(3, 'fifteen')} end={tableOut} color={GRN_D}>15</Cell>
      <Cell x={1530} y={280} start={P(3, 'twenty')} end={tableOut} color={VIO}>20</Cell>
      <Cell x={1730} y={280} start={P(3, 'twenty-five')} end={tableOut}>25</Cell>
      <Tx x={1000} y={292} start={P(3, 'hypotenuses')} end={tableOut} size={48} w={290} weight={700}>hypotenuse</Tx>
      <Cell x={1530} y={365} start={P(3, 'a fifth')} end={tableOut} color={AMB} w={260}>↓ ÷ 5</Cell>
      <Tx x={1000} y={452} start={P(3, 'each radius')} end={tableOut} size={48} w={290} weight={700}>radius</Tx>
      <Cell x={1330} y={440} start={P(3, 'three')} end={tableOut} color={GRN_D}>3</Cell>
      <Cell x={1530} y={440} start={P(3, 'four')} end={tableOut} color={VIO}>4</Cell>
      <Cell x={1730} y={440} start={P(3, 'and five')} end={tableOut}>5</Cell>
      {/* L5-L7 */}
      <Eq x={1000} y={230} start={P(5, 'a right')} end={tipAt} tex={'45^\\circ + 45^\\circ = 90^\\circ'} />
      <SideCard start={P(7, "it's")} swap={sq2} swap5={P(7, 'five root')} end={tipAt} />
      <Eq x={1000} y={330} start={P(7, 'five root')} end={tipAt} tex={'I_1I_2 = 5\\sqrt{2}'} size={62} box edge={C.green} color={C.green} />
      <Tx x={1000} y={150} start={tipAt} size={54} box w={860}>An altitude to the hypotenuse makes <span style={{ color: GRN_D }}>two smaller copies</span>: this shortcut works.</Tx>
      <Chs x={990} y={738} tick={done} />
      <Chime at={done} />
    </>
  );
};

// ---- traps
const Zoom: React.FC<{ cx: number; cy: number; r: number; start: number }> = ({ cx, cy, r, start }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, undefined, 14);
  if (o <= 0) return null;
  const K = 20;
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o }}>
      <defs>
        <clipPath id="zoomclip"><circle cx={cx} cy={cy} r={r} /></clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill="#fff" />
      <g clipPath="url(#zoomclip)">
        <g transform={`translate(${cx} ${cy}) scale(${K}) translate(-388 -590)`}>
          <line x1={388} y1={560} x2={388} y2={620} stroke={INK} strokeWidth={6 / K} />
          <circle cx={I1[0]} cy={I1[1]} r={R1} fill="none" stroke={GRN} strokeWidth={7 / K} />
          <circle cx={I2[0]} cy={I2[1]} r={R2} fill="none" stroke={VIO} strokeWidth={7 / K} />
        </g>
      </g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={RED} strokeWidth={8} />
      <circle cx={388} cy={590} r={14} fill="none" stroke={RED} strokeWidth={4} />
    </svg>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = pf(scene);
  const bAt = P(0, 'choice b');
  const dAt = P(1, 'choice d');
  const eAt = P(3, 'choice e');
  const tAt = P(4, 'so');
  // L2: the 3√2 diagonal swings onto the straight continuation of I2 -> D, then snaps back
  const u = F(f, P(2, 'straight line'), 46) * (1 - F(f, P(2, 'but'), 20));
  const phi = ((-135 - 90 * u) * Math.PI) / 180;
  const len = R1 * Math.SQRT2;
  const E: Pt = [Dd[0] + len * Math.cos(phi), Dd[1] + len * Math.sin(phi)];
  const swing = u > 0.001;
  const ghostEnd: Pt = [Dd[0] - len, Dd[1] + len];
  return (
    <>
      <Stage>
        <Base rd={-30} glowRD={pulse(f, P(2, 'ninety'), 34)} />
        <Circles />
        <Gap q={false} />
        {/* A: the height gap only; B: the gap across only */}
        <Seg a={[516, 604]} b={I2} color={RED} w={12} start={P(0, 'height')} end={bAt} />
        <Lb p={[580, 588]} text="1" color={RED} size={56} start={P(0, 'one')} end={bAt} />
        <Seg a={I1} b={[516, 604]} color={RED} w={12} start={P(0, 'across')} end={dAt} />
        <Lb p={[404, 652]} text="7" color={RED} size={56} start={P(0, 'seven')} end={dAt} />
        {/* D: the diagonals added */}
        {!swing && <Seg a={Dd} b={I1} color={RED} w={10} start={P(1, 'three')} end={eAt} />}
        {swing && <line x1={Dd[0]} y1={Dd[1]} x2={E[0]} y2={E[1]} stroke={RED} strokeWidth={10} strokeLinecap="round" />}
        <Seg a={Dd} b={I2} color={RED} w={10} start={P(1, 'four')} end={eAt} />
        <Lb p={lerp(Dd, E, 0.58)} text="3√2" size={48} color={RED} o={[-50 - 20 * u, 20 - 20 * u]} start={P(1, 'three')} end={eAt} />
        <Lb p={lerp(Dd, I2, 0.58)} text="4√2" size={48} color={RED} o={[56, 22]} start={P(1, 'four')} end={eAt} />
        {swing && <line x1={I2[0]} y1={I2[1]} x2={ghostEnd[0]} y2={ghostEnd[1]} stroke={RED} strokeWidth={5} strokeDasharray="12 9" opacity={u} />}
        <RA p={Dd} d1={[-S2, -S2]} d2={[S2, -S2]} s={46} color={AMB} w={8} start={P(2, 'ninety')} end={eAt} />
        {/* E: the altitude */}
        <Seg a={Cc} b={Dd} color={RED} w={11} start={P(3, 'altitude')} end={tAt} />
        <Lb p={[445, 510]} text="12" color={RED} start={P(3, 'c d')} end={tAt} />
      </Stage>
      <Head x={1000} y={120} start={P(0, 'choice a')} end={bAt}>Choice A: 1</Head>
      <Eq x={1000} y={250} start={P(0, 'one')} end={bAt} tex={'4 - 3 = 1'} />
      <Tx x={1000} y={370} start={P(0, 'height')} end={bAt} size={50} w={860}>only the <b>height</b> gap</Tx>
      <Head x={1000} y={120} start={bAt} end={dAt}>Choice B: 7</Head>
      <Eq x={1000} y={250} start={P(0, 'seven')} end={dAt} tex={'3 + 4 = 7'} />
      <Tx x={1000} y={370} start={P(0, 'across')} end={dAt} size={50} w={860}>only the gap <b>across</b></Tx>
      <Head x={1000} y={120} start={dAt} end={eAt}>Choice D: 7√2</Head>
      <Eq x={1000} y={250} start={P(1, 'three')} end={eAt} tex={'3\\sqrt{2} + 4\\sqrt{2} = 7\\sqrt{2}'} />
      <Tx x={1000} y={370} start={P(2, 'straight line')} end={eAt} size={48} w={860}>needs D on a <b>straight line</b> between the centers…</Tx>
      <Tx x={1000} y={510} start={P(2, 'but')} end={eAt} size={50} color={AMB} w={860}>…but the angle at D is <b>90°</b>, not 180°</Tx>
      <Head x={1000} y={120} start={eAt} end={tAt}>Choice E: 12</Head>
      <Eq x={1000} y={250} start={P(3, 'altitude')} end={tAt} tex={'CD = 12'} />
      <Tx x={1000} y={370} start={P(3, 'step')} end={tAt} size={50} w={860}>a step on the way, <b>not</b> the distance</Tx>
      {/* do they touch? */}
      <Tx x={1000} y={120} start={P(4, 'touch')} size={60} w={860} color={RED}>Do the circles touch?</Tx>
      <Eq x={1000} y={215} start={P(4, 'three')} tex={'\\text{touching: } 3 + 4 = 7'} box edge={AMB} />
      <Eq x={1000} y={335} start={P(5, 'more than')} tex={'\\sqrt{50} > \\sqrt{49} = 7'} />
      <Tx x={1000} y={425} start={P(5, 'they just')} size={56} w={860} color={RED}>They just miss!</Tx>
      <Zoom cx={1440} cy={670} r={150} start={P(5, 'tiny')} />
      <Tx x={1610} y={620} start={P(5, 'tiny')} size={48} w={260} weight={700}>zoom ×20</Tx>
    </>
  );
};

// ---- variant (the same figure three times as big: 45 and 60, same pixels)
const Variant: SceneComponent = ({ scene }) => {
  const P = pf(scene);
  return (
    <>
      <Stage>
        <Base rd={-30} />
        <Tags a="45" b="60" />
        <Circles />
        <Gap />
      </Stage>
      <Tx x={1000} y={200} start={P(0, 'a c')} size={60} box w={860}>AC = <span style={{ color: GRN_D }}>45</span> and BC = <span style={{ color: VIO }}>60</span></Tx>
      <Tx x={1000} y={360} start={P(1, 'what')} size={60} box w={860}>Distance = <span style={{ color: RED }}>?</span></Tx>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Base rd={-30} />
      <Tags a="45" b="60" />
      <Circles />
      <Gap />
    </Stage>
    <Tx x={1000} y={120} start={-30} size={52} box w={860}>AC = <span style={{ color: GRN_D }}>45</span>, BC = <span style={{ color: VIO }}>60</span>. Distance = <span style={{ color: RED }}>?</span></Tx>
    <Countdown scene={scene} seconds={5} x={1430} y={600} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = pf(scene);
  const done = lineEnd(scene, 3);
  const tableOut = P(4, "let's");
  const wholeOut = P(2, 'so', 0, 0, 0);
  return (
    <>
      <Stage>
        <Poly pts={SQ1} color={GRN} a={0.28} stroke={GRN_D} start={P(3, 'the')} />
        <Poly pts={SQ2} color={VIO} a={0.24} stroke={VIO} start={P(3, 'the', 0, 10)} />
        <Base rd={-30} />
        <Tags a="45" b="60" />
        <Lb p={[500, 795]} text="75" start={P(0, 'seventy-five')} />
        <Circ c={IBIG} r={RBIG} color={INK} dash="14 10" start={P(1, 'whole')} end={wholeOut} />
        <Circles start={P(3, 'the')} />
        <Gap q={false} ds={P(3, 'the')} ls={P(3, 'the')} bold={f >= P(3, 'distance')} />
        <Seg a={Dd} b={I1} color={GRN_D} w={10} start={P(3, 'diagonals')} />
        <Seg a={Dd} b={I2} color={VIO} w={10} start={P(3, 'diagonals', 0, 10)} />
        <Lb p={lerp(Dd, I1, 0.58)} text="9√2" size={48} color={GRN_D} o={[-50, 20]} start={P(3, 'nine')} />
        <Lb p={lerp(Dd, I2, 0.58)} text="12√2" size={48} color={VIO} o={[60, 22]} start={P(3, 'twelve')} />
        <RA p={Dd} d1={[-S2, -S2]} d2={[S2, -S2]} s={46} color={AMB} w={8} start={P(3, 'twelve')} />
        <Lb p={mid(I1, I2)} text="15√2" size={52} color={RED} o={[-40, -62]} start={P(3, 'fifteen')} />
      </Stage>
      <Eq x={1000} y={110} start={P(0, 'seventy-five')} tex={'45^2 + 60^2 = 75^2'} />
      <Eq x={1000} y={200} start={P(1, 'thirty')} tex={'45 + 60 - 75 = 30'} />
      <Eq x={1590} y={190} start={P(1, 'fifteen')} tex={'r = 15'} box edge={INK} />
      {/* L2: hypotenuse over radius */}
      <Cell x={1330} y={330} start={P(2, 'forty-five')} end={tableOut} color={GRN_D}>45</Cell>
      <Cell x={1530} y={330} start={P(2, 'sixty')} end={tableOut} color={VIO}>60</Cell>
      <Cell x={1730} y={330} start={P(2, 'fifteen')} end={tableOut}>75</Cell>
      <Tx x={1000} y={342} start={P(2, 'fifteen')} end={tableOut} size={48} w={290} weight={700}>hypotenuse</Tx>
      <Cell x={1530} y={415} start={P(2, 'a fifth')} end={tableOut} color={AMB} w={260}>↓ ÷ 5</Cell>
      <Tx x={1000} y={502} start={P(2, 'a fifth')} end={tableOut} size={48} w={290} weight={700}>radius</Tx>
      <Cell x={1330} y={490} start={P(2, 'nine')} end={tableOut} color={GRN_D}>9</Cell>
      <Cell x={1530} y={490} start={P(2, 'twelve')} end={tableOut} color={VIO}>12</Cell>
      <Cell x={1730} y={490} start={P(2, 'fifteen')} end={tableOut}>15</Cell>
      <Eq x={1000} y={715} start={P(3, 'fifteen')} tex={'I_1I_2 = 15\\sqrt{2}'} size={62} box edge={C.green} color={C.green} />
      <Eq x={1000} y={330} start={P(4, 'twenty-one', 0, 10)} tex={'9 + 12 = 21'} />
      <Eq x={1450} y={330} start={P(4, 'three')} tex={'12 - 9 = 3'} />
      <Eq x={1000} y={425} start={P(4, 'squares')} tex={'21^2 + 3^2 = 441 + 9'} />
      <Eq x={1000} y={520} start={P(4, 'four hundred fifty')} tex={'441 + 9 = 450'} />
      <Eq x={1000} y={615} start={P(4, 'it')} tex={'450 = 225 \\times 2'} />
      <Chime at={done} />
    </>
  );
};

// ---- recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = pf(scene);
  const l2 = P(2, 'find');
  return (
    <>
      <Stage>
        <Poly pts={SQ1} color={GRN} a={0.3} stroke={GRN_D} start={P(0, 'radius')} />
        <Poly pts={SQ2} color={VIO} a={0.26} stroke={VIO} start={P(2, 'squares')} />
        <Base rd={-30} />
        <Circ c={I1} r={R1} color={GRN} glow={pulse(f, P(0, 'inside'), 40)} />
        <Circ c={I2} r={R2} color={VIO} start={l2} />
        <Seg a={I1} b={T1a} color={GRN_D} w={8} start={P(0, 'radius')} />
        <Seg a={I1} b={T1c} color={GRN_D} w={8} start={P(0, 'radius', 0, 10)} />
        <RA p={T1a} d1={[1, 0]} d2={[0, -1]} s={22} start={P(0, 'radius')} />
        <RA p={T1c} d1={[-1, 0]} d2={[0, 1]} s={22} start={P(0, 'radius', 0, 10)} />
        <Lb p={mid(I1, T1a)} text="r" o={[-36, 4]} start={P(0, 'radius')} color={GRN_D} />
        <Lb p={mid(I1, T1c)} text="r" o={[0, -38]} start={P(0, 'radius', 0, 10)} color={GRN_D} />
        <Seg a={Dd} b={I1} color={GRN_D} w={8} start={P(2, 'squares')} end={P(2, 'rest')} />
        <Seg a={Dd} b={I2} color={VIO} w={8} start={P(2, 'squares')} end={P(2, 'rest')} />
        <Gap q={false} ds={P(2, 'rest')} ls={P(2, 'rest')} bold />
      </Stage>
      <Tx x={980} y={140} start={P(0, 'inside')} size={50} box w={860}>The incircle's center is <span style={{ color: GRN_D }}>one radius</span> from each leg.</Tx>
      <Eq x={980} y={380} start={P(1, 'add')} tex={'r = \\dfrac{\\text{leg} + \\text{leg} - \\text{hypotenuse}}{2}'} size={56} box edge={GRN_D} />
      <Tx x={980} y={640} start={l2} size={54} box w={780}>the <span style={{ color: GRN_D }}>r × r squares</span>, then <span style={{ color: VIO }}>Pythagoras</span></Tx>
      <SignOff start={P(2, 'you have')} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-sides': Sides,
  'sol1-radius': Radius,
  'sol1-dist': Dist,
  sol2: Slick,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): flat figure, both circles, the gap "?". No radii, squares, choices or answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">How Far</span>, <span key="b" style={{ color: RED }}>Apart?</span>]}>
    <svg viewBox="40 250 900 580" style={{ width: '100%', height: '100%' }}>
      <Base labels={false} lw={9} />
      <Circ c={I1} r={R1} color={GRN} w={11} />
      <Circ c={I2} r={R2} color={VIO} w={11} />
      <Gap q={false} />
      <Lb p={mid(I1, I2)} text="?" o={[0, -62]} size={96} color={RED} />
      <Lb p={[195, 435]} text="15" size={80} color={GRN_D} />
      <Lb p={[722, 445]} text="20" size={80} color={VIO} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
