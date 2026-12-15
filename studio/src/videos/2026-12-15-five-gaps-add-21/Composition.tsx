import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-five-gaps-add-21';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // top team
const OK = C.green;
const VIO = C.violet; // bottom team
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken `word` of line i (word timing from words.json). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  let n = 0;
  for (const [t, f] of WS(s, i)) {
    if (t === word && n++ === nth) return s.lines[i].from + f + off;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const TOP = gc(T`\text{Top}`);
const BOT = vc(T`\text{Bottom}`);
const W = (t: string, color?: string) => <span style={{ color }}>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.1, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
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

/** A green result box: a rounded card behind a row, appearing when the result is spoken. */
const Box: React.FC<{ cx: number; y: number; w: number; start: number; end?: number }> = ({ cx, y, w, start, end = INF }) => (
  <Card x={cx - w / 2} y={y} w={w} h={104} start={start} end={end} color={OK} />
);

// ---------- tokens, lines, arcs ----------
type TC = 'top' | 'bot' | 'neu' | 'red' | 'gtop' | 'gbot';
const Tok: React.FC<{ x: number; y: number; v?: string | number; c?: TC; start?: number; end?: number; r?: number; glow?: number; move?: [number, number, number, number]; dim?: number }> = ({
  x, y, v = '', c = 'neu', start = -20, end = INF, r = 44, glow = INF, move, dim = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const m = move ? ease(f, move[2], move[3]) : 0;
  const px = move ? x + (move[0] - x) * m : x;
  const py = move ? y + (move[1] - y) * m : y;
  const bg = { top: GRN, bot: VIO, neu: '#fff', red: '#fff', gtop: 'transparent', gbot: 'transparent' }[c];
  const fg = { top: '#fff', bot: '#fff', neu: C.ink, red: RED, gtop: GRN, gbot: VIO }[c];
  const bd = { top: 'none', bot: 'none', neu: '5px solid #cfd4e2', red: `5px solid ${RED}`, gtop: `4px dashed ${GRN}`, gbot: `4px dashed ${VIO}` }[c];
  const g = f >= glow;
  return (
    <div style={{ position: 'absolute', left: px - r, top: py - r, width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box', background: bg, color: fg, border: bd,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r >= 50 ? 56 : 48, fontWeight: 900, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * dim,
      transform: `scale(${Math.min(1.1, pop(f, start))})`, boxShadow: g ? `0 0 0 6px ${AMB}, 0 0 24px ${AMB}` : '0 3px 10px rgba(30,40,80,0.16)' }}>
      {v}
    </div>
  );
};

const Ln: React.FC<{ a: [number, number]; b: [number, number]; color: string; start: number; end?: number; w?: number; dash?: boolean; settle?: number; arrow?: boolean }> = ({
  a, b, color, start, end = INF, w = 7, dash = false, settle, arrow = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  const x2 = a[0] + (b[0] - a[0]) * p, y2 = a[1] + (b[1] - a[1]) * p;
  const op = (settle !== undefined && f >= start + settle ? 0.3 : 1) * (1 - ease(f, end - 7, 7));
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hd = 22;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080} opacity={op}>
      <line x1={a[0]} y1={a[1]} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '14 12' : undefined} />
      {arrow && p > 0.95 && (
        <polygon fill={color} points={`${b[0]},${b[1]} ${b[0] - hd * Math.cos(ang - 0.45)},${b[1] - hd * Math.sin(ang - 0.45)} ${b[0] - hd * Math.cos(ang + 0.45)},${b[1] - hd * Math.sin(ang + 0.45)}`} />
      )}
    </svg>
  );
};

/** An arc above two points (base y, height h), with an optional pill at its apex. */
const Arc: React.FC<{ x1: number; x2: number; y: number; h: number; start: number; end?: number; color?: string; dash?: boolean; pill?: React.ReactNode; pillColor?: string; pillAt?: number }> = ({
  x1, x2, y, h, start, end = INF, color = VIO, dash = false, pill, pillColor, pillAt,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const o = 1 - ease(f, end - 7, 7);
  const pa = pillAt ?? start + 6;
  const pc = pillColor ?? color;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080} opacity={o}>
        <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y - 2 * h} ${x2} ${y}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" pathLength={1}
          strokeDasharray={dash ? '0.03 0.025' : 1} strokeDashoffset={dash ? 0 : 1 - p} opacity={dash ? p : 1} />
      </svg>
      {pill !== undefined && f >= pa && (
        <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: y - h, transform: `translate(-50%, -50%) scale(${Math.min(1.1, pop(f, pa))})`, opacity: o, minWidth: 68, height: 68, boxSizing: 'border-box', padding: '0 14px', borderRadius: 34, background: '#fff', border: `5px solid ${pc}`, color: pc, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>
          {pill}
        </div>
      )}
    </>
  );
};

/** Counter circle (how many choices). */
const Count: React.FC<{ x: number; y: number; v: string | number; start: number; end?: number; color?: string }> = ({ x, y, v, start, end = INF, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 36, top: y - 36, width: 72, height: 72, borderRadius: '50%', boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, color, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {v}
    </div>
  );
};

// ---------- the board: two rows of slots ----------
const SX = (ox: number, i: number) => ox + 330 + 125 * i;
const TOPY = 300;
const BOTY = 450;
type TokDef = [number, number]; // value, start frame
const Rowt: React.FC<{ ox: number; y: number; vals: TokDef[]; c: TC; end?: number; glowIdx?: number; glowAt?: number }> = ({ ox, y, vals, c, end = INF, glowIdx = -1, glowAt = INF }) => (
  <>
    {vals.map(([v, s], i) => (
      <Tok key={i} x={SX(ox, i)} y={y} v={v} c={c} start={s} end={end} glow={i === glowIdx ? glowAt : INF} />
    ))}
  </>
);
const Ghosts: React.FC<{ ox: number; y: number; c: 'gtop' | 'gbot'; start: number; end?: number; n?: number }> = ({ ox, y, c, start, end = INF, n = 5 }) => (
  <>
    {Array.from({ length: n }, (_, i) => <Tok key={i} x={SX(ox, i)} y={y} c={c} start={start} end={end} />)}
  </>
);

// ---------- question card and the A–E choice row ----------
const CHOICES = ['144', '192', '216', '240', '288'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; m1?: number; m2?: number; m3?: number; m3b?: number; m4?: number }> = ({ x = 60, y = 130, w, m1 = INF, m2 = INF, m3 = INF, m3b = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      The numbers {mk(m1, '1, 2, 3, 4, 5, 6, 7, 8, 9, 10')} are partitioned into {mk(m2, 'five pairs')}, and in each pair {mk(m3, 'the smaller number is subtracted from the larger number')}. For how many of the {mk(m3b, '945')} possible pairings do the five resulting differences {mk(m4, 'add up to 21')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; redAt?: Record<number, number>; start?: number; end?: number }> = ({
  x, y, size = 48, pulses = [], greenAt = INF, redAt = {}, start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        const red = redAt[i] !== undefined && f >= redAt[i];
        const gp = green ? pop(f, greenAt) : red ? pop(f, redAt[i]) : 1;
        const solid = green || red;
        return (
          <div key={i} style={{ background: green ? OK : red ? RED : C.card, color: solid ? '#fff' : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.1, gp)})` }}>
            <span style={{ color: solid ? '#fff' : VIO, fontWeight: 900 }}>{LET[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Row of tokens 1..n, centers x0 + dx*(k-1). */
const NumRow: React.FC<{ n: number; x0: number; dx: number; y: number; r: number; starts?: number[]; c?: TC }> = ({ n, x0, dx, y, r, starts, c = 'neu' }) => (
  <>
    {Array.from({ length: n }, (_, k) => <Tok key={k} x={x0 + dx * k} y={y} v={k + 1} c={c} r={r} start={starts ? starts[k] : -20} />)}
  </>
);
const TX = (k: number) => 330 + 140 * k; // token row 1..10
const yy = (f: number, a: number, b: number, t0: number, d = 22) => a + (b - a) * ease(f, t0, d);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={wd(scene, 0, "anika's")} color={VIO} soft size={48}>Anika</Chip>
    <NumRow n={10} x0={330} dx={140} y={560} r={52} />
    {[0, 2, 4, 6, 8].map((k) => (
      <Arc key={k} x1={TX(k)} x2={TX(k + 1)} y={505} h={105} start={4 + k * 3} dash pill="?" color={VIO} />
    ))}
    <EqSplit x={960} y={240} center size={96} parts={[[W('gaps total ='), wd(scene, 0, 'gaps')], [<span key="n" style={{ color: OK }}>21</span>, wd(scene, 0, 'twenty-one')]]} />
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = yy(f, 560, 690, 0);
  const pulses = [wd(scene, 3, 'one', 0), wd(scene, 3, 'one', 1), wd(scene, 3, 'two', 0), wd(scene, 3, 'two', 1), wd(scene, 3, 'two', 2)];
  return (
    <>
      <QCard w={1800} m1={wd(scene, 1, 'one')} m2={wd(scene, 1, 'five')} m3={wd(scene, 2, 'smaller')} m3b={wd(scene, 2, 'nine')} m4={wd(scene, 3, 'add')} />
      <ChoiceRow x={60} y={430} pulses={pulses} />
      <NumRow n={10} x0={330} dx={140} y={y} r={50} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = yy(f, 690, 770, 0, 18);
  const L2 = at(scene, 1);
  const ps = [wd(scene, 1, 'one'), wd(scene, 1, 'three'), wd(scene, 1, 'and'), wd(scene, 1, 'so'), wd(scene, 1, 'on')];
  const g = (s: number, e: number | undefined, children: React.ReactNode, x: number, col = GRN) => (
    <Chip x={x} y={535} start={s} end={e} color={col} soft size={48}>{children}</Chip>
  );
  const arrow = (x: number, s: number) => <Label x={x} y={535} center={false} size={56} color={MET} start={s} end={L2}>→</Label>;
  return (
    <>
      <QCard w={1800} />
      <ChoiceRow x={60} y={430} />
      <NumRow n={10} x0={330} dx={140} y={y} r={50} />
      {g(wd(scene, 0, 'five'), L2, '5 pairs', 60)}
      {arrow(300, wd(scene, 0, 'gap'))}
      {g(wd(scene, 0, 'gap'), L2, '5 gaps', 380)}
      {arrow(620, wd(scene, 0, 'add', 0, -6))}
      {g(wd(scene, 0, 'add'), L2, 'add', 700)}
      {arrow(860, wd(scene, 0, 'must'))}
      {g(wd(scene, 0, 'must'), L2, 'must be 21', 940, OK)}
      {[0, 2, 4, 6, 8].map((k) => (
        <Arc key={k} x1={TX(k)} x2={TX(k + 1)} y={y - 50} h={60} start={ps[k / 2]} pill="1" color={VIO} />
      ))}
      <EqSplit x={960} y={535} center size={64} parts={[[T`1 + 1 + 1 + 1 + 1 =`, wd(scene, 1, 'gives')], [T`5`, wd(scene, 1, 'five', 1)]]} />
      <Chip x={1400} y={540} start={wd(scene, 1, 'only')} color={RED} size={48}>too small</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} />
    <ChoiceRow x={60} y={600} />
    <NumRow n={10} x0={130} dx={115} y={770} r={44} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: top team, bottom team ----------
const Teams: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  return (
    <>
      {/* L1: one generic arc */}
      <Tok x={700} y={470} c="neu" r={56} start={wd(scene, 0, 'gap')} end={wd(scene, 0, 'bigger')} />
      <Tok x={1220} y={470} c="neu" r={56} start={wd(scene, 0, 'gap')} end={wd(scene, 0, 'bigger')} />
      <Tok x={1220} y={470} c="top" r={56} start={wd(scene, 0, 'bigger')} end={L2} glow={wd(scene, 0, 'bigger')} />
      <Tok x={700} y={470} c="bot" r={56} start={wd(scene, 0, 'smaller')} end={L2} />
      <Arc x1={700} x2={1220} y={410} h={150} start={wd(scene, 0, 'each')} end={L2} color={MET} />
      <EqSplit x={960} y={200} center size={64} end={L2} parts={[[W('bigger', GRN), wd(scene, 0, 'bigger')], [W('−'), wd(scene, 0, 'minus')], [W('smaller', VIO), wd(scene, 0, 'smaller')]]} />
      {/* L2: the board */}
      <Win from={L2}>
        <Label x={60} y={265} center={false} w={420} size={48} color={GRN} start={wd(scene, 1, 'top')}>Top team (bigger)</Label>
        <Label x={60} y={415} center={false} w={420} size={48} color={VIO} start={wd(scene, 1, 'bottom')}>Bottom team (smaller)</Label>
        {[0, 1, 2, 3, 4].map((i) => <Tok key={i} x={560 + 200 * i} y={TOPY} c="gtop" r={50} start={L2} />)}
        {[0, 1, 2, 3, 4].map((i) => <Tok key={i} x={560 + 200 * i} y={BOTY} c="gbot" r={50} start={L2} />)}
      </Win>
      <EqSplit x={960} y={600} center size={64} end={L3} parts={[[T`\text{gaps total} =`, wd(scene, 1, 'gaps')], [TOP, wd(scene, 1, 'top', 1)], [T`-`, wd(scene, 1, 'minus')], [BOT, wd(scene, 1, 'bottom')]]} />
      {/* L3 */}
      <EqSplit x={100} y={540} parts={[[TOP + T`+` + BOT + T`=`, wd(scene, 2, 'top')], [T`55`, wd(scene, 2, 'fifty-five')]]} />
      <EqSplit x={1000} y={540} parts={[[T`1 + 2 + \cdots + 10 =`, wd(scene, 2, 'one')], [T`55`, wd(scene, 2, 'fifty-five')]]} end={L4} />
      <EqSplit x={100} y={650} parts={[[TOP + T`-` + BOT + T`=`, wd(scene, 2, 'top', 1)], [T`21`, wd(scene, 2, 'twenty-one')]]} />
      {/* L4 */}
      <Card x={100} y={733} w={700} h={6} start={wd(scene, 3, 'add')} color={MET} />
      <EqSplit x={100} y={750} parts={[[T`2 \times ` + TOP + T`=`, wd(scene, 3, 'seventy-six', 0, -8)], [T`76`, wd(scene, 3, 'seventy-six')]]} />
      <Box cx={1330} y={690} w={560} start={wd(scene, 3, 'thirty-eight')} />
      <EqSplit x={1330} y={702} center size={72} parts={[[TOP + T`= 38`, wd(scene, 3, 'thirty-eight')]]} />
    </>
  );
};

// ---------- solution 1: sets that add to 38 ----------
const Sets: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const sx = (i: number) => 560 + 200 * i;
  const Y1 = 280, Y2 = 480;
  const six = wd(scene, 0, 'six'), ten = wd(scene, 0, 'ten');
  const st = [six, six + 3, six + 6, six + 9, ten];
  const sumLbl = (y: number, s: number, e: number, txt: string, col: string) => (
    <Label x={1480} y={y} center={false} size={64} color={col} weight={900} start={s} end={e}>{txt}</Label>
  );
  const six2 = wd(scene, 1, 'six'), seven2 = wd(scene, 2, 'seven');
  return (
    <>
      <Label x={60} y={Y1 - 24} center={false} size={48} color={GRN} start={0}>Top</Label>
      {/* L1: 6..10; L2: trade 6 for 4 */}
      {[6, 7, 8, 9, 10].map((v, i) => (
        <Tok key={v} x={sx(i)} y={Y1} v={v} c="top" r={50} start={st[i]}
          end={v === 6 ? six2 + 14 : INF} move={v === 6 ? [sx(0), Y1 - 110, six2, 14] : undefined} />
      ))}
      <Tok x={sx(0)} y={Y1 - 110} v={4} c="top" r={50} start={wd(scene, 1, 'four')} move={[sx(0), Y1, wd(scene, 1, 'four'), 14]} />
      <Label x={560} y={365} center={false} size={48} color={RED} start={wd(scene, 0, 'need')} end={L3}>need 38: 2 less</Label>
      {sumLbl(Y1 - 24, wd(scene, 0, 'forty'), wd(scene, 1, 'thirty-eight'), '= 40', C.ink)}
      {sumLbl(Y1 - 24, wd(scene, 1, 'thirty-eight'), INF, '= 38 ✓', OK)}
      {/* L3: trade 7 for 5 */}
      <Label x={60} y={Y2 - 24} center={false} size={48} color={GRN} start={L3}>Top</Label>
      {[6, 7, 8, 9, 10].map((v, i) => (
        <Tok key={v} x={sx(i)} y={Y2} v={v} c="top" r={50} start={L3}
          end={v === 7 ? seven2 + 14 : INF}
          move={v === 7 ? [sx(i), Y2 - 110, seven2, 14] : v === 6 ? [sx(1), Y2, wd(scene, 2, 'for'), 14] : undefined} />
      ))}
      <Tok x={sx(0)} y={Y2 - 110} v={5} c="top" r={50} start={wd(scene, 2, 'five')} move={[sx(0), Y2, wd(scene, 2, 'five'), 14]} />
      {sumLbl(Y2 - 24, L3, wd(scene, 2, 'thirty-eight'), '= 40', C.ink)}
      {sumLbl(Y2 - 24, wd(scene, 2, 'thirty-eight'), INF, '= 38 ✓', OK)}
      {/* L4: ghosts */}
      <Chip x={100} y={640} start={wd(scene, 3, 'repeats') - 6} end={wd(scene, 3, 'repeats') + 38} color={MET} soft size={48}><span>8 → 6:</span><span style={{ color: RED }}>6 twice</span></Chip>
      <Chip x={800} y={640} start={wd(scene, 3, 'number')} end={wd(scene, 3, 'number') + 38} color={MET} soft size={48}><span>10 → 8:</span><span style={{ color: RED }}>8 twice</span></Chip>
      <Chip x={100} y={750} start={wd(scene, 3, 'lands')} color={OK} soft size={48}>6 → 5, 7 → 6: the same team</Chip>
    </>
  );
};

// ---------- solution 1: the two top teams ----------
const OX1 = 493; // centered board
const Team1Static: React.FC<{ ox: number }> = ({ ox }) => (
  <>
    <Label x={ox + 60} y={TOPY - 24} center={false} size={48} color={GRN} start={-20}>Top</Label>
    <Label x={ox + 60} y={BOTY - 24} center={false} size={48} color={VIO} start={-20}>Bottom</Label>
    <Rowt ox={ox} y={TOPY} c="top" vals={[[4, -20], [7, -20], [8, -20], [9, -20], [10, -20]]} />
    <Rowt ox={ox} y={BOTY} c="bot" vals={[[1, -20], [2, -20], [3, -20], [5, -20], [6, -20]]} />
  </>
);
const ResultRow: React.FC<{ cx: number; y: number; start: number; num: number }> = ({ cx, y, start, num }) => (
  <>
    <Box cx={cx} y={y - 13} w={640} start={num} />
    <EqSplit x={cx} y={y} center size={64} parts={[[T`3 \times`, start], [T`24`, start + 18], [T`=`, num - 4], [T`72`, num]]} />
  </>
);
const Team1: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const ox = OX1;
  const top = [4, 7, 8, 9, 10], bot = [1, 2, 3, 5, 6];
  const mid = ox + 467;
  const line = (k: number) => wd(scene, 2, ['one', 'two', 'three'][k], k === 0 ? 1 : 0);
  return (
    <>
      <Chip x={960} y={140} center start={wd(scene, 0, 'two')} color={GRN} soft size={56}>2 top teams</Chip>
      <Label x={ox + 60} y={TOPY - 24} center={false} size={48} color={GRN} start={at(scene, 1)}>Top</Label>
      <Label x={ox + 60} y={BOTY - 24} center={false} size={48} color={VIO} start={at(scene, 1)}>Bottom</Label>
      {top.map((v, i) => (
        <Tok key={v} x={SX(ox, i)} y={TOPY} v={v} c="top" r={44}
          start={wd(scene, 1, ['four', 'seven', 'eight', 'nine', 'ten'][i])} glow={i === 0 ? at(scene, 2) : INF} />
      ))}
      {bot.map((v, i) => (
        <Tok key={v} x={SX(ox, i)} y={BOTY} v={v} c="bot" r={44}
          start={i === 0 ? wd(scene, 1, 'one', 1) : wd(scene, 1, ['one', 'two', 'three', 'five', 'six'][i])} />
      ))}
      {/* L3: four takes one, two or three */}
      {[0, 1, 2].map((k) => (
        <Ln key={k} a={[SX(ox, 0), TOPY + 44]} b={[SX(ox, k), BOTY - 44]} color={GRN} start={line(k)} settle={45} end={L4} />
      ))}
      {[3, 4].map((k) => (
        <Label key={k} x={SX(ox, k)} y={BOTY + 50} size={72} color={RED} weight={900} start={wd(scene, 2, 'only') + 8 * (k - 3)} end={L4}>✗</Label>
      ))}
      <Chip x={mid} y={530} center start={wd(scene, 2, 'choices')} end={L5} color={GRN} soft size={56}>3 choices</Chip>
      {/* L4: seven to ten take the other four */}
      <Card x={SX(ox, 1) - 66} y={TOPY - 64} w={125 * 3 + 132} h={128} start={wd(scene, 3, 'beat')} end={INF} color={GRN} fill="transparent" />
      {[1, 2, 3, 4].map((i) => <Ln key={i} a={[SX(ox, i), TOPY + 44]} b={[SX(ox, i), BOTY - 44]} color={GRN} start={wd(scene, 3, 'everything')} w={6} />)}
      <EqSplit x={mid} y={630} center size={64} parts={[[T`4`, wd(scene, 3, 'four')], [T`\times 3`, wd(scene, 3, 'three')], [T`\times 2`, wd(scene, 3, 'two')], [T`\times 1`, wd(scene, 3, 'one')], [T`= 24`, wd(scene, 3, 'twenty-four')]]} />
      <ResultRow cx={mid} y={738} start={wd(scene, 4, 'three')} num={wd(scene, 4, 'seventy-two')} />
    </>
  );
};

const Team2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ox1 = OX1 * (1 - ease(f, 0, 22));
  const ox = 960;
  const mid = ox + 467;
  const L3 = at(scene, 2);
  const top = [5, 6, 8, 9, 10], bot = [1, 2, 3, 4, 7];
  const tw = ['five', 'six', 'eight', 'nine', 'ten'];
  const bw = ['one', 'two', 'three', 'four', 'seven'];
  const sevenAt = wd(scene, 1, 'tight');
  return (
    <>
      <Team1Static ox={ox1} />
      <Label x={ox1 + 467} y={150} size={48} color={C.ink} start={-20}>Team 1</Label>
      <ResultRow cx={ox1 + 467} y={738} start={-20} num={-20} />
      <Label x={mid} y={150} size={48} color={C.ink} start={wd(scene, 0, 'team')}>Team 2</Label>
      <Label x={ox + 60} y={TOPY - 24} center={false} size={48} color={GRN} start={wd(scene, 0, 'team')}>Top</Label>
      <Label x={ox + 60} y={BOTY - 24} center={false} size={48} color={VIO} start={wd(scene, 0, 'team')}>Bottom</Label>
      {top.map((v, i) => <Tok key={v} x={SX(ox, i)} y={TOPY} v={v} c="top" start={wd(scene, 0, tw[i])} />)}
      {bot.map((v, i) => <Tok key={v} x={SX(ox, i)} y={BOTY} v={v} c="bot" start={wd(scene, 0, bw[i], bw[i] === 'two' ? 1 : 0)} glow={i === 4 ? sevenAt : INF} />)}
      {[2, 3, 4].map((k) => (
        <Ln key={k} a={[SX(ox, 4), BOTY - 44]} b={[SX(ox, k), TOPY + 44]} color={VIO} start={wd(scene, 1, ['eight', 'nine', 'ten'][k - 2])} settle={45} end={L3} />
      ))}
      <Chip x={mid} y={530} center start={wd(scene, 1, 'ten', 0, 6)} end={L3} color={GRN} soft size={56}>3 choices</Chip>
      <EqSplit x={mid} y={630} center size={64} end={L3} parts={[[T`4 \times 3 \times 2 \times 1 =`, wd(scene, 1, 'one')], [T`24`, wd(scene, 1, 'twenty-four')]]} />
      <ResultRow cx={mid} y={738} start={wd(scene, 2, 'three')} num={wd(scene, 2, 'seventy-two')} />
    </>
  );
};

// ---------- solution 1: total ----------
const Total: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const end = lineEnd(scene, 1);
  return (
    <>
      <Chip x={960} y={230} center start={wd(scene, 0, 'each')} color={GRN} soft size={56}>1 pairing → 1 top team</Chip>
      <EqSplit x={960} y={380} center size={120} lastColor={OK} parts={[[T`72`, wd(scene, 0, 'seventy-two')], [T`+`, wd(scene, 0, 'plus')], [T`72`, wd(scene, 0, 'seventy-two', 1)], [T`= 144`, L2]]} />
      <ChoiceRow x={380} y={620} size={56} start={L2} greenAt={wd(scene, 1, 'a')} />
      <Confetti x={960} y={470} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const ox = OX1;
  const BY = 270, TY = 470, CY = 370;
  const trow = (y: number, vals: number[], starts: number[], x0 = 140, dx = 110) => (
    <>
      {vals.map((v, i) => <Tok key={i} x={x0 + dx * i} y={y} v={v} c="bot" start={starts[i]} end={L3} />)}
    </>
  );
  return (
    <>
      {/* L1 */}
      <EqSplit x={100} y={170} parts={[[BOT + T`=`, wd(scene, 0, 'bottom')], [T`55`, wd(scene, 0, 'fifty-five')], [T`-`, wd(scene, 0, 'minus')], [T`38`, wd(scene, 0, 'thirty-eight')]]} end={L3} />
      <EqSplit x={100} y={260} parts={[[BOT + T`=`, wd(scene, 0, 'seventeen', 0, -6)], [T`17`, wd(scene, 0, 'seventeen')]]} lastColor={GRN} end={L3} />
      {/* L2 */}
      {trow(420, [1, 2, 3, 4, 5], [wd(scene, 1, 'one'), wd(scene, 1, 'one', 0, 3), wd(scene, 1, 'one', 0, 6), wd(scene, 1, 'one', 0, 9), wd(scene, 1, 'five')])}
      <Label x={720} y={395} center={false} size={64} weight={900} color={C.ink} start={wd(scene, 1, 'fifteen')} end={L3}>= 15</Label>
      {trow(550, [1, 2, 3, 4, 7], [wd(scene, 1, 'seven'), wd(scene, 1, 'seven'), wd(scene, 1, 'seven'), wd(scene, 1, 'seven'), wd(scene, 1, 'seven')])}
      <Label x={720} y={525} center={false} size={64} weight={900} color={C.ink} start={wd(scene, 1, 'seven') + 10} end={L3}>= 17</Label>
      <Label x={950} y={525} center={false} size={56} weight={900} color={AMB} start={wd(scene, 1, 'seven')} end={L3}>5 → 7</Label>
      {trow(680, [1, 2, 3, 5, 6], [wd(scene, 1, 'six'), wd(scene, 1, 'six'), wd(scene, 1, 'six'), wd(scene, 1, 'six'), wd(scene, 1, 'six')])}
      <Label x={720} y={655} center={false} size={64} weight={900} color={C.ink} start={wd(scene, 1, 'six') + 10} end={L3}>= 17</Label>
      <Label x={950} y={655} center={false} size={56} weight={900} color={AMB} start={wd(scene, 1, 'six')} end={L3}>4 → 6</Label>
      <Chip x={1150} y={590} start={wd(scene, 1, 'same')} end={L3} color={GRN} soft size={56}>Same two teams!</Chip>
      {/* L3: first team, from the biggest bottom number */}
      <Win from={L3} to={L5}>
        <Label x={ox + 60} y={BY - 24} center={false} size={48} color={VIO} start={L3}>Bottom</Label>
        <Label x={ox + 60} y={TY - 24} center={false} size={48} color={GRN} start={L3}>Top</Label>
        {[5, 6, 8, 9, 10].map((v, i) => <Tok key={v} x={SX(ox, i)} y={TY} v={v} c="top" start={wd(scene, 2, 'pair')} />)}
        {[1, 2, 3, 4, 7].map((v, i) => (
          <Tok key={v} x={SX(ox, i)} y={BY} v={v} c="bot" start={wd(scene, 2, ['one', 'two', 'three', 'four', 'seven'][i])}
            glow={i === 4 ? wd(scene, 2, 'seven', 1) : wd(scene, 3, ['one', 'two', 'three', 'four'][i])} />
        ))}
        {[2, 3, 4].map((k) => (
          <Ln key={k} a={[SX(ox, 4), BY + 44]} b={[SX(ox, k), TY - 44]} color={VIO} start={wd(scene, 2, 'gets') + (k - 2) * 5} end={L4} />
        ))}
        <Count x={SX(ox, 4)} y={CY} v={3} start={wd(scene, 2, 'partners')} />
        {[3, 2, 1, 0].map((k, j) => (
          <Count key={k} x={SX(ox, k)} y={CY} v={4 - j} start={[wd(scene, 3, 'four', 1), wd(scene, 3, 'three', 1), wd(scene, 3, 'two', 1), wd(scene, 3, 'one', 1)][j]} />
        ))}
      </Win>
      <EqSplit x={960} y={595} center size={64} end={L6 + 400} parts={[[T`3`, L4], [T`\times 4`, wd(scene, 3, 'four', 1)], [T`\times 3`, wd(scene, 3, 'three', 1)], [T`\times 2`, wd(scene, 3, 'two', 1)], [T`\times 1`, wd(scene, 3, 'one', 1)], [T`= 72`, wd(scene, 3, 'seventy-two')]]} />
      {/* L5: second team */}
      <Win from={L5} to={L6}>
        <Label x={ox + 60} y={BY - 24} center={false} size={48} color={VIO} start={L5}>Bottom</Label>
        <Label x={ox + 60} y={TY - 24} center={false} size={48} color={GRN} start={L5}>Top</Label>
        {[4, 7, 8, 9, 10].map((v, i) => <Tok key={v} x={SX(ox, i)} y={TY} v={v} c="top" start={L5 + 6} />)}
        {[1, 2, 3, 5, 6].map((v, i) => (
          <Tok key={v} x={SX(ox, i)} y={BY} v={v} c="bot" start={wd(scene, 4, ['one', 'two', 'three', 'five', 'six'][i])} />
        ))}
        {[4, 3, 2, 1, 0].map((k, j) => (
          <Count key={k} x={SX(ox, k)} y={CY} v={[4, 3, 3, 2, 1][j]} start={[wd(scene, 4, 'four'), wd(scene, 4, 'three', 1), wd(scene, 4, 'three', 2), wd(scene, 4, 'two', 1), wd(scene, 4, 'one', 1)][j]} />
        ))}
      </Win>
      <EqSplit x={960} y={700} center size={64} end={L6 + 400} parts={[[T`4`, wd(scene, 4, 'four')], [T`\times 3`, wd(scene, 4, 'three', 1)], [T`\times 3`, wd(scene, 4, 'three', 2)], [T`\times 2`, wd(scene, 4, 'two', 1)], [T`\times 1`, wd(scene, 4, 'one', 1)], [T`= 72`, wd(scene, 4, 'seventy-two')]]} />
      {/* L6 */}
      <Card x={300} y={150} w={1320} h={330} start={L6} color={VIO} />
      <Label x={960} y={185} start={L6 + 10} size={60} weight={900}>Pick this one when</Label>
      <Label x={960} y={290} start={wd(scene, 5, 'small')} size={56} weight={900} color={VIO}>the small numbers are</Label>
      <Label x={960} y={365} start={wd(scene, 5, 'quicker')} size={56} weight={900} color={VIO}>quicker to list</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L4b = at(scene, 4), L4c = at(scene, 5), L5 = at(scene, 6);
  const redAt = { 1: wd(scene, 0, 'ninety-two'), 2: wd(scene, 1, 'sixteen'), 3: wd(scene, 3, 'forty'), 4: wd(scene, 6, 'eighty-eight') };
  const m = (s: string, c = MET) => <Tex tex={s} size={56} color={c} />;
  const rx = (i: number) => 210 + 130 * i;
  return (
    <>
      <ChoiceRow x={60} y={125} redAt={redAt} />
      <Card x={100} y={230} w={1700} h={600} start={0} />
      {/* B */}
      <EqSplit x={150} y={290} end={L2} size={96} parts={[[m(T`2 \times`), wd(scene, 0, 'one')], [<Tex key="4" tex="4" size={96} color={RED} />, wd(scene, 0, 'four')], [m(T`\times 24 =`), wd(scene, 0, 'four')], [<Tex key="192" tex="192" size={72} color={RED} />, wd(scene, 0, 'four', 0, 8)]]} />
      <Label x={150} y={460} center={false} size={56} color={C.ink} start={wd(scene, 0, 'four', 0, 4)} end={L2}>tight number: <span style={{ color: RED }}>4 partners</span></Label>
      <Chip x={150} y={560} start={wd(scene, 0, 'three')} end={L2} color={OK} soft size={56}>should be 3</Chip>
      {/* C */}
      <EqSplit x={150} y={290} end={L3} size={96} parts={[[T`3 \times`, wd(scene, 1, 'two')], [T`72`, wd(scene, 1, 'seventy-two')], [T`= 216`, wd(scene, 1, 'seventy-two', 0, 8)]]} />
      <Label x={150} y={460} center={false} size={64} color={RED} start={wd(scene, 1, 'teams')} end={L3}>3 teams?</Label>
      <Strike x={140} y={497} w={320} start={wd(scene, 1, 'seventy-two', 0, 8)} end={L3} />
      {/* same team counted twice */}
      {[6, 7, 8, 9, 10].map((v, i) => <Tok key={v} x={rx(i)} y={340} v={v} c="top" start={wd(scene, 2, 'drop')} end={L4} />)}
      {[5, 6, 8, 9, 10].map((v, i) => <Tok key={v} x={rx(i)} y={600} v={v} c="top" start={wd(scene, 2, 'two', 0, 6)} end={L4} />)}
      <Ln a={[rx(1), 384]} b={[rx(0) + 14, 554]} color={AMB} arrow start={wd(scene, 2, 'two')} end={L4} />
      <Ln a={[rx(0), 384]} b={[rx(0), 554]} color={VIO} arrow start={wd(scene, 2, 'one')} end={L4} />
      <Ln a={[rx(1), 384]} b={[rx(1), 554]} color={VIO} arrow start={wd(scene, 2, 'one', 0, 6)} end={L4} />
      <Label x={880} y={410} center={false} size={56} color={AMB} start={wd(scene, 2, 'two')} end={L4}>7 − 2</Label>
      <Label x={880} y={490} center={false} size={56} color={VIO} start={wd(scene, 2, 'one')} end={L4}>6 − 1, 7 − 1</Label>
      <Label x={880} y={590} center={false} size={56} color={OK} start={wd(scene, 2, 'same')} end={L4}>same team</Label>
      {f >= wd(scene, 2, 'twice') && f < L4 && (
        <div style={{ position: 'absolute', left: 1300, top: 330, opacity: ease(f, wd(scene, 2, 'twice'), 8), transform: 'rotate(-6deg)', border: `6px solid ${RED}`, color: RED, borderRadius: 18, padding: '6px 24px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>counted twice</div>
      )}
      <Label x={1300} y={470} center={false} size={56} color={RED} start={wd(scene, 2, 'three')} end={L4}>3 teams?</Label>
      {/* D */}
      <EqSplit x={150} y={290} end={L4b} size={96} parts={[[T`240 =`, wd(scene, 3, 'two')], [T`2 \times`, wd(scene, 3, 'each')], [T`\text{every way}`, wd(scene, 3, 'every')]]} />
      <EqSplit x={150} y={290} end={L4c} size={96} parts={[[T`5 \times`, wd(scene, 4, 'five')], [T`4 \times`, wd(scene, 4, 'four')], [T`3 \times`, wd(scene, 4, 'three')], [T`2 \times`, wd(scene, 4, 'two')], [T`1 =`, wd(scene, 4, 'one')], [T`120`, wd(scene, 4, 'hundred')]]} />
      <EqSplit x={150} y={430} end={L4c} size={96} parts={[[T`2 \times 120 = 240`, wd(scene, 4, 'hundred', 0, 10)]]} />
      <EqSplit x={150} y={290} end={L5} size={96} parts={[[T`2 \times 120 = 240`, L4c]]} />
      <Tok x={260} y={470} v={4} c="top" start={wd(scene, 5, 'sit')} end={L5} />
      <Tok x={260} y={620} v={6} c="bot" start={wd(scene, 5, 'sit')} end={L5} />
      <Label x={330} y={505} center={false} size={96} color={RED} weight={900} start={wd(scene, 5, 'bottom')} end={L5}>✗</Label>
      <Label x={470} y={525} center={false} size={56} color={C.ink} start={wd(scene, 5, 'bottom')} end={L5}>
        <span>6 − 4, not </span><span style={{ color: RED, textDecoration: 'line-through' }}>4 − 6</span>
      </Label>
      {/* E */}
      <EqSplit x={150} y={290} size={96} parts={[[T`2 \times`, wd(scene, 6, 'counting')], [T`144`, wd(scene, 6, 'pairing')], [T`= 288`, wd(scene, 6, 'twice')]]} />
      <Label x={150} y={460} center={false} size={56} color={RED} start={wd(scene, 6, 'twice')}>each pairing twice</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const st = Array.from({ length: 8 }, (_, k) => wd(scene, 0, 'one') + Math.round(k * 3.5));
  return (
    <>
      <NumRow n={8} x0={470} dx={140} y={540} r={50} starts={st} />
      {[0, 2, 4, 6].map((k, j) => (
        <Arc key={k} x1={470 + 140 * k} x2={470 + 140 * (k + 1)} y={490} h={105} start={wd(scene, 0, 'four') + j * 6} dash pill="?" color={VIO} />
      ))}
      <Chip x={960} y={250} center start={wd(scene, 0, 'four')} color={VIO} soft size={56}>4 pairs</Chip>
      <EqSplit x={960} y={680} center size={96} parts={[[W('gaps total ='), wd(scene, 1, 'add')], [<span key="n" style={{ color: OK }}>12</span>, wd(scene, 1, 'twelve')]]} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 130, width: 1260, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3 }}>
      The numbers 1, 2, 3, 4, 5, 6, 7, 8 are split into four pairs. In how many pairings do the four differences add up to 12?
    </div>
    <NumRow n={8} x0={150} dx={115} y={600} r={44} />
    {[0, 2, 4, 6].map((k) => <Arc key={k} x1={150 + 115 * k} x2={150 + 115 * (k + 1)} y={556} h={70} start={0} dash pill="?" color={VIO} />)}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const ox = 0;
  const topAt = wd(scene, 0, 'twenty-four');
  const wl = (i: number, ws: string[]) => ws.map((w) => wd(scene, i, w));
  return (
    <>
      {/* L1 */}
      <EqSplit x={100} y={250} end={L2} parts={[[TOP + T`+` + BOT + T`=`, wd(scene, 0, 'top')], [T`36`, wd(scene, 0, 'thirty-six')]]} />
      <EqSplit x={100} y={350} end={L2} parts={[[TOP + T`-` + BOT + T`=`, wd(scene, 0, 'top', 1)], [T`12`, wd(scene, 0, 'twelve')]]} />
      <Box cx={330} y={438} w={440} start={topAt} end={L2} />
      <EqSplit x={330} y={450} center size={72} end={L2} parts={[[TOP + T`= 24`, topAt]]} />
      <Box cx={1480} y={138} w={440} start={L2} />
      <EqSplit x={1480} y={150} center size={72} parts={[[TOP + T`= 24`, L2]]} />
      {/* L2: swaps */}
      <Win from={L2} to={L3}>
        <Label x={60} y={TOPY - 24} center={false} size={48} color={GRN} start={L2}>Top</Label>
        {[5, 6, 7, 8].map((v, i) => <Tok key={v} x={SX(ox, i)} y={TOPY} v={v} c="top" start={[0, 5, 10, 16][i] + scene.lines[1].from} />)}
        <Label x={880} y={TOPY - 18} center={false} size={64} weight={900} start={wd(scene, 1, 'twenty-six')}>= 26</Label>
        {[3, 6, 7, 8].map((v, i) => <Tok key={v} x={SX(ox, i)} y={450} v={v} c="top" start={wd(scene, 1, 'three')} />)}
        <Label x={880} y={430} center={false} size={56} weight={900} color={AMB} start={wd(scene, 1, 'trade')}>5 → 3</Label>
        {[4, 5, 7, 8].map((v, i) => <Tok key={v} x={SX(ox, i)} y={600} v={v} c="top" start={wd(scene, 1, 'four')} />)}
        <Label x={880} y={580} center={false} size={56} weight={900} color={AMB} start={wd(scene, 1, 'or')}>6 → 4</Label>
      </Win>
      {/* L3: team 3, 6, 7, 8 */}
      <Win from={L3} to={L4}>
        <Label x={60} y={TOPY - 24} center={false} size={48} color={GRN} start={L3}>Top</Label>
        <Label x={60} y={470 - 24} center={false} size={48} color={VIO} start={wd(scene, 2, 'three', 1)}>Bottom</Label>
        {[3, 6, 7, 8].map((v, i) => <Tok key={v} x={SX(ox, i)} y={TOPY} v={v} c="top" start={wl(2, ['three', 'six', 'seven', 'eight'])[i]} />)}
        {[1, 2, 4, 5].map((v, i) => <Tok key={v} x={SX(ox, i)} y={470} v={v} c="bot" start={wd(scene, 2, 'three', 1)} />)}
        <Ln a={[SX(ox, 0), TOPY + 44]} b={[SX(ox, 0), 426]} color={GRN} start={wd(scene, 2, 'one')} />
        <Ln a={[SX(ox, 0), TOPY + 44]} b={[SX(ox, 1), 426]} color={GRN} start={wd(scene, 2, 'two')} />
        <Count x={600} y={385} v={2} start={wd(scene, 2, 'two')} />
      </Win>
      <EqSplit x={1000} y={290} end={L4} parts={[[T`3 \times 2 \times 1 =`, wd(scene, 2, 'then')], [T`6`, wd(scene, 2, 'six', 1)]]} />
      <EqSplit x={1000} y={420} lastColor={OK} parts={[[T`2 \times 6 =`, wd(scene, 2, 'twelve', 0, -18)], [T`12`, wd(scene, 2, 'twelve')]]} />
      {/* L4: team 4, 5, 7, 8 */}
      <Win from={L4}>
        <Label x={60} y={TOPY - 24} center={false} size={48} color={GRN} start={L4}>Top</Label>
        <Label x={60} y={470 - 24} center={false} size={48} color={VIO} start={wd(scene, 3, 'six')}>Bottom</Label>
        {[4, 5, 7, 8].map((v, i) => <Tok key={v} x={SX(ox, i)} y={TOPY} v={v} c="top" start={wl(3, ['four', 'five', 'seven', 'eight'])[i]} />)}
        {[1, 2, 3, 6].map((v, i) => <Tok key={v} x={SX(ox, i)} y={470} v={v} c="bot" start={wd(scene, 3, 'six')} glow={i === 3 ? wd(scene, 3, 'six') : INF} />)}
        <Ln a={[SX(ox, 3), 426]} b={[SX(ox, 2), TOPY + 44]} color={VIO} start={wd(scene, 3, 'seven', 1)} />
        <Ln a={[SX(ox, 3), 426]} b={[SX(ox, 3), TOPY + 44]} color={VIO} start={wd(scene, 3, 'eight', 1)} />
        <Count x={SX(ox, 3) + 150} y={385} v={2} start={wd(scene, 3, 'eight', 1)} />
      </Win>
      <EqSplit x={1000} y={550} lastColor={OK} parts={[[T`2 \times 6 =`, wd(scene, 3, 'then')], [T`12`, wd(scene, 3, 'twelve')]]} />
      {/* L5-L6 */}
      <EqSplit x={100} y={670} size={104} lastColor={OK} parts={[[T`12`, wd(scene, 4, 'twelve')], [T`+`, wd(scene, 4, 'plus')], [T`12`, wd(scene, 4, 'twelve', 1)], [T`= 24`, L6]]} />
      <Confetti x={1550} y={700} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <EqSplit x={960} y={300} center size={72} parts={[[T`\text{gaps total} =`, wd(scene, 0, 'gaps')], [TOP + T`-` + BOT, wd(scene, 0, 'top')]]} />
    <Chip x={960} y={500} center start={wd(scene, 0, 'match')} color={GRN} soft size={60}>Count matches: tightest number first</Chip>
    <SignOff start={at(scene, 1, 0.1)} text="Write 1 to 10 on scraps, and build your own top team!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-teams': Teams,
  'sol1-sets': Sets,
  'sol1-team1': Team1,
  'sol1-team2': Team2,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the token row with five "?" arcs and a "= 21" badge. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Hit It', <span key="u" style={{ color: RED }}>Exactly?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <svg width={660} height={560} style={{ position: 'absolute', left: 0, top: 0 }}>
        {[0, 2, 4, 6, 8].map((k) => {
          const x1 = 36 + 66 * k, x2 = 36 + 66 * (k + 1);
          return <path key={k} d={`M ${x1} 330 Q ${(x1 + x2) / 2} 130 ${x2} 330`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeDasharray="16 12" />;
        })}
      </svg>
      {[0, 2, 4, 6, 8].map((k) => (
        <div key={k} style={{ position: 'absolute', left: 36 + 66 * k + 33 - 26, top: 190 - 26, width: 52, height: 52, borderRadius: 26, background: '#fff', border: `6px solid ${VIO}`, color: VIO, fontSize: 36, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>?</div>
      ))}
      {Array.from({ length: 10 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: 36 + 66 * k - 32, top: 330, width: 64, height: 64, borderRadius: 32, boxSizing: 'border-box', background: '#fff', border: '5px solid #cfd4e2', color: C.ink, fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{k + 1}</div>
      ))}
      <div style={{ position: 'absolute', left: 330, top: 440, transform: 'translateX(-50%) rotate(-4deg)', background: AMB, color: '#fff', borderRadius: 999, padding: '4px 48px', fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>= 21</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
