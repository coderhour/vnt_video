import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-28-legs-6-8-do-circles-touch';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const GRN_D = '#0a9e68';
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const INK = '#333333';
const F = (f: number, a: number, d = 12) => ease(f, a, d);
const vis = (f: number, s: number, e?: number, fi = 12, fo = 10) => F(f, s, fi) * (e === undefined ? 1 : 1 - F(f, e, fo));
const pulse = (f: number, s: number, d = 28) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mid = (a: Pt, b: Pt): Pt => lerp(a, b, 0.5);

// ---------------------------------------------------------------- word timing (words.json)
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i; throws if it is not there. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
/** w(i, phrase, skip, off, nth): the scene's word-timing lookup. */
const mk = (s: Scene) => (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(s, i, p, skip, off, nth);

// ---------------------------------------------------------------- geometry (80 px per unit, exactly to scale)
const A: Pt = [100, 700];
const B: Pt = [900, 700];
const Cc: Pt = [388, 316];
const Dd: Pt = [388, 700];
const I1: Pt = [292, 604]; // incenter of ACD, radius 96
const I2: Pt = [516, 572]; // incenter of BCD, radius 128
const IW: Pt = [420, 540]; // incenter of ABC, radius 160 (2 units)
const R1 = 96;
const R2 = 128;
const RW = 160;
const T1a: Pt = [292, 700];
const T1c: Pt = [388, 604];
const T2b: Pt = [516, 700];
const T2c: Pt = [388, 572];
const TWab: Pt = [420, 700];
const TWac: Pt = [292, 444];
const TWbc: Pt = [516, 412];
const SQ6: Pt[] = [Dd, T1a, I1, T1c];
const SQ8: Pt[] = [Dd, T2b, I2, T2c];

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

const Circ: React.FC<{ c: Pt; r: number; color: string; w?: number; start?: number; end?: number; fa?: number; glow?: number; op?: number; dash?: string }> = ({ c, r, color, w = 8, start = -50, end, fa = 0, glow = 0, op = 1, dash }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end) * op;
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      {fa > 0 && <circle cx={c[0]} cy={c[1]} r={r} fill={color} fillOpacity={fa} />}
      {glow > 0 && <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={AMB} strokeWidth={w + 14} opacity={glow * 0.55} />}
      <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={color} strokeWidth={w + glow * 4} strokeDasharray={dash} />
    </g>
  );
};

const Poly: React.FC<{ pts: Pt[]; color: string; a?: number; start?: number; end?: number; stroke?: string; sw?: number; dash?: string }> = ({ pts, color, a = 0.18, start = -50, end, stroke, sw = 5, dash }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} fillOpacity={a * o} stroke={stroke ?? 'none'} strokeWidth={sw} strokeOpacity={o} strokeDasharray={dash} strokeLinejoin="round" />;
};

/** Right-angle mark at p; d1, d2 = unit directions of the two legs on screen. */
const RA: React.FC<{ p: Pt; d1: Pt; d2: Pt; s?: number; start?: number; end?: number; color?: string; w?: number; glow?: number }> = ({ p, d1, d2, s = 26, start = -50, end, color = INK, w = 5, glow = 0 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 10, 8);
  if (o <= 0) return null;
  const k = s * (1 + glow * 0.5);
  const d = `M ${p[0] + d1[0] * k} ${p[1] + d1[1] * k} L ${p[0] + (d1[0] + d2[0]) * k} ${p[1] + (d1[1] + d2[1]) * k} L ${p[0] + d2[0] * k} ${p[1] + d2[1] * k}`;
  return <path d={d} fill="none" stroke={glow > 0 ? AMB : color} strokeWidth={w + glow * 3} strokeLinejoin="miter" opacity={o} />;
};

/** Label with a white pill, centred at p + o. */
const Lb: React.FC<{ p: Pt; text: string; o?: Pt; start?: number; end?: number; color?: string; size?: number; glow?: number }> = ({ p, text, o = [0, 0], start = -50, end, color = INK, size = 52, glow = 0 }) => {
  const f = useCurrentFrame();
  const op = vis(f, start, end, 10, 8);
  if (op <= 0) return null;
  const x = p[0] + o[0];
  const y = p[1] + o[1];
  const w = Math.max(size * 1.0, text.length * size * 0.52 + 30);
  return (
    <g opacity={op}>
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

/** Arrow from a to b. */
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

// ---------------------------------------------------------------- the shared figure
const Base: React.FC<{ rd1?: number; rd2?: number; labels?: boolean; dLabel?: boolean; glowTri?: number; glowCD?: number; glowRC?: number; glowRD?: number; lw?: number; cdo?: number }> = ({ rd1, rd2, labels = true, dLabel = true, glowTri = 0, glowCD = 0, glowRC = 0, glowRD = 0, lw = 7, cdo = 1 }) => {
  const tri = [A, B, Cc].map((p) => p.join(',')).join(' ');
  return (
    <>
      {glowTri > 0 && <polygon points={tri} fill="none" stroke={AMB} strokeWidth={lw + 16} strokeLinejoin="round" opacity={glowTri * 0.55} />}
      <polygon points={tri} fill="none" stroke={INK} strokeWidth={lw} strokeLinejoin="round" />
      {cdo > 0 && glowCD > 0 && <line x1={Cc[0]} y1={Cc[1]} x2={Dd[0]} y2={Dd[1]} stroke={AMB} strokeWidth={lw + 16} strokeLinecap="round" opacity={glowCD * 0.55 * cdo} />}
      {cdo > 0 && <line x1={Cc[0]} y1={Cc[1]} x2={Dd[0]} y2={Dd[1]} stroke={INK} strokeWidth={lw - 1} strokeLinecap="round" opacity={cdo} />}
      <RA p={Cc} d1={[-0.6, 0.8]} d2={[0.8, 0.6]} s={26} glow={glowRC} />
      {rd1 !== undefined && <RA p={Dd} d1={[-1, 0]} d2={[0, -1]} s={26} start={rd1} glow={glowRD} />}
      {rd2 !== undefined && <RA p={Dd} d1={[1, 0]} d2={[0, -1]} s={26} start={rd2} glow={glowRD} />}
      {labels && (
        <>
          <Lb p={A} text="A" o={[-38, 18]} />
          <Lb p={B} text="B" o={[34, 18]} />
          <Lb p={Cc} text="C" o={[0, -42]} />
          {dLabel && <Lb p={Dd} text="D" o={[0, 52]} />}
        </>
      )}
    </>
  );
};

/** Tags 6 and 8 on the legs AC and BC (a, b: the numbers). */
const LegTags: React.FC<{ a?: string; b?: string; start?: number; end?: number }> = ({ a = '6', b = '8', start = -50, end }) => (
  <>
    <Lb p={mid(A, Cc)} text={a} o={[-44, -26]} color={GRN_D} start={start} end={end} />
    <Lb p={mid(B, Cc)} text={b} o={[44, -26]} color={VIO} start={start} end={end} />
  </>
);

const Circles: React.FC<{ g1?: number; g2?: number; fa1?: number; fa2?: number; end?: number; start?: number }> = ({ g1 = 0, g2 = 0, fa1 = 0, fa2 = 0, end, start }) => (
  <>
    <Circ c={I1} r={R1} color={GRN} glow={g1} fa={fa1} end={end} start={start} />
    <Circ c={I2} r={R2} color={VIO} glow={g2} fa={fa2} end={end} start={start} />
  </>
);

/** The dashed line between the two centers, its dots and (optionally) the "?". */
const Gap: React.FC<{ glow?: number; q?: boolean; bold?: boolean; start?: number }> = ({ glow = 0, q = true, bold = false, start = -50 }) => (
  <>
    {glow > 0 && <line x1={I1[0]} y1={I1[1]} x2={I2[0]} y2={I2[1]} stroke={AMB} strokeWidth={22} strokeLinecap="round" opacity={glow * 0.6} />}
    <Seg a={I1} b={I2} color={INK} w={bold ? 12 : 6} dash={bold ? undefined : '14 10'} start={start} />
    <Dot p={I1} start={start} />
    <Dot p={I2} start={start} />
    {q && <Lb p={mid(I1, I2)} text="?" o={[0, -48]} size={64} color={RED} start={start} glow={glow} />}
  </>
);

/** Ticks and a bracket right of the big circle: the height difference of the two centers. */
const GapBracket: React.FC<{ start: number; label: number; text: string }> = ({ start, label, text }) => (
  <>
    <Seg a={[516, 572]} b={[672, 572]} color={INK} w={4} dash="6 6" start={start} />
    <Seg a={[516, 604]} b={[672, 604]} color={INK} w={4} dash="6 6" start={start} />
    <Seg a={[664, 572]} b={[664, 604]} color={INK} w={9} start={start + 6} />
    <Lb p={[700, 650]} text={text} size={48} start={label} />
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

/** One equation row of KaTeX parts on one baseline; each part fades in when its frame comes (a result shows only when said). */
const EqS: React.FC<{ x: number; y: number; parts: [string, number][]; end?: number; size?: number; color?: string; box?: boolean; edge?: string }> = ({ x, y, parts, end, size = 56, color = C.ink, box, edge }) => {
  const f = useCurrentFrame();
  const o = vis(f, parts[0][1], end, 12, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, opacity: o, ...(box && { background: '#fff', borderRadius: 22, padding: '8px 28px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', border: edge ? `6px solid ${edge}` : undefined }) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: F(f, s, 8), transform: `translateY(${(1 - F(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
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

/** A plain square with its diagonal: side s, diagonal s√2. */
const DiagSquare: React.FC<{ x: number; y: number; start: number; diag: number; end?: number; sz?: number }> = ({ x, y, start, diag, end, sz = 190 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  const d = F(f, diag, 14);
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o }}>
      <rect x={x} y={y} width={sz} height={sz} fill={AMB} fillOpacity={0.16} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={`M ${x + 24} ${y + sz} L ${x + 24} ${y + sz - 24} L ${x} ${y + sz - 24}`} fill="none" stroke={INK} strokeWidth={5} />
      <text x={x + sz / 2} y={y + sz + 50} fill={INK} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">s</text>
      <line x1={x} y1={y + sz} x2={x + sz * d} y2={y + sz - sz * d} stroke={RED} strokeWidth={9} strokeLinecap="round" />
      {d > 0.5 && (
        <text x={x + sz + 20} y={y + sz / 2} fill={RED} fontFamily={NUNITO} fontWeight={900} fontSize={56} textAnchor="start" dominantBaseline="central" opacity={d}>diagonal = s√2</text>
      )}
    </svg>
  );
};

// ---------------------------------------------------------------- question card + choices
const Mark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: 700 }}>
      {children}
    </span>
  );
};
const QCard: React.FC<{ start?: number; marks?: number[]; out?: number }> = ({ start = 0, marks = [], out }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, out, 14, 18);
  if (o <= 0) return null;
  const M = (i: number, children: React.ReactNode) => <Mark on={marks[i] ?? 1e9}>{children}</Mark>;
  const T = (s: string) => <Tex tex={s} size={48} />;
  return (
    <div style={{ position: 'absolute', left: 960, top: 110, width: 920, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '24px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.36, boxShadow: '0 6px 24px rgba(30,40,80,0.09)', opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)` }}>
      {M(0, <>In right triangle {T('ABC')}, {T('\\angle C = 90^\\circ')},</>)}{' '}
      {M(1, <>{T('AC = 6')} and {T('BC = 8')}.</>)}{' '}
      {M(2, <>Point {T('D')} is the foot of the altitude from {T('C')} to {T('\\overline{AB}')}, as shown.</>)}{' '}
      {M(3, <>What is the distance between the centers of the inscribed circles of triangles {T('ACD')} and <span style={{ whiteSpace: 'nowrap' }}>{T('BCD')}?</span></>)}
    </div>
  );
};

const CHOICES = ['2', '\\dfrac{14}{5}', '2\\sqrt{2}', '3', '2\\sqrt{3}'];
const Chs: React.FC<{ x: number; y: number; start?: number; out?: number; hi?: number[]; tick?: number; size?: number }> = ({ x, y, start = 0, out, hi = [], tick, size = 48 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, out, 14, 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10, whiteSpace: 'nowrap', opacity: o }}>
      {CHOICES.map((c, i) => {
        const h = F(f, hi[i] ?? 1e9, 10);
        const k = i === 2 && tick !== undefined ? pop(f, tick) : 0;
        const bg = k > 0 ? C.green : h > 0 ? C.primarySoft : '#fff';
        return (
          <div key={i} style={{ background: bg, color: k > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 14px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `4px solid ${h > 0 || k > 0 ? GRN : 'transparent'}`, display: 'flex', alignItems: 'center', transform: `scale(${1 + 0.06 * h * (1 - F(f, (hi[i] ?? 1e9) + 12, 14)) + 0.08 * k})` }}>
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
  const w = mk(scene);
  const q = F(f, w(0, 'touch'), 14);
  const ring = 30 + 6 * Math.sin(f / 5);
  return (
    <>
      <Stage>
        <Base rd1={-30} rd2={-30} />
        <Circles />
        <LegTags />
        {q > 0 && <circle cx={388} cy={590} r={ring} fill="none" stroke={RED} strokeWidth={6} opacity={q} />}
        <Lb p={[388, 500]} text="?" size={72} color={RED} start={w(0, 'touch')} />
      </Stage>
      <Tx x={1000} y={300} start={w(0, 'touch')} size={64} box w={860}>Do the two circles <span style={{ color: RED }}>touch</span>?</Tx>
      <Tx x={1000} y={460} start={w(0, 'guess')} size={64} w={860}>Guess now!</Tx>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  const wash1 = w(3, 'a c d');
  const wash2 = w(3, 'b c d');
  const gap = w(4, 'distance');
  return (
    <>
      <Stage>
        <Poly pts={[A, Cc, Dd]} color={GRN} a={0.2} start={wash1} />
        <Poly pts={[B, Cc, Dd]} color={VIO} a={0.18} start={wash2} />
        <Base rd1={w(2, 'c d')} glowTri={pulse(f, w(1, 'triangle'), 40)} glowCD={pulse(f, w(2, 'c d'), 40)} glowRC={pulse(f, w(1, 'right'), 40)} glowRD={pulse(f, w(2, 'c d'), 36)} />
        <Circles start={wash1} g1={pulse(f, wash1, 36)} g2={pulse(f, wash2, 36)} />
        <LegTags start={w(2, 'six')} />
        <Gap glow={pulse(f, gap, 40)} start={gap} />
      </Stage>
      <QCard start={6} marks={[w(1, 'triangle'), w(2, 'a c'), w(2, 'altitude'), w(4, 'what')]} />
      <Chs x={1000} y={690} start={10} hi={[w(5, 'choice a'), w(5, 'choice b'), w(5, 'choice c'), w(6, 'choice d'), w(6, 'choice e')]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  return (
    <>
      <Stage>
        <Poly pts={[A, Cc, Dd]} color={GRN} a={0.2} start={w(0, 'two')} />
        <Poly pts={[B, Cc, Dd]} color={VIO} a={0.18} start={w(0, 'smaller')} />
        <Base rd1={-30} rd2={-30} glowCD={pulse(f, w(0, 'altitude'), 40)} />
        <Circles g1={pulse(f, w(1, 'circle'), 36)} g2={pulse(f, w(1, 'circle', 0, 14), 36)} />
        <LegTags />
        <Gap glow={pulse(f, w(1, 'gap'), 40)} />
      </Stage>
      <QCard start={-30} marks={[-30, -30, -30, w(1, 'want')]} />
      <Chs x={1000} y={690} start={-30} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Poly pts={[A, Cc, Dd]} color={GRN} a={0.2} start={-30} />
      <Poly pts={[B, Cc, Dd]} color={VIO} a={0.18} start={-30} />
      <Base rd1={-30} rd2={-30} />
      <Circles />
      <LegTags />
      <Gap />
    </Stage>
    <Tx x={1000} y={100} start={-30} size={48} w={860} weight={700}>How far apart are the two centers?</Tx>
    <Chs x={1000} y={690} start={-30} />
    <Countdown scene={scene} seconds={5} x={1430} y={436} tick={TICK} />
  </>
);

// ---- solution 1
const Big: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  const fade = w(0, 'start');
  const whole = w(0, 'circle');
  const tri = w(2, 'makes');
  const g = (s: number) => pulse(f, s, 34);
  return (
    <>
      <Stage>
        <Poly pts={[IW, Cc, A]} color={GRN} a={0.16 + 0.3 * g(w(3, 'six'))} start={tri} />
        <Poly pts={[IW, Cc, B]} color={VIO} a={0.16 + 0.3 * g(w(3, 'eight'))} start={tri} />
        <Poly pts={[IW, A, B]} color={AMB} a={0.16 + 0.3 * g(w(3, 'ten'))} start={tri} />
        <Base cdo={1 - F(f, fade, 10)} dLabel={f < fade} />
        <Circles end={fade} />
        <Circ c={IW} r={RW} color={AMB} dash="16 10" start={whole} />
        <LegTags />
        <Seg a={IW} b={TWab} color={AMB} w={9} start={w(0, 'radius')} />
        <Lb p={mid(IW, TWab)} text="r" o={[34, 0]} color={AMB} start={w(0, 'r')} />
        <Lb p={mid(A, B)} text="10" o={[0, 52]} start={w(1, 'ten')} />
        <Seg a={IW} b={A} w={5} start={w(2, 'join')} />
        <Seg a={IW} b={B} w={5} start={w(2, 'join', 0, 8)} />
        <Seg a={IW} b={Cc} w={5} start={w(2, 'join', 0, 16)} />
        <Seg a={IW} b={TWac} color={AMB} w={7} dash="10 8" start={w(2, 'height')} />
        <Seg a={IW} b={TWbc} color={AMB} w={7} dash="10 8" start={w(2, 'height', 0, 8)} />
        <Lb p={mid(IW, TWac)} text="r" o={[26, -30]} color={AMB} start={w(2, 'height', 0, 14)} />
        <Lb p={mid(IW, TWbc)} text="r" o={[34, -26]} color={AMB} start={w(2, 'height', 0, 20)} />
      </Stage>
      <Tx x={1000} y={130} start={whole} end={w(1, 'six')} size={52} box w={860}>a circle in the <span style={{ color: AMB }}>whole</span> triangle: radius <span style={{ color: AMB }}>r</span></Tx>
      <EqS x={1000} y={130} parts={[['6 = 2 \\times 3', w(1, 'three')]]} end={w(2, 'join')} />
      <EqS x={1000} y={240} parts={[['8 = 2 \\times 4', w(1, 'four')]]} end={w(2, 'join')} />
      <EqS x={1000} y={350} parts={[['AB = 2 \\times 5', w(1, 'five')], ['= 10', w(1, 'ten')]]} end={w(2, 'join')} />
      <Tx x={1000} y={130} start={tri} end={w(3, 'bases')} size={52} box w={860}>three triangles, each with height <span style={{ color: AMB }}>r</span></Tx>
      <EqS x={1000} y={130} parts={[['\\dfrac12 \\cdot 6r + \\dfrac12 \\cdot 8r + \\dfrac12 \\cdot 10r', w(3, 'areas')]]} />
      <EqS x={1000} y={290} parts={[['= \\dfrac12 \\cdot 24r', w(3, 'twenty')], ['= 12r', w(3, 'twelve')]]} />
      <EqS x={1000} y={450} parts={[['\\dfrac12 \\cdot 6 \\cdot 8', w(4, 'six')], ['= 24', w(4, 'twenty')]]} />
      <EqS x={1000} y={640} parts={[['12r = 24', w(4, 'so')]]} />
      <EqS x={1330} y={622} parts={[['r = 2', w(4, 'two')]]} box edge={C.green} color={C.green} size={64} />
    </>
  );
};

const Scale: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  const ra = (a: number) => pulse(f, a, 30);
  const hyp1 = w(2, 'longest', 0, 0, 1);
  return (
    <>
      <Stage>
        <Poly pts={[A, Cc, Dd]} color={GRN} a={0.2} start={w(0, 'triangle')} />
        <Poly pts={[B, Cc, Dd]} color={VIO} a={0.18} start={w(1, 'b c d')} />
        <Base cdo={F(f, 2, 10)} rd1={w(0, 'both')} rd2={w(1, 'too')} glowRD={ra(w(0, 'both'))} glowRC={ra(w(0, 'both'))} />
        <Circ c={IW} r={RW} color={AMB} dash="16 10" op={0.35} start={-30} />
        <Circles start={2} />
        <LegTags />
        <Arc c={A} r={80} a0={0} a1={53.13} color={AMB} w={9} start={w(0, 'angle')} end={w(2, 'the')} />
        <Arc c={B} r={80} a0={143.13} a1={180} color={AMB} w={9} start={w(1, 'since')} end={w(2, 'the')} />
        <Seg a={A} b={B} color={AMB} w={18} o={0.55} start={w(2, 'ten')} end={w(3, 'so')} />
        <Lb p={mid(A, B)} text="10" o={[120, 52]} start={w(2, 'ten')} />
        <Seg a={A} b={Cc} color={AMB} w={18} o={0.55} start={hyp1} end={w(3, 'so')} />
        <Seg a={I1} b={T1a} color={GRN_D} w={9} start={w(3, 'radius')} />
        <Lb p={mid(I1, T1a)} text="6/5" o={[-62, 6]} color={GRN_D} start={w(3, 'six')} />
        <Seg a={B} b={Cc} color={AMB} w={18} o={0.55} start={w(4, 'eight')} end={w(4, 'four')} />
        <Seg a={I2} b={T2b} color={VIO} w={9} start={w(4, 'radius')} />
        <Lb p={mid(I2, T2b)} text="8/5" o={[64, 0]} color={VIO} start={w(4, 'eight', 0, 0, 1)} />
      </Stage>
      <Tx x={1000} y={130} start={w(0, 'shares')} end={w(2, 'the')} size={50} box w={860}>same angle at <span style={{ color: AMB }}>A</span>, and a right angle in both</Tx>
      <EqS x={1000} y={320} parts={[['\\triangle ACD \\sim \\triangle ABC', w(1, 'similar')]]} end={w(2, 'the')} />
      <EqS x={1000} y={430} parts={[['\\triangle BCD \\sim \\triangle ABC', w(1, 'b c d')]]} end={w(2, 'the')} />
      <EqS x={1000} y={130} parts={[['AB = 10', w(2, 'ten')]]} end={w(2, 'six', 0, -10)} />
      <Tx x={1000} y={640} start={-30} size={50} box w={620}>whole circle: <span style={{ color: AMB }}>r = 2</span></Tx>
      <EqS x={1000} y={130} parts={[['\\dfrac{AC}{AB} = \\dfrac{6}{10}', w(2, 'six')], ['= \\dfrac35', w(3, 'three')]]} end={w(4, 'in')} />
      <EqS x={1000} y={310} parts={[['\\dfrac35 \\times 2', w(3, 'five of two', 2)], ['= \\dfrac65', w(3, 'six')]]} end={w(4, 'in')} />
      <EqS x={1000} y={130} parts={[['\\dfrac{BC}{AB} = \\dfrac{8}{10}', w(4, 'eight')], ['= \\dfrac45', w(4, 'four')]]} />
      <EqS x={1000} y={310} parts={[['\\dfrac45 \\times 2', w(4, 'five of two', 2)], ['= \\dfrac85', w(4, 'eight', 0, 0, 1)]]} />
    </>
  );
};

const Squares: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  const s1 = w(2, 'square');
  const s2 = w(2, 'big');
  return (
    <>
      <Stage>
        <Poly pts={SQ6} color={GRN} a={0.28} start={s1} stroke={GRN_D} />
        <Poly pts={SQ8} color={VIO} a={0.24} start={s2} stroke={VIO} />
        <Base rd1={w(0, 'both')} rd2={w(0, 'both', 0, 6)} glowRD={pulse(f, w(0, 'both'), 34)} />
        <Circles />
        <LegTags />
        <Gap q={false} />
        <Seg a={Dd} b={A} color={GRN} w={13} start={w(1, 'd a')} end={w(1, 'radius')} />
        <Seg a={Dd} b={Cc} color={GRN} w={13} start={w(1, 'd c')} end={w(1, 'radius')} />
        <Dot p={T1a} start={w(1, 'touches')} color={GRN_D} r={11} />
        <Dot p={T1c} start={w(1, 'touches', 0, 8)} color={GRN_D} r={11} />
        <Seg a={I1} b={T1a} color={GRN_D} w={9} start={w(1, 'radius')} />
        <Seg a={I1} b={T1c} color={GRN_D} w={9} start={w(1, 'radius', 0, 10)} />
        <RA p={T1a} d1={[1, 0]} d2={[0, -1]} s={22} start={w(1, 'right')} />
        <RA p={T1c} d1={[-1, 0]} d2={[0, 1]} s={22} start={w(1, 'right', 0, 10)} />
        <Lb p={mid(I1, T1a)} text="6/5" o={[-62, 6]} color={GRN_D} start={s1} />
        <Lb p={mid(I1, T1c)} text="6/5" o={[0, -44]} color={GRN_D} start={s1} />
        <Seg a={I2} b={T2b} color={VIO} w={9} start={s2} />
        <Seg a={I2} b={T2c} color={VIO} w={9} start={s2 + 8} />
        <RA p={T2b} d1={[-1, 0]} d2={[0, -1]} s={22} start={s2 + 14} />
        <RA p={T2c} d1={[1, 0]} d2={[0, 1]} s={22} start={s2 + 20} />
        <Lb p={mid(I2, T2b)} text="8/5" o={[64, 0]} color={VIO} start={s2 + 16} />
        <Lb p={mid(I2, T2c)} text="8/5" o={[0, -44]} color={VIO} start={s2 + 22} />
      </Stage>
      <Tx x={1000} y={130} start={w(0, 'both')} size={50} box w={860} style={{ whiteSpace: 'nowrap' }}>right angle at <span style={{ color: RED }}>D</span> (both)</Tx>
      <Tx x={1000} y={260} start={w(1, 'radius')} size={50} box w={860} style={{ whiteSpace: 'nowrap' }}>radius ⟂ side where they touch</Tx>
      <Tx x={1000} y={390} start={s1} size={50} box w={860} style={{ whiteSpace: 'nowrap' }}>small square at D, side <span style={{ color: GRN_D }}>6/5</span></Tx>
      <Tx x={1000} y={520} start={s2} size={50} box w={860} style={{ whiteSpace: 'nowrap' }}>big square at D, side <span style={{ color: VIO }}>8/5</span></Tx>
    </>
  );
};

const Dist: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  const done = lineEnd(scene, 7);
  const triS = w(4, 'legs');
  return (
    <>
      <Stage>
        <Poly pts={SQ6} color={GRN} a={0.1} stroke={GRN_D} sw={3} />
        <Poly pts={SQ8} color={VIO} a={0.1} stroke={VIO} sw={3} />
        <Base rd1={-30} rd2={-30} />
        <Circles />
        <LegTags />
        <Gap q={false} bold={f >= triS} />
        <Dot p={Dd} r={14} start={w(0, 'd')} />
        <Lb p={Dd} text="home base" o={[176, 52]} size={48} start={w(0, 'home')} end={w(1, 'the')} />
        {/* L1: across, along AB */}
        <Arrow a={Dd} b={T1a} color={GRN_D} start={w(1, 'six')} />
        <Arrow a={Dd} b={T2b} color={VIO} start={w(1, 'eight')} />
        <Seg a={I1} b={T1a} color={GRN_D} w={6} dash="6 8" start={w(1, 'six')} o={0.7} />
        <Seg a={I2} b={T2b} color={VIO} w={6} dash="6 8" start={w(1, 'eight')} o={0.7} />
        <Lb p={T1a} text="6/5" o={[0, 60]} size={48} color={GRN_D} start={w(1, 'six', 0, 6)} />
        <Lb p={T2b} text="8/5" o={[0, 60]} size={48} color={VIO} start={w(1, 'eight', 0, 6)} />
        {/* L3: heights and the gap */}
        <GapBracket start={w(3, 'gap')} label={w(3, 'two')} text="2/5" />
        {/* L4: the right triangle */}
        <Seg a={I1} b={[516, 604]} color={INK} w={9} start={triS} />
        <Seg a={[516, 604]} b={I2} color={INK} w={9} start={triS + 8} />
        <RA p={[516, 604]} d1={[-1, 0]} d2={[0, -1]} s={22} start={triS + 16} />
        <Lb p={[444, 645]} text="14/5" size={48} start={triS + 6} />
      </Stage>
      <EqS x={1000} y={130} parts={[['\\dfrac65', w(2, 'six')], ['{}+ \\dfrac85', w(2, 'eight')], ['= \\dfrac{14}{5}', w(2, 'fourteen')]]} end={w(5, 'fourteen')} />
      <EqS x={1000} y={300} parts={[['\\dfrac85 - \\dfrac65', w(3, 'eight')], ['= \\dfrac25', w(3, 'two')]]} end={w(5, 'fourteen')} />
      <EqS x={1000} y={130} parts={[['14^2 + 2^2', w(5, 'fourteen')], ['= 196', w(5, 'one')], ['{}+ 4', w(5, 'plus', 0, 0, 1)], ['= 200', w(5, 'two hundred')]]} />
      <Tx x={1000} y={222} start={w(5, 'one')} size={48} color={C.muted} w={860}>just the top numbers</Tx>
      <EqS x={1000} y={310} parts={[['\\left(\\dfrac{14}{5}\\right)^2 + \\left(\\dfrac25\\right)^2', w(6, 'both')], ['= \\dfrac{200}{25}', w(6, 'two hundred')], ['= 8', w(6, 'eight')]]} />
      <EqS x={1000} y={530} parts={[['\\sqrt{8}', w(7, 'root eight')], ['= \\sqrt{4} \\cdot \\sqrt{2}', w(7, 'four times')], ['= 2\\sqrt{2}', w(7, 'two root two')]]} box edge={C.green} color={C.green} size={60} />
      <Chs x={1000} y={690} tick={done} />
      <Chime at={done} />
    </>
  );
};

// ---- solution 2
const Slick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  const done = lineEnd(scene, 6);
  const g = pulse(f, w(0, 'squares'), 40);
  const tip = w(7, 'when');
  const fig = w(5, 'times');
  return (
    <>
      <Stage>
        <Poly pts={SQ6} color={GRN} a={0.16 + 0.2 * g} stroke={GRN_D} />
        <Poly pts={SQ8} color={VIO} a={0.14 + 0.2 * g} stroke={VIO} />
        <Poly pts={[Dd, I1, I2]} color={AMB} a={0.3} start={w(4, 'six')} />
        <Base rd1={-30} rd2={-30} />
        <Circles />
        <LegTags />
        <Gap q={false} bold={f >= w(4, 'six')} />
        <Seg a={Dd} b={I1} color={INK} w={10} start={w(1, 'diagonal')} />
        <Seg a={Dd} b={I2} color={INK} w={10} start={w(1, 'diagonal', 0, 10)} />
        <Arc c={Dd} r={62} a0={180} a1={135} color={GRN_D} start={w(1, 'forty')} end={w(2, 'right')} />
        <Arc c={Dd} r={62} a0={135} a1={90} color={GRN_D} start={w(1, 'forty', 0, 8)} end={w(2, 'right')} />
        <Arc c={Dd} r={62} a0={90} a1={45} color={VIO} start={w(1, 'forty', 0, 16)} end={w(2, 'right')} />
        <Arc c={Dd} r={62} a0={45} a1={0} color={VIO} start={w(1, 'forty', 0, 24)} end={w(2, 'right')} />
        <Lb p={[388 - 138.6, 700 - 57.4]} text="45°" size={48} color={GRN_D} start={w(1, 'forty')} end={w(2, 'right')} />
        <Lb p={[388 - 57.4, 700 - 138.6]} text="45°" size={48} color={GRN_D} start={w(1, 'forty', 0, 8)} end={w(2, 'right')} />
        <Lb p={[388 + 57.4, 700 - 138.6]} text="45°" size={48} color={VIO} start={w(1, 'forty', 0, 16)} end={w(2, 'right')} />
        <Lb p={[388 + 138.6, 700 - 57.4]} text="45°" size={48} color={VIO} start={w(1, 'forty', 0, 24)} end={w(2, 'right')} />
        <Arc c={Dd} r={95} a0={135} a1={45} color={AMB} start={w(2, 'between')} end={w(2, 'right')} w={9} />
        <RA p={Dd} d1={[-0.7071, -0.7071]} d2={[0.7071, -0.7071]} s={46} color={AMB} w={8} start={w(2, 'right')} />
        <Lb p={mid(I1, I2)} text="10×√2/5" o={[0, -52]} size={48} color={RED} start={fig} end={w(6, 'two root two')} />
        <Lb p={mid(I1, I2)} text="2√2" o={[0, -52]} size={56} color={C.green} start={w(6, 'two root two')} />
      </Stage>
      <EqS x={1000} y={130} parts={[['45^\\circ + 45^\\circ', w(2, 'forty')], ['= 90^\\circ', w(2, 'right')]]} end={w(4, 'so')} />
      <DiagSquare x={1060} y={240} start={w(3, 'by')} diag={w(3, 'root two')} end={w(4, 'so')} />
      <EqS x={1000} y={130} parts={[['\\dfrac65 \\cdot \\sqrt{2}', w(4, 'six')], ['= 6 \\cdot \\dfrac{\\sqrt{2}}{5}', w(4, 'each')]]} end={tip} />
      <EqS x={1000} y={305} parts={[['\\dfrac85 \\cdot \\sqrt{2}', w(4, 'eight')], ['= 8 \\cdot \\dfrac{\\sqrt{2}}{5}', w(4, 'root')]]} end={tip} />
      <SideCard start={w(5, 'six')} hyp={w(5, 'ten')} end={tip} />
      <EqS x={1000} y={485} parts={[['10 \\cdot \\dfrac{\\sqrt{2}}{5}', fig], ['= \\dfrac{10}{5} \\cdot \\sqrt{2}', w(6, 'over')], ['= 2\\sqrt{2}', w(6, 'two root two')]]} end={tip} />
      <Tx x={1000} y={150} start={tip} size={52} box w={860}>Look for <span style={{ color: GRN_D }}>two diagonals</span> from one corner with a <span style={{ color: RED }}>right angle</span> between them.</Tx>
      <Chs x={1000} y={690} tick={done} />
      <Chime at={done} />
    </>
  );
};

/** A plain 6-8-10 triangle: the long side is "?" until it is spoken. */
const SideCard: React.FC<{ start: number; hyp: number; end: number }> = ({ start, hyp, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  const h = F(f, hyp, 10);
  const P0: Pt = [1560, 400];
  const P1: Pt = [1800, 400];
  const P2: Pt = [1560, 220];
  const t = (p: Pt, s: string, c: string, a = 1) => (
    <text x={p[0]} y={p[1]} fill={c} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central" opacity={a}>{s}</text>
  );
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o }}>
      <polygon points={[P0, P1, P2].map((p) => p.join(',')).join(' ')} fill={AMB} fillOpacity={0.2} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={`M ${P0[0] + 24} ${P0[1]} L ${P0[0] + 24} ${P0[1] - 24} L ${P0[0]} ${P0[1] - 24}`} fill="none" stroke={INK} strokeWidth={5} />
      {t([P0[0] - 44, 310], '6', GRN_D)}
      {t([1680, 448], '8', VIO)}
      {t([1750, 276], '?', RED, 1 - h)}
      {t([1754, 276], '10', RED, h)}
    </svg>
  );
};

// ---- traps
const Lens: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  const L: Pt = [800, 360];
  const LR = 120;
  const Z = 20;
  const P0: Pt = [388, 590.25];
  const at = (x: number, y: number): Pt => [L[0] + (x - P0[0]) * Z, L[1] + (y - P0[1]) * Z];
  const ys = Array.from({ length: 25 }, (_, i) => P0[1] - 6 + i * 0.5);
  const path = (xf: (y: number) => number) => `M ${ys.map((y) => at(xf(y), y).join(' ')).join(' L ')}`;
  const x1 = (y: number) => 292 + Math.sqrt(96 * 96 - (y - 604) ** 2);
  const x2 = (y: number) => 516 - Math.sqrt(128 * 128 - (y - 572) ** 2);
  const top = at(388, P0[1] - 6);
  const bot = at(388, P0[1] + 6);
  const dir: Pt = [L[0] - P0[0], L[1] - P0[1]];
  const len = Math.hypot(dir[0], dir[1]);
  const e: Pt = [L[0] - (dir[0] / len) * LR, L[1] - (dir[1] / len) * LR];
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o }}>
      <defs>
        <clipPath id="lens">
          <circle cx={L[0]} cy={L[1]} r={LR} />
        </clipPath>
      </defs>
      <circle cx={P0[0]} cy={P0[1]} r={20} fill="none" stroke={AMB} strokeWidth={6} />
      <line x1={P0[0] + 14} y1={P0[1] - 14} x2={e[0]} y2={e[1]} stroke={AMB} strokeWidth={5} strokeDasharray="10 8" />
      <circle cx={L[0]} cy={L[1]} r={LR} fill="#fff" />
      <g clipPath="url(#lens)">
        <path d={path(x1)} fill="none" stroke={GRN} strokeWidth={6} />
        <path d={path(x2)} fill="none" stroke={VIO} strokeWidth={6} />
        <line x1={top[0]} y1={top[1]} x2={bot[0]} y2={bot[1]} stroke={INK} strokeWidth={5} />
      </g>
      <circle cx={L[0]} cy={L[1]} r={LR} fill="none" stroke={AMB} strokeWidth={9} />
      <text x={L[0]} y={L[1] - LR - 36} fill={AMB} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">zoom ×20</text>
    </svg>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  const b0 = w(0, 'adds');
  const bEnd = w(3, 'choice');
  const aEnd = w(4, 'choice');
  const dEnd = w(5, 'choice');
  const u = (p: Pt, q: Pt, d: number): Pt => lerp(p, q, d / Math.hypot(q[0] - p[0], q[1] - p[1]));
  const M = u(I1, I2, R1);
  return (
    <>
      <Stage>
        <Base rd1={-30} rd2={-30} />
        <Circles />
        <LegTags />
        <Gap q={false} />
        {/* B: the radii laid end to end along the line of centers */}
        <Seg a={I1} b={M} color={GRN_D} w={14} start={b0} end={w(1, 'they')} />
        <Seg a={M} b={I2} color={VIO} w={14} start={b0 + 10} end={w(1, 'they')} />
        <Lb p={mid(I1, M)} text="6/5" o={[0, 46]} size={48} color={GRN_D} start={b0 + 4} end={w(1, 'they')} />
        <Lb p={mid(M, I2)} text="8/5" o={[8, -50]} size={48} color={VIO} start={b0 + 14} end={w(1, 'they')} />
        <Dot p={T1c} start={w(1, 'six')} end={bEnd} color={GRN_D} r={11} />
        <Dot p={T2c} start={w(1, 'eight')} end={bEnd} color={VIO} r={11} />
        <Lb p={T1c} text="6/5" o={[76, 52]} size={48} color={GRN_D} start={w(1, 'six')} end={bEnd} />
        <Lb p={T2c} text="8/5" o={[-70, -50]} size={48} color={VIO} start={w(1, 'eight')} end={bEnd} />
        {/* A: the circle in the whole triangle */}
        <Circ c={IW} r={RW} color={RED} dash="16 10" start={w(3, 'circle')} end={aEnd} />
        <Seg a={IW} b={TWab} color={RED} w={9} start={w(3, 'radius', 0, 0)} end={aEnd} />
        <Lb p={mid(IW, TWab)} text="r = 2" o={[100, 0]} color={RED} start={w(3, 'radius')} end={aEnd} />
      </Stage>
      <Lens start={w(2, 'zoom')} end={bEnd} />
      {/* B */}
      <Head x={1000} y={104} start={w(0, 'choice')} end={bEnd}>Choice B: 14/5</Head>
      <EqS x={1000} y={222} parts={[['\\dfrac{14}{5}', w(0, 'fourteen')], ['= \\dfrac65 + \\dfrac85', b0]]} end={bEnd} />
      <Tx x={1000} y={378} start={w(1, 'they')} end={bEnd} size={50} color={RED} w={860}>The circles do <b>not</b> touch.</Tx>
      <EqS x={1000} y={458} parts={[['\\left(\\dfrac{14}{5}\\right)^2 = \\dfrac{196}{25}', w(2, 'so')]]} end={bEnd} />
      <EqS x={1000} y={645} parts={[['\\dfrac{196}{25} < \\dfrac{200}{25} = 8', w(2, 'more')]]} end={bEnd} />
      {/* A */}
      <Head x={1000} y={120} start={w(3, 'choice')} end={aEnd}>Choice A: 2</Head>
      <Tx x={1000} y={250} start={w(3, 'radius')} end={aEnd} size={50} w={860}>the circle inside the <b>whole</b> triangle</Tx>
      <Tx x={1000} y={400} start={w(3, 'wrong')} end={aEnd} size={52} color={RED} w={860}>a different circle: wrong length</Tx>
      {/* D */}
      <Head x={1000} y={120} start={w(4, 'choice')} end={dEnd}>Choice D: 3</Head>
      <EqS x={1000} y={250} parts={[['\\sqrt{8}', w(4, 'root eight')], ['< \\sqrt{9} = 3', w(4, 'root nine')]]} end={dEnd} />
      <Tx x={1000} y={380} start={w(4, 'root nine')} end={dEnd} size={50} color={RED} w={860}>3 is too big: <b>√8 is less than 3</b></Tx>
      {/* E */}
      <Head x={1000} y={120} start={w(5, 'choice')}>Choice E: 2√3</Head>
      <EqS x={1000} y={250} parts={[['\\text{diagonal} = \\text{side} \\cdot \\sqrt{3}', w(5, 'root three', 0, 0, 1)]]} color={RED} />
      <EqS x={1000} y={360} parts={[['\\text{diagonal} = \\text{side} \\cdot \\sqrt{2}', w(5, 'root two')]]} color={C.green} />
      <StrikeLine x={1000} y={296} w={595} start={w(5, 'not')} />
      <DiagSquare x={1000} y={470} start={w(5, 'not')} diag={w(5, 'root two', 0, -6)} />
    </>
  );
};
const StrikeLine: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  const p = F(f, start, 10);
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, height: 8, width: w * p, background: RED, borderRadius: 4 }} />;
};

// ---- variant: legs 9 and 12 (the same shape, so the same figure)
const Variant: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  return (
    <>
      <Stage>
        <Base rd1={-30} rd2={-30} />
        <Circles />
        <LegTags a="9" b="12" />
        <Gap />
      </Stage>
      <Tx x={1000} y={200} start={w(0, 'nine')} size={60} box w={860}>Legs <span style={{ color: GRN_D }}>9</span> and <span style={{ color: VIO }}>12</span></Tx>
      <Tx x={1000} y={360} start={w(1, 'distance')} size={60} box w={860}>Distance = <span style={{ color: RED }}>?</span></Tx>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Base rd1={-30} rd2={-30} />
      <Circles />
      <LegTags a="9" b="12" />
      <Gap />
    </Stage>
    <Tx x={1000} y={110} start={-30} size={52} box w={860}>Legs <span style={{ color: GRN_D }}>9</span> and <span style={{ color: VIO }}>12</span>. Distance between the centers = <span style={{ color: RED }}>?</span></Tx>
    <Countdown scene={scene} seconds={5} x={1430} y={600} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  const done = lineEnd(scene, 5);
  const tri = w(3, 'add');
  const sq = w(2, 'radii');
  return (
    <>
      <Stage>
        <Poly pts={SQ6} color={GRN} a={0.22} start={sq} stroke={GRN_D} />
        <Poly pts={SQ8} color={VIO} a={0.2} start={sq} stroke={VIO} />
        <Base rd1={-30} rd2={-30} />
        <Circles />
        <LegTags a="9" b="12" />
        <Gap q={false} bold={false} />
        <Lb p={mid(A, B)} text="15" o={[200, 52]} start={w(0, 'fifteen')} />
        <Lb p={T1a} text="9/5" o={[0, 60]} color={GRN_D} start={w(2, 'nine')} />
        <Lb p={T2b} text="12/5" o={[0, 60]} color={VIO} start={w(2, 'twelve')} />
        <Seg a={I1} b={T1a} color={GRN_D} w={9} start={w(2, 'nine')} />
        <Seg a={I2} b={T2b} color={VIO} w={9} start={w(2, 'twelve')} />
        <Seg a={I1} b={[516, 604]} color={INK} w={9} start={tri} />
        <Seg a={[516, 604]} b={I2} color={INK} w={9} start={tri + 8} />
        <RA p={[516, 604]} d1={[-1, 0]} d2={[0, -1]} s={22} start={tri + 16} />
        <Lb p={[444, 645]} text="21/5" size={48} start={w(3, 'twenty')} />
        <GapBracket start={w(3, 'subtract')} label={w(3, 'subtract', 0, 8)} text="3/5" />
        <Lb p={mid(I1, I2)} text="3√2" o={[0, -52]} size={56} color={C.green} start={w(5, 'three root two')} />
      </Stage>
      <EqS x={1000} y={130} parts={[['9 = 3 \\times 3', w(0, 'three')]]} end={w(1, 'the')} />
      <EqS x={1000} y={240} parts={[['12 = 3 \\times 4', w(0, 'four')]]} end={w(1, 'the')} />
      <EqS x={1000} y={350} parts={[['AB = 3 \\times 5', w(0, 'five')], ['= 15', w(0, 'fifteen')]]} end={w(1, 'the')} />
      <EqS x={1000} y={130} parts={[['\\dfrac12 \\cdot 9 \\cdot 12', w(1, 'area')], ['= 54', w(1, 'fifty')]]} end={w(2, 'the')} />
      <EqS x={1000} y={290} parts={[['\\dfrac12 \\cdot 36r', w(1, 'half')], ['= 18r', w(1, 'thirty')]]} end={w(2, 'the')} />
      <EqS x={1000} y={460} parts={[['r = 3', w(1, 'three')]]} end={w(3, 'add', 0, -14)} box edge={C.green} color={C.green} />
      <EqS x={1000} y={110} parts={[['\\dfrac35 \\cdot 3', w(2, 'three')], ['= \\dfrac95', w(2, 'nine')]]} end={w(4, 'twenty')} />
      <EqS x={1000} y={278} parts={[['\\dfrac45 \\cdot 3', w(2, 'four')], ['= \\dfrac{12}{5}', w(2, 'twelve')]]} end={w(4, 'twenty')} />
      <EqS x={1000} y={446} parts={[['\\dfrac95 + \\dfrac{12}{5}', w(3, 'add')], ['= \\dfrac{21}{5}', w(3, 'twenty')]]} end={w(4, 'twenty')} />
      <EqS x={1000} y={614} parts={[['\\dfrac{12}{5} - \\dfrac95', w(3, 'subtract')], ['= \\dfrac35', w(3, 'three')]]} end={w(4, 'twenty')} />
      <EqS x={1000} y={130} parts={[['21^2 + 3^2', w(4, 'twenty')], ['= 441', w(4, 'four')], ['{}+ 9', w(4, 'plus', 0, 0, 1)], ['= 450', w(4, 'four hundred fifty')]]} />
      <EqS x={1000} y={250} parts={[['\\dfrac{450}{25} = 18', w(5, 'eighteen')]]} />
      <EqS x={1000} y={440} parts={[['\\sqrt{18} = \\sqrt{9} \\cdot \\sqrt{2}', w(5, 'root eighteen')], ['= 3\\sqrt{2}', w(5, 'three root two')]]} box edge={C.green} color={C.green} size={60} />
      <Chime at={done} />
    </>
  );
};

// ---- recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  return (
    <>
      <Stage>
        <Poly pts={SQ6} color={GRN} a={0.3} stroke={GRN_D} start={w(1, 'square')} />
        <Base rd1={-30} rd2={-30} />
        <Circles g1={pulse(f, w(0, 'center'), 40)} />
        <LegTags />
        <Gap q={false} />
        <Seg a={I1} b={T1a} color={GRN_D} w={9} start={w(0, 'one radius')} />
        <Seg a={I1} b={T1c} color={GRN_D} w={9} start={w(0, 'one radius', 0, 14)} />
        <RA p={T1a} d1={[1, 0]} d2={[0, -1]} s={22} start={w(0, 'each')} />
        <RA p={T1c} d1={[-1, 0]} d2={[0, 1]} s={22} start={w(0, 'each', 0, 10)} />
        <Lb p={mid(I1, T1a)} text="r" o={[-34, 4]} start={w(0, 'one radius')} color={GRN_D} />
        <Lb p={mid(I1, T1c)} text="r" o={[0, -36]} start={w(0, 'one radius', 0, 14)} color={GRN_D} />
      </Stage>
      <Tx x={1000} y={150} start={w(0, 'center')} size={48} box w={860}>In a right triangle, the incircle's center is <span style={{ color: GRN_D }}>one radius</span> from each leg.</Tx>
      <Tx x={1000} y={400} start={w(1, 'far')} size={50} box w={860}>→ the far corner of an <span style={{ color: GRN_D }}>r × r square</span> at the right angle</Tx>
      <Tx x={1000} y={640} start={w(2, 'rest')} size={54} box w={640}>then <span style={{ color: VIO }}>Pythagoras</span></Tx>
      <SignOff start={w(2, 'keep')} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-big': Big,
  'sol1-scale': Scale,
  'sol1-squares': Squares,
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

// YouTube thumbnail (`<slug>-thumb`): flat figure, legs 6 and 8, both circles, centers and the "?" line. No squares, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Dot</span>, <span key="b">to</span>, <span key="c" style={{ color: RED }}>Dot?</span>]}>
    <svg viewBox="30 285 880 500" style={{ width: '100%', height: '100%' }}>
      <Base labels={false} lw={9} />
      <Circ c={I1} r={R1} color={GRN} w={11} />
      <Circ c={I2} r={R2} color={VIO} w={11} />
      <Gap q={false} />
      <Lb p={mid(I1, I2)} text="?" o={[0, -58]} size={96} color={RED} />
      <Lb p={mid(A, Cc)} text="6" o={[-52, -30]} size={80} color={GRN_D} />
      <Lb p={mid(B, Cc)} text="8" o={[52, -30]} size={80} color={VIO} />
    </svg>
  </ThumbFrame>
);
