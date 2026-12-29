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

export const SLUG = '2026-12-24-odd-copies-first-hundred';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // block teal
const OK = C.green; // correct answer
const VIO = C.violet; // extras
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3'; // places, grey
const NEU = '#e8eaf1';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken occurrence of `word` in line i (words.json, from the WAV's voiced segments). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, t] of ws) {
    if (w === word && seen++ === nth) return s.lines[i].from + t + off;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
void gc;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; start?: number; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, start, end = INF,
}) => {
  const f = useCurrentFrame();
  const first = start ?? parts[0][1];
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(52, size * 0.82), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center && w ? 'center' : 'left', transform: center && !w ? 'translateX(-50%)' : undefined, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number; dimAt?: number }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1, dimAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * (1 - (1 - dim) * ease(f, dimAt, 10));
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

/** A curved arc hanging below the tiles from x1 to x2 (drawn in from `start`, faded out at `end`). */
const Arc: React.FC<{ x1: number; x2: number; y: number; h: number; start: number; end?: number; color: string; dur?: number }> = ({ x1, x2, y, h, start, end = INF, color, dur = 16 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return (
    <Svg>
      <g opacity={1 - ease(f, end - 8, 8)}>
        <path d={`M ${x1} ${y} C ${x1} ${y + h * 1.33}, ${x2} ${y + h * 1.33}, ${x2} ${y}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        <circle cx={x1} cy={y} r={11} fill={color} opacity={ease(f, start, 6)} />
        <circle cx={x2} cy={y} r={11} fill={color} opacity={ease(f, start + dur - 6, 6)} />
      </g>
    </Svg>
  );
};

/** Square bracket under a run of tiles. */
const Brace: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string }> = ({ x1, x2, y, start, end = INF, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  return (
    <Svg>
      <path d={`M ${x1} ${y - 16} V ${y} H ${x2} V ${y - 16}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={1 - ease(f, end - 8, 8)} />
    </Svg>
  );
};

// ---------- tiles: each odd number has its own colour ----------
const COL = ['#0cc281', '#7b61ff', '#f59e0b', '#2f9bff', '#ec4899', '#14b8a6', '#a16207', '#6366f1', '#84cc16', '#64748b', '#f97316'];
const colOf = (k: number) => COL[Math.floor((k - 1) / 2)];

const Cell: React.FC<{ x: number; y: number; v: string | number; c: string; w?: number; h?: number; fs?: number; show?: number; hot?: number[] }> = ({
  x, y, v, c, w = 100, h = 100, fs = 60, show = 0, hot = [],
}) => {
  const f = useCurrentFrame();
  if (f < show) return null;
  const hp = hot.reduce((m, s) => Math.max(m, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 24)))), 0);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: Math.min(22, w / 4), background: `${c}2e`, border: `6px solid ${hp > 0.1 ? AMB : c}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: C.ink, opacity: ease(f, show, 8), transform: `scale(${Math.min(1.12, pop(f, show)) * (1 + 0.12 * hp)})` }}>
      {v}
    </div>
  );
};
const Dots: React.FC<{ x: number; y: number; h?: number; w?: number; show: number; end?: number }> = ({ x, y, h = 100, w = 70, show, end = INF }) => {
  const f = useCurrentFrame();
  if (f < show || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: MET, opacity: ease(f, show, 8) }}>…</div>;
};
/** n copies of value k side by side, one after another from `start`. */
const Group: React.FC<{ k: number; n?: number; x: number; y: number; w?: number; pitch?: number; fs?: number; h?: number; start: number; step?: number; hot?: number[] }> = ({
  k, n = k, x, y, w = 100, pitch = 110, fs = 60, h = 100, start, step = 4, hot,
}) => (
  <>
    {Array.from({ length: n }, (_, i) => <Cell key={i} x={x + i * pitch} y={y} v={k} c={colOf(k)} w={w} h={h} fs={fs} show={start + i * step} hot={hot} />)}
  </>
);

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      In the list 1, 3, 3, 3, 5, 5, 5, 5, 5, …, {mk(m2, 'each odd number k appears k times in a row')}. What is {mk(m3, 'the sum of the first 100 numbers')} in the list?
    </div>
  );
};
const CHOICES = ['969', '1000', '1330', '1771', '2000'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** The list 1, 3, 3, 3, 5, 5, 5, 5, 5, … as nine coloured tiles. */
const ListStrip: React.FC<{ x: number; y: number; w?: number; pitch?: number; fs?: number; h?: number; starts?: number[]; hot?: number[][] }> = ({ x, y, w = 100, pitch = 110, fs = 60, h = 100, starts = [], hot }) => {
  const vals = [1, 3, 3, 3, 5, 5, 5, 5, 5];
  const grp = [0, 1, 1, 1, 2, 2, 2, 2, 2];
  return (
    <>
      {vals.map((v, i) => <Cell key={i} x={x + i * pitch} y={y} v={v} c={colOf(v)} w={w} h={h} fs={fs} show={starts[grp[i]] ?? 0} hot={hot ? hot[grp[i]] : undefined} />)}
      <Dots x={x + 9 * pitch} y={y} h={h} show={starts[2] ?? 0} />
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (word: string, nth = 0) => wd(scene, 0, word, nth);
  const pill = w('first');
  return (
    <>
      <ListStrip x={155} y={270} w={150} pitch={164} h={150} fs={84} starts={[0, w('three'), w('five')]} />
      <div style={{ position: 'absolute', left: 960, top: 560, transform: `translateX(-50%) scale(${0.9 + 0.1 * ease(f, pill, 12)})`, opacity: ease(f, pill, 10), background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 56px', fontSize: 84, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>Sum of the first 100 = ?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const pulses = [w(4, 'nine'), w(4, 'one'), w(4, 'one', 1), w(4, 'one', 2), w(4, 'two')];
  const g = [w(1, 'one'), w(1, 'three'), w(1, 'five')];
  const lab = (x1: number, x2: number, t: string, s: number) => (
    <>
      <Brace x1={x1} x2={x2} y={282} start={s} />
      <Label x={(x1 + x2) / 2} y={292} start={s + 4} size={48} color={GRN}>{t}</Label>
    </>
  );
  return (
    <>
      <ListStrip x={60} y={140} starts={[0, 0, 0]} hot={[[g[0]], [g[1]], [g[2]]]} />
      {lab(62, 158, '1 time', w(2, 'times'))}
      {lab(172, 488, '3 times', w(2, 'times') + 6)}
      {lab(502, 1038, '5 times', w(2, 'times') + 12)}
      <QCard y={375} w={1800} sz={48} m2={w(2, 'each')} m3={w(3, 'sum')} />
      <ChoiceRow x={60} y={640} size={52} start={8} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hun = wd(scene, 1, 'hundred');
  const s7 = wd(scene, 0, 'seven'), s9 = wd(scene, 0, 'nine');
  const X = 60, P = 106;
  return (
    <>
      <QCard w={1800} sz={48} y={138} />
      <ChoiceRow x={60} y={345} size={48} />
      <Chip x={60} y={468} start={wd(scene, 1, 'add')} color={VIO} soft size={50}>Add the first <span style={{ color: C.ink }}>{f >= hun ? '100' : ''}</span> numbers</Chip>
      <Chip x={900} y={468} start={wd(scene, 1, 'repeat')} color={GRN} soft size={50}>every repeat counts</Chip>
      <Group k={7} x={X} y={620} w={96} pitch={P} fs={56} start={s7} step={6} />
      <Group k={9} x={X + 7 * P} y={620} w={96} pitch={P} fs={56} start={s9} step={3} />
      <Dots x={X + 16 * P} y={620} show={wd(scene, 0, 'keep')} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1280} sz={48} y={140} />
    <ListStrip x={60} y={480} />
    <ChoiceRow x={60} y={650} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1a: where does the 100th number sit (dot square) ----------
const GX = 110, GY = 178, GS = 62;
/** Dot square grown in L-shaped layers; layer j (odd number 2j − 1) appears at ls[j − 1]. pulses = [layer, frame]. */
const DotSquare: React.FC<{ ls: number[]; pulses?: [number, number][] }> = ({ ls, pulses = [] }) => {
  const f = useCurrentFrame();
  const out: React.ReactNode[] = [];
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 10; c++) {
      const j = Math.max(r, c) + 1;
      const idx = r === j - 1 ? c : j - 1 + (j - 1 - r);
      const s = (ls[j - 1] ?? INF) + idx * 2;
      if (f < s) continue;
      const hp = pulses.filter(([l]) => l === j).reduce((m, [, p]) => Math.max(m, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / 30)))), 0);
      out.push(<circle key={`${r}-${c}`} cx={GX + c * GS} cy={GY + r * GS} r={(22 + 8 * hp) * Math.min(1.1, pop(f, s))} fill={COL[j - 1]} />);
    }
  }
  return <Svg>{out}</Svg>;
};
const Outline: React.FC<{ n: number; start: number; end?: number; color?: string }> = ({ n, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = (n - 1) * GS + 2 * 34;
  return (
    <Svg>
      <rect x={GX - 34} y={GY - 34} width={s} height={s} rx={14} fill="none" stroke={color} strokeWidth={8} opacity={ease(f, start, 10) * (1 - ease(f, end - 8, 8))} />
    </Svg>
  );
};

const SolWhere: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const ls = [w(1, 'one'), w(1, 'three'), w(1, 'five'), w(1, 'seven'), w(2, 'makes') + 2, L(4), L(4) + 8, L(4) + 16, L(4) + 24, L(4) + 32];
  const pulses: [number, number][] = [[4, w(2, 'wraps')], [10, w(4, 'tenth')]];
  return (
    <>
      <DotSquare ls={ls} pulses={pulses} />
      {/* L0: the group sizes */}
      <Win from={0} to={L(1)}><ListStrip x={60} y={180} /></Win>
      <Chip x={1240} y={190} start={w(0, 'hundredth')} end={L(1)} color={VIO} soft size={56}>100th number = ?</Chip>
      <Label x={60} y={400} center={false} size={56} end={L(1)} start={w(0, 'add')}>group sizes</Label>
      {[1, 3, 5, 7].map((k, i) => <Win key={k} from={w(0, 'add') + i * 5} to={L(1)}><Cell x={60 + i * 120} y={490} v={k} c={colOf(k)} w={100} h={100} show={w(0, 'add') + i * 5} /></Win>)}
      {/* L1: running totals */}
      <EqSplit x={860} y={170} end={L(2)} size={64} parts={[[T`1`, w(1, 'one')], [T`{}+ 3`, w(1, 'three')], [T`= 4`, w(1, 'four')]]} />
      <EqSplit x={860} y={290} end={L(2)} size={64} parts={[[T`4`, w(1, 'plus', 1) - 6], [T`{}+ 5`, w(1, 'five')], [T`= 9`, w(1, 'nine')]]} />
      <EqSplit x={860} y={410} end={L(2)} size={64} parts={[[T`9`, w(1, 'plus', 2) - 6], [T`{}+ 7`, w(1, 'seven')], [T`= 16`, w(1, 'sixteen')]]} />
      <Label x={860} y={540} center={false} size={56} color={VIO} end={L(2)} start={w(1, 'square')}>square numbers!</Label>
      {/* L2: each odd number wraps two sides */}
      <Label x={860} y={170} w={1000} center={false} size={56} end={L(3)} start={w(2, 'each')}>each new odd number wraps around 2 sides</Label>
      <Label x={860} y={330} w={1000} center={false} size={56} color={VIO} end={L(3)} start={w(2, 'makes')}>→ the next square</Label>
      {/* L3: two groups, three groups */}
      <Outline n={2} start={w(3, 'two', 1)} end={L(4)} />
      <Outline n={3} start={w(3, 'three', 1)} end={L(4)} color={AMB} />
      <EqSplit x={860} y={200} end={L(4)} size={64} parts={[[T`2\text{ groups}`, w(3, 'two')], [T`\to 2`, w(3, 'two', 1)], [T`{}\times 2`, w(3, 'two', 2)]]} />
      <EqSplit x={860} y={340} end={L(4)} size={64} parts={[[T`3\text{ groups}`, w(3, 'three')], [T`\to 3`, w(3, 'three', 1)], [T`{}\times 3`, w(3, 'three', 2)]]} />
      {/* L4: ten times ten */}
      <Outline n={10} start={w(4, 'ten')} color={GRN} />
      <EqSplit x={860} y={200} size={72} parts={[[T`100`, w(4, 'one')], [T`{}= 10`, w(4, 'ten')], [T`{}\times 10`, w(4, 'ten', 1)]]} />
      <Chip x={860} y={340} start={w(4, 'ten', 2)} color={GRN} size={56}>10 groups fit</Chip>
      <Chip x={860} y={470} start={w(4, 'tenth')} color={VIO} soft size={56}>10th odd number <span style={{ color: C.ink }}>{useCurrentFrame() >= w(4, 'nineteen') ? '= 19' : ''}</span></Chip>
    </>
  );
};

// ---------- solution 1b: add the squares ----------
const SolSquares: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const end5 = lineEnd(scene, 5);
  return (
    <>
      {/* L0 */}
      <Win from={0} to={w(1, 'one')}><Group k={3} x={100} y={140} start={w(0, 'three')} step={4} /></Win>
      <EqSplit x={500} y={150} end={w(1, 'one')} size={64} parts={[[T`3 \times 3`, w(0, 'three')], [T`= 9`, w(0, 'nine')]]} />
      <Win from={0} to={w(1, 'one')}><Group k={5} x={100} y={300} start={w(0, 'five')} step={4} /></Win>
      <EqSplit x={700} y={310} end={w(1, 'one')} size={64} parts={[[T`5 \times 5`, w(0, 'five')], [T`= 25`, w(0, 'twenty-five')]]} />
      <EqSplit x={100} y={480} end={w(1, 'one')} size={72} color={VIO} parts={[[T`\text{each group:}`, w(0, 'each')], [T`k \times k = k^2`, w(0, 'squared')]]} />
      {/* L1-L5 ledger */}
      <EqSplit x={100} y={140} size={72} parts={[[T`1^2`, w(1, 'one')], [T`{}+ 3^2 + 5^2 + \cdots`, w(1, 'to')], [T`{}+ 19^2`, w(1, 'nineteen')]]} />
      <EqSplit x={100} y={270} size={66} parts={[[T`1`, w(2, 'one')], [T`{}+ 9`, w(2, 'nine')], [T`{}+ 25`, w(2, 'twenty-five')], [T`{}+ 49`, w(2, 'forty-nine')], [T`{}+ 81`, w(2, 'eighty-one')], [T`= 165`, w(2, 'sixty-five')]]} />
      <EqSplit x={100} y={400} size={66} parts={[[T`121`, w(3, 'twenty-one')], [T`{}+ 169`, w(3, 'sixty-nine')], [T`{}+ 225`, w(3, 'twenty-five')], [T`{}+ 289`, w(3, 'eighty-nine')], [T`{}+ 361`, w(3, 'sixty-one')], [T`= 1165`, w(4, 'sixty-five')]]} />
      <EqSplit x={100} y={550} size={84} lastColor={OK} parts={[[T`165`, w(4, 'put')], [T`{}+ 1165`, w(4, 'both')], [T`=`, w(4, 'get')], [T`1330`, L(5) + 4]]} />
      <ChoiceRow x={150} y={730} size={56} start={L(5)} greenAt={w(5, 'c')} />
      <Confetti x={1500} y={560} start={end5} seed={3} />
      <Badge x={1580} y={600} value="1330" start={end5} />
      <Chime start={end5} />
    </>
  );
};

// ---------- solution 2: pair around ten ----------
const NX = (v: number) => 130 + ((v - 1) / 18) * 1660;
const NY = 330;
const TopBrace: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number }> = ({ x1, x2, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <Svg>
      <path d={`M ${x1} ${y + 16} V ${y} H ${x2} V ${y + 16}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, 14)} opacity={1 - ease(f, end - 8, 8)} />
    </Svg>
  );
};
const PairArc: React.FC<{ d: number; start: number; end?: number }> = ({ d, start, end = INF }) => {
  const h = 70 * ((d + 1) / 2);
  return (
    <>
      <Arc x1={NX(10 - d)} x2={NX(10 + d)} y={NY + 24} h={h} start={start} end={end} color={d === 3 ? VIO : GRN} />
      <Label x={NX(10)} y={NY + 24 + h - 30} start={start + 12} end={end} size={48} weight={900} color={d === 3 ? VIO : GRN}>
        <span style={{ background: '#fff', borderRadius: 999, padding: '0 16px', border: `4px solid ${d === 3 ? VIO : GRN}` }}>{d}</span>
      </Label>
    </>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const hot: Record<number, number[]> = { 7: [w(1, 'seven')], 13: [w(1, 'thirteen')] };
  const dotAt = (k: number) => w(0, 'ten') + k * 4;
  const end6 = lineEnd(scene, 6);
  const pulse = (v: number) => (hot[v] ?? []).reduce((m, s) => Math.max(m, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 24)))), 0);
  return (
    <>
      {/* number line of the odd numbers */}
      <Win from={dotAt(0) - 4}>
        <Svg><line x1={NX(1) - 40} x2={NX(19) + 40} y1={NY} y2={NY} stroke="#cfd4e2" strokeWidth={6} strokeLinecap="round" /></Svg>
      </Win>
      {Array.from({ length: 10 }, (_, k) => {
        const v = 2 * k + 1;
        const s = dotAt(k);
        return (
          <div key={v}>
            <Svg>{f >= s && <circle cx={NX(v)} cy={NY} r={(22 + 9 * pulse(v)) * Math.min(1.1, pop(f, s))} fill={colOf(v)} />}</Svg>
            <Label x={NX(v)} y={232} start={s} size={52} weight={900} color={colOf(v)}>{v}</Label>
          </div>
        );
      })}
      <Win from={w(0, 'ten', 1)}>
        <Svg><line x1={NX(10)} x2={NX(10)} y1={205} y2={NY + 14} stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeDasharray="4 14" /></Svg>
        <Label x={NX(10)} y={108} start={w(0, 'ten', 1)} size={64} weight={900} color={VIO}>10</Label>
      </Win>
      {/* L1: seven and thirteen */}
      <PairArc d={3} start={w(1, 'thirteen') + 6} end={L(5)} />
      <TopBrace x1={NX(7)} x2={NX(10)} y={195} start={w(1, 'three')} end={L(2)} />
      <TopBrace x1={NX(10)} x2={NX(13)} y={195} start={w(1, 'three') + 6} end={L(2)} />
      <Label x={(NX(7) + NX(10)) / 2} y={125} start={w(1, 'three') + 4} end={L(2)} size={56} weight={900} color={VIO}>3</Label>
      <Label x={(NX(10) + NX(13)) / 2} y={125} start={w(1, 'three') + 10} end={L(2)} size={56} weight={900} color={VIO}>3</Label>
      <EqSplit x={300} y={600} end={L(2)} size={64} parts={[[T`7^2`, w(1, 'their')], [T`= 49`, w(1, 'forty-nine')]]} />
      <EqSplit x={900} y={600} end={L(2)} size={64} parts={[[T`13^2`, w(1, 'and', 1)], [T`= 169`, w(1, 'sixty-nine')]]} />
      {/* L2: together 218 */}
      <EqSplit x={100} y={580} end={w(3, 'seven')} size={66} parts={[[T`49 + 169`, w(2, 'together')], [T`= 218`, w(2, 'eighteen')]]} />
      <EqSplit x={100} y={700} end={w(3, 'seven')} size={66} parts={[[T`218`, w(2, 'two', 1) - 6], [T`{}= 200`, w(2, 'hundreds')], [T`{}+ 2 \times 9`, w(2, 'extra')]]} />
      <Chip x={1000} y={705} start={w(2, 'three')} end={w(3, 'seven')} color={VIO} soft size={52}><Tex tex={T`9 = 3^2`} size={56} color={VIO} /></Chip>
      {/* L3: why: the sixties cancel */}
      <EqSplit x={100} y={580} end={w(4, 'one')} size={66} parts={[[T`7^2`, w(3, 'seven')], [T`{}= 100`, w(3, 'one')], [T`{}- 60`, w(3, 'minus')], [T`{}+ 9`, w(3, 'plus')]]} />
      <EqSplit x={100} y={700} end={w(4, 'one')} size={66} parts={[[T`13^2`, w(3, 'thirteen')], [T`{}= 100`, w(3, 'one', 1)], [T`{}+ 60`, w(3, 'plus', 1)], [T`{}+ 9`, w(3, 'plus', 2)]]} />
      <Strike x={448} y={621} w={160} start={w(3, 'cancel') - 8} end={w(4, 'one')} />
      <Strike x={458} y={741} w={190} start={w(3, 'cancel') - 8} end={w(4, 'one')} />
      {/* L4: all five pairs */}
      <Chip x={630} y={128} start={w(4, 'pairs')} end={L(5)} color={GRN} soft size={52}>5 pairs</Chip>
      <PairArc d={1} start={w(4, 'one')} end={L(5)} />
      <PairArc d={5} start={w(4, 'five', 1)} end={L(5)} />
      <PairArc d={7} start={w(4, 'seven')} end={L(5)} />
      <PairArc d={9} start={w(4, 'nine')} end={L(5)} />
      <EqSplit x={100} y={740} end={L(6)} size={66} parts={[[T`5 \times 200`, w(4, 'times')], [T`= 1000`, w(4, 'one', 1)]]} />
      {/* L5: the extras */}
      <EqSplit x={100} y={470} end={L(6)} size={66} parts={[[T`2 \times 165`, w(5, 'two')], [T`= 330`, w(5, 'thirty')]]} />
      <EqSplit x={100} y={600} end={L(6)} size={66} parts={[[T`1`, w(5, 'one', 1)], [T`{}+ 9`, w(5, 'nine')], [T`{}+ 25`, w(5, 'twenty-five')], [T`{}+ 49`, w(5, 'forty-nine')], [T`{}+ 81`, w(5, 'eighty-one')], [T`= 165`, w(5, 'back')]]} />
      {/* L6: same answer */}
      <EqSplit x={100} y={500} end={w(7, 'when', 1)} size={90} lastColor={OK} parts={[[T`1000`, w(6, 'thousand')], [T`{}+ 330`, w(6, 'plus')], [T`= 1330`, w(6, 'same')]]} />
      <Chip x={1250} y={510} start={w(6, 'same')} end={w(7, 'when', 1)} color={OK} size={64}>C ✓</Chip>
      <Chime start={end6} />
      {/* L7: when to use it */}
      <Chip x={960} y={470} center start={w(7, 'when', 1)} color={GRN} size={56}>When to use it</Chip>
      <Label x={960} y={570} w={1780} size={54} start={w(7, 'numbers')}>numbers sit evenly around a friendly number → pair them</Label>
    </>
  );
};

// ---------- traps ----------
/** The groups 1, 3, 5, … as one bar, a segment k × u wide; `bad` = [segment index, frame it turns red]. */
const GroupBar: React.FC<{ x: number; y: number; u: number; starts: number[]; bad?: [number, number] }> = ({ x, y, u, starts, bad }) => {
  const f = useCurrentFrame();
  let cx = x;
  return (
    <>
      {starts.map((s, i) => {
        const k = 2 * i + 1;
        const px = cx;
        cx += k * u + 3;
        if (f < s) return null;
        const red = bad !== undefined && bad[0] === i && f >= bad[1];
        return <div key={i} style={{ position: 'absolute', left: px, top: y, width: k * u, height: 64, boxSizing: 'border-box', borderRadius: 8, background: `${colOf(k)}2e`, border: `${red ? 6 : 4}px solid ${red ? RED : colOf(k)}`, opacity: ease(f, s, 6) * (red ? 0.7 : 1) }} />;
      })}
    </>
  );
};
const Dim: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', inset: 0, opacity: 1 - 0.6 * ease(f, a, 10) }}>{children}</div>;
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const Head: React.FC<{ x: number; y: number; letter: string; value: string; start: number }> = ({ x, y, letter, value, start }) => (
    <Label x={x} y={y} center={false} start={start} size={64} weight={900} color={RED}>
      <span style={{ background: RED, color: '#fff', borderRadius: 16, padding: '0 20px', marginRight: 20 }}>{letter}</span>{value}
    </Label>
  );
  const aStarts = Array.from({ length: 10 }, (_, i) => (i < 9 ? w(0, 'stops') + i * 3 : w(0, 'nineteens')));
  const dStarts = Array.from({ length: 11 }, (_, i) => (i < 10 ? w(3, 'goes') + i * 2 : w(3, 'twenty-ones')));
  const hist = Array.from({ length: 10 }, (_, k) => k);
  return (
    <>
      {/* A */}
      <Card x={60} y={132} w={880} h={322} start={0} dim={0.4} dimAt={L(1)} />
      <Win from={0}><Dim at={L(1)}>
        <Head x={100} y={150} letter="A" value="969" start={2} />
        <Label x={100} y={232} center={false} size={50} start={w(0, 'stops')}>stops one group early</Label>
        <GroupBar x={100} y={302} u={7} starts={aStarts} bad={[9, w(0, 'nineteens')]} />
        <Strike x={100 + 81 * 7 + 27 - 4} y={330} w={19 * 7 + 8} start={w(0, 'missing')} />
        <Label x={100} y={376} center={false} size={50} color={RED} start={w(0, 'missing')}>the 19s are missing</Label>
      </Dim></Win>
      {/* B */}
      <Card x={980} y={132} w={880} h={322} start={L(1)} dim={0.4} dimAt={L(3)} />
      <Win from={L(1)}><Dim at={L(3)}>
        <Head x={1020} y={150} letter="B" value="1000" start={L(1) + 2} />
        <Win from={L(1)} to={w(2, 'up')}>
          <EqSplit x={1020} y={235} size={60} parts={[[T`100`, w(1, 'hundred')], [T`{}\times 10`, w(1, 'ten')], [T`= 1000`, w(1, 'ten') + 8]]} />
          <Label x={1020} y={335} center={false} size={50} color={VIO} start={w(1, 'ten')}>average 10 for every number</Label>
        </Win>
        <Win from={w(2, 'up')}>
          {hist.map((k) => {
            const v = 2 * k + 1;
            const hgt = 7 * v;
            return <div key={k} style={{ position: 'absolute', left: 1060 + (v - 1) * 30 - 12, top: 382 - hgt, width: 24, height: hgt, borderRadius: 6, background: `${colOf(v)}`, opacity: 0.85 * (useCurrentFrame() >= w(2, 'up') + k * 3 ? 1 : 0) }} />;
          })}
          <Svg><line x1={1060 + 9 * 30} x2={1060 + 9 * 30} y1={232} y2={382} stroke={VIO} strokeWidth={6} strokeDasharray="4 12" strokeLinecap="round" opacity={useCurrentFrame() >= w(2, 'average') ? 1 : 0} /></Svg>
          <Label x={1060 + 9 * 30} y={384} start={w(2, 'average')} size={48} weight={900} color={VIO}>10</Label>
          <Label x={1020} y={238} center={false} size={48} start={w(2, 'up')}>copies</Label>
          <Chip x={1340} y={150} start={w(2, 'above')} color={VIO} soft size={48}>average above 10</Chip>
        </Win>
      </Dim></Win>
      {/* D */}
      <Card x={60} y={470} w={1010} h={364} start={L(3)} dim={0.4} dimAt={L(4)} />
      <Win from={L(3)}><Dim at={L(4)}>
        <Win from={L(3)}>
          <Head x={100} y={488} letter="D" value="1771" start={L(3) + 2} />
          <Label x={100} y={569} center={false} size={50} start={w(3, 'goes')}>one group too far</Label>
          <GroupBar x={100} y={640} u={7} starts={dStarts} bad={[10, w(3, 'twenty-ones')]} />
          <EqSplit x={100} y={722} size={60} parts={[[T`1330`, w(3, 'adds')], [T`{}+ 441`, w(3, 'twenty-ones')], [T`= 1771`, w(3, 'well')]]} />
        </Win>
      </Dim></Win>
      {/* E */}
      <Card x={1110} y={470} w={750} h={364} start={L(4)} />
      <Win from={L(4)}>
        <Head x={1150} y={488} letter="E" value="2000" start={L(4) + 2} />
        <Label x={1150} y={569} center={false} size={50} color={RED} start={w(4, 'too')}>too big</Label>
        <EqSplit x={1150} y={640} size={60} parts={[[T`100`, w(4, 'one')], [T`{}\times 19`, w(4, 'nineteens')], [T`= 1900`, w(4, 'nineteen')]]} />
        <EqSplit x={1150} y={728} size={60} color={RED} parts={[[T`1900 < 2000`, w(4, 'nineteen') + 16]]} />
      </Win>
    </>
  );
};

// ---------- variant: even numbers ----------
const EVENS = [2, 2, 4, 4, 4, 4, 6, 6, 6, 6, 6, 6];
const EvenStrip: React.FC<{ x: number; y: number; w: number; fs: number; h: number; starts?: [number, number, number]; step?: number }> = ({ x, y, w, fs, h, starts = [0, 0, 0], step = 4 }) => {
  const P = w + 10;
  return (
    <>
      {EVENS.map((k, i) => {
        const g = k / 2 - 1;
        const first = EVENS.indexOf(k);
        return <Cell key={i} x={x + i * P} y={y} v={k} c={colOf(k)} w={w} h={h} fs={fs} show={starts[g] + (i - first) * step} />;
      })}
      <Dots x={x + 12 * P} y={y} h={h} show={starts[2] + 6 * step} />
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = wd(scene, 1, 'sum');
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <EvenStrip x={250} y={280} w={96} fs={56} h={100} starts={[wd(scene, 0, 'twos'), wd(scene, 0, 'fours'), wd(scene, 0, 'sixes')]} />
      <Label x={960} y={440} start={wd(scene, 0, 'even')} size={52} color={VIO}>only even numbers</Label>
      <div style={{ position: 'absolute', left: 960, top: 600, transform: `translateX(-50%) scale(${0.9 + 0.1 * ease(f, q, 12)})`, opacity: ease(f, q, 10), background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 48px', fontSize: 84, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>Sum of the first 30 = ?</div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <EvenStrip x={60} y={280} w={84} fs={52} h={92} step={0} />
    <div style={{ position: 'absolute', left: 60, top: 520, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 40px', fontSize: 68, fontWeight: 900, whiteSpace: 'nowrap' }}>Sum of the first 30 = ?</div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const end3 = lineEnd(scene, 3);
  const XS = 480, PX = 290;
  const sizes = [w(0, 'two'), w(0, 'four'), w(0, 'six', 1), w(0, 'eight'), w(0, 'ten')];
  const totals = [w(0, 'two'), w(0, 'six'), w(0, 'twelve'), w(0, 'twenty'), w(0, 'thirty')];
  const sqs = [w(1, 'four'), w(1, 'sixteen'), w(1, 'thirty-six'), w(1, 'sixty-four'), w(1, 'one')];
  return (
    <>
      {/* L0: group sizes and running totals */}
      <Label x={60} y={170} center={false} size={48} color={MET} start={0}>group size</Label>
      <Label x={60} y={340} center={false} size={48} color={VIO} start={w(0, 'plus')}>total so far</Label>
      {[2, 4, 6, 8, 10].map((k, i) => (
        <div key={k}>
          <Cell x={XS + i * PX} y={150} v={k} c={colOf(k)} w={110} h={100} fs={60} show={sizes[i]} />
          <Chip x={XS + i * PX + 55} y={325} center start={totals[i] + (i === 0 ? 0 : 0)} color={VIO} size={52}>{[2, 6, 12, 20, 30][i]}</Chip>
        </div>
      ))}
      <Brace x1={XS} x2={XS + 4 * PX + 110} y={470} start={w(0, 'five')} end={L(2)} />
      <Label x={XS + 2 * PX + 55} y={485} start={w(0, 'five') + 4} end={L(2)} size={52} color={GRN}>5 groups fit exactly</Label>
      {/* L1: each group is its square */}
      {[2, 4, 6, 8, 10].map((k, i) => (
        <EqSplit key={k} x={XS + i * PX + 55} y={590} center end={w(2, 'thirty-six')} size={56} parts={[[`${k}^2 = ${k * k}`, sqs[i]]]} />
      ))}
      {/* L2-L3: add the squares */}
      <EqSplit x={100} y={700} size={60} lastColor={OK} parts={[
        [T`\vphantom{\xrightarrow{+1}}4`, w(2, 'four')], [T`\xrightarrow{+16}`, w(2, 'sixteen')], [T`\vphantom{\xrightarrow{+1}}20`, w(2, 'twenty')], [T`\xrightarrow{+36}`, w(2, 'thirty-six')], [T`\vphantom{\xrightarrow{+1}}56`, w(2, 'fifty-six')],
        [T`\xrightarrow{+64}`, w(2, 'sixty-four')], [T`\vphantom{\xrightarrow{+1}}120`, w(2, 'twenty', 1)], [T`\xrightarrow{+100}`, w(2, 'last')], [T`\vphantom{\xrightarrow{+1}}220`, L(3) + 4],
      ]} />
      <Confetti x={1560} y={720} start={end3} seed={7} />
      <Badge x={1620} y={720} value="220" start={end3} />
      <Chime start={end3} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  return (
    <>
      <Group k={5} x={690} y={170} start={w(0, 'number')} step={5} />
      <EqSplit x={960} y={330} center end={L2 + 400} size={84} color={VIO} parts={[[T`5 \times 5 = 25`, w(0, 'adds')], [T`\;\Rightarrow\; k \times k = k^2`, w(0, 'square')]]} />
      <Chip x={960} y={500} center start={w(1, 'how')} end={L2 + 400} color={GRN} size={58}>how many groups fit?</Chip>
      <Chip x={960} y={620} center start={w(1, 'add')} end={L2 + 400} color={VIO} size={58}>add the squares</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Stay odd, stay curious!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-where': SolWhere,
  'sol1-squares': SolSquares,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): tile rows 1 / 3 3 3 / 5 5 5 5 5 / … in colour. No sum, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['What’s the', <span key="u" style={{ color: RED }}>Total?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
      {[1, 3, 5].map((k) => (
        <div key={k} style={{ display: 'flex', gap: 8 }}>
          {Array.from({ length: k }, (_, i) => (
            <div key={i} style={{ width: 96, height: 96, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, background: `${colOf(k)}2e`, border: `6px solid ${colOf(k)}`, color: C.ink }}>{k}</div>
          ))}
        </div>
      ))}
      <div style={{ fontSize: 80, fontWeight: 900, color: MET, lineHeight: 0.8 }}>⋮</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
