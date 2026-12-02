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

export const SLUG = '2026-12-01-ferries-pass-twice';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // north ferry / east kayak
const VIO = C.violet; // south ferry / west kayak
const OK = C.green;
const RED = C.red;
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken `word` of line i (words.json). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  let seen = 0;
  for (const [w, fr] of WS(s, i)) {
    if (w === word) {
      if (seen++ === nth) return s.lines[i].from + fr + off;
    }
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const lin = (f: number, a: [number, number], b: [number, number]) => interpolate(f, a, b, clamp);

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const Wd: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontSize: 58, fontWeight: 800 }}>{children}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontWeight: 800, color: INK }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

/** The "?" slot that flips to a green answer. */
const Slot: React.FC<{ x: number; y: number; start: number; flip?: number; value?: string }> = ({ x, y, start, flip = INF, value = '' }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const done = f >= flip;
  const p = done ? pop(f, flip) : pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, minWidth: 110, height: 96, boxSizing: 'border-box', padding: '0 24px', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
      background: done ? OK : '#fff', color: done ? '#fff' : VIO, border: `5px solid ${done ? OK : VIO}`, fontSize: done ? 76 : 72, fontWeight: 900, transform: `scale(${Math.min(1.25, p)})`, boxShadow: done ? '0 12px 30px rgba(33,196,93,0.4)' : 'none' }}>
      {done ? value : '?'}
    </div>
  );
};

// ---------- the river (OFF-SCALE: 400 m is drawn at 35 % of the width, 300 m at 25 %) ----------
const LANE = 440, Y0 = 140, RHT = 620;
type Key = [number, number][];
const NKEY: Key = [[0, 0], [1, 0.35], [2.25, 1], [3, 0.75]]; // north ferry: fraction of the width from the north dock at time t
const SKEY: Key = [[0, 1], [1, 0.35], [1.8, 0], [3, 0.75]]; // south ferry
const fracAt = (k: Key, t: number) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 0; i < k.length - 1; i++) {
    if (t <= k[i + 1][0]) return k[i][1] + ((k[i + 1][1] - k[i][1]) * (t - k[i][0])) / (k[i + 1][0] - k[i][0]);
  }
  return k[k.length - 1][1];
};
const yOf = (p: number) => Y0 + RHT * p;
const yBoat = (p: number) => Math.min(Math.max(yOf(p), Y0 + 40), Y0 + RHT - 40);
const trailPts = (k: Key, t: number, x: number) => [...k.filter(([tt]) => tt < t).map(([, p]) => `${x},${yOf(p)}`), `${x},${yOf(fracAt(k, t))}`].join(' ');
const STAR = Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI / 2 + (i * Math.PI) / 5;
  const r = i % 2 === 0 ? 32 : 14;
  return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`;
}).join(' ');
const Star: React.FC<{ x: number; y: number; start: number; s?: number }> = ({ x, y, start, s = 1 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.min(1.2, pop(f, start)) * s})`}>
      <polygon points={STAR} fill="url(#gStar)" stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
};
const Ring: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at: a }) => {
  const f = useCurrentFrame();
  const p = (f - a) / 24;
  if (p < 0 || p > 1) return null;
  return <circle cx={x} cy={y} r={34 + 60 * p} fill="none" stroke={INK} strokeWidth={6} opacity={1 - p} />;
};
const Bracket: React.FC<{ d: string; start: number; end?: number }> = ({ d, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <path d={d} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, start, 10)} />;
};
const SvgText: React.FC<{ x: number; y: number; fs: number; start: number; end?: number; anchor?: 'start' | 'middle' | 'end'; fill?: string; children: React.ReactNode }> = ({ x, y, fs, start, end = INF, anchor = 'start', fill = INK, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <text x={x} y={y} fontSize={fs} fontWeight={900} textAnchor={anchor} fill={fill} opacity={ease(f, start, 10)}>{children}</text>;
};
const Defs: React.FC = () => (
  <defs>
    <linearGradient id="gStar" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor={GRN} />
      <stop offset="1" stopColor={VIO} />
    </linearGradient>
  </defs>
);
const Boat: React.FC<{ x: number; y: number; color: string }> = ({ x, y, color }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-26} y={-38} width={52} height={76} rx={22} fill={color} stroke="#fff" strokeWidth={4} />
    <rect x={-14} y={-14} width={28} height={28} rx={7} fill="#fff" opacity={0.9} />
  </g>
);

type RiverP = {
  tx?: number; ty?: number; sc?: number; tN?: number | null; tS?: number | null; trail?: boolean;
  star1?: number; star2?: number; rings?: [number, 1 | 2][]; b400?: number; b300?: number; bW?: number; docks?: boolean;
};
const River: React.FC<RiverP> = ({ tx = 30, ty = 60, sc = 0.9, tN = 0, tS = 0, trail = false, star1 = INF, star2 = INF, rings = [], b400 = INF, b300 = INF, bW = INF, docks = true }) => {
  const fs = 50 / sc;
  const wx = Math.max(700, 520 + 180 / sc);
  const y1 = yOf(0.35), y2 = yOf(0.75);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <Defs />
      <g transform={`translate(${tx} ${ty}) scale(${sc})`}>
        <rect x={160} y={Y0} width={560} height={RHT} fill="#e6f4fb" />
        <rect x={160} y={Y0 - 12} width={560} height={12} fill="#e3cf94" />
        <rect x={160} y={Y0 + RHT} width={560} height={12} fill="#e3cf94" />
        <rect x={LANE - 16} y={Y0 - 14} width={32} height={22} rx={5} fill="#a9865b" />
        <rect x={LANE - 16} y={Y0 + RHT - 8} width={32} height={22} rx={5} fill="#a9865b" />
        <line x1={LANE} y1={Y0} x2={LANE} y2={Y0 + RHT} stroke={INK} strokeWidth={4} strokeDasharray="14 12" opacity={0.4} />
        {docks && <text x={LANE} y={Y0 - 24} fontSize={fs} fontWeight={900} textAnchor="middle" fill={INK}>North dock</text>}
        {docks && <text x={LANE} y={Y0 + RHT + 14 + fs * 0.85} fontSize={fs} fontWeight={900} textAnchor="middle" fill={INK}>South dock</text>}
        {trail && tN !== null && <polyline points={trailPts(NKEY, tN, LANE - 26)} fill="none" stroke={GRN} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" opacity={0.55} />}
        {trail && tS !== null && <polyline points={trailPts(SKEY, tS, LANE + 26)} fill="none" stroke={VIO} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" opacity={0.55} />}
        <Star x={LANE} y={y1} start={star1} />
        <Star x={LANE} y={y2} start={star2} />
        {rings.map(([a, k], i) => <Ring key={i} x={LANE} y={k === 1 ? y1 : y2} at={a} />)}
        <Bracket d={`M ${LANE - 68} ${Y0} H ${LANE - 80} V ${y1} H ${LANE - 68}`} start={b400} />
        <SvgText x={LANE - 96} y={(Y0 + y1) / 2 + fs * 0.35} fs={fs} anchor="end" start={b400}>400 m</SvgText>
        <Bracket d={`M ${LANE + 68} ${y2} H ${LANE + 80} V ${Y0 + RHT} H ${LANE + 68}`} start={b300} />
        <SvgText x={LANE + 96} y={(y2 + Y0 + RHT) / 2 + fs * 0.35} fs={fs} start={b300}>300 m</SvgText>
        <Bracket d={`M ${wx - 12} ${Y0} H ${wx} V ${Y0 + RHT} H ${wx - 12}`} start={bW} />
        <SvgText x={wx + 14} y={Y0 + RHT / 2 + fs * 0.35} fs={fs * 1.1} fill={VIO} start={bW}>? m</SvgText>
        {tN !== null && <Boat x={LANE - 26} y={yBoat(fracAt(NKEY, tN))} color={GRN} />}
        {tS !== null && <Boat x={LANE + 26} y={yBoat(fracAt(SKEY, tS))} color={VIO} />}
      </g>
    </svg>
  );
};

// ---------- the lake (variant, OFF-SCALE: 500 m at 25 % of the width from the east, 200 m at 12 % from the west) ----------
const LX0 = 260, LW = 1400, LY0 = 380, LH = 240;
const GKEY: Key = [[0, 1], [1, 0.75], [2.6, 0], [3, 0.12]]; // east kayak: fraction of the width from the west shore
const PKEY: Key = [[0, 0], [1, 0.75], [1.5, 1], [3, 0.12]]; // west kayak
const xOf = (p: number) => LX0 + LW * p;
const Kayak: React.FC<{ x: number; y: number; color: string }> = ({ x, y, color }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-42} y={-18} width={84} height={36} rx={18} fill={color} stroke="#fff" strokeWidth={4} />
    <rect x={-12} y={-8} width={24} height={16} rx={6} fill="#fff" opacity={0.9} />
  </g>
);
const Lake: React.FC<{ tx?: number; ty?: number; sc?: number; tG?: number | null; tP?: number | null; star1?: number; star2?: number; rings?: [number, 1 | 2][]; b500?: number; b200?: number; bW?: number; names?: boolean }> = ({
  tx = 0, ty = 0, sc = 1, tG = 0, tP = 0, star1 = INF, star2 = INF, rings = [], b500 = INF, b200 = INF, bW = INF, names = true,
}) => {
  const fs = 50 / sc;
  const xs1 = xOf(0.75), xs2 = xOf(0.12), yc = LY0 + LH / 2;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <Defs />
      <g transform={`translate(${tx} ${ty}) scale(${sc})`}>
        <rect x={LX0} y={LY0} width={LW} height={LH} fill="#e6f4fb" />
        <rect x={LX0 - 12} y={LY0} width={12} height={LH} fill="#e3cf94" />
        <rect x={LX0 + LW} y={LY0} width={12} height={LH} fill="#e3cf94" />
        <line x1={LX0} y1={yc} x2={LX0 + LW} y2={yc} stroke={INK} strokeWidth={4} strokeDasharray="14 12" opacity={0.4} />
        {names && <text x={LX0 - 28} y={yc + fs * 0.35} fontSize={fs} fontWeight={900} textAnchor="end" fill={INK}>West</text>}
        {names && <text x={LX0 + LW + 28} y={yc + fs * 0.35} fontSize={fs} fontWeight={900} fill={INK}>East</text>}
        <Star x={xs1} y={yc} start={star1} s={1.1} />
        <Star x={xs2} y={yc} start={star2} s={1.1} />
        {rings.map(([a, k], i) => <Ring key={i} x={k === 1 ? xs1 : xs2} y={yc} at={a} />)}
        <Bracket d={`M ${LX0 + LW} ${LY0 - 14} V ${LY0 - 28} H ${xs1} V ${LY0 - 14}`} start={b500} />
        <SvgText x={(LX0 + LW + xs1) / 2} y={LY0 - 46} fs={fs} anchor="middle" start={b500}>500 m</SvgText>
        <Bracket d={`M ${LX0} ${LY0 + LH + 14} V ${LY0 + LH + 28} H ${xs2} V ${LY0 + LH + 14}`} start={b200} />
        <SvgText x={(LX0 + xs2) / 2} y={LY0 + LH + 28 + fs * 1.0} fs={fs} anchor="middle" start={b200}>200 m</SvgText>
        <Bracket d={`M ${LX0} ${LY0 + LH + 100} V ${LY0 + LH + 114} H ${LX0 + LW} V ${LY0 + LH + 100}`} start={bW} />
        <SvgText x={LX0 + LW / 2} y={LY0 + LH + 114 + fs * 1.0} fs={fs * 1.1} anchor="middle" fill={VIO} start={bW}>? m</SvgText>
        {tG !== null && <Kayak x={xOf(fracAt(GKEY, tG))} y={yc - 52} color={GRN} />}
        {tP !== null && <Kayak x={xOf(fracAt(PKEY, tP))} y={yc + 52} color={VIO} />}
      </g>
    </svg>
  );
};

// ---------- small to-scale rivers for the trap cards ----------
const MiniRiver: React.FC<{ x: number; y: number; h?: number; star: number; at: number; label?: string; labelAt?: number; red?: number; redText?: string }> = ({ x, y, h = 440, star, at: a, label, labelAt = INF, red = INF, redText }) => {
  const f = useCurrentFrame();
  const yy = y + h * star;
  const LX = x + 110;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <Defs />
      <rect x={x} y={y} width={220} height={h} fill="#e6f4fb" />
      <rect x={x} y={y - 12} width={220} height={12} fill="#e3cf94" />
      <rect x={x} y={y + h} width={220} height={12} fill="#e3cf94" />
      <line x1={LX} y1={y} x2={LX} y2={y + h} stroke={INK} strokeWidth={4} strokeDasharray="14 12" opacity={0.4} />
      <text x={LX} y={y - 30} fontSize={48} fontWeight={900} textAnchor="middle" fill={INK}>North</text>
      <text x={LX} y={y + h + 64} fontSize={48} fontWeight={900} textAnchor="middle" fill={INK}>South</text>
      <Star x={LX} y={yy} start={a} />
      {label && star < 1 && <Bracket d={`M ${LX + 56} ${yy} H ${LX + 78} V ${y + h} H ${LX + 56}`} start={labelAt} />}
      {label && <SvgText x={LX + 110} y={(yy + y + h) / 2 + 17} fs={52} start={labelAt}>{label}</SvgText>}
      {redText && f >= red && (
        <g opacity={ease(f, red, 10)}>
          <text x={x - 24} y={yy + 40} fontSize={60} fontWeight={900} textAnchor="end" fill={RED}>✗ {redText}</text>
        </g>
      )}
    </svg>
  );
};

// ---------- width bars ----------
const BH = 70;
const BX = 880, BW = 560;
const Piece: React.FC<{ x: number; y: number; w: number; color: string; p?: number; label?: string; lo?: number; outline?: boolean; op?: number }> = ({ x, y, w, color, p = 1, label, lo = 1, outline = false, op = 1 }) => {
  if (p <= 0 || op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w * p, height: BH, background: color, borderRadius: 12, overflow: 'hidden', boxSizing: 'border-box', opacity: op, border: outline ? `5px solid ${INK}` : 'none' }}>
      {label && <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: BH, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 50, fontWeight: 900, opacity: lo, whiteSpace: 'nowrap' }}>{label}</div>}
    </div>
  );
};
/** A bar outline (one river width). */
const Frame: React.FC<{ x: number; y: number; w?: number; start: number }> = ({ x, y, w = BW, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 5, top: y - 5, width: w + 10, height: BH + 10, boxSizing: 'border-box', border: `6px solid ${INK}`, borderRadius: 16, opacity: ease(f, start, 10) }} />;
};
/** Three stacked width bars, each: first share (gw) + rest. `labels` are the share labels with their start frames. */
const ThreeBars: React.FC<{ x0: number; y0: number; gw: number; starts: [number, number, number]; label?: string; labelStarts?: [number, number, number]; end?: number }> = ({ x0, y0, gw, starts, label, labelStarts = [INF, INF, INF], end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 8, 8) }}>
      {[0, 1, 2].map((i) => {
        const p = ease(f, starts[i], 14);
        return (
          <div key={i}>
            <Piece x={x0} y={y0 + i * 90} w={gw} color={GRN} p={p} label={label} lo={ease(f, labelStarts[i], 8)} />
            <Piece x={x0 + gw} y={y0 + i * 90} w={BW - gw} color={VIO} p={p} />
          </div>
        );
      })}
    </div>
  );
};
/** A horizontal bracket above (up) or below a span. */
const HBrace: React.FC<{ x: number; y: number; w: number; start: number; up?: boolean; end?: number }> = ({ x, y, w, start, up = true, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 14), height: 20, boxSizing: 'border-box', borderLeft: `6px solid ${INK}`, borderRight: `6px solid ${INK}`, [up ? 'borderTop' : 'borderBottom']: `6px solid ${INK}`, opacity: 1 - ease(f, end - 7, 7) }} />;
};
const VBrace: React.FC<{ x: number; y: number; h: number; start: number; color?: string }> = ({ x, y, h, start, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 24, height: h * ease(f, start, 14), boxSizing: 'border-box', borderTop: `7px solid ${color}`, borderRight: `7px solid ${color}`, borderBottom: `7px solid ${color}` }} />;
};

// ---------- question card and choices ----------
const CHOICES = ['600', '700', '900', '1200', '1500'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => (m[i] === undefined ? INF : m[i]);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Two ferries cross a river between a north dock and a south dock, each at its own steady speed. They start at the same moment from {mk(g(0), 'opposite docks')}, and each {mk(g(1), 'turns around the instant it reaches a dock')}. They first pass each other {mk(g(2), '400 meters from the north dock')}. They pass for the second time {mk(g(3), '300 meters from the south dock')}. How many meters wide is the river?
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Two kayaks cross a lake from opposite shores, each at a steady speed, turning at once. They first pass 500 m from the east shore, then 200 m from the west shore. How wide is the lake?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; reds?: number[]; greenAt?: number; end?: number }> = ({ x, y, size = 50, pulses = [], reds = [], greenAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const red = reds[i] !== undefined && f >= reds[i];
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const col = green ? OK : red ? RED : INK;
        return (
          <div key={i} style={{ background: green ? OK : red ? '#fff' : C.card, color: green ? '#fff' : col, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 18px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : red ? RED : VIO }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = lin(f, [18, 168], [0, 3]);
  const s1 = 68, s2 = 168;
  return <River tx={564} sc={0.9} tN={t} tS={t} star1={s1} star2={s2} rings={[[s1, 1], [s2, 2]]} b400={s1 + 4} b300={s2 + 2} bW={wd(scene, 0, 'width')} />;
};

// ---------- question ----------
const QX = 830, QW = 1050;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wd(scene, 4, 'six'), wd(scene, 4, 'seven'), wd(scene, 4, 'nine'), wd(scene, 4, 'twelve'), wd(scene, 4, 'fifteen')];
  return (
    <>
      <River tx={564 * (1 - k) + 30 * k} tN={3} tS={3} star1={-10} star2={-10} b400={-10} b300={-10} bW={-10}
        rings={[[wd(scene, 3, 'four'), 1], [wd(scene, 3, 'three'), 2]]} />
      <QCard x={QX} y={118} w={QW} m={[wd(scene, 2, 'opposite'), wd(scene, 2, 'turns'), wd(scene, 3, 'four'), wd(scene, 3, 'three')]} />
      <ChoiceRow x={QX} y={752} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = lin(f, [10, 190], [0, 3]);
  return (
    <>
      <River tN={t} tS={t} star1={-10} star2={-10} b400={-10} b300={-10} bW={-10} />
      <Chip x={QX + 20} y={170} start={wd(scene, 0, 'ferry')} color={GRN} soft>North ferry: steady speed</Chip>
      <Chip x={QX + 20} y={270} start={wd(scene, 0, 'speed')} color={VIO} soft>South ferry: steady speed</Chip>
      <Chip x={QX + 20} y={430} start={wd(scene, 1, 'passing')} color={INK} soft>1st pass: 400 m from north</Chip>
      <Chip x={QX + 20} y={530} start={wd(scene, 1, 'spots')} color={INK} soft>2nd pass: 300 m from south</Chip>
      <Chip x={QX + 20} y={690} start={wd(scene, 1, 'want')} color={VIO} size={60}>GOAL: width = ?</Chip>
    </>
  );
};

// ---------- try1 (pause) ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <River tx={-40} ty={120} sc={0.6} tN={null} tS={null} docks={false} star1={-10} star2={-10} b400={-10} b300={-10} bW={-10} />
    <QCard x={570} y={130} w={1310} />
    <ChoiceRow x={570} y={660} />
    <div style={{ position: 'absolute', left: 187, top: 585, width: 460, transform: 'scale(0.45)', transformOrigin: '0 0' }}>
      <Countdown scene={scene} seconds={5} x={230} y={260} tick={TICK} label={<span style={{ fontSize: 108 }}>Pause!</span>} />
    </div>
  </>
);

// ---------- solution 1: count river widths ----------
const FIG = { tx: 30, ty: 60, sc: 0.9 };
const First: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = scene.lines[1].from;
  const t = lin(f, [l1, l1 + 120], [0, 1]);
  const BY = 260;
  const g0 = wd(scene, 1, 'north'), p0 = wd(scene, 1, 'south'), join = wd(scene, 1, 'join'), once = wd(scene, 2, 'once');
  return (
    <>
      <River {...FIG} tN={t} tS={t} trail star1={-10} star2={-10} />
      <Label x={BX} y={150} center={false} size={64} weight={900} color={GRN} start={0} end={at(scene, 1)}>Count river widths together</Label>
      <Piece x={BX} y={BY} w={196} color={GRN} p={ease(f, g0, 20)} label="400" lo={ease(f, wd(scene, 2, 'four'), 8)} />
      <Piece x={BX + 196} y={BY} w={364} color={VIO} p={ease(f, p0, 24)} />
      <Frame x={BX} y={BY} start={join} />
      <HBrace x={BX} y={BY - 36} w={BW} start={once} />
      <Label x={BX + BW / 2} y={BY - 112} start={once} size={60} weight={900}>one width together</Label>
    </>
  );
};

const Second: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R1 = 260, R2 = 380, R3 = 500;
  const l0 = scene.lines[0].from, l1 = scene.lines[1].from;
  // north ferry: down to the south dock, then back up 300
  const tN = f < wd(scene, 0, 'then') - 4 ? lin(f, [wd(scene, 0, 'crosses') - 14, wd(scene, 0, 'way') + 10], [1, 2.25]) : lin(f, [wd(scene, 0, 'then') - 4, l0 + 176], [2.25, 3]);
  // south ferry: up to the north dock, then back down
  const tS = f < wd(scene, 1, 'then') - 4 ? lin(f, [l1 + 20, l1 + 62], [1, 1.8]) : lin(f, [wd(scene, 1, 'then') - 4, l1 + 150], [1.8, 3]);
  const fN = fracAt(NKEY, tN), fS = fracAt(SKEY, tS);
  const nFull = tN <= 2.25 ? BW * fN : BW;
  const nRet = tN > 2.25 ? BW * (1 - fN) : 0;
  const sFull = tS <= 1.8 ? BW * (1 - fS) : BW;
  const sRet = tS > 1.8 ? BW * fS : 0;
  // line 3: pieces line up
  const L3 = at(scene, 2);
  const slide = ease(f, wd(scene, 2, 'two'), 24);
  const y2 = R2 + (260 - R2) * slide, y3 = R3 + (350 - R3) * slide;
  const gather = ease(f, wd(scene, 2, 'return'), 26);
  const gx = BX + BW + (BX - (BX + BW)) * gather, px = BX + BW + (BX + 140 - (BX + BW)) * gather;
  const yg = y2 + (440 - y2) * gather, yp = y3 + (440 - y3) * gather;
  const r1 = 1 - ease(f, L3 + 2, 12);
  const full2 = wd(scene, 2, 'fill');
  return (
    <>
      <River {...FIG} tN={tN} tS={tS} trail star1={-10} star2={-10} />
      {/* row 1 carried over */}
      <Piece x={BX} y={R1} w={196} color={GRN} label="400" op={r1} />
      <Piece x={BX + 196} y={R1} w={364} color={VIO} op={r1} />
      {/* rows 2 and 3 */}
      <Piece x={BX} y={y2} w={nFull} color={GRN} p={ease(f, l0 + 4, 8)} />
      <Piece x={BX} y={y2} w={BW} color={GRN} p={nFull / BW} label="north → south" lo={ease(f, wd(scene, 0, 'all'), 8)} />
      <Piece x={gx} y={yg} w={140} color={GRN} p={nRet / 140 > 0 ? Math.min(1, nRet / 140) : 0} />
      <Label x={BX + BW + 154} y={R2 + 4} center={false} size={50} color={GRN} start={wd(scene, 0, 'three')} end={L3 + 10}>300 back</Label>
      <Piece x={BX} y={y3} w={BW} color={VIO} p={(sFull / BW) * ease(f, wd(scene, 1, 'south'), 8)} label="south → north" lo={ease(f, wd(scene, 1, 'all'), 8)} />
      <Piece x={px} y={yp} w={420} color={VIO} p={sRet > 0 ? Math.min(1, sRet / 420) : 0} />
      <Frame x={BX} y={440} start={full2} />
      <VBrace x={BX + BW + 36} y={260} h={250} start={wd(scene, 3, 'three')} />
      <Label x={BX + BW + 80} y={310} center={false} size={60} weight={900} color={GRN} start={wd(scene, 3, 'three')}>3 widths<br />together</Label>
    </>
  );
};

const Triple: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const BX2 = 1100;
  const w = (i: number, word: string, n = 0, off = 0) => wd(scene, i, word, n, off);
  const four = w(0, 'four');
  const flip = w(4, 'nine', 0, 2);
  const end = lineEnd(scene, 4);
  return (
    <>
      <ThreeBars x0={BX2} y0={260} gw={196} starts={[w(0, 'every', 0, -6), w(0, 'every', 0, 4), w(0, 'every', 0, 14)]} label="400" labelStarts={[four, four + 8, four + 16]} end={L3} />
      {/* L2 */}
      <EqSplit x={100} y={250} parts={[[T`3 \times`, w(1, 'three')], [T`400 =`, w(1, 'four')], [T`1200`, w(1, 'twelve')]]} lastColor="#16a34a" />
      {/* L3: the north ferry's trip */}
      <Win from={L3} to={INF}>
        <Piece x={1000} y={260} w={BW} color={GRN} p={ease(f, w(2, 'one'), 14)} label="width" lo={ease(f, w(2, 'width'), 8)} />
        <Piece x={1000 + BW} y={260} w={140} color={GRN} p={ease(f, w(2, 'plus'), 12)} label="300" lo={ease(f, w(2, 'three'), 8)} />
        <HBrace x={1000} y={346} w={BW + 140} start={w(2, 'plus')} up={false} />
        <Label x={1000 + (BW + 140) / 2} y={380} start={w(2, 'twelve')} size={64} weight={900} color={GRN}>1200</Label>
      </Win>
      <EqSplit x={100} y={360} parts={[[<Wd key="w">width</Wd>, w(2, 'width', 1)], [T`{} + 300 =`, w(2, 'plus', 1)], [T`1200`, w(2, 'twelve')]]} />
      {/* L4 */}
      <EqSplit x={100} y={470} parts={[[<Wd key="w">width</Wd>, L4 + 1], [T`= 1200`, L4 + 1], [T`{} - 300 =`, w(3, 'minus')]]} />
      <Slot x={820} y={460} start={w(3, 'so')} flip={flip} value="900" />
      <Confetti x={900} y={500} start={flip} seed={7} />
      <Win from={L5} to={INF}>
        <ChoiceRow x={720} y={700} greenAt={w(4, 'c')} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: test a choice ----------
const Cell: React.FC<{ x: number; y: number; color: string; stages: [string, number][]; w?: number; bad?: number }> = ({ x, y, color, stages, w = 330, bad = INF }) => {
  const f = useCurrentFrame();
  const cur = [...stages].reverse().find(([, s]) => f >= s);
  if (!cur) return null;
  const p = pop(f, cur[1]);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 84, borderRadius: 18, background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.08, p)})`, opacity: ease(f, stages[0][1], 6), boxShadow: bad < f ? `0 0 0 5px ${RED}` : 'none' }}>
      <Tex tex={cur[0]} size={58} color="#fff" />
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, n = 0, off = 0) => wd(scene, i, word, n, off);
  const L2 = at(scene, 1), L7 = at(scene, 6);
  const LX = 220, C1 = 460, C2 = 810, TG = 1180;
  const YA = 150, A1 = 240, A2 = 345, YB = 470, B1 = 560, B2 = 665;
  const g = (s: string) => s;
  return (
    <>
      <Label x={960} y={150} start={0} end={L2} size={72} weight={900}>Same time → same ratio</Label>
      <Win from={L2} to={L7}>
        {/* block A: test 900 */}
        <Label x={LX} y={YA} center={false} size={64} weight={900} start={w(1, 'nine')}>Test 900</Label>
        <Label x={LX} y={A1 + 12} center={false} size={50} start={w(1, 'first')}>1st pass</Label>
        <Cell x={C1} y={A1} color={GRN} stages={[[g('400'), w(1, 'four')]]} />
        <Cell x={C2} y={A1} color={VIO} stages={[[g('500'), w(1, 'five')]]} />
        <Label x={LX} y={A2 + 12} center={false} size={50} start={w(2, 'second')}>2nd pass</Label>
        <Cell x={C1} y={A2} color={GRN} stages={[[T`900 + 300`, w(2, 'nine')], [g('1200'), w(3, 'twelve')]]} />
        <Cell x={C2} y={A2} color={VIO} stages={[[T`900 + 600`, w(2, 'nine', 1)], [g('1500'), w(3, 'fifteen')]]} />
        <Chip x={TG} y={A1 + 4} start={w(3, 'four')} color={OK} soft size={50}>4 : 5</Chip>
        <Chip x={TG} y={A2 + 4} start={w(3, 'four', 0, 6)} color={OK} soft size={50}>4 : 5</Chip>
        <Chip x={TG + 210} y={A2 + 4} start={w(3, 'works')} color={OK} size={50}>✓ works</Chip>
        {/* block B: test 1200 */}
        <Label x={LX} y={YB} center={false} size={64} weight={900} start={w(4, 'twelve')}>Test 1200</Label>
        <Label x={LX} y={B1 + 12} center={false} size={50} start={w(4, 'first')}>1st pass</Label>
        <Cell x={C1} y={B1} color={GRN} stages={[[g('400'), w(4, 'four')]]} />
        <Cell x={C2} y={B1} color={VIO} stages={[[g('800'), w(4, 'eight')]]} />
        <Chip x={TG} y={B1 + 4} start={w(4, 'half')} color={OK} soft size={50}>half</Chip>
        <Label x={LX} y={B2 + 12} center={false} size={50} start={w(5, 'second')}>2nd pass</Label>
        <Cell x={C1} y={B2} color={GRN} stages={[[g('1500'), w(5, 'fifteen')]]} bad={w(5, 'not')} />
        <Cell x={C2} y={B2} color={VIO} stages={[[g('2100'), w(5, 'two')]]} bad={w(5, 'not')} />
        <Chip x={TG} y={B2 + 4} start={w(5, 'not')} color={RED} soft size={50}>✗ not half</Chip>
        <Chip x={LX + 330} y={YB - 4} start={w(5, 'not')} color={RED} size={50}>✗ fails</Chip>
      </Win>
      <Win from={L7} to={INF}>
        <Label x={960} y={250} start={w(6, 'few')} size={80} weight={900}>Few choices?</Label>
        <Label x={960} y={370} start={w(6, 'quick')} size={80} weight={900}>Quick to test?</Label>
        <Chip x={960} y={540} center start={w(6, 'test', 0)} color={GRN} size={80}>Test them!</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, n = 0, off = 0) => wd(scene, i, word, n, off);
  const A = (i: number) => at(scene, i);
  const reds = [w(4, 'six', 0, -2), w(0, 'seven', 0, -2), INF, w(3, 'twelve', 0, -2), w(6, 'fifteen', 0, -2)];
  const RX = 700;
  return (
    <>
      <ChoiceRow x={480} y={130} reds={reds} />
      {/* L1 and L2: the small figure */}
      <Win from={0} to={A(2)}>
        <River tx={-30} ty={200} sc={0.6} tN={null} tS={null} docks={false} star1={-10} star2={-10} b400={w(0, 'four')} b300={w(0, 'three')}
          rings={[[w(0, 'different'), 1], [w(0, 'different', 0, 4), 2]]} />
      </Win>
      <Win from={0} to={A(1)}>
        <EqSplit x={RX} y={330} size={76} parts={[[T`400 + {}`, w(0, 'four')], [T`300 =`, w(0, 'three')], [rc('700'), w(0, 'three', 0, 18)]]} />
        <Label x={RX} y={470} center={false} size={60} weight={900} color={RED} start={w(0, 'different')}>different docks!</Label>
      </Win>
      <Win from={A(1)} to={A(2)}>
        <EqSplit x={RX} y={330} parts={[[<Wd key="a">width</Wd>, w(1, 'width')], [T`= 700`, w(1, 'seven')]]} />
        <EqSplit x={RX} y={450} parts={[[T`1200 =`, w(1, 'twelve')], [T`700 + {}`, w(1, 'width', 1)], [T`500`, w(1, 'five')]]} />
      </Win>
      {/* L3 */}
      <Win from={A(2)} to={A(3)}>
        <MiniRiver x={380} y={320} h={440} star={2 / 7} at={w(2, 'second')} label="500 m" labelAt={w(2, 'five')} />
        <Label x={880} y={330} center={false} size={56} start={w(2, 'five')}>from the south dock</Label>
        <Label x={880} y={450} center={false} size={64} weight={900} color={RED} start={w(2, 'not')}>✗ 300 m</Label>
        <Strike x={950} y={487} w={190} start={w(2, 'three')} />
      </Win>
      {/* L4 */}
      <Win from={A(3)} to={A(4)}>
        <Label x={260} y={330} center={false} size={60} start={w(3, 'how')}>the north ferry's distance, not the width</Label>
        <EqSplit x={260} y={470} size={76} parts={[[T`1200`, w(3, 'twelve')], [T`{} - 300`, w(3, 'take')]]} />
      </Win>
      {/* L5 */}
      <Win from={A(4)} to={A(5)}>
        <Label x={260} y={330} center={false} size={56} start={w(4, 'what')}>what you'd get if you doubled the 300</Label>
        <EqSplit x={260} y={460} size={76} parts={[[T`2 \times`, w(4, 'doubled')], [T`300 =`, w(4, 'three')], [rc('600'), w(4, 'three', 0, 16)]]} />
      </Win>
      {/* L6 */}
      <Win from={A(5)} to={A(6)}>
        <EqSplit x={260} y={330} size={76} parts={[[T`1200 =`, w(5, 'twelve')], [T`2 \times 600`, w(5, 'two')]]} />
        <MiniRiver x={1500} y={330} h={420} star={0} at={w(5, 'land')} redText="north dock" red={w(5, 'north')} />
      </Win>
      {/* L7 */}
      <Win from={A(6)} to={INF}>
        <EqSplit x={260} y={330} size={76} parts={[[T`1200`, w(6, 'added')], [T`{}${rc("+")} 300 =`, w(6, 'three')], [rc('1500'), w(6, 'instead')]]} />
        <Label x={260} y={470} center={false} size={56} start={w(6, 'instead')}>added, not taken away</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const LAKE_BR = { b500: -10, b200: -10, bW: -10 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = scene.lines[1].from, l2 = scene.lines[2].from;
  const t = f < l2 ? lin(f, [l1 + 10, l1 + 100], [0, 1]) : lin(f, [l2 + 4, l2 + 150], [1, 3]);
  const s1 = l1 + 100, s2 = l2 + 150;
  return (
    <>
      <Label x={960} y={140} start={0} size={64} weight={900}>Two kayaks, opposite shores</Label>
      <Label x={960} y={225} start={wd(scene, 0, 'steady')} size={52} weight={800} color={VIO}>steady speeds, turning at once</Label>
      <Lake tG={t} tP={t} star1={s1} star2={s2} rings={[[s1, 1], [s2, 2]]}
        b500={wd(scene, 1, 'five')} b200={wd(scene, 2, 'two')} bW={wd(scene, 2, 'wide')} />
    </>
  );
};
void LAKE_BR;

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={140} w={1300} />
    <Lake tx={-150} ty={250} sc={0.78} tG={3} tP={3} star1={-10} star2={-10} b500={-10} b200={-10} names={false} />
    <Countdown scene={scene} seconds={5} x={1650} y={520} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, n = 0, off = 0) => wd(scene, i, word, n, off);
  const BX2 = 1100;
  const flip = w(3, 'thirteen', 0, 2);
  const end = lineEnd(scene, 3);
  const five = w(1, 'five');
  return (
    <>
      <ThreeBars x0={BX2} y0={260} gw={168} starts={[w(0, 'three', 0, -4), w(0, 'three', 0, 6), w(0, 'three', 0, 16)]} label="500" labelStarts={[five, five + 8, five + 16]} />
      <HBrace x={BX2} y={540} w={BW} start={w(0, 'three')} up={false} />
      <Label x={BX2 + BW / 2} y={575} size={60} weight={900} color={GRN} start={w(0, 'three')}>3 widths together</Label>
      <EqSplit x={100} y={250} parts={[[T`3 \times`, w(1, 'three')], [T`500 =`, w(1, 'five')], [T`1500`, w(1, 'fifteen')]]} lastColor="#16a34a" />
      <EqSplit x={100} y={360} parts={[[<Wd key="w">width</Wd>, w(2, 'width')], [T`{} + 200 =`, w(2, 'plus')], [T`1500`, w(2, 'fifteen')]]} />
      <EqSplit x={100} y={470} parts={[[<Wd key="w">width</Wd>, w(2, 'fifteen', 0, -2)], [T`= 1500 - 200 =`, w(2, 'minus')]]} />
      <Slot x={800} y={460} start={w(2, 'so')} flip={flip} value="1300" />
      <Confetti x={880} y={500} start={flip} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, n = 0, off = 0) => wd(scene, i, word, n, off);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L2 + 85}>
        <River tx={207} ty={210} sc={0.62} tN={1} tS={1} trail docks={false} star1={-10} />
        <River tx={1167} ty={210} sc={0.62} tN={3} tS={3} trail docks={false} star2={-10} />
        <Label x={480} y={170} start={w(0, 'first')} size={56} weight={900}>1st pass</Label>
        <Label x={1440} y={170} start={w(0, 'next')} size={56} weight={900}>2nd pass</Label>
        <Label x={480} y={715} start={w(0, 'one')} size={60} weight={900} color={GRN}>→ 1 width together</Label>
        <Label x={1440} y={715} start={w(0, 'three')} size={60} weight={900} color={VIO}>→ 3 widths together</Label>
      </Win>
      <Win from={L2 + 85} to={L3 + 400}>
        <Label x={960} y={290} start={w(1, 'triple', 0)} size={76} weight={900} color={GRN} w={1500}>Triple the first share,</Label>
        <Label x={960} y={410} start={w(1, 'then')} size={76} weight={900} color={VIO} w={1500}>then take away the part that came back</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy sailing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-first': First,
  'sol1-second': Second,
  'sol1-triple': Triple,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale river, both ferries, the two pass marks and a big "?". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Dock to', <span key="u" style={{ color: RED }}>Dock?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 660, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: -140, top: -75, width: 1920, height: 1080 }}>
        <River tx={0} ty={0} sc={0.9} tN={0} tS={0} docks={false} star1={-10} star2={-10} b400={-10} b300={-10} bW={-10} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void fadeUp;
