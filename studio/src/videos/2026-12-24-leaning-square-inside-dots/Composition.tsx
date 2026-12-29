import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Answer, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-leaning-square-inside-dots';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GREEN = C.primary;
const BLUE = C.blue;
const VIOLET = C.violet;
const RED = C.red;
const AMBER = C.amber;
const INK = C.ink;
const X0 = 1010; // right panel

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i. Throws when the phrase is not spoken. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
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
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    let found = false;
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; found = true; break; }
    }
    if (!found) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};

// ---------- geometry (dot (x, y), y up) ----------
type G = (p: Pt) => Pt;
const mk = (ox: number, oy: number, u: number): G => ([c, r]) => [ox + u * c, oy - u * r];
const GM = mk(190, 770, 86); // dots 0…7
const GV = mk(190, 770, 70); // dots 0…8
const GZ = mk(210, 730, 150); // zoom on the 4 × 3 rectangle

const Q: Pt[] = [[0, 3], [4, 0], [7, 4], [3, 7]];
const QV: Pt[] = [[0, 3], [5, 0], [8, 5], [3, 8]];
const SQ2: Pt[] = [[2, 2], [4, 2], [4, 4], [2, 4]];
const SQ2EDGE: Pt[] = [[2, 2], [3, 2], [4, 2], [4, 3], [4, 4], [3, 4], [2, 4], [2, 3]];

const cross = (a: Pt, b: Pt, p: Pt) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
const strictlyIn = (poly: Pt[], p: Pt) => {
  const cs = poly.map((a, i) => cross(a, poly[(i + 1) % poly.length], p));
  return cs.every((c) => c > 0) || cs.every((c) => c < 0);
};
const grid = (n: number): Pt[] => range(n).flatMap((y) => range(n).map((x): Pt => [x, y]));
const dotsIn = (poly: Pt[], n: number) => grid(n).filter((p) => strictlyIn(poly, p));
/** The four box corner triangles for a square with corners [left, bottom, right, top] in a box 0…b. */
const triangles = (sq: Pt[], b: number): Pt[][] => [
  [[0, 0], sq[1], sq[0]],
  [sq[1], [b, 0], sq[2]],
  [sq[2], [b, b], sq[3]],
  [sq[3], [0, b], sq[0]],
];

const INSIDE = dotsIn(Q, 8);
const INSIDE_V = dotsIn(QV, 9);
const BOX = range(6).flatMap((j) => range(6).map((i): Pt => [1 + i, 1 + j])); // row by row, as spoken
const BOX_V = range(7).flatMap((j) => range(7).map((i): Pt => [1 + i, 1 + j]));
const TRI = triangles(Q, 7);
const TRI_V = triangles(QV, 8);
const TRI_DOTS = TRI.map((t) => dotsIn(t, 8));
const TRI_DOTS_V = TRI_V.map((t) => dotsIn(t, 9));
if (INSIDE.length !== 24 || INSIDE_V.length !== 33 || TRI_DOTS.some((d) => d.length !== 3) || TRI_DOTS_V.some((d) => d.length !== 4)) throw new Error('geometry check failed');
if (BOX.length - TRI_DOTS.flat().length !== INSIDE.length || BOX_V.length - TRI_DOTS_V.flat().length !== INSIDE_V.length) throw new Error('box check failed');
// the zoom rectangle 4 × 3 and the cut from (0, 3) to (4, 0): a dot is under the cut when 4y + 3x < 12
const RECT_DOTS: Pt[] = [1, 2, 3].flatMap((x) => [1, 2].map((y): Pt => [x, y]));
const BELOW = RECT_DOTS.filter(([x, y]) => 4 * y + 3 * x < 12);
const ABOVE = RECT_DOTS.filter(([x, y]) => 4 * y + 3 * x > 12);
// the variant rectangle 5 × 3, cut from (0, 3) to (5, 0): under the cut when 5y + 3x < 15
const RECT_V = [1, 2, 3, 4].flatMap((x) => [1, 2].map((y): Pt => [x, y]));
const BELOW_V = RECT_V.filter(([x, y]) => 5 * y + 3 * x < 15);
const ABOVE_V = RECT_V.filter(([x, y]) => 5 * y + 3 * x > 15);
if (BELOW.length !== 3 || ABOVE.length !== 3 || BELOW_V.length !== 4 || ABOVE_V.length !== 4) throw new Error('cut check failed');

// ---------- building blocks ----------
type DotMark = { pts: Pt[]; color: string; from: number; step?: number; ring?: boolean; to?: number };

/** Dot paper (nx × ny dots); marks light dots up (glow) or ring them. */
const Paper: React.FC<{ g: G; nx?: number; ny?: number; marks?: DotMark[]; r?: number }> = ({ g, nx = 8, ny = nx, marks = [], r = 9 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <g>
      {range(ny).flatMap((y) =>
        range(nx).map((x) => {
          const [cx, cy] = g([x, y]);
          const hits = marks.flatMap((m) => {
            const i = m.pts.findIndex((p) => p[0] === x && p[1] === y);
            if (i < 0) return [];
            const o = m.to === undefined ? 1 : 1 - ease(f, m.to, 8);
            return [{ m, s: pop(f, m.from + i * (m.step ?? 2), fps), o }];
          });
          return (
            <g key={`${x}-${y}`}>
              <circle cx={cx} cy={cy} r={r} fill={hits.some((h) => h.s > 0 && h.o > 0) ? INK : '#9aa3b5'} />
              {hits.map((h, k) =>
                h.o <= 0 || h.s <= 0 ? null : h.m.ring ? (
                  <circle key={k} cx={cx} cy={cy} r={r * 2.1} fill="none" stroke={h.m.color} strokeWidth={6} opacity={Math.min(1, h.s) * h.o} />
                ) : (
                  <g key={k} opacity={h.o}>
                    <circle cx={cx} cy={cy} r={r * 2.5 * h.s} fill={h.m.color} opacity={0.22} />
                    <circle cx={cx} cy={cy} r={r * 1.5 * h.s} fill={h.m.color} />
                  </g>
                ),
              )}
            </g>
          );
        }),
      )}
    </g>
  );
};

const SText: React.FC<{ x: number; y: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; opacity?: number; children: React.ReactNode }> = ({ x, y, size = 48, color = INK, anchor = 'middle', opacity = 1, children }) =>
  opacity <= 0 ? null : (
    <text x={x} y={y} fill={color} fontFamily={NUNITO} fontWeight={800} fontSize={size} textAnchor={anchor} dominantBaseline="middle" opacity={opacity}>
      {children}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; width?: number; progress?: number; opacity?: number }> = ({ a, b, color, width = 9, progress = 1, opacity = 1 }) =>
  opacity <= 0 || progress <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * progress} y2={a[1] + (b[1] - a[1]) * progress} stroke={color} strokeWidth={width} strokeLinecap="round" opacity={opacity} />
  );

/** A polygon drawn corner to corner from frame `from`, optionally gone from `hide`. */
const Shape: React.FC<{ g: G; pts: Pt[]; color: string; from?: number; hide?: number; fill?: boolean; fillOpacity?: number; dashed?: boolean; width?: number; dur?: number; opacity?: number }> = ({ g, pts, color, from = 0, hide, fill = true, fillOpacity = 0.1, dashed, width = 7, dur = 26, opacity = 1 }) => {
  const f = useCurrentFrame();
  const h = hide === undefined ? 0 : ease(f, hide, 8);
  return <Poly pts={pts.map(g)} color={color} fill={fill ? color : undefined} fillOpacity={fillOpacity} width={width} dashed={dashed} progress={ease(f, from, dur)} opacity={opacity * (1 - h)} />;
};

/** The four corner labels, each from its own frame; order = [left, bottom, right, top]. */
const CornerLabels: React.FC<{ g: G; pts: Pt[]; cues?: number[]; hide?: number }> = ({ g, pts, cues = [0, 0, 0, 0], hide }) => {
  const f = useCurrentFrame();
  const h = hide === undefined ? 0 : ease(f, hide, 8);
  return (
    <>
      {pts.map(([x, y], i) => {
        const [px, py] = g([x, y]);
        const o = ease(f, cues[i], 8) * (1 - h);
        const pos: [number, number, 'start' | 'middle' | 'end'][] = [[px - 24, py, 'end'], [px, py + 50, 'middle'], [px + 24, py, 'start'], [px, py - 50, 'middle']];
        return <SText key={i} x={pos[i][0]} y={pos[i][1]} anchor={pos[i][2]} opacity={o}>{`(${x}, ${y})`}</SText>;
      })}
    </>
  );
};

const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end, size = 58, color }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** One maths row that grows: each step replaces the one before it (a prefix, so nothing jumps) at its own frame. */
const Eq: React.FC<{ x: number; y: number; steps: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, steps, size = 58, color, end = INF }) => {
  const f = useCurrentFrame();
  const ok = steps.filter(([, s]) => f >= s);
  if (!ok.length || f >= end) return null;
  const first = steps[0][1];
  const o = ease(f, first, 10) * (1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, first, 12)) * 20}px)` }}>
      <Tex tex={ok[ok.length - 1][0]} size={size} color={color} />
    </div>
  );
};

const Note: React.FC<React.PropsWithChildren<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; w?: number }>> = ({ x, y, start, end, size = 52, color = INK, w = 860, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, color, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>{children}</div>;
};

const Tag: React.FC<React.PropsWithChildren<{ x: number; y: number; start: number; end?: number; color: string; size?: number }>> = ({ x, y, start, end, color, size = 50, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return <Pill x={x} y={y} color={color} style={{ fontSize: size, opacity: o, transform: `scale(${0.9 + 0.1 * o})`, transformOrigin: '0 50%' }}>{children}</Pill>;
};

const QCard: React.FC<React.PropsWithChildren<{ y: number; size?: number; style?: React.CSSProperties }>> = ({ y, size = 44, style, children }) => (
  <div style={{ position: 'absolute', left: X0, top: y, width: 860, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...style }}>{children}</div>
);

const NB = (t: string) => <span style={{ whiteSpace: 'nowrap' }}>{t}</span>;
const CHOICES = ['20', '21', '22', '23', '24'];
const prompt = (on: number[] = [INF, INF, INF]) => (
  <>
    On dot paper with dots <Mark on={on[0]}>1 unit apart</Mark>, a square has <Mark on={on[1]}>corners at the dots {NB('(0, 3)')}, {NB('(4, 0)')}, {NB('(7, 4)')} and {NB('(3, 7)')}</Mark>.{' '}
    <Mark on={on[2]}>How many dots lie strictly inside the square?</Mark>
  </>
);
const PROMPT_ON: number[] = [0, 0, 0];
const PROMPT_V = <>A square has corners at the dots {NB('(0, 3)')}, {NB('(5, 0)')}, {NB('(8, 5)')} and {NB('(3, 8)')}. How many dots lie strictly inside this square?</>;

/** Brace-free unit bracket under two neighbouring dots. */
const UnitBracket: React.FC<{ g: G; at0: number }> = ({ g, at0 }) => {
  const f = useCurrentFrame();
  const a = g([0, 0]);
  const b = g([1, 0]);
  return (
    <g opacity={ease(f, at0, 12)}>
      <path d={`M ${a[0]} ${a[1] + 18} V ${a[1] + 26} H ${b[0]} V ${a[1] + 18}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <SText x={(a[0] + b[0]) / 2} y={a[1] + 54} size={48}>1</SText>
    </g>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Shape g={GM} pts={Q} color={GREEN} from={8} dur={50} />
        <Paper g={GM} />
      </Stage>
      <div style={{ position: 'absolute', left: X0, top: 280, width: 860, fontSize: 104, fontWeight: 900, lineHeight: 1.1, ...fadeUp(f, 10, 14) }}>
        <div>How many dots</div>
        <div style={{ color: GREEN }}>inside?</div>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lab = sq(scene, 2, 'zero four seven three');
  return (
    <>
      <Stage>
        <Shape g={GM} pts={Q} color={GREEN} from={0} dur={1} />
        <Paper g={GM} />
        <UnitBracket g={GM} at0={wf(scene, 1, 'one unit', 0, -4)} />
        <CornerLabels g={GM} pts={Q} cues={lab} />
      </Stage>
      <QCard y={110} style={fadeUp(f, 0, 10)}>{prompt([wf(scene, 1, 'one unit'), wf(scene, 2, 'corners'), wf(scene, 3, 'strictly', 0, -4)])}</QCard>
      <Choices x={X0} y={540} start={(i) => 18 + i * 3} items={CHOICES} />
    </>
  );
};


const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const edge = wf(scene, 0, 'edge');
  const four = wf(scene, 1, 'four');
  return (
    <>
      <Stage>
        <Shape g={GM} pts={Q} color={GREEN} from={0} dur={1} />
        <CornerLabels g={GM} pts={Q} />
        <Paper
          g={GM}
          marks={[
            { pts: [[4, 0]], color: RED, from: edge, ring: true },
            { pts: Q, color: RED, from: four, step: 5, ring: true },
          ]}
        />
      </Stage>
      <QCard y={110} style={fadeUp(f, 0, 10)}>{prompt(PROMPT_ON)}</QCard>
      <Choices x={X0} y={540} start={() => 0} items={CHOICES} />
      <Tag x={X0} y={680} start={edge} end={four} color={RED}>on an edge: not inside</Tag>
      <Tag x={X0} y={680} start={four} color={RED}>4 corners: out</Tag>
    </>
  );
};

const makePause = (text: React.ReactNode, choices: boolean, fig: React.ReactNode): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>{fig}</Stage>
      <QCard y={110} size={48} style={{ padding: '22px 40px', ...fadeUp(f, 4) }}>{text}</QCard>
      {choices && <Choices x={X0} y={320} start={() => 0} items={CHOICES} />}
      <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.75)', transformOrigin: '0 0' }}>
        <Countdown scene={scene} seconds={5} x={1920} y={860} tick={TICK} />
      </div>
    </>
  );
};

const FigTry1 = (
  <>
    <Shape g={GM} pts={Q} color={GREEN} from={0} dur={1} />
    <Paper g={GM} />
    <CornerLabels g={GM} pts={Q} />
  </>
);

const Sol1Box: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const boxAt = wf(scene, 0, 'box');
  const sev = sq(scene, 0, 'seven seven');
  const rows = sq(scene, 1, 'six six thirty');
  const tri = wf(scene, 2, 'triangle');
  const dots = wf(scene, 2, 'dots');
  const bot = GM([3.5, 0]);
  const lef = GM([0, 3.5]);
  return (
    <>
      <Stage>
        {TRI.map((t, i) => (
          <Poly key={i} pts={t.map(GM)} color={RED} fill={RED} fillOpacity={0.3} width={3} progress={ease(f, tri + i * 6, 10)} />
        ))}
        <Shape g={GM} pts={Q} color={GREEN} from={0} dur={1} opacity={0.9} />
        <Shape g={GM} pts={[[0, 0], [7, 0], [7, 7], [0, 7]]} color={VIOLET} from={boxAt} dur={34} fill={false} width={8} />
        <Paper
          g={GM}
          marks={[
            { pts: BOX, color: BLUE, from: rows[0], step: 2 },
            { pts: TRI_DOTS.flat(), color: RED, from: dots, step: 2 },
          ]}
        />
        <SText x={bot[0]} y={bot[1] + 46} size={52} color={VIOLET} opacity={ease(f, sev[0], 10)}>7</SText>
        <SText x={lef[0] - 50} y={lef[1]} size={52} color={VIOLET} opacity={ease(f, sev[1], 10)}>7</SText>
      </Stage>
      <Eq x={X0} y={170} steps={[[T`6`, rows[0]], [T`6 \times 6`, rows[1]], [T`6 \times 6 = 36`, rows[2]]]} />
      <Note x={X0} y={330} start={tri} size={52} color={RED}>corner triangles: out</Note>
    </>
  );
};

const Sol1Corner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rect = wf(scene, 0, 'rectangle');
  const [wide, tall] = sq(scene, 0, 'four three', 'rectangle');
  const cols = sq(scene, 1, 'three two six');
  const cut = wf(scene, 2, 'cut');
  const drops = wf(scene, 2, 'drops');
  const steps = sq(scene, 3, 'one two three');
  const whole = wf(scene, 3, 'whole');
  const each = wf(scene, 4, 'each');
  const l4 = at(scene, 4, 0);
  const a = GZ([0, 3]);
  const b = GZ([4, 0]);
  const hts = [T`3\vphantom{\dfrac{9}{4}}`, T` \to \dfrac{9}{4}`, T` \to \dfrac{6}{4}`, T` \to \dfrac{3}{4}`];
  const after = wf(scene, 3, 'after');
  return (
    <>
      <Stage>
        <Poly pts={[[0, 0], [4, 0], [0, 3]].map((p) => GZ(p as Pt))} color={RED} fill={RED} fillOpacity={0.22} width={3} progress={ease(f, 2, 12)} />
        <Shape g={GZ} pts={[[0, 0], [4, 0], [4, 3], [0, 3]]} color={VIOLET} from={rect} dur={30} fill={false} width={7} />
        <Seg a={a} b={b} color={AMBER} width={10} progress={ease(f, cut, 24)} />
        <Paper
          g={GZ}
          nx={5}
          ny={4}
          r={11}
          marks={[
            { pts: RECT_DOTS, color: BLUE, from: cols[0], step: 5, to: each },
            { pts: BELOW, color: RED, from: each, step: 4 },
            { pts: ABOVE, color: GREEN, from: each + 12, step: 4 },
          ]}
        />
        {[1, 2, 3].map((k, i) => {
          const p = GZ([k, 3 - 0.75 * k]);
          const o = ease(f, steps[i], 10);
          return o > 0 ? <circle key={k} cx={p[0]} cy={p[1]} r={17} fill="#fff" stroke={AMBER} strokeWidth={7} opacity={o} /> : null;
        })}
        <SText x={GZ([2, 0])[0]} y={GZ([0, 0])[1] + 52} size={52} color={VIOLET} opacity={ease(f, wide, 10)}>4</SText>
        <SText x={GZ([0, 1.5])[0] - 44} y={GZ([0, 1.5])[1]} size={52} color={VIOLET} opacity={ease(f, tall, 10)}>3</SText>
      </Stage>
      <Eq x={X0} y={110} steps={[[T`3`, cols[0]], [T`3 \times 2`, cols[1]], [T`3 \times 2 = 6`, cols[2]]]} />
      <TexRow x={X0} y={200} tex={T`\text{1 across} \to \dfrac{3}{4}\text{ down}`} start={drops} />
      <Note x={X0} y={400} start={after} end={l4} size={52} color={AMBER}>height of the cut:</Note>
      <Eq x={X0} y={480} steps={hts.map((_, i): [string, number] => [hts.slice(0, i + 1).join(''), i ? steps[i - 1] : after])} end={l4} />
      <Note x={X0} y={670} start={whole} end={l4} size={52} color={RED}>never a whole number</Note>
      <Note x={X0} y={420} start={wf(scene, 4, 'three')} size={72} color={GREEN}>3 and 3</Note>
    </>
  );
};

const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const same = wf(scene, 0, 'same');
  const turned = wf(scene, 0, 'turned');
  const [four, three, twelve] = sq(scene, 0, 'four three twelve', 'turned');
  const cuts = wf(scene, 1, 'cuts');
  const [thirty] = sq(scene, 1, 'thirty');
  const minus = wf(scene, 1, 'minus');
  const tw = wf(scene, 1, 'twelve', 0, 0, 0);
  const twentyFour = wf(scene, 2, 'twenty');
  const choice = wf(scene, 2, 'choice');
  const sides = range(4).map((i) => [GM(Q[i]), GM(Q[(i + 1) % 4])] as [Pt, Pt]);
  return (
    <>
      <Stage>
        {TRI.map((t, i) => (
          <Poly key={i} pts={t.map(GM)} color={RED} fill={RED} fillOpacity={0.3} width={3} progress={1} opacity={1 - ease(f, minus, 12)} />
        ))}
        <Shape g={GM} pts={Q} color={GREEN} from={0} dur={1} opacity={0.9} />
        {sides.map(([p, q], i) => (
          <Seg key={i} a={p} b={q} color={AMBER} width={12} progress={ease(f, cuts + i * 5, 12)} opacity={1 - ease(f, minus, 10)} />
        ))}
        <Paper
          g={GM}
          marks={[
            { pts: INSIDE, color: BLUE, from: 0, step: 0, to: twentyFour },
            { pts: TRI_DOTS.flat(), color: BLUE, from: 0, step: 0, to: minus },
            { pts: TRI_DOTS[0], color: RED, from: same, step: 3, to: minus },
            { pts: TRI_DOTS.slice(1).flat(), color: RED, from: turned, step: 3, to: minus },
            { pts: INSIDE, color: GREEN, from: twentyFour, step: 2 },
          ]}
        />
      </Stage>
      <Eq x={X0} y={140} steps={[[T`4`, four], [T`4 \times 3`, three], [T`4 \times 3 = 12`, twelve]]} />
      <Eq x={X0} y={270} steps={[[T`36`, thirty], [T`36 - 12`, tw], [T`36 - 12 = 24`, twentyFour]]} />
      <Note x={X0} y={420} start={cuts} end={minus} size={52} color={AMBER}>no dots on the cuts</Note>
      <Confetti x={1700} y={560} start={choice} seed={5} />
      <Answer x={1700} y={560} value="24" start={choice} chime={CHIME} />
      <Pill x={1570} y={730} color={C.green} style={{ fontSize: 50, opacity: ease(f, choice, 10) }}>Choice E</Pill>
    </>
  );
};

const RULE1 = T`\text{area} = \text{inside} + \text{edge} \div 2 - 1`;
const RULE2 = T`\text{inside} = \text{area} - \text{edge} \div 2 + 1`;

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pick = wf(scene, 0, 'pick\'s', 0, 0);
  const l2 = at(scene, 2, 0.35);
  const l3 = at(scene, 3, 0.3);
  const [four1, three1] = sq(scene, 4, 'four three');
  const pyth = wf(scene, 4, 'pythagoras');
  const [sixteen, , twentyFive] = sq(scene, 4, 'sixteen nine twenty');
  const [four5, two5] = sq(scene, 5, 'four two');
  const [t25, t2, t1, t24] = sq(scene, 6, 'twenty two one twenty');
  const ring = wf(scene, 5, 'corners');
  const a = GM([0, 3]);
  const corner = GM([4, 3]);
  const b = GM([4, 0]);
  return (
    <>
      <Stage>
        <Shape g={GM} pts={Q} color={GREEN} from={0} dur={1} opacity={0.9} />
        <Seg a={a} b={corner} color={AMBER} width={10} progress={ease(f, four1, 12)} />
        <Seg a={corner} b={b} color={AMBER} width={10} progress={ease(f, three1, 12)} />
        <SText x={(a[0] + corner[0]) / 2} y={a[1] - 44} size={52} color={AMBER} opacity={ease(f, four1, 10)}>4</SText>
        <SText x={corner[0] + 44} y={(corner[1] + b[1]) / 2} size={52} color={AMBER} opacity={ease(f, three1, 10)}>3</SText>
        <Paper
          g={GM}
          marks={[
            { pts: Q, color: BLUE, from: ring, step: 5, ring: true },
            { pts: INSIDE, color: GREEN, from: t24, step: 2 },
          ]}
        />
      </Stage>
      <Note x={X0} y={95} start={pick} end={l2} size={64} color={VIOLET}>Pick's rule</Note>
      <TexRow x={X0} y={120} tex={RULE1} start={l2} size={56} />
      <TexRow x={X0} y={230} tex={RULE2} start={l3} size={56} />
      <Eq x={X0} y={385} size={56} steps={[[T`\text{area} = 4^2 + 3^2`, pyth]]} />
      <Eq x={X0} y={460} size={56} steps={[[T`= 16 + 9`, sixteen], [T`= 16 + 9 = 25`, twentyFive]]} />
      <Eq x={X0} y={540} size={56} steps={[[T`\text{edge} = 4`, four5], [T`\text{edge} = 4, \; 4 \div 2 = 2`, two5]]} />
      <Eq x={X0} y={650} steps={[[T`25`, t25], [T`25 - 2`, t2], [T`25 - 2 + 1`, t1], [T`25 - 2 + 1 = 24`, t24]]} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  const card = (i: number, label: string, val: string, strikeAt: number, rows: React.ReactNode, note: string, noteAt: number) => {
    const s = L(i);
    const end = i === 3 ? wf(scene, 4, 'by') : L(i + 1); // card A's sum ends its line: hold it ~2 s
    const o = ease(f, s, 10) * (1 - ease(f, end, 10));
    if (o <= 0) return null;
    return (
      <div key={i} style={{ position: 'absolute', left: X0, top: 120, width: 860, height: 330, boxSizing: 'border-box', background: C.card, border: `5px solid ${RED}`, borderRadius: 32, padding: '26px 40px', opacity: o, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        <div style={{ fontSize: 56, fontWeight: 900, marginBottom: 20, whiteSpace: 'nowrap' }}>
          Choice {label} ·{' '}
          <span style={{ position: 'relative', display: 'inline-block' }}>
            {val}
            <span style={{ position: 'absolute', left: -8, top: '54%', height: 9, borderRadius: 5, background: RED, width: `${ease(f, strikeAt, 14) * 112}%` }} />
          </span>
        </div>
        <div style={{ position: 'relative', height: 100 }}>{rows}</div>
        <div style={{ fontSize: 52, fontWeight: 800, color: RED, marginTop: 16, whiteSpace: 'nowrap', opacity: ease(f, noteAt, 10) }}>{note}</div>
      </div>
    );
  };
  const rc = (s: string) => T`\textcolor{#ef4343}{${s}}`;
  const [d25] = sq(scene, 0, 'twenty');
  const [c25] = sq(scene, 1, 'twenty', 'half');
  const aa = sq(scene, 3, 'four one', 'away all');
  const e8 = wf(scene, 4, 'eight');
  const area4 = wf(scene, 4, 'four');
  const [f4, fMinus4, fPlus1, f1] = sq(scene, 5, 'four four one one');
  const mid = wf(scene, 5, 'middle');
  const q2 = at(scene, 4, 0) - 8;
  return (
    <>
      <Stage>
        <Shape g={GM} pts={Q} color={GREEN} from={0} dur={1} opacity={0.5} hide={q2} />
        <Shape g={GM} pts={SQ2} color={GREEN} from={q2 + 8} dur={20} />
        <Paper
          g={GM}
          marks={[
            { pts: SQ2EDGE, color: BLUE, from: e8, step: 4, ring: true },
            { pts: [[3, 3]], color: GREEN, from: mid },
          ]}
        />
      </Stage>
      {card(0, 'D', '23', wf(scene, 0, 'forgets'),
        <Eq x={0} y={0} steps={[[T`25 - 2 = 23`, d25]]} />, 'the + 1 is missing', wf(scene, 0, 'plus'))}
      {card(1, 'C', '22', wf(scene, 1, 'takes'),
        <Eq x={0} y={0} steps={[[T`25 - ${rc('4')} + 1 = 22`, c25]]} />, 'all 4 edge dots, not half', wf(scene, 1, 'all'))}
      {card(2, 'B', '21', wf(scene, 2, 'both'),
        <Eq x={0} y={0} steps={[[T`25 - ${rc('4')} = 21`, wf(scene, 2, 'slips')]]} />, 'both slips at once', wf(scene, 2, 'both'))}
      {card(3, 'A', '20', wf(scene, 3, 'took'),
        <Eq x={0} y={0} steps={[[T`25 - ${rc('4')}`, aa[0]], [T`25 - ${rc('4')} ${rc('- 1')} = 20`, aa[1]]]} />, '4 off, then 1 more', aa[1])}
      <Eq x={X0} y={150} steps={[[T`\text{area} = 4`, area4]]} />
      <Eq x={X0} y={270} steps={[[T`\text{edge dots} = 8`, e8], [T`\text{edge dots} = 8, \; 8 \div 2 = 4`, fMinus4]]} />
      <Eq x={X0} y={420} steps={[[T`4`, f4], [T`4 - 4`, fMinus4], [T`4 - 4 + 1`, fPlus1], [T`4 - 4 + 1 = 1`, f1]]} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lab = sq(scene, 0, 'zero five eight three');
  return (
    <>
      <Stage>
        <Shape g={GV} pts={QV} color={GREEN} from={wf(scene, 0, 'square')} dur={30} />
        <Paper g={GV} nx={9} />
        <CornerLabels g={GV} pts={QV} cues={lab} />
      </Stage>
      <QCard y={170} size={48} style={fadeUp(f, 4, 10)}>{PROMPT_V}</QCard>
    </>
  );
};

const Try2 = makePause(
  <>Dots 1 unit apart. How many dots lie strictly inside this square?</>,
  false,
  <>
    <Shape g={GV} pts={QV} color={GREEN} from={0} dur={1} />
    <Paper g={GV} nx={9} />
    <CornerLabels g={GV} pts={QV} />
  </>,
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const snug = wf(scene, 0, 'snug');
  const [e1, e2] = sq(scene, 0, 'eight eight');
  const [s1, s2, forty] = sq(scene, 0, 'seven seven forty');
  const l1 = at(scene, 1, 0);
  const rectAt = wf(scene, 1, 'rectangle');
  const [five, three] = sq(scene, 1, 'five three', 'rectangle');
  const [c4, c2, c8] = sq(scene, 2, 'four two eight');
  const l4 = at(scene, 4, 0);
  const drops = wf(scene, 3, 'drops');
  const half = wf(scene, 3, 'half');
  const l3 = at(scene, 3, 0);
  const tri = wf(scene, 4, 'triangles');
  const [t4, t16] = sq(scene, 4, 'four sixteen');
  const fortyN = wf(scene, 4, 'forty');
  const minus = wf(scene, 4, 'minus');
  const thirty = wf(scene, 5, 'thirty');
  const dots = wf(scene, 5, 'dots');
  const [p25, p9, p34] = sq(scene, 6, 'twenty nine thirty');
  const [m2, m1] = sq(scene, 6, 'two one', 'minus');
  const t33 = wf(scene, 6, 'thirty', 0, 0, 1);
  const bot = GV([4, 0]);
  const lef = GV([0, 4]);
  const cutA = GV([0, 3]);
  const cutB = GV([5, 0]);
  return (
    <>
      <Stage>
        <Shape g={GV} pts={QV} color={GREEN} from={0} dur={1} opacity={0.9} />
        <Shape g={GV} pts={[[0, 0], [8, 0], [8, 8], [0, 8]]} color={VIOLET} from={snug} dur={34} fill={false} width={8} />
        <Shape g={GV} pts={[[0, 0], [5, 0], [5, 3], [0, 3]]} color={AMBER} from={rectAt} dur={26} fill={false} width={6} dashed />
        <Seg a={cutA} b={cutB} color={AMBER} width={10} progress={ease(f, rectAt + 16, 22)} />
        <Paper
          g={GV}
          nx={9}
          marks={[
            { pts: BOX_V, color: BLUE, from: s1, step: 1, to: thirty },
            { pts: RECT_V, color: AMBER, from: c4, step: 4, to: half },
            { pts: BELOW_V, color: RED, from: half, step: 4 },
            { pts: ABOVE_V, color: GREEN, from: half + 8, step: 4, to: thirty },
            { pts: TRI_DOTS_V.slice(1).flat(), color: RED, from: tri, step: 3 },
            { pts: INSIDE_V, color: GREEN, from: thirty, step: 1 },
          ]}
        />
        <SText x={bot[0]} y={bot[1] + 46} size={52} color={VIOLET} opacity={ease(f, e1, 10) * (1 - ease(f, l1, 10))}>8</SText>
        <SText x={lef[0] - 50} y={lef[1]} size={52} color={VIOLET} opacity={ease(f, e2, 10) * (1 - ease(f, l1, 10))}>8</SText>
        <SText x={GV([2.5, 0])[0]} y={bot[1] + 46} size={52} color={AMBER} opacity={ease(f, five, 10)}>5</SText>
        <SText x={GV([0, 1.5])[0] - 50} y={GV([0, 1.5])[1]} size={52} color={AMBER} opacity={ease(f, three, 10)}>3</SText>
      </Stage>
      <Eq x={X0} y={110} steps={[[T`7`, s1], [T`7 \times 7`, s2], [T`7 \times 7 = 49`, forty]]} />
      <Eq x={X0} y={215} steps={[[T`4`, c4], [T`4 \times 2`, c2], [T`4 \times 2 = 8`, c8]]} end={l4} />
      <TexRow x={X0} y={320} tex={T`\text{1 across} \to \dfrac{3}{5}\text{ down}`} start={drops} end={l4} />
      <Note x={X0} y={440} start={wf(scene, 3, 'four')} end={l4} size={72} color={GREEN}>4 and 4</Note>
      <Eq x={X0} y={215} steps={[[T`4`, t4], [T`4 \times 4 = 16`, t16]]} />
      <Eq x={X0} y={320} steps={[[T`49`, fortyN], [T`49 - 16`, minus], [T`49 - 16 = 33`, thirty]]} />
      <Eq x={X0} y={460} size={56} steps={[[T`\text{area} = 25`, p25], [T`\text{area} = 25 + 9`, p9], [T`\text{area} = 25 + 9 = 34`, p34]]} end={INF} />
      <Eq x={X0} y={565} size={56} steps={[[T`34 - 2`, m2], [T`34 - 2 + 1`, m1], [T`34 - 2 + 1 = 33`, t33]]} />
      <Confetti x={1700} y={330} start={dots} seed={9} />
      <Answer x={1700} y={330} value="33" start={dots} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  return (
    <>
      <Stage>
        <Shape g={GM} pts={Q} color={GREEN} from={0} dur={14} />
        <Paper g={GM} marks={[{ pts: INSIDE, color: GREEN, from: 4, step: 2 }]} />
      </Stage>
      <QCard y={130} size={52} style={fadeUp(f, wf(scene, 0, 'box'), 12)}>
        <div style={{ fontWeight: 900 }}>Box − corners</div>
      </QCard>
      <QCard y={290} size={52} style={fadeUp(f, wf(scene, 0, 'pick\'s'), 12)}>
        <div style={{ fontWeight: 900 }}>Pick's rule</div>
      </QCard>
      <TexRow x={X0} y={470} tex={RULE2} start={t(1, 0.15)} size={56} />
      <SignOff start={t(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(<>Dots 1 unit apart. How many dots lie strictly inside the square?</>, true, FigTry1),
  'sol1-box': Sol1Box,
  'sol1-corner': Sol1Corner,
  'sol1-total': Sol1Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};


export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the leaning square on dot paper, every dot the same grey. No answer, no box, no numbers.
const TG = mk(60, 600, 80);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<div>Trapped!</div>, <div style={{ color: C.red }}>Count Them?</div>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Poly pts={Q.map(TG)} color={GREEN} fill={GREEN} fillOpacity={0.12} width={12} progress={1} />
      {grid(8).map(([x, y]) => {
        const [cx, cy] = TG([x, y]);
        return <circle key={`${x}-${y}`} cx={cx} cy={cy} r={13} fill="#9aa3b5" />;
      })}
    </svg>
  </ThumbFrame>
);
