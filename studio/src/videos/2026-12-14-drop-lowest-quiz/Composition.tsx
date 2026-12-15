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

export const SLUG = '2026-12-14-drop-lowest-quiz';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GREY = '#d5d9e4';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (words.json = whisper-aligned word starts). skip = which word of the phrase, nth = which occurrence. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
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

const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;

// ---------- small building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a number shows only when it is said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 0, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink, marginLeft: i > 0 && !(typeof t === 'string' && t.startsWith('{}')) ? 14 : 0 }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** "= ?" that turns into a green "= 13" (pop) at `at`. */
const QTo: React.FC<{ at: number; ans: string; size?: number }> = ({ at: a, ans, size = 60 }) => {
  const f = useCurrentFrame();
  const done = f >= a;
  const p = done ? pop(f, a) : 1;
  return (
    <span style={{ display: 'inline-block', transform: `scale(${Math.min(1.15, p)})`, transformOrigin: '0 50%' }}>
      <Tex tex={done ? T`= ${ans}` : T`= \,?`} size={size} color={done ? OK : C.ink} />
    </span>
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
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** One text label whose pieces fade in at their own frames. */
const LabelSeq: React.FC<{ x: number; y: number; parts: [string, number][]; end?: number; size?: number; color?: string; center?: boolean }> = ({
  x, y, parts, end = INF, size = 48, color = C.ink, center = true,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ opacity: ease(f, s, 8), marginRight: i < parts.length - 1 ? 16 : 0 }}>{t}</span>
      ))}
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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

/** Arrow (SVG) from (x0,y0) to (x1,y1), drawn from `start`. */
const Arrow: React.FC<{ x0: number; y0: number; x1: number; y1: number; start: number; end?: number; color?: string; w?: number }> = ({ x0, y0, x1, y1, start, end = INF, color = C.ink, w = 8 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const ex = x0 + (x1 - x0) * p, ey = y0 + (y1 - y0) * p;
  const a = Math.atan2(y1 - y0, x1 - x0);
  const h = 28;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none', opacity: 1 - ease(f, end - 7, 7) }}>
      <line x1={x0} y1={y0} x2={ex} y2={ey} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${ex},${ey} ${ex - h * Math.cos(a - 0.5)},${ey - h * Math.sin(a - 0.5)} ${ex - h * Math.cos(a + 0.5)},${ey - h * Math.sin(a + 0.5)}`} fill={color} />
    </svg>
  );
};

/** Bracket (over the cards) or brace (under them): a rule with two ticks pointing at the cards. */
const Span: React.FC<{ x0: number; x1: number; y: number; under?: boolean; start: number; end?: number; color?: string }> = ({ x0, x1, y, under = false, start, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const wd = x1 - x0;
  const tick = (x: number) => (
    <div style={{ position: 'absolute', left: x - 3, top: under ? y - 22 : y, width: 6, height: 28, borderRadius: 3, background: color }} />
  );
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: p * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: x0, top: y - 3 + (under ? 0 : 0), width: wd * p, height: 6, borderRadius: 3, background: color }} />
      {tick(x0)}
      {tick(x1)}
    </div>
  );
};

// ---------- the score cards ----------
const CW = 150, CH = 190, CG = 24, PITCH = CW + CG;
const cxOf = (i: number, n: number, mid = 960, scale = 1) => mid + (i - (n - 1) / 2) * PITCH * scale;

type Ev = [string, number];
type CS = {
  v?: Ev[]; // value shown from each frame ('' = empty card shows ?)
  col?: Ev[]; // border colour from each frame
  out?: [number, number?]; // slides out (and back at 2nd frame)
  lock?: number;
  goal?: [number, number?]; // amber outline + up arrow
  glow?: [number, number?];
  hide?: number; // not shown before
  red?: [number, number?]; // red outline (trap)
};
const last = (evs: Ev[] | undefined, f: number): [string, number] | null => {
  let r: [string, number] | null = null;
  for (const e of evs ?? []) if (f >= e[1]) r = e;
  return r;
};

const Lock: React.FC = () => (
  <svg width={38} height={44} viewBox="0 0 38 44" style={{ position: 'absolute', left: 10, bottom: 10 }}>
    <path d="M9 20 V13 a10 10 0 0 1 20 0 V20" fill="none" stroke={C.ink} strokeWidth={5} />
    <rect x={3} y={19} width={32} height={23} rx={6} fill={C.ink} />
  </svg>
);

const CardRow: React.FC<{ n: number; cards: CS[]; y: number; mid?: number; scale?: number; labels?: number; slotOffset?: number; valSize?: number; qSize?: number }> = ({
  n, cards, y, mid = 960, scale = 1, labels = INF, slotOffset = 0, valSize = 96, qSize = 100,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const c = cards[i] ?? {};
        if (c.hide !== undefined && f < c.hide) return null;
        const cx = cxOf(i, n, mid, scale);
        const val = last(c.v, f);
        const colv = last(c.col, f);
        const bc = colv ? colv[0] : GREY;
        const o = c.out ? (f >= c.out[0] && (c.out[1] === undefined || f < c.out[1]) ? ease(f, c.out[0], 14) : c.out[1] !== undefined && f >= c.out[1] ? 1 - ease(f, c.out[1], 14) : 0) : 0;
        const pv = val ? 0.75 + 0.25 * Math.min(1.25, pop(f, val[1])) : 1;
        const goalOn = c.goal && f >= c.goal[0] && (c.goal[1] === undefined || f < c.goal[1]);
        const glowOn = c.glow && f >= c.glow[0] && (c.glow[1] === undefined || f < c.glow[1]);
        const redOn = c.red && f >= c.red[0] && (c.red[1] === undefined || f < c.red[1]);
        const border = redOn ? RED : goalOn ? AMB : bc;
        const pulse = goalOn ? 10 + 12 * Math.abs(Math.sin(f / 9)) : glowOn ? 16 : 0;
        const tint = colv && !goalOn && !redOn ? `${bc}22` : '#fff';
        return (
          <div key={i}>
            {f >= labels && o < 0.5 && (
              <div style={{ position: 'absolute', left: cx - 75, top: y - 64 * scale, width: 150, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: ease(f, labels, 10) * (1 - o) }}>
                slot {slotOffset + i + 1}
              </div>
            )}
            <div style={{ position: 'absolute', left: cx - (CW * scale) / 2, top: y, width: CW, height: CH, transformOrigin: '0 0', transform: `scale(${scale}) translateY(${o * 40}px)`, opacity: c.out ? 1 - o * 0.65 : 1 }}>
              <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', background: tint, border: `${redOn || goalOn ? 8 : 5}px solid ${border}`, borderRadius: 18, boxShadow: `0 6px 18px rgba(30,40,80,0.10), 0 0 ${pulse}px ${goalOn ? AMB : glowOn ? AMB : 'transparent'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: val && val[0] !== '' ? valSize : qSize, fontWeight: 900, color: val && val[0] !== '' ? C.ink : '#bfc5d4', transform: `scale(${1})` }}>
                <div style={{ transform: `scale(${pv})` }}>{val && val[0] !== '' ? val[0] : '?'}</div>
              </div>
              <div style={{ position: 'absolute', right: 0, top: 0, width: 38, height: 38, background: `linear-gradient(225deg, ${C.bg} 50%, #dfe3ee 50%)`, borderBottomLeftRadius: 10, borderTopRightRadius: 14 }} />
              {c.lock !== undefined && f >= c.lock && <Lock />}
            </div>
            {goalOn && c.goal && (
              <svg width={70} height={80} viewBox="0 0 70 80" style={{ position: 'absolute', left: cx - 35, top: y - (labels < INF ? 150 : 100) * scale - 10, opacity: ease(f, c.goal[0], 10) }}>
                <path d="M35 74 V14 M12 34 L35 10 L58 34" fill="none" stroke={AMB} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        );
      })}
    </>
  );
};

/** Under/over-card tag (size 48), positioned at card i's centre. */
const Tag: React.FC<{ i: number; n: number; y: number; start: number; end?: number; color?: string; mid?: number; scale?: number; children: React.ReactNode }> = ({ i, n, y, start, end = INF, color = C.ink, mid = 960, scale = 1, children }) => (
  <Label x={cxOf(i, n, mid, scale)} y={y} start={start} end={end} color={color} size={48}>{children}</Label>
);

// ---------- question card and choices ----------
const QTEXT = (m: number[], sz: number, w: number, x: number, y: number) => <QCardInner m={m} sz={sz} w={w} x={x} y={y} />;
const QCardInner: React.FC<{ m: number[]; sz: number; w: number; x: number; y: number }> = ({ m, sz, w, x, y }) => {
  const f = useCurrentFrame();
  const k = (i: number, c: React.ReactNode) => (m[i] >= INF ? <span>{c}</span> : <Mark on={m[i]}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {k(0, 'Nine quiz scores, all whole numbers,')} have {k(1, 'mean 7')} and {k(2, 'median 8')}. When {k(3, 'the lowest score is removed')}, the other eight have {k(4, 'mean 7.5')} and {k(5, 'median 9')}. {k(6, 'What is the greatest possible value of the highest score?')}
    </div>
  );
};
const QCard: React.FC<{ m?: number[]; sz: number; w: number; x?: number; y: number }> = ({ m = [], sz, w, x = 60, y }) =>
  QTEXT([0, 1, 2, 3, 4, 5, 6].map((i) => m[i] ?? INF), sz, w, x, y);

const VCard: React.FC<{ m?: number[]; sz: number; w: number; x?: number; y: number }> = ({ m = [], sz, w, x = 60, y }) => {
  const f = useCurrentFrame();
  const mm = (i: number) => m[i] ?? INF;
  const k = (i: number, c: React.ReactNode) => (mm(i) >= INF ? <span>{c}</span> : <Mark on={mm(i)}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {k(0, 'Seven quiz scores, all whole numbers,')} have {k(1, 'mean 8')} and {k(2, 'median 9')}. When {k(3, 'the lowest score is removed')}, {k(4, 'the other six')} have {k(5, 'mean 9')} and {k(6, 'median 10')}. {k(7, 'What is the greatest possible value of the highest score?')}
    </div>
  );
};

const CHOICES = [['A', '11'], ['B', '12'], ['C', '13'], ['D', '14'], ['E', '16']];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; lit?: number[]; okAt?: number; dim?: boolean; start?: number; end?: number }> = ({ x, y, size, lit = [], okAt = INF, dim = false, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map(([L, v], i) => {
        const p = lit[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - lit[i]) / 26)));
        const on = lit[i] !== undefined && f >= lit[i];
        const green = i === 2 && f >= okAt;
        const gp = green ? pop(f, okAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px 6px 10px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: dim && !on && !green ? 0.5 : 1, transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ width: size * 1.1, height: size * 1.1, borderRadius: '50%', background: green ? '#fff' : VIO, color: green ? OK : '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.8, fontWeight: 900 }}>{L}</span>
            {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** A trap choice card: red letter disc + value. */
const TrapCard: React.FC<{ x: number; y: number; letter: string; value: string; start: number; end?: number; valueAt?: number; red?: boolean }> = ({ x, y, letter, value, start, end = INF, valueAt, red = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = red ? RED : C.muted;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 18, background: '#fff', border: `6px solid ${col}`, borderRadius: 30, padding: '8px 36px 8px 14px', fontSize: 72, fontWeight: 900, color: col, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', transform: `scale(${Math.min(1.1, pop(f, start))})`, transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }}>
      <span style={{ width: 84, height: 84, borderRadius: '50%', background: col, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 58 }}>{letter}</span>
      <span style={{ opacity: ease(f, valueAt ?? start, 6) }}>{value}</span>
    </div>
  );
};

// ---------- colours ----------
const FIX = GRN; // fixed by a clue
const PUSH = VIO; // pushed down
const goalCard = (start: number, end?: number): CS => ({ goal: [start, end] });

// =============================== scenes ===============================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const med = wf(scene, 0, 'median');
  const eight = wf(scene, 0, 'eight');
  const drop = wf(scene, 0, 'dropped');
  return (
    <>
      <Chip x={60} y={175} start={0} color={VIO} soft size={52}>Umar</Chip>
      <CardRow n={9} y={380} cards={[{ out: [drop] }]} />
      <Chip x={960} y={610} center start={med} end={drop} color={GRN} soft size={60}>
        median <span style={{ opacity: ease(f, eight, 8) }}>8</span>
      </Chip>
      <Chip x={1047} y={610} center start={drop} color={VIO} size={60}>median 9</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const m = [wf(scene, 1, 'nine'), wf(scene, 1, 'mean'), wf(scene, 1, 'median'), wf(scene, 2, 'lowest'), wf(scene, 2, 'mean'), wf(scene, 2, 'median'), wf(scene, 3, 'greatest')];
  const lit = [wf(scene, 4, 'eleven'), wf(scene, 4, 'twelve'), wf(scene, 4, 'thirteen'), wf(scene, 4, 'fourteen'), wf(scene, 4, 'sixteen')];
  return (
    <>
      <CardRow n={9} y={380 - 230 * k} scale={1 - 0.45 * k} cards={[]} qSize={100} />
      <QCard y={300} w={1800} sz={50} m={m} />
      <ChoiceRow x={150} y={640} size={54} lit={lit} dim />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const x0 = cxOf(0, 9) - 75, x1 = cxOf(8, 9) + 75;
  const c = (i: number) => cxOf(i, 9);
  return (
    <>
      <CardRow n={9} y={380} labels={0} cards={[{ out: [wf(scene, 1, 'eight')] }, {}, {}, {}, {}, {}, {}, {}, goalCard(wf(scene, 2, 'give'))]} />
      {/* L1 */}
      <Span x0={x0} x1={x1} y={290} start={wf(scene, 0, 'nine')} end={wf(scene, 1, 'eight')} />
      <Label x={960} y={220} start={wf(scene, 0, 'nine')} end={wf(scene, 1, 'eight')}>9 scores</Label>
      <Arrow x0={x0} y0={735} x1={x1} y1={735} start={wf(scene, 0, 'lowest')} />
      <Label x={x0 + 75} y={760} start={wf(scene, 0, 'lowest')} color={C.muted}>lowest</Label>
      <Label x={x1 - 85} y={760} start={wf(scene, 0, 'highest')} color={C.muted}>highest</Label>
      <LabelSeq x={c(4)} y={585} end={L2} parts={[['median', wf(scene, 0, 'median')], ['(the 5th)', wf(scene, 0, 'fifth')]]} color={GRN} />
      {/* L2 */}
      <Span x0={cxOf(1, 9) - 75} x1={x1} y={290} start={wf(scene, 1, 'eight')} end={L3} />
      <Label x={(cxOf(1, 9) + c(8)) / 2} y={220} start={wf(scene, 1, 'eight')} end={L3}>8 scores</Label>
      <Span x0={c(4) - 75} x1={c(5) + 75} y={600} under start={wf(scene, 1, 'average')} end={L3} color={VIO} />
      <Label x={(c(4) + c(5)) / 2} y={618} start={wf(scene, 1, 'average')} end={L3} color={VIO}>average of the middle 2</Label>
      <Chip x={1650} y={600} center start={wf(scene, 1, 'repeat')} end={L3} color={GRN} soft size={48}>repeats OK</Chip>
      {/* L3 */}
      <Label x={1560} y={612} start={wf(scene, 2, 'many')} color={AMB}>as high as possible</Label>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={640} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---- solution 1
const Totals: SceneComponent = ({ scene }) => {
  const g = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const three = g(2, 'is three', 1);
  return (
    <>
      <CardRow n={9} y={150} scale={0.6} valSize={110} qSize={110} cards={[{ v: [['3', three]], col: [[FIX, three]] }]} />
      <Label x={cxOf(0, 9, 960, 0.6)} y={272} start={three} color={FIX}>lowest</Label>
      <EqSplit x={200} y={360} parts={[[T`9 \times 7 =`, g(0, 'nine')], [T`63`, g(0, 'sixty-three')]]} />
      <Label x={820} y={375} center={false} start={g(0, 'total')} color={C.muted}>total of all nine</Label>
      <EqSplit x={200} y={470} parts={[[T`8 \times 7.5 =`, g(1, 'eight')], [T`60`, g(1, 'sixty')]]} />
      <Label x={820} y={485} center={false} start={g(1, 'eight')} color={C.muted}>total of the other eight</Label>
      <EqSplit x={200} y={580} lastColor={OK} parts={[[T`63`, g(2, 'sixty-three')], [T`{}- 60 =`, g(2, 'minus')], [T`3`, three]]} />
      <Label x={820} y={595} center={false} start={g(2, 'took')} color={C.muted}>the dropped score</Label>
    </>
  );
};

const Medians: SceneComponent = ({ scene }) => {
  const g = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const L3 = at(scene, 3);
  const CY = 330;
  const c = (i: number) => cxOf(i, 9);
  const eight = g(0, 'holds', 1);
  const ten = g(4, 'leaves ten', 1);
  return (
    <>
      <CardRow n={9} y={CY} labels={g(0, 'slots')} cards={[
        { v: [['3', 0]], col: [[FIX, 0]], out: [g(1, 'take')] }, {}, {}, {},
        { v: [['8', eight]], col: [[FIX, eight]] },
        { v: [['10', ten]], col: [[FIX, ten]] }, {}, {}, {},
      ]} />
      <Tag i={4} n={9} y={CY + 205} start={g(0, 'median')} end={at(scene, 2)} color={GRN}>median</Tag>
      <Span x0={c(1) - 75} x1={c(8) + 75} y={CY - 100} start={g(1, 'slots')} />
      <Label x={(c(1) + c(8)) / 2} y={CY - 165} start={g(1, 'eight')}>8 scores</Label>
      <Span x0={c(4) - 75} x1={c(5) + 75} y={CY + 215} under start={g(2, 'pair')} color={VIO} />
      <Label x={(c(4) + c(5)) / 2} y={CY + 230} start={g(3, 'average')} color={VIO}>average 9</Label>
      <EqSplit x={300} y={CY + 310} size={64} parts={[[<span key="a">slot 5 + slot 6 =</span>, g(3, 'together')], [<span key="b">18</span>, g(3, 'eighteen')]]} />
      <EqSplit x={300} y={CY + 400} size={64} lastColor={OK} parts={[[T`18 - 8 =`, g(4, 'eighteen')], [T`10`, ten]]} />
    </>
  );
};

const Fill: SceneComponent = ({ scene }) => {
  const g = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const CY = 280;
  const f2 = [g(1, 'make'), g(1, 'make', 1), g(1, 'make', 3)];
  const f7 = [g(2, 'make', 2), g(2, 'make', 3)];
  const lockAt = g(0, 'locked');
  const goalAt = g(0, 'slot', 0, 0);
  const base: CS[] = [
    { v: [['3', 0]], col: [[FIX, 0]], lock: lockAt },
    { v: [['3', f2[0]]], col: [[PUSH, f2[0]]] },
    { v: [['3', f2[1]]], col: [[PUSH, f2[1]]] },
    { v: [['3', f2[2]]], col: [[PUSH, f2[2]]] },
    { v: [['8', 0]], col: [[FIX, 0]], lock: lockAt },
    { v: [['10', 0]], col: [[FIX, 0]], lock: lockAt },
    { v: [['10', f7[0]]], col: [[PUSH, f7[0]]] },
    { v: [['10', f7[1]]], col: [[PUSH, f7[1]]] },
    { v: [['13', L6]], col: [[OK, L6]], goal: [goalAt, L6] },
  ];
  base.forEach((c, i) => { if (i < 8) c.glow = [L4, L5]; });
  const end = lineEnd(scene, 5);
  return (
    <>
      <CardRow n={9} y={CY} labels={0} cards={base} />
      <Tag i={1} n={9} y={CY + 205} start={g(1, 'score three', 1)} color={PUSH} end={f2[0] + 1}>≥ 3</Tag>
      <Tag i={2} n={9} y={CY + 205} start={g(1, 'score three', 1)} color={PUSH} end={f2[1] + 1}>≥ 3</Tag>
      <Tag i={3} n={9} y={CY + 205} start={g(1, 'score three', 1)} color={PUSH} end={f2[2] + 1}>≥ 3</Tag>
      <Tag i={6} n={9} y={CY + 205} start={g(2, 'is ten', 1)} color={PUSH} end={f7[0] + 1}>≥ 10</Tag>
      <Tag i={7} n={9} y={CY + 205} start={g(2, 'is ten', 1)} color={PUSH} end={f7[1] + 1}>≥ 10</Tag>
      <EqSplit x={200} y={565} parts={[[T`3 + 3 + 3 + 3`, g(3, 'four')], [T`{}+ 8`, g(3, 'one', 0, 0)], [T`{}+ 10 + 10 + 10`, g(3, 'three', 0, 0)], [T`= 50`, g(3, 'make', 1)]]} />
      <EqSplit x={200} y={655} parts={[[T`63`, g(4, 'sixty-three')], [T`-`, g(4, 'minus')], [T`50`, g(4, 'minus', 1)], [<QTo key="q" at={L6} ans="13" size={60} />, g(4, 'which')]]} />
      <ChoiceRow x={150} y={755} size={48} okAt={L6} start={L6} />
      <Confetti x={cxOf(8, 9)} y={CY + 60} start={end} seed={13} />
      <Chime start={end} />
    </>
  );
};

const Check: SceneComponent = ({ scene }) => {
  const g = (p: string, sk = 0) => wf(scene, 0, p, sk);
  const CY = 300;
  const c = (i: number) => cxOf(i, 9);
  const vals = ['3', '3', '3', '3', '8', '10', '10', '10', '13'];
  const cols = [FIX, PUSH, PUSH, PUSH, FIX, FIX, PUSH, PUSH, OK];
  return (
    <>
      <CardRow n={9} y={CY} labels={0} cards={vals.map((v, i) => ({ v: [[v, 0]] as Ev[], col: [[cols[i], 0]] as Ev[], out: i === 0 ? ([g('drop')] as [number]) : undefined }))} />
      <Span x0={c(1) - 75} x1={c(8) + 75} y={CY - 100} start={g('rest')} />
      <Label x={(c(1) + c(8)) / 2} y={CY - 165} start={g('rest')}>the other 8</Label>
      <EqSplit x={200} y={660} parts={[[T`3 + 3 + 3 + 8 + 10 + 10 + 10 + 13`, g('rest')], [T`= 60`, g('sixty')]]} />
      <Span x0={c(4) - 75} x1={c(5) + 75} y={CY + 215} under start={g('middle')} color={GRN} />
      <LabelSeq x={(c(4) + c(5)) / 2} y={CY + 230} color={GRN} parts={[['8 and 10', g('eight')], ['→ average 9', g('averages')]]} />
      <Chip x={(c(4) + c(5)) / 2 + 420} y={CY + 225} start={g('averages', 1)} color={OK} size={48}>✓</Chip>
    </>
  );
};

// ---- solution 2
const Sol2: SceneComponent = ({ scene }) => {
  const g = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const CY = 330;
  const n = 8;
  const c = (i: number) => cxOf(i, n);
  const BX = 260, BW = 1400, PPP = BW / 60;
  const shown = g(0, 'eight');
  const s3 = [g(2, 'three', 0, 1), g(2, 'three', 0, 1) + 12, g(2, 'three', 0, 1) + 24];
  const t3 = [g(2, 'ten'), g(2, 'ten', 0, 1)];
  const e8 = g(1, 'eight', 0, 1), e10 = g(1, 'ten');
  const thirteen = g(3, 'thirteen');
  const cards: CS[] = [
    { v: [['3', s3[0]]], col: [[PUSH, s3[0]]] },
    { v: [['3', s3[1]]], col: [[PUSH, s3[1]]] },
    { v: [['3', s3[2]]], col: [[PUSH, s3[2]]] },
    { v: [['8', e8]], col: [[FIX, e8]] },
    { v: [['10', e10]], col: [[FIX, e10]] },
    { v: [['10', t3[0]]], col: [[PUSH, t3[0]]] },
    { v: [['10', t3[1]]], col: [[PUSH, t3[1]]] },
    { v: [['13', thirteen]], col: [[AMB, thirteen]], goal: [g(2, 'then'), thirteen] },
  ];
  cards.forEach((cc) => { cc.hide = shown; });
  const seg = (x: number, w: number, color: string, start: number, label: string) => (
    <Win key={label} from={start} to={INF}>
      <div style={{ position: 'absolute', left: x, top: 160, width: w, height: 70, boxSizing: 'border-box', background: color, border: '3px solid #fff', borderRadius: 12, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>{label}</div>
    </Win>
  );
  return (
    <>
      <Label x={960} y={86} start={g(0, 'total')}>budget: 60 points</Label>
      <Win from={g(0, 'total')} to={INF}>
        <div style={{ position: 'absolute', left: BX, top: 160, width: BW, height: 70, boxSizing: 'border-box', border: `5px solid ${C.muted}`, borderRadius: 14, background: '#fff' }} />
      </Win>
      {seg(BX, 9 * PPP, VIO, g(3, 'nine'), '9')}
      {seg(BX + 9 * PPP, 8 * PPP, GRN, g(3, 'eight'), '8')}
      {seg(BX + 17 * PPP, 10 * PPP, GRN, g(3, 'thirty'), '10')}
      {seg(BX + 27 * PPP, 20 * PPP, VIO, g(3, 'thirty'), '20')}
      {seg(BX + 47 * PPP, 13 * PPP, AMB, thirteen, '13 left')}
      <CardRow n={n} y={CY} cards={cards} />
      <Span x0={c(3) - 75} x1={c(4) + 75} y={CY + 215} under start={g(1, 'middle')} end={at(scene, 2)} color={VIO} />
      <Label x={(c(3) + c(4)) / 2} y={CY + 230} start={g(1, 'averages', 1)} end={at(scene, 2)} color={VIO}>average 9</Label>
      <Span x0={c(0) - 75} x1={c(7) + 75} y={CY + 215} under start={g(2, 'below')} end={L4} color={AMB} />
      <Label x={960} y={CY + 230} start={g(2, 'below')} end={L4} color={AMB}>every score ≥ 3</Label>
      <Span x0={c(0) - 75} x1={c(2) + 75} y={CY + 215} under start={g(3, 'nine')} end={L5} color={VIO} />
      <Label x={(c(0) + c(2)) / 2} y={CY + 230} start={g(3, 'nine')} end={L5} color={VIO}>9</Label>
      <Span x0={c(4) - 75} x1={c(6) + 75} y={CY + 215} under start={g(3, 'thirty')} end={L5} color={VIO} />
      <Label x={(c(4) + c(6)) / 2} y={CY + 230} start={g(3, 'thirty')} end={L5} color={VIO}>30</Label>
      <EqSplit x={300} y={640} end={L5} parts={[[T`9 + 8 + 30 =`, g(3, 'plus', 0)], [T`47`, g(3, 'forty-seven')]]} />
      <EqSplit x={300} y={730} end={L5} lastColor={OK} parts={[[T`60`, g(3, 'sixty')], [T`{}- 47 =`, g(3, 'minus')], [T`13`, thirteen]]} />
      <Win from={L5} to={INF}>
        <Label x={960} y={640} start={L5} color={GRN} size={64} weight={900}>When to pick it</Label>
        <Chip x={960} y={740} center start={g(4, 'a')} color={GRN} soft size={52}>a removal gives a smaller list with its own total</Chip>
      </Win>
    </>
  );
};

// ---- traps
const MINI = 0.62;
const MID = 1150;
const Traps: SceneComponent = ({ scene }) => {
  const g = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const my = 290;
  const mc = (i: number) => cxOf(i, 9, MID, MINI);
  const nine = g(0, 'nine');
  const fill = (v: string, s: number, color: string): CS => ({ v: [[v, s]], col: [[color, s]] });
  const e = [g(1, 'eight'), g(1, 'eight') + 6, g(1, 'eight') + 12, g(1, 'eight') + 18, g(1, 'small') + 8, g(1, 'add'), g(1, 'add') + 6, g(1, 'add') + 12];
  const sixteen = g(1, 'sixteen');
  const minis: CS[] = [
    { ...fill('3', e[0], FIX), out: [g(2, 'eight')] }, fill('3', e[1], PUSH), fill('3', e[2], PUSH), fill('3', e[3], PUSH),
    fill('8', e[4], FIX),
    { v: [['9', nine]], col: [[RED, nine]], red: [nine] },
    fill('9', e[6], PUSH), fill('9', e[7], PUSH),
    { v: [['16', sixteen]], col: [[AMB, sixteen]] },
  ];
  // the two lists of choices A and B
  const raiseA = g(4, 'five'), raiseB = g(4, 'four');
  const nums = (vals: string[], hi: number, at2: number) => (
    <div style={{ display: 'flex', gap: 22 }}>
      {vals.map((v, i) => (
        <ListNum key={i} v={v} hi={i === hi} at={at2} base="3" />
      ))}
    </div>
  );
  return (
    <>
      {/* E 16 */}
      <Win from={0} to={L4}>
        <TrapCard x={60} y={160} letter="E" value="16" start={g(0, 'sixteen')} valueAt={g(0, 'sixteen')} />
        <CardRow n={9} y={my} mid={MID} scale={MINI} cards={minis} valSize={100} qSize={110} />
        <Label x={mc(5)} y={my + 130} start={g(0, 'six')} end={L3} color={RED}>slot 6</Label>
        <EqSplit x={100} y={470} end={L3} parts={[[T`3 + 3 + 3 + 3 + 8 + 9 + 9 + 9 =`, g(1, 'add')], [T`47`, g(1, 'forty-seven')]]} />
        <EqSplit x={100} y={560} end={L3} parts={[[T`63`, g(1, 'sixty-three')], [T`{}- 47 =`, g(1, 'minus')], [T`16`, sixteen]]} />
        <Span x0={mc(4) - 75 * MINI} x1={mc(5) + 75 * MINI} y={my + 150} under start={g(2, 'middle')} color={RED} />
        <LabelSeq x={(mc(4) + mc(5)) / 2} y={my + 170} color={RED} parts={[['8 and 9', g(2, 'eight', 0, 1)], ['→ average 8.5', g(2, 'average')]]} />
        <Label x={(mc(4) + mc(5)) / 2} y={my + 250} start={g(2, 'not')} color={RED} size={56} weight={900}>✗ not 9</Label>
      </Win>
      {/* D 14 */}
      <Win from={L4} to={L5}>
        <TrapCard x={60} y={160} letter="D" value="14" start={L4} />
        <Strike x={40} y={218} w={420} start={g(3, 'fifty')} />
        <EqSplit x={100} y={340} parts={[[T`63 - 14 =`, g(3, 'needs')], [T`49`, g(3, 'forty-nine')]]} />
        <Label x={100} y={450} center={false} start={g(3, 'smallest')}>smallest total of the other 8:</Label>
        <EqSplit x={800} y={430} parts={[[T`50`, g(3, 'fifty')]]} />
        <Label x={100} y={560} center={false} start={g(3, 'fifty')} color={RED} size={56} weight={900}>✗ 49 is too small</Label>
      </Win>
      {/* A 11, B 12 */}
      <Win from={L5} to={INF}>
        <TrapCard x={60} y={160} letter="A" value="11" start={g(4, 'eleven')} red={false} />
        <TrapCard x={60} y={440} letter="B" value="12" start={g(4, 'twelve')} red={false} />
        <Chip x={440} y={180} start={g(4, 'really')} end={g(5, 'neither')} color={OK} soft size={48}>possible</Chip>
        <Chip x={440} y={460} start={g(4, 'really')} end={g(5, 'neither')} color={OK} soft size={48}>possible</Chip>
        <Chip x={440} y={180} start={g(5, 'neither')} color={AMB} soft size={48}>works, but not the greatest</Chip>
        <Chip x={440} y={460} start={g(5, 'neither')} color={AMB} soft size={48}>works, but not the greatest</Chip>
        <Win from={g(4, 'raise')} to={INF}>
          <div style={{ position: 'absolute', left: 80, top: 310 }}>{nums(['3', '3', '3', '5', '8', '10', '10', '10', '11'], 3, raiseA)}</div>
          <div style={{ position: 'absolute', left: 80, top: 590 }}>{nums(['3', '3', '3', '4', '8', '10', '10', '10', '12'], 3, raiseB)}</div>
        </Win>
        <Chip x={1300} y={230} center start={g(5, 'greatest')} color={OK} size={64}>13</Chip>
        <Arrow x0={1300} y0={430} x1={1300} y1={300} start={g(5, 'greatest')} color={OK} />
      </Win>
    </>
  );
};
/** One number of a list: shows `base` until `at`, then its value (highlighted) if it is the raised one. */
const ListNum: React.FC<{ v: string; hi: boolean; at: number; base: string }> = ({ v, hi, at: a, base }) => {
  const f = useCurrentFrame();
  const raised = hi && f >= a;
  const f0 = f >= 0;
  void f0;
  const showV = hi ? (raised ? v : base) : v;
  return (
    <span style={{ display: 'inline-block', minWidth: 70, textAlign: 'center', fontSize: 64, fontWeight: 900, borderRadius: 16, padding: '0 6px', background: raised ? 'rgba(245,159,10,0.28)' : 'transparent', border: raised ? `4px solid ${AMB}` : '4px solid transparent', transform: raised ? `scale(${0.8 + 0.2 * Math.min(1.2, pop(f, a))})` : 'none', color: C.ink }}>{showV}</span>
  );
};

// ---- variant
const Variant: SceneComponent = ({ scene }) => {
  const g = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const m = [g(0, 'seven'), g(0, 'mean'), g(0, 'median'), g(1, 'lowest'), g(1, 'other'), g(1, 'mean'), g(1, 'median'), g(2, 'greatest')];
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <CardRow n={7} y={150} mid={1150} cards={[]} />
      <VCard y={410} w={1800} sz={50} m={m} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VCard y={280} w={1240} sz={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const g = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const L2 = at(scene, 1), L4 = at(scene, 3), L5 = at(scene, 4);
  const CY = 290;
  const n = 7;
  const c = (i: number) => cxOf(i, n);
  const two = g(0, 'two');
  const nineAt = g(1, 'nine');
  const el = g(2, 'eleven');
  const f23 = [g(2, 'two', 0, 1), g(2, 'three')];
  const six = g(2, 'eleven', 0, 1);
  const end = lineEnd(scene, 4);
  const cards: CS[] = [
    { v: [['2', two]], col: [[FIX, two]], },
    { v: [['2', f23[0]]], col: [[PUSH, f23[0]]] },
    { v: [['2', f23[1]]], col: [[PUSH, f23[1]]] },
    { v: [['9', nineAt]], col: [[FIX, nineAt]] },
    { v: [['11', el]], col: [[FIX, el]] },
    { v: [['11', six]], col: [[PUSH, six]] },
    { v: [['19', L5]], col: [[OK, L5]], goal: [g(3, 'top'), L5] },
  ];
  cards[0].out = [g(1, 'without')];
  return (
    <>
      <CardRow n={n} y={CY} labels={0} cards={cards} />
      {/* L1 */}
      <EqSplit x={200} y={560} end={L2} parts={[[T`7 \times 8 =`, g(0, 'seven')], [T`56`, g(0, 'fifty-six')]]} />
      <EqSplit x={200} y={650} end={L2} parts={[[T`6 \times 9 =`, g(0, 'six')], [T`54`, g(0, 'fifty-four')]]} />
      <EqSplit x={200} y={740} end={L2} lastColor={OK} parts={[[T`56 - 54 =`, g(0, 'so')], [T`2`, two]]} />
      {/* L2-L3 */}
      <Span x0={c(3) - 75} x1={c(4) + 75} y={CY + 215} under start={g(1, 'middle')} end={L4} color={VIO} />
      <EqSplit x={200} y={560} end={L4} size={64} parts={[[<span key="a">slot 4 + slot 5 =</span>, g(1, 'adding')], [<span key="b">20</span>, g(1, 'twenty')]]} />
      <EqSplit x={200} y={650} end={L4} size={64} parts={[[T`20 - 9 =`, g(2, 'slot')], [T`11`, el]]} />
      {/* L4-L5 */}
      <EqSplit x={200} y={560} parts={[[T`2 + 2 + 2 + 9 + 11 + 11`, g(3, 'add')], [T`= 37`, g(3, 'thirty-seven')]]} />
      <EqSplit x={200} y={650} parts={[[T`56`, g(3, 'fifty-six')], [T`{}- 37`, g(3, 'minus')], [<QTo key="q" at={L5} ans="19" size={60} />, g(3, 'which')]]} />
      <Confetti x={c(6)} y={CY + 60} start={end} seed={19} />
      <Chime start={end} />
    </>
  );
};

// ---- recap
const RRow: React.FC<{ y: number; start: number; end: number; icon?: React.ReactNode; children: React.ReactNode }> = ({ y, start, end, icon, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 160, top: y, width: 1600, height: 130, boxSizing: 'border-box', background: '#fff', borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 36, padding: '0 40px', fontSize: 56, fontWeight: 800, color: C.ink, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 18}px)`, whiteSpace: 'nowrap' }}>
      {icon}
      <span>{children}</span>
    </div>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const slide = ease(f, wf(scene, 0, 'change'), 30);
  const icon = (
    <div style={{ position: 'relative', width: 300, height: 90, flexShrink: 0 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 70, height: 90, background: '#fff', border: `5px solid ${GREY}`, borderRadius: 12, opacity: 0.4 + 0.6 * (1 - slide), transform: `translateY(${slide * 24}px)` }}>
        <span style={{ position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', fontSize: 48, fontWeight: 900, color: GREY, opacity: 0.6 }}>3</span>
        <div style={{ position: 'absolute', right: -3, top: -3, width: 0, height: 0, borderStyle: 'solid', borderWidth: '0 22px 22px 0', borderColor: `transparent ${C.bg} ${GREY} transparent` }} />
      </div>
      <span style={{ position: 'absolute', left: 90, top: 14, fontSize: 48, fontWeight: 900, color: VIO }}>63 − 60</span>
    </div>
  );
  return (
    <>
      <RRow y={200} start={wf(scene, 0, 'change')} end={L4} icon={icon}>Change in the total → the removed score</RRow>
      <RRow y={380} start={wf(scene, 1, 'median')} end={L4}>Each median pins a middle slot</RRow>
      <RRow y={560} start={wf(scene, 1, 'then')} end={L4}>Every other score takes the smallest value it can</RRow>
      <SignOff start={at(scene, 3, 0.1)} text="Good luck on your next quiz!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-totals': Totals,
  'sol1-medians': Medians,
  'sol1-fill': Fill,
  'sol1-check': Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): nine quiz cards, the first one sliding away, the last one big with a "?". No answer, no choices.
const TC: React.FC<{ w: number; h: number; fs: number; border: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ w, h, fs, border, style, children }) => (
  <div style={{ position: 'relative', width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `${Math.max(5, w / 16)}px solid ${border}`, borderRadius: w / 7, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: '#bfc5d4', boxShadow: '0 6px 16px rgba(30,40,80,0.12)', ...style }}>
    {children}
    <div style={{ position: 'absolute', right: 0, top: 0, width: w / 4, height: w / 4, background: `linear-gradient(225deg, ${C.bg} 50%, #dfe3ee 50%)`, borderBottomLeftRadius: 8 }} />
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Middle', <span key="u" style={{ color: RED }}>8 → 9?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 92px)', gap: 14 }}>
        {Array.from({ length: 8 }, (_, i) => (
          <TC key={i} w={92} h={118} fs={64} border={GREY} style={i === 0 ? { opacity: 0.3, transform: 'translate(-10px, 40px) rotate(-8deg)' } : undefined}>?</TC>
        ))}
      </div>
      <div style={{ position: 'relative' }}>
        <svg width={90} height={90} viewBox="0 0 70 80" style={{ position: 'absolute', left: 55, top: -105 }}>
          <path d="M35 74 V14 M12 34 L35 10 L58 34" fill="none" stroke={AMB} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <TC w={200} h={260} fs={150} border={AMB} style={{ boxShadow: `0 0 28px ${AMB}` }}>?</TC>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void gc;
