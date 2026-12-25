import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { interpolate } from 'remotion';

export const SLUG = '2026-12-24-they-met-who-was-early';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const ELI = '#7b61ff';
const FAY = '#f59e0b';
const STRONG = '#0cc281';
const ZG = '#cfeee0'; // meeting zone, light green
const GR = '#e3e5ea'; // never meet, light grey
const EDGE = '#0a9a67';
const OK = '#21c45d';
const RED = '#ef4343';
const REDSOFT = '#f9c4c4';
const MUT = C.muted;
const INK = C.ink;

// ---------- basic blocks ----------
const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));
/** SVG opacity: in at s, out at e. */
const op = (f: number, s: number, e = INF) => ease(f, s, 10) * (e >= INF ? 1 : 1 - ease(f, e - 8, 8));

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: fade(f, from, to) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end), textAlign: center ? 'center' : 'left' }}>{children}</div>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end = INF, size = 60, color = INK, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: fade(f, start, end) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: fade(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number }> = ({ x, y, value, start, r = 120 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 0.8, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};

const CheckMark: React.FC<{ x: number; y: number; start: number; end?: number; r?: number }> = ({ x, y, start, end = INF, r = 30 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  return (
    <svg style={{ position: 'absolute', left: x - r, top: y - r, transform: `scale(${s})` }} width={2 * r} height={2 * r} viewBox="0 0 60 60">
      <circle cx={30} cy={30} r={30} fill={OK} />
      <path d="M15 31 L26 42 L45 20" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; border?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, border, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: border ? `6px solid ${border}` : 'none', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: fade(f, start, end), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>{children}</div>
  );
};

// ---------- the question card ----------
const Q1 = 'Eli and Fay each arrive at a park at a random time ';
const ChoiceRow: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const items = [T`\dfrac13`, T`\dfrac25`, T`\dfrac59`, T`\dfrac35`, T`\dfrac23`];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {items.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start + i * 4, 10), background: C.card, borderRadius: 18, padding: '8px 24px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
          <span style={{ color: MUT, fontSize: 38, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={64} />
        </div>
      ))}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; h: number; fs?: number; mk?: [number, number, number, number]; t?: number }> = ({ x, y, w, h, fs = 46, mk = [INF, INF, INF, INF], t = -99 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, t, 12) }} />
      <div style={{ position: 'absolute', left: x + 40, top: y + 26, width: w - 80, fontSize: fs, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, t + 4, 12) }}>
        {Q1}<Mark on={mk[0]}>between 2:00 and 3:00</Mark>, independently and uniformly. Each waits <Mark on={mk[1]}>20 minutes</Mark> for the other and then leaves.{' '}
        <Mark on={mk[2]}>Given that they meet</Mark>, what is the probability that the first of them to arrive came <Mark on={mk[3]}>before 2:20</Mark>?
      </div>
      <ChoiceRow x={x + 30} y={y + h + 24} start={t + 14} />
    </>
  );
};

// ---------- timeline figure (axis x 300-1620, y 520, 22 px per minute) ----------
const TX = (m: number) => 300 + 22 * m;
const TICKS: [number, string][] = [[0, '2:00'], [20, '2:20'], [40, '2:40'], [60, '3:00']];

const Line: React.FC<{ from?: number; to?: number; ticks?: boolean; children?: React.ReactNode; names?: boolean }> = ({ from = -99, to = INF, ticks = true, names = true, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return (
    <Ov>
      <g opacity={op(f, from, to)}>
        {TICKS.map(([m]) => <line key={m} x1={TX(m)} y1={430} x2={TX(m)} y2={610} stroke={C.line} strokeWidth={3} strokeDasharray="6 8" />)}
        <line x1={290} y1={520} x2={1630} y2={520} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        {TICKS.map(([m]) => <line key={m} x1={TX(m)} y1={508} x2={TX(m)} y2={532} stroke={INK} strokeWidth={5} />)}
        {ticks && TICKS.map(([m, t]) => <text key={m} x={TX(m)} y={655} fontSize={48} fontWeight={800} fill={MUT} textAnchor="middle" fontFamily="inherit">{t}</text>)}
        {names && <text x={252} y={484} fontSize={46} fontWeight={900} fill={ELI} textAnchor="end" fontFamily="inherit">Eli</text>}
        {names && <text x={252} y={584} fontSize={46} fontWeight={900} fill={FAY} textAnchor="end" fontFamily="inherit">Fay</text>}
        {children}
      </g>
    </Ov>
  );
};

// ---------- square figure ----------
type Pt = [number, number];
type G = { ox: number; oy: number; s: number; n: number };
const G3: G = { ox: 240, oy: 170, s: 600, n: 3 };
const G4: G = { ox: 240, oy: 170, s: 600, n: 4 };
const gp = (g: G, [x, y]: Pt): Pt => [g.ox + (x * g.s) / g.n, g.oy + g.s - (y * g.s) / g.n];
const pts = (g: G, a: Pt[]) => a.map((p) => gp(g, p).join(',')).join(' ');
const dpath = (g: G, a: Pt[]) => 'M' + a.map((p) => gp(g, p).join(',')).join(' L') + ' Z';
const rect = (c: number, r: number, w = 1, h = 1): Pt[] => [[c, r], [c + w, r], [c + w, r + h], [c, r + h]];
const ZONE3: Pt[] = [[0, 0], [1, 0], [3, 2], [3, 3], [2, 3], [0, 1]];
const ZONE4: Pt[] = [[0, 0], [1, 0], [4, 3], [4, 4], [3, 4], [0, 1]];
const HALVES3: Pt[][] = [[[0, 1], [1, 1], [1, 2]], [[1, 2], [2, 2], [2, 3]], [[1, 0], [1, 1], [2, 1]], [[2, 1], [2, 2], [3, 2]]];
const EARLY3: Pt[] = [[0, 0], [1, 0], [2, 1], [1, 1], [1, 2], [0, 1]];
const EDGES3: [Pt, Pt][] = [[[0, 1], [1, 2]], [[1, 2], [2, 3]], [[1, 0], [2, 1]], [[2, 1], [3, 2]]];
const DIAG3: Pt[][] = [rect(0, 0), rect(1, 1), rect(2, 2)];
const CORNERS3: Pt[][] = [rect(0, 2), rect(2, 0)];
const TL3 = ['2:00', '2:20', '2:40', '3:00'];
const TL4 = ['2:00', '2:15', '2:30', '2:45', '3:00'];

const GridLines: React.FC<{ g: G; color?: string; sw?: number; clip?: string }> = ({ g, color = C.line, sw = 4, clip }) => (
  <g clipPath={clip}>
    {Array.from({ length: g.n - 1 }, (_, i) => i + 1).map((i) => (
      <g key={i}>
        <line x1={gp(g, [i, 0])[0]} y1={g.oy} x2={gp(g, [i, 0])[0]} y2={g.oy + g.s} stroke={color} strokeWidth={sw} />
        <line x1={g.ox} y1={gp(g, [0, i])[1]} x2={g.ox + g.s} y2={gp(g, [0, i])[1]} stroke={color} strokeWidth={sw} />
      </g>
    ))}
  </g>
);

/** card, border, tick labels and axis names. `grid` = frame at which the cut lines appear (INF: none). */
const SqBase: React.FC<{ g: G; from?: number; grid?: number; labels?: boolean; card?: boolean; o?: number }> = ({ g, from = -99, grid = -99, labels = true, card = true, o = 1 }) => {
  const f = useCurrentFrame();
  const tl = g.n === 3 ? TL3 : TL4;
  return (
    <Ov>
      <g opacity={op(f, from) * o}>
        {card && <rect x={g.ox} y={g.oy} width={g.s} height={g.s} fill="#fff" />}
        <g opacity={ease(f, grid, 14)}><GridLines g={g} /></g>
        {card && <rect x={g.ox} y={g.oy} width={g.s} height={g.s} fill="none" stroke={INK} strokeWidth={5} />}
        {labels && tl.map((t, i) => (
          <g key={i}>
            <text x={gp(g, [i, 0])[0]} y={g.oy + g.s + 48} fontSize={48} fontWeight={800} fill={MUT} textAnchor="middle" fontFamily="inherit">{t}</text>
            {i > 0 && <text x={g.ox - 16} y={gp(g, [0, i])[1] + 14} fontSize={48} fontWeight={800} fill={MUT} textAnchor="end" fontFamily="inherit">{t}</text>}
          </g>
        ))}
        {labels && <text x={g.ox + g.s + 64} y={g.oy + g.s + 48} fontSize={50} fontWeight={900} fill={ELI} fontFamily="inherit">Eli</text>}
        {labels && <text x={g.ox + 40} y={g.oy - 18} fontSize={46} fontWeight={900} fill={FAY} fontFamily="inherit">Fay</text>}
      </g>
    </Ov>
  );
};

const Cross: React.FC<{ g: G; c: number; r: number; start: number }> = ({ g, c, r, start }) => {
  const f = useCurrentFrame();
  const [x, y] = gp(g, [c + 0.5, r + 0.5]);
  const p = ease(f, start, 10);
  return <path d={`M${x - 26} ${y - 26} L${x + 26} ${y + 26} M${x + 26} ${y - 26} L${x - 26} ${y + 26}`} stroke={MUT} strokeWidth={9} strokeLinecap="round" opacity={p} />;
};

const PolyF: React.FC<{ g: G; p: Pt[]; fill: string; start: number; end?: number; stroke?: string; sw?: number; dash?: string; clip?: string; o?: number }> = ({ g, p, fill, start, end = INF, stroke, sw = 5, dash, clip, o = 1 }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  return <polygon points={pts(g, p)} fill={fill} stroke={stroke} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" clipPath={clip} opacity={op(f, start, end) * o} />;
};

const EdgeLine: React.FC<{ g: G; a: Pt; b: Pt; start: number; dur?: number; color?: string }> = ({ g, a, b, start, dur = 16, color = EDGE }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, dur);
  const [x1, y1] = gp(g, a);
  const [x2, y2] = gp(g, b);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={7} strokeLinecap="round" />;
};

/** The finished picture: meeting zone with the corners grey. `drop` 0..1 sends everything outside the zone away. */
const ZoneSquare: React.FC<{ g: G; id: string; drop?: number; dropY?: number; outsideO?: number; labels?: boolean; zoneColor?: string }> = ({ g, id, drop = 0, dropY = 150, outsideO = 1, labels = true, zoneColor = ZG }) => {
  const zone = g.n === 3 ? ZONE3 : ZONE4;
  const outer = `M${g.ox},${g.oy} H${g.ox + g.s} V${g.oy + g.s} H${g.ox} Z`;
  return (
    <>
      <Ov>
        <defs>
          <clipPath id={`zin-${id}`}><polygon points={pts(g, zone)} /></clipPath>
          <clipPath id={`zout-${id}`}><path clipRule="evenodd" d={`${outer} ${dpath(g, zone)}`} /></clipPath>
        </defs>
        <g clipPath={`url(#zout-${id})`} opacity={(1 - drop) * outsideO} transform={`translate(0 ${drop * dropY})`}>
          <rect x={g.ox} y={g.oy} width={g.s} height={g.s} fill="#fff" />
          {g.n === 3 && CORNERS3.map((p, i) => <polygon key={i} points={pts(g, p)} fill={GR} />)}
          <GridLines g={g} />
          <rect x={g.ox} y={g.oy} width={g.s} height={g.s} fill="none" stroke={INK} strokeWidth={5} />
        </g>
        <polygon points={pts(g, zone)} fill={zoneColor} />
        <GridLines g={g} clip={`url(#zin-${id})`} />
        {g.n === 3 && EDGES3.map(([a, b], i) => <line key={i} x1={gp(g, a)[0]} y1={gp(g, a)[1]} x2={gp(g, b)[0]} y2={gp(g, b)[1]} stroke={EDGE} strokeWidth={7} strokeLinecap="round" />)}
      </Ov>
      {labels && <SqBase g={g} card={false} />}
    </>
  );
};

// ---------- intro ----------
const Avatar: React.FC<{ x: number; y: number; color: string; letter: string }> = ({ x, y, color, letter }) => (
  <g>
    <rect x={x - 46} y={y + 36} width={92} height={90} rx={34} fill={color} />
    <circle cx={x} cy={y} r={52} fill={color} />
    <circle cx={x} cy={y} r={52} fill="none" stroke="#fff" strokeWidth={5} />
    <text x={x} y={y + 22} fontSize={64} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily="inherit">{letter}</text>
  </g>
);

const Intro: SceneComponent = () => (
  <>
    <Ov>
      <rect x={200} y={400} width={1520} height={18} rx={9} fill="#bfe8d2" />
      {/* tree */}
      <rect x={686} y={290} width={28} height={112} rx={8} fill="#a9825c" />
      <circle cx={700} cy={250} r={84} fill="#74cf9d" />
      <circle cx={650} cy={290} r={54} fill="#74cf9d" />
      <circle cx={752} cy={290} r={54} fill="#74cf9d" />
      {/* bench */}
      <rect x={1190} y={340} width={230} height={22} rx={8} fill="#a9825c" />
      <rect x={1190} y={300} width={230} height={18} rx={8} fill="#a9825c" />
      <rect x={1204} y={362} width={16} height={40} fill="#8a6a49" />
      <rect x={1390} y={362} width={16} height={40} fill="#8a6a49" />
      <Avatar x={420} y={280} color={ELI} letter="E" />
      <Avatar x={1500} y={280} color={FAY} letter="F" />
      {/* clock with no hands */}
      <circle cx={960} cy={240} r={112} fill="#fff" stroke={INK} strokeWidth={9} />
      <text x={960} y={282} fontSize={130} fontWeight={900} fill={MUT} textAnchor="middle" fontFamily="inherit">?</text>
    </Ov>
    <Line />
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return <QCard x={60} y={140} w={1800} h={330} fs={50} t={S(0, 0.02)} mk={[S(0, 0.55), S(1, 0.3), S(2, 0.12), S(2, 0.7)]} />;
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const a = S(1, 0.2);
  const drop = ease(f, S(1, 0.5), 14);
  const glow = ease(f, S(2, 0.1), 14);
  return (
    <>
      <Line />
      <Ov>
        {f >= a && (
          <g opacity={ease(f, a, 10)}>
            <rect x={TX(10)} y={446} width={440} height={48} rx={12} fill={ELI} opacity={0.35} />
            <rect x={TX(10)} y={446} width={440} height={48} rx={12} fill="none" stroke={ELI} strokeWidth={4} />
            <circle cx={TX(10)} cy={470} r={20} fill={ELI} stroke="#fff" strokeWidth={4} />
            <text x={TX(10)} y={414} fontSize={44} fontWeight={800} fill={ELI} textAnchor="middle" fontFamily="inherit">2:10</text>
          </g>
        )}
        {f >= S(1, 0.45) && (
          <g opacity={ease(f, S(1, 0.45), 8)}>
            <circle cx={TX(24)} cy={300 + 170 * drop} r={20} fill={FAY} stroke="#fff" strokeWidth={4} />
            {drop > 0.95 && <text x={TX(24)} y={414} fontSize={44} fontWeight={800} fill={FAY} textAnchor="middle" fontFamily="inherit">2:24</text>}
          </g>
        )}
        {f >= S(3, 0.1) && (
          <g>
            <line x1={TX(20)} y1={370} x2={TX(20)} y2={610} stroke={INK} strokeWidth={6} strokeDasharray="12 9" opacity={ease(f, S(3, 0.1), 10)} />
            <circle cx={TX(10)} cy={470} r={34} fill="none" stroke={INK} strokeWidth={7} opacity={ease(f, S(3, 0.45), 10)} />
          </g>
        )}
      </Ov>
      <Chip x={TX(24)} y={290} center start={S(1, 0.75)} end={S(2, 0.0)} color={OK} size={46}>they meet</Chip>
      <Win from={S(2, 0.05)}>
        <div style={{ position: 'absolute', left: 960, top: 150, transform: 'translateX(-50%)', background: C.card, border: `6px solid ${STRONG}`, borderRadius: 28, padding: '14px 52px', fontSize: 66, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: `0 0 ${50 * glow}px ${14 * glow}px rgba(12,194,129,0.45)` }}>Given that they meet</div>
      </Win>
      <Label x={TX(20)} y={300} center start={S(3, 0.2)} size={52} weight={900} color={INK}>first one before 2:20?</Label>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1180} h={400} fs={42} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

// ---------- sol1-square ----------
const Sol1Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const shrink = ease(f, S(0, 0.05), 40);
  const sc = 1 - 0.62 * shrink;
  const pt = gp(G3, [0.5, 1.2]);
  const axisE = ease(f, S(1, 0.05), 24);
  const axisF = ease(f, S(1, 0.45), 24);
  const guides = ease(f, S(1, 0.7), 20);
  const cuts = ease(f, S(2, 0.45), 28);
  const gone = ease(f, S(2, 0.92), 8);
  return (
    <>
      <SqBase g={G3} from={S(0, 0.2)} grid={INF} labels={f >= S(1, 0.0)} />
      {/* the timeline shrinks into the corner of the panel */}
      <Ov>
        <g opacity={1 - ease(f, S(1, 0.2), 10)} transform={`translate(${970 * shrink} 0) scale(${sc})`} style={{ transformOrigin: '0 0' }}>
          <line x1={290} y1={520} x2={1630} y2={520} stroke={INK} strokeWidth={6} />
          {TICKS.map(([m, t]) => <text key={m} x={TX(m)} y={600} fontSize={48} fontWeight={800} fill={MUT} textAnchor="middle" fontFamily="inherit">{t}</text>)}
          <rect x={TX(10)} y={446} width={440} height={48} rx={12} fill={ELI} opacity={0.4} />
          <circle cx={TX(10)} cy={470} r={20} fill={ELI} />
          <circle cx={TX(24)} cy={560} r={20} fill={FAY} />
        </g>
        {/* the point */}
        {f >= S(0, 0.6) && f < S(2, 0.92) + 8 && (
          <g opacity={ease(f, S(0, 0.6), 10) * (1 - gone)}>
            {guides > 0 && <line x1={pt[0]} y1={pt[1]} x2={pt[0]} y2={G3.oy + G3.s} stroke={ELI} strokeWidth={5} strokeDasharray="10 8" opacity={guides} />}
            {guides > 0 && <line x1={pt[0]} y1={pt[1]} x2={G3.ox} y2={pt[1]} stroke={FAY} strokeWidth={5} strokeDasharray="10 8" opacity={guides} />}
            <circle cx={pt[0]} cy={pt[1]} r={18} fill={INK} stroke="#fff" strokeWidth={4} />
          </g>
        )}
        {axisE > 0 && (
          <g>
            <line x1={G3.ox} y1={G3.oy + G3.s} x2={G3.ox + axisE * G3.s} y2={G3.oy + G3.s} stroke={ELI} strokeWidth={14} strokeLinecap="round" />
            {axisE > 0.95 && <path d={`M${G3.ox + G3.s + 26} ${G3.oy + G3.s} l-34 -22 v44 z`} fill={ELI} />}
          </g>
        )}
        {axisF > 0 && (
          <g>
            <line x1={G3.ox} y1={G3.oy + G3.s} x2={G3.ox} y2={G3.oy + G3.s - axisF * G3.s} stroke={FAY} strokeWidth={14} strokeLinecap="round" />
            {axisF > 0.95 && <path d={`M${G3.ox} ${G3.oy - 26} l-22 34 h44 z`} fill={FAY} />}
          </g>
        )}
        {cuts > 0 && [1, 2].map((i) => (
          <g key={i}>
            <line x1={gp(G3, [i, 0])[0]} y1={G3.oy + G3.s} x2={gp(G3, [i, 0])[0]} y2={G3.oy + G3.s - cuts * G3.s} stroke={C.line} strokeWidth={5} />
            <line x1={G3.ox} y1={gp(G3, [0, i])[1]} x2={G3.ox + cuts * G3.s} y2={gp(G3, [0, i])[1]} stroke={C.line} strokeWidth={5} />
          </g>
        ))}
        <rect x={G3.ox} y={G3.oy} width={G3.s} height={G3.s} fill="none" stroke={INK} strokeWidth={5} />
      </Ov>
      <Label x={1380} y={330} center start={S(0, 0.55)} end={S(1, 0.1)} size={46} weight={900} color={MUT}>Eli 2:10 · Fay 2:24</Label>
      <Label x={1380} y={410} center w={800} start={S(0, 0.65)} end={S(1, 0.15)} size={54} weight={900} color={INK}>one point</Label>
      <Label x={1080} y={250} w={760} start={S(1, 0.1)} end={S(2, 0.0)} size={56} weight={900} color={INK}>Every spot is equally likely</Label>
      <Eq x={1080} y={420} tex={T`3\times3=9\text{ tiles}`} start={S(2, 0.55)} size={84} />
    </>
  );
};

// ---------- sol1-meet ----------
const Sol1Meet: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const g = G3;
  return (
    <>
      <SqBase g={g} grid={-99} />
      <Ov>
        {DIAG3.map((p, i) => <PolyF key={i} g={g} p={p} fill={ZG} start={S(1, [0.12, 0.4, 0.68][i])} />)}
        {HALVES3.map((p, i) => <PolyF key={i} g={g} p={p} fill={ZG} start={S(4, [0.25, 0.5, 0.65, 0.8][i])} />)}
        {CORNERS3.map((p, i) => <PolyF key={i} g={g} p={p} fill={GR} start={S(5, 0.3 + 0.2 * i)} />)}
        <PolyF g={g} p={[[0,1],[1,1],[1,2]]} fill={ZG} start={S(3, 0.75)} end={S(5, 0.0)} />
        <GridLines g={g} />
        <rect x={g.ox} y={g.oy} width={g.s} height={g.s} fill="none" stroke={INK} strokeWidth={5} />
        {CORNERS3.map((p, i) => <g key={i}><Cross g={g} c={i === 0 ? 0 : 2} r={i === 0 ? 2 : 0} start={S(5, 0.45 + 0.2 * i)} /></g>)}
        <PolyF g={g} p={rect(0, 1)} fill="none" stroke={INK} sw={8} start={S(2, 0.2)} end={S(4, 0.0)} />
        <EdgeLine g={g} a={[0, 1]} b={[1, 2]} start={S(3, 0.2)} />
        {EDGES3.slice(1).map(([a, b], i) => <EdgeLine key={i} g={g} a={a} b={b} start={S(4, [0.5, 0.65, 0.8][i])} />)}
        {f >= S(3, 0.55) && f < S(4, 0.0) && (
          <g opacity={ease(f, S(3, 0.55), 10)}>
            <circle cx={gp(g, [0, 1])[0]} cy={gp(g, [0, 1])[1]} r={11} fill={EDGE} />
            <circle cx={gp(g, [1, 2])[0]} cy={gp(g, [1, 2])[1]} r={11} fill={EDGE} />
          </g>
        )}
      </Ov>
      <Label x={1010} y={190} w={850} start={S(0, 0.35)} end={S(1, 0.0)} size={60} weight={900}>They meet if their times are less than 20 min apart</Label>
      <Label x={1010} y={190} w={850} start={S(1, 0.45)} end={S(2, 0.0)} size={58} weight={900} color={EDGE}>same block → always meet</Label>
      <Label x={1010} y={190} w={850} start={S(2, 0.45)} end={S(3, 0.0)} size={56} weight={900}>Eli 2:00–2:20, Fay 2:20–2:40 → maybe</Label>
      <Label x={1010} y={190} w={850} start={S(3, 0.5)} end={S(4, 0.0)} size={62} weight={900} color={EDGE}>20 min apart</Label>
      <Label x={1010} y={190} w={850} start={S(4, 0.2)} end={S(5, 0.0)} size={62} weight={900} color={EDGE}>half of the tile works</Label>
      <Label x={1010} y={300} w={850} start={S(3, 0.75)} end={S(4, 0.45)} size={52} weight={800} color={STRONG}>below the line: closer → meet</Label>
      <Label x={1010} y={380} w={850} start={S(3, 0.85)} end={S(4, 0.45)} size={52} weight={800} color={MUT}>above the line: farther → miss</Label>
      <Eq x={1010} y={400} tex={T`\times 4`} start={S(4, 0.5)} end={S(5, 0.0)} size={140} color={EDGE} />
      <Label x={1010} y={190} w={850} start={S(5, 0.3)} end={S(6, 0.0)} size={62} weight={900} color={MUT}>too far apart: never meet</Label>
      <Eq x={1010} y={190} tex={T`3\times1=3`} start={S(6, 0.15)} size={76} />
      <Eq x={1010} y={340} tex={T`4\times\dfrac12=2`} start={S(6, 0.4)} size={76} />
      <Eq x={1010} y={570} tex={T`3+2=5\text{ tiles}`} start={S(6, 0.68)} size={92} color={EDGE} />
    </>
  );
};

// ---------- sol1-given ----------
const Sol1Given: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const g = G3;
  const drop = ease(f, S(0, 0.3), 26);
  const id = 'given';
  const zin = `url(#zin-${id}-b)`;
  const left = ease(f, S(3, 0.3), 12);
  const bottom = ease(f, S(3, 0.72), 12);
  return (
    <>
      <ZoneSquare g={g} id={id} drop={drop} />
      <Ov>
        <defs><clipPath id={`zin-${id}-b`}><polygon points={pts(g, ZONE3)} /></clipPath></defs>
        {/* dashed 2:20 lines on both axes */}
        {f >= S(2, 0.05) && (
          <g opacity={ease(f, S(2, 0.05), 12)}>
            <line x1={gp(g, [1, 0])[0]} y1={g.oy + g.s} x2={gp(g, [1, 0])[0]} y2={gp(g, [1, 2])[1] + 0} stroke={ELI} strokeWidth={7} strokeDasharray="14 10" />
            <line x1={g.ox} y1={gp(g, [0, 1])[1]} x2={gp(g, [2, 1])[0]} y2={gp(g, [0, 1])[1]} stroke={FAY} strokeWidth={7} strokeDasharray="14 10" />
          </g>
        )}
        {/* left column then bottom row, clipped to the zone */}
        {left > 0 && f < S(4, 0.0) && <g clipPath={zin} opacity={left}><rect x={g.ox} y={g.oy} width={g.s / 3} height={g.s} fill={ELI} opacity={0.22} /></g>}
        {bottom > 0 && f < S(4, 0.0) && <g clipPath={zin} opacity={bottom}><rect x={g.ox} y={g.oy + (2 * g.s) / 3} width={g.s} height={g.s / 3} fill={FAY} opacity={0.26} /></g>}
        {left > 0 && f < S(4, 0.0) && <g clipPath={zin} opacity={left}><rect x={g.ox} y={g.oy} width={g.s / 3} height={g.s} fill="none" stroke={ELI} strokeWidth={9} /></g>}
        {bottom > 0 && f < S(4, 0.0) && <g clipPath={zin} opacity={bottom}><rect x={g.ox} y={g.oy + (2 * g.s) / 3} width={g.s} height={g.s / 3} fill="none" stroke={FAY} strokeWidth={9} /></g>}
        <PolyF g={g} p={EARLY3} fill={STRONG} start={S(4, 0.2)} />
        {EDGES3.map(([a, b], i) => <line key={i} x1={gp(g, a)[0]} y1={gp(g, a)[1]} x2={gp(g, b)[0]} y2={gp(g, b)[1]} stroke={EDGE} strokeWidth={7} strokeLinecap="round" />)}
        <g opacity={ease(f, S(4, 0.2), 10)}><GridLines g={g} color="#ffffff" sw={4} clip={zin} /></g>
      </Ov>
      <Label x={1010} y={190} w={850} start={S(0, 0.55)} end={S(1, 0.0)} size={60} weight={900} color={MUT}>outside the zone: they never met</Label>
      <Label x={1010} y={190} w={850} start={S(1, 0.3)} end={S(3, 0.0)} size={64} weight={900} color={EDGE}>whole world = 5 tiles</Label>
      <Label x={1010} y={330} w={850} start={S(2, 0.4)} end={S(3, 0.0)} size={56} weight={900}>Before 2:20 on each axis</Label>
      <Label x={1010} y={190} w={850} start={S(3, 0.3)} end={S(4, 0.0)} size={58} weight={900} color={ELI}>left column: Eli before 2:20</Label>
      <Label x={1010} y={290} w={850} start={S(3, 0.7)} end={S(4, 0.0)} size={58} weight={900} color={FAY}>bottom row: Fay before 2:20</Label>
      <Eq x={1010} y={280} tex={T`1+\dfrac12+\dfrac12=2`} start={S(4, 0.4)} end={S(5, 0.4)} size={84} />
      <Eq x={1060} y={250} tex={T`\dfrac{2}{5}`} start={S(5, 0.5)} size={170} color={STRONG} />
      <Badge x={1600} y={420} value="B" start={S(5, 0.78)} r={110} />
      <Chime start={S(5, 0.97)} />
    </>
  );
};

// ---------- sol2-window ----------
const Sol2Window: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const slide = (a: number, b: number, i: number) => interpolate(f, [S(i, 0.08), S(i, 0.92)], [a, b], clamp);
  const x = f < S(2, 0) ? 300 : f < S(3, 0) ? slide(300, 740, 2) : f < S(4, 0) ? slide(740, 1180, 3) : slide(1180, 1620, 4);
  const win = ease(f, S(1, 0.3), 16);
  const len = Math.min(440, 1620 - x) * win;
  const t5 = ease(f, S(5, 0.2), 12);
  return (
    <>
      <Line />
      <Ov>
        <line x1={x} y1={470} x2={x} y2={520} stroke={ELI} strokeWidth={6} />
        <circle cx={x} cy={470} r={22} fill={ELI} stroke="#fff" strokeWidth={4} />
        {len > 1 && <rect x={x} y={546} width={len} height={48} rx={10} fill={STRONG} opacity={0.55} stroke={STRONG} strokeWidth={4} />}
        <circle cx={Math.min(1620, x + 220)} cy={570} r={0} fill={FAY} />
        {t5 > 0 && (
          <g opacity={t5}>
            <polygon points="1180,700 1180,800 1620,800" fill="rgba(12,194,129,0.3)" stroke={STRONG} strokeWidth={5} />
            <line x1={1400} y1={750} x2={1400} y2={800} stroke={INK} strokeWidth={5} strokeDasharray="8 8" />
            <text x={1160} y={730} fontSize={46} fontWeight={900} fill={INK} textAnchor="end" fontFamily="inherit">20</text>
            <text x={1640} y={796} fontSize={46} fontWeight={900} fill={INK} fontFamily="inherit">0</text>
            <text x={1400} y={738} fontSize={46} fontWeight={900} fill={INK} textAnchor="middle" fontFamily="inherit">10</text>
          </g>
        )}
      </Ov>
      <Chip x={300} y={350} center start={S(0, 0.45)} color={ELI} size={46}>Eli: first</Chip>
      <Label x={TX(10)} y={690} center start={S(1, 0.4)} end={S(2, 0.0)} size={50} weight={900} color={EDGE}>Fay's window</Label>
      <Label x={960} y={690} center start={S(2, 0.5)} end={S(4, 0.0)} size={50} weight={900} color={EDGE}>always 20 min</Label>
      <Chip x={TX(10)} y={400} center start={S(5, 0.1)} color={STRONG} size={50}>20</Chip>
      <Chip x={TX(30)} y={400} center start={S(5, 0.18)} color={STRONG} size={50}>20</Chip>
      <Chip x={TX(50)} y={400} center start={S(5, 0.3)} color={STRONG} size={50}>average 10</Chip>
    </>
  );
};

// ---------- sol2-share ----------
const Sol2Share: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const cards = [
    { x: 130, t: 'Eli 2:00–2:20', v: 20 },
    { x: 710, t: 'Eli 2:20–2:40', v: 20 },
    { x: 1290, t: 'Eli 2:40–3:00', v: 10 },
  ];
  const first = ease(f, S(1, 0.35), 12);
  const swap = ease(f, S(3, 0.2), 20);
  return (
    <>
      {cards.map((c, i) => (
        <Win key={i} from={S(0, 0.1 + 0.15 * i)} to={S(3, 0.0)}>
          <Ov><g>
            <rect x={c.x} y={130} width={500} height={280} rx={28} fill="#fff" />
            <text x={c.x + 250} y={205} fontSize={46} fontWeight={900} fill={ELI} textAnchor="middle" fontFamily="inherit">{c.t}</text>
            <rect x={c.x + 30} y={260} width={c.v * 22} height={64} rx={14} fill={i === 0 ? STRONG : '#8fdcbc'} opacity={i === 0 ? first * 0.5 + 0.5 : 1} />
            <rect x={c.x + 30} y={260} width={c.v * 22} height={64} rx={14} fill={STRONG} opacity={i === 0 ? first : 0} />
            <text x={c.x + 30 + c.v * 11} y={308} fontSize={48} fontWeight={900} fill={INK} textAnchor="middle" fontFamily="inherit">{c.v}</text>
            <text x={c.x + 250} y={380} fontSize={36} fontWeight={800} fill={MUT} textAnchor="middle" fontFamily="inherit">Fay's window (min)</text>
          </g></Ov>
        </Win>
      ))}
      <Label x={960} y={430} center start={S(0, 0.65)} end={S(3, 0.0)} size={56} weight={900} color={INK}>each block is equally likely</Label>
      <Eq x={960} y={510} center tex={T`20+20+10=50`} start={S(1, 0.15)} end={S(3, 0.0)} size={84} />
      <Eq x={960} y={650} center tex={T`\dfrac{20}{50}=\dfrac25`} start={S(2, 0.2)} end={S(3, 0.0)} size={84} color={STRONG} />
      <CheckMark x={1330} y={730} start={S(2, 0.72)} end={S(3, 0.0)} r={44} />
      <Chime start={S(2, 0.97)} />
      <Win from={S(3, 0.05)} to={S(4, 0.0)}>
        <Chip x={560 + 700 * swap} y={250} center start={S(3, 0.05)} color={ELI} size={70}>Eli</Chip>
        <Chip x={1360 - 700 * swap} y={250} center start={S(3, 0.05)} color={FAY} size={70}>Fay</Chip>
        <Label x={960} y={430} center start={S(3, 0.5)} size={70} weight={900} color={STRONG}>same share</Label>
      </Win>
      <Win from={S(4, 0.1)}>
        <Ov>
          <rect x={260} y={190} width={420} height={420} rx={20} fill="#fff" />
          <polygon points={pts({ ox: 260, oy: 190, s: 420, n: 3 }, ZONE3)} fill={ZG} />
          <GridLines g={{ ox: 260, oy: 190, s: 420, n: 3 }} />
          <rect x={260} y={190} width={420} height={420} rx={20} fill="none" stroke={INK} strokeWidth={5} />
          <line x1={1000} y1={520} x2={1660} y2={520} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <circle cx={1100} cy={420} r={24} fill={ELI} />
          <rect x={1100} y={560} width={440} height={48} rx={10} fill={STRONG} opacity={0.55} />
        </Ov>
        <Label x={470} y={650} center start={S(4, 0.2)} size={56} weight={900}>the square</Label>
        <Label x={1330} y={650} center start={S(4, 0.5)} size={56} weight={900}>the window</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const GT: G = { ox: 110, oy: 230, s: 420, n: 3 };
const TrapCard: React.FC<{ letter: string; start: number; end?: number; children: React.ReactNode }> = ({ letter, start, end = INF, children }) => (
  <>
    <Card x={640} y={170} w={1220} h={600} start={start} end={end} border={RED} />
    <Chip x={680} y={196} start={start + 4} end={end} color={RED} size={56}>{letter}</Chip>
    <Win from={start} to={end}>{children}</Win>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const zone = pts(GT, ZONE3);
  const flash = (t: number) => (f >= t ? 0.5 + 0.5 * Math.sin((f - t) * 0.5) : 0);
  const bars = [0, 1, 2];
  const lastW = interpolate(f, [S(3, 0.2), S(3, 0.6)], [260, 130], clamp);
  return (
    <>
      <Ov>
        <rect x={GT.ox} y={GT.oy} width={GT.s} height={GT.s} fill="#fff" opacity={f < S(2, 0) ? 1 : 0.3} />
        {f < S(1, 0) && <polygon points={zone} fill={ZG} />}
        {f >= S(1, 0) && f < S(2, 0) && (
          <>
            <polygon points={zone} fill={REDSOFT} />
            <polygon points={pts(GT, EARLY3)} fill={STRONG} />
          </>
        )}
        {f >= S(4, 0) && DIAG3.map((p, i) => <polygon key={i} points={pts(GT, p)} fill={REDSOFT} />)}
        {f >= S(5, 0.25) && HALVES3.map((p, i) => <polygon key={i} points={pts(GT, p)} fill={STRONG} opacity={flash(S(5, 0.25))} />)}
        <GridLines g={GT} />
        <rect x={GT.ox} y={GT.oy} width={GT.s} height={GT.s} fill="none" stroke={INK} strokeWidth={5} />
        {f < S(4, 0) && f >= S(0, 0) && EDGES3.map(([a, b], i) => <line key={i} x1={gp(GT, a)[0]} y1={gp(GT, a)[1]} x2={gp(GT, b)[0]} y2={gp(GT, b)[1]} stroke={EDGE} strokeWidth={5} opacity={f < S(2, 0) ? 1 : 0} />)}
      </Ov>
      <TrapCard letter="C" start={S(0, 0.05)} end={S(1, 0.0)}>
        <Eq x={1250} y={240} center tex={T`\dfrac{5}{9}`} start={S(0, 0.3)} size={150} color={RED} />
        <Label x={1250} y={640} center w={1000} start={S(0, 0.5)} size={56} weight={900}>chance they meet at all</Label>
      </TrapCard>
      <TrapCard letter="D" start={S(1, 0.05)} end={S(2, 0.0)}>
        <Eq x={1250} y={230} center tex={T`\dfrac{3}{5}`} start={S(1, 0.3)} size={150} color={RED} />
        <Eq x={1250} y={620} center tex={T`5-2=3`} start={S(1, 0.55)} size={84} />
      </TrapCard>
      <TrapCard letter="A" start={S(2, 0.05)} end={S(4, 0.0)}>
        <Ov>
          {bars.map((i) => <rect key={i} x={700 + i * 380} y={540} width={i === 2 ? lastW : 260} height={70} rx={14} fill={STRONG} opacity={0.7} />)}
          {bars.map((i) => <text key={i} x={700 + i * 380 + (i === 2 ? lastW : 260) / 2} y={590} fontSize={50} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily="inherit">{i === 2 && f >= S(3, 0.6) ? "½" : "1"}</text>)}
        </Ov>
        <Eq x={1250} y={250} center tex={T`\dfrac{1}{1+1+1}=\dfrac13`} start={S(2, 0.3)} size={100} color={RED} />
        <Label x={1250} y={670} center w={1000} start={S(3, 0.5)} size={56} weight={900} color={RED}>shorter window</Label>
      </TrapCard>
      <TrapCard letter="E" start={S(4, 0.05)}>
        <Eq x={1250} y={230} center tex={T`\dfrac{2}{3}`} start={S(4, 0.3)} size={150} color={RED} />
        <Label x={1250} y={640} center w={1000} start={S(4, 0.55)} end={S(5, 0.0)} size={52} weight={900}>2 good tiles over 3 whole tiles</Label>
        <Label x={1250} y={640} center w={1000} start={S(5, 0.15)} size={52} weight={900} color={EDGE}>forgets the 4 halves</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VText: React.FC<{ x: number; y: number; w: number; fs: number; mk?: [number, number]; t?: number }> = ({ x, y, w, fs, mk = [INF, INF], t = -99 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '34px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: fs, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, t, 12) }}>
        Eli and Fay arrive at random <span style={{ fontWeight: 800 }}>between 2:00 and 3:00</span>. Each friend now waits <Mark on={mk[0]}>15 minutes</Mark>. Given that they meet, what is the probability that the first one came before <Mark on={mk[1]}>2:30</Mark>?
      </div>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return <VText x={140} y={230} w={1640} fs={60} t={S(0, 0.02)} mk={[S(0, 0.55), S(1, 0.5)]} />;
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VText x={60} y={190} w={1180} fs={50} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAns: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const g = G4;
  const f = useCurrentFrame();
  const corner = rect(2, 2, 2, 2);
  const cornerZone: Pt[] = [[2, 2], [3, 2], [4, 3], [4, 4], [3, 4], [2, 3]];
  return (
    <>
      <SqBase g={g} grid={S(0, 0.2)} />
      <Ov>
        <PolyF g={g} p={ZONE4} fill={ZG} start={S(1, 0.2)} />
        <PolyF g={g} p={ZONE4} fill={STRONG} start={S(4, 0.15)} />
        <PolyF g={g} p={cornerZone} fill={GR} start={S(3, 0.2)} />
        <GridLines g={g} />
        <rect x={g.ox} y={g.oy} width={g.s} height={g.s} fill="none" stroke={INK} strokeWidth={5} />
        <line x1={gp(g, [1, 0])[0]} y1={gp(g, [1, 0])[1]} x2={gp(g, [4, 3])[0]} y2={gp(g, [4, 3])[1]} stroke={EDGE} strokeWidth={7} opacity={ease(f, S(1, 0.2), 10)} />
        <line x1={gp(g, [0, 1])[0]} y1={gp(g, [0, 1])[1]} x2={gp(g, [3, 4])[0]} y2={gp(g, [3, 4])[1]} stroke={EDGE} strokeWidth={7} opacity={ease(f, S(1, 0.2), 10)} />
        <PolyF g={g} p={corner} fill="none" stroke={INK} sw={8} start={S(2, 0.2)} />
      </Ov>
      <Eq x={1000} y={120} tex={T`4\times4=16`} start={S(0, 0.5)} size={68} />
      <Eq x={1000} y={220} tex={T`4+6\times\dfrac12=7`} start={S(1, 0.4)} size={68} />
      <Eq x={1000} y={425} tex={T`2+2\times\dfrac12=3`} start={S(3, 0.3)} size={68} />
      <Eq x={1000} y={645} tex={T`7-3=4`} start={S(4, 0.25)} size={80} />
      <Eq x={1500} y={570} tex={T`\dfrac47`} start={S(4, 0.78)} size={110} color={STRONG} />
      <Chime start={S(4, 0.97)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const drop = ease(f, S(0, 0.3), 26);
  const glow = f >= S(1, 0.1) ? 0.6 + 0.4 * Math.sin((f - S(1, 0.1)) * 0.25) : 0;
  return (
    <>
      <ZoneSquare g={G3} id="recap" drop={drop} />
      <Ov>
        {f >= S(1, 0.1) && <polygon points={pts(G3, EARLY3)} fill={STRONG} opacity={glow} />}
      </Ov>
      <Label x={1010} y={220} w={850} start={S(0, 0.45)} end={S(1, 0.0)} size={64} weight={900} color={EDGE}>given → shrink your world</Label>
      <Eq x={1010} y={300} tex={T`\dfrac{\text{part you want}}{\text{new whole}}`} start={S(1, 0.3)} end={S(2, 0.0)} size={72} />
      <SignOff start={S(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-square': Sol1Square,
  'sol1-meet': Sol1Meet,
  'sol1-given': Sol1Given,
  'sol2-window': Sol2Window,
  'sol2-share': Sol2Share,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 3x3 square with the meeting zone, no early part, no answer.
export const Thumb: React.FC = () => {
  const g: G = { ox: 90, oy: 24, s: 500, n: 3 };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Who Was</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>First?</span>]}>
      <svg width={700} height={640} viewBox="0 0 700 640" style={{ display: 'block' }}>
        <rect x={g.ox} y={g.oy} width={g.s} height={g.s} fill="#fff" />
        <polygon points={pts(g, ZONE3)} fill={ZG} />
        <GridLines g={g} />
        <rect x={g.ox} y={g.oy} width={g.s} height={g.s} fill="none" stroke={INK} strokeWidth={7} />
        <line x1={gp(g, [0, 1])[0]} y1={gp(g, [0, 1])[1]} x2={gp(g, [2, 3])[0]} y2={gp(g, [2, 3])[1]} stroke={EDGE} strokeWidth={10} strokeLinecap="round" />
        <line x1={gp(g, [1, 0])[0]} y1={gp(g, [1, 0])[1]} x2={gp(g, [3, 2])[0]} y2={gp(g, [3, 2])[1]} stroke={EDGE} strokeWidth={10} strokeLinecap="round" />
        <line x1={gp(g, [1, 0])[0]} y1={gp(g, [1, 0])[1]} x2={gp(g, [1, 3])[0]} y2={gp(g, [1, 3])[1]} stroke={INK} strokeWidth={6} strokeDasharray="14 10" />
        <line x1={gp(g, [0, 1])[0]} y1={gp(g, [0, 1])[1]} x2={gp(g, [3, 1])[0]} y2={gp(g, [3, 1])[1]} stroke={INK} strokeWidth={6} strokeDasharray="14 10" />
        <circle cx={g.ox + g.s / 2} cy={g.oy + g.s + 52} r={36} fill={ELI} stroke="#fff" strokeWidth={5} />
        <text x={g.ox + g.s / 2} y={g.oy + g.s + 68} fontSize={46} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily="inherit">E</text>
        <circle cx={g.ox - 48} cy={g.oy + g.s / 2} r={36} fill={FAY} stroke="#fff" strokeWidth={5} />
        <text x={g.ox - 48} y={g.oy + g.s / 2 + 16} fontSize={46} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily="inherit">F</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
