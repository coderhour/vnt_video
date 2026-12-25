import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ease, pop, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { interpolate } from 'remotion';

export const SLUG = '2026-12-25-five-dice-fifteen-with-one';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const RED = C.red;
export const NAVY = '#1e3a8a';
export const VIOLET = C.violet;
export const AMBER = C.amber;
export const GROUPS = ['#7b61ff', '#3c83f6', '#f59f0a', '#e255a1', '#14b8a6'];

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


// ---------------------------------------------------------------- question card + choices
export const QuestionCard: React.FC<{ x: number; y: number; w: number; size?: number; hl?: number[]; note?: boolean }> = ({ x, y, w, size = 50, hl = [NEVER, NEVER], note = true }) => (
  <Card x={x} y={y} w={w} size={size} start={0}>
    Five fair six-sided dice are rolled. In how many outcomes <Hl on={hl[0]}>is the sum 15</Hl> and <Hl on={hl[1]}>at least one die shows a 1</Hl>?
    {note && <div style={{ fontSize: size * 0.72, fontWeight: 700, color: C.muted }}>(Outcomes are ordered, so (1,2,3,4,5) differs from (5,4,3,2,1).)</div>}
  </Card>
);

const CH = ['121', '500', '530', '560', '651'];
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

// ---------------------------------------------------------------- dice
const PIPS: Record<number, [number, number][]> = {
  1: [[0.5, 0.5]],
  2: [[0.28, 0.28], [0.72, 0.72]],
  3: [[0.28, 0.28], [0.5, 0.5], [0.72, 0.72]],
  4: [[0.28, 0.28], [0.72, 0.28], [0.28, 0.72], [0.72, 0.72]],
  5: [[0.28, 0.28], [0.72, 0.28], [0.5, 0.5], [0.28, 0.72], [0.72, 0.72]],
  6: [[0.28, 0.28], [0.72, 0.28], [0.28, 0.5], [0.72, 0.5], [0.28, 0.72], [0.72, 0.72]],
};
/** SVG die centred at (cx, cy). v = 1..6 pips (a 1 is green); v > 6 or `num` shows the number; blank = red "?". */
export const DieG: React.FC<{ cx: number; cy: number; v: number; size?: number; bad?: boolean; blank?: boolean; tint?: string; num?: boolean }> = ({ cx, cy, v, size = 150, bad, blank, tint, num }) => {
  const h = size / 2;
  const green = v === 1 && !bad && !blank;
  const fill = bad ? '#fde8e8' : green ? '#0cc281' : '#fff';
  const stroke = bad ? RED : tint ?? (green ? '#08a06a' : C.ink);
  const pip = green ? '#fff' : C.ink;
  return (
    <g transform={`translate(${cx - h} ${cy - h})`}>
      <rect width={size} height={size} rx={size * 0.18} fill={fill} stroke={stroke} strokeWidth={size * (tint ? 0.05 : 0.04)} />
      {blank ? <text x={h} y={size * 0.73} textAnchor="middle" fontSize={size * 0.62} fontWeight={900} fill={RED}>?</text>
        : v > 6 || num ? <text x={h} y={size * 0.7} textAnchor="middle" fontSize={size * 0.55} fontWeight={900} fill={bad ? RED : C.ink}>{v}</text>
        : PIPS[v].map(([a, b], i) => <circle key={i} cx={a * size} cy={b * size} r={size * 0.085} fill={pip} />)}
    </g>
  );
};
/** A die in a scene: fades/pops in from `start`, out at `end`; slides from `from` if given. */
export const Die: React.FC<{ x: number; y: number; v: number; size?: number; start: number; end?: number; bad?: boolean; blank?: boolean; tint?: string; num?: boolean; from?: [number, number]; label?: React.ReactNode }> = ({ x, y, v, size = 150, start, end, bad, blank, tint, num, from, label }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const p = from ? ease(f, start, 18) : 1;
  const cx = from ? from[0] + (x - from[0]) * p : x;
  const cy = from ? from[1] + (y - from[1]) * p : y;
  const s = from ? 1 : 0.7 + 0.3 * Math.min(1.1, pop(f, start, fps));
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o, transform: `scale(${s})`, transformOrigin: `${cx}px ${cy}px` }} width={1920} height={1080}>
        <DieG cx={cx} cy={cy} v={v} size={size} bad={bad} blank={blank} tint={tint} num={num} />
      </svg>
      {label && <div style={{ position: 'absolute', left: cx - 100, top: cy + size / 2 + 4, width: 200, textAlign: 'center', fontSize: 44, fontWeight: 900, opacity: o, color: bad ? RED : C.ink }}>{label}</div>}
    </>
  );
};
/** A row of dice centred on x0. */
export const DiceRow: React.FC<{ vals: number[]; x0?: number; y: number; gap?: number; size?: number; start: number; stagger?: number; end?: number; bad?: number[]; tints?: boolean }> = ({ vals, x0 = 960, y, gap = 230, size = 130, start, stagger = 4, end, bad = [], tints }) => (
  <>
    {vals.map((v, i) => <Die key={i} x={x0 + (i - (vals.length - 1) / 2) * gap} y={y} v={v} size={size} start={start + i * stagger} end={end} bad={bad.includes(i)} tint={tints ? GROUPS[i] : undefined} />)}
  </>
);

// ---------------------------------------------------------------- dots and bars
export const PITCH = 110;
export const spotX = (n: number, i: number, cx = 960) => cx - ((n - 1) * PITCH) / 2 + PITCH * i;
export type Over = { color?: string; dy?: number; dx?: number; o?: number };
/** groups of a pattern: spot index ranges per group (empty group = between two bars). Returns centre x (px) per group. */
export const groupXs = (pat: string, cx = 960) => {
  const n = pat.length;
  const out: number[] = [];
  let a = 0;
  for (let i = 0; i <= n; i++) {
    if (i === n || pat[i] === '|') {
      out.push(i > a ? (spotX(n, a, cx) + spotX(n, i - 1, cx)) / 2 : a === 0 ? spotX(n, 0, cx) - PITCH / 2 : i === n ? spotX(n, n - 1, cx) + PITCH / 2 : (spotX(n, a - 1, cx) + spotX(n, a, cx)) / 2);
      a = i + 1;
    }
  }
  return out;
};
export const groupCounts = (pat: string) => pat.split('|').map((g) => g.length);
/** Row of dots (violet discs) and bars (amber lines). Dots pop from `start`, bars drop in from `barStart`. */
export const SpotRow: React.FC<{ pat: string; y?: number; start: number; stagger?: number; barStart?: number; tint?: boolean; over?: Record<number, Over>; ghost?: boolean; numbers?: boolean; end?: number; boxes?: [number, number, string?][]; empty?: boolean; cx?: number }> = ({ cx = 960, pat, y = 430, start, stagger = 2, barStart, tint, over = {}, ghost, numbers, end, boxes = [], empty }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = win(f, start - 4, end);
  if (o <= 0) return null;
  const n = pat.length;
  let g = 0;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      {boxes.map(([a, b, col], k) => (
        <rect key={k} x={spotX(n, a, cx) - 50} y={y - 78} width={spotX(n, b, cx) - spotX(n, a, cx) + 100} height={156} rx={26} fill="none" stroke={col ?? C.primary} strokeWidth={7} strokeDasharray="14 10" />
      ))}
      {pat.split('').map((c, i) => {
        const x = spotX(n, i, cx);
        const ov = over[i] ?? {};
        const gi = g;
        if (c === '|') g++;
        const t = c === '|' ? (barStart ?? start) + (pat.slice(0, i).split('|').length - 1) * 5 : start + i * stagger;
        const p = pop(f, t, fps);
        return (
          <g key={i} opacity={(ov.o ?? 1)} transform={`translate(${(ov.dx ?? 0)} ${ov.dy ?? 0})`}>
            {(ghost || empty) && <circle cx={x} cy={y} r={30} fill="none" stroke={C.line} strokeWidth={4} />}
            {numbers && <text x={x} y={y + 104} textAnchor="middle" fontSize={34} fontWeight={800} fill={C.muted}>{i + 1}</text>}
            {!empty && c === 'o' && <circle cx={x} cy={y} r={28 * Math.min(1, p)} fill={ov.color ?? (tint ? GROUPS[gi % 5] : VIOLET)} />}
            {!empty && c === '|' && f >= t && <rect x={x - 6} y={y - 60 - (1 - ease(f, t, 10)) * 120} width={12} height={120} rx={6} fill={ov.color ?? AMBER} />}
          </g>
        );
      })}
    </svg>
  );
};
/** Dice under the groups of a pattern: each die = `given` + the group's dots. */
export const GroupDice: React.FC<{ pat: string; given: number; y?: number; start: number; stagger?: number; end?: number; bad?: number[]; size?: number; tint?: boolean; hide?: number[]; cx?: number }> = ({ cx = 960, pat, given, y = 620, start, stagger = 5, end, bad = [], size = 130, tint = true, hide = [] }) => {
  const xs = groupXs(pat, cx);
  const cs = groupCounts(pat);
  return (
    <>
      {xs.map((x, i) => (hide.includes(i) ? null : <Die key={i} x={x} y={y} v={given + cs[i]} size={size} start={start + i * stagger} end={end} bad={bad.includes(i)} tint={tint ? GROUPS[i % 5] : undefined} label={bad.includes(i) ? '✗' : undefined} />))}
    </>
  );
};

const pathPos = (f: number, pts: [number, number, number][], hop: number): [number, number] => {
  let x = pts[0][1], y = pts[0][2];
  for (let i = 1; i < pts.length; i++) {
    const [f0, x0, y0] = pts[i - 1];
    const [f1, x1, y1] = pts[i];
    if (f >= f1) { x = x1; y = y1; }
    else if (f > f0) { const t = ease(f, f0, f1 - f0); x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * hop; break; }
  }
  return [x, y];
};
/** A die that hops along waypoints [frame, x, y]. */
export const DieHop: React.FC<{ v: number; pts: [number, number, number][]; size?: number; end?: number; hop?: number }> = ({ v, pts, size = 120, end, hop = 50 }) => {
  const f = useCurrentFrame();
  const o = win(f, pts[0][0], end);
  if (o <= 0) return null;
  const [x, y] = pathPos(f, pts, hop);
  return <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}><DieG cx={x} cy={y} v={v} size={size} /></svg>;
};
/** A block of k dots (red) in a pill, centred at (x, y); moves between waypoints [frame, x, y]. */
export const Block: React.FC<{ k: number; pts: [number, number, number][]; end?: number; color?: string; hop?: number }> = ({ k, pts, end, color = RED, hop = 60 }) => {
  const f = useCurrentFrame();
  const o = win(f, pts[0][0], end);
  if (o <= 0) return null;
  const [x, y] = pathPos(f, pts, hop);
  const w = k * 36 + 24;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <rect x={x - w / 2} y={y - 28} width={w} height={56} rx={28} fill={`${color}22`} stroke={color} strokeWidth={5} />
      {Array.from({ length: k }, (_, i) => <circle key={i} cx={x - w / 2 + 30 + i * 36} cy={y} r={13} fill={color} />)}
    </svg>
  );
};

/** The "all rolls with sum 15" box with its grey "no 1" part (slides out from `slide`, the rest glows green from `glow`). */
export const RollBox: React.FC<{ x: number; y: number; start: number; slide?: number; glow?: number; end?: number; allText: React.ReactNode; noText: React.ReactNode; keepText?: React.ReactNode; w?: number; h?: number }> = ({ x, y, start, slide = NEVER, glow = NEVER, end, allText, noText, keepText, w = 1200, h = 300 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const s = ease(f, slide, 24);
  const g = ease(f, glow, 14);
  const wn = w * 0.36;
  return (
    <>
      <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w - wn, height: h, boxSizing: 'border-box', borderRadius: '28px 0 0 28px', border: `6px solid ${g > 0.5 ? C.green : C.ink}`, background: g > 0.5 ? 'rgba(33,196,93,0.16)' : '#fff', opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, textAlign: 'center', lineHeight: 1.2 }}>
        <div>{g > 0.5 && keepText ? keepText : allText}</div>
      </div>
      <div style={{ position: 'absolute', left: x - w / 2 + (w - wn) + s * 60, top: y + s * (h + 40), width: wn, height: h, boxSizing: 'border-box', borderRadius: '0 28px 28px 0', border: `6px solid ${C.muted}`, background: '#e3e6ee', opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: '#555', textAlign: 'center', lineHeight: 1.2 }}>
        <div>{noText}</div>
      </div>
    </>
  );
};

/** Count table at the right: rows "one 1" .. "five 1s"; vals[i] appears at starts[i]. */
export const ROWS = ['one 1', 'two 1s', 'three 1s', 'four 1s', 'five 1s'];
export const Table: React.FC<{ x?: number; y?: number; w?: number; rowH?: number; size?: number; vals?: string[]; starts?: number[]; start?: number; total?: number }> = ({ x = 1340, y = 110, w = 520, rowH = 84, size = 50, vals = ['', '', '', '', ''], starts = [], start = 0, total }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, background: C.card, borderRadius: 22, boxShadow: '0 6px 24px rgba(30,40,80,0.1)', overflow: 'hidden', border: `4px solid ${C.line}` }}>
      {ROWS.map((r, i) => (
        <div key={i} style={{ height: rowH, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 26px', fontSize: size, fontWeight: 800, borderTop: i ? `3px solid ${C.line}` : undefined }}>
          <span>{r}</span>
          <span style={{ color: vals[i] === '0' ? C.muted : C.primary, fontWeight: 900, opacity: ease(f, starts[i] ?? NEVER, 10), transform: `scale(${1 + 0.25 * Math.sin(Math.min(1, Math.max(0, (f - (starts[i] ?? NEVER)) / 20)) * Math.PI)})` }}>{vals[i]}</span>
        </div>
      ))}
      {total !== undefined && <div style={{ height: rowH, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 26px', fontSize: size, fontWeight: 900, borderTop: `4px solid ${C.ink}`, opacity: ease(f, total, 10) }}><span>total</span><span style={{ color: C.green }}>530</span></div>}
    </div>
  );
};
