import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-odd-numbers-six-divisors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const OK = C.green;
const ERR = C.red;
const VIO = C.violet;
const GRN = C.primary;
const PRIME: Record<number, string> = { 2: C.blue, 3: C.amber, 5: '#ec4899', 7: '#0d9488' };
const col = (p: number) => PRIME[p] ?? '#64748b';
const CH = [6, 7, 8, 9, 10];

// ---------- word cues ----------
const words = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene frame where a phrase of line i is spoken (its nth occurrence). A missing phrase throws. */
const q = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = words(s, i);
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
const from = (s: Scene, i: number) => s.lines[i].from;
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;

// ---------- building blocks ----------
type BoxP = { x: number; y: number; start?: number; end?: number; center?: boolean; style?: React.CSSProperties; children?: React.ReactNode };
/** Absolutely placed element that fades in at `start` and out just before `end`. */
const Box: React.FC<BoxP> = ({ x, y, start = -20, end = 1e9, center, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', boxSizing: 'border-box', ...style, opacity: o * (1 - ease(f, end - 8, 8)), transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>{children}</div>
  );
};
const Say: React.FC<BoxP & { size?: number; color?: string; w?: number }> = ({ size = 52, color = C.ink, w, style, ...p }) => (
  <Box {...p} style={{ fontSize: size, fontWeight: 800, color, lineHeight: 1.2, ...(w ? { width: w, whiteSpace: 'normal' } : {}), ...style }} />
);
const Tag: React.FC<BoxP & { color?: string }> = ({ color = VIO, style, ...p }) => (
  <Box {...p} style={{ background: color, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: 50, fontWeight: 800, ...style }} />
);
const Card: React.FC<BoxP & { w: number; h?: number; color?: string }> = ({ w, h, color, style, ...p }) => (
  <Box {...p} style={{ width: w, height: h, whiteSpace: 'normal', background: C.card, borderRadius: 28, padding: '20px 32px', border: color ? `6px solid ${color}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...style }} />
);
/** KaTeX parts on one line, each shown when it is spoken. */
const Eq: React.FC<{ x: number; y: number; parts: [string, number, string?][]; size?: number; end?: number }> = ({ x, y, parts, size = 64, end }) => {
  const f = useCurrentFrame();
  return (
    <Box x={x} y={y} start={parts[0][1]} end={end} style={{ display: 'flex', gap: size * 0.24 }}>
      {parts.map(([t, s, c], i) => <span key={i} style={{ opacity: ease(f, s, 8) }}><Tex tex={t} size={size} color={c ?? C.ink} /></span>)}
    </Box>
  );
};
const Sq: React.FC<BoxP & { color: string; w?: number; h?: number; fs?: number; dashed?: boolean }> = ({ color, w = 100, h, fs = 60, dashed, style, ...p }) => (
  <Box {...p} style={{ width: w, height: h ?? w, borderRadius: 20, background: dashed ? '#fff' : color, border: dashed ? `6px dashed ${color}` : undefined, color: dashed ? color : '#fff', fontSize: fs, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...style }} />
);
/** Prime tiles with × between them. */
const Tiles: React.FC<{ x: number; y: number; ps: number[]; at: number[]; size?: number; gap?: number }> = ({ x, y, ps, at, size = 100, gap = 56 }) => (
  <>
    {ps.map((p, k) => (
      <div key={k}>
        {k > 0 && <Say x={x + k * (size + gap) - gap / 2} y={y + size / 2 - 30} center start={at[k]} size={50} color={C.muted}>×</Say>}
        <Sq x={x + k * (size + gap)} y={y} start={at[k]} color={col(p)} w={size}>{p}</Sq>
      </div>
    ))}
  </>
);
const Icon: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={ok ? OK : ERR} />
    <path d={ok ? 'M15 28 L24 37 L40 19' : 'M17 17 L37 37 M37 17 L17 37'} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Strike: React.FC<{ p: number }> = ({ p }) => (
  <div style={{ position: 'absolute', left: -8, top: '50%', height: 9, marginTop: -4, borderRadius: 5, width: `calc(${p * 100}% + ${p * 16}px)`, background: ERR, transform: 'rotate(-18deg)' }} />
);
const Badge: React.FC<{ x: number; y: number; start: number; chime: number; children: React.ReactNode }> = ({ x, y, start, chime, children }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Confetti x={x} y={y} start={start} seed={200} />
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {f >= start && (
        <div style={{ position: 'absolute', left: x - 190, top: y - 100, width: 380, height: 200, borderRadius: 48, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 34, fontSize: 124, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{children}</div>
      )}
    </>
  );
};
const Choices: React.FC<{ x: number; y: number; size?: number; pulse?: (i: number) => number }> = ({ x, y, size = 56, pulse }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 26 }}>
      {CH.map((c, i) => {
        const pu = pulse ? ease(f, pulse(i), 6) * (1 - ease(f, pulse(i) + 14, 14)) : 0;
        return (
          <div key={c} style={{ display: 'flex', alignItems: 'baseline', gap: 14, background: C.card, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid rgba(12,194,129,${pu})`, transform: `scale(${1 + 0.08 * pu})` }}>
            <span style={{ color: C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};
const NEVER = 1e8;
const QText: React.FC<{ n: string; k: string; marks?: number[] }> = ({ n, k, marks = [NEVER, NEVER, NEVER] }) => (
  <>How many <Mark on={marks[0]}>odd</Mark> positive integers <Mark on={marks[1]}>less than {n}</Mark> have <Mark on={marks[2]}>exactly {k}</Mark> positive divisors?</>
);
const qStyle = (size: number): React.CSSProperties => ({ fontSize: size, fontWeight: 600, lineHeight: 1.35, padding: '24px 38px' });

// ---------- list rows: a squared prime (head), then "× q" over the product ----------
type CellD = { q: number; at: number; v?: number; vAt: number; bad?: number };
const RowOf: React.FC<{ x: number; y: number; power: string; head: number; at: number; headAt: number; cells: CellD[]; pitch?: number }> = ({ x, y, power, head, at, headAt, cells, pitch = 190 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Box x={x + 80} y={y - 8} center start={at}><Tex tex={power} size={56} color={VIO} /></Box>
      <Sq x={x} y={y + 62} start={headAt} color={VIO} w={160} h={76} fs={58}>{head}</Sq>
      {cells.map((c, k) => {
        const cx = x + 210 + k * pitch;
        const bad = c.bad !== undefined && f >= c.bad;
        return (
          <div key={c.q}>
            <Say x={cx + 80} y={y} center start={c.at} size={50}>× {c.q}</Say>
            <Sq x={cx} y={y + 62} start={c.vAt} color={bad ? ERR : c.bad === undefined ? GRN : '#64748b'} w={c.v ? 160 : 210} h={76} fs={c.v ? 58 : 50}>{c.v ?? 'too big'}</Sq>
          </div>
        );
      })}
    </>
  );
};

// ---------- the finished list, small ----------
const LIST: [number, number[]][] = [[9, [45, 63, 99, 117, 153, 171]], [25, [75, 175]], [49, [147]]];
const Mini: React.FC<{ x: number; y: number; pitch?: number; start?: number; op?: (row: number) => number; gone?: Record<number, number> }> = ({ x, y, pitch = 120, start = -20, op = () => 1, gone = {} }) => {
  const f = useCurrentFrame();
  return (
    <Box x={x} y={y} start={start}>
      {LIST.map(([h, ns], r) => (
        <div key={h} style={{ position: 'absolute', top: r * pitch, left: 0, display: 'flex', alignItems: 'center', gap: 20, opacity: op(r) }}>
          <div style={{ width: 130, height: 90, borderRadius: 20, background: VIO, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>{h}</div>
          {ns.map((n) => {
            const g = gone[n] === undefined ? 0 : ease(f, gone[n], 10);
            return (
              <div key={n} style={{ position: 'relative', width: 148, height: 90, borderRadius: 20, background: g > 0.5 ? '#f3c9c9' : GRN, color: g > 0.5 ? ERR : '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}<Strike p={g} /></div>
            );
          })}
        </div>
      ))}
    </Box>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => (
  <AbsoluteFill>
    <Sq x={230} y={190} color={VIO} w={220} fs={150}>?</Sq>
    {range(6).map((k) => <Sq key={k} x={560 + k * 175} y={210} start={q(s, 0, 'exactly') + k * 5} color={VIO} w={125} dashed />)}
    <Say x={560} y={365} start={q(s, 0, 'divisors')} size={64} color={VIO}>exactly 6 divisors?</Say>
    {[1, 3, 5, 7].map((n, k) => <Sq key={n} x={150 + k * 180} y={590} start={-20 + k * 7} color={C.blue} w={140} fs={80}>{n}</Sq>)}
    {range(3).map((k) => <div key={k} style={{ position: 'absolute', left: 870 + k * 180, top: 590, width: 140, height: 140, borderRadius: 20, background: C.blue, opacity: 0.32 - k * 0.1 }} />)}
    <Box x={1450} y={520} start={q(s, 0, 'under')} style={{ width: 24, height: 280, background: ERR, borderRadius: 8 }} />
    <Say x={1510} y={605} start={q(s, 0, 'two hundred')} size={96} color={ERR}>200</Say>
  </AbsoluteFill>
);

const Question: SceneComponent = ({ scene: s }) => (
  <AbsoluteFill>
    <Tag x={120} y={150} start={q(s, 1, 'amc')}>AMC 8-style</Tag>
    <Card x={120} y={270} w={1680} style={qStyle(66)}><QText n="200" k="6" marks={[q(s, 2, 'odd'), q(s, 2, 'less than'), q(s, 2, 'exactly')]} /></Card>
    <Choices x={510} y={610} size={68} pulse={(i) => q(s, 3, ['six', 'seven', 'eight', 'nine', 'ten'][i])} />
  </AbsoluteFill>
);

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const not = ease(f, q(s, 1, 'exactly'), 12);
  return (
    <AbsoluteFill>
      <Card x={120} y={130} w={1680} style={qStyle(50)}><QText n="200" k="6" /></Card>
      <Choices x={530} y={340} />
      <div style={{ opacity: 1 - 0.65 * not, filter: `grayscale(${not})` }}>
        <Say x={300} y={478} start={q(s, 0, 'fifteen')} size={110} style={{ fontWeight: 900, lineHeight: 1 }}>15</Say>
        {[1, 3, 5, 15].map((d, k) => <Sq key={d} x={520 + k * 150} y={480} start={q(s, 0, ['one', 'three', 'five', 'fifteen'][k], k === 3 ? 1 : 0)} color={VIO} w={120} h={104} fs={64}>{d}</Sq>)}
        <Tag x={1160} y={496} start={q(s, 0, 'four of them')} color={C.blue}>4 divisors</Tag>
      </div>
      <Card x={260} y={650} w={1400} start={q(s, 1, 'odd')} color={VIO} style={{ fontSize: 60, fontWeight: 800, display: 'flex', justifyContent: 'center', gap: 60 }}>
        <span>odd</span>
        <span style={{ opacity: ease(f, q(s, 1, 'from'), 8) }}>1 to 199</span>
        <span style={{ opacity: not, color: VIO }}>exactly 6 divisors</span>
      </Card>
    </AbsoluteFill>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Card x={120} y={190} w={1060} style={qStyle(60)}><QText n="200" k="6" /></Card>
    <Choices x={120} y={600} size={60} />
    <Countdown scene={scene} seconds={5} x={1530} y={560} tick={TICK} />
  </AbsoluteFill>
);

const Sol1Recipe: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const show = (i: number, w: string, n = 0) => ({ opacity: ease(f, q(s, i, w, n), 8) });
  return (
    <AbsoluteFill>
      <Say x={160} y={138} start={q(s, 0, 'twelve')} size={140} style={{ fontWeight: 900, lineHeight: 1 }}>12</Say>
      <Say x={210} y={138} start={q(s, 0, 'number')} end={q(s, 0, 'twelve')} size={140} color={VIO} style={{ fontWeight: 900, lineHeight: 1 }}>?</Say>
      <Tag x={400} y={170} start={q(s, 0, 'six divisors')}>6 divisors?</Tag>
      {[1, 2, 3, 4, 6, 12].map((d, k) => <Sq key={d} x={160 + k * 130} y={306} start={q(s, 1, ['one', 'two', 'three', 'four', 'six', 'twelve'][k])} color={VIO} w={106} h={92}>{d}</Sq>)}
      <Box x={960} y={318} start={q(s, 1, 'exactly six')} style={{ display: 'flex', gap: 18, alignItems: 'center', fontSize: 60, fontWeight: 900, color: OK }}>exactly 6 <Icon ok size={62} /></Box>
      <Eq x={160} y={450} parts={[['12 =', q(s, 2, 'twelve is')]]} size={84} />
      <Tiles x={400} y={452} ps={[2, 2, 3]} at={[q(s, 2, 'two'), q(s, 2, 'two', 1), q(s, 2, 'three')]} />
      <Say x={528} y={566} center size={54} color={C.blue}><span style={show(3, 'zero')}>0, </span><span style={show(3, 'one')}>1 </span><span style={show(3, 'two')}>or 2</span></Say>
      <Tag x={528} y={638} center start={q(s, 3, 'three options')} color={C.blue}>3 options</Tag>
      <Say x={810} y={566} center start={q(s, 3, 'in or')} size={54} color="#b87503">in or out</Say>
      <Tag x={820} y={638} center start={q(s, 3, 'two options')} color="#b87503">2 options</Tag>
      <Eq x={440} y={728} size={84} parts={[['3', q(s, 4, 'three'), C.blue], [T`\times`, q(s, 4, 'times')], ['2', q(s, 4, 'two'), '#b87503'], ['=', q(s, 4, 'is')], ['6', q(s, 4, 'six'), OK]]} />
      <Card x={1090} y={450} w={750} start={q(s, 4, 'the recipe')} color={VIO} style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.3 }}>
        <b style={{ color: VIO }}>Recipe:</b> <span style={show(4, 'add')}>add 1 to how many times each prime appears,</span> <span style={show(4, 'then')}>then multiply</span>
      </Card>
    </AbsoluteFill>
  );
};

const Sol1Shapes: SceneComponent = ({ scene: s }) => {
  const five = q(s, 1, 'five times');
  return (
    <AbsoluteFill>
      <Card x={120} y={135} w={1690} color={VIO} style={{ fontSize: 52, fontWeight: 700, padding: '12px 32px', textAlign: 'center' }}><b style={{ color: VIO }}>Recipe:</b> add 1 to each prime&apos;s count, then multiply</Card>
      <Card x={120} y={280} w={780} h={530} start={q(s, 0, 'six', 1)} color={VIO}><Tex tex="6" size={100} color={VIO} /></Card>
      <Card x={940} y={280} w={870} h={530} start={q(s, 0, 'three times')} color={VIO}><Tex tex={T`3 \times 2`} size={100} color={VIO} /></Card>
      <Say x={160} y={450} start={q(s, 1, 'one prime')} size={54}>one prime, 5 times</Say>
      <Tiles x={160} y={565} ps={[2, 2, 2, 2, 2]} at={range(5).map((k) => five + 4 * k)} size={92} gap={48} />
      <Eq x={160} y={690} size={80} parts={[['2^5', q(s, 1, 'two to')], ['=', q(s, 1, 'thirty two')], ['32', q(s, 1, 'thirty two')]]} />
      <Say x={980} y={440} w={800} start={q(s, 2, 'one prime')} size={54}>one prime twice,<br />times a different prime once</Say>
      <Tiles x={980} y={615} ps={[2, 2, 3]} at={[q(s, 2, 'twice'), q(s, 2, 'twice') + 5, q(s, 2, 'once')]} />
      <Eq x={1430} y={615} size={84} parts={[['=', q(s, 2, 'twelve')], ['12', q(s, 2, 'twelve')]]} />
    </AbsoluteFill>
  );
};

const Sol1List: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L2 = from(s, 2);
  const out2 = q(s, 0, 'out');
  const out = f >= q(s, 1, 'that shape');
  const reveal = q(s, 10, 'nine');
  const tooBig = (i: number, p: number, w: string): CellD => ({ q: p, at: q(s, i, w), vAt: q(s, i, 'too big'), bad: 0 });
  return (
    <AbsoluteFill>
      {/* lines 0-1: which primes, which shape */}
      {[2, 3, 5, 7, 11].map((p, k) => (
        <Sq key={p} x={160 + k * 150} y={150} end={L2} start={k ? q(s, 0, 'every') + k * 4 : q(s, 0, 'prime')} color={k ? col(p) : f >= out2 ? '#b9c0cd' : col(2)} w={116} fs={68}>{p}{k === 0 && <Strike p={ease(f, out2, 10)} />}</Sq>
      ))}
      <Say x={915} y={165} start={q(s, 0, 'every') + 20} end={L2} size={68} color={C.muted}>…</Say>
      <Tag x={1060} y={172} start={q(s, 0, 'three or more')} end={L2}>every prime is 3 or more</Tag>
      <Card x={160} y={340} w={760} h={440} end={L2} color={out ? ERR : VIO} style={{ background: out ? '#fdeeee' : '#fff' }}><Tex tex="6" size={100} color={out ? ERR : VIO} /></Card>
      <Say x={200} y={500} end={L2} size={54}>one prime, 5 times</Say>
      <Eq x={200} y={600} size={88} end={L2} parts={[['3^5', q(s, 1, 'three to')], ['=', q(s, 1, 'two hundred')], ['243', q(s, 1, 'two hundred'), ERR]]} />
      <Tag x={690} y={380} start={q(s, 1, 'that shape')} end={L2} color={ERR}>out</Tag>
      <Card x={1000} y={340} w={760} h={440} end={L2} color={VIO}><Tex tex={T`3 \times 2`} size={100} color={VIO} /></Card>
      <Say x={1040} y={500} end={L2} w={710} size={50}>one prime twice,<br />times a different prime once</Say>

      {/* lines 2-10: the list */}
      <Tag x={80} y={140} start={q(s, 2, 'square')}>square an odd prime</Tag>
      <Say x={650} y={138} start={q(s, 2, 'multiply')} size={60}>×</Say>
      <Tag x={715} y={140} start={q(s, 2, 'different')} color={C.blue}>a different odd prime</Tag>
      <RowOf x={80} y={245} power="3^2" head={9} at={q(s, 2, 'three squared')} headAt={q(s, 2, 'nine')} cells={[
        { q: 5, at: q(s, 3, 'five'), v: 45, vAt: q(s, 3, 'forty five') },
        { q: 7, at: q(s, 3, 'seven'), v: 63, vAt: q(s, 3, 'sixty three') },
        { q: 11, at: q(s, 3, 'eleven'), v: 99, vAt: q(s, 3, 'ninety nine') },
        { q: 13, at: q(s, 4, 'thirteen'), v: 117, vAt: q(s, 4, 'one hundred seventeen') },
        { q: 17, at: q(s, 4, 'seventeen'), v: 153, vAt: q(s, 4, 'one hundred fifty three') },
        { q: 19, at: q(s, 4, 'nineteen'), v: 171, vAt: q(s, 4, 'one hundred seventy one') },
        { q: 23, at: q(s, 5, 'twenty three'), v: 207, vAt: q(s, 5, 'two hundred seven'), bad: q(s, 5, 'two hundred seven') },
      ]} />
      <RowOf x={80} y={395} power="5^2" head={25} at={q(s, 6, 'five squared')} headAt={q(s, 6, 'twenty five')} cells={[
        { q: 3, at: q(s, 6, 'three'), v: 75, vAt: q(s, 6, 'seventy five') },
        { q: 7, at: q(s, 6, 'seven'), v: 175, vAt: q(s, 6, 'one hundred seventy five') },
        tooBig(6, 11, 'eleven'),
      ]} />
      <RowOf x={80} y={545} power="7^2" head={49} at={q(s, 7, 'seven squared')} headAt={q(s, 7, 'forty nine')} cells={[
        { q: 3, at: q(s, 7, 'three'), v: 147, vAt: q(s, 7, 'one hundred forty seven') },
        tooBig(7, 5, 'five'),
      ]} />
      <RowOf x={80} y={695} power="11^2" head={121} at={q(s, 8, 'eleven squared')} headAt={q(s, 8, 'one hundred')} cells={[tooBig(8, 3, 'three')]} />
      <Tag x={540} y={760} start={q(s, 8, 'stops')} color={ERR}>stop</Tag>
      {[['6', 'six'], ['2', 'two'], ['1', 'one']].map(([n, w], r) => <Sq key={n} x={1690} y={299 + r * 150} start={q(s, 9, w)} color={C.blue} w={110} h={92} fs={66} style={{ borderRadius: 46 }}>{n}</Sq>)}
      <Box x={1660} y={722} start={q(s, 9, 'altogether')} style={{ width: 170, height: 7, borderRadius: 4, background: C.ink }} />
      <Say x={1745} y={738} center start={q(s, 9, "that's")} end={reveal} size={84} style={{ fontWeight: 900 }}>?</Say>
      <Say x={1745} y={738} center start={reveal} size={84} color={OK} style={{ fontWeight: 900 }}>9</Say>
      <Badge x={1290} y={620} start={reveal} chime={lineEnd(s, 10)}>{f >= q(s, 10, 'choice') && <span>D</span>}<span>9</span></Badge>
    </AbsoluteFill>
  );
};

const SQS = [9, 25, 49, 121];
const SINGLES = [3, 5, 7, 11, 13, 17, 19, 23];
const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const colX = (c: number) => 500 + c * 175;
  const rowY = (r: number) => 232 + r * 76;
  // [row, column, what, frame]
  const cells: [number, number, 'yes' | 'big' | 'same', number][] = [
    [0, 0, 'same', q(s, 1, 'three again')], [0, 1, 'yes', q(s, 1, 'twenty five')], [0, 2, 'yes', q(s, 1, 'forty nine')], [0, 3, 'big', q(s, 1, 'too big')],
    [1, 0, 'yes', q(s, 2, 'nine')], [1, 1, 'same', q(s, 2, 'five again')], [1, 2, 'big', q(s, 2, 'too big')], [1, 3, 'big', q(s, 2, 'too big') + 6],
    [2, 0, 'yes', q(s, 3, 'nine')], [2, 1, 'yes', q(s, 3, 'twenty five')], [2, 2, 'same', q(s, 3, 'seven again')], [2, 3, 'big', q(s, 3, 'seven again') + 12],
    ...[3, 4, 5, 6].flatMap((r) => range(4).map((c): [number, number, 'yes' | 'big', number] => [r, c, c ? 'big' : 'yes', q(s, 4, c ? 'only' : 'nine') + 4 * (r - 3)])),
    ...range(4).map((c): [number, number, 'big', number] => [7, c, 'big', q(s, 5, 'too big') + 4 * c]),
  ];
  const active = [0, 1, 2, 3, 3, 3, 3, 4].map((g) => (f >= from(s, g + 1) && f < from(s, g + 2) ? 1 : 0));
  const count = (r: number, n: number, at: number) => <Sq key={r} x={1200} y={rowY(r) + 6} start={at} color={C.blue} w={76} h={64} fs={50}>{n}</Sq>;
  const plus = (n: number) => q(s, 6, 'plus', n);
  return (
    <AbsoluteFill>
      <Say x={90} y={146} start={q(s, 0, 'single')} size={48} color={C.blue}>single prime</Say>
      {SINGLES.map((p, r) => (
        <div key={p}>
          <Box x={80} y={rowY(r)} start={q(s, 0, 'single') + 4 * r} style={{ width: 1090, height: 70, borderRadius: 16, background: active[r] ? '#e6f0ff' : '#fff' }} />
          <Say x={220} y={rowY(r) + 1} center start={q(s, 0, 'single') + 4 * r} size={56} color={C.blue}>{p}</Say>
        </div>
      ))}
      {SQS.map((n, c) => <Sq key={n} x={colX(c) - 70} y={138} start={q(s, 0, 'squares') + 4 * c} color={VIO} w={150} h={78} fs={56}>{n}</Sq>)}
      {cells.map(([r, c, k, a]) => (
        <Box key={`${r}-${c}`} x={colX(c) + 5} y={rowY(r) + (k === 'same' ? 4 : 8)} center start={a} style={{ fontSize: 50, lineHeight: 1.2, fontWeight: 800, color: C.muted, display: 'flex' }}>{k === 'same' ? 'same' : <Icon ok={k === 'yes'} />}</Box>
      ))}
      {count(0, 2, q(s, 1, 'two numbers'))}
      {count(1, 1, q(s, 2, 'one number'))}
      {count(2, 2, q(s, 3, 'two numbers'))}
      {[3, 4, 5, 6].map((r) => count(r, 1, q(s, 4, 'one number') + 3 * (r - 3)))}
      <Box x={1290} y={rowY(3) + 8} start={q(s, 4, 'four more')} style={{ width: 24, height: 280, border: `6px solid ${C.blue}`, borderLeft: 'none', borderRadius: '0 16px 16px 0' }} />
      <Say x={1335} y={rowY(5) - 48} start={q(s, 4, 'four more')} size={72} color={C.blue}>4</Say>
      <Eq x={1350} y={235} size={64} parts={[['2', q(s, 6, 'two')], ['+', plus(0)], ['1', q(s, 6, 'one')], ['+', plus(1)], ['2', q(s, 6, 'two', 1)], ['+', plus(2)], ['4', q(s, 6, 'four')]]} />
      <Eq x={1350} y={325} size={84} parts={[['=', q(s, 6, 'is nine')], ['9', q(s, 6, 'nine'), OK]]} />
      <Box x={1530} y={348} start={q(s, 6, 'again')}><Icon ok size={70} /></Box>
      <Card x={1420} y={520} w={430} start={q(s, 7, 'double check')} color={VIO} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center', lineHeight: 1.25 }}>Pick this as a double check</Card>
    </AbsoluteFill>
  );
};

const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const [b, c, e] = [from(s, 2), from(s, 3), from(s, 4)];
  const more = [0, ease(f, q(s, 1, 'five'), 10), ease(f, q(s, 1, 'seven'), 10)];
  const op = (r: number) => (f < b ? (r ? 0.2 + 0.8 * more[r] : 1) : 1);
  const chip = (l: string, v: number, start: number, end?: number) => (
    <Box key={l} x={160} y={140} start={start} end={end} style={{ background: ERR, color: '#fff', borderRadius: 24, padding: '4px 34px', fontSize: 76, fontWeight: 900, display: 'flex', gap: 24 }}><span>{l}</span><span>{v}</span></Box>
  );
  const c27 = q(s, 4, 'twenty seven');
  const slide = ease(f, c27, 18);
  const bad = f >= q(s, 5, 'same prime');
  const gone: Record<number, number> = f < c ? { 75: q(s, 2, 'seventy five'), 175: q(s, 2, 'one hundred') } : f < e ? { 147: q(s, 3, 'one hundred') } : {};
  return (
    <AbsoluteFill>
      <Mini x={160} y={320} pitch={135} op={op} gone={gone} />
      {chip('A', 6, from(s, 0), b)}
      <Say x={480} y={158} start={q(s, 0, 'only')} end={b} size={64}>only 9 × another prime</Say>
      <Tag x={760} y={528} start={q(s, 1, 'three more')} end={b} color={C.blue} style={{ fontSize: 60 }}>3 more numbers</Tag>
      {chip('B', 7, b, c)}
      <Say x={480} y={158} start={q(s, 2, 'never squared')} end={c} size={64}>never squared the 5</Say>
      {chip('C', 8, c, e)}
      <Say x={480} y={158} start={q(s, 3, 'one hundred')} end={e} size={64}>leaves out 147</Say>
      <Eq x={580} y={592} size={76} end={e} parts={[['=', q(s, 3, "that's")], [T`49 \times 3`, q(s, 3, 'forty nine')]]} />
      {chip('E', 10, e)}
      <Eq x={520} y={152} size={76} parts={[[T`9 \times 3`, q(s, 4, 'nine times')], ['=', c27], ['27', c27, ERR]]} />
      <Sq x={1390} y={140 + 180 * slide} start={c27} color={bad ? '#f3c9c9' : '#64748b'} w={148} h={90} fs={58} style={{ color: bad ? ERR : '#fff', border: bad ? `6px solid ${ERR}` : undefined }}>27<Strike p={ease(f, q(s, 5, 'four divisors'), 10)} /></Sq>
      <Eq x={760} y={468} size={76} parts={[[T`27 = 3 \times 3 \times 3`, q(s, 5, 'same prime')]]} />
      <Eq x={760} y={600} size={76} parts={[['3', q(s, 5, 'three plus')], ['+', q(s, 5, 'plus')], ['1', q(s, 5, 'one')], ['=', q(s, 5, 'is four')], ['4', q(s, 5, 'four'), ERR]]} />
      <Tag x={1210} y={612} start={q(s, 5, 'four divisors')} color={ERR}>only 4 divisors</Tag>
    </AbsoluteFill>
  );
};

const Variant: SceneComponent = ({ scene: s }) => (
  <AbsoluteFill>
    <Card x={120} y={230} w={1080} color={VIO} style={qStyle(70)}><QText n="1000" k="10" marks={[q(s, 0, 'odd'), q(s, 0, 'less than'), q(s, 0, 'exactly')]} /></Card>
    <Sq x={1400} y={230} color={VIO} w={220} fs={150}>?</Sq>
    {range(10).map((k) => <Sq key={k} x={1270 + (k % 5) * 100} y={500 + Math.floor(k / 5) * 100} start={q(s, 0, 'ten') + k * 3} color={VIO} w={80} dashed />)}
  </AbsoluteFill>
);
const Try2: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Card x={120} y={230} w={1080} color={VIO} style={qStyle(70)}><QText n="1000" k="10" marks={[-20, -20, -20]} /></Card>
    <Countdown scene={scene} seconds={5} x={1540} y={530} tick={TICK} />
  </AbsoluteFill>
);

const VariantAnswer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const out = f >= q(s, 0, 'way too');
  const reveal = from(s, 4);
  return (
    <AbsoluteFill>
      <Card x={120} y={140} w={620} h={240} start={q(s, 0, 'ten', 1)} color={out ? ERR : VIO} style={{ background: out ? '#fdeeee' : '#fff' }}><Tex tex="10" size={84} color={out ? ERR : VIO} /></Card>
      <Eq x={500} y={160} size={84} parts={[['3^9', q(s, 0, 'three to'), ERR]]} />
      <Tag x={385} y={284} start={q(s, 0, 'way too')} color={ERR}>way too big</Tag>
      <Card x={800} y={140} w={1010} h={240} start={q(s, 0, 'five times')} color={VIO}><Tex tex={T`5 \times 2`} size={84} color={VIO} /></Card>
      <Eq x={1230} y={160} size={84} parts={[['p^4', q(s, 1, 'one prime')], [T`\times`, q(s, 1, 'times', 2)], ['q', q(s, 1, 'different prime')]]} />
      <Say x={835} y={290} start={q(s, 1, 'different prime')} size={52}>p and q are different odd primes</Say>
      <RowOf x={120} y={430} power="3^4" head={81} at={q(s, 2, 'three to')} headAt={q(s, 2, 'eighty one')} cells={[
        { q: 5, at: q(s, 2, 'five'), v: 405, vAt: q(s, 2, 'four hundred') },
        { q: 7, at: q(s, 2, 'seven'), v: 567, vAt: q(s, 2, 'five hundred') },
        { q: 11, at: q(s, 2, 'eleven'), v: 891, vAt: q(s, 2, 'eight hundred') },
        { q: 13, at: q(s, 3, 'thirteen'), vAt: q(s, 3, 'too big'), bad: 0 },
      ]} />
      <RowOf x={120} y={620} power="5^4" head={625} at={q(s, 3, 'five to')} headAt={q(s, 3, 'six hundred')} cells={[{ q: 3, at: q(s, 3, 'times three'), vAt: q(s, 3, 'too big', 1), bad: 0 }]} />
      <Say x={1560} y={600} center start={q(s, 3, 'so')} end={reveal} size={72} color={VIO}>how many?</Say>
      <Badge x={1560} y={640} start={q(s, 4, 'three')} chime={lineEnd(s, 4)}>3</Badge>
    </AbsoluteFill>
  );
};

const Recap: SceneComponent = ({ scene: s }) => (
  <AbsoluteFill>
    <Card x={160} y={140} w={760} start={q(s, 0, 'big idea')} color={VIO} style={{ textAlign: 'center' }}><Tex tex={T`p \times p \times p \times p \times p`} size={68} /></Card>
    <Card x={980} y={140} w={760} start={q(s, 0, 'big idea') + 8} color={VIO} style={{ textAlign: 'center' }}><Tex tex={T`p \times p \times q`} size={68} /></Card>
    <Say x={160} y={312} start={q(s, 0, 'six divisors')} size={60} color={VIO}>shapes with 6 divisors (p and q: different primes)</Say>
    <Mini x={160} y={430} pitch={125} start={q(s, 1, 'list')} />
    <Tag x={1370} y={444} start={q(s, 1, 'stop when')} color={ERR}>stop: too big</Tag>
    <SignOff start={q(s, 1, 'happy')} text="Happy counting!" />
  </AbsoluteFill>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-recipe': Sol1Recipe, 'sol1-shapes': Sol1Shapes, 'sol1-list': Sol1List,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Below', '200: who', <span key="c" style={{ color: ERR }}>fits?</span>]}>
    <svg viewBox="0 0 660 600" style={{ width: '100%', height: '100%' }}>
      <rect x={230} y={20} width={200} height={200} rx={40} fill={VIO} />
      <text x={330} y={172} textAnchor="middle" fontSize={150} fontWeight={900} fill="#fff">?</text>
      {range(6).map((k) => <rect key={k} x={14 + k * 109} y={270} width={86} height={86} rx={18} fill="#fff" stroke={VIO} strokeWidth={7} strokeDasharray="14 10" />)}
      {[1, 3, 5, 7].map((n, k) => (
        <g key={n}>
          <rect x={14 + k * 140} y={440} width={120} height={120} rx={24} fill={C.blue} />
          <text x={74 + k * 140} y={527} textAnchor="middle" fontSize={78} fontWeight={900} fill="#fff">{n}</text>
        </g>
      ))}
      <text x={608} y={525} textAnchor="middle" fontSize={90} fontWeight={900} fill={C.muted}>…</text>
    </svg>
  </ThumbFrame>
);
