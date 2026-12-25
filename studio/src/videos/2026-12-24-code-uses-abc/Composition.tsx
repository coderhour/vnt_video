import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Choices, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-code-uses-abc';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const NOW = -999;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const LCOL: Record<string, string> = { A: '#0cc281', B: '#7b61ff', C: '#f5a524', D: '#3b82f6' };
const PROMPT = ['A code is 4 letters long and uses only the letters A, B and C.', 'Letters may repeat, but each of A, B and C must appear at least once.', 'How many codes are possible?'];
const CHOICES = ['24', '33', '36', '45', '81'];
const VPROMPT = 'A code is 5 letters long and uses only the letters A, B, C and D. Letters may repeat, but all four must appear at least once. How many codes are possible?';

// ---------- building blocks ----------
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

/** Fades in at `start`, out at `end`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** Parts of one equation on a baseline; each fades in at its own frame. Strings are KaTeX. */
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

/** A letter tile in its own colour; `ghost` = faded, `cross` = struck out. */
const Tile: React.FC<{ l: string; size?: number; start?: number; ghost?: boolean; cross?: number }> = ({ l, size = 90, start = NOW, ghost = false, cross }) => {
  const f = useCurrentFrame();
  if (f < start) return <div style={{ width: size, height: size }} />;
  return (
    <div style={{ position: 'relative', width: size, height: size, borderRadius: size * 0.2, background: LCOL[l], color: '#fff', fontSize: size * 0.62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ghost ? 0.3 : 1, transform: `scale(${pop(f, start)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
      {l}
      {cross !== undefined && f >= cross && <div style={{ position: 'absolute', left: -8, top: '50%', width: (size + 16) * ease(f, cross, 10), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-20deg)', transformOrigin: '0 50%' }} />}
    </div>
  );
};

/** Tiles at absolute positions (centres cx + i*step). */
const TileRow: React.FC<{ cx: number; y: number; letters: string[]; starts: number[]; size?: number; step?: number; ghost?: number[]; cross?: [number, number][] }> = ({ cx, y, letters, starts, size = 90, step = 130, ghost = [], cross = [] }) => {
  const x0 = cx - ((letters.length - 1) * step) / 2 - size / 2;
  return (
    <>
      {letters.map((l, i) => (
        <div key={i} style={{ position: 'absolute', left: x0 + i * step, top: y }}>
          <Tile l={l} size={size} start={starts[i]} ghost={ghost.includes(i)} cross={cross.find(([k]) => k === i)?.[1]} />
        </div>
      ))}
    </>
  );
};

type SS = [string, number]; // text ('' empty, '?' unknown, '*' cycles A/B/C), start frame
const Spots: React.FC<{ cx: number; y: number; n?: number; s?: number; slots?: SS[][]; hot?: [number, number, number, string][]; nums?: boolean; start?: number; end?: number; tint?: string }> = ({
  cx, y, n = 4, s = 1, slots, hot = [], nums = false, start = NOW, end = INF, tint,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = 150 * s, gap = 40 * s, W = n * w + (n - 1) * gap, x0 = cx - W / 2;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: n }, (_, i) => {
        const st = (slots?.[i] ?? []).filter(([, a]) => f >= a).pop();
        let t = st ? st[0] : '';
        if (t === '*') t = 'ABC'[Math.floor(f / 10) % 3];
        const h = hot.find(([k, a, b]) => k === i && f >= a && f < b);
        const col = t && LCOL[t] ? LCOL[t] : t === '?' ? AMB : C.muted;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x0 + i * (w + gap), top: y, width: w, height: w, boxSizing: 'border-box', borderRadius: w * 0.18, border: `${h ? 8 : 5}px ${t ? 'solid' : 'dashed'} ${h ? h[3] : t ? col : tint ?? '#b8c0d4'}`, background: t && LCOL[t] ? LCOL[t] : t === '?' ? '#fff3d6' : '#fff',
              color: t && LCOL[t] ? '#fff' : AMB, fontSize: w * 0.6, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${st ? pop(f, st[1]) : 1})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>{t}</div>
            {nums && <div style={{ position: 'absolute', left: x0 + i * (w + gap), top: y + w + 4, width: w, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{i + 1}</div>}
          </div>
        );
      })}
    </div>
  );
};
/** word -> one slot list per spot ('_' stays empty); letters appear `step` frames apart from `s0`. */
const fill = (word: string, s0: number, step = 6): SS[][] => word.split('').map((c, i) => (c === '_' ? [] : [[c, s0 + i * step]]));

const Mark: React.FC<{ x: number; y: number; start: number; end?: number; ok?: boolean; size?: number }> = ({ x, y, start, end = INF, ok = false, size = 72 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color: ok ? OK : RED, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, (end === INF ? 1e8 : end) - 7, 7) }}>{ok ? '✓' : '✗'}</div>;
};

const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; at?: number[]; text?: string }> = ({ x = 60, y, w, sz, at: st = [0, 0, 0], text }) => {
  const f = useCurrentFrame();
  const parts = text ? [text] : PROMPT;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `4px solid ${C.line}`, borderRadius: 28, padding: '18px 34px', fontSize: sz, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, st[0], 10) }}>
      {parts.map((p, i) => <span key={i} style={{ opacity: ease(f, st[i] ?? 0, 10) }}>{p}{' '}</span>)}
    </div>
  );
};

const CardTag: React.FC<{ x: number; y: number; w: number; h: number; w1: string; l: string[]; start: number; end?: number; color: string }> = ({ x, y, w, h, w1, l, start, end = INF, color }) => (
  <>
    <Card x={x} y={y} w={w} h={h} start={start} end={end} color={color} />
    <Label x={x + w / 2} y={y + h / 2 - 68} size={60} weight={900} color={color} start={start + 4} end={end}>{w1}</Label>
    <Label x={x + w / 2} y={y + h / 2 + 4} size={48} weight={800} color={C.muted} start={start + 4} end={end}>{l.join(' ')}</Label>
  </>
);

const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Spots cx={960} y={250} s={1.2} />
    <Label x={960} y={80} size={64} weight={900} color={VIO} start={4}>4 spots</Label>
    <TileRow cx={960} y={560} letters={['A', 'B', 'C']} starts={[10, 18, 26]} size={130} step={230} />
    <Label x={960} y={720} size={56} weight={900} color={C.muted} start={34}>All three must get in</Label>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  return (
    <>
      <QCard y={130} w={1800} sz={50} at={[0, 0, 0]} />
      <Spots cx={430} y={400} s={0.87} />
      <TileRow cx={1290} y={400} letters={['A', 'B', 'C']} starts={[L[2], L[2] + 6, L[2] + 12]} size={110} step={330} />
      {[0, 1, 2].map((i) => <Label key={i} x={960 + i * 330} y={540} color={LCOL['ABC'[i]]} size={48} weight={900} start={L[2] + 14 + i * 10}>at least once</Label>)}
      <Choices x={80} y={690} start={(i) => L[3] + 10 + i * 18} items={CHOICES} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Win to={L1}>
        <Spots cx={520} y={150} s={0.8} slots={fill('ABCC', 8, 8)} />
        <Spots cx={1400} y={150} s={0.8} slots={fill('CCBA', 52, 8)} />
        <Label x={960} y={170} size={90} weight={900} color={RED} start={at(scene, 0, 0.62)}>≠</Label>
        <Chip x={960} y={400} center color={OK} size={56} start={at(scene, 0, 0.7)}>two different codes</Chip>
      </Win>
      <Win from={L1}>
        <Spots cx={960} y={250} s={1} slots={fill('AABB', L1 + 8, 8)} />
        <TileRow cx={960} y={470} letters={['C']} starts={[L1 + 10]} size={100} ghost={[0]} />
        <Label x={1130} y={480} center={false} size={56} weight={900} color={RED} start={at(scene, 1, 0.55)}>no C!</Label>
        <Mark x={1320} y={455} start={at(scene, 1, 0.65)} />
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={140} w={1250} sz={46} at={[0, 0, 0]} />
    <Choices x={60} y={600} start={() => 0} items={CHOICES} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const SOL1 = [['AA', 'B', 'C'], ['BB', 'A', 'C'], ['CC', 'A', 'B']];
const Double: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2].map((i) => at(scene, i));
  const cards = [0, 1, 2].map((i) => (
    <CardTag key={i} x={200 + i * 540} y={470} w={480} h={200} color={LCOL['ABC'[i]]} start={L[2] + 12 + i * 14} w1={SOL1[i].join(' · ')} l={[`double ${'ABC'[i]}`]} />
  ));
  return (
    <>
      <Spots cx={960} y={130} slots={[[['A', L[0] + 20]], [['B', L[0] + 40]], [['C', L[0] + 60]], [['*', L[0] + 100], ['A', L[1]]]]} hot={[[3, L[0] + 100, L[1], AMB]]} />
      <Label x={960} y={310} size={56} weight={900} color={AMB} start={L[0] + 100} end={L[1]}>the 4th spot repeats a letter</Label>
      <Chip x={960} y={330} center color={VIO} size={60} start={L[1] + 20}>2 + 1 + 1</Chip>
      {cards}
      <Chip x={960} y={700} center color={OK} size={60} start={at(scene, 2, 0.78)}>3 ways</Chip>
    </>
  );
};

const PAIRS: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
const MiniRow: React.FC<{ x: number; y: number; pair: [number, number]; start: number }> = ({ x, y, pair, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 8, opacity: ease(f, start, 8), transform: `translateX(${(1 - ease(f, start, 10)) * 24}px)` }}>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ width: 64, height: 64, boxSizing: 'border-box', borderRadius: 12, border: pair.includes(i) ? 'none' : '4px dashed #b8c0d4', background: pair.includes(i) ? LCOL.A : '#fff', color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{pair.includes(i) ? 'A' : ''}</div>
      ))}
    </div>
  );
};
const SpotsScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const fr = (i: number, t: number) => at(scene, i, t);
  // when each pair of A-spots is shown on the left lock (and its mini row on the right)
  const t1 = [0.2, 0.26, 0.32, 0.55, 0.61, 0.85].map((t) => fr(1, t));
  const grid = PAIRS.map(([a, b], k) => ({ pair: [a, b] as [number, number], x: k < 3 ? 1060 : 1460, y: 150 + (k < 3 ? k : k - 3) * 100 + (k === 5 ? 40 : 0), start: t1[k] }));
  const sl: SS[][] = [[], [], [], []];
  PAIRS.forEach(([a, b], k) => { const e = k < 5 ? t1[k + 1] : L[2]; sl[a].push(['A', t1[k]], ['', e]); sl[b].push(['A', t1[k]], ['', e]); });
  const aabc = [[['A', L[3]]], [['A', L[3]]], [['B', fr(3, 0.3)], ['C', fr(3, 0.7)]], [['C', fr(3, 0.45)], ['B', fr(3, 0.7)]]] as SS[][];
  return (
    <>
      <Spots cx={500} y={150} s={0.8} nums slots={f < L[2] ? sl : f >= L[3] ? aabc : undefined} start={L[0] + 10}
        hot={[[0, L[0] + 20, L[1], VIO], [1, L[0] + 20, L[1], VIO], [2, L[0] + 20, L[1], VIO], [3, L[0] + 20, L[1], VIO]]} />
      <Label x={120} y={370} center={false} size={52} weight={900} color={LCOL.A} start={L[0] + 4} end={L[2]}>Say it's A: two A's, which spots?</Label>
      {grid.map((g, k) => <MiniRow key={k} {...g} />)}
      {[['3', 1010, 180, t1[0]], ['2', 1415, 180, t1[3]], ['1', 1415, 370, t1[5]]].map(([n, x, y, a]) => <Label key={n as string} x={x as number} y={y as number} size={48} weight={900} color={VIO} start={a as number}>{n}</Label>)}
      <Eq x={120} y={480} parts={[[T`3 + 2 + 1 =`, L[2]], [T`6`, fr(2, 0.45)]]} size={72} lastColor={OK} />
      <Chip x={120} y={355} start={L[3] + 4} color={VIO} size={52}>B and C: 2 ways</Chip>
      <Eq x={120} y={600} parts={[[T`6 \times 2 =`, L[4]], [T`12`, fr(4, 0.6)]]} size={72} lastColor={OK} />
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const L = [0, 1].map((i) => at(scene, i));
  const end = lineEnd(scene, 1);
  return (
    <>
      {[0, 1, 2].map((i) => (
        <div key={i}>
          <CardTag x={170 + i * 560} y={170} w={480} h={200} color={LCOL['ABC'[i]]} start={0} w1={SOL1[i].join(' · ')} l={[`double ${'ABC'[i]}`]} />
          <Label x={410 + i * 560} y={385} size={96} weight={900} color={LCOL['ABC'[i]]} start={at(scene, 0, 0.25 + i * 0.12)}>12</Label>
        </div>
      ))}
      <Eq x={960} y={540} center size={96} parts={[[T`3 \times 12`, at(scene, 0, 0.62)], [T`= 36`, L[1] + 4]]} lastColor={OK} />
      <Confetti x={960} y={500} start={L[1] + 4} seed={5} />
      <Chime start={end} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const fr = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const E = L[7];
  return (
    <>
      <Win to={E}>
        <Label x={500} y={120} size={56} weight={900} color={OK} start={fr(0, 0.35)}>All codes</Label>
        <Label x={1130} y={120} size={56} weight={900} color={RED} start={fr(0, 0.7)}>− codes that miss a letter</Label>
        <Eq x={140} y={215} size={64} parts={[[T`3 \times 3 \times 3 \times 3 =`, L[1] + 20], [T`81`, fr(1, 0.8)]]} lastColor={OK} />
        <Eq x={140} y={315} size={64} parts={[[T`2 \times 2 \times 2 \times 2 =`, L[2] + 36], [T`16`, fr(2, 0.8)]]} lastColor={RED} />
        <Chip x={1010} y={318} soft color={RED} size={50} start={fr(2, 0.12)}>no C</Chip>
        <Chip x={1230} y={318} soft color={RED} size={50} start={fr(3, 0.05)}>no A: 16</Chip>
        <Chip x={1520} y={318} soft color={RED} size={50} start={fr(3, 0.25)}>no B: 16</Chip>
        <Eq x={140} y={415} size={64} parts={[[T`3 \times 16 =`, fr(3, 0.62)], [T`48`, fr(3, 0.9)]]} lastColor={RED} />
        <div style={{ position: 'absolute', left: 140, top: 515, display: 'flex', gap: 10, opacity: ease(f, L[4], 8) }}>
          {[0, 1, 2, 3].map((i) => <Tile key={i} l="A" size={72} start={L[4] + i * 4} />)}
        </div>
        <Chip x={520} y={518} soft color={RED} size={48} start={fr(4, 0.3)}>no B</Chip>
        <Chip x={700} y={518} soft color={RED} size={48} start={fr(4, 0.4)}>no C</Chip>
        <Label x={900} y={522} center={false} size={52} weight={900} color={RED} start={fr(4, 0.5)}>counted twice!</Label>
        <Label x={1330} y={522} center={false} size={56} weight={900} color={LCOL.B} start={fr(4, 0.75)}>BBBB</Label>
        <Label x={1610} y={522} center={false} size={56} weight={900} color={LCOL.C} start={fr(4, 0.82)}>CCCC</Label>
        <Eq x={140} y={605} size={64} parts={[[T`48 - 3 =`, L[5] + 30], [T`45`, fr(5, 0.8)]]} lastColor={RED} />
        <Eq x={140} y={705} size={64} parts={[[T`81 - 45 =`, L[6]], [T`36`, fr(6, 0.7)]]} lastColor={OK} />
        <Mark x={620} y={698} ok start={fr(6, 0.8)} size={64} />
      </Win>
      <Win from={E}>
        <Card x={260} y={240} w={1400} h={330} start={E} color={VIO} />
        <Label x={960} y={290} size={60} weight={900} color={VIO} start={fr(7, 0.15)}>Long code, lots of repeats?</Label>
        <Label x={960} y={410} size={60} weight={900} color={OK} start={fr(7, 0.5)}>Count all, take away the bad.</Label>
      </Win>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const fr = (i: number, t: number) => at(scene, i, t);
  const hdr = (v: string, s: number, e: number) => <Chip x={150} y={180} start={s} end={e} color={RED} size={60}>{v}</Chip>;
  const lbl = (t: React.ReactNode, s: number, e: number, y = 420) => <Label x={150} y={y} center={false} size={52} weight={800} color={RED} start={s} end={e}>{t}</Label>;
  return (
    <>
      <Card x={100} y={150} w={1700} h={660} start={0} />
      {hdr('24', fr(0, 0.05), L[2])}
      <Eq x={150} y={290} end={L[2]} parts={[[T`4 \times 3 \times 2 \times 1 =`, fr(0, 0.2)], [T`24`, fr(0, 0.45)]]} lastColor={RED} />
      {lbl('4 different letters', fr(0, 0.6), L[2])}
      <Win from={L[1]} to={L[2]}>
        <TileRow cx={620} y={520} letters={['A', 'B', 'C', 'D']} starts={[L[1], L[1], L[1], L[1] + 6]} size={100} step={150} cross={[[3, fr(1, 0.45)]]} />
        <Label x={1150} y={545} center={false} size={56} weight={900} color={RED} start={fr(1, 0.45)}>only 3 letters!</Label>
      </Win>
      {hdr('33', fr(2, 0.05), L[4])}
      <Eq x={150} y={290} end={L[4]} parts={[[T`81 - 48 =`, fr(2, 0.3)], [T`33`, fr(2, 0.7)]]} lastColor={RED} />
      {lbl('took away all 48', fr(2, 0.4), L[4])}
      <Win from={L[3]} to={L[4]}>
        {['A', 'B', 'C'].map((l, i) => <Label key={l} x={560 + i * 380} y={520} size={80} weight={900} color={LCOL[l]} start={fr(3, 0.35 + i * 0.12)}>{l.repeat(4)}</Label>)}
        <Label x={960} y={650} size={56} weight={900} color={RED} start={fr(3, 0.7)}>each one taken away twice</Label>
      </Win>
      {hdr('45', fr(4, 0.05), L[5])}
      <Eq x={150} y={290} end={L[5]} parts={[[T`81 - 36 =`, fr(4, 0.12)], [T`45`, fr(4, 0.2)]]} lastColor={RED} />
      {lbl('codes that MISS a letter', fr(4, 0.2), L[5])}
      <Win from={fr(4, 0.4)} to={L[5]}>
        <Spots cx={700} y={500} s={0.9} slots={fill('AABB', fr(4, 0.45), 6)} />
        <Label x={1130} y={530} center={false} size={56} weight={900} color={RED} start={fr(4, 0.7)}>no C: bad code</Label>
      </Win>
      {hdr('81', fr(5, 0.05), INF)}
      <Eq x={150} y={290} parts={[[T`3 \times 3 \times 3 \times 3 =`, fr(5, 0.25)], [T`81`, fr(5, 0.35)]]} lastColor={RED} />
      {lbl('every code, even the bad ones', fr(5, 0.5), INF)}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Chip x={60} y={130} start={0} color={C.primary} size={56}>Your turn!</Chip>
      <Spots cx={960} y={230} n={5} slots={[]} start={at(scene, 0, 0.5)} />
      <TileRow cx={960} y={470} letters={['A', 'B', 'C', 'D']} starts={[8, 14, 20, 26].map((v) => at(scene, 0, 0.55) + v)} size={110} step={200} />
      <QCard y={620} w={1800} sz={44} at={[L1 - 20, L1 - 20, L1 - 20]} text={VPROMPT} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={0} color={C.primary} size={56}>Your turn!</Chip>
    <QCard y={230} w={1250} sz={46} text={VPROMPT} />
    <TileRow cx={660} y={600} letters={['A', 'B', 'C', 'D']} starts={[0, 0, 0, 0]} size={110} step={200} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const fr = (i: number, t: number) => at(scene, i, t);
  const end = lineEnd(scene, 4);
  return (
    <>
      <Spots cx={960} y={110} n={5} s={0.8} slots={[[['A', L[0] + 10]], [['B', L[0] + 20]], [['C', L[0] + 30]], [['D', L[0] + 40]], [['*', L[0] + 70], ['A', L[1]]]]} />
      <Label x={140} y={335} center={false} size={64} weight={800} start={fr(0, 0.75)}>4 ways</Label>
      <Label x={900} y={338} center={false} size={50} weight={800} color={VIO} start={fr(0, 0.75)}>which letter is doubled</Label>
      <Eq x={140} y={440} parts={[[T`4 + 3 + 2 + 1 =`, L[1] + 20], [T`10`, fr(1, 0.85)]]} size={64} lastColor={OK} />
      <Label x={900} y={448} center={false} size={50} weight={800} color={VIO} start={fr(1, 0.3)}>its 2 spots</Label>
      <Eq x={140} y={550} parts={[[T`3 \times 2 \times 1 =`, L[2] + 20], [T`6`, fr(2, 0.85)]]} size={64} lastColor={OK} />
      <Label x={900} y={558} center={false} size={50} weight={800} color={VIO} start={fr(2, 0.3)}>the rest in order</Label>
      <Eq x={140} y={680} parts={[[T`4 \times 10 \times 6`, L[3]], [T`= 240`, L[4] + 4]]} size={80} lastColor={OK} />
      <Confetti x={1500} y={650} start={L[4] + 4} seed={9} />
      <Chime start={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2].map((i) => at(scene, i));
  const fr = (i: number, t: number) => at(scene, i, t);
  const steps = ['Pick the letter', 'Pick its 2 spots', 'Arrange the rest'];
  return (
    <>
      <Win to={L[1]}>
        <Spots cx={960} y={160} slots={[[['A', L[0] + 10]], [['B', L[0] + 20]], [['C', L[0] + 30]], [['A', fr(0, 0.5)]]]} hot={[[3, fr(0, 0.5), INF, AMB]]} />
        <Label x={960} y={400} size={60} weight={900} color={VIO} start={fr(0, 0.3)}>one more spot than letters</Label>
        <Label x={960} y={500} size={60} weight={900} color={AMB} start={fr(0, 0.6)}>one letter is doubled</Label>
      </Win>
      <Win from={L[1]} to={L[2]}>
        {steps.map((s, i) => (
          <Chip key={s} x={150 + i * 560} y={300} start={fr(1, 0.05 + i * 0.3)} color={[C.primary, VIO, AMB][i]} size={50}>{`${i + 1}. ${s}`}</Chip>
        ))}
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-double': Double,
  'sol1-spots': SpotsScene,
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

// YouTube thumbnail: a lock with four "?" spots and the A B C tiles. No answer, no counts.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who Gets', <span key="u">In<span style={{ color: RED }}>?</span></span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Spots cx={330} y={120} s={0.8} slots={[[['?', NOW]], [['?', NOW]], [['?', NOW]], [['?', NOW]]]} />
      <div style={{ position: 'absolute', left: 0, top: 330, width: 660, display: 'flex', justifyContent: 'center', gap: 40 }}>
        {['A', 'B', 'C'].map((l) => <Tile key={l} l={l} size={150} />)}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
