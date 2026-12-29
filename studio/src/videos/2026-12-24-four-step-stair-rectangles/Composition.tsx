import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-four-step-stair-rectangles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const INF = 1e9;

// ---------- word timing ----------
const wordsOf = (s: Scene, i: number) => (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i - 1}`];
/** Scene frame where `phrase` starts in line i (1-based, like brief.md); hyphenated words are one word. Throws if not there. */
const say = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = wordsOf(s, i);
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++)
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i - 1].from + ws[k][1];
  throw new Error(`"${phrase}" #${nth} not in line ${i} of ${s.id}`);
};
/** Scene frames of several words said in this order, after the phrase `after` (if given). */
const run = (s: Scene, i: number, words: string, after?: string) => {
  const ws = wordsOf(s, i);
  const from = after ? say(s, i, after) - s.lines[i - 1].from : -1;
  let k = -1;
  return words.split(' ').map((w) => {
    k = ws.findIndex(([t, f], j) => j > k && f >= from && t === w);
    if (k < 0) throw new Error(`"${w}" not in line ${i} of ${s.id}`);
    return s.lines[i - 1].from + ws[k][1];
  });
};
const start = (s: Scene, i: number) => s.lines[i - 1].from;

// ---------- staircase geometry ----------
// Cells are (col, row), both from 1: col from the LEFT, row from the BOTTOM (same as verify.py). `rows` = widths, bottom row first.
type Map = { ox: number; base: number; u: number; rows: number[] };
const R4 = [4, 3, 2, 1];
const R6 = [6, 4, 2];
const px = (m: Map, x: number, y: number): Pt => [m.ox + x * m.u, m.base - y * m.u];
const mid = (m: Map, c: number, r: number): Pt => px(m, c - 0.5, r - 0.5);
type Block = [number, number, number, number]; // c1, c2, r1, r2
const block = (m: Map, [c1, c2, r1, r2]: Block): Pt[] => [px(m, c1 - 1, r1 - 1), px(m, c2, r1 - 1), px(m, c2, r2), px(m, c1 - 1, r2)];
const cells = (rows: number[]) => rows.flatMap((w, r) => range(w).map((c): [number, number] => [c + 1, r + 1]));

const Stair: React.FC<{ m: Map; from?: number }> = ({ m, from }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {cells(m.rows).map(([c, r], i) => {
        const [x, y] = px(m, c - 1, r);
        return <rect key={i} x={x} y={y} width={m.u} height={m.u} fill={C.card} stroke={C.ink} strokeWidth={4} opacity={from === undefined ? 1 : ease(f, from + i * 2, 10)} />;
      })}
    </g>
  );
};

/** A filled block of squares, on from `s` to `e`. */
const Blk: React.FC<{ m: Map; b: Block; color: string; s: number; e?: number; fill?: number; dashed?: boolean }> = ({ m, b, color, s, e = INF, fill = 0.3, dashed }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return <Poly pts={block(m, b)} color={color} width={9} fill={fill ? color : undefined} fillOpacity={fill} opacity={ease(f, s, 6) * fadeTo(f, e - 6, 0, 6)} dashed={dashed} />;
};

const Cell: React.FC<{ m: Map; c: number; r: number; color: string; s: number; e?: number; fill?: number; inset?: number }> = ({ m, c, r, color, s, e = INF, fill = 0.5, inset = 6 }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const [x, y] = px(m, c - 1, r);
  return <rect x={x + inset} y={y + inset} width={m.u - 2 * inset} height={m.u - 2 * inset} rx={8} fill={color} opacity={fill * ease(f, s, 8) * fadeTo(f, e - 8, 0, 8)} />;
};

const Lbl: React.FC<{ p: Pt; text: string; s?: number; e?: number; color?: string; size?: number; anchor?: 'middle' | 'start' }> = ({ p, text, s = -INF, e = INF, color = C.ink, size = 52, anchor = 'middle' }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return (
    <text x={p[0]} y={p[1]} fill={color} opacity={(s < 0 ? 1 : ease(f, s, 8)) * fadeTo(f, e - 8, 0, 8)} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
      {text}
    </text>
  );
};
/** Point just right of the end of row r. */
const rowEnd = (m: Map, r: number, gap = 30): Pt => [px(m, m.rows[r - 1], 0)[0] + gap, mid(m, 1, r)[1]];

/** A strip that jumps from spot to spot (never in between); the last spot lands on frame `e`. The ×n counter runs with it. */
const hopAt = (f: number, s: number, e: number, n: number) => Math.max(0, Math.min(n - 1, n === 1 ? 0 : Math.floor(((f - s) * (n - 1)) / (e - s))));

// ---------- text blocks ----------
type Part = [string, number];
/** Label + maths, each part showing when it is said. */
const Eq: React.FC<{ x: number; y: number; label?: string; lw?: number; color?: string; s?: number; parts: Part[]; size?: number; tex?: string; end?: number }> = ({ x, y, label, lw = 250, color = C.ink, s, parts, size = 58, tex = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: 76, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', opacity: fadeTo(f, end - 8, 0, 8) }}>
      {label && <div style={{ width: lw, fontSize: 48, fontWeight: 800, color, ...fadeUp(f, s ?? parts[0][1], 10) }}>{label}</div>}
      {parts.map(([t, at], i) => (
        <span key={i} style={fadeUp(f, at, 8)}><Tex tex={t} size={size} color={tex} /></span>
      ))}
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; w?: number; s: number; e?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, w = 840, s, e = INF, size = 50, color = C.ink, center, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: 800, lineHeight: 1.25, color, opacity: fadeTo(f, e - 8, 0, 8) }}><div style={fadeUp(f, s, 10)}>{children}</div></div>;
};

const Tag: React.FC<{ x: number; y: number; s: number; e?: number; color: string; children: React.ReactNode }> = ({ x, y, s, e = INF, color, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '6px 32px', fontSize: 50, fontWeight: 900, opacity: fadeTo(f, e - 8, 0, 8) * ease(f, s, 8) }}>{children}</div>;
};

const Rule: React.FC<{ x: number; y: number; w: number; s: number }> = ({ x, y, w, s }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, s, 14), height: 5, borderRadius: 3, background: C.line }} />;
};

/** The right answer: its choice letter and value, green, with the chime at the end of the line. */
const AnswerD: React.FC<{ scene: Scene; x: number; y: number; line: number; seed: number }> = ({ scene, x, y, line, seed }) => {
  const f = useCurrentFrame();
  const s = say(scene, line, 'thirty-five');
  const l = scene.lines[line - 1];
  const end = l.from + l.frames - 6;
  return (
    <>
      <Confetti x={x} y={y} start={end} seed={seed} />
      {f >= s && (
        <div style={{ position: 'absolute', left: x - 170, top: y - 75, width: 340, height: 150, borderRadius: 36, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, fontWeight: 900, fontSize: 104, transform: `scale(${pop(f, s)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <span style={{ fontSize: 60, opacity: 0.85 }}>D</span>35
        </div>
      )}
      <Sequence from={end} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const CHOICES = ['20', '30', '34', '35', '40'];
/** The five choices; `on(i)` = frame when choice i is read aloud (the outline is gone 24 frames later). */
const Chips: React.FC<{ x: number; y: number; s?: number; on?: number[] }> = ({ x, y, s, on }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CHOICES.map((c, i) => {
        const lit = on !== undefined && f >= on[i] && f < on[i] + 24;
        return (
          <div key={c} style={{ ...(s === undefined ? {} : fadeUp(f, s + i * 5, 10)), background: C.card, border: `5px solid ${lit ? C.primary : 'transparent'}`, borderRadius: 20, padding: '8px 20px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

const card: React.CSSProperties = { position: 'absolute', boxSizing: 'border-box', background: C.card, borderRadius: 32, fontWeight: 600, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' };
const QCard: React.FC<{ x: number; y: number; w: number; size: number; m?: number[] }> = ({ x, y, w, size, m = [INF, INF, INF] }) => (
  <div style={{ ...card, left: x, top: y, width: w, padding: '32px 42px', fontSize: size, lineHeight: 1.4 }}>
    The staircase shape has <Mark on={m[0]}>rows of 4, 3, 2 and 1 squares</Mark>, as shown. <Mark on={m[1]}>How many rectangles of any size</Mark> are in the figure?{' '}
    <Mark on={m[2]}>(A square counts as a rectangle.)</Mark>
  </div>
);

// ---------- scenes ----------
const COL = [C.primary, C.violet, C.blue, C.amber, C.red, C.green];
const PANEL = 1040;
const M: Map = { ox: 260, base: 770, u: 125, rows: R4 };
const QM: Map = { ox: 1260, base: 720, u: 125, rows: R4 };

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m: Map = { ox: 690, base: 810, u: 135, rows: R4 };
  const s = say(scene, 1, 'four steps');
  const t = say(scene, 1, 'rectangles');
  return (
    <>
      <Note x={960} y={125} w={1500} s={say(scene, 1, 'how many')} size={88} center>How many rectangles?</Note>
      <Stage>
        <Stair m={m} />
        {R4.map((w, k) => <Blk key={k} m={m} b={[1, w, k + 1, k + 1]} color={C.primary} s={s + k * 8} e={s + k * 8 + 20} />)}
        {f >= t && <Poly pts={block(m, [1, 2, 1, 2])} color={C.violet} width={11} fill={C.violet} fillOpacity={0.25} progress={ease(f, t, 34)} />}
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const rowsAt = run(scene, 2, 'four three two one');
  const f = useCurrentFrame();
  const sq = say(scene, 4, 'squares');
  return (
    <>
      <QCard x={80} y={150} w={1080} size={52} m={[say(scene, 2, 'rows'), say(scene, 3, 'how many'), sq]} />
      <Chips x={80} y={640} s={8} on={run(scene, 5, 'twenty thirty thirty-four thirty-five forty')} />
      <div style={{ position: 'absolute', left: 1340, top: 755, fontFamily: PACIFICO, fontSize: 64, color: C.violet, ...fadeUp(f, say(scene, 1, "i'm")), opacity: ease(f, say(scene, 1, "i'm"), 8) * fadeTo(f, start(scene, 2)) }}>I'm Vantee</div>
      <Stage>
        <Stair m={QM} />
        {R4.map((w, k) => (
          <g key={k}>
            <Blk m={QM} b={[1, w, k + 1, k + 1]} color={C.primary} s={rowsAt[k]} e={rowsAt[k] + 28} />
            <Lbl p={rowEnd(QM, k + 1)} anchor="start" text={`${w}`} size={60} color={C.primary} s={rowsAt[k]} />
          </g>
        ))}
        <Blk m={QM} b={[2, 2, 2, 2]} color={C.violet} s={sq} e={start(scene, 5)} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = say(scene, 1, 'solid block');
  const b = say(scene, 2, 'this one');
  const x = say(scene, 2, 'sticks out');
  const no = say(scene, 2, "so it doesn't count");
  return (
    <>
      <QCard x={80} y={150} w={1080} size={52} />
      <Chips x={80} y={640} />
      <Stage>
        <Stair m={QM} />
        <Blk m={QM} b={[1, 2, 1, 2]} color={C.muted} s={a} e={b} fill={0.45} />
        <Blk m={QM} b={[1, 4, 1, 2]} color={C.red} s={b} fill={0.12} dashed />
        <XMark at={mid(QM, 4, 2)} opacity={ease(f, x, 8)} />
      </Stage>
      <Note x={1510} y={755} w={720} s={a} e={b} center>A solid block of squares</Note>
      <Note x={1510} y={755} w={720} s={no} center color={C.red}>Sticks out: doesn't count</Note>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={140} w={860} size={50} />
    <Chips x={80} y={690} />
    <Stage><Stair m={{ ox: 990, base: 625, u: 100, rows: R4 }} /></Stage>
    <Countdown scene={scene} seconds={5} x={1650} y={410} tick={TICK} />
  </>
);

const Flat: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  // [length, first spot, spot count said]: the last spot lands on the spoken count
  const hops = [
    [1, say(s, 3, 'strip'), say(s, 3, 'four')],
    [2, say(s, 3, 'two'), say(s, 3, 'three')],
    [3, say(s, 4, 'three'), say(s, 4, 'two')],
    [4, say(s, 4, 'four'), say(s, 4, 'one')],
  ];
  const until = (i: number) => (i < 3 ? hops[i + 1][1] : say(s, 4, "that's") + 6);
  const sum = run(s, 4, 'four three two one ten', "that's");
  const above = run(s, 5, 'six three one');
  const tot = run(s, 6, 'ten six three one twenty');
  return (
    <>
      <Stage>
        <Stair m={M} />
        <Blk m={M} b={[1, 4, 1, 1]} color={C.amber} s={say(s, 2, 'just one row')} e={say(s, 3, 'a strip')} />
        {hops.map(([len, a, b], i) => {
          if (f < a || f >= until(i)) return null;
          const k = hopAt(f, a, b, 5 - len);
          return <Poly key={i} pts={block(M, [k + 1, k + len, 1, 1])} color={COL[i]} width={10} fill={COL[i]} fillOpacity={0.35} />;
        })}
        {hops.map(([, a, b], i) => <Lbl key={`n${i}`} p={rowEnd(M, 1)} anchor="start" size={60} color={COL[i]} s={a} e={until(i)} text={`×${hopAt(f, a, b, 4 - i) + 1}`} />)}
        {[2, 3, 4].map((r, i) => <Blk key={r} m={M} b={[1, 5 - r, r, r]} color={COL[r - 1]} s={above[i]} e={i < 2 ? above[i + 1] : start(s, 6)} />)}
        <Lbl p={rowEnd(M, 1)} anchor="start" text="10" size={60} color={COL[0]} s={sum[4]} />
        {[['3+2+1 = 6', 2], ['2+1 = 3', 3], ['1', 4]].map(([t, r], i) => <Lbl key={i} p={rowEnd(M, r as number)} anchor="start" text={t as string} size={54} color={COL[(r as number) - 1]} s={above[i]} />)}
      </Stage>
      <Tag x={PANEL} y={140} color={C.violet} s={say(s, 1, 'sort')} e={say(s, 2, 'flat ones')}>Sort by height</Tag>
      <Tag x={PANEL} y={140} color={C.primary} s={say(s, 2, 'flat ones')}>1 row tall</Tag>
      {hops.map(([len, a, b], i) => (
        <Eq key={i} x={PANEL} y={235 + i * 74} label={`Length ${len}`} color={COL[i]} s={i === 0 ? say(s, 3, 'one') : a} parts={[[`${5 - len}\\text{ ${len === 4 ? 'spot' : 'spots'}}`, b]]} />
      ))}
      <Eq x={PANEL} y={555} parts={[['4', sum[0]], ['+\\,3', sum[1]], ['+\\,2', sum[2]], ['+\\,1', sum[3]], ['=10', sum[4]]]} size={62} />
      <Rule x={PANEL} y={655} w={780} s={start(s, 6)} />
      <Note x={PANEL} y={680} s={start(s, 6)} color={C.primary}>All the flat ones:</Note>
      <Eq x={PANEL} y={755} parts={[['10', tot[0]], ['+\\,6', tot[1]], ['+\\,3', tot[2]], ['+\\,1', tot[3]], ['=20', tot[4]]]} size={66} tex={C.green} />
    </>
  );
};

const HOLD: Record<number, number> = { 1: 1, 2: 3, 3: 6, 4: 10 }; // rectangles in a strip this wide (from Flat)

/** The bands h rows tall, one at a time: first how wide, then (while adding) how many each holds. */
const Bands: React.FC<{ h: number; wide: number[]; holds: number[]; end: number }> = ({ h, wide, holds, end }) => {
  const f = useCurrentFrame();
  const all = [...wide, ...holds];
  const k = all.filter((s) => f >= s).length - 1;
  if (k < 0 || f >= end) return null;
  const i = k % wide.length;
  const w = R4[i + h - 1]; // the band's top row
  return (
    <>
    <g opacity={ease(f, all[k], 5) * fadeTo(f, end - 8, 0, 8)}>
      <Poly pts={block(M, [1, w, i + 1, i + h])} color={COL[h - 1]} width={10} fill={COL[h - 1]} fillOpacity={0.3} />
    </g>
      {wide.map((s, j) => {
        const wj = R4[j + h - 1];
        return <Lbl key={j} p={rowEnd(M, j + h)} anchor="start" size={54} color={COL[h - 1]} s={s} e={end} text={f < holds[j] ? `${wj} wide` : `${wj} wide: ${HOLD[wj]}`} />;
      })}
    </>
  );
};

const Tall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const top = say(s, 1, 'top row');
  const band = say(s, 1, 'band');
  const two = run(s, 2, 'six three one ten', "that's");
  const three = run(s, 3, 'three one four', "that's");
  const all = run(s, 5, 'twenty ten four one');
  const col = say(s, 4, 'four rows tall');
  const hts = [all[0], all[1], all[2], all[3]];
  const heights = [[20, 0], [10, two[3]], [4, three[2]], [1, say(s, 4, 'one')]];
  return (
    <>
      <Stage>
        <Stair m={M} />
        {/* line 1: two rows, only as wide as the top one; the bottom row's last square is left out */}
        <Blk m={M} b={[1, 3, 1, 2]} color={C.violet} s={band} e={start(s, 2) + 10} />
        <Cell m={M} c={4} r={1} color={C.muted} s={band} e={start(s, 2) + 10} fill={0.55} inset={2} />
        <Blk m={M} b={[1, 3, 2, 2]} color={C.amber} s={top} e={start(s, 2) + 10} fill={0} />
        <Bands h={2} wide={run(s, 2, 'three two one')} holds={two.slice(0, 3)} end={start(s, 3)} />
        <Bands h={3} wide={run(s, 3, 'two one')} holds={three.slice(0, 2)} end={start(s, 4)} />
        <Blk m={M} b={[1, 1, 1, 4]} color={COL[3]} s={col} e={start(s, 5)} />
      </Stage>
      <Note x={PANEL} y={140} s={say(s, 1, 'only')} e={start(s, 2) + 10} color={C.amber} w={820}>Only as wide as its TOP row</Note>
      <Tag x={PANEL} y={140} color={C.violet} s={start(s, 2) + 10}>Sort by height</Tag>
      {heights.map(([n, at], i) => (
        <div key={i} style={{ position: 'absolute', left: PANEL - 20, top: 245 + i * 88, width: 820, height: 82, borderRadius: 18, background: C.primarySoft, opacity: ease(f, hts[i], 6) * fadeTo(f, i < 3 ? hts[i + 1] : hts[3] + 30) }} />
      ))}
      <Eq x={PANEL} y={248} label="1 row tall" lw={290} color={COL[0]} s={0} parts={[['20', 0]]} />
      <Eq x={PANEL} y={336} label="2 rows tall" lw={290} color={COL[1]} s={say(s, 2, 'two-row')} parts={[['6', two[0]], ['+\\,3', two[1]], ['+\\,1', two[2]], ['=10', two[3]]]} />
      <Eq x={PANEL} y={424} label="3 rows tall" lw={290} color={COL[2]} s={say(s, 3, 'three-row')} parts={[['3', three[0]], ['+\\,1', three[1]], ['=4', three[2]]]} />
      <Eq x={PANEL} y={512} label="4 rows tall" lw={290} color={COL[3]} s={col} parts={[['1', heights[3][1]]]} />
      <Rule x={PANEL} y={615} w={780} s={start(s, 5)} />
      <Eq x={PANEL} y={650} size={70} tex={C.green} parts={[['20', all[0]], ['+\\,10', all[1]], ['+\\,4', all[2]], ['+\\,1', all[3]], ['=35', say(s, 6, 'thirty-five')]]} />
      <AnswerD scene={s} x={820} y={300} line={6} seed={7} />
    </>
  );
};

/** Row numbers (left) and column numbers (below). */
const Axes: React.FC<{ m: Map; s: number }> = ({ m, s }) => (
  <>
    {m.rows.map((_, k) => <Lbl key={`r${k}`} p={[m.ox - 38, mid(m, 1, k + 1)[1]]} text={`${k + 1}`} color={C.muted} s={s} />)}
    {range(m.rows[0]).map((k) => <Lbl key={`c${k}`} p={[mid(m, k + 1, 1)[0], m.base + 38]} text={`${k + 1}`} color={C.muted} s={s} />)}
  </>
);

/** A group total in a coloured pill at p. */
const Sum: React.FC<{ p: Pt; n: number; color: string; s: number }> = ({ p, n, color, s }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  return (
    <g opacity={ease(f, s, 8)}>
      <rect x={p[0] - 52} y={p[1] - 33} width={104} height={66} rx={33} fill={color} />
      <text x={p[0]} y={p[1] + 2} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">{n}</text>
    </g>
  );
};

const Corner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const tr = say(s, 2, 'top-right');
  const bl = say(s, 2, 'bottom-left');
  const l3 = start(s, 3);
  const pick = say(s, 3, 'column three');
  const l6 = start(s, 6);
  const l7 = start(s, 7);
  const l8 = start(s, 8);
  const spots: [number, number][] = [[1, 1], [2, 1], [3, 1], [1, 2], [2, 2], [3, 2]]; // our own square last
  const h0 = say(s, 4, 'anywhere');
  const h1 = say(s, 5, 'six');
  const hi = hopAt(f, h0, h1, 6);
  const own = say(s, 5, 'even our square');
  const inside: [number, number][] = [[3, 2], [2, 3], [1, 4], [4, 1]]; // line 6: the corner square of each stair step
  const i0 = say(s, 6, 'everything');
  const ii = hopAt(f, i0, say(s, 6, 'inside'), 4);
  const fill = say(s, 7, 'write');
  const c1 = run(s, 8, 'one two three four ten');
  const c2 = run(s, 8, 'two four six twelve', 'and two');
  const c3 = run(s, 9, 'three six nine');
  const c4 = say(s, 9, 'four');
  const tot = run(s, 9, 'ten twelve nine four', 'so ten');
  const adds = [c1.slice(0, 4), c2.slice(0, 3), c3.slice(0, 2), [c4]];
  const sums: [number, number][] = [[10, c1[4]], [12, c2[3]], [9, c3[2]], [4, c4]];
  return (
    <>
      <Stage>
        <Stair m={M} />
        <Axes m={M} s={l3} />
        {/* line 2: an example rectangle and its two corner squares */}
        <Blk m={M} b={[1, 2, 2, 3]} color={C.ink} s={say(s, 2, 'rectangle')} e={l3} fill={0} />
        <Cell m={M} c={2} r={3} color={C.violet} s={tr} e={l3} />
        <Cell m={M} c={1} r={2} color={C.amber} s={bl} e={l3} />
        {/* lines 3-5: top-right square (3, 2), the bottom-left square hops over its 3 × 2 block */}
        <Cell m={M} c={3} r={2} color={C.violet} s={pick} e={l6} />
        <Blk m={M} b={[1, 3, 1, 2]} color={C.amber} s={h0 - 4} e={l6} fill={0} dashed />
        {f >= h0 && f < l6 && spots.slice(0, hi + 1).map(([c, r], j) => <Cell key={j} m={M} c={c} r={r} color={C.amber} s={h0} e={l6} fill={j === hi ? 0.85 : 0.35} inset={26} />)}
        {f >= h0 && f < l6 && (f < h1 + 30 || f >= own) && <Poly pts={block(M, [spots[hi][0], 3, spots[hi][1], 2])} color={C.ink} width={10} />}
        {/* line 6: all squares below and left of a square are inside, whichever square it is */}
        {f >= i0 && f < l7 && (
          <g opacity={fadeTo(f, l7 - 8, 0, 8)}>
            <Poly pts={block(M, [1, inside[ii][0], 1, inside[ii][1]])} color={C.green} width={10} fill={C.green} fillOpacity={0.25} />
            <Cell m={M} c={inside[ii][0]} r={inside[ii][1]} color={C.violet} s={i0} />
          </g>
        )}
        {cells(R4).map(([c, r], i) => <Lbl key={i} p={mid(M, c, r)} text={`${c * r}`} size={62} color={f >= adds[c - 1][r - 1] ? COL[c - 1] : C.ink} s={fill + i * 4} />)}
        {sums.map(([n, at], i) => <Sum key={i} p={[mid(M, i + 1, 1)[0], px(M, 0, 4 - i)[1] - 44]} n={n} color={COL[i]} s={at} />)}
        <g>{sums.map(([, at], i) => <Blk key={i} m={M} b={[i + 1, i + 1, 1, 4 - i]} color={COL[i]} s={adds[i][0]} e={at + 40} fill={0.15} />)}</g>
      </Stage>
      <Tag x={PANEL} y={140} color={C.violet} s={say(s, 1, 'corner trick')}>The corner trick</Tag>
      <Legend y={245} color={C.violet} s={tr} e={l7}>top-right square</Legend>
      <Legend y={325} color={C.amber} s={bl} e={l7}>bottom-left square</Legend>
      <Note x={PANEL} y={430} s={pick} e={l7}>Top-right: column 3, row 2</Note>
      <Eq x={PANEL} y={515} size={72} end={l7} parts={[['3', say(s, 5, 'three columns')], ['\\times\\,2', say(s, 5, 'two rows')], ['=6', h1]]} />
      {f >= h0 && f < l6 && <div style={{ position: 'absolute', left: 670, top: 420, fontSize: 72, fontWeight: 900, color: C.amber }}>×{hi + 1}</div>}
      <Note x={PANEL} y={630} s={i0} e={l7} color={C.green}>Below and to the left:<br />always inside the stairs</Note>
      <Eq x={PANEL} y={250} size={60} end={l8} parts={[['\\text{column}', say(s, 7, 'column number')], ['\\times\\,\\text{row}', say(s, 7, 'row number')]]} />
      {adds.map((a, i) => (
        <Eq key={i} x={PANEL} y={245 + i * 82} label={`Column ${i + 1}`} color={COL[i]} s={a[0]} parts={[...a.map((at, r): Part => [`${r ? '+\\,' : ''}${(i + 1) * (r + 1)}`, at]), ...(i < 3 ? [[`=${sums[i][0]}`, sums[i][1]] as Part] : [])]} />
      ))}
      <Rule x={PANEL} y={590} w={780} s={say(s, 9, 'so ten')} />
      <Eq x={PANEL} y={615} size={70} tex={C.green} parts={[['10', tot[0]], ['+\\,12', tot[1]], ['+\\,9', tot[2]], ['+\\,4', tot[3]], ['=35', say(s, 10, 'thirty-five')]]} />
      <AnswerD scene={s} x={820} y={300} line={10} seed={5} />
      <Tag x={PANEL} y={735} color={C.amber} s={say(s, 11, 'when the stairs')}>Tall stairs? Times table!</Tag>
    </>
  );
};

const Legend: React.FC<{ y: number; color: string; s: number; e: number; children: React.ReactNode }> = ({ y, color, s, e, children }) => (
  <Note x={PANEL} y={y} s={s} e={e}>
    <span style={{ display: 'inline-block', width: 52, height: 52, borderRadius: 10, background: color, opacity: 0.6, marginRight: 22, verticalAlign: 'middle' }} />
    {children}
  </Note>
);

const TM: Map = { ox: 330, base: 805, u: 115, rows: R4 };
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const at = [say(s, 1, 'twenty'), say(s, 2, 'thirty'), say(s, 3, 'thirty-four'), INF, say(s, 4, 'forty')];
  const [l2, l3, l4] = [2, 3, 4].map((i) => start(s, i));
  const taller = say(s, 2, 'leaves out');
  const left = say(s, 3, 'missed');
  const col = say(s, 3, 'the whole left');
  const ten = say(s, 4, 'all four rows');
  const only = say(s, 4, 'only the bottom');
  return (
    <>
      <div style={{ position: 'absolute', left: 330, top: 140, display: 'flex', gap: 34 }}>
        {CHOICES.map((c, i) => {
          const wrong = f >= at[i];
          const color = i === 3 ? C.green : wrong ? C.red : C.ink;
          return (
            <div key={c} style={{ position: 'relative', background: C.card, border: `6px solid ${i === 3 || wrong ? color : 'transparent'}`, borderRadius: 24, padding: '10px 30px', fontSize: 72, fontWeight: 900, color, boxShadow: '0 8px 24px rgba(30,40,80,0.07)' }}>
              <span style={{ color: C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}
              {(wrong || i === 3) && <div style={{ position: 'absolute', top: -24, right: -24, width: 60, height: 60, borderRadius: '50%', background: color, color: '#fff', fontSize: 48, lineHeight: '60px', textAlign: 'center' }}>{i === 3 ? '✓' : '✗'}</div>}
            </div>
          );
        })}
      </div>
      <Stage>
        <Stair m={TM} />
        {/* A: the four rows as separate strips */}
        {R4.map((w, k) => <Blk key={k} m={TM} b={[1, w, k + 1, k + 1]} color={COL[k]} s={say(s, 1, 'flat strips') + k * 5} e={l2} fill={0.4} />)}
        {/* B: two rows tall counted, three and four rows tall left out */}
        <Blk m={TM} b={[1, 3, 1, 2]} color={C.violet} s={say(s, 2, 'two rows tall')} e={taller} />
        <Blk m={TM} b={[1, 2, 1, 3]} color={C.red} s={taller} e={l3} fill={0.15} dashed />
        {/* C: the left column */}
        <Blk m={TM} b={[1, 1, 1, 4]} color={C.red} s={col} e={l4} fill={0.2 + 0.2 * Math.abs(Math.sin((f - col) / 9))} />
        {/* E: ten in every row? */}
        {R4.map((_, k) => <Lbl key={`t${k}`} p={rowEnd(TM, k + 1)} anchor="start" text="10?" size={60} color={C.red} s={ten + k * 6} e={only} />)}
        {[10, 6, 3, 1].map((n, k) => <Lbl key={`n${k}`} p={rowEnd(TM, k + 1)} anchor="start" text={`${n}`} size={60} color={C.primary} s={only + (k ? 14 : 0)} />)}
      </Stage>
      <Note x={PANEL} y={340} s={say(s, 1, 'only the flat')} e={l2} size={60}>Only the flat strips</Note>
      <Eq x={PANEL} y={440} size={64} end={l2} parts={[['10+6+3+1 = 20', say(s, 1, 'one row')]]} />
      <Note x={PANEL} y={550} s={say(s, 1, 'one row')} e={l2} color={C.red}>Nothing taller than 1 row</Note>
      <Note x={PANEL} y={330} s={at[1]} e={l3}>1 and 2 rows tall:</Note>
      <Eq x={PANEL} y={400} size={64} end={l3} parts={[['20 + 10 = 30', say(s, 2, 'two rows')]]} />
      <Note x={PANEL} y={540} s={taller} e={l3} color={C.red}>Left out:<br />3 rows tall and 4 rows tall</Note>
      <Note x={PANEL} y={340} s={left} e={l4} size={60}>Missed just one</Note>
      <Eq x={PANEL} y={440} size={64} end={l4} parts={[['35 - 1 = 34', say(s, 3, 'one')]]} />
      <Note x={PANEL} y={550} s={col} e={l4} color={C.red}>The whole left column!</Note>
      <Note x={PANEL} y={340} s={ten} size={60}>
        <span style={{ position: 'relative' }}>
          10 in every row?
          <span style={{ position: 'absolute', left: 0, top: '50%', height: 8, borderRadius: 4, background: C.red, width: `${100 * ease(f, only, 12)}%` }} />
        </span>
      </Note>
      <Note x={PANEL} y={450} s={only} color={C.primary} size={56}>Only the bottom row!</Note>
    </>
  );
};

const VText: React.FC<{ a?: number; b?: number; w: number; size: number }> = ({ a = -INF, b = -INF, w, size }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...card, left: 80, top: 140, width: w, padding: '28px 42px', fontSize: size, lineHeight: 1.35, opacity: ease(f, a, 10) }}>
      <span>Rows of 6, 4 and 2 squares, lined up on the left. </span>
      <span style={{ opacity: ease(f, b, 10), fontWeight: 800 }}>How many rectangles of any size are in the figure?</span>
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const m: Map = { ox: 960, base: 730, u: 130, rows: R6 };
  const at = run(s, 1, 'six four two', 'rows');
  const lose = say(s, 1, 'two squares');
  const line = say(s, 2, 'line up');
  return (
    <>
      <Tag x={80} y={150} color={C.violet} s={0} e={say(s, 1, 'rows')}>Your turn!</Tag>
      <VText w={800} size={56} a={say(s, 1, 'rows')} b={say(s, 2, 'how many')} />
      <Stage>
        <Stair m={m} />
        <Blk m={m} b={[5, 6, 2, 2]} color={C.violet} s={lose} e={at[0]} dashed fill={0.12} />
        <Blk m={m} b={[3, 4, 3, 3]} color={C.violet} s={lose + 14} e={at[0]} dashed fill={0.12} />
        {R6.map((w, k) => (
          <g key={k}>
            <Blk m={m} b={[1, w, k + 1, k + 1]} color={C.primary} s={at[k]} e={at[k] + 26} />
            <Lbl p={rowEnd(m, k + 1)} anchor="start" text={`${w}`} size={60} color={C.primary} s={at[k]} />
          </g>
        ))}
        {f >= line && <line x1={m.ox} x2={m.ox} y1={m.base + 14} y2={m.base + 14 - (3 * m.u + 28) * ease(f, line, 16)} stroke={C.amber} strokeWidth={14} strokeLinecap="round" />}
      </Stage>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VText w={1160} size={54} />
    <Stage><Stair m={{ ox: 330, base: 810, u: 120, rows: R6 }} /></Stage>
    <Countdown scene={scene} seconds={5} x={1560} y={440} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const m: Map = { ox: 130, base: 765, u: 118, rows: R6 };
  const X = 1030;
  const l2 = start(s, 3);
  const r1 = run(s, 2, 'one two three four five six twenty-one');
  // words.json is wrong for "two four six eight twenty" (it says 69, then 85 four times); these offsets are the onsets in the spectrogram
  const r2 = [50, 69, 85, 106, 123].map((k) => l2 + k);
  const r3 = run(s, 3, 'three six nine', 'the top');
  const tot = run(s, 4, 'twenty-one twenty nine');
  const rows = [r1, r2, r3];
  const sums = [21, 20, 9];
  const fifty = say(s, 5, 'fifty');
  const end = s.lines[4].from + s.lines[4].frames - 6;
  return (
    <>
      <Stage>
        <Stair m={m} />
        <Axes m={m} s={say(s, 1, 'column number')} />
        {rows.map((r, k) => <Blk key={k} m={m} b={[1, R6[k], k + 1, k + 1]} color={COL[k]} s={r[0]} e={r[r.length - 1] + 40} fill={0.15} />)}
        {rows.flatMap((r, k) => r.slice(0, -1).map((at, c) => <Lbl key={`${k}${c}`} p={mid(m, c + 1, k + 1)} text={`${(c + 1) * (k + 1)}`} size={62} color={COL[k]} s={at} />))}
        {rows.map((r, k) => <Sum key={k} p={[rowEnd(m, k + 1)[0] + 38, rowEnd(m, k + 1)[1]]} n={sums[k]} color={COL[k]} s={r[r.length - 1]} />)}
      </Stage>
      <Eq x={X} y={150} size={62} parts={[['\\text{column}', say(s, 1, 'column number')], ['\\times\\,\\text{row}', say(s, 1, 'row number')]]} />
      {rows.map((r, k) => (
        <Eq key={k} x={X} y={270 + k * 95} size={58} tex={COL[k]} parts={r.map((at, c): Part => (c === r.length - 1 ? [`=${sums[k]}`, at] : [`${c ? '+\\,' : ''}${(c + 1) * (k + 1)}`, at]))} />
      ))}
      <Rule x={X} y={575} w={820} s={start(s, 4)} />
      <Eq x={X} y={620} size={76} tex={C.green} parts={[['21', tot[0]], ['+\\,20', tot[1]], ['+\\,9', tot[2]], ['=50', fifty]]} />
      <Confetti x={800} y={270} start={end} seed={11} />
      <Sequence from={end} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {f >= fifty && <div style={{ position: 'absolute', left: 690, top: 160, width: 220, height: 220, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${pop(f, fifty)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>50</div>}
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const s = scene;
  const f = useCurrentFrame();
  const m: Map = { ox: 180, base: 740, u: 125, rows: R4 };
  const sort = say(s, 1, 'sort');
  const count = say(s, 1, 'count');
  return (
    <>
      <Note x={820} y={170} w={1000} s={sort} size={60} color={C.violet}>1. Sort by height</Note>
      {[20, 10, 4, 1].map((n, i) => (
        <Eq key={i} x={880} y={265 + i * 76} label={`${i + 1} row${i ? 's' : ''} tall`} lw={300} color={COL[i]} s={say(s, 1, 'height') + i * 5} parts={[[`${n}`, say(s, 1, 'height') + i * 5]]} />
      ))}
      <Note x={820} y={610} w={1000} s={count} size={60} color={C.primary}>2. Count the spots for each width</Note>
      <Stage>
        <Stair m={m} />
        {f >= count && f < start(s, 2) && <Poly pts={block(m, [hopAt(f, count, say(s, 1, 'fits'), 3) + 1, hopAt(f, count, say(s, 1, 'fits'), 3) + 2, 1, 1])} color={C.primary} width={10} fill={C.primary} fillOpacity={0.35} />}
      </Stage>
      <SignOff start={start(s, 2)} text="Keep climbing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  flat: Flat,
  tall: Tall,
  corner: Corner,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: the plain staircase with one 2 × 2 block tinted, no numbers.
const THUMB: Map = { ox: 50, base: 610, u: 145, rows: R4 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Climb', 'and', <span style={{ color: C.red }}>Count</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Stair m={THUMB} />
      <Poly pts={block(THUMB, [1, 2, 1, 2])} color={C.violet} width={12} fill={C.violet} fillOpacity={0.3} />
    </svg>
  </ThumbFrame>
);
