import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ease, pop, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { interpolate } from 'remotion';

export const SLUG = '2026-12-21-five-digits-make-twenty';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const RED = C.red;
export const NAVY = '#1e3a8a';
export const MARBLE = C.blue;
export const SPARE = C.amber;

export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const NEVER = 1e9;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const tR = (s: string) => `{\\color{#ef4343}${s}}`;
export const tG = (s: string) => `{\\color{#21c45d}${s}}`;

/** Plays the answer chime (timed by the caller to the END of the line). */
export const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------------------------------------------------------------- generic bits
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 700, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; solid?: boolean; end?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 44, solid, end, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.7 + 0.3 * Math.min(1.1, pop(f, start, fps))})`, transformOrigin: 'left center', whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number; end?: number }> = ({ x, y, ok, start, size = 56, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; w?: number; box?: string; glow?: number }> = ({ x, y, tex, start, end, size = 56, color, w, box, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: w ? x - w / 2 : x, top: y, width: w, display: 'flex', justifyContent: w ? 'center' : undefined, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.06 * g})`, ...(box ? { border: `5px solid ${box}`, background: `${box}22`, borderRadius: 16, padding: '0 16px' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: 800 }}>
      {children}
    </span>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; h?: number; size?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, h, size = 48, start, end, color, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.3, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...(color ? { border: `5px solid ${color}` } : {}) }}>
      {children}
    </div>
  );
};

export const QuestionCard: React.FC<{ x: number; y: number; w: number; size?: number; hl?: number[]; qs?: string }> = ({ x, y, w, size = 54, hl = [NEVER, NEVER] }) => (
  <Card x={x} y={y} w={w} size={size} start={0}>
    How many positive integers <Hl on={hl[0]}>less than 100,000</Hl> have digits that <Hl on={hl[1]}>add up to 20</Hl>?
  </Card>
);

const CH = ['5601', '5621', '5631', '5641', '10,626'];
export const ChoicePills: React.FC<{ x: number; y: number; start: (i: number) => number; always?: boolean; size?: number; gap?: number; green?: number }> = ({ x, y, start, always, size = 46, gap = 22, green }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => {
        const on = i === 2 && green !== undefined ? ease(f, green, 10) : 0;
        const o = always ? 1 : ease(f, start(i), 10);
        return (
          <div key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 20}px)`, background: on > 0.5 ? C.green : C.card, color: on > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 24px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on > 0.5 ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** Big red X (two strokes drawn on), optionally flying in from (fx, fy). */
export const XMark: React.FC<{ cx: number; cy: number; size: number; start: number; end?: number; from?: [number, number]; color?: string }> = ({ cx, cy, size, start, end, from, color = RED }) => {
  const f = useCurrentFrame();
  const fly = from ? ease(f, start, 14) : 1;
  const px = from ? from[0] + (cx - from[0]) * fly : cx;
  const py = from ? from[1] + (cy - from[1]) * fly : cy;
  const d = ease(f, start + (from ? 12 : 0), 10);
  const o = f < start ? 0 : end === undefined ? 1 : 1 - ease(f, end, 8);
  if (o <= 0) return null;
  const h = size / 2;
  return (
    <svg style={{ position: 'absolute', left: px - h, top: py - h, opacity: o }} width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <path d={`M ${size * 0.1} ${size * 0.1} L ${size * 0.1 + size * 0.8 * d} ${size * 0.1 + size * 0.8 * d}`} stroke={color} strokeWidth={size / 16} strokeLinecap="round" />
      <path d={`M ${size * 0.9} ${size * 0.1} L ${size * 0.9 - size * 0.8 * d} ${size * 0.1 + size * 0.8 * d}`} stroke={color} strokeWidth={size / 16} strokeLinecap="round" />
    </svg>
  );
};

/** A fill card: "10 10 0 0 0", numbers over 9 in red. */
export const FillCard: React.FC<{ x: number; y: number; w: number; h: number; vals: number[]; start: number; end?: number; size?: number; color?: string; sep?: string }> = ({ x, y, w, h, vals, start, end, size = 48, color, sep = '·' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: size, fontWeight: 900, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, boxShadow: '0 4px 16px rgba(30,40,80,0.1)', whiteSpace: 'nowrap', ...(color ? { border: `4px solid ${color}` } : {}) }}>
      {vals.map((v, i) => (
        <span key={i} style={{ color: v > 9 ? RED : C.ink }}>
          {i > 0 && <span style={{ color: C.muted, margin: '0 4px' }}>{sep}</span>}
          {v}
        </span>
      ))}
    </div>
  );
};

// ---------------------------------------------------------------- the jars
export const JX5 = [460, 680, 900, 1120, 1340];
export const JX4 = [630, 850, 1070, 1290];
export const JTOP = 300;
export const JBOT = 700;
const JW = 156;
const MS = 44; // marble spacing
export const CAPY = JBOT - 8 - 3 * MS - 4; // the dashed "9" line
export const marblePos = (x: number, i: number): [number, number] => [x - MS + MS * (i % 3), JBOT - 30 - MS * Math.floor(i / 3)];

const Marble: React.FC<{ cx: number; cy: number; color: string; s?: number; o?: number; r?: number }> = ({ cx, cy, color, s = 1, o = 1, r = 20 }) => (
  <g opacity={o} transform={`translate(${cx} ${cy}) scale(${s})`}>
    <circle r={r} fill={color} stroke="#fff" strokeWidth={2} />
    <circle cx={-r * 0.3} cy={-r * 0.35} r={r * 0.28} fill="#fff" opacity={0.55} />
  </g>
);

/**
 * Jars with marbles. counts[j] marbles in jar j (the 10th and up are red; `redAll` makes every marble in that jar red).
 * Marbles pop in from `start` (staggered) or, with `drop`, fall in from above. The jars fade out from `end`; the marbles
 * disappear at `marblesEnd` (another component takes over, e.g. MorphRow).
 */
export const JarRow: React.FC<{
  xs?: number[]; counts: number[]; start?: number; stagger?: number; end?: number; marblesEnd?: number; redAll?: number[]; drop?: boolean;
  digits?: boolean; digitStart?: number; pulse?: number; flash?: [number, number][]; dim?: number[]; capLabel?: boolean; digitSize?: number;
}> = ({ xs = JX5, counts, start = -999, stagger = 2, end, marblesEnd, redAll = [], drop, digits, digitStart = -999, pulse, flash = [], dim = [], capLabel = true, digitSize = 76 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (o <= 0) return null;
  const pulseW = pulse === undefined ? 0 : Math.max(0, Math.sin(((f - pulse) / 30) * Math.PI * 2.5)) * (f > pulse && f < pulse + 48 ? 1 : 0);
  let k = 0;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
        {xs.map((x, j) => {
          const fl = flash.find(([a]) => a === j);
          const fv = fl ? Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - fl[1]) / 24)) * Math.PI) - 0.001) : 0;
          return (
            <g key={j} opacity={dim.includes(j) ? 0.35 : 1}>
              <path d={`M ${x - JW / 2} ${JTOP} V ${JBOT - 16} Q ${x - JW / 2} ${JBOT} ${x - JW / 2 + 16} ${JBOT} H ${x + JW / 2 - 16} Q ${x + JW / 2} ${JBOT} ${x + JW / 2} ${JBOT - 16} V ${JTOP}`} fill={fv > 0 ? 'rgba(239,67,67,0.14)' : '#fff'} stroke={fv > 0 ? RED : C.ink} strokeWidth={6 + 4 * fv} strokeLinejoin="round" />
              <line x1={x - JW / 2 - 14} x2={x + JW / 2 + 14} y1={CAPY} y2={CAPY} stroke={RED} strokeWidth={4 + 6 * pulseW} strokeDasharray="14 10" />
            </g>
          );
        })}
        {capLabel && <text x={xs[0] - JW / 2 - 24} y={CAPY + 16} textAnchor="end" fontSize={52} fontWeight={900} fill={RED}>9</text>}
        {counts.map((n, j) =>
          range(n).map((i) => {
            const [cx, cy] = marblePos(xs[j], i);
            const idx = k++;
            if (marblesEnd !== undefined && f >= marblesEnd) return null;
            const t = start + idx * stagger;
            const col = i >= 9 || redAll.includes(j) ? RED : MARBLE;
            if (drop) {
              const p = ease(f, t, 16);
              return <Marble key={`${j}-${i}`} cx={cx} cy={cy - (1 - p) * 420} color={col} o={p > 0 ? 1 : 0} />;
            }
            return <Marble key={`${j}-${i}`} cx={cx} cy={cy} color={col} s={pop(f, t, fps)} />;
          }),
        )}
      </svg>
      {digits && (
        <div style={{ opacity: o * ease(f, digitStart, 10) }}>
          {counts.map((n, j) => (
            <div key={j} style={{ position: 'absolute', left: xs[j] - 90, top: JBOT + 24, width: 180, textAlign: 'center', fontSize: digitSize, fontWeight: 900, color: n > 9 ? RED : C.ink, lineHeight: 1.1 }}>{n}</div>
          ))}
        </div>
      )}
    </>
  );
};

// ---------------------------------------------------------------- marbles in a row with dividers
export const SP = 56;
/** Row layout of a fill: marbles and dividers, e.g. [0,9,9,2,0] -> D 9m D 9m D 2m D. Returns slot index per marble and per divider. */
export const rowSlots = (counts: number[]) => {
  const marbles: { jar: number; i: number; slot: number }[] = [];
  const dividers: number[] = [];
  let s = 0;
  counts.forEach((n, j) => {
    for (let i = 0; i < n; i++) marbles.push({ jar: j, i, slot: s++ });
    if (j < counts.length - 1) dividers.push(s++);
  });
  return { marbles, dividers, total: s };
};
const slotX = (s: number, total: number) => 960 - (total * SP) / 2 + SP / 2 + s * SP;

/** Marbles travel from their jar positions into a row with dividers (from `start`, over `dur`). */
export const MorphRow: React.FC<{ counts: number[]; xs?: number[]; start: number; dur?: number; y: number; end?: number; glow?: number; redFrom?: number }> = ({ counts, xs = JX5, start, dur = 36, y, end, glow, redFrom = 9 }) => {
  const f = useCurrentFrame();
  const { marbles, dividers, total } = rowSlots(counts);
  const t = ease(f, start, dur);
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 40)) * Math.PI * 2) * 0.5 + 0.5;
  const gl = glow === undefined || f < glow ? 0 : g;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      {dividers.map((s, i) => {
        const dx = slotX(s, total);
        const p = ease(f, start + dur * 0.7 + i * 4, 10);
        return <rect key={i} x={dx - 7} y={y - 44 - gl * 8} width={14} height={88 + gl * 16} rx={7} fill={C.violet} opacity={p} />;
      })}
      {marbles.map((m, k) => {
        const [sx, sy] = marblePos(xs[m.jar], m.i);
        const tx = slotX(m.slot, total);
        const lift = Math.sin(t * Math.PI) * -90;
        return <Marble key={k} cx={sx + (tx - sx) * t} cy={sy + (y - sy) * t + lift} color={m.i >= redFrom ? RED : MARBLE} />;
      })}
    </svg>
  );
};

/** A static row of `m` marbles (grey/blue) followed by `d` dividers: "10 marbles + 4 dividers". */
export const MiniRow: React.FC<{ m: number; d: number; y: number; start: number; end?: number; sp?: number; color?: string }> = ({ m, d, y, start, end, sp = 60, color = MARBLE }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const total = m + d;
  // dividers spread between marbles: after 2, 5, 7, 9 marbles for illustration
  const divAfter = [2, 5, 7, 9].slice(0, d);
  const slots: ('m' | 'd')[] = [];
  for (let i = 1; i <= m; i++) {
    slots.push('m');
    if (divAfter.includes(i)) slots.push('d');
  }
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      {slots.map((s, i) => {
        const x = 960 - (total * sp) / 2 + sp / 2 + i * sp;
        const p = ease(f, start + i * 2, 10);
        return s === 'm' ? <Marble key={i} cx={x} cy={y} color={color} s={p} r={22} /> : <rect key={i} x={x - 7} y={y - 46} width={14} height={92} rx={7} fill={C.violet} opacity={p} />;
      })}
    </svg>
  );
};

export const interp = (f: number, a: number[], b: number[]) => interpolate(f, a, b, clamp);
