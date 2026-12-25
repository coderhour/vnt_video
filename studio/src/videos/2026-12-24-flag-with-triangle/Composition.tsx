import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-flag-with-triangle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const RED = C.red;
const VIO = C.violet;
const AMB = C.amber;
const COL: Record<string, string> = { R: '#f2555a', Y: '#f5b82e', B: '#4a7cf6', G: '#2fb36b', P: '#7b61ff' };

const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- the flag ----------
type Key = 'T' | '0' | '1' | '2' | '3';
const geo = (n: number) => {
  const b = n === 3 ? [10, 76.7, 143.3, 210] : [10, 60, 110, 160, 210];
  return { b, apex: [140, 110] };
};
type FlagProps = {
  x: number; y: number; s: number; n?: 3 | 4; start?: number; end?: number;
  fills?: Partial<Record<Key, [string, number]>>;
  hl?: Partial<Record<Key, [number, number] | [number, number][]>>;
  tags?: Partial<Record<Key, [string, number]>>;
  q?: Key[];
};
const Flag: React.FC<FlagProps> = ({ x, y, s, n = 3, start = 0, end = INF, fills = {}, hl = {}, tags = {}, q = [] }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const { b } = geo(n);
  const W = 300 * s, H = 200 * s;
  const keys: Key[] = n === 3 ? ['0', '1', '2'] : ['0', '1', '2', '3'];
  const tri = '10,10 10,210 140,110';
  const anchor = (k: Key) => (k === 'T' ? [42, 110] : [235, (b[+k] + b[+k + 1]) / 2]);
  const fillOp = (k: Key) => (fills[k] ? ease(f, fills[k]![1], 8) : 0);
  const glow = (k: Key) => {
    const w = hl[k];
    const h = !w ? undefined : typeof w[0] === 'number' ? (w as [number, number]) : (w as [number, number][]).find((x) => f >= x[0] && f < x[1]);
    if (!h || f < h[0] || f >= h[1]) return 0;
    return 0.55 + 0.45 * Math.sin((f - h[0]) / 5);
  };
  const shape = (k: Key, props: React.SVGProps<SVGElement>) =>
    k === 'T' ? <polygon points={tri} {...(props as object)} /> : <rect x={10} y={b[+k]} width={300} height={b[+k + 1] - b[+k]} {...(props as object)} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: W, height: H, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <svg width={W} height={H} viewBox="10 10 300 200" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        <rect x={10} y={10} width={300} height={200} fill="#fff" />
        {keys.map((k) => <g key={k}>{shape(k, { fill: '#fff' })}{shape(k, { fill: fills[k] ? COL[fills[k]![0]] : 'none', opacity: fillOp(k) })}</g>)}
        {keys.map((k) => <g key={'o' + k}>{shape(k, { fill: 'none', stroke: '#333', strokeWidth: 2.2 })}</g>)}
        {keys.map((k) => (glow(k) > 0 ? <g key={'gs' + k}>{shape(k, { fill: 'none', stroke: AMB, strokeWidth: 6, opacity: glow(k), strokeLinejoin: 'round' })}</g> : null))}
        {shape('T', { fill: '#fff' })}
        {shape('T', { fill: fills.T ? COL[fills.T[0]] : 'none', opacity: fillOp('T') })}
        {shape('T', { fill: 'none', stroke: '#333', strokeWidth: 2.6 })}
        <rect x={10} y={10} width={300} height={200} fill="none" stroke="#333" strokeWidth={3} />
        {(['T'] as Key[]).map((k) => (glow(k) > 0 ? <g key={'g' + k}>{shape(k, { fill: 'none', stroke: AMB, strokeWidth: 6, opacity: glow(k), strokeLinejoin: 'round' })}</g> : null))}
      </svg>
      {(['T', ...keys] as Key[]).map((k) => {
        const [ax, ay] = anchor(k);
        const px = (ax - 10) * s, py = (ay - 10) * s;
        const showL = fills[k] && f >= fills[k]![1];
        const showQ = q.includes(k) && !fills[k];
        return (
          <div key={k}>
            {(showL || showQ) && (
              <div style={{ position: 'absolute', left: px - 40, top: py - 36, width: 80, textAlign: 'center', fontSize: 56, fontWeight: 900, color: '#fff', opacity: showL ? ease(f, fills[k]![1] + 4, 6) : 1, textShadow: showQ ? 'none' : '0 2px 4px rgba(0,0,0,0.25)' }}>
                {showL ? fills[k]![0] : <span style={{ color: '#b5bccb' }}>?</span>}
              </div>
            )}
            {tags[k] && f >= tags[k]![1] && (
              <div style={{ position: 'absolute', left: k === 'T' ? px + 40 : W + 24, top: py - 36, minWidth: 72, height: 72, boxSizing: 'border-box', transform: `scale(${pop(f, tags[k]![1])})`, background: '#fff', border: `5px solid ${VIO}`, borderRadius: 999, padding: '0 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: VIO, boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>{tags[k]![0]}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- small pieces ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 50, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{children}</div>
  );
};
/** Paint swatches in a row; strike[i] = frame the i-th swatch is struck out. */
const Swatches: React.FC<{ x: number; y: number; keys: string[]; start: number; size?: number; gap?: number; strike?: Record<number, number>; end?: number }> = ({ x, y, keys, start, size = 96, gap = 28, strike = {}, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {keys.map((k, i) => {
        const st = strike[i] !== undefined && f >= strike[i];
        return (
          <div key={i} style={{ position: 'relative', width: size, height: size, borderRadius: '50%', background: COL[k], opacity: st ? 0.28 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 12px rgba(30,40,80,0.18)' }}>
            {k}
            {st && <div style={{ position: 'absolute', left: -8, top: size / 2 - 5, width: (size + 16) * ease(f, strike[i], 10), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-35deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = '#e3e6ee', children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const QTEXT = 'The flag has 3 horizontal stripes and a triangle that touches all 3 stripes. Each of the 4 regions is one of 4 colors. Regions that share a border must be different colors. Regions that meet at only one point may be the same color. Not every color has to be used. How many flags are possible?';
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; start?: number; text?: string }> = ({ x, y, w, sz, start = 0, text = QTEXT }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, start, 8) }}>{text}</div>;
};
const CHOICES = ['48', '64', '72', '96', '108'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 34px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            {String.fromCharCode(65 + i)}  {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const FX = 60, FY = 170, FS = 2.4; // the big flag: left side of most scenes

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Flag x={FX} y={FY} s={FS} />
    <Swatches x={1010} y={290} keys={['R', 'Y', 'B', 'G']} start={at(scene, 0, 0.3)} size={110} gap={36} />
    <Chip x={1010} y={500} start={at(scene, 0, 0.55)} color={VIO} size={56}>4 colors, 4 regions</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const pulses = [0.05, 0.25, 0.45, 0.65, 0.88].map((t) => L(4, t));
  return (
    <>
      <Flag x={FX} y={FY} s={FS}
        hl={{ '0': [L(1, 0.35), L(1, 0.6)], '1': [L(1, 0.35), L(1, 0.6)], '2': [L(1, 0.35), L(1, 0.6)], T: [L(1, 0.65), L(1, 0.95)], ...{} }} />
      <Swatches x={FX} y={675} keys={['R', 'Y', 'B', 'G']} start={L(2, 0.1)} size={70} gap={16} />
      <QCard x={840} y={150} w={1020} sz={40} start={L(1, 0.05)} />
      <Chip x={FX + 380} y={680} start={L(2, 0.5)} color={RED} soft size={46}>border: different</Chip>
      <Chip x={FX + 830} y={680} start={L(3, 0.4)} color={OK} soft size={46}>corner: may match</Chip>
      <ChoiceRow x={FX} y={778} size={52} start={L(4, 0.05)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Flag x={FX} y={FY} s={FS}
        hl={{ T: [L(0, 0.3), L(1)], '0': [[L(0, 0.3), L(1)], [L(1, 0.6), INF]], '1': [[L(0, 0.3), L(1, 0.6)]], '2': [[L(0, 0.3), L(1)], [L(1, 0.6), INF]] }} />
      <Label x={900} y={190} start={L(0, 0.2)} size={54} color={VIO}>The triangle touches all 3 stripes</Label>
      <Label x={900} y={330} start={L(1, 0.1)} size={54}>Middle touches top and bottom</Label>
      <Chip x={900} y={470} start={L(1, 0.6)} color={RED} soft size={52}>top and bottom: no border</Chip>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Flag x={FX} y={FY} s={1.7} />
    <QCard x={640} y={150} w={1220} sz={42} text="3 stripes, a triangle touching all 3, and 4 colors. Regions that share a border must differ. How many flags?" />
    <ChoiceRow x={60} y={600} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const First: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Flag x={FX} y={FY} s={FS}
        hl={{ T: [L(1, 0.2), L(2)], '1': [L(1, 0.2), L(2)] }}
        fills={{ T: ['R', L(2, 0.7)], '1': ['B', L(3, 0.8)] }}
        tags={{ T: ['4', L(2, 0.75)], '1': ['3', L(3, 0.85)] }} />
      <Chip x={900} y={180} start={L(0, 0.55)} color={VIO} size={54}>most neighbors first</Chip>
      <Label x={900} y={320} start={L(1, 0.3)} size={52}>Triangle: 3 neighbors</Label>
      <Label x={900} y={410} start={L(1, 0.6)} size={52}>Middle stripe: 3 neighbors</Label>
      <Swatches x={900} y={530} keys={['R', 'Y', 'B', 'G']} start={L(2, 0.2)} size={100} strike={{ 0: L(3, 0.6) }} />
      <Label x={900} y={670} start={L(2, 0.7)} size={52} color={C.muted}>triangle: any of 4</Label>
      <Label x={900} y={745} start={L(3, 0.7)} size={52} color={RED}>middle: red is out, 3 left</Label>
    </>
  );
};

const Outer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Flag x={FX} y={FY} s={FS}
        hl={{ '0': [L(0, 0.3), L(1)], '2': [L(2, 0.2), L(3)] }}
        fills={{ T: ['R', -100], '1': ['B', -100], '0': ['G', L(1, 0.8)], '2': ['Y', L(2, 0.8)] }}
        tags={{ '0': ['2', L(1, 0.8)], '2': ['2', L(2, 0.8)] }} />
      <Label x={900} y={180} start={L(0, 0.3)} size={52}>Top: touches red and blue</Label>
      <Swatches x={900} y={290} keys={['R', 'Y', 'B', 'G']} start={L(0, 0.5)} size={100} strike={{ 0: L(1, 0.15), 2: L(1, 0.35) }} />
      <Label x={900} y={430} start={L(1, 0.5)} size={52} color={C.muted}>2 colors left</Label>
      <Label x={900} y={530} start={L(2, 0.1)} size={52}>Bottom: same two neighbors</Label>
      <Label x={900} y={620} start={L(2, 0.6)} size={52} color={C.muted}>also 2 colors left</Label>
      <Chip x={900} y={730} start={L(3, 0.3)} color={RED} soft size={50}>never touch, so no limit</Chip>
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const end = lineEnd(scene, 1);
  return (
    <>
      <Flag x={FX} y={FY} s={FS} fills={{ T: ['R', -100], '1': ['B', -100], '0': ['G', -100], '2': ['Y', -100] }} tags={{ T: ['4', -100], '1': ['3', -100], '0': ['2', -100], '2': ['2', -100] }} />
      <Eq x={900} y={250} start={L(0, 0.15)} tex={T`4 \times 3 \times 2 \times 2 = ?`} size={72} />
      <Eq x={900} y={400} start={L(1, 0.05)} tex={T`4 \times 3 \times 2 \times 2 = 48`} size={72} color={OK} />
      <Chip x={900} y={560} start={L(1, 0.5)} color={OK} size={62}>choice A</Chip>
      {f >= end && <Confetti x={1600} y={620} start={end} seed={3} />}
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const end = lineEnd(scene, 6);
  return (
    <>
      <Chip x={480} y={150} center start={L(0, 0.4)} color={VIO} soft size={52}>outer stripes match</Chip>
      <Chip x={1440} y={150} center start={L(0, 0.6)} color={RED} soft size={52}>outer stripes differ</Chip>
      <Flag x={255} y={260} s={1.5}
        fills={{ T: ['R', L(1, 0.3)], '1': ['B', L(1, 0.5)], '0': ['G', L(1, 0.8)], '2': ['G', L(1, 0.8)] }} />
      <Flag x={1215} y={260} s={1.5} start={L(0, 0.5)}
        fills={{ T: ['R', L(3, 0.2)], '1': ['B', L(3, 0.35)], '0': ['G', L(3, 0.5)], '2': ['Y', L(3, 0.65)] }} />
      <Eq x={480} y={565} center start={L(2, 0.2)} tex={T`4 \times 3 \times 2 = 24`} size={66} />
      <Eq x={1440} y={565} center start={L(4, 0.2)} tex={T`4 \times 3 \times 2 \times 1 = 24`} size={66} />
      <Eq x={960} y={660} center start={L(5, 0.1)} end={L(6)} tex={T`24 + 24 = ?`} size={72} />
      <Eq x={960} y={660} center start={L(6, 0.05)} tex={T`24 + 24 = 48`} size={72} color={OK} />
      <Chip x={1520} y={665} center start={L(7, 0.55)} color={VIO} soft size={46}>a good double check</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- traps ----------
type TrapDef = { x: number; y: number; head: string; tex: string; note: string; s: number; sn: number };
const TrapCard: React.FC<{ d: TrapDef; scene: Scene }> = ({ d, scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={d.x} y={d.y} w={880} h={320} start={L(d.s)} color={RED} />
      <Label x={d.x + 36} y={d.y + 22} start={L(d.s, 0.1)} size={54} color={RED}>{d.head}</Label>
      <Eq x={d.x + 36} y={d.y + 110} start={L(d.s, 0.5)} tex={d.tex} size={58} />
      <Label x={d.x + 36} y={d.y + 220} start={L(d.sn, 0.2)} size={48} color={C.ink}>{d.note}</Label>
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => (
  <>
    <TrapCard scene={scene} d={{ x: 50, y: 140, head: 'Choice C: 72', tex: T`4 \times 3 \times ${rc(3)} \times 2 = 72`, note: 'forgot: top touches the triangle', s: 0, sn: 1 }} />
    <TrapCard scene={scene} d={{ x: 990, y: 140, head: 'Choice E: 108', tex: T`4 \times 3 \times ${rc(3)} \times ${rc(3)} = 108`, note: 'forgot the triangle, both stripes', s: 2, sn: 2 }} />
    <TrapCard scene={scene} d={{ x: 50, y: 500, head: 'Choice B: 64', tex: T`4 \times ${rc(4)} \times 2 \times 2 = 64`, note: 'middle touches the triangle: 3', s: 3, sn: 4 }} />
    <TrapCard scene={scene} d={{ x: 990, y: 500, head: 'Choice D: 96', tex: T`4 \times 3 \times 2 \times ${rc(4)} = 96`, note: 'bottom must avoid its neighbors', s: 5, sn: 5 }} />
  </>
);

// ---------- variant ----------
const VX = 60, VY = 170, VS = 2.0;
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={900} y={170} start={0} color={OK} size={56}>Your turn!</Chip>
    <Flag x={VX} y={VY} s={VS} n={4} />
    <Label x={900} y={310} start={at(scene, 0, 0.5)} size={54}>4 stripes</Label>
    <Label x={900} y={400} start={at(scene, 0, 0.7)} size={54} color={VIO}>the triangle touches all 4</Label>
    <Swatches x={900} y={520} keys={['R', 'Y', 'B', 'G', 'P']} start={at(scene, 1, 0.15)} size={96} gap={24} />
    <Chip x={900} y={680} start={at(scene, 1, 0.6)} color={OK} soft size={54}>5 colors, same rules</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={900} y={150} start={0} color={OK} size={50}>Your turn!</Chip>
    <Flag x={VX} y={VY} s={1.8} n={4} />
    <Swatches x={900} y={250} keys={['R', 'Y', 'B', 'G', 'P']} start={0} size={90} gap={24} />
    <QCard x={60} y={600} w={1280} sz={46} text="4 stripes, a triangle that touches all 4, and 5 colors. Neighbors must differ. How many flags?" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const end = lineEnd(scene, 5);
  return (
    <>
      <Flag x={VX} y={VY} s={VS} n={4}
        fills={{ T: ['R', L(0, 0.35)], '0': ['B', L(0, 0.75)], '1': ['G', L(1, 0.6)], '2': ['Y', L(2, 0.5)], '3': ['G', L(2, 0.8)] }}
        tags={{ T: ['5', L(0, 0.35)], '0': ['4', L(0, 0.75)], '1': ['3', L(1, 0.6)], '2': ['3', L(2, 0.5)], '3': ['3', L(2, 0.8)] }} />
      <Eq x={900} y={200} start={L(3, 0.1)} tex={T`5 \times 4 = 20`} size={72} />
      <Eq x={900} y={330} start={L(3, 0.55)} tex={T`3 \times 3 \times 3 = 27`} size={72} />
      <Eq x={900} y={490} start={L(4, 0.1)} end={L(5)} tex={T`20 \times 27 = ?`} size={72} />
      <Eq x={900} y={490} start={L(5, 0.05)} tex={T`20 \times 27 = 540`} size={72} color={OK} />
      {f >= end && <Confetti x={1560} y={700} start={end} seed={7} />}
      <Badge x={1560} y={700} value="540" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Flag x={FX} y={FY} s={FS} hl={{ T: [L(0, 0.4), L(1)], '1': [L(0, 0.4), L(1)] }} />
      <Label x={900} y={260} start={L(0, 0.45)} end={L(1) + 400} size={66} weight={900} color={OK}>Most neighbors first</Label>
      <Label x={900} y={380} start={L(1, 0.05)} end={L(1) + 400} size={56}>then avoid the colors you touch</Label>
      <SignOff start={L(1, 0.6)} text="Design your own flag!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-first': First,
  'sol1-outer': Outer,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): flag with a red triangle, "?" stripes, four swatches. No numbers, no full colouring.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Paint It', <span key="u" style={{ color: RED }}>Right?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <Flag x={20} y={40} s={2.0} start={-100} fills={{ T: ['R', -100] }} q={['0', '1', '2']} />
      <Swatches x={60} y={470} keys={['R', 'Y', 'B', 'G']} start={-100} size={92} gap={34} />
    </div>
  </ThumbFrame>
);

export type { Scene };
