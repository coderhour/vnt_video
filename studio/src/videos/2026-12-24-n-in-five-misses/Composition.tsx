import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-n-in-five-misses';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
const INK = C.ink;
const ORANGE = '#f59f0a';
const OKT = 'rgba(33, 196, 93, 0.18)';
const REDT = 'rgba(239, 67, 67, 0.14)';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when the phrase is not there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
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
          {typeof t === 'string' ? <Tex tex={`{}${t}{}`} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; dashed?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, dashed = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px ${dashed ? 'dashed' : 'solid'} ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Dot: React.FC<{ x: number; y: number; value: string; start: number; color: string; size?: number; end?: number }> = ({ x, y, value, start, color, size = 120, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- balls and the "n in" stack ----------
type Ball = { x: number; y: number; c: string; s: number; e?: number; r?: number; half?: boolean };
const Balls: React.FC<{ items: Ball[] }> = ({ items }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {items.map((b, i) => {
        const e = b.e ?? INF;
        if (f < b.s || f >= e) return null;
        const r = b.r ?? 38;
        const o = 1 - ease(f, e - 7, 7);
        const tr = `translate(${b.x} ${b.y}) scale(${Math.min(1.08, pop(f, b.s))})`;
        return b.half ? (
          <path key={i} d={`M 0 ${-r} A ${r} ${r} 0 0 0 0 ${r} Z`} transform={tr} fill={b.c} stroke="#fff" strokeWidth={4} opacity={o} />
        ) : (
          <g key={i} transform={tr} opacity={o}>
            <circle r={r} fill={b.c} stroke="#fff" strokeWidth={4} />
            <path d={`M ${-r} 0 Q 0 ${r * 0.35} ${r} 0`} fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth={4} />
          </g>
        );
      })}
    </svg>
  );
};
const NBar: React.FC<{ x: number; y: number; w: number; start: number; end?: number; label?: string }> = ({ x, y, w, start, end = INF, label = 'n in' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 90, borderRadius: 28, background: GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, transform: `scale(${Math.min(1.06, pop(f, start))})`, transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>{label}</div>
  );
};
const NOTE = (x: number, y: number, start = 0) => <Label x={x} y={y} start={start} size={48} weight={700} color={MET}>not drawn to scale</Label>;
const ballsAt = (x0: number, y: number, n: number, starts: number[], step = 84): Ball[] => Array.from({ length: n }, (_, i) => ({ x: x0 + i * step, y, c: RED, s: starts[i], r: 36 }));

// ---------- tiles ----------
type Tl = { v: number; s: number; e?: number; col?: string; dash?: boolean; ring?: number; ringEnd?: number; strike?: number; drop?: boolean };
const Tiles: React.FC<{ x0: number; y: number; step: number; w: number; v0: number; tiles: Tl[] }> = ({ x0, y, step, w, v0, tiles }) => {
  const f = useCurrentFrame();
  return (
    <>
      {tiles.map((t) => {
        const e = t.e ?? INF;
        if (f < t.s || f >= e) return null;
        const col = t.col ?? OK;
        const st = t.strike !== undefined && f >= t.strike;
        const o = ease(f, t.s, 8) * (1 - ease(f, e - 7, 7)) * (st ? 0.55 : 1);
        const dy = t.drop ? (1 - ease(f, t.s, 14)) * -60 : 0;
        return (
          <div key={t.v} style={{ position: 'absolute', left: x0 + (t.v - v0) * step, top: y + dy, width: w, height: 80, boxSizing: 'border-box', borderRadius: 14, border: `4px ${t.dash ? 'dashed' : 'solid'} ${col}`, background: t.dash ? '#fff' : col === RED ? REDT : OKT, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, letterSpacing: -2, fontWeight: 900, color: INK, opacity: o }}>
            {t.v}
            {t.ring !== undefined && f >= t.ring && f < (t.ringEnd ?? INF) && <div style={{ position: 'absolute', inset: -10, borderRadius: 20, border: `6px solid ${RED}`, opacity: ease(f, t.ring, 8) }} />}
            {st && <div style={{ position: 'absolute', left: -6, right: -6, top: 32, height: 9, borderRadius: 5, background: RED, transform: 'rotate(-18deg)' }} />}
          </div>
        );
      })}
    </>
  );
};
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// ---------- the double rule and the question card ----------
type P5 = [string, string, string, string, string];
const P_MAIN: P5 = [T`\dfrac{1}{3}`, '<', T`\dfrac{n}{n+5}`, '<', T`\dfrac{5}{6}`];
const P_VAR: P5 = [T`\dfrac{1}{4}`, '<', T`\dfrac{n}{n+3}`, '<', T`\dfrac{4}{5}`];
/** The double rule in one row; the left half (green) and the right half (violet) get an underline when said. */
const Rule2: React.FC<{ size: number; p: P5; lOn?: number; rOn?: number }> = ({ size, p, lOn = INF, rOn = INF }) => {
  const f = useCurrentFrame();
  const a = ease(f, lOn, 10), b = ease(f, rOn, 10);
  const bar = (c: string, o: number, bottom: number) => <div style={{ position: 'absolute', left: 0, right: 0, bottom, height: 8, borderRadius: 4, background: c, opacity: o }} />;
  return (
    <div style={{ display: 'inline-flex', alignItems: 'stretch', whiteSpace: 'nowrap' }}>
      {p.map((t, i) => (
        <span key={i} style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', padding: '8px 14px 12px' }}>
          <Tex tex={t} size={size} />
          {i <= 2 && bar(GRN, a, -4)}
          {i >= 2 && bar(VIO, b, -16)}
        </span>
      ))}
    </div>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; rs: number; text?: React.ReactNode; p?: P5; lOn?: number; rOn?: number }> = ({
  x, y, w, sz, rs, text, p = P_MAIN, lOn, rOn,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      <div>{text ?? <>How many whole numbers <Tex tex="n" size={sz} /> make this true?</>}</div>
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 10 }}>
        <Rule2 size={rs} p={p} lOn={lOn} rOn={rOn} />
      </div>
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['21', '22', '23', '24', '25'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tFive = wf(scene, 0, 'five');
  const tN = wf(scene, 0, 'and n', 1);
  const RX = 1000, RY = 430;
  const HX = RX - 112, HY = RY - 44; // the shot hits the front of the rim
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <rect x={1096} y={250} width={20} height={240} rx={6} fill="#cfd4e2" />
        <path d={`M ${RX - 100} ${RY + 8} L ${RX - 52} ${RY + 118} M ${RX + 96} ${RY + 8} L ${RX + 50} ${RY + 118} M ${RX} ${RY + 8} L ${RX} ${RY + 118} M ${RX - 52} ${RY + 118} L ${RX + 50} ${RY + 118}`} stroke="#aab3c8" strokeWidth={5} fill="none" />
        <line x1={RX - 110} y1={RY} x2={1096} y2={RY} stroke={ORANGE} strokeWidth={12} strokeLinecap="round" />
      </svg>
      {Array.from({ length: 5 }, (_, i) => {
        const t = f - (tFive + i * 12);
        if (t < 0) return null;
        const restX = 120 + i * 90, restY = 790;
        let x: number, y: number;
        if (t < 22) {
          const p = t / 22;
          x = 560 + (HX - 560) * p; y = 780 + (HY - 780) * p - Math.sin(Math.PI * p) * 220;
        } else {
          const q = Math.min(1, (t - 22) / 34);
          x = HX + (restX - HX) * q; y = HY + (restY - HY) * q - Math.sin(Math.PI * q) * 190;
        }
        return (
          <svg key={i} style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            <g transform={`translate(${x} ${y})`}>
              <circle r={36} fill={RED} stroke="#fff" strokeWidth={4} />
              <path d="M -36 0 Q 0 13 36 0" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth={4} />
            </g>
          </svg>
        );
      })}
      <NBar x={1330} y={620} w={420} start={tN} />
      {NOTE(1540, 725, tN)}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['twenty-one', 'twenty-two', 'twenty-three', 'twenty-four', 'twenty-five'].map((w) => wf(scene, 3, w));
  return (
    <>
      <QCard x={60} y={160} w={1800} sz={52} rs={96} lOn={wf(scene, 2, 'one third')} rOn={wf(scene, 2, 'and that')} />
      <ChoiceRow x={420} y={680} size={60} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const FigAsked: React.FC<{ s: Scene }> = ({ s }) => {
  const tIn = wf(s, 0, 'n go in');
  const tMiss = wf(s, 0, 'five miss');
  const f = useCurrentFrame();
  const bs = [0, 1, 2, 3, 4].map((i) => tMiss + i * 7);
  return (
    <>
      <NBar x={80} y={700} w={380} start={tIn} />
      <Balls items={ballsAt(520, 745, 5, bs)} />
      <Chip x={915} y={712} start={tMiss + 14} color={RED} soft size={52}>5 miss</Chip>
      {f >= wf(s, 0, 'n plus five') && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, wf(s, 0, 'n plus five'), 10) }} width={1920} height={1080}>
          <path d="M 80 690 L 80 668 L 892 668 L 892 690" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <Label x={486} y={590} start={wf(s, 0, 'n plus five')} size={52}><Tex tex="n + 5" size={56} /> shots in all</Label>
      {NOTE(1380, 722, tIn)}
    </>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const tFrac = wf(scene, 1, 'fraction');
  return (
    <>
      <QCard x={60} y={150} w={1180} sz={48} rs={64} />
      <ChoiceRow x={60} y={480} size={48} />
      <FigAsked s={scene} />
      <EqSplit x={1580} y={160} center size={100} parts={[[T`\dfrac{n}{n+5}`, tFrac]]} />
      <Chip x={1300} y={440} start={wf(scene, 1, 'more than')} end={L2} color={GRN} soft size={52}>more than 1/3</Chip>
      <Chip x={1300} y={556} start={wf(scene, 1, 'less than')} end={L2} color={VIO} soft size={52}>less than 5/6</Chip>
      <Chip x={1300} y={440} start={wf(scene, 2, 'how many')} color={OK} size={52}>how many n?</Chip>
      <Chip x={1300} y={556} start={wf(scene, 2, 'exactly')} color={RED} soft size={52}>= doesn't count</Chip>
    </>
  );
};

const FigPause: React.FC<{ y: number }> = ({ y }) => (
  <>
    <NBar x={80} y={y} w={380} start={-99} />
    <Balls items={ballsAt(520, y + 45, 5, [-99, -99, -99, -99, -99])} />
    {NOTE(486, y + 100, -99)}
  </>
);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1180} sz={48} rs={64} />
    <ChoiceRow x={60} y={480} size={48} />
    <FigPause y={650} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const HalfCard: React.FC<{ x: number; color: string; p: [string, string, string]; start: number; litAt?: number; dimAt?: number }> = ({ x, color, p, start, litAt = INF, dimAt = INF }) => {
  const f = useCurrentFrame();
  const lit = ease(f, litAt, 10), dim = ease(f, dimAt, 10);
  if (f < start - 1) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: 150, width: 880, height: 220, boxSizing: 'border-box', borderRadius: 30, border: `6px solid ${lit > 0.5 ? color : '#cfd4e2'}`, background: lit > 0.5 ? (color === GRN ? OKT : 'rgba(123,97,255,0.12)') : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) * (1 - 0.65 * dim) }}>
      {p.map((t, i) => <span key={i} style={{ padding: '0 12px' }}><Tex tex={t} size={70} /></span>)}
    </div>
  );
};
const LEFT: [string, string, string] = [T`\dfrac{1}{3}`, '<', T`\dfrac{n}{n+5}`];
const RIGHT: [string, string, string] = [T`\dfrac{n}{n+5}`, '<', T`\dfrac{5}{6}`];

const SolLeft: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L3 = at(scene, 3);
  const tSplit = wf(scene, 0, 'one at a time');
  const tBy = wf(scene, 2, 'and by', 1);
  return (
    <>
      <Win from={0} to={tSplit}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 160, display: 'flex', justifyContent: 'center' }}>
          <Rule2 size={92} p={P_MAIN} lOn={wf(scene, 0, 'two rules')} rOn={wf(scene, 0, 'two rules')} />
        </div>
      </Win>
      <HalfCard x={60} color={GRN} p={LEFT} start={tSplit} litAt={L1} />
      <HalfCard x={980} color={VIO} p={RIGHT} start={tSplit} dimAt={L1} />
      <EqSplit x={960} y={390} center size={64} end={L3} parts={[[T`\dfrac{1}{3} < \dfrac{n}{n+5}`, wf(scene, 1, 'clear')]]} />
      <Chip x={960} y={585} center start={wf(scene, 2, 'both')} end={L3} color={GRN} soft size={52}>{f < tBy ? 'both sides × 3' : 'both sides × 3(n + 5)'}</Chip>
      <Chip x={1400} y={585} start={wf(scene, 2, 'positive')} end={L3} color={OK} size={52}>both positive</Chip>
      <EqSplit x={250} y={440} size={76} parts={[['n + 5', wf(scene, 3, 'n plus five')], ['< 3n', wf(scene, 3, 'three n')]]} />
      <EqSplit x={250} y={570} size={76} parts={[['5', wf(scene, 3, 'five is')], ['< 2n', wf(scene, 3, 'two n')]]} />
      <EqSplit x={1560} y={440} center size={92} parts={[[T`n > 2\dfrac{1}{2}`, wf(scene, 4, 'more than')]]} />
      <Dot x={1560} y={730} value="3" start={wf(scene, 4, 'is three', 1)} color={OK} size={130} />
    </>
  );
};

const SolRight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const tBy = wf(scene, 0, 'and by', 1);
  const less1 = wf(scene, 1, 'less than', 0, 0, 0), less2 = wf(scene, 1, 'less than', 0, 0, 1);
  return (
    <>
      <HalfCard x={60} color={GRN} p={LEFT} start={0} dimAt={0} />
      <HalfCard x={980} color={VIO} p={RIGHT} start={0} litAt={0} />
      <EqSplit x={960} y={390} center size={64} end={L1} parts={[[T`\dfrac{n}{n+5} < \dfrac{5}{6}`, wf(scene, 0, 'multiply')]]} />
      <Chip x={960} y={585} center start={wf(scene, 0, 'by six', 1)} end={L1} color={VIO} soft size={52}>{f < tBy ? 'both sides × 6' : 'both sides × 6(n + 5)'}</Chip>
      <EqSplit x={250} y={430} size={76} parts={[['6n', wf(scene, 1, 'six n')], ['<', less1], [T`5n +`, wf(scene, 1, 'five n')], ['25', wf(scene, 1, 'twenty-five')]]} />
      <EqSplit x={250} y={560} size={76} parts={[['n', wf(scene, 1, 'n is', 0, 0, 1)], ['<', less2], ['25', wf(scene, 1, 'twenty-five', 0, 0, 1)]]} lastColor={RED} />
      <EqSplit x={900} y={500} size={76} parts={[[T`\dfrac{25}{30}`, wf(scene, 2, 'twenty-five over')], ['=', wf(scene, 2, 'exactly')], [T`\dfrac{5}{6}`, wf(scene, 2, 'five sixths')]]} />
      <Label x={1040} y={730} start={wf(scene, 2, 'thirty')} size={52} color={MET}>25 + 5 = 30</Label>
      <Dot x={1650} y={540} value="25" start={wf(scene, 2, 'twenty-five')} color={RED} size={150} />
      <Label x={1650} y={640} start={wf(scene, 2, 'is out')} size={56} color={RED}>out</Label>
    </>
  );
};

const SolCount: SceneComponent = ({ scene }) => {
  const tThree = wf(scene, 0, 'from three', 1);
  const tFour = wf(scene, 0, 'twenty-four');
  const tiles: Tl[] = [
    { v: 2, s: 0, col: RED },
    { v: 25, s: 0, col: RED },
    ...range(3, 24).map((v): Tl => ({ v, s: Math.round(tThree + ((v - 3) / 21) * Math.max(10, tFour - tThree)) })),
  ];
  return (
    <>
      <Tiles x0={48} y={190} step={76} w={72} v0={2} tiles={tiles} />
      <Label x={84} y={290} start={0} size={48} color={RED}>out</Label>
      <Label x={1830} y={290} start={0} size={48} color={RED}>out</Label>
      <EqSplit x={700} y={440} center size={96} parts={[['24', wf(scene, 1, 'twenty-four')], ['- 3', wf(scene, 1, 'minus')], ['+ 1', wf(scene, 1, 'plus')], [T`=\ ?`, wf(scene, 1, 'number')]]} />
      <Badge x={1500} y={520} value="22" start={wf(scene, 2, 'twenty-two')} />
      <Confetti x={1500} y={520} start={wf(scene, 2, 'twenty-two')} seed={4} />
      <ChoiceRow x={420} y={700} size={60} greenAt={wf(scene, 2, 'choice b')} />
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- solution 2: ins against misses ----------
const BX = 330, BS = 90, IY = 300, MY = 440;
const bx = (i: number) => BX + i * BS;
const Sol2: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const mis5 = (s: number[]): Ball[] => range(0, 4).map((i) => ({ x: bx(i), y: MY, c: RED, s: s[i] }));
  const tLess = wf(scene, 4, 'less than');
  const l3 = [wf(scene, 3, 'five go in'), ...range(0, 3).map((i) => wf(scene, 3, 'five misses') + i * 10)];
  const tiles: Tl[] = range(3, 24).map((v) => ({ v, s: Math.round(wf(scene, 4, 'three to') + ((v - 3) / 21) * 60), e: L[5] }));
  return (
    <>
      {/* L0: ins (n) over the five misses */}
      <Win from={0} to={L[1]}>
        <Label x={60} y={IY - 28} center={false} start={0} size={56} color={GRN}>in</Label>
        <Label x={60} y={MY - 28} center={false} start={0} size={56} color={RED}>miss</Label>
        <NBar x={BX - 40} y={IY - 45} w={380} start={0} label="n" />
        <Balls items={mis5(range(0, 4).map((i) => i * 6))} />
        {NOTE(bx(2), 520)}
      </Win>
      {/* L1: one third = 1 in : 2 miss */}
      <Win from={L[1]} to={L[2]}>
        <Label x={60} y={IY - 28} center={false} start={L[1]} size={56} color={GRN}>in</Label>
        <Label x={60} y={MY - 28} center={false} start={L[1]} size={56} color={RED}>miss</Label>
        <Balls items={[{ x: bx(0), y: IY, c: GRN, s: wf(scene, 1, 'each shot') }, { x: bx(0), y: MY, c: RED, s: wf(scene, 1, 'two miss') }, { x: bx(1), y: MY, c: RED, s: wf(scene, 1, 'two miss') + 6 }]} />
        <Chip x={900} y={IY - 40} start={wf(scene, 1, 'two miss')} color={INK} soft size={52}>1 in : 2 miss</Chip>
        <EqSplit x={1520} y={240} center size={100} parts={[[T`\dfrac{1}{3}`, wf(scene, 1, 'exactly')]]} />
        <Chip x={900} y={580} start={wf(scene, 1, 'half')} color={GRN} soft size={52}>ins = half of the misses</Chip>
      </Win>
      {/* L2: 5 misses, ins at 2 1/2 */}
      <Win from={L[2]} to={L[3]}>
        <Label x={60} y={IY - 28} center={false} start={L[2]} size={56} color={GRN}>in</Label>
        <Label x={60} y={MY - 28} center={false} start={L[2]} size={56} color={RED}>miss</Label>
        <Balls items={[...mis5(range(0, 4).map((i) => wf(scene, 2, 'five') + i * 4)),
          { x: bx(0), y: IY, c: GRN, s: wf(scene, 2, 'two and a half') }, { x: bx(1), y: IY, c: GRN, s: wf(scene, 2, 'two and a half') + 6 },
          { x: bx(2), y: IY, c: GRN, s: wf(scene, 2, 'two and a half') + 12, half: true }]} />
      </Win>
      <EqSplit x={1630} y={250} center size={100} end={tLess} parts={[[T`n > 2\dfrac{1}{2}`, wf(scene, 2, 'more than')]]} />
      {/* L3: five sixths, 25 */}
      <Win from={L[3]} to={tLess}>
        <Label x={60} y={IY - 28} center={false} start={L[3]} size={56} color={GRN}>in</Label>
        <Label x={60} y={MY - 28} center={false} start={L[3]} size={56} color={RED}>miss</Label>
        <Balls items={mis5([L[3], L[3], L[3], L[3], L[3]])} />
        {range(0, 4).map((i) => (
          <Dot key={i} x={bx(i)} y={IY} value="5" start={l3[Math.min(i, 3)] + (i === 4 ? 12 : 0)} color={GRN} size={80} />
        ))}
        <EqSplit x={1250} y={180} center size={100} parts={[[T`\dfrac{5}{6}`, wf(scene, 3, 'five sixths')]]} />
        <EqSplit x={1250} y={540} center size={88} parts={[[T`5 \times 5`, wf(scene, 3, 'five misses')], ['= 25', wf(scene, 3, 'twenty-five')]]} lastColor={OK} />
      </Win>
      {/* L4: n < 25, the strip, 22 */}
      <EqSplit x={960} y={200} center size={96} end={L[5]} parts={[['n < 25', tLess]]} />
      <Tiles x0={120} y={400} step={78} w={72} v0={3} tiles={tiles} />
      <Dot x={1700} y={700} value="22" start={wf(scene, 4, 'twenty-two')} color={OK} size={150} />
      {/* L5 */}
      <Label x={960} y={190} start={L[5]} size={64} color={VIO}>When?</Label>
      <Card x={300} y={280} w={1320} h={300} start={L[5]} color={VIO} />
      <EqSplit x={960} y={340} center size={84} parts={[[T`\dfrac{n}{n + \text{fixed number}}`, wf(scene, 5, 'bottom')]]} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const hdr = (l: string, v: string, a: number, b: number, e: number) => (
    <>
      <Chip x={110} y={170} start={a} end={e} color={RED} size={56}>{l}</Chip>
      <Chip x={250} y={170} start={b} end={e} color={RED} size={56}>{v}</Chip>
    </>
  );
  const tiles: Tl[] = [
    ...range(3, 24).map((v): Tl => ({ v, s: 0, ring: v === 24 ? wf(scene, 2, 'twenty-four') : undefined, ringEnd: L[3] })),
    { v: 2, s: wf(scene, 0, 'equals two', 1), e: L[2] + 30, col: RED, drop: true, strike: wf(scene, 1, 'two is out') },
    { v: 25, s: wf(scene, 4, 'twenty-five'), col: RED, dash: true, ring: wf(scene, 4, 'twenty-five', 0, 12) },
  ];
  return (
    <>
      <Card x={60} y={150} w={1800} h={640} start={0} />
      {hdr('C', '23', wf(scene, 0, 'choice c'), wf(scene, 0, 'twenty-three'), L[1])}
      {hdr('C', '23', L[1], L[1], L[2])}
      {hdr('D', '24', wf(scene, 2, 'choice d'), wf(scene, 2, 'twenty-four'), L[3])}
      {hdr('A', '21', wf(scene, 3, 'choice a'), wf(scene, 3, 'twenty-one'), L[4])}
      {hdr('E', '25', wf(scene, 4, 'choice e', 1), wf(scene, 4, 'twenty-five'), INF)}
      <Tiles x0={96} y={300} step={72} w={68} v0={2} tiles={tiles} />
      {/* C */}
      <Label x={960} y={430} start={wf(scene, 0, 'let in')} end={L[1]} size={60} color={RED}>n = 2 slips in</Label>
      <EqSplit x={560} y={418} center size={80} end={L[2]} parts={[[T`\dfrac{2}{6}`, wf(scene, 1, 'two over six')], [T`= \dfrac{1}{3}`, wf(scene, 1, 'exactly')]]} />
      <EqSplit x={1360} y={418} center size={80} end={L[2]} parts={[[T`\dfrac{2}{2+5} = \dfrac{2}{7}`, wf(scene, 1, 'two over seven')], [T`< \dfrac{1}{3}`, wf(scene, 1, 'less than')]]} />
      <Chip x={960} y={660} center start={wf(scene, 1, 'two is out')} end={L[2] + 30} color={RED} size={56}>2 is out</Chip>
      {/* D */}
      <Label x={960} y={470} start={wf(scene, 2, 'largest')} end={L[3]} size={60} color={RED}>the largest n, not how many</Label>
      {/* A */}
      <EqSplit x={960} y={470} center size={88} end={L[4]} parts={[['24 - 3', wf(scene, 3, 'twenty-four')], ['= 21', wf(scene, 3, 'minus three', 1)]]} />
      <Chip x={960} y={650} center start={wf(scene, 3, 'if you')} end={L[4] + 10} color={RED} dashed soft size={56}>+ 1 forgotten</Chip>
      {/* E */}
      <EqSplit x={960} y={470} center size={88} parts={[['n < 25', wf(scene, 4, 'limit')]]} />
      <Label x={960} y={620} start={wf(scene, 4, 'right rule')} size={60} color={RED}>25 itself is out</Label>
    </>
  );
};

// ---------- variant ----------
const VText = <>Three shots miss. How many whole numbers <Tex tex="n" size={52} /> make this true?</>;
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={142} start={0} color={GRN} size={50}>Your turn!</Chip>
    <QCard x={60} y={258} w={1800} sz={52} rs={84} text={VText} p={P_VAR} lOn={wf(scene, 1, 'one fourth')} rOn={wf(scene, 1, 'and that')} />
    <NBar x={80} y={654} w={380} start={wf(scene, 0, 'miss')} />
    <Balls items={ballsAt(520, 699, 3, [0, 1, 2].map((i) => wf(scene, 0, 'three shots') + i * 8))} />
    {NOTE(330, 756, wf(scene, 0, 'miss'))}
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={142} start={0} color={GRN} size={50}>Your turn!</Chip>
    <QCard x={60} y={250} w={1240} sz={48} rs={70} text={<>Three shots miss. How many whole numbers <Tex tex="n" size={48} /> make this true?</>} p={P_VAR} />
    <NBar x={80} y={665} w={380} start={-99} />
    <Balls items={ballsAt(520, 710, 3, [-99, -99, -99])} />
    {NOTE(486, 770, -99)}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const end = lineEnd(scene, 5);
  const lab = (s: number, e: number) => (
    <>
      <Label x={60} y={IY - 28} center={false} start={s} end={e} size={56} color={GRN}>in</Label>
      <Label x={60} y={MY - 28} center={false} start={s} end={e} size={56} color={RED}>miss</Label>
    </>
  );
  const miss3 = (s: number[]): Ball[] => range(0, 2).map((i) => ({ x: bx(i), y: MY, c: RED, s: s[i] }));
  const l2 = [wf(scene, 2, 'four go'), wf(scene, 2, 'four go', 0, 12), wf(scene, 2, 'four go', 0, 24)];
  return (
    <>
      <Win from={0} to={L[2]}>
        {lab(0, INF)}
        <Balls items={[{ x: bx(0), y: IY, c: GRN, s: wf(scene, 0, 'each shot') }, ...miss3([0, 1, 2].map((i) => wf(scene, 0, 'three miss') + i * 6))]} />
        <Chip x={900} y={IY - 40} start={wf(scene, 0, 'three miss')} color={INK} soft size={52}>1 in : 3 miss</Chip>
        <EqSplit x={1250} y={500} center size={100} parts={[[T`\dfrac{1}{4}`, wf(scene, 0, 'one fourth')]]} />
      </Win>
      <EqSplit x={1650} y={220} center size={100} end={L[4]} parts={[['n > 1', wf(scene, 1, 'more than one it', 2)]]} />
      <Win from={L[2]} to={L[4]}>
        {lab(0, INF)}
        <Balls items={miss3([L[2], L[2], L[2]])} />
        {range(0, 2).map((i) => <Dot key={i} x={bx(i)} y={IY} value="4" start={l2[i]} color={GRN} size={80} />)}
        <EqSplit x={1250} y={180} center size={100} parts={[[T`\dfrac{4}{5}`, wf(scene, 2, 'four fifths')]]} />
        <EqSplit x={1120} y={470} center size={88} parts={[[T`4 \times 3`, wf(scene, 2, 'three misses')], ['= 12', wf(scene, 2, 'twelve')]]} lastColor={OK} />
      </Win>
      <EqSplit x={1650} y={360} center size={100} end={L[4]} parts={[['n < 12', wf(scene, 3, 'less than twelve')]]} />
      <Dot x={760} y={700} value="2" start={wf(scene, 1, 'starts at', 2)} color={OK} size={140} />
      <Dot x={1160} y={700} value="11" start={wf(scene, 3, 'eleven')} color={OK} size={140} />
      <EqSplit x={760} y={360} center size={96} parts={[['11', wf(scene, 4, 'eleven')], ['- 2', wf(scene, 4, 'minus')], ['+ 1', wf(scene, 4, 'plus')], [T`=\ ?`, wf(scene, 4, 'number')]]} />
      <Badge x={1480} y={420} value="10" start={L[5]} />
      <Confetti x={1480} y={420} start={L[5]} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Chip x={960} y={200} center start={wf(scene, 0, 'split')} color={GRN} size={60}>1  Split the double rule</Chip>
    <Chip x={960} y={330} center start={wf(scene, 0, 'clear')} color={VIO} size={60}>2  Clear the fractions</Chip>
    <Chip x={960} y={460} center start={wf(scene, 0, 'find')} color={OK} size={60}>3  Find both limits</Chip>
    <Chip x={960} y={610} center start={wf(scene, 1, 'test')} color={RED} soft size={60}>Test each limit before you count</Chip>
    <SignOff start={at(scene, 2, 0.1)} text="Go shoot some hoops. See you next time!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-left': SolLeft,
  'sol1-right': SolRight,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the fraction n/(n+5) between two fence posts. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Where does', <span key="u" style={{ color: RED }}>n stop?</span>]}>
    <div style={{ width: 640, height: 420, position: 'relative' }}>
      <svg width={640} height={420} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={20} y1={345} x2={620} y2={345} stroke={INK} strokeWidth={10} strokeLinecap="round" />
        <rect x={70} y={255} width={26} height={90} rx={8} fill={GRN} />
        <rect x={544} y={255} width={26} height={90} rx={8} fill={VIO} />
        <g transform="translate(320 307)"><circle r={36} fill={RED} stroke="#fff" strokeWidth={4} /><path d="M -36 0 Q 0 13 36 0" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth={4} /></g>
      </svg>
      <div style={{ position: 'absolute', left: 83, top: 20, transform: 'translateX(-50%)' }}><Tex tex={T`\dfrac{1}{3}`} size={80} color={GRN} /></div>
      <div style={{ position: 'absolute', left: 557, top: 20, transform: 'translateX(-50%)' }}><Tex tex={T`\dfrac{5}{6}`} size={80} color={VIO} /></div>
      <div style={{ position: 'absolute', left: 320, top: 8, transform: 'translateX(-50%)' }}><Tex tex={T`\dfrac{n}{n+5}`} size={96} /></div>
      <div style={{ position: 'absolute', left: 320, top: 362, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 900, color: RED }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
