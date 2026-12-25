import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Choices, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-five-posts-two-red';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const PR = '#ef4343'; // red paint
const PB = '#3b82f6'; // blue paint
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 1 ? 110 : 130, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Mistake mark: a red cross icon plus the word (red is also a post color here). */
const Cross: React.FC<{ x: number; y: number; start: number; end?: number; word: string; size?: number }> = ({ x, y, start, end = INF, word, size = 48 }) => (
  <Chip x={x} y={y} start={start} end={end} color={RED} soft size={size}>
    <svg width={size * 0.8} height={size * 0.8} viewBox="0 0 40 40"><path d="M6 6 L34 34 M34 6 L6 34" stroke={RED} strokeWidth={8} strokeLinecap="round" /></svg>
    {word}
  </Chip>
);
const Tick: React.FC<{ x: number; y: number; start: number; end?: number; word: string; size?: number }> = ({ x, y, start, end = INF, word, size = 48 }) => (
  <Chip x={x} y={y} start={start} end={end} color={OK} soft size={size}>
    <svg width={size * 0.9} height={size * 0.9} viewBox="0 0 40 40"><path d="M6 21 L16 31 L34 9" stroke={OK} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    {word}
  </Chip>
);

// ---------- the fence ----------
/** One post: a list of [color, frame] changes. Colors: G grey (unpainted), R, W, B, ? (grey with a question mark). */
type PS = [string, number][];
/** 'RGWGG' -> posts that appear painted at start + i*gap (G stays grey). */
const st = (s: string, start = 0, gap = 0): PS[] => [...s].map((c, i) => (c === 'G' || c === '?' ? [[c, 0]] : [['G', 0], [c, start + i * gap]]));
const PW = 120, PITCH = 160, PH = 200;
const FILL: Record<string, string> = { R: PR, B: PB, W: '#ffffff', G: '#e8eaf1', '?': '#e8eaf1' };
const STROKE: Record<string, string> = { R: '#b92020', B: '#2763c9', W: '#333333', G: '#b9bfd0', '?': '#b9bfd0' };
type Br = { a: number; b: number; t: number; label?: string; color?: string };

const Fence: React.FC<{ x: number; y: number; s?: number; n?: number; posts: PS[]; nums?: boolean; glow?: number[]; glowAt?: number; brackets?: Br[]; start?: number; end?: number }> = ({
  x, y, s = 1, n = 5, posts, nums = true, glow = [], glowAt = 0, brackets = [], start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const W = n * PITCH - (PITCH - PW);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: W, height: 400, transformOrigin: '0 0', transform: `scale(${s})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <svg width={W} height={400} style={{ overflow: 'visible' }}>
        <rect x={-30} y={105} width={W + 60} height={24} rx={8} fill="#c9ced9" />
        <rect x={-30} y={150} width={W + 60} height={24} rx={8} fill="#c9ced9" />
        {posts.map((p, i) => {
          let col = p[0][0], t = -999, prev = col;
          for (const [c, fr] of p) if (f >= fr) { prev = col; col = c; t = fr; }
          const k = ease(f, t, 10);
          const drop = prev === 'G' && col !== 'G' ? (1 - k) * -50 : 0;
          const x0 = i * PITCH, unp = col === 'G' || col === '?';
          return (
            <g key={i} transform={`translate(${x0} ${drop})`} opacity={prev === 'G' && col !== 'G' ? 0.25 + 0.75 * k : 1}>
              <polygon points={`0,44 ${PW / 2},0 ${PW},44 ${PW},${PH} 0,${PH}`} fill={FILL[col]} stroke={STROKE[col]} strokeWidth={col === 'W' ? 5 : 4} strokeDasharray={unp ? '12 9' : undefined} strokeLinejoin="round" />
              {col === '?' && <text x={PW / 2} y={140} textAnchor="middle" fontSize={96} fontWeight={900} fill="#8a91a0" fontFamily="inherit">?</text>}
              {glow.includes(i + 1) && f >= glowAt && <polygon points={`-10,50 ${PW / 2},-12 ${PW + 10},50 ${PW + 10},${PH + 10} -10,${PH + 10}`} fill="none" stroke={VIO} strokeWidth={9} strokeLinejoin="round" opacity={0.55 + 0.45 * Math.sin((f - glowAt) / 5)} />}
              {nums && <text x={PW / 2} y={PH + 62} textAnchor="middle" fontSize={56} fontWeight={800} fill={C.muted} fontFamily="inherit">{i + 1}</text>}
            </g>
          );
        })}
        {brackets.map((b, i) => {
          if (f < b.t) return null;
          const x0 = (b.a - 1) * PITCH, x1 = (b.b - 1) * PITCH + PW, y0 = nums ? 300 : 250, p = ease(f, b.t, 16);
          const col = b.color ?? VIO;
          return (
            <g key={i}>
              <path d={`M ${x0} ${y0 - 18} L ${x0} ${y0} L ${x1} ${y0} L ${x1} ${y0 - 18}`} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
              {b.label && <text x={(x0 + x1) / 2} y={y0 + 66} textAnchor="middle" fontSize={64} fontWeight={900} fill={col} fontFamily="inherit" opacity={ease(f, b.t + 8, 8)}>{b.label}</text>}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
const fx = (x: number, s: number, i: number) => x + s * (i * PITCH + PW / 2); // centre x of post i (0-based)

const Can: React.FC<{ x: number; y: number; color: string; start?: number; s?: number }> = ({ x, y, color, start = 0, s = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${s * pop(f, start)})`, transformOrigin: '50% 100%' }}>
      <svg width={140} height={170} viewBox="0 0 140 170">
        <path d="M30 40 C30 -6 110 -6 110 40" fill="none" stroke="#8a91a0" strokeWidth={7} />
        <rect x={14} y={34} width={112} height={128} rx={14} fill="#f1f2f6" stroke="#8a91a0" strokeWidth={5} />
        <rect x={14} y={70} width={112} height={56} fill={color} stroke={color === '#ffffff' ? '#333' : color} strokeWidth={5} />
        <rect x={6} y={26} width={128} height={18} rx={8} fill="#c9ced9" stroke="#8a91a0" strokeWidth={4} />
      </svg>
    </div>
  );
};

const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; start?: number; m1?: number; m2?: number }> = ({ x = 60, y, w, sz, start = 0, m1 = 0, m2 = 0 }) => {
  const f = useCurrentFrame();
  const hl = (m: number, col: string) => ({ background: `linear-gradient(transparent 55%, ${col} 55%)`, backgroundSize: `${ease(f, m, 14) * 100}% 100%`, backgroundRepeat: 'no-repeat' as const });
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: sz, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      Five fence posts stand in a row. Each post is red, white or blue, and posts next to each other must be{' '}
      <span style={hl(m1, 'rgba(123,97,255,0.3)')}>different colors</span>. <span style={hl(m2, 'rgba(239,67,67,0.28)')}>Exactly 2</span> of the posts are red. How many ways can the posts be painted?
    </div>
  );
};
const CHOICES = [8, 12, 16, 24, 26];
const ChoiceRow: React.FC<{ x: number; y: number; start?: number }> = ({ x, y, start = 0 }) => (
  <Choices x={x} y={y} start={(i) => start + i * 6} items={CHOICES.map((c) => <span key={c}>{c}</span>)} />
);

// ---------- intro / question / asked ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Fence x={540} y={250} s={1.15} posts={st('GGGGG')} />
    <Can x={640} y={680} color={PR} start={at(scene, 0, 0.3)} />
    <Can x={890} y={680} color="#ffffff" start={at(scene, 0, 0.4)} />
    <Can x={1140} y={680} color={PB} start={at(scene, 0, 0.5)} />
    <Chip x={960} y={95} center start={at(scene, 0, 0.55)} color={RED} size={56}>exactly 2 red</Chip>
  </>
);

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard y={130} w={1800} sz={50} start={at(scene, 1, 0.1)} m1={at(scene, 2, 0.35)} m2={at(scene, 2, 0.6)} />
    <Fence x={120} y={440} s={0.8} posts={st('GGGGG')} />
    <Can x={1000} y={520} color={PR} s={0.8} />
    <Can x={1130} y={520} color="#ffffff" s={0.8} />
    <Can x={1260} y={520} color={PB} s={0.8} />
    <div style={{ opacity: 1 }}><ChoiceRow x={120} y={730} start={at(scene, 3, 0.05)} /></div>
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fence x={200} y={230} posts={st('RWRBW', L(0, 0.1), 6)} start={L(0)} end={L(1)} />
      <Tick x={1050} y={330} start={L(0, 0.75)} end={L(1)} word="works" size={60} />
      <Fence x={200} y={230} posts={st('RRBWB', L(1, 0.1), 6)} start={L(1)} />
      <Cross x={1050} y={330} start={L(1, 0.7)} word="doesn't work" size={60} />
      <Label x={fx(200, 1, 0) + 80} y={520} start={L(1, 0.5)} size={56} color={RED}>touch!</Label>
      <Label x={580} y={620} start={L(0, 0.5)} end={L(1)} size={54} color={C.muted}>2 reds, neighbors differ</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={140} w={1240} sz={46} />
    <ChoiceRow x={60} y={560} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const REDS: Record<string, [number, number]> = { a: [1, 3], b: [1, 4], c: [1, 5], d: [2, 4], e: [2, 5], f: [3, 5] };
const redPosts = (n: number, [p, q]: [number, number], t: number): PS[] =>
  Array.from({ length: n }, (_, i) => (i + 1 === p || i + 1 === q ? [['G', 0], ['R', t]] : [['G', 0]]));

const SolReds: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const col1 = ['a', 'b', 'c'], col2 = ['d', 'e', 'f'];
  return (
    <>
      <Win from={0} to={L(1)}>
        <Fence x={580} y={200} posts={redPosts(5, [1, 4], L(0, 0.55))} />
      </Win>
      <Win from={L(1)} to={L(3)}>
        {col1.map((k, i) => <Fence key={k} x={160} y={170 + i * 190} s={0.5} nums={false} posts={redPosts(5, REDS[k], L(1, 0.1 + i * 0.28))} />)}
        {col2.map((k, i) => <Fence key={k} x={700} y={170 + i * 190} s={0.5} start={L(2)} nums={false} posts={redPosts(5, REDS[k], L(2, 0.1 + i * 0.22))} />)}
        <Chip x={1500} y={380} center start={L(2, 0.65)} color={VIO} size={64}>6 placements</Chip>
      </Win>
      <Win from={L(3)} to={INF}>
        <Fence x={580} y={160} posts={redPosts(5, [1, 4], 0).map((p, i) => (i === 1 ? [['G', 0], ['W', L(4, 0.1)], ['B', L(4, 0.55)]] : i === 2 ? [['G', 0], ['B', L(4, 0.1)], ['W', L(4, 0.55)]] : p))}
          brackets={[{ a: 2, b: 3, t: L(3, 0.45), label: 'run' }, { a: 5, b: 5, t: L(3, 0.65), label: 'run' }]} />
        <Chip x={1440} y={400} start={L(4, 0.65)} color={VIO} size={64}>× 2</Chip>
        <Label x={960} y={600} start={L(4, 0.1)} size={54} color={C.muted}>starts white or blue, then takes turns</Label>
      </Win>
    </>
  );
};

const SolRuns: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 5);
  const f = useCurrentFrame();
  const mini = (k: string, x: number, t: number, br: Br[], n: string) => (
    <>
      <Fence x={x} y={230} s={0.5} nums={false} posts={redPosts(5, REDS[k], t)} brackets={br} />
      <Chip x={x + 190} y={430} center start={t + 14} color={VIO} size={56}>{n}</Chip>
    </>
  );
  return (
    <>
      <Win from={0} to={L(1)}>
        <Fence x={580} y={150} posts={redPosts(5, [1, 5], L(0, 0.1))} brackets={[{ a: 2, b: 4, t: L(0, 0.45), label: '2' }]} />
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Fence x={580} y={150} posts={redPosts(5, [1, 3], 0)} brackets={[{ a: 2, b: 2, t: L(1, 0.1), label: '2' }, { a: 4, b: 5, t: L(1, 0.25), label: '2' }]} />
        <Eq x={960} y={620} start={L(1, 0.55)} tex={T`2 \times 2 = 4`} size={80} />
      </Win>
      <Win from={L(2)} to={L(3)}>
        {mini('b', 150, L(2), [{ a: 2, b: 3, t: L(2, 0.1) }, { a: 5, b: 5, t: L(2, 0.1) }], '4')}
        {mini('e', 730, L(2, 0.25), [{ a: 1, b: 1, t: L(2, 0.3) }, { a: 3, b: 4, t: L(2, 0.3) }], '4')}
        {mini('f', 1310, L(2, 0.5), [{ a: 1, b: 2, t: L(2, 0.55) }, { a: 4, b: 4, t: L(2, 0.55) }], '4')}
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Fence x={580} y={150} posts={redPosts(5, [2, 4], L(3, 0.05))} brackets={[{ a: 1, b: 1, t: L(3, 0.3), label: '2' }, { a: 3, b: 3, t: L(3, 0.4), label: '2' }, { a: 5, b: 5, t: L(3, 0.5), label: '2' }]} />
        <Eq x={960} y={620} start={L(3, 0.65)} tex={T`2 \times 2 \times 2 = 8`} size={80} />
      </Win>
      <Win from={L(4)} to={INF}>
        <Eq x={960} y={230} start={L(4, 0.05)} tex={T`4 \times 4 = 16`} size={96} />
        <Eq x={960} y={420} start={L(4, 0.55)} end={L(5)} tex={T`2 + 16 + 8 = \;?`} size={96} />
        <Eq x={960} y={420} start={L(5, 0.05)} tex={T`2 + 16 + 8 = 26`} size={96} color={OK} />
      </Win>
      {f >= end - 40 && <Confetti x={1600} y={560} start={end - 40} seed={5} />}
      <Badge x={1600} y={640} value="E" start={L(5, 0.1)} />
      <Chime start={end - 20} />
    </>
  );
};

// ---------- solution 2 ----------
const SolTwo: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const slotX = (i: number) => 520 + i * 190;
  const row = (y: number, start: number, fences: string[], label: string) => (
    <>
      {fences.map((c, i) => <Fence key={i} x={90 + i * 340} y={y} s={0.3} nums={false} start={start - 4} posts={st(c, start, 3)} />)}
      <Label x={760} y={y + 6} center={false} start={start + 18} size={54}>{label}</Label>
    </>
  );
  return (
    <>
      <Win from={0} to={L(1)}>
        <div style={{ position: 'absolute', left: 260, top: 330, width: 1400, height: 130, borderRadius: 26, border: `6px solid ${GRN}`, background: 'rgba(12,194,129,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingRight: 540, fontSize: 64, fontWeight: 900, color: GRN, opacity: ease(f, L(0, 0.15), 12) }}>all fences</div>
        <div style={{ position: 'absolute', left: 1120, top: 330, width: 540 * ease(f, L(0, 0.6), 18), height: 130, borderRadius: '0 26px 26px 0', background: 'rgba(245,159,10,0.4)', border: `6px solid ${C.amber}`, boxSizing: 'border-box', overflow: 'hidden', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: '#a86a00' }}>wrong ones</div>
      </Win>
      <Win from={L(1)} to={L(2)}>
        {[3, 2, 2, 2, 2].map((n, i) => (
          <Chip key={i} x={slotX(i)} y={200} center start={L(1, 0.12 + i * 0.1)} color={i ? VIO : GRN} soft size={84}>{n}</Chip>
        ))}
        <Label x={slotX(0)} y={345} start={L(1, 0.2)} size={46} color={C.muted}>post 1</Label>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={`M ${slotX(1) - 70} 400 L ${slotX(1) - 70} 420 L ${slotX(4) + 70} 420 L ${slotX(4) + 70} 400`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, L(1, 0.4), 16)} />
        </svg>
        <Label x={(slotX(1) + slotX(4)) / 2} y={440} start={L(1, 0.5)} size={72} color={VIO} weight={900}>16</Label>
        <Eq x={960} y={620} start={L(1, 0.72)} tex={T`3 \times 16 = 48`} size={84} />
      </Win>
      <Win from={L(2)} to={L(7)}>
        {row(150, L(2, 0.1), ['WBWBW', 'BWBWB'], '0 red: 2')}
        {row(270, L(3, 0.1), ['RWBWB', 'BWBWR'], '1 red, at an end: 2 + 2 = 4')}
        {row(390, L(4, 0.1), ['WRWBW'], '1 red, inside: 3 × 4 = 12')}
        {row(510, L(5, 0.1), ['RWRBR'], '3 red: 4')}
        <Eq x={960} y={600} start={L(6, 0.05)} tex={T`2 + 4 + 12 + 4 = 22`} size={64} />
        <Eq x={960} y={710} start={L(6, 0.45)} tex={T`48 - 22 = 26`} size={64} color={OK} />
        <Tick x={1480} y={715} start={L(6, 0.8)} word="match" size={52} />
      </Win>
      <Win from={L(7)} to={INF}>
        <Card x={260} y={250} w={1400} h={350} start={L(7)} color={GRN} />
        <Label x={960} y={285} start={L(7, 0.1)} size={64} weight={900} color={GRN}>Pick this one when</Label>
        <Label x={960} y={385} start={L(7, 0.3)} size={60}>the ones you don't want</Label>
        <Label x={960} y={465} start={L(7, 0.5)} size={60}>are quicker to count</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const hdr = (val: string, s: number, e: number) => <Cross x={150} y={190} start={s} end={e} word={val} size={56} />;
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('Choice D', L(0, 0.1), L(2))}
      {hdr('Choice C', L(2, 0.05), L(3))}
      {hdr('Choice A', L(3, 0.05), L(4))}
      {hdr('Choice B', L(4, 0.05), L(5))}
      <Eq x={960} y={400} start={L(0, 0.6)} end={L(1)} tex={T`6 \times 4 = 24`} size={90} />
      <Label x={960} y={540} start={L(0, 0.8)} end={L(1)} size={50} color={C.muted}>every placement gets 4 ways</Label>
      <Fence x={200} y={350} s={0.6} nums={false} posts={redPosts(5, [1, 5], 0)} start={L(1)} end={L(2)} brackets={[{ a: 2, b: 4, t: L(1, 0.2) }]} />
      <Chip x={200 + 0.6 * 380} y={620} center start={L(1, 0.4)} end={L(2)} color={VIO} size={56}>1 run</Chip>
      <Fence x={1000} y={350} s={0.6} nums={false} posts={redPosts(5, [2, 4], 0)} start={L(1)} end={L(2)} brackets={[{ a: 1, b: 1, t: L(1, 0.65) }, { a: 3, b: 3, t: L(1, 0.65) }, { a: 5, b: 5, t: L(1, 0.65) }]} />
      <Chip x={1000 + 0.6 * 380} y={620} center start={L(1, 0.8)} end={L(2)} color={VIO} size={56}>3 runs</Chip>
      <Eq x={960} y={400} start={L(2, 0.6)} end={L(3)} tex={T`4 \times 4 = 16`} size={90} />
      <Label x={960} y={540} start={L(2, 0.8)} end={L(3)} size={50} color={C.muted}>only the placements with 2 runs</Label>
      <Fence x={580} y={290} posts={redPosts(5, [2, 4], 0)} start={L(3, 0.2)} end={L(4)} nums={false} s={0.75} />
      <Eq x={1480} y={360} start={L(3, 0.55)} end={L(4)} tex={T`8`} size={110} />
      <Eq x={960} y={400} start={L(4, 0.6)} end={L(5)} tex={T`6 \times 2 = 12`} size={90} />
      <Label x={960} y={540} start={L(4, 0.8)} end={L(5)} size={50} color={C.muted}>every placement gets 2 ways</Label>
      <Fence x={500} y={230} s={0.85} posts={redPosts(5, [1, 3], 0).map((p, i) => (i === 1 ? [['G', 0], ['W', 0], ['B', L(5, 0.35)]] : i === 3 ? [['G', 0], ['W', 0], ['B', L(5, 0.65)]] : i === 4 ? [['G', 0], ['B', 0], ['W', L(5, 0.65)]] : p))}
        brackets={[{ a: 2, b: 2, t: L(5, 0.1), label: 'run' }, { a: 4, b: 5, t: L(5, 0.15), label: 'run' }]} start={L(5)} />
      <Eq x={960} y={650} start={L(5, 0.75)} tex={T`2 \times 2 = 4`} size={80} color={OK} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Fence x={500} y={300} s={0.9} n={6} posts={st('GGGGGG')} />
    <Chip x={960} y={170} center start={at(scene, 1, 0.1)} color={RED} size={60}>exactly 2 red</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <Fence x={120} y={270} s={0.7} n={6} posts={st('GGGGGG')} />
    <div style={{ position: 'absolute', left: 60, top: 600, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', fontSize: 48, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      6 posts, 3 colors, neighbors differ, exactly 2 red. How many ways?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 6);
  const f = useCurrentFrame();
  const m6 = (k: [number, number], x: number, y: number, t: number) => <Fence x={x} y={y} s={0.5} n={6} nums={false} posts={redPosts(6, k, t)} />;
  const left: [number, number][] = [[1, 3], [1, 4], [1, 5]];
  const right: [number, number][] = [[4, 6], [3, 6], [2, 6]];
  const mid: [number, number][] = [[2, 4], [2, 5], [3, 5]];
  return (
    <>
      <Win from={0} to={L(2)}>
        <Fence x={500} y={170} s={0.9} n={6} posts={redPosts(6, [1, 6], L(1, 0.05))} glow={[1, 6]} glowAt={L(0, 0.5)}
          brackets={[{ a: 2, b: 5, t: L(1, 0.4), label: '2' }]} />
      </Win>
      <Win from={L(2)} to={L(4)}>
        {left.map((k, i) => m6(k, 250, 160 + i * 170, L(2, 0.05 + i * 0.12)))}
        {right.map((k, i) => m6(k, 1050, 160 + i * 170, L(2, 0.5 + i * 0.12)))}
        <Eq x={960} y={700} start={L(3, 0.45)} tex={T`6 \times 4 = 24`} size={76} />
      </Win>
      <Win from={L(4)} to={L(5)}>
        {mid.map((k, i) => (
          <div key={i}>
            {m6(k, 150 + i * 600, 260, L(4, 0.1 + i * 0.2))}
            <Chip x={150 + i * 600 + 230} y={470} center start={L(4, 0.3 + i * 0.2)} color={VIO} size={64}>8</Chip>
          </div>
        ))}
      </Win>
      <Win from={L(5)} to={INF}>
        <Eq x={960} y={250} start={L(5, 0.1)} tex={T`3 \times 8 = 24`} size={96} />
        <Eq x={960} y={450} start={L(5, 0.55)} end={L(6)} tex={T`2 + 24 + 24 = \;?`} size={96} />
        <Eq x={960} y={450} start={L(6, 0.05)} tex={T`2 + 24 + 24 = 50`} size={96} color={OK} />
      </Win>
      {f >= end - 20 && <Confetti x={1600} y={560} start={end - 20} seed={9} />}
      <Badge x={1600} y={640} value="50" start={L(6, 0.05)} />
      <Chime start={end - 8} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={L(1) + 6}>
        <Fence x={580} y={150} posts={redPosts(5, [1, 4], L(0, 0.05))}
          brackets={[{ a: 2, b: 3, t: L(0, 0.4), label: '× 2' }, { a: 5, b: 5, t: L(0, 0.5), label: '× 2' }]} />
        <Label x={960} y={600} start={L(0, 0.6)} size={60} weight={900} color={GRN}>place the special color first</Label>
      </Win>
      <SignOff start={L(1, 0.1)} text="Keep your fences colorful!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-reds': SolReds,
  'sol1-runs': SolRuns,
  sol2: SolTwo,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): five unpainted posts with "?" and a red paint can. No reds placed, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Paint It', <span key="u" style={{ color: RED }}>Right?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Fence x={20} y={200} s={0.8} start={-20} posts={['?', '?', '?', '?', '?'].map((c) => [[c, 0]] as PS)} nums={false} />
      <Can x={250} y={20} color={PR} s={1.2} start={-20} />
    </div>
  </ThumbFrame>
);

export type { Scene };
