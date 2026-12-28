import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-five-red-five-blue-keep-up';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GREEN = C.primary;
const VIO = C.violet;
const GOLD = C.amber;
const RED = '#e8505b'; // red marble (not the trap red)
const RED_D = '#b93640';
const BLU = '#3b82f6';
const BLU_D = '#2459b8';
const GREY = '#c9cfdb';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word `skip` of the phrase, the `nth` occurrence). A missing phrase throws. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return toks(words).map((w) => {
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

// ---------- numbers (same as verify.py) ----------
/** Walks from (0,0) to (x,y) that never have more ups than rights. */
const wall = (x: number, y: number): number => (y > x ? 0 : x === 0 || y === 0 ? 1 : wall(x - 1, y) + wall(x, y - 1));

// ---------- small drawing helpers ----------
const Marble: React.FC<{ x: number; y: number; c: 'R' | 'B'; r?: number; o?: number; s?: number }> = ({ x, y, c, r = 40, o = 1, s = 1 }) =>
  o <= 0 || s <= 0 ? null : (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={r} fill={c === 'R' ? RED : BLU} stroke={c === 'R' ? RED_D : BLU_D} strokeWidth={r * 0.1} />
      <circle cx={-r * 0.5} cy={-r * 0.52} r={r * 0.13} fill="#fff" opacity={0.8} />
      <text y={r * 0.04} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.1} textAnchor="middle" dominantBaseline="central">
        {c}
      </text>
    </g>
  );

const Slot: React.FC<{ x: number; y: number; r?: number; o?: number }> = ({ x, y, r = 46, o = 1 }) => (
  <circle cx={x} cy={y} r={r} fill="#eef0f5" stroke={GREY} strokeWidth={5} strokeDasharray="12 9" opacity={o} />
);

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={Math.max(48, size)} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.card} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; dash?: string; o?: number; p?: number }> = ({ a, b, color, w = 7, dash, o = 1, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />;

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o?: number; w?: number; trim?: number }> = ({ a, b, color, o = 1, w = 9, trim = 48 }) => {
  if (o <= 0) return null;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  const ux = dx / L;
  const uy = dy / L;
  const s: Pt = [a[0] + ux * trim, a[1] + uy * trim];
  const e: Pt = [b[0] - ux * trim, b[1] - uy * trim];
  const h = 26;
  const head = `${e[0]},${e[1]} ${e[0] - ux * h - uy * h * 0.6},${e[1] - uy * h + ux * h * 0.6} ${e[0] - ux * h + uy * h * 0.6},${e[1] - uy * h - ux * h * 0.6}`;
  return (
    <g opacity={o}>
      <line x1={s[0]} y1={s[1]} x2={e[0] - ux * h * 0.5} y2={e[1] - uy * h * 0.5} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={head} fill={color} />
    </g>
  );
};

/** Red cross (trap marks are shapes, not just colour). */
const XS: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 26 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={C.red} strokeWidth={s * 0.3} strokeLinecap="round">
      <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
      <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} />
    </g>
  );

const CK: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 28 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={s} fill={C.green} />
      <path d={`M ${x - s * 0.5} ${y + s * 0.05} L ${x - s * 0.1} ${y + s * 0.45} L ${x + s * 0.55} ${y - s * 0.4}`} stroke="#fff" strokeWidth={s * 0.25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

const Card: React.FC<{ x: number; y: number; w: number; h: number; o?: number }> = ({ x, y, w, h, o = 1 }) => <rect x={x} y={y} width={w} height={h} rx={26} fill={C.card} opacity={o} />;

// ---------- HTML rows ----------
type Part = { tex: string; start: number; end?: number; color?: string };
/** Maths parts on one baseline, each showing from its own frame (until its own `end`); a result shows only when said. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; end?: number }> = ({ x, y, parts, size = 60, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {parts.map((p, i) =>
        f >= (p.end ?? INF) ? null : (
          <span key={i} style={{ opacity: ease(f, p.start, 12), transform: `translateY(${(1 - ease(f, p.start, 12)) * 16}px)` }}>
            <Tex tex={p.tex} size={Math.max(56, size)} color={p.color} />
          </span>
        ),
      )}
    </div>
  );
};

const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number }> = ({ x, y, tex, start, size = 56, color, end }) => (
  <Eq x={x} y={y} parts={[{ tex, start, color }]} size={size} end={end} />
);

const TextRow: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; end?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, size = 48, color = C.ink, weight = 800, end, center = false, children }) => {
  const f = useCurrentFrame();
  const fu = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: Math.max(48, size), fontWeight: weight, color, ...fu, transform: `${center ? 'translateX(-50%) ' : ''}${fu.transform ?? ''}`, ...(end !== undefined && { opacity: ease(f, start, 14) * fadeTo(f, end, 0, 10) }) }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; bg?: string; size?: number; pad?: number; end?: number; children: React.ReactNode }> = ({ x, y, start, color = C.ink, bg = C.card, size = 52, pad = 30, end, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: bg, border: `5px solid ${color}`, color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: Math.max(48, size), fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), ...(end !== undefined && { opacity: ease(f, start, 10) * fadeTo(f, end, 0, 10) }) }}>
      {children}
    </div>
  );
};

const MarbleIcon: React.FC<{ c: 'R' | 'B'; size?: number }> = ({ c, size = 64 }) => (
  <svg width={size} height={size} viewBox="-40 -40 80 80">
    <Marble x={0} y={0} c={c} r={36} />
  </svg>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the bag (10 marbles) ----------
const BAG_POS: Pt[] = [[-62, 40], [-20, 30], [24, 34], [66, 44], [-42, 84], [2, 78], [46, 88], [-20, 128], [24, 124], [-6, -10]];
const BAG_R = 22;
const bagMarble = (x: number, y: number, k: number, i: number): Pt => [x + BAG_POS[i][0] * k, y + BAG_POS[i][1] * k];

const Bag: React.FC<{ x: number; y: number; k?: number; cols: string; gone?: number[]; o?: number }> = ({ x, y, k = 1, cols, gone = [], o = 1 }) => (
  <g opacity={o} transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M -62 -78 C -95 -40 -125 30 -118 100 C -112 150 -70 160 0 160 C 70 160 112 150 118 100 C 125 30 95 -40 62 -78 Z" fill="#e3cfa6" stroke="#b89a68" strokeWidth={6} strokeLinejoin="round" />
    <ellipse cx={0} cy={-80} rx={66} ry={16} fill="#c9ae7c" stroke="#b89a68" strokeWidth={6} />
    {cols.split('').map((c, i) => (gone.includes(i) ? null : <Marble key={i} x={BAG_POS[i][0]} y={BAG_POS[i][1]} c={c as 'R' | 'B'} r={BAG_R} />))}
    <path d="M -64 -68 Q 0 -44 64 -68" stroke="#a8683a" strokeWidth={11} fill="none" strokeLinecap="round" />
  </g>
);

/** A row of small marbles (letters stay inside). */
const MarbleRow: React.FC<{ s: string; x: number; y: number; r?: number; gap?: number; starts?: number[]; o?: number }> = ({ s, x, y, r = 30, gap = 72, starts, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {s.split('').map((c, i) => (
        <Marble key={i} x={x + i * gap} y={y} c={c as 'R' | 'B'} r={r} o={o} s={starts ? pop(f, starts[i]) : 1} />
      ))}
    </>
  );
};

// ---------- question text ----------
const ANSWERS = ['\\dfrac{1}{32}', '\\dfrac{1}{18}', '\\dfrac{1}{6}', '\\dfrac{1}{5}', '\\dfrac{1}{2}'];

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; mark?: { i: number; at: number } }> = ({ x, y, start, pulse, mark }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
      {ANSWERS.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 26))) : 0;
        const hit = mark && mark.i === i ? ease(f, mark.at, 8) : 0;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: hit > 0 ? '#e5f8ec' : C.card, borderRadius: 18, padding: '8px 16px', display: 'flex', alignItems: 'center', border: hit > 0 ? `5px solid ${C.green}` : '5px solid transparent', boxShadow: on > 0.05 ? `0 0 0 ${5 * on}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: C.muted, fontSize: 48, fontWeight: 800, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={56} />
            {hit > 0 && <span style={{ marginLeft: 8, color: C.green, fontSize: 56, fontWeight: 900, opacity: hit }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

/** The question card (same words as the quiz). `mark` = frame the question sentence is highlighted. */
const QCard: React.FC<{ x: number; y: number; w: number; mark?: number }> = ({ x, y, w, mark = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 40px', fontSize: 48, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      A bag has <Tex tex="5" size={48} /> red and <Tex tex="5" size={48} /> blue marbles. All ten are drawn one at a time at random without replacement.{' '}
      <Mark on={mark}>What is the probability that at every point during the drawing, at least as many red marbles as blue marbles have been drawn?</Mark>
    </div>
  );
};

// ---------- scenes ----------
const ORDER = 'RBRRBRBRBB'; // the sample order drawn on screen (good: touches the line)

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const BAG = { x: 300, y: 470, k: 1.4 };
  const SLOT = (i: number): Pt => [600 + i * 125, 650];
  const FLY = 18;
  const draws = 'RBR';
  const t0 = sq(scene, 1, 'will never fall');
  const pick = [0, 1, 2]; // bag marbles R, B, R (bag is RBRBRBRBRB)
  const started = draws.split('').map((_, i) => f >= t0[i]);
  const landed = draws.split('').map((_, i) => f >= t0[i] + FLY);
  const reds = draws.split('').filter((c, i) => c === 'R' && landed[i]).length;
  const blues = draws.split('').filter((c, i) => c === 'B' && landed[i]).length;
  return (
    <Stage>
      <Bag x={BAG.x} y={BAG.y} k={BAG.k} cols="RBRBRBRBRB" gone={pick.filter((_, i) => started[i])} />
      {Array.from({ length: 10 }, (_, i) => (
        <Slot key={i} x={SLOT(i)[0]} y={SLOT(i)[1]} r={44} />
      ))}
      {draws.split('').map((c, i) => {
        if (!started[i]) return null;
        const p = Math.min(1, (f - t0[i]) / FLY);
        const e = ease(f, t0[i], FLY);
        const from = bagMarble(BAG.x, BAG.y, BAG.k, pick[i]);
        const to = SLOT(i);
        const x = from[0] + (to[0] - from[0]) * e;
        const y = from[1] + (to[1] - from[1]) * e - Math.sin(Math.PI * p) * 130;
        return <Marble key={i} x={x} y={y} c={c as 'R' | 'B'} r={BAG_R * BAG.k + (44 - BAG_R * BAG.k) * e} />;
      })}
      {/* live scoreboard */}
      <Marble x={820} y={380} c="R" r={44} />
      <Lbl p={[890, 380]} text={String(reds)} size={84} anchor="start" />
      <Marble x={1060} y={380} c="B" r={44} />
      <Lbl p={[1130, 380]} text={String(blues)} size={84} anchor="start" />
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const names = ['one over thirty', 'one over eighteen', 'one over six', 'one over five', 'one over two'];
  return (
    <>
      <QCard x={680} y={190} w={1200} mark={wf(scene, 2, 'what is')} />
      <ChoiceRow x={680} y={610} start={(i) => 8 + i * 3} pulse={(i) => wf(scene, 3, names[i])} />
      <Stage>
        <Bag x={270} y={330} k={1} cols="RBRBRBRBRB" />
        {Array.from({ length: 10 }, (_, i) => (
          <Slot key={i} x={100 + i * 60} y={600} r={24} />
        ))}
      </Stage>
      <div style={{ position: 'absolute', left: 680, top: 770, ...fadeUp(f, wf(scene, 4, 'hi')) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 72, color: VIO }}>Vantee</span>
        <span style={{ fontSize: 48, fontWeight: 700, color: C.muted, marginLeft: 20 }}>your math tutor</span>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tRed = wf(scene, 0, 'red marbles');
  const tBlue = wf(scene, 0, 'blue marbles');
  const [tie1, tie2] = sq(scene, 1, 'ties fine');
  const tB2 = wf(scene, 1, 'blue may');
  const tAhead = wf(scene, 1, 'get ahead', 1);
  const tie = f >= tie2;
  return (
    <>
      <Stage>
        <Marble x={70} y={225} c="R" r={42} o={ease(f, tRed, 10)} />
        <Lbl p={[130, 225]} text="reds so far" size={48} anchor="start" o={ease(f, tRed, 10)} />
        <Lbl p={[418, 225]} text=":" size={96} o={ease(f, tBlue - 10, 10)} />
        <Marble x={500} y={225} c="B" r={42} o={ease(f, tBlue, 10)} />
        <Lbl p={[560, 225]} text="blues so far" size={48} anchor="start" o={ease(f, tBlue, 10)} />
        {/* demo 1: R, B -> tie, fine */}
        <Marble x={90} y={390} c="R" r={44} s={pop(f, tie1)} />
        <Marble x={200} y={390} c="B" r={44} s={pop(f, tie2)} />
        <Lbl p={[300, 390]} text={tie ? '1 : 1' : '1 : 0'} size={76} anchor="start" o={ease(f, tie1, 8)} />
        <CK x={530} y={390} o={ease(f, tie2 + 8, 8)} />
        <Lbl p={[575, 390]} text="tie is OK" size={54} color={C.green} anchor="start" o={ease(f, tie2 + 8, 8)} />
        {/* demo 2: B first -> blue ahead */}
        <Marble x={90} y={520} c="B" r={44} s={pop(f, tB2)} />
        <Lbl p={[300, 520]} text="0 : 1" size={76} anchor="start" o={ease(f, tB2 + 6, 8)} />
        <XS x={530} y={520} o={ease(f, tAhead, 8)} />
        <Lbl p={[575, 520]} text="blue ahead" size={54} color={C.red} anchor="start" o={ease(f, tAhead, 8)} />
        <Bag x={780} y={785} k={0.38} cols="RBRBRBRBRB" />
      </Stage>
      <div style={{ position: 'absolute', left: 60, top: 588, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${VIO}`, borderRadius: 24, padding: '8px 30px', ...fadeUp(f, wf(scene, 2, 'chance')) }}>
        <Tex tex={'P(\\text{blue never leads}) = \\;?'} size={60} />
      </div>
      <QCard x={900} y={170} w={980} />
      <ChoiceRow x={900} y={650} start={() => 4} />
    </>
  );
};

const Pause: React.FC<{ scene: Scene; children: React.ReactNode }> = ({ scene, children }) => (
  <>
    {children}
    <Countdown scene={scene} seconds={5} x={1560} y={440} tick={TICK} />
  </>
);

const Pause1: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <QCard x={60} y={170} w={1160} />
    <ChoiceRow x={60} y={660} start={() => 6} />
    <Stage>
      <Bag x={1560} y={745} k={0.5} cols="RBRBRBRBRB" />
    </Stage>
  </Pause>
);

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const SX = (i: number) => 150 + i * 130;
  const SY = 270;
  const tRow = wf(scene, 0, 'only the colors');
  const tPick = wf(scene, 1, 'pick');
  const fac = sq(scene, 1, 'ten nine eight seven six');
  const redSpots = [0, 2, 3, 5, 7];
  const E1 = scene.lines[2].from;
  const tHun = wf(scene, 2, 'one hundred twenty');
  const t252 = wf(scene, 3, 'two hundred fifty two');
  return (
    <>
      <Stage>
        {/* the row of colours (line 0), then five empty spots for the reds (line 1) */}
        {ORDER.split('').map((c, i) => (
          <Marble key={i} x={SX(i)} y={SY} c={c as 'R' | 'B'} r={52} s={pop(f, tRow + i * 5)} o={fadeTo(f, tPick, 0, 8)} />
        ))}
        {ORDER.split('').map((_, i) => (
          <Slot key={`s${i}`} x={SX(i)} y={SY} r={52} o={ease(f, tPick, 8)} />
        ))}
        {redSpots.map((i, j) => (
          <Marble key={i} x={SX(i)} y={SY} c="R" r={52} s={pop(f, fac[j])} />
        ))}
      </Stage>
      <TextRow x={SX(0) - 52} y={345} start={tPick} size={50} color={RED_D}>pick 5 spots for red (their order doesn't matter)</TextRow>
      <Eq x={150} y={465} size={68} parts={[
        { tex: '10', start: fac[0], end: E1 },
        { tex: '{}\\cdot 9', start: fac[1], end: E1 },
        { tex: '{}\\cdot 8', start: fac[2], end: E1 },
        { tex: '{}\\cdot 7', start: fac[3], end: E1 },
        { tex: '{}\\cdot 6', start: fac[4], end: E1 },
      ]} />
      <Eq x={150} y={450} size={68} parts={[{ tex: '\\dfrac{10\\cdot 9\\cdot 8\\cdot 7\\cdot 6}{5\\cdot 4\\cdot 3\\cdot 2\\cdot 1}', start: E1 + 2 }]} />
      <TexRow x={760} y={495} start={tHun} size={56} color={C.muted} tex={'5\\cdot 4\\cdot 3\\cdot 2\\cdot 1 = 120'} />
      <TexRow x={150} y={690} start={t252} size={68} color={GREEN} tex={'252\\text{ color orders}'} />
      <TextRow x={760} y={705} start={t252 + 10} size={50}>all equally likely</TextRow>
    </>
  );
};

// ---- the grid (6 x 6 for the big bag) ----
const GX = (x: number) => 170 + 112 * x;
const GY = (y: number) => 770 - 112 * y;
const gp = (x: number, y: number): Pt => [GX(x), GY(y)];
const WALK: [number, number][] = [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [3, 2], [4, 2], [4, 3], [5, 3], [5, 4], [5, 5]];
const idx6 = [0, 1, 2, 3, 4, 5];

/** A numbered dot: white disc with the number (grey with 0 above the line). */
const NumDisc: React.FC<{ p: Pt; v: number; t: number; grey?: boolean; blank?: boolean; hi?: number; r?: number }> = ({ p, v, t, grey = false, blank = false, hi = 0, r = 40 }) => {
  const f = useCurrentFrame();
  const sc = pop(f, t);
  if (sc <= 0.01) return null;
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${sc})`}>
      {hi > 0 && <circle r={r + 14 * hi} fill="none" stroke={C.green} strokeWidth={9} opacity={hi} />}
      <circle r={r} fill={grey ? '#eef0f5' : C.card} stroke={grey ? GREY : C.ink} strokeWidth={5} />
      {!blank && (
        <text fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={grey ? C.muted : C.ink} textAnchor="middle" dominantBaseline="central">
          {v}
        </text>
      )}
    </g>
  );
};

const Sol1Walk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tOrd = wf(scene, 0, 'each order');
  const tRed = wf(scene, 1, 'each red');
  const tBlue = wf(scene, 1, 'each blue');
  const tThis = wf(scene, 2, 'this');
  const tThat = wf(scene, 2, 'that');
  const tFive = wf(scene, 2, 'five');
  const tUps = wf(scene, 3, 'more ups');
  const tTouch = wf(scene, 4, 'touch');
  const tBut = wf(scene, 4, 'but');
  const tAbove = wf(scene, 4, 'goes above');
  const diag = ease(f, tTouch + 6, 24);
  const fade = ease(f, tAbove, 16);
  const stepT = (i: number) => tFive + ((tThat - tFive) * i) / 10;
  const off: [number, number][] = idx6.flatMap((y) => idx6.filter((x) => y > x).map((x): [number, number] => [x, y]));
  return (
    <>
      <Stage>
        <Card x={70} y={150} w={720} h={680} />
        {/* off-limits tint (the 15 dots above the line) */}
        {off.map(([x, y]) => (
          <circle key={`t${x}${y}`} cx={GX(x)} cy={GY(y)} r={42} fill="rgba(232,80,91,0.18)" opacity={fade} />
        ))}
        <Seg a={[GX(0) - 30, GY(0) + 30]} b={[GX(5) + 30, GY(5) - 30]} color={GOLD} w={8} dash="16 12" p={diag} />
        {/* plain dots */}
        {idx6.flatMap((y) => idx6.map((x) => <circle key={`d${x}${y}`} cx={GX(x)} cy={GY(y)} r={13} fill={C.ink} opacity={ease(f, 2, 10) * (y > x ? 1 - 0.7 * fade : 1)} />))}
        {/* the sample walk */}
        {WALK.slice(1).map((q, i) => {
          const a = gp(...WALK[i]);
          const b = gp(...q);
          const isR = q[0] > WALK[i][0];
          const t = stepT(i);
          const onLine = WALK[i][0] === WALK[i][1]; // keep the letter clear of the diagonal
          const mid: Pt = [(a[0] + b[0]) / 2 + (isR ? (onLine ? 18 : 0) : 36), (a[1] + b[1]) / 2 - (isR ? (onLine ? 30 : 36) : 0)];
          return (
            <g key={i}>
              <Seg a={a} b={b} color={isR ? RED : BLU} w={13} p={ease(f, t, 9)} />
              <Lbl p={mid} text={isR ? 'R' : 'B'} size={48} color={isR ? RED_D : BLU_D} o={ease(f, t + 6, 8)} />
            </g>
          );
        })}
        {/* start / finish */}
        <circle cx={GX(0)} cy={GY(0)} r={30} fill="none" stroke={GREEN} strokeWidth={8} opacity={ease(f, tThis, 8)} />
        <circle cx={GX(5)} cy={GY(5)} r={30} fill="none" stroke={VIO} strokeWidth={8} opacity={ease(f, tThat, 8)} />
        {/* the order as a row of colours (line 0) */}
        {ORDER.split('').map((c, i) => (
          <Marble key={i} x={920 + i * 78} y={235} c={c as 'R' | 'B'} r={34} s={pop(f, tOrd + 4 + i * 2)} />
        ))}
        {/* touch point on the line */}
        <circle cx={GX(1)} cy={GY(1)} r={34} fill="none" stroke={C.green} strokeWidth={8} opacity={ease(f, tBut, 8)} />
      </Stage>
      <Chip x={900} y={330} start={tRed} color={RED_D}><MarbleIcon c="R" /> = step right →</Chip>
      <Chip x={900} y={440} start={tBlue} color={BLU_D}><MarbleIcon c="B" /> = step up ↑</Chip>
      <TextRow x={900} y={575} start={tUps} size={52} color={VIO}>ups ≤ rights, at every step</TextRow>
      <TextRow x={900} y={665} start={tTouch} size={52} color={C.green}>touching the line is OK</TextRow>
      <TextRow x={900} y={755} start={tAbove} size={52} color={C.red}>never above it</TextRow>
    </>
  );
};

type Step = { k: string; at: number; eq?: [string, number][] };

const Sol1Fill: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const one = wf(s, 1, 'gets a one', 2);
  const bottom = idx6.map((x) => one + 4 + x * 8);
  const tAdds = wf(s, 2, 'adds');
  const tLeft = wf(s, 2, 'left');
  const tBelow = wf(s, 2, 'below');
  const tAbove = wf(s, 2, 'above');
  const tZero = wf(s, 2, 'zero');
  const [z3, p3, o3] = sq(s, 3, 'zero one one');
  const tThis = wf(s, 3, 'this dot');
  const [t21, t31, t41, t51] = sq(s, 4, 'two three four five');
  const [zA, , tA, , tB] = sq(s, 5, 'zero plus two is two');
  const [, , , r3, , t32] = sq(s, 5, 'then two plus three is five');
  const [fA, , fB, , nine] = sq(s, 6, 'five plus four is nine');
  const [, nine2, , five2, , f14] = sq(s, 6, 'and nine plus five is fourteen');
  const t33 = wf(s, 7, 'row five', 1);
  const [, e5, , n9, , f14b] = sq(s, 7, 'then five plus nine is fourteen');
  const [, fx, more, , , eight] = sq(s, 7, 'and fourteen more is twenty eight');
  const t44 = wf(s, 8, 'row fourteen', 1);
  const [, h14, , , tw8, , , fortyTwo] = sq(s, 8, 'then fourteen plus twenty eight is forty two');
  const [zTop, , , fT] = sq(s, 9, 'zero plus forty two');
  const [, t42b, , gd] = sq(s, 9, "that's forty two good orders");
  const tAll = wf(s, 10, 'forty two');
  const six = wf(s, 10, 'one over six', 2);
  const tChoice = wf(s, 10, 'choice');
  const end10 = lineEnd(s, 10);
  const steps: Step[] = [
    ...bottom.map((t, x): Step => ({ k: `${x},0`, at: t })),
    { k: '1,1', at: o3, eq: [['0', z3], ['{}+ 1', p3], ['= 1', o3]] },
    { k: '2,1', at: t21 }, { k: '3,1', at: t31 }, { k: '4,1', at: t41 }, { k: '5,1', at: t51 },
    { k: '2,2', at: tB, eq: [['0', zA], ['{}+ 2', tA], ['= 2', tB]] },
    { k: '3,2', at: t32, eq: [['2', wf(s, 5, 'then two', 1)], ['{}+ 3', r3], ['= 5', t32]] },
    { k: '4,2', at: nine, eq: [['5', fA], ['{}+ 4', fB], ['= 9', nine]] },
    { k: '5,2', at: f14, eq: [['9', nine2], ['{}+ 5', five2], ['= 14', f14]] },
    { k: '3,3', at: t33 },
    { k: '4,3', at: f14b, eq: [['5', e5], ['{}+ 9', n9], ['= 14', f14b]] },
    { k: '5,3', at: eight, eq: [['14', fx], ['{}+ 14', more], ['= 28', eight]] },
    { k: '4,4', at: t44 },
    { k: '5,4', at: fortyTwo, eq: [['14', h14], ['{}+ 28', tw8], ['= 42', fortyTwo]] },
    { k: '5,5', at: t42b, eq: [['0', zTop], ['{}+ 42', fT], ['= 42', t42b]] },
  ];
  const eqSteps = steps.filter((st) => st.eq);
  const timeOf = (k: string) => steps.find((st) => st.k === k)!.at;
  const off: [number, number][] = idx6.flatMap((y) => idx6.filter((x) => y > x).map((x): [number, number] => [x, y]));
  const ringOf = (k: string): number => {
    const idx = eqSteps.findIndex((st) => st.k === k);
    if (k === '3,2') return Math.max(ease(f, tAdds, 8) * fadeTo(f, tZero - 20, 0, 8), idx >= 0 ? ease(f, eqSteps[idx].eq![0][1], 8) * fadeTo(f, eqSteps[idx].at + 18, 0, 8) : 0);
    if (idx < 0) return 0;
    const st = eqSteps[idx];
    const start = k === '1,1' ? tThis : st.eq![0][1];
    return ease(f, start, 8) * fadeTo(f, st.at + 18, 0, 8);
  };
  return (
    <>
      <Stage>
        <Card x={70} y={150} w={720} h={680} />
        <Seg a={[GX(0) - 30, GY(0) + 30]} b={[GX(5) + 30, GY(5) - 30]} color={GOLD} w={8} dash="16 12" />
        {/* dots above the line: grey, then 0 */}
        {off.map(([x, y]) => (
          <NumDisc key={`o${x}${y}`} p={gp(x, y)} v={0} t={6} grey blank />
        ))}
        {/* plain dots until their number is said */}
        {idx6.flatMap((y) => idx6.filter((x) => y <= x).map((x) => {
          const k = `${x},${y}`;
          return f >= timeOf(k) ? null : <circle key={`d${k}`} cx={GX(x)} cy={GY(y)} r={13} fill={C.ink} opacity={ease(f, 2, 10)} />;
        }))}
        {/* adding rule arrows into (3,2), numbers not shown yet */}
        <Arrow a={gp(2, 2)} b={gp(3, 2)} color={RED} trim={32} o={ease(f, tLeft, 8) * fadeTo(f, tAbove, 0, 8)} />
        <Arrow a={gp(3, 1)} b={gp(3, 2)} color={BLU} trim={32} o={ease(f, tBelow, 8) * fadeTo(f, tAbove, 0, 8)} />
        {/* numbers */}
        {steps.map((st) => {
          const [x, y] = st.k.split(',').map(Number);
          return <NumDisc key={st.k} p={gp(x, y)} v={wall(x, y)} t={st.at} hi={ringOf(st.k)} />;
        })}
        {/* the zeros: appear when "zero" is said */}
        {off.map(([x, y], j) => (
          <ZeroText key={`z${x}${y}`} p={gp(x, y)} t={tZero + j * 2} />
        ))}
      </Stage>
      <TextRow x={900} y={190} start={one} size={50} color={C.ink} end={tAdds}>bottom edge: 1 way each</TextRow>
      <TexRow x={900} y={190} start={tAdds} size={56} color={VIO} tex={'\\text{dot} = \\text{left} + \\text{below}'} />
      {eqSteps.map((st, i) => (
        <Eq key={st.k} x={900} y={330} size={66} end={i + 1 < eqSteps.length ? eqSteps[i + 1].eq![0][1] : s.lines[10].from}
          parts={st.eq!.map(([tex, start], j) => ({ tex, start, color: j === st.eq!.length - 1 ? GREEN : undefined }))} />
      ))}
      <TextRow x={900} y={470} start={gd} size={56} color={C.green} end={s.lines[10].from}>42 good orders</TextRow>
      <TexRow x={900} y={330} start={tAll} size={66} tex={'\\dfrac{42}{252}'} />
      <TexRow x={1068} y={370} start={tAll + 6} size={66} tex={'= ?'} end={six} />
      <TexRow x={1068} y={330} start={six} size={66} color={GREEN} tex={'= \\dfrac{1}{6}'} />
      <TextRow x={900} y={520} start={tChoice} size={50} color={C.muted}>42 × 6 = 252</TextRow>
      <ChoiceRow x={900} y={640} start={() => tAll} mark={{ i: 2, at: tChoice }} />
      <Chime start={end10} />
    </>
  );
};

const ZeroText: React.FC<{ p: Pt; t: number }> = ({ p, t }) => {
  const f = useCurrentFrame();
  const sc = pop(f, t);
  if (sc <= 0.01) return null;
  return (
    <text x={p[0]} y={p[1]} transform={`scale(${sc})`} style={{ transformOrigin: `${p[0]}px ${p[1]}px` }} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={C.muted} textAnchor="middle" dominantBaseline="central">
      0
    </text>
  );
};

// ---- Solution 2: swap the bad orders ----
const DEMO = 'RBBRRBRBRB'; // a bad order: blue gets ahead at draw 3
const FLIP = (c: string) => (c === 'R' ? 'B' : 'R');
const X2 = (i: number) => 220 + i * 118;
const Y1 = 300;
const Y2 = 690;

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const tTitle = wf(s, 0, 'count');
  const tTake = wf(s, 1, 'take');
  const [sc1, sc2, sc3] = sq(s, 1, 'first moment ahead');
  const tBr = wf(s, 1, 'draw');
  const tThree = wf(s, 1, 'three');
  const tDrop = wf(s, 2, 'swap');
  const tFlip = wf(s, 2, 'turns');
  const tSix = wf(s, 3, 'six reds');
  const tBack = wf(s, 4, 'and back');
  const tUndo = wf(s, 4, 'undo');
  const [b1, b2, b3] = sq(s, 4, 'swap up first');
  const t5 = wf(s, 5, 'bad orders');
  const E6 = s.lines[6].from;
  const fade6 = fadeTo(f, E6, 0, 10);
  const t6 = wf(s, 6, 'ten');
  const t24 = wf(s, 6, 'twenty four');
  const E7 = s.lines[7].from;
  const t210 = wf(s, 7, 'two hundred ten');
  const tMinus = wf(s, 7, 'two hundred fifty two');
  const tSame = wf(s, 7, 'same answer');
  const tSwap = wf(s, 8, 'swap');
  const tGrid = wf(s, 8, 'grid');
  const drop = ease(f, tDrop, 18);
  const flipped = (f >= tFlip && f < tUndo) || f >= t5; // back to 6 red, 4 blue for the matching
  const tBump = f >= t5 ? t5 : f >= tUndo ? tUndo : tFlip;
  const scoreTxt = ['1 : 0', '1 : 1', '1 : 2'];
  const scoreT = [sc1, sc2, sc3];
  const botTxt = ['0 : 1', '1 : 1', '2 : 1'];
  const botT = [b1, b2, b3];
  return (
    <>
      <Stage>
        <g opacity={fade6}>
          {/* top row: a bad order */}
          {DEMO.split('').map((c, i) => (
            <Marble key={`t${i}`} x={X2(i)} y={Y1} c={c as 'R' | 'B'} r={42} s={pop(f, tTake + i * 3)} />
          ))}
          {scoreTxt.map((t, i) => (
            <Lbl key={`s${i}`} p={[X2(i), Y1 + 80]} text={t} size={48} color={i === 2 ? C.red : C.ink} o={ease(f, scoreT[i], 8)} />
          ))}
          <path d={`M ${X2(0) - 44} ${Y1 + 120} V ${Y1 + 140} H ${X2(2) + 44} V ${Y1 + 120}`} stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, tBr, 8)} />
          {/* bottom row: the same order with the first three flipped */}
          {DEMO.split('').map((c, i) => {
            const col = (i < 3 && flipped ? FLIP(c) : c) as 'R' | 'B';
            const bump = i < 3 ? 1 + 0.2 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - tBump) / 14))) : 1;
            return <Marble key={`b${i}`} x={X2(i)} y={Y1 + (Y2 - Y1) * drop} c={col} r={42} o={f >= tDrop ? 1 : 0} s={bump} />;
          })}
          {botTxt.map((t, i) => (
            <Lbl key={`bs${i}`} p={[X2(i), Y2 + 80]} text={t} size={48} color={i === 2 ? C.green : C.ink} o={ease(f, botT[i], 8) * (f >= tUndo && f < t5 ? 0.35 : 1)} />
          ))}
          {/* arrow from the bottom row back up to the top row */}
          <Arrow a={[1800, Y2 - 50]} b={[1800, Y1 + 50]} color={VIO} trim={0} o={ease(f, tBack, 8)} />
          <Arrow a={[1800, Y1 + 50]} b={[1800, Y2 - 50]} color={VIO} trim={0} o={ease(f, t5, 8)} />
        </g>
      </Stage>
      <TextRow x={960} y={165} start={tTitle} size={56} color={VIO} center end={tTake}>count the bad orders</TextRow>
      <TextRow x={960} y={340} start={8} size={72} center end={tTake}>252 orders = good + bad</TextRow>
      <TextRow x={960} y={480} start={tTitle + 10} size={56} color={C.red} center end={tTake}>bad: blue gets ahead at some moment</TextRow>
      <TextRow x={X2(1)} y={Y1 + 150} start={tThree} size={48} color={VIO} center end={E6}>1 red, 2 blue</TextRow>
      <TextRow x={1370} y={Y1 - 28} start={tSix - 40} size={48} color={C.ink} end={E6}>5 red, 5 blue</TextRow>
      <TextRow x={1370} y={Y2 - 28} start={tSix} size={48} color={C.green} end={tUndo}>6 red, 4 blue</TextRow>
      <TextRow x={1370} y={Y2 - 28} start={t5} size={48} color={C.green} end={E6}>6 red, 4 blue</TextRow>
      <TextRow x={220 - 44} y={548} start={tBack} size={48} color={VIO} end={t5}>6 &gt; 4, so red leads at some moment</TextRow>
      <TexRow x={220 - 44} y={540} start={t5} size={56} color={VIO} tex={'\\text{bad orders} \\leftrightarrow \\text{6 red, 4 blue rows}'} end={E6} />
      {/* line 6 and 7: the count */}
      <Eq x={300} y={190} size={68} parts={[
        { tex: '\\dfrac{10\\cdot 9\\cdot 8\\cdot 7}{4\\cdot 3\\cdot 2\\cdot 1}', start: t6 },
        { tex: '= ?', start: t24 + 12, end: t210 },
        { tex: '= 210', start: t210, color: RED_D },
      ]} />
      <TexRow x={300} y={440} start={t24} size={60} color={C.muted} tex={'4\\cdot 3\\cdot 2\\cdot 1 = 24'} end={E7} />
      <Eq x={300} y={440} size={64} parts={[{ tex: '252 - 210', start: tMinus }, { tex: '= 42', start: wf(s, 7, 'forty two') }]} />
      <Eq x={300} y={590} size={68} parts={[{ tex: '\\dfrac{42}{252} = \\dfrac{1}{6}', start: tSame, color: GREEN }]} />
      <TextRow x={900} y={620} start={tSame} size={56} color={C.green}>Same answer!</TextRow>
      <Chip x={1150} y={190 + 0} start={tSwap} color={VIO}>swap: big bags</Chip>
      <Chip x={1150} y={310} start={tGrid} color={GREEN}>grid: small bags</Chip>
    </>
  );
};

// ---- traps ----
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const L = (i: number) => s.lines[i].from;
  const rbb = sq(s, 1, 'like red blue blue');
  const pairT = sq(s, 6, 'five pairs draws each starting red')[0];
  const demo = sq(s, 7, 'red red blue red');
  const tAhead = rbb[3] + 14;
  const boxX = (i: number) => 1112 + i * 148;
  const tFiveTimes = wf(s, 7, 'five times');
  const tBut = wf(s, 7, 'but');
  const tSafe = wf(s, 7, 'safe');
  const tPair2 = wf(s, 7, 'pair two');
  return (
    <>
      <Stage>
        <Card x={60} y={140} w={1010} h={335} o={ease(f, 3, 12)} />
        <Card x={1090} y={140} w={770} h={335} o={ease(f, L(2), 12)} />
        <Card x={60} y={490} w={1010} h={335} o={ease(f, L(4), 12)} />
        <Card x={1090} y={490} w={770} h={335} o={ease(f, L(6), 12)} />
        {/* card E: only the first draw checked */}
        <MarbleRow s="RBB" x={120} y={390} starts={[rbb[1], rbb[2], rbb[3]]} gap={80} />
        <Lbl p={[390, 390]} text="1 : 2" size={58} anchor="start" o={ease(f, rbb[3] + 6, 8)} />
        <XS x={600} y={390} o={ease(f, tAhead, 8)} s={24} />
        <Lbl p={[650, 390]} text="blue ahead" size={48} color={C.red} anchor="start" o={ease(f, tAhead, 8)} />
        {/* card D */}
        <XS x={1450} y={235} o={ease(f, wf(s, 2, 'bad', 0, 4), 8)} />
        <CK x={1790} y={375} o={ease(f, wf(s, 3, 'good and bad'), 8)} />
        {/* card B */}
        <Marble x={110} y={715} c="R" r={30} s={pop(f, wf(s, 5, 'only fourteen'))} />
        <Marble x={700} y={715} c="B" r={30} s={pop(f, wf(s, 5, 'only fourteen', 0, 6))} />
        <CK x={730} y={560} o={ease(f, wf(s, 5, 'ties'), 8)} s={24} />
        {/* card A: five pair boxes, each starting with red */}
        {[0, 1, 2, 3, 4].map((i) => {
          const gone = f >= tBut;
          return gone ? null : (
            <g key={i} transform={`translate(${boxX(i)} 530)`} opacity={ease(f, pairT + i * 8, 8)}>
              <rect width={136} height={76} rx={16} fill="#fff" stroke={GREY} strokeWidth={5} />
              <Marble x={38} y={38} c="R" r={26} s={pop(f, pairT + 4 + i * 8)} />
              <circle cx={98} cy={38} r={26} fill="#eef0f5" stroke={GREY} strokeWidth={4} strokeDasharray="8 6" />
            </g>
          );
        })}
        {[0, 1].map((b) => (
          <g key={b} opacity={ease(f, tBut, 10)}>
            <rect x={1110 + b * 250} y={530} width={220} height={76} rx={16} fill="#fff" stroke={b === 1 ? C.red : GREY} strokeWidth={5} />
          </g>
        ))}
        {'RRBR'.split('').map((c, i) => (
          <Marble key={i} x={1155 + (i < 2 ? 0 : 250) + (i % 2) * 110} y={568} c={c as 'R' | 'B'} r={30} s={pop(f, demo[i])} />
        ))}
        {['1:0', '2:0', '2:1', '3:1'].map((t, i) => (
          <Lbl key={t} p={[1155 + (i < 2 ? 0 : 250) + (i % 2) * 110, 650]} text={t} size={48} color={i === 3 ? C.green : C.ink} o={ease(f, demo[i] + 6, 8)} />
        ))}
        <CK x={1800} y={568} o={ease(f, tSafe + 8, 8)} />
      </Stage>
      {/* card E */}
      <Eq x={90} y={155} size={56} parts={[{ tex: '\\dfrac{1}{2}', start: wf(s, 0, 'one over two'), color: C.red }]} />
      <TextRow x={210} y={190} start={wf(s, 0, 'only')} size={48} color={C.ink}>only draw 1 checked</TextRow>
      {/* card D */}
      <Eq x={1120} y={155} size={56} parts={[{ tex: '\\dfrac{1}{5}', start: wf(s, 2, 'one over five'), color: C.red }]} />
      <Eq x={1260} y={155} size={56} parts={[{ tex: '\\dfrac{42}{210}', start: wf(s, 2, 'forty two'), color: C.red }]} />
      <TextRow x={1500} y={190} start={wf(s, 2, 'divided')} size={48} color={C.ink}>good ÷ bad</TextRow>
      <Eq x={1120} y={318} size={56} parts={[{ tex: '\\dfrac{42}{252}', start: wf(s, 3, 'by all', 1), color: C.green }]} />
      <TextRow x={1300} y={345} start={wf(s, 3, 'by all', 1)} size={48} color={C.green}>good ÷ ALL</TextRow>
      {/* card B */}
      <Eq x={90} y={502} size={56} parts={[{ tex: '\\dfrac{1}{18}', start: wf(s, 4, 'one over eighteen'), color: C.red }]} />
      <TextRow x={260} y={535} start={wf(s, 4, 'threw')} size={48} color={C.ink}>ties thrown out</TextRow>
      <TextRow x={160} y={687} start={wf(s, 5, 'only fourteen')} size={48} color={C.ink}>middle 8 → 14 ways</TextRow>
      <Eq x={780} y={650} size={52} parts={[{ tex: '\\dfrac{14}{252}', start: wf(s, 5, 'only fourteen', 2), color: C.red }]} />
      <TextRow x={770} y={532} start={wf(s, 5, 'ties')} size={48} color={C.green}>ties OK</TextRow>
      {/* card A */}
      <Eq x={1120} y={625} size={52} parts={[{ tex: '\\dfrac{1}{32}', start: wf(s, 6, 'one over thirty'), color: C.red }]} end={tFiveTimes} />
      <Eq x={1700} y={640} size={52} parts={[{ tex: '\\dfrac{1}{32}', start: tBut, color: C.red }]} />
      <Eq x={1120} y={625} size={52} parts={[{ tex: '\\dfrac12\\cdot\\dfrac12\\cdot\\dfrac12\\cdot\\dfrac12\\cdot\\dfrac12', start: wf(s, 7, 'one over two'), end: tBut, color: C.red }]} />
      <TextRow x={1110} y={725} start={tPair2 - 20} size={48} color={C.red}>pair 2 starts blue</TextRow>
    </>
  );
};

// ---- variant ----
const VariantCard: React.FC<{ mark?: number }> = ({ mark = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: 200, width: 1000, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 48px', fontSize: 52, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
      Now the bag has <Tex tex="4" size={54} /> red and <Tex tex="3" size={54} /> blue marbles. All seven are drawn.
      <div style={{ marginTop: 10, fontWeight: 900 }}>
        <Mark on={mark}>What's the probability that blue never gets ahead of red?</Mark>
      </div>
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VariantCard mark={wf(scene, 1, 'blue never')} />
      <Stage>
        <Bag x={1500} y={400} k={1.5} cols="RRRRBBB" o={ease(f, wf(scene, 0, 'now'), 12)} />
        {Array.from({ length: 7 }, (_, i) => (
          <Slot key={i} x={1180 + i * 100} y={790} r={36} o={ease(f, wf(scene, 0, 'seven'), 10)} />
        ))}
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <VariantCard mark={0} />
    <Stage>
      <Bag x={300} y={720} k={0.75} cols="RRRRBBB" />
      {Array.from({ length: 7 }, (_, i) => (
        <Slot key={i} x={600 + i * 90} y={790} r={34} />
      ))}
    </Stage>
  </Pause>
);

// ---- variant solution: the same grid, 5 x 4 lit ----
const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const [a0, b0] = [wf(s, 0, 'seven'), wf(s, 0, 'thirty five')];
  const tNow = wf(s, 1, 'now');
  const tRight = wf(s, 1, 'right');
  const tUp = wf(s, 1, 'up');
  const tAlready = wf(s, 1, 'on our');
  const t14 = wf(s, 1, 'number fourteen', 1);
  const t21 = wf(s, 2, 'twenty one');
  const tFive = wf(s, 2, 'five reds');
  const tBad = wf(s, 2, 'so twenty');
  const t14c = wf(s, 3, 'fourteen');
  const t25 = wf(s, 3, 'two over five');
  const diag = ease(f, tNow + 14, 18);
  const off: [number, number][] = [[0, 1], [0, 2], [1, 2], [0, 3], [1, 3], [2, 3]];
  const cells: [number, number][] = [0, 1, 2, 3].flatMap((y) => [0, 1, 2, 3, 4].map((x): [number, number] => [x, y]));
  return (
    <>
      <Stage>
        <Bag x={330} y={500} k={1.3} cols="RRRRBBB" o={fadeTo(f, tNow, 0, 10)} />
        <g opacity={ease(f, tNow, 12)}>
          <Card x={70} y={370} w={650} h={460} />
          <Seg a={[GX(0) - 30, GY(0) + 30]} b={[GX(3) + 30, GY(3) - 30]} color={GOLD} w={8} dash="16 12" p={diag} />
          <Seg a={gp(0, 0)} b={gp(4, 0)} color={RED} w={13} p={ease(f, tRight, 14)} />
          <Seg a={gp(4, 0)} b={gp(4, 3)} color={BLU} w={13} p={ease(f, tUp, 16)} />
          {cells.map(([x, y]) => {
            const t = tNow + 6 + (x + y) * 4;
            const isFin = x === 4 && y === 3;
            return isFin ? null : <NumDisc key={`${x}${y}`} p={gp(x, y)} v={wall(x, y)} t={t} grey={y > x} />;
          })}
        </g>
        <circle cx={GX(4)} cy={GY(3)} r={13} fill={C.ink} opacity={ease(f, tNow, 12) * (f < t14 ? 1 : 0)} />
        <NumDisc p={gp(4, 3)} v={wall(4, 3)} t={t14} hi={ease(f, t14, 8)} />
      </Stage>
      <Eq x={860} y={170} size={62} parts={[{ tex: '\\dfrac{7\\cdot 6\\cdot 5}{3\\cdot 2\\cdot 1}', start: a0 }, { tex: '= 35', start: b0 }]} />
      <TextRow x={860} y={350} start={tAlready} size={50} color={VIO} end={s.lines[2].from}>same start, same line, same rule</TextRow>
      <Eq x={860} y={375} size={62} parts={[{ tex: '\\dfrac{7\\cdot 6}{2\\cdot 1}', start: t21 }, { tex: '= 21', start: t21 + 4 }]} />
      <Chip x={1380} y={405} start={tFive} color={VIO}>5 red, 2 blue</Chip>
      <Eq x={860} y={545} size={62} parts={[{ tex: '35 - 21', start: tBad, color: GREEN }, { tex: '= 14', start: wf(s, 2, 'fourteen good'), color: GREEN }]} />
      <TexRow x={860} y={670} start={t14c} size={62} tex={'\\dfrac{14}{35}'} />
      <TexRow x={978} y={670} start={t25} size={62} color={GREEN} tex={'= \\dfrac{2}{5}'} />
      <Answerr start={t25} chime={lineEnd(s, 3)} />
    </>
  );
};

const Answerr: React.FC<{ start: number; chime: number }> = ({ start, chime }) => {
  const f = useCurrentFrame();
  const sc = pop(f, start);
  return (
    <>
      <Chime start={chime} />
      {sc > 0 && (
        <div style={{ position: 'absolute', left: 1500, top: 560, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${sc})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          2/5
        </div>
      )}
    </>
  );
};

// ---- recap ----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const t0 = wf(s, 0, 'order');
  const t1 = wf(s, 1, 'count');
  const RX = (x: number) => 1230 + 80 * x;
  const RY = (y: number) => 700 - 80 * y;
  const WALKS: [number, number][] = WALK;
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 190, width: 1020, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '30px 44px', borderLeft: `14px solid ${GREEN}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 54, fontWeight: 900, color: GREEN, lineHeight: 1.25, ...fadeUp(f, t0) }}>
        Order matters? Turn it into a walk on a grid.
        <div style={{ height: 80 }} />
      </div>
      <div style={{ position: 'absolute', left: 100, top: 520, width: 1020, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '30px 44px', borderLeft: `14px solid ${VIO}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 54, fontWeight: 900, color: VIO, lineHeight: 1.25, ...fadeUp(f, t1) }}>
        Walks never above the line ÷ all walks
      </div>
      <Stage>
        <MarbleRow s={ORDER} x={170} y={405} r={28} gap={92} starts={ORDER.split('').map((_, i) => t0 + 6 + i * 3)} />
        <g opacity={ease(f, t0 + 12, 14)}>
          <Card x={1160} y={180} w={560} h={600} />
          {idx6.flatMap((y) => idx6.map((x) => <circle key={`${x}${y}`} cx={RX(x)} cy={RY(y)} r={11} fill={C.ink} opacity={y > x ? 1 - 0.7 * ease(f, t1, 12) : 1} />))}
          <Seg a={[RX(0) - 20, RY(0) + 20]} b={[RX(5) + 20, RY(5) - 20]} color={GOLD} w={8} dash="16 12" o={ease(f, t1, 12)} />
          {WALKS.slice(1).map((q, i) => {
            const isR = q[0] > WALKS[i][0];
            return <Seg key={i} a={[RX(WALKS[i][0]), RY(WALKS[i][1])]} b={[RX(q[0]), RY(q[1])]} color={isR ? RED : BLU} w={11} p={ease(f, t0 + 30 + i * 6, 8)} />;
          })}
        </g>
      </Stage>
      <SignOff start={wf(s, 2, 'now')} text="Try it without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  sol1: Sol1,
  'sol1-walk': Sol1Walk,
  'sol1-fill': Sol1Fill,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the bag and the first three draws, no numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Who Falls', <span key="b" style={{ color: VIO }}>Behind?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Bag x={340} y={190} k={1.5} cols="RBRBRBRBRB" />
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i}>
          <Slot x={40 + i * 66} y={540} r={28} />
          {i < 3 ? (
            <Marble x={40 + i * 66} y={540} c={'RBR'[i] as 'R' | 'B'} r={28} />
          ) : (
            <text x={40 + i * 66} y={542} fontFamily={NUNITO} fontWeight={900} fontSize={44} fill={C.muted} textAnchor="middle" dominantBaseline="central">
              ?
            </text>
          )}
        </g>
      ))}
    </svg>
  </ThumbFrame>
);

export type { Scene };
