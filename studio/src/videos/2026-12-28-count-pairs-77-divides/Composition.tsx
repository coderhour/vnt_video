import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer, Mark } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { ThumbFrame } from '../../lib/Thumb';
import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-28-count-pairs-77-divides';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const SAME = C.green; // same remainders
const OPP = C.violet; // opposite remainders
const TRAP = C.red;
const F7 = C.blue;
const F11 = C.amber;
const INF = 1e9;
const tc = (col: string, tex: string) => `\\textcolor{${col}}{${tex}}`;
const CHOICES = ['154', '231', '273', '299', '462'];

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i; throws when it is not there. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- helpers ----------

/** Maths that fades up at `start`. (x, y) = left edge, or centre with `center`. */
const Eq: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number; center?: boolean }> = ({
  x = 0, y, tex, start, size = 56, color = C.ink, out, center = false,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', whiteSpace: 'nowrap', opacity: o, transform: `${center ? 'translateX(-50%) ' : ''}${s.transform ?? ''}` }}>
      <Tex tex={tex} size={Math.max(56, size)} color={color} />
    </div>
  );
};

type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; out?: number }> = ({ x, y, parts, size = 64, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  if (f < parts[0][1] || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: o }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={Math.max(56, size)} color={color} />
        </span>
      ))}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; w?: number; center?: boolean; out?: number; weight?: number; children: React.ReactNode }> = ({
  x, y, start, color = C.ink, size = 48, w, center, out, weight = 900, children,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - (w ?? 800) / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: Math.max(48, size), fontWeight: weight, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.25, opacity: o, transform: s.transform }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; bg?: string; border?: string; opacity?: number; radius?: number; out?: number; children?: React.ReactNode }> = ({
  x, y, w, h, start, bg = C.card, border = C.line, opacity = 1, radius = 18, out, children,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * opacity * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: radius, background: bg, border: `4px solid ${border}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, whiteSpace: 'nowrap', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.06)', opacity: o, transform: s.transform }}>
      {children}
    </div>
  );
};

/** A big number in a box (a value chip). */
const Num: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; n: string; color: string; out?: number; grey?: boolean }> = ({ x, y, w = 140, h = 100, start, n, color, out, grey }) => (
  <Box x={x} y={y} w={w} h={h} start={start} border={grey ? C.muted : color} bg={C.card} out={out} opacity={grey ? 0.55 : 1}>
    <span style={{ fontSize: 64, fontWeight: 900, color: grey ? C.muted : color }}>{n}</span>
  </Box>
);

/** Red cross, popping in at `start`. (x, y) = centre. */
const Cross: React.FC<{ x: number; y: number; start: number; size?: number; out?: number }> = ({ x, y, start, size = 64, out }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s})`, opacity: out === undefined ? 1 : fadeTo(f, out, 0, 10) }}>
      <circle cx={27} cy={27} r={27} fill={C.red} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
    {children}
  </svg>
);

// ---------- remainder grid ----------

type Cell = { a: number; b: number; color: string; start: number };
const CELL_FILL: Record<string, string> = { [SAME]: 'rgba(33,196,93,0.38)', [OPP]: 'rgba(123,97,255,0.38)' };

/** n×n grid, columns = x's remainder (left to right), rows = y's remainder (top to bottom). */
const Grid: React.FC<{
  ox: number; oy: number; n: number; cell: number;
  head?: boolean; headSize?: number; headStart?: number;
  cells?: Cell[]; rings?: { a: number; b: number; start: number; color: string }[]; opacity?: number; axes?: boolean; axisStart?: number;
}> = ({ ox, oy, n, cell, head = false, headSize = 48, headStart = 0, cells = [], rings = [], opacity = 1, axes = true, axisStart = 0 }) => {
  const f = useCurrentFrame();
  const W = n * cell;
  const ax = ease(f, axisStart, 12);
  const hp = ease(f, headStart, 10);
  return (
    <g opacity={opacity}>
      {range(n).flatMap((i) => range(n).map((j) => (
        <rect key={`${i}-${j}`} x={ox + i * cell} y={oy + j * cell} width={cell} height={cell} fill="#fff" stroke={C.line} strokeWidth={2} />
      )))}
      {cells.map((c, k) => {
        const p = pop(f, c.start);
        if (p <= 0) return null;
        const cx = ox + (c.a + 0.5) * cell;
        const cy = oy + (c.b + 0.5) * cell;
        const w = (cell - 4) * Math.min(1, p);
        return <rect key={k} x={cx - w / 2} y={cy - w / 2} width={w} height={w} rx={cell * 0.12} fill={CELL_FILL[c.color]} stroke={c.color} strokeWidth={cell > 60 ? 5 : 3} />;
      })}
      {rings.map((r, k) => {
        const p = pop(f, r.start);
        if (p <= 0) return null;
        const cx = ox + (r.a + 0.5) * cell;
        const cy = oy + (r.b + 0.5) * cell;
        const w = (cell + 6) * Math.min(1.1, p);
        return <rect key={k} x={cx - w / 2} y={cy - w / 2} width={w} height={w} rx={cell * 0.16} fill="none" stroke={r.color} strokeWidth={7} strokeDasharray={cell > 60 ? '12 8' : undefined} />;
      })}
      {head && range(n).map((i) => (
        <g key={i} opacity={hp}>
          <text x={ox + (i + 0.5) * cell} y={oy - 14} fontFamily={NUNITO} fontWeight={900} fontSize={headSize} textAnchor="middle" fill={C.ink}>{i}</text>
          <text x={ox - 16} y={oy + (i + 0.5) * cell + headSize * 0.36} fontFamily={NUNITO} fontWeight={900} fontSize={headSize} textAnchor="end" fill={C.ink}>{i}</text>
        </g>
      ))}
      {axes && (
        <g opacity={ax}>
          <text x={ox + W + 16} y={oy - 14} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="start" fill={C.ink}>x →</text>
          <text x={ox - headSize - 40} y={oy + W / 2 + 17} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="end" fill={C.ink}>y ↓</text>
        </g>
      )}
      <rect x={ox} y={oy} width={W} height={W} fill="none" stroke={C.ink} strokeOpacity={0.35} strokeWidth={3} />
    </g>
  );
};

/** Good cells for modulus n: (r, r) green and (r, n − r) purple. */
const goodCells = (n: number, same: (r: number) => number, opp: (r: number) => number): Cell[] => [
  ...range(n).map((r): Cell => ({ a: r, b: r, color: SAME, start: same(r) })),
  ...range(n - 1).map((k): Cell => ({ a: k + 1, b: n - (k + 1), color: OPP, start: opp(k) })),
];

// ---------- question card + choices ----------

/** The question. `full` = the question scene (header + one row per line); otherwise a wrapped card for the pause / asked scenes. */
const QCard: React.FC<{ x: number; y: number; w: number; start: number; full?: boolean; r1?: number; r2?: number; mark?: { rng?: number; pairs?: number; div?: number } }> = ({
  x, y, w, start, full = false, r1 = -100, r2 = -100, mark = {},
}) => {
  const f = useCurrentFrame();
  const size = 50;
  const t = 56;
  const M = (on: number | undefined, children: React.ReactNode) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  const row1 = (
    <>Pick whole numbers <Tex tex="x" size={t} /> and <Tex tex="y" size={t} />, with {M(mark.rng, <Tex tex="0\le x,y\le76" size={t} />)}.</>
  );
  const row2 = (
    <>For {M(mark.pairs, 'how many ordered pairs')} <Tex tex="(x,y)" size={t} /> is <Tex tex="x^2-y^2" size={t} /> {M(mark.div, <>divisible by <Tex tex="77" size={t} />?</>)}</>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '26px 48px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', boxSizing: 'border-box', ...fadeUp(f, start) }}>
      {full ? (
        <>
          <div style={{ color: C.muted, fontWeight: 800 }}>AMC 10-style question</div>
          <div style={{ whiteSpace: 'nowrap', opacity: ease(f, r1, 10) }}>{row1}</div>
          <div style={{ whiteSpace: 'nowrap', opacity: ease(f, r2, 10) }}>{row2}</div>
        </>
      ) : (
        <>
          <div>{row1}</div>
          <div>{row2}</div>
        </>
      )}
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start: (i: number) => number; ok?: number; okStart?: number; gap?: number; read?: (i: number) => number }> = ({ x, y, size = 50, start, ok, okStart = 0, gap = 20, read }) => {
  const f = useCurrentFrame();
  const g = ok === undefined ? 0 : ease(f, okStart, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const isOk = i === ok;
        const being = read !== undefined && f >= read(i) && (i === 4 || f < read(i + 1)); // being read out
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: isOk && g > 0.5 ? 'rgba(33,196,93,0.18)' : C.card, border: `4px solid ${isOk && g > 0.5 ? C.green : being ? C.blue : 'transparent'}`, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: size * 0.9, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- tiles: 9 × 9 square with a 2 × 2 corner lifted out ----------

const Tiles: React.FC<{ ox: number; oy: number; t: number; lift: number; dx: number; dy?: number; label?: boolean }> = ({ ox, oy, t, lift, dx, dy = 0, label = false }) => (
  <g>
    {range(9).flatMap((r) => range(9).map((c) => {
      const corner = r >= 7 && c >= 7;
      const mx = corner ? lift * dx : 0;
      const my = corner ? lift * dy : 0;
      return (
        <rect key={`${r}-${c}`} x={ox + c * t + mx + 2} y={oy + r * t + my + 2} width={t - 4} height={t - 4} rx={t * 0.12} fill={corner ? 'rgba(123,97,255,0.30)' : 'rgba(33,196,93,0.26)'} stroke={corner ? OPP : SAME} strokeWidth={label ? 3 : 2} />
      );
    }))}
    <rect x={ox + 7 * t} y={oy + 7 * t} width={2 * t} height={2 * t} fill="none" stroke={OPP} strokeWidth={4} strokeDasharray="10 8" opacity={lift > 0.5 ? 0.8 : 0} />
  </g>
);

// ---------- Scene: intro ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const OX = 150;
  const OY = 170;
  const T = 60;
  const lift = ease(f, wf(scene, 0, 'two'), 16);
  return (
    <>
      <Svg>
        <Tiles ox={OX} oy={OY} t={T} lift={lift} dx={270} label />
      </Svg>
      <Eq x={OX + 4.5 * T} y={OY + 9 * T + 14} center start={wf(scene, 0, 'nine')} size={72} tex="9^2" />
      <Eq x={OX + 8 * T + 270} y={OY + 9 * T + 14} center start={wf(scene, 0, 'two', 0, 11)} size={72} tex="2^2" color={OPP} />
      <EqSplit x={1010} y={250} size={110} parts={[['9^2', wf(scene, 0, 'nine')], ['-', wf(scene, 0, 'minus')], ['2^2', wf(scene, 0, 'two')], ['=77', wf(scene, 0, 'exactly', 0, 9)]]} />
      <Box x={1010} y={500} w={620} h={100} start={wf(scene, 0, 'remember')} border={C.violet} bg={C.violetSoft}>
        <Tex tex="(x,y)=(9,2)" size={64} />
      </Box>
    </>
  );
};

// ---------- Scene: question / name / try ----------

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard full x={100} y={150} w={1700} start={at(scene, 0, 0)} r1={at(scene, 0, 0) + 6} r2={at(scene, 0, 0) + 12} mark={{ rng: wf(scene, 1, 'from zero'), pairs: wf(scene, 2, 'ordered pairs'), div: wf(scene, 2, 'divisible by') }} />
    <ChoiceRow x={110} y={560} size={52} start={(i) => at(scene, 0, 0) + 18 + i * 3} read={(i) => (i < 3 ? wf(scene, 3, 'abc'[i]) : wf(scene, 4, 'de'[i - 3]))} />
  </>
);

const NameScene: SceneComponent = () => (
  <>
    <QCard full x={100} y={150} w={1700} start={-100} r1={-100} r2={-100} />
    <ChoiceRow x={110} y={560} size={52} start={() => -100} />
  </>
);

const PauseScene = (seconds: number): SceneComponent => ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1330} start={-100} />
    <ChoiceRow x={60} y={490} size={48} gap={14} start={() => -100} />
    <Countdown scene={scene} seconds={seconds} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- Scene: asked ----------

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const LY = 700;
  const line = ease(f, wf(scene, 1, 'zero'), 14);
  const tick = (x: number, start: number, lab: string) => {
    const p = pop(f, start);
    return (
      <g key={lab} opacity={Math.min(1, p)}>
        <circle cx={x} cy={LY} r={16 * Math.min(1, p)} fill={C.violet} />
      </g>
    );
  };
  return (
    <>
      <QCard x={60} y={150} w={1330} start={-100} />
      <ChoiceRow x={60} y={490} size={48} gap={14} start={() => -100} />
      <Eq x={1410} y={170} start={wf(scene, 0, 'different')} size={56} tex={`(9,2)\\neq(2,9)`} />
      <Tag x={1410} y={260} start={wf(scene, 0, 'pair from')} size={48} color={C.muted}>the order counts</Tag>
      <Svg>
        {line > 0 && <line x1={160} y1={LY} x2={160 + 1600 * line} y2={LY} stroke={C.ink} strokeOpacity={0.4} strokeWidth={6} strokeLinecap="round" />}
        {tick(400, wf(scene, 1, 'negative'), 'a')}
        {tick(960, wf(scene, 1, 'zero'), 'b')}
        {tick(1520, wf(scene, 1, 'multiples'), 'c')}
      </Svg>
      <Eq x={400} y={LY - 100} center start={wf(scene, 1, 'negative')} size={60} tex="-77" />
      <Eq x={960} y={LY - 100} center start={wf(scene, 1, 'zero')} size={60} tex="0" />
      <Eq x={1520} y={LY - 100} center start={wf(scene, 1, 'multiples')} size={60} tex="77" />
      <Eq x={1520} y={LY + 40} center start={wf(scene, 1, 'multiples', 0, 10)} size={56} tex="9^2-2^2=77" />
      <Eq x={960} y={LY + 40} center start={wf(scene, 1, 'equal')} size={56} tex="5^2-5^2=0" />
      <Eq x={400} y={LY + 40} center start={wf(scene, 1, 'bigger')} size={56} tex="2^2-9^2=-77" />
      <EqSplit x={1410} y={350} size={56} parts={[['77\\times77', wf(scene, 2, 'seventy')], ['=5{,}929', wf(scene, 2, 'five thousand')]]} />
      <Tag x={1410} y={430} start={wf(scene, 2, 'pairs')} size={48} color={C.violet}>pairs to sort</Tag>
    </>
  );
};

// ---------- Scene: sol1-split ----------

const Split: SceneComponent = ({ scene }) => (
  <>
    <Eq x={130} y={170} start={wf(scene, 0, 'seventy', 0, 8)} size={84} tex={`77=${tc(F7, '7')}\\times${tc(F11, '11')}`} />
    <Tag x={900} y={196} start={wf(scene, 0, 'share no')} size={48} color={C.muted}>no common factor</Tag>
    <Eq x={130} y={340} start={wf(scene, 1, 'exactly')} size={68} tex={`77\\mid N\\;\\Longleftrightarrow\\;${tc(F7, '7\\mid N')}\\;\\text{and}\\;${tc(F11, '11\\mid N')}`} />
    <Tag x={1290} y={360} start={wf(scene, 1, 'when')} size={48} color={C.muted}>7 | N: “7 divides N”</Tag>
    <Eq x={130} y={520} start={wf(scene, 2, 'grows')} size={68} tex={`(x+7)^2=x^2+\\underline{${tc(F7, '14x+49')}}`} />
    <Tag x={130} y={640} start={wf(scene, 2, 'multiple')} size={48} color={F7}>14x + 49 = 7(2x + 7), a multiple of 7</Tag>
    <Tag x={130} y={730} start={wf(scene, 2, 'of seven', 1)} size={48} color={C.muted}>same for y, and same for 11</Tag>
  </>
);

// ---------- Scene: sol1-seven ----------

const PX = 900; // right panel

const Seven: SceneComponent = ({ scene }) => {
  const sameBase = wf(scene, 2, 'same');
  const oppStarts = [wf(scene, 4, 'six'), wf(scene, 4, 'five'), wf(scene, 4, 'so on'), wf(scene, 4, 'so on', 0, 10), wf(scene, 4, 'so on', 0, 20), wf(scene, 4, 'six new')];
  const cells = goodCells(7, (r) => sameBase + r * 5, (k) => oppStarts[k]);
  return (
    <>
      <Svg>
        <Grid ox={200} oy={200} n={7} cell={84} head headStart={0} axisStart={0} cells={cells}
          rings={[{ a: 0, b: 0, start: wf(scene, 3, 'both are'), color: C.ink }]} />
      </Svg>
      <EqSplit x={PX} y={190} size={60} parts={[['x^2-y^2', wf(scene, 0, 'x squared')], ['=(x-y)', wf(scene, 0, 'x minus')], ['(x+y)', wf(scene, 0, 'x plus')]]} />
      <Eq x={PX} y={290} start={wf(scene, 1, 'divides a product')} size={60} tex="7\mid(x-y)(x+y)" />
      <Eq x={PX} y={390} start={wf(scene, 1, 'at least')} size={60} tex={`${tc(SAME, '7\\mid x-y')}\\;\\text{or}\\;${tc(OPP, '7\\mid x+y')}`} />
      <Tag x={PX} y={500} start={wf(scene, 2, 'cells', 0, 0)} size={56} color={SAME}>same: 7</Tag>
      <Tag x={PX} y={590} start={wf(scene, 3, 'they add')} size={48} color={OPP} w={950} out={at(scene, 4, 0)}>remainders add to 7, or both are 0</Tag>
      <Tag x={PX} y={670} start={wf(scene, 3, 'both are')} size={48} color={C.muted} w={950} out={at(scene, 4, 0)}>(0, 0) is already green</Tag>
      <Tag x={PX} y={590} start={wf(scene, 4, 'six new')} size={56} color={OPP}>opposite: 6 new</Tag>
      <Eq x={PX} y={680} start={wf(scene, 4, 'six')} size={60} tex={`${tc(OPP, '1+6=7')}`} out={at(scene, 5, 0)} />
      <Eq x={PX + 380} y={680} start={wf(scene, 4, 'five')} size={60} tex={`${tc(OPP, '2+5=7')}`} out={at(scene, 5, 0)} />
      <EqSplit x={PX} y={680} size={64} parts={[[tc(SAME, '7'), wf(scene, 5, 'seven')], [`+\\:${tc(OPP, '6')}`, wf(scene, 5, 'plus six')], ['=13', wf(scene, 5, 'thirteen')]]} />
      <Box x={1420} y={665} w={400} h={96} start={wf(scene, 5, 'forty')} border={C.green} bg="rgba(33,196,93,0.12)">
        <span style={{ fontSize: 52, fontWeight: 900 }}>13 of 49</span>
      </Box>
    </>
  );
};

// ---------- Scene: sol1-eleven ----------

const Eleven: SceneComponent = ({ scene }) => {
  const oppBase = wf(scene, 1, 'one and ten');
  const cells = goodCells(11, (r) => wf(scene, 1, 'same') + r * 3, (k) => oppBase + k * 5);
  return (
    <>
      <Svg>
        <Grid ox={200} oy={200} n={11} cell={54} head headStart={0} axisStart={0} cells={cells} />
      </Svg>
      <Eq x={PX} y={190} start={wf(scene, 0, 'same idea')} size={60} tex={`${tc(SAME, '11\\mid x-y')}\\;\\text{or}\\;${tc(OPP, '11\\mid x+y')}`} />
      <Tag x={PX} y={320} start={wf(scene, 1, 'eleven cells')} size={56} color={SAME}>same: 11</Tag>
      <Tag x={PX} y={410} start={wf(scene, 1, 'ten new')} size={56} color={OPP}>opposite: 10 new</Tag>
      <EqSplit x={PX} y={540} size={64} parts={[[tc(SAME, '11'), wf(scene, 2, 'eleven')], [`+\\:${tc(OPP, '10')}`, wf(scene, 2, 'plus ten')], ['=21', wf(scene, 2, 'twenty-one')]]} />
      <Box x={PX} y={650} w={430} h={96} start={wf(scene, 2, 'out of')} border={C.green} bg="rgba(33,196,93,0.12)">
        <span style={{ fontSize: 52, fontWeight: 900 }}>21 of 121</span>
      </Box>
    </>
  );
};

// ---------- Scene: sol1-glue ----------

const Glue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const TX = 170;
  const TY = 370;
  const TC = 66;
  const fillFrom = wf(scene, 1, 'zero');
  const per = (wf(scene, 1, 'exactly') - fillFrom) / 76;
  const swap = at(scene, 3, 0);
  const tab = fadeTo(f, swap, 0, 10) * ease(f, wf(scene, 0, 'each number'), 10);
  const num = (n: number) => fillFrom + n * per;
  // L3: both grids small
  const G7 = { ox: 100, oy: 210, c: 52 };
  const G11 = { ox: 560, oy: 210, c: 40 };
  const sm = ease(f, swap + 4, 10);
  const lit7 = [2, 2];
  const lit11 = [9, 2];
  const p7 = [G7.ox + (lit7[0] + 0.5) * G7.c, G7.oy + (lit7[1] + 0.5) * G7.c];
  const p11 = [G11.ox + (lit11[0] + 0.5) * G11.c, G11.oy + (lit11[1] + 0.5) * G11.c];
  const lineP = ease(f, wf(scene, 3, 'team'), 16);
  const c7 = goodCells(7, () => at(scene, 3, 0.1), () => at(scene, 3, 0.1));
  const c11 = goodCells(11, () => at(scene, 3, 0.1), () => at(scene, 3, 0.1));
  return (
    <>
      <Eq x={960} y={160} start={wf(scene, 0, 'by seven', 0, 0)} size={60} tex={`9=1\\times${tc(F7, '7')}+${tc(F7, '2')}`} out={swap} />
      <Tag x={960} y={240} start={wf(scene, 0, 'by seven', 0, 14)} size={48} color={F7} out={swap}>remainder 2 by 7</Tag>
      <Eq x={960} y={320} start={wf(scene, 0, 'by eleven', 0, 0)} size={60} tex={`9=0\\times${tc(F11, '11')}+${tc(F11, '9')}`} out={swap} />
      <Tag x={960} y={400} start={wf(scene, 0, 'by eleven', 0, 14)} size={48} color={F11} out={swap}>remainder 9 by 11</Tag>
      <Svg>
        <g opacity={tab}>
          {range(7).flatMap((r) => range(11).map((c) => (
            <rect key={`${r}-${c}`} x={TX + c * TC} y={TY + r * TC} width={TC} height={TC} fill="#fff" stroke={C.line} strokeWidth={2} />
          )))}
          {range(77).map((n) => {
            const p = ease(f, num(n), 5);
            if (p <= 0) return null;
            const r = n % 7;
            const c = n % 11;
            const is9 = n === 9;
            return (
              <g key={n} opacity={p}>
                <rect x={TX + c * TC + 2} y={TY + r * TC + 2} width={TC - 4} height={TC - 4} rx={8} fill={is9 ? 'rgba(33,196,93,0.3)' : 'rgba(123,97,255,0.12)'} stroke={is9 ? C.green : 'none'} strokeWidth={4} />
                <text x={TX + (c + 0.5) * TC} y={TY + (r + 0.5) * TC + 16} fontFamily={NUNITO} fontWeight={800} fontSize={48} textAnchor="middle" fill={C.ink}>{n}</text>
              </g>
            );
          })}
          <rect x={TX} y={TY} width={11 * TC} height={7 * TC} fill="none" stroke={C.ink} strokeOpacity={0.35} strokeWidth={3} />
          {range(11).map((c) => (
            <text key={`c${c}`} x={TX + (c + 0.5) * TC} y={TY - 12} fontFamily={NUNITO} fontWeight={800} fontSize={48} textAnchor="middle" fill={F11}>{c}</text>
          ))}
          {range(7).map((r) => (
            <text key={`r${r}`} x={TX - 14} y={TY + (r + 0.5) * TC + 15} fontFamily={NUNITO} fontWeight={800} fontSize={48} textAnchor="end" fill={F7}>{r}</text>
          ))}
        </g>
      </Svg>
      <Tag x={TX + 110} y={TY - 116} start={wf(scene, 1, 'from')} size={48} color={F11} out={swap}>remainder by 11 →</Tag>
      <Tag x={50} y={TY - 116} start={wf(scene, 1, 'from')} size={48} color={F7} out={swap}>by 7 ↓</Tag>
      <Tag x={960} y={500} start={wf(scene, 1, 'every combination')} size={52} color={C.ink} w={880} out={swap}>77 numbers, 77 boxes</Tag>
      <Tag x={960} y={580} start={wf(scene, 2, 'sharing both')} size={48} color={C.ink} w={880} out={swap}>two numbers in one box?</Tag>
      <Eq x={960} y={655} start={wf(scene, 2, 'multiple')} size={56} tex="\Rightarrow\;\text{difference}\ge77" out={swap} />
      <Tag x={960} y={740} start={wf(scene, 2, 'too close')} size={48} color={C.muted} w={880} out={swap}>but 0 to 76 are at most 76 apart</Tag>
      {/* L3–L4: the two grids side by side */}
      <Svg>
        <Grid ox={G7.ox} oy={G7.oy} n={7} cell={G7.c} cells={c7} axes={false} opacity={sm}
          rings={[{ a: lit7[0], b: lit7[1], start: wf(scene, 3, 'team up'), color: C.ink }]} />
        <Grid ox={G11.ox} oy={G11.oy} n={11} cell={G11.c} cells={c11} axes={false} opacity={sm}
          rings={[{ a: lit11[0], b: lit11[1], start: wf(scene, 3, 'team up', 0, 10), color: C.ink }]} />
        {lineP > 0 && <line x1={p7[0]} y1={p7[1]} x2={p7[0] + (p11[0] - p7[0]) * lineP} y2={p7[1] + (p11[1] - p7[1]) * lineP} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />}
      </Svg>
      <Tag x={G7.ox} y={G7.oy - 70} start={wf(scene, 3, 'seven-cell')} size={48} color={F7}>good by 7</Tag>
      <Tag x={G11.ox} y={G11.oy - 70} start={wf(scene, 3, 'eleven-cell')} size={48} color={F11}>good by 11</Tag>
      <Tag x={1100} y={300} start={wf(scene, 3, 'team up')} size={48} color={C.ink} out={at(scene, 4, 0)}>x: 2 by 7, 9 by 11 → 9</Tag>
      <Tag x={1100} y={380} start={wf(scene, 3, 'team up', 0, 14)} size={48} color={C.ink} out={at(scene, 4, 0)}>y: 2 by 7, 2 by 11 → 2</Tag>
      <Eq x={1100} y={180} start={wf(scene, 3, 'each team')} size={64} tex="(x,y)=(9,2)" />
      <Eq x={1100} y={300} start={wf(scene, 4, 'thirteen')} size={72} tex={`${tc(F7, '13')}\\times${tc(F11, '21')}`} />
      <Eq x={1100} y={410} start={wf(scene, 4, 'two hundred')} size={96} tex="=273" color={C.green} />
      <ChoiceRow x={100} y={700} size={48} gap={14} start={() => swap + 4} ok={2} okStart={wf(scene, 4, 'is c', 1)} />
      <Answer x={1640} y={640} value="C" start={lineEnd(scene, 4)} chime={CHIME} />
    </>
  );
};

// ---------- Scene: sol2-mix ----------

const Mix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tx = 1190; // first value column
  const cw = 230;
  const rowY = (r: number) => 330 + r * 120;
  const tile = ease(f, at(scene, 6, 0), 12);
  const ring = ease(f, wf(scene, 6, 'same by'), 10);
  const T = 22;
  const cellBox = (r: number, c: number, v: string, color: string, st: number) => (
    <Box key={`${r}${c}`} x={tx + c * (cw + 10)} y={rowY(r)} w={cw} h={100} start={st} border={color} bg={C.card}>
      <span style={{ fontSize: 64, fontWeight: 900, color }}>{v}</span>
    </Box>
  );
  const bx = 130;
  const by = 600;
  return (
    <>
      <Tag x={130} y={160} start={wf(scene, 0, 'fix')} size={52} color={C.ink}>Fix x, hunt for y.</Tag>
      <Eq x={130} y={240} start={wf(scene, 1, 'equals two')} size={80} tex="x=2" />
      <Tag x={130} y={370} start={wf(scene, 1, 'by seven')} size={48} color={F7}>by 7</Tag>
      <Num x={290} y={355} w={110} start={wf(scene, 1, 'two', 0, 0, 1)} n="2" color={SAME} />
      <Tag x={415} y={370} start={wf(scene, 1, 'same')} size={48} color={SAME}>same</Tag>
      <Num x={560} y={355} w={110} start={wf(scene, 1, 'five')} n="5" color={OPP} />
      <Tag x={685} y={370} start={wf(scene, 1, 'opposite')} size={48} color={OPP}>opposite</Tag>
      <Tag x={130} y={500} start={wf(scene, 2, 'eleven')} size={48} color={F11}>by 11</Tag>
      <Num x={290} y={485} w={110} start={wf(scene, 2, 'two', 0, 0, 0)} n="2" color={SAME} />
      <Tag x={415} y={500} start={wf(scene, 2, 'same')} size={48} color={SAME}>same</Tag>
      <Num x={560} y={485} w={110} start={wf(scene, 2, 'nine')} n="9" color={OPP} />
      <Tag x={685} y={500} start={wf(scene, 2, 'opposite')} size={48} color={OPP}>opposite</Tag>
      {/* 2 x 2 table of mixes */}
      <Tag x={tx} y={170} start={at(scene, 3, 0.05)} size={48} color={F11} w={2 * cw + 10} center={false}><div style={{ textAlign: 'center' }}>by 11</div></Tag>
      <Tag x={tx} y={245} start={at(scene, 3, 0.1)} size={48} color={SAME} w={cw}><div style={{ textAlign: 'center' }}>same</div></Tag>
      <Tag x={tx + cw + 10} y={245} start={at(scene, 3, 0.15)} size={48} color={OPP} w={cw}><div style={{ textAlign: 'center' }}>opposite</div></Tag>
      <Tag x={930} y={245} start={at(scene, 3, 0.05)} size={48} color={F7} w={230}>by 7</Tag>
      <Tag x={930} y={rowY(0) + 20} start={at(scene, 3, 0.2)} size={48} color={SAME} w={230}>same</Tag>
      <Tag x={930} y={rowY(1) + 20} start={at(scene, 3, 0.25)} size={48} color={OPP} w={230}>opposite</Tag>
      {[0, 1].flatMap((r) => [0, 1].map((c) => (
        <Box key={`e${r}${c}`} x={tx + c * (cw + 10)} y={rowY(r)} w={cw} h={100} start={at(scene, 3, 0.3 + (2 * r + c) * 0.05)} border={C.line} bg="#f4f5f9" />
      )))}
      <Eq x={1040} y={572} start={wf(scene, 3, 'four')} size={72} tex="2\times2=4" />
      {cellBox(0, 0, '2', C.ink, wf(scene, 4, 'equals two'))}
      {cellBox(1, 1, '75', C.ink, wf(scene, 4, 'seventy-five'))}
      {cellBox(0, 1, '9', C.ink, wf(scene, 5, 'nine'))}
      {cellBox(1, 0, '68', C.ink, wf(scene, 5, 'sixty-eight'))}
      <Eq x={930} y={665} start={wf(scene, 4, 'seventy-five')} size={56} color={C.muted} tex="75=70+5=66+9" />
      <Eq x={930} y={738} start={wf(scene, 5, 'sixty-eight')} size={56} color={C.muted} tex="68=63+5=66+2" />
      {ring > 0 && (
        <div style={{ position: 'absolute', left: tx + cw + 10 - 8, top: rowY(0) - 8, width: cw + 16, height: 116, borderRadius: 24, border: `8px solid ${C.green}`, boxSizing: 'border-box', opacity: ring }} />
      )}
      {/* the 9² − 2² tiles return, small */}
      <Svg>
        <g opacity={tile}>
          <Tiles ox={bx} oy={by} t={T} lift={1} dx={60} />
        </g>
      </Svg>
      <Eq x={bx + 300} y={by + 70} start={at(scene, 6, 0.1)} size={64} tex="9^2-2^2=77" />
    </>
  );
};

// ---------- Scene: sol2-count ----------

const Count: SceneComponent = ({ scene }) => {
  const X = [130, 640, 1000, 1400];
  const hy = 215;
  const ry = (i: number) => 285 + i * 100;
  const rowBg = (i: number, st: number) => <Box key={i} x={110} y={ry(i) - 6} w={1700} h={92} start={st} border={C.line} bg={C.card} radius={20} />;
  const lbl = (i: number, st: number, txt: React.ReactNode) => <Tag x={X[0]} y={ry(i) + 8} start={st} size={48} color={C.ink} w={500}>{txt}</Tag>;
  const e = (i: number, c: number, st: number, tex: string, color = C.ink) => <Eq x={X[c]} y={ry(i) + 2} start={st} size={56} tex={tex} color={color} />;
  return (
    <>
      <Tag x={130} y={150} start={wf(scene, 0, 'seventy-seven values')} size={52} color={C.violet}>77 values of x</Tag>
      <Tag x={X[0]} y={hy} start={at(scene, 0, 0.2)} size={48} color={C.muted}>kind of x</Tag>
      <Tag x={X[1]} y={hy} start={at(scene, 0, 0.2)} size={48} color={C.muted}>how many</Tag>
      <Tag x={X[2]} y={hy} start={at(scene, 0, 0.2)} size={48} color={C.muted}>partners each</Tag>
      <Tag x={X[3]} y={hy} start={at(scene, 0, 0.2)} size={48} color={C.muted}>pairs</Tag>
      {/* row 0: x = 0 */}
      {rowBg(0, wf(scene, 0, 'first'))}
      {lbl(0, wf(scene, 0, 'x equals zero'), 'x = 0')}
      {e(0, 1, wf(scene, 0, 'zero'), '1')}
      {e(0, 2, wf(scene, 0, 'only with'), '1')}
      {e(0, 3, wf(scene, 0, 'one pair'), '1')}
      {/* row 1: multiples of 7 only */}
      {rowBg(1, wf(scene, 1, 'multiples'))}
      {lbl(1, wf(scene, 1, 'multiples'), 'multiples of 7 only')}
      {e(1, 1, wf(scene, 1, 'ten'), '10')}
      {e(1, 2, wf(scene, 2, 'two'), '2')}
      {e(1, 3, wf(scene, 2, 'twenty'), '10\\times2=20')}
      {/* row 2: multiples of 11 only */}
      {rowBg(2, wf(scene, 3, 'multiples'))}
      {lbl(2, wf(scene, 3, 'multiples'), 'multiples of 11 only')}
      {e(2, 1, wf(scene, 3, 'six'), '6')}
      {e(2, 2, wf(scene, 3, 'two'), '2')}
      {e(2, 3, wf(scene, 3, 'twelve'), '6\\times2=12')}
      {/* row 3: the rest */}
      {rowBg(3, wf(scene, 4, 'leaves'))}
      {lbl(3, wf(scene, 4, 'leaves'), 'all the others')}
      {e(3, 1, wf(scene, 4, 'sixty'), '60')}
      <Eq x={130} y={700} start={wf(scene, 4, 'sixty')} size={56} tex="77-1-10-6=60" color={C.muted} out={at(scene, 5, 0)} />
      {e(3, 2, wf(scene, 4, 'four'), '4')}
      {e(3, 3, wf(scene, 4, 'two hundred'), '60\\times4=240')}
      {/* notes (until the total) */}
      <Tag x={130} y={700} start={wf(scene, 1, 'ten')} size={48} color={C.muted} out={wf(scene, 1, 'zero is')}>7, 14, 21, …, 70</Tag>
      <Tag x={130} y={700} start={wf(scene, 1, 'zero is')} size={48} color={F7} out={at(scene, 2, 0)}>by 7: 0 is its own opposite</Tag>
      <Tag x={130} y={700} start={wf(scene, 2, 'two partners')} size={48} color={C.muted} out={at(scene, 3, 0)}>x = 7: y = 7 or 70</Tag>
      <Tag x={130} y={700} start={wf(scene, 3, 'same reason')} size={48} color={C.muted} out={at(scene, 4, 0)}>x = 11: y = 11 or 66</Tag>
      <EqSplit x={130} y={700} size={64} color={C.green} parts={[['240', wf(scene, 5, 'two hundred')], ['+\\:20', wf(scene, 5, 'plus', 0, 0, 0)], ['+\\:12', wf(scene, 5, 'plus', 0, 0, 1)], ['+\\:1', wf(scene, 5, 'plus', 0, 0, 2)], ['=273', wf(scene, 5, 'two hundred', 0, 0, 1)]]} />
      <Box x={1000} y={705} w={380} h={90} start={wf(scene, 6, 'see the')} border={C.blue} bg={C.card} radius={16}>
        <span style={{ fontSize: 48, color: C.muted }}>see the pairs</span>
      </Box>
      <Box x={1420} y={705} w={400} h={90} start={wf(scene, 6, 'double-check')} border={C.green} bg={C.card} radius={16}>
        <span style={{ fontSize: 48, color: C.muted }}>double-check</span>
      </Box>
    </>
  );
};

// ---------- Scene: traps ----------

const Traps: SceneComponent = ({ scene }) => {
  const px = 1150;
  const rows = [
    { l: 'A', tex: '77\\times2=154', line: 0, ph: 'one hundred' },
    { l: 'B', tex: '77\\times3=231', line: 2, ph: 'two hundred' },
    { l: 'D', tex: '13\\times23=299', line: 3, ph: 'two hundred' },
    { l: 'E', tex: '77\\times6=462', line: 5, ph: 'four hundred' },
  ];
  const cy = (i: number) => 150 + i * 160 + 65;
  return (
    <>
      {rows.map((r, i) => (
        <Box key={r.l} x={100} y={150 + i * 160} w={900} h={130} start={wf(scene, r.line, r.ph, 0, -4)} border={TRAP} bg="rgba(239,67,67,0.07)">
          <span style={{ fontSize: 56, fontWeight: 900, color: TRAP, marginRight: 14 }}>{r.l}</span>
          <Tex tex={r.tex} size={60} />
        </Box>
      ))}
      <Cross x={960} y={cy(0)} start={wf(scene, 1, 'misses')} />
      <Cross x={960} y={cy(1)} start={wf(scene, 2, 'no x')} />
      <Cross x={960} y={cy(2)} start={wf(scene, 4, 'only ten')} />
      <Cross x={960} y={cy(3)} start={wf(scene, 5, 'four is')} />
      {/* A: x = 2 keeps 2 and 75, misses 9 and 68 */}
      <Eq x={px} y={150} start={wf(scene, 0, 'every')} size={64} tex="x=2" out={at(scene, 2, 0)} />
      <Num x={px} y={250} start={wf(scene, 0, 'itself')} n="2" color={SAME} out={at(scene, 2, 0)} />
      <Num x={px + 180} y={250} start={wf(scene, 0, 'opposite')} n="75" color={OPP} out={at(scene, 2, 0)} />
      <Tag x={px} y={360} start={wf(scene, 0, 'itself')} size={48} color={SAME} out={at(scene, 2, 0)}>itself</Tag>
      <Tag x={px + 180} y={360} start={wf(scene, 0, 'opposite')} size={48} color={OPP} out={at(scene, 2, 0)}>opposite</Tag>
      <Num x={px + 400} y={250} start={wf(scene, 1, 'mixed')} n="9" color={C.muted} grey out={at(scene, 2, 0)} />
      <Num x={px + 580} y={250} start={wf(scene, 1, 'mixed', 0, 8)} n="68" color={C.muted} grey out={at(scene, 2, 0)} />
      <Tag x={px + 560} y={360} w={320} center start={wf(scene, 1, 'mixed', 0, 8)} size={48} color={TRAP} out={at(scene, 2, 0)}>missed</Tag>
      {/* B: partners per x are 1, 2 or 4, never 3 */}
      <Tag x={px} y={150} start={wf(scene, 2, 'three partners')} size={52} color={C.muted} out={at(scene, 3, 0)}>partners per x</Tag>
      <Num x={px} y={250} start={wf(scene, 2, 'no x')} n="1" color={SAME} out={at(scene, 3, 0)} />
      <Num x={px + 170} y={250} start={wf(scene, 2, 'no x', 0, 6)} n="2" color={SAME} out={at(scene, 3, 0)} />
      <Num x={px + 340} y={250} start={wf(scene, 2, 'no x', 0, 12)} n="4" color={SAME} out={at(scene, 3, 0)} />
      <Num x={px + 510} y={250} start={wf(scene, 2, 'three partners')} n="3" color={TRAP} out={at(scene, 3, 0)} />
      <Cross x={px + 645} y={250} start={wf(scene, 2, 'no x', 0, 18)} out={at(scene, 3, 0)} />
      {/* D: where would 23 come from */}
      <EqSplit x={px} y={200} size={64} parts={[['23', wf(scene, 3, 'twenty-three', 0, 0, 1)], ['=1+11\\times2', wf(scene, 3, 'one plus')]]} out={at(scene, 5, 0)} />
      <Tag x={px} y={310} start={wf(scene, 4, 'only ten')} size={48} color={C.muted} out={at(scene, 5, 0)}>nonzero remainders:</Tag>
      <EqSplit x={px} y={380} size={56} parts={range(10).map((k): Part => [String(k + 1) + (k < 9 ? ',' : ''), wf(scene, 4, 'ten', 0, 0, 0) + k * 3])} out={at(scene, 5, 0)} />
      <EqSplit x={px} y={500} size={64} color={C.green} parts={[['1+10\\times2', wf(scene, 4, 'one plus')], ['=21', wf(scene, 4, 'twenty-one')]]} out={at(scene, 5, 0)} />
      {/* E: six partners, four is the most */}
      <Tag x={px} y={150} start={wf(scene, 5, 'six partners')} size={56} color={TRAP}>6 partners?</Tag>
      <Tag x={px} y={260} start={wf(scene, 5, 'four is')} size={72} color={C.green}>most: 4</Tag>
    </>
  );
};

// ---------- Scene: variant ----------

const VariantCard: React.FC<{ start: number; mark?: number }> = ({ start, mark }) => {
  const f = useCurrentFrame();
  const size = 54;
  const t = 60;
  const div = <Tex tex="x^2-y^2" size={t} />;
  return (
    <div style={{ position: 'absolute', left: 100, top: 190, width: 1250, background: C.card, borderRadius: 32, padding: '34px 48px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', boxSizing: 'border-box', ...fadeUp(f, start) }}>
      Now <Tex tex="0\le x,y\le14" size={t} />. How many ordered pairs <Tex tex="(x,y)" size={t} /> make {div} {mark === undefined ? <>divisible by <Tex tex="15" size={t} /></> : <Mark on={mark}>divisible by <Tex tex="15" size={t} /></Mark>}?
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={wf(scene, 0, 'now')} mark={wf(scene, 1, 'divisible')} />
    <Tag x={100} y={560} start={wf(scene, 1, 'divisible', 0, 20)} size={52} color={C.muted}>same method, new numbers</Tag>
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={-100} />
    <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- Scene: variant-sol ----------

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c3 = goodCells(3, (r) => wf(scene, 1, 'same') + r * 6, (k) => wf(scene, 1, 'opposite') + k * 8);
  const c5 = goodCells(5, (r) => wf(scene, 2, 'same') + r * 6, (k) => wf(scene, 2, 'opposite') + k * 8);
  return (
    <>
      <Eq x={130} y={150} start={wf(scene, 0, 'three')} size={72} tex={`15=${tc(F7, '3')}\\times${tc(F11, '5')}`} />
      <Svg>
        <Grid ox={210} oy={330} n={3} cell={110} head headStart={at(scene, 1, 0)} axisStart={at(scene, 1, 0)} cells={c3} opacity={ease(f, at(scene, 1, 0), 10)} />
        <Grid ox={730} oy={330} n={5} cell={90} head headStart={at(scene, 2, 0)} axisStart={at(scene, 2, 0)} cells={c5} opacity={ease(f, at(scene, 2, 0), 10)} />
      </Svg>
      <EqSplit x={210} y={700} size={60} parts={[[tc(SAME, '3'), wf(scene, 1, 'three', 0, 0, 1)], [`+\\:${tc(OPP, '2')}`, wf(scene, 1, 'plus')], ['=5', wf(scene, 1, 'five')]]} />
      <EqSplit x={1350} y={250} size={60} parts={[[tc(SAME, '5'), wf(scene, 2, 'five', 0, 0, 1)], [`+\\:${tc(OPP, '4')}`, wf(scene, 2, 'plus')], ['=9', wf(scene, 2, 'nine')]]} />
      <EqSplit x={1350} y={380} size={80} parts={[[tc(F7, '5')+'\\times'+tc(F11, '9'), wf(scene, 3, 'five')], ['=45', wf(scene, 3, 'forty-five')]]} />
      <Answer x={1640} y={680} value="45" start={lineEnd(scene, 3)} chime={CHIME} />
    </>
  );
};

// ---------- Scene: recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const step = (i: number, n: string, txt: string, st: number) => (
    <Box key={i} x={110 + i * 590} y={220} w={560} h={250} start={st} border={C.violet} bg={C.card}>
      <span style={{ fontSize: 72, fontWeight: 900, color: C.violet }}>{n}</span>
      <span style={{ fontSize: 48, whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.2, maxWidth: 400 }}>{txt}</span>
    </Box>
  );
  return (
    <>
      {step(0, '1', 'Split into parts with no common factor', wf(scene, 0, 'split'))}
      {step(1, '2', 'Count the good remainder cells', wf(scene, 0, 'count'))}
      {step(2, '3', 'Multiply', wf(scene, 0, 'multiply'))}
      <Box x={110} y={560} w={560} h={110} start={wf(scene, 1, 'nine and two')} border={C.green} bg="rgba(33,196,93,0.12)">
        <Tex tex="(x,y)=(9,2)" size={64} />
      </Box>
      <Tag x={720} y={575} start={wf(scene, 1, 'match')} size={52} color={SAME}>same by 7</Tag>
      <Tag x={1100} y={575} start={wf(scene, 1, 'opposite')} size={52} color={OPP}>opposite by 11</Tag>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  name: NameScene,
  asked: Asked,
  try1: PauseScene(5),
  'sol1-split': Split,
  'sol1-seven': Seven,
  'sol1-eleven': Eleven,
  'sol1-glue': Glue,
  'sol2-mix': Mix,
  'sol2-count': Count,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-28-count-pairs-77-divides-thumb`): the 9 × 9 tile square with its 2 × 2 corner lifted out. No answer.
export const Thumb: React.FC = () => {
  const T = 46;
  const OX = 40;
  const OY = 120;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['What Else', <span key="w" style={{ color: C.red }}>Works?</span>]}>
      <div style={{ position: 'relative', width: '100%', height: '100%', background: C.card, borderRadius: 36, boxShadow: '0 8px 28px rgba(30,40,80,0.07)' }}>
        <svg viewBox="0 0 660 660" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <Tiles ox={OX} oy={OY} t={T} lift={1} dx={150} dy={-60} label />
          <text x={OX + 4.5 * T} y={OY + 9 * T + 76} fontFamily={NUNITO} fontWeight={900} fontSize={72} textAnchor="middle" fill={C.ink}>9²</text>
          <text x={OX + 8 * T + 150} y={OY + 9 * T - 60 + 76} fontFamily={NUNITO} fontWeight={900} fontSize={72} textAnchor="middle" fill={C.violet}>2²</text>
        </svg>
      </div>
    </ThumbFrame>
  );
};
