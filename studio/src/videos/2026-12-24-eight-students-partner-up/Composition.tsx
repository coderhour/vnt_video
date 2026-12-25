import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-eight-students-partner-up';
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
// students A-I
const SCOL = ['#3c83f6', '#f59e0b', '#14b8a6', '#ec4899', '#64748b', '#8b5cf6', '#0ea5a4', '#d97706', '#6366f1'];
const LET = 'ABCDEFGHI';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (words.json: voiced-span word timing). */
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
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- layout helpers ----------
const R8 = (i: number, y: number, sp = 187): [number, number] => [960 + (i - 3.5) * sp, y];
const BX = (b: number, n = 4, sp = 350) => 960 + (b - (n - 1) / 2) * sp;
type KF = [number, number, number][];
const place = (kf: KF, f: number): [number, number] => {
  if (f <= kf[0][0]) return [kf[0][1], kf[0][2]];
  for (let i = 1; i < kf.length; i++) {
    if (f < kf[i][0]) {
      const [f0, x0, y0] = kf[i - 1];
      const [f1, x1, y1] = kf[i];
      const t = ease(f, f0, Math.max(1, f1 - f0));
      return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
    }
  }
  const l = kf[kf.length - 1];
  return [l[1], l[2]];
};

// ---------- building blocks ----------
const Mv: React.FC<{ kf: KF; s?: number; start?: number; end?: number; z?: number; op?: number; children: React.ReactNode; after?: React.ReactNode }> = ({ kf, s = 1, start = 0, end = INF, z = 1, op = 1, children, after }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const [x, y] = place(kf, f);
  const p = ease(f, start, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 0, height: 0, opacity: p * op * (1 - ease(f, end - 7, 7)), zIndex: z }}>
      <div style={{ position: 'absolute', left: 0, top: 0, transform: `translate(-50%, -50%) scale(${s * (0.6 + 0.4 * Math.min(1, p))})` }}>{children}</div>
      {after}
    </div>
  );
};

/** The round student badge (letter on a colour), 110 px. */
const Dot: React.FC<{ id: number; ring?: string }> = ({ id, ring }) => (
  <div style={{ position: 'relative', width: 110, height: 110 }}>
    {ring && <div style={{ position: 'absolute', left: -10, top: -10, width: 130, height: 130, borderRadius: '50%', border: `8px solid ${ring}`, boxShadow: `0 0 26px ${ring}` }} />}
    <svg width={110} height={110} viewBox="0 0 110 110" style={{ position: 'absolute', left: 0, top: 0 }}>
      <circle cx={55} cy={55} r={52} fill={SCOL[id]} stroke="#fff" strokeWidth={4} />
      <text x={55} y={76} textAnchor="middle" fontSize={62} fontWeight={900} fill="#fff" fontFamily="Nunito, sans-serif">{LET[id]}</text>
    </svg>
  </div>
);

const NAMES = ['Ava', 'Ben', 'Cal', 'Dee'];
/** A student: moves along keyframes, optional name label, green ring during the `ring` windows (the chooser). */
const Stu: React.FC<{ id: number; kf: KF; s?: number; name?: boolean; nameEnd?: number; ring?: [number, number][]; ringColor?: string; start?: number; end?: number; dimFrom?: number }> = ({
  id, kf, s = 1, name = false, nameEnd = INF, ring = [], ringColor = GRN, start = 0, end = INF, dimFrom = INF,
}) => {
  const f = useCurrentFrame();
  const on = ring.some(([a, b]) => f >= a && f < b);
  return (
    <Mv kf={kf} s={s} start={start} end={end} op={f >= dimFrom ? 0.4 : 1} after={name && f < nameEnd ? (
      <div style={{ position: 'absolute', left: -100, top: 55 * s + 8, width: 200, textAlign: 'center', fontSize: 48, fontWeight: 900, lineHeight: 1.1, color: SCOL[id] }}>{NAMES[id]}</div>
    ) : null}>
      <Dot id={id} ring={on ? ringColor : undefined} />
    </Mv>
  );
};

/** Two students joined by a violet link, one group that moves together. */
const PairG: React.FC<{ a: number; b: number; kf: KF; s?: number; start?: number; end?: number; z?: number }> = ({ a, b, kf, s = 1, start = 0, end = INF, z = 1 }) => (
  <Mv kf={kf} s={s} start={start} end={end} z={z}>
    <div style={{ position: 'relative', width: 240, height: 110 }}>
      <div style={{ position: 'absolute', left: 55, top: 44, width: 130, height: 22, borderRadius: 11, background: VIO }} />
      <div style={{ position: 'absolute', left: 0, top: 0 }}><Dot id={a} /></div>
      <div style={{ position: 'absolute', left: 130, top: 0 }}><Dot id={b} /></div>
    </div>
  </Mv>
);

const TBox: React.FC<{ cx: number; cy: number; w?: number; h?: number; start?: number; end?: number; color?: string; dashed?: boolean }> = ({
  cx, cy, w = 300, h = 130, start = 0, end = INF, color = GRN, dashed = false,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const p = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 26, border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, background: color === RED ? 'rgba(239,67,67,0.07)' : 'rgba(12,194,129,0.07)', opacity: p * (1 - ease(f, end - 7, 7)), transform: `scale(${0.92 + 0.08 * p})` }} />
  );
};

/** A curved dashed link with an arrowhead (a choice being considered). */
const Arc: React.FC<{ x0: number; y0: number; x1: number; y1: number; c?: number; start: number; end?: number; color?: string; w?: number }> = ({
  x0, y0, x1, y1, c = 0, start, end = INF, color = VIO, w = 6,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2 - c;
  const ang = (Math.atan2(y1 - cy, x1 - cx) * 180) / Math.PI;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <path d={`M${x0},${y0} Q${cx},${cy} ${x1},${y1}`} fill="none" stroke={color} strokeWidth={w} strokeDasharray="14 10" strokeLinecap="round" />
      <polygon points="0,0 -28,-14 -28,14" fill={color} transform={`translate(${x1},${y1}) rotate(${ang})`} />
    </svg>
  );
};

/** A straight link between two points (under the badges), drawn on from the first point. */
const Link: React.FC<{ x0: number; y0: number; x1: number; y1: number; start: number; end?: number; color?: string; w?: number; q?: boolean; op?: number; curve?: number }> = ({
  x0, y0, x1, y1, start, end = INF, color = VIO, w = 14, q = false, op = 1, curve = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 - curve;
  const mx = 0.25 * x0 + 0.5 * cx + 0.25 * x1, my = 0.25 * y0 + 0.5 * cy + 0.25 * y1;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: op * (1 - ease(f, end - 7, 7)) }}>
        <path d={`M${x0},${y0} Q${cx},${cy} ${x1},${y1}`} pathLength={1} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray="1" strokeDashoffset={1 - p} />
      </svg>
      {q && <div style={{ position: 'absolute', left: mx - 30, top: my - 40, width: 60, textAlign: 'center', fontSize: 72, fontWeight: 900, color, opacity: op * p * (1 - ease(f, end - 7, 7)) }}>?</div>}
    </>
  );
};

// ---------- text blocks ----------
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 22, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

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

// ---------- question card, choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; m?: number[] }> = ({ x = 60, y = 150, w, sz, start = 0, m = [INF, INF, INF] }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      In {mk(m[2], 'how many ways')} can {mk(m[0], '8 students')} be split into {mk(m[1], '4 pairs')}?
    </div>
  );
};
const CHOICES = ['24', '70', '105', '420', '2520'];
const ChoiceRow: React.FC<{ x: number; y: number; w: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, w, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end || f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: 'center', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? 1 + 0.12 * Math.max(0, pop(f, greenAt) - 0.0) * Math.max(0, 1 - (f - greenAt) / 12) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12, fontSize: size }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- pairings ----------
/** Boxes holding linked pairs (id pairs), small. */
const Pairing: React.FC<{ x: number; y: number; teams: number[][]; start: number }> = ({ x, y, teams, start }) => (
  <>
    {teams.map((t, b) => {
      const cx = x + 95 + b * 204;
      return (
        <div key={b}>
          <TBox cx={cx} cy={y} w={190} h={104} start={start + b * 3} />
          <PairG a={t[0]} b={t[1]} kf={[[0, cx, y]]} s={0.62} start={start + b * 3} />
        </div>
      );
    })}
  </>
);

// ---------- scenes ----------
const SCAT: [number, number][] = [[330, 330], [760, 470], [1180, 330], [1560, 520], [470, 640], [930, 610], [1330, 650], [1700, 330]];
const FLICK: [number, number][] = [[0, 3], [1, 5], [2, 7], [4, 6], [0, 5], [2, 4], [1, 6], [3, 7]];

const Intro: SceneComponent = ({ scene }) => {
  const eight = wf(scene, 0, 'eight');
  const how = wf(scene, 0, 'how');
  return (
    <>
      {FLICK.map(([a, b], k) => (
        <Link key={k} x0={SCAT[a][0]} y0={SCAT[a][1]} x1={SCAT[b][0]} y1={SCAT[b][1]} start={30 + k * 26} end={30 + k * 26 + 34} q color={VIO} w={10} op={0.55} curve={40} />
      ))}
      {range(8).map((i) => <Stu key={i} id={i} kf={[[0, SCAT[i][0], SCAT[i][1]]]} start={i * 3} />)}
      <Chip x={960} y={150} center start={eight} color={GRN} soft size={60}>8 students</Chip>
      <Chip x={960} y={730} center start={how} color={VIO} size={60}>how many ways?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const L2 = at(scene, 2), L3 = at(scene, 3);
  const pulses = [wf(scene, 3, 'twenty four'), wf(scene, 3, 'seventy'), wf(scene, 3, 'one hundred five'), wf(scene, 3, 'four hundred twenty'), wf(scene, 3, 'two thousand five hundred twenty')];
  const boxes = wf(scene, 2, 'four');
  return (
    <>
      {range(8).map((i) => {
        const [x0, y0] = SCAT[i];
        const x1 = 960 + (i - 3.5) * 135;
        return <Stu key={i} id={i} kf={[[0, x0, y0], [26, x1, 150]]} s={1 - 0.45 * k} />;
      })}
      <QCard x={60} y={290} w={1800} sz={54} start={26} m={[wf(scene, 2, 'eight'), boxes, wf(scene, 2, 'how')]} />
      {range(4).map((b) => <TBox key={b} cx={BX(b, 4, 380)} cy={700} w={330} h={120} start={boxes + b * 4} />)}
      <ChoiceRow x={60} y={470} w={1800} size={56} start={L3} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const A: number[][] = [[0, 1], [2, 3], [4, 5], [6, 7]];
  const B: number[][] = [[4, 5], [0, 1], [6, 7], [2, 3]];
  const flip = wf(scene, 1, 'ben', 0, 0, 1);
  const bx = 1440, by = 560;
  return (
    <>
      <Label x={960} y={118} start={0} size={60} weight={900}>What we know</Label>
      <Label x={120} y={215} w={840} center={false} size={52} start={wf(scene, 0, 'only')}>Only who is with whom matters</Label>
      <Pairing x={120} y={410} teams={A} start={wf(scene, 0, 'only', 0, 6)} />
      <Label x={340} y={462} start={wf(scene, 0, 'changes')} size={96} weight={900} color={GRN}>=</Label>
      <Chip x={470} y={478} start={wf(scene, 0, 'changes')} color={GRN} soft size={48}>same split</Chip>
      <Pairing x={120} y={640} teams={B} start={wf(scene, 0, 'which')} />
      <Label x={1020} y={215} w={820} center={false} size={52} start={L1}>One pair, two ways to say it</Label>
      <TBox cx={bx} cy={by} w={430} h={250} start={wf(scene, 1, 'ava')} color={GRN} />
      <Stu id={0} kf={[[0, bx - 85, by - 10], [flip, bx - 85, by - 10], [flip + 16, bx + 85, by - 10]]} s={0.95} name start={wf(scene, 1, 'ava')} />
      <Stu id={1} kf={[[0, bx + 85, by - 10], [flip, bx + 85, by - 10], [flip + 16, bx - 85, by - 10]]} s={0.95} name start={wf(scene, 1, 'ava')} />
      <Chip x={bx} y={by + 175} center start={wf(scene, 1, 'same')} color={GRN} soft size={52}>same pair</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={160} w={1300} sz={48} start={0} />
    <ChoiceRow x={60} y={430} w={1400} size={48} />
    <Countdown scene={scene} seconds={5} x={1640} y={500} tick={TICK} />
  </>
);

// ----- solution 1: four students -----
const PCARDS: [number, number][][] = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
const Small: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const fan = wf(scene, 1, 'partner');
  const three = wf(scene, 1, 'three');
  const then = wf(scene, 1, 'then');
  const lastTwo = wf(scene, 1, 'must');
  const SX: [number, number][] = [[400, 430], [900, 250], [900, 430], [900, 610]];
  const slot = (b: number, k: number): [number, number] => [1500 + (k === 0 ? -75 : 75), b === 0 ? 330 : 560];
  const st = wf(scene, 0, 'just');
  return (
    <>
      <Win from={0} to={L2}>
        {range(4).map((k) => {
          const [x, y] = SX[k];
          let kf: KF = [[0, x, y]];
          if (k === 0) kf = [[0, x, y], [then, x, y], [then + 16, ...slot(0, 0)]];
          if (k === 1) kf = [[0, x, y], [then, x, y], [then + 16, ...slot(0, 1)]];
          if (k === 2) kf = [[0, x, y], [lastTwo, x, y], [lastTwo + 16, ...slot(1, 0)]];
          if (k === 3) kf = [[0, x, y], [lastTwo + 6, x, y], [lastTwo + 22, ...slot(1, 1)]];
          return <Stu key={k} id={k} kf={kf} s={0.95} name nameEnd={then} start={st + k * 4} ring={k === 0 ? [[wf(scene, 1, "ava's"), then]] : []} />;
        })}
        <Chip x={650} y={730} center start={wf(scene, 0, 'four')} end={at(scene, 1)} color={GRN} soft size={56}>4 students</Chip>
        {[1, 2, 3].map((k) => <Arc key={k} x0={470} y0={430} x1={830} y1={SX[k][1]} start={fan + k * 4} end={then} />)}
        <Chip x={650} y={700} center start={three} end={then} color={VIO} size={56}>3 choices</Chip>
        {[0, 1].map((b) => <TBox key={b} cx={1500} cy={b === 0 ? 330 : 560} w={360} h={150} start={then - 8 + b * 12} />)}
        <Link x0={1425} y0={330} x1={1575} y1={330} start={then + 16} />
        <Link x0={1425} y0={560} x1={1575} y1={560} start={lastTwo + 24} />
      </Win>
      <Chip x={330} y={175} center start={wf(scene, 2, 'four')} color={GRN} soft size={56}>4 students</Chip>
      <Chip x={330} y={310} center start={wf(scene, 2, 'three')} color={VIO} size={56}>3 pairings</Chip>
      {PCARDS.map((pc, i) => {
        const s0 = [wf(scene, 2, 'here'), wf(scene, 2, 'they', 0, 6), wf(scene, 2, 'all')][i];
        const cy = 250 + i * 190;
        return (
          <div key={i}>
            <Card x={590} y={cy - 80} w={760} h={160} start={s0} color="#cfd4e2" />
            {pc.map((pair, b) => {
              const cx = 960 + (b === 0 ? -175 : 175);
              return (
                <div key={b}>
                  <TBox cx={cx} cy={cy} w={310} h={120} start={s0} />
                  <PairG a={pair[0]} b={pair[1]} kf={[[0, cx, cy]]} s={0.7} start={s0} />
                </div>
              );
            })}
          </div>
        );
      })}
    </>
  );
};

// ----- solution 1: all eight -----
const PAIRS8: [number, number][] = [[0, 3], [1, 4], [2, 5], [6, 7]];
const Total: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
  const f = useCurrentFrame();
  const Y = 330, BY = 560, S = 0.85;
  const s = (n: string, i: number, sk = 0, off = 0, nth = 0) => wf(scene, i, n, sk, off, nth);
  const slotX = (b: number, k: number) => BX(b) + (k === 0 ? -72 : 72);
  const m = [s('steps', 1), at(scene, 2, 0.02), s('last', 2), s('pair', 2, 0, 8)];
  const ringsA: [number, number][][] = [[[s('first', 0), m[0]]], [[s('first', 1), m[1]]], [[s('first', 2), m[2]]], [[m[2] + 20, m[3] + 10]]];
  const firsts = [0, 1, 2, 6];
  const partner = (i: number) => PAIRS8.findIndex((p) => p.includes(i));
  const arcs = (from: number, tos: number[], st: number, en: number) =>
    tos.map((j, k) => <Arc key={`${from}-${j}`} x0={R8(from, Y)[0]} y0={Y - 56} x1={R8(j, Y)[0]} y1={Y - 56} c={50 + 0.13 * Math.abs(R8(j, 0)[0] - R8(from, 0)[0])} start={st + k * 3} end={en} w={5} />);
  // hop picture (line 6) and numbered pairs (line 7)
  const hopY = 330;
  const hs = s('picks', 6), he = L7 - 6;
  const hop = [0, 1, 2, 3].map((k) => hs + ((he - hs) * k) / 4);
  const hopIds = [0, 1, 2, 6];
  return (
    <>
      <Win from={0} to={L6}>
        {range(4).map((b) => <TBox key={b} cx={BX(b)} cy={BY} w={300} h={130} start={0} />)}
        {range(8).map((i) => {
          const [x, y] = R8(i, Y);
          const b = partner(i);
          const k = PAIRS8[b].indexOf(i);
          const t0 = m[b] + (k === 1 ? 4 : 0);
          const fi = firsts.indexOf(i);
          return <Stu key={i} id={i} kf={[[0, x, y], [t0, x, y], [t0 + 16, slotX(b, k), BY]]} s={S} start={i * 3} ring={fi >= 0 ? ringsA[fi] : []} />;
        })}
        {arcs(0, [1, 2, 3, 4, 5, 6, 7], s('seven', 0), m[0] + 8)}
        {arcs(1, [2, 4, 5, 6, 7], s('five', 1), m[1])}
        {arcs(2, [5, 6, 7], s('three', 2), m[2] + 8)}
        {PAIRS8.map(([a, b], k) => <Link key={k} x0={slotX(k, 0)} y0={BY} x1={slotX(k, 1)} y1={BY} start={m[k] + 18} />)}
        <Label x={1700} y={150} start={s('eight', 0)} end={at(scene, 1)} size={52} color={C.muted}>8 students</Label>
        {[['7', s('seven', 0)], ['5', s('five', 1)], ['3', s('three', 2)], ['1', s('pair', 2)]].map(([t, st], b) => (
          <Chip key={b} x={BX(b)} y={438} center start={st as number} color={GRN} soft size={56}>{t}</Chip>
        ))}
        <EqSplit x={960} y={665} center size={66} end={L4} parts={[[T`7 \times 5 =\;`, s('seven', 3)], [T`35`, s('thirty', 3)]]} />
        <EqSplit x={960} y={665} center size={66} lastColor={OK} parts={[[T`35 \times 3 \times 1\;`, s('thirty', 4)], [T`= 105`, L5 + 4]]} />
      </Win>
      <ChoiceRow x={60} y={770} w={1800} size={48} start={L5} greenAt={s('choice', 5)} end={L7} />
      <Chime start={lineEnd(scene, 5)} />
      {/* line 6: the chooser is always the first one still in line */}
      <Win from={L6} to={L7}>
        {PAIRS8.slice(0, 3).map(([a, b], k) => (
          <Link key={k} x0={R8(a, hopY)[0]} y0={hopY - 50} x1={R8(b, hopY)[0]} y1={hopY - 50} curve={90 + k * 40} start={hop[k] + 6} w={9} />
        ))}
        {range(8).map((i) => {
          const [x, y] = R8(i, hopY);
          const fi = hopIds.indexOf(i);
          const gone = PAIRS8.findIndex((p) => p[1] === i);
          return <Stu key={i} id={i} kf={[[0, x, y]]} s={S} start={L6} ring={fi >= 0 ? [[hop[fi], fi === 3 ? he : hop[fi + 1]]] : []} dimFrom={gone >= 0 ? hop[gone] : fi >= 0 && fi < 3 ? hop[fi + 1] : INF} />;
        })}
        <Label x={960} y={540} start={s('always', 6)} size={56} color={GRN} weight={900}>the chooser: first one still in line</Label>
      </Win>
      <Win from={L7} to={INF}>
        {PAIRS8.map(([a, b], k) => (
          <div key={k}>
            <TBox cx={BX(k)} cy={470} w={300} h={130} start={L7 + k * 4} />
            <PairG a={a} b={b} kf={[[0, BX(k), 470]]} s={0.85} start={L7 + k * 4} />
            <Chip x={BX(k)} y={340} center start={s('just', 7, 0, k * 8 - 12)} color={VIO} size={56}>{`${k + 1}`}</Chip>
          </div>
        ))}
        <Label x={960} y={640} start={s('just', 7)} size={60} weight={900} color={GRN}>built in just one order</Label>
      </Win>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ----- solution 2 -----
const SOL2_PAIRS: [number, number][] = [[0, 1], [2, 3], [4, 5], [6, 7]];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const L8 = L(8);
  const s = (n: string, i: number, sk = 0, off = 0, nth = 0) => wf(scene, i, n, sk, off, nth);
  const BYY = 300;
  const put = [s('twenty', 1, 0, 0, 0) + 2, s('fifteen', 2) - 20, s('six', 3) - 8, s('pair', 3, 0, 4)];
  const swap = [2, 3, 0, 1]; // line 5 shuffle: where each pair goes
  const sh = s('first', 5, 0, 10);
  const lab = ['1st', '2nd', '3rd', '4th'];
  return (
    <>
      {range(4).map((b) => (
        <div key={b}>
          <TBox cx={BX(b, 4, 400)} cy={BYY} w={340} h={130} start={0} />
          <Label x={BX(b, 4, 400)} y={BYY - 118} start={0} size={52} weight={900} color={f >= L8 ? OK : C.muted}>{f >= L8 ? `Table ${b + 1}` : lab[b]}</Label>
        </div>
      ))}
      {SOL2_PAIRS.map(([a, b], k) => {
        const x0 = BX(k, 4, 400), x1 = BX(swap[k], 4, 400);
        return <PairG key={k} a={a} b={b} kf={[[0, x0, BYY], [sh, x0, BYY], [sh + 22, x1, BYY]]} s={0.82} start={put[k]} z={2} />;
      })}
      <Chip x={BX(3, 4, 400) + 30} y={BYY + 80} center start={s('last', 3)} end={L(4)} color={GRN} soft size={48}>1 way</Chip>
      <Win from={0} to={L8}>
        <EqSplit x={60} y={430} parts={[[T`8 \times 7 = 56`, s('eight', 1)], [T`\div 2 = 28`, s('halve', 1)]]} size={60} lastColor={GRN} />
        <EqSplit x={60} y={525} parts={[[T`6 \times 5 \div 2 =\;`, s('six', 2, 0, 0, 1)], [T`15`, s('fifteen', 2)]]} size={60} lastColor={GRN} />
        <EqSplit x={60} y={620} parts={[[T`4 \times 3 \div 2 =\;`, s('four', 3, 0, 0, 1)], [T`6`, s('six', 3)]]} size={60} lastColor={GRN} />
        <EqSplit x={60} y={735} parts={[[T`28 \times 15 \times 6 =\;`, s('twenty', 4)], [T`2520`, s('two thousand', 4)]]} size={66} lastColor={RED} />
        <Chip x={880} y={745} start={L(5)} end={L(6)} color={RED} size={52}>too many!</Chip>
        <Chip x={1000} y={420} start={s('first', 5)} color={GRN} soft size={52}>same split</Chip>
        <EqSplit x={1000} y={525} parts={[[T`4 \times 3 \times 2 \times 1 =\;`, s('four', 6, 0, 0, 1)], [T`24`, s('twenty four', 6)]]} size={60} lastColor={VIO} />
        <EqSplit x={1000} y={640} parts={[[T`2520 \div 24 =\;`, s('two', 7)], [T`105`, s('one hundred five', 7)]]} size={62} lastColor={OK} />
        <Chip x={1620} y={650} start={s('matches', 7)} color={OK} size={60}>✓</Chip>
      </Win>
      <Win from={L8} to={INF}>
        <Label x={960} y={470} start={s('table', 8)} size={60} weight={900} color={VIO}>every table is different</Label>
        <EqSplit x={960} y={580} center size={80} parts={[[T`28 \times 15 \times 6 = 2520`, s('skip', 8)]]} lastColor={OK} />
        <Label x={960} y={720} start={s('skip', 8)} size={56} color={C.muted}>order matters: stop at 2520</Label>
      </Win>
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ----- traps -----
const MRow: React.FC<{ x: number; y: number; items: string[]; start: number; end?: number }> = ({ x, y, items, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {items.map((t, i) => (
        <div key={i} style={{ width: 120, textAlign: 'center', border: `5px solid ${VIO}`, borderRadius: 18, background: '#fff', fontSize: 50, fontWeight: 900, padding: '4px 0', color: C.ink }}>{t}</div>
      ))}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const s = (n: string, i: number, sk = 0, off = 0, nth = 0) => wf(scene, i, n, sk, off, nth);
  const hdr = (val: string, st: number, e: number) => <Chip x={150} y={185} start={st} end={e} color={RED} size={60}>{val}</Chip>;
  const colX = (id: number) => (id < 4 ? 560 : 1360);
  const colY = (id: number) => 330 + (id % 4) * 125;
  return (
    <>
      <Card x={100} y={150} w={1720} h={690} start={0} />
      {hdr('E: 2520', s('two thousand five hundred twenty', 0), L2)}
      {hdr('D: 420', s('four hundred twenty', 2), L3)}
      {hdr('B: 70', s('seventy', 3), L4)}
      {hdr('A: 24', s('twenty four', 4), INF)}
      {/* E */}
      <Label x={150} y={330} center={false} start={s('forgets', 0)} end={L2} size={56} color={RED}>last division skipped</Label>
      <MRow x={150} y={430} items={['AB', 'CD', 'EF', 'GH']} start={s('same', 1)} end={L2} />
      <MRow x={150} y={525} items={['CD', 'AB', 'EF', 'GH']} start={s('same', 1, 0, 14)} end={L2} />
      <MRow x={150} y={620} items={['GH', 'EF', 'CD', 'AB']} start={s('same', 1, 0, 28)} end={L2} />
      <Label x={1000} y={470} center={false} start={s('same', 1)} end={L2} size={56} color={C.ink}>the same four pairs</Label>
      <Chip x={1000} y={560} start={s('twenty', 1)} end={L2} color={RED} size={64}>counted 24 times</Chip>
      {/* D */}
      {range(4).map((b) => <TBox key={b} cx={BX(b, 4, 400)} cy={470} w={340} h={130} start={s('stopped', 2)} color={b < 2 ? GRN : RED} dashed={b >= 2} end={L3} />)}
      <PairG a={0} b={1} kf={[[0, BX(0, 4, 400), 470]]} s={0.85} start={s('stopped', 2)} end={L3} />
      <PairG a={2} b={3} kf={[[0, BX(1, 4, 400), 470]]} s={0.85} start={s('after', 2)} end={L3} />
      <Label x={BX(2.5, 4, 400)} y={550} start={s('after', 2, 0, 12)} end={L3} size={56} color={RED}>not filled!</Label>
      <EqSplit x={400} y={600} parts={[[T`28 \times 15 =\;`, s('twenty eight', 2)], [T`420`, s('fifteen', 2, 0, 6)]]} size={72} lastColor={RED} end={L3} />
      {/* B */}
      {range(8).map((i) => <Stu key={i} id={i} kf={[[0, R8(i, 440)[0], 440]]} s={0.8} start={L3 + i * 2} end={L4} ring={i < 4 ? [[s('chose', 3), INF]] : []} ringColor={VIO} />)}
      <Label x={960} y={290} start={s('chose', 3)} end={L4} size={56} color={VIO}>choose 4 of the 8</Label>
      <Label x={960} y={580} start={s('group', 3)} end={L4} size={60} color={RED} weight={900}>one group of four, not pairs</Label>
      {/* A */}
      {range(8).map((i) => <Stu key={i} id={i} kf={[[0, colX(i), colY(i)]]} s={0.72} start={s('four', 4, 0, 0, 1)} />)}
      <Win from={s('four', 4, 0, 0, 1)} to={INF}><div style={{ position: 'absolute', left: 957, top: 270, width: 0, height: 460, borderLeft: `6px dashed ${MET}`, opacity: 0.6 }} /></Win>
      <Label x={960} y={745} start={s('room', 4)} size={48} color={C.muted}>a room, two sides</Label>
      {range(4).map((k) => <Link key={k} x0={colX(k)} y0={colY(k)} x1={colX(k + 4)} y1={colY(k + 4)} start={L5 + 6 + k * 5} w={9} color={VIO} />)}
      <EqSplit x={640} y={190} parts={[[T`4 \times\;`, s('four', 5)], [T`3 \times\;`, s('three', 5)], [T`2 \times\;`, s('two', 5)], [T`1 =\;`, s('one', 5)], [T`24`, s('one', 5, 0, 12)]]} size={60} lastColor={RED} />
      <Win from={s('partner', 5)} to={INF}><div style={{ position: 'absolute', left: 440, top: colY(0) - 8, width: 70, height: 141, boxSizing: 'border-box', border: `12px solid ${AMB}`, borderRight: 'none', borderRadius: '24px 0 0 24px' }} /></Win>
      <Chip x={150} y={400} start={s('side', 5)} color={AMB} size={48}>missed!</Chip>
    </>
  );
};

// ----- variant -----
const NineRow: React.FC<{ y: number; s: number; sp: number; cx?: number; start?: number; kfFor?: (i: number, x: number, y: number) => KF; end?: number }> = ({ y, s, sp, cx = 960, start = 0, kfFor, end = INF }) => (
  <>
    {range(9).map((i) => {
      const x = cx + (i - 4) * sp;
      return <Stu key={i} id={i} kf={kfFor ? kfFor(i, x, y) : [[0, x, y]]} s={s} start={start + i * 3} end={end} />;
    })}
  </>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const mk = (on: number, c: React.ReactNode) => <Mark on={on}>{c}</Mark>;
  return (
    <>
      <NineRow y={450} s={0.8} sp={190} start={wf(scene, 0, 'nine')} />
      {range(3).map((b) => <TBox key={b} cx={BX(b, 3, 560)} cy={680} w={520} h={140} start={wf(scene, 0, 'three', 0, 0, 0) + b * 4} />)}
      <div style={{ position: 'absolute', left: 60, top: 140, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4, ...(f < wf(scene, 0, 'nine') ? { opacity: 0 } : fadeUp(f, wf(scene, 0, 'nine'), 8)) }}>
        {mk(wf(scene, 0, 'nine'), '9 students')} are split into {mk(wf(scene, 0, 'groups'), '3 groups of 3')}. {mk(L1 + 10, 'In how many ways can that be done?')}
      </div>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 150, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 700, lineHeight: 1.4 }}>
      9 students are split into 3 groups of 3. In how many ways can that be done?
    </div>
    <NineRow y={470} s={0.55} sp={135} cx={710} />
    {range(3).map((b) => <TBox key={b} cx={BX(b, 3, 400) - 250} cy={690} w={360} h={110} start={0} />)}
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const s = (n: string, i: number, sk = 0, off = 0, nth = 0) => wf(scene, i, n, sk, off, nth);
  const BY = 420;
  const slot = (b: number, k: number): [number, number] => [BX(b, 3, 520) + (k - 1) * 135, BY];
  const mv = [s('eight', 1), s('five', 2, 0, 10), s('last', 3)];
  const kfFor = (i: number, x: number, y: number): KF => {
    const b = Math.floor(i / 3), k = i % 3;
    return [[0, x, y], [mv[b] + k * 4, x, y], [mv[b] + k * 4 + 16, ...slot(b, k)]];
  };
  const rings: [number, number][][] = [[[s('first', 0), mv[0]]], [], [], [[L2, mv[1] + 6]], [], [], [], [], []];
  const end4 = lineEnd(scene, 4);
  return (
    <>
      {range(3).map((b) => <TBox key={b} cx={BX(b, 3, 520)} cy={BY} w={480} h={140} start={0} />)}
      {range(9).map((i) => {
        const x = 960 + (i - 4) * 150;
        return <Stu key={i} id={i} kf={kfFor(i, x, 180)} s={0.75} start={i * 2} ring={rings[i]} />;
      })}
      {[0, 1].map((k) => <TBox key={k} cx={slot(0, k + 1)[0]} cy={BY} w={110} h={110} start={s('two', 0)} end={mv[0]} color={VIO} dashed />)}
      <Chip x={960} y={555} center start={s('other', 0)} end={L1} color={VIO} soft size={52}>2 seats to fill</Chip>
      <EqSplit x={420} y={560} parts={[[T`8 \times 7 = 56`, s('eight', 1)], [T`\div 2 = 28`, s('halve', 1)]]} size={64} lastColor={GRN} />
      <EqSplit x={420} y={650} parts={[[T`5 \times 4 \div 2 =\;`, s('five', 2, 0, 0, 1)], [T`10`, s('ten', 2)]]} size={64} lastColor={GRN} />
      <EqSplit x={420} y={740} parts={[[T`28 \times 10 =\;`, s('multiply', 3)], [T`280`, L4 + 4]]} size={72} lastColor={OK} />
      <Badge x={1600} y={640} value="280" start={L4} />
      <Chime start={end4} />
      <div style={{ display: 'none' }}>{L3}</div>
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const s = (n: string, i: number, sk = 0, off = 0) => wf(scene, i, n, sk, off);
  const Y = 440;
  const hs = s('first', 0), he = s('left', 0);
  const hop = [0, 1, 2, 3].map((k) => hs + ((he - hs) * k) / 4);
  const ids = [0, 1, 2, 6];
  return (
    <>
      <Win from={0} to={L1}>
        {PAIRS8.slice(0, 3).map(([a, b], k) => (
          <Link key={k} x0={R8(a, Y)[0]} y0={Y - 50} x1={R8(b, Y)[0]} y1={Y - 50} curve={90 + k * 40} start={hop[k] + 8} w={9} />
        ))}
        {range(8).map((i) => {
          const fi = ids.indexOf(i);
          const gone = PAIRS8.findIndex((p) => p[1] === i);
          return <Stu key={i} id={i} kf={[[0, R8(i, Y)[0], Y]]} s={0.85} start={i * 2} ring={fi >= 0 ? [[hop[fi], fi === 3 ? INF : hop[fi + 1]]] : []} dimFrom={gone >= 0 ? hop[gone] : fi >= 0 && fi < 3 ? hop[fi + 1] : INF} />;
        })}
        <Label x={960} y={190} start={s('first', 0)} size={72} weight={900} color={GRN}>The first one in line chooses</Label>
        <Label x={960} y={680} start={s('repeat', 0)} size={64} weight={800} color={VIO}>then repeat with everyone left</Label>
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-small': Small,
  'sol1-eight': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): eight students in a ring, a tangle of faint links and one "?". No pair finished, no answer.
export const Thumb: React.FC = () => {
  const cx = 330, cy = 280, r = 215;
  const P = (i: number): [number, number] => [cx + r * Math.cos((i / 8) * 2 * Math.PI - Math.PI / 2), cy + r * Math.sin((i / 8) * 2 * Math.PI - Math.PI / 2)];
  const tangle: [number, number][] = [[0, 3], [0, 5], [1, 4], [1, 6], [2, 5], [2, 7], [3, 6], [4, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={["Who's", 'With', <span key="u" style={{ color: VIO }}>Whom?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <svg width={660} height={560} style={{ position: 'absolute', left: 0, top: 0 }}>
          {tangle.map(([a, b], k) => <line key={k} x1={P(a)[0]} y1={P(a)[1]} x2={P(b)[0]} y2={P(b)[1]} stroke={VIO} strokeWidth={7} strokeLinecap="round" opacity={0.3} />)}
        </svg>
        {range(8).map((i) => <div key={i} style={{ position: 'absolute', left: P(i)[0] - 55, top: P(i)[1] - 55 }}><Dot id={i} /></div>)}
        <div style={{ position: 'absolute', left: cx - 70, top: cy - 85, width: 140, textAlign: 'center', fontSize: 190, fontWeight: 900, color: VIO, textShadow: '0 0 0 #fff, 0 4px 16px #fff, 0 0 30px #fff' }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
