import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-30-peak-numbers';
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
const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 8;
const S = String.raw;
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

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; box?: boolean; edge?: string }> = ({ x, y, start, end, tex, size = 56, color = INK, box, edge }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, ...(box && { background: '#fff', borderRadius: 22, padding: '6px 26px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', border: edge ? `6px solid ${edge}` : undefined }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>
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
};

const Mtn: React.FC<MtnProps> = ({ digits, xs = XS5, t0 = -100, step = 6, sidesAt, ov, flagAt, label, swap, op, ground = true }) => {
  const f = useCurrentFrame();
  const o = op ? op(f) : 1;
  if (o <= 0) return null;
  const sIdx = digits.indexOf(Math.max(...digits));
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
            <rect x={-TILE / 2} y={-TILE / 2} width={TILE} height={TILE} rx={18} fill={summit ? GRN : o2?.fill ?? '#fff'} stroke={o2?.stroke ?? (summit ? '#0a9e68' : INK)} strokeWidth={4} />
            {!summit && sideT > 0 && !o2?.fill && <rect x={-TILE / 2} y={-TILE / 2} width={TILE} height={TILE} rx={18} fill={tint} stroke={edge} strokeWidth={6} opacity={sideT} />}
            <text x={0} y={4} fontSize={76} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={summit ? '#fff' : o2?.text ?? INK}>{d}</text>
          </g>
        );
      })}
      {F(f, fl, 10) > 0 && (
        <g opacity={F(f, fl, 10)}>
          <line x1={sx} y1={sy - 55} x2={sx} y2={sy - 115} stroke={INK} strokeWidth={5} strokeLinecap="round" />
          <polygon points={`${sx},${sy - 115} ${sx + 58},${sy - 92} ${sx},${sy - 69}`} fill={AMB} />
        </g>
      )}
      {label && F(f, label.at, 12) > 0 && (
        <text x={label.x ?? sx} y={label.y ?? 180} fontSize={72} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={INK} opacity={F(f, label.at, 12)}>{label.text}</text>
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
          <line x1={x + 4} y1={y - 8} x2={x + w - 4} y2={y + h + 8} />
          <line x1={x + w - 4} y1={y - 8} x2={x + 4} y2={y + h + 8} />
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
const ROWY = 760;
const TRAY: Record<'L' | 'R', { x0: number; x1: number; cx: number; color: string; soft: string; name: string }> = {
  L: { x0: 90, x1: 440, cx: 265, color: VIO, soft: C.violetSoft, name: 'LEFT: goes up' },
  R: { x0: 560, x1: 910, cx: 735, color: GRN, soft: C.primarySoft, name: 'RIGHT: goes down' },
};
const labelAt = (c: ChipSpec, f: number) => [...c.labels].reverse().find((l) => l.at <= f) ?? c.labels[0];

const chipTargets = (chips: ChipSpec[], sides: Side[], f: number): [number, number][] => {
  const out: [number, number][] = [];
  const val = (i: number) => Number(labelAt(chips[i], f).text);
  (['L', 'R'] as const).forEach((sd) => {
    const idx = chips.map((_, i) => i).filter((i) => sides[i] === sd);
    idx.sort((a, b) => (sd === 'L' ? val(a) - val(b) : val(b) - val(a)));
    idx.forEach((i, k) => {
      out[i] = [TRAY[sd].cx + (k - (idx.length - 1) / 2) * 84, 560];
    });
  });
  chips.forEach((_, i) => {
    if (sides[i] === 'row') out[i] = [ROWX[i] ?? 200, ROWY];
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
}> = ({ start, top, chips, cfgs, toggles, lock, emptyX, glowSummit = 0, trayLabels = true, op }) => {
  const f = useCurrentFrame();
  const o = (op ? op(f) : 1) * F(f, start, 14);
  if (o <= 0) return null;
  const cur = [...cfgs].reverse().find((c) => c.at <= f) ?? cfgs[0];
  const ci = cfgs.indexOf(cur);
  const prev = cfgs[ci - 1] ?? cur;
  const tgt = chipTargets(chips, cur.sides, f);
  const old = chipTargets(chips, prev.sides, f);
  const t = F(f, cur.at, 10);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {(['L', 'R'] as const).map((sd) => {
        const T = TRAY[sd];
        return (
          <div key={sd}>
            <div style={{ position: 'absolute', left: T.x0, top: 470, width: T.x1 - T.x0, height: 170, borderRadius: 26, background: T.soft, border: `5px solid ${T.color}`, boxSizing: 'border-box' }} />
            {trayLabels && <div style={{ position: 'absolute', left: T.x0 - 20, top: 408, width: T.x1 - T.x0 + 40, textAlign: 'center', fontSize: 40, fontWeight: 900, color: T.color, whiteSpace: 'nowrap' }}>{T.name}</div>}
          </div>
        );
      })}
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <g transform={`translate(500 300) scale(${1 + glowSummit * 0.1})`}>
          {glowSummit > 0 && <rect x={-65} y={-65} width={130} height={130} rx={28} fill="none" stroke={AMB} strokeWidth={10} opacity={glowSummit * 0.7} />}
          <rect x={-55} y={-55} width={110} height={110} rx={18} fill={GRN} stroke="#0a9e68" strokeWidth={4} />
          <text x={0} y={4} fontSize={76} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill="#fff">{top}</text>
        </g>
        <line x1={500} y1={245} x2={500} y2={190} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <polygon points="500,190 556,211 500,232" fill={AMB} />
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
              <div key={i} style={{ position: 'absolute', left: (ROWX[i] ?? 200) - 60, top: 665, width: 120, opacity: p, display: 'flex', borderRadius: 999, overflow: 'hidden', fontSize: 40, fontWeight: 900, color: '#fff' }}>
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
        {emptyX && <BigX x={TRAY[emptyX.tray].cx} y={555} r={55} start={emptyX.at} end={emptyX.end} />}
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
          <div key={d} style={{ position: 'relative', width: size, height: size, borderRadius: 16, boxSizing: 'border-box', border: `5px solid ${red ? RED : on ? GRN : '#c3c8d4'}`, background: on ? `rgba(12,194,129,${0.1 + 0.2 * g})` : '#fff', opacity: !on ? 1 - lo * 0.55 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: red ? RED : on ? INK : C.muted, transform: `scale(${on ? 1 + 0.12 * g : 1})` }}>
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
const CHOICES = ['1764', '2268', '2646', '3528', '4410'];
const Chs: React.FC<{ x: number; y: number; start: number; hi?: number[]; out?: number; check?: number; size?: number; wrap?: boolean; w?: number }> = ({ x, y, start, hi = [], out, check, size = 48, wrap, w = 720 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, out);
  if (o <= 0) return null;
  const ck = check === undefined ? 0 : F(f, check, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, ...(wrap && { flexWrap: 'wrap', width: w, rowGap: 18 }), opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)` }}>
      {CHOICES.map((c, i) => {
        const g = hi.length ? pulse(f, hi[i] ?? BIG, 30) : 0;
        const win = i === 2 ? ck : 0;
        return (
          <div key={i} style={{ position: 'relative', background: win > 0 ? 'rgba(33,196,93,0.18)' : '#fff', border: `5px solid ${win > 0 ? OK : g > 0 ? GRN : 'transparent'}`, borderRadius: 18, padding: '8px 14px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: ck > 0 && i !== 2 ? 1 - ck * 0.55 : 1, transform: `scale(${1 + g * 0.08 + win * 0.06})` }}>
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
    <div style={{ position: 'absolute', left: 980, top: 110, width: 900, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '24px 36px', fontSize: 42, fontWeight: 600, lineHeight: 1.42, boxShadow: '0 6px 24px rgba(30,40,80,0.09)', opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)` }}>
      A five-digit positive integer is a <b>peak number</b> if its {M(0, <>five digits are all different,</>)} {M(1, <>they strictly increase up to the largest digit and then strictly decrease,</>)} and {M(2, <>the largest digit is neither the first nor the last digit</>)} (for example, {M(3, <>13860</>)}). How many peak numbers are there?
    </div>
  );
};

const ShortQ: React.FC<{ start: number; end?: number; children: React.ReactNode }> = ({ start, end, children }) => (
  <Tx x={1000} y={110} start={start} end={end} size={44} w={880} weight={700} box>{children}</Tx>
);

// ---------------------------------------------------------------- scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const trail: [number, number][] = [[90, 800], [180, 718], [340, 614], [500, 354], [660, 458], [820, 770], [910, 810]];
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
        <polygon points="40,840 240,640 330,690 500,320 640,520 720,490 940,840" fill="rgba(12,194,129,0.14)" />
        <polyline points={trail.map((p) => p.join(',')).join(' ')} fill="none" stroke={GRN} strokeWidth={8} strokeDasharray="4 18" strokeLinecap="round" />
        <g opacity={flagIn}>
          <line x1={500} y1={354} x2={500} y2={254} stroke={INK} strokeWidth={5} strokeLinecap="round" />
          <polygon points="500,254 566,279 500,304" fill={AMB} />
        </g>
        <g transform={`translate(${hx} ${hy - 26 + Math.sin(f * 0.9) * 3})`}>
          <circle cx={0} cy={-22} r={14} fill={INK} />
          <rect x={-11} y={-8} width={22} height={40} rx={10} fill={VIO} />
        </g>
      </g>
      <line x1={80} y1={840} x2={920} y2={840} stroke={C.line} strokeWidth={8} strokeLinecap="round" opacity={1} />
      <Mtn digits={[1, 3, 8, 6, 0]} t0={L(0, 0.6)} step={5} label={{ text: '13860', at: L(0, 0.85) }} ground={false} />
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const A5 = (a: number, b: number): [number, number] => [XS5[a], yOf([1, 3, 8, 6, 0][a])];
  const pts = [0, 1, 2, 3, 4].map((i) => A5(i, 0)) as [number, number][];
  return (
    <>
      <Stage>
        <Mtn digits={[1, 3, 8, 6, 0]} label={{ text: '13860', at: -50 }} ov={(i, ff) => (i === 2 ? { glow: pulse(ff, L(4, 0.5), 30) } : undefined)} />
        {[0, 1].map((i) => <Arrow key={i} a={pts[i]} b={pts[i + 1]} off={-62} color={GRN} start={L(2, 0.2 + i * 0.12)} />)}
        {[2, 3].map((i) => <Arrow key={i} a={pts[i]} b={pts[i + 1]} off={62} color={BLU} start={L(2, 0.55 + (i - 2) * 0.12)} />)}
        <MiniMtn x={60} y={140} w={120} h={90} hs={[1, 0.75, 0.55, 0.35, 0.15]} start={L(3, 0.1)} cross={L(3, 0.3)} color={C.muted} />
        <MiniMtn x={210} y={140} w={120} h={90} hs={[0.15, 0.35, 0.55, 0.75, 1]} start={L(3, 0.35)} cross={L(3, 0.6)} color={C.muted} />
        {F(f, L(4, 0.8), 10) > 0 && <text x={740} y={180} fontSize={110} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={RED} opacity={F(f, L(4, 0.8), 10)}>?</text>}
      </Stage>
      <QCard start={0} marks={[L(1, 0.4), L(2, 0.05), L(3, 0.0), L(4, 0.0)]} />
      <Chs wrap size={48} x={1000} y={625} start={L(5, 0)} hi={[L(5, 0.12), L(5, 0.6), L(6, 0.1), L(6, 0.6), L(7, 0.12)]} />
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
        {band > 0 && <rect x={255} y={215} width={490} height={625} rx={30} fill="rgba(245,159,10,0.16)" stroke={AMB} strokeWidth={5} strokeDasharray="14 12" opacity={band} />}
        <Mtn digits={[1, 3, 8, 6, 0]} label={{ text: '13860', at: -50 }} ov={(i, ff) => (i === 2 ? { glow: pulse(ff, L(0, 0.15), 40) } : undefined)} />
      </Stage>
      <Tx x={1000} y={140} start={L(0, 0.45)} size={50} box>The summit lives in one of the <span style={{ color: AMB }}>middle three</span> slots.</Tx>
      <Tx x={1000} y={400} start={L(1, 0.25)} size={56} box edge={GRN}>Count <span style={{ color: GRN }}>all</span> five-digit numbers with this shape.</Tx>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Mtn digits={[1, 3, 8, 6, 0]} label={{ text: '13860', at: -50 }} />
      <text x={740} y={180} fontSize={110} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={RED}>?</text>
    </Stage>
    <ShortQ start={-30}>How many peak numbers are there?</ShortQ>
    <Chs wrap w={880} x={1000} y={690} start={-30} />
    <Countdown scene={scene} seconds={5} x={1430} y={445} tick={TICK} />
  </>
);

const Key: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const p13: [number, number] = [XS5[0], yOf(1)];
  const p3: [number, number] = [XS5[1], yOf(3)];
  const p6: [number, number] = [XS5[3], yOf(6)];
  const p0: [number, number] = [XS5[4], yOf(0)];
  const arrP = F(f, L(2, 0.35), 14) * (1 - F(f, L(4, 0.0), 10));
  const arrG = F(f, L(3, 0.35), 14) * (1 - F(f, L(4, 0.0), 10));
  const swapT = (ff: number) => {
    const a = ease(ff, L(4, 0.15), 10) * (1 - ease(ff, L(4, 0.5), 10));
    return a;
  };
  const gh = vis(f, L(4, 0.15), L(4, 0.6));
  return (
    <>
      <Stage>
        <Mtn digits={[1, 3, 8, 6, 0]} label={{ text: '13860', at: -50 }} sidesAt={L(1, 0.2)} swap={swapT} ov={(i, ff) => (i === 2 ? { glow: pulse(ff, L(1, 0.05), 36) } : undefined)} />
        {arrP > 0 && <path d={`M ${p13[0] + 30} ${p13[1] - 62} Q ${p13[0] + 40} ${p3[1] - 96} ${p3[0] - 38} ${p3[1] - 66}`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" opacity={arrP} markerEnd="url(#aV)" />}
        {arrG > 0 && <path d={`M ${p6[0] + 52} ${p6[1] + 20} Q ${p0[0] + 40} ${p6[1] + 60} ${p0[0] + 4} ${p0[1] - 70}`} fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round" opacity={arrG} markerEnd="url(#aG)" />}
        <defs>
          <marker id="aV" markerWidth="5" markerHeight="5" refX="3.5" refY="2.5" orient="auto"><polygon points="0,0 5,2.5 0,5" fill={VIO} /></marker>
          <marker id="aG" markerWidth="5" markerHeight="5" refX="3.5" refY="2.5" orient="auto"><polygon points="0,0 5,2.5 0,5" fill={GRN} /></marker>
        </defs>
        {gh > 0 && (
          <g opacity={gh}>
            {[['3', 200], ['1', 300]].map(([t, x]) => (
              <g key={t}>
                <rect x={Number(x) - 36} y={455} width={72} height={72} rx={14} fill="#fff" stroke={RED} strokeWidth={5} strokeDasharray="10 8" />
                <text x={Number(x)} y={494} fontSize={50} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={RED}>{t}</text>
              </g>
            ))}
            <BigX x={250} y={491} r={60} start={L(4, 0.2)} />
          </g>
        )}
      </Stage>
      <Eq x={1000} y={120} start={L(0, 0.55)} end={L(4, 0.0)} tex={S`\text{digit set: }\{0,1,3,6,8\}`} size={56} box />
      <Eq x={1000} y={250} start={L(1, 0.2)} end={L(4, 0.0)} tex={S`\text{top: } 8`} />
      <Eq x={1000} y={340} start={L(1, 0.5)} end={L(4, 0.0)} tex={S`\text{left: }\{1,3\}`} color={VIO} />
      <Eq x={1000} y={430} start={L(1, 0.8)} end={L(4, 0.0)} tex={S`\text{right: }\{6,0\}`} color={C.primary} />
      <Eq x={1000} y={560} start={L(2, 0.3)} end={L(4, 0.0)} tex={S`1 < 3`} color={VIO} box edge={VIO} />
      <Eq x={1000} y={680} start={L(3, 0.3)} end={L(4, 0.0)} tex={S`6 > 0`} color={C.primary} box edge={GRN} />
      <Eq x={1000} y={230} start={L(4, 0.1)} tex={S`\text{set} + \text{who goes left}`} size={60} />
      <Eq x={1000} y={340} start={L(4, 0.45)} tex={S`\Rightarrow\ \text{one number}`} size={64} box edge={GRN} />
      <Tx x={1000} y={520} start={L(4, 0.6)} size={46} color={C.muted}>The sides must go up on the left and down on the right, so nothing else is left to choose.</Tx>
    </>
  );
};

const SplitS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const chips: ChipSpec[] = ['1', '3', '5', '6'].map((t) => ({ labels: [{ at: -50, text: t }] }));
  return (
    <>
      <Board
        start={-20}
        top="8"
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
      <Tx x={30} y={262} start={L(0, 0.25)} size={40} w={400} align="right" color={GRN}>always the largest</Tx>
      <Eq x={1000} y={130} start={L(1, 0.3)} tex={S`2 \times 2 \times 2 \times 2 = 16`} />
      <Tx x={1000} y={235} start={L(1, 0.7)} size={42} color={C.muted}>each digit: left or right</Tx>
      <Stage>
        <MiniMtn x={1020} y={340} w={270} h={150} hs={[0.2, 0.4, 0.6, 0.8, 1]} start={L(2, 0.28)} cross={L(2, 0.4)} color={VIO} />
        <MiniMtn x={1470} y={340} w={270} h={150} hs={[1, 0.8, 0.6, 0.4, 0.2]} start={L(2, 0.62)} cross={L(2, 0.72)} color={GRN} />
      </Stage>
      <Tx x={1000} y={520} start={L(2, 0.28)} size={42} w={330} align="center" color={VIO}>summit last</Tx>
      <Tx x={1450} y={520} start={L(2, 0.62)} size={42} w={330} align="center" color={GRN}>summit first</Tx>
      <Eq x={1000} y={640} start={L(3, 0.35)} tex={S`16 - 2 = 14`} size={64} box edge={VIO} />
    </>
  );
};

const CaseCard: React.FC<{ x: number; y: number; start: number; end?: number; on: (f: number) => number; children: React.ReactNode; color: string }> = ({ x, y, start, end, on, children, color }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  const a = on(f);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o * (0.45 + 0.55 * a), background: '#fff', border: `5px solid ${a > 0.5 ? color : C.line}`, borderRadius: 999, padding: '6px 26px', fontSize: 44, fontWeight: 900, color: a > 0.5 ? color : C.muted, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

const Zero: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const chips: ChipSpec[] = [
    { labels: [{ at: -50, text: '1' }] },
    { labels: [{ at: -50, text: '3' }] },
    { labels: [{ at: -50, text: '5' }] },
    { labels: [{ at: -50, text: '6' }, { at: L(0, 0.3), text: '0', red: true }] },
  ];
  const warn = vis(f, L(0, 0.35), L(1, 0.0));
  return (
    <>
      <Board
        start={-20}
        top="8"
        chips={chips}
        cfgs={[
          { at: -50, sides: ['row', 'row', 'row', 'row'] },
          { at: L(1, 0.35), sides: ['L', 'L', 'R', 'L'] },
        ]}
        op={(ff) => 1 - 0.65 * F(ff, L(2, 0.05), 12)}
      />
      {warn > 0 && (
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: warn }}>
          <g transform="translate(870 700)">
            <polygon points="0,-44 46,36 -46,36" fill={AMB} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <text x={0} y={14} fontSize={46} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={INK}>!</text>
          </g>
        </svg>
      )}
      {/* L2: the leading-zero number */}
      <Tx x={1000} y={130} start={L(1, 0.5)} end={L(2, 0.0)} size={44} color={C.muted}>zero goes left, so it sorts first:</Tx>
      <Eq x={1000} y={200} start={L(1, 0.55)} end={L(2, 0.0)} tex={S`\textcolor{#ef4343}{0}\,1\,3\,8\,5`} size={90} />
      <Tx x={1000} y={330} start={L(1, 0.7)} end={L(2, 0.0)} size={44} color={RED}>can't start with 0!</Tx>
      <Stage>
        <BigX x={1700} y={250} r={50} start={L(1, 0.7)} end={L(2, 0.0)} />
      </Stage>
      {/* case cards */}
      <CaseCard x={1000} y={120} start={L(2, 0.05)} on={() => 1} color={GRN}>Case 1: no 0</CaseCard>
      <CaseCard x={1000} y={206} start={L(2, 0.15)} on={() => 0} color={RED}>Case 2: 0 is in</CaseCard>
      <Eq x={1000} y={280} start={L(2, 0.4)} end={L(4, 0.1)} tex={S`\dbinom{9}{5}`} size={64} />
      <Strip x={1000} y={470} digits={range(9).map((i) => i + 1)} lit={[1, 3, 5, 6, 8]} litAt={L(2, 0.55)} start={L(2, 0.45)} leftOutAt={L(3, 0.2)} />
      <Tx x={1000} y={556} start={L(3, 0.15)} size={44} color={C.muted}>use 5 = leave out 4</Tx>
      <Eq x={1000} y={605} start={L(4, 0.15)} tex={S`\dbinom{9}{5} = \dfrac{9\cdot8\cdot7\cdot6}{4\cdot3\cdot2\cdot1} = 126`} size={56} />
      <Eq x={1000} y={775} start={L(5, 0.4)} tex={S`126 \times 14 = 1764`} size={60} box edge={GRN} />
      <Tx x={1640} y={790} start={L(5, 0.55)} size={44} w={260} color={GRN}>Case 1</Tx>
    </>
  );
};

const WithZero: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const chips: ChipSpec[] = [
    { labels: [{ at: -50, text: '0', red: true }] },
    { labels: [{ at: -50, text: '1' }] },
    { labels: [{ at: -50, text: '3' }] },
    { labels: [{ at: -50, text: '5' }] },
  ];
  const outAt = L(5, 0.0);
  return (
    <>
      <Board
        start={-20}
        top="8"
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
      <Strip x={1000} y={215} digits={range(9).map((i) => i + 1)} lit={[1, 3, 5, 8]} litAt={L(0, 0.5)} start={L(0, 0.3)} end={outAt} />
      <ZeroChip x={1000} y={305} start={L(0, 0.6)} end={outAt} />
      <Tx x={1095} y={312} start={L(0, 0.7)} end={outAt} size={40} w={780} color={C.muted}>0 is in, so pick 4 more from 1 to 9</Tx>
      <Eq x={1000} y={395} start={L(1, 0.35)} end={L(2, 0.5)} tex={S`\dbinom{9}{4} = 126`} size={58} />
      <Eq x={1000} y={410} start={L(2, 0.55)} end={L(4, 0.15)} tex={S`2 \times 2 \times 2 = 8`} size={58} />
      <Eq x={1000} y={410} start={L(4, 0.2)} tex={S`8 - 1 = 7`} size={58} />
      <Eq x={1000} y={505} start={L(4, 0.55)} tex={S`126 \times 7 = 882`} size={58} />
      <Tx x={1560} y={519} start={L(4, 0.6)} size={44} w={300} color={RED}>Case 2</Tx>
      <Chs wrap w={880} x={1000} y={110} start={outAt} check={L(5, 0.55)} />
      <Eq x={1000} y={650} start={L(5, 0.45)} tex={S`1764 + 882 = 2646`} size={64} color={OK} box edge={OK} />
      <Chime at={endOf(scene, 5)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const chips: ChipSpec[] = ['0', '1', '3', '6'].map((t) => ({ labels: [{ at: -50, text: t, red: t === '0' }] }));
  const mOp = (ff: number) => 1 - F(ff, L(3, 0.92), 10);
  const mir = F(useCurrentFrame(), L(4, 0.35), 14);
  const rowsEnd = L(4, 0.0);
  return (
    <>
      <Stage>
        <Mtn digits={[1, 3, 8, 6, 0]} label={{ text: '13860', at: -50 }} op={mOp} ov={(i, ff) => (i === 4 && ff > L(3, 0.3) ? { stroke: RED, fill: 'rgba(239,67,67,0.14)', glow: pulse(ff, L(3, 0.3), 40) } : undefined)} />
      </Stage>
      <Board
        start={L(3, 0.95)}
        top="8"
        chips={chips}
        glowSummit={0}
        op={(ff) => 1 - 0.5 * F(ff, L(6, 0.0), 12)}
        cfgs={[
          { at: -50, sides: ['row', 'row', 'row', 'row'] },
          { at: L(4, 0.1), sides: ['L', 'R', 'L', 'R'] },
          { at: L(4, 0.62), sides: ['R', 'L', 'R', 'L'] },
        ]}
      />
      <Stage>
        <g opacity={mir * (1 - F(useCurrentFrame(), L(6, 0.0), 12) * 0.6)}>
          <line x1={500} y1={380} x2={500} y2={680} stroke={BLU} strokeWidth={6} strokeDasharray="14 12" strokeLinecap="round" />
          <path d="M 440 700 H 560" stroke={BLU} strokeWidth={0} />
        </g>
      </Stage>
      <Tx x={1000} y={120} start={L(0, 0.4)} end={rowsEnd} size={50} box>0 = a normal digit <span style={{ color: C.muted }}>(for now)</span></Tx>
      <Strip x={1000} y={235} digits={range(10)} lit={[0, 1, 3, 6, 8]} litAt={L(1, 0.5)} start={L(1, 0.3)} end={rowsEnd} />
      <Eq x={1000} y={325} start={L(1, 0.55)} end={rowsEnd} tex={S`\dbinom{10}{5} = 252`} size={58} />
      <Eq x={1000} y={525} start={L(2, 0.5)} end={rowsEnd} tex={S`252 \times 14 = 3528`} size={58} />
      <Tx x={1000} y={608} start={L(2, 0.6)} end={rowsEnd} size={42} color={C.muted}>everything, even bad ones</Tx>
      <Tx x={1000} y={670} start={L(3, 0.3)} end={rowsEnd} size={48} color={RED}>bad = 0 on the LEFT</Tx>
      <Tx x={1000} y={735} start={L(3, 0.65)} end={rowsEnd} size={48} color={INK}>only sets with 0 can be bad: 126</Tx>
      <DotPanel start={L(5, 0.0)} end={L(6, 0.0)} pairAt={(i) => L(5, 0.12 + i * 0.1)} />
      <Eq x={1000} y={130} start={L(6, 0.4)} tex={S`14 \div 2 = 7`} size={58} />
      <Eq x={1000} y={225} start={L(6, 0.7)} tex={S`126 \times 7 = 882`} size={58} />
      <Eq x={1000} y={340} start={L(7, 0.4)} tex={S`3528 - 882 = 2646`} size={64} color={OK} box edge={OK} />
      <Chs wrap w={880} x={1000} y={470} start={L(7, 0.5)} check={L(7, 0.7)} />
      <Tx x={1000} y={675} start={L(8, 0.5)} size={48} box edge={VIO}>One item breaks the rule? <span style={{ color: VIO }}>Count all, remove the bad.</span></Tx>
      <Chime at={endOf(scene, 7)} />
    </>
  );
};

const DotPanel: React.FC<{ start: number; end: number; pairAt: (i: number) => number }> = ({ start, end, pairAt }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return (
    <>
      <Tx x={1000} y={105} start={start} end={end} size={42} w={420} color={RED}>0 on the LEFT</Tx>
      <Tx x={1460} y={105} start={start} end={end} size={42} w={420} color={OK}>0 on the RIGHT</Tx>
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
      <div style={{ fontSize: 38, fontWeight: 900, color: RED, marginBottom: 2 }}>{title}</div>
      {children}
    </div>
  );
};

const TrapLabel: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return (
    <text x={420} y={180} fontSize={72} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={INK} opacity={o}>
      <tspan fill={RED}>0</tspan>1386
    </text>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Mtn digits={[0, 1, 3, 8, 6]} t0={L(1, 0.1)} op={(ff) => F(ff, L(1, 0.0), 8) * (1 - F(ff, L(2, 0.15), 10))} ov={(i) => (i === 0 ? { stroke: RED, fill: 'rgba(239,67,67,0.14)', text: RED } : undefined)} />
        <TrapLabel start={L(1, 0.45)} end={L(2, 0.15)} />
        <BigX x={640} y={180} r={42} start={L(1, 0.7)} end={L(2, 0.15)} />
        <Mtn digits={[1, 3, 8, 6, 0]} t0={L(2, 0.5)} label={{ text: '13860', at: L(2, 0.5) }} op={(ff) => F(ff, L(2, 0.45), 8) * (1 - F(ff, L(4, 0.0), 10))} ov={(i, ff) => (i === 4 ? { stroke: OK, fill: 'rgba(33,196,93,0.2)', glow: ff > L(3, 0.4) ? pulse(ff, L(3, 0.4), 40) : 0 } : undefined)} ground={false} />
      </Stage>
      <TrapCard y={110} start={L(0, 0.2)} title="D · 0 allowed on either side"><Tex tex={S`252 \times 14 = 3528`} size={56} /></TrapCard>
      <TrapCard y={280} start={L(2, 0.1)} title="A · no zeros at all"><Tex tex={S`126 \times 14 = 1764`} size={56} /></TrapCard>
      <TrapCard y={450} start={L(4, 0.15)} title="E · adds the bad ones"><Tex tex={S`3528 \textcolor{#ef4343}{+} 882 = 4410`} size={56} /></TrapCard>
      <Tx x={1620} y={470} start={L(4, 0.6)} size={34} w={240} color={OK} align="center">should be</Tx>
      <MinusBadge x={1740} y={540} start={L(4, 0.65)} />
      <TrapCard y={620} start={L(5, 0.1)} h={220} title="B · too small">
        <div style={{ lineHeight: 1.1 }}>
          <Tex tex={S`2268 = 1764 + 504`} size={54} />
        </div>
        <FadeIn start={L(5, 0.55)}><Tex tex={S`\textcolor{#ef4343}{504} < \textcolor{#21c45d}{882}`} size={54} /></FadeIn>
      </TrapCard>
      <Tx x={770} y={640} start={L(3, 0.45)} end={L(4, 0.0)} size={48} w={170} align="center" color={OK}>fine!</Tx>
    </>
  );
};

const MinusBadge: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 30, top: y - 30, width: 60, height: 60, borderRadius: '50%', background: OK, opacity: o }}>
      <div style={{ position: 'absolute', left: 14, top: 26, width: 32, height: 8, borderRadius: 4, background: '#fff' }} />
    </div>
  );
};

const FadeIn: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: F(f, start, 12) }}>{children}</div>;
};

const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Mtn digits={[1, 4, 9, 0]} xs={XS4} t0={L(0, 0.1)} step={8} label={{ text: '1490', at: L(0, 0.6), x: 390, y: 215 }} />
      </Stage>
      <Tx x={1000} y={150} start={L(0, 0.3)} size={52} box edge={GRN}>Same rules, but <span style={{ color: GRN }}>FOUR</span> digits. How many four-digit peak numbers are there?</Tx>
      {F(f, L(1, 0.2), 12) > 0 && <div style={{ position: 'absolute', left: 1200, top: 430, width: 500, textAlign: 'center', fontSize: 280, fontWeight: 900, color: RED, opacity: F(f, L(1, 0.2), 12), transform: `scale(${0.7 + 0.3 * pop(f, L(1, 0.2))})` }}>?</div>}
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Mtn digits={[1, 4, 9, 0]} xs={XS4} label={{ text: '1490', at: -50, x: 390, y: 215 }} />
    </Stage>
    <Tx x={1000} y={110} start={-30} size={42} box>Four-digit peak numbers: how many?</Tx>
    <Countdown scene={scene} seconds={5} x={1430} y={520} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const chips: ChipSpec[] = [
    { labels: [{ at: -50, text: '1' }] },
    { labels: [{ at: -50, text: '4' }] },
    { labels: [{ at: -50, text: '7' }, { at: L(2, 0.1), text: '0', red: true }] },
  ];
  return (
    <>
      <Board
        start={-20}
        top="9"
        chips={chips}
        toggles={[L(0, 0.1), L(0, 0.55)]}
        lock={{ i: 2, at: L(2, 0.35) }}
        emptyX={{ tray: 'L', at: L(3, 0.6), end: L(4, 0.0) }}
        cfgs={[
          { at: -50, sides: ['row', 'row', 'row'] },
          { at: L(0, 0.55), sides: ['L', 'L', 'R'] },
          { at: L(1, 0.0), sides: ['row', 'row', 'row'] },
          { at: L(2, 0.35), sides: ['row', 'row', 'R'] },
          { at: L(3, 0.55), sides: ['R', 'R', 'R'] },
          { at: L(4, 0.05), sides: ['L', 'R', 'R'] },
        ]}
      />
      <Eq x={1000} y={105} start={L(0, 0.45)} tex={S`2^3 - 2 = 6`} size={52} />
      <Eq x={1000} y={175} start={L(1, 0.1)} tex={S`\dbinom{9}{4} = 126`} size={52} />
      <Eq x={1000} y={335} start={L(1, 0.5)} tex={S`126 \times 6 = 756`} size={52} />
      <Eq x={1000} y={415} start={L(2, 0.4)} tex={S`\dbinom{9}{3} = 84`} size={52} />
      <Eq x={1000} y={565} start={L(3, 0.3)} tex={S`2^2 - 1 = 3`} size={52} />
      <Eq x={1000} y={650} start={L(3, 0.75)} tex={S`84 \times 3 = 252`} size={52} />
      <Eq x={1000} y={745} start={L(4, 0.4)} tex={S`756 + 252 = 1008`} size={58} color={OK} box edge={OK} />
      <Chime at={endOf(scene, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const zov = (i: number, ff: number): TileOv | undefined => {
    if (i !== 4) return undefined;
    const a = L(1, 0.1);
    if (ff < a) return undefined;
    const green = ff > a + 45;
    return { stroke: green ? OK : RED, fill: green ? 'rgba(33,196,93,0.2)' : 'rgba(239,67,67,0.14)', glow: pulse(ff, a, 90) };
  };
  return (
    <>
      <Stage>
        <Mtn digits={[1, 3, 8, 6, 0]} label={{ text: '13860', at: -50 }} sidesAt={-30} ov={zov} />
      </Stage>
      <Tx x={1000} y={130} start={L(0, 0.1)} size={54} box edge={GRN}>Shape forces the order</Tx>
      <Tx x={1000} y={270} start={L(0, 0.45)} size={54}>→ choose the <span style={{ color: GRN }}>SET</span>,</Tx>
      <Tx x={1000} y={355} start={L(0, 0.7)} size={54}>→ then each digit's <span style={{ color: VIO }}>SIDE</span></Tx>
      <Tx x={1000} y={520} start={L(1, 0.2)} size={48} box edge={RED}>Watch the one that <span style={{ color: RED }}>breaks the rule</span>: a 0 in front.</Tx>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 Practice" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 13860 mountain, the 0 tile in question. No answer, no choices.
export const Thumb: React.FC = () => {
  const ds = [1, 3, 8, 6, 0];
  const xs = [195, 320, 445, 570, 695];
  const T = 112;
  const y = (d: number) => 560 - 44 * d;
  const pts = ds.map((d, i) => [xs[i], y(d)] as [number, number]);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Where</span>, <span key="b">Does <span style={{ color: RED }}>0</span></span>, <span key="c">Go?</span>]}>
      <svg viewBox="0 70 780 560" style={{ width: '100%', height: '100%' }}>
        <line x1={20} y1={640} x2={760} y2={640} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
        <polyline points={`70,${y(0)} ${pts.map((p) => p.join(',')).join(' ')}`} fill="none" stroke={GRN} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        <line x1={70} y1={y(0)} x2={pts[0][0]} y2={pts[0][1]} stroke={RED} strokeWidth={8} strokeDasharray="6 16" strokeLinecap="round" />
        <g>
          <rect x={70 - T / 2} y={y(0) - T / 2} width={T} height={T} rx={20} fill="rgba(239,67,67,0.06)" stroke={RED} strokeWidth={6} strokeDasharray="14 10" />
          <text x={70} y={y(0) + 4} fontSize={78} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={RED} opacity={0.55}>0</text>
        </g>
        {ds.map((d, i) => {
          const summit = d === 8;
          const zero = i === 4;
          return (
            <g key={i}>
              <rect x={xs[i] - T / 2} y={y(d) - T / 2} width={T} height={T} rx={20} fill={summit ? GRN : '#fff'} stroke={zero ? RED : summit ? '#0a9e68' : INK} strokeWidth={zero ? 10 : 5} />
              <text x={xs[i]} y={y(d) + 4} fontSize={82} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={summit ? '#fff' : zero ? RED : INK}>{d}</text>
            </g>
          );
        })}
        <line x1={xs[2]} y1={y(8) - T / 2} x2={xs[2]} y2={y(8) - T / 2 - 62} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <polygon points={`${xs[2]},${y(8) - T / 2 - 62} ${xs[2] + 54},${y(8) - T / 2 - 40} ${xs[2]},${y(8) - T / 2 - 18}`} fill={AMB} />
        <g transform={`translate(${xs[4] + 52} ${y(0) - 62})`}>
          <circle r={36} fill={RED} stroke="#fff" strokeWidth={5} />
          <text x={0} y={3} fontSize={52} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill="#fff">?</text>
        </g>
        <g transform={`translate(${70 + 46} ${y(0) - 62})`}>
          <circle r={30} fill={RED} stroke="#fff" strokeWidth={5} opacity={0.7} />
          <text x={0} y={3} fontSize={44} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill="#fff" opacity={0.8}>?</text>
        </g>
      </svg>
    </ThumbFrame>
  );
};
