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

export const SLUG = '2026-12-24-power-minus-smaller-power';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const GT = 'rgba(12, 194, 129, 0.16)';
const RED = C.red;
const MET = '#8d9ab3';
const LINE = '#d5d9e6';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken `word` of line i (words.json). A missing word throws. */
const wd = (s: Scene, i: number, word: string, nth = 0) => {
  let c = 0;
  for (const [t, f] of WS(s, i)) {
    if (t === word && c++ === nth) return s.lines[i].from + f;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const a_ = vc('a');
const b_ = vc('b');
const pw = (base: number, v: string) => T`${base}^{${v}}`;

// ---------- building blocks ----------
const Parts: React.FC<{ x: number; y: number; parts: [string | React.ReactNode, number][]; size?: number; gap?: number; center?: boolean; color?: string; end?: number }> = ({
  x, y, parts, size = 60, gap = 14, center = false, color = C.ink, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.9, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; parts: [string, number][]; color: string; soft?: boolean; size?: number; end?: number; center?: boolean }> = ({
  x, y, parts, color, soft = true, size = 52, end = INF, center = false,
}) => {
  const f = useCurrentFrame();
  const s0 = parts[0][1];
  if (f < s0 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, s0)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, s0, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'pre',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {parts.map(([t, s], i) => (f >= s ? <span key={i} style={{ opacity: i === 0 ? 1 : ease(f, s, 6) }}>{t}</span> : null))}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 900, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-8deg)', transformOrigin: '0 50%' }} />;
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

const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

/** "?" until `on`, then the green result. */
const Swap: React.FC<{ on: number; a: string; b: string; size?: number }> = ({ on, a, b, size = 110 }) => {
  const f = useCurrentFrame();
  return f < on ? (
    <span style={{ fontSize: size, fontWeight: 900, color: VIO }}>{a}</span>
  ) : (
    <span style={{ display: 'inline-block', fontSize: size, fontWeight: 900, color: OK, transform: `scale(${Math.min(1.12, pop(f, on))})` }}>{b}</span>
  );
};

/** A box at (x, y): a row label, a result cell or a blank cell. */
const Box: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; end?: number; text?: string; kind?: 'label' | 'cell' | 'blank'; fs?: number }> = ({
  x, y, w = 130, h = 84, start, end = INF, text = '', kind = 'cell', fs = 56,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const st: React.CSSProperties =
    kind === 'label' ? { background: VIO, color: '#fff', border: `4px solid ${VIO}` }
    : kind === 'cell' ? { background: '#fff', color: C.ink, border: `4px solid ${GRN}` }
    : { background: 'transparent', color: C.ink, border: `4px dashed ${MET}` };
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), ...st }}>{text}</div>
  );
};

/** Round counter, optional glow pulse at `glow`. */
const Counter: React.FC<{ x: number; y: number; n: number; start: number; glow?: number }> = ({ x, y, n, start, glow = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - glow) / 30)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 84, height: 84, borderRadius: '50%', background: GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, transform: `scale(${Math.min(1.12, pop(f, start)) * (1 + 0.18 * p)})`, boxShadow: `0 0 ${46 * p}px ${14 * p}px rgba(12,194,129,0.55)` }}>{n}</div>
  );
};

/** A power tile of the bank: value, optional highlight window or dim from `dim`. */
const PT: React.FC<{ x: number; y: number; v: string; w?: number; h?: number; start: number; hl?: number; hlEnd?: number; dim?: number; fs?: number; end?: number }> = ({
  x, y, v, w = 190, h = 100, start, hl = INF, hlEnd = INF, dim = INF, fs = 64, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const on = f >= hl && f < hlEnd;
  const dm = f >= dim;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900,
      background: dm ? '#eceef3' : on ? VIO : VT, color: dm ? MET : on ? '#fff' : VIO, border: `6px ${dm ? 'dashed' : 'solid'} ${dm ? MET : VIO}`, transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>{v}</div>
  );
};

// ---------- question cards and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[]; base?: number; top?: number }> = ({ x = 60, y = 150, w, sz, m = [], base = 2, top = 6 }) => {
  const f = useCurrentFrame();
  const g = (k: number) => m[k] ?? INF;
  const tx = Math.max(70, sz * 1.2);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many {mk(g(0), 'different numbers')} can be written as {mk(g(1), <Tex tex={T`${pw(base, a_)} - ${pw(base, b_)}`} size={tx} />)}, where <V>a</V> and <V>b</V> are {mk(g(2), 'whole numbers')} with{' '}
      {mk(g(3), <Tex tex={T`0 \le ${b_}`} size={tx * 0.85} />)}{mk(g(4), <Tex tex={T`< ${a_}`} size={tx * 0.85} />)}{mk(g(5), <Tex tex={T`\le ${top}`} size={tx * 0.85} />)}?
    </div>
  );
};
const CHOICES = ['15', '21', '22', '36', '42'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; center?: boolean }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, center = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, transform: center ? 'translateX(-50%)' : undefined }}>
      <div style={{ display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
        {CHOICES.map((c, i) => {
          const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
          const green = i === 1 && f >= greenAt;
          const gp = green ? pop(f, greenAt) : 1;
          return (
            <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
              <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const POW = ['1', '2', '4', '8', '16', '32', '64'];
const Op: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = C.ink }) => <span style={{ fontSize: 100, fontWeight: 900, color, lineHeight: 1 }}>{children}</span>;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (word: string, nth = 0) => wd(scene, 0, word, nth);
  const lift = ease(f, w('two'), 14);
  const tile = (solid: boolean, q = '') => (
    <div style={{ width: 150, height: 150, boxSizing: 'border-box', borderRadius: 27, background: solid ? VIO : VT, border: `6px solid ${VIO}`, color: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90, fontWeight: 900 }}>{q}</div>
  );
  return (
    <>
      {Array.from({ length: 7 }, (_, i) => {
        const picked = i === 1 || i === 4;
        return (
          <div key={i} style={{ position: 'absolute', left: 285 + i * 200, top: 250 - (picked ? 50 * lift : 0), opacity: ease(f, i * 4, 8), transform: `scale(${pop(f, i * 4)})` }}>
            {tile(picked && lift > 0.5)}
          </div>
        );
      })}
      <Parts x={960} y={540} center gap={34} parts={[
        [tile(true), w('subtract')],
        [<Op key="m">−</Op>, w('subtract') + 4],
        [tile(true), w('subtract') + 8],
        [<Op key="e">=</Op>, w('how')],
        [tile(false, '?'), w('results')],
      ]} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wd(scene, 4, 'fifteen'), wd(scene, 4, 'twenty-one'), wd(scene, 4, 'twenty-two'), wd(scene, 4, 'thirty-six'), wd(scene, 4, 'forty-two')];
  return (
    <>
      <QCard x={60} y={160} w={1800} sz={58} m={[wd(scene, 3, 'different'), wd(scene, 1, 'take'), wd(scene, 2, 'whole'), wd(scene, 2, 'zero'), wd(scene, 2, 'less'), wd(scene, 2, 'most')]} />
      <ChoiceRow x={960} y={520} center size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const cx = (k: number) => 960 + (k - 3) * 235;
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L = (i: number) => at(scene, i);
  const pn = ['one', 'two', 'four', 'eight', 'sixteen', 'thirty-two', 'sixty-four'];
  return (
    <>
      <QCard x={60} y={130} w={1800} sz={48} />
      <ChoiceRow x={960} y={375} center size={52} />
      {Array.from({ length: 7 }, (_, k) => (
        <Box key={`e${k}`} x={cx(k) - 60} y={485} w={120} h={90} start={w(0, 'zero') + k * 4} text={String(k)} kind="blank" fs={60} />
      ))}
      {POW.map((v, k) => (
        <PT key={v} x={cx(k) - 95} y={590} v={v} start={w(1, pn[k])} hl={k === 3 ? w(2, 'eight') : k === 1 ? w(2, 'two') : INF} hlEnd={L(3)} />
      ))}
      <Parts x={960} y={715} center size={80} parts={[[T`2^{0}`, w(0, 'two')], [T`\,= 1`, w(0, 'one')]]} end={L(2)} />
      <Parts x={100} y={715} size={80} parts={[[T`8`, w(2, 'eight')], [T`-`, w(2, 'minus', 1)], [T`2`, w(2, 'two')], [T`\,= 6`, w(2, 'six')]]} />
      <Tag x={620} y={725} parts={[['different', w(3, 'different')], [' · a repeat counts once', w(3, 'twice')]]} color={VIO} size={52} />
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={50} y={150} />
    <ChoiceRow x={60} y={465} size={52} />
    {POW.map((v, k) => (
      <PT key={v} x={60 + k * 172} y={620} w={150} h={100} v={v} start={2} fs={56} />
    ))}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: list by the bigger power ----------
const RY = (i: number) => 225 + 100 * i;
const RX = (j: number) => 440 + 150 * j;
const List: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const g0 = w(4, 'one');
  const g = [g0, g0 + 10, g0 + 20];
  const rows: { p: string; lab: number; cells: [string, number][]; cnt: number; cs: number }[] = [
    { p: '2', lab: w(1, 'two'), cells: [['1', w(1, 'one', 2)]], cnt: 1, cs: w(1, 'one', 3) },
    { p: '4', lab: w(2, 'four'), cells: [['3', w(2, 'three')], ['2', w(2, 'two', 1)]], cnt: 2, cs: w(2, 'two', 2) },
    { p: '8', lab: w(3, 'eight'), cells: [['7', w(3, 'seven')], ['6', w(3, 'six')], ['4', w(3, 'four', 1)]], cnt: 3, cs: w(3, 'three') },
  ];
  const big = [
    { p: '16', lab: w(5, 'sixteen'), n: 4, cs: w(5, 'four') - 6 },
    { p: '32', lab: w(5, 'thirty-two'), n: 5, cs: w(5, 'five') - 6 },
    { p: '64', lab: w(5, 'sixty-four'), n: 6, cs: w(5, 'six') - 6 },
  ];
  return (
    <>
      <Label x={100} y={150} center={false} start={w(0, 'bigger')} size={48} color={VIO}>bigger power</Label>
      {POW.map((v, k) => (
        <PT key={v} x={cx(k) - 95} y={400} v={v} start={2 + k * 3} end={at(scene, 1)} />
      ))}
      {[w(1, 'one'), w(2, 'two'), w(3, 'four'), ...big.map((r) => r.lab)].map((s, j) => (
        <Label key={j} x={RX(j) + 65} y={150} start={s} size={48} color={MET}>− {POW[j]}</Label>
      ))}
      <Label x={1482} y={150} start={w(1, 'number')} size={48} color={GRN}>how many</Label>
      {rows.map((r, i) => (
        <span key={r.p}>
          <Box x={100} y={RY(i)} start={r.lab} text={r.p} kind="label" />
          {r.cells.map(([t, s], j) => <Box key={j} x={RX(j)} y={RY(i)} start={s} text={t} />)}
          <Counter x={1440} y={RY(i)} n={r.cnt} start={r.cs} glow={g[i]} />
        </span>
      ))}
      {big.map((r, k) => (
        <span key={r.p}>
          <Box x={100} y={RY(3 + k)} start={r.lab} text={r.p} kind="label" />
          {Array.from({ length: r.n }, (_, j) => <Box key={j} x={RX(j)} y={RY(3 + k)} start={r.lab + 6 + j * 4} kind="blank" />)}
          <Counter x={1440} y={RY(3 + k)} n={r.n} start={r.cs} />
        </span>
      ))}
    </>
  );
};

// ---------- solution 1: the rows never overlap ----------
const Band: React.FC<{ x: number; w: number; color: string; soft: string; start: number; parts: [string, number][]; tag: string; tagAt: number }> = ({ x, w, color, soft, start, parts, tag, tagAt }) => {
  const f = useCurrentFrame();
  return (
    <>
      {f >= start && (
        <div style={{ position: 'absolute', left: x, top: 400, width: w * ease(f, start, 14), height: 120, boxSizing: 'border-box', background: soft, border: `6px solid ${color}`, borderRadius: 20, overflow: 'hidden', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900 }}>
          {parts.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 6), whiteSpace: 'pre' }}>{t}</span>)}
        </div>
      )}
      <Label x={x + w / 2} y={540} start={tagAt} size={52} color={color}>{tag}</Label>
    </>
  );
};
const Repeats: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L = (i: number) => at(scene, i);
  const lc = lineEnd(scene, 5);
  return (
    <>
      <Tag x={120} y={170} parts={[['any repeats?', 2]]} color={VIO} size={56} end={L(1)} />
      <Win from={0} to={L(4)}>
        <Band x={120} w={320} color={VIO} soft={VT} start={w(0, 'from')} parts={[['4 to ', w(0, 'four')], ['7', w(0, 'seven')]]} tag="row 8" tagAt={w(0, 'eight')} />
        <Band x={440} w={420} color={GRN} soft={GT} start={w(2, 'eight')} parts={[['8 to ', w(2, 'eight')], ['15', w(2, 'fifteen')]]} tag="row 16" tagAt={w(2, 'sixteen')} />
        <Band x={860} w={600} color={C.amber} soft="rgba(245,159,10,0.16)" start={w(2, 'sixteen', 1)} parts={[['16 to ', w(2, 'sixteen', 1)], ['31', w(2, 'thirty-one')]]} tag="row 32" tagAt={w(2, 'next')} />
        <Parts x={120} y={170} size={72} parts={[[T`8 - 4`, w(1, 'take')], [T`\,= 4`, w(1, 'half')]]} end={L(3)} />
        <Parts x={120} y={262} size={72} parts={[[T`8 - 1`, w(1, 'take', 1)], [T`\,= 7`, w(1, 'one')]]} end={L(3)} />
        <Tag x={120} y={170} parts={[['rows never overlap', w(3, 'never')]]} color={GRN} size={52} />
      </Win>
      <Box x={120} y={650} w={200} start={w(3, 'inside')} text="row 8" kind="label" end={L(5)} />
      <Box x={340} y={650} start={w(3, 'take')} text="7" end={L(5)} />
      <Box x={490} y={650} start={w(3, 'take') + 5} text="6" end={L(5)} />
      <Box x={640} y={650} start={w(3, 'take') + 10} text="4" end={L(5)} />
      <Tag x={800} y={656} parts={[['all different', w(3, 'different')], [' · no repeats ✓', w(3, 'no')]]} color={OK} size={52} end={L(5)} />
      <Parts x={960} y={250} center size={100} gap={18} parts={[
        [T`1`, w(4, 'one')], [T`+\,2`, w(4, 'two')], [T`+\,3`, w(4, 'three')], [T`+\,4`, w(4, 'four')], [T`+\,5`, w(4, 'five')], [T`+\,6`, w(4, 'six')], [T`=`, w(4, 'makes')],
        [<Swap key="s" on={L(5)} a="?" b="21" />, w(4, 'makes')],
      ]} />
      <ChoiceRow x={960} y={560} center size={64} start={L(5)} greenAt={wd(scene, 5, 'choice')} />
      <Confetti x={960} y={330} start={L(5)} seed={5} />
      <Chime start={lc} />
    </>
  );
};

// ---------- solution 2: count the pairs, binary ----------
const BX = (k: number) => 648 + k * 104;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L = (i: number) => at(scene, i);
  const bits = '111100';
  const onesAt = w(3, 'ones');
  const zeroAt = w(3, 'zeros');
  const brk = (x: number, wd_: number, y: number, s: number, color: string) => (
    <div style={{ position: 'absolute', left: x, top: y, width: wd_ * ease(f, s, 14), height: 8, borderRadius: 4, background: color }} />
  );
  return (
    <>
      {POW.map((v, k) => (
        <PT key={v} x={180 + k * 230 - 20} y={190} w={170} h={100} v={v} start={2 + k * 3} fs={60} end={L(2)}
          hl={k === 5 || k === 3 ? w(0, 'two') : INF} />
      ))}
      <Label x={180 + 5 * 230 + 65} y={300} start={w(0, 'first')} end={L(2)} size={48} color={VIO}>first</Label>
      <Parts x={300} y={380} size={80} parts={[[T`7`, w(1, 'seven')], [T`\cdot\,6`, w(1, 'six')], [T`\,= 42`, w(1, 'forty-two')]]} end={L(3)} />
      <Parts x={300} y={520} size={80} parts={[[T`42`, w(1, 'halve')], [T`\div\,2`, w(1, 'halve') + 8], [T`\,= 21`, w(1, 'twenty-one')]]} end={L(3)} />
      <Tag x={1050} y={400} parts={[['each pair, both orders', w(1, 'both')]]} color={RED} size={48} end={L(2)} />
      <Tag x={100} y={700} parts={[['binary: only 1s and 0s', w(2, 'binary')]]} color={VIO} size={56} end={L(3)} />
      <Parts x={960} y={190} center size={72} gap={16} parts={[
        [T`64 - 4`, w(3, 'sixty-four')], [T`\,= 60`, w(3, 'sixty')], [T`\,= 32`, w(3, 'thirty-two')], [T`+\,16`, w(3, 'sixteen')], [T`+\,8`, w(3, 'eight')], [T`+\,4`, w(3, 'four', 1)],
      ]} />
      {bits.split('').map((d, k) => {
        const s = w(3, 'binary') + k * 3;
        if (f < s) return null;
        const one = d === '1';
        const lit = f >= (one ? onesAt : zeroAt);
        return (
          <div key={k} style={{ position: 'absolute', left: BX(k), top: 440, width: 96, height: 100, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900,
            background: lit ? (one ? GRN : MET) : '#fff', color: lit ? '#fff' : C.ink, border: `4px solid ${lit ? (one ? GRN : MET) : LINE}`, transform: `scale(${pop(f, s)})`, opacity: ease(f, s, 6) }}>{d}</div>
        );
      })}
      {[...POW].slice(0, 6).reverse().map((v, k) => (
        <Label key={`pv${v}`} x={BX(k) + 48} y={550} start={w(3, 'binary') + k * 3} end={L(5)} size={48} color={VIO}>{v}</Label>
      ))}
      <Tag x={960} y={330} center parts={[['a block of 1s, then 0s', w(4, 'block')]]} color={GRN} size={52} end={L(5)} />
      <Parts x={960} y={690} center size={72} parts={[[T`8 - 1 = 7 \to \textcolor{#0cc281}{111}`, w(4, 'no')]]} end={L(6)} />
      <Tag x={1420} y={700} parts={[['no zeros', w(4, 'zeros', 1)]]} color={GRN} size={52} end={L(6)} />
      {f >= w(5, 'full') && (
        <>
          {brk(BX(0), 6 * 104 - 8, 418, w(5, 'full'), VIO)}
          <Label x={960} y={335} start={w(5, 'full')} size={56}>length 6 → <V>a</V> = 6</Label>
        </>
      )}
      {f >= w(5, 'zeros') && (
        <>
          {brk(BX(4), 2 * 104 - 8, 556, w(5, 'zeros'), RED)}
          <Label x={BX(4) + 96} y={575} start={w(5, 'zeros')} size={56}>2 zeros → <V>b</V> = 2</Label>
        </>
      )}
      <Tag x={960} y={715} center parts={[['when the list would get long', w(6, 'when', 1)]]} color={VIO} soft={false} size={56} />
    </>
  );
};

// ---------- common traps ----------
const TrapCard: React.FC<{ from: number; to?: number; chip: string; children: React.ReactNode }> = ({ from, to = INF, chip, children }) => (
  <Win from={from} to={to}>
    <div style={{ position: 'absolute', left: 100, top: 170, width: 1720, height: 640, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    <Tag x={150} y={195} parts={[[chip, from]]} color={RED} soft={false} size={56} />
    {children}
  </Win>
);
const GX = 540, GY = 345, GC = 66;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L = (i: number) => at(scene, i);
  const dEnd = L(4);
  return (
    <>
      <TrapCard from={0} to={L(1)} chip="E · 42">
        <Parts x={260} y={400} size={110} parts={[[T`8 - 2`, w(0, 'both')]]} />
        <Parts x={980} y={400} size={110} parts={[[T`2 - 8`, w(0, 'orders')]]} />
        <Label x={407} y={560} start={w(0, 'bigger')} size={52} color={OK}>bigger first ✓</Label>
        <Strike x={960} y={500} w={335} start={w(0, 'only')} />
        <Label x={1127} y={560} start={w(0, 'only')} size={52} color={RED}>not allowed</Label>
      </TrapCard>
      <TrapCard from={L(1)} to={L(2)} chip="A · 15">
        {POW.map((v, k) => (
          <PT key={v} x={160 + k * 235} y={400} v={v} start={L(1) + 4} dim={k === 0 ? w(1, 'six') : INF} />
        ))}
        <Tag x={704} y={640} parts={[['6 powers', w(1, 'six')], [', not 7', w(1, 'seven')]]} color={RED} size={60} />
        <Parts x={255} y={520} center size={80} parts={[[T`2^{0}`, w(1, 'easy')]]} color={RED} />
      </TrapCard>
      <TrapCard from={L(2)} to={dEnd} chip="D · 36">
        <Label x={GX + 3 * GC} y={228} start={w(2, 'b')} size={56}><V>b</V></Label>
        <Label x={GX - 70} y={285} start={w(2, 'a')} size={56}><V>a</V></Label>
        {Array.from({ length: 6 }, (_, k) => (
          <span key={k}>
            <Label x={GX + k * GC + GC / 2} y={285} start={w(2, 'b')} size={48} color={VIO}>{String(k)}</Label>
            <Label x={GX - 70} y={GY + k * GC + 6} start={w(2, 'a')} size={48} color={VIO}>{String(k + 1)}</Label>
          </span>
        ))}
        {Array.from({ length: 36 }, (_, n) => {
          const r = Math.floor(n / 6), c = n % 6;
          const bad = r === 1 && c === 5;
          const on = bad && f >= w(3, 'five');
          return <div key={n} style={{ position: 'absolute', left: GX + c * GC, top: GY + r * GC, width: GC - 6, height: GC - 6, boxSizing: 'border-box', borderRadius: 10, background: on ? RED : '#fff', border: `3px solid ${on ? RED : LINE}` }} />;
        })}
        <Label x={1000} y={340} center={false} start={w(2, 'six')} size={56}><V>a</V>&thinsp;: 6 choices</Label>
        <Label x={1000} y={415} center={false} start={w(2, 'six', 1)} size={56}><V>b</V>&thinsp;: 6 choices</Label>
        <Parts x={1000} y={500} size={80} parts={[[T`6 \times 6 = 36`, w(2, 'choices', 1)]]} />
        <Parts x={1000} y={610} size={72} parts={[[T`${a_} = 2,`, w(3, 'equals')], [T`\ ${b_} = 5`, w(3, 'equals', 1)]]} />
        <Label x={1000} y={715} center={false} start={w(3, 'there') - 7} size={56} color={RED}><V>b</V> is too big</Label>
      </TrapCard>
      <TrapCard from={dEnd} chip="C · 22">
        <Parts x={960} y={330} center gap={28} parts={[
          [<span key="a" style={{ fontSize: 120, fontWeight: 900, color: GRN }}>21<span style={{ fontSize: 52, color: MET }}> results</span></span>, w(4, 'what')],
          [<Op key="p">+</Op>, w(4, 'zero') - 8],
          [<span key="z" style={{ fontSize: 120, fontWeight: 900, color: RED }}>0</span>, w(4, 'zero')],
          [<Op key="e">=</Op>, w(4, 'result')],
          [<span key="r" style={{ fontSize: 120, fontWeight: 900, color: RED }}>22</span>, w(4, 'too')],
        ]} />
        <Parts x={960} y={540} center size={110} parts={[[T`${a_} = ${b_}`, w(5, 'equal')]]} />
        <Strike x={800} y={646} w={325} start={w(5, 'not')} />
        <Label x={960} y={700} start={w(5, 'not')} size={56} color={RED}>not allowed</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  return (
    <>
      <Tag x={160} y={170} parts={[['Your turn!', w(0, 'your')]]} color={VIO} soft={false} size={56} />
      <QCard x={100} y={300} w={1720} sz={58} base={3} top={4} m={[w(1, 'different'), w(0, 'take'), INF, w(1, 'zero'), w(1, 'less'), w(1, 'most')]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={52} y={200} base={3} top={4} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L = (i: number) => at(scene, i);
  const vp = ['one', 'three', 'nine', 'twenty-seven', 'eighty-one'];
  const vv = ['1', '3', '9', '27', '81'];
  const row = (i: number, lab: number, cells: [string, number][], n: number, cs: number) => (
    <span key={i}>
      <Box x={100} y={225 + 100 * i} start={lab} text={vv[i + 1]} kind="label" />
      {cells.map(([t, s], j) => <Box key={j} x={290 + 150 * j} y={225 + 100 * i} start={s} text={t} />)}
      <Counter x={1000} y={225 + 100 * i} n={n} start={cs} />
    </span>
  );
  return (
    <>
      {vv.map((v, k) => <PT key={v} x={960 + (k - 2) * 235 - 95} y={330} v={v} start={w(0, vp[k])} end={L(1)} />)}
      {[w(1, 'three'), w(1, 'nine'), w(1, 'twenty-seven'), w(2, 'eighty-one')].map((s, j) => (
        <Label key={j} x={355 + 150 * j} y={150} start={s} size={48} color={MET}>− {vv[j]}</Label>
      ))}
      {row(0, w(1, 'three'), [['2', w(1, 'two')]], 1, w(3, 'one'))}
      {row(1, w(1, 'nine'), [['8', w(1, 'eight')], ['6', w(1, 'six')]], 2, w(3, 'two'))}
      {row(2, w(1, 'twenty-seven'), [['26', w(1, 'twenty-six')], ['24', w(1, 'twenty-four')], ['18', w(1, 'eighteen')]], 3, w(3, 'three'))}
      {row(3, w(2, 'eighty-one'), [['80', w(2, 'eighty')], ['78', w(2, 'seventy-eight')], ['72', w(2, 'seventy-two')], ['54', w(2, 'fifty-four')]], 4, w(3, 'four'))}
      <Tag x={1150} y={330} parts={[['no repeats ✓', w(2, 'no')]]} color={OK} size={52} />
      <Parts x={960} y={640} center size={96} gap={18} parts={[
        [T`1`, w(3, 'one')], [T`+\,2`, w(3, 'two')], [T`+\,3`, w(3, 'three')], [T`+\,4`, w(3, 'four')], [T`=`, w(3, 'makes')],
        [<Swap key="s" on={L(4)} a="?" b="10" size={96} />, w(3, 'makes')],
      ]} />
      <Confetti x={960} y={700} start={L(4)} seed={7} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const f = useCurrentFrame();
  let n = 0;
  return (
    <>
      <Tag x={100} y={200} parts={[['different choices', w(0, 'different')]]} color={VIO} size={56} />
      <Label x={380} y={310} start={w(0, 'give')} size={64} color={MET}>↓</Label>
      <Tag x={100} y={400} parts={[['different results', w(0, 'different', 1)]]} color={GRN} size={56} />
      <Label x={380} y={510} start={w(0, 'then') - 4} size={64} color={MET}>↓</Label>
      <Tag x={100} y={600} parts={[['count the choices', w(0, 'then')]]} color={OK} soft={false} size={56} />
      {Array.from({ length: 6 }, (_, r) =>
        Array.from({ length: r + 1 }, (_, j) => {
          const s = w(0, 'check') + n++ * 3;
          return <div key={`${r}-${j}`} style={{ position: 'absolute', left: 1180 + j * 78, top: 200 + r * 90, width: 66, height: 66, borderRadius: 14, background: GRN, opacity: ease(f, s, 8) * (1 - ease(f, at(scene, 1) - 7, 7)), transform: `scale(${pop(f, s)})` }} />;
        }),
      )}
      <SignOff start={at(scene, 1, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-list': List,
  'sol1-repeats': Repeats,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): two power tiles with a minus sign, "= ?". No list, no binary, no count.
export const Thumb: React.FC = () => {
  const tile = (v: string) => (
    <div style={{ width: 200, height: 200, boxSizing: 'border-box', borderRadius: 38, background: VT, border: `8px solid ${VIO}`, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', color: C.ink, fontWeight: 900 }}>
      <span style={{ fontSize: 130, lineHeight: '190px' }}>2</span>
      <span style={{ fontSize: 80, lineHeight: '110px', color: VIO, fontStyle: 'italic' }}>{v}</span>
    </div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['All', <span key="u" style={{ color: RED, fontSize: 88 }}>Different?</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          {tile('a')}
          <span style={{ fontSize: 120, fontWeight: 900, color: C.ink }}>−</span>
          {tile('b')}
        </div>
        <div style={{ fontSize: 150, fontWeight: 900, color: VIO, lineHeight: 1 }}>= ?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
