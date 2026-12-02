import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-six-ten-fifteen-gaps';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- maths (same as verify.py) ----------
const can = (n: number, parts = [6, 10, 15]) => {
  const [p, q, r] = parts;
  for (let a = 0; a * p <= n; a++) for (let b = 0; a * p + b * q <= n; b++) if ((n - a * p - b * q) % r === 0) return true;
  return false;
};
const GAPS6 = range(36).map((i) => i + 1).filter((n) => !can(n)); // 1..36 → the 15 gaps (all below 30)
const isGap = (n: number) => GAPS6.includes(n);

// ---------- colours of the three blocks ----------
const BLOCK = { 6: C.violet, 10: C.primary, 15: C.amber } as const;

// ---------- the table ----------
type Kind = 'none' | 'green' | 'grey' | 'start' | 'red';
const STY: Record<Kind, { bg: string; border: string; bw: number; color: string; weight: number }> = {
  none: { bg: C.card, border: C.line, bw: 3, color: C.ink, weight: 800 },
  green: { bg: 'rgba(33,196,93,0.22)', border: '#7fd9a0', bw: 3, color: C.ink, weight: 800 },
  grey: { bg: '#dcdfe8', border: '#bcc2d1', bw: 3, color: '#7a8190', weight: 800 },
  start: { bg: 'rgba(33,196,93,0.34)', border: C.primary, bw: 9, color: C.ink, weight: 900 },
  red: { bg: 'rgba(239,67,67,0.16)', border: C.red, bw: 5, color: C.red, weight: 900 },
};

type Grid = { x0: number; y0: number; cell: number; cols: number; n: number };
const G6: Grid = { x0: 150, y0: 250, cell: 96, cols: 6, n: 36 };
const G4: Grid = { x0: 150, y0: 270, cell: 110, cols: 4, n: 16 };
const ctr = (g: Grid, k: number): [number, number] => [g.x0 + ((k - 1) % g.cols) * g.cell + g.cell / 2, g.y0 + Math.floor((k - 1) / g.cols) * g.cell + g.cell / 2];

/** [cells, kind, frame]: from that frame on the cells have that kind (later entries win). */
type Ev = [number | number[], Kind, number];
const kindOf = (list: Ev[], f: number, k: number): { kind: Kind; t: number } => {
  let kind: Kind = 'none';
  let t = -999;
  for (const [ks, kd, tt] of list) {
    if (tt <= f && (Array.isArray(ks) ? ks.includes(k) : ks === k)) {
      kind = kd;
      t = tt;
    }
  }
  return { kind, t };
};

const Table: React.FC<{ g: Grid; list?: Ev[]; appear?: (k: number) => number; heads?: number; headTitle?: boolean }> = ({ g, list = [], appear, heads, headTitle = true }) => {
  const f = useCurrentFrame();
  const w = g.cell - 8;
  return (
    <Stage>
      {heads !== undefined && (
        <g opacity={ease(f, heads, 12)}>
          {headTitle && (
            <text x={g.x0 + (g.cols * g.cell) / 2} y={g.y0 - 76} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={34} fill={C.muted}>
              column under
            </text>
          )}
          {range(g.cols).map((c) => (
            <text key={c} x={g.x0 + c * g.cell + g.cell / 2} y={g.y0 - 24} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={C.violet}>
              {c + 1}
            </text>
          ))}
        </g>
      )}
      {range(g.n).map((i) => {
        const k = i + 1;
        const [cx, cy] = ctr(g, k);
        const { kind, t } = kindOf(list, f, k);
        const s = STY[kind];
        const op = appear ? ease(f, appear(k), 8) : 1;
        const pop = 1 + 0.1 * (1 - ease(f, t, 9)) * (kind === 'none' ? 0 : 1);
        return (
          <g key={k} opacity={op} transform={`translate(${cx} ${cy}) scale(${pop})`}>
            <rect x={-w / 2} y={-w / 2} width={w} height={w} rx={16} fill={s.bg} stroke={s.border} strokeWidth={s.bw} />
            <text y={2} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={s.weight} fontSize={50} fill={s.color}>
              {k}
            </text>
          </g>
        );
      })}
    </Stage>
  );
};

/** A coloured ring around one cell. */
const CellRing: React.FC<{ g: Grid; k: number; color: string; start: number }> = ({ g, k, color, start }) => {
  const f = useCurrentFrame();
  const [cx, cy] = ctr(g, k);
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const s = g.cell - 2;
  return <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx={18} fill="none" stroke={color} strokeWidth={8} opacity={o} />;
};

/** Cells that count the gaps in each column (above the header digits). */
const Badge: React.FC<{ g: Grid; col: number; value: number; start: number }> = ({ g, col, value, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const cx = g.x0 + col * g.cell + g.cell / 2;
  return (
    <g opacity={o} transform={`translate(${cx} ${g.y0 - 96}) scale(${0.8 + 0.2 * o})`}>
      <circle r={36} fill={C.violet} />
      <text y={2} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={900} fontSize={48} fill="#fff">
        {value}
      </text>
    </g>
  );
};

// ---------- small pieces ----------
const Tile: React.FC<{ x: number; y: number; n: 6 | 10 | 15; size?: number; start: number; op?: number; sub?: string }> = ({ x, y, n, size = 170, start, op = 1, sub }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: 28, background: BLOCK[n], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', fontSize: size * 0.55, fontWeight: 900, boxShadow: '0 8px 24px rgba(30,40,80,0.14)', ...s, opacity: (s.opacity as number) * op }}>
      {n}
      {sub && <div style={{ fontSize: size * 0.2, marginTop: -size * 0.06 }}>{sub}</div>}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; op?: number; out?: number }> = ({ x, y, tex, start, size = 54, color = C.ink, op = 1, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * op * (out === undefined ? 1 : fadeTo(f, out, 0));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = C.line }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 28, background: C.card, border: `5px solid ${color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', ...s }} />;
};

const Letter: React.FC<{ x: number; y: number; ch: string; start: number; color?: string }> = ({ x, y, ch, start, color = C.red }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 68, height: 68, borderRadius: '50%', background: color, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, start) }}>
      {ch}
    </div>
  );
};

const CHOICES = ['14', '15', '17', '29', '30'];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Table g={G6} heads={4} appear={(k) => 2 + k * 0.6} />
      <Tile x={860} y={230} n={6} start={at(scene, 0, 0.1)} />
      <Tile x={1130} y={230} n={10} start={at(scene, 0, 0.3)} />
      <Tile x={1400} y={230} n={15} start={at(scene, 0, 0.5)} />
      <Text x={860} y={440} w={900} size={48} weight={800} color={C.muted} style={fadeUp(f, at(scene, 0, 0.6))}>
        Add them up, any mix you like.
      </Text>
      <Pill x={860} y={560} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.75)), fontSize: 54 }}>More than 10?</Pill>
      <Pill x={1330} y={560} color={C.amber} style={{ ...fadeUp(f, at(scene, 0, 0.9)), fontSize: 54 }}>or fewer?</Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: 1130, background: C.card, borderRadius: 32, padding: '40px 52px', fontSize: 48, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        How many positive integers <Mark on={at(scene, 2, 0.45)}>cannot be written as</Mark> <Tex tex="6a + 10b + 15c" size={56} />, with{' '}
        <Mark on={at(scene, 3, 0.15)}>a, b, c nonnegative integers</Mark>?
      </div>
      <Choices x={100} y={650} items={CHOICES.map((c) => <span key={c}>{c}</span>)} start={(i) => at(scene, 4, 0.1 + i * 0.14)} />
      <Tile x={1400} y={180} n={6} size={150} start={at(scene, 2, 0.5)} sub="×a" />
      <Tile x={1400} y={370} n={10} size={150} start={at(scene, 2, 0.6)} sub="×b" />
      <Tile x={1400} y={560} n={15} size={150} start={at(scene, 2, 0.7)} sub="×c" />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tile x={120} y={190} n={6} size={170} start={at(scene, 0, 0.3)} />
      <Tile x={340} y={190} n={10} size={170} start={at(scene, 0, 0.5)} />
      <Tile x={560} y={190} n={15} size={170} start={at(scene, 0, 0.7)} />
      <Text x={800} y={225} w={1000} size={50} weight={800} color={C.muted} style={fadeUp(f, at(scene, 0, 0.6))}>
        three kinds of blocks
      </Text>
      <Check x={120} y={450} start={at(scene, 2, 0.3)}><Tex tex="6 + 6 + 10 = 22" size={60} /></Check>
      <Check x={120} y={560} start={at(scene, 2, 0.7)}><Tex tex="15 + 15 = 30" size={60} /></Check>
      <Text x={120} y={700} w={1500} size={50} weight={800} style={fadeUp(f, at(scene, 3, 0.2))}>
        Count the totals we can <Mark on={at(scene, 3, 0.5)}>never make</Mark>.
      </Text>
    </>
  );
};

const makePause = (expr: string, prompt: string, tiles: [6 | 10 | 15, number][]): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={120} y={190} w={1350} size={48} weight={800} color={C.muted} style={fadeUp(f, 4)}>{prompt}</Text>
      <div style={{ position: 'absolute', left: 120, top: 290, ...fadeUp(f, 8) }}>
        <Tex tex={expr} size={96} />
      </div>
      {tiles.map(([n, x]) => <Tile key={n} x={x} y={470} n={n} size={150} start={10} />)}
      <Countdown scene={scene} seconds={5} x={1450} y={480} tick={TICK} />
    </>
  );
};

const SolTens: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chips: (number | string)[] = [0, 10, 15, 20, 25, 30, 35, '…'];
  return (
    <>
      <Tile x={120} y={180} n={6} size={150} start={2} op={fadeTo(f, at(scene, 0, 0.3), 0.18)} />
      <Tile x={310} y={180} n={10} size={150} start={at(scene, 0, 0.4)} />
      <Tile x={500} y={180} n={15} size={150} start={at(scene, 0, 0.55)} />
      <Text x={720} y={215} w={1100} size={48} weight={800} color={C.muted} style={fadeUp(f, at(scene, 0, 0.6))}>only tens and fifteens</Text>
      <div style={{ position: 'absolute', left: 120, top: 400, display: 'flex', gap: 22 }}>
        {chips.map((c, i) => {
          const hl = (c === 25 && f >= at(scene, 2, 0.05)) || (c === 35 && f >= at(scene, 2, 0.55));
          return (
            <div key={i} style={{ ...fadeUp(f, at(scene, 1, 0.08 + i * 0.1), 10), width: 150, height: 110, borderRadius: 22, background: C.card, border: `5px solid ${hl ? C.amber : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900 }}>
              {c}
            </div>
          );
        })}
      </div>
      <Eq x={120} y={590} tex="25 = 10 + 15" start={at(scene, 2, 0.05)} size={72} color={C.amber} />
      <Eq x={120} y={710} tex="35 = 20 + 15" start={at(scene, 2, 0.55)} size={72} color={C.amber} />
    </>
  );
};

const SolGrid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cas = range(4).map((i): Ev => [[16, 22, 28, 34][i], 'green', at(scene, 2, 0.3 + i * 0.12)]);
  const list: Ev[] = [[10, 'start', at(scene, 2, 0.1)], ...cas];
  const [x1, y1] = ctr(G6, 1);
  const [, y7] = ctr(G6, 7);
  const arrow = ease(f, at(scene, 1, 0.3), 12);
  return (
    <>
      <Table g={G6} list={list} heads={at(scene, 0, 0.1)} appear={(k) => at(scene, 0, 0.05 + (0.85 * (k - 1)) / 35)} />
      <Stage>
        <g opacity={arrow}>
          <line x1={x1 - 62} y1={y1 + 20} x2={x1 - 62} y2={y7 - 30} stroke={C.amber} strokeWidth={8} strokeLinecap="round" />
          <path d={`M ${x1 - 82} ${y7 - 48} L ${x1 - 62} ${y7 - 24} L ${x1 - 42} ${y7 - 48}`} fill="none" stroke={C.amber} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          <text x={x1 - 124} y={(y1 + y7) / 2} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={C.amber}>+6</text>
        </g>
      </Stage>
      <CellRing g={G6} k={1} color={C.amber} start={at(scene, 1, 0.3)} />
      <CellRing g={G6} k={7} color={C.amber} start={at(scene, 1, 0.45)} />
      <Text x={800} y={230} w={1000} size={54} weight={900} color={C.amber} style={fadeUp(f, at(scene, 1, 0.4))}>+6 = one row down</Text>
      <Eq x={800} y={400} tex="10 \to 16 \to 22 \to 28 \to 34" start={at(scene, 2, 0.35)} size={60} color={C.primary} />
      <Text x={800} y={500} w={1000} size={46} weight={800} color={C.muted} style={fadeUp(f, at(scene, 2, 0.6))}>one buildable number: all below it work</Text>
      <Eq x={800} y={600} tex="n = (\text{some 6s}) + (\text{a 10-and-15 total})" start={at(scene, 3, 0.1)} size={52} />
      <Eq x={800} y={700} tex="31 = 6 + 25" start={at(scene, 3, 0.55)} size={72} color={C.violet} />
      <CellRing g={G6} k={31} color={C.violet} start={at(scene, 3, 0.55)} />
      <CellRing g={G6} k={25} color={C.violet} start={at(scene, 3, 0.65)} />
    </>
  );
};

const FILL_ROWS: { under: number; from: number; gaps: number[] }[] = [
  { under: 6, from: 6, gaps: [] },
  { under: 4, from: 10, gaps: [4] },
  { under: 3, from: 15, gaps: [3, 9] },
  { under: 2, from: 20, gaps: [2, 8, 14] },
  { under: 1, from: 25, gaps: [1, 7, 13, 19] },
  { under: 5, from: 35, gaps: [] },
  { under: 5, from: 0, gaps: [5, 11, 17, 23, 29] },
];

const SolFill: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const list: Ev[] = [
    [[6, 12, 18, 24, 30, 36], 'green', L(0, 0.35)],
    [6, 'start', L(0, 0.2)],
    [10, 'start', L(1, 0.2)],
    [[16, 22, 28, 34], 'green', L(1, 0.4)],
    [4, 'grey', L(1, 0.8)],
    [15, 'start', L(2, 0.2)],
    [[21, 27, 33], 'green', L(2, 0.4)],
    [3, 'grey', L(2, 0.65)],
    [9, 'grey', L(2, 0.85)],
    [20, 'start', L(3, 0.1)],
    [[26, 32], 'green', L(3, 0.3)],
    [2, 'grey', L(3, 0.5)],
    [8, 'grey', L(3, 0.68)],
    [14, 'grey', L(3, 0.85)],
    [25, 'start', L(4, 0.1)],
    [31, 'green', L(4, 0.3)],
    [1, 'grey', L(4, 0.45)],
    [7, 'grey', L(4, 0.6)],
    [13, 'grey', L(4, 0.75)],
    [19, 'grey', L(4, 0.88)],
    [35, 'start', L(5, 0.85)],
    [5, 'grey', L(6, 0.3)],
    [11, 'grey', L(6, 0.45)],
    [17, 'grey', L(6, 0.6)],
    [23, 'grey', L(6, 0.75)],
    [29, 'grey', L(6, 0.9)],
  ];
  // L5: a ring slides down the column under five: 5, 11, 17, 23, 29, 35.
  const col5 = [5, 11, 17, 23, 29, 35];
  const p = (f - L(5, 0.15)) / (L(5, 0.85) - L(5, 0.15));
  const idx = Math.max(0, Math.min(5, Math.floor(p * 6)));
  const ringOn = f >= L(5, 0.15) && f < L(6, 0.2);
  const [rx, ry] = ctr(G6, col5[idx]);
  const rowY = (i: number) => 240 + i * 82;
  return (
    <>
      <Table g={G6} list={list} heads={0} />
      {ringOn && (
        <Stage>
          <rect x={rx - 47} y={ry - 47} width={94} height={94} rx={18} fill="none" stroke={C.amber} strokeWidth={8} />
        </Stage>
      )}
      {FILL_ROWS.map((r, i) => (
        <div key={i}>
          {r.from > 0 && <Eq x={800} y={rowY(i)} tex={`\\text{under } ${r.under}\\text{: starts at } ${r.from}`} start={L(i, i === 5 ? 0.85 : 0.1)} size={48} color={C.primary} />}
          {r.gaps.length > 0 && <Eq x={i === 6 ? 800 : 1330} y={rowY(i)} tex={`\\text{gaps: } ${r.gaps.join(', ')}`} start={L(i, i === 6 ? 0.25 : 0.5)} size={48} color={C.muted} />}
        </div>
      ))}
    </>
  );
};

const COLS_ORDER = [6, 4, 3, 2, 1, 5]; // gaps per column: 0,1,2,3,4,5
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const list: Ev[] = [];
  range(36).forEach((i) => {
    const k = i + 1;
    list.push([k, isGap(k) ? 'grey' : 'green', 0]);
  });
  list.push([[6, 10, 15, 20, 25, 35], 'start', 0]);
  const done = at(scene, 2, 0.97);
  return (
    <>
      <Table g={G6} list={list} headTitle={false} />
      <Stage>
        {COLS_ORDER.map((c, i) => <Badge key={c} g={G6} col={c - 1} value={i} start={at(scene, 0, 0.3 + i * 0.12)} />)}
      </Stage>
      <Text x={800} y={230} w={1000} size={46} weight={800} color={C.muted} style={fadeUp(f, at(scene, 0, 0.1))}>gray cells in each column</Text>
      <Eq x={800} y={330} tex="0 + 1 + 2 + 3 + 4 + 5" start={at(scene, 1, 0.05)} size={76} />
      <Eq x={800} y={450} tex="= 15" start={at(scene, 1, 0.75)} size={96} color={C.green} />
      <Text x={800} y={600} w={1000} size={50} weight={900} style={fadeUp(f, at(scene, 2, 0.1))}>15 numbers can never be built</Text>
      <Answer x={1700} y={660} value="B" start={done} chime={CHIME} />
      <Confetti x={1700} y={660} start={done} seed={5} />
    </>
  );
};

const SolForced: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cards = [170, 400, 630];
  return (
    <>
      <Pill x={100} y={170} color={C.violet} style={{ ...fadeUp(f, L(6, 0.0)), fontSize: 40 }}>Example</Pill>
      <Eq x={100} y={270} tex="n = 23" start={L(6, 0.1)} size={88} />
      <Eq x={100} y={400} tex="\text{odd} \to 1 \text{ fifteen}" start={L(6, 0.6)} size={52} color={C.amber} />
      <Eq x={100} y={500} tex="23 = 3 \cdot 7 + 2 \to 2 \text{ tens}" start={L(7, 0.5)} size={52} color={C.primary} />
      <Eq x={100} y={600} tex="23 = 5 \cdot 4 + 3 \to 3 \text{ sixes}" start={L(8, 0.5)} size={52} color={C.violet} />
      {cards.map((y, i) => <Card key={i} x={800} y={y} w={1060} h={205} start={L([1, 2, 4][i], 0.05)} />)}
      <Eq x={840} y={cards[0] + 22} tex="6,\ 10 \text{ are even}" start={L(1, 0.15)} size={50} />
      <Eq x={840} y={cards[0] + 105} tex="\text{odd total} \Rightarrow \text{at least one 15}" start={L(1, 0.6)} size={52} color={C.amber} />
      <Eq x={840} y={cards[1] + 22} tex="6,\ 15 \text{ are multiples of } 3 \quad 10 = 9 + 1" start={L(2, 0.2)} size={50} />
      <Eq x={840} y={cards[1] + 105} tex="\text{fewest tens} = \text{remainder of } n \div 3" start={L(3, 0.35)} size={52} color={C.primary} />
      <Eq x={840} y={cards[2] + 22} tex="10,\ 15 \text{ are multiples of } 5 \quad 6 = 5 + 1" start={L(4, 0.2)} size={50} />
      <Eq x={840} y={cards[2] + 105} tex="\text{fewest sixes} = \text{remainder of } n \div 5" start={L(5, 0.35)} size={52} color={C.violet} />
    </>
  );
};

const SolStarter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const a = L(7);
  return (
    <>
      <Eq x={140} y={170} tex="\text{starter}(23) = 15 + 2 \cdot 10 + 3 \cdot 6 = 15 + 20 + 18 = 53" start={L(1, 0.2)} size={56} out={a} />
      <Eq x={140} y={270} tex="23 \text{ and } 53 \text{ match remainders by } 2, 3, 5" start={L(2, 0.2)} size={56} color={C.violet} out={a} />
      <Eq x={140} y={370} tex="53 - 23 = 30 = 6 + 6 + 6 + 6 + 6" start={L(3, 0.3)} size={60} color={C.amber} out={a} />
      <div style={{ position: 'absolute', left: 140, top: 480, padding: '14px 44px', border: `6px solid ${C.green}`, borderRadius: 24, background: C.card, ...fadeUp(f, L(4, 0.1)) }}>
        <Tex tex="\text{buildable} \iff n \ge \text{starter}" size={64} color={C.green} />
      </div>
      <Eq x={140} y={630} tex="23 < 53 \Rightarrow 23 \text{ is a gap}" start={L(5, 0.3)} size={56} color={C.red} out={a} />
      <Eq x={140} y={730} tex="53 = 23 + 30 \Rightarrow 53 \text{ can be built}" start={L(6, 0.3)} size={56} color={C.green} out={a} />
      <Eq x={140} y={170} tex="\text{biggest starter} = 6 \cdot 4 + 10 \cdot 2 + 15 \cdot 1 = 59" start={L(7, 0.45)} size={56} />
      <Eq x={140} y={290} tex="59 - 30 = 29" start={L(8, 0.2)} size={72} color={C.green} />
      <Pill x={140} y={650} color={C.green} style={{ ...fadeUp(f, L(8, 0.55)), fontSize: 46 }}>29 = the largest gap</Pill>
    </>
  );
};

const PX = (i: number) => 105 + i * 114;
const SolPairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const topY = 190;
  const botY = 400;
  const cell = 100;
  const gapIdx = range(15).map((i) => (isGap(i) ? i : isGap(29 - i) ? 29 - i : -1));
  const bad = (v: number) => v >= 1 && !can(v) && v <= 29;
  const Cell: React.FC<{ v: number; i: number; row: 0 | 1 }> = ({ v, i, row }) => {
    const y = row === 0 ? topY : botY;
    const start = L(0, row === 0 ? 0.15 + i * 0.03 : 0.5 + i * 0.03);
    const red = bad(v) && f >= L(5, 0.1 + 0.8 * (i / 15));
    const s = STY[red ? 'red' : 'none'];
    return (
      <g opacity={ease(f, start, 8)}>
        <rect x={PX(i)} y={y} width={cell} height={cell} rx={16} fill={s.bg} stroke={s.border} strokeWidth={s.bw} />
        <text x={PX(i) + cell / 2} y={y + cell / 2 + 2} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={s.weight} fontSize={50} fill={s.color}>{v}</text>
      </g>
    );
  };
  void gapIdx;
  return (
    <>
      <Stage>
        {range(15).map((i) => (
          <line key={i} x1={PX(i) + cell / 2} y1={topY + cell} x2={PX(i) + cell / 2} y2={botY} stroke={C.line} strokeWidth={5} opacity={ease(f, L(0, 0.55), 12)} />
        ))}
        {range(15).map((i) => <Cell key={`t${i}`} v={i} i={i} row={0} />)}
        {range(15).map((i) => <Cell key={`b${i}`} v={29 - i} i={i} row={1} />)}
      </Stage>
      <Eq x={140} y={530} tex="29 \text{ is odd, leaves } 2 \text{ by } 3 \text{ and } 4 \text{ by } 5" start={L(1, 0.3)} size={52} out={L(5)} />
      <Eq x={140} y={620} tex="\text{remainders add to } 1 \mid 2 \mid 4" start={L(2, 0.3)} size={56} color={C.violet} out={L(5)} />
      <Eq x={140} y={710} tex="15 + 2 \cdot 10 + 4 \cdot 6 = 59" start={L(3, 0.4)} size={60} color={C.primary} out={L(5)} />
      <Eq x={140} y={810} tex="\text{starter} = n \ \text{ or } \ n + 30" start={L(4, 0.3)} size={60} color={C.amber} out={L(5)} />
      <Eq x={140} y={600} tex="n + (29 - n) = 29 \Rightarrow \text{only one gets } +30" start={L(5, 0.2)} size={56} out={L(6)} />
      <Eq x={140} y={600} tex="15 \text{ pairs} \to 15 \text{ numbers that can't be built}" start={L(6, 0.2)} size={56} color={C.green} out={L(7)} />
      <Pill x={140} y={600} color={C.primary} style={{ ...fadeUp(f, L(7, 0.3)), fontSize: 50 }}>Table too tall to draw? Use pairs!</Pill>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const list: Ev[] = [];
  GAPS6.forEach((k) => list.push([k, 'red', 0]));
  const [cx25, cy25] = ctr(G6, 25);
  const [cx35, cy35] = ctr(G6, 35);
  const tk = ease(f, L(3, 0.4), 10);
  const Tick: React.FC<{ x: number; y: number }> = ({ x, y }) => (
    <g opacity={tk}>
      <circle cx={x + 30} cy={y - 30} r={18} fill={C.green} />
      <path d={`M ${x + 22} ${y - 30} L ${x + 28} ${y - 23} L ${x + 39} ${y - 37}`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
  return (
    <>
      <Table g={G6} list={list} heads={0} headTitle={false} />
      <CellRing g={G6} k={29} color={C.amber} start={L(0, 0.2)} />
      <CellRing g={G6} k={1} color={C.amber} start={L(1, 0.3)} />
      <CellRing g={G6} k={25} color={C.green} start={L(2, 0.5)} />
      <CellRing g={G6} k={35} color={C.green} start={L(2, 0.75)} />
      <Stage>
        <Tick x={cx25} y={cy25} />
        <Tick x={cx35} y={cy35} />
      </Stage>
      <Card x={800} y={160} w={1080} h={115} start={L(0, 0.05)} color={C.red} />
      <Letter x={825} y={184} ch="D" start={L(0, 0.1)} />
      <Eq x={920} y={186} tex="29 = \text{largest gap, not how many}" start={L(0, 0.2)} size={50} />
      <Card x={800} y={290} w={1080} h={115} start={L(1, 0.05)} color={C.red} />
      <Letter x={825} y={314} ch="A" start={L(1, 0.1)} />
      <Eq x={920} y={316} tex="15 - 1 = 14 \ (\text{forgot } 1)" start={L(1, 0.3)} size={50} />
      <Card x={800} y={420} w={1080} h={215} start={L(2, 0.05)} color={C.red} />
      <Letter x={825} y={446} ch="C" start={L(2, 0.1)} />
      <Eq x={920} y={448} tex="15 + 2 = 17 \ (\text{counted } 25 \text{ and } 35)" start={L(2, 0.3)} size={52} />
      <Eq x={920} y={540} tex="25 = 10 + 15 \ \checkmark \quad 35 = 20 + 15 \ \checkmark" start={L(3, 0.2)} size={52} color={C.green} />
      <Card x={800} y={650} w={1080} h={175} start={L(4, 0.05)} color={C.red} />
      <Letter x={825} y={680} ch="E" start={L(4, 0.1)} />
      <Eq x={920} y={664} tex="30 = \text{all of } 0\text{-}29" start={L(4, 0.25)} size={50} />
      <Eq x={920} y={744} tex="\text{only one per pair is a gap}" start={L(4, 0.6)} size={50} color={C.muted} />
    </>
  );
};

/** The variant's three blocks: 4, 6, 9 (tiles reuse the 6 / 10 / 15 palette). */
const V4: React.FC<{ x: number; y: number; n: number; color: string; start: number }> = ({ x, y, n, color, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 150, height: 150, borderRadius: 28, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 82, fontWeight: 900, boxShadow: '0 8px 24px rgba(30,40,80,0.14)', ...fadeUp(f, start) }}>{n}</div>
  );
};

const VariantScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={120} y={170} color={C.violet} style={fadeUp(f, at(scene, 0, 0.1))}>Your turn!</Pill>
      <div style={{ position: 'absolute', left: 120, top: 290, width: 1500, background: C.card, borderRadius: 32, padding: '36px 52px', fontSize: 52, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 0, 0.1)) }}>
        How many positive integers <Mark on={at(scene, 0, 0.5)}>cannot be written as</Mark>
        <div style={{ textAlign: 'center' }}><Tex tex="4a + 6b + 9c" size={72} />?</div>
        <div style={{ fontSize: 46, marginTop: 8, ...fadeUp(f, at(scene, 1, 0.1)) }}>Again a, b, c are nonnegative integers.</div>
      </div>
      <V4 x={120} y={680} n={4} color={C.blue} start={at(scene, 0, 0.6)} />
      <V4 x={310} y={680} n={6} color={BLOCK[6]} start={at(scene, 0, 0.7)} />
      <V4 x={500} y={680} n={9} color={C.amber} start={at(scene, 0, 0.8)} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={120} y={190} w={1000} size={48} weight={800} color={C.muted} style={fadeUp(f, 4)}>Make your table in rows of four!</Text>
      <div style={{ position: 'absolute', left: 120, top: 280, ...fadeUp(f, 8) }}><Tex tex="4a + 6b + 9c" size={96} /></div>
      <V4 x={120} y={470} n={4} color={C.blue} start={10} />
      <V4 x={310} y={470} n={6} color={BLOCK[6]} start={10} />
      <V4 x={500} y={470} n={9} color={C.amber} start={10} />
      <Countdown scene={scene} seconds={5} x={1450} y={480} tick={TICK} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const list: Ev[] = [
    [[4, 8, 12, 16], 'green', L(1, 0.2)],
    [9, 'start', L(1, 0.3)],
    [13, 'green', L(1, 0.4)],
    [6, 'start', L(1, 0.5)],
    [[10, 14], 'green', L(1, 0.6)],
    [15, 'start', L(1, 0.75)],
    [1, 'grey', L(2, 0.25)],
    [5, 'grey', L(2, 0.4)],
    [2, 'grey', L(2, 0.6)],
    [3, 'grey', L(2, 0.72)],
    [7, 'grey', L(2, 0.82)],
    [11, 'grey', L(2, 0.92)],
  ];
  const chips: (number | string)[] = [0, 6, 9, 12, 15, '…'];
  const rows: [string, number][] = [['9 \\to \\text{under } 1', 0.2], ['6 \\to \\text{under } 2', 0.45], ['15 \\to \\text{under } 3', 0.7], ['0 \\to \\text{under } 4', 0.05]];
  const done = L(3, 0.97);
  return (
    <>
      <Table g={G4} list={list} heads={0} />
      <div style={{ position: 'absolute', left: 800, top: 190, display: 'flex', gap: 20 }}>
        {chips.map((c, i) => (
          <div key={i} style={{ ...fadeUp(f, L(0, 0.1 + i * 0.13), 10), width: 130, height: 100, borderRadius: 22, background: C.card, border: `5px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900 }}>{c}</div>
        ))}
      </div>
      {rows.map(([tex, t], i) => <Eq key={i} x={800} y={340 + i * 82} tex={tex} start={L(1, t)} size={50} color={C.primary} />)}
      <Eq x={800} y={700} tex="\text{gaps: } 1, 5 \mid 2 \mid 3, 7, 11" start={L(2, 0.2)} size={52} color={C.muted} />
      <Eq x={1380} y={430} tex="2 + 1 + 3 = 6" start={L(3, 0.2)} size={68} color={C.green} />
      <Answer x={1620} y={650} value="6" start={done} chime={CHIME} />
      <Confetti x={1620} y={650} start={done} seed={9} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 2, 0));
  const steps: [string, string, number][] = [
    ['1', 'Sort the numbers into columns by remainder.', at(scene, 0, 0.1)],
    ['2', 'The first buildable number unlocks its column.', at(scene, 1, 0.1)],
    ['3', 'Count the gaps above it.', at(scene, 1, 0.62)],
  ];
  const list: Ev[] = [];
  range(36).forEach((i) => list.push([i + 1, isGap(i + 1) ? 'grey' : 'green', 0]));
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 170, width: 1640, height: 600, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * out }}>
        <div style={{ position: 'absolute', left: 60, top: 40, fontSize: 44, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        {steps.map(([n, t, s], i) => (
          <div key={n} style={{ position: 'absolute', left: 60, top: 140 + i * 150, width: 900, display: 'flex', gap: 24, alignItems: 'center', fontSize: 50, fontWeight: 900, lineHeight: 1.2, ...fadeUp(f, s) }}>
            <div style={{ flex: 'none', width: 70, height: 70, borderRadius: '50%', background: [C.violet, C.primary, C.amber][i], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
            <div>{t}</div>
          </div>
        ))}
        <svg viewBox="0 0 440 440" style={{ position: 'absolute', left: 1100, top: 80, width: 440, height: 440, opacity: ease(f, at(scene, 1, 0.3), 14) }}>
          {range(36).map((i) => {
            const k = i + 1;
            const s = STY[kindOf(list, 0, k).kind];
            const starters = [6, 10, 15, 20, 25, 35];
            const st = starters.includes(k) ? STY.start : s;
            return <rect key={k} x={(i % 6) * 72 + 4} y={Math.floor(i / 6) * 72 + 4} width={64} height={64} rx={12} fill={st.bg} stroke={st.border} strokeWidth={starters.includes(k) ? 6 : 3} />;
          })}
        </svg>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('6a + 10b + 15c', 'Which positive integers can NOT be made?', [[6, 120], [10, 310], [15, 500]]),
  'sol1-tens': SolTens,
  'sol1-grid': SolGrid,
  'sol1-fill': SolFill,
  'sol1-count': SolCount,
  'sol2-forced': SolForced,
  'sol2-starter': SolStarter,
  'sol2-pairs': SolPairs,
  traps: Traps,
  variant: VariantScene,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 6-wide table with the three blocks and a few "?" cells; no gap pattern, no count, no answer.
export const Thumb: React.FC = () => {
  const cell = 74;
  const qs = [9, 17, 22, 28, 31];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Guess', 'the Gaps']}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        {range(36).map((i) => {
          const k = i + 1;
          const q = qs.includes(k);
          return (
            <g key={k}>
              <rect x={(i % 6) * cell + 4} y={Math.floor(i / 6) * cell + 100} width={cell - 8} height={cell - 8} rx={12} fill={q ? C.violetSoft : C.card} stroke={q ? C.violet : C.line} strokeWidth={q ? 5 : 3} />
              <text x={(i % 6) * cell + cell / 2} y={Math.floor(i / 6) * cell + 100 + cell / 2} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={900} fontSize={q ? 44 : 34} fill={q ? C.violet : C.ink}>{q ? '?' : k}</text>
            </g>
          );
        })}
        {([6, 10, 15] as const).map((n, i) => (
          <g key={n}>
            <rect x={480} y={30 + i * 200} width={180} height={170} rx={28} fill={BLOCK[n]} />
            <text x={570} y={30 + i * 200 + 87} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={900} fontSize={100} fill="#fff">{n}</text>
          </g>
        ))}
      </svg>
    </ThumbFrame>
  );
};
