import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-add-three-or-double';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken occurrence of `word` in line i (words.json, from the WAV). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === word) {
      if (seen++ === nth) return s.lines[i].from + fr + off;
    }
  }
  throw new Error(`word "${word}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, parts, size = 60, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <span>{children}</span>
    </div>
  );
};

/** A boxed note (may wrap onto two lines). */
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color: string; w?: number; size?: number; fill?: string; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, w, size = 48, fill = '#fff', children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', transform: `scale(${pop(f, start)})`, transformOrigin: '0 0', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
      background: fill, color, border: `5px solid ${color}`, borderRadius: 24, padding: '6px 14px', fontSize: size, lineHeight: 1.15, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** Opacity keyframes [[frame, opacity], ...] for a group. */
const Fade: React.FC<{ pts: [number, number][]; children: React.ReactNode }> = ({ pts, children }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, pts.map((p) => p[0]), pts.map((p) => p[1]), clamp);
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Bdg: React.FC<{ x: number; y: number; n: number; start: number }> = ({ x, y, n, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 34, top: y - 34, width: 68, height: 68, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 4px 12px rgba(33,196,93,0.35)' }}>{n}</div>
  );
};

const AnsBadge: React.FC<{ x: number; y: number; value: string; unit: string; start: number }> = ({ x, y, value, unit, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 150, top: y - 150, width: 300, height: 300, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <div style={{ fontSize: 170, fontWeight: 900, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1 }}>{unit}</div>
    </div>
  );
};

// ---------- the calculator ----------
const pulseAt = (f: number, ats: number[]) =>
  Math.max(0, ...ats.map((a) => {
    const t = (f - a) / 16;
    return t < 0 || t > 1 ? 0 : Math.sin(Math.PI * t);
  }));

const CalcBody: React.FC<{ screen: React.ReactNode; dots?: number[]; plus?: number[]; dbl?: number[] }> = ({ screen, dots = [], plus = [], dbl = [] }) => {
  const f = useCurrentFrame();
  const pp = pulseAt(f, plus);
  const pd = pulseAt(f, dbl);
  const key = (label: string, color: string, p: number, left: number) => (
    <div style={{ position: 'absolute', left, top: 262 + 8 * p, width: 148, height: 180, borderRadius: 28, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, filter: `brightness(${1 + 0.25 * p})`, boxShadow: `0 ${10 - 8 * p}px 0 rgba(0,0,0,0.18)` }}>{label}</div>
  );
  return (
    <div style={{ position: 'relative', width: 360, height: 480, boxSizing: 'border-box', background: '#fff', border: '6px solid #d7dbe8', borderRadius: 44, boxShadow: '0 12px 36px rgba(30,40,80,0.14)' }}>
      <div style={{ position: 'absolute', left: 24, top: 24, width: 306, height: 150, boxSizing: 'border-box', borderRadius: 22, background: '#d8f4e6', border: '4px solid #a9dcc2', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 24, fontSize: 100, fontWeight: 900, color: C.ink }}>{screen}</div>
      <div style={{ position: 'absolute', left: 0, top: 196, width: 348, display: 'flex', justifyContent: 'center', gap: 22 }}>
        {dots.map((d, i) => (
          <div key={i} style={{ width: 26, height: 26, borderRadius: '50%', background: '#aab2c6', transform: `scale(${f >= d ? pop(f, d) : 0})` }} />
        ))}
      </div>
      {key('+3', VIO, pp, 24)}
      {key('×2', GRN, pd, 178)}
    </div>
  );
};
const Calc: React.FC<{ cx: number; cy: number; scale?: number; screen: React.ReactNode; dots?: number[]; plus?: number[]; dbl?: number[]; start?: number }> = ({ cx, cy, scale = 1, start = 0, ...rest }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 180, top: cy - 240, width: 360, height: 480, transform: `scale(${scale})`, opacity: ease(f, start, 8) }}>
      <CalcBody {...rest} />
    </div>
  );
};

// ---------- question card and the five choices ----------
const QTEXT = (m: number[]) => {
  const k = (i: number, children: React.ReactNode) => (m[i] === undefined || m[i] >= INF ? <span key={i}>{children}</span> : <Mark key={i} on={m[i]}>{children}</Mark>);
  return (
    <>
      A calculator has two keys: one {k(0, 'adds 3')} and one {k(1, 'doubles')} the number on the screen. Ben starts with a {k(2, 'positive whole number')} and presses keys {k(3, 'exactly 4 times, in any mix')}. {k(4, 'The screen shows 40')}. {k(5, 'How many different starting numbers are possible?')}
    </>
  );
};
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; marks?: number[]; variant?: boolean; dim?: number }> = ({ x = 60, y = 150, w, sz, marks = [], variant = false, dim = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8), opacity: ease(f, 0, 8) * dim }}>
      {variant ? (
        <>A calculator has two keys: one adds 3 and one doubles the number on the screen. Ben starts with a positive whole number and presses keys exactly 3 times, in any mix. The screen shows 26. How many different starting numbers are possible?</>
      ) : QTEXT(marks)}
    </div>
  );
};
const CHOICES = ['4', '5', '6', '7', '8'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; dim?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: (1 - ease(f, end - 7, 7)) * dim, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- trees ----------
type TN = { id: string; v: string; x: number; y: number; p?: string; op?: 's' | 'h' };
type Mod = { glow?: number; pulse?: number; out?: number; fade?: number; strike?: number };
type TF = (x: number, y: number) => [number, number];
const IDF: TF = (x, y) => [x, y];
const ECOL = { s: VIO, h: GRN };

const MAIN: TN[] = [
  { id: '40', v: '40', x: 880, y: 130 },
  { id: '37', v: '37', x: 490, y: 270, p: '40', op: 's' },
  { id: '20', v: '20', x: 1270, y: 270, p: '40', op: 'h' },
  { id: '34', v: '34', x: 490, y: 410, p: '37', op: 's' },
  { id: '17a', v: '17', x: 1010, y: 410, p: '20', op: 's' },
  { id: '10', v: '10', x: 1530, y: 410, p: '20', op: 'h' },
  { id: '31', v: '31', x: 360, y: 550, p: '34', op: 's' },
  { id: '17b', v: '17', x: 620, y: 550, p: '34', op: 'h' },
  { id: '14a', v: '14', x: 1010, y: 550, p: '17a', op: 's' },
  { id: '7a', v: '7', x: 1400, y: 550, p: '10', op: 's' },
  { id: '5', v: '5', x: 1660, y: 550, p: '10', op: 'h' },
  { id: '28', v: '28', x: 360, y: 690, p: '31', op: 's' },
  { id: '14b', v: '14', x: 620, y: 690, p: '17b', op: 's' },
  { id: '11', v: '11', x: 880, y: 690, p: '14a', op: 's' },
  { id: '7b', v: '7', x: 1140, y: 690, p: '14a', op: 'h' },
  { id: '4', v: '4', x: 1400, y: 690, p: '7a', op: 's' },
  { id: '2', v: '2', x: 1660, y: 690, p: '5', op: 's' },
];
const VAR: TN[] = [
  { id: '26', v: '26', x: 960, y: 160 },
  { id: '23', v: '23', x: 690, y: 330, p: '26', op: 's' },
  { id: '13', v: '13', x: 1230, y: 330, p: '26', op: 'h' },
  { id: '20', v: '20', x: 690, y: 500, p: '23', op: 's' },
  { id: '10a', v: '10', x: 1230, y: 500, p: '13', op: 's' },
  { id: '17', v: '17', x: 560, y: 670, p: '20', op: 's' },
  { id: '10b', v: '10', x: 820, y: 670, p: '20', op: 'h' },
  { id: '7', v: '7', x: 1100, y: 670, p: '10a', op: 's' },
  { id: '5', v: '5', x: 1360, y: 670, p: '10a', op: 'h' },
];

const Tree: React.FC<{ nodes: TN[]; shown: Record<string, number>; mods?: Record<string, Mod>; stubs?: Record<string, number>; r?: number; font?: number; ew?: number; tf?: TF }> = ({
  nodes, shown, mods = {}, stubs = {}, r = 46, font = 52, ew = 8, tf = IDF,
}) => {
  const f = useCurrentFrame();
  const byId: Record<string, TN> = {};
  nodes.forEach((n) => { byId[n.id] = n; });
  const vis = nodes.filter((n) => shown[n.id] !== undefined && f >= shown[n.id]);
  const nodeOp = (id: string) => {
    const m = mods[id];
    return m && m.fade !== undefined ? 1 - 0.85 * ease(f, m.fade, 14) : 1;
  };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {vis.map((n) => {
          if (!n.p) return null;
          const [x0, y0] = tf(byId[n.p].x, byId[n.p].y);
          const [x1, y1] = tf(n.x, n.y);
          const p = ease(f, shown[n.id], 14);
          return <line key={n.id} x1={x0} y1={y0} x2={x0 + (x1 - x0) * p} y2={y0 + (y1 - y0) * p} stroke={ECOL[n.op ?? 's']} strokeWidth={ew} strokeLinecap="round" opacity={nodeOp(n.id)} />;
        })}
        {Object.entries(stubs).map(([id, s]) => {
          if (f < s || !byId[id]) return null;
          const [X, Y] = tf(byId[id].x, byId[id].y);
          const q = ease(f, s, 10);
          return <line key={id} x1={X + r * 0.7} y1={Y + r * 0.7} x2={X + r * 0.7 + 38 * q} y2={Y + r * 0.7 + 32 * q} stroke={GRN} strokeWidth={ew - 1} strokeDasharray="9 9" strokeLinecap="round" />;
        })}
      </svg>
      {vis.map((n) => {
        const m = mods[n.id] ?? {};
        const [X, Y] = tf(n.x, n.y);
        const s = shown[n.id];
        const glow = m.glow !== undefined && f >= m.glow;
        const out = m.out !== undefined && f >= m.out;
        const pu = m.pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - m.pulse) / 20)));
        return (
          <div key={n.id}>
            <div style={{ position: 'absolute', left: X - r, top: Y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', background: glow ? 'rgba(245,159,10,0.22)' : '#fff', border: `${glow || out ? 7 : 5}px solid ${glow ? AMB : out ? RED : '#cfd4e2'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: font, fontWeight: 900, color: C.ink, transform: `scale(${Math.min(1.1, pop(f, s)) * (1 + 0.28 * pu)})`, opacity: nodeOp(n.id), boxShadow: glow ? '0 0 22px rgba(245,159,10,0.55)' : '0 3px 10px rgba(30,40,80,0.12)' }}>
              {n.v}
            </div>
            {m.strike !== undefined && f >= m.strike && (
              <div style={{ position: 'absolute', left: X - r - 10, top: Y - 5, width: (2 * r + 20) * ease(f, m.strike, 10), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-35deg)', transformOrigin: '50% 50%' }} />
            )}
          </div>
        );
      })}
      {Object.entries(stubs).map(([id, s]) => {
        if (f < s || !byId[id]) return null;
        const [X, Y] = tf(byId[id].x, byId[id].y);
        return <div key={id} style={{ position: 'absolute', left: X + r * 0.7 + 40, top: Y + r * 0.7 + 4, fontSize: 52, fontWeight: 900, color: RED, opacity: ease(f, s + 6, 8), lineHeight: 1 }}>✗</div>;
      })}
    </>
  );
};

const RowLabel: React.FC<{ y: number; start: number; end?: number; x?: number; children: React.ReactNode }> = ({ y, start, end, x = 90, children }) => (
  <Label x={x} y={y - 29} center={false} start={start} end={end} color={C.muted} size={48}>{children}</Label>
);

const MiniLegend: React.FC<{ start?: number }> = ({ start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1610, top: 108, opacity: ease(f, start, 10), fontSize: 48, fontWeight: 900, lineHeight: '64px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}><span style={{ width: 56, height: 8, borderRadius: 4, background: VIO, display: 'inline-block' }} /><span style={{ color: VIO }}>− 3</span></div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}><span style={{ width: 56, height: 8, borderRadius: 4, background: GRN, display: 'inline-block' }} /><span style={{ color: GRN }}>÷ 2</span></div>
    </div>
  );
};

const ALL_PREV = (ids: string[]) => Object.fromEntries(ids.map((i) => [i, -100])) as Record<string, number>;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = (word: string, nth = 0) => wd(scene, 0, word, nth);
  const four = w('four');
  return (
    <>
      <Calc cx={560} cy={500} scale={1.05} screen="40" dots={[four, four + 4, four + 8, four + 12]} />
      <Chip x={1300} y={350} center start={w('starting')} color={VIO} soft size={96}>start = ?</Chip>
      <Chip x={1300} y={560} center start={w('guess')} color={GRN} size={64}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const marks = [wd(scene, 1, 'adds'), wd(scene, 1, 'doubles'), wd(scene, 2, 'positive'), wd(scene, 2, 'exactly'), wd(scene, 3, 'shows'), wd(scene, 3, 'how')];
  const pulses = [wd(scene, 4, 'four'), wd(scene, 4, 'five'), wd(scene, 4, 'six'), wd(scene, 4, 'seven'), wd(scene, 4, 'eight')];
  return (
    <>
      <Calc cx={560 + 1000 * k} cy={500 - 80 * k} scale={1.05 - 0.35 * k} screen="40" dots={[-50, -50, -50, -50]} plus={[marks[0]]} dbl={[marks[1]]} />
      <QCard w={1300} sz={50} y={150} marks={marks} />
      <ChoiceRow x={60} y={600} size={54} pulses={pulses} start={4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} y={150} x={60} dim={0.5} />
    <ChoiceRow x={60} y={465} size={48} dim={0.5} />
    <Chip x={100} y={580} start={wd(scene, 0, 'four')} color={GRN} soft size={52}>4 presses, any order</Chip>
    <Chip x={100} y={665} start={wd(scene, 0, 'start')} color={GRN} soft size={52}>start: positive whole number</Chip>
    <Chip x={100} y={750} start={wd(scene, 1, 'count')} color={VIO} soft size={52}>count different <span style={{ color: RED }}>STARTS</span>, not key orders</Chip>
  </>
);

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} x={60} />
    <ChoiceRow x={60} y={640} size={48} />
    <Countdown scene={scene} seconds={5} x={1580} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: work backward ----------
const SolUndo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const forty = wd(scene, 0, 'forty');
  const wk = wd(scene, 0, 'work');
  const a = ease(f, wk, 26);
  return (
    <>
            <Tree nodes={MAIN} shown={{ '40': forty }} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d="M 950 135 C 1130 120 1230 200 1210 350" fill="none" stroke={MET} strokeWidth={9} strokeLinecap="round" strokeDasharray={420} strokeDashoffset={420 * (1 - a)} />
        <path d="M 1175 318 L 1210 366 L 1243 316" fill="none" stroke={MET} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, wk + 22, 6)} />
      </svg>
      <Label x={1250} y={215} center={false} start={wd(scene, 0, 'backward')} color={MET} size={52}>work backward</Label>
      <Chip x={120} y={400} start={wd(scene, 1, 'take')} color={VIO} size={56}>+3 → undo: − 3</Chip>
      <Chip x={120} y={500} start={wd(scene, 1, 'halve')} color={GRN} size={56}>×2 → undo: ÷ 2</Chip>
      <Label x={120} y={625} center={false} start={wd(scene, 1, 'only')} size={56} color={C.ink}>÷ 2 only for even numbers</Label>
    </>
  );
};

const ROWY = [130, 270, 410, 550, 690];

const SolRows: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const shown: Record<string, number> = {
    '40': -100,
    '37': w(0, 'thirty-seven'), '20': w(0, 'twenty'),
    '34': w(1, 'thirty-four'), '17a': w(1, 'seventeen'), '10': w(1, 'ten'),
    '31': w(2, 'thirty-one'), '17b': w(2, 'seventeen'), '14a': w(2, 'fourteen'),
    '7a': w(3, 'seven'), '5': w(3, 'five'),
  };
  const mods: Record<string, Mod> = {
    '17a': { pulse: w(2, 'seventeen', 1), glow: w(4, 'seventeen') },
    '17b': { glow: w(4, 'seventeen') },
  };
  const odd = w(1, 'odd');
  return (
    <>
      <MiniLegend />
            <RowLabel y={ROWY[1]} start={w(0, 'back')}>1 back</RowLabel>
      <RowLabel y={ROWY[2]} start={w(1, 'back')}>2 back</RowLabel>
      <RowLabel y={ROWY[3]} start={w(2, 'back')}>3 back</RowLabel>
      <Tree nodes={MAIN} shown={shown} mods={mods} stubs={{ '37': odd, '17a': w(2, 'only') }} />
      <Label x={625} y={300} center={false} start={odd + 6} color={MET} size={48}>odd</Label>
      <Tag x={540} y={380} start={w(4, 'two')} color={AMB} w={415}>2 presses back</Tag>
      <Tag x={668} y={490} start={w(4, 'three')} color={AMB} w={280}>3 presses back</Tag>
      <Chip x={1200} y={650} center start={w(4, 'keep')} color={OK} size={64}>Keep it!</Chip>
    </>
  );
};

const SolCount: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const prev = ALL_PREV(['40', '37', '20', '34', '17a', '10', '31', '17b', '14a', '7a', '5']);
  const shown: Record<string, number> = {
    ...prev,
    '28': w(0, 'twenty-eight'), '14b': w(0, 'fourteen'),
    '11': w(1, 'eleven'), '7b': w(1, 'seven'), '4': w(1, 'four'), '2': w(1, 'two'),
  };
  const mods: Record<string, Mod> = {
    '28': { pulse: w(2, 'twenty-eight') }, '14b': { pulse: w(2, 'fourteen') }, '11': { pulse: w(2, 'eleven') },
    '7b': { pulse: w(2, 'seven') }, '4': { pulse: w(2, 'four', 1) }, '2': { pulse: w(2, 'two') },
  };
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 3);
  const bigAt = L4 + 38;
  const row4 = ['28', '14b', '11', '7b', '4', '2'].map((id) => MAIN.find((n) => n.id === id)!);
  const chain: [string, string | null, number, number][] = [
    ['11', null, w(4, 'eleven'), 0],
    ['14', '+3', w(4, 'fourteen'), w(4, 'add', 0)],
    ['17', '+3', w(4, 'seventeen'), w(4, 'add', 1)],
    ['20', '+3', w(4, 'twenty'), w(4, 'add', 2)],
    ['40', '×2', w(4, 'forty'), w(4, 'double')],
  ];
  const nr = w(2, 'no');
  return (
    <>
      <Fade pts={[[0, 1], [L5 - 12, 1], [L5, 0]]}>
        <Fade pts={[[0, 1], [bigAt, 1], [bigAt + 10, 0.1]]}>
          <MiniLegend />
                    <RowLabel y={ROWY[1]} start={-100}>1 back</RowLabel>
          <RowLabel y={ROWY[2]} start={-100}>2 back</RowLabel>
          <RowLabel y={ROWY[3]} start={-100}>3 back</RowLabel>
          <RowLabel y={ROWY[4]} start={w(0, 'back')}>4 back</RowLabel>
          <Tree nodes={MAIN} shown={shown} mods={mods} stubs={{ '37': -100, '17a': -100, '5': w(1, "isn't") }} />
          <Win from={nr} to={L4}>
            <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
              <path d="M 300 752 L 300 770 L 1720 770 L 1720 752" fill="none" stroke={MET} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <Label x={1010} y={776} start={nr} size={48} color={MET}>no repeats</Label>
          </Win>
          {row4.map((n, i) => (
            <Bdg key={n.id} x={n.x} y={790} n={i + 1} start={L4 + i * 7} />
          ))}
        </Fade>
      </Fade>
      <Win from={bigAt} to={L5}>
        <AnsBadge x={960} y={330} value="6" unit="starts" start={bigAt} />
        <Confetti x={960} y={330} start={bigAt} seed={6} />
        <ChoiceRow x={470} y={590} size={64} greenAt={bigAt + 6} start={bigAt} />
      </Win>
      <Chime start={end} />
      {/* L5: check strip */}
      <Win from={L5}>
        <Label x={960} y={170} start={w(4, 'check')} size={64} weight={900}>Check one</Label>
        <Label x={197} y={300} start={w(4, 'start')} size={48} color={MET}>start</Label>
        {chain.map(([v, key, s, ks], i) => {
          const x = 120 + i * 385;
          return (
            <div key={i}>
              <Chip x={x} y={380} start={s} color={i === 4 ? OK : GRN} soft={i !== 4} size={80}>{v}</Chip>
              {key && <Chip x={x - 204} y={402} start={ks} color={key === '×2' ? GRN : VIO} size={52}>{key}→</Chip>}
            </div>
          );
        })}
      </Win>
    </>
  );
};

// ---------- solution 2: count the doubles ----------
const RK = (k: number) => 235 + k * 108;
const KeyStrip: React.FC<{ x: number; y: number; keys: ('a' | 'd')[]; start: number }> = ({ x, y, keys, start }) => {
  const f = useCurrentFrame();
  return (
    <>
      {keys.map((k, i) => {
        const s = start + i * 4;
        if (f < s) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * 78, top: y, width: 72, height: 76, borderRadius: 16, background: k === 'a' ? VIO : GRN, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, s)})` }}>{k === 'a' ? '+3' : '×2'}</div>
        );
      })}
    </>
  );
};
const StartCirc: React.FC<{ x: number; y: number; v: string; start: number; color?: string }> = ({ x, y, v, start, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 80, height: 80, boxSizing: 'border-box', borderRadius: '50%', border: `6px solid ${color}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${pop(f, start)})` }}>{v}</div>
  );
};
const A = 'a' as const, D = 'd' as const;

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L2 = at(scene, 1), L3 = at(scene, 2), L9 = at(scene, 11);
  const sx = 370; // start circle x
  const frame = (
    <>
      <div style={{ position: 'absolute', left: 20, top: 212, width: 1880, height: 620, boxSizing: 'border-box', background: '#fff', border: `4px solid ${C.line}`, borderRadius: 30 }} />
      {[1, 2, 3, 4].map((k) => <div key={k} style={{ position: 'absolute', left: 36, top: RK(k) - 4, width: 1848, height: 3, background: '#eef0f5' }} />)}
      <Label x={960} y={140} start={w(0, 'sort')} size={56} weight={900}>sort by doubles</Label>
    </>
  );
  const count = (k: number, n: number, s: number) => <Bdg x={1868} y={RK(k) + 50} n={n} start={s} />;
  const rowLabel = (k: number, text: string, s: number) => <Label x={110} y={RK(k) + 22} center={false} start={s} size={48} weight={900}>{text}</Label>;
  const note = (k: number, text: string, s: number) => <Label x={1205} y={RK(k) + 22} center={false} start={s} size={48} color={C.ink}>{text}</Label>;
  const k0 = w(2, 'four');
  const ex = w(1, 'double');
  const bracketAt = w(1, 'doubles');
  const ladder: [number, string, number][] = [[0, '3', w(1, 'three')], [1, '6', w(1, 'six')], [2, '12', w(1, 'twelve')], [3, '24', w(1, 'twenty-four')]];
  return (
    <>
      <Win from={0} to={L2}>{frame}</Win>
      <Win from={L3} to={L9}>{frame}</Win>
      {/* L2: why a double makes an add worth more */}
      <Win from={0} to={L3}>
        <KeyStrip x={250} y={330} keys={[A, D]} start={ex} />
        {f >= bracketAt && (
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
            <path d="M 364 318 C 364 248 286 248 286 318" fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" opacity={ease(f, bracketAt, 10)} />
            <path d="M 268 298 L 286 324 L 308 300" fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, bracketAt + 8, 6)} />
          </svg>
        )}
        <Label x={340} y={440} start={bracketAt} size={52} color={VIO}>the add doubles too</Label>
        <Chip x={340} y={510} center start={ladder[1][2]} color={VIO} soft size={64}>+3 is worth 6</Chip>
        {ladder.map(([j, v, s]) => (
          <div key={j}>
            <Label x={900} y={240 + j * 120} center={false} start={s} size={56}>before {j} {j === 1 ? 'double' : 'doubles'}:</Label>
            <Chip x={1500} y={232 + j * 120} start={s} color={VIO} size={64}>{v}</Chip>
          </div>
        ))}
      </Win>
      {/* L3: 0 doubles */}
      <Win from={L3} to={L9}>
        {rowLabel(0, '0 doubles', w(2, 'no'))}
        <KeyStrip x={sx + 90} y={RK(0) + 12} keys={[A, A, A, A]} start={k0} />
        <StartCirc x={sx} y={RK(0) + 10} v="28" start={w(2, 'twenty-eight')} />
        <Eq x={840} y={RK(0) + 10} parts={[[T`4 \times 3 =`, w(2, 'four')], [T`12`, w(2, 'twelve')]]} />
        <Eq x={1290} y={RK(0) + 10} parts={[[T`40 - 12 =`, w(2, 'forty')], [T`28`, w(2, 'twenty-eight')]]} />
        {count(0, 1, w(10, 'one'))}
        {/* L4: 1 double */}
        {rowLabel(1, '1 double', w(3, 'one'))}
        <Label x={sx} y={RK(1) + 22} center={false} start={w(3, 'before')} end={w(4, 'zero')} size={48} color={C.muted}>before ×2: worth 6 · after: worth 3</Label>
        <Label x={sx} y={RK(1) + 22} center={false} start={w(4, 'zero')} end={w(5, 'that')} size={48} color={C.muted}>0 or 2 adds after ×2</Label>
        {note(1, '40 − adds must be even', w(4, 'forty'))}
        <KeyStrip x={sx + 90} y={RK(1) + 12} keys={[A, D, A, A]} start={w(5, 'that')} />
        <StartCirc x={sx} y={RK(1) + 10} v="14" start={w(5, 'fourteen')} />
        <KeyStrip x={sx + 90 + 410} y={RK(1) + 12} keys={[A, A, A, D]} start={w(5, 'and', 0, 0)} />
        <StartCirc x={sx + 410} y={RK(1) + 10} v="11" start={w(5, 'eleven')} />
        {count(1, 2, w(10, 'two', 0))}
        {/* L5: 2 doubles */}
        {rowLabel(2, '2 doubles', w(6, 'two'))}
        <Label x={sx} y={RK(2) + 22} center={false} start={w(6, 'only')} end={w(7, 'start', 0)} size={48} color={C.muted}>6 + 6 = 12 · 12 + 12 = 24</Label>
        {note(2, '40 − adds: multiple of 4', w(6, 'multiple'))}
        <KeyStrip x={sx + 90} y={RK(2) + 12} keys={[D, A, A, D]} start={w(7, 'start', 0)} />
        <StartCirc x={sx} y={RK(2) + 10} v="7" start={w(7, 'seven')} />
        <KeyStrip x={sx + 90 + 410} y={RK(2) + 12} keys={[A, A, D, D]} start={w(7, 'start', 1)} />
        <StartCirc x={sx + 410} y={RK(2) + 10} v="4" start={w(7, 'four')} />
        {count(2, 2, w(10, 'two', 1))}
        {/* L7: 3 doubles */}
        {rowLabel(3, '3 doubles', w(8, 'three'))}
        <Label x={sx} y={RK(3) + 22} center={false} start={w(8, 'first')} end={w(9, 'begins')} size={48} color={C.muted}>add first: worth 24</Label>
        {note(3, '40 − add = multiple of 8', w(9, 'forty'))}
        <KeyStrip x={sx + 90} y={RK(3) + 12} keys={[A, D, D, D]} start={w(9, 'begins')} />
        <StartCirc x={sx} y={RK(3) + 10} v="2" start={w(9, 'two')} />
        {count(3, 1, w(10, 'one', 1))}
        {/* L8: 4 doubles */}
        {rowLabel(4, '4 doubles', w(10, 'four'))}
        <Eq x={sx} y={RK(4) + 2} parts={[[T`\dfrac{40}{16}`, w(10, 'forty')]]} size={60} />
        <Label x={sx + 190} y={RK(4) + 22} center={false} start={w(10, 'whole')} size={48} color={RED}>not whole ✗</Label>
        <Eq x={880} y={RK(4) + 12} parts={[[T`1 +`, w(10, 'one', 0)], [T`2 +`, w(10, 'two', 0)], [T`2 +`, w(10, 'two', 1)], [T`1 =`, w(10, 'one', 1)], [T`6`, w(10, 'six')]]} size={60} />
        <Chip x={1450} y={RK(4) + 8} start={w(10, 'same')} color={OK} size={56}>same 6!</Chip>
      </Win>
      <Win from={L9}>
        <Label x={960} y={290} start={w(11, 'pick')} size={72} weight={900}>When to use it</Label>
        <Chip x={960} y={440} center start={w(11, 'when')} color={VIO} soft size={60}>big target → a tree gets too wide</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const MT: TF = (x, y) => [760 + (x - 340) * 0.72, 190 + (y - 100) * 0.78];
const TRAP_CHIPS: [string, string][] = [['A', '4'], ['B', '5'], ['D', '7'], ['E', '8']];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const starts = [0, at(scene, 2), at(scene, 4), at(scene, 6)];
  const ends = [at(scene, 2), at(scene, 4), at(scene, 6), INF];
  const active = starts.findIndex((s, i) => f >= s - 1 && f < ends[i]);
  const struck = [w(1, 'but'), w(3, 'but'), w(5, 'out'), w(7, 'one')];
  const all = Object.fromEntries(MAIN.map((n) => [n.id, -100])) as Record<string, number>;
  const modsA: Record<string, Mod> = {
    '17b': { strike: w(1, 'seventeen') },
    '7b': { strike: w(1, 'seven') },
    '14b': { fade: w(1, 'fourteen') },
    '28': { out: w(1, 'fourteen', 0, 10) },
    '11': { out: w(1, 'fourteen', 0, 10) },
    '4': { out: w(1, 'fourteen', 0, 10) },
    '2': { out: w(1, 'fourteen', 0, 10) },
  };
  const [gx, gy] = MT(1800, 690);
  const [fx, fy] = MT(1660, 550);
  const gAt = w(4, 'two');
  const row3y = MT(0, 550)[1];
  const dots = Array.from({ length: 8 }, (_, i) => i);
  const cardBox = (i: number, children: React.ReactNode) => (
    <Win from={starts[i]} to={ends[i]}>
      <div style={{ position: 'absolute', left: 30, top: 250, width: 690, height: 430, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      {children}
    </Win>
  );
  return (
    <>
      {/* choice chips: the voiced one at full opacity */}
      {TRAP_CHIPS.map(([l, v], i) => (
        <div key={l} style={{ position: 'absolute', left: 30 + i * 175, top: 150, width: 160, boxSizing: 'border-box', textAlign: 'center', background: active === i ? '#fff' : C.card, border: `5px solid ${active === i ? RED : 'transparent'}`, borderRadius: 18, padding: '6px 0', fontSize: 52, fontWeight: 900, color: C.ink, opacity: active === i ? 1 : 0.35, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
          <span style={{ color: C.muted, marginRight: 10 }}>{l}</span>{v}
          {active === i && f >= struck[i] && <div style={{ position: 'absolute', left: -6, top: 36, width: 172 * ease(f, struck[i], 12), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-6deg)', transformOrigin: '0 50%' }} />}
        </div>
      ))}
      {/* mini tree */}
      <Tree nodes={MAIN} shown={all} mods={f < starts[1] ? modsA : {}} stubs={{}} r={38} font={48} ew={6} tf={MT} />
      {/* B: row 3 band */}
      <Win from={w(2, 'row')} to={at(scene, 4)}>
        <div style={{ position: 'absolute', left: 735, top: row3y - 50, width: 1150, height: 100, boxSizing: 'border-box', border: `6px solid ${RED}`, borderRadius: 50, background: 'rgba(239,67,67,0.10)' }} />
      </Win>
      {/* D: the half of 5 */}
      <Win from={w(4, 'halved')} to={at(scene, 6)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={fx} y1={fy} x2={fx + (gx - fx) * ease(f, w(4, 'halved'), 14)} y2={fy + (gy - fy) * ease(f, w(4, 'halved'), 14)} stroke={GRN} strokeWidth={6} strokeDasharray="12 10" strokeLinecap="round" />
        </svg>
        {f >= gAt && (
          <div style={{ position: 'absolute', left: gx - 44, top: gy - 44, width: 88, height: 88, boxSizing: 'border-box', borderRadius: '50%', border: `6px dashed ${RED}`, background: '#fff', color: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${pop(f, gAt)})` }}>2½</div>
        )}
        {f >= w(5, 'out') && <div style={{ position: 'absolute', left: gx - 54, top: gy - 5, width: 108 * ease(f, w(5, 'out'), 10), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-35deg)', transformOrigin: '50% 50%' }} />}
        <Chip x={gx} y={gy + 70} center start={w(4, 'counted')} end={w(5, 'so')} color={RED} size={52}>7?</Chip>
      </Win>
      {/* E: a fifth row of eight */}
      <Win from={w(6, 'row', 1)}>
        {dots.map((i) => {
          const s = w(6, 'holds') + i * 3;
          return f >= s ? <div key={i} style={{ position: 'absolute', left: 850 + i * 138 - 24, top: 790 - 24 - 26, width: 48, height: 48, borderRadius: '50%', background: '#b6bccb', transform: `scale(${pop(f, s)})` }} /> : null;
        })}
      </Win>
      {/* cards */}
      {cardBox(0, (
        <>
          <Label x={60} y={285} center={false} w={630} start={w(0, 'crossed')} size={52}>Cross out numbers seen in an <span style={{ color: RED }}>earlier row</span></Label>
          <Tag x={60} y={500} w={630} start={w(1, 'but')} color={AMB}>new row = new number of presses</Tag>
        </>
      ))}
      {cardBox(1, (
        <>
          <Label x={60} y={285} center={false} w={630} start={w(2, 'stopped')} size={52}>Stopped one row <span style={{ color: RED }}>early</span></Label>
          <Tag x={60} y={400} w={630} start={w(2, 'five', 1)} color={RED}>row 3: 5 numbers</Tag>
          <Tag x={60} y={500} w={630} start={w(3, 'three', 1)} color={AMB}>3 presses back, not 4</Tag>
        </>
      ))}
      {cardBox(2, (
        <>
          <Label x={60} y={285} center={false} w={630} start={w(4, 'halved')} size={52}>Also halved <span style={{ color: RED }}>5</span> and counted it</Label>
          <Tag x={60} y={500} w={630} start={w(5, 'whole')} color={AMB}>start must be whole</Tag>
        </>
      ))}
      {cardBox(3, (
        <>
          <Label x={60} y={285} center={false} w={630} start={w(6, 'went')} size={52}>Went one row <span style={{ color: RED }}>too far</span></Label>
          <Tag x={60} y={400} w={630} start={w(6, 'eight', 1)} color={RED}>8 numbers</Tag>
          <Tag x={60} y={500} w={630} start={w(7, 'five')} color={AMB}>5 presses, not 4</Tag>
        </>
      ))}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tw = wd(scene, 1, 'twenty-six');
  const ex = wd(scene, 0, 'exactly');
  const three = wd(scene, 0, 'three', 1);
  return (
    <>
      <Calc cx={620} cy={480} scale={1.05} screen={f >= tw ? '26' : ''} dots={[three, three + 5, three + 10]} />
      <Chip x={1380} y={290} center start={ex} color={VIO} soft size={64}>Same keys</Chip>
      <Chip x={1380} y={400} center start={three} color={GRN} size={64}>3 presses</Chip>
      <Chip x={1380} y={560} center start={wd(scene, 1, 'how')} color={VIO} soft size={80}>start = ?</Chip>
      <Chip x={1380} y={700} center start={wd(scene, 1, 'how')} color={GRN} size={64}>How many starts?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} x={60} variant />
    <Countdown scene={scene} seconds={5} x={1580} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const shown: Record<string, number> = {
    '26': w(0, 'twenty-six'), '23': w(0, 'twenty-three'), '13': w(0, 'thirteen'),
    '20': w(1, 'twenty'), '10a': w(1, 'ten'),
    '17': w(2, 'seventeen'), '10b': w(2, 'ten', 0), '7': w(2, 'seven'), '5': w(2, 'five'),
  };
  const mods: Record<string, Mod> = {
    '10a': { glow: w(3, 'ten') }, '10b': { glow: w(3, 'ten') },
  };
  const rowRead = [w(3, 'seventeen'), w(3, 'ten', 1), w(3, 'seven'), w(3, 'five')];
  ['17', '10b', '7', '5'].forEach((id, i) => {
    mods[id] = { ...(mods[id] ?? {}), pulse: rowRead[i] };
  });
  const L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const r3 = ['17', '10b', '7', '5'].map((id) => VAR.find((n) => n.id === id)!);
  const vy = [160, 330, 500, 670];
  return (
    <>
      <MiniLegend />
      <RowLabel y={vy[0]} start={shown['26']}>26</RowLabel>
      <RowLabel y={vy[1]} start={w(0, 'back')}>1 back</RowLabel>
      <RowLabel y={vy[2]} start={w(1, 'back')}>2 back</RowLabel>
      <RowLabel y={vy[3]} start={w(2, 'back')}>3 back</RowLabel>
      <Tree nodes={VAR} shown={shown} mods={mods} stubs={{ '23': w(1, 'twenty'), '13': w(1, 'odd') }} />
      <Chip x={1650} y={520} center start={w(3, 'keep')} end={L5} color={OK} size={64}>Keep it!</Chip>
      {r3.map((n, i) => (
        <Bdg key={n.id} x={n.x} y={775} n={i + 1} start={L5 + i * 7} />
      ))}
      <AnsBadge x={1670} y={470} value="4" unit="starts" start={L5 + 30} />
      <Confetti x={1670} y={470} start={L5 + 30} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={240} start={wd(scene, 0, 'when')} end={L2} size={80} weight={900}>Know the end?</Label>
      <Label x={960} y={360} start={wd(scene, 0, 'work')} end={L2} size={72} weight={900} color={GRN}>Work backward</Label>
      <Chip x={960} y={500} center start={wd(scene, 0, 'list')} end={L2} color={VIO} soft size={60}>list every number that could come before</Chip>
      <Label x={960} y={240} start={wd(scene, 1, 'number')} end={L3 + 400} size={72} weight={900}>Same number, new row?</Label>
      <Chip x={960} y={370} center start={wd(scene, 1, 'stays')} end={L3 + 400} color={OK} size={72}>Keep it!</Chip>
      <Label x={960} y={510} start={wd(scene, 1, 'different')} end={L3 + 400} size={56} weight={800} color={C.muted}>a different number of presses</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Happy pressing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-undo': SolUndo,
  'sol1-rows': SolRows,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the calculator showing 40, a "?" start node with a dashed arrow in. No answer, no tree, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Where Did', 'Ben', <span key="u" style={{ color: RED }}>Begin?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 600 }}>
      <div style={{ position: 'absolute', left: 0, top: 200, width: 170, height: 170, boxSizing: 'border-box', borderRadius: '50%', border: `10px dashed ${VIO}`, background: '#fff', color: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900 }}>?</div>
      <svg width={680} height={600} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d="M 185 285 L 270 285" fill="none" stroke={VIO} strokeWidth={12} strokeDasharray="22 16" strokeLinecap="round" />
        <path d="M 252 255 L 290 285 L 252 315" fill="none" stroke={VIO} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: 'absolute', left: 300, top: 60, width: 360, height: 480, transform: 'scale(1)', transformOrigin: '0 0' }}>
        <CalcBody screen="40" dots={[-50, -50, -50, -50]} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
