import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-28-26931-up-then-down';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const VIO = C.violet;
const RED = C.red;
const OK = C.green;
const BLU = C.blue;
const AMB = C.amber;
const INK = '#333333';
const F = (f: number, a: number, d = 12) => ease(f, a, d);
const vis = (f: number, s: number, e?: number, fi = 12, fo = 10) => F(f, s, fi) * (e === undefined ? 1 : 1 - F(f, e, fo));
const pulse = (f: number, s: number, d = 28) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
const S = String.raw;

type Words = Record<string, [string, number][]>;
const WS = (sc: Scene, i: number): [string, number][] => (WORDS as unknown as Words)[`${sc.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Frame of a spoken phrase in line i (words.json); throws when the phrase is not in the line. */
const wf = (sc: Scene, i: number, phrase: string, off = 0) => {
  const ws = WS(sc, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) return sc.lines[i].from + ws[k][1] + off;
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${sc.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (sc: Scene, i: number) => {
  const ws = WS(sc, i);
  return Math.min(sc.lines[i].from + sc.lines[i].frames - 4, sc.lines[i].from + ws[ws.length - 1][1] + 14);
};
const BIG = 1e9;

// ---------------------------------------------------------------- basic text pieces
const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; box?: boolean; edge?: string; align?: 'left' | 'center' | 'right'; children: React.ReactNode }> = ({ x, y, start, end, size = 46, color = INK, weight = 800, w = 880, box, edge, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', fontSize: size, fontWeight: weight, color, lineHeight: 1.25, textAlign: align, opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, ...(box && { background: '#fff', borderRadius: 24, padding: '14px 28px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', border: edge ? `5px solid ${edge}` : undefined }) }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; box?: boolean; edge?: string; rise?: boolean }> = ({ x, y, start, end, tex, size = 56, color = INK, box, edge, rise = true }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${rise ? (1 - F(f, start, 14)) * 24 : 0}px)`, ...(box && { background: '#fff', borderRadius: 22, padding: '6px 26px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', border: edge ? `6px solid ${edge}` : undefined }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** An equation that grows as it is said: each stage is the whole row so far, from the frame its last part is spoken. */
const Eqs: React.FC<{ x: number; y: number; stages: [string, number][]; end?: number; size?: number; color?: string; box?: boolean; edge?: string }> = ({ x, y, stages, end, size = 56, color = INK, box, edge }) => (
  <>
    {stages.map(([tex, st], i) => {
      const last = i === stages.length - 1;
      return <Eq key={i} x={x} y={y} start={st} end={last ? end : stages[i + 1][1]} tex={tex} size={size} color={color} box={box && last} edge={edge} rise={i === 0} />;
    })}
  </>
);

const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: 600 }}>
      {children}
    </span>
  );
};

// ---------------------------------------------------------------- the digit mountain
const XS5 = [180, 340, 500, 660, 820];
const XS4 = [260, 420, 580, 740];
const yOf = (d: number) => 770 - 52 * d;
const TILE = 110;

type TileOv = { stroke?: string; fill?: string; text?: string; glow?: number };
type MtnProps = {
  digits: number[];
  xs?: number[];
  t0?: number; // frame where the first tile appears
  step?: number; // frames between tiles
  sidesAt?: number; // frame where left / right tints turn on
  ov?: (i: number, f: number) => TileOv | undefined;
  flagAt?: number;
  label?: { text: string; at: number; x?: number; y?: number };
  swap?: (f: number) => number; // 0..1: tiles 0 and 1 trade places
  op?: (f: number) => number;
  ground?: boolean;
  valley?: boolean; // the lowest digit is the bottom: no flag
};

const Mtn: React.FC<MtnProps> = ({ digits, xs = XS5, t0 = -100, step = 6, sidesAt, ov, flagAt, label, swap, op, ground = true, valley }) => {
  const f = useCurrentFrame();
  const o = op ? op(f) : 1;
  if (o <= 0) return null;
  const sIdx = digits.indexOf(valley ? Math.min(...digits) : Math.max(...digits));
  const sw = swap ? swap(f) : 0;
  const pos = (i: number): [number, number] => {
    let x = xs[i];
    if (sw > 0 && i < 2) x = xs[i] + (xs[1 - i] - xs[i]) * sw;
    return [x, yOf(digits[i])];
  };
  const sideT = sidesAt === undefined ? 0 : F(f, sidesAt, 14);
  const fl = flagAt ?? t0 + sIdx * step;
  const [sx, sy] = pos(sIdx);
  return (
    <g opacity={o}>
      {ground && <line x1={80} y1={840} x2={920} y2={840} stroke={C.line} strokeWidth={8} strokeLinecap="round" />}
      {digits.slice(0, -1).map((_, i) => {
        const a = pos(i);
        const b = pos(i + 1);
        const p = F(f, t0 + (i + 1) * step - 2, 8);
        if (p <= 0) return null;
        return <line key={i} x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={GRN} strokeWidth={8} strokeLinecap="round" />;
      })}
      {digits.map((d, i) => {
        const [cx, cy] = pos(i);
        const s = pop(f, t0 + i * step);
        if (s <= 0.01) return null;
        const summit = i === sIdx;
        const left = i < sIdx;
        const o2 = ov?.(i, f);
        const tint = left ? C.violetSoft : 'rgba(12,194,129,0.20)';
        const edge = left ? VIO : GRN;
        const glow = o2?.glow ?? 0;
        return (
          <g key={i} transform={`translate(${cx} ${cy}) scale(${s * (1 + glow * 0.08)})`}>
            {glow > 0 && <rect x={-TILE / 2 - 10} y={-TILE / 2 - 10} width={TILE + 20} height={TILE + 20} rx={26} fill="none" stroke={o2?.stroke ?? AMB} strokeWidth={10} opacity={glow * 0.6} />}
            <rect x={-TILE / 2} y={-TILE / 2} width={TILE} height={TILE} rx={18} fill="#fff" />
            <rect x={-TILE / 2} y={-TILE / 2} width={TILE} height={TILE} rx={18} fill={summit ? GRN : o2?.fill ?? '#fff'} stroke={o2?.stroke ?? (summit ? '#0a9e68' : INK)} strokeWidth={4} />
            {!summit && sideT > 0 && !o2?.fill && <rect x={-TILE / 2} y={-TILE / 2} width={TILE} height={TILE} rx={18} fill={tint} stroke={edge} strokeWidth={6} opacity={sideT} />}
            <text x={0} y={4} fontSize={76} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={summit ? '#fff' : o2?.text ?? INK}>{d}</text>
          </g>
        );
      })}
      {!valley && F(f, fl, 10) > 0 && (
        <g opacity={F(f, fl, 10)}>
          <line x1={sx} y1={sy - 55} x2={sx} y2={sy - 115} stroke={INK} strokeWidth={5} strokeLinecap="round" />
          <polygon points={`${sx},${sy - 115} ${sx + 58},${sy - 92} ${sx},${sy - 69}`} fill={AMB} />
        </g>
      )}
      {label && F(f, label.at, 12) > 0 && (
        <text x={label.x ?? sx} y={label.y ?? 150} fontSize={72} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={INK} opacity={F(f, label.at, 12)}>{label.text}</text>
      )}
    </g>
  );
};

/** Arrow along a path piece: a small triangle head at the end of the segment a -> b, shifted sideways by `off`. */
const Arrow: React.FC<{ a: [number, number]; b: [number, number]; off?: number; color: string; start: number }> = ({ a, b, off = 0, color, start }) => {
  const f = useCurrentFrame();
  const p = F(f, start, 12);
  if (p <= 0) return null;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  const ux = dx / L;
  const uy = dy / L;
  const nx = uy;
  const ny = -ux;
  const sgn = off >= 0 ? 1 : -1;
  const ox = nx * Math.abs(off) * sgn * (ny < 0 || true ? 1 : 1);
  const oy = ny * Math.abs(off) * sgn;
  const m: [number, number] = [(a[0] + b[0]) / 2 + ox, (a[1] + b[1]) / 2 + oy];
  const h = 34;
  const ang = Math.atan2(dy, dx) * (180 / Math.PI);
  return (
    <g opacity={p} transform={`translate(${m[0]} ${m[1]}) rotate(${ang})`}>
      <line x1={-38} y1={0} x2={10} y2={0} stroke={color} strokeWidth={12} strokeLinecap="round" />
      <polygon points={`${h - 4},0 ${2},${-h * 0.62} ${2},${h * 0.62}`} fill={color} />
    </g>
  );
};

/** Small mountain of dots, heights in 0..1, drawn in a w x h box at (x, y). */
const MiniMtn: React.FC<{ x: number; y: number; w: number; h: number; hs: number[]; start: number; cross?: number; color?: string }> = ({ x, y, w, h, hs, start, cross, color = GRN }) => {
  const f = useCurrentFrame();
  const o = vis(f, start);
  if (o <= 0) return null;
  const pts = hs.map((v, i) => [x + (i + 0.5) * (w / hs.length), y + h - v * h] as [number, number]);
  const xo = cross === undefined ? 0 : F(f, cross, 10);
  return (
    <g opacity={o}>
      <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round" />
      {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={10} fill={color} />)}
      {xo > 0 && (
        <g opacity={xo} stroke={RED} strokeWidth={12} strokeLinecap="round">
          <line x1={x + w / 2 - 45} y1={y + h / 2 - 45} x2={x + w / 2 + 45} y2={y + h / 2 + 45} />
          <line x1={x + w / 2 + 45} y1={y + h / 2 - 45} x2={x + w / 2 - 45} y2={y + h / 2 + 45} />
        </g>
      )}
    </g>
  );
};

const BigX: React.FC<{ x: number; y: number; r?: number; start: number; end?: number }> = ({ x, y, r = 40, start, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 8, 8);
  if (o <= 0) return null;
  return (
    <g opacity={o} stroke={RED} strokeWidth={14} strokeLinecap="round">
      <line x1={x - r} y1={y - r} x2={x + r} y2={y + r} />
      <line x1={x + r} y1={y - r} x2={x - r} y2={y + r} />
    </g>
  );
};

// ---------------------------------------------------------------- split board
type Side = 'row' | 'L' | 'R';
type Cfg = { at: number; sides: Side[] };
type ChipSpec = { labels: { at: number; text: string; red?: boolean }[] };
const ROWX = [200, 380, 620, 800];
const ROWY = 780;
const TRAY: Record<'L' | 'R', { x0: number; x1: number; cx: number; color: string; soft: string; name: string }> = {
  L: { x0: 60, x1: 460, cx: 260, color: VIO, soft: C.violetSoft, name: 'LEFT: goes up' },
  R: { x0: 540, x1: 940, cx: 740, color: GRN, soft: C.primarySoft, name: 'RIGHT: goes down' },
};
const rowY = (flip?: boolean) => (flip ? 260 : ROWY);
const labelAt = (c: ChipSpec, f: number) => [...c.labels].reverse().find((l) => l.at <= f) ?? c.labels[0];

const chipTargets = (chips: ChipSpec[], sides: Side[], f: number, flip?: boolean): [number, number][] => {
  const out: [number, number][] = [];
  const val = (i: number) => Number(labelAt(chips[i], f).text);
  (['L', 'R'] as const).forEach((sd) => {
    const idx = chips.map((_, i) => i).filter((i) => sides[i] === sd);
    idx.sort((a, b) => ((sd === 'L') !== !!flip ? val(a) - val(b) : val(b) - val(a)));
    idx.forEach((i, k) => {
      out[i] = [TRAY[sd].cx + (k - (idx.length - 1) / 2) * 95, flip ? 485 : 560];
    });
  });
  chips.forEach((_, i) => {
    if (sides[i] === 'row') out[i] = [ROWX[i] ?? 200, rowY(flip)];
  });
  return out;
};

const Padlock: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -13 -4 V -16 a 13 13 0 0 1 26 0 V -4" fill="none" stroke={INK} strokeWidth={6} />
    <rect x={-20} y={-6} width={40} height={32} rx={7} fill={AMB} stroke={INK} strokeWidth={4} />
  </g>
);

/** Summit tile, LEFT / RIGHT trays, and chips that hop between the starting row and the trays. */
const Board: React.FC<{
  start: number;
  top: string;
  chips: ChipSpec[];
  cfgs: Cfg[];
  toggles?: [number, number?]; // [from, to]
  lock?: { i: number; at: number };
  emptyX?: { tray: 'L' | 'R'; at: number; end?: number };
  glowSummit?: number;
  trayLabels?: boolean;
  op?: (f: number) => number;
  flip?: boolean; // upside-down board for the valley: summit tile at the bottom, trays above it
}> = ({ start, top, chips, cfgs, toggles, lock, emptyX, glowSummit = 0, trayLabels = true, op, flip }) => {
  const f = useCurrentFrame();
  const o = (op ? op(f) : 1) * F(f, start, 14);
  if (o <= 0) return null;
  const cur = [...cfgs].reverse().find((c) => c.at <= f) ?? cfgs[0];
  const ci = cfgs.indexOf(cur);
  const prev = cfgs[ci - 1] ?? cur;
  const tgt = chipTargets(chips, cur.sides, f, flip);
  const old = chipTargets(chips, prev.sides, f, flip);
  const t = F(f, cur.at, 10);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {(['L', 'R'] as const).map((sd) => {
        const T = TRAY[sd];
        const name = flip ? (sd === 'L' ? 'LEFT: goes down' : 'RIGHT: goes up') : T.name;
        return (
          <div key={sd}>
            <div style={{ position: 'absolute', left: T.x0, top: flip ? 400 : 470, width: T.x1 - T.x0, height: 170, borderRadius: 26, background: T.soft, border: `5px solid ${T.color}`, boxSizing: 'border-box' }} />
            {trayLabels && <div style={{ position: 'absolute', left: T.x0 - 20, top: flip ? 585 : 408, width: T.x1 - T.x0 + 40, textAlign: 'center', fontSize: 48, fontWeight: 900, color: T.color, whiteSpace: 'nowrap' }}>{name}</div>}
          </div>
        );
      })}
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <g transform={`translate(500 ${flip ? 725 : 300}) scale(${1 + glowSummit * 0.1})`}>
          {glowSummit > 0 && <rect x={-65} y={-65} width={130} height={130} rx={28} fill="none" stroke={AMB} strokeWidth={10} opacity={glowSummit * 0.7} />}
          <rect x={-55} y={-55} width={110} height={110} rx={18} fill={GRN} stroke="#0a9e68" strokeWidth={4} />
          <text x={0} y={4} fontSize={76} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill="#fff">{top}</text>
        </g>
        {!flip && <line x1={500} y1={245} x2={500} y2={190} stroke={INK} strokeWidth={5} strokeLinecap="round" />}
        {!flip && <polygon points="500,190 556,211 500,232" fill={AMB} />}
      </svg>
      {chips.map((c, i) => {
        const lab = labelAt(c, f);
        const a = old[i];
        const b = tgt[i];
        const x = a[0] + (b[0] - a[0]) * t;
        const y = a[1] + (b[1] - a[1]) * t - Math.sin(Math.PI * t) * (a[0] === b[0] && a[1] === b[1] ? 0 : 70);
        const side = cur.sides[i];
        const edge = lab.red ? RED : side === 'L' ? VIO : side === 'R' ? GRN : '#9aa1b0';
        const flash = lab.at > -50 ? pulse(f, lab.at, 14) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x - 45, top: y - 45, width: 90, height: 90, borderRadius: 18, background: '#fff', border: `6px solid ${edge}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: lab.red ? RED : INK, transform: `scale(${1 + flash * 0.25})`, boxShadow: lab.red ? '0 0 0 6px rgba(239,67,67,0.18)' : undefined }}>
            {lab.text}
          </div>
        );
      })}
      {toggles && (
        <>
          {chips.map((c, i) => {
            const sd = cur.sides[i];
            const p = vis(f, toggles[0], toggles[1]);
            if (sd !== 'row' || p <= 0) return null;
            return (
              <div key={i} style={{ position: 'absolute', left: (ROWX[i] ?? 200) - 60, top: flip ? 315 : 655, width: 120, opacity: p, display: 'flex', borderRadius: 999, overflow: 'hidden', fontSize: 48, fontWeight: 900, color: '#fff' }}>
                <div style={{ flex: 1, textAlign: 'center', background: VIO, padding: '2px 0' }}>L</div>
                <div style={{ flex: 1, textAlign: 'center', background: GRN, padding: '2px 0' }}>R</div>
              </div>
            );
          })}
        </>
      )}
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        {lock && F(f, lock.at, 8) > 0 && (() => {
          const p = tgt[lock.i];
          return <g opacity={F(f, lock.at + 8, 8)}><Padlock x={p[0] + 38} y={p[1] - 52} /></g>;
        })()}
        {emptyX && <BigX x={TRAY[emptyX.tray].cx} y={flip ? 485 : 555} r={55} start={emptyX.at} end={emptyX.end} />}
      </svg>
    </div>
  );
};

// ---------------------------------------------------------------- number strips (digits to choose from)
const Strip: React.FC<{ x: number; y: number; digits: number[]; lit: number[]; litAt: number; start: number; end?: number; leftOutAt?: number; red0?: boolean; size?: number }> = ({ x, y, digits, lit, litAt, start, end, leftOutAt, red0, size = 76 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  const g = F(f, litAt, 14);
  const lo = leftOutAt === undefined ? 0 : F(f, leftOutAt, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 8, opacity: o }}>
      {digits.map((d) => {
        const on = lit.includes(d);
        const red = red0 && d === 0;
        return (
          <div key={d} style={{ position: 'relative', width: size, height: size, borderRadius: 16, boxSizing: 'border-box', border: `5px solid ${red ? RED : on ? GRN : '#c3c8d4'}`, background: on ? `rgba(12,194,129,${0.1 + 0.2 * g})` : '#fff', opacity: !on ? 1 - lo * 0.55 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: red ? RED : on ? INK : C.muted, transform: `scale(${on ? 1 + 0.06 * g : 1})` }}>
            {d}
            {!on && lo > 0 && (
              <svg width={size} height={size} style={{ position: 'absolute', left: -5, top: -5, opacity: lo }}>
                <line x1={14} y1={14} x2={size - 14} y2={size - 14} stroke={C.muted} strokeWidth={7} strokeLinecap="round" />
                <line x1={size - 14} y1={14} x2={14} y2={size - 14} stroke={C.muted} strokeWidth={7} strokeLinecap="round" />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};

const ZeroChip: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end, size = 76 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: 16, boxSizing: 'border-box', border: `5px solid ${RED}`, background: '#fff', opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: RED }}>0</div>;
};

// ---------------------------------------------------------------- question card + choices
const CHOICES = ['1764', '2016', '2520', '2646', '3528'];
const Chs: React.FC<{ x: number; y: number; start: number; hi?: number[]; out?: number; check?: number; size?: number; wrap?: boolean; w?: number; gap?: number }> = ({ x, y, start, hi = [], out, check, size = 48, wrap, w = 720, gap = 14 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, out);
  if (o <= 0) return null;
  const ck = check === undefined ? 0 : F(f, check, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...(wrap && { flexWrap: 'wrap', width: w, rowGap: 18 }), opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)` }}>
      {CHOICES.map((c, i) => {
        const g = hi.length ? pulse(f, hi[i] ?? BIG, 30) : 0;
        const win = i === 3 ? ck : 0;
        return (
          <div key={i} style={{ position: 'relative', background: win > 0 ? 'rgba(33,196,93,0.18)' : '#fff', border: `5px solid ${win > 0 ? OK : g > 0 ? GRN : 'transparent'}`, borderRadius: 18, padding: '8px 14px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: ck > 0 && i !== 3 ? 1 - ck * 0.55 : 1, transform: `scale(${1 + g * 0.08 + win * 0.06})` }}>
            <span style={{ color: C.muted, fontSize: Math.round(size * 0.7), marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
            {win > 0 && (
              <svg width={54} height={54} viewBox="0 0 54 54" style={{ position: 'absolute', right: -16, top: -26, opacity: win }}>
                <circle cx={27} cy={27} r={27} fill={OK} />
                <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ start?: number; marks?: number[]; out?: number }> = ({ start = 0, marks = [], out }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, out, 14, 18);
  if (o <= 0) return null;
  const M = (i: number, children: React.ReactNode) => <Hl on={marks[i] ?? BIG}>{children}</Hl>;
  return (
    <div style={{ position: 'absolute', left: 960, top: 100, width: 920, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '20px 32px', fontSize: 48, fontWeight: 600, lineHeight: 1.42, boxShadow: '0 6px 24px rgba(30,40,80,0.09)', opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)` }}>
      How many 5-digit numbers have {M(0, <>five different digits</>)} that {M(1, <>strictly increase up to the largest digit and then strictly decrease,</>)} with {M(2, <>the largest digit in the second, third or fourth place,</>)} like {M(3, <>26931</>)}?
    </div>
  );
};

const ShortQ: React.FC<{ start: number; end?: number; children: React.ReactNode }> = ({ start, end, children }) => (
  <Tx x={1000} y={110} start={start} end={end} size={48} w={880} weight={700} box>{children}</Tx>
);

// ---------------------------------------------------------------- scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const trail: [number, number][] = [[90, 800], [180, 666], [340, 458], [500, 302], [660, 614], [820, 718], [910, 810]];
  const lens = trail.slice(1).map((p, i) => Math.hypot(p[0] - trail[i][0], p[1] - trail[i][1]));
  const total = lens.reduce((a, b) => a + b, 0);
  const walk = F(f, 6, L(0, 0.55) - 6);
  let d = walk * total;
  let hx = trail[0][0];
  let hy = trail[0][1];
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i]) {
      hx = trail[i][0] + (trail[i + 1][0] - trail[i][0]) * (d / lens[i]);
      hy = trail[i][1] + (trail[i + 1][1] - trail[i][1]) * (d / lens[i]);
      break;
    }
    d -= lens[i];
    hx = trail[i + 1][0];
    hy = trail[i + 1][1];
  }
  const sil = 1 - F(f, L(0, 0.6), 20);
  const flagIn = F(f, 6 + (lens[0] + lens[1] + lens[2]) / total * (L(0, 0.55) - 6), 10);
  return (
    <Stage>
      <g opacity={sil}>
        <polygon points="40,840 220,640 340,430 500,270 660,580 820,700 940,840" fill="rgba(12,194,129,0.14)" />
        <polyline points={trail.map((p) => p.join(',')).join(' ')} fill="none" stroke={GRN} strokeWidth={8} strokeDasharray="4 18" strokeLinecap="round" />
        <g opacity={flagIn}>
          <line x1={500} y1={302} x2={500} y2={202} stroke={INK} strokeWidth={5} strokeLinecap="round" />
          <polygon points="500,202 566,227 500,252" fill={AMB} />
        </g>
        <g transform={`translate(${hx} ${hy - 26 + Math.sin(f * 0.9) * 3})`}>
          <circle cx={0} cy={-22} r={14} fill={INK} />
          <rect x={-11} y={-8} width={22} height={40} rx={10} fill={VIO} />
        </g>
      </g>
      <line x1={80} y1={840} x2={920} y2={840} stroke={C.line} strokeWidth={8} strokeLinecap="round" opacity={1} />
      <Mtn digits={[2, 6, 9, 3, 1]} t0={L(0, 0.6)} step={5} label={{ text: '26931', at: L(0, 0.85) }} ground={false} />
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const A5 = (a: number, b: number): [number, number] => [XS5[a], yOf([2, 6, 9, 3, 1][a])];
  const pts = [0, 1, 2, 3, 4].map((i) => A5(i, 0)) as [number, number][];
  return (
    <>
      <Stage>
        <Mtn digits={[2, 6, 9, 3, 1]} label={{ text: '26931', at: -50 }} ov={(i, ff) => (i === 2 ? { glow: pulse(ff, L(4, 0.5), 30) } : undefined)} />
        {[0, 1].map((i) => <Arrow key={i} a={pts[i]} b={pts[i + 1]} off={-62} color={GRN} start={L(2, 0.1 + i * 0.12)} />)}
        {[2, 3].map((i) => <Arrow key={i} a={pts[i]} b={pts[i + 1]} off={62} color={BLU} start={L(2, 0.55 + (i - 2) * 0.12)} />)}
        {F(f, L(3, 0.3), 14) > 0 && <rect x={255} y={185} width={490} height={655} rx={30} fill="rgba(245,159,10,0.16)" stroke={AMB} strokeWidth={5} strokeDasharray="14 12" opacity={F(f, L(3, 0.3), 14) * (1 - F(f, L(4, 0.0), 10))} />}
        {F(f, L(4, 0.8), 10) > 0 && <text x={740} y={180} fontSize={110} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={RED} opacity={F(f, L(4, 0.8), 10)}>?</text>}
      </Stage>
      <QCard start={0} marks={[L(1, 0.4), L(2, 0.05), L(3, 0.0), L(4, 0.0)]} />
      <Chs wrap size={48} x={960} y={610} start={0} hi={[L(5, 0.12), L(5, 0.6), L(6, 0.1), L(6, 0.6), L(7, 0.12)]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const band = F(f, L(0, 0.5), 14);
  return (
    <>
      <Stage>
        {band > 0 && <rect x={255} y={185} width={490} height={655} rx={30} fill="rgba(245,159,10,0.16)" stroke={AMB} strokeWidth={5} strokeDasharray="14 12" opacity={band} />}
        <Mtn digits={[2, 6, 9, 3, 1]} label={{ text: '26931', at: -50 }} ov={(i, ff) => (i === 2 ? { glow: pulse(ff, L(0, 0.15), 40) } : undefined)} />
      </Stage>
      <QCard start={-50} marks={[-50, -50, -50, -50]} />
      <Chs wrap size={48} x={960} y={610} start={-50} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Mtn digits={[2, 6, 9, 3, 1]} label={{ text: '26931', at: -50 }} />
      <text x={740} y={180} fontSize={110} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={RED}>?</text>
    </Stage>
    <ShortQ start={-30}>5 different digits, up to the largest, then down, like 26931. How many 5-digit numbers?</ShortQ>
    <Chs wrap gap={10} w={980} x={905} y={720} start={-30} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.75)', transformOrigin: '1430px 330px' }}>
      <Countdown scene={scene} seconds={5} x={1430} y={590} tick={TICK} />
    </div>
  </>
);

const Key: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const p13: [number, number] = [XS5[0], yOf(2)];
  const p3: [number, number] = [XS5[1], yOf(6)];
  const p6: [number, number] = [XS5[3], yOf(3)];
  const p0: [number, number] = [XS5[4], yOf(1)];
  const arrP = F(f, L(2, 0.35), 14) * (1 - F(f, L(4, 0.0), 10));
  const arrG = F(f, L(3, 0.35), 14) * (1 - F(f, L(4, 0.0), 10));
  const swapT = (ff: number) => {
    const a = ease(ff, L(4, 0.15), 10) * (1 - ease(ff, L(4, 0.5), 10));
    return a;
  };
  return (
    <>
      <Stage>
        <Mtn digits={[2, 6, 9, 3, 1]} label={{ text: '26931', at: -50 }} sidesAt={L(1, 0.2)} swap={swapT} ov={(i, ff) => (i === 2 ? { glow: pulse(ff, L(1, 0.05), 36) } : undefined)} />
        {arrP > 0 && <path d={`M ${p13[0] + 30} ${p13[1] - 62} Q ${p13[0] + 40} ${p3[1] - 96} ${p3[0] - 24} ${p3[1] - 82}`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" opacity={arrP} markerEnd="url(#aV)" />}
        {arrG > 0 && <path d={`M ${p6[0] + 30} ${p6[1] - 62} Q ${p0[0] - 10} ${p6[1] - 70} ${p0[0] + 4} ${p0[1] - 76}`} fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round" opacity={arrG} markerEnd="url(#aG)" />}
        <defs>
          <marker id="aV" markerWidth="5" markerHeight="5" refX="3.5" refY="2.5" orient="auto"><polygon points="0,0 5,2.5 0,5" fill={VIO} /></marker>
          <marker id="aG" markerWidth="5" markerHeight="5" refX="3.5" refY="2.5" orient="auto"><polygon points="0,0 5,2.5 0,5" fill={GRN} /></marker>
        </defs>
        <BigX x={260} y={562} r={60} start={L(4, 0.25)} end={L(4, 0.5)} />
      </Stage>
      <Eq x={1000} y={120} start={L(0, 0.55)} end={L(4, 0.0)} tex={S`\text{digit set: }\{1,2,3,6,9\}`} size={56} box />
      <Eq x={1000} y={250} start={L(1, 0.2)} end={L(4, 0.0)} tex={S`\text{top: } 9`} />
      <Eq x={1000} y={340} start={L(1, 0.5)} end={L(4, 0.0)} tex={S`\text{left: }\{2,6\}`} color={VIO} />
      <Eq x={1000} y={430} start={L(1, 0.8)} end={L(4, 0.0)} tex={S`\text{right: }\{3,1\}`} color={C.primary} />
      <Eq x={1000} y={560} start={L(2, 0.3)} end={L(4, 0.0)} tex={S`2 < 6`} color={VIO} box edge={VIO} />
      <Eq x={1000} y={680} start={L(3, 0.3)} end={L(4, 0.0)} tex={S`3 > 1`} color={C.primary} box edge={GRN} />
      <Eq x={1000} y={230} start={L(4, 0.1)} tex={S`\text{set} + \text{who goes left}`} size={60} />
      <Eq x={1000} y={340} start={L(4, 0.45)} tex={S`\Rightarrow\ \text{one number}`} size={64} box edge={GRN} />
      <Tx x={1000} y={520} start={L(4, 0.6)} size={48} color={C.muted}>The sides must go up on the left and down on the right, so nothing else is left to choose.</Tx>
    </>
  );
};

const SplitS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const chips: ChipSpec[] = ['1', '2', '3', '6'].map((t) => ({ labels: [{ at: -50, text: t }] }));
  return (
    <>
      <Board
        start={-20}
        top="9"
        chips={chips}
        glowSummit={pulse(f, L(0, 0.1), 40)}
        toggles={[L(1, 0.15), L(1, 0.55)]}
        cfgs={[
          { at: -50, sides: ['row', 'row', 'row', 'row'] },
          { at: L(1, 0.55), sides: ['L', 'L', 'R', 'R'] },
          { at: L(2, 0.25), sides: ['L', 'L', 'L', 'L'] },
          { at: L(2, 0.62), sides: ['R', 'R', 'R', 'R'] },
          { at: L(3, 0.05), sides: ['L', 'R', 'L', 'R'] },
        ]}
        emptyX={undefined}
      />
      <Stage>
        <BigX x={TRAY.R.cx} y={555} r={55} start={L(2, 0.28)} end={L(2, 0.6)} />
        <BigX x={TRAY.L.cx} y={555} r={55} start={L(2, 0.66)} end={L(3, 0.0)} />
      </Stage>
      <Tx x={30} y={262} start={L(0, 0.25)} size={48} w={400} align="right" color={GRN}>always the largest</Tx>
      <Eqs x={1000} y={130} stages={[[S`2 \times 2 \times 2 \times 2`, wf(scene, 1, 'two to the fourth')], [S`2 \times 2 \times 2 \times 2 = 16`, wf(scene, 1, 'sixteen ways')]]} />
      <Tx x={1000} y={235} start={L(1, 0.7)} size={48} color={C.muted}>each digit: left or right</Tx>
      <Stage>
        <MiniMtn x={1020} y={340} w={270} h={150} hs={[0.2, 0.4, 0.6, 0.8, 1]} start={L(2, 0.28)} cross={L(2, 0.4)} color={VIO} />
        <MiniMtn x={1470} y={340} w={270} h={150} hs={[1, 0.8, 0.6, 0.4, 0.2]} start={L(2, 0.62)} cross={L(2, 0.72)} color={GRN} />
      </Stage>
      <Tx x={1000} y={520} start={L(2, 0.28)} size={48} w={330} align="center" color={VIO}>summit last</Tx>
      <Tx x={1450} y={520} start={L(2, 0.62)} size={48} w={330} align="center" color={GRN}>summit first</Tx>
      <Eqs x={1000} y={640} stages={[[S`16 - 2`, wf(scene, 3, 'take away')], [S`16 - 2 = 14`, wf(scene, 3, 'fourteen ways')]]} size={64} box edge={VIO} />
    </>
  );
};

const CaseCard: React.FC<{ x: number; y: number; start: number; end?: number; on: (f: number) => number; children: React.ReactNode; color: string }> = ({ x, y, start, end, on, children, color }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  const a = on(f);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o * (0.45 + 0.55 * a), background: '#fff', border: `5px solid ${a > 0.5 ? color : C.line}`, borderRadius: 999, padding: '6px 26px', fontSize: 48, fontWeight: 900, color: a > 0.5 ? color : C.muted, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

const Zero: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const chips: ChipSpec[] = [
    { labels: [{ at: -50, text: '1' }] },
    { labels: [{ at: -50, text: '2' }] },
    { labels: [{ at: -50, text: '3' }, { at: L(0, 0.3), text: '0', red: true }] },
    { labels: [{ at: -50, text: '6' }] },
  ];
  const warn = vis(f, L(0, 0.35), L(1, 0.0));
  return (
    <>
      <Board
        start={-20}
        top="9"
        chips={chips}
        cfgs={[
          { at: -50, sides: ['row', 'row', 'row', 'row'] },
          { at: L(1, 0.35), sides: ['L', 'R', 'L', 'R'] },
        ]}
        op={(ff) => 1 - 0.65 * F(ff, L(2, 0.05), 12)}
      />
      {warn > 0 && (
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: warn }}>
          <g transform="translate(710 780) scale(0.8)">
            <polygon points="0,-44 46,36 -46,36" fill={AMB} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <text x={0} y={14} fontSize={48} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={INK}>!</text>
          </g>
        </svg>
      )}
      {/* L2: the leading-zero number */}
      <Tx x={1000} y={130} start={L(1, 0.5)} end={L(2, 0.0)} size={48} color={C.muted}>zero goes left, so it sorts first:</Tx>
      <Eq x={1000} y={200} start={L(1, 0.55)} end={L(2, 0.0)} tex={S`\textcolor{#ef4343}{0}\,1\,9\,6\,2`} size={90} />
      <Tx x={1000} y={330} start={L(1, 0.7)} end={L(2, 0.0)} size={48} color={RED}>can't start with 0!</Tx>
      <Stage>
        <BigX x={1700} y={250} r={50} start={L(1, 0.7)} end={L(2, 0.0)} />
      </Stage>
      {/* case cards */}
      <CaseCard x={1000} y={110} start={L(2, 0.05)} on={() => 1} color={GRN}>Case 1: no 0</CaseCard>
      <CaseCard x={1400} y={110} start={L(2, 0.15)} on={() => 0} color={RED}>Case 2: 0 is in</CaseCard>
      <Eq x={1000} y={210} start={L(2, 0.4)} end={L(4, 0.1)} tex={S`\dbinom{9}{5}`} size={56} />
      <Strip x={1000} y={388} digits={range(9).map((i) => i + 1)} lit={[1, 2, 3, 6, 9]} litAt={L(2, 0.55)} start={L(2, 0.45)} leftOutAt={L(3, 0.2)} />
      <Tx x={1000} y={476} start={L(3, 0.15)} size={48} color={C.muted}>use 5 = leave out 4</Tx>
      <Eqs x={1000} y={556} stages={[[S`\dbinom{9}{5} = \dfrac{9\cdot8\cdot7\cdot6}{4\cdot3\cdot2\cdot1}`, wf(scene, 4, 'nine times')], [S`\dbinom{9}{5} = \dfrac{9\cdot8\cdot7\cdot6}{4\cdot3\cdot2\cdot1} = 126`, wf(scene, 4, 'twenty six')]]} size={56} />
      <Eqs x={1000} y={735} stages={[[S`126 \times 14`, wf(scene, 5, 'twenty six')], [S`126 \times 14 = 1764`, wf(scene, 5, 'one thousand')]]} size={60} box edge={GRN} />
      <Tx x={1640} y={752} start={wf(scene, 5, 'one thousand')} size={48} w={260} color={GRN}>Case 1</Tx>
    </>
  );
};

const WithZero: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const chips: ChipSpec[] = [
    { labels: [{ at: -50, text: '0', red: true }] },
    { labels: [{ at: -50, text: '1' }] },
    { labels: [{ at: -50, text: '2' }] },
    { labels: [{ at: -50, text: '6' }] },
  ];
  const outAt = L(5, 0.0);
  return (
    <>
      <Board
        start={-20}
        top="9"
        chips={chips}
        toggles={[L(2, 0.55), L(3, 0.0)]}
        lock={{ i: 0, at: L(2, 0.3) }}
        emptyX={{ tray: 'L', at: L(3, 0.55), end: L(4, 0.0) }}
        cfgs={[
          { at: -50, sides: ['row', 'row', 'row', 'row'] },
          { at: L(2, 0.3), sides: ['R', 'row', 'row', 'row'] },
          { at: L(2, 0.75), sides: ['R', 'L', 'R', 'L'] },
          { at: L(3, 0.45), sides: ['R', 'R', 'R', 'R'] },
          { at: L(4, 0.05), sides: ['R', 'L', 'R', 'L'] },
        ]}
      />
      <CaseCard x={1000} y={110} start={-10} end={outAt} on={() => 0} color={GRN}>Case 1: no 0</CaseCard>
      <CaseCard x={1400} y={110} start={-10} end={outAt} on={(ff) => F(ff, L(0, 0.05), 10)} color={RED}>Case 2: 0 is in</CaseCard>
      <Strip x={1000} y={215} digits={range(9).map((i) => i + 1)} lit={[1, 2, 6, 9]} litAt={L(0, 0.5)} start={L(0, 0.3)} end={outAt} />
      <ZeroChip x={1000} y={305} start={L(0, 0.6)} end={outAt} />
      <Tx x={1095} y={312} start={L(0, 0.7)} end={outAt} size={48} w={780} color={C.muted}>0 is in, so pick 4 more from 1 to 9</Tx>
      <Eqs x={1000} y={395} end={L(2, 0.5)} stages={[[S`\dbinom{9}{4}`, wf(scene, 1, 'nine choose four')], [S`\dbinom{9}{4} = 126`, wf(scene, 1, 'twenty six')]]} size={58} />
      <Eqs x={1000} y={460} end={L(4, 0.0)} stages={[[S`2 \times 2 \times 2`, wf(scene, 2, 'two times two')], [S`2 \times 2 \times 2 = 8`, wf(scene, 2, 'eight ways')]]} size={58} />
      <Eqs x={1000} y={460} stages={[[S`8 - 1`, wf(scene, 4, 'eight minus')], [S`8 - 1 = 7`, wf(scene, 4, 'is seven')]]} size={58} />
      <Eqs x={1000} y={550} stages={[[S`126 \times 7`, wf(scene, 4, 'twenty six')], [S`126 \times 7 = 882`, wf(scene, 4, 'eight hundred')]]} size={58} />
      <Tx x={1560} y={564} start={wf(scene, 4, 'eight hundred')} size={48} w={300} color={RED}>Case 2</Tx>
      <Chs wrap w={880} x={1000} y={135} start={outAt} check={wf(scene, 5, 'choice d')} />
      <Eqs x={1000} y={680} stages={[[S`1764 + 882`, wf(scene, 5, 'add the')], [S`1764 + 882 = 2646`, wf(scene, 5, 'two thousand')]]} size={64} color={OK} box edge={OK} />
      <Chime at={lineEnd(scene, 5)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const chips: ChipSpec[] = ['0', '1', '2', '6'].map((t) => ({ labels: [{ at: -50, text: t }, ...(t === '0' ? [{ at: L(3, 0.2), text: t, red: true }] : [])] }));
  const mOp = (ff: number) => 1 - F(ff, L(3, 0.92), 10);
  const mir = F(useCurrentFrame(), L(4, 0.35), 14);
  const rowsEnd = L(4, 0.0);
  return (
    <>
      <Stage>
        <Mtn digits={[0, 1, 9, 6, 2]} t0={L(3, 0.3)} op={(ff) => F(ff, L(3, 0.25), 8) * mOp(ff)} ov={(i) => (i === 0 ? { stroke: RED, fill: 'rgba(239,67,67,0.14)', text: RED } : undefined)} />
      </Stage>
      <Board
        start={-20}
        top="9"
        chips={chips}
        glowSummit={0}
        op={(ff) => (1 - F(ff, L(3, 0.1), 10) + F(ff, L(3, 0.95), 14)) * (1 - 0.5 * F(ff, L(6, 0.0), 12))}
        cfgs={[
          { at: -50, sides: ['row', 'row', 'row', 'row'] },
          { at: L(2, 0.1), sides: ['L', 'L', 'R', 'R'] },
          { at: L(2, 0.5), sides: ['R', 'L', 'R', 'L'] },
          { at: L(3, 0.5), sides: ['L', 'R', 'L', 'R'] },
          { at: L(4, 0.62), sides: ['R', 'L', 'R', 'L'] },
        ]}
      />
      <Stage>
        <g opacity={mir * (1 - F(useCurrentFrame(), L(6, 0.0), 12) * 0.6)}>
          <line x1={500} y1={380} x2={500} y2={680} stroke={BLU} strokeWidth={6} strokeDasharray="14 12" strokeLinecap="round" />
        </g>
      </Stage>
      <Tx x={1000} y={120} start={L(0, 0.4)} end={rowsEnd} size={50} box>0 = a normal digit <span style={{ color: C.muted }}>(for now)</span></Tx>
      <Strip x={1000} y={235} digits={range(10)} lit={[0, 1, 2, 6, 9]} litAt={L(1, 0.5)} start={L(1, 0.3)} end={rowsEnd} />
      <Eqs x={1000} y={325} end={rowsEnd} stages={[[S`\dbinom{10}{5}`, wf(scene, 1, 'ten choose five')], [S`\dbinom{10}{5} = 252`, wf(scene, 1, 'fifty two')]]} size={58} />
      <Eqs x={1000} y={525} end={rowsEnd} stages={[[S`252 \times 14`, wf(scene, 2, 'times fourteen')], [S`252 \times 14 = 3528`, wf(scene, 2, 'three thousand')]]} size={58} />
      <Tx x={1000} y={608} start={L(2, 0.6)} end={rowsEnd} size={48} color={C.muted}>everything, even bad ones</Tx>
      <Tx x={1000} y={670} start={L(3, 0.3)} end={rowsEnd} size={48} color={RED}>bad = 0 on the LEFT</Tx>
      <Tx x={1000} y={735} start={L(3, 0.65)} end={rowsEnd} size={48} color={INK}>only sets with 0 can be bad: 126</Tx>
      <DotPanel start={L(5, 0.0)} end={L(6, 0.0)} pairAt={(i) => L(5, 0.12 + i * 0.1)} />
      <Eqs x={1000} y={120} stages={[[S`14 \div 2`, wf(scene, 6, 'exactly half')], [S`14 \div 2 = 7`, wf(scene, 6, 'seven splits')]]} size={58} />
      <Eqs x={1000} y={210} stages={[[S`126 \times 7`, wf(scene, 6, 'twenty six')], [S`126 \times 7 = 882`, wf(scene, 6, 'eight hundred')]]} size={58} />
      <Eqs x={1000} y={310} stages={[[S`3528`, wf(scene, 7, 'three thousand')], [S`3528 - 882`, wf(scene, 7, 'minus')], [S`3528 - 882 = 2646`, wf(scene, 7, 'two thousand')]]} size={64} color={OK} box edge={OK} />
      <Chs wrap w={880} x={1000} y={445} start={L(7, 0.5)} check={wf(scene, 7, 'choice d')} />
      <Tx x={1000} y={675} start={L(8, 0.5)} size={48} box edge={VIO}>One item breaks the rule? <span style={{ color: VIO }}>Count all, remove the bad.</span></Tx>
      <Chime at={lineEnd(scene, 7)} />
    </>
  );
};

const DotPanel: React.FC<{ start: number; end: number; pairAt: (i: number) => number }> = ({ start, end, pairAt }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return (
    <>
      <Tx x={1000} y={105} start={start} end={end} size={48} w={420} color={RED}>0 on the LEFT</Tx>
      <Tx x={1460} y={105} start={start} end={end} size={48} w={420} color={OK}>0 on the RIGHT</Tx>
      <Stage>
        <g opacity={o}>
          {range(7).map((i) => {
            const y = 220 + i * 90;
            const p = F(f, pairAt(i), 12);
            return (
              <g key={i}>
                <circle cx={1090} cy={y} r={26} fill={RED} />
                <circle cx={1760} cy={y} r={26} fill={OK} />
                {p > 0 && (
                  <>
                    <path d={`M 1126 ${y} Q 1425 ${y - 34} ${1126 + (1724 - 1126) * p} ${y}`} fill="none" stroke={BLU} strokeWidth={6} strokeLinecap="round" opacity={0.9} />
                  </>
                )}
              </g>
            );
          })}
        </g>
      </Stage>
    </>
  );
};

const TrapCard: React.FC<{ y: number; start: number; title: string; children: React.ReactNode; h?: number }> = ({ y, start, title, children, h = 150 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 980, top: y, width: 900, height: h, boxSizing: 'border-box', background: '#fff', border: `5px solid ${RED}`, borderRadius: 24, padding: '8px 28px', opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, boxShadow: '0 4px 16px rgba(30,40,80,0.08)' }}>
      <div style={{ fontSize: 48, fontWeight: 900, color: RED, lineHeight: 1.05, marginBottom: 2 }}>{title}</div>
      {children}
    </div>
  );
};

const TrapLabel: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return (
    <text x={330} y={150} fontSize={72} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={INK} opacity={o}>
      <tspan fill={RED}>0</tspan>1962
    </text>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Mtn digits={[0, 1, 9, 6, 2]} t0={L(0, 0.4)} op={(ff) => F(ff, L(0, 0.35), 8) * (1 - F(ff, L(2, 0.15), 10))} ov={(i) => (i === 0 ? { stroke: RED, fill: 'rgba(239,67,67,0.14)', text: RED } : undefined)} />
        <TrapLabel start={L(1, 0.45)} end={L(2, 0.15)} />
        <BigX x={630} y={150} r={42} start={L(1, 0.7)} end={L(2, 0.15)} />
        <Mtn digits={[1, 3, 8, 6, 0]} t0={L(2, 0.25)} label={{ text: '13860', at: L(2, 0.7), y: 140 }} op={(ff) => F(ff, L(2, 0.22), 8) * (1 - F(ff, L(3, 0.0), 10))} ov={(i, ff) => (i === 4 ? { stroke: OK, fill: 'rgba(33,196,93,0.2)', glow: ff > L(2, 0.75) ? pulse(ff, L(2, 0.75), 40) : 0 } : undefined)} ground={false} />
        <Mtn digits={[1, 2, 6, 9, 0]} t0={L(3, 0.3)} label={{ text: '12690', at: L(4, 0.2) }} op={(ff) => F(ff, L(3, 0.25), 8) * (1 - F(ff, L(5, 0.0), 10))} ov={(i, ff) => (i === 4 ? { stroke: OK, fill: 'rgba(33,196,93,0.2)', glow: ff > L(4, 0.5) ? pulse(ff, L(4, 0.5), 40) : 0 } : undefined)} ground={false} />
        <Mtn digits={[1, 2, 3, 6, 9]} t0={L(5, 0.15)} label={{ text: '12369', at: L(5, 0.3) }} op={(ff) => F(ff, L(5, 0.1), 8)} ground={false} />
      </Stage>
      <TrapCard y={105} start={L(0, 0.2)} title="E · 0 on either side"><Tex tex={S`252 \times 14 = 3528`} size={56} /></TrapCard>
      <TrapCard y={265} start={L(2, 0.1)} title="A · no zeros at all"><Tex tex={S`126 \times 14 = 1764`} size={56} /></TrapCard>
      <TrapCard y={425} start={L(3, 0.15)} h={238} title="C · 6 splits per 0 set">
        <div style={{ lineHeight: 1.1 }}>
          <Tex tex={S`1764 + 126 \times \textcolor{#ef4343}{6} = 2520`} size={56} />
        </div>
        <FadeIn start={L(3, 0.6)}><Tex tex={S`\text{should be } \textcolor{#21c45d}{7}`} size={56} /></FadeIn>
      </TrapCard>
      <TrapCard y={674} start={L(5, 0.1)} title="B · no 0 sets, empty sides"><Tex tex={S`126 \times 16 = 2016`} size={56} /></TrapCard>
      <Tx x={770} y={640} start={L(2, 0.8)} end={L(3, 0.0)} size={48} w={170} align="center" color={OK}>fine!</Tx>
      <Tx x={420} y={770} start={L(4, 0.6)} end={L(5, 0.0)} size={48} w={330} align="right" color={OK}>right side: 0</Tx>
      <Tx x={620} y={600} start={wf(scene, 5, 'let a side')} size={48} w={330} align="center" color={RED}>right side: empty</Tx>
    </>
  );
};

const FadeIn: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: F(f, start, 12) }}>{children}</div>;
};

const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const pts = [8, 3, 1, 6].map((d, i) => [XS4[i], yOf(d)] as [number, number]);
  const band = F(f, L(1, 0.05), 14);
  return (
    <>
      <Stage>
        <Mtn digits={[8, 3, 1, 6]} xs={XS4} valley t0={L(0, 0.1)} step={8} label={{ text: '8316', at: L(0, 0.6), x: 500, y: 200 }} />
        {band > 0 && <rect x={355} y={250} width={290} height={590} rx={30} fill="rgba(245,159,10,0.16)" stroke={AMB} strokeWidth={5} strokeDasharray="14 12" opacity={band} />}
        {[0, 1].map((i) => <Arrow key={i} a={pts[i]} b={pts[i + 1]} off={62} color={BLU} start={L(0, 0.55 + i * 0.12)} />)}
        <Arrow a={pts[2]} b={pts[3]} off={-62} color={GRN} start={L(0, 0.85)} />
      </Stage>
      <Tx x={1000} y={150} start={L(0, 0.3)} size={52} box edge={GRN}><span style={{ color: GRN }}>FOUR</span> different digits: down to the smallest, then up.</Tx>
      <Tx x={1000} y={330} start={L(1, 0.05)} size={52} box>The smallest: <span style={{ color: AMB }}>2nd or 3rd</span> place.</Tx>
      {F(f, L(1, 0.5), 12) > 0 && <div style={{ position: 'absolute', left: 1200, top: 480, width: 500, textAlign: 'center', fontSize: 280, fontWeight: 900, color: RED, opacity: F(f, L(1, 0.5), 12), transform: `scale(${0.7 + 0.3 * pop(f, L(1, 0.5))})` }}>?</div>}
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Mtn digits={[8, 3, 1, 6]} xs={XS4} valley label={{ text: '8316', at: -50, x: 500, y: 200 }} />
    </Stage>
    <Tx x={1000} y={110} start={-30} size={48} box>4 different digits, down to the smallest (2nd or 3rd place), then up. How many four-digit numbers?</Tx>
    <Countdown scene={scene} seconds={5} x={1430} y={600} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const chips: ChipSpec[] = ['8', '3', '6'].map((t) => ({ labels: [{ at: -50, text: t }] }));
  return (
    <>
      <Board
        flip
        start={-20}
        top="1"
        chips={chips}
        toggles={[L(0, 0.35), L(0, 0.7)]}
        op={(ff) => 1 - F(ff, L(2, 0.0), 10)}
        cfgs={[
          { at: -50, sides: ['row', 'row', 'row'] },
          { at: L(0, 0.7), sides: ['L', 'L', 'R'] },
          { at: L(1, 0.3), sides: ['L', 'L', 'L'] },
          { at: L(1, 0.6), sides: ['R', 'R', 'R'] },
        ]}
      />
      <Stage>
        <BigX x={TRAY.R.cx} y={485} r={55} start={L(1, 0.33)} end={L(1, 0.58)} />
        <BigX x={TRAY.L.cx} y={485} r={55} start={L(1, 0.63)} end={L(2, 0.0)} />
        <Mtn digits={[7, 3, 0, 4]} xs={XS4} valley t0={L(2, 0.1)} step={8} ground={false} op={(ff) => F(ff, L(2, 0.05), 8)} ov={(i) => (i === 2 ? { stroke: OK, fill: 'rgba(33,196,93,0.2)', text: INK } : undefined)} />
      </Stage>
      <Eqs x={1000} y={150} stages={[[S`2^3`, wf(scene, 1, 'two to the third')], [S`2^3 = 8`, wf(scene, 1, 'eight ways')]]} size={58} />
      <Eqs x={1000} y={250} stages={[[S`8 - 2`, wf(scene, 1, 'minus the two')], [S`8 - 2 = 6`, wf(scene, 1, 'six splits')]]} size={58} />
      <Tx x={1000} y={350} start={L(2, 0.5)} size={48} box edge={OK}>If 0 is in, it's the bottom</Tx>
      <Eqs x={1000} y={480} stages={[[S`\dbinom{10}{4}`, wf(scene, 3, 'ten choose four')], [S`\dbinom{10}{4} = 210`, wf(scene, 3, 'two hundred ten')]]} size={58} />
      <Eqs x={1000} y={670} stages={[[S`210 \times 6`, wf(scene, 3, 'times six')], [S`210 \times 6 = 1260`, wf(scene, 3, 'one thousand')]]} size={64} color={OK} box edge={OK} />
      <Chime at={lineEnd(scene, 3)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Mtn digits={[2, 6, 9, 3, 1]} label={{ text: '26931', at: -50 }} sidesAt={-30} />
        <BigX x={1310} y={745} r={48} start={L(1, 0.45)} />
      </Stage>
      <Tx x={1000} y={130} start={L(0, 0.1)} size={54} box edge={GRN}>Shape forces the order</Tx>
      <Tx x={1000} y={270} start={L(0, 0.45)} size={54}>→ choose the <span style={{ color: GRN }}>SET</span>,</Tx>
      <Tx x={1000} y={355} start={L(0, 0.7)} size={54}>→ then each digit's <span style={{ color: VIO }}>SIDE</span></Tx>
      <Tx x={1000} y={520} start={L(1, 0.2)} size={48} box edge={RED}>Watch the one that <span style={{ color: RED }}>breaks the rule</span>: a 0 in front.</Tx>
      <Tx x={1000} y={700} start={L(1, 0.3)} size={72} w={220} weight={900}><span style={{ color: RED }}>0</span>1962</Tx>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-key': Key,
  'sol1-split': SplitS,
  'sol1-zero': Zero,
  'sol1-with-zero': WithZero,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 26931 mountain with trail and flag. No zero, no counts, no answer.
export const Thumb: React.FC = () => {
  const ds = [2, 6, 9, 3, 1];
  const xs = [150, 290, 430, 570, 710];
  const T = 112;
  const y = (d: number) => 590 - 42 * d;
  const pts = ds.map((d, i) => [xs[i], y(d)] as [number, number]);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Spot</span>, <span key="b">Every</span>, <span key="c" style={{ color: RED }}>Peak</span>]}>
      <svg viewBox="0 60 780 600" style={{ width: '100%', height: '100%' }}>
        <line x1={20} y1={650} x2={760} y2={650} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
        <polyline points={`40,640 ${pts.map((p) => p.join(',')).join(' ')} 750,640`} fill="none" stroke={GRN} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        {ds.map((d, i) => {
          const summit = d === 9;
          return (
            <g key={i}>
              <rect x={xs[i] - T / 2} y={y(d) - T / 2} width={T} height={T} rx={20} fill={summit ? GRN : '#fff'} stroke={summit ? '#0a9e68' : INK} strokeWidth={5} />
              <text x={xs[i]} y={y(d) + 4} fontSize={82} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={summit ? '#fff' : INK}>{d}</text>
            </g>
          );
        })}
        <line x1={xs[2]} y1={y(9) - T / 2} x2={xs[2]} y2={y(9) - T / 2 - 62} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <polygon points={`${xs[2]},${y(9) - T / 2 - 62} ${xs[2] + 54},${y(9) - T / 2 - 40} ${xs[2]},${y(9) - T / 2 - 18}`} fill={AMB} />
      </svg>
    </ThumbFrame>
  );
};
