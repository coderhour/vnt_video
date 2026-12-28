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

export const SLUG = '2026-12-28-four-couples-dinner-ring';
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
const BLU = '#3b82f6';
const SLATE = '#64748b';
const COL: Record<string, string> = {
  Ivy: GRN, Ian: GRN, Nora: VIO, Ned: VIO, Tess: ORG, Tom: ORG, Rosa: BLU, Ray: BLU, Hazel: SLATE,
  N1: VIO, N2: VIO, T1: ORG, T2: ORG, R1: BLU, R2: BLU,
};
const LET: Record<string, string> = { N: VIO, T: ORG, R: BLU };

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of a spoken word / phrase (tokens as in words.json, e.g. "twenty-four") in line i. A missing phrase throws. */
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
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
const mw = (s: Scene) => (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(s, i, p, sk, off, nth);
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;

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

const Pulse: React.FC<{ cx: number; cy: number; start: number; children: React.ReactNode }> = ({ cx, cy, start, children }) => {
  const f = useCurrentFrame();
  const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / 24)));
  return <div style={{ position: 'absolute', inset: 0, transformOrigin: `${cx}px ${cy}px`, transform: `scale(${1 + 0.12 * p})` }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the round table ----------
type Geo = { cx: number; cy: number; n: number; s: number; ps: number };
const RC = 290;
const G0: Geo = { cx: 560, cy: 470, n: 8, s: 1, ps: 1 };
const V7: Geo = { cx: 560, cy: 470, n: 7, s: 1, ps: 1 };
const angOf = (k: number, n: number) => ((-90 + (360 / n) * k) * Math.PI) / 180;
const pos = (k: number, g: Geo = G0): [number, number] => [g.cx + RC * g.s * Math.cos(angOf(k, g.n)), g.cy + RC * g.s * Math.sin(angOf(k, g.n))];
const PIN = (k: number, g: Geo = G0): [number, number] => [pos(k, g)[0] + 78 * g.ps, pos(k, g)[1] - 38 * g.ps];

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
/** A person on the table. stops = [where, frame it gets there]; the first stop is where it appears (-1 = already there). `label` = text on the pill, `narrow` = a letter tile. */
const Tok: React.FC<{ name: string; stops: Stop[]; geo?: Geo; end?: number; txt?: boolean; label?: string; narrow?: boolean }> = ({ name, stops, geo = G0, end = INF, txt = true, label, narrow = false }) => {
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
  const w = (narrow ? 100 : txt ? (name === 'Hazel' ? 176 : 156) : 84) * geo.ps;
  const h = (txt || narrow ? 72 : 84) * geo.ps;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: h / 2, background: col, border: `${Math.max(2, 5 * geo.ps)}px solid #fff`, boxShadow: `0 0 0 ${Math.max(2, 5 * geo.ps)}px ${col}, 0 4px 12px rgba(30,40,80,0.2)`, color: '#fff', fontSize: narrow ? 56 : 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', transform: `scale(${sc})`, opacity: 1 - ease(f, end - 6, 6) }}>
      {txt || narrow ? label ?? name : ''}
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

/** The four glue bands (k0-k1, k2-k3, k4-k5, k6-k7), the first `n` of them. */
const BANDS: [number, number, string][] = [[0, 1, GRN], [2, 3, VIO], [4, 5, ORG], [6, 7, BLU]];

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

/** Two-way arrow = "flip", drawn `off` px outside the chair circle beside chairs a..b (negative = on the table, clear of the caption). */
const Flip: React.FC<{ a: number; b: number; color: string; start: number; end?: number; geo?: Geo; off?: number }> = ({ a, b, color, start, end = INF, geo = G0, off = 112 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const an = (angOf(a, geo.n) + angOf(b, geo.n)) / 2;
  const x = geo.cx + (RC * geo.s + off) * Math.cos(an);
  const y = geo.cy + (RC * geo.s + off) * Math.sin(an);
  return (
    <svg width={110} height={60} viewBox="0 0 110 60" style={{ position: 'absolute', left: x - 55, top: y - 30, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7) }}>
      <path d="M14 30 H96 M34 10 L14 30 L34 50 M76 10 L96 30 L76 50" stroke={color} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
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
const mkSeg = (m: number[]) => (t: string, i: number): Seg => (m[i] === undefined ? t : [t, m[i]]);
/** Question text; m = mark frames for [Four married couples, 8 identical chairs, rotation sentence, no one next to spouse]. */
const QSEGS = (m: number[] = []): Seg[] => {
  const mk = mkSeg(m);
  return [mk('Four married couples', 0), ' sit around a round table with ', mk('8 identical chairs.', 1), ' ', mk('Two seatings count as the same if one is a rotation of the other.', 2), ' In how many different seatings is ', mk('no one next to their own spouse?', 3)];
};
const VSEGS = (m: number[] = []): Seg[] => {
  const mk = mkSeg(m);
  return [mk('Three couples and Hazel sit around a round table with 7 chairs.', 0), ' ', mk('Rotations count as the same.', 1), ' ', mk('No one sits beside their own partner.', 2), ' ', mk('How many seatings?', 3)];
};

const VALS = ['1392', '1488', '2160', '2790', '5040'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; start?: number; end?: number; reds?: [number, number, number][] }> = ({ x, y, size, pulses = [], start = -10, end = INF, reds = [] }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {VALS.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const rd = reds.find(([k, s, e]) => k === i && f >= s && f < e);
        const bg = rd ? '#fde8e8' : C.card;
        const fg = rd ? RED : C.ink;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: bg, color: fg, border: `4px solid ${rd ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: rd ? RED : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the ledger (right side of every Solution 1 scene) ----------
const LY = (i: number) => 150 + 100 * i;
const LX = 1040;
const Ledger: React.FC<{ n: number; h?: number }> = ({ n, h = 540 }) => (
  <>
    <Card x={1000} y={130} w={820} h={h} start={-10} color={C.line} />
    {n > 0 && <EqSplit x={LX} y={LY(0)} parts={[[W('All seatings'), -10], [T`5040`, -10]]} />}
    {n > 1 && <EqSplit x={LX} y={LY(1)} parts={[[T`- 4 \times 1440 =`, -10], [T`-5760`, -10]]} lastColor={RED} />}
    {n > 2 && <EqSplit x={LX} y={LY(2)} parts={[[T`+ 6 \times 480 =`, -10], [T`+2880`, -10]]} lastColor={OK} />}
    {n > 3 && <EqSplit x={LX} y={LY(3)} parts={[[T`- 4 \times 192 =`, -10], [T`-768`, -10]]} lastColor={RED} />}
    {n > 4 && <EqSplit x={LX} y={LY(4)} parts={[[T`+96`, -10]]} color={OK} />}
  </>
);

// ---------- intro ----------
/** The table on its way (k 0 -> 1) from the big left spot to the small one under the choices. */
const QG = (k: number): Geo => ({ cx: 560 + 400 * k, cy: 470 + 230 * k, n: 8, s: 1 - 0.58 * k, ps: 1 - 0.58 * k });
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mw(scene);
  const card = w(1, 'can'); // the question card and the choices are up by frame 240
  const pairs: [string, string, number][] = [['Ivy', 'Ian', 250], ['Nora', 'Ned', 360], ['Tess', 'Tom', 470], ['Rosa', 'Ray', 580]];
  return (
    <>
      <Table geo={QG(ease(f, card, 14))} />
      <Win to={card + 8}>
      <Label x={1260} y={125} size={52} start={w(1, 'four')}>4 couples</Label>
      {pairs.map(([a, b, y], i) => (
        <Pulse key={a} cx={1261} cy={y} start={w(1, 'four') + i * 9}>
          <Tok name={a} stops={[[[1180, y], 22 + i * 14]]} />
          <Tok name={b} stops={[[[1342, y], 22 + i * 14]]} />
        </Pulse>
      ))}
      <Cross x={1520} y={250} start={w(0, 'beside')} size={100} />
      <Label x={1710} y={222} size={50} color={RED} start={w(0, 'beside', 0, 6)}>touching!</Label>
      </Win>
      <Win from={card + 8}>
        <PromptCard w={1800} y={130} segs={QSEGS([INF, INF, INF, INF])} />
        <ChoiceRow x={120} y={440} size={56} />
      </Win>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = mw(scene);
  const pulses = [w(4, 'a'), w(4, 'b'), w(5, 'c'), w(5, 'd'), w(5, 'e')];
  return (
    <>
      <Table geo={QG(1)} />
      <PromptCard w={1800} y={130} segs={QSEGS([w(1, 'four'), w(1, 'eight'), w(2, 'rotation'), w(3, 'no')])} />
      <ChoiceRow x={120} y={440} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const GOOD: [string, number][] = [['Ivy', 0], ['Nora', 1], ['Tom', 2], ['Ian', 3], ['Rosa', 4], ['Ned', 5], ['Tess', 6], ['Ray', 7]];
const MIRROR: [string, number][] = [['Ivy', 0], ['Ray', 1], ['Tess', 2], ['Ned', 3], ['Rosa', 4], ['Ian', 5], ['Tom', 6], ['Nora', 7]];
const AG: Geo = { cx: 470, cy: 500, n: 8, s: 0.66, ps: 0.66 };
const BG: Geo = { cx: 1420, cy: 500, n: 8, s: 0.66, ps: 0.66 };
const Asked: SceneComponent = ({ scene }) => {
  const w = mw(scene);
  const [L1, L2] = [1, 2].map((i) => at(scene, i));
  const s1 = w(0, 'table') + 8;
  const s2 = w(0, 'over') + 4;
  const names: [string, string, number, number, number][] = [
    ['Ivy', 'Ian', 230, w(2, 'ivy'), w(2, 'ian')],
    ['Nora', 'Ned', 350, w(2, 'nora'), w(2, 'ned')],
    ['Tess', 'Tom', 470, w(2, 'tess'), w(2, 'tom')],
    ['Rosa', 'Ray', 590, w(2, 'rosa'), w(2, 'ray')],
  ];
  return (
    <>
      <Win from={0} to={L1}>
        <Table />
        {GOOD.map(([n, k], i) => (
          <Tok key={n} name={n} stops={[[k, 2 + i * 3], [k + 1, s1], [k + 2, s2]]} />
        ))}
        <Chip x={1040} y={440} start={w(0, 'still')} color={OK} size={52}>spin = same seating ✓</Chip>
      </Win>
      <Win from={L1} to={L2}>
        <Table geo={AG} start={L1 - 4} />
        <Seat geo={AG} txt={false} list={GOOD.map(([n, k]): [string, Place, number] => [n, k, L1 + 2])} />
        <Label x={470} y={130} size={52} start={L1 + 2}>this seating</Label>
        <Table geo={BG} start={w(1, 'mirror')} />
        <Seat geo={BG} txt={false} list={MIRROR.map(([n, k]): [string, Place, number] => [n, k, w(1, 'mirror')])} />
        <Label x={1420} y={130} size={52} start={w(1, 'mirror')}>mirror image</Label>
        <Label x={945} y={440} size={110} color={RED} weight={900} start={w(1, 'different')}>≠</Label>
        <Chip x={945} y={738} center start={w(1, 'both')} color={OK} size={52}>2 different seatings</Chip>
      </Win>
      <Win from={L2}>
        <Table />
        <Seat list={GOOD.map(([n, k]): [string, Place, number] => [n, k, L2 + 2])} />
        {names.map(([a, b, y, sa, sb]) => (
          <div key={a}>
            <Tok name={a} stops={[[[1130, y], sa]]} />
            <Label x={1252} y={y - 30} size={56} start={sb - 8} color={C.muted}>&amp;</Label>
            <Tok name={b} stops={[[[1380, y], sb]]} />
          </div>
        ))}
      </Win>
    </>
  );
};

// ---------- pause cards ----------
const PG: Geo = { cx: 1600, cy: 218, n: 8, s: 0.3, ps: 0.3 };
const PG7: Geo = { cx: 1600, cy: 218, n: 7, s: 0.3, ps: 0.3 };
const Pause: SceneComponent = ({ scene }) => (
  <>
    <PromptCard w={1250} y={140} segs={QSEGS()} />
    <ChoiceRow x={60} y={640} size={50} />
    <Table geo={PG} />
    <Seat geo={PG} txt={false} list={GOOD.map(([n, k]): [string, Place, number] => [n, k, -1])} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Total: SceneComponent = ({ scene }) => {
  const w = mw(scene);
  const ivy = w(0, 'ivy');
  const rest: [string, number, number][] = [
    ['Nora', 1, w(1, 'seven', 0, 0, 1)], ['Tom', 2, w(1, 'six')], ['Ian', 3, w(1, 'five')], ['Rosa', 4, w(1, 'all')],
    ['Ned', 5, w(1, 'way')], ['Tess', 6, w(1, 'down')], ['Ray', 7, w(1, 'one')],
  ];
  return (
    <>
      <Table />
      <Ledger n={0} />
      <Tok name="Ivy" stops={[[0, ivy]]} />
      <Pin x={PIN(0)[0]} y={PIN(0)[1]} start={ivy + 10} />
      <Chip x={LX} y={560} start={w(0, 'never')} color={VIO} soft size={52}>no more spins</Chip>
      {rest.map(([n, k, s]) => <Tok key={n} name={n} stops={[[k, s]]} />)}
      <EqSplit x={LX} y={LY(0)} parts={[[W('All seatings'), at(scene, 1)], [T`5040`, w(1, 'forty')]]} />
      <EqSplit x={LX} y={250} parts={[[T`7`, w(1, 'seven', 0, 0, 1)], [T`\times 6`, w(1, 'six')], [T`\times 5`, w(1, 'five')], [T`\times 4 \times 3 \times 2`, w(1, 'way')], [T`\times 1`, w(1, 'one')]]} />
      <EqSplit x={LX} y={360} size={76} parts={[[T`= 5040`, w(1, 'forty')]]} lastColor={OK} />
    </>
  );
};

/** The table for Solution 1 scenes: the chair circle, optional bands, tokens. */
const One: SceneComponent = ({ scene }) => {
  const w = mw(scene);
  const [L1, L2, L3, L4] = [1, 2, 3, 4].map((i) => at(scene, i));
  const glue = w(0, 'glue');
  const tog = w(0, 'together');
  const flip = w(2, 'ian');
  const pinAt = w(1, 'block');
  return (
    <>
      <Table />
      <Ledger n={1} />
      <Arc a={0} b={1} color={GRN} start={glue} />
      <Arc a={2} b={3} color={VIO} start={w(4, 'two')} />
      <Tok name="Ivy" stops={[[0, -1], [{ k: 1, bump: 45 }, flip], [0, L4]]} />
      <Tok name="Ian" stops={[[4, -1], [1, tog], [{ k: 0, bump: -45 }, flip], [1, L4]]} />
      <Tok name="Nora" stops={[[1, -1], [4, tog], [2, L4]]} />
      <Tok name="Tom" stops={[[2, -1], [4, L4]]} />
      <Tok name="Rosa" stops={[[3, -1], [5, L4]]} />
      <Tok name="Ned" stops={[[5, -1], [3, L4]]} />
      <Tok name="Tess" stops={[[6, -1]]} />
      <Tok name="Ray" stops={[[7, -1]]} />
      <Label x={820} y={120} size={50} color={GRN} start={w(0, 'block')} end={L1}>1 block</Label>
      <Pin x={PIN(0)[0]} y={PIN(0)[1]} start={pinAt} end={L2} />
      <Label x={560} y={410} size={56} start={w(1, 'seven')} end={w(1, 'six')}>7 things</Label>
      <Label x={560} y={410} size={56} start={w(1, 'six')} end={w(1, 'twenty')}>6 others</Label>
      <Label x={560} y={410} size={64} color={GRN} start={w(1, 'twenty')} end={L2}>720 ways</Label>
      <Flip a={0} b={1} color={GRN} start={w(2, 'flip')} end={L3} />
      <EqSplit x={LX} y={730} end={L3} parts={[[T`2 \times 720`, w(2, 'doubles')], [T`= 1440`, w(2, 'forty')]]} lastColor={GRN} />
      <EqSplit x={LX} y={LY(1)} parts={[[T`- 4 \times 1440 =`, w(3, 'four')], [T`-5760`, w(3, 'sixty')]]} lastColor={RED} />
      <EqSplit x={LX} y={730} end={w(3, 'there')} parts={[[T`4 \times 1440`, w(3, 'four')], [T`= 5760`, w(3, 'sixty')]]} />
      <Card x={1010} y={140} w={800} h={92} start={w(3, 'only')} end={L4} color={AMB} fill="rgba(245,159,10,0.10)" />
      <EqSplit x={LX} y={730} end={L4} parts={[[T`5760 > 5040`, w(3, 'there')]]} color={RED} />
      <Label x={1700} y={715} size={110} color={RED} weight={900} start={w(3, 'there', 0, 4)} end={L4}>!?</Label>
      <Chip x={LX} y={680} start={w(4, 'subtracted')} color={RED} soft size={50}>subtracted</Chip>
      <Chip x={1400} y={680} start={w(4, 'once')} color={RED} soft size={50}>subtracted</Chip>
      <Label x={LX} y={772} center={false} size={50} color={C.muted} start={w(4, 'once')}>two couples at once</Label>
    </>
  );
};

const PAIRCHIPS: [string, string][] = [[GRN, VIO], [GRN, ORG], [GRN, BLU], [VIO, ORG], [VIO, BLU], [ORG, BLU]];
const Dots: React.FC<{ cols: string[] }> = ({ cols }) => <>{cols.map((c, i) => <span key={i} style={{ width: 44, height: 44, borderRadius: '50%', background: c, display: 'inline-block' }} />)}</>;

const Two: SceneComponent = ({ scene }) => {
  const w = mw(scene);
  const [L1, L2] = [1, 2].map((i) => at(scene, i));
  return (
    <>
      <Table />
      <Ledger n={2} />
      <Arc a={0} b={1} color={GRN} start={w(0, 'glue')} />
      <Arc a={2} b={3} color={VIO} start={w(0, 'two')} />
      <Seat list={[['Ivy', 0, -1], ['Ian', 1, -1], ['Nora', 2, -1], ['Ned', 3, -1], ['Tess', 4, -1], ['Rosa', 5, -1], ['Tom', 6, -1], ['Ray', 7, -1]]} />
      <Label x={560} y={375} size={52} start={w(0, 'blocks')} end={L1}>2 blocks</Label>
      <Label x={560} y={440} size={52} start={w(0, 'people')} end={L1}>4 people</Label>
      <Label x={560} y={515} size={64} color={GRN} start={w(0, 'six')} end={L1}>6 things</Label>
      <Pin x={PIN(0)[0]} y={PIN(0)[1]} start={w(1, 'block')} end={L2} />
      <Label x={560} y={375} size={54} start={w(1, 'five')} end={w(1, 'twenty')}>5 others</Label>
      <Label x={560} y={375} size={60} color={GRN} start={w(1, 'twenty')} end={L2}>120 ways</Label>
      <Flip a={0} b={1} color={GRN} start={w(1, 'flip')} end={L2} />
      <Flip a={2} b={3} color={VIO} start={w(1, 'flip', 0, 4)} end={L2} />
      <EqSplit x={LX} y={690} end={L2} parts={[[T`4 \times 120`, w(1, 'four')], [T`= 480`, w(1, 'eighty')]]} lastColor={GRN} />
      <Label x={LX} y={770} center={false} size={50} color={C.muted} start={w(1, 'flip')} end={L2}>4 = 2 × 2 flips</Label>
      <EqSplit x={LX} y={LY(2)} parts={[[T`+ 6 \times 480 =`, w(2, 'add')], [T`+2880`, w(2, 'eighty')]]} lastColor={OK} />
      {PAIRCHIPS.map(([a, b], i) => (
        <Chip key={i} x={1040 + (i % 3) * 270} y={680 + Math.floor(i / 3) * 85} start={w(2, 'six') + i * 7} color="#cfd4e2" soft size={50}>
          <Dots cols={[a, b]} />
        </Chip>
      ))}
    </>
  );
};

const Three: SceneComponent = ({ scene }) => {
  const w = mw(scene);
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  return (
    <>
      <Table />
      <Ledger n={3} />
      <Arc a={0} b={1} color={GRN} start={w(0, 'three')} />
      <Arc a={2} b={3} color={VIO} start={w(0, 'three', 0, 6)} />
      <Arc a={4} b={5} color={ORG} start={w(0, 'three', 0, 12)} />
      <Seat list={[['Ivy', 0, -1], ['Ian', 1, -1], ['Nora', 2, -1], ['Ned', 3, -1], ['Tess', 4, -1], ['Tom', 5, -1], ['Rosa', 6, -1], ['Ray', 7, -1]]} />
      {/* L0: the tally */}
      <EqSplit x={LX} y={690} end={L1} parts={[
        [T`1`, w(0, 'three')], [rc('-1'), w(0, 'minus')], [rc('-1'), w(0, 'three', 0, 0, 1)], [rc('-1'), w(0, 'times')],
        [gc('+1'), w(0, 'plus')], [gc('+1'), w(0, 'three', 0, 0, 2)], [gc('+1'), w(0, 'times', 0, 0, 1)], [T`= 1`, w(0, 'good')],
      ]} lastColor={OK} />
      <Label x={LX} y={770} center={false} size={52} color={OK} start={w(0, 'good')} end={L1}>still counted as good</Label>
      <Label x={560} y={375} size={52} start={w(1, 'three')} end={L2}>3 blocks</Label>
      <Label x={560} y={440} size={52} start={w(1, 'two')} end={L2}>2 people</Label>
      <Label x={560} y={515} size={64} color={GRN} start={w(1, 'five')} end={L2}>5 things</Label>
      <Pin x={PIN(0)[0]} y={PIN(0)[1]} start={w(2, 'block')} end={L3} />
      <Label x={560} y={375} size={54} start={w(2, 'four')} end={w(2, 'twenty-four')}>4 others</Label>
      <Label x={560} y={375} size={60} color={GRN} start={w(2, 'twenty-four')} end={L3}>24 ways</Label>
      <Flip a={0} b={1} color={GRN} start={w(2, 'flip')} end={L3} />
      <Flip a={2} b={3} color={VIO} start={w(2, 'flip', 0, 4)} end={L3} />
      <Flip a={4} b={5} off={-150} color={ORG} start={w(2, 'flip', 0, 8)} end={L3} />
      <EqSplit x={LX} y={690} end={L3} parts={[[T`8 \times 24`, w(2, 'eight')], [T`= 192`, w(2, 'ninety-two')]]} lastColor={GRN} />
      <Label x={LX} y={770} center={false} size={50} color={C.muted} start={w(2, 'flip')} end={L3}>8 = 2 × 2 × 2 flips</Label>
      <EqSplit x={LX} y={LY(3)} parts={[[T`- 4 \times 192 =`, w(3, 'subtract')], [T`-768`, w(3, 'sixty-eight')]]} lastColor={RED} />
      {[[GRN, VIO, ORG], [GRN, VIO, BLU], [GRN, ORG, BLU], [VIO, ORG, BLU]].map((cols, i) => (
        <Chip key={i} x={1040 + (i % 2) * 330} y={680 + Math.floor(i / 2) * 85} start={w(3, 'four') + i * 8} color="#cfd4e2" soft size={50}>
          <Dots cols={cols} />
        </Chip>
      ))}
    </>
  );
};

const Four: SceneComponent = ({ scene }) => {
  const w = mw(scene);
  const [L1, L2] = [1, 2].map((i) => at(scene, i));
  return (
    <>
      <Table />
      <Ledger n={4} />
      {BANDS.map(([a, b, c], i) => <Arc key={a} a={a} b={b} color={c} start={w(0, 'four') + i * 6} />)}
      <Seat list={[['Ivy', 0, -1], ['Ian', 1, -1], ['Nora', 2, -1], ['Ned', 3, -1], ['Tess', 4, -1], ['Tom', 5, -1], ['Rosa', 6, -1], ['Ray', 7, -1]]} />
      <EqSplit x={LX} y={668} end={L2} parts={[[T`1`, w(0, 'one')], [rc('-4'), w(0, 'four', 0, 0, 1)], [gc('+6'), w(0, 'six')], [rc('-4'), w(0, 'four', 0, 0, 2)]]} />
      <EqSplit x={LX + 372} y={668} end={L2} parts={[[T`= -1`, w(1, 'one')]]} lastColor={RED} />
      <Chip x={LX} y={750} start={w(1, 'subtracted')} end={L2} color={RED} soft size={50}>subtracted once too often</Chip>
      <Pin x={PIN(0)[0]} y={PIN(0)[1]} start={w(2, 'block')} />
      <Label x={560} y={375} size={54} start={w(2, 'three')} end={w(2, 'six')}>3 others</Label>
      <Label x={560} y={375} size={60} color={GRN} start={w(2, 'six')} end={INF}>6 ways</Label>
      <Flip a={0} b={1} color={GRN} start={w(2, 'flip')} />
      <Flip a={2} b={3} color={VIO} start={w(2, 'flip', 0, 4)} />
      <Flip a={4} b={5} off={-150} color={ORG} start={w(2, 'flip', 0, 8)} />
      <Flip a={6} b={7} color={BLU} start={w(2, 'flip', 0, 12)} />
      <EqSplit x={LX} y={690} parts={[[T`16 \times 6`, w(2, 'sixteen')], [T`= 96`, w(2, 'ninety-six')]]} lastColor={OK} />
      <Label x={LX} y={770} center={false} size={50} color={C.muted} start={w(2, 'flip')}>16 = 2 × 2 × 2 × 2 flips</Label>
      <EqSplit x={LX} y={LY(4)} parts={[[T`+96`, w(2, 'ninety-six')]]} color={OK} />
    </>
  );
};

const End: SceneComponent = ({ scene }) => {
  const w = mw(scene);
  const L2 = at(scene, 2);
  const end = lineEnd(scene, 2);
  return (
    <>
      <Table />
      <Ledger n={5} />
      <EqSplit x={LX} y={690} parts={[[T`5040`, w(0, 'forty')], [T`- 5760`, w(0, 'sixty')], [T`+ 2880`, w(0, 'eighty')]]} />
      <EqSplit x={LX} y={765} parts={[[T`- 768`, w(1, 'sixty-eight')], [T`+ 96`, w(1, 'ninety-six')]]} />
      <EqSplit x={LX + 340} y={765} end={L2} parts={[[T`= ?`, w(1, 'is')]]} />
      <EqSplit x={LX + 340} y={755} size={80} parts={[[T`= 1488`, L2]]} lastColor={OK} />
      {GOOD.map(([n, k], i) => <Tok key={n} name={n} stops={[[k, L2 + 4 + i * 3]]} />)}
      <Chip x={1690} y={765} start={w(2, 'b')} color={OK} size={52}>B ✓</Chip>
      <Confetti x={1500} y={600} start={end} seed={21} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: where does Ian sit? ----------
const Tile: React.FC<{ ch: string; x: number; y: number; start: number; end?: number }> = ({ ch, x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 110, height: 110, borderRadius: 24, background: LET[ch], color: '#fff', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.08, pop(f, start))})`, opacity: 1 - ease(f, end - 6, 6), boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }}>{ch}</div>
  );
};
const Slot: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 110, height: 110, boxSizing: 'border-box', borderRadius: 24, border: `5px dashed ${C.line}`, background: '#fff', opacity: ease(f, start, 8) }} />;
};
const Letters: React.FC<{ s: string }> = ({ s }) => (
  <>{s.split('').map((c, i) => <span key={i} style={{ color: LET[c] }}>{c}</span>)}</>
);
const TX = (i: number) => 1060 + 130 * i;

const Sol2Row: SceneComponent = ({ scene }) => {
  const w = mw(scene);
  const [L1, L3] = [1, 3].map((i) => at(scene, i));
  const names = ['Nora', 'Ned', 'Tess', 'Tom', 'Rosa', 'Ray'];
  const letters = 'NNTTRR';
  const lt = w(1, 'letter');
  const ends = ['NRTR', 'RNRT', 'RNTR', 'RTNR', 'RTRN'];
  return (
    <>
      <Table />
      <Tok name="Ivy" stops={[[0, w(0, 'ivy')]]} />
      <Pin x={PIN(0)[0]} y={PIN(0)[1]} start={w(0, 'ivy') + 10} />
      <Cross x={pos(1)[0]} y={pos(1)[1]} start={w(0, 'beside')} end={L1} />
      <Cross x={pos(7)[0]} y={pos(7)[1]} start={w(0, 'beside', 0, 6)} end={L1} />
      {[2, 3, 4, 5, 6].map((k, i) => <Ring key={k} k={k} color={OK} start={w(0, 'five') + i * 4} end={L1} />)}
      <Label x={560} y={430} size={60} color={OK} start={w(0, 'five')} end={L1}>5 chairs</Label>
      {/* L1: the other six become letters */}
      {names.map((n, i) => (
        <Tok key={n} name={n} stops={[[[1100 + (i % 3) * 200, 190 + Math.floor(i / 3) * 90], w(1, 'three') + i * 3]]} end={lt} />
      ))}
      {letters.split('').map((c, i) => <Tile key={i} ch={c} x={TX(i)} y={160} start={lt + i * 3} />)}
      {/* L2: a plain row */}
      {letters.split('').map((_, i) => <Slot key={i} x={TX(i)} y={300} start={w(2, 'row')} />)}
      <EqSplit x={TX(0) + 30} y={425} end={L3} parts={[[T`3`, w(2, 'three')]]} />
      <EqSplit x={TX(1) + 30} y={425} end={L3} parts={[[T`2`, w(2, 'two')]]} />
      {/* L3: N T then five endings */}
      <Tile ch="N" x={TX(0)} y={300} start={w(3, 'n')} />
      <Tile ch="T" x={TX(1)} y={300} start={w(3, 't')} />
      {ends.map((e, i) => (
        <Chip key={e} x={1040 + (i % 3) * 270} y={495 + Math.floor(i / 3) * 102} start={w(3, 'five') + i * 6} color="#cfd4e2" soft size={52}>
          <Letters s={e} />
        </Chip>
      ))}
      <EqSplit x={LX} y={700} parts={[[T`3 \times 2 \times 5`, w(3, 'three')], [T`= 30`, w(3, 'thirty')]]} lastColor={OK} />
    </>
  );
};

const CaseCard: React.FC<{ y: number; label: string; val: string; start: number; end?: number; color?: string }> = ({ y, label, val, start, end = INF, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 1000, top: y, width: 820, height: 92, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, display: 'flex', alignItems: 'center', padding: '0 36px', gap: 20, fontSize: 56, fontWeight: 900, color, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <span>{label}:</span>
      <span style={{ color: C.ink }}>{val}</span>
    </div>
  );
};
const CY = (i: number) => 150 + 100 * i;

const Sol2Cases: SceneComponent = ({ scene }) => {
  const w = mw(scene);
  const [L1, L2, L3, L4, L5, L6, L7] = [1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const ian = w(0, 'ian');
  const twins = w(0, 'twins');
  const ps = (k: number, s: number): Stop => [k, s];
  return (
    <>
      <Table />
      <Tok name="Ivy" stops={[[0, -1]]} />
      <Pin x={PIN(0)[0]} y={PIN(0)[1]} start={-1} />
      {/* letters, read clockwise from chair 1: case 1 (L1), case 2 (L2), case 3 (L3) */}
      <Tok name="N1" label="N" narrow stops={[[1, twins], ps(2, L2), ps(3, L3)]} />
      <Tok name="N2" label="N" narrow stops={[[3, twins], ps(4, L2), ps(5, L3)]} />
      <Tok name="T1" label="T" narrow stops={[[4, w(1, 'four')], ps(1, L2)]} />
      <Tok name="R1" label="R" narrow stops={[[5, w(1, 'four', 0, 5)], ps(2, L3)]} />
      <Tok name="T2" label="T" narrow stops={[[6, w(1, 'four', 0, 10)]]} />
      <Tok name="R2" label="R" narrow stops={[[7, w(1, 'four', 0, 15)]]} />
      <Tok name="Ian" stops={[[[pos(2)[0], pos(2)[1] - 120], ian], [2, ian + 16], ps(3, L2), ps(4, L3)]} />
      <Label x={560} y={430} size={54} color={OK} start={w(0, 'either')} end={L1}>not touching</Label>
      {/* eqs and cards */}
      <EqSplit x={1040} y={560} end={L2} parts={[[T`3`, w(1, 'three')], [T`\times 2`, w(1, 'two', 0, 0, 1)], [T`= 6`, w(1, 'six')]]} lastColor={OK} />
      <EqSplit x={1040} y={560} end={L3} parts={[[T`3`, w(2, 'three', 0, 0, 1)], [T`\times 2`, w(2, 'two')], [T`= 6`, w(2, 'six')]]} lastColor={OK} />
      <EqSplit x={1040} y={560} end={L4} parts={[[T`3`, w(3, 'three')], [T`\times 2 \times 2`, w(3, 'two')], [T`= 12`, w(3, 'twelve')]]} lastColor={OK} />
      <CaseCard y={CY(0)} label="2 away" val="30 + 6" start={w(1, 'six')} end={L4} />
      <CaseCard y={CY(1)} label="3 away" val="30 + 6" start={w(2, 'six')} end={L4} />
      <CaseCard y={CY(2)} label="across" val="30 + 12" start={w(3, 'twelve')} end={L4} />
      {/* L4 */}
      <CaseCard y={CY(0)} label="2 away" val="36" start={w(4, 'thirty-six')} end={L7} />
      <CaseCard y={CY(1)} label="3 away" val="36" start={w(4, 'thirty-six', 0, 4)} end={L7} />
      <CaseCard y={CY(2)} label="across" val="42" start={w(4, 'forty-two')} end={L7} />
      <CaseCard y={CY(3)} label="5 away" val="36" start={w(4, 'chairs')} end={L7} />
      <CaseCard y={CY(4)} label="6 away" val="36" start={w(4, 'chairs', 0, 6)} end={L7} />
      {[2, 3, 4, 5, 6].map((k, i) => <Ring key={k} k={k} color={AMB} start={w(4, 'thirty-six') + i * 5} end={L5} />)}
      <EqSplit x={1040} y={670} end={L7} parts={[[T`4 \times 36`, w(4, 'thirty-six')], [T`+ 42`, w(4, 'forty-two')], [T`= 186`, w(4, 'eighty-six')]]} lastColor={OK} />
      {/* L5 */}
      <Label x={560} y={410} size={54} start={w(5, 'swap')} end={L6}>Ivy is pinned</Label>
      <Label x={560} y={480} size={48} color={C.muted} start={w(5, 'swap')} end={L6}>Ian is placed</Label>
      <EqSplit x={1040} y={745} end={L6} parts={[[T`2 \times 2 \times 2`, w(5, 'eight', 0, -20)], [T`= 8`, w(5, 'eight')]]} lastColor={OK} />
      {/* L6 */}
      <EqSplit x={1040} y={745} parts={[[T`8 \times 186`, w(6, 'eight')], [T`= 1488`, w(6, 'eighty-eight')]]} lastColor={OK} />
      <Chip x={1660} y={735} start={w(6, 'again')} color={OK} size={56}>B ✓</Chip>
      {/* L7 */}
      <Chip x={1000} y={300} start={w(7, 'check')} color={VIO} soft size={56}>
        <span style={{ whiteSpace: 'normal', width: 700, lineHeight: 1.2, textAlign: 'center' }}>a check that never subtracts</span>
      </Chip>
    </>
  );
};

// ---------- traps ----------
const TG: Geo = { cx: 1500, cy: 600, n: 8, s: 0.55, ps: 0.55 };
const TGSEAT: [string, number][] = [['Ivy', 0], ['Ian', 1], ['Nora', 2], ['Ned', 3], ['Tess', 4], ['Tom', 5], ['Rosa', 6], ['Ray', 7]];
const Traps: SceneComponent = ({ scene }) => {
  const w = mw(scene);
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const reds: [number, number, number][] = [[2, w(0, 'c'), L1], [0, w(1, 'a'), L2], [3, w(2, 'd'), L3], [4, w(3, 'e'), INF]];
  const fp = w(2, 'forgot');
  const tg = (from: number, nb: number) => (
    <>
      <Table geo={TG} start={from} />
      {BANDS.slice(0, nb).map(([a, b, c], i) => <Arc key={a} a={a} b={b} color={c} start={from + i * 4} geo={TG} w={10} />)}
      <Seat geo={TG} txt={false} list={TGSEAT.map(([n, k]): [string, Place, number] => [n, k, from])} />
    </>
  );
  return (
    <>
      <ChoiceRow x={60} y={140} size={56} reds={reds} />
      {/* L0: C 2160 */}
      <Win from={0} to={L1}>
        <EqSplit x={100} y={330} parts={[[T`5040 - 5760 + 2880 = 2160`, w(0, 'sixty')]]} />
        <Label x={100} y={450} center={false} size={50} color={RED} start={w(0, 'bad')}>3 couples together:</Label>
        <Label x={100} y={520} center={false} size={50} color={RED} start={w(0, 'bad')}>still counted as good</Label>
        {tg(6, 3)}
      </Win>
      {/* L1: A 1392 */}
      <Win from={L1} to={L2}>
        <EqSplit x={100} y={330} parts={[[T`2160 - 768 = 1392`, w(1, 'ninety-two')]]} />
        <EqSplit x={100} y={440} parts={[[T`+ 96`, w(1, 'ninety-six')]]} color={C.muted} />
        <Label x={100} y={560} center={false} size={50} color={RED} start={w(1, 'never')}>never added back</Label>
        {tg(L1, 4)}
      </Win>
      {/* L2: D 2790 */}
      <Win from={L2} to={L3}>
        <EqSplit x={100} y={330} size={56} parts={[[T`5040 - 4 \times 720 + 6 \times 120 - 4 \times 24 + 6 = 2790`, w(2, 'ninety')]]} />
        <Label x={100} y={460} center={false} size={50} color={RED} start={fp}>blocks never flip</Label>
        {tg(L2, 3)}
        <Flip a={0} b={1} color={GRN} start={fp} geo={TG} />
        <Cross x={1705} y={349} start={fp + 10} size={80} />
      </Win>
      {/* L3: E 5040 */}
      <Win from={L3}>
        <EqSplit x={100} y={330} size={90} parts={[[T`5040`, w(3, 'forty')]]} color={RED} />
        <Label x={100} y={470} center={false} size={52} start={w(3, 'ignored')}>
          <span style={{ textDecoration: 'line-through', textDecorationColor: RED, textDecorationThickness: 6 }}>no one next to their spouse</span>
        </Label>
        <Label x={100} y={550} center={false} size={50} color={RED} start={w(3, 'ignored')}>every seating counts</Label>
        {tg(L3, 4)}
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = mw(scene);
  const people: [string, number, number, number][] = [
    ['Ivy', 1060, 620, w(0, 'three')], ['Ian', 1230, 620, w(0, 'three', 0, 8)], ['Nora', 1450, 620, w(0, 'three', 0, 16)], ['Ned', 1620, 620, w(0, 'three', 0, 24)],
    ['Tess', 1060, 720, w(0, 'couples')], ['Tom', 1230, 720, w(0, 'couples', 0, 8)], ['Hazel', 1450, 720, w(0, 'hazel')],
  ];
  return (
    <>
      <Table geo={V7} />
      <PromptCard x={950} y={130} w={900} segs={VSEGS([w(0, 'three'), w(1, 'rotations'), w(1, 'no'), w(1, 'how')])} />
      {people.map(([n, x, y, s]) => <Tok key={n} name={n} stops={[[[x, y], s]]} />)}
      <Chip x={560} y={400} center start={w(1, 'rotations')} color={VIO} soft size={50}>spin = same</Chip>
      <Chip x={560} y={500} center start={w(1, 'no')} color={RED} soft size={50}>✗ touching</Chip>
    </>
  );
};
const VSEAT: [string, number][] = [['Hazel', 0], ['Ivy', 1], ['Nora', 2], ['Ian', 3], ['Tess', 4], ['Ned', 5], ['Tom', 6]];
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <PromptCard x={60} y={140} w={1250} segs={VSEGS()} />
    <Table geo={PG7} />
    <Seat geo={PG7} txt={false} list={VSEAT.map(([n, k]): [string, Place, number] => [n, k, -1])} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = mw(scene);
  const [L1, L2, L3, L4] = [1, 2, 3, 4].map((i) => at(scene, i));
  const end = lineEnd(scene, 4);
  const hz = w(0, 'hazel');
  const glue1 = w(1, 'glue');
  const glue2 = w(2, 'glue');
  const glue3 = w(3, 'glue');
  const VY = (i: number) => 145 + 85 * i;
  const WY = 700;
  return (
    <>
      <Table geo={V7} />
      <Card x={1000} y={130} w={820} h={545} start={-10} color={C.line} />
      <Arc a={1} b={2} color={GRN} start={glue1} geo={V7} />
      <Arc a={4} b={5} color={VIO} start={glue2} end={glue3} geo={V7} />
      <Arc a={5} b={6} color={VIO} start={glue3} geo={V7} />
      <Arc a={3} b={4} color={ORG} start={glue3} geo={V7} />
      <Tok name="Hazel" stops={[[0, hz]]} geo={V7} />
      <Pin x={PIN(0, V7)[0]} y={PIN(0, V7)[1]} start={hz + 10} />
      <Tok name="Ivy" stops={[[1, w(0, 'six')]]} geo={V7} />
      <Tok name="Nora" stops={[[2, w(0, 'six', 0, 6)], [4, glue1], [5, glue3]]} geo={V7} />
      <Tok name="Tess" stops={[[3, w(0, 'six', 0, 12)]]} geo={V7} />
      <Tok name="Ian" stops={[[4, w(0, 'six', 0, 18)], [2, glue1]]} geo={V7} />
      <Tok name="Ned" stops={[[5, w(0, 'six', 0, 24)], [5, glue1], [6, glue3]]} geo={V7} />
      <Tok name="Tom" stops={[[6, w(0, 'six', 0, 30)], [4, glue3]]} geo={V7} />
      {/* L0 */}
      <EqSplit x={LX} y={VY(0)} parts={[[W('All seatings'), w(0, 'seatings')], [T`720`, w(0, 'twenty')]]} />
      <EqSplit x={LX} y={WY} size={56} end={L1} parts={[[T`6`, w(0, 'six')], [T`\times 5 \times 4 \times 3 \times 2 \times 1`, w(0, 'fill')], [T`= 720`, w(0, 'twenty')]]} lastColor={OK} />
      {/* L1 */}
      <Label x={560} y={375} size={54} start={w(1, 'one', 0, 0, 1)} end={w(1, 'twenty')}>5 others</Label>
      <Label x={560} y={375} size={60} color={GRN} start={w(1, 'twenty')} end={L2}>120 ways</Label>
      <EqSplit x={LX} y={WY} end={L2} parts={[[T`120`, w(1, 'twenty')], [T`\times 2`, w(1, 'two')], [T`\times 3`, w(1, 'three')], [T`= 720`, w(1, 'twenty', 0, 0, 1)]]} lastColor={GRN} />
      <EqSplit x={LX} y={VY(1)} parts={[[T`-720`, w(1, 'twenty', 0, 0, 1)]]} color={RED} />
      {/* L2 */}
      <Label x={560} y={375} size={60} color={GRN} start={w(2, 'twenty-four')} end={L3}>24 ways</Label>
      <EqSplit x={LX} y={WY} end={L3} parts={[[T`24`, w(2, 'twenty-four')], [T`\times 4`, w(2, 'four')], [T`\times 3`, w(2, 'three')], [T`= 288`, w(2, 'eighty-eight')]]} lastColor={GRN} />
      <EqSplit x={LX} y={VY(2)} parts={[[T`+288`, w(2, 'eighty-eight')]]} color={OK} />
      {/* L3, L4 */}
      <Label x={560} y={375} size={60} color={GRN} start={w(3, 'six')} end={L4}>6 ways</Label>
      <EqSplit x={LX} y={WY} end={L4} parts={[[T`6`, w(3, 'six')], [T`\times 8`, w(3, 'eight')], [T`= 48`, w(3, 'forty-eight')]]} lastColor={GRN} />
      <EqSplit x={LX} y={VY(3)} parts={[[T`-48`, w(3, 'forty-eight')]]} color={RED} />
      <EqSplit x={LX} y={VY(4)} parts={[[T`720`, w(3, 'is')], [T`- 720`, w(3, 'is')], [T`+ 288`, w(3, 'is')], [T`- 48`, w(3, 'is')]]} />
      <EqSplit x={LX} y={VY(4) + 85} end={L4} parts={[[T`= ?`, w(3, 'is')]]} />
      <EqSplit x={LX} y={VY(4) + 75} size={84} parts={[[T`= 240`, L4]]} lastColor={OK} />
      <Confetti x={1660} y={320} start={end} seed={8} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = mw(scene);
  const g = w(0, 'glue');
  return (
    <>
      <Table />
      {BANDS.map(([a, b, c], i) => <Arc key={a} a={a} b={b} color={c} start={g + i * 6} />)}
      <Seat list={[['Ivy', 0, 4], ['Ian', 1, 8], ['Nora', 2, 12], ['Ned', 3, 16], ['Tess', 4, 20], ['Tom', 5, 24], ['Rosa', 6, 28], ['Ray', 7, 32]]} />
      <Chip x={1040} y={190} start={g} color={GRN} size={58}>glue partners</Chip>
      <Chip x={1040} y={310} start={w(0, 'subtract')} color={RED} soft size={58}>subtract</Chip>
      <Chip x={1040} y={430} start={w(0, 'add')} color={OK} soft size={58}>add back</Chip>
      <Chip x={1040} y={550} start={w(0, 'keep')} color={VIO} soft size={58}>keep switching</Chip>
      <EqSplit x={1040} y={690} size={90} parts={[[T`-`, w(0, 'subtract')], [T`+`, w(0, 'add')], [T`-`, w(0, 'keep')], [T`+`, w(0, 'switching')]]} />
      <SignOff start={at(scene, 1, 0.1)} text="Now go try the variant again without me!" />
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
  'sol1-four': Four,
  'sol1-end': End,
  'sol2-row': Sol2Row,
  'sol2-cases': Sol2Cases,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 8-chair table, one red cross where two partners touch. No answer, no choices.
const THG: Geo = { cx: 330, cy: 330, n: 8, s: 0.74, ps: 1 };
export const Thumb: React.FC = () => {
  const seats: [string, number][] = [['Ivy', 0], ['Nora', 1], ['Rosa', 2], ['Tess', 3], ['Tom', 4], ['Ian', 5], ['Ned', 6], ['Ray', 7]];
  const a = (angOf(3, 8) + angOf(4, 8)) / 2;
  const R = RC * THG.s + 78;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Who Sits', <span key="u" style={{ color: RED }}>Where?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 660 }}>
        <svg width={660} height={660} style={{ position: 'absolute', left: 0, top: 0 }}>
          <circle cx={THG.cx} cy={THG.cy} r={190 * THG.s} fill="#f3e3c7" stroke="#c9a86a" strokeWidth={8} />
        </svg>
        {seats.map(([n, k]) => {
          const [x, y] = pos(k, THG);
          return <div key={n} style={{ position: 'absolute', left: x - 50, top: y - 50, width: 100, height: 100, borderRadius: '50%', background: COL[n], border: '6px solid #fff', boxShadow: `0 0 0 6px ${COL[n]}` }} />;
        })}
        <svg width={90} height={90} viewBox="0 0 76 76" style={{ position: 'absolute', left: THG.cx + R * Math.cos(a) - 45, top: THG.cy + R * Math.sin(a) - 45 }}>
          <circle cx={38} cy={38} r={36} fill="#fff" stroke={RED} strokeWidth={5} />
          <path d="M22 22 L54 54 M54 22 L22 54" stroke={RED} strokeWidth={9} strokeLinecap="round" />
        </svg>
      </div>
    </ThumbFrame>
  );
};
