import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-heads-tails-heads-wait';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const HC = '#0cc281';
const TC = '#9aa3ad';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken occurrence of a word (exact token) in line i, from words.json. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === word) {
      if (seen++ === nth) return s.lines[i].from + fr + off;
    }
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (strings are KaTeX, nodes are plain text of size `ns`). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; ns?: number; center?: boolean; color?: string; lastColor?: string; end?: number; hl?: [number, number, number] }> = ({
  x, y, parts, size = 60, ns = 52, center = false, color = C.ink, lastColor, end = INF, hl,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => {
        const pulse = hl && hl[0] === i ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - hl[1]) / hl[2]))) : 0;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: ns, fontWeight: 800, color: C.ink, background: pulse > 0.02 ? `rgba(245,159,10,${0.35 * pulse})` : 'transparent', borderRadius: 14, padding: '0 8px' }}>
            {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
          </span>
        );
      })}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- coins ----------
type K = 'H' | 'T' | '?';
const CoinView: React.FC<{ k: K; size: number; glow?: boolean; mirror?: boolean; style?: React.CSSProperties }> = ({ k, size, glow = false, mirror = false, style }) => {
  const q = k === '?';
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', boxSizing: 'border-box', background: k === 'H' ? HC : k === 'T' ? TC : '#fff', color: q ? VIO : '#fff', border: q ? `6px dashed ${VIO}` : 'none',
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, Math.round(size * 0.56)), fontWeight: 900,
      boxShadow: glow ? `0 0 0 8px rgba(245,159,10,0.55), 0 3px 10px rgba(30,40,80,0.18)` : '0 3px 10px rgba(30,40,80,0.18)', ...style }}>
      <span style={{ display: 'block', transform: mirror ? 'rotateY(180deg)' : 'none' }}>{k}</span>
    </div>
  );
};

const Coin: React.FC<{ k: K; x: number; y: number; size?: number; start?: number; end?: number; to?: K; flipAt?: number; glowFrom?: number; glowTo?: number; dim?: number; rot?: number }> = ({
  k, x, y, size = 96, start = 0, end = INF, to, flipAt = INF, glowFrom = INF, glowTo = INF, dim = 1, rot = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = to ? ease(f, flipAt, 16) : 0;
  const back = p > 0.5;
  return (
    <CoinView k={back && to ? to : k} size={size} mirror={back} glow={f >= glowFrom && f < glowTo}
      style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * dim, transform: `scale(${Math.min(1, pop(f, start))}) rotateY(${p * 180}deg) rotate(${rot}deg)` }} />
  );
};

const CoinRow: React.FC<{ x: number; y: number; letters: K[]; size?: number; gap?: number; starts?: number[]; end?: number; dim?: number; glows?: Record<number, [number, number]> }> = ({
  x, y, letters, size = 96, gap = 12, starts, end = INF, dim = 1, glows = {},
}) => (
  <>
    {letters.map((k, i) => (
      <Coin key={i} k={k} x={x + i * (size + gap)} y={y} size={size} start={starts ? starts[i] : 0} end={end} dim={dim} glowFrom={glows[i]?.[0]} glowTo={glows[i]?.[1]} />
    ))}
  </>
);

/** A target pill: three coins in a white capsule. `midTo` flips the middle coin at `midAt`. */
const TPill: React.FC<{ x: number; y: number; letters: K[]; size?: number; start?: number; end?: number; midTo?: K; midAt?: number; bc?: string; dim?: number }> = ({
  x, y, letters, size = 88, start = 0, end = INF, midTo, midAt = INF, bc = C.line, dim = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = 3 * size + 2 * 10 + 36;
  const h = size + 28;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `4px solid ${bc}`, borderRadius: h / 2, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }}>
      {letters.map((k, i) => (
        <Coin key={i} k={k} x={14 + i * (size + 10)} y={10} size={size} start={start} to={i === 1 ? midTo : undefined} flipAt={midAt} />
      ))}
    </div>
  );
};

// ---------- state boxes ----------
const SBox: React.FC<{ x: number; y: number; pair: string; letter?: string; letterAt?: number; start?: number; end?: number; glowFrom?: number; glowTo?: number; dim?: number; tag?: string; w?: number; h?: number }> = ({
  x, y, pair, letter, letterAt = INF, start = 0, end = INF, glowFrom = INF, glowTo = INF, dim = 1, tag, w = 300, h = 230,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = f >= glowFrom && f < glowTo;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${g ? AMB : C.line}`, borderRadius: 28, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim,
      boxShadow: g ? '0 0 0 8px rgba(245,159,10,0.25)' : '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${Math.min(1, pop(f, start))})` }}>
      {pair.split('').map((k, i) => (
        <Coin key={i} k={k as K} x={(w - 12 - 186) / 2 + i * 98} y={20} size={88} start={start} />
      ))}
      {letter && (
        <div style={{ position: 'absolute', left: tag ? 56 : 0, width: tag ? 90 : '100%', textAlign: 'center', top: 118, fontSize: 96, lineHeight: 1.05, fontStyle: 'italic', fontWeight: 900, color: VIO, opacity: ease(f, letterAt, 8), transform: `scale(${0.7 + 0.3 * Math.min(1, pop(f, letterAt))})` }}>{letter}</div>
      )}
      {tag && letter && <div style={{ position: 'absolute', left: 150, top: 150, fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, letterAt + 6, 8) }}>{tag}</div>}
    </div>
  );
};

// ---------- arrows ----------
const Arr: React.FC<{ pts: [number, number, number, number]; curve?: string; ang?: number; start: number; end?: number; color?: string }> = ({ pts, curve, ang, start, end = INF, color = MET }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x1, y1, x2, y2] = pts;
  const p = ease(f, start, 14);
  const a = ang ?? (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <path d={curve ?? `M ${x1} ${y1} L ${x2} ${y2}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
      {p > 0.9 && <polygon points="0,0 -28,-15 -28,15" fill={color} transform={`translate(${x2} ${y2}) rotate(${a})`} />}
    </svg>
  );
};

type Edge = { pts: [number, number, number, number]; curve?: string; ang?: number; lab: string; lx: number; ly: number; stop?: number };
const GE: Record<string, Edge> = {
  HT_H: { pts: [350, 710, 350, 746], lab: 'H ½', lx: 560, ly: 755, stop: 350 },
  HT_T: { pts: [260, 480, 260, 392], lab: 'T ½', lx: 140, ly: 420 },
  HH_H: { pts: [790, 710, 790, 746], lab: 'H ½', lx: 980, ly: 755, stop: 790 },
  HH_T: { pts: [640, 595, 502, 595], lab: 'T ½', lx: 571, ly: 525 },
  TH_H: { pts: [790, 390, 790, 478], lab: 'H ½', lx: 890, ly: 415 },
  TH_T: { pts: [690, 390, 480, 478], lab: 'T ½', lx: 555, ly: 335 },
  TT_H: { pts: [500, 275, 638, 275], lab: 'H ½', lx: 569, ly: 205 },
  TT_T: { pts: [200, 335, 200, 215], curve: 'M 200 335 C 90 335, 90 215, 198 215', ang: 0, lab: 'T ½', lx: 62, ly: 345 },
};
const GEdge: React.FC<{ e: string; start: number; end?: number }> = ({ e, start, end = INF }) => {
  const g = GE[e];
  const col = e.endsWith('_H') ? GRN : TC;
  return (
    <>
      <Arr pts={g.pts} curve={g.curve} ang={g.ang} start={start} end={end} color={col} />
      <Label x={g.lx} y={g.ly} start={start + 4} end={end} size={52} weight={900} color={col}>{g.lab}</Label>
      {g.stop !== undefined && <Chip x={g.stop} y={750} center start={start + 8} end={end} color={OK} size={48}>STOP</Chip>}
    </>
  );
};
const GRID: [string, string, number, number][] = [['TT', 'F', 200, 160], ['TH', 'x', 640, 160], ['HT', 'y', 200, 480], ['HH', 'z', 640, 480]];

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 140, w, sz, start = 0, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {mk(m1, 'A fair coin is flipped')} until the last three flips are either {mk(m2, 'heads, tails, heads')} or {mk(m3, 'heads, heads, heads')}. What is the {mk(m4, 'expected number of flips')}?
    </div>
  );
};
const CH = ['5', '6', T`\dfrac{34}{5}`, '7', '8'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, alignItems: 'center', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? Math.max(0.94, pop(f, greenAt)) : 1;
        const col = green ? '#fff' : C.ink;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: col, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : MET, fontSize: Math.max(48, size - 8) }}>{'ABCDE'[i]}</span>
            {i === 2 ? <Tex tex={c} size={size} color={col} /> : c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const HTH: K[] = ['H', 'T', 'H'];
const HHH: K[] = ['H', 'H', 'H'];
const HHT: K[] = ['H', 'H', 'T'];
const HTT: K[] = ['H', 'T', 'T'];

// ---------- intro ----------
const SEQ: K[] = ['T', 'H', 'T', 'T', 'H', 'H', 'T', 'T', 'H', 'T', 'T'];
const Intro: SceneComponent = ({ scene }) => {
  const pa = wd(scene, 0, 'patterns');
  return (
    <>
      <TPill x={480} y={170} letters={HTH} start={pa} />
      <TPill x={880} y={170} letters={HHH} start={pa + 4} />
      <CoinRow x={100} y={420} letters={SEQ} starts={SEQ.map((_, i) => i * 12)} />
      <Label x={1560} y={430} start={wd(scene, 0, 'flips')} size={100} weight={900} color={VIO}>? flips</Label>
      <Chip x={800} y={620} center start={wd(scene, 0, 'expect')} color={VIO} size={68}>Comment your guess!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wd(scene, 3, 'five'), wd(scene, 3, 'six'), wd(scene, 3, 'thirty-four'), wd(scene, 3, 'seven'), wd(scene, 3, 'eight')];
  return (
    <>
      <CoinRow x={100} y={420} letters={SEQ} starts={SEQ.map(() => -30)} end={14} />
      <QCard y={140} w={1800} sz={52} start={8} m1={wd(scene, 1, 'fair')} m2={wd(scene, 2, 'heads')} m3={wd(scene, 2, 'heads', 3)} m4={wd(scene, 3, 'expected')} />
      <TPill x={120} y={440} letters={HTH} start={wd(scene, 2, 'heads')} />
      <TPill x={520} y={440} letters={HHH} start={wd(scene, 2, 'heads', 3)} />
      <ChoiceRow x={120} y={640} size={60} start={22} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard y={130} w={1800} sz={48} start={-30} />
    <ChoiceRow x={60} y={385} size={48} start={-30} />
    <EqSplit x={100} y={545} parts={[[W('Expected ='), wd(scene, 0, 'expected')], [W('average number of flips'), wd(scene, 0, 'average')], [W('over many games'), wd(scene, 0, 'over')]]} ns={54} />
    <EqSplit x={100} y={650} parts={[[W('Either pattern ends the game'), wd(scene, 1, 'either')]]} ns={54} />
    <TPill x={1130} y={625} letters={HTH} start={wd(scene, 1, 'pattern')} />
    <TPill x={1480} y={625} letters={HHH} start={wd(scene, 1, 'pattern', 0, 5)} />
    <EqSplit x={100} y={775} parts={[[W('Every flip counts,'), wd(scene, 1, 'every')], [W('including the last one'), wd(scene, 1, 'last')]]} ns={54} />
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={140} w={1240} sz={48} start={-30} />
    <ChoiceRow x={60} y={500} size={48} start={-30} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the key ----------
const Key: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const any = wd(scene, 0, 'anything');
  return (
    <>
      <Win from={0} to={L2}>
        <TPill x={360} y={190} letters={HTH} size={120} start={wd(scene, 0, 'patterns')} midTo="?" midAt={any} />
        <TPill x={360} y={390} letters={HHH} size={120} start={wd(scene, 0, 'patterns', 0, 4)} midTo="?" midAt={any} />
        <EqSplit x={860} y={330} ns={68} parts={[[W('heads'), wd(scene, 0, 'heads')], [<V key="a">anything</V>, any], [W('heads'), wd(scene, 0, 'heads', 1)]]} />
      </Win>
      <Win from={L2} to={INF}>
        <Coin k="H" x={500} y={340} size={140} start={L2} glowFrom={wd(scene, 1, 'heads')} />
        <Coin k="?" x={660} y={340} size={140} start={L2} />
        <Coin k="H" x={820} y={340} size={140} start={L2} glowFrom={wd(scene, 1, 'heads', 1)} />
        <Arr pts={[570, 325, 890, 325]} curve="M 570 325 C 570 190, 890 190, 890 325" ang={90} start={wd(scene, 1, 'two')} color={VIO} />
        <Label x={730} y={130} start={wd(scene, 1, 'two')} size={60} weight={900} color={VIO}>2 flips later</Label>
        <Chip x={1060} y={365} start={wd(scene, 1, 'heads', 1)} color={OK} size={64}>STOP</Chip>
        <EqSplit x={960} y={560} center ns={60} parts={[[W('a heads lands exactly'), wd(scene, 1, 'heads')], [W('2'), wd(scene, 1, 'two')], [W('flips after another heads'), wd(scene, 1, 'flips')]]} />
      </Win>
    </>
  );
};

// ---------- solution 1: boxes ----------
const Boxes: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const g0 = wd(scene, 0, 'two');
  const la = [wd(scene, 1, 'f'), wd(scene, 1, 'x'), wd(scene, 1, 'y'), wd(scene, 1, 'z')];
  return (
    <>
      {GRID.map(([pair, v, x, y], k) => (
        <SBox key={pair} x={x} y={y} pair={pair} start={g0 + k * 8} letter={v} letterAt={la[k]} tag={k === 0 ? 'start' : undefined}
          glowFrom={k === 0 ? wd(scene, 0, 'tails') : la[k]} glowTo={k === 0 ? L2 : la[k] + 45} />
      ))}
      <EqSplit x={1000} y={190} ns={60} parts={[[W('Only the last'), wd(scene, 0, 'only')], [W('2'), g0], [W('flips matter'), wd(scene, 0, 'flips')]]} />
      <EqSplit x={1000} y={320} ns={54} parts={[[W('= start'), wd(scene, 0, 'start')], [W('(no heads to build on)'), wd(scene, 0, 'no')]]} />
      <EqSplit x={1000} y={470} ns={56} parts={[[W('average flips left'), wd(scene, 1, 'average')], [<span key="e">= <V>F</V></span>, la[0]]]} />
    </>
  );
};

// ---------- solution 1: equations ----------
const EQX = 1010;
const Eqs: SceneComponent = ({ scene }) => {
  const a = [at(scene, 0), at(scene, 1), at(scene, 2), at(scene, 3), at(scene, 4), at(scene, 5)];
  const END = INF;
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const one = w(0, 'one');
  return (
    <>
      {GRID.map(([pair, v, x, y], k) => {
        const win: [number, number][] = [[a[4], END], [a[2], a[4]], [a[0], a[1]], [a[1], a[2]]]; // TT, TH, HT, HH
        return <SBox key={pair} x={x} y={y} pair={pair} start={-30} letter={v} letterAt={-30} tag={k === 0 ? 'start' : undefined} glowFrom={win[k][0]} glowTo={win[k][1]} />;
      })}
      {/* L1: from HT */}
      <GEdge e="HT_H" start={w(0, 'ends')} end={a[1]} />
      <GEdge e="HT_T" start={w(0, 'tails', 1)} end={a[1]} />
      {/* L2: from HH */}
      <GEdge e="HH_H" start={w(1, 'ends')} end={a[2]} />
      <GEdge e="HH_T" start={w(1, 'tails')} end={a[2]} />
      {/* L3-L4: from TH */}
      <GEdge e="TH_H" start={w(2, 'moves')} end={a[4]} />
      <GEdge e="TH_T" start={w(2, 'tails', 1)} end={a[4]} />
      {/* L5-L6: from TT */}
      <GEdge e="TT_H" start={w(4, 'moves')} />
      <GEdge e="TT_T" start={w(4, 'stays')} />
      {/* equation rows */}
      <EqSplit x={EQX} y={170} size={56} hl={[1, one, 24]} parts={[[T`${vc('y')} =`, w(0, 'y')], [T`1 +`, one], [T`\dfrac{1}{2}`, w(0, 'half')], [vc('F'), w(0, 'f')]]} />
      <Label x={EQX + 150} y={112} center={false} size={48} color={AMB} start={one} end={a[1]}>this flip</Label>
      <EqSplit x={EQX} y={320} size={56} parts={[[T`${vc('z')} =`, w(1, 'z')], [T`1 +`, w(1, 'one')], [T`\dfrac{1}{2}`, w(1, 'half')], [vc('y'), w(1, 'y')]]} />
      <EqSplit x={EQX} y={470} size={56} parts={[[T`${vc('x')} =`, w(3, 'x')], [T`1 +`, w(3, 'one')], [T`\dfrac{1}{2}`, w(3, 'half')], [vc('z'), w(3, 'z')], [T`+ \dfrac{1}{2}`, w(3, 'half', 1)], [vc('y'), w(3, 'y')]]} />
      <EqSplit x={EQX} y={620} size={56} parts={[[T`${vc('F')} =`, w(5, 'f')], [T`1 +`, w(5, 'one')], [T`\dfrac{1}{2}`, w(5, 'half')], [vc('F'), w(5, 'f', 1)], [T`+ \dfrac{1}{2}`, w(5, 'half', 1)], [vc('x'), w(5, 'x')]]} />
    </>
  );
};

// ---------- solution 1: solve ----------
const RR: React.FC<{ x: number; y: number; tex: string; size: number; hl?: [number, number] }> = ({ x, y, tex, size, hl }) => {
  const f = useCurrentFrame();
  const on = hl && f >= hl[0] && f < hl[1] ? 1 : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: on ? 'rgba(245,159,10,0.22)' : 'transparent', borderRadius: 16, padding: '0 12px' }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};
const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = [at(scene, 0), at(scene, 1), at(scene, 2), at(scene, 3), at(scene, 4), at(scene, 5)];
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const end = lineEnd(scene, 5);
  const rx = 1250;
  const leftOut = a[5];
  const fade = 1 - ease(f, leftOut, 10);
  return (
    <>
      {/* the four rows, small, top right */}
      <div style={{ opacity: ease(f, w(0, 'plug'), 10) }}>
        <RR x={rx} y={90} size={52} tex={T`${vc('y')} = 1 + \dfrac{1}{2}${vc('F')}`} hl={[w(0, 'box'), a[1]]} />
        <RR x={rx} y={240} size={52} tex={T`${vc('z')} = 1 + \dfrac{1}{2}${vc('y')}`} hl={[w(0, 'box'), a[1]]} />
        <RR x={rx} y={390} size={52} tex={T`${vc('x')} = 1 + \dfrac{1}{2}${vc('z')} + \dfrac{1}{2}${vc('y')}`} hl={[a[1], a[2]]} />
        <RR x={rx} y={540} size={52} tex={T`${vc('F')} = 1 + \dfrac{1}{2}${vc('F')} + \dfrac{1}{2}${vc('x')}`} hl={[a[2], a[3]]} />
      </div>
      <div style={{ opacity: fade }}>
        <EqSplit x={100} y={130} size={52} parts={[[T`${vc('z')} =`, w(0, 'z')], [T`\dfrac{3}{2}`, w(0, 'three')], [T`+ \dfrac{1}{4}`, w(0, 'one')], [vc('F'), w(0, 'f')]]} />
        <EqSplit x={100} y={268} size={52} parts={[[T`${vc('x')} =`, w(1, 'x')], [T`\dfrac{9}{4}`, w(1, 'nine')], [T`+ \dfrac{3}{8}`, w(1, 'three')], [vc('F'), w(1, 'f')]]} />
        <EqSplit x={100} y={406} size={52} parts={[[T`${vc('F')} =`, w(2, 'f')], [T`\dfrac{17}{8}`, w(2, 'seventeen')], [T`+ \dfrac{11}{16}`, w(2, 'plus')], [vc('F'), w(2, 'f', 1)]]} />
        <Chip x={930} y={470} start={w(3, 'eleven')} color={VIO} soft size={52}><Tex tex={T`-\dfrac{11}{16}${vc('F')}`} size={52} color={VIO} /></Chip>
        <EqSplit x={100} y={544} size={52} parts={[[T`\dfrac{5}{16}`, w(3, 'five')], [vc('F'), w(3, 'f', 1)], [T`= \dfrac{17}{8}`, w(3, 'seventeen')]]} />
        <EqSplit x={100} y={682} size={52} parts={[[T`${vc('F')} =`, w(4, 'f')], [T`\dfrac{17}{8}`, w(4, 'eighths')], [T`\times`, w(4, 'times')], [T`\dfrac{16}{5}`, w(4, 'fifths')]]} />
      </div>
      {/* the start box is F */}
      <Coin k="T" x={rx} y={690} size={88} start={w(4, 'expected')} />
      <Coin k="T" x={rx + 98} y={690} size={88} start={w(4, 'expected')} />
      <Label x={rx + 210} y={702} center={false} start={w(4, 'expected', 0, 6)} size={56} weight={900} color={VIO}>start = F</Label>
      {/* reveal */}
      <EqSplit x={100} y={290} size={140} parts={[[T`${vc('F')} =`, w(5, 'thirty-four', 0, 12)], [T`\dfrac{34}{5}`, w(5, 'five')]]} lastColor={OK} />
      <ChoiceRow x={100} y={690} size={52} start={a[5]} greenAt={end} />
      <Confetti x={1000} y={400} start={end} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
type N = { id: string; k: K; cx: number; cy: number; at: number; par?: string };
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L7 = at(scene, 6);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const nodes: N[] = [
    { id: 'R', k: 'H', cx: 170, cy: 470, at: w(2, 'heads') },
    { id: 'H', k: 'H', cx: 420, cy: 340, at: w(2, 'heads', 1), par: 'R' },
    { id: 'T', k: 'T', cx: 420, cy: 640, at: w(3, 'tails'), par: 'R' },
    { id: 'HH', k: 'H', cx: 670, cy: 240, at: w(2, 'heads', 2), par: 'H' },
    { id: 'HT', k: 'T', cx: 670, cy: 420, at: w(2, 'tails'), par: 'H' },
    { id: 'TH', k: 'H', cx: 670, cy: 560, at: w(3, 'heads'), par: 'T' },
    { id: 'TT', k: 'T', cx: 670, cy: 720, at: w(3, 'tails', 4), par: 'T' },
    { id: 'HTH', k: 'H', cx: 920, cy: 370, at: w(2, 'heads', 4), par: 'HT' },
    { id: 'HTT', k: 'T', cx: 920, cy: 470, at: w(3, 'tails', 2), par: 'HT' },
  ];
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const stopHH = w(2, 'ends'), stopHTH = w(2, 'heads', 4, 8), stopTH = w(3, 'ends'), fresh = w(3, 'fresh');
  const tagHTT = w(4, 'eight'), tagTT = w(4, 'four'), sum = w(4, 'three');
  const bracketAt = w(5, 'two');
  const third = w(5, 'third');
  const leafs: [string, number, number, number, 'stop' | 'fresh'][] = [
    ['HH', 740, 240, stopHH, 'stop'], ['HTH', 990, 370, stopHTH, 'stop'], ['TH', 740, 560, stopTH, 'stop'], ['HTT', 990, 470, fresh, 'fresh'], ['TT', 740, 720, fresh, 'fresh'],
  ];
  return (
    <>
      {/* L1-L2: one unknown, wait for the first heads */}
      <Win from={0} to={L3}>
        <EqSplit x={960} y={150} center ns={60} parts={[[W('One unknown:'), w(0, 'one')], [<span key="f"><V>F</V> =</span>, w(0, 'f')], [W('average from a fresh start'), w(0, 'average')]]} />
        <Coin k="T" x={764} y={330} size={120} start={w(1, 'we')} />
        <Coin k="T" x={900} y={330} size={120} start={w(1, 'we', 0, 12)} />
        <Coin k="H" x={1036} y={330} size={120} start={w(1, 'heads')} glowFrom={w(1, 'heads')} />
        <EqSplit x={960} y={520} center ns={60} parts={[[W('wait for the first H:'), w(1, 'wait')], [W('2 flips on average'), w(1, 'two', 1)]]} />
        <EqSplit x={960} y={640} center ns={56} parts={[[W('1 in'), w(1, 'one')], [W('2'), w(1, 'two')], [W('chance each flip'), w(1, 'chance')]]} />
      </Win>
      {/* L3-L6: the tree */}
      <Win from={L3} to={L7}>
        {nodes.filter((n) => n.par).map((n) => {
          const p = byId[n.par!];
          const q = ease(f, n.at, 12);
          return (
            <svg key={n.id} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080}>
              <line x1={p.cx + 44} y1={p.cy} x2={p.cx + 44 + (n.cx - 44 - p.cx - 44) * q} y2={p.cy + (n.cy - p.cy) * q} stroke={MET} strokeWidth={6} strokeLinecap="round" />
            </svg>
          );
        })}
        {nodes.map((n) => (
          <Coin key={n.id} k={n.k} x={n.cx - 44} y={n.cy - 44} size={88} start={n.at} glowFrom={(n.id === 'H' || n.id === 'HT') ? third : INF} />
        ))}
        {leafs.map(([id, x, y, s, kind]) => (
          <Chip key={id} x={x} y={y - 32} start={s} color={kind === 'stop' ? OK : AMB} size={48}>{kind === 'stop' ? 'STOP' : 'fresh'}</Chip>
        ))}
        <Chip x={1190} y={438} start={tagHTT} color={AMB} soft size={52}><Tex tex={T`\dfrac{1}{8}`} size={52} color={AMB} /></Chip>
        <Chip x={940} y={688} start={tagTT} color={AMB} soft size={52}><Tex tex={T`\dfrac{1}{4}`} size={52} color={AMB} /></Chip>
        <Chip x={1450} y={450} start={sum} color={AMB} size={64}><Tex tex={T`\dfrac{3}{8}`} size={64} color="#fff" /></Chip>
        <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: ease(f, bracketAt, 10) }} width={1920} height={1080}>
          <path d="M 376 184 L 376 168 L 714 168 L 714 184" fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" />
        </svg>
        <Label x={545} y={98} start={bracketAt} size={56} weight={900} color={VIO}>2 flips</Label>
        <EqSplit x={1000} y={190} ns={56} parts={[[W('+ a 3rd flip,'), third], [W('1 in 4 of the time'), w(5, 'one')]]} />
        <Chip x={1250} y={665} start={w(5, 'nine')} color={VIO} size={60}><Tex tex={T`\dfrac{9}{4}`} size={60} color="#fff" /> flips</Chip>
      </Win>
      {/* L7-L8: the equation */}
      <Win from={L7} to={INF}>
        <EqSplit x={960} y={130} center size={60} parts={[[T`${vc('F')} =`, w(6, 'f')], [T`2`, w(6, 'two')], [T`+ \dfrac{9}{4}`, w(6, 'nine')], [T`+ \dfrac{3}{8}`, w(6, 'three')], [vc('F'), w(6, 'f', 1)]]} />
        <EqSplit x={960} y={310} center size={60} parts={[[T`\dfrac{5}{8}`, w(6, 'five')], [vc('F'), w(6, 'f', 2)], [T`= \dfrac{17}{4}`, w(6, 'seventeen')]]} />
        <EqSplit x={960} y={480} center size={90} parts={[[T`${vc('F')} =`, w(7, 'again')], [T`\dfrac{34}{5}`, w(7, 'five')]]} lastColor={OK} />
        <Chip x={1420} y={540} start={w(7, 'five', 0, 6)} color={OK} size={80}>✓</Chip>
        <Card x={260} y={715} w={1400} h={110} start={w(7, 'pick')} color={VIO} />
        <Label x={960} y={745} start={w(7, 'pick', 0, 6)} size={52} weight={900} color={VIO}>Use it when the game keeps falling back to the start</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const hdr = (val: string, letter: string, s: number, e: number) => (
    <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{letter}: {val}</Chip>
  );
  const share = w(1, 'share');
  const rowA: K[] = ['H', 'T', 'H', 'H', 'T'];
  const miss = w(3, 'miss');
  const bar = ease(f, w(5, 'fifteen'), 26);
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('6', 'B', w(0, 'six'), L[2])}
      {hdr('8', 'E', w(2, 'eight'), L[4])}
      {hdr('7', 'D', w(4, 'seven'), L[5])}
      {hdr('5', 'A', w(5, 'five'), INF)}
      {/* B: 6 */}
      <EqSplit x={150} y={300} end={L[2]} ns={52} parts={[[W('If each flip from the'), w(0, 'each')], [W('3rd'), w(0, 'third')], [W('on had a fresh'), w(0, 'on')], [W('1 in 4'), w(0, 'one')], [W('chance'), w(0, 'chance')]]} />
      <EqSplit x={150} y={410} end={L[2]} size={80} parts={[[T`2`, w(1, 'two')], [T`+ 4`, w(1, 'four')]]} />
      <CoinRow x={150} y={540} letters={rowA} size={88} gap={12} starts={rowA.map(() => L[1] + 4)} end={L[2]} glows={{ 1: [share, INF], 2: [share, INF] }} />
      <CoinRow x={150} y={660} letters={rowA} size={88} gap={12} starts={rowA.map(() => L[1] + 4)} end={L[2]} glows={{ 1: [share, INF], 2: [share, INF] }} />
      {f >= L[1] && f < L[2] && (
        <>
          <div style={{ position: 'absolute', left: 138, top: 528, width: 312, height: 112, boxSizing: 'border-box', border: `6px solid ${AMB}`, borderRadius: 24, opacity: ease(f, L[1] + 4, 10) }} />
          <div style={{ position: 'absolute', left: 238, top: 648, width: 312, height: 112, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 24, opacity: ease(f, L[1] + 4, 10) }} />
        </>
      )}
      <Label x={760} y={620} center={false} size={56} weight={900} color={RED} start={share} end={L[2]}>they share flips</Label>
      {/* E: 8 */}
      <EqSplit x={150} y={300} end={L[4]} ns={52} parts={[[W('Check just the flip'), w(2, 'checked')], [W('2'), w(2, 'two')], [W('after each first heads'), w(2, 'after')]]} />
      <TPill x={150} y={400} letters={['H', '?', 'H']} start={w(2, 'flip')} bc={OK} end={L[4]} />
      <TPill x={560} y={400} letters={['H', '?', 'T']} start={w(2, 'each')} end={L[4]} dim={f >= miss ? 0.35 : 1} />
      <Label x={310} y={530} start={w(2, 'heads', 0, 4)} end={L[4]} size={52} weight={900} color={OK}>wins</Label>
      <Label x={720} y={530} start={w(3, 'away')} end={L[4]} size={52} weight={900} color={RED}>start over</Label>
      <CoinRow x={150} y={690} letters={['H', 'H', 'T', 'H']} size={88} gap={12} starts={[0, 1, 2, 3].map(() => w(3, 'heads'))} end={L[4]} glows={{ 1: [w(3, 'between'), INF] }} />
      <Arr pts={[294, 682, 494, 682]} curve="M 294 682 C 294 590, 494 590, 494 682" ang={90} start={w(3, 'between')} end={L[4]} color={AMB} />
      <Label x={650} y={700} center={false} size={52} weight={900} color={AMB} start={w(3, 'start')} end={L[4]}>this heads can still start a win</Label>
      {/* D: 7 */}
      <EqSplit x={150} y={310} end={L[5]} size={72} parts={[[T`\dfrac{34}{5} = 6\dfrac{4}{5}`, w(4, 'thirty-four')]]} />
      <EqSplit x={150} y={500} end={L[5]} ns={60} parts={[[W('rounded up →'), w(4, 'rounded')], [<span key="s" style={{ color: RED }}>7 ✗</span>, w(4, 'up')]]} />
      {/* A: 5 */}
      <EqSplit x={150} y={300} ns={56} parts={[[W('after 5 flips, still going:'), w(5, 'after')]]} />
      <EqSplit x={150} y={380} size={72} parts={[[T`\dfrac{15}{32}`, w(5, 'fifteen')]]} lastColor={RED} />
      <div style={{ position: 'absolute', left: 150, top: 650, width: 1400, height: 56, boxSizing: 'border-box', border: `5px solid ${MET}`, borderRadius: 28, background: '#fff', overflow: 'hidden', opacity: ease(f, w(5, 'fifteen'), 10) }}>
        <div style={{ width: `${bar * (15 / 32) * 100}%`, height: '100%', background: RED }} />
        {Array.from({ length: 31 }, (_, i) => <div key={i} style={{ position: 'absolute', left: `${((i + 1) / 32) * 100}%`, top: 0, width: 2, height: '100%', background: 'rgba(255,255,255,0.8)' }} />)}
      </div>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; sz: number; y: number; m1?: number; m2?: number; m3?: number }> = ({ w, sz, y, m1 = INF, m2 = INF, m3 = INF }) => (
  <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4 }}>
    Now stop when the last three flips are {mk(m1, 'heads, heads, tails')} or {mk(m2, 'heads, tails, tails')}. What is the {mk(m3, 'expected number of flips')}?
  </div>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard y={230} w={1800} sz={56} m1={wd(scene, 0, 'heads')} m2={wd(scene, 0, 'heads', 2)} m3={wd(scene, 1, 'expected')} />
    <TPill x={300} y={500} letters={HHT} size={110} start={wd(scene, 0, 'heads')} />
    <TPill x={850} y={500} letters={HTT} size={110} start={wd(scene, 0, 'heads', 2)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={-30} color={GRN} size={50}>Your turn!</Chip>
    <VCard y={220} w={1240} sz={48} />
    <TPill x={100} y={560} letters={HHT} size={88} start={-30} />
    <TPill x={480} y={560} letters={HTT} size={88} start={-30} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const end = lineEnd(scene, 4);
  const any = w(0, 'anything');
  return (
    <>
      <Win from={0} to={L2}>
        <TPill x={150} y={190} letters={HHT} size={110} start={0} midTo="?" midAt={any} />
        <TPill x={150} y={370} letters={HTT} size={110} start={0} midTo="?" midAt={any} />
        <EqSplit x={640} y={320} ns={64} parts={[[W('heads'), w(0, 'heads')], [<V key="a">anything</V>, any], [W('tails'), w(0, 'tails')]]} />
        <EqSplit x={150} y={560} ns={56} parts={[[W('After the first H:'), w(0, 'after')], [W('never back to T T'), w(0, 'never')]]} />
        <SBox x={1500} y={170} pair="TT" letter="F" letterAt={w(0, 'after')} start={w(0, 'after')} dim={0.35} w={300} h={230} />
      </Win>
      <Win from={L2} to={L3}>
        <EqSplit x={100} y={200} ns={64} parts={[[W('first H:'), w(1, 'first')], [W('2'), w(1, 'two')], [W('flips'), w(1, 'flips')]]} />
        <SBox x={100} y={340} pair="HH" start={w(1, 'heads')} glowFrom={w(1, 'heads')} />
        <EqSplit x={460} y={420} ns={64} parts={[[W('wait for a T:'), w(1, 'a')], [W('2'), w(1, 'two', 1)], [W('more'), w(1, 'more')]]} />
      </Win>
      <Win from={L3} to={INF}>
        <SBox x={100} y={150} pair="TH" letter="x" letterAt={w(2, 'x')} start={L3} />
        <Label x={500} y={60} center={false} size={48} weight={900} color={AMB} start={w(3, 'first')}>first H → box x</Label>
        <Label x={934} y={380} size={48} weight={900} color={AMB} start={w(2, 'two')}>H H = 2</Label>
        <SBox x={100} y={390} pair="HT" letter="y" letterAt={w(2, 'y')} start={L3} />
        <EqSplit x={520} y={205} size={64} parts={[[T`${vc('x')} =`, w(2, 'x')], [T`1 +`, w(2, 'one')], [T`\dfrac{1}{2} \cdot`, w(2, 'half')], [T`2`, w(2, 'two')], [T`+ \dfrac{1}{2}`, w(2, 'plus', 1)], [vc('y'), w(2, 'y')]]} />
        <EqSplit x={520} y={445} size={64} parts={[[T`${vc('y')} =`, w(2, 'y', 1)], [T`1 +`, w(2, 'one', 1)], [T`\dfrac{1}{2}`, w(2, 'half', 2)], [vc('x'), w(2, 'x', 1)]]} />
        <EqSplit x={520} y={650} size={64} parts={[[T`${vc('x')} =`, w(3, 'x')], [T`\dfrac{10}{3}`, w(3, 'ten')]]} />
        <EqSplit x={1100} y={650} size={64} parts={[[T`2`, w(3, 'two')], [T`+ ${vc('x')}`, w(3, 'add')]]} />
        <EqSplit x={1250} y={250} size={150} parts={[[T`\dfrac{16}{3}`, w(4, 'over')]]} lastColor={OK} />
        <Confetti x={1450} y={330} start={end} seed={9} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const g = w(0, 'box');
  return (
    <>
      <EqSplit x={100} y={220} ns={64} parts={[[W('Game stops on a pattern'), w(0, 'stops')]]} />
      <EqSplit x={100} y={340} ns={64} parts={[[W('→ one box per ending'), w(0, 'give')]]} />
      <EqSplit x={100} y={460} ns={64} parts={[[W('→ one equation per box'), w(0, 'write')]]} />
      {GRID.map(([pair], k) => (
        <SBox key={pair} x={1250 + (k % 2) * 290} y={240 + Math.floor(k / 2) * 160} pair={pair} w={260} h={130} start={g + k * 8} />
      ))}
      <SignOff start={at(scene, 1, 0.1)} text="Next time you flip coins, watch two flips back. Catch you then!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-key': Key,
  'sol1-boxes': Boxes,
  'sol1-eqs': Eqs,
  'sol1-solve': Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the two stop patterns and a row of flips ending in a "?". No answer, no choices.
const TP: React.FC<{ letters: K[] }> = ({ letters }) => (
  <div style={{ display: 'flex', gap: 8, background: '#fff', border: `4px solid ${C.line}`, borderRadius: 60, padding: '8px 14px', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
    {letters.map((k, i) => <CoinView key={i} k={k} size={80} />)}
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['When', 'Does It', <span key="s" style={{ color: '#ef4343' }}>Stop?</span>]}>
    <div style={{ width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 56 }}>
      <div style={{ display: 'flex', gap: 14 }}>
        <TP letters={HTH} />
        <TP letters={HHH} />
      </div>
      <div style={{ background: '#ef4343', color: '#fff', borderRadius: 999, padding: '4px 40px', fontSize: 64, fontWeight: 900, marginTop: -24, marginBottom: -24 }}>STOP</div>
      <div style={{ display: 'flex', gap: 8 }}>
        {(['T', 'H', 'T', 'T', 'H', '?'] as K[]).map((k, i) => <CoinView key={i} k={k} size={96} style={i === 5 ? { transform: 'rotate(-14deg)' } : undefined} />)}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
