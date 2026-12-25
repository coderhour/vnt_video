import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-floor-48-by-84-line';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const GREY = '#9aa3b8';
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;

// ---------- text building blocks ----------
type Part = [string, number];
/** Parts of one KaTeX row on a baseline, each fading in at its own frame. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; end?: number }> = ({ x, y, parts, size = 64, color = C.ink, end = INF }) => {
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

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; align?: 'left' | 'center' | 'right'; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, align = 'center', children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const tx = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0';
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${tx})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = GRN, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', padding: '0 36px', fontSize: 60, fontWeight: 900, color, gap: 24, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Cell: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end = INF, color = VIO, size = 56, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 84, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${color}`, background: '#fff', color, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
      opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, start)})` }}>{children}</div>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; sub: string; start: number }> = ({ x, y, value, sub, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <div style={{ fontSize: 130, fontWeight: 900, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.1 }}>{sub}</div>
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the floor ----------
type Fill = { c: number; r: number; from: number; to?: number; color: string };
type FloorP = { x: number; y: number; w: number; h: number; cols?: number; rows?: number; gridAt?: number; fills?: Fill[]; lineAt?: number; lineDur?: number; lineColor?: string; faint?: boolean; children?: React.ReactNode };
/** Floor rectangle (top-left x,y), optional cols×rows tile grid dropping in at gridAt, tile fills, and the corner-to-corner line drawing itself. */
const Floor: React.FC<FloorP> = ({ x, y, w, h, cols = 1, rows = 1, gridAt = INF, fills = [], lineAt = INF, lineDur = 40, lineColor = RED, faint = false, children }) => {
  const f = useCurrentFrame();
  const tw = w / cols, th = h / rows;
  const p = ease(f, lineAt, lineDur);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <rect x={x} y={y} width={w} height={h} fill="#f3ead9" stroke="#b69d73" strokeWidth={8} rx={6} opacity={faint ? 0.6 : 1} />
      {fills.map((q, i) => {
        const o = ease(f, q.from, 8) * (q.to === undefined ? 1 : 1 - ease(f, q.to, 8));
        return o > 0 ? <rect key={i} x={x + q.c * tw} y={y + h - (q.r + 1) * th} width={tw} height={th} fill={q.color} opacity={o} /> : null;
      })}
      {gridAt < INF &&
        Array.from({ length: cols - 1 }, (_, i) => {
          const o = ease(f, gridAt + i * 3, 10);
          return <line key={`v${i}`} x1={x + (i + 1) * tw} y1={y} x2={x + (i + 1) * tw} y2={y + h} stroke="#b69d73" strokeWidth={4} opacity={o} transform={`translate(0 ${(1 - o) * -30})`} />;
        })}
      {gridAt < INF &&
        Array.from({ length: rows - 1 }, (_, i) => {
          const o = ease(f, gridAt + 10 + i * 3, 10);
          return <line key={`h${i}`} x1={x} y1={y + (i + 1) * th} x2={x + w} y2={y + (i + 1) * th} stroke="#b69d73" strokeWidth={4} opacity={o} transform={`translate(0 ${(1 - o) * -30})`} />;
        })}
      {p > 0 && <line x1={x} y1={y + h} x2={x + p * w} y2={y + h - p * h} stroke={lineColor} strokeWidth={9} strokeLinecap="round" />}
      {children}
    </svg>
  );
};

/** Labels: width on top, height on the left. */
const Dims: React.FC<{ x: number; y: number; w: number; h: number; a: number; b: number; aAt: number; bAt: number; end?: number }> = ({ x, y, w, h, a, b, aAt, bAt, end = INF }) => (
  <>
    <Label x={x + w / 2} y={y - 76} start={bAt} end={end} color={VIO}>{b} ft</Label>
    <Label x={x - 18} y={y + h / 2 - 31} start={aAt} end={end} color={GRN} align="right">{a} ft</Label>
  </>
);

const along = (x: number, y: number, w: number, h: number, p: number): [number, number] => [x + p * w, y + h - p * h];

/** Tiles the line passes through in a rows×cols floor, with the fraction of the line where each is entered. */
const tilesOn = (rows: number, cols: number) => {
  const out: { c: number; r: number; p: number }[] = [];
  for (let c = 0; c < cols; c++)
    for (let r = 0; r < rows; r++) {
      const lo = Math.max(c / cols, r / rows), hi = Math.min((c + 1) / cols, (r + 1) / rows);
      if (hi - lo > 1e-9) out.push({ c, r, p: lo });
    }
  return out.sort((a, b) => a.p - b.p);
};

const Ride: React.FC<{ x: number; y: number; w: number; h: number; from: number; to: number; p0?: number; p1?: number; show?: number; end?: number }> = ({ x, y, w, h, from, to, p0 = 0, p1 = 1, show = from, end = INF }) => {
  const f = useCurrentFrame();
  if (f < show || f >= end) return null;
  const p = p0 + (p1 - p0) * Math.min(1, Math.max(0, (f - from) / (to - from)));
  const [cx, cy] = along(x, y, w, h, p);
  return <circle cx={cx} cy={cy} r={17} fill={VIO} stroke="#fff" strokeWidth={6} />;
};

// the main figure: to scale, 7 columns x 4 rows, tile 130 px, bottom left (180, 780)
const FX = 180, FY = 260, FW = 910, FH = 520, TS = 130;
const FL = { x: FX, y: FY, w: FW, h: FH, cols: 7, rows: 4 };
const ON = tilesOn(4, 7);
const tilePos = (c: number, r: number): [number, number] => [FX + c * TS + TS / 2, FY + FH - r * TS - TS / 2];
const MainDims: React.FC<{ aAt?: number; end?: number }> = ({ aAt = -100, end }) => <Dims x={FX} y={FY} w={FW} h={FH} a={48} b={84} aAt={aAt} bAt={aAt} end={end} />;

// pre-pause floor, not to scale: 3 : 2, with no tiles
const PX = 1060, PY = 290, PW = 600, PH = 400;

// ---------- question card and choices ----------
const QCard: React.FC<{ w?: number; sz?: number; m2?: number; m3?: number }> = ({ w = 820, sz = 40, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: string) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: 60, top: 130, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A 48 ft by 84 ft floor is covered exactly by {mk(m2, 'the largest possible identical square tiles')} with whole-number sides. A straight line is drawn from one corner of the floor to the opposite corner. {mk(m3, 'Through the inside of how many tiles does it pass?')}
    </div>
  );
};
const CHOICES = ['7', '10', '11', '12', '28'];
const ChoiceRow: React.FC<{ y: number; pulses?: number[]; start?: number }> = ({ y, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, display: 'flex', gap: 20, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 32px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>{c}</div>
        );
      })}
    </div>
  );
};
const VCard: React.FC<{ marks?: number }> = ({ marks = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 130, width: 820, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 44, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Your turn! A 40 ft by 72 ft floor, with <Mark on={marks}>the largest whole-number square tiles</Mark> again. How many tiles does the line from corner to corner pass through?
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <Floor x={460} y={240} w={1000} h={500} lineAt={at(scene, 0, 0.25)} lineDur={60} />
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0, 1, 2, 3, 4].map((k) => at(scene, 4, 0.5 + k * 0.1));
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  return (
    <>
      <QCard m2={at(scene, 2, 0.35)} m3={at(scene, 4, 0.05)} />
      <ChoiceRow y={690} pulses={pulses} start={6} />
      <Floor x={PX} y={PY} w={PW} h={PH} lineAt={L3 + 10} lineDur={50}>
        <rect x={1730} y={470} width={120} height={120} rx={10} fill="#fff" stroke={GRN} strokeWidth={8} opacity={ease(useCurrentFrame(), L2 + 10, 8)} />
      </Floor>
      <Dims x={PX} y={PY} w={PW} h={PH} a={48} b={84} aAt={at(scene, 1, 0.55)} bAt={at(scene, 1, 0.7)} />
      <Label x={1790} y={492} start={L2 + 14} color={GRN} size={72}>?</Label>
      <Void v={[L1]} />
    </>
  );
};
const Void: React.FC<{ v: number[] }> = () => null;

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <QCard />
      <ChoiceRow y={690} />
      <Card x={1000} y={170} w={800} h={130} start={at(scene, 0, 0.2)} color={GRN}>
        <span style={{ background: GRN, color: '#fff', borderRadius: 999, width: 76, height: 76, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>1</span>tile
      </Card>
      <Card x={1000} y={330} w={800} h={130} start={at(scene, 0, 0.6)} color={VIO}>
        <span style={{ background: VIO, color: '#fff', borderRadius: 999, width: 76, height: 76, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>2</span>line
      </Card>
      <Inset start={L2 + 6} />
    </>
  );
};
/** Two small squares: a line through the inside counts, a line touching only a corner does not. */
const Inset: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  const s = 170;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
        <rect x={1060} y={540} width={s} height={s} fill="rgba(123,97,255,0.14)" stroke={C.ink} strokeWidth={6} />
        <line x1={1030} y1={740} x2={1260} y2={510} stroke={RED} strokeWidth={9} strokeLinecap="round" />
        <rect x={1460} y={540} width={s} height={s} fill="#fff" stroke={C.ink} strokeWidth={6} />
        <line x1={1400} y1={600} x2={1510} y2={490} stroke={RED} strokeWidth={9} strokeLinecap="round" />
      </svg>
      <Label x={1145} y={740} start={start + 12} color={OK} size={72}>✓</Label>
      <Label x={1545} y={740} start={at0(start, 40)} color={RED} size={72}>✗</Label>
    </>
  );
};
const at0 = (s: number, d: number) => s + d;

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <ChoiceRow y={690} />
    <Countdown scene={scene} seconds={5} x={1450} y={450} tick={TICK} />
  </>
);

// ---------- solution 1: the tile, then count crossings ----------
const LADDER: [number, number][] = [[48, 84], [24, 42], [12, 21], [4, 7]];
const Tile: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L3 = at(scene, 3), L4 = at(scene, 4);
  const rowAt = [L1 + 20, at(scene, 2, 0.3), at(scene, 2, 0.58), at(scene, 2, 0.85)];
  const divs = [2, 2, 3];
  const s1 = ease(f, 8, 80), s2 = ease(f, 70, 80), gone = 1 - ease(f, L1, 10);
  return (
    <>
      <Floor {...FL} gridAt={at(scene, 4, 0.12)} />
      <MainDims aAt={at(scene, 0, 0.1)} />
      <div style={{ position: 'absolute', left: FX + 8 + s1 * (FW - 130), top: FY + FH - 110, width: 100, height: 100, boxSizing: 'border-box', border: `6px solid ${GRN}`, background: '#fff', borderRadius: 10, opacity: gone * ease(f, 4, 6), fontSize: 64, fontWeight: 900, color: GRN, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
      <div style={{ position: 'absolute', left: FX + 8, top: FY + FH - 110 - s2 * (FH - 110), width: 100, height: 100, boxSizing: 'border-box', border: `6px solid ${GRN}`, background: '#fff', borderRadius: 10, opacity: gone * ease(f, 66, 6), fontSize: 64, fontWeight: 900, color: GRN, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
      {LADDER.map(([a, b], i) => {
        const y = 190 + i * 110, col = i === 3 ? OK : VIO;
        return (
          <div key={i}>
            <Cell x={1330} y={y} w={170} start={rowAt[i]} end={L4 + 30} color={col}>{a}</Cell>
            <Cell x={1560} y={y} w={170} start={rowAt[i]} end={L4 + 30} color={col}>{b}</Cell>
            {i > 0 && <Chip x={1170} y={y + 6} start={rowAt[i] - 4} end={L4 + 30} color={GRN} soft size={52}>÷ {divs[i - 1]}</Chip>}
          </div>
        );
      })}
      <EqSplit x={1170} y={650} size={64} end={L4 + 30} parts={[[T`2 \times 2 \times 3`, at(scene, 3, 0.45)], [T`= 12`, at(scene, 3, 0.78)]]} />
      <Label x={FX + TS / 2} y={FY + FH - 100} start={at(scene, 4, 0.3)} size={48} color={GRN}>12 ft</Label>
      <Chip x={1200} y={250} start={at(scene, 4, 0.55)} color={VIO} size={60}>4 rows</Chip>
      <Chip x={1200} y={380} start={at(scene, 4, 0.78)} color={GRN} size={60}>7 columns</Chip>
      <Void v={[L3]} />
    </>
  );
};

const Walk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  // the dot walks p 0 -> 0.2 over line 2; the second tile lights when it crosses the first edge
  const a = at(scene, 1, 0.1), b = at(scene, 1, 0.75);
  const pAt = (p: number) => a + (p / 0.2) * (b - a);
  const second = ON[1];
  const fills: Fill[] = [
    { c: 0, r: 0, from: at(scene, 0, 0.55), color: 'rgba(123,97,255,0.30)' },
    { c: second.c, r: second.r, from: pAt(second.p) + 2, color: 'rgba(123,97,255,0.30)' },
  ];
  const vs = Array.from({ length: 6 }, (_, i) => ease(f, at(scene, 2, 0.22 + i * 0.05), 8));
  const hs = Array.from({ length: 3 }, (_, i) => ease(f, at(scene, 2, 0.58 + i * 0.08), 8));
  return (
    <>
      <Floor {...FL} gridAt={-100} lineAt={-100} lineDur={1} fills={fills}>
        {vs.map((o, i) => <line key={`a${i}`} x1={FX + (i + 1) * TS} y1={FY} x2={FX + (i + 1) * TS} y2={FY + FH} stroke={VIO} strokeWidth={10} opacity={o} />)}
        {hs.map((o, i) => <line key={`b${i}`} x1={FX} y1={FY + (i + 1) * TS} x2={FX + FW} y2={FY + (i + 1) * TS} stroke={OK} strokeWidth={10} opacity={o} />)}
        <Ride x={FX} y={FY} w={FW} h={FH} from={a} to={b} p0={0} p1={0.2} show={at(scene, 0, 0.45)} end={L3} />
      </Floor>
      <MainDims />
      <Chip x={1200} y={190} start={at(scene, 0, 0.6)} end={L1} color={VIO} size={64}>1 tile</Chip>
      <Chip x={1200} y={190} start={pAt(second.p) + 4} end={L2} color={VIO} size={64}>2 tiles</Chip>
      <Chip x={1200} y={190} start={at(scene, 2, 0.5)} color={VIO} soft size={60}>6 lines</Chip>
      <Chip x={1200} y={300} start={at(scene, 2, 0.78)} color={OK} soft size={60}>3 lines</Chip>
      <InsetFour start={L3 + 6} end={at(scene, 4, 0.02)} />
      <Chip x={1200} y={720} start={at(scene, 3, 0.55)} end={at(scene, 4, 0.02)} color={RED} soft size={52}>where 4 tiles meet</Chip>
      <EqSplit x={1260} y={430} size={100} parts={[[T`\dfrac{4}{7}`, at(scene, 4, 0.55)]]} />
      <Chip x={1200} y={720} start={at(scene, 4, 0.78)} color={OK} size={52}>lowest terms</Chip>
      <Chip x={1400} y={500} start={at(scene, 4, 0.5)} color={VIO} soft size={52}>4 up, 7 across</Chip>
    </>
  );
};
/** Four tiles meeting at a point, the line passing through it. */
const InsetFour: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end, 8));
  const s = 120, x = 1270, y = 440;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <rect x={x} y={y} width={2 * s} height={2 * s} fill="#f3ead9" stroke={C.ink} strokeWidth={5} />
      <line x1={x + s} y1={y} x2={x + s} y2={y + 2 * s} stroke={C.ink} strokeWidth={5} />
      <line x1={x} y1={y + s} x2={x + 2 * s} y2={y + s} stroke={C.ink} strokeWidth={5} />
      <line x1={x - 30} y1={y + 2 * s + 30} x2={x + 2 * s + 30} y2={y - 30} stroke={RED} strokeWidth={9} strokeLinecap="round" />
      <circle cx={x + s} cy={y + s} r={14} fill={RED} stroke="#fff" strokeWidth={4} />
    </svg>
  );
};

const Answer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), end = endOf(scene, 2);
  const ride0 = at(scene, 1, 0.05), ride1 = at(scene, 2, 0.5);
  const fills: Fill[] = ON.map((t) => ({ c: t.c, r: t.r, from: ride0 + Math.round(t.p * (ride1 - ride0)), color: 'rgba(123,97,255,0.30)' }));
  return (
    <>
      <Floor {...FL} gridAt={-100} lineAt={-100} lineDur={1} fills={fills}>
        <Ride x={FX} y={FY} w={FW} h={FH} from={ride0} to={ride1} show={ride0} end={ride1 + 12} />
      </Floor>
      <MainDims />
      <EqSplit x={1200} y={200} size={84} parts={[[T`1`, at(scene, 0, 0.35)], [T`+ 6`, at(scene, 0, 0.6)], [T`+ 3`, at(scene, 0, 0.85)]]} />
      <Confetti x={1500} y={560} start={end} seed={3} />
      <Badge x={1500} y={560} value="10" sub="tiles" start={L3 + 6} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: column by column ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 5), L3 = at(scene, 3);
  const tint = 'rgba(123,97,255,0.22)';
  const col0 = ON.filter((t) => t.c === 0), col1 = ON.filter((t) => t.c === 1);
  const fills: Fill[] = [
    ...col0.map((t) => ({ c: t.c, r: t.r, from: at(scene, 1, 0.45), to: L3, color: 'rgba(12,194,129,0.30)' })),
    ...col1.map((t) => ({ c: t.c, r: t.r, from: at(scene, 1, 0.75), to: L3, color: tint })),
  ];
  const marks: [number, number, string, number][] = [
    [7 / 4, 4 / 4 / 1, '1¾', at(scene, 3, 0.35)],
    [7 / 2, 2, '3½', at(scene, 4, 0.3)],
    [21 / 4, 3, '5¼', at(scene, 4, 0.7)],
  ];
  const seq = [1, 2, 1, 2, 1, 2, 1];
  return (
    <>
      <Floor {...FL} gridAt={-100} lineAt={-100} lineDur={1} fills={fills}>
        {marks.map(([u, v, , s], i) => {
          const o = pop(f, s);
          return f >= s ? <circle key={i} cx={FX + u * TS} cy={FY + FH - v * TS} r={16 * Math.min(1.2, o)} fill={RED} stroke="#fff" strokeWidth={5} /> : null;
        })}
      </Floor>
      <MainDims />
      <Chip x={1200} y={300} start={at(scene, 1, 0.45)} end={at(scene, 2)} color={GRN} soft size={56}>1 tile</Chip>
      <Chip x={1200} y={410} start={at(scene, 1, 0.8)} end={at(scene, 2)} color={VIO} soft size={56}>2 tiles</Chip>
      <EqSplit x={1200} y={190} size={80} parts={[[T`\dfrac{7}{4} = 1\dfrac{3}{4}`, at(scene, 2, 0.7)]]} />
      {marks.map(([, , t, s], i) => (
        <Label key={t} x={[FX + 1.75 * TS - 60, FX + 3.5 * TS - 60, FX + 5.25 * TS - 60][i]} y={[FY + FH - TS - 120, FY + FH - 2 * TS - 120, FY + FH - 3 * TS - 120][i]} start={s} size={52} color={RED}>{t}</Label>
      ))}
      {[1, 3, 5].map((c, i) => <Label key={c} x={FX + c * TS + TS / 2} y={FY + FH + 8} start={[at(scene, 3, 0.7), at(scene, 4, 0.5), at(scene, 4, 0.9)][i]} end={L5} size={48} color={C.muted}>col {c + 1}</Label>)}
      {seq.map((n, c) => <Label key={`s${c}`} x={FX + c * TS + TS / 2} y={FY + FH + 8} start={at(scene, 5, 0.1 + c * 0.07)} size={56} color={n === 2 ? VIO : GRN}>{n}</Label>)}
      <EqSplit x={1110} y={430} size={54} parts={[[T`1+2+1+2+1+2+1`, at(scene, 5, 0.6)]]} />
      <EqSplit x={1110} y={520} size={64} parts={[[T`= 10`, at(scene, 5, 0.85)]]} />
      <Chip x={1200} y={640} start={at(scene, 6, 0.2)} color={GRN} soft size={50}>small grid: columns</Chip>
      <Chip x={1200} y={740} start={at(scene, 6, 0.65)} color={VIO} soft size={50}>big grid: crossings</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const fullEnd = (i: number) => (i < 3 ? L[i + 1] : INF);
  const lit = 'rgba(123,97,255,0.30)';
  const second = ON.filter((t, i) => ON.findIndex((u) => u.c === t.c) !== i);
  const first = ON.filter((t, i) => ON.findIndex((u) => u.c === t.c) === i);
  const f = useCurrentFrame();
  const all: Fill[] = [];
  for (let c = 0; c < 7; c++) for (let r = 0; r < 4; r++) all.push({ c, r, from: L[3] + 6, color: lit });
  const onLine = (c: number, r: number) => ON.some((t) => t.c === c && t.r === r);
  const fills: Fill[] = [
    { c: 0, r: 0, from: L[0] + 10, to: L[1], color: 'rgba(239,67,67,0.30)' },
    ...all.map((q) => (onLine(q.c, q.r) ? q : { ...q, from: at(scene, 3, 0.15), color: lit })),
    ...all.filter((q) => !onLine(q.c, q.r)).map((q) => ({ ...q, from: at(scene, 3, 0.62), color: 'rgba(154,163,184,0.6)' })),
  ];
  const dots = (ts: typeof ON, color: string, base: number) => ts.map((t, i) => {
    const [cx, cy] = tilePos(t.c, t.r);
    const s = base + i * 8;
    return f >= s ? <circle key={`${color}${i}`} cx={cx} cy={cy} r={20 * Math.min(1.15, pop(f, s))} fill={color} stroke="#fff" strokeWidth={5} opacity={f < L[1] || f >= L[2] ? 0 : 1} /> : null;
  });
  return (
    <>
      <Floor {...FL} gridAt={-100} lineAt={-100} lineDur={1} fills={fills}>
        {dots(first, OK, at(scene, 1, 0.3))}
        {dots(second, RED, at(scene, 1, 0.6))}
      </Floor>
      <MainDims />
      {/* choice C: 11 */}
      <Chip x={1230} y={170} start={L[0] + 6} end={fullEnd(0)} color={RED} size={52}>Choice C: 11</Chip>
      {[1, 2, 3, 4].map((n, i) => <Label key={`r${n}`} x={FX + FW + 40} y={FY + FH - i * TS - TS / 2 - 31} start={at(scene, 0, 0.2 + i * 0.07)} end={fullEnd(0)} size={52} color={VIO}>{n}</Label>)}
      {[1, 2, 3, 4, 5, 6, 7].map((n, i) => <Label key={`c${n}`} x={FX + i * TS + TS / 2} y={FY + FH + 8} start={at(scene, 0, 0.4 + i * 0.05)} end={fullEnd(0)} size={52} color={GRN}>{n}</Label>)}
      <EqSplit x={1230} y={290} size={72} end={fullEnd(0)} parts={[[T`4 + 7 = 11`, at(scene, 0, 0.62)]]} />
      <Chip x={1230} y={440} start={at(scene, 0, 0.85)} end={fullEnd(0)} color={RED} soft size={52}>start tile twice</Chip>
      {/* choice A: 7 */}
      <Chip x={1230} y={170} start={L[1] + 6} end={fullEnd(1)} color={RED} size={52}>Choice A: 7</Chip>
      <Chip x={1230} y={290} start={at(scene, 1, 0.3)} end={fullEnd(1)} color={OK} soft size={52}>one per column</Chip>
      <Chip x={1230} y={410} start={at(scene, 1, 0.65)} end={fullEnd(1)} color={RED} soft size={52}>columns 2, 4, 6: two</Chip>
      {/* choice D: 12 */}
      <Chip x={1230} y={170} start={L[2] + 6} end={fullEnd(2)} color={RED} size={52}>Choice D: 12</Chip>
      <Card x={1230} y={290} w={300} h={300} start={at(scene, 2, 0.25)} end={fullEnd(2)} color={GRN}><span style={{ margin: '0 auto' }}>12 ft</span></Card>
      <Chip x={1230} y={630} start={at(scene, 2, 0.6)} end={fullEnd(2)} color={RED} soft size={52}>length, not a count</Chip>
      {/* choice E: 28 */}
      <Chip x={1230} y={170} start={L[3] + 6} color={RED} size={52}>Choice E: 28</Chip>
      <EqSplit x={1230} y={290} size={72} parts={[[T`4 \times 7 = 28`, at(scene, 3, 0.3)]]} />
      <Chip x={1230} y={440} start={at(scene, 3, 0.7)} color={RED} soft size={52}>most tiles are missed</Chip>
    </>
  );
};

// ---------- variant ----------
const VFloor = () => (
  <>
    <Floor x={PX} y={PY} w={PW} h={PH} />
    <Dims x={PX} y={PY} w={PW} h={PH} a={40} b={72} aAt={6} bAt={10} />
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard marks={at(scene, 0, 0.55)} />
    <Floor x={PX} y={PY} w={PW} h={PH} lineAt={at(scene, 1, 0.3)} lineDur={50} />
    <Dims x={PX} y={PY} w={PW} h={PH} a={40} b={72} aAt={6} bAt={12} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    <Countdown scene={scene} seconds={5} x={1450} y={450} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const VT = 100, vx = 180, vy = 280, vw = 900, vh = 500; // tile 100 px: 9 columns x 5 rows, bottom left (180, 780)
  const L5 = at(scene, 4), end = endOf(scene, 4);
  const von = tilesOn(5, 9);
  const fills: Fill[] = von.map((t, i) => ({ c: t.c, r: t.r, from: L5 + 2 + i * 3, color: 'rgba(123,97,255,0.30)' }));
  return (
    <>
      <Floor x={vx} y={vy} w={vw} h={vh} cols={9} rows={5} gridAt={at(scene, 1, 0.25)} lineAt={-100} lineDur={1} fills={fills} />
      <Dims x={vx} y={vy} w={vw} h={vh} a={40} b={72} aAt={-100} bAt={-100} />
      <Chip x={1180} y={150} start={at(scene, 0, 0.6)} color={GRN} size={60}>tile: 8 ft</Chip>
      <Chip x={1180} y={260} start={at(scene, 1, 0.3)} color={VIO} soft size={56}>5 rows, 9 columns</Chip>
      <Chip x={1180} y={370} start={at(scene, 2, 0.15)} color={GRN} soft size={56}>1 start tile</Chip>
      <Chip x={1180} y={480} start={at(scene, 2, 0.4)} color={VIO} soft size={56}>8 lines</Chip>
      <Chip x={1440} y={480} start={at(scene, 2, 0.7)} color={OK} soft size={56}>4 lines</Chip>
      <EqSplit x={1180} y={600} size={80} end={L5} parts={[[T`1`, at(scene, 3, 0.1)], [T`+ 8`, at(scene, 3, 0.3)], [T`+ 4`, at(scene, 3, 0.5)]]} />
      <Confetti x={1500} y={730} start={end} seed={7} />
      <Badge x={1500} y={730} value="13" sub="tiles" start={L5 + 6} />
      <Chime start={end} />
      <Void v={[VT]} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = at(scene, 0, 0.3), b = at(scene, 0, 0.95), L2 = at(scene, 1);
  const first = ON[0];
  const cross: { x: number; y: number; p: number }[] = [];
  for (let i = 1; i < 7; i++) cross.push({ p: i / 7, x: 0, y: 0 });
  for (let j = 1; j < 4; j++) cross.push({ p: j / 4, x: 0, y: 0 });
  cross.sort((u, v) => u.p - v.p);
  const fills: Fill[] = ON.map((t) => ({ c: t.c, r: t.r, from: a + Math.round(t.p * (b - a)), color: 'rgba(123,97,255,0.30)' }));
  const ring = f >= L2 + 6;
  return (
    <>
      <Floor {...FL} gridAt={-100} lineAt={-100} lineDur={1} fills={fills}>
        <Ride x={FX} y={FY} w={FW} h={FH} from={a} to={b} show={a} end={L2} />
        {ring && <circle cx={FX + 3 * TS} cy={FY + FH - 2 * TS} r={34 * Math.min(1.1, pop(f, L2 + 6))} fill="none" stroke={RED} strokeWidth={8} />}
      </Floor>
      <MainDims />
      <Chip x={1200} y={190} start={a - 6} end={L2} color={VIO} size={60}>start: 1 tile</Chip>
      {cross.map((c, i) => {
        const s = a + Math.round(c.p * (b - a));
        const [cx, cy] = along(FX, FY, FW, FH, c.p);
        return <Label key={i} x={cx + 10} y={cy - 90} start={s} end={s + 26} size={52} color={OK}>+1</Label>;
      })}
      <Chip x={1200} y={330} start={at(scene, 1, 0.3)} end={at(scene, 2, 0)} color={RED} soft size={52}>no meeting point</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
      <Void v={[first.c]} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-tile': Tile,
  'sol1-walk': Walk,
  'sol1-answer': Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): plain floor labelled 48 and 84, a red line, a cracked "?" tile. No grid, no tile size, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'Squares', <span key="u" style={{ color: RED }}>Crack?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 520 }}>
      <svg width={640} height={520} style={{ position: 'absolute', left: 0, top: 0 }}>
        <rect x={90} y={90} width={500} height={340} fill="#f3ead9" stroke="#b69d73" strokeWidth={10} rx={8} />
        <line x1={90} y1={430} x2={590} y2={90} stroke={RED} strokeWidth={14} strokeLinecap="round" />
        <rect x={350} y={290} width={150} height={150} fill="#fff" stroke={C.ink} strokeWidth={8} rx={8} />
        <polyline points="400,290 380,340 425,365 395,440" fill="none" stroke={RED} strokeWidth={9} strokeLinejoin="round" />
        <text x={452} y={400} fontSize={88} fontWeight={900} fill={C.ink} textAnchor="middle" fontFamily="Nunito, sans-serif">?</text>
      </svg>
      <div style={{ position: 'absolute', left: 90, top: 4, width: 500, textAlign: 'center', fontSize: 68, fontWeight: 900, color: VIO }}>84</div>
      <div style={{ position: 'absolute', left: 0, top: 220, width: 80, textAlign: 'center', fontSize: 68, fontWeight: 900, color: GRN }}>48</div>
    </div>
  </ThumbFrame>
);

void [clamp, VFloor, endOf, Void];
export type { Scene };
