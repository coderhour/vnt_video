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

export const SLUG = '2026-12-24-league-point-totals';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const GT = 'rgba(33, 196, 93, 0.18)';
const RED = C.red;
const MET = '#8d9ab3';
const INK = C.ink;
const SHC = [GRN, VIO, C.amber, C.blue, '#ff6fa8'];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when the phrase isn't spoken. */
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
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; strike?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, strike = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)'}}>
      {children}
      {f >= strike && <div style={{ position: 'absolute', left: 10, right: 10, top: '50%', height: 8, marginTop: -4, borderRadius: 4, background: RED, transform: `scaleX(${ease(f, strike, 8)})`, transformOrigin: '0 50%' }} />}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; strike?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, strike = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <span style={{ textDecoration: f >= strike ? 'line-through' : 'none', textDecorationColor: RED, textDecorationThickness: 8 }}>{children}</span>
    </div>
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
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, size * 0.58), fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- teams and games ----------
/** A team: a coloured shield (no letters), optionally with a number on it. */
const Shield: React.FC<{ x: number; y: number; size?: number; color: string; start: number; end?: number; text?: string }> = ({ x, y, size = 120, color, start, end = INF, text }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size * 1.15, transform: `scale(${Math.min(1.08, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), filter: 'drop-shadow(0 6px 10px rgba(30,40,80,0.2))' }}>
      <svg width={size} height={size * 1.15} viewBox="0 0 100 115">
        <path d="M50 4 L92 16 V56 C92 86 70 105 50 111 C30 105 8 86 8 56 V16 Z" fill={color} stroke="#fff" strokeWidth={5} strokeLinejoin="round" />
        <path d="M50 18 L78 26 V56 C78 76 64 90 50 96 Z" fill="rgba(255,255,255,0.18)" />
      </svg>
      {text && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingBottom: size * 0.06, fontSize: Math.max(48, size * 0.46), fontWeight: 900, color: '#fff' }}>{text}</div>}
    </div>
  );
};

/** A line between two points that draws itself. */
const Edge: React.FC<{ a: [number, number]; b: [number, number]; start: number; color?: string; width?: number }> = ({ a, b, start, color = MET, width = 9 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 14);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={width} strokeLinecap="round" />
    </svg>
  );
};

const ringPts = (n: number, cx: number, cy: number, r: number): [number, number][] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((-90 + (i * 360) / n) * Math.PI) / 180;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });

/** A game: its points (v0, or v1 after each toggle). 3 = a winner, 2 = a tie (1 + 1). */
const GameTile: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; v0?: string; v1?: string; toggles?: number[]; end?: number; size?: number }> = ({
  x, y, w = 170, h = 110, start, v0 = '3', v1 = '2', toggles = [], end = INF, size = 68,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = toggles.filter((t) => f >= t).length;
  const last = k ? toggles[k - 1] : -99;
  const p = k ? ease(f, last, 10) : 1;
  const state = (p < 0.5 ? k - 1 : k) % 2;
  const sx = k ? Math.abs(1 - 2 * p) : 1;
  const tie = state === 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, background: tie ? VT : GT, border: `6px solid ${tie ? VIO : OK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: tie ? VIO : OK,
      transform: `scale(${Math.min(1.06, pop(f, start))}) scaleX(${Math.max(0.05, sx)})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 4px 12px rgba(30,40,80,0.10)' }}>
      {state === 1 ? v1 : v0}
    </div>
  );
};

/** One big number that shows the latest value whose frame has passed. */
const Readout: React.FC<{ x: number; y: number; vals: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, vals, size = 150, color = INK, end = INF }) => {
  const f = useCurrentFrame();
  const act = vals.filter(([, a]) => f >= a);
  if (!act.length || f >= end) return null;
  const [t, a] = act[act.length - 1];
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${0.85 + 0.15 * Math.min(1, pop(f, a))})`, fontSize: size, fontWeight: 900, color, lineHeight: 1, opacity: 1 - ease(f, end - 7, 7) }}>{t}</div>;
};

/** A row of cells (ties row, totals row). */
type CellDef = { t: string; at: number; col?: string };
const CellRow: React.FC<{ y: number; items: CellDef[]; x0?: number; step?: number; w?: number; pulses?: [number, number][]; keep?: number[]; end?: number }> = ({
  y, items, x0 = 290, step = 135, w = 120, pulses = [], keep = [], end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {items.map((it, i) => {
        if (f < it.at) return null;
        const pl = pulses.find(([c, s]) => c === i && f >= s && f < s + 22);
        const pv = pl ? Math.sin((Math.PI * (f - pl[1])) / 22) : 0;
        const kept = keep.includes(i) && f >= it.at + 10;
        const col = it.col ?? INK;
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * step, top: y, width: w, height: 86, boxSizing: 'border-box', borderRadius: 18, background: kept || pv > 0.1 ? VT : '#fff', border: `5px solid ${kept || pv > 0.1 ? VIO : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: col,
            transform: `scale(${Math.min(1.08, pop(f, it.at)) * (1 + 0.15 * pv)})`, boxShadow: '0 3px 8px rgba(30,40,80,0.08)' }}>{it.t}</div>
        );
      })}
    </div>
  );
};

// ---------- question card and the five value chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number }> = ({ x = 60, y = 150, w, sz, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Five teams each play every other team once. A win gives 3 points, a loss gives 0, and a tie gives each team 1 point. How many different values are possible for the total number of points earned by all the teams?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['10', '11', '20', '21', '30'];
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

/** The "total = ?" box all the points flow into. */
const TotalBox: React.FC<{ x: number; y: number; w?: number; h?: number; start: number }> = ({ x, y, w = 340, h = 150, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `6px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, fontSize: 56, fontWeight: 900, color: INK, transform: `scale(${Math.min(1.06, pop(f, start))})`, boxShadow: '0 6px 18px rgba(30,40,80,0.12)' }}>
      total <span style={{ color: VIO, fontSize: 84 }}>?</span>
    </div>
  );
};

const TeamsRow: React.FC<{ n?: number; x0: number; step: number; y: number; size: number; start: number; gap?: number }> = ({ n = 5, x0, step, y, size, start, gap = 5 }) => (
  <>
    {Array.from({ length: n }, (_, i) => <Shield key={i} x={x0 + i * step} y={y} size={size} color={SHC[i]} start={start + i * gap} />)}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tUp = wf(scene, 0, 'add');
  return (
    <>
      <TeamsRow x0={250} step={190} y={450} size={130} start={3} gap={4} />
      {SHC.map((c, i) => {
        const s = tUp + i * 5;
        const p = ease(f, s, 26);
        if (f < s) return null;
        return <div key={i} style={{ position: 'absolute', left: 250 + i * 190 + (1380 - 250 - i * 190) * p - 28, top: 570 + (440 - 570) * p - 28 + (i - 2) * (-20) * p, width: 56, height: 56, borderRadius: '50%', background: c, border: '5px solid #fff', opacity: 1 - ease(f, s + 26, 4), boxShadow: '0 4px 10px rgba(30,40,80,0.2)' }} />;
      })}
      <TotalBox x={1280} y={380} w={400} h={170} start={3} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 4, 'ten'), wf(scene, 4, 'eleven'), wf(scene, 4, 'twenty'), wf(scene, 4, 'twenty one'), wf(scene, 4, 'thirty')];
  return (
    <>
      <QCard w={1800} sz={48} start={8} />
      <ChoiceRow x={60} y={410} size={52} pulses={pulses} start={8} />
      <TeamsRow x0={160} step={200} y={730} size={120} start={wf(scene, 1, 'five')} />
      <Chip x={440} y={540} center start={wf(scene, 2, 'win')} color={OK} size={52}>win → 3</Chip>
      <Chip x={960} y={540} center start={wf(scene, 2, 'loss')} color={MET} size={52}>loss → 0</Chip>
      <Chip x={1480} y={540} center start={wf(scene, 2, 'tie')} color={VIO} size={52}>tie → 1 each</Chip>
      <TotalBox x={1330} y={690} w={420} h={140} start={wf(scene, 3, 'total')} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tAdd = wf(scene, 0, 'add');
  return (
    <>
      <QCard w={1800} sz={48} start={0} />
      <ChoiceRow x={60} y={410} size={52} start={0} />
      <TeamsRow x0={160} step={200} y={730} size={120} start={0} gap={0} />
      <TotalBox x={1330} y={680} w={420} h={150} start={0} />
      {[0, 1, 2, 3, 4].map((i) => {
        const s = tAdd + i * 8;
        if (f < s) return null;
        const p = ease(f, s, 24);
        const x = 160 + i * 200 + (1540 - 160 - i * 200) * p;
        return <div key={i} style={{ position: 'absolute', left: x - 70, top: 625 + 55 * p, width: 140, height: 60, borderRadius: 14, background: '#fff', border: `5px solid ${SHC[i]}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: SHC[i], opacity: 1 - ease(f, s + 24, 6) }}>score</div>;
      })}
      <Label x={1540} y={590} start={wf(scene, 1, 'how many')} size={52} color={VIO}>different totals?</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} sz={48} />
    <ChoiceRow x={60} y={560} size={48} />
    <TeamsRow x0={140} step={150} y={745} size={100} start={0} gap={0} />
    <TotalBox x={920} y={685} w={330} h={120} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: games ----------
const Games: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const P = ringPts(5, 620, 490, 225);
  const edges: [number, number][] = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]];
  const tPlays = wf(scene, 0, 'plays');
  const tCard = wf(scene, 2, 'winner');
  return (
    <>
      <Win from={0} to={L[2]}>
        {edges.map(([a, b], k) => <Edge key={k} a={P[a]} b={P[b]} start={k < 4 ? tPlays + k * 10 : L[1] + 8 + (k - 4) * 12} color={k < 4 ? VIO : MET} />)}
        {P.map((p, i) => <Shield key={i} x={p[0]} y={p[1]} size={110} color={SHC[i]} start={4 + i * 5} />)}
        <Label x={1120} y={290} center={false} start={wf(scene, 0, 'the other')} size={56} color={VIO}>each team plays the other 4</Label>
        <EqSplit x={1120} y={380} end={L[2]} size={84} parts={[[T`5 \times`, L[1]], [T`4`, wf(scene, 1, 'four')], [T`= 20`, wf(scene, 1, 'twenty')]]} />
        <Chip x={1120} y={520} start={wf(scene, 1, 'twice')} end={L[2]} color={VIO} soft size={52}>each game counted twice</Chip>
        <Chip x={1120} y={650} start={wf(scene, 1, 'ten games')} end={L[2]} color={OK} size={64}>10 games</Chip>
      </Win>
      <Win from={L[2]} to={INF}>
        <Card x={140} y={250} w={760} h={420} start={0} color="#cfd4e2" />
        <Card x={1020} y={250} w={760} h={420} start={0} color="#cfd4e2" />
        <Card x={1020} y={250} w={760} h={420} start={wf(scene, 3, 'tied')} color={VIO} />
        <Chip x={170} y={275} start={tCard} color={OK} size={52}>a winner</Chip>
        <Chip x={1050} y={275} start={wf(scene, 2, 'tied')} color={VIO} size={52}>tied</Chip>
        <Shield x={370} y={440} size={130} color={OK} start={wf(scene, 2, 'three')} text="3" />
        <Shield x={670} y={440} size={130} color={MET} start={wf(scene, 2, 'three')} text="0" />
        <Label x={520} y={570} start={wf(scene, 2, 'points')} size={56}>game total: 3</Label>
        <Shield x={1250} y={440} size={130} color={VIO} start={wf(scene, 2, 'one plus')} text="1" />
        <Shield x={1550} y={440} size={130} color={C.amber} start={wf(scene, 2, 'plus one')} text="1" />
        <Label x={1400} y={570} start={wf(scene, 2, 'just two')} size={56} color={VIO}>game total: 2</Label>
        <EqSplit x={960} y={730} center size={76} parts={[[W('total depends on'), wf(scene, 3, 'depends')], [W('one thing:'), wf(scene, 3, 'just one')], [W('the number of ties'), wf(scene, 3, 'tied')]]} lastColor={VIO} />
      </Win>
    </>
  );
};

// ---------- solution 1: the ties ----------
const Ties: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const tx = (t: number) => 120 + (t % 5) * 190;
  const ty = (t: number) => 190 + Math.floor(t / 5) * 130;
  const tTen = wf(scene, 0, 'ten games');
  const t1 = wf(scene, 1, 'a tie', 1);
  const t2 = wf(scene, 2, 'two ties');
  const t3 = wf(scene, 3, 'keep going', 1);
  const t3end = wf(scene, 3, 'ties', 0, 0, 0);
  const flipAt = (t: number) => t3 + ((t - 2) * (t3end - t3 - 8)) / 7;
  const randA = (t: number) => L[4] + 40 + (((t * 7 + 3) % 10) * 14);
  const toggles = (t: number): number[] => {
    if (t === 0) return [t1, ...[randA(t), randA(t) + 50]];
    if (t === 1) return [t2, randA(t)];
    return [flipAt(t), randA(t), ...(t % 2 === 0 ? [randA(t) + 50] : [])];
  };
  // the ties row: 0..10, the totals row under it: 30..20
  const tz = wf(scene, 5, 'zero');
  const tOne = wf(scene, 5, 'one', 0, 0, 0);
  const tTwo = wf(scene, 5, 'two');
  const tSo = wf(scene, 5, 'and so on');
  const tT10 = wf(scene, 5, 'ten');
  const tieAt = (i: number) => (i === 0 ? tz : i === 1 ? tOne : i === 2 ? tTwo : i === 10 ? tT10 : tSo + (i - 3) * 4);
  const ties: CellDef[] = Array.from({ length: 11 }, (_, i) => ({ t: String(i), at: tieAt(i), col: VIO }));
  const t6 = wf(scene, 6, 'gives');
  const tots: CellDef[] = Array.from({ length: 11 }, (_, i) => ({ t: String(30 - i), at: t6 + i * 9 }));
  const sweep = wf(scene, 6, 'count');
  const pulses = Array.from({ length: 11 }, (_, i): [number, number] => [i, sweep + i * 3]);
  return (
    <>
      {Array.from({ length: 10 }, (_, t) => <GameTile key={t} x={tx(t)} y={ty(t)} start={tTen + t * 5} toggles={toggles(t)} />)}
      <EqSplit x={1180} y={236} end={L[1]} size={64} parts={[[T`10 \times 3 =`, wf(scene, 0, 'ten times')]]} />
      <EqSplit x={1180} y={236} end={L[4]} size={64} parts={[[T`10 \times 2 =`, wf(scene, 3, 'ten times')]]} />
      <Readout x={1600} y={200} end={L[5]} vals={[['30', wf(scene, 0, 'thirty')], ['?', t1], ['29', wf(scene, 1, 'twenty nine')], ['28', wf(scene, 2, 'twenty eight')], ['…', t3], ['20', wf(scene, 3, 'twenty')], ['?', L[4]]]} />
      <Label x={1600} y={360} start={wf(scene, 0, 'thirty')} end={L[5]} size={52} color={MET}>total</Label>
      <Chip x={1600} y={450} center start={wf(scene, 2, 'takes')} end={L[3]} color={VIO} size={56}>−1 per tie</Chip>
      <Label x={585} y={450} start={wf(scene, 4, 'any way')} end={L[5]} size={60} color={VIO}>any mix!</Label>
      <EqSplit x={120} y={500} end={L[4]} size={72} parts={[[T`30`, L[1]], [T`\to 29`, wf(scene, 1, 'twenty nine')], [T`\to 28`, wf(scene, 2, 'twenty eight')], [T`\to \cdots`, t3], [T`\to 20`, wf(scene, 3, 'twenty')]]} />
      <Label x={110} y={534} center={false} start={tz} size={52} color={MET}>ties</Label>
      <CellRow y={520} items={ties} x0={290} keep={[0]} pulses={pulses} />
      <Label x={90} y={654} center={false} start={t6} size={52} color={MET}>total</Label>
      <CellRow y={640} items={tots} x0={290} pulses={[]} />
      <Chip x={960} y={760} center start={wf(scene, 6, 'there are')} end={L[7]} color={VIO} size={56}>how many totals?</Chip>
      <Badge x={1500} y={290} value="11" start={L[7]} />
      <Confetti x={1500} y={290} start={L[7]} seed={11} />
      <ChoiceRow x={120} y={760} size={52} greenAt={L[7] + 6} start={L[7]} />
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- solution 2: the ends ----------
const NX = (v: number) => 260 + (v - 20) * 140;
const NY = 500;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const tEnd1 = wf(scene, 0, 'two ends');
  const tEnd2 = wf(scene, 0, 'ends');
  const tMid = wf(scene, 2, 'start');
  const tHop = wf(scene, 2, 'goes up');
  const hopStep = (k: number) => (k === 0 ? tHop : L[3] + 66 + (k - 1) * 7); // k = 0..9: hop onto 21 + k
  const reach = (k: number) => hopStep(k) + 14;
  const markerAt = (() => {
    if (f < wf(scene, 2, 'twenty')) return null;
    let v = 20;
    for (let k = 0; k < 10; k++) {
      if (f >= hopStep(k)) v = 21 + k;
      if (f >= hopStep(k) && f < reach(k)) { const q = ease(f, hopStep(k), 14); return NX(20 + k) + (NX(21 + k) - NX(20 + k)) * q; }
    }
    return NX(v);
  })();
  const filled = (v: number) => (v === 20 && f >= wf(scene, 2, 'twenty')) || (v > 20 && f >= reach(v - 21));
  return (
    <>
      <Win from={0} to={INF}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={NX(20) - 70} y1={NY} x2={NX(30) + 70} y2={NY} stroke="#cfd4e2" strokeWidth={10} strokeLinecap="round" opacity={ease(f, 0, 10)} />
          {Array.from({ length: 11 }, (_, i) => {
            const v = 20 + i;
            const end = i === 0 || i === 10;
            const vis = end ? f >= (i === 0 ? tEnd1 : tEnd2) : f >= tMid + i * 3;
            if (!vis) return null;
            return <circle key={v} cx={NX(v)} cy={NY} r={end ? 26 : 18} fill={filled(v) ? GRN : '#fff'} stroke={filled(v) ? GRN : end ? VIO : '#cfd4e2'} strokeWidth={8} />;
          })}
          {Array.from({ length: 10 }, (_, k) => {
            if (f < hopStep(k)) return null;
            const q = ease(f, hopStep(k), 14);
            const x1 = NX(20 + k), x2 = NX(21 + k), mx = (x1 + x2) / 2;
            return <path key={k} d={`M ${x1} ${NY - 30} Q ${mx} ${NY - 100} ${x2} ${NY - 30}`} pathLength={1} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - q} />;
          })}
        </svg>
        {markerAt !== null && <div style={{ position: 'absolute', left: markerAt - 24, top: NY - 24, width: 48, height: 48, borderRadius: '50%', background: VIO, border: '6px solid #fff', boxShadow: '0 4px 12px rgba(30,40,80,0.3)', zIndex: 2 }} />}
        <Label x={NX(20)} y={540} start={wf(scene, 1, 'twenty')} size={64} color={VIO}>20</Label>
        <Label x={NX(30)} y={540} start={wf(scene, 1, 'thirty')} size={64} color={VIO}>30</Label>
        <Label x={NX(20)} y={620} start={wf(scene, 1, 'at least')} end={L[2]} size={52} color={MET}>at least</Label>
        <Label x={NX(30)} y={620} start={wf(scene, 1, 'at most')} end={L[2]} size={52} color={MET}>at most</Label>
        <Label x={NX(20) + 70} y={345} start={wf(scene, 2, 'exactly')} size={56} color={VIO}>+1</Label>
        <Chip x={960} y={250} center start={wf(scene, 1, 'two or three')} end={L[2]} color={VIO} soft size={52}>each game: 2 or 3</Chip>
        <GameTile x={880} y={240} start={wf(scene, 2, 'give')} end={L[3]} toggles={[0, wf(scene, 2, 'winner')]} />
        <Chip x={960} y={640} center start={wf(scene, 3, 'no gaps')} end={L[4]} color={OK} size={56}>no gaps!</Chip>
        <EqSplit x={960} y={720} center size={80} parts={[[W('10 steps'), wf(scene, 4, 'ten steps')], [W('+ 1 start'), wf(scene, 4, 'starting')], [W('= 11'), wf(scene, 4, 'eleven')]]} lastColor={OK} />
        <Chip x={960} y={250} center start={wf(scene, 5, 'smallest')} color={VIO} soft size={52}>walk from smallest to biggest</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const hdr = (l: string, v: string, a: number, e: number, strike: number) => (
    <Chip x={140} y={272} start={a} end={e} color={RED} soft size={56} strike={strike}>{l} {v}</Chip>
  );
  const sl = (i: number) => 170 + i * 140;
  const bar = (k: number) => 260 + k * 140;
  const line = (hot: number, valLab: string, name: string, tName: number, dx: number) => (
    <>
      {Array.from({ length: 11 }, (_, k) => <Dot key={k} x={bar(k)} y={520} size={k === hot ? 120 : 70} value={k === hot ? valLab : ''} start={0} color={k === hot ? RED : '#cfd4e2'} />)}
      <Label x={bar(hot) + dx} y={605} start={tName} size={52} color={RED}>{name}</Label>
    </>
  );
  return (
    <>
      <Card x={100} y={250} w={1720} h={570} start={0} />
      {hdr('A', '10', 0, L[1], L[1] - 30)}
      {hdr('D', '21', L[1], L[2], L[2] - 30)}
      {hdr('C', '20', L[2], L[3], L[3] - 30)}
      {hdr('E', '30', L[3], INF, wf(scene, 3, 'same'))}
      {/* A: the zero is missing */}
      <Win from={L[0] + wf(scene, 0, 'counted')} to={L[1]}>
        {Array.from({ length: 11 }, (_, i) => {
          const show = i > 0;
          return (
            <div key={i} style={{ position: 'absolute', left: sl(i), top: 440, width: 130, height: 90, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `5px ${show ? 'solid #cfd4e2' : `dashed ${MET}`}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: VIO, opacity: show ? 1 : 0.7 }}>{show ? i : ''}</div>
          );
        })}
      </Win>
      <Label x={960} y={355} start={L[0] + wf(scene, 0, 'counted')} end={L[1]} size={52} color={MET}>number of ties</Label>
      <Dot x={sl(0) + 65} y={485} value="0" start={wf(scene, 0, 'zero ties')} end={L[1]} color={OK} size={104} />
      <Label x={960} y={600} start={wf(scene, 0, 'one more')} end={L[1]} size={64} color={OK}>one more total!</Label>
      {/* D: every game counted twice */}
      <Label x={960} y={400} start={wf(scene, 1, 'counted')} end={L[2]} size={60} color={VIO}>each game counted twice</Label>
      <Label x={960} y={500} start={wf(scene, 1, 'twenty games')} end={L[2]} size={72} strike={wf(scene, 1, 'zero to')}>20 games</Label>
      <EqSplit x={960} y={620} center end={L[2]} size={92} color={RED} parts={[[W('0 to 20 ties'), wf(scene, 1, 'zero to')], [W('→ 21'), wf(scene, 1, 'zero to', 0, 6)]]} />
      {/* C: the smallest total is one end of the line */}
      <Win from={L[2]} to={L[3]}>
        {line(0, '20', 'smallest total', wf(scene, 2, 'smallest'), 120)}
        <Label x={960} y={700} start={wf(scene, 2, 'we want')} size={56} color={VIO}>we want: how many totals?</Label>
      </Win>
      {/* E: the biggest total */}
      <Win from={L[3]} to={INF}>
        {line(10, '30', 'biggest total', wf(scene, 3, 'biggest'), -120)}
        <Label x={960} y={700} start={wf(scene, 3, 'same')} size={60} color={RED}>same mix-up</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; x: number; y: number; t: [number, number, number] }> = ({ w, x, y, t }) => {
  const f = useCurrentFrame();
  const sp = (s: number, c: React.ReactNode) => <span style={{ opacity: ease(f, s, 10) }}>{c} </span>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
      {sp(t[0], 'Four teams each play every other team once. A win gives 4 points,')}
      {sp(t[1], 'a loss gives 0, and a tie gives each team 1 point.')}
      {sp(t[2], 'How many different values are possible for the total of all the points?')}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={132} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={60} y={242} w={1800} t={[wf(scene, 0, 'four teams'), at(scene, 1), at(scene, 2)]} />
    <TeamsRow n={4} x0={330} step={200} y={735} size={130} start={wf(scene, 0, 'four teams')} />
    <Chip x={400} y={532} center start={wf(scene, 0, 'four points')} color={OK} size={52}>win → 4</Chip>
    <Chip x={880} y={532} center start={wf(scene, 1, 'zero')} color={MET} size={52}>loss → 0</Chip>
    <Chip x={1380} y={532} center start={wf(scene, 1, 'one', 0, 0, 0)} color={VIO} size={52}>tie → 1 each</Chip>
    <TotalBox x={1280} y={660} w={420} h={150} start={wf(scene, 2, 'total')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={132} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard x={60} y={242} w={1240} t={[0, 0, 0]} />
    <TeamsRow n={4} x0={140} step={170} y={740} size={110} start={0} gap={0} />
    <TotalBox x={900} y={680} w={380} h={130} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const P = ringPts(4, 480, 520, 200);
  const edges: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3]];
  const tx = (k: number) => 150 + k * 180;
  const vt = [wf(scene, 3, 'twenty four'), wf(scene, 3, 'twenty two'), wf(scene, 3, 'twenty', 0, 0, 2), wf(scene, 3, 'eighteen'), wf(scene, 3, 'sixteen'), wf(scene, 3, 'fourteen'), wf(scene, 3, 'twelve')];
  const sx = (s: number) => 240 + s * 120;
  const tTie = wf(scene, 2, 'two points');
  const tTimes = wf(scene, 1, 'six times');
  return (
    <>
      <Win from={0} to={L[1]}>
        {edges.map(([a, b], k) => <Edge key={k} a={P[a]} b={P[b]} start={20 + k * 20} color={k < 4 ? MET : MET} />)}
        {P.map((p, i) => <Shield key={i} x={p[0]} y={p[1]} size={110} color={SHC[i]} start={2 + i * 4} />)}
        <EqSplit x={900} y={380} size={72} parts={[[T`4 \times 3`, wf(scene, 0, 'times')], [T`= 12`, wf(scene, 0, 'twelve')]]} />
        <EqSplit x={900} y={510} size={72} parts={[[T`12 \div 2 =`, wf(scene, 0, 'twice')], [T`6 \text{ games}`, wf(scene, 0, 'six')]]} lastColor={OK} />
      </Win>
      {Array.from({ length: 6 }, (_, k) => <GameTile key={k} x={tx(k)} y={230} start={wf(scene, 1, 'six games') + k * 5} v0="4" v1="2" toggles={k === 0 ? [tTie, L[3], vt[1]] : [vt[k + 1]]} />)}
      <EqSplit x={150} y={420} end={L[3]} size={72} parts={[[T`6 \times 4 =`, tTimes], [T`24`, wf(scene, 1, 'twenty four')]]} />
      <Chip x={1300} y={420} start={wf(scene, 2, 'takes')} end={L[3]} color={VIO} size={56}>−2 per tie</Chip>
      {Array.from({ length: 7 }, (_, k) => <Dot key={k} x={sx(2 * k)} y={640} value={String(24 - 2 * k)} start={vt[k]} color={OK} size={100} />)}
      {Array.from({ length: 6 }, (_, k) => (
        <Dot key={`o${k}`} x={sx(2 * k + 1)} y={640} value="✗" start={wf(scene, 4, 'odd') + k * 6} color={MET} size={90} />
      ))}
      <Label x={960} y={760} start={wf(scene, 4, "can't")} end={L[5]} size={56} color={RED}>odd totals can't happen</Label>
      <Badge x={1550} y={400} value="7" start={L[5]} />
      <Confetti x={1550} y={400} start={L[5]} seed={7} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const ties: CellDef[] = Array.from({ length: 11 }, (_, i) => ({ t: String(i), at: wf(scene, 1, 'values') + i * 4, col: VIO }));
  return (
    <>
      <EqSplit x={960} y={280} center size={84} end={L2 + 400} parts={[[W('total'), wf(scene, 0, 'total')], [W('depends on'), wf(scene, 0, 'depends')], [W('the number of ties'), wf(scene, 0, 'number')]]} lastColor={VIO} />
      <CellRow y={500} items={ties} x0={290} keep={[0]} end={L2} />
      <Label x={960} y={640} start={wf(scene, 1, 'zero')} end={L2} size={64} color={VIO}>start counting at 0</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Enjoy the games!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-games': Games,
  'sol1-ties': Ties,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): five teams around a "total ?" box. No answer, no choices.
export const Thumb: React.FC = () => {
  const P = ringPts(5, 330, 300, 195);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Add them', <span key="u" style={{ color: RED }}>ALL?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 640 }}>
        {P.map((p, i) => (
          <svg key={i} style={{ position: 'absolute', left: 0, top: 0 }} width={660} height={640}>
            <line x1={p[0]} y1={p[1] - 20} x2={330} y2={280} stroke={SHC[i]} strokeWidth={8} strokeLinecap="round" strokeDasharray="4 14" />
          </svg>
        ))}
        {P.map((p, i) => (
          <svg key={i} style={{ position: 'absolute', left: p[0] - 55, top: p[1] - 62 }} width={110} height={127} viewBox="0 0 100 115">
            <path d="M50 4 L92 16 V56 C92 86 70 105 50 111 C30 105 8 86 8 56 V16 Z" fill={SHC[i]} stroke="#fff" strokeWidth={5} strokeLinejoin="round" />
          </svg>
        ))}
        <div style={{ position: 'absolute', left: 330 - 100, top: 280 - 60, width: 200, height: 120, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `6px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color: VIO }}>?</div>
        <div style={{ position: 'absolute', left: 0, top: 570, display: 'flex', gap: 24 }}>
          <div style={{ background: OK, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 50, fontWeight: 900 }}>win 3</div>
          <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 50, fontWeight: 900 }}>tie 1 + 1</div>
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
