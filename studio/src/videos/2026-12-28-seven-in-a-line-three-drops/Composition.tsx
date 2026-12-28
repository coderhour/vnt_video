import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-seven-in-a-line-three-drops';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];
const T = String.raw;
const INF = 1e9;
const GREEN = C.primary;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const RISE = '#aab1c0';

const nrm = (v: Pt): Pt => {
  const l = Math.hypot(v[0], v[1]) || 1;
  return [v[0] / l, v[1] / l];
};
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const pulse = (f: number, s: number) => ease(f, s, 6) * (1 - ease(f, s + 10, 10));

// ---------- word timing (words.json) ----------

type WordMap = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as WordMap)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). Throws when the phrase is missing. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) {
        cur = k + tk.length;
        break;
      }
    }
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- text helpers ----------

type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={i ? `{}${t}` : t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Tx: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end, tex, size = 60, color }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start, 12), opacity: ease(f, start, 12) * o }}>
      <Tex tex={tex} size={Math.max(size, 56)} color={color} />
    </div>
  );
};

const Words: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, w = 800, size = 52, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return (
    <Text x={x} y={y} w={w} size={Math.max(size, 48)} weight={weight} color={color} align={align} style={{ whiteSpace: 'nowrap', ...fadeUp(f, start, 12), opacity: ease(f, start, 12) * o }}>
      {children}
    </Text>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; border?: string; fill?: string }> = ({ x, y, w, h, start, end, border, fill = C.card }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: fill, borderRadius: 24, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 22px rgba(30,40,80,0.07)', opacity: ease(f, start, 10) * o }} />;
};

const Pillow: React.FC<{ x: number; y: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ x, y, start, end, color, children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start, 12), opacity: ease(f, start, 12) * o }}>
      {children}
    </div>
  );
};

/** Fades a whole group out at frame `end`. */
const Gone: React.FC<{ end: number; children: React.ReactNode }> = ({ end, children }) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, end, 10);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Letter: React.FC<{ x: number; y: number; start: number; ch: string; color?: string }> = ({ x, y, start, ch, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 44, top: y - 44, width: 88, height: 88, borderRadius: '50%', background: color, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})` }}>
      {ch}
    </div>
  );
};

/** A red line that draws itself through a struck-out idea. */
const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 10), height: 8, borderRadius: 4, background: RED }} />;
};

// ---------- tokens and arrows ----------

type Tk = { n: number; x: number; y: number; o?: number; r?: number; bar?: boolean; bs?: number; stroke?: string; fill?: string; g?: number; s?: number; blank?: boolean };

const Toks: React.FC<{ tk: Tk[] }> = ({ tk }) => (
  <>
    {tk.map((t, k) => {
      const r = t.r ?? 44;
      const o = t.o ?? 1;
      if (o <= 0) return null;
      const h = (t.bs ?? 8) * t.n * (t.g ?? 1);
      return (
        <g key={k} opacity={o} transform={`translate(${t.x} ${t.y}) scale(${t.s ?? 1})`}>
          {t.bar !== false && !t.blank && h > 0 && <rect x={-10} y={-r - 6 - h} width={20} height={h} rx={5} fill={VIO} opacity={0.75} />}
          <circle r={r} fill={t.fill ?? '#fff'} stroke={t.stroke ?? VIO} strokeWidth={6} strokeDasharray={t.blank ? '12 9' : undefined} />
          {!t.blank && (
            <text y={3} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={900} fill={C.ink} fontFamily={NUNITO}>
              {t.n}
            </text>
          )}
        </g>
      );
    })}
  </>
);

type ArrItem = { key: string; a: number; b: number; A: Pt; B: Pt; ctrl?: Pt; p?: number; color?: string; glow?: number; o?: number; lab?: boolean; r?: number; hs?: number; sw?: number };

const Arr: React.FC<ArrItem> = ({ A, B, ctrl, p = 1, color = RISE, sw = 7, hs = 22, glow = 0, o = 1, lab, r = 50 }) => {
  if (p <= 0 || o <= 0) return null;
  const c: Pt = ctrl ?? [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  const u1 = nrm([c[0] - A[0], c[1] - A[1]]);
  const u2 = nrm([B[0] - c[0], B[1] - c[1]]);
  const S: Pt = [A[0] + u1[0] * r, A[1] + u1[1] * r];
  const tip: Pt = [B[0] - u2[0] * r, B[1] - u2[1] * r];
  const base: Pt = [tip[0] - u2[0] * hs, tip[1] - u2[1] * hs];
  const d = `M ${S[0]} ${S[1]} Q ${c[0]} ${c[1]} ${base[0]} ${base[1]}`;
  const head = `${tip[0]},${tip[1]} ${base[0] - u2[1] * hs * 0.55},${base[1] + u2[0] * hs * 0.55} ${base[0] + u2[1] * hs * 0.55},${base[1] - u2[0] * hs * 0.55}`;
  const ho = Math.max(0, Math.min(1, (p - 0.8) / 0.2));
  const m: Pt = [(A[0] + 2 * c[0] + B[0]) / 4, (A[1] + 2 * c[1] + B[1]) / 4];
  return (
    <g opacity={o}>
      {glow > 0 && <path d={d} fill="none" stroke={AMB} strokeWidth={sw * 2.6} strokeLinecap="round" opacity={0.55 * glow} />}
      {glow > 0 && <polygon points={head} fill={AMB} stroke={AMB} strokeWidth={sw * 1.6} strokeLinejoin="round" opacity={0.55 * glow * ho} />}
      <path d={d} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      <polygon points={head} fill={color} stroke={color} strokeWidth={2} strokeLinejoin="round" opacity={ho} />
      {lab && p >= 1 && (
        <g transform={`translate(${m[0]} ${m[1] - 34})`}>
          <circle r={22} fill="#fff" stroke={color} strokeWidth={4} />
          <path d="M -9 -7 L 0 10 L 9 -7 Z" fill={color} />
        </g>
      )}
    </g>
  );
};

const Arrows: React.FC<{ items: ArrItem[] }> = ({ items }) => (
  <>
    {items.map((it) => (
      <Arr {...it} key={it.key} />
    ))}
  </>
);

// ---------- the line ----------

type Lay = { x0: number; step: number; y: number; r: number; bs: number };
const FULL: Lay = { x0: 360, step: 200, y: 560, r: 44, bs: 30 };
const SIDE: Lay = { x0: 120, step: 140, y: 560, r: 38, bs: 22 };
const MAIN = [3, 6, 2, 7, 1, 5, 4];
const MINI: Lay = { x0: 150, step: 125, y: 0, r: 34, bs: 0 };

const dropColor = (a: number, b: number) => (a > b ? RED : RISE);
const placeLine = (order: number[], L: Lay, y = L.y, gap?: { at: number; w: number }): Record<number, Pt> => {
  const pos: Record<number, Pt> = {};
  order.forEach((n, i) => (pos[n] = [L.x0 + L.step * i + (gap && i >= gap.at ? gap.w : 0), y]));
  return pos;
};
const lineArrows = (order: number[], pos: Record<number, Pt>, L: Lay, color: (a: number, b: number, i: number) => string = () => RISE, extra: (i: number) => Partial<ArrItem> = () => ({})): ArrItem[] =>
  order.slice(0, -1).map((a, i) => ({ key: `${a}-${order[i + 1]}`, a, b: order[i + 1], A: pos[a], B: pos[order[i + 1]], r: L.r + 6, hs: L.step < 150 ? 16 : 22, color: color(a, order[i + 1], i), ...extra(i) }));
const tokensOf = (pos: Record<number, Pt>, L: Lay, extra?: (n: number) => Partial<Tk>): Tk[] =>
  Object.entries(pos).map(([n, p]) => ({ n: +n, x: p[0], y: p[1], r: L.r, bs: L.bs, ...(extra ? extra(+n) : {}) }));
const slotXs = (xs: number[], edge: number): number[] => [xs[0] - edge, ...xs.slice(1).map((x, i) => (xs[i] + x) / 2), xs[xs.length - 1] + edge];
/** Spots (0 = front ... n = end) of a line where a new tallest person keeps the drop count. */
const keepSpots = (order: number[]) => [...order.slice(0, -1).map((a, i) => (a > order[i + 1] ? i + 1 : -1)).filter((i) => i >= 0), order.length];

const Dots: React.FC<{ xs: number[]; y: number; keep: number[]; start: number; color?: boolean; o?: number; r?: number }> = ({ xs, y, keep, start, color = true, o = 1, r = 24 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {xs.map((x, k) => (
        <circle key={k} cx={x} cy={y} r={r * (0.4 + 0.6 * ease(f, start + k * 3, 8))} opacity={o * ease(f, start + k * 3, 8)} fill={color ? (keep.includes(k) ? GREEN : AMB) : RISE} stroke="#fff" strokeWidth={4} />
      ))}
    </>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pos = placeLine(MAIN, FULL);
  const tDrop = wf(scene, 0, 'exactly three drops', 2);
  const tA = wf(scene, 0, 'exactly three drops');
  const tB = wf(scene, 0, 'any other number');
  const items = lineArrows(MAIN, pos, FULL, () => RISE, (i) => (i === 1 ? { color: f >= tDrop ? RED : RISE, glow: pulse(f, tDrop), lab: f >= tDrop + 4 } : {}));
  return (
    <>
      <Stage>
        <Arrows items={items} />
        <Toks tk={tokensOf(pos, FULL)} />
      </Stage>
      <Words x={660} y={610} start={tDrop + 4} w={220} size={52} color={RED} weight={900} align="center">drop</Words>
      <Card x={250} y={700} w={560} h={120} start={tA} border={VIO} />
      <Words x={530} y={722} start={tA + 3} w={540} size={52} color={VIO} weight={900} align="center">exactly 3 drops</Words>
      <Words x={910} y={702} start={wf(scene, 0, 'or any')} w={120} size={84} color={C.muted} weight={900} align="center">?</Words>
      <Card x={1010} y={700} w={620} h={120} start={tB} border={AMB} />
      <Words x={1320} y={722} start={tB + 3} w={600} size={52} color={AMB} weight={900} align="center">any other number</Words>
    </>
  );
};

const CHOICES = ['\\dfrac{397}{1680}', '\\dfrac{3}{7}', '\\dfrac{151}{315}', '\\dfrac{1}{2}', '\\dfrac{4}{7}'];

const Chip: React.FC<{ x: number; y: number; i: number; start: number; hl?: number }> = ({ x, y, i, start, hl = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 255, height: 178, display: 'flex', alignItems: 'center', gap: 14, padding: '0 18px', background: C.card, borderRadius: 22, border: `5px solid ${hl > 0 ? VIO : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start, 10), transform: `${fadeUp(f, start, 10).transform} scale(${1 + 0.05 * hl})` }}>
      <span style={{ color: hl > 0 ? VIO : C.muted, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
      <Tex tex={CHOICES[i]} size={56} />
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L: Lay = { ...SIDE, y: 640 };
  const pos = placeLine(MAIN, L);
  const tFlash = wf(scene, 1, 'taller than');
  const flash = ease(f, tFlash, 8) * (1 - ease(f, tFlash + 70, 12));
  const items = lineArrows(MAIN, pos, L, () => RISE, (i) => (i === 1 ? { color: flash > 0.05 ? RED : RISE, glow: flash, lab: flash > 0.5 } : {}));
  const c4 = sq(scene, 4, 'choice choice');
  const c5 = sq(scene, 5, 'choice choice');
  const win: [number, number][] = [
    [at(scene, 3, 0), at(scene, 4, 0)],
    [at(scene, 4, 0), c4[1]],
    [c4[1], at(scene, 5, 0)],
    [at(scene, 5, 0), c5[1]],
    [c5[1], at(scene, 6, 0)],
  ];
  const hlOf = (i: number) => (f >= win[i][0] && f < win[i][1] ? 1 : 0);
  const P: Pt[] = [[1030, 420], [1305, 420], [1580, 420], [1030, 618], [1305, 618]];
  const ul = ease(f, wf(scene, 2, 'exactly three drops'), 14);
  return (
    <>
      <Stage>
        <Arrows items={items} />
        <Toks tk={tokensOf(pos, L)} />
      </Stage>
      <div style={{ position: 'absolute', left: 60, top: 120, width: 1800, background: C.card, borderRadius: 28, padding: '14px 34px', fontSize: 48, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        <div>Seven people of different heights stand in a line, in random order.</div>
        <div>
          A <span style={{ color: RED, fontWeight: 900 }}>drop</span> = a person taller than the person right after.
        </div>
        <div style={{ color: VIO, fontWeight: 800 }}>
          <span style={{ backgroundImage: `linear-gradient(${VIO},${VIO})`, backgroundSize: `${ul * 100}% 6px`, backgroundRepeat: 'no-repeat', backgroundPosition: '0 100%' }}>P(exactly 3 drops)</span> = ?
        </div>
      </div>
      {P.map((p, i) => (
        <Chip key={i} x={p[0]} y={p[1]} i={i} start={4 + 2 * i} hl={hlOf(i)} />
      ))}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pos = placeLine(MAIN, SIDE);
  const [t1, t7] = sq(scene, 0, 'one seven');
  const tokT = (n: number) => t1 + Math.round(((t7 - t1) * (n - 1)) / 6);
  const [s0, s1] = sq(scene, 0, 'step drop');
  const arrT = (i: number) => s0 + Math.round(((s1 - s0) * i) / 5);
  const [h1, h2, h3] = sq(scene, 1, 'has exactly three');
  const dropIdx = MAIN.map((a, i) => (i < 6 && a > MAIN[i + 1] ? i : -1)).filter((i) => i >= 0);
  const dropT = [h1, h2, h3];
  const count = dropT.filter((t) => f >= t).length;
  const items = lineArrows(MAIN, pos, SIDE, () => RISE, (i) => {
    const on = f >= arrT(i);
    const isDrop = dropIdx.includes(i);
    const k = dropIdx.indexOf(i);
    return { color: on ? dropColor(MAIN[i], MAIN[i + 1]) : RISE, lab: on && isDrop, glow: isDrop ? pulse(f, dropT[k]) : 0, p: ease(f, 0, 1) };
  });
  return (
    <>
      <Stage>
        <Arrows items={items} />
        <Toks tk={tokensOf(pos, SIDE, (n) => ({ g: ease(f, 4 + n * 5, 18), s: 1 + 0.12 * pulse(f, tokT(n)) }))} />
      </Stage>
      <Words x={1040} y={150} start={arrT(0)} w={800} size={48} color={C.muted}>grey arrow = a rise</Words>
      <Words x={1040} y={220} start={arrT(1)} w={800} size={48} color={RED}>red arrow = a drop</Words>
      <Words x={1040} y={330} start={h1} w={800} size={84} color={RED} weight={900}>drops: {count}</Words>
      <Pillow x={1040} y={500} start={wf(scene, 1, 'how often')} color={VIO}>P(exactly 3 drops) = ?</Pillow>
      {range(5).map((i) => <Chip key={i} x={100 + i * 275} y={648} i={i} start={4 + 2 * i} />)}
    </>
  );
};

const Pause = (goal: string, first: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const L: Lay = { ...SIDE, y: first ? 780 : 600 };
  const pos = placeLine(MAIN, L);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 130, width: 1240, background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: 48, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div>Seven people stand in a line, in random order.</div>
        <div>
          A <span style={{ color: RED, fontWeight: 900 }}>drop</span> = taller than the person right after.
        </div>
        <div style={{ color: VIO, fontWeight: 800 }}>{goal}</div>
      </div>
      {first && range(5).map((i) => <Chip key={i} x={60 + i * 265} y={375} i={i} start={10 + i * 3} />)}
      <Stage>
        {first && <Arrows items={lineArrows(MAIN, pos, L)} />}
        <Toks tk={tokensOf(pos, L, () => (first ? {} : { blank: true }))} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1610} y={480} tick={TICK} />
    </>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [t7, t6] = sq(scene, 0, 'seven six');
  const tSo = wf(scene, 0, 'and so on');
  const tEq = wf(scene, 0, 'five thousand forty');
  const ts = [t7, t6, ...range(5).map((i) => tSo + Math.round(((tEq - tSo) * i) / 5))];
  const counts = [7, 6, 5, 4, 3, 2, 1];
  return (
    <>
      <Stage>
        {counts.map((c, i) => {
          const s = pop(f, ts[i]);
          return (
            <g key={i} transform={`translate(${360 + 200 * i} 290)`}>
              <circle r={44} fill="#fff" stroke={GREEN} strokeWidth={6} strokeDasharray="12 9" />
              {s > 0 && (
                <text y={3} textAnchor="middle" dominantBaseline="central" fontSize={56} fontWeight={900} fill={GREEN} fontFamily={NUNITO} transform={`scale(${s})`}>
                  {c}
                </text>
              )}
            </g>
          );
        })}
      </Stage>
      <Words x={360} y={400} start={wf(scene, 0, 'every order')} end={t7} w={1100} size={52} color={VIO}>every order is equally likely</Words>
      <EqSplit x={330} y={500} size={80} parts={[['7', ts[0]], ['\\times6', ts[1]], ['\\times5', ts[2]], ['\\times4', ts[3]], ['\\times3', ts[4]], ['\\times2', ts[5]], ['\\times1', ts[6]], ['=5040', tEq]]} lastColor={GREEN} />
      <Pillow x={1400} y={400} start={wf(scene, 0, 'lines')} color={VIO}>all lines</Pillow>
    </>
  );
};

const GROW = {
  P0: [2, 5, 1, 4, 3],
  P2: [2, 5, 6, 1, 4, 3],
  P3: [2, 5, 1, 4, 3, 6],
  P4a: [2, 6, 5, 1, 4, 3],
  P4b: [6, 2, 5, 1, 4, 3],
};

const Sol1Grow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  type Ph = { t: number; order: number[]; six: 'hidden' | 'hover' | 'in'; label: string; lt?: number; red?: boolean; glow?: boolean };
  const phases: Ph[] = [
    { t: 0, order: GROW.P0, six: 'hidden', label: '' },
    { t: wf(scene, 1, 'new tallest'), order: GROW.P0, six: 'hover', label: '2 drops' },
    { t: wf(scene, 2, 'between'), order: GROW.P2, six: 'in', label: 'still 2', lt: wf(scene, 2, 'still two') },
    { t: wf(scene, 3, 'far end', 1), order: GROW.P3, six: 'in', label: 'still 2', lt: wf(scene, 3, 'still two') },
    { t: wf(scene, 4, 'put six inside', 1), order: GROW.P4a, six: 'in', label: '3 drops!', red: true, glow: true },
    { t: wf(scene, 4, 'at the front', 2), order: GROW.P4b, six: 'in', label: '3 drops!', red: true, glow: true },
    { t: at(scene, 5, 0) - 6, order: GROW.P0, six: 'hover', label: '2 drops' }, // the spots belong to the line of five
    { t: at(scene, 6, 0), order: GROW.P2, six: 'in', label: '2 drops' },
    { t: wf(scene, 6, 'back out', 1), order: GROW.P0, six: 'hover', label: '2 drops' },
  ];
  let ci = 0;
  phases.forEach((p, i) => {
    if (f >= p.t) ci = i;
  });
  const cur = phases[ci];
  const prev = phases[Math.max(0, ci - 1)];
  const e = ci === 0 ? 1 : ease(f, cur.t, 16);
  const place = (ph: Ph, n: number): { x: number; y: number; o: number } => {
    const i = ph.order.indexOf(n);
    if (i >= 0) return { x: 200 + 150 * i, y: 330, o: 1 };
    return { x: 700, y: 190, o: ph.six === 'hover' ? 1 : 0 };
  };
  const pos: Record<number, Pt> = {};
  const tk: Tk[] = [1, 2, 3, 4, 5, 6].map((n) => {
    const a = place(prev, n);
    const b = place(cur, n);
    const o = n === 6 ? lerp(a.o, b.o, e) : 1;
    const x = lerp(a.x, b.x, e);
    const y = lerp(a.y, b.y, e);
    pos[n] = [x, y];
    return { n, x, y, o, r: 44, bs: 8, stroke: n === 6 ? AMB : VIO, fill: n === 6 ? '#fff6e0' : '#fff' };
  });
  const prevPairs = prev.order.slice(0, -1).map((a, i) => `${a}-${prev.order[i + 1]}`);
  const items: ArrItem[] = cur.order.slice(0, -1).map((a, i) => {
    const b = cur.order[i + 1];
    const k = `${a}-${b}`;
    const isNew = ci > 0 && !prevPairs.includes(k);
    return { key: k, a, b, A: pos[a], B: pos[b], color: dropColor(a, b), o: isNew ? ease(f, cur.t + 8, 10) : 1, glow: cur.glow && a > b && (a === 6 || b === 6) ? pulse(f, cur.t + 10) : 0 };
  });
  const keepSlots = [false, false, true, false, true, true]; // front, 2|5, 5|1, 1|4, 4|3, end
  const tCol = wf(scene, 5, 'keeping spots');
  const colorSlots = f >= tCol;
  const mkOn = cur.six === 'hover' ? ease(f, ci === 1 ? wf(scene, 1, 'six spots', 1) : cur.t + 10, 10) : 0;
  return (
    <>
      <Stage>
        <Arrows items={items} />
        <Toks tk={tk} />
        {range(6).map((i) => {
          const x = 125 + 150 * i;
          const col = colorSlots ? (keepSlots[i] ? GREEN : AMB) : RISE;
          return <circle key={i} cx={x} cy={450} r={26} fill={col} stroke="#fff" strokeWidth={4} opacity={mkOn} />;
        })}
      </Stage>
      {colorSlots &&
        range(6).map((i) => (
          <Words key={i} x={125 + 150 * i} y={486} start={tCol + i * 4} end={phases[7].t} w={120} size={48} color={keepSlots[i] ? GREEN : AMB} align="center">
            {keepSlots[i] ? 'keep' : 'add'}
          </Words>
        ))}
      <Words x={1050} y={285} start={wf(scene, 1, 'has two drops', 1)} w={700} size={64} color={cur.red ? RED : VIO} weight={900}>{f < (cur.lt ?? 0) ? '' : cur.label || '2 drops'}</Words>
      <Words x={200} y={500} start={wf(scene, 1, 'six spots', 1)} end={phases[2].t} w={1200} size={48} color={C.muted}>six spots for the new tallest</Words>
      <Words x={1050} y={385} start={wf(scene, 6, 'one line')} w={700} size={52} color={GREEN} weight={900}>one parent line</Words>
      <Card x={150} y={580} w={1660} h={230} start={wf(scene, 5, 'each drop')} border={VIO} />
      <Words x={190} y={600} start={wf(scene, 5, 'each drop')} w={1500} size={56} color={GREEN} weight={900}>keep: each drop in the line, and the end</Words>
      <Words x={190} y={700} start={wf(scene, 5, 'every other spot')} w={1500} size={56} color={AMB} weight={900}>every other spot: +1 drop</Words>
    </>
  );
};

const TAB = [[1], [1, 1], [1, 4, 1], [1, 11, 11, 1], [1, 26, 66, 26, 1]];
const TX = (j: number) => 1180 + 125 * j; // column centre
const TY = (i: number) => 180 + 82 * i; // row top; every cell is 120 x 76
const CELL: React.CSSProperties = { position: 'absolute', width: 120, height: 76, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' };
const Cell: React.FC<{ i: number; j: number; start?: number; end?: number; tex?: string; color?: string; box?: string; o?: number }> = ({ i, j, start = 0, end = INF, tex, color, box, o = 1 }) => {
  const f = useCurrentFrame();
  const op = o * ease(f, start, 10) * (1 - ease(f, end - 6, 6));
  if (op <= 0) return null;
  return (
    <div style={{ ...CELL, left: TX(j) - 60, top: TY(i), border: box, opacity: op }}>
      {tex && <Tex tex={tex} size={56} color={color} />}
    </div>
  );
};

const MiniRow: React.FC<{ y: number; order: number[]; start: number; end: number; arrows: boolean[] }> = ({ y, order, start, end, arrows }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end, 10));
  if (o <= 0) return null;
  const pos = placeLine(order, MINI, y);
  const items = lineArrows(order, pos, MINI, (_a, _b, i) => (arrows[i] ? RED : RISE));
  return (
    <g opacity={o}>
      <Arrows items={items} />
      <Toks tk={tokensOf(pos, MINI)} />
    </g>
  );
};

const Sol1Table: SceneComponent = ({ scene }) => {
  const [tn2, tNo] = [wf(scene, 0, 'two people'), wf(scene, 0, 'no drop', 1)];
  const tOne = wf(scene, 0, 'one drop', 1);
  const tSmall = wf(scene, 0, 'small');
  const t3 = wf(scene, 1, 'rule');
  const t4 = wf(scene, 1, 'row by row', 2);
  const t5 = wf(scene, 1, 'five people');
  const r5 = sq(scene, 1, 'one twenty six sixty six twenty six one', 'give');
  const r5t = [r5[0], r5[1], r5[3], r5[5], r5[7]]; // each number is read at its first word
  const t6 = wf(scene, 2, 'person six', 1);
  const tQ = wf(scene, 2, 'two drops', 1);
  const t66 = wf(scene, 3, 'sixty six');
  const t3k = wf(scene, 3, 'three spots');
  const t26 = wf(scene, 4, 'twenty six');
  const tKeep2 = wf(scene, 4, 'two spots');
  const tAdd4 = wf(scene, 4, 'four spots');
  const tAdd = wf(scene, 4, 'add');
  const s302 = wf(scene, 5, 'three hundred two');
  const tIs = wf(scene, 5, 'is three');
  const g302 = wf(scene, 6, 'three hundred two');
  const rowTimes = [tSmall, tn2, t3, t4, t5];
  const cellT = (i: number, j: number) => {
    if (i === 1) return j === 0 ? tNo : tOne;
    if (i === 4) return r5t[j];
    return rowTimes[i] + 6 + j * 2;
  };
  return (
    <>
      <Stage>
        <MiniRow y={250} order={[1, 2]} start={tNo} end={at(scene, 2, 0)} arrows={[false]} />
        <MiniRow y={380} order={[2, 1]} start={tOne} end={at(scene, 2, 0)} arrows={[true]} />
      </Stage>
      <Words x={360} y={222} start={tNo} end={at(scene, 2, 0)} w={400} size={48} color={C.muted}>0 drops</Words>
      <Words x={360} y={352} start={tOne} end={at(scene, 2, 0)} w={400} size={48} color={RED}>1 drop</Words>
      <Words x={900} y={112} start={4} w={200} size={48} color={C.muted}>drops</Words>
      {range(6).map((j) => (
        <Words key={j} x={TX(j)} y={112} start={4} w={60} size={48} color={C.muted} align="center">{`${j}`}</Words>
      ))}
      {range(6).map((i) => (
        <Words key={i} x={900} y={TY(i) + 6} start={[...rowTimes, t6][i]} w={220} size={48} color={C.muted}>{i ? `${i + 1} people` : '1 person'}</Words>
      ))}
      {TAB.map((row, i) => row.map((v, j) => <Cell key={`${i}-${j}`} i={i} j={j} start={cellT(i, j)} tex={`${v}`} />))}
      {range(6).map((j) => (
        <Cell key={j} i={5} j={j} start={t6 + 6 + j * 2} box={`4px dashed ${C.line}`} />
      ))}
      <Cell i={5} j={2} start={tQ} end={s302} tex="?" color={VIO} box={`6px solid ${VIO}`} />
      <Cell i={4} j={2} start={t66} end={at(scene, 6, 0)} box={`6px solid ${GREEN}`} />
      <Cell i={4} j={1} start={t26} end={at(scene, 6, 0)} box={`6px solid ${AMB}`} />
      <Cell i={5} j={2} start={s302} tex="302" color={GREEN} box={`5px solid ${GREEN}`} />
      <Cell i={4} j={3} start={at(scene, 6, 0)} box={`6px solid ${GREEN}`} />
      <Cell i={4} j={2} start={at(scene, 6, 0)} box={`6px solid ${AMB}`} />
      <Cell i={5} j={3} start={g302} tex="302" color={GREEN} box={`5px solid ${GREEN}`} />
      {/* working on the left, below the mini rows */}
      <Words x={100} y={170} start={t66} end={at(scene, 5, 0)} w={850} size={48} color={C.muted}>66 lines have 2 drops</Words>
      <Tx x={100} y={232} start={t3k} end={at(scene, 5, 0)} tex={'66\\times3\\text{ keep}'} size={60} color={GREEN} />
      <Words x={100} y={330} start={t26} end={at(scene, 5, 0)} w={850} size={48} color={C.muted}>26 lines have 1 drop</Words>
      <EqSplit x={100} y={390} size={56} parts={[['6\\text{ spots}', tKeep2], ['-2\\text{ keep}', tKeep2 + 14], ['=4\\text{ add}', tAdd4]]} end={at(scene, 5, 0)} />
      <Tx x={100} y={480} start={tAdd} end={at(scene, 5, 0)} tex={'26\\times4\\text{ add}'} size={60} color={AMB} />
      <Words x={100} y={170} start={at(scene, 5, 0) + 8} w={780} size={48} color={C.muted}>2 drops: 66 keep, 26 add</Words>
      <EqSplit x={100} y={240} size={60} parts={[['3\\times66', wf(scene, 5, 'sixty six')], ['+4\\times26', wf(scene, 5, 'twenty six')]]} />
      <EqSplit x={100} y={325} size={60} parts={[['=198+104', tIs - 2], ['=302', s302]]} lastColor={GREEN} />
      <Words x={100} y={450} start={at(scene, 6, 0)} w={780} size={48} color={C.muted}>3 drops: 26 keep, 66 add</Words>
      <EqSplit x={100} y={520} size={60} parts={[['4\\times26+3\\times66', at(scene, 6, 0)]]} />
      <EqSplit x={100} y={605} size={60} parts={[['=104+198', at(scene, 6, 0) + 20], ['=302', g302]]} lastColor={GREEN} />
    </>
  );
};

const Sol1Last: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const TOP = [1, 5, 4, 3, 6, 2];
  const BOT = [2, 6, 3, 4, 5, 1];
  const L: Lay = { x0: 220, step: 136, y: 230, r: 38, bs: 8 };
  const posT = placeLine(TOP, L, 230);
  const posB = placeLine(BOT, L, 560);
  const xsT = TOP.map((n) => posT[n][0]);
  const sx = slotXs(xsT, 68);
  const tSeven = wf(scene, 0, 'person seven', 1);
  const tSpots = wf(scene, 0, 'seven spots', 1);
  const t1 = wf(scene, 1, 'with three drops');
  const t1k = wf(scene, 1, 'four spots keep', 0);
  const t1x = sq(scene, 1, 'three hundred two times four');
  const t2 = wf(scene, 2, 'with two drops');
  const t2k = wf(scene, 2, 'three spots keep');
  const t2a = wf(scene, 2, 'four spots add');
  const t2x = sq(scene, 2, 'three hundred two times four', 'one');
  const t3 = wf(scene, 3, 'one thousand');
  const tTw = wf(scene, 3, 'twice');
  const t3s = wf(scene, 3, 'two thousand');
  const kT = keepSpots(TOP);
  const kB = keepSpots(BOT);
  const itT = lineArrows(TOP, posT, L, (a, b) => (f >= t1 ? dropColor(a, b) : RISE));
  const itB = lineArrows(BOT, posB, L, (a, b) => (f >= t2 ? dropColor(a, b) : RISE));
  const tF = wf(scene, 4, 'put that over') + 12;
  const tDiv = wf(scene, 4, 'sixteen');
  const tC = lineEnd(scene, 5);
  return (
    <>
      <Gone end={tTw - 8}>
        <Stage>
          <Arrows items={itT} />
          <Toks tk={tokensOf(posT, L)} />
          <Dots xs={sx} y={340} keep={kT} start={t1k} color={f >= t1k} />
          <Dots xs={sx} y={340} keep={kT} start={tSpots} color={false} o={f >= t1k ? 0 : 1} />
          <Toks tk={[{ n: 7, x: 1130, y: 230, r: 38, bs: 8, stroke: AMB, fill: '#fff6e0', o: ease(f, tSeven, 10) * (1 - ease(f, t1 - 6, 10)) }]} />
          {f >= t2 - 20 && (
            <>
              <Arrows items={itB} />
              <Toks tk={tokensOf(posB, L)} />
              <Dots xs={sx} y={670} keep={kB} start={t2k} color={f >= t2k} />
              <Dots xs={sx} y={670} keep={kB} start={t2 - 20} color={false} o={f >= t2k ? 0 : 1} />
            </>
          )}
        </Stage>
        <Words x={1070} y={310} start={tSpots} end={t1} w={700} size={52} color={C.muted}>7 spots for person 7</Words>
        {sx.map((x, k) => (
          <Words key={k} x={x} y={372} start={t1k + k * 3} w={120} size={48} color={kT.includes(k) ? GREEN : AMB} align="center">{kT.includes(k) ? 'keep' : 'add'}</Words>
        ))}
        {f >= t2k - 4 &&
          sx.map((x, k) => (
            <Words key={k} x={x} y={702} start={t2k + k * 3} w={120} size={48} color={kB.includes(k) ? GREEN : AMB} align="center">{kB.includes(k) ? 'keep' : 'add'}</Words>
          ))}
        <EqSplit x={1070} y={190} size={64} parts={[['302', t1x[0]], ['\\times4', t1x[3]], ['=1208', t3]]} lastColor={GREEN} />
        <EqSplit x={1070} y={520} size={56} parts={[['7\\text{ spots}', t2], ['-3\\text{ keep}', t2k], ['=4\\text{ add}', t2a]]} />
        <EqSplit x={1070} y={610} size={64} parts={[['302', t2x[0]], ['\\times4', t2x[3]], ['=1208', t3]]} lastColor={GREEN} />
      </Gone>
      <EqSplit x={330} y={190} size={100} parts={[['1208', tTw - 6], ['+1208', tTw], ['=2416', t3s]]} lastColor={GREEN} />
      <EqSplit x={200} y={470} size={76} parts={[['\\dfrac{2416}{5040}', tF], ['=\\dfrac{2416\\div16}{5040\\div16}', tDiv], ['=\\dfrac{151}{315}', wf(scene, 5, 'fifty one')]]} lastColor={GREEN} />
      <Answer x={1620} y={720} value="C" start={tC} chime={CHIME} />
    </>
  );
};

type DC = { start: number; border?: string; dim?: number; count?: string; countColor?: string };
const DCards: React.FC<{ y: number; x0: number; step: number; w: number; h: number; dsz: number; cards: DC[] }> = ({ y, x0, step, w, h, dsz, cards }) => {
  const f = useCurrentFrame();
  return (
    <>
      {cards.map((c, j) => {
        const o = ease(f, c.start, 10) * (c.dim ?? 1);
        if (o <= 0) return null;
        return (
          <div key={j} style={{ position: 'absolute', left: x0 + step * j, top: y, width: w, height: h, background: C.card, borderRadius: 22, border: `5px solid ${c.border ?? C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: o }}>
            <div style={{ fontSize: dsz, fontWeight: 900, color: C.ink, lineHeight: 1.1 }}>{j}</div>
            {c.count !== undefined && <div style={{ fontSize: 56, fontWeight: 900, color: c.countColor ?? VIO, lineHeight: 1.1, opacity: ease(f, c.start + 1, 8) }}>{c.count}</div>}
          </div>
        );
      })}
    </>
  );
};

const Sol2Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tCards = wf(scene, 0, 'lines of six');
  const tHi = wf(scene, 0, 'two or three', 0);
  const tTarget = wf(scene, 0, 'into three drops', 2);
  const tSpots = wf(scene, 1, 'four spots');
  const tHow = wf(scene, 1, 'how many');
  const x0 = 160;
  const step = 190;
  const cx = (j: number) => x0 + step * j + 85;
  const hi = (j: number) => (j === 2 || j === 3 ? 1 : ease(f, tHi, 12) > 0.5 ? 0.35 : 1);
  const cards: DC[] = range(6).map((j) => ({ start: tCards + j * 4, border: j === 2 ? (f >= tSpots ? AMB : VIO) : j === 3 ? (f >= tSpots ? GREEN : VIO) : undefined, dim: hi(j) }));
  const arrow = (xa: number, xb: number, color: string, start: number) => {
    const p = ease(f, start, 14);
    if (p <= 0) return null;
    const yA = 400;
    const yB = 600;
    const yEnd = yA + (yB - yA) * p;
    return (
      <g>
        <line x1={xa} y1={yA} x2={xa + (xb - xa) * p} y2={yEnd - 16} stroke={color} strokeWidth={8} strokeLinecap="round" />
        <polygon points={`${xa + (xb - xa) * p},${yEnd} ${xa + (xb - xa) * p - 18},${yEnd - 28} ${xa + (xb - xa) * p + 18},${yEnd - 28}`} fill={color} />
      </g>
    );
  };
  return (
    <>
      <Words x={x0} y={150} start={tCards} w={1100} size={52} color={C.muted}>lines of six, sorted by drops</Words>
      <DCards y={240} x0={x0} step={step} w={170} h={140} dsz={72} cards={cards} />
      <Stage>
        {arrow(cx(2), 610, f >= tSpots ? AMB : VIO, tTarget)}
        {arrow(cx(3), 810, f >= tSpots ? GREEN : VIO, tTarget)}
      </Stage>
      <Card x={360} y={615} w={700} h={130} start={tTarget} border={VIO} />
      <Words x={710} y={640} start={tTarget + 4} w={680} size={56} color={VIO} weight={900} align="center">3 drops, 7 people</Words>
      <Words x={440} y={470} start={tSpots} w={300} size={52} color={AMB} weight={900} align="center">4 spots</Words>
      <Words x={980} y={470} start={tSpots + 4} w={300} size={52} color={GREEN} weight={900} align="center">4 spots</Words>
      <Words x={1330} y={242} start={tHow} w={540} size={52} color={VIO} weight={900}>how many lines</Words>
      <Words x={1330} y={308} start={tHow} w={540} size={52} color={VIO} weight={900}>have 2 or 3?</Words>
    </>
  );
};


const Sol2Ends: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = at(scene, 7, 0);
  const tThrow = wf(scene, 0, 'throw out');
  const tEq0 = wf(scene, 0, 'seven hundred twenty');
  const tZ = wf(scene, 1, 'zero drops');
  const tZ1 = wf(scene, 1, 'just one');
  const tF = wf(scene, 1, 'five drops');
  const tF1 = wf(scene, 1, 'just one', 0, 0, 1);
  const tC = wf(scene, 2, 'one drop');
  const tGrp = wf(scene, 2, 'first group');
  const t6th = wf(scene, 3, 'two to the sixth');
  const t64 = wf(scene, 3, 'sixty four');
  const tPick = wf(scene, 4, 'seven picks');
  const [cA, cB, cC] = [wf(scene, 4, 'nobody'), wf(scene, 4, 'shortest one'), wf(scene, 4, 'shortest two')];
  const cG = wf(scene, 4, 'all six');
  const chipT = [cA, cB, cC, cC + Math.round((cG - cC) / 4), cC + Math.round(((cG - cC) * 2) / 4), cC + Math.round(((cG - cC) * 3) / 4), cG];
  const tM7 = wf(scene, 5, 'minus seven');
  const t57 = wf(scene, 5, 'fifty seven');
  const tBack = wf(scene, 6, 'backwards');
  const t57b = wf(scene, 6, 'fifty seven');
  const tL7 = sq(scene, 7, 'minus one fifty fifty and one leaves', 'twenty');
  const t604 = wf(scene, 7, 'six hundred four');
  const tL8 = sq(scene, 8, 'six times four');
  const t2416 = wf(scene, 8, 'two thousand');
  const tSame = wf(scene, 8, 'same answer');
  const chipEnd = at(scene, 6, 0);
  const cards: DC[] = range(6).map((j) => {
    const c: DC = { start: 4 + j * 3, border: [0, 1, 4, 5].includes(j) && f >= tThrow ? RED : undefined };
    if ((j === 0 && f >= tZ1) || (j === 5 && f >= tF1)) c.count = '1';
    if (j === 1 && f >= t57) c.count = '57';
    if (j === 4 && f >= t57b) c.count = '57';
    if (c.count) c.countColor = RED;
    if ((j === 2 || j === 3) && f >= t604) c.border = GREEN;
    return c;
  });
  // the one-drop row 2 5 | 1 3 4 6 and its mirror image 6 4 3 1 5 2
  const O = [2, 5, 1, 3, 4, 6];
  const Rv = [...O].reverse();
  const uF = ease(f, tBack, 30);
  const xOf = (order: number[], n: number) => MINI.x0 + MINI.step * order.indexOf(n) + (order === O && order.indexOf(n) >= 2 ? 30 * (1 - uF) : 0);
  const rowPos: Record<number, Pt> = {};
  O.forEach((n) => (rowPos[n] = [lerp(xOf(O, n), xOf(Rv, n), uF), 450]));
  const rowO = ease(f, tC, 10) * (1 - ease(f, out - 4, 10));
  const itO = lineArrows(O, rowPos, MINI, (a, b) => (a > b ? RED : RISE), () => ({ o: rowO * (1 - ease(f, tBack + 14, 8)) }));
  const itN = lineArrows(Rv, rowPos, MINI, (a, b) => (a > b ? RED : RISE), () => ({ o: rowO * ease(f, tBack + 34, 10) })).map((a) => ({ ...a, key: `r${a.key}` }));
  const chips = ['\\{\\}', '\\{1\\}', '\\{1,2\\}', '\\{1,2,3\\}', '\\{1,2,3,4\\}', '\\{1,2,3,4,5\\}', '\\{1,\\dots,6\\}'];
  return (
    <>
      <DCards y={130} x0={140} step={175} w={155} h={165} dsz={64} cards={cards} />
      <Gone end={out - 4}>
        <Tx x={140} y={310} start={tEq0} tex={'6\\times5\\times4\\times3\\times2\\times1=720'} size={60} />
        <Words x={1200} y={138} start={4} w={600} size={48}>number of drops</Words>
        <Words x={1200} y={212} start={tZ1} w={600} size={48} color={RED}>how many lines</Words>
        <Words x={1200} y={300} start={tThrow} w={600} size={48} color={RED}>red card = throw out</Words>
        <Stage>
          <MiniRow y={450} order={[1, 2, 3, 4, 5, 6]} start={tZ} end={at(scene, 2, 0)} arrows={[false, false, false, false, false]} />
          <MiniRow y={570} order={[6, 5, 4, 3, 2, 1]} start={tF} end={at(scene, 2, 0)} arrows={[true, true, true, true, true]} />
          <Arrows items={[...itO, ...itN]} />
          <Toks tk={tokensOf(rowPos, MINI).map((t) => ({ ...t, o: rowO }))} />
          <line x1={MINI.x0 + MINI.step * 1.5 + 15} y1={402} x2={MINI.x0 + MINI.step * 1.5 + 15} y2={502} stroke={VIO} strokeWidth={6} strokeDasharray="10 8" opacity={rowO * (1 - uF)} />
        </Stage>
        <Words x={880} y={420} start={tZ} end={at(scene, 2, 0)} w={300} size={48} color={C.muted}>0 drops</Words>
        <Words x={880} y={540} start={tF} end={at(scene, 2, 0)} w={300} size={48} color={RED}>5 drops</Words>
        <Words x={900} y={420} start={tC} end={tBack + 10} w={300} size={48} color={AMB}>1 drop</Words>
        <Words x={900} y={420} start={tBack + 34} w={300} size={48} color={RED}>4 drops</Words>
        <Words x={110} y={510} start={tGrp} end={tBack} w={300} size={48} color={C.muted}>first group</Words>
        <Words x={440} y={510} start={tGrp + 4} end={tBack} w={300} size={48} color={C.muted}>the rest</Words>
        <EqSplit x={1110} y={400} size={80} parts={[['2^6', t6th], ['=64', t64]]} color={VIO} end={at(scene, 5, 0) - 2} />
        <Words x={1110} y={510} start={wf(scene, 3, 'each person')} end={at(scene, 4, 0)} w={780} size={48} color={C.muted}>each person: in or out</Words>
        <div style={{ position: 'absolute', left: 60, top: 610, width: 1045, display: 'flex', flexWrap: 'wrap', gap: 12, opacity: 1 - ease(f, chipEnd, 10) }}>
          {chips.map((c, i) => (
            <div key={i} style={{ background: C.card, borderRadius: 18, padding: '4px 12px', whiteSpace: 'nowrap', opacity: ease(f, chipT[i], 10) }}>
              <Tex tex={c} size={56} />
            </div>
          ))}
        </div>
        <Words x={1110} y={560} start={tPick} end={at(scene, 5, 0)} w={800} size={48} color={AMB}>7 picks give no drop</Words>
        <Words x={1110} y={632} start={cG} end={at(scene, 5, 0)} w={800} size={48} color={AMB}>sorted: 1 2 3 4 5 6</Words>
        <EqSplit x={1110} y={400} size={80} parts={[['64', at(scene, 5, 0)], ['-7', tM7], ['=57', t57]]} lastColor={GREEN} end={chipEnd} />
        <Words x={1110} y={520} start={wf(scene, 5, 'lines with one drop')} end={chipEnd} w={800} size={48} color={GREEN}>57 lines with 1 drop</Words>
        <Words x={150} y={540} start={t57b} w={800} size={48} color={GREEN}>57 lines with 4 drops</Words>
      </Gone>
      <EqSplit x={140} y={320} size={72} parts={[['720', tL7[0] - 12], ['-1', tL7[0]], ['-57', tL7[1]], ['-57', tL7[2]], ['-1', tL7[4]], ['=604', t604]]} lastColor={GREEN} end={at(scene, 8, 0)} />
      <EqSplit x={140} y={320} size={72} parts={[['604', tL8[0]], ['\\times4', tL8[1]], ['=2416', t2416]]} lastColor={GREEN} />
      <EqSplit x={140} y={445} size={72} parts={[['\\dfrac{2416}{5040}', tSame], ['=\\dfrac{151}{315}', tSame + 4]]} lastColor={GREEN} />
      <Tx x={640} y={470} start={tSame + 8} tex={'\\checkmark'} size={90} color={GREEN} />
      <Card x={200} y={680} w={1520} h={120} start={wf(scene, 9, 'pick this')} border={VIO} />
      <Words x={960} y={707} start={wf(scene, 9, 'pick this') + 4} w={1460} size={48} color={C.ink} align="center">Use it when the lines you don't want are easy to count</Words>
      <Answer x={1560} y={400} value="C" start={lineEnd(scene, 8)} chime={CHIME} />
    </>
  );
};

/** One wrong-choice card of the traps scene (840 x 300). */
const TrapCard: React.FC<{ x: number; y: number; start: number; vstart: number; ch: string; value: string; children?: React.ReactNode }> = ({ x, y, start, vstart, ch, value, children }) => (
  <>
    <Card x={x} y={y} w={840} h={300} start={start} border={RED} />
    <Letter x={x + 70} y={y + 58} start={vstart} ch={ch} />
    <Words x={x + 140} y={y + 8} start={vstart + 2} w={330} size={74} weight={900} color={RED}>{value}</Words>
    {children}
  </>
);

/** Tokens in rising groups (gaps after the given indices), drawn in absolute screen coordinates. */
const GroupRow: React.FC<{ order: number[]; x0: number; y: number; cuts: number[]; start: number; redFrom?: number }> = ({ order, x0, y, cuts, start, redFrom = INF }) => {
  const f = useCurrentFrame();
  const L: Lay = { x0, step: 84, y, r: 34, bs: 0 };
  const pos: Record<number, Pt> = {};
  order.forEach((n, i) => (pos[n] = [x0 + 84 * i + 34 * cuts.filter((c) => c < i).length, y]));
  const items = lineArrows(order, pos, { ...L, step: 80 }, (a, b) => (a > b && f >= redFrom ? RED : RISE), () => ({ hs: 12 }));
  const o = ease(f, start, 12);
  return (
    <g opacity={o}>
      <Arrows items={items} />
      <Toks tk={tokensOf(pos, L)} />
      {cuts.map((c) => (
        <line key={c} x1={x0 + 84 * c + 42 + 34 * cuts.filter((k) => k < c).length + 17} y1={y - 44} x2={x0 + 84 * c + 42 + 34 * cuts.filter((k) => k < c).length + 17} y2={y + 44} stroke={VIO} strokeWidth={6} strokeDasharray="10 8" />
      ))}
    </g>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X1 = 100;
  const X2 = 980;
  const Y1 = 124;
  const Y2 = 436;
  const tA = at(scene, 0, 0);
  const tAg = wf(scene, 0, 'three rising groups');
  const tA2 = wf(scene, 0, 'only two drops');
  const tB = wf(scene, 1, 'put three drops');
  const tBv = wf(scene, 1, 'choice b', 1);
  const tE = wf(scene, 1, 'four rising groups');
  const tEv = wf(scene, 1, 'choice e', 1);
  const tBan = wf(scene, 2, 'lines over lines');
  const tNot = wf(scene, 2, 'not drops', 1);
  const tNotG = wf(scene, 2, 'or groups', 1);
  const tD = wf(scene, 3, 'choice d');
  const tDt = wf(scene, 3, 'three drops');
  const tDs = wf(scene, 3, 'six steps');
  const tAvg = wf(scene, 4, 'average');
  const tHalf = wf(scene, 4, 'one half');
  const tCards = at(scene, 5, 0);
  const tAny = wf(scene, 5, 'any other number');
  const tWin = wf(scene, 5, 'wins');
  const tLittle = wf(scene, 5, 'only by');
  const counts = [1, 120, 1191, 2416, 1191, 120, 1];
  return (
    <>
      <Gone end={tCards}>
        <TrapCard x={X1} y={Y1} start={tA} vstart={tA + 4} ch="A" value="397/1680">
          <Words x={X1 + 40} y={Y1 + 212} start={tAg} w={400} size={48} color={C.muted}>3 rising groups</Words>
          <Words x={X1 + 400} y={Y1 + 212} start={tA2} w={420} size={48} color={RED} weight={900}>= only 2 drops</Words>
          <Words x={X1 + 520} y={Y1 + 22} start={tA2 + 10} w={310} size={48} color={C.muted}>= 1191/5040</Words>
        </TrapCard>
        <TrapCard x={X2} y={Y1} start={tB} vstart={tBv} ch="B" value="3/7">
          <Words x={X2 + 40} y={Y1 + 140} start={tB + 4} w={620} size={56} color={C.ink}>3 drops / 7 people</Words>
          <Strike x={X2 + 36} y={Y1 + 175} w={490} start={tNot} />
        </TrapCard>
        <TrapCard x={X1} y={Y2} start={tE} vstart={tEv} ch="E" value="4/7">
          <Words x={X1 + 40} y={Y2 + 212} start={tE + 8} w={620} size={48} color={C.muted}>4 groups / 7 people</Words>
          <Strike x={X1 + 36} y={Y2 + 241} w={448} start={tNotG} />
        </TrapCard>
        <TrapCard x={X2} y={Y2} start={tD} vstart={tD + 6} ch="D" value="1/2">
          <Words x={X2 + 40} y={Y2 + 140} start={tDt} end={at(scene, 4, 0) + 10} w={700} size={56} color={C.ink}>3 drops / 6 steps</Words>
          <Words x={X2 + 500} y={Y2 + 140} start={tDs + 10} end={at(scene, 4, 0) + 10} w={300} size={56} color={RED}>= 1/2</Words>
          {counts.map((c, j) => {
            const h = Math.max(4, (c / 2416) * 100) * ease(f, tAvg - 10 + j * 5, 14);
            return <div key={j} style={{ position: 'absolute', left: X2 + 60 + j * 70, top: Y2 + 285 - h, width: 44, height: h, background: j === 3 ? AMB : VIO, borderRadius: 8, opacity: f >= tAvg - 10 ? 1 : 0 }} />;
          })}
          <Words x={X2 + 280} y={Y2 + 118} start={tAvg} w={300} size={48} color={AMB} weight={900} align="center">average = 3</Words>
          <Strike x={X2 + 136} y={Y2 + 62} w={130} start={tHalf} />
        </TrapCard>
        <Stage>
          <GroupRow order={[1, 4, 2, 6, 3, 5, 7]} x0={X1 + 80} y={Y1 + 160} cuts={[1, 3]} start={tAg} redFrom={tA2} />
          <GroupRow order={[3, 6, 2, 7, 1, 5, 4]} x0={X1 + 80} y={Y2 + 160} cuts={[1, 3, 5]} start={tE} redFrom={tE} />
        </Stage>
        <Card x={400} y={746} w={1120} h={92} start={tBan} border={VIO} />
        <Words x={960} y={756} start={tBan + 4} w={1100} size={56} color={VIO} weight={900} align="center">lines with 3 drops / all lines</Words>
      </Gone>
      <Card x={200} y={260} w={700} h={300} start={tCards + 10} border={VIO} />
      <Words x={550} y={285} start={tCards + 12} w={680} size={52} color={VIO} weight={900} align="center">exactly 3 drops</Words>
      <Tx x={404} y={390} start={tCards + 14} tex={'2416'} size={120} color={VIO} />
      <Card x={1020} y={260} w={700} h={300} start={tAny} border={f >= tWin ? C.green : AMB} />
      <Words x={1370} y={285} start={tAny + 2} w={680} size={52} color={f >= tWin ? C.green : AMB} weight={900} align="center">any other number</Words>
      <Tx x={1224} y={390} start={tAny + 4} tex={'2624'} size={120} color={f >= tWin ? C.green : AMB} />
      <Words x={960} y={300} start={tAny - 6} w={120} size={96} color={C.muted} weight={900} align="center">{f >= tWin ? '<' : '?'}</Words>
      <Pillow x={1270} y={610} start={tWin} color={C.green}>wins!</Pillow>
      <Words x={960} y={700} start={tLittle} w={1200} size={56} color={C.muted} weight={900} align="center">but only by a little</Words>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pos = placeLine([1, 2, 3, 4, 5, 6, 7], SIDE);
  return (
    <>
      <Stage>
        <Toks tk={tokensOf(pos, SIDE, () => ({ blank: true }))} />
      </Stage>
      <div style={{ position: 'absolute', left: 1000, top: 170, width: 860, background: C.card, borderRadius: 28, padding: '24px 34px', fontSize: 48, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div>Seven people of different heights stand in a line, in random order.</div>
        <div style={{ opacity: ease(f, wf(scene, 1, 'exactly one drop'), 10), color: VIO, fontWeight: 800, marginTop: 10 }}>P(exactly 1 drop) = ?</div>
      </div>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = [2, 5, 1, 3, 4, 6];
  const B = [1, 2, 3, 4, 5, 6];
  const L: Lay = { x0: 180, step: 136, y: 230, r: 38, bs: 0 };
  const posA = placeLine(A, L, 230);
  const posB = placeLine(B, L, 520);
  const sx = slotXs(A.map((n) => posA[n][0]), 68);
  const tA = wf(scene, 0, 'fifty seven');
  const tAk = wf(scene, 0, 'two spots');
  const tB = wf(scene, 1, 'one line');
  const tBk = wf(scene, 1, 'every spot');
  const tSix = wf(scene, 1, 'six spots', 1, 0);
  const tS = wf(scene, 2, 'one hundred fourteen');
  const tT = wf(scene, 2, 'one hundred twenty');
  const tF = wf(scene, 3, 'one hundred twenty');
  const tR = wf(scene, 3, 'one over forty two', 2);
  const kA = keepSpots(A);
  const kB = keepSpots(B);
  return (
    <>
      <Stage>
        <Arrows items={lineArrows(A, posA, L, (a, b) => dropColor(a, b))} />
        <Toks tk={tokensOf(posA, L)} />
        <Dots xs={sx} y={340} keep={kA} start={tAk} />
        <Arrows items={lineArrows(B, posB, L, () => RISE, () => ({ o: ease(f, tB - 6, 10) }))} />
        <Toks tk={tokensOf(posB, L).map((t) => ({ ...t, o: ease(f, tB - 6, 10) }))} />
        <Dots xs={sx} y={630} keep={kB} start={tBk} o={f >= tB - 6 ? 1 : 0} />
      </Stage>
      {sx.map((x, k) => (
        <Words key={`a${k}`} x={x} y={372} start={tAk + k * 3} w={120} size={48} color={kA.includes(k) ? GREEN : AMB} align="center">{kA.includes(k) ? 'keep' : 'add'}</Words>
      ))}
      {sx.map((x, k) => (
        <Words key={`b${k}`} x={x} y={662} start={tBk + k * 3} w={120} size={48} color={kB.includes(k) ? GREEN : AMB} align="center">{kB.includes(k) ? 'keep' : 'add'}</Words>
      ))}
      <Words x={1030} y={150} start={tA} w={800} size={48} color={C.muted}>1 drop: 57 lines</Words>
      <EqSplit x={1030} y={215} size={64} parts={[['57', tA], ['\\times2', tAk + 6], ['=114', tS]]} lastColor={GREEN} />
      <Words x={1030} y={360} start={tB} w={800} size={48} color={C.muted}>0 drops: 1 line</Words>
      <EqSplit x={1030} y={425} size={64} parts={[['1', tB], ['\\times6', tSix], ['=6', tSix + 12]]} lastColor={GREEN} />
      <EqSplit x={1030} y={560} size={72} parts={[['114', tS], ['+6', tS + 12], ['=120', tT]]} lastColor={VIO} end={tF} />
      <EqSplit x={1030} y={560} size={80} parts={[['\\dfrac{120}{5040}', tF], ['=\\dfrac{1}{42}', tR]]} lastColor={GREEN} />
      {f >= lineEnd(scene, 3) && (
        <>
          <Sequence from={lineEnd(scene, 3)} durationInFrames={60} layout="none">
            <Audio src={CHIME} volume={0.3} />
          </Sequence>
          <div style={{ position: 'absolute', left: 1520, top: 170, width: 260, height: 260, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, transform: `scale(${pop(f, lineEnd(scene, 3))})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>1/42</div>
        </>
      )}
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ROW = [1, 5, 4, 3, 6, 2];
  const L: Lay = { x0: 330, step: 200, y: 500, r: 44, bs: 8 };
  const pos = placeLine(ROW, L);
  const sx = slotXs(ROW.map((n) => pos[n][0]), 100);
  const keep = keepSpots(ROW);
  const tAdd = wf(scene, 0, 'add the tallest');
  const tAsk = wf(scene, 0, 'ask what each spot does');
  const tEnd = lineEnd(scene, 0) - 16;
  const prog = Math.max(0, Math.min(6.999, ((f - tAsk) / (tEnd - tAsk)) * 7));
  const k = Math.floor(prog);
  const hx = f < tAsk ? sx[0] : lerp(sx[Math.max(0, k - 1)], sx[k], ease(f, tAsk + Math.floor((k * (tEnd - tAsk)) / 7), 6));
  const so = at(scene, 1, 0.1);
  return (
    <>
      <Gone end={so - 4}>
        <Stage>
          <Arrows items={lineArrows(ROW, pos, L, dropColor)} />
          <Toks tk={tokensOf(pos, L)} />
          {sx.map((x, i) => (
            <circle key={i} cx={x} cy={615} r={26} fill={f >= tAsk && i <= k ? (keep.includes(i) ? GREEN : AMB) : RISE} stroke="#fff" strokeWidth={4} opacity={ease(f, tAdd, 10)} />
          ))}
          <Toks tk={[{ n: 7, x: hx, y: 325 + 6 * Math.sin(f / 6), r: 44, bs: 8, stroke: AMB, fill: '#fff6e0', o: ease(f, tAdd, 10) }]} />
        </Stage>
        <Words x={960} y={120} start={tAdd} w={1400} size={60} color={VIO} weight={900} align="center">add the tallest person last</Words>
        <Words x={960} y={690} start={tAsk} w={1400} size={56} color={C.ink} weight={900} align="center">what does each spot do?</Words>
      </Gone>
      <SignOff start={so} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause('P(exactly 3 drops) = ?', true),
  'sol1-count': Sol1Count,
  'sol1-grow': Sol1Grow,
  'sol1-table': Sol1Table,
  'sol1-last': Sol1Last,
  'sol2-idea': Sol2Idea,
  'sol2-ends': Sol2Ends,
  traps: Traps,
  variant: Variant,
  try2: Pause('P(exactly 1 drop) = ?', false),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: seven people with height bars, one red step. No count, no answer.
export const Thumb: React.FC = () => {
  const pos = placeLine(MAIN, FULL);
  const L: Lay = { ...FULL, bs: 45 };
  const items = lineArrows(MAIN, pos, L, () => RISE, (i) => (i === 1 ? { color: RED, lab: true, sw: 10 } : { sw: 10 }));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Better', 'Than', <span key="e" style={{ color: RED }}>Even?</span>]}>
      <svg viewBox="300 170 1320 470" style={{ width: '100%', height: 640 }}>
        <Arrows items={items} />
        <Toks tk={tokensOf(pos, L)} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
