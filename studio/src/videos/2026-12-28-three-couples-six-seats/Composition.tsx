import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-three-couples-six-seats';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const ORG = '#f59e0b';
const SLATE = '#64748b';
const COL: Record<string, string> = { Ivy: GRN, Ian: GRN, Nora: VIO, Ned: VIO, Tess: ORG, Tom: ORG, Hazel: SLATE, Zoe: SLATE, Max: SLATE };

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of a spoken word / phrase (tokens as in words.json, e.g. "twenty-four") in line i. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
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
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- generic building blocks ----------
type Part = [string | React.ReactNode, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(50, size * 0.8), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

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

// ---------- the round table ----------
type Geo = { cx: number; cy: number; n: number; s: number; ps: number };
const RC = 290;
const G0: Geo = { cx: 560, cy: 470, n: 6, s: 1, ps: 1 };
const V7: Geo = { cx: 560, cy: 470, n: 7, s: 1, ps: 1 };
const angOf = (k: number, n: number) => ((-90 + (360 / n) * k) * Math.PI) / 180;
const pos = (k: number, g: Geo = G0): [number, number] => [g.cx + RC * g.s * Math.cos(angOf(k, g.n)), g.cy + RC * g.s * Math.sin(angOf(k, g.n))];

const Table: React.FC<{ geo?: Geo; start?: number }> = ({ geo = G0, start = -10 }) => {
  const f = useCurrentFrame();
  const { cx, cy, n, s, ps } = geo;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) }}>
      <circle cx={cx} cy={cy} r={190 * s} fill="#f3e3c7" stroke="#c9a86a" strokeWidth={Math.max(3, 6 * s)} />
      {range(n).map((k) => {
        const [x, y] = pos(k, geo);
        return <rect key={k} x={x - 78 * ps} y={y - 36 * ps} width={156 * ps} height={72 * ps} rx={36 * ps} fill="#e8eaf1" stroke="#cfd4e2" strokeWidth={Math.max(2, 4 * ps)} />;
      })}
    </svg>
  );
};

/** {k, bump}: chair k reached along the ring; during the move the token swings `bump` px off the chair circle (+ out, - in). */
type Place = number | [number, number] | { k: number; bump?: number };
type Stop = [Place, number, number?];
/** A person on the table. stops = [where, frame it gets there]; the first stop is where it appears (-1 = already there). */
const Tok: React.FC<{ name: string; stops: Stop[]; geo?: Geo; end?: number; txt?: boolean }> = ({ name, stops, geo = G0, end = INF, txt = true }) => {
  const f = useCurrentFrame();
  const st = stops[0][1];
  if (f < st || f >= end) return null;
  const kOf = (p: Place): number | null => (typeof p === 'number' ? p : Array.isArray(p) ? null : p.k);
  const xy = (p: Place): [number, number] => {
    const k = kOf(p);
    return k === null ? (p as [number, number]) : pos(k, geo);
  };
  let j = 0;
  for (let i = 0; i < stops.length; i++) if (stops[i][1] <= f) j = i;
  let [x, y] = xy(stops[j][0]);
  if (j > 0) {
    const t = ease(f, stops[j][1], stops[j][2] ?? 14);
    const k0 = kOf(stops[j - 1][0]);
    const k1 = kOf(stops[j][0]);
    if (k0 !== null && k1 !== null) {
      const dst = stops[j][0];
      const bump = typeof dst === 'object' && !Array.isArray(dst) ? dst.bump ?? 0 : 0;
      const a = angOf(k0 + (k1 - k0) * t, geo.n);
      const r = RC * geo.s + bump * Math.sin(Math.PI * t);
      x = geo.cx + r * Math.cos(a);
      y = geo.cy + r * Math.sin(a);
    } else {
      const [px, py] = xy(stops[j - 1][0]);
      x = px + (x - px) * t;
      y = py + (y - py) * t;
    }
  }
  const sc = st < 0 ? 1 : Math.min(1.08, pop(f, st));
  const col = COL[name];
  const w = (txt ? (name === 'Hazel' ? 180 : 156) : 84) * geo.ps;
  const h = (txt ? 72 : 84) * geo.ps;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: h / 2, background: col, border: `${Math.max(2, 5 * geo.ps)}px solid #fff`, boxShadow: `0 0 0 ${Math.max(2, 5 * geo.ps)}px ${col}, 0 4px 12px rgba(30,40,80,0.2)`, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', transform: `scale(${sc})`, opacity: 1 - ease(f, end - 6, 6) }}>
      {txt ? name : ''}
    </div>
  );
};
const Seat: React.FC<{ geo?: Geo; list: [string, Place, number][]; end?: number; txt?: boolean }> = ({ geo = G0, list, end = INF, txt = true }) => (
  <>{list.map(([n, p, s]) => <Tok key={n} name={n} stops={[[p, s]]} geo={geo} end={end} txt={txt} />)}</>
);

/** Glue band / highlight arc along the chair circle from chair a to chair b (b > a, clockwise). */
const Arc: React.FC<{ a: number; b: number; color: string; start: number; end?: number; geo?: Geo; w?: number; op?: number }> = ({ a, b, color, start, end = INF, geo = G0, w = 18, op = 0.65 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const R = RC * geo.s;
  const [x1, y1] = [geo.cx + R * Math.cos(angOf(a, geo.n)), geo.cy + R * Math.sin(angOf(a, geo.n))];
  const [x2, y2] = [geo.cx + R * Math.cos(angOf(b, geo.n)), geo.cy + R * Math.sin(angOf(b, geo.n))];
  const large = ((b - a) * 360) / geo.n > 180 ? 1 : 0;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: (1 - ease(f, end - 7, 7)) * op }}>
      <path d={`M ${x1} ${y1} A ${R} ${R} 0 ${large} 1 ${x2} ${y2}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, 14)} />
    </svg>
  );
};

/** Band that rides with its block: chairs a..b at first, then glides along the ring (swinging `bump` px off it) to a2..b2. */
const ArcM: React.FC<{ a: number; b: number; a2: number; b2: number; color: string; start: number; mv: number; dur?: number; bump?: number; w?: number; op?: number }> = ({ a, b, a2, b2, color, start, mv, dur = 24, bump = 0, w = 18, op = 0.65 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const t = ease(f, mv, dur);
  const R = RC + bump * Math.sin(Math.PI * t);
  const P = (k: number): [number, number] => [G0.cx + R * Math.cos(angOf(k, 6)), G0.cy + R * Math.sin(angOf(k, 6))];
  const [x1, y1] = P(a + (a2 - a) * t);
  const [x2, y2] = P(b + (b2 - b) * t);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: op }}>
      <path d={`M ${x1} ${y1} A ${R} ${R} 0 0 1 ${x2} ${y2}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, 14)} />
    </svg>
  );
};

const Ring: React.FC<{ k: number; color: string; start: number; end?: number; geo?: Geo }> = ({ k, color, start, end = INF, geo = G0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = pos(k, geo);
  const p = pop(f, start);
  return <div style={{ position: 'absolute', left: x - 90 * geo.ps, top: y - 50 * geo.ps, width: 180 * geo.ps, height: 100 * geo.ps, boxSizing: 'border-box', borderRadius: 50 * geo.ps, border: `${Math.max(3, 8 * geo.ps)}px solid ${color}`, background: `${color}26`, transform: `scale(${Math.min(1.06, p)})`, opacity: 1 - ease(f, end - 7, 7) }} />;
};

const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 76 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = Math.min(1.1, pop(f, start));
  return (
    <svg width={size} height={size} viewBox="0 0 76 76" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s})`, opacity: 1 - ease(f, end - 7, 7) }}>
      <circle cx={38} cy={38} r={36} fill="#fff" stroke={RED} strokeWidth={5} />
      <path d="M22 22 L54 54 M54 22 L22 54" stroke={RED} strokeWidth={9} strokeLinecap="round" />
    </svg>
  );
};

const Pin: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={44} height={44} viewBox="0 0 44 44" style={{ position: 'absolute', left: x - 22, top: y - 22, transform: `scale(${Math.min(1.1, pop(f, start))})` }}>
      <circle cx={22} cy={22} r={19} fill={RED} stroke="#fff" strokeWidth={4} />
      <circle cx={22} cy={22} r={6} fill="#fff" />
    </svg>
  );
};

/** Two-way arrow = "flip", drawn just outside the chair circle beside chairs a..b. */
const Flip: React.FC<{ a: number; b: number; color: string; start: number; end?: number; geo?: Geo }> = ({ a, b, color, start, end = INF, geo = G0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const an = (angOf(a, geo.n) + angOf(b, geo.n)) / 2;
  const x = geo.cx + (RC * geo.s + 96) * Math.cos(an);
  const y = geo.cy + (RC * geo.s + 96) * Math.sin(an);
  return (
    <svg width={110} height={60} viewBox="0 0 110 60" style={{ position: 'absolute', left: x - 55, top: y - 30, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7) }}>
      <path d="M14 30 H96 M34 10 L14 30 L34 50 M76 10 L96 30 L76 50" stroke={color} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Dot: React.FC<{ k: number; color: string; start: number; end?: number; geo?: Geo }> = ({ k, color, start, end = INF, geo = G0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = pos(k, geo);
  return <div style={{ position: 'absolute', left: x - 28, top: y - 28, width: 56, height: 56, borderRadius: '50%', background: color, boxShadow: '0 3px 8px rgba(30,40,80,0.25)', transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7) }} />;
};

// ---------- cards ----------
type Seg = string | [string, number];
const PromptCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; segs: Seg[] }> = ({ x = 60, y = 130, w, sz = 48, segs }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, -10, 8) }}>
      {segs.map((s, i) => (typeof s === 'string' ? <span key={i}>{s}</span> : <Mark key={i} on={s[1]}>{s[0]}</Mark>))}
    </div>
  );
};
const QSEGS = (m: number[] = []): Seg[] => {
  const mk = (t: string, i: number): Seg => (m[i] === undefined ? t : [t, m[i]]);
  return [mk('Three couples sit around a round table with 6 seats.', 0), ' ', mk('No one sits next to their own partner.', 1), ' ', mk('Two seatings are the same if one is a rotation of the other.', 2), ' ', mk('How many seatings are possible?', 3)];
};
const VSEGS = (m: number[] = []): Seg[] => {
  const mk = (t: string, i: number): Seg => (m[i] === undefined ? t : [t, m[i]]);
  return [mk('Hazel, two single friends and two couples sit around a round table with 7 chairs.', 0), ' ', mk('Rotations count as the same.', 1), ' ', mk('No one sits beside their own partner.', 2), ' ', mk('How many seatings?', 3)];
};

const VALS = ['16', '32', '48', '64', '88'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; reds?: [number, number, number][] }> = ({ x, y, size, pulses = [], greenAt = INF, start = -10, end = INF, reds = [] }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {VALS.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const rd = reds.find(([k, s, e]) => k === i && f >= s && f < e);
        const bg = green ? OK : rd ? '#fde8e8' : C.card;
        const fg = green ? '#fff' : rd ? RED : C.ink;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: bg, color: fg, border: `4px solid ${green ? OK : rd ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : rd ? RED : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the ledger (right side of every Solution 1 scene) ----------
const LY = (i: number) => 150 + 100 * i;
const LX = 1040;
const Ledger: React.FC<{ n: number; h?: number }> = ({ n, h = 520 }) => (
  <>
    <Card x={1000} y={130} w={820} h={h} start={-10} color={C.line} />
    {n > 0 && <EqSplit x={LX} y={LY(0)} parts={[[W('All seatings'), -10], [T`120`, -10]]} />}
    {n > 1 && <EqSplit x={LX} y={LY(1)} parts={[[T`- 3 \times 48 =`, -10], [T`-144`, -10]]} lastColor={RED} />}
    {n > 2 && <EqSplit x={LX} y={LY(2)} parts={[[T`+ 3 \times 24 =`, -10], [T`+72`, -10]]} lastColor={OK} />}
    {n > 3 && <EqSplit x={LX} y={LY(3)} parts={[[T`-16`, -10]]} color={RED} />}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const no = wf(scene, 0, 'no');
  const pairs: [string, string, number][] = [['Ivy', 'Ian', 262], ['Nora', 'Ned', 402], ['Tess', 'Tom', 542]];
  return (
    <>
      <Table />
      <Tok name="Hazel" stops={[[[140, 175], 4]]} />
      <Label x={140} y={222} size={50} color={SLATE} start={12}>host</Label>
      <Label x={1260} y={150} size={52} start={wf(scene, 0, 'three')}>3 couples</Label>
      {pairs.map(([a, b, y], i) => (
        <div key={a}>
          <Tok name={a} stops={[[[1180, y], 22 + i * 14]]} />
          <Tok name={b} stops={[[[1342, y], 22 + i * 14]]} />
        </div>
      ))}
      <Cross x={1600} y={262} start={no} size={110} />
      <Label x={1600} y={330} size={50} color={RED} start={wf(scene, 0, 'side')}>touching!</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 14);
  const geo: Geo = { cx: 560 + 400 * k, cy: 470 + 210 * k, n: 6, s: 1 - 0.58 * k, ps: 1 - 0.58 * k };
  const pulses = [wf(scene, 4, 'sixteen'), wf(scene, 4, 'thirty-two'), wf(scene, 4, 'forty-eight'), wf(scene, 4, 'sixty-four'), wf(scene, 4, 'eighty-eight')];
  return (
    <>
      <Table geo={geo} />
      <PromptCard w={1800} y={130} segs={QSEGS([wf(scene, 1, 'three'), wf(scene, 2, 'no'), wf(scene, 3, 'two'), wf(scene, 3, 'how')])} />
      <ChoiceRow x={120} y={420} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const seat: [string, number][] = [['Ivy', 0], ['Nora', 1], ['Tom', 2], ['Ian', 3], ['Ned', 4], ['Tess', 5]];
  const s1 = wf(scene, 0, 'table') + 8;
  const s2 = wf(scene, 0, 'over') + 4;
  const names: [string, string, number, number, number][] = [
    ['Ivy', 'Ian', 262, wf(scene, 1, 'ivy'), wf(scene, 1, 'ian')],
    ['Nora', 'Ned', 372, wf(scene, 1, 'nora'), wf(scene, 1, 'ned')],
    ['Tess', 'Tom', 482, wf(scene, 1, 'tess'), wf(scene, 1, 'tom')],
  ];
  return (
    <>
      <Table />
      {seat.map(([n, k], i) => (
        <Tok key={n} name={n} stops={[[k, 2 + i * 3], [(k + 1) % 6, s1], [(k + 2) % 6, s2]]} />
      ))}
      <Chip x={1040} y={600} start={wf(scene, 0, 'still')} color={OK} size={52}>spin = same seating ✓</Chip>
      {names.map(([a, b, y, sa, sb]) => (
        <div key={a}>
          <Tok name={a} stops={[[[1130, y], sa]]} />
          <Label x={1252} y={y - 30} size={56} start={sb - 8} color={C.muted}>&amp;</Label>
          <Tok name={b} stops={[[[1380, y], sb]]} />
        </div>
      ))}
    </>
  );
};

// ---------- pause cards ----------
const VQ: Geo = { ...V7, cx: 450 };
const PG: Geo = { cx: 1600, cy: 218, n: 6, s: 0.3, ps: 0.3 };
const PG7: Geo = { cx: 1600, cy: 218, n: 7, s: 0.3, ps: 0.3 };
const Pause: SceneComponent = ({ scene }) => (
  <>
    <PromptCard w={1250} y={140} segs={QSEGS()} />
    <ChoiceRow x={60} y={590} size={50} />
    <Table geo={PG} />
    <Seat geo={PG} txt={false} list={[['Ivy', 0, -1], ['Nora', 1, -1], ['Tom', 2, -1], ['Ian', 3, -1], ['Ned', 4, -1], ['Tess', 5, -1]]} />
    <Countdown scene={scene} seconds={5} x={1600} y={596} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Total: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const dr = [w(1, 'five', 0, 0, 1), w(1, 'four'), w(1, 'three'), w(1, 'two'), w(1, 'one')];
  const rest: [string, number][] = [['Nora', 1], ['Tom', 2], ['Ian', 3], ['Ned', 4], ['Tess', 5]];
  const ivy = w(0, 'ivy');
  return (
    <>
      <Table />
      <Ledger n={0} />
      <Tok name="Ivy" stops={[[0, ivy]]} />
      <Pin x={pos(0)[0] + 78} y={pos(0)[1] - 38} start={ivy + 10} />
      <Chip x={LX} y={520} start={w(0, 'never')} color={VIO} soft size={52}>no more spins</Chip>
      {rest.map(([n, k], i) => <Tok key={n} name={n} stops={[[k, dr[i]]]} />)}
      <EqSplit x={LX} y={LY(0)} parts={[[W('All seatings'), at(scene, 1)]]} />
      <EqSplit x={LX} y={230} parts={[[T`5`, dr[0]], [T`\times 4`, dr[1]], [T`\times 3`, dr[2]], [T`\times 2`, dr[3]], [T`\times 1`, dr[4]]]} />
      <EqSplit x={LX} y={330} size={76} parts={[[T`= 120`, w(1, 'hundred')]]} lastColor={OK} />
    </>
  );
};


const One: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const glue = w(0, 'glue');
  const tog = w(0, 'together');
  const flip = w(2, 'ian');
  const hundred = w(3, 'hundred', 0, 0, 1);
  const pinAt = w(1, 'block');
  return (
    <>
      <Table />
      <Ledger n={1} />
      <Arc a={0} b={1} color={GRN} start={glue} />
      <Arc a={3} b={4} color={VIO} start={w(4, 'two')} />
      <Tok name="Ivy" stops={[[0, -1], [1, flip], [0, L4]]} />
      <Tok name="Ian" stops={[[3, -1], [1, tog], [0, flip], [1, L4]]} />
      <Tok name="Nora" stops={[[1, -1], [3, tog]]} />
      <Tok name="Tom" stops={[[2, -1]]} />
      <Tok name="Ned" stops={[[4, -1]]} />
      <Tok name="Tess" stops={[[5, -1]]} />
      <Label x={828} y={160} size={50} color={GRN} start={w(0, 'block')} end={L2}>1 block</Label>
      <Pin x={pos(0)[0] + 78} y={pos(0)[1] - 38} start={pinAt} end={L2} />
      <Flip a={0} b={1} color={GRN} start={w(2, 'flip')} end={L3} />
      <Label x={560} y={430} size={56} start={w(1, 'five')} end={w(1, 'four')}>5 things</Label>
      <Label x={560} y={430} size={56} start={w(1, 'four')} end={w(1, 'twenty-four')}>4 others</Label>
      <Label x={560} y={430} size={64} color={GRN} start={w(1, 'twenty-four')} end={L2}>24 ways</Label>
      <EqSplit x={LX} y={670} end={L3} parts={[[T`2 \times`, w(2, 'two')], [T`24`, w(2, 'twenty-four')], [T`=`, w(2, 'is')], [T`48`, w(2, 'forty-eight')]]} lastColor={GRN} />
      <EqSplit x={LX} y={LY(1)} parts={[[T`- 3`, w(3, 'three')], [T`\times 48`, w(3, 'forty-eight')], [T`= -144`, w(3, 'forty-four')]]} lastColor={RED} />
      <Card x={1010} y={140} w={800} h={92} start={hundred} end={L4} color={AMB} fill="rgba(245,159,10,0.10)" />
      <EqSplit x={LX} y={670} end={L4} parts={[[T`144 > 120`, hundred]]} color={RED} />
      <Label x={1700} y={655} size={110} color={RED} weight={900} start={hundred + 4} end={L4}>!?</Label>
      <Chip x={LX} y={680} start={w(4, 'subtracted')} color={RED} soft size={50}>subtracted</Chip>
      <Chip x={1400} y={680} start={w(4, 'more')} color={RED} soft size={50}>again</Chip>
    </>
  );
};

const Two: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const pick = [w(2, 'three'), w(2, 'pick'), w(2, 'couples')];
  const pairs: [string, string][] = [[GRN, VIO], [GRN, ORG], [VIO, ORG]];
  return (
    <>
      <Table />
      <Ledger n={2} />
      <Arc a={0} b={1} color={GRN} start={w(0, 'glue')} />
      <Arc a={3} b={4} color={VIO} start={w(0, 'couples', 0, 0, 0) + 12} />
      <Seat list={[['Ivy', 0, -1], ['Ian', 1, -1], ['Tom', 2, -1], ['Nora', 3, -1], ['Ned', 4, -1], ['Tess', 5, -1]]} />
      <Label x={560} y={395} size={52} start={w(0, 'blocks')} end={L1}>2 blocks</Label>
      <Label x={560} y={455} size={52} start={w(0, 'people')} end={L1}>2 people</Label>
      <Label x={560} y={525} size={64} color={GRN} start={w(0, 'four')} end={L1}>4 things</Label>
      <Pin x={pos(0)[0] + 78} y={pos(0)[1] - 38} start={w(1, 'block')} end={L2} />
      <Label x={560} y={430} size={54} start={w(1, 'six')} end={L2}>rest: 6 ways</Label>
      <Flip a={0} b={1} color={GRN} start={w(1, 'flips')} end={L2} />
      <Flip a={3} b={4} color={VIO} start={w(1, 'flips', 0, 4)} end={L2} />
      <EqSplit x={LX} y={670} end={L2} parts={[[T`6`, w(1, 'six', 0, 0, 1)], [T`\times`, w(1, 'times')], [T`4`, w(1, 'four')], [T`= 24`, w(1, 'twenty-four')]]} lastColor={GRN} />
      <EqSplit x={LX} y={LY(2)} parts={[[T`+ 3 \times 24 =`, w(2, 'add')], [T`+72`, w(2, 'seventy-two')]]} lastColor={OK} />
      <Label x={LX} y={685} center={false} size={52} start={pick[0]}>3 ways</Label>
      {pairs.map(([a, b], i) => (
        <Chip key={i} x={1250 + i * 190} y={680} start={pick[i]} color="#cfd4e2" soft size={50}>
          <span style={{ width: 44, height: 44, borderRadius: '50%', background: a, display: 'inline-block' }} />
          <span style={{ width: 44, height: 44, borderRadius: '50%', background: b, display: 'inline-block' }} />
        </Chip>
      ))}
    </>
  );
};

const Three: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const sw = w(1, 'ways');
  return (
    <>
      <Table />
      <Ledger n={3} />
      <Arc a={0} b={1} color={GRN} start={w(0, 'glue')} />
      <ArcM a={2} b={3} a2={4} b2={5} color={VIO} start={w(0, 'three')} mv={sw} bump={70} />
      <ArcM a={4} b={5} a2={2} b2={3} color={ORG} start={w(0, 'couples')} mv={sw} bump={-60} />
      <Tok name="Ivy" stops={[[0, -1]]} />
      <Tok name="Ian" stops={[[1, -1]]} />
      <Tok name="Nora" stops={[[3, -1], [2, 4], [{ k: 4, bump: 70 }, sw, 24]]} />
      <Tok name="Ned" stops={[[4, -1], [3, 4], [{ k: 5, bump: 70 }, sw, 24]]} />
      <Tok name="Tess" stops={[[2, -1], [{ k: 4, bump: 70 }, 4, 20], [{ k: 2, bump: -60 }, sw, 24]]} />
      <Tok name="Tom" stops={[[5, -1], [{ k: 3, bump: -60 }, sw, 24]]} />
      <Label x={560} y={430} size={60} start={w(0, 'blocks')} end={L1}>3 blocks</Label>
      <Pin x={pos(0)[0] + 78} y={pos(0)[1] - 38} start={w(1, 'block')} end={L2} />
      <Label x={560} y={430} size={60} start={w(1, 'two', 0, 0, 1)} end={L2}>2 ways</Label>
      <Flip a={0} b={1} color={GRN} start={w(1, 'flip')} end={L2} />
      <Flip a={2} b={3} color={ORG} start={w(1, 'flip', 0, 4)} end={L2} />
      <Flip a={4} b={5} color={VIO} start={w(1, 'flip', 0, 8)} end={L2} />
      <EqSplit x={LX} y={670} end={L2} parts={[[T`2 \times 2 \times 2`, w(1, 'with', 0, -12)], [T`= 8`, w(1, 'eight')]]} lastColor={GRN} />
      <EqSplit x={LX} y={750} end={L2} parts={[[T`2 \times 8`, w(1, "that's")], [T`= 16`, w(1, 'sixteen')]]} lastColor={GRN} />
      <Chip x={LX} y={LY(3) + 10} start={w(2, 'all-glued')} end={L3} color={GRN} soft size={50}>16 all-glued</Chip>
      <EqSplit x={LX} y={670} end={L3} color={RED} parts={[[T`-1`, w(2, 'minus')], [T`-1`, w(2, 'three')], [T`-1`, w(2, 'times')]]} />
      <EqSplit x={LX} y={750} end={L3} color={OK} parts={[[T`+1`, w(2, 'plus')], [T`+1`, w(2, 'three', 0, 0, 1)], [T`+1`, w(2, 'times', 0, 0, 1)]]} />
      <Label x={1390} y={680} center={false} size={50} color={RED} start={w(2, 'times')} end={L3}>once per couple</Label>
      <Label x={1390} y={760} center={false} size={50} color={OK} start={w(2, 'times', 0, 0, 1)} end={L3}>once per 2 couples</Label>
      <EqSplit x={LX} y={670} parts={[[T`1 - 3 + 3`, w(3, 'they')], [T`= 1`, w(3, 'good')]]} lastColor={OK} />
      <Label x={1510} y={685} center={false} size={50} color={OK} start={w(3, 'good')}>still counts</Label>
      <EqSplit x={LX} y={LY(3)} parts={[[T`-16`, w(3, 'subtract')]]} color={RED} />
    </>
  );
};

const End: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 2);
  const end = lineEnd(scene, 2);
  const tok: [string, number][] = [['Ivy', 0], ['Nora', 1], ['Tom', 2], ['Ian', 3], ['Ned', 4], ['Tess', 5]];
  return (
    <>
      <Table />
      <Ledger n={4} h={614} />
      <EqSplit x={LX} y={535} parts={[[T`120`, 4], [T`-144`, w(0, 'minus')], [T`+72`, w(0, 'plus')], [T`-16`, w(0, 'minus', 0, 0, 1)]]} />
      <EqSplit x={LX} y={625} parts={[[T`= ?`, w(1, 'is')]]} end={L2} />
      <EqSplit x={LX} y={620} size={84} parts={[[T`= 32`, L2]]} lastColor={OK} />
      {tok.map(([n, k], i) => <Tok key={n} name={n} stops={[[k, L2 + 4 + i * 3]]} />)}
      <ChoiceRow x={920} y={760} size={48} start={L2} greenAt={w(2, 'b')} />
      <Confetti x={1500} y={600} start={end} seed={21} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: cases on Ian's chair ----------
const CaseCard: React.FC<{ x?: number; y: number; label: string; val: string; start: number; end?: number; color?: string; dim?: boolean }> = ({ x = 1000, y, label, val, start, end = INF, color = OK, dim = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 820, height: 96, boxSizing: 'border-box', background: dim ? '#eef0f5' : '#fff', border: `6px solid ${dim ? '#cfd4e2' : color}`, borderRadius: 28, display: 'flex', alignItems: 'center', padding: '0 36px', gap: 20, fontSize: 56, fontWeight: 900, color: dim ? C.muted : color, opacity: ease(f, start, 8), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <span>{label}:</span>
      <span style={{ color: dim ? C.muted : C.ink }}>{val}</span>
    </div>
  );
};
const CY = [150, 262, 374];

const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [L1, L2, L3, L4, L5, L6, L7, L8] = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => at(scene, i));
  const ianSeat = w(1, 'ian');
  const across16 = w(3, 'sixteen');
  const right8 = w(6, 'eight');
  const left8 = w(7, 'eight');
  return (
    <>
      <Table />
      <Tok name="Ivy" stops={[[0, w(0, 'ivy')]]} />
      <Pin x={pos(0)[0] + 78} y={pos(0)[1] - 38} start={w(0, 'ivy') + 10} />
      {/* L0 */}
      <Cross x={pos(1)[0]} y={pos(1)[1]} start={w(0, 'beside')} end={L1} />
      <Cross x={pos(5)[0]} y={pos(5)[1]} start={w(0, 'beside', 0, 6)} end={L1} />
      {[2, 3, 4].map((k, i) => <Ring key={k} k={k} color={OK} start={w(0, 'three') + i * 4} end={L1} />)}
      <Label x={560} y={430} size={60} color={OK} start={w(0, 'three')} end={L1}>3 chairs</Label>
      {/* L1: Ian across */}
      <Tok name="Ian" stops={[[3, ianSeat], [2, w(4, 'two')], [4, w(7, 'two')]]} />
      <Arc a={1} b={2} color="#3c83f6" w={120} op={0.22} start={w(1, 'side-by-side')} end={L4} />
      <Arc a={4} b={5} color="#3c83f6" w={120} op={0.22} start={w(1, 'pairs')} end={L4} />
      {[1, 2, 4, 5].map((k, i) => <Ring key={k} k={k} color={AMB} start={w(1, 'empty') + i * 4} end={w(1, 'make')} />)}
      {/* L2: colour slots */}
      <Dot k={1} color={VIO} start={w(2, 'one', 0, 0, 0)} end={L4} />
      <Dot k={2} color={ORG} start={w(2, 'person')} end={L4} />
      <Dot k={4} color={ORG} start={w(2, 'each', 0, 0, 1)} end={L4} />
      <Dot k={5} color={VIO} start={w(2, 'couple')} end={L4} />
      <Label x={1040} y={400} center={false} size={52} color={RED} start={w(2, 'needs')} end={L3}>partners here would touch</Label>
      {/* L3: example */}
      <Tok name="Nora" stops={[[1, w(3, "pair's")]]} end={L4} />
      <Tok name="Tess" stops={[[2, w(3, "pair's", 0, 6)]]} end={L4} />
      <Tok name="Tom" stops={[[4, w(3, 'order')]]} end={L4} />
      <Tok name="Ned" stops={[[5, w(3, 'order', 0, 6)]]} end={L4} />
      <EqSplit x={1040} y={560} end={L4} parts={[[T`2 \times 2`, w(3, 'two')], [T`\times 2 \times 2`, w(3, 'two', 0, 0, 2)], [T`= 16`, across16]]} lastColor={OK} />
      <Label x={1040} y={650} center={false} size={50} color={C.muted} start={w(3, 'right')} end={L4}>who sits right</Label>
      <Label x={1440} y={650} center={false} size={50} color={C.muted} start={w(3, 'order')} end={L4}>each order</Label>
      <CaseCard y={CY[0]} label="Across" val="16" start={across16} />
      {/* L4: Ian two chairs to the right */}
      <Ring k={1} color={AMB} start={w(4, 'lone')} end={L7} />
      <Arc a={3} b={5} color="#3c83f6" w={120} op={0.22} start={w(4, 'row')} end={L7} />
      {/* L5 */}
      <Tok name="Nora" stops={[[4, w(5, 'middle')]]} end={L7} />
      <Label x={309} y={655} size={50} color="#3c83f6" start={w(5, 'middle')} end={L7}>middle</Label>
      <Tok name="Ned" stops={[[[190, 790], w(5, 'partner')], [1, w(5, 'lone')]]} end={L7} />
      <Label x={560} y={430} size={60} color={VIO} start={w(5, 'four')} end={L6}>4 choices</Label>
      <Label x={1040} y={400} center={false} size={52} color="#3c83f6" start={w(5, 'needs')} end={L6}>middle touches both ends</Label>
      {/* L6 */}
      <Tok name="Tess" stops={[[3, w(6, 'two')], [{ k: 5, bump: 60 }, w(6, 'orders'), 22]]} end={L7} />
      <Tok name="Tom" stops={[[5, w(6, 'ends')], [{ k: 3, bump: -90 }, w(6, 'orders'), 22]]} end={L7} />
      <EqSplit x={1040} y={560} end={L7} parts={[[T`4`, w(6, 'four')], [T`\times 2`, w(6, 'times')], [T`= 8`, right8]]} lastColor={OK} />
      <CaseCard y={CY[1]} label="Right" val="8" start={right8} />
      {/* L7: mirror */}
      <Ring k={5} color={AMB} start={w(7, 'mirror')} end={L8} />
      <Arc a={1} b={3} color="#3c83f6" w={120} op={0.22} start={w(7, 'mirror')} end={L8} />
      <Tok name="Ned" stops={[[5, w(7, 'mirror')]]} />
      <Tok name="Tess" stops={[[3, w(7, 'mirror', 0, 4)]]} />
      <Tok name="Nora" stops={[[2, w(7, 'mirror', 0, 8)]]} />
      <Tok name="Tom" stops={[[1, w(7, 'mirror', 0, 12)]]} />
      <CaseCard y={CY[2]} label="Left" val="8" start={left8} />
      <EqSplit x={1040} y={500} parts={[[T`16`, w(7, 'sixteen')], [T`+ 8`, w(7, 'plus')], [T`+ 8`, w(7, 'plus', 0, 0, 1)], [T`= 32`, w(7, 'thirty-two')]]} lastColor={OK} />
      {/* L8 */}
      <Chip x={1000} y={650} start={w(8, 'small')} color={VIO} soft size={50}>
        <span style={{ whiteSpace: 'normal', width: 700, lineHeight: 1.2, textAlign: 'center' }}>small table: cases on one partner&apos;s chair</span>
      </Chip>
    </>
  );
};

// ---------- traps ----------
const TG: Geo = { cx: 1500, cy: 600, n: 6, s: 0.55, ps: 0.55 };
const BLOCKS: [string, number, number][] = [['Ivy', 0, 0], ['Ian', 1, 0], ['Nora', 2, 0], ['Ned', 3, 0], ['Tess', 4, 0], ['Tom', 5, 0]];
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [L1, L2, L3, L4, L5] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const reds: [number, number, number][] = [[2, w(0, 'c'), L1], [0, w(1, 'a'), L3], [3, w(3, 'd'), L4], [4, w(4, 'e'), INF]];
  const ag = w(0, 'all-glued');
  const bar = (a: number, b: number) => 1600 * ((b - a) / 120);
  return (
    <>
      <ChoiceRow x={60} y={140} size={56} reds={reds} />
      {/* L0: C 48 */}
      <Win from={0} to={L1}>
        <EqSplit x={100} y={330} parts={[[T`120 - 144 + 72 = 48`, w(0, 'forty-eight')]]} />
        <EqSplit x={100} y={440} parts={[[W('missing'), w(0, 'sixteen')], [rc('-16'), w(0, 'sixteen')]]} />
        <Label x={100} y={560} center={false} size={50} color={RED} start={ag}>16 all-glued still count</Label>
        <Table geo={TG} start={ag} />
        <Arc a={0} b={1} color={GRN} start={ag} geo={TG} w={10} />
        <Arc a={2} b={3} color={VIO} start={ag} geo={TG} w={10} />
        <Arc a={4} b={5} color={ORG} start={ag} geo={TG} w={10} />
        <Seat geo={TG} txt={false} list={BLOCKS.map(([n, k]) => [n, k, ag] as [string, Place, number])} />
      </Win>
      {/* L1: A 16, only Ian across */}
      <Win from={L1} to={L2}>
        <CaseCard x={100} y={330} label="Across" val="16" start={L1} />
        <CaseCard x={100} y={440} label="Right" val="8" start={L1} dim />
        <CaseCard x={100} y={550} label="Left" val="8" start={L1} dim />
        <Label x={100} y={680} center={false} size={50} color={RED} start={w(1, 'only')}>only Ian across</Label>
        <Table geo={TG} start={w(1, 'straight')} />
        <Seat geo={TG} txt={false} list={[['Ivy', 0, w(1, 'straight')], ['Ian', 3, w(1, 'straight')]]} />
      </Win>
      {/* L2: A 16 again, the all-glued count */}
      <Win from={L2} to={L3}>
        <Label x={100} y={340} center={false} size={56} start={w(2, 'all-glued')}>all glued: 16</Label>
        <Label x={100} y={440} center={false} size={56} color={RED} start={w(2, 'together')}>together, not apart</Label>
        <Table geo={TG} start={w(2, 'all-glued')} />
        <Arc a={0} b={1} color={GRN} start={w(2, 'all-glued')} geo={TG} w={10} />
        <Arc a={2} b={3} color={VIO} start={w(2, 'all-glued')} geo={TG} w={10} />
        <Arc a={4} b={5} color={ORG} start={w(2, 'all-glued')} geo={TG} w={10} />
        <Seat geo={TG} txt={false} list={BLOCKS.map(([n, k]) => [n, k, w(2, 'all-glued')] as [string, Place, number])} />
      </Win>
      {/* L3: D 64 */}
      <Win from={L3} to={L4}>
        <EqSplit x={100} y={340} parts={[[T`120 - 144 + 72`, w(3, 'sixty-four')], [rc('+16'), w(3, 'added')], [T`= 64`, w(3, 'sixteen')]]} />
        <EqSplit x={100} y={470} parts={[[W('should be'), w(3, 'subtracting')], [T`-16`, w(3, 'subtracting')]]} lastColor={OK} />
      </Win>
      {/* L4: E 88 */}
      <Win from={L4} to={L5}>
        <Label x={100} y={340} center={false} size={56} color={RED} start={w(4, 'eighty-eight')}>88 bad seatings</Label>
        <Label x={100} y={440} center={false} size={50} start={w(4, 'side')}>a couple side by side</Label>
        <Table geo={TG} start={w(4, 'bad')} />
        <Seat geo={TG} txt={false} list={[['Ivy', 0, w(4, 'bad')], ['Tess', 1, w(4, 'bad')], ['Ned', 2, w(4, 'bad')], ['Nora', 3, w(4, 'bad')], ['Ian', 4, w(4, 'bad')], ['Tom', 5, w(4, 'bad')]]} />
        <Cross x={(pos(2, TG)[0] + pos(3, TG)[0]) / 2} y={(pos(2, TG)[1] + pos(3, TG)[1]) / 2} start={w(4, 'side')} size={64} />
      </Win>
      {/* L5: 32 + 88 = 120, bar to scale */}
      <Win from={L5} to={INF}>
        <div style={{ position: 'absolute', left: 100, top: 360, width: bar(0, 32), height: 120, boxSizing: 'border-box', background: OK, borderRadius: '24px 0 0 24px', color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>32 good</div>
        <div style={{ position: 'absolute', left: 100 + bar(0, 32), top: 360, width: bar(32, 120), height: 120, boxSizing: 'border-box', background: RED, borderRadius: '0 24px 24px 0', color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>88 bad</div>
        <EqSplit x={100} y={560} parts={[[T`32`, w(5, 'thirty-two')], [T`+ 88`, w(5, 'eighty-eight')], [T`= 120`, w(5, 'hundred')]]} lastColor={OK} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const people: [string, number, number, number][] = [
    ['Zoe', 1070, 580, w(0, 'friends')], ['Nora', 1260, 580, w(0, 'two', 0, 0, 1)], ['Ned', 1450, 580, w(0, 'two', 0, 6, 1)], ['Max', 1640, 580, w(0, 'friends', 0, 6)],
    ['Hazel', 1070, 760, w(0, 'hazel')], ['Tess', 1260, 760, w(0, 'couples')], ['Tom', 1450, 760, w(0, 'couples', 0, 6)],
  ];
  return (
    <>
      <Table geo={VQ} />
      <PromptCard x={860} y={130} w={1020} segs={VSEGS([w(0, 'hazel'), w(1, 'rotations'), w(1, 'no'), w(1, 'how')])} />
      {people.map(([n, x, y, s]) => <Tok key={n} name={n} stops={[[[x, y], s]]} />)}
      <Label x={1070} y={622} size={48} color={SLATE} start={w(0, 'friends')}>single</Label>
      <Label x={1640} y={622} size={48} color={SLATE} start={w(0, 'friends', 0, 6)}>single</Label>
      <Chip x={450} y={350} center start={w(1, 'rotations')} color={VIO} soft size={50}>spin = same</Chip>
      <Chip x={450} y={450} center start={w(1, 'no')} color={RED} soft size={50}>✗ touching</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <PromptCard x={60} y={140} w={1250} segs={VSEGS()} />
    <Table geo={PG7} />
    <Seat geo={PG7} txt={false} list={[['Hazel', 0, -1], ['Nora', 1, -1], ['Tess', 2, -1], ['Zoe', 3, -1], ['Ned', 4, -1], ['Tom', 5, -1], ['Max', 6, -1]]} />
    <Countdown scene={scene} seconds={5} x={1600} y={596} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [L1, L2, L3, L4, L5, L6] = [1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const end = lineEnd(scene, 6);
  const hz = w(0, 'hazel');
  const glue1 = w(1, 'glued');
  const glue2 = w(3, 'glued');
  const six = w(0, 'six');
  const VY = (i: number) => 150 + 100 * i;
  const WY = 660;
  return (
    <>
      <Table geo={V7} />
      <Card x={1000} y={130} w={820} h={520} start={-10} color={C.line} />
      <Arc a={1} b={2} color={VIO} start={glue1} geo={V7} />
      <Arc a={4} b={5} color={ORG} start={glue2 + 6} geo={V7} />
      <Tok name="Hazel" stops={[[0, hz]]} geo={V7} />
      <Pin x={pos(0, V7)[0] + 78} y={pos(0, V7)[1] - 38} start={hz + 10} />
      <Tok name="Nora" stops={[[1, six]]} geo={V7} />
      <Tok name="Tess" stops={[[2, six + 8], [3, glue1], [4, glue2]]} geo={V7} />
      <Tok name="Zoe" stops={[[3, six + 16], [4, glue1], [3, glue2]]} geo={V7} />
      <Tok name="Ned" stops={[[4, six + 24], [2, glue1]]} geo={V7} />
      <Tok name="Tom" stops={[[5, six + 32]]} geo={V7} />
      <Tok name="Max" stops={[[6, six + 40]]} geo={V7} />
      {/* L0 */}
      <EqSplit x={LX} y={WY} end={L1} parts={[[T`6`, six], [T`\times 5`, six + 8], [T`\times 4`, six + 16], [T`\times 3`, six + 24], [T`\times 2`, six + 32], [T`\times 1`, six + 40]]} />
      <EqSplit x={LX} y={WY + 80} end={L1} parts={[[T`= 720`, w(0, 'hundred')]]} lastColor={OK} />
      <EqSplit x={LX} y={VY(0)} parts={[[W('All:'), w(0, 'hundred')], [T`720`, w(0, 'hundred')]]} />
      {/* L1 */}
      <Label x={560} y={400} size={56} start={w(1, 'six')} end={L2}>6 things</Label>
      <Label x={560} y={470} size={56} start={w(1, 'five')} end={w(1, 'hundred')}>5 others</Label>
      <Label x={560} y={470} size={60} color={GRN} start={w(1, 'hundred')} end={L2}>120 ways</Label>
      {/* L2 */}
      <Flip a={1} b={2} color={VIO} start={w(2, 'flips')} end={L3} geo={V7} />
      <EqSplit x={LX} y={WY} end={L3} parts={[[T`2 \times 120`, w(2, 'two')], [T`= 240`, w(2, 'forty')]]} lastColor={GRN} />
      <EqSplit x={LX} y={WY + 80} end={L3} parts={[[T`2 \times 240`, w(2, 'couples')], [T`= 480`, w(2, 'eighty')]]} lastColor={GRN} />
      <EqSplit x={LX} y={VY(1)} parts={[[T`-480`, w(2, 'eighty')]]} color={RED} />
      {/* L3 */}
      <Label x={560} y={400} size={56} start={w(3, 'five')} end={L4}>5 things</Label>
      <Label x={560} y={470} size={56} start={w(3, 'four')} end={w(3, 'twenty-four')}>4 others</Label>
      <Label x={560} y={470} size={60} color={GRN} start={w(3, 'twenty-four')} end={L4}>24 ways</Label>
      {/* L4 */}
      <Flip a={1} b={2} color={VIO} start={w(4, 'flip')} end={L5} geo={V7} />
      <Flip a={4} b={5} color={ORG} start={w(4, 'flip', 0, 6)} end={L5} geo={V7} />
      <EqSplit x={LX} y={WY} end={L5} parts={[[T`2 \times 2`, w(4, 'four')], [T`= 4`, w(4, 'patterns')]]} />
      <EqSplit x={LX} y={WY + 80} end={L5} parts={[[T`4 \times 24`, w(4, 'ninety-six', 0, -20)], [T`= 96`, w(4, 'ninety-six')]]} lastColor={GRN} />
      <EqSplit x={LX} y={VY(2)} parts={[[T`+96`, w(4, 'ninety-six')]]} color={OK} />
      {/* L5, L6 */}
      <EqSplit x={LX} y={VY(3)} parts={[[T`720`, w(5, 'seven')], [T`-480`, w(5, 'minus')], [T`+96`, w(5, 'plus')]]} />
      <EqSplit x={LX} y={VY(3) + 90} end={L6} parts={[[T`= ?`, w(5, 'is')]]} />
      <EqSplit x={LX} y={VY(3) + 80} size={84} parts={[[T`= 336`, L6]]} lastColor={OK} />
      <Confetti x={1500} y={440} start={end} seed={8} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const g = w(0, 'glue');
  return (
    <>
      <Table />
      <Arc a={0} b={1} color={GRN} start={g} />
      <Arc a={2} b={3} color={VIO} start={g + 6} />
      <Arc a={4} b={5} color={ORG} start={g + 12} />
      <Seat list={[['Ivy', 0, 4], ['Ian', 1, 8], ['Nora', 2, 12], ['Ned', 3, 16], ['Tess', 4, 20], ['Tom', 5, 24]]} />
      <Pin x={pos(0)[0] + 78} y={pos(0)[1] - 38} start={w(1, 'pin')} />
      <Chip x={1040} y={210} start={g} color={GRN} size={58}>glue partners</Chip>
      <Chip x={1040} y={330} start={w(0, 'subtract')} color={RED} soft size={58}>subtract</Chip>
      <Chip x={1040} y={450} start={w(0, 'add')} color={OK} soft size={58}>add back</Chip>
      <Chip x={1040} y={570} start={w(0, 'keep')} color={VIO} soft size={58}>keep switching</Chip>
      <EqSplit x={1040} y={700} size={90} parts={[[T`-`, w(0, 'subtract')], [T`+`, w(0, 'add')], [T`-`, w(0, 'keep')]]} />
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-total': Total,
  'sol1-one': One,
  'sol1-two': Two,
  'sol1-three': Three,
  'sol1-end': End,
  'sol2-cases': Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the round table, the one touching pair with a red X. No answer, no choices, no bands.
const THG: Geo = { cx: 330, cy: 330, n: 6, s: 0.78, ps: 1 };
export const Thumb: React.FC = () => {
  const seats: [string, number][] = [['Ivy', 0], ['Tess', 1], ['Ned', 2], ['Nora', 3], ['Ian', 4], ['Tom', 5]];
  const [mx, my] = [(pos(2, THG)[0] + pos(3, THG)[0]) / 2, (pos(2, THG)[1] + pos(3, THG)[1]) / 2];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Who', 'Sits', <span key="u" style={{ color: RED }}>Where?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 660 }}>
        <svg width={660} height={660} style={{ position: 'absolute', left: 0, top: 0 }}>
          <circle cx={THG.cx} cy={THG.cy} r={190 * THG.s} fill="#f3e3c7" stroke="#c9a86a" strokeWidth={8} />
        </svg>
        {seats.map(([n, k]) => {
          const [x, y] = pos(k, THG);
          return <div key={n} style={{ position: 'absolute', left: x - 50, top: y - 50, width: 100, height: 100, borderRadius: '50%', background: COL[n], border: '6px solid #fff', boxShadow: `0 0 0 6px ${COL[n]}` }} />;
        })}
        <svg width={90} height={90} viewBox="0 0 76 76" style={{ position: 'absolute', left: mx - 45, top: my - 45 }}>
          <circle cx={38} cy={38} r={36} fill="#fff" stroke={RED} strokeWidth={5} />
          <path d="M22 22 L54 54 M54 22 L22 54" stroke={RED} strokeWidth={9} strokeLinecap="round" />
        </svg>
      </div>
    </ThumbFrame>
  );
};
