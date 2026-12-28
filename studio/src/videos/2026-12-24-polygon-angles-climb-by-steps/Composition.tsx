import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Poly, Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-polygon-angles-climb-by-steps';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const IN = C.primary; // inside angles
const OUT = C.violet; // turns (exterior angles)
const AMB = '#f59e0b'; // extras
const AMT = '#b86a00'; // extras, as text
const OK = C.green;
const ERR = C.red;
const EDGE = '#4b5670'; // polygon sides
const D = '^{\\circ}';
type P = [number, number];

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
/** Scene-relative frame where the nth `phrase` starts in line i (words.json); throws if it isn't spoken. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;

// ---------- building blocks ----------
/** Fades in at a (a < 0 = already there), out at b. */
const win = (f: number, a: number, b?: number) => (a < 0 ? 1 : ease(f, a, 10)) * (b === undefined ? 1 : 1 - ease(f, b - 8, 8));
type Span = { start: number; end?: number };

const Fade: React.FC<Span & { children: React.ReactNode }> = ({ start, end, children }) => {
  const o = win(useCurrentFrame(), start, end);
  return o < 0.01 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const Box: React.FC<Span & { x: number; y: number; center?: boolean; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, start, end, center, style, children }) => {
  const o = win(useCurrentFrame(), start, end);
  if (o < 0.01) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)`, ...style }}>{children}</div>;
};
type TextProps = Span & { x: number; y: number; size?: number; color?: string; center?: boolean; children: React.ReactNode };
const Tag: React.FC<TextProps> = ({ size = 50, color = OUT, children, ...r }) => (
  <Box {...r} style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900 }}>{children}</Box>
);
const Say: React.FC<TextProps> = ({ size = 52, color = C.ink, children, ...r }) => (
  <Box {...r} style={{ fontSize: size, fontWeight: 900, color, lineHeight: 1.2 }}>{children}</Box>
);
/** KaTeX row: `pre` from `start`, the result `post` at `rev` (the layout never shifts). */
const Eq: React.FC<Span & { x: number; y: number; pre: string; post?: string; rev?: number; size?: number; center?: boolean; postColor?: string }> = ({ pre, post, rev = 0, size = 58, postColor = C.ink, ...r }) => {
  const o = ease(useCurrentFrame(), rev, 10);
  return (
    <Box {...r}>
      <Tex tex={post ? `${pre}\\phantom{\\ ${post}}` : pre} size={size} />
      {post && <div style={{ position: 'absolute', left: 0, top: 0, opacity: o }}><Tex tex={`\\phantom{${pre}}\\ ${post}`} size={size} color={postColor} /></div>}
    </Box>
  );
};
const MarkIcon: React.FC<Span & { ok: boolean; x: number; y: number; size?: number; color?: string }> = ({ ok, x, y, size = 60, start, end, color }) => {
  const o = win(useCurrentFrame(), start, end);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={color ?? (ok ? OK : ERR)} />
      <path d={ok ? 'M15 28 L24 37 L40 19' : 'M17 17 L37 37 M37 17 L17 37'} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
const SvgText: React.FC<{ x: number; y: number; size?: number; color: string; o?: number; children: React.ReactNode }> = ({ x, y, size = 50, color, o = 1, children }) =>
  o < 0.01 ? null : (
    <text x={x} y={y} dominantBaseline="central" textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={color} opacity={o} stroke={C.bg} strokeWidth={9} paintOrder="stroke" strokeLinejoin="round">{children}</text>
  );

// ---------- geometry ----------
const dirTo = (a: P, b: P) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const wrap = (d: number) => Math.atan2(Math.sin(d), Math.cos(d));
const polar = (c: P, a: number, r: number): P => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
const arc = (c: P, a0: number, a1: number, r: number) => {
  const d = wrap(a1 - a0);
  return `M ${polar(c, a0, r).join(' ')} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${polar(c, a0 + d, r).join(' ')}`;
};
const cyc = (v: P[], i: number) => v[((i % v.length) + v.length) % v.length];
const ArcMark: React.FC<Span & { v: P[]; i: number; kind: 'in' | 'out'; r?: number }> = ({ v, i, kind, r = 56, start, end }) => {
  const o = win(useCurrentFrame(), start, end);
  if (o < 0.01) return null;
  const c = cyc(v, i);
  const next = dirTo(c, cyc(v, i + 1));
  const other = kind === 'in' ? dirTo(c, cyc(v, i - 1)) : dirTo(cyc(v, i - 1), c);
  return <path d={arc(c, other, next, r)} fill="none" stroke={kind === 'in' ? IN : OUT} strokeWidth={9} strokeLinecap="round" opacity={o} />;
};
/** Side i-1 → i stretched past corner i. */
const Ray: React.FC<Span & { v: P[]; i: number; len?: number }> = ({ v, i, len = 125, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o < 0.01) return null;
  const c = cyc(v, i);
  const e = polar(c, dirTo(cyc(v, i - 1), c), len * ease(f, start, 24));
  return <line x1={c[0]} y1={c[1]} x2={e[0]} y2={e[1]} stroke={C.muted} strokeWidth={7} strokeDasharray="14 12" strokeLinecap="round" opacity={o} />;
};
const Shape: React.FC<{ v: P[]; start: number; dur?: number }> = ({ v, start, dur = 45 }) => {
  const f = useCurrentFrame();
  return <Poly pts={v} progress={start < 0 ? 1 : ease(f, start, dur)} color={EDGE} fill={IN} fillOpacity={0.1} width={9} />;
};

// Figure A2, the concept polygon (n sides): turns 80°, 72°, … 40°, no values shown
const A2: P[] = [[276, 695], [604, 695], [705, 383], [551, 235], [342, 279], [235, 464]];
const A2_TURN = [80, 72, 64, 56, 48, 40];
const A2C: P = [470, 465];
// Figure B, the answer polygon (checked in verify.py): only after the reveal
const B12: P[] = [[1266, 699], [1389, 699], [1504, 682], [1603, 646], [1681, 590], [1733, 513], [1750, 415], [1712, 298], [1589, 194], [1383, 180], [1191, 320], [1150, 550]];

// ---------- Figure A: the open chain (before the pause: never closed, off-scale, no values) ----------
const CH_LEN = [280, 250, 230, 170];
const CH_TURN = [60, 48, 36];
/** `open[k]` = 0…1, how far corner k has opened. */
const chainPts = (open: number[]): P[] => {
  let p: P = [180, 720];
  let h = 0;
  const out: P[] = [p];
  CH_LEN.forEach((l, k) => {
    if (k > 0) h -= ((CH_TURN[k - 1] + 16 * (1 - open[k - 1])) * Math.PI) / 180;
    p = polar(p, h, l);
    out.push(p);
  });
  return out;
};
const Chain: React.FC<{ id: string; label?: string; labelAt?: number[]; open?: number[]; s?: number; at?: P; size?: number }> = ({ id, label = '+4°', labelAt = [-1, -1], open = [1, 1, 1], s = 1, at: o = [0, 0], size = 56 }) => {
  const f = useCurrentFrame();
  const v = chainPts(open);
  const outward = (k: number, r: number) => {
    const a0 = dirTo(v[k], v[k - 1]);
    return polar(v[k], a0 + wrap(dirTo(v[k], v[k + 1]) - a0) / 2 + Math.PI, r);
  };
  return (
    <g transform={`translate(${o[0]} ${o[1]}) scale(${s})`}>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={v[3][0]} y1={v[3][1]} x2={v[4][0]} y2={v[4][1]}>
          <stop offset="0" stopColor={EDGE} stopOpacity={1} />
          <stop offset="1" stopColor={EDGE} stopOpacity={0} />
        </linearGradient>
      </defs>
      <polyline points={v.slice(0, 4).map((p) => p.join(',')).join(' ')} fill="none" stroke={EDGE} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
      <line x1={v[3][0]} y1={v[3][1]} x2={v[4][0]} y2={v[4][1]} stroke={`url(#${id})`} strokeWidth={11} strokeDasharray="18 16" strokeLinecap="round" />
      {[1, 2, 3].map((k) => <path key={k} d={arc(v[k], dirTo(v[k], v[k - 1]), dirTo(v[k], v[k + 1]), 52)} fill="none" stroke={IN} strokeWidth={11} strokeLinecap="round" />)}
      {[1, 2].map((k) => {
        const a = outward(k, 34), b = outward(k + 1, 34);
        const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const n = dirTo(a, b) + Math.PI / 2; // outside is on the right of the walk
        const q = polar(m, n, 62), t = polar(m, n, 62 + size / s * 0.55);
        const h = dirTo(q, b);
        return (
          <g key={k} opacity={win(f, labelAt[k - 1])}>
            <path d={`M ${a.join(' ')} Q ${q.join(' ')} ${b.join(' ')} M ${polar(b, h + 2.6, 26).join(' ')} L ${b.join(' ')} L ${polar(b, h - 2.6, 26).join(' ')}`} fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
            <SvgText x={t[0] + 34 / s} y={t[1]} size={size / s} color={AMT}>{label}</SvgText>
          </g>
        );
      })}
    </g>
  );
};

// ---------- the turns as stacked bars ----------
const PITCH = 71;
const BW = 60;
const BX = 70;
const BASE = 74;
/** One bar per turn: equal violet base (the smallest turn) + amber extra. `labAt(i)` shows extra i; `share` fills the bases. */
const Bars: React.FC<{ n: number; step: number; start: number; amberAt?: number; labAt: (i: number) => number; share?: string; shareAt?: number; dropAt?: number; pulseAt?: number; liftAt?: number; floor?: number; more?: boolean }> = ({
  n, step, start, amberAt = start, labAt, share, shareAt, dropAt, pulseAt, liftAt, floor = 780, more,
}) => {
  const f = useCurrentFrame();
  const fill = shareAt === undefined ? 0 : ease(f, shareAt, 24);
  const pu = pulseAt === undefined ? 0 : ease(f, pulseAt, 8) * (1 - ease(f, pulseAt + 24, 14));
  const lift = liftAt === undefined ? 0 : ease(f, liftAt, 26);
  const yb = floor - BASE;
  return (
    <Stage>
      {range(n).map((i) => {
        const x = BX + i * PITCH;
        const o = start < 0 ? 1 : ease(f, start + i * 2, 10);
        const drop = dropAt !== undefined && i === n - 1 ? ease(f, dropAt, 22) : 0;
        const h = i * step * 4.2 * (amberAt < 0 ? 1 : ease(f, amberAt + i * 2, 16));
        return (
          <g key={i} opacity={o * (1 - drop)} transform={`translate(${drop * 60} ${drop * 60})`}>
            <rect x={x} y={yb} width={BW} height={BASE} rx={10} fill={OUT} fillOpacity={0.14 + 0.25 * pu} stroke={OUT} strokeWidth={4 + 3 * pu} strokeDasharray={fill > 0.5 ? undefined : '10 8'} />
            <rect x={x} y={yb + BASE * (1 - fill)} width={BW} height={BASE * fill} rx={10} fill={OUT} />
            <text x={x + BW / 2} y={yb + BASE / 2 + 2} dominantBaseline="central" textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={fill > 0.6 ? '#fff' : OUT}>{fill > 0.6 ? share : '?'}</text>
            <g opacity={1 - lift} transform={`translate(0 ${-150 * lift})`}>
              <rect x={x} y={yb - 4 - h} width={BW} height={h} rx={Math.min(10, h / 2)} fill={AMB} />
              <text x={x + BW / 2} y={yb - h - 34} dominantBaseline="central" textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={AMT} opacity={win(f, labAt(i))}>{i * step}</text>
            </g>
          </g>
        );
      })}
      {more && <SvgText x={BX + n * PITCH + 40} y={yb + BASE / 2} size={70} color={C.muted} o={win(f, start < 0 ? -1 : start + n * 2)}>…</SvgText>}
    </Stage>
  );
};
/** Label times: extra 0 at a, the last at b, the rest swept in between. */
const sweep = (n: number, a: number, b: number) => (i: number) => Math.round(a + ((b - a) * i) / (n - 1));

// ---------- cards ----------
const Card: React.FC<{ x: number; y: number; w: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...style }}>{children}</div>
);
const HL: React.FC<{ on?: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = on === undefined ? 0 : ease(f, on, 16);
  return <span style={{ backgroundImage: 'linear-gradient(rgba(12,194,129,0.28), rgba(12,194,129,0.28))', backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};
const QCard: React.FC<{ x: number; y: number; w: number; m?: number[]; style?: React.CSSProperties }> = ({ x, y, w, m = [], style }) => (
  <Card x={x} y={y} w={w} style={style}>
    The interior angles of a <HL on={m[0]}>convex</HL> polygon are all <HL on={m[1]}>whole numbers of degrees.</HL> Listed from smallest to largest, each angle is <HL on={m[2]}>4° more</HL> than the one before. What is the <HL on={m[3]}>greatest number of sides</HL> the polygon can have?
  </Card>
);
const CHOICES = [9, 10, 12, 13, 14];
const ChoiceRow: React.FC<{ x: number; y: number; pulse?: (i: number) => number; right?: number }> = ({ x, y, pulse, right }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CHOICES.map((c, i) => {
        const pu = pulse ? ease(f, pulse(i), 6) * (1 - ease(f, pulse(i) + 12, 14)) : 0;
        const ok = right !== undefined && i === 2 ? ease(f, right, 8) : 0;
        return (
          <div key={c} style={{ position: 'relative', background: ok > 0.5 ? OK : C.card, color: ok > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 20px', fontSize: 54, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid rgba(12,194,129,${pu})`, transform: `scale(${1 + 0.1 * pu + 0.06 * ok})` }}>
            <span style={{ color: ok > 0.5 ? '#fff' : C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}
            {ok > 0 && <MarkIcon ok x={118} y={-40} size={54} start={right!} color="#128a3e" />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (p: string) => wf(scene, 0, p);
  const o = [ease(f, w('each corner'), 22), ease(f, w('four'), 22), ease(f, w('wider'), 22)];
  return (
    <AbsoluteFill>
      <Stage><Chain id="ci" open={o} labelAt={[w('four'), w('wider')]} /></Stage>
      <Say x={960} y={270} start={-1} size={84}>Each corner:</Say>
      <Say x={960} y={380} start={w('four')} size={110} color={AMT}>4° wider</Say>
      <Say x={960} y={570} start={w('how long')} size={110} color={OUT}>How long?</Say>
    </AbsoluteFill>
  );
};
const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  return (
    <AbsoluteFill>
      <Stage><Chain id="cq" /></Stage>
      <QCard x={940} y={130} w={920} m={[w(1, 'convex'), w(1, 'whole numbers'), w(2, 'four degrees more'), w(3, 'greatest number')]} />
      <ChoiceRow x={940} y={690} pulse={(i) => w(4, ['nine', 'ten', 'twelve', 'thirteen', 'fourteen'][i])} />
    </AbsoluteFill>
  );
};
const AskedTop: React.FC<{ id: string }> = ({ id }) => (
  <>
    <QCard x={60} y={128} w={1800} style={{ padding: '14px 34px', lineHeight: 1.25 }} />
    <ChoiceRow x={60} y={363} />
    <Stage><Chain id={id} s={0.56} at={[-10, 400]} size={50} /></Stage>
  </>
);
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string) => wf(scene, i, p);
  const pent: P[] = range(5).map((k) => polar([680, 600], -Math.PI / 2 + (k * 2 * Math.PI) / 5, 82));
  const dart: P[] = [[930, 520], [1020, 670], [930, 610], [840, 670]];
  const s1 = w(0, 'convex'), s2 = w(0, 'no dents');
  const l2 = w(1, "there's one");
  return (
    <AbsoluteFill>
      <AskedTop id="ca" />
      <Stage>
        <Poly pts={pent} progress={ease(f, s1, 18)} color={IN} fill={IN} width={8} />
        <Poly pts={dart} progress={ease(f, s2, 18)} color={ERR} fill={ERR} width={8} />
      </Stage>
      <MarkIcon ok x={735} y={495} start={s1 + 14} />
      <MarkIcon ok={false} x={990} y={495} start={s2 + 14} />
      <Eq x={1080} y={535} start={w(0, 'every inside')} rev={w(0, 'one hundred eighty')} pre="\text{every inside angle} <" post={`180${D}`} size={56} />
      <Tag x={600} y={725} start={l2} color={EDGE}>1 side ↔ 1 angle</Tag>
      <Say x={1080} y={650} start={w(1, 'smallest angle')} size={50} color={IN}>smallest angle = ?</Say>
      <Tag x={1080} y={730} start={w(1, 'choose it')} color={IN}>we choose it!</Tag>
    </AbsoluteFill>
  );
};
const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <AskedTop id="ct" />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.9)', transformOrigin: '1420px 825px' }}><Countdown scene={scene} seconds={5} x={1420} y={585} tick={TICK} /></div>
  </AbsoluteFill>
);

const PX = 960; // right panel beside a figure
/** "inside ● +4° → ● …": the direction only, no values. */
const StepRow: React.FC<{ y: number; label: string; color: string; sign: string; start: number; go: number }> = ({ y, label, color, sign, start, go }) => {
  const f = useCurrentFrame();
  const xs = [1250, 1500, 1750];
  return (
    <>
      <Say x={PX - 20} y={y - 32} start={start} color={color} size={54}>{label}</Say>
      <Stage>
        {xs.map((x, k) => <circle key={k} cx={x} cy={y} r={30} fill={color} opacity={ease(f, k ? go + (k - 1) * 14 : start, 10)} />)}
        {[0, 1].map((k) => (
          <g key={k} opacity={ease(f, go + k * 14, 10)}>
            <path d={`M ${xs[k] + 46} ${y} L ${xs[k + 1] - 50} ${y} M ${xs[k + 1] - 72} ${y - 18} L ${xs[k + 1] - 48} ${y} L ${xs[k + 1] - 72} ${y + 18}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
            <SvgText x={(xs[k] + xs[k + 1]) / 2} y={y - 48} size={54} color={color}>{sign}</SvgText>
          </g>
        ))}
      </Stage>
    </>
  );
};
const Sol1: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  const clr = w(3, 'so when');
  return (
    <AbsoluteFill>
      <Stage>
        <Shape v={A2} start={w(0, 'welcome')} />
        <SvgText x={A2C[0]} y={A2C[1]} size={58} color={EDGE} o={win(useCurrentFrame(), w(0, 'at each corner'))}>n sides</SvgText>
        <Ray v={A2} i={1} start={w(0, 'stretch one side')} />
        <ArcMark v={A2} i={1} kind="out" start={w(1, 'angle between')} r={70} />
        <ArcMark v={A2} i={1} kind="in" start={w(2, 'inside angle')} r={56} />
      </Stage>
      <Tag x={PX} y={220} start={w(1, 'exterior angle')} end={clr} color={OUT} size={58}>exterior (outside) angle</Tag>
      <Tag x={PX} y={350} start={w(2, 'inside angle')} end={clr} color={IN} size={58}>inside angle</Tag>
      <Eq x={PX} y={520} start={w(2, 'make a straight')} rev={w(2, 'one hundred eighty')} end={clr} pre="\text{inside} + \text{outside} =" post={`180${D}`} size={66} />
      <StepRow y={340} label="inside" color={IN} sign="+4°" start={w(3, 'inside angles')} go={w(3, 'go up')} />
      <StepRow y={590} label="outside" color={OUT} sign="−4°" start={w(3, 'outside angles')} go={w(3, 'go down')} />
    </AbsoluteFill>
  );
};
const Walk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string) => wf(scene, i, p);
  const t0 = w(0, 'walking'), t1 = w(1, 'full turn') + 20;
  const k = Math.max(0, Math.min(5.9999, ((f - t0) / (t1 - t0)) * 6));
  const side = Math.floor(k);
  const TURN = 0.4; // last part of a side's time: turning on the spot
  const u = Math.min(1, (k - side) / (1 - TURN));
  const tk = f >= t1 ? 1 : Math.max(0, (k - side - (1 - TURN)) / TURN);
  const a = A2[side], b = cyc(A2, side + 1);
  const pos: P = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  const hd = dirTo(a, b) + wrap(dirTo(b, cyc(A2, side + 2)) - dirTo(a, b)) * tk;
  const tri = [[46, 0], [-30, 32], [-30, -32]].map(([x, y]) => [pos[0] + x * Math.cos(hd) - y * Math.sin(hd), pos[1] + x * Math.sin(hd) + y * Math.cos(hd)].join(','));
  // the dial copies the walker's turns: same angles, same direction, starting from "facing right"
  const fc: P = [1400, 400];
  let cum = 0;
  const wedges = range(6).map((i) => {
    const turn = A2_TURN[(i + 1) % 6] * (i < side ? 1 : i === side ? tk : 0);
    const p0 = polar(fc, (-cum * Math.PI) / 180, 220);
    cum += turn;
    const p1 = polar(fc, (-cum * Math.PI) / 180, 220);
    return turn < 0.5 ? null : <path key={i} d={`M ${fc.join(' ')} L ${p0.join(' ')} A 220 220 0 0 0 ${p1.join(' ')} Z`} fill={i % 2 ? '#b9acff' : OUT} stroke="#fff" strokeWidth={4} />;
  });
  const total = w(1, 'three hundred sixty');
  return (
    <AbsoluteFill>
      <Stage>
        <Shape v={A2} start={-1} />
        <SvgText x={A2C[0]} y={A2C[1]} size={58} color={EDGE}>n sides</SvgText>
        {range(6).map((i) => {
          const s = t0 + ((t1 - t0) * (i + 1 - TURN)) / 6;
          return <g key={i}><Ray v={A2} i={i + 1} len={90} start={s} /><ArcMark v={A2} i={i + 1} kind="out" start={s} r={62} /></g>;
        })}
        <polygon points={tri.join(' ')} fill={AMB} stroke="#fff" strokeWidth={5} />
        <circle cx={fc[0]} cy={fc[1]} r={220} fill="#fff" stroke={C.line} strokeWidth={6} />
        {wedges}
        <circle cx={fc[0]} cy={fc[1]} r={96} fill="#fff" opacity={ease(f, total, 8)} />
        <SvgText x={fc[0]} y={fc[1]} size={76} color={C.ink} o={ease(f, total, 8)}>360°</SvgText>
      </Stage>
      <Eq x={1400} y={690} center start={w(1, 'they add')} rev={total} pre="\text{all the turns} =" post={`360${D}`} size={66} />
    </AbsoluteFill>
  );
};

const EX = 1088; // right panel beside the bars
const avg = (last: number) => `\\text{average} = \\dfrac{0${D} + ${last}${D}}{2} =`;
const Extras: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const clr = at(scene, 2);
  const four = [w(0, 'zero'), w(0, 'four'), w(0, 'eight')];
  return (
    <AbsoluteFill>
      <Fade start={-1} end={clr}>
        <Bars n={7} step={4} start={w(0, 'the turns')} amberAt={w(0, 'an extra')} labAt={(i) => four[i] ?? w(0, 'so on') + (i - 3) * 5} pulseAt={w(0, 'smallest turn')} more />
      </Fade>
      <Tag x={BX} y={150} start={w(0, 'list the')} end={clr} color={EDGE}>all the turns = 360°</Tag>
      <Say x={870} y={240} start={w(0, 'smallest turn')} end={clr} size={56} color={OUT}>smallest turn (the same in each)</Say>
      <Say x={870} y={330} start={w(0, 'an extra')} end={clr} size={56} color={AMT}>+ extra: 0°, 4°, 8°, …</Say>
      <Eq x={870} y={500} start={w(1, 'convex means')} rev={w(1, 'above zero')} end={clr} pre="\text{convex: smallest turn}" post={`> 0${D}`} size={62} />
      <Eq x={870} y={630} start={w(1, 'extras alone')} rev={w(1, 'less than')} end={clr} pre="\text{so the extras add to}" post={`< 360${D}`} size={62} />

      <Fade start={clr}><Bars n={14} step={4} start={w(2, 'fourteen turns')} labAt={sweep(14, w(2, 'zero'), w(2, 'fifty two'))} /></Fade>
      <Tag x={BX} y={150} start={w(2, 'fourteen turns')} color={EDGE} size={60}>14 turns</Tag>
      <Eq x={EX} y={170} start={w(2, 'thirteen steps')} rev={w(2, 'fifty two')} pre={`13 \\times 4${D} =`} post={`52${D}`} size={62} />
      <Eq x={EX} y={280} start={w(3, 'their average')} rev={w(3, 'twenty six')} pre={avg(52)} post={`26${D}`} size={56} />
      <Eq x={EX} y={440} start={w(3, 'fourteen times')} rev={w(3, 'three hundred sixty four')} pre={`14 \\times 26${D} =`} post={`364${D}`} size={62} />
      <Eq x={EX} y={550} start={w(3, 'too much')} pre={`364${D} > 360${D}`} size={62} />
      <MarkIcon ok={false} x={1520} y={565} start={w(3, 'too much') + 8} size={64} />
      <Tag x={EX} y={690} start={w(3, 'more turns')} color={ERR} size={54}>more turns: even worse</Tag>
    </AbsoluteFill>
  );
};
const NotWhole: React.FC<Span & { x: number; y: number }> = ({ x, y, ...t }) => (
  <Fade {...t}><Say x={x} y={y} start={-1} color={ERR} size={58}>not whole</Say><MarkIcon ok={false} x={x + 300} y={y + 3} start={-1} size={64} /></Fade>
);
const Fit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const c1 = w(3, 'drop one'), ans = w(5, 'twelve');
  const s = pop(f, ans);
  return (
    <AbsoluteFill>
      <Bars n={13} step={4} start={w(0, 'thirteen turns')} labAt={sweep(13, w(0, 'zero'), w(0, 'forty eight'))} pulseAt={w(1, 'same starting')} dropAt={c1} share="8°" shareAt={w(4, 'eight degrees')} />
      <Tag x={BX} y={270} start={w(0, 'thirteen turns')} end={c1} color={EDGE} size={60}>13 turns</Tag>
      <MarkIcon ok={false} x={BX + 310} y={278} start={w(2, 'thirteen fails')} end={c1} size={76} />
      <Eq x={EX} y={140} start={w(0, 'average')} rev={w(0, 'twenty four')} end={c1} pre={avg(48)} post={`24${D}`} size={56} />
      <Eq x={EX} y={302} start={w(0, 'they add')} rev={w(0, 'three hundred twelve')} end={c1} pre={`13 \\times 24${D} =`} post={`312${D}`} size={62} />
      <Eq x={EX} y={407} start={w(1, 'that leaves')} rev={w(1, 'forty eight')} end={c1} pre={`360${D} - 312${D} =`} post={`48${D}`} size={62} />
      <Eq x={EX} y={530} start={w(1, 'split forty eight')} end={c1} pre={`\\dfrac{48${D}}{13}`} size={66} />
      <Say x={EX + 150} y={562} start={w(1, 'thirteen equal')} end={w(2, 'but forty')} size={54} color={OUT}>for each turn?</Say>
      <NotWhole x={EX + 150} y={560} start={w(2, "isn't whole")} end={c1} />
      <Tag x={EX} y={715} start={w(2, 'whole inside')} end={c1} size={50} color={OUT}>whole angles → whole turns</Tag>

      <Tag x={BX} y={270} start={c1 + 14} end={ans} color={EDGE} size={60}>one fewer than 13</Tag>
      <Eq x={EX} y={160} start={w(3, 'average')} rev={w(3, 'twenty two')} end={ans} pre={avg(44)} post={`22${D}`} size={56} />
      <Eq x={EX} y={320} start={w(3, 'they add')} rev={w(3, 'two hundred sixty four')} end={ans} pre="\text{extras add to}" post={`264${D}`} size={62} />
      <Eq x={EX} y={440} start={w(4, 'that leaves')} rev={w(4, 'ninety six')} end={ans} pre={`360${D} - 264${D} =`} post={`96${D}`} size={62} />
      <Tag x={EX} y={570} start={w(4, 'splits evenly')} end={ans} color={OUT} size={54}>splits evenly ✓</Tag>
      <Say x={EX} y={680} start={w(4, 'eight degrees')} end={ans} size={60} color={OUT}>8° for each turn</Say>

      <Fade start={ans}><ChoiceRow x={BX} y={250} right={ans} /></Fade>
      <Stage><Shape v={B12} start={ans + 2} dur={34} /></Stage>
      <div style={{ position: 'absolute', left: 1450, top: 445, transform: `translate(-50%, -50%) scale(${s})`, background: OK, color: '#fff', borderRadius: 44, padding: '14px 50px', fontSize: 96, fontWeight: 900, whiteSpace: 'nowrap', opacity: Math.min(1, s) }}>12 sides</div>
      <Confetti x={1450} y={445} start={ans} seed={7} />
      <Chime at={ans + 22} />
    </AbsoluteFill>
  );
};
const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const t8 = w(0, 'eight'), t52 = w(0, 'fifty two'), a128 = w(0, 'one hundred twenty eight'), a172 = w(0, 'one hundred seventy two');
  const rows: [string, number][] = [['all whole', w(1, 'all whole')], ['all under 180°', w(1, 'under one')], ['they close up', w(1, 'they close')]];
  return (
    <AbsoluteFill>
      <Stage>
        <Shape v={B12} start={-1} />
        <Ray v={B12} i={1} start={t8 - 6} len={130} /><ArcMark v={B12} i={1} kind="out" start={t8} r={104} />
        <Ray v={B12} i={0} start={t52 - 6} len={110} /><ArcMark v={B12} i={0} kind="out" start={t52} r={60} />
        <SvgText x={1540} y={730} color={OUT} o={win(f, t8)}>8°</SvgText>
        <SvgText x={1398} y={765} color={OUT} o={win(f, t52)}>52°</SvgText>
        <ArcMark v={B12} i={0} kind="in" start={a128} r={38} /><ArcMark v={B12} i={1} kind="in" start={a172} r={38} />
        <SvgText x={1270} y={618} color="#089a65" o={win(f, a128)}>128°</SvgText>
        <SvgText x={1412} y={618} color="#089a65" o={win(f, a172)}>172°</SvgText>
      </Stage>
      <Say x={120} y={165} start={t8 - 10} color={OUT} size={56}>turns: 8° to 52°</Say>
      <Eq x={120} y={270} start={w(0, 'inside angles')} rev={a128} pre={`180${D} - 52${D} =`} post={`128${D}`} size={64} />
      <Eq x={120} y={370} start={w(0, 'inside angles')} rev={a172} pre={`180${D} - 8${D} =`} post={`172${D}`} size={64} />
      {rows.map(([t, s], k) => <Fade key={t} start={s}><MarkIcon ok x={120} y={515 + k * 100} start={-1} size={68} /><Say x={215} y={515 + k * 100} start={-1} size={58}>{t}</Say></Fade>)}
    </AbsoluteFill>
  );
};

// ---------- sol2 ----------
const LX = 1080; // middle of the angle line
const HALF = 520;
const LY = 650;
const Bracket: React.FC<Span & { x0: number; x1: number; y: number; dir: 1 | -1; color: string }> = ({ x0, x1, y, dir, color, start, end }) => (
  <path d={`M ${x0} ${y} v ${20 * dir} H ${x1} v ${-20 * dir}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={win(useCurrentFrame(), start, end)} />
);
/** The angles in order on a line, average in the middle. */
const AngleLine: React.FC<Span & { n: number; mid?: number }> = ({ n, mid, start, end }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={win(f, start, end)}>
      <line x1={LX - HALF} y1={LY} x2={LX + HALF} y2={LY} stroke={C.muted} strokeWidth={7} />
      {range(n).map((i) => <circle key={i} cx={LX - HALF + (2 * HALF * i) / (n - 1)} cy={LY} r={17} fill={IN} />)}
      {mid !== undefined && <circle cx={LX} cy={LY} r={17 + 10 * ease(f, mid, 10)} fill={ease(f, mid, 10) > 0.3 ? AMB : IN} />}
    </g>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const E = (i: number) => at(scene, i);
  const fan = w(1, 'you get');
  const e14 = w(5, 'sides'), e13 = w(6, 'one thousand');
  const cols = [IN, OUT, C.blue, AMB];
  const queue: [number, number, number, number, boolean][] = [[14, 3, 165, w(4, 'over one hundred'), false], [13, 5, 325, w(5, "that isn't"), false], [12, 6, 485, w(6, 'everything fits'), true]];
  const qStart = w(0, 'choices');
  return (
    <AbsoluteFill>
      {/* the queue: middle of the stage first, then a column on the left */}
      <Fade start={w(0, 'test the')} end={E(1)}>
        <Say x={960} y={200} center start={-1} size={64} color={IN}>test the inside-angle sum</Say>
        {[14, 13, 12].map((v, k) => <Tag key={v} x={600 + k * 360} y={400} center start={qStart + k * 6} color={v === 14 && f >= w(0, 'biggest first') ? OUT : EDGE} size={110}>{v}</Tag>)}
      </Fade>
      <Fade start={E(1)} end={E(3)}>
        <Stage>
          <Shape v={A2} start={E(1)} dur={34} />
          {range(4).map((k) => <polygon key={k} points={[A2[0], A2[k + 1], A2[k + 2]].map((p) => p.join(',')).join(' ')} fill={cols[k]} fillOpacity={0.25} stroke={cols[k]} strokeWidth={6} strokeLinejoin="round" opacity={ease(f, w(1, 'into triangles') + k * 12, 10)} />)}
        </Stage>
        <Say x={A2C[0]} y={750} center start={w(1, 'n sides')} size={58} color={EDGE}>n sides</Say>
        <Eq x={860} y={280} start={fan} rev={w(1, 'n minus two')} pre="\text{triangles} =" post="n - 2" size={62} />
        <Eq x={860} y={400} start={w(2, 'each triangle')} rev={w(2, 'one hundred eighty')} pre="\text{each triangle} =" post={`180${D}`} size={62} />
        <Eq x={860} y={540} start={w(2, 'inside angles')} rev={w(2, 'n minus two')} pre="\text{inside sum} =" post={`(n - 2) \\times 180${D}`} size={62} />
      </Fade>
      {queue.map(([v, l, y, m, ok]) => (
        <Fade key={v} start={E(3)}>
          <Tag x={90} y={y} start={-1} color={f >= E(l) && f < (l === 3 ? E(5) : E(l + 1)) ? OUT : '#9aa3b5'} size={72}>{v}</Tag>
          <MarkIcon ok={ok} x={270} y={y + 22} start={m} size={72} />
        </Fade>
      ))}
      {/* 14 */}
      <Eq x={440} y={170} start={w(3, 'twelve triangles')} rev={w(3, 'two thousand')} end={e14} pre={`14 \\text{ sides:}\\quad 12 \\times 180${D} =`} post={`2160${D}`} size={62} />
      <Eq x={440} y={290} start={w(3, 'the average')} rev={w(3, 'a bit over')} end={e14} pre={`\\text{average} = \\dfrac{2160${D}}{14},`} post={`\\text{ a bit over } 154${D}`} size={62} />
      <Stage>
        <AngleLine n={14} start={w(4, 'first to')} end={e14} />
        <Bracket x0={LX - HALF} x1={LX + HALF} y={LY + 34} dir={1} color={OUT} start={w(4, 'fifty two')} end={e14} />
        <Bracket x0={LX} x1={LX + HALF} y={LY - 34} dir={-1} color={AMB} start={w(4, 'twenty six')} end={e14} />
        <line x1={LX} y1={LY - 30} x2={LX} y2={LY + 24} stroke={AMB} strokeWidth={9} strokeLinecap="round" opacity={win(f, w(4, 'twenty six'), e14)} />
        <g opacity={win(f, w(4, "that's over"), e14)}>
          <line x1={LX + HALF - 32} y1={LY - 100} x2={LX + HALF - 32} y2={LY + 30} stroke={ERR} strokeWidth={10} strokeLinecap="round" />
        </g>
      </Stage>
      <Say x={LX} y={LY + 66} center start={w(4, 'fifty two')} end={e14} color={OUT}>52° from first to last</Say>
      <Say x={LX + HALF / 2 - 20} y={LY - 125} center start={w(4, 'twenty six')} end={e14} color={AMT}>+26°</Say>
      <Say x={LX - 120} y={LY - 100} center start={w(4, 'twenty six')} end={e14} size={50}>average</Say>
      <Say x={LX + HALF - 32} y={LY - 170} center start={w(4, "that's over")} end={e14} color={ERR} size={56}>180° limit</Say>
      <Say x={LX + HALF + 34} y={LY - 30} start={w(4, 'over one hundred')} end={e14} color={ERR} size={50}>past it!</Say>
      {/* 13 */}
      <Eq x={440} y={170} start={e14} rev={w(5, 'one thousand')} end={e13} pre={`13 \\text{ sides:}\\quad 11 \\times 180${D} =`} post={`1980${D}`} size={62} />
      <Eq x={440} y={290} start={w(5, 'the middle')} end={e13} pre={`\\text{middle angle} = \\dfrac{1980${D}}{13}`} size={62} />
      <NotWhole x={1190} y={328} start={w(5, "that isn't")} end={e13} />
      <Stage><AngleLine n={13} start={e14} mid={w(5, 'middle angle')} end={e13} /></Stage>
      <Say x={LX} y={LY + 50} center start={w(5, 'the average')} end={e13} color={AMT}>middle = average</Say>
      {/* 12 */}
      <Eq x={440} y={170} start={e13} rev={e13 + 12} end={E(7)} pre={`12 \\text{ sides:}\\quad 10 \\times 180${D} =`} post={`1800${D}`} size={62} />
      <Eq x={440} y={290} start={w(6, 'average')} rev={w(6, 'one hundred fifty')} end={E(7)} pre={`\\text{average} = \\dfrac{1800${D}}{12} =`} post={`150${D}`} size={62} />
      <Stage>
        <AngleLine n={12} start={e13} end={E(7)} />
        <line x1={LX} y1={LY - 30} x2={LX} y2={LY + 30} stroke={AMB} strokeWidth={9} strokeLinecap="round" opacity={win(f, w(6, 'one hundred fifty'), E(7))} />
        <Bracket x0={LX - HALF} x1={LX - 8} y={LY - 40} dir={-1} color={AMB} start={w(6, 'twenty two')} end={E(7)} />
        <Bracket x0={LX + 8} x1={LX + HALF} y={LY - 40} dir={-1} color={AMB} start={w(6, 'twenty two')} end={E(7)} />
      </Stage>
      <Say x={LX} y={LY + 44} center start={w(6, 'one hundred fifty')} end={E(7)} color={AMT}>150°</Say>
      <Say x={LX - HALF / 2} y={LY - 130} center start={w(6, 'twenty two')} end={E(7)} color={AMT}>−22°</Say>
      <Say x={LX + HALF / 2} y={LY - 130} center start={w(6, 'twenty two')} end={E(7)} color={AMT}>+22°</Say>
      <Say x={LX - HALF} y={LY + 44} center start={w(6, 'away')} end={E(7)} color="#089a65">128°</Say>
      <Say x={LX + HALF} y={LY + 44} center start={w(6, 'away')} end={E(7)} color="#089a65">172°</Say>
      <Say x={LX} y={290} center start={w(7, 'when would')} size={64}>When to use it?</Say>
      <Tag x={LX} y={410} center start={w(7, 'to test')} color={IN} size={80}>test one choice fast</Tag>
    </AbsoluteFill>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<Span & { color?: string; children: React.ReactNode }> = ({ color = ERR, children, ...t }) => (
  <Fade {...t}>
    <div style={{ position: 'absolute', left: 60, top: 130, width: 1800, height: 690, boxSizing: 'border-box', borderRadius: 36, border: `7px solid ${color}`, background: '#fff' }} />
    {children}
  </Fade>
);
const Turns: React.FC<{ y: number; first: number; n: number; start: number; lit: number }> = ({ y, first, n, start, lit }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(n).map((i) => (
        <div key={i} style={{ position: 'absolute', left: 390 + i * 104, top: y, width: 94, height: 88, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${OUT}`, background: i === 0 && f >= lit ? OUT : undefined, color: i === 0 && f >= lit ? '#fff' : OUT, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start + i, 8) }}>{first + 4 * i}</div>
      ))}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const E = (i: number) => at(scene, i);
  const rung = (v: number) => 735 - (v - 9) * 160;
  const climb = ease(f, w(3, 'leave') + 6, 30);
  const great = ease(f, w(3, 'greatest number'), 12);
  const cy = rung(9 + climb) - 42;
  return (
    <AbsoluteFill>
      <TrapCard start={w(0, 'choice d')} end={w(1, 'e')}>
        <Tag x={110} y={175} start={-1} color={ERR} size={72}>D&nbsp; 13</Tag>
        <Say x={160} y={360} start={w(0, 'convex test')} size={62}>every angle under 180°?</Say>
        <MarkIcon ok x={940} y={362} start={w(0, 'convex test') + 10} size={72} />
        <Say x={160} y={520} start={w(0, 'never check')} size={62}>every angle whole?</Say>
        <MarkIcon ok={false} x={940} y={522} start={w(0, 'never check') + 10} size={72} />
        <Eq x={1100} y={485} start={w(0, 'never check')} pre={`\\text{smallest turn} = \\dfrac{48${D}}{13}`} size={62} />
      </TrapCard>
      <TrapCard start={w(1, 'e')} end={E(2)}>
        <Tag x={110} y={175} start={-1} color={ERR} size={72}>E&nbsp; 14</Tag>
        <Say x={160} y={320} start={w(1, 'extras alone')} color={AMT} size={58}>extras alone: 364°</Say>
        <Stage>
          <rect x={160} y={420} width={1400 * ease(f, w(1, 'near miss'), 26)} height={90} rx={12} fill={AMB} />
          <rect x={1560} y={420} width={70 * ease(f, w(1, 'four degrees'), 14)} height={90} fill={ERR} />
          <line x1={1560} y1={390} x2={1560} y2={540} stroke={C.ink} strokeWidth={8} strokeLinecap="round" opacity={ease(f, w(1, 'near miss'), 10)} />
        </Stage>
        <Say x={1560} y={325} center start={w(1, 'near miss')} size={54}>360°</Say>
        <Eq x={160} y={620} start={w(1, 'go four')} rev={w(1, 'four degrees')} pre={`364${D} - 360${D} =`} post={`4${D} \\text{ too much}`} size={66} postColor={ERR} />
      </TrapCard>
      <TrapCard start={w(2, 'choices a')} end={w(3, 'leave')} color={OUT}>
        {[{ l: 'A', n: 9, y: 230, t: 24, a: w(2, 'nine and'), b: w(2, 'nine turns'), c: w(2, 'twenty four') }, { l: 'B', n: 10, y: 530, t: 18, a: w(2, 'ten really'), b: w(2, 'ten turns'), c: w(2, 'eighteen') }].map((r) => (
          <div key={r.l}>
            <Tag x={100} y={r.y - 10} start={r.a} color={OUT} size={66}>{r.l}&nbsp; {r.n}</Tag>
            <Say x={390} y={r.y - 72} start={r.b} color={OUT}>{r.n} turns (degrees)</Say>
            <Turns y={r.y + 8} first={r.t} n={r.n} start={r.b} lit={r.c} />
            <Say x={390} y={r.y + 116} start={r.b + 12} size={52}>all whole, and they add to 360</Say>
            <MarkIcon ok x={1480} y={r.y + 18} start={w(2, 'do work')} size={68} color={OUT} />
            <Say x={1565} y={r.y + 18} start={w(2, 'do work')} color={OUT} size={56}>works</Say>
          </div>
        ))}
      </TrapCard>
      <TrapCard start={w(3, 'leave')} color={OUT}>
        <Eq x={120} y={190} start={-1} pre={`\\text{11 turns, extras: } 11 \\times 20${D} = 220${D}`} size={58} />
        <Eq x={120} y={320} start={w(3, 'leave')} rev={w(3, 'one hundred forty')} pre={`360${D} - 220${D} =`} post={`140${D}`} size={62} />
        <Eq x={120} y={455} start={w(3, "won't split")} pre={`\\dfrac{140${D}}{11}`} size={66} />
        <NotWhole x={310} y={490} start={w(3, "won't split") + 8} />
        <Tag x={120} y={680} start={w(3, 'stop there')} color={ERR} size={52}>stopping at 10 misses one!</Tag>
        <Stage>
          <line x1={1300} y1={190} x2={1300} y2={800} stroke={EDGE} strokeWidth={12} strokeLinecap="round" />
          <line x1={1500} y1={190} x2={1500} y2={800} stroke={EDGE} strokeWidth={12} strokeLinecap="round" />
          {[9, 10, 11, 12].map((v) => <line key={v} x1={1300} y1={rung(v)} x2={1500} y2={rung(v)} stroke={v === 11 ? ERR : EDGE} strokeWidth={12} strokeDasharray={v === 11 ? '22 18' : undefined} />)}
          <g transform={`translate(1400 ${cy})`}>
            <circle cx={0} cy={-52} r={24} fill={AMB} /><path d="M 0 -28 V 6 M 0 6 L -20 36 M 0 6 L 20 36 M -28 -26 L 0 -8 L 28 -26" stroke={AMB} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
        </Stage>
        {[9, 10, 11, 12].map((v) => (
          <div key={v}>
            <Say x={1225} y={rung(v) - 36} center start={-1} size={60} color={v === 12 && great > 0.5 ? OK : C.ink}>{v}</Say>
            <MarkIcon ok={v !== 11} x={1535} y={rung(v) - 32} start={v === 12 ? w(3, 'the greatest') : v === 11 ? w(3, "won't split") : -1} size={64} color={v < 11 ? OUT : undefined} />
          </div>
        ))}
        <Say x={1620} y={rung(12) - 34} start={w(3, 'greatest number')} color={OK} size={50}>greatest</Say>
      </TrapCard>
    </AbsoluteFill>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ s: number[] }> = ({ s }) => {
  const f = useCurrentFrame();
  const row = (t: number): React.CSSProperties => ({ opacity: win(f, t), marginTop: 18 });
  return (
    <Card x={920} y={130} w={940} style={{ fontSize: 54, fontWeight: 800, padding: '26px 40px' }}>
      <div>A <b>convex</b> polygon. Every inside angle is a <span style={{ color: '#089a65' }}>whole number</span> of degrees.</div>
      <div style={row(s[0])}>Each angle is <span style={{ color: AMT }}>6° more</span> than the one before.</div>
      <div style={{ ...row(s[1]), color: OUT }}>Greatest number of sides?</div>
    </Card>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const six = wf(scene, 1, 'six degrees');
  return (
    <AbsoluteFill>
      <Stage><Chain id="cv" label="+6°" labelAt={[six, six + 10]} /></Stage>
      <VCard s={[wf(scene, 1, 'each angle'), wf(scene, 1, "what's the")]} />
    </AbsoluteFill>
  );
};
const Try2: SceneComponent = ({ scene }) => {
  return (
    <AbsoluteFill>
      <Stage><Chain id="cw" label="+6°" s={0.8} at={[0, 170]} /></Stage>
      <Card x={60} y={128} w={1800}>A <b>convex</b> polygon. Every inside angle is a <span style={{ color: '#089a65' }}>whole number</span> of degrees, and each angle is <span style={{ color: AMT }}>6° more</span> than the one before. What is the <span style={{ color: OUT }}>greatest number of sides</span>?</Card>
      <Countdown scene={scene} seconds={5} x={1300} y={590} tick={TICK} />
    </AbsoluteFill>
  );
};
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const e0 = at(scene, 1), e1 = at(scene, 2), ans = w(4, 'ten sides'), box = w(3, 'so the');
  const s = pop(f, ans);
  return (
    <AbsoluteFill>
      <Fade start={-1} end={e0}><Bars n={12} step={6} start={2} labAt={sweep(12, w(0, 'zero'), w(0, 'sixty six'))} /></Fade>
      <Tag x={BX} y={150} start={2} end={e0} color={EDGE} size={60}>12 turns</Tag>
      <Eq x={EX} y={180} start={w(0, 'average')} rev={w(0, 'thirty three')} end={e0} pre={avg(66)} post={`33${D}`} size={56} />
      <Eq x={EX} y={340} start={w(0, "that's three")} rev={w(0, 'three hundred ninety six')} end={e0} pre={`12 \\times 33${D} =`} post={`396${D}`} size={62} />
      <Eq x={EX} y={460} start={w(0, 'too much')} end={e0} pre={`396${D} > 360${D}`} size={62} />
      <MarkIcon ok={false} x={1520} y={475} start={w(0, 'too much') + 8} end={e0} size={64} />
      <Tag x={EX} y={600} start={w(0, 'more turns')} end={e0} color={ERR} size={54}>more turns: even worse</Tag>

      <Fade start={e0}><Bars n={11} step={6} start={-1} amberAt={-1} labAt={sweep(11, w(1, 'zero'), w(1, 'sixty'))} dropAt={e1} share="9°" shareAt={w(2, 'nine degrees')} /></Fade>
      <Tag x={BX} y={250} start={w(1, 'eleven turns')} end={e1} color={EDGE} size={60}>11 turns</Tag>
      <Eq x={EX} y={150} start={w(1, 'average')} rev={w(1, 'thirty')} end={e1} pre={avg(60)} post={`30${D}`} size={56} />
      <Eq x={EX} y={310} start={w(1, "that's three")} rev={w(1, 'three hundred thirty')} end={e1} pre={`11 \\times 30${D} =`} post={`330${D}`} size={62} />
      <Eq x={EX} y={430} start={w(1, 'thirty is left')} rev={w(1, 'thirty is left')} end={e1} pre={`360${D} - 330${D} =`} post={`30${D}`} size={62} />
      <Eq x={EX} y={560} start={w(1, "won't split")} end={e1} pre={`\\dfrac{30${D}}{11}`} size={66} />
      <NotWhole x={EX + 150} y={592} start={w(1, "won't split") + 8} end={e1} />

      <Tag x={BX} y={250} start={e1 + 14} end={ans} color={EDGE} size={60}>one fewer than 11</Tag>
      <Eq x={EX} y={170} start={w(2, 'they add')} rev={w(2, 'two hundred seventy')} pre="\text{extras add to}" post={`270${D}`} size={62} />
      <Eq x={EX} y={280} start={w(2, 'ninety is')} rev={w(2, 'ninety is')} pre={`360${D} - 270${D} =`} post={`90${D}`} size={62} />
      <Say x={EX} y={390} start={w(2, 'nine degrees')} size={60} color={OUT}>9° for each turn ✓</Say>
      <Fade start={box}>
        <div style={{ position: 'absolute', left: EX, top: 540, width: 620, height: 190, boxSizing: 'border-box', borderRadius: 40, border: `7px dashed ${OK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, color: C.muted }}>{f < ans ? '?' : ''}</div>
      </Fade>
      <div style={{ position: 'absolute', left: EX, top: 540, width: 620, height: 190, borderRadius: 40, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${s})`, opacity: Math.min(1, s) }}>10 sides</div>
      <Confetti x={EX + 310} y={620} start={ans} seed={5} />
      <Chime at={lineEnd(scene, 4) - 4} />
    </AbsoluteFill>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  return (
    <AbsoluteFill>
      <Bars n={7} step={4} start={-1} amberAt={-1} labAt={() => -1} liftAt={w(0, 'take out')} pulseAt={w(1, 'equally')} more />
      <Eq x={870} y={190} start={w(0, 'the turns')} rev={w(0, 'three hundred sixty')} pre="\text{all the turns} =" post={`360${D}`} size={66} />
      <Say x={870} y={320} start={w(0, 'take out')} size={60} color={AMT}>1. Take out the extras</Say>
      <Say x={870} y={440} start={w(1, 'then share')} size={60} color={OUT}>2. Share what's left equally</Say>
      <Tag x={870} y={580} start={w(1, 'above zero')} color={OUT} size={56}>each share &gt; 0°</Tag>
      <Tag x={870} y={700} start={w(1, 'it must')} color={OUT} size={56}>each share whole</Tag>
      <SignOff start={w(2, 'next time')} text="Happy strolling!" />
    </AbsoluteFill>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, sol1: Sol1, 'sol1-walk': Walk, 'sol1-extras': Extras, 'sol1-fit': Fit,
  'sol1-check': Check, sol2: Sol2, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VA, recap: Recap,
};
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Many', <span key="c" style={{ color: ERR }}>Corners?</span>]}>
    <svg viewBox="150 160 640 610" style={{ width: '100%', height: '100%' }}><Chain id="cth" size={84} /></svg>
  </ThumbFrame>
);
