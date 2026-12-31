import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-one-lake-two-maps';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const INK = C.ink;
const AMB = C.amber;
const LAKE = '#8ec8f5';
const LAKE_D = '#3c83f6';
const FOREST = '#9be3b8';
const PAPER = '#fff9ea';
const NOTE = '#5b6275';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws if the phrase is not spoken. */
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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX, nodes are plain. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(56, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; strike?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, strike = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', textDecoration: strike ? 'line-through' : 'none', textDecorationThickness: strike ? 6 : undefined }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the maps (geometry in road lengths: 1 unit = the road's length in cm) ----------
type Pt = [number, number];
const RAW: Pt[] = [[1.12, 0.13], [1.28, 0.29], [1.13, 0.52], [1.29, 0.74], [1.13, 0.97]];
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const RAW_LEN = RAW.slice(1).reduce((s, q, i) => s + dist(RAW[i], q), 0);
const ROAD: Pt[] = RAW.map(([x, y]): Pt => [RAW[0][0] + ((x - RAW[0][0]) / RAW_LEN), RAW[0][1] + ((y - RAW[0][1]) / RAW_LEN)]); // total length exactly 1
const CUM = ROAD.reduce<number[]>((a, q, i) => (i ? [...a, a[i - 1] + dist(ROAD[i - 1], q)] : [0]), []);
/** Point and unit tangent at fraction t of the road. */
const roadAt = (t: number): { p: Pt; d: Pt } => {
  const s = Math.min(1, Math.max(0, t)) * CUM[CUM.length - 1];
  let i = 1;
  while (i < CUM.length - 1 && CUM[i] < s) i++;
  const k = (s - CUM[i - 1]) / (CUM[i] - CUM[i - 1]);
  const a = ROAD[i - 1], b = ROAD[i];
  const l = dist(a, b);
  return { p: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] };
};
const roadSub = (t0: number, t1: number): Pt[] => Array.from({ length: 21 }, (_, i) => roadAt(t0 + ((t1 - t0) * i) / 20).p);

const LC: Pt = [0.567, 0.567]; // centre of the 5 cm square
const NB = 72;
const LB: Pt = [0.57, 0.53]; // blob centre
const th = (i: number) => (2 * Math.PI * i) / NB;
/** The same lake shape with any area (in road-length squared). */
const blob = (area: number): Pt[] => {
  const r0 = Math.sqrt(area / (Math.PI * (1 + (0.07 ** 2 + 0.03 ** 2) / 2)));
  return Array.from({ length: NB }, (_, i): Pt => {
    const a = th(i), r = r0 * (1 - 0.07 * Math.sin(3 * a + 0.8) + 0.03 * Math.cos(2 * a));
    return [LB[0] + r * Math.cos(a), LB[1] + r * Math.sin(a)];
  });
};
const BLOB_OFF = blob(14 / 36); // before the pause: off-scale on purpose (14 cm² on a 6 cm road), always with a note
const LAKE25 = blob(25 / 36); // true scale: 25 cm² on a 6 cm road
const FOREST75 = blob(75 / 400); // true scale: 75 cm² on a 20 cm road
const SQH = 5 / 6 / 2; // half side of the true-scale lake: 5 cm on a 6 cm road
const SQ5: Pt[] = Array.from({ length: NB }, (_, i): Pt => {
  const a = th(i), r = SQH / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
  return [LC[0] + r * Math.cos(a), LC[1] + r * Math.sin(a)];
});
const mix = (a: Pt[], b: Pt[], m: number): Pt[] => a.map((q, i): Pt => [q[0] + (b[i][0] - q[0]) * m, q[1] + (b[i][1] - q[1]) * m]);

type MapProps = {
  x: number; y: number; L: number; p: number; color: string; letter?: string; lake?: Pt[] | null; lakeFill?: string; lakeStroke?: string; lakeOp?: number;
  glow?: number; lakeText?: [string, number, number?]; tick?: { n: number; from: number; end?: number }; hi?: { i: number; n: number; from: number; color?: string };
  op?: number;
};
/** One paper map: frame, winding road (length L cm), lake. All sizes in px = cm × p. */
const MapFig: React.FC<MapProps> = ({ x, y, L, p, color, letter, lake = LAKE25, lakeFill = LAKE, lakeStroke = LAKE_D, lakeOp = 1, glow = 0, lakeText, tick, hi, op = 1 }) => {
  const f = useCurrentFrame();
  const S = L * p;
  const px = (q: Pt) => `${x + q[0] * S},${y + q[1] * S}`;
  const road = ROAD.map(px).join(' ');
  const k = Math.min(1, S / 228); // thinner road on the tiny map
  const gl = glow * (0.6 + 0.4 * Math.sin(f / 4));
  const lc = lake ? lake.reduce<Pt>((a, q) => [a[0] + q[0] / lake.length, a[1] + q[1] / lake.length], [0, 0]) : LC;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: op }} width={1920} height={1080}>
      <rect x={x} y={y} width={1.5 * S} height={(16 / 15) * S} rx={20} fill={PAPER} stroke={color} strokeWidth={8} />
      {lake && <polygon points={lake.map(px).join(' ')} fill={lakeFill} fillOpacity={lakeOp} stroke={lakeStroke} strokeOpacity={lakeOp} strokeWidth={5} strokeLinejoin="round" />}
      <polyline points={road} fill="none" stroke="#fff" strokeWidth={22 * k} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={road} fill="none" stroke={AMB} strokeWidth={13 * k} strokeLinecap="round" strokeLinejoin="round" />
      {glow > 0 && <polyline points={road} fill="none" stroke="#ffd37a" strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" opacity={0.55 * gl} />}
      {hi && f >= hi.from && (
        <polyline points={roadSub(hi.i / hi.n, (hi.i + 1) / hi.n).map(px).join(' ')} fill="none" stroke={hi.color ?? VIO} strokeWidth={20} strokeLinecap="round" opacity={ease(f, hi.from, 8)} />
      )}
      {tick && Array.from({ length: tick.n + 1 }, (_, k) => {
        const s0 = tick.from + k * 3;
        if (f < s0 || f >= (tick.end ?? INF)) return null;
        const { p: q, d } = roadAt(k / tick.n);
        const cx = x + q[0] * S, cy = y + q[1] * S;
        return <line key={k} x1={cx - d[1] * 20} y1={cy + d[0] * 20} x2={cx + d[1] * 20} y2={cy - d[0] * 20} stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={ease(f, s0, 6)} />;
      })}
      {lakeText && f >= lakeText[1] && (
        <text x={x + lc[0] * S} y={y + lc[1] * S} textAnchor="middle" dominantBaseline="central" fontSize={lakeText[2] ?? 80} fontWeight={900} fill={INK} opacity={ease(f, lakeText[1], 8)}>{lakeText[0]}</text>
      )}
      {letter && (
        <>
          <circle cx={x + 42} cy={y + 42} r={34} fill={color} />
          <text x={x + 42} y={y + 44} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill="#fff">{letter}</text>
        </>
      )}
    </svg>
  );
};

const PX = 38; // px per cm, main pair
const AX = 60, BX = 640, MY = 132;
const MapA: React.FC<Partial<MapProps>> = (o) => <MapFig x={AX} y={MY} L={9} p={PX} color={VIO} letter="A" {...o} />;
const MapB: React.FC<Partial<MapProps>> = (o) => <MapFig x={BX} y={MY} L={6} p={PX} color={GRN} letter="B" {...o} />;

// ---------- question card and the five choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 618, w, sz = 48, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.25, ...fadeUp(f, 0, 8) }}>
      Map A uses the scale {mk(m1, '1 : 40,000')}. A road is {mk(m2, '9 cm')} long on map A and {mk(m2, '6 cm')} long on map B. A lake covers {mk(m3, '25 cm²')} on map B. What is the real area of the lake, in square kilometers?
    </div>
  );
};
const VCardText: React.FC<{ x: number; y: number; w: number; sz?: number }> = ({ x, y, w, sz = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.25, ...fadeUp(f, 0, 8) }}>
      Map A uses the scale 1 : 50,000. A road is 8 cm long on map A and 20 cm long on map B. A forest covers 75 cm² on map B. What is its real area, in square kilometers?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['4', '6', '9', '10', '15'];
const ChoiceGrid: React.FC<{ x?: number; y?: number; w?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x = 1080, y = 170, w = 700, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const pl = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : pl > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * pl) * Math.min(1.12, gp)})` }}>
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
  const sl = 1 - ease(f, 0, 22);
  const tSame = wf(scene, 0, 'same road');
  const tBig = wf(scene, 0, 'how big');
  const gl = ease(f, tSame, 10) * (1 - ease(f, tSame + 50, 15));
  return (
    <>
      <MapA op={ease(f, 0, 10)} lake={BLOB_OFF} p={52} y={200} x={335 - 700 * sl} glow={gl} lakeText={['?', tBig, 90]} />
      <MapB op={ease(f, 0, 10)} lake={BLOB_OFF} p={52} y={200} x={1117 + 800 * sl} glow={gl} lakeText={['?', tBig, 90]} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['four', 'six', 'nine', 'ten', 'fifteen'].map((w) => wf(scene, 4, w));
  const tKm = wf(scene, 3, 'real area');
  const tags = (
    <>
      <Chip x={AX} y={516} start={wf(scene, 1, 'forty')} color={VIO} soft size={48}>1 : 40,000</Chip>
      <Chip x={AX + 350} y={516} start={wf(scene, 2, 'nine')} color={AMB} soft size={48}>9 cm</Chip>
      <Chip x={BX} y={516} start={wf(scene, 2, 'six')} color={AMB} soft size={48}>6 cm</Chip>
      <Chip x={BX + 190} y={516} start={wf(scene, 3, 'twenty five')} color={LAKE_D} soft size={48}>25 cm²</Chip>
      <Chip x={BX + 440} y={516} start={tKm} color={RED} soft size={48}>? km²</Chip>
    </>
  );
  return (
    <>
      <MapA lake={BLOB_OFF} />
      <MapB lake={BLOB_OFF} lakeText={['?', 0, 80]} />
      {tags}
      <Label x={BX} y={408} center={false} start={0} size={48} color={NOTE}>lake not drawn to scale</Label>
      <QCard w={1800} m1={wf(scene, 1, 'forty')} m2={wf(scene, 2, 'nine')} m3={wf(scene, 3, 'twenty five')} />
      <ChoiceGrid pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <MapA lake={BLOB_OFF} />
    <MapB lake={BLOB_OFF} lakeText={['?', 0, 80]} />
    <Chip x={AX} y={516} start={wf(scene, 0, 'one centimeter')} color={VIO} soft size={48}>1 cm → 40,000 cm</Chip>
    <Chip x={BX} y={516} start={wf(scene, 1, 'nobody')} color={GRN} soft size={48}>1 cm → ?</Chip>
    <Label x={BX} y={408} center={false} start={0} size={48} color={NOTE}>lake not drawn to scale</Label>
    <QCard w={1800} />
    <ChoiceGrid />
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <MapA lake={BLOB_OFF} />
    <MapB lake={BLOB_OFF} lakeText={['?', 0, 80]} />
    <Label x={BX} y={408} center={false} start={0} size={48} color={NOTE}>lake not drawn to scale</Label>
    <QCard y={560} w={1340} />
    <ChoiceGrid x={1040} y={160} w={840} />
    <Countdown scene={scene} seconds={5} x={1650} y={588} tick={TICK} />
  </>
);

// ---------- solution 1: map B's scale ----------
const SOL_Y = 640;
const Sol1Road: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const lake = mix(BLOB_OFF, LAKE25, ease(f, 6, 30)); // from here on the lake is to scale
  const tHun = wf(scene, 0, 'one hundred');
  const tForty = wf(scene, 0, 'forty');
  const tFour = wf(scene, 0, 'four hundred');
  const tNine = wf(scene, 1, 'nine');
  const tC = wf(scene, 1, 'one centimeter');
  const tDiv = wf(scene, 3, 'divide');
  const tSix = wf(scene, 3, 'six');
  const t600 = wf(scene, 4, 'six hundred');
  const nine = Array.from({ length: 9 }, (_, i) => i);
  const six = Array.from({ length: 6 }, (_, i) => i);
  return (
    <>
      <MapA lake={lake} tick={{ n: 9, from: tNine }} hi={{ i: 0, n: 9, from: tC }} />
      <MapB lake={lake} tick={{ n: 6, from: tSix }} hi={{ i: 0, n: 6, from: t600 }} />
      <Chip x={AX} y={516} start={tC} color={VIO} soft size={48}>1 cm = 400 m</Chip>
      <Chip x={BX} y={516} start={t600} color={GRN} soft size={48}>1 cm = 600 m</Chip>
      <Label x={BX} y={408} center={false} start={12} end={L[2]} size={48} color={NOTE}>now drawn to scale</Label>
      {/* L1: 100 cm = 1 m; 40,000 cm = 400 m */}
      <EqSplit x={960} y={620} center end={L[2]} size={76} parts={[[W('100 cm = 1 m'), tHun]]} />
      <EqSplit x={960} y={725} center end={L[2]} size={76} parts={[[W('40,000 cm'), tForty], [W('÷ 100'), tForty + 20], [W('= 400 m'), tFour]]} lastColor={VIO} />
      {/* L3: the real road as a strip, cut in 9 */}
      <Win from={L[2]} to={tDiv}>
        {nine.map((i) => <Seg key={i} i={i} n={9} start={wf(scene, 2, 'nine') + i * 3} end={tDiv} label="400 m" />)}
      </Win>
      <EqSplit x={960} y={730} center end={tDiv - 6} size={76} parts={[[W('9 × 400'), wf(scene, 2, 'nine')], [W('= 3,600 m'), wf(scene, 2, 'three')]]} lastColor={VIO} />
      {/* L4: the same strip cut in 6 */}
      <Win from={tDiv} to={INF}>
        {six.map((i) => <Seg key={i} i={i} n={6} start={tDiv + i * 3} first={i === 0 ? t600 : INF} />)}
      </Win>
      <EqSplit x={960} y={730} center size={76} parts={[[W('3,600 ÷ 6'), tDiv], [W('= 600 m'), t600]]} lastColor={GRN} />
    </>
  );
};
/** One piece of the real-road strip (n pieces, equal): optional label; `first` = frame its label shows (600 m). */
const Seg: React.FC<{ i: number; n: number; start: number; end?: number; label?: string; first?: number }> = ({ i, n, start, end = INF, label = '', first = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x0 = 60, tot = 1800, w = tot / n;
  const lab = label || (f >= first ? '600 m' : '');
  const hot = f >= first;
  return (
    <div style={{ position: 'absolute', left: x0 + i * w, top: SOL_Y, width: w - 6, height: 70, boxSizing: 'border-box', borderRadius: 14, background: hot ? 'rgba(12,194,129,0.25)' : 'rgba(245,159,10,0.28)', border: `5px solid ${hot ? GRN : AMB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: INK, opacity: ease(f, start, 6), whiteSpace: 'nowrap' }}>{lab}</div>
  );
};

// ---------- solution 1: the lake ----------
const Sol1Lake: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const tReal = wf(scene, 0, 'real');
  const t600 = wf(scene, 0, 'six hundred');
  const grow = ease(f, tReal, 26);
  const size = 38 + (220 - 38) * grow;
  const cx = 340, cy = 710;
  const bx = BX + LB[0] * 6 * PX, by = MY + LB[1] * 6 * PX; // the square starts on map B's lake
  const qx = bx + (cx - bx) * grow, qy = by + 19 + (cy + 110 - by - 19) * grow; // bottom centre
  const sqOn = f < L[3];
  const t25 = wf(scene, 2, 'twenty five');
  const tQ = wf(scene, 2, 'quarter');
  const tNine = wf(scene, 5, 'nine');
  return (
    <>
      <MapA />
      <MapB />
      <Rect x={bx - 19} y={by - 19} w={38} h={38} start={wf(scene, 0, 'one')} />
      <Label x={BX + 171} y={400} start={wf(scene, 0, 'one')} end={L[3]} size={48} color={LAKE_D}>1 cm²</Label>
      {sqOn && f >= tReal && (
        <div style={{ opacity: 1 - ease(f, L[3] - 8, 8) }}>
          <div style={{ position: 'absolute', left: qx - size / 2, top: qy - size, width: size, height: size, boxSizing: 'border-box', background: 'rgba(60,131,246,0.28)', border: `5px solid ${LAKE_D}` }} />
          <Label x={cx} y={758 - size} start={t600} size={48} color={VIO}>600 m</Label>
          <Label x={140} y={680} start={t600 + 8} size={48} color={VIO}>600 m</Label>
        </div>
      )}
      <EqSplit x={620} y={560} end={L[3]} size={76} parts={[[W('600 × 600'), t600], [W('= 360,000 m²'), wf(scene, 1, 'three hundred')]]} lastColor={VIO} />
      <EqSplit x={620} y={650} end={L[3]} size={76} parts={[[W('100 × 360,000'), wf(scene, 2, 'one hundred')], [W('= 36,000,000 m²'), wf(scene, 2, 'thirty six')]]} lastColor={VIO} />
      <EqSplit x={620} y={740} end={L[4]} size={76} parts={[[W('25'), t25], [W('= 100 ÷ 4'), tQ]]} lastColor={LAKE_D} />
      <EqSplit x={960} y={560} center end={L[4]} size={76} parts={[[W('1 km² = 1,000 × 1,000'), wf(scene, 3, 'square kilometer')]]} />
      <EqSplit x={960} y={650} center end={L[4]} size={76} parts={[[W('= 1,000,000 m²'), wf(scene, 3, 'one million')]]} lastColor={VIO} />
      <EqSplit x={960} y={560} center size={76} parts={[[W('36,000,000 m²'), wf(scene, 4, 'thirty six')], [W('= 36 km²'), wf(scene, 4, 'thirty six', 0, 0, 1)]]} lastColor={VIO} end={INF} />
      <EqSplit x={960} y={650} center size={76} end={L[5]} parts={[[W('36 km² ÷ 4'), wf(scene, 4, 'quarter')], [W('= ?'), wf(scene, 4, 'is', 0, 0, 1)]]} lastColor={LAKE_D} />
      <EqSplit x={960} y={650} center size={76} parts={[[W('36 km² ÷ 4 = 9 km²'), tNine]]} lastColor={OK} />
      <EqSplit x={960} y={740} center size={62} color={NOTE} parts={[[W('1 km² = 1,000,000 m²'), L[4]]]} />
      <ChoiceGrid start={tNine} greenAt={wf(scene, 5, 'choice c', 1)} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- solution 2: a square lake ----------
const B2X = 100, B2Y = 150, P2 = 62;
const SQX = B2X + (LC[0] - SQH) * 6 * P2, SQY = B2Y + (LC[1] - SQH) * 6 * P2; // top-left of the 5 cm square (px)
const ROWS = [3, 5, 5, 5, 4, 3]; // the same 25 squares as another lake shape
const POLY: Pt[] = ROWS.flatMap((w, r) => Array.from({ length: w }, (_, c): Pt => [(5 - w) / 2 + c, r - 0.7]));
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const m = ease(f, wf(scene, 0, 'square'), 30);
  const tSq = wf(scene, 1, 'is a square', 2);
  const t5 = wf(scene, 1, 'five', 0, 0, 1);
  const tMove = wf(scene, 5, 'yes');
  const mv = ease(f, tMove, 36);
  const lakeFade = 1 - ease(f, tMove, 18);
  const six = Array.from({ length: 6 }, (_, i) => i);
  const x0 = 800, w6 = P2, sy = 330;
  const t3 = wf(scene, 4, 'three');
  const g5 = wf(scene, 3, 'five');
  const topLab = f >= t3 ? '3 km' : '5 cm';
  return (
    <>
      <MapFig x={B2X} y={B2Y} L={6} p={P2} color={GRN} lake={mix(LAKE25, SQ5, m)} lakeOp={lakeFade} />
      <Label x={B2X + 279} y={560} start={0} size={48} color={GRN}>Map B</Label>
      <Win from={t5} to={L[5] + 20}>
        <Label x={SQX + 155} y={B2Y + 2} start={t5} size={48} color={VIO}>{topLab}</Label>
      </Win>
      {/* the 25 one-cm squares: a 5 by 5 grid, then another shape */}
      {Array.from({ length: 25 }, (_, k) => {
        const r = Math.floor(k / 5), c = k % 5;
        const a = ease(f, tSq + k * 2, 8);
        const gx = SQX + c * P2, gy = SQY + r * P2;
        const tx = SQX + POLY[k][0] * P2, ty = SQY + POLY[k][1] * P2;
        return a > 0 ? <div key={k} style={{ position: 'absolute', left: gx + (tx - gx) * mv, top: gy + (ty - gy) * mv, width: P2, height: P2, boxSizing: 'border-box', border: '3px solid #fff', background: 'rgba(60,131,246,0.45)', opacity: a }} /> : null;
      })}
      <EqSplit x={x0} y={330} end={wf(scene, 2, 'six')} size={76} parts={[[W('25 cm²'), wf(scene, 1, 'twenty five')], [W('= 5 cm × 5 cm'), t5]]} lastColor={VIO} />
      {/* L3-L5: the road as a strip, same cm as the map: 5 of its 6 pieces are as long as the square's side */}
      <Win from={wf(scene, 2, 'six')} to={L[5]}>
        <Label x={x0} y={250} center={false} start={wf(scene, 2, 'six')} end={L[5]} size={48} color={GRN}>6 cm on map B</Label>
        {six.map((i) => {
          const hot = f >= g5 + 10 + i * 5 && i < 5;
          return (
            <div key={i} style={{ position: 'absolute', left: x0 + i * w6, top: sy, width: w6 - 4, height: 70, boxSizing: 'border-box', borderRadius: 14, background: hot ? 'rgba(123,97,255,0.30)' : 'rgba(245,159,10,0.28)', border: `5px solid ${hot ? VIO : AMB}`, opacity: ease(f, wf(scene, 2, 'six') + i * 3, 6) }} />
          );
        })}
        <Label x={x0} y={415} center={false} start={wf(scene, 2, 'three thousand')} end={L[5]} size={52} color={VIO}>3,600 m in real life</Label>
      </Win>
      <EqSplit x={x0} y={520} end={L[5]} size={64} parts={[[T`\dfrac{5}{6} \times 3{,}600`, wf(scene, 3, 'five sixths')], [T`= 3{,}000\text{ m}`, wf(scene, 3, 'three thousand')], [T`= 3\text{ km}`, wf(scene, 3, 'three kilometers')]]} lastColor={VIO} />
      <EqSplit x={x0} y={710} end={L[5]} size={76} parts={[[W('3 × 3'), t3], [W('= 9 km²'), wf(scene, 4, 'nine')]]} lastColor={OK} />
      <Chip x={x0} y={330} start={wf(scene, 5, 'whatever')} color={LAKE_D} soft size={56}>still 25 squares</Chip>
      <Card x={x0} y={500} w={900} h={250} start={wf(scene, 6, 'square number')} color={OK} />
      <EqSplit x={x0 + 50} y={530} size={96} parts={[[W('25 = 5 × 5'), wf(scene, 6, 'square number')]]} lastColor={OK} />
      <Label x={x0 + 50} y={655} center={false} start={wf(scene, 6, 'square number', 0, 6)} size={56} color={INK}>a square number</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const tWay = wf(scene, 1, 'way'); // a beat before "three", so the last row stays 2 s
  const hdr = (i: number, l: string, v: string, idea: string, a: number, b: number, c: number) => (
    <>
      <Chip x={150} y={215} start={a} end={L[i + 1]} color={RED} size={56}>{l}</Chip>
      <Chip x={290} y={215} start={b} end={L[i + 1]} color={RED} size={56}>{v}</Chip>
      <Chip x={440} y={215} start={c} end={L[i + 1]} color={RED} soft strike size={52}>{idea}</Chip>
    </>
  );
  const sq = (x: number, y: number, w: number, h: number, s: number, e: number) => <Rect x={x} y={y} w={w} h={h} start={s} end={e} />;
  return (
    <>
      <Card x={100} y={160} w={1720} h={640} start={0} end={L[4]} />
      {/* A 4 */}
      {hdr(0, 'A', '4', "map A's scale for the lake", wf(scene, 0, 'choice a'), wf(scene, 0, 'four'), wf(scene, 0, 'uses'))}
      {sq(270, 420, 280, 280, wf(scene, 0, 'two kilometers'), L[1])}
      <Label x={410} y={350} start={wf(scene, 0, 'two kilometers')} end={L[1]} size={52} color={VIO}>2 km</Label>
      <Label x={190} y={540} start={wf(scene, 0, 'two kilometers', 0, 6)} end={L[1]} size={52} color={VIO}>2 km</Label>
      <EqSplit x={720} y={440} end={L[1]} size={72} parts={[[W('5 × 400 m'), wf(scene, 0, 'square lake')], [W('= 2 km'), wf(scene, 0, 'two kilometers')]]} />
      <EqSplit x={720} y={560} end={L[1]} size={72} parts={[[W('2 × 2 = 4 km²'), wf(scene, 0, 'two kilometers')]]} lastColor={RED} />
      {/* B 6 */}
      {hdr(1, 'B', '6', 'one scale from each map', wf(scene, 1, 'choice b'), wf(scene, 1, 'six'), wf(scene, 1, 'mixed'))}
      {sq(270, 440, 360, 240, wf(scene, 1, 'two kilometers'), L[2])}
      <Label x={450} y={365} start={tWay} end={L[2]} size={52} color={VIO}>3 km</Label>
      <Label x={190} y={516} start={wf(scene, 1, 'two kilometers')} end={L[2]} size={52} color={VIO}>2 km</Label>
      <EqSplit x={760} y={440} end={L[2]} size={72} parts={[[W('5 × 400 m'), wf(scene, 1, 'mixed')], [W('= 2 km'), wf(scene, 1, 'two kilometers')]]} />
      <EqSplit x={760} y={550} end={L[2]} size={72} parts={[[W('5 × 600 m'), wf(scene, 1, 'two scales')], [W('= 3 km'), tWay]]} />
      <EqSplit x={760} y={660} end={L[2]} size={72} parts={[[W('2 × 3 = 6 km²'), tWay]]} lastColor={RED} />
      {/* D 10 */}
      {hdr(2, 'D', '10', "map A's scale just once", wf(scene, 2, 'choice d'), wf(scene, 2, 'ten'), wf(scene, 2, 'uses'))}
      <EqSplit x={400} y={350} end={L[3]} size={72} parts={[[W('400 m ='), wf(scene, 2, 'four hundred')], [T`\dfrac{2}{5}\text{ km}`, wf(scene, 2, 'two fifths')]]} />
      <EqSplit x={400} y={580} end={L[3]} size={72} parts={[[W('25 ×'), wf(scene, 2, 'kilometer')], [T`\dfrac{2}{5}`, wf(scene, 2, 'kilometer')], [W('= 10'), wf(scene, 2, 'kilometer', 0, 8)]]} lastColor={RED} />
      {/* E 15 */}
      {hdr(3, 'E', '15', "map B's scale just once", wf(scene, 3, 'choice e'), wf(scene, 3, 'fifteen'), wf(scene, 3, 'uses'))}
      <EqSplit x={400} y={350} end={L[4]} size={72} parts={[[W('600 m ='), wf(scene, 3, 'six hundred')], [T`\dfrac{3}{5}\text{ km}`, wf(scene, 3, 'three fifths')]]} />
      <EqSplit x={400} y={580} end={L[4]} size={72} parts={[[W('25 ×'), wf(scene, 3, 'kilometer')], [T`\dfrac{3}{5}`, wf(scene, 3, 'kilometer')], [W('= 15'), wf(scene, 3, 'kilometer', 0, 8)]]} lastColor={RED} />
      {/* the area stretches both ways */}
      <Card x={100} y={160} w={1720} h={640} start={L[4]} color={OK} />
      <Stretch scene={scene} />
    </>
  );
};
const Rect: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number }> = ({ x, y, w, h, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: h * ease(f, start, 12), boxSizing: 'border-box', background: 'rgba(60,131,246,0.28)', border: `5px solid ${LAKE_D}` }} />;
};
const Stretch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  if (f < at(scene, 4)) return null;
  const a = wf(scene, 4, 'two directions');
  const b = wf(scene, 4, 'twice');
  const side = ease(f, a, 24), up = ease(f, a + 40, 24);
  const w = 80 + 300 * side, h = 80 + 300 * up;
  return (
    <>
      <div style={{ position: 'absolute', left: 300, top: 700 - h, width: w, height: h, boxSizing: 'border-box', background: 'rgba(60,131,246,0.28)', border: `5px solid ${LAKE_D}` }} />
      <Label x={300 + w / 2} y={712} start={a} size={52} color={VIO}>× scale</Label>
      <Label x={710} y={700 - h / 2 - 30} start={a + 40} center={false} size={52} color={VIO}>× scale</Label>
      <EqSplit x={1000} y={320} size={84} parts={[[W('area: scale × scale'), b]]} lastColor={OK} />
    </>
  );
};

// ---------- variant ----------
const VP = 16;
const VBX = 420;
const VA: React.FC<Partial<MapProps>> = (o) => <MapFig x={AX} y={MY} L={8} p={VP} color={VIO} letter="A" lake={null} {...o} />;
const VB: React.FC<Partial<MapProps>> = (o) => <MapFig x={VBX} y={MY} L={20} p={VP} color={GRN} letter="B" lake={BLOB_OFF} lakeFill={FOREST} lakeStroke={GRN} {...o} />;
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={1100} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VA />
    <VB lakeText={['?', 0, 80]} />
    <Chip x={AX} y={305} start={wf(scene, 0, 'fifty thousand')} color={VIO} soft size={48}>1 : 50,000</Chip>
    <Chip x={AX} y={405} start={wf(scene, 0, 'eight')} color={AMB} soft size={48}>8 cm</Chip>
    <Chip x={VBX} y={492} start={wf(scene, 0, 'twenty')} color={AMB} soft size={48}>20 cm</Chip>
    <Chip x={VBX + 215} y={492} start={wf(scene, 1, 'seventy five')} color={GRN} soft size={48}>75 cm²</Chip>
    <Chip x={VBX + 490} y={492} start={wf(scene, 1, 'real area')} color={RED} soft size={48}>? km²</Chip>
    <Label x={940} y={280} center={false} start={0} size={48} color={NOTE}>not drawn to scale</Label>
    <VCardText x={60} y={600} w={1800} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={1100} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VA />
    <VB lakeText={['?', 0, 80]} />
    <Label x={940} y={280} center={false} start={0} size={48} color={NOTE}>not drawn to scale</Label>
    <VCardText x={60} y={560} w={1340} />
    <Countdown scene={scene} seconds={5} x={1650} y={588} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const g = Array.from({ length: 25 }, (_, k) => k);
  const t3 = wf(scene, 4, 'three');
  const t25 = wf(scene, 2, 'twenty five');
  const t5 = wf(scene, 2, 'five centimeters');
  return (
    <>
      <VA />
      <VB lake={mix(BLOB_OFF, FOREST75, ease(f, 6, 30))} />
      <Label x={VBX} y={590} center={false} start={12} size={48} color={NOTE}>now drawn to scale</Label>
      <Chip x={AX} y={305} start={0} color={VIO} soft size={48}>1 : 50,000</Chip>
      <Chip x={AX} y={405} start={0} color={AMB} soft size={48}>8 cm</Chip>
      <Chip x={VBX} y={492} start={0} color={AMB} soft size={48}>20 cm</Chip>
      <EqSplit x={1000} y={170} end={t5} size={76} parts={[[W('50,000 cm = 500 m'), wf(scene, 0, 'fifty thousand')]]} />
      <EqSplit x={1000} y={270} end={t5} size={76} parts={[[W('8 × 500'), wf(scene, 0, 'eight')], [W('= 4,000 m'), wf(scene, 0, 'four thousand')]]} lastColor={VIO} />
      <EqSplit x={1000} y={390} end={t5} size={76} parts={[[W('4,000 ÷ 20'), wf(scene, 1, 'twenty')], [W('= 200 m'), wf(scene, 1, 'two hundred')]]} lastColor={GRN} />
      <Label x={1000} y={150} center={false} start={t5} size={48} color={VIO}>5 cm = 1 km (zoomed in)</Label>
      {/* one 5 cm by 5 cm square, then three of them = 75 cm² */}
      {[0, 1, 2].flatMap((n) => g.map((k) => (
        <div key={`${n}-${k}`} style={{ position: 'absolute', left: 1000 + n * 230 + (k % 5) * 40, top: 225 + Math.floor(k / 5) * 40, width: 40, height: 40, boxSizing: 'border-box', border: '3px solid #fff', background: 'rgba(60,131,246,0.45)', opacity: ease(f, n ? t3 + n * 8 : t5 + 8 + k * 2, 6) }} />
      )))}
      <Chip x={1000} y={450} start={t25} color={LAKE_D} soft size={52}>1 km² = 25 cm²</Chip>
      <EqSplit x={1000} y={570} size={76} parts={[[W('75 ÷ 25'), wf(scene, 3, 'seventy five')], [W(f < t3 ? '= ?' : '= 3'), wf(scene, 3, 'seventy five')]]} lastColor={f < t3 ? LAKE_D : OK} />
      <Chip x={1000} y={690} start={wf(scene, 4, 'square kilometers')} color={OK} size={72}>3 km²</Chip>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <EqSplit x={960} y={250} center size={84} parts={[[W('a length you know'), wf(scene, 0, 'length')], [W('→ the scale'), wf(scene, 0, 'scale')]]} lastColor={VIO} />
    <EqSplit x={960} y={400} center size={84} parts={[[W('a length: use the scale once'), wf(scene, 1, 'length')]]} lastColor={GRN} />
    <EqSplit x={960} y={530} center size={84} parts={[[W('an area: use the scale twice'), wf(scene, 1, 'area')]]} lastColor={OK} />
    <SignOff start={at(scene, 2, 0.1)} text="Safe travels!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-road': Sol1Road,
  'sol1-lake': Sol1Lake,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): two maps, a road tagged on each, the lake tagged 25 cm² and a big "?". No answer.
const TP = 24;
const ThumbMap: React.FC<{ L: number; color: string; q?: boolean }> = ({ L, color, q }) => {
  const S = L * TP;
  const px = (p: Pt) => `${p[0] * S},${p[1] * S}`;
  const road = ROAD.map(px).join(' ');
  return (
    <svg width={1.5 * S + 16} height={(16 / 15) * S + 16} viewBox={`-8 -8 ${1.5 * S + 16} ${(16 / 15) * S + 16}`} style={{ overflow: 'visible' }}>
      <rect width={1.5 * S} height={(16 / 15) * S} rx={16} fill={PAPER} stroke={color} strokeWidth={8} />
      <polygon points={LAKE25.map(px).join(' ')} fill={LAKE} stroke={LAKE_D} strokeWidth={5} />
      <polyline points={road} fill="none" stroke="#fff" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={road} fill="none" stroke={AMB} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      {q && <text x={LB[0] * S} y={LB[1] * S + 4} textAnchor="middle" dominantBaseline="central" fontSize={100} fontWeight={900} fill={RED}>?</text>}
    </svg>
  );
};
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Big', <span key="r" style={{ color: RED }}>for Real?</span>]}>
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', gap: 26 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 34 }}>
        {([[9, VIO, false], [6, GRN, false]] as [number, string, boolean][]).map(([l, c, q]) => (
          <div key={l} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
            <ThumbMap L={l} color={c} q={q} />
            <div style={{ background: '#fff', border: `5px solid ${AMB}`, color: INK, borderRadius: 999, padding: '2px 26px', fontSize: 60, fontWeight: 900 }}>{l} cm</div>
          </div>
        ))}
      </div>
      <div style={{ alignSelf: 'flex-end', background: '#fff', border: `5px solid ${LAKE_D}`, color: LAKE_D, borderRadius: 999, padding: '4px 30px', fontSize: 64, fontWeight: 900 }}>lake: 25 cm²</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
