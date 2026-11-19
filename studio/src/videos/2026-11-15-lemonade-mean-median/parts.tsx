import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-15-lemonade-mean-median';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const MEAN = C.primary; // mean = green
export const MED = C.violet; // median = purple
export const SAT = '#f59e0b'; // Saturday's number s = amber
export const RED = C.red;
export const OK = C.green;
export const MUTED = C.muted;
export const BAR = '#cdd2de';
export const BAR_LINE = '#9aa3b5';
export const SAT_SOFT = 'rgba(245, 158, 11, 0.16)';
export const MED_SOFT = 'rgba(123, 97, 255, 0.14)';
export const MEAN_SOFT = 'rgba(12, 194, 129, 0.14)';
export const RED_SOFT = 'rgba(239, 67, 67, 0.12)';
export const OK_SOFT = 'rgba(33, 196, 93, 0.16)';

export const VALS = [14, 20, 11, 20, 15]; // Mon..Fri
export const SORTED = [11, 14, 15, 20, 20];

export const cv = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
/** 0 -> 1 -> 0 bump over ~16 frames from t0 (for "pulse on the spoken word"). */
export const bump = (f: number, t0: number, len = 18) => Math.sin(Math.PI * cv((f - t0) / len, 0, 1));

// ---------------- svg text ----------------
export const Lbl: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number; sc?: number }> = ({ x, y, text, color = C.ink, size = 52, o = 1, anchor = 'middle', weight = 900, sc = 1 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={o}>
      <text x={0} y={0} fill={color} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central">
        {text}
      </text>
    </g>
  );

// ---------------- the bar graph (bank figure, redrawn) ----------------
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export type BarProps = {
  ox: number;
  oy: number;
  k: number;
  vals?: number[];
  o?: number;
  pulse?: (i: number) => number;
  sat?: 'none' | 'dashed' | 's';
  satO?: number;
  satPulse?: number;
  satH?: number;
  hl?: number; // weekday bar index highlighted amber
  valSize?: number;
  daySize?: number;
  tickSize?: number;
  days?: boolean;
  ticks?: boolean;
  satText?: string;
};
export const BarGroup: React.FC<BarProps> = ({ ox, oy, k, vals = VALS, o = 1, pulse, sat = 'none', satO = 1, satPulse = 0, satH = 22, hl, valSize = 56, daySize = 48, tickSize = 48, days = true, ticks = true, satText }) => {
  const X = (u: number) => ox + u * k;
  const Y = (c: number) => oy - c * 6.4 * k;
  const bw = 30 * k;
  return (
    <g opacity={o}>
      {[0, 5, 10, 15, 20, 25].map((g) => (
        <g key={g}>
          <line x1={X(62)} x2={X(384)} y1={Y(g)} y2={Y(g)} stroke={g === 0 ? BAR_LINE : '#d9dde8'} strokeWidth={g === 0 ? 5 : 3} />
          {ticks && <Lbl x={X(56)} y={Y(g)} text={String(g)} anchor="end" size={tickSize} weight={700} color={MUTED} />}
        </g>
      ))}
      {vals.map((v, i) => {
        const left = X(74 + 54 * i);
        const h = v * 6.4 * k;
        const on = hl === i;
        const p = pulse ? pulse(i) : 0;
        return (
          <g key={i}>
            <rect x={left} y={oy - h} width={bw} height={h} rx={6} fill={on ? SAT_SOFT : BAR} stroke={on ? SAT : BAR_LINE} strokeWidth={on ? 6 : 3} />
            <Lbl x={left + bw / 2} y={oy - h - valSize * 0.7} text={String(Math.round(v))} size={valSize} color={on || p > 0.05 ? (on ? SAT : C.blue) : C.ink} sc={1 + 0.3 * p} />
            {days && <Lbl x={left + bw / 2} y={oy + daySize * 0.85} text={DAYS[i]} size={daySize} weight={800} color={on ? SAT : C.ink} />}
          </g>
        );
      })}
      {sat !== 'none' && satO > 0 && (
        <g opacity={satO}>
          <rect x={X(344) - 3 * satPulse} y={oy - satH * 6.4 * k - 3 * satPulse} width={bw + 6 * satPulse} height={satH * 6.4 * k + 3 * satPulse} rx={6} fill={SAT_SOFT} stroke={SAT} strokeWidth={6 + 3 * satPulse} strokeDasharray="16 12" />
          <Lbl x={X(344) + bw / 2} y={oy - satH * 6.4 * k * 0.5} text={satText ?? (sat === 's' ? 's' : '?')} size={sat === 's' ? 84 : 92} color={SAT} />
          {days && <Lbl x={X(344) + bw / 2} y={oy + daySize * 0.85} text="Sat" size={daySize} weight={800} color={SAT} />}
        </g>
      )}
    </g>
  );
};

// ---------------- HTML helpers ----------------
export const Chip: React.FC<{ x: number; y: number; start: number; color?: string; bg?: string; size?: number; pad?: number; end?: number; solid?: boolean; round?: number; children: React.ReactNode }> = ({ x, y, start, color = C.ink, bg = C.card, size = 52, pad = 30, end, solid = false, round = 999, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: solid ? color : bg, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: round, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
      {children}
    </div>
  );
};

/** Chip that holds a KaTeX expression. */
export const TexChip: React.FC<{ x: number; y: number; start: number; tex: string; color: string; bg?: string; size?: number; end?: number; solid?: boolean; pad?: number }> = ({ x, y, start, tex, color, bg, size = 64, end, solid, pad = 30 }) => (
  <Chip x={x} y={y} start={start} color={color} bg={bg} end={end} solid={solid} pad={pad} round={36}>
    <Tex tex={tex} size={size} color={solid ? '#fff' : C.ink} />
  </Chip>
);

export const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number; w?: number; box?: string; o?: number }> = ({ x, y, tex, start, size = 64, color, end, box, o = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) * o;
  if (p <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: p, transform: `translateY(${(1 - p) * 16}px)`, ...(box ? { border: `6px solid ${box}`, background: OK_SOFT, borderRadius: 24, padding: '2px 26px' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const TextRow: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; end?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, size = 48, color = C.ink, weight = 800, end, w, align = 'left', children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (p <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}>
      {children}
    </div>
  );
};

/** Fades a block of HTML in at `from` and out at `to`. */
export const WinD: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to !== undefined ? fadeTo(f, to, 0, 10) : 1);
  if (o <= 0.001) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
export const WinG: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to !== undefined ? fadeTo(f, to, 0, 10) : 1);
  if (o <= 0.001) return null;
  return <g opacity={o}>{children}</g>;
};

/** Answer chip with the chime (the chime sits at `start`, so pass the END of the line). */
export const AnsChip: React.FC<{ x: number; y: number; start: number; size?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, size = 72, w = 1000, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, display: 'flex', justifyContent: 'center' }}>
          <div style={{ background: OK, color: '#fff', borderRadius: 999, padding: '8px 48px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 12px 32px rgba(33,196,93,0.35)' }}>{children}</div>
        </div>
      )}
    </>
  );
};

// ---------------- choices + question card ----------------
const CHOICES = ['7', '17', '25', '32', '42'];
export const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; size?: number; gap?: number; hi?: number; hiStart?: number; o?: number; bad?: number[] }> = ({ x, y, start, pulse, size = 52, gap = 14, hi, hiStart = 0, o = 1, bad = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: o }}>
      {CHOICES.map((v, i) => {
        const on = pulse ? bump(f, pulse(i), 22) : 0;
        const win = hi === i ? ease(f, hiStart, 10) : 0;
        const lost = bad.includes(i) ? 0.35 : 1;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), opacity: ease(f, start(i), 10) * lost, background: win > 0.02 ? OK : C.card, color: win > 0.02 ? '#fff' : C.ink, borderRadius: 18, padding: '4px 18px', fontSize: size, fontWeight: 800, boxShadow: on > 0.05 ? `0 0 0 ${6 * on}px ${C.blue}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.06 * on + 0.08 * win})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: win > 0.02 ? '#fff' : MUTED, fontSize: size * 0.62, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const ColMark: React.FC<{ on: number; bg: string; children: React.ReactNode }> = ({ on, bg, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${bg}, ${bg})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>;
};

export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; o?: number; m?: [number, number, number] }> = ({ x, y, w, size = 40, start = 0, o = 1, m = [-999, -999, -999] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '24px 36px', fontSize: size, fontWeight: 600, lineHeight: 1.36, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>
      The bar graph shows the cups of lemonade Jo sold each day from Monday to Friday. She sold a <ColMark on={m[0]} bg={SAT_SOFT}>whole number of cups on Saturday</ColMark> too. For the six days, <ColMark on={m[1]} bg={C.primarySoft}>the mean number of cups sold equals the median</ColMark>. What is <ColMark on={m[2]} bg={MED_SOFT}>the sum of all the possible numbers of cups</ColMark> she sold on Saturday?
    </div>
  );
};

// ---------------- the sorted tile row ----------------
export const PITCH = 160;
export const TILE_W = 140;
export const TILE_H = 120;
export type Tile = { key: string; label: string; slot: number; kind: 'grey' | 'amber'; o?: number; sc?: number };

/** Slots of the five sorted weekday tiles when s sits at continuous slot w (0..5). */
export const weekSlot = (r: number, w: number) => r + cv(r + 1 - w, 0, 1);

export const tilesAt = (vals: number[], w: number, sLabel: string, sO = 1, sc = 1, wo = 1): Tile[] => [
  ...vals.map((v, r): Tile => ({ key: `v${r}`, label: String(v), slot: weekSlot(r, w), kind: 'grey', o: wo })),
  { key: 's', label: sLabel, slot: w, kind: 'amber', o: sO, sc },
];

/** Piecewise slot path for s: list of [frame, slot]; between entries it holds, then eases over `dur` frames. */
export const hop = (f: number, steps: [number, number][], dur = 12) => {
  let w = steps[0][1];
  for (let i = 1; i < steps.length; i++) w = lerp(w, steps[i][1], ease(f, steps[i][0], dur));
  return w;
};

export const TileRow: React.FC<{ x: number; y: number; tiles: Tile[]; ring?: number; empty?: number; sSlotDash?: number }> = ({ x, y, tiles, ring = 0, empty = 1, sSlotDash = 0 }) => (
  <>
    {empty > 0 &&
      [0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * PITCH, top: y, width: TILE_W, height: TILE_H, borderRadius: 22, border: `4px dashed ${i === 5 && sSlotDash > 0 ? SAT : C.line}`, opacity: empty, background: i === 5 && sSlotDash > 0 ? SAT_SOFT : 'transparent' }} />
      ))}
    {tiles.map((t) => {
      const o = t.o ?? 1;
      if (o <= 0.001) return null;
      const near = Math.round(t.slot);
      const ringOn = ring > 0.02 && (near === 2 || near === 3);
      const amber = t.kind === 'amber';
      return (
        <div
          key={t.key}
          style={{
            position: 'absolute',
            left: x + t.slot * PITCH,
            top: y,
            width: TILE_W,
            height: TILE_H,
            borderRadius: 22,
            background: amber ? SAT : '#e4e8f1',
            color: amber ? '#fff' : C.ink,
            fontSize: 68,
            fontWeight: 900,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: o,
            transform: `scale(${t.sc ?? 1})`,
            boxShadow: ringOn ? `0 0 0 ${8 * ring}px ${MED}` : '0 6px 16px rgba(30,40,80,0.10)',
            fontStyle: amber && t.label === 's' ? 'italic' : 'normal',
          }}
        >
          {t.label}
        </div>
      );
    })}
  </>
);

/** Purple bracket under slots 2 and 3 (the middle pair). */
export const Bracket: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0.001) return null;
  return <div style={{ position: 'absolute', left: x + 2 * PITCH, top: y, width: PITCH + TILE_W, height: 26, borderBottom: `8px solid ${MED}`, borderLeft: `8px solid ${MED}`, borderRight: `8px solid ${MED}`, borderRadius: '0 0 16px 16px', opacity: p, transform: `scaleX(${0.6 + 0.4 * p})`, transformOrigin: 'center' }} />;
};

// ---------------- case tabs ----------------
const TAB_TEX = ['s \\le 14', '14 \\le s \\le 20', 's \\ge 20'];
const TAB_W = [250, 400, 250];
export const Tabs: React.FC<{ x: number; y: number; active: number; start: number[]; state?: ('none' | 'bad' | 'good')[]; tabSize?: number }> = ({ x, y, active, start, state = [], tabSize = 52 }) => {
  const f = useCurrentFrame();
  let left = x;
  return (
    <>
      {TAB_TEX.map((t, i) => {
        const l = left;
        left += TAB_W[i] + 20;
        const p = ease(f, start[i], 10);
        if (p <= 0.001) return null;
        const st = state[i] ?? 'none';
        const on = active === i;
        const col = st === 'bad' ? RED : st === 'good' ? OK : on ? C.blue : MUTED;
        return (
          <div key={i} style={{ position: 'absolute', left: l, top: y, width: TAB_W[i], height: 64, borderRadius: 22, border: `5px solid ${col}`, background: st === 'bad' ? RED_SOFT : st === 'good' ? OK_SOFT : on ? C.blue : C.card, color: on && st === 'none' ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, opacity: p * (on || st !== 'none' ? 1 : 0.7), transform: `translateY(${(1 - p) * 14}px)`, boxShadow: on ? '0 8px 20px rgba(60,131,246,0.28)' : 'none' }}>
            <Tex tex={t} size={tabSize} />
            {st === 'bad' && <span style={{ color: RED, fontSize: 52, fontWeight: 900 }}>✗</span>}
            {st === 'good' && <span style={{ color: OK, fontSize: 52, fontWeight: 900 }}>✓</span>}
          </div>
        );
      })}
    </>
  );
};

/** A small label that slides from (x, y1) to (x, y2) with the operation applied between two rows. */
export const Travel: React.FC<{ x: number; y1: number; y2: number; start: number; tex: string; color?: string }> = ({ x, y1, y2, start, tex, color = MEAN }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 22);
  const o = Math.min(ease(f, start, 6), 1 - ease(f, start + 30, 12));
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: lerp(y1, y2, p), opacity: o, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={60} color={color} />
    </div>
  );
};

/** Half-full cup (the "half a cup?" icon). */
export const Cup: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${x} ${y})`}>
      <path d="M-50 -70 L50 -70 L36 70 L-36 70 Z" fill="#fff" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
      <path d="M-43 0 L43 0 L36 70 L-36 70 Z" fill="#fde68a" stroke="none" />
      <path d="M-50 -70 L50 -70 L36 70 L-36 70 Z" fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    </g>
  );

export const Bad: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 30 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={s * 1.25} fill={RED} />
      <g stroke="#fff" strokeWidth={s * 0.3} strokeLinecap="round">
        <line x1={x - s * 0.5} y1={y - s * 0.5} x2={x + s * 0.5} y2={y + s * 0.5} />
        <line x1={x + s * 0.5} y1={y - s * 0.5} x2={x - s * 0.5} y2={y + s * 0.5} />
      </g>
    </g>
  );

export const Good: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 30 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={s * 1.25} fill={OK} />
      <path d={`M ${x - s * 0.55} ${y + s * 0.05} L ${x - s * 0.1} ${y + s * 0.5} L ${x + s * 0.6} ${y - s * 0.45}`} stroke="#fff" strokeWidth={s * 0.3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

export { clamp };
