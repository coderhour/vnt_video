import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import WORDS from './words.json';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-28-nearest-side-in-6-8-10';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

/** Frame (scene-relative) of 0-based line i, a fraction t into it. */
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const NEVER = 1e9;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (t: string) => t.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (words.json); `skip` = word index inside the phrase. Throws if absent. */
export const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of spoken words in order (other words between are skipped), starting after phrase `after`. */
export const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    for (let k = 0; k + t.length <= ws.length; k++) if (t.every((w, j) => ws[k + j][0] === w)) { cur = k + t.length; break; }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes). */
export const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export const GREEN = '#0cc281';
export const PURPLE = '#7b61ff';
export const AMBER = '#f5a524';
export const BLUE = C.blue;
export const RED = C.red;
export const SLATE = '#64748b';
export const tG = (s: string) => `{\\color{#0cc281}${s}}`;
export const tP = (s: string) => `{\\color{#7b61ff}${s}}`;
export const tA = (s: string) => `{\\color{#d98a0b}${s}}`;
export const tR = (s: string) => `{\\color{#ef4343}${s}}`;

// ---------------------------------------------------------------- geometry (maths coords, y up)
export type XY = [number, number];
export type Map2 = { ox: number; oy: number; s: number };
export const P2 = (m: Map2, p: XY): XY => [m.ox + m.s * p[0], m.oy - m.s * p[1]];
export const M0: Map2 = { ox: 260, oy: 760, s: 70 }; // main 6-8-10 figure
export const MV: Map2 = { ox: 260, oy: 760, s: 44 }; // variant 8-15-17 figure
export const O: XY = [0, 0];
export const A3: XY = [0, 6];
export const B4: XY = [8, 0];
export const I1: XY = [2, 2];
export const TCA: XY = [0, 2];
export const TCB: XY = [2, 0];
export const TAB: XY = [3.2, 3.6];
export const G3: XY = [8 / 3, 2];
export const lerp = (a: XY, b: XY, t: number): XY => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** Foot of the perpendicular from p to the hypotenuse 3x+4y=24. */
export const footAB = (p: XY): XY => {
  const d = (24 - 3 * p[0] - 4 * p[1]) / 5;
  return [p[0] + 0.6 * d, p[1] + 0.8 * d];
};

export const Svg: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>{children}</svg>
);

// ---------------------------------------------------------------- svg pieces
export const Ln: React.FC<{ m: Map2; a: XY; b: XY; color: string; w?: number; dash?: string; start: number; end?: number; draw?: number; op?: number }> = ({ m, a, b, color, w = 7, dash, start, end, draw = 12, op = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * op;
  if (o <= 0) return null;
  const p = ease(f, start, draw);
  const [x1, y1] = P2(m, a);
  const [x2, y2] = P2(m, b);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};

export const Pg: React.FC<{ m: Map2; pts: XY[]; fill: string; stroke?: string; start: number; end?: number; sw?: number; dash?: string; op?: number }> = ({ m, pts, fill, stroke, start, end, sw = 6, dash, op = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * op;
  if (o <= 0) return null;
  return <polygon points={pts.map((p) => P2(m, p).join(',')).join(' ')} fill={fill} stroke={stroke ?? 'none'} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} opacity={o} />;
};

export const Dt: React.FC<{ m: Map2; p: XY; color: string; r?: number; start: number; end?: number; ring?: boolean }> = ({ m, p, color, r = 12, start, end, ring = true }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const [x, y] = P2(m, p);
  return <circle cx={x} cy={y} r={r * s} fill={color} stroke={ring ? C.ink : 'none'} strokeWidth={3} />;
};

/** Equal-length hatch marks across the middle of segment a-b (n = 1..3). */
export const Hatch: React.FC<{ m: Map2; a: XY; b: XY; n?: number; color: string; start: number; end?: number; op?: number; len?: number }> = ({ m, a, b, n = 1, color, start, end, op = 1, len = 26 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * op;
  if (o <= 0) return null;
  const [x1, y1] = P2(m, a);
  const [x2, y2] = P2(m, b);
  const dx = x2 - x1, dy = y2 - y1;
  const d = Math.hypot(dx, dy) || 1;
  const ux = dx / d, uy = dy / d;
  const nx = -uy, ny = ux;
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const k = (i - (n - 1) / 2) * 14;
        const px = cx + ux * k, py = cy + uy * k;
        return <line key={i} x1={px + nx * len / 2} y1={py + ny * len / 2} x2={px - nx * len / 2} y2={py - ny * len / 2} />;
      })}
    </g>
  );
};

export const RightMark: React.FC<{ m: Map2; start: number; size?: number; at?: XY; d1?: XY; d2?: XY; color?: string }> = ({ m, start, size = 30, at: p = O, d1 = [1, 0], d2 = [0, 1], color = C.ink }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const [x, y] = P2(m, p);
  const a: XY = [x + d1[0] * size, y - d1[1] * size];
  const b: XY = [x + d2[0] * size, y - d2[1] * size];
  const c: XY = [a[0] + d2[0] * size, a[1] - d2[1] * size];
  return <polyline points={`${a.join(',')} ${c.join(',')} ${b.join(',')}`} fill="none" stroke={color} strokeWidth={5} opacity={o} />;
};

export const Circ: React.FC<{ m: Map2; c: XY; r: number; color: string; start: number; end?: number; w?: number; fill?: string; draw?: number }> = ({ m, c, r, color, start, end, w = 7, fill = 'none', draw = 24 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const [x, y] = P2(m, c);
  const R = r * m.s;
  const p = ease(f, start, draw);
  const len = 2 * Math.PI * R;
  return <circle cx={x} cy={y} r={R} fill={fill} stroke={color} strokeWidth={w} strokeDasharray={len} strokeDashoffset={len * (1 - p)} transform={`rotate(-90 ${x} ${y})`} opacity={o} />;
};

// ---------------------------------------------------------------- the right triangle (legs v vertical, h horizontal)
type SideKey = 'AB' | 'CA' | 'CB';
export const Fig: React.FC<{
  m: Map2; v?: number; h?: number; hyp?: number; start?: number;
  fill?: string; tintStart?: number; tintEnd?: number;
  sides?: Partial<Record<SideKey, { color: string; w?: number; start?: number; end?: number }>>;
  base?: string; letters?: boolean; numbers?: boolean | number; numColor?: Partial<Record<SideKey, string>>; right?: boolean; op?: number; numEnd?: number; lettersAt?: number; hypAt?: number;
}> = ({ m, v = 6, h = 8, hyp = 10, start = -999, fill = 'rgba(12,194,129,0.07)', tintStart = -999, tintEnd, sides = {}, base = '#475569', letters = false, numbers = true, numColor = {}, right = true, op = 1, numEnd, lettersAt, hypAt = start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * op;
  if (o <= 0) return null;
  const A: XY = [0, v];
  const B: XY = [h, 0];
    return (
    <>
      <Svg o={o}>
        <Pg m={m} pts={[O, B, A]} fill={fill} start={tintStart} end={tintEnd} sw={0} />
        <polygon points={[O, B, A].map((p) => P2(m, p).join(',')).join(' ')} fill="none" stroke={base} strokeWidth={7} strokeLinejoin="round" />
        {(Object.keys(sides) as SideKey[]).map((k) => {
          const s = sides[k]!;
          const [a, b] = k === 'AB' ? [A, B] : k === 'CA' ? [O, A] : [O, B];
          return <Ln key={k} m={m} a={a} b={b} color={s.color} w={s.w ?? 11} start={s.start ?? -999} end={s.end} />;
        })}
        {right && <RightMark m={m} start={start + 6} size={m.s > 100 ? 30 : 22} />}
      </Svg>
      {letters && (
        <>
          <At m={m} p={A} dx={-34} dy={-38} o={ease(f, lettersAt ?? start, 12) * op}>A</At>
          <At m={m} p={B} dx={42} dy={6} o={ease(f, lettersAt ?? start, 12) * op}>B</At>
          <At m={m} p={O} dx={-40} dy={30} o={ease(f, lettersAt ?? start, 12) * op}>C</At>
        </>
      )}
      {numbers && (
        <>
          <At m={m} p={lerp(O, A, 0.5)} dx={-48} dy={0} o={ease(f, start + 8, 10) * op * (numEnd === undefined ? 1 : 1 - ease(f, numEnd, 8))} color={numColor.CA}>{v}</At>
          <At m={m} p={lerp(O, B, 0.5)} dx={0} dy={58} o={ease(f, start + 8, 10) * op * (numEnd === undefined ? 1 : 1 - ease(f, numEnd, 8))} color={numColor.CB}>{h}</At>
          <At m={m} p={lerp(A, B, 0.5)} dx={36} dy={-44} o={ease(f, hypAt + 8, 10) * op * (numEnd === undefined ? 1 : 1 - ease(f, numEnd, 8))} color={numColor.AB}>{hyp}</At>
        </>
      )}
    </>
  );
};

// ---------------------------------------------------------------- html pieces
/** Text centred at a maths point (+ pixel offset). `o` overrides the fade; else it fades in at `start`. */
export const At: React.FC<{ m: Map2; p: XY; dx?: number; dy?: number; start?: number; end?: number; color?: string; size?: number; o?: number; children: React.ReactNode }> = ({ m, p, dx = 0, dy = 0, start, end, color, size = 52, o, children }) => {
  const f = useCurrentFrame();
  const op = o !== undefined ? o : win(f, start ?? -999, end);
  if (op <= 0) return null;
  const [x, y] = P2(m, p);
  return <div style={{ position: 'absolute', left: x + dx, top: y + dy, transform: 'translate(-50%,-50%)', fontSize: size, fontWeight: 900, color: color ?? C.ink, opacity: op, whiteSpace: 'nowrap', lineHeight: 1 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; solid?: boolean; end?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 44, solid, end, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 56 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; w?: number; box?: string; glow?: number }> = ({ x, y, tex, start, end, size = 64, color, w, box, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: w ? x - w / 2 : x, top: y, width: w, display: 'flex', justifyContent: w ? 'center' : undefined, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.06 * g})`, ...(box ? { border: `5px solid ${box}`, background: `${box}22`, borderRadius: 16, padding: '10px 16px' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; size?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, size = 48, start, end, color, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.3, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...(color ? { border: `5px solid ${color}` } : {}) }}>
      {children}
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

export const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number[]; o?: number; start?: number }> = ({ x, y, w, size, hl = [], o = 1, start = -999 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, ...fadeUp(f, start) }}>
      A right triangle has <Hl on={hl[0] ?? NEVER}>legs <Tex tex="6" size={size} /> and <Tex tex="8" size={size} /></Hl>. A point <b>P</b> is chosen at random inside it. What is the probability that <b>P</b> is <Hl on={hl[1] ?? NEVER}>closer to the hypotenuse than to either leg</Hl>?
    </div>
  );
};

export const CHOICES = ['\\dfrac{1}{3}', '\\dfrac{5}{12}', '\\dfrac{1}{2}', '\\dfrac{7}{12}', '\\dfrac{2}{3}'];
export const ChoiceRow: React.FC<{ x: number; y: number; w?: number; start: (i: number) => number; size?: number; gap?: number; always?: boolean; ring?: boolean; green?: number; greenT?: number }> = ({ x, y, w, start, size = 52, gap = 18, always, ring, green, greenT = NEVER }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap }}>
      {CHOICES.map((c, i) => {
        const isG = green === i && g > 0;
        return (
          <div key={i} style={{ ...(always ? {} : fadeUp(f, start(i), 10)), display: 'flex', alignItems: 'center', background: isG ? C.green : C.card, color: isG ? '#fff' : C.ink, borderRadius: 18, padding: '16px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', outline: ring ? `5px solid rgba(123,97,255,${win(f, start(i), start(i) + 50)})` : undefined, transform: isG ? `scale(${1 + 0.08 * Math.sin(g * Math.PI)})` : undefined }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size, fontWeight: 800, marginRight: 14 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

/** Big green answer badge; the chime sits at `chimeAt` (end of the line). */
export const Badge: React.FC<{ x: number; y: number; w: number; h: number; tex: string; start: number; chimeAt: number; size?: number }> = ({ x, y, w, h, tex, start, chimeAt, size = 76 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={chimeAt} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0.01 && (
        <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.green, color: '#fff', borderRadius: 28, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
          <Tex tex={tex} size={size} color="#fff" />
        </div>
      )}
    </>
  );
};

export const QBadge: React.FC<{ x: number; y: number; color: string; start: number; size?: number; pulse?: boolean }> = ({ x, y, color, start, size = 36, pulse }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps) * (pulse ? 1 + 0.1 * Math.sin(f / 5) : 1);
  if (s <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={size} fill="#fff" stroke={color} strokeWidth={8} />
      <text y={size * 0.38} textAnchor="middle" fontSize={size * 1.15} fontWeight={900} fill={color}>?</text>
    </g>
  );
};

/** Bar of 24 equal blocks: 10 green, 8 purple, 6 amber. Group g pops in (blocks over 20 frames, then its count) from starts[g]. */
export const Bar24: React.FC<{ x: number; y: number; starts: number[]; bw?: number; bh?: number; labelSize?: number; hi?: number }> = ({ x, y, starts, bw = 36, bh = 84, labelSize = 56, hi }) => {
  const f = useCurrentFrame();
  const cols = [GREEN, PURPLE, AMBER];
  const groups = [10, 8, 6];
  let idx = 0;
  const gx: number[] = [];
  const items: React.ReactNode[] = [];
  groups.forEach((n, g) => {
    gx.push(x + idx * bw + (n * bw) / 2);
    for (let k = 0; k < n; k++) {
      const p = ease(f, starts[g] + Math.round((k / n) * 20), 8);
      items.push(<div key={idx} style={{ position: 'absolute', left: x + idx * bw, top: y, width: bw - 4, height: bh, borderRadius: 8, background: cols[g], opacity: p * (hi === undefined || hi === g ? 1 : 0.35), transform: `scale(${0.6 + 0.4 * p})` }} />);
      idx++;
    }
  });
  return (
    <>
      {items}
      {groups.map((n, g) => (
        <div key={g} style={{ position: 'absolute', left: gx[g] - 50, top: y + bh + 8, width: 100, textAlign: 'center', fontSize: labelSize, fontWeight: 900, color: cols[g], opacity: ease(f, starts[g], 10) }}>{n}</div>
      ))}
    </>
  );
};

/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
export const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, parts, size = 64, color = C.ink, end = NEVER }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 10, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};
