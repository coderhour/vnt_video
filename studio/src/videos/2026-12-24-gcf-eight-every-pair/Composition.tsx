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

export const SLUG = '2026-12-24-gcf-eight-every-pair';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const BLU = C.blue;
const MET = '#8d9ab3';
/** Tile colour of each prime (never green = GCD, violet = letters, red = wrong). */
const PC: Record<number, string> = { 2: C.amber, 3: BLU, 5: '#d6539c', 7: '#4b5a7a' };

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
/** Hyphenated words ("forty-nine") count as two tokens on the same frame. */
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([t, f]) => t.split('-').filter(Boolean).map((p) => [p, f] as [string, number]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). */
const w = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a result shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** Text that is invisible (but keeps its width) until `at`. */
const Late: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, a, 6) }}>{children}</span>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A table cell / small text: fades in at `start`, optional strike at `strike`, colour change at `colorAt`, dim at `dim`. */
const Cell: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; color2?: string; colorAt?: number; size?: number; strike?: number; dim?: number; dashed?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color = C.ink, color2, colorAt = INF, size = 52, strike, dim = INF, dashed = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 8);
  const sp = strike === undefined ? 0 : ease(f, strike, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, lineHeight: 1.2, color: f >= colorAt && color2 ? color2 : color,
      opacity: p * (1 - 0.6 * ease(f, dim, 10)) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - p) * 12}px)` }}>
      <span style={{ position: 'relative', display: 'inline-block', borderBottom: dashed ? `4px dashed ${color}` : undefined }}>
        {children}
        {strike !== undefined && <span style={{ position: 'absolute', left: -6, top: '54%', height: 8, width: `calc(${sp * 100}% + 12px)`, borderRadius: 4, background: RED }} />}
      </span>
    </div>
  );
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A solid square block (GCD, partner letter, prime) at an exact place. */
const Block: React.FC<{ x: number; y: number; start?: number; end?: number; color: string; wd?: number; h?: number; italic?: boolean; ghost?: boolean; children?: React.ReactNode }> = ({
  x, y, start = -999, end = INF, color, wd = 110, h = 110, italic = false, ghost = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: wd, height: h, boxSizing: 'border-box', borderRadius: 20, background: ghost ? 'transparent' : color, border: ghost ? '5px dashed #cfd4e2' : 'none', color: '#fff', fontSize: h * 0.62, fontWeight: 900, fontStyle: italic ? 'italic' : 'normal', lineHeight: 1, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${0.8 + 0.2 * pop(f, start)})`, boxShadow: ghost ? 'none' : '0 4px 10px rgba(30,40,80,0.16)' }}>{children}</div>
  );
};
/** Position on a path of [frame, x, y] stops; each move takes `dur` frames from its frame. */
const path = (f: number, pts: [number, number, number][], dur = 18): { x: number; y: number } => {
  let [, x, y] = pts[0];
  for (const [t, nx, ny] of pts.slice(1)) {
    const p = ease(f, t, dur);
    x += (nx - x) * p;
    y += (ny - y) * p;
  }
  return { x, y };
};
const Tray: React.FC<{ x: number; y: number; wd: number; h?: number; name: string; start?: number }> = ({ x, y, wd, h = 150, name, start = -999 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: wd, height: h, boxSizing: 'border-box', borderRadius: 26, background: C.violetSoft, border: `6px solid ${VIO}`, display: 'flex', alignItems: 'center', paddingLeft: 30, fontSize: 84, fontWeight: 900, fontStyle: 'italic', color: VIO, lineHeight: 1, opacity: ease(f, start, 10) }}>{name}</div>
  );
};

// ---------- the two clues and the blank pairs ----------
/** Sharing = two overlapping circles; meeting = two hop trails that land on the same spot. */
const Icon: React.FC<{ kind: 'share' | 'meet'; size: number }> = ({ kind, size }) => (
  <svg width={size * 1.5} height={size} viewBox="0 0 150 100" style={{ flexShrink: 0 }}>
    {kind === 'share' ? (
      <>
        <path d="M75 21.5 A38 38 0 0 1 75 78.5 A38 38 0 0 1 75 21.5 Z" fill={GRN} />
        <circle cx={50} cy={50} r={38} fill="none" stroke={GRN} strokeWidth={6} />
        <circle cx={100} cy={50} r={38} fill="none" stroke={GRN} strokeWidth={6} />
      </>
    ) : (
      <>
        <path d="M10 50 Q30 6 50 50 Q70 6 90 50 Q110 6 130 50" fill="none" stroke={BLU} strokeWidth={6} strokeLinejoin="round" />
        <path d="M10 50 Q40 110 70 50 Q100 110 130 50" fill="none" stroke={C.amber} strokeWidth={6} strokeLinejoin="round" />
        <circle cx={130} cy={50} r={13} fill={BLU} />
      </>
    )}
  </svg>
);
const Clue: React.FC<{ x: number; y: number; wd: number; h: number; kind: 'share' | 'meet'; size: number; start?: number; row?: boolean; children: React.ReactNode }> = ({ x, y, wd, h, kind, size, start = -999, row = false, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: wd, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${kind === 'share' ? GRN : BLU}`, borderRadius: 30, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', display: 'flex', flexDirection: row ? 'row' : 'column', alignItems: 'center', justifyContent: 'center', gap: row ? 22 : 18, fontSize: size, fontWeight: 900, lineHeight: 1.1, whiteSpace: 'nowrap', color: kind === 'share' ? GRN : BLU, ...fadeUp(f, start, 10) }}>
      <Icon kind={kind} size={row ? size * 1.1 : h * 0.45} />
      <div>{children}</div>
    </div>
  );
};
/** A row of blank number pairs that runs off both edges (so it can't be counted). */
const BlankPairs: React.FC<{ y: number; x0: number; n: number; size?: number; start?: number }> = ({ y, x0, n, size = 110, start = -999 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x0, top: y, display: 'flex', gap: size * 0.7, opacity: ease(f, start, 12) }}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ display: 'flex', gap: size * 0.14 }}>
          {[0, 1].map((j) => <div key={j} style={{ width: size, height: size, boxSizing: 'border-box', borderRadius: 20, background: '#e8eaf1', border: '5px solid #cfd4e2', flexShrink: 0 }} />)}
        </div>
      ))}
    </div>
  );
};

// ---------- question card and the choice row ----------
const QCard: React.FC<{ y?: number; wd: number; sz: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ y = 135, wd, sz, m1 = INF, m2 = INF, m3 = INF, start = -999 }) => {
  const f = useCurrentFrame();
  const nw = (c: React.ReactNode) => <span style={{ whiteSpace: 'nowrap' }}>{c}</span>;
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: wd, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      How many pairs of positive integers {nw(<>(<V>a</V>, <V>b</V>)</>)} with <Mark on={m1}>{nw(<><V>a</V> &lt; <V>b</V></>)}</Mark> have <Mark on={m2}>{nw('greatest common divisor 8')}</Mark> and <Mark on={m3}>{nw('least common multiple 240')}</Mark>?
    </div>
  );
};
const CH = ['2', '3', '4', '6', '8'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; reds?: Record<number, number>; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, reds = {}, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const red = reds[i] !== undefined && f >= reds[i];
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : red ? RED : C.card, color: green || red ? '#fff' : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, display: 'flex', gap: 12, alignItems: 'baseline' }}>
            <span style={{ fontSize: 48, color: green || red ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const PAIRS: [number, number][] = [[8, 240], [16, 120], [24, 80], [40, 48]];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <BlankPairs y={150} x0={-90} n={7} start={w(scene, 0, 'how many pairs')} />
    <BlankPairs y={690} x0={-230} n={7} start={w(scene, 0, 'how many pairs', 0, 5)} />
    <Clue x={370} y={300} wd={560} h={350} kind="share" size={96}><Late at={w(scene, 0, 'sharing')}>Sharing</Late></Clue>
    <Clue x={990} y={300} wd={560} h={350} kind="meet" size={96} start={w(scene, 0, 'one', 0, 0, 1)}><Late at={w(scene, 0, 'meeting')}>Meeting</Late></Clue>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = w(scene, 2, 'greatest'), l = w(scene, 2, 'least');
  return (
    <>
      <QCard y={140} wd={1800} sz={56} start={6} m1={w(scene, 1, 'a less than b')} m2={g} m3={l} />
      <ChoiceRow x={60} y={365} size={64} pulses={['two', 'three', 'four', 'six', 'eight'].map((p) => w(scene, 3, p))} start={6} />
      <Clue x={60} y={540} wd={760} h={210} kind="share" size={92} start={6} row>{f < g ? 'Sharing' : 'GCD 8'}</Clue>
      <Clue x={880} y={540} wd={760} h={210} kind="meet" size={92} start={6} row>{f < l ? 'Meeting' : 'LCM 240'}</Clue>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (p: string, sk = 0, off = 0, nth = 0) => w(scene, 2, p, sk, off, nth);
  return (
    <>
      <QCard wd={1800} sz={48} />
      <ChoiceRow x={60} y={325} size={52} />
      <Clue x={1010} y={322} wd={390} h={98} kind="share" size={56} row>GCD 8</Clue>
      <Clue x={1420} y={322} wd={440} h={98} kind="meet" size={56} row>LCM 240</Clue>
      <Chip x={60} y={455} start={w(scene, 0, 'greatest')} color={GRN} soft><span>GCD = biggest number that goes into both <V>a</V> and <V>b</V></span></Chip>
      <Chip x={60} y={555} start={w(scene, 1, 'least')} color={BLU} soft><span>LCM = smallest positive number both <V>a</V> and <V>b</V> go into</span></Chip>
      <Block x={60} y={690} start={L('sixteen')} color={VIO} wd={140}>16</Block>
      <Block x={220} y={690} start={L('twenty four')} color={VIO} wd={140}>24</Block>
      <Cell x={420} y={706} start={L('divisor')} color={GRN} size={64}>GCD <Late at={L('eight')}>8 ✓</Late></Cell>
      <Cell x={780} y={706} start={L('meet')} color={BLU} size={64}>LCM <Late at={L('forty eight')}>48</Late></Cell>
      <Cell x={1080} y={706} start={L('not', 0, -4)} color={RED} size={64}>✗ not 240</Cell>
    </>
  );
};

// ---------- try1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={150} wd={1240} sz={50} />
    <ChoiceRow x={60} y={440} size={56} />
    <Clue x={60} y={610} wd={560} h={180} kind="share" size={76} row>GCD 8</Clue>
    <Clue x={680} y={610} wd={620} h={180} kind="meet" size={76} row>LCM 240</Clue>
    <Countdown scene={scene} seconds={5} x={1600} y={500} tick={TICK} />
  </>
);

// ---------- solution 1: factor times partner ----------
const BX = [250, 420, 590]; // block slots of a number row
const Times: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end }) => <Label x={x} y={y} start={start} end={end} size={60}>×</Label>;
/** a = [8] × [x]; while `three`..`back` a red 3 sits in the partner and merges with the 8 into 24. */
const NumRow: React.FC<{ y: number; name: string; partner: string; s: [number, number, number]; three?: number; merge?: number; back?: number }> = ({ y, name, partner, s, three = INF, merge = INF, back = INF }) => {
  const mid = y + 19;
  return (
    <>
      <Cell x={100} y={y + 8} start={s[0]} size={76}><V>{name}</V> =</Cell>
      <Block x={BX[0]} y={y} start={s[1]} end={merge} color={GRN}>8</Block>
      <Times x={BX[0] + 140} y={mid} start={s[1]} end={merge} />
      <Block x={BX[1]} y={y} start={s[1]} end={s[2] + 8} color={VIO} ghost />
      <Block x={BX[1]} y={y} start={s[2]} end={three} color={VIO} italic>{partner}</Block>
      <Block x={BX[1]} y={y} start={three} end={merge} color={RED}>3</Block>
      <Times x={BX[1] + 140} y={mid} start={three} end={back} />
      <Block x={BX[2]} y={y} start={three} end={back} color={VIO}>…</Block>
      <Block x={BX[0]} y={y} start={merge} end={back} color={RED} wd={280}>24</Block>
      <Block x={BX[0]} y={y} start={back} color={GRN}>8</Block>
      <Times x={BX[0] + 140} y={mid} start={back} />
      <Block x={BX[1]} y={y} start={back} color={VIO} italic>{partner}</Block>
    </>
  );
};
const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p: string, sk = 0, off = 0, nth = 0) => w(scene, i, p, sk, off, nth);
  const three = L(2, 'three'), merge = L(2, 'twenty four'), back = L(3, 'it');
  const [ya, yb, yl] = [140, 272, 440];
  // x and y go right first, then down, so they never cross another tile; the 8 passes BEHIND the y tile (drawn first)
  const fly = (row: number, to: number, t: number) => path(f, [[0, BX[1], row], [t, to, row], [t + 14, to, yl]], 14);
  const t8 = L(3, 'eight'), tx = L(3, 'x'), ty = L(3, 'y');
  const p8 = path(f, [[0, BX[0], yb], [t8, 480, yb], [t8 + 12, 480, yl]], 14), px = fly(ya, 650, tx), py = fly(yb, 820, ty);
  return (
    <>
      <Block {...p8} start={t8} color={GRN}>8</Block>
      <NumRow y={ya} name="a" partner="x" s={[0, L(0, 'eight'), L(0, 'x')]} three={three} merge={merge} back={back} />
      <NumRow y={yb} name="b" partner="y" s={[0, L(0, 'both'), L(0, 'y')]} three={three + 6} merge={merge + 6} back={back} />
      <Chip x={780} y={160} start={L(1, 'x')} color={VIO} soft><span><V>x</V> and <V>y</V> share no factor bigger than 1</span></Chip>
      <Chip x={780} y={285} start={L(2, 'would')} end={back} color={RED} soft><span>24 goes into <V>a</V> and <V>b</V></span></Chip>
      <Label x={1345} y={287} start={L(2, 'too')} end={back} center={false} size={52} color={RED} weight={900}>too big! ✗</Label>
      <Label x={100} y={yl + 20} start={L(3, 'least')} center={false} size={60} color={BLU}>LCM needs</Label>
      <Block {...px} start={tx} color={VIO} italic>x</Block>
      <Block {...py} start={ty} color={VIO} italic>y</Block>
      <EqSplit x={100} y={590} size={76} parts={[[T`\textcolor{#3c83f6}{\mathrm{LCM}} =`, L(4, "that's")], [gc(8), L(4, 'eight')], [T`{}\times ${vc('x')}`, L(4, 'times x')], [T`{}\times ${vc('y')}`, L(4, 'times y')]]} />
      <EqSplit x={100} y={710} size={76} parts={[[gc(8), L(5, 'eight')], [T`{}\times ${vc('xy')}`, L(5, 'times x')], [T`=`, L(5, 'equals')], [T`240`, L(5, 'two hundred forty')]]} />
      <Chip x={760} y={715} start={L(5, 'divide')} color={GRN} soft size={52}>÷ 8</Chip>
      <EqSplit x={990} y={710} size={76} parts={[[vc('xy'), L(5, 'x times y')], [T`=`, L(5, 'is thirty')], [T`30`, L(5, 'thirty')]]} />
    </>
  );
};

const SPLITS: [number, number][] = [[1, 30], [2, 15], [3, 10], [5, 6]];
const PairList: SceneComponent = ({ scene }) => {
  const L = (i: number, p: string, sk = 0, off = 0, nth = 0) => w(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 5);
  const y = (i: number) => 260 + i * 92;
  const s1 = [L(0, 'one'), L(0, 'two'), L(0, 'three'), L(0, 'five')];
  const s2 = [L(0, 'thirty', 0, 0, 1), L(0, 'fifteen'), L(0, 'ten'), L(0, 'six')];
  const pa = [L(3, 'eight', 0, 0, 1), L(3, 'sixteen'), L(4, 'twenty four'), L(4, 'forty')];
  const pb = [L(3, 'two hundred forty'), L(3, 'one hundred twenty'), L(4, 'eighty'), L(4, 'forty eight')];
  const four = at(scene, 5);
  return (
    <>
      <Confetti x={1200} y={560} start={end} seed={5} />
      <EqSplit x={100} y={135} size={76} parts={[[T`${vc('xy')} = 30`, -99]]} />
      <Cell x={470} y={150} start={L(3, 'times eight')} color={GRN} size={56}>times 8: (<V>a</V>, <V>b</V>)</Cell>
      {SPLITS.map(([p, q], i) => <Cell key={i} x={100} y={y(i)} start={s1[i]} size={60}>{p} <Late at={s2[i]}>× {q}</Late></Cell>)}
      <Cell x={100} y={y(4)} start={L(1, 'six')} end={at(scene, 3)} color={MET} size={60}>6 × 5</Cell>
      <Cell x={330} y={y(4) + 5} start={L(1, 'flip')} end={at(scene, 3)} color={MET} size={52}>just a flip</Cell>
      <Chip x={650} y={y(4)} start={L(1, 'done')} end={at(scene, 3)} color={GRN} soft>list done ✓</Chip>
      {PAIRS.map(([a, b], i) => <Cell key={i} x={470} y={y(i)} start={pa[i]} size={60} color={GRN}>({a}<Late at={pb[i]}>, {b})</Late></Cell>)}
      <Cell x={1000} y={160} start={L(2, 'thirty')} size={68}>30 =</Cell>
      {[2, 3, 5].map((p, i) => <Block key={p} x={1190 + i * 170} y={150} start={L(2, ['two', 'three', 'five'][i])} color={PC[p]}>{p}</Block>)}
      {[0, 1].map((i) => <Times key={i} x={1330 + i * 170} y={168} start={L(2, 'times', 0, 0, i)} />)}
      <Cell x={1190} y={275} start={L(2, 'each prime')} color={MET} size={52}>each prime just once</Cell>
      <Chip x={1000} y={365} start={L(2, 'never share')} color={VIO} soft><span><V>x</V> and <V>y</V> never share a prime</span></Chip>
      <Chip x={1030} y={510} start={four} color={OK} size={110}>4 pairs</Chip>
      <Win from={four}><ChoiceRow x={100} y={710} size={60} greenAt={L(5, 'choice c', 1)} /></Win>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: deal the primes onto two trays ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p: string, sk = 0, off = 0, nth = 0) => w(scene, i, p, sk, off, nth);
  const HX = [270, 460, 650], HY = 140, TY = 325, X = 100, Y = 760, WD = 600;
  const sw = L(3, 'swap'), l2 = at(scene, 2);
  // 2: to x, over to y, back to x for the full deal, then the swap; 3 (down, right) and 5 (right, down): to y clear of the other tiles, then the swap
  const pos = [
    path(f, [[0, HX[0], HY], [L(1, 'x'), X + 130, TY + 20], [L(1, 'y'), Y + 130, TY + 20], [l2 - 14, X + 130, TY + 20], [sw, Y + 130, TY + 20]]),
    path(f, [[0, HX[1], HY], [L(2, 'three'), HX[1], TY + 20], [L(2, 'three') + 16, Y + 130, TY + 20], [sw, X + 130, TY + 20]]),
    path(f, [[0, HX[2], HY], [L(2, 'five'), Y + 260, HY], [L(2, 'five') + 14, Y + 260, TY + 20], [sw, X + 260, TY + 20]]),
  ];
  const ways = [L(1, 'two ways'), L(2, 'two ways'), L(2, 'five', 0, 12)];
  const m = [L(2, 'two times'), L(2, 'two times', 0, 0, 1), L(2, 'two is')];
  const same = L(3, 'same');
  const d1 = L(3, 'but'), d2 = sw + 20;
  return (
    <>
      <Cell x={100} y={152} start={L(0, 'primes')} size={68}>30 =</Cell>
      {[2, 3, 5].map((p, i) => (
        <div key={p}>
          <Block x={HX[i]} y={HY} start={L(0, ['two', 'three', 'five'][i])} color={PC[p]} ghost />
          <Label x={HX[i] + 55} y={254} start={ways[i]} size={48} color={C.ink}>2 ways</Label>
          {i > 0 && <Times x={HX[i] - 40} y={HY + 19} start={L(0, ['two', 'three', 'five'][i])} />}
        </div>
      ))}
      <Tray x={X} y={TY} wd={WD} name="x" start={L(0, 'deal')} />
      <Tray x={Y} y={TY} wd={WD} name="y" start={L(0, 'deal')} />
      {[2, 3, 5].map((p, i) => <Block key={p} {...pos[i]} start={L(0, ['two', 'three', 'five'][i])} color={PC[p]}>{p}</Block>)}
      <EqSplit x={950} y={148} size={76} parts={[[T`2`, m[0]], [T`{}\times 2`, m[1]], [T`{}\times 2`, m[2]], [T`=`, L(2, 'is eight')], [T`8`, L(2, 'eight')], [W('deals'), L(2, 'deals')]]} />
      <Cell x={100} y={510} start={d1} size={60}><V>x</V> = 2, <V>y</V> = 15</Cell>
      <Cell x={530} y={510} start={same} size={60} color={GRN}>→ 16 and 120</Cell>
      <Cell x={100} y={600} start={d2} size={60}><V>x</V> = 15, <V>y</V> = 2</Cell>
      <Cell x={530} y={600} start={same + 6} size={60} color={GRN}>→ 120 and 16</Cell>
      <Chip x={1020} y={548} start={L(3, 'every pair')} color={VIO} soft size={52}>every pair dealt twice</Chip>
      <EqSplit x={100} y={715} size={84} parts={[[T`8`, L(4, 'eight')], [T`{}\div 2`, L(4, 'half')], [T`=`, L(4, "it's")], [T`\textcolor{#21c45d}{4}`, L(4, 'four')], [W('pairs'), L(4, 'pairs')]]} />
      <Chip x={800} y={722} start={L(5, 'when')} color={GRN} size={52}>Best when there are lots of primes</Chip>
    </>
  );
};

// ---------- traps ----------
const FAC = [1, 2, 3, 5, 6, 10, 15, 30];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p: string, sk = 0, off = 0, nth = 0) => w(scene, i, p, sk, off, nth);
  const l = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const fx = (i: number) => 170 + i * 215;
  const arc = L(4, 'four splits', 0, -14);
  const lim = [L(3, 'eight'), L(3, 'sixteen')];
  return (
    <>
      <ChoiceRow x={60} y={140} size={56} greenAt={-99} reds={{ 4: L(0, 'e'), 1: L(1, 'b'), 0: L(2, 'a'), 3: L(4, 'd') }} />
      {/* E: both orders */}
      <Win to={l[1]}>
        <Chip x={60} y={290} start={L(0, 'both')} color={RED} soft size={52}>counts both orders</Chip>
        {PAIRS.map(([a, b], i) => (
          <div key={i}>
            <Cell x={100 + i * 430} y={430} start={L(0, 'each pair')} size={68} color={GRN}>({a}, {b})</Cell>
            <Cell x={100 + i * 430} y={560} start={L(0, 'orders')} strike={L(0, 'one')} size={68} color={RED}>({b}, {a})</Cell>
          </div>
        ))}
        <Chip x={60} y={710} start={L(0, 'a is less')} color={GRN} soft size={56}><span><V>a</V> &lt; <V>b</V></span><Late at={L(0, 'one')}>: one order</Late></Chip>
      </Win>
      {/* B: primes, not pairs */}
      <Win from={l[1]} to={l[2]}>
        <Chip x={60} y={290} start={L(1, 'counts')} color={RED} soft size={52}>counts primes</Chip>
        <Cell x={100} y={450} start={L(1, 'thirty')} size={84}>30 =</Cell>
        {[2, 3, 5].map((p, i) => <Block key={p} x={340 + i * 210} y={430} wd={140} h={140} start={L(1, ['two', 'three', 'five'][i], 0, 0, i === 1 ? 1 : 0)} color={PC[p]}>{p}</Block>)}
        {[0, 1].map((i) => <Label key={i} x={515 + i * 210} y={455} start={L(1, ['three', 'five'][i], 0, 0, i ? 0 : 1)} size={70}>×</Label>)}
        <Cell x={100} y={680} start={L(1, 'we want')} size={64} color={GRN}>We want pairs, <Late at={L(1, 'not')}><span style={{ color: RED }}>not primes</span></Late></Cell>
      </Win>
      {/* A: no two-digit limit */}
      <Win from={l[2]} to={l[4]}>
        <Cell x={100} y={300} start={L(2, 'only')} strike={L(2, 'no such')} color={RED} size={68}>two-digit numbers only</Cell>
        <Cell x={940} y={300} start={L(2, 'limit')} size={68} color={GRN}>no such limit</Cell>
        {PAIRS.slice(2).map(([a, b], i) => <Cell key={a} x={100 + i * 430} y={450} start={L(2, 'two')} size={76}>({a}, {b})</Cell>)}
        {PAIRS.slice(0, 2).map(([a, b], i) => <Cell key={a} x={100 + i * 430} y={600} start={lim[i]} size={76} color={GRN}>({a}, {b}) ✓</Cell>)}
      </Win>
      {/* D: eight factors, four splits */}
      <Win from={l[4]}>
        <Chip x={1100} y={262} start={L(4, 'too many')} color={RED} soft size={52}>6 is too many</Chip>
        <Cell x={100} y={270} start={L(4, 'thirty')} size={64}>30: <Late at={L(4, 'eight factors')}>8 factors</Late></Cell>
        <Cell x={620} y={270} start={L(4, 'four splits')} size={64} color={GRN}>→ 4 splits</Cell>
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
          {[0, 1, 2, 3].map((i) => {
            const x1 = fx(i) + 55, x2 = fx(7 - i) + 55, d = 350 - i * 85;
            return <path key={i} d={`M${x1} 500 C${x1} ${500 + d} ${x2} ${500 + d} ${x2} 500`} fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, arc + i * 5, 14)} opacity={f >= arc + i * 5 ? 1 : 0} />;
          })}
        </svg>
        {FAC.map((n, i) => <Block key={n} x={fx(i)} y={385} start={L(4, 'eight', 0, i * 3)} color={VIO}>{n}</Block>)}
      </Win>
    </>
  );
};

// ---------- variant: GCD 2, LCM 420 ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, p: string) => w(scene, i, p);
  return (
    <>
      <Clue x={290} y={190} wd={640} h={340} kind="share" size={110} start={L(0, 'greatest')}>GCD <Late at={L(0, 'two')}>2</Late></Clue>
      <Clue x={990} y={190} wd={640} h={340} kind="meet" size={110} start={L(0, 'least')}>LCM <Late at={L(0, 'four hundred twenty')}>420</Late></Clue>
      <Label x={960} y={600} start={L(1, 'how')} size={84} weight={900}>How many pairs<Late at={L(1, 'smaller')}>, <V>a</V> &lt; <V>b</V>?</Late></Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Clue x={60} y={190} wd={590} h={300} kind="share" size={100}>GCD 2</Clue>
    <Clue x={710} y={190} wd={590} h={300} kind="meet" size={100}>LCM 420</Clue>
    <Label x={680} y={580} start={-99} size={80} weight={900}>How many pairs, <V>a</V> &lt; <V>b</V>?</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={500} tick={TICK} />
  </>
);

const VPAIRS: [number, number][] = [[2, 420], [4, 210], [6, 140], [10, 84], [12, 70], [14, 60], [20, 42], [28, 30]];
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, p: string, sk = 0, off = 0, nth = 0) => w(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 4);
  const eight = L(4, 'eight');
  const px = (i: number) => 330 + i * 190;
  const PN = ['two', 'three', 'five', 'seven'];
  return (
    <>
      <Confetti x={1570} y={310} start={end} seed={7} />
      <EqSplit x={100} y={135} size={72} parts={[[T`420`, L(0, 'four hundred twenty')], [T`{}\div ${gc(2)}`, L(0, 'divided by two', 2)], [T`=`, L(0, 'is two')], [T`210`, L(0, 'two hundred ten')]]} />
      <EqSplit x={900} y={135} size={72} parts={[[vc('xy'), L(0, 'x times y')], [T`=`, L(0, 'is two', 0, 0, 1)], [T`210`, L(0, 'two hundred ten', 0, 0, 1)]]} />
      <Cell x={100} y={258} start={L(1, "that's")} size={68}>210 =</Cell>
      {[2, 3, 5, 7].map((p, i) => (
        <div key={p}>
          <Block x={px(i)} y={245} start={L(1, PN[i])} color={PC[p]}>{p}</Block>
          <Label x={px(i) + 55} y={362} start={L(2, 'x or')} size={48}><V>x</V> <Late at={L(2, 'or')}>or</Late> <Late at={L(2, 'y')}><V>y</V></Late></Label>
          {i > 0 && <Times x={px(i) - 40} y={263} start={L(1, 'times', 0, 0, i - 1)} />}
        </div>
      ))}
      <EqSplit x={100} y={440} size={72} parts={[[T`2`, L(2, 'two')], [T`{}\times 2`, L(2, 'two', 0, 0, 1)], [T`{}\times 2`, L(2, 'two', 0, 0, 2)], [T`{}\times 2`, L(2, 'two', 0, 0, 3)], [T`=`, L(2, 'is')], [T`16`, L(2, 'sixteen')], [W('deals'), L(2, 'deals')]]} />
      <EqSplit x={1120} y={440} size={72} parts={[[T`16`, L(3, 'sixteen')], [T`{}\div 2`, L(3, 'half')], [T`=`, L(3, 'is')], [T`8`, eight]]} lastColor={OK} />
      <Chip x={1390} y={255} start={eight} color={OK} size={92}>8 pairs</Chip>
      {VPAIRS.map(([a, b], i) => (
        <Chip key={a} x={100 + (i % 4) * 400} y={590 + Math.floor(i / 4) * 125} start={eight + 8 + i} color={GRN} soft size={56}>({a}, {b})</Chip>
      ))}
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p: string, sk = 0, off = 0, nth = 0) => w(scene, i, p, sk, off, nth);
  const g = L(0, 'greatest'), t = L(0, 'times'), p = L(0, 'partner');
  const TY = 640;
  const go = [L(1, 'give'), L(1, 'each'), L(1, 'prime')];
  const to = [[430, TY + 20], [1090, TY + 20], [1220, TY + 20]];
  return (
    <>
      {['a', 'b'].map((n, i) => (
        <div key={n}>
          <Cell x={620} y={148 + i * 135} start={L(0, 'each')} size={76}><V>{n}</V> =</Cell>
          <Block x={790} y={140 + i * 135} start={g} color={GRN} wd={230}>GCD</Block>
          <Times x={1055} y={159 + i * 135} start={t} />
          <Block x={1090} y={140 + i * 135} start={p} color={VIO} italic>{i ? 'y' : 'x'}</Block>
        </div>
      ))}
      <Tray x={300} y={TY} wd={600} name="x" start={at(scene, 1)} />
      <Tray x={960} y={TY} wd={600} name="y" start={at(scene, 1)} />
      {[2, 3, 5].map((n, i) => <Block key={n} {...path(f, [[0, 960 + i * 130, 470], [go[i] + 14, to[i][0], to[i][1]]])} start={at(scene, 1)} color={PC[n]}>{n}</Block>)}
      <SignOff start={at(scene, 2, 0.4)} text="Have fun!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-pairs': PairList,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: the two clues over blank pairs that run off the edge. No pairs, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who Fits', <span key="b" style={{ color: RED }}>Both?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 660 }}>
      {[-25, 270, 565].map((y, i) => <BlankPairs key={y} y={y} x0={-20 + (i % 2) * 60} n={4} size={120} />)}
      <Clue x={20} y={70} wd={600} h={220} kind="share" size={108} row>GCD 8</Clue>
      <Clue x={20} y={370} wd={600} h={220} kind="meet" size={86} row>LCM 240</Clue>
    </div>
  </ThumbFrame>
);
