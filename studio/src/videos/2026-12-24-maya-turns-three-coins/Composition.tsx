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

export const SLUG = '2026-12-24-maya-turns-three-coins';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

const tk = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tk(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = tk(after);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={Math.max(56, size)} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 200 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Strike: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ textDecoration: 'line-through', textDecorationThickness: 6 }}>{children}</span>;

// ---------- coins: heads gold "H", tails violet "T", rings green ----------
type Face = 'H' | 'T';
const FACE: Record<Face, { bg: string; bd: string; fg: string }> = {
  H: { bg: '#f5c542', bd: '#d9a520', fg: '#7a5600' },
  T: { bg: VIO, bd: '#5a43d6', fg: '#fff' },
};
type CoinProps = {
  x: number; y: number; r?: number; face: Face; turns?: number[]; start?: number; end?: number;
  rings?: [number, number][]; ringColor?: string; spin?: [number, number]; letters?: boolean;
};
const Coin: React.FC<CoinProps> = ({ x, y, r = 62, face, turns = [], start = -30, end = INF, rings = [], ringColor = GRN, spin, letters = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let sx = 1;
  let shown: Face = face;
  for (const t of turns) {
    const p = ease(f, t, 14);
    if (p > 0.5) shown = shown === 'H' ? 'T' : 'H';
    if (p > 0 && p < 1) sx = Math.max(0.05, Math.abs(Math.cos(p * Math.PI)));
  }
  if (spin && f >= spin[0] && f < spin[1]) {
    const a = (f - spin[0]) * 0.5;
    sx = Math.max(0.05, Math.abs(Math.cos(a)));
    shown = Math.floor(a / Math.PI + 0.5) % 2 === 0 ? face : face === 'H' ? 'T' : 'H';
  }
  const gl = rings.reduce((m, [a, b]) => Math.max(m, ease(f, a, 8) * (1 - ease(f, b, 8))), 0);
  const c = FACE[shown];
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', background: c.bg, border: `${Math.max(4, r * 0.08)}px solid ${c.bd}`,
      color: c.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, r * 0.95), fontWeight: 900,
      opacity: ease(f, start, 6), transform: `scale(${Math.min(1, pop(f, start))}) scaleX(${sx})`,
      boxShadow: gl > 0.01 ? `0 0 0 ${10 * gl}px ${ringColor}66, 0 0 ${30 * gl}px ${ringColor}` : '0 3px 10px rgba(30,40,80,0.18)' }}>
      {letters ? shown : ''}
    </div>
  );
};

/** n coins in a row centred on x=960 (pitch p). */
const Row: React.FC<{ n?: number; y: number; r: number; pitch: number; cx?: number; faces?: Face[]; start?: number; end?: number; turns?: Record<number, number[]>; rings?: Record<number, [number, number][]>; spin?: Record<number, [number, number]> }> = ({
  n = 10, y, r, pitch, cx = 960, faces, start = -30, end, turns = {}, rings = {}, spin = {},
}) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <Coin key={i} x={cx + (i - (n - 1) / 2) * pitch} y={y} r={r} face={faces ? faces[i] : 'H'} start={start} end={end} turns={turns[i]} rings={rings[i]} spin={spin[i]} />
    ))}
  </>
);

/** A small box with a number that changes over time. */
const TBox: React.FC<{ x: number; y: number; start: number; vals?: [string, number][]; color?: string; redAt?: number; glowAt?: number; w?: number; end?: number }> = ({ x, y, start, vals = [], color = OK, redAt = INF, glowAt = INF, w = 120, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const v = vals.filter(([, s]) => f >= s).pop();
  const red = f >= redAt;
  const gl = f >= glowAt;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: 90, boxSizing: 'border-box', borderRadius: 18, background: gl ? 'rgba(123,97,255,0.18)' : '#fff', border: `5px solid ${red ? RED : gl ? VIO : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: gl ? VIO : color, opacity: ease(f, start, 8), transform: `scale(${gl ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - glowAt) / 20)) : 1})` }}>
      {v ? <span style={{ transform: `scale(${Math.min(1.15, pop(f, v[1]))})` }}>{v[0]}</span> : null}
    </div>
  );
};

/** A chain of number boxes joined by arrows (slot i at x0 + i * pitch). */
type Slot = { i: number; t: string; at: number; end?: number; col?: string };
type Arrow = { i: number; at: number; lab?: string; labAt?: number; col?: string };
const Chain: React.FC<{ y: number; x0: number; pitch: number; w?: number; slots: Slot[]; arrows?: Arrow[]; pulses?: [number, number][]; end?: number }> = ({ y, x0, pitch, w = 120, slots, arrows = [], pulses = [], end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 1 - ease(f, end - 7, 7), pointerEvents: 'none' }}>
      {slots.map((s, k) => {
        if (f < s.at || f >= (s.end ?? INF)) return null;
        const pl = pulses.find(([i, st]) => i === s.i && f >= st && f < st + 26);
        const pv = pl ? Math.sin((Math.PI * (f - pl[1])) / 26) : 0;
        const col = s.col ?? MET;
        return (
          <div key={k} style={{ position: 'absolute', left: x0 + s.i * pitch - w / 2, top: y, width: w, height: 100, boxSizing: 'border-box', borderRadius: 20, background: '#fff', border: `5px solid ${col}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: s.col ?? C.ink,
            opacity: ease(f, s.at - 2, 8) * (1 - ease(f, (s.end ?? INF) - 7, 7)), transform: `scale(${Math.min(1.1, pop(f, s.at)) * (1 + 0.18 * pv)})`, boxShadow: pv > 0.05 ? `0 0 ${26 * pv}px ${OK}` : '0 3px 8px rgba(30,40,80,0.10)' }}>{s.t}</div>
        );
      })}
      {arrows.map((a, k) => (
        <div key={k}>
          <Label x={x0 + (a.i + 0.5) * pitch} y={y + 16} start={a.at} size={64} color={a.col ?? MET} weight={900}>→</Label>
          {a.lab ? <Label x={x0 + (a.i + 0.5) * pitch} y={y - 62} start={a.labAt ?? a.at} size={52} color={a.col ?? MET}>{a.lab}</Label> : null}
        </div>
      ))}
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = 160, y = 140, w, sz, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {mk(m1, 'Ten coins lie heads up.')} In each move, Maya turns over {mk(m2, 'exactly 3 different coins')}. What is the {mk(m3, 'fewest moves')} she needs to make all 10 coins tails up?
    </div>
  );
};
const VALS = ['3', '4', '5', '6', '10'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; w?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, w, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {VALS.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <span>{c}</span>
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const three = wf(scene, 0, 'three');
  const tails = wf(scene, 0, 'tails');
  return (
    <>
      <Row y={420} r={62} pitch={170} spin={{ 0: [three, three + 38], 1: [three, three + 38], 2: [three, three + 38] }} rings={{ 0: [[three, three + 60]], 1: [[three, three + 60]], 2: [[three, three + 60]] }} />
      <Chip x={960} y={600} center soft color={VIO} start={tails}>all tails?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = sq(scene, 4, 'three four five six ten');
  const [m1] = sq(scene, 1, 'ten');
  const three = wf(scene, 2, 'three');
  return (
    <>
      <QCard x={160} y={130} w={1600} sz={52} m1={m1} m2={wf(scene, 2, 'exactly')} m3={wf(scene, 3, 'fewest')} />
      <Row y={540} r={45} pitch={150} rings={{ 0: [[three, three + 90]], 1: [[three, three + 90]], 2: [[three, three + 90]] }} />
      <Chip x={960} y={610} center soft color={VIO} start={wf(scene, 3, 'tails')}>all T, fewest moves</Chip>
      <ChoiceRow x={160} y={730} size={56} start={30} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const [three, two, one] = [wf(scene, 0, 'three'), wf(scene, 0, 'two'), wf(scene, 0, 'one')];
  const turn = wf(scene, 1, 'turn');
  return (
    <>
      <QCard x={160} y={130} w={1600} sz={48} />
      <Chip x={500} y={380} center soft color={OK} start={three}>exactly 3 ✓</Chip>
      <Chip x={900} y={380} center soft color={RED} start={two}><Strike>2</Strike></Chip>
      <Chip x={1150} y={380} center soft color={RED} start={one}><Strike>1</Strike></Chip>
      <Coin x={300} y={540} r={50} face="H" start={turn} />
      <Label x={430} y={510} start={wf(scene, 1, 'flips')} size={48} color={VIO}>→</Label>
      <Coin x={560} y={540} r={50} face="T" start={wf(scene, 1, 'flips')} />
      <Label x={690} y={510} start={wf(scene, 1, 'back')} size={48} color={VIO}>→</Label>
      <Coin x={820} y={540} r={50} face="H" start={wf(scene, 1, 'back')} />
      <Label x={1260} y={511} start={wf(scene, 1, 'back')} size={48} color={VIO}>turned again, back to heads</Label>
      <Chip x={420} y={610} center soft color={OK} start={wf(scene, 2, 'plan')} size={48}>a plan that works</Chip>
      <Chip x={1220} y={610} center soft color={OK} start={wf(scene, 2, 'nothing')} size={48}>nothing shorter</Chip>
      <ChoiceRow x={160} y={730} size={48} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} sz={48} />
    <Row y={500} r={40} pitch={110} cx={690} />
    <ChoiceRow x={60} y={590} size={48} w={1100} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: count the turns ----------
const X10 = (i: number) => 195 + i * 170;
const Turns: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const every = wf(scene, 0, 'every');
  const nine = wf(scene, 1, 'nine');
  const never = wf(scene, 1, 'never');
  const each = wf(scene, 4, 'each');
  const mv = (i: number) => nine + Math.floor(i / 3) * 18; // three moves, three coins each
  const nineCoins = Array.from({ length: 9 }, (_, i) => i);
  const same = wf(scene, 4, 'same');
  const [t1, t2, t3] = [wf(scene, 3, 'tails'), wf(scene, 3, 'heads'), wf(scene, 3, 'tails', 0, 0, 1)];
  return (
    <>
      <Row y={290} r={58} pitch={170} end={each}
        turns={Object.fromEntries(nineCoins.map((i) => [i, [mv(i)]]))}
        rings={Object.fromEntries(nineCoins.map((i): [number, [number, number][]] => [i, [[mv(i) - 6, mv(i) + 14]]]))} />
      {/* line 4: the goal, ten tails (a new row, not a move) */}
      <Row y={290} r={58} pitch={170} start={each} faces={Array.from({ length: 10 }, (): Face => 'T')} />
      {Array.from({ length: 10 }, (_, i) => (
        <TBox key={i} x={X10(i)} y={385} start={every + i * 3}
          vals={i < 9 ? [['1', mv(i) + 7], ...(i === 0 ? ([['3', same]] as [string, number][]) : [])] : []}
          redAt={i === 9 ? never : INF} glowAt={i === 0 ? same : INF} end={i === 9 ? each : INF} />
      ))}
      <TBox x={X10(9)} y={385} start={each} vals={[['1', each]]} />
      {/* line 1 */}
      <EqSplit x={960} y={520} center end={L2} size={64} parts={[[T`3\times 3`, wf(scene, 1, 'three')], [T`=\,9\text{ turns}`, nine]]} />
      <Label x={960} y={625} start={never} end={L2} color={RED}>one coin is never turned</Label>
      {/* line 2 */}
      <Chip x={960} y={510} center color={RED} start={wf(scene, 2, 'fewer')} end={L3}>3 moves or fewer ✗</Chip>
      <Chip x={960} y={610} center soft color={VIO} start={wf(scene, 2, 'twelve', 0, -10)} end={L3}>one more move: 12 turns</Chip>
      <EqSplit x={960} y={715} center end={L3} size={64} parts={[[T`12-10`, wf(scene, 2, 'that\'s')], [T`=\,2`, wf(scene, 2, 'two')], [W('extra'), wf(scene, 2, 'extra')]]} />
      {/* line 3: follow one coin */}
      <Win from={L3} to={L4}>
        <Coin x={330} y={590} r={55} face="H" start={wf(scene, 3, 'follow')} />
        <Label x={330} y={665} start={wf(scene, 3, 'follow')} color={C.muted}>start</Label>
        <Label x={545} y={555} start={wf(scene, 3, 'turn')} size={64} color={VIO}>→</Label>
        <Coin x={760} y={590} r={55} face="T" start={t1} />
        <Label x={760} y={665} start={wf(scene, 3, 'turn')} color={VIO}>1 turn</Label>
        <Label x={975} y={555} start={wf(scene, 3, 'two')} size={64} color={VIO}>→</Label>
        <Coin x={1190} y={590} r={55} face="H" start={t2} />
        <Label x={1190} y={665} start={wf(scene, 3, 'two')} color={VIO}>2 turns</Label>
        <Label x={1405} y={555} start={wf(scene, 3, 'three')} size={64} color={VIO}>→</Label>
        <Coin x={1620} y={590} r={55} face="T" start={t3} />
        <Label x={1620} y={665} start={wf(scene, 3, 'three')} color={VIO}>3 turns</Label>
      </Win>
      {/* line 4 */}
      <Chip x={960} y={510} center soft color={VIO} start={wf(scene, 4, 'odd')}>each coin: an odd number of turns</Chip>
      <EqSplit x={960} y={625} center size={72} parts={[[T`9\times 1`, wf(scene, 4, 'both')], [T`+\,3`, same], [T`=\,12`, wf(scene, 4, 'coin', 0, 0, 1)]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 1: build the plan ----------
const Build: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 4), L5 = at(scene, 5);
  const [c1, c2, c3] = sq(scene, 1, 'one two three', 'coins');
  const m1 = c3 + 8;
  const [, c4, c5] = [0, wf(scene, 2, 'four'), wf(scene, 2, 'five')];
  const m2 = c5 + 8;
  const [c6, c7] = [wf(scene, 2, 'six'), wf(scene, 2, 'seven')];
  const m3 = c7 + 8;
  const one2 = wf(scene, 2, 'coin one');
  const one3 = wf(scene, 2, 'coin one', 0, 0, 1);
  const [c8, c9, c10] = sq(scene, 4, 'eight nine ten');
  const m4 = c10 + 8;
  const R = 24;
  const turns: Record<number, number[]> = { 0: [m1, m2, m3], 1: [m1], 2: [m1], 3: [m2], 4: [m2], 5: [m3], 6: [m3], 7: [m4], 8: [m4], 9: [m4] };
  const rings: Record<number, [number, number][]> = {
    0: [[c1, m1 + R], [one2, m2 + R], [one3, m3 + R]], 1: [[c2, m1 + R]], 2: [[c3, m1 + R]], 3: [[c4, m2 + R]], 4: [[c5, m2 + R]],
    5: [[c6, m3 + R]], 6: [[c7, m3 + R]], 7: [[c8, m4 + R]], 8: [[c9, m4 + R]], 9: [[c10, m4 + R]],
  };
  const [h1, h2, h3] = sq(scene, 3, 'tails heads tails');
  const e5 = lineEnd(scene, 5);
  const numStart = wf(scene, 0, 'coin');
  return (
    <>
      <Row y={290} r={58} pitch={170} turns={turns} rings={rings} />
      {Array.from({ length: 10 }, (_, i) => (
        <Label key={i} x={X10(i)} y={355} start={numStart + i * 3} color={C.muted}>{i + 1}</Label>
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <TBox key={i} x={X10(i)} y={425} start={wf(scene, 0, i === 0 ? 'three' : 'once') + (i === 0 ? 0 : i * 2)} vals={[[i === 0 ? '3' : '1', wf(scene, 0, i === 0 ? 'three' : 'once') + (i === 0 ? 0 : i * 2)]]} color={i === 0 ? VIO : OK} />
      ))}
      <Chip x={960} y={560} center color={GRN} start={wf(scene, 1, 'move')} end={wf(scene, 2, 'next')}>move 1</Chip>
      <Chip x={960} y={560} center color={GRN} start={wf(scene, 2, 'next')} end={wf(scene, 2, 'then')}>next</Chip>
      <Chip x={960} y={560} center color={GRN} start={wf(scene, 2, 'then')} end={at(scene, 3)}>next</Chip>
      <Chip x={960} y={560} center color={GRN} start={wf(scene, 4, 'last')} end={wf(scene, 4, 'all')}>last</Chip>
      {/* line 3: the history of coin 1 */}
      <Win from={at(scene, 3)} to={L4}>
        <Label x={440} y={598} start={h1 - 10} color={C.muted}>coin 1:</Label>
        <Coin x={700} y={620} r={45} face="T" start={h1} />
        <Label x={830} y={590} start={h2} size={52} color={VIO}>→</Label>
        <Coin x={960} y={620} r={45} face="H" start={h2} />
        <Label x={1090} y={590} start={h3} size={52} color={VIO}>→</Label>
        <Coin x={1220} y={620} r={45} face="T" start={h3} />
      </Win>
      {/* line 4-5 */}
      <Chip x={960} y={560} center color={OK} start={wf(scene, 4, 'all')} end={wf(scene, 4, 'fewest')}>all tails!</Chip>
      <Chip x={960} y={560} center soft color={VIO} start={wf(scene, 4, 'fewest')} end={L5}>fewest = ?</Chip>
      <Badge x={960} y={640} value="4" start={wf(scene, 5, 'four')} />
      <ChoiceRow x={300} y={770} size={48} start={L5} greenAt={wf(scene, 5, 'choice')} />
      <Confetti x={1300} y={600} start={e5} seed={4} />
      <Chime start={e5} />
    </>
  );
};

// ---------- solution 2: count the heads ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const count = wf(scene, 0, 'count');
  const k = ease(useCurrentFrame(), count, 20);
  const R = 24;
  // line 2: two turns of three heads
  const a1 = wf(scene, 2, 'three'), a2 = wf(scene, 2, 'three', 0, 0, 1);
  const tA = a1 + 8, tB = a2 + 8;
  // line 3: two heads and one tail
  const two = wf(scene, 3, 'two'), tail = wf(scene, 3, 'tail');
  const tC = tail + 6; // all three coins at once
  // line 4: the last three
  const last = wf(scene, 4, 'last'), tE = wf(scene, 4, 'three', 0, 6);
  const turns: Record<number, number[]> = { 0: [tA, tC, tE], 1: [tA], 2: [tA], 3: [tB], 4: [tB], 5: [tB], 6: [tC], 7: [tC], 8: [tE], 9: [tE] };
  const rings: Record<number, [number, number][]> = {
    0: [[a1, tA + R], [tail, tC + R], [last, tE + R]], 1: [[a1, tA + R]], 2: [[a1, tA + R]],
    3: [[a2, tB + R]], 4: [[a2, tB + R]], 5: [[a2, tB + R]], 6: [[two, tC + R]], 7: [[two, tC + R]], 8: [[last, tE + R]], 9: [[last, tE + R]],
  };
  const [f10, f7, f4, f3, f0] = sq(scene, 4, 'ten seven four three zero');
  const x0 = 560, p = 200;
  return (
    <>
      <Win from={0} to={L5}>
        <Row y={330 - 80 * k} r={62 - 17 * k} pitch={170 - 20 * k} turns={turns} rings={rings} />
        <Label x={960} y={400} start={count} end={L1} size={80} weight={900}>heads: 10</Label>
        <Label x={1260} y={655} start={wf(scene, 1, 'last')} size={48} color={C.muted}>last move</Label>
        <Chain y={540} x0={x0} pitch={p}
          slots={[
            { i: 2, t: '…', at: wf(scene, 1, 'right'), end: wf(scene, 2, 'four') },
            { i: 3, t: '3', at: wf(scene, 1, 'exactly'), col: OK },
            { i: 4, t: '0', at: wf(scene, 1, 'no'), col: OK },
            { i: 0, t: '10', at: wf(scene, 2, 'ten') },
            { i: 1, t: '7', at: wf(scene, 2, 'seven') },
            { i: 2, t: '4', at: wf(scene, 2, 'four') },
          ]}
          arrows={[
            { i: 3, at: wf(scene, 1, 'no'), col: OK },
            { i: 0, at: wf(scene, 2, 'seven'), lab: '−3', labAt: wf(scene, 2, 'three') },
            { i: 1, at: wf(scene, 2, 'four'), lab: '−3', labAt: a2 },
            { i: 2, at: wf(scene, 3, 'to'), lab: '−2 +1', labAt: tail },
          ]}
          pulses={[[0, f10], [1, f7], [2, f4], [3, f3], [4, f0]]} />
        <EqSplit x={960} y={325} center size={72} end={L4} parts={[[T`4`, wf(scene, 3, 'four')], [T`-\,2`, wf(scene, 3, 'away')], [T`+\,1`, wf(scene, 3, 'back')], [T`=\,3`, wf(scene, 3, 'back', 0, 10)]]} lastColor={OK} />
        <Chip x={960} y={730} center color={OK} start={wf(scene, 4, 'four', 0, 0, 1)}>4 moves</Chip>
      </Win>
      {/* line 5: when to pick it */}
      <Card x={300} y={190} w={1320} h={545} start={L5} color={VIO} />
      <Label x={960} y={225} start={L5 + 6} size={62} weight={900}>When to pick it</Label>
      <Label x={960} y={340} start={wf(scene, 5, 'plan')} size={56} weight={900}>to find a plan fast</Label>
      <Label x={960} y={420} start={wf(scene, 5, 'plan')} size={56} weight={900} color={OK}>→ count the heads</Label>
      <Label x={960} y={535} start={wf(scene, 5, 'counting')} size={56} weight={900}>to prove nothing shorter</Label>
      <Label x={960} y={615} start={wf(scene, 5, 'counting')} size={56} weight={900} color={OK}>→ count the turns</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L4 = at(scene, 4), L6 = at(scene, 6);
  const hdr = (letter: string, val: string, s: number, e: number) => (
    <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{`${letter}  ${val}`}</Chip>
  );
  const gx = (g: number, j: number) => 290 + g * 400 + j * 115;
  const turnA = wf(scene, 0, 'three', 0, 6, 1);
  const xs = [360, 560, 760, 960, 1160, 1360, 1560];
  const [d10, d7, d4, d1] = sq(scene, 2, 'ten seven four one');
  const [d2, d3, d0] = sq(scene, 3, 'two three zero', 'up to');
  const pill = (i: number, t: string, s: number) => (
    <Chip key={i} x={310 + i * 260} y={470} center soft color={t === 'even' ? VIO : '#b8860b'} start={s} end={L6} size={52}>{t}</Chip>
  );
  const pillTimes = [...sq(scene, 5, 'even odd even odd'), wf(scene, 5, 'after'), wf(scene, 5, 'odd', 0, 0, 2)];
  const par = ['even', 'odd', 'even', 'odd', 'even', 'odd'];
  return (
    <>
      <Card x={100} y={165} w={1720} h={650} start={0} />
      {hdr('A', '3', wf(scene, 0, 'three'), L2)}
      {hdr('D', '6', wf(scene, 2, 'six'), L4)}
      {hdr('C', '5', wf(scene, 4, 'five'), L6)}
      {hdr('E', '10', wf(scene, 6, 'ten'), INF)}
      {/* A: three groups of three, one coin left */}
      {[0, 1, 2].map((g) => (
        <div key={g}>
          <Card x={gx(g, 0) - 70} y={345} w={370} h={150} start={wf(scene, 0, 'three', 0, 0, 1)} end={L2} color={VIO} />
          {[0, 1, 2].map((j) => <Coin key={j} x={gx(g, j)} y={420} r={45} face="H" turns={[turnA + g * 18]} start={wf(scene, 0, 'ten')} end={L2} />)}
        </div>
      ))}
      <Coin x={1560} y={420} r={45} face="H" start={wf(scene, 0, 'ten')} end={L2} rings={[[L1, L2]]} ringColor={RED} />
      <EqSplit x={700} y={625} end={L2} size={64} parts={[[T`10\div 3`, wf(scene, 0, 'divided')], [T`=\,3\ \text{remainder}\ 1`, wf(scene, 0, 'remainder')]]} />
      <Chip x={1560} y={520} center color={RED} start={wf(scene, 1, 'still')} end={L2}>still heads!</Chip>
      {/* D: greedy */}
      <Chain y={430} x0={360} pitch={200} end={L4}
        slots={[
          { i: 0, t: '10', at: d10 }, { i: 1, t: '7', at: d7 }, { i: 2, t: '4', at: d4 }, { i: 3, t: '1', at: d1, col: RED },
          { i: 4, t: '2', at: d2 }, { i: 5, t: '3', at: d3 }, { i: 6, t: '0', at: d0 },
        ]}
        arrows={[
          { i: 0, at: d7, lab: '−3' }, { i: 1, at: d4, lab: '−3' }, { i: 2, at: d1, lab: '−3' },
          { i: 3, at: d2 }, { i: 4, at: d3 }, { i: 5, at: d0 },
        ]} />
      <Label x={660} y={580} start={d1 + 12} end={L4} color={RED}>3 moves</Label>
      <Label x={1260} y={580} start={wf(scene, 3, 'three more')} end={L4} color={RED}>3 more moves</Label>
      <Chip x={960} y={670} center color={RED} start={d0 + 6} end={L4} size={52}>greedy ends at 6 moves ✗</Chip>
      {/* C: parity */}
      <Label x={960} y={265} start={wf(scene, 4, 'changes')} end={L6} size={56} color={C.ink}>each move: heads change by 1 or 3</Label>
      <Chip x={760} y={345} center soft color={VIO} start={wf(scene, 4, 'one')} end={L6}>1 is odd</Chip>
      <Chip x={1160} y={345} center soft color={VIO} start={wf(scene, 4, 'odd')} end={L6}>3 is odd</Chip>
      {par.map((t, i) => pill(i, t, pillTimes[i]))}
      {par.map((_, i) => <Label key={i} x={310 + i * 260} y={575} start={pillTimes[i]} end={L6} size={48} color={C.muted}>{`${i} ${i === 1 ? 'move' : 'moves'}`}</Label>)}
      <Chip x={960} y={675} center color={RED} start={wf(scene, 5, 'zero')} end={L6}>0 is even ✗</Chip>
      {/* E: one coin per move */}
      <Row y={400} r={45} pitch={150} start={wf(scene, 6, 'one')} />
      <Chip x={960} y={510} center soft color={RED} start={wf(scene, 6, 'one')}><Strike>1 coin per move</Strike></Chip>
      <Chip x={960} y={630} center color={OK} start={wf(scene, 6, 'every')}>every move turns 3 coins</Chip>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; start?: number; mark?: number }> = ({ x, y, w, sz, start = 0, mark = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      14 coins lie heads up. In each move, Maya turns over exactly 3 different coins. What is the {mk(mark, 'fewest moves')} she needs to make all 14 coins tails up?
    </div>
  );
};
const VariantScene: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Chip x={60} y={135} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Row n={7} y={295} r={50} pitch={165} cx={935} start={wf(scene, 0, 'fourteen')} />
      <Row n={7} y={420} r={50} pitch={165} cx={935} start={wf(scene, 0, 'fourteen', 0, 6)} />
      <Chip x={1690} y={313} center color={VIO} start={wf(scene, 0, 'three')}>3 per move</Chip>
      <VCard x={160} y={510} w={1600} sz={52} start={L1} mark={wf(scene, 1, 'fewest')} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={150} w={1240} sz={48} />
    <Row n={7} y={520} r={38} pitch={100} cx={420} />
    <Row n={7} y={620} r={38} pitch={100} cx={420} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4] = [at(scene, 1), at(scene, 2), at(scene, 3), at(scene, 4)];
  const e4 = lineEnd(scene, 4);
  const vs = sq(scene, 3, 'fourteen eleven eight five four three zero');
  return (
    <>
      {/* line 0 */}
      <Win from={0} to={L1}>
        <Label x={960} y={190} start={wf(scene, 0, 'least')} size={60}>need at least 14 turns</Label>
        <EqSplit x={960} y={320} center size={72} parts={[[T`4\times 3`, wf(scene, 0, 'four')], [T`=\,12`, wf(scene, 0, 'twelve')]]} />
        <EqSplit x={960} y={440} center size={72} parts={[[T`12<14`, wf(scene, 0, 'too')]]} lastColor={RED} />
        <Chip x={960} y={580} center color={RED} start={wf(scene, 0, 'few')}>too few ✗</Chip>
      </Win>
      {/* line 1 */}
      <Win from={L1} to={L2}>
        <EqSplit x={960} y={200} center size={72} parts={[[T`5\times 3`, wf(scene, 1, 'five')], [T`=\,15`, wf(scene, 1, 'fifteen')]]} />
        <EqSplit x={960} y={320} center size={72} parts={[[T`15-14`, wf(scene, 1, 'that\'s')], [T`=\,1\ \text{extra}`, wf(scene, 1, 'one')]]} />
        <Chip x={960} y={450} center soft color={VIO} start={wf(scene, 1, 'pairs')}>extra turns come in pairs</Chip>
        <Chip x={960} y={580} center color={RED} start={wf(scene, 1, 'fails')}>5 moves fail ✗</Chip>
      </Win>
      {/* line 2 */}
      <Win from={L2} to={L3}>
        <Label x={960} y={220} start={wf(scene, 2, 'eighteen')} size={64}>18 turns</Label>
        <EqSplit x={960} y={340} center size={72} parts={[[T`18-14`, wf(scene, 2, 'that\'s')], [T`=\,4\ \text{extra}`, wf(scene, 2, 'four')]]} />
        <Chip x={960} y={480} center soft color={OK} start={wf(scene, 2, 'might')}>4 = 2 pairs: might work</Chip>
      </Win>
      {/* line 3-4 */}
      <Chain y={330} x0={270} pitch={230} w={130} end={INF}
        slots={[14, 11, 8, 5, 4, 3, 0].map((v, i) => ({ i, t: String(v), at: vs[i], col: i === 6 ? OK : undefined }))}
        arrows={[0, 1, 2, 3, 4, 5].map((i) => ({ i, at: vs[i + 1] }))} />
      <Chip x={960} y={510} center color={OK} start={wf(scene, 3, 'works')} end={L4}>it works!</Chip>
      <Badge x={960} y={620} value="6" start={wf(scene, 4, 'six')} />
      <Confetti x={1350} y={690} start={e4} seed={9} />
      <Chime start={e4} />
    </>
  );
};

// ---------- recap ----------
const Step: React.FC<{ n: number; y: number; start: number; color: string; children: React.ReactNode }> = ({ n, y, start, color, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 260, top: y, width: 1400, height: 150, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, display: 'flex', alignItems: 'center', gap: 28, padding: '0 36px', fontSize: 56, fontWeight: 800, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10) }}>
      <div style={{ width: 84, height: 84, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, flex: 'none' }}>{n}</div>
      <div style={{ whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const odd = wf(scene, 0, 'odd');
  const pairs = wf(scene, 0, 'pairs');
  return (
    <>
      <Step n={1} y={170} start={wf(scene, 0, 'big')} color={GRN}>Each coin: an odd number of turns</Step>
      {[1, 2, 3, 4, 5].map((v, i) => (
        <Chip key={v} x={560 + i * 200} y={355} center soft color={v % 2 ? OK : RED} start={v % 2 ? odd + i * 3 : pairs} size={56}>
          {v % 2 ? `${v} ✓` : <Strike>{v}</Strike>}
        </Chip>
      ))}
      <Step n={2} y={500} start={at(scene, 1)} color={VIO}>Count turns, then find a real plan</Step>
      <SignOff start={at(scene, 2, 0.1)} text="Keep turning puzzles over!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-turns': Turns,
  'sol1-build': Build,
  sol2: Sol2,
  traps: Traps,
  variant: VariantScene,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): ten heads coins, three with a purple turn arrow. No tails, no move count, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['All', <span key="u" style={{ color: RED }}>Tails?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 460 }}>
      {Array.from({ length: 10 }, (_, i) => {
        const c = FACE.H;
        const x = (i % 5) * 125 + 5, y = i < 5 ? 130 : 290;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: 110, height: 110, boxSizing: 'border-box', borderRadius: '50%', background: c.bg, border: `8px solid ${c.bd}`, color: c.fg, fontSize: 70, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>H</div>
        );
      })}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={640} height={460}>
        {[0, 2, 4].map((i) => {
          const x = i * 125 + 60;
          return (
            <g key={i}>
              <path d={`M ${x - 40} 118 C ${x - 80} 20 ${x + 80} 20 ${x + 40} 114`} fill="none" stroke={VIO} strokeWidth={13} strokeLinecap="round" />
              <polygon points={`${x + 40},128 ${x + 20},94 ${x + 62},94`} fill={VIO} />
            </g>
          );
        })}
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
