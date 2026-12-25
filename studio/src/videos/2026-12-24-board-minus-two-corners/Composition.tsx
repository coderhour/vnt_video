import { useCurrentFrame, staticFile } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, XMark } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-board-minus-two-corners';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const STAND = C.primary; // standing domino (green)
const LIE = C.violet; // lying domino (violet)
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const BLU = C.blue;
const EMPTY = '#f3f4f6';
const GRID = '#333333';

// ---------- numbers (same as verify.py): the two top-left / bottom-right corners are gone ----------
const CORNERS: Cell[] = [[1, 1], [3, 4]];
const TOPS: Cell[] = [[1, 1], [1, 4]];

type Cell = [number, number]; // (row, column), row 1 on top
type Dm = { a: Cell; b: Cell; t: number; out?: number; red?: boolean; arrow?: boolean };
type Glow = { cells: Cell[]; t: number; out?: number; color?: string; fill?: boolean };
type Box = { r1: number; c1: number; r2: number; c2: number; t: number; out?: number; color?: string };
type Gone = { cell: Cell; t?: number };

const pulseAt = (f: number, t: number, d = 22) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));
const step = (f: number, times: number[]) => times.filter((t) => f >= t).length;
const same = (p: Cell, q: Cell) => p[0] === q[0] && p[1] === q[1];

const G: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <g opacity={o}>{children}</g>;
};
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, t, 12);
  const o = p * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - p) * 16}px)`, pointerEvents: 'none' }}>{children}</div>;
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string }> = ({ x, y, tex, size = 64, color = C.ink }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1 }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const Lbl: React.FC<{ p: [number, number]; text: string; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; stroke?: boolean }> = ({ p, text, color = C.ink, size = 48, anchor = 'middle', stroke = true }) => (
  <text x={p[0]} y={p[1]} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={stroke ? C.bg : 'none'} strokeWidth={stroke ? 8 : 0} strokeLinejoin="round">
    {text}
  </text>
);
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; w?: number; children: React.ReactNode }> = ({ x, y, t, out, color = OK, size = 54, w = 900, children }) => (
  <H t={t} out={out}>
    <Text x={x} y={y} w={w} size={size} weight={900} color={color}>{children}</Text>
  </H>
);

// ---------- the board ----------
/** 3 rows x 4 columns. `missing` cells fall off at t (or are gone from the start). Dominoes: lying = violet, standing = green. */
const Board: React.FC<{
  x: number;
  y: number;
  cell: number;
  missing?: Gone[];
  doms?: Dm[];
  glows?: Glow[];
  boxes?: Box[];
  nums?: { cell: Cell; text: string; t: number; out?: number }[];
  rot?: number;
  cut?: number; // opacity of a dashed vertical cut between columns 2 and 3
  o?: number;
}> = ({ x, y, cell, missing = CORNERS.map((c): Gone => ({ cell: c })), doms = [], glows = [], boxes = [], nums = [], rot = 0, cut = 0, o = 1 }) => {
  const f = useCurrentFrame();
  const px = (c: number) => x + (c - 1) * cell;
  const py = (r: number) => y + (r - 1) * cell;
  const cen = (p: Cell): [number, number] => [px(p[1]) + cell / 2, py(p[0]) + cell / 2];
  const fade = (t: number, out?: number) => ease(f, t, 10) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  const cells: Cell[] = [];
  for (let r = 1; r <= 3; r++) for (let c = 1; c <= 4; c++) cells.push([r, c]);
  return (
    <g opacity={o} transform={`rotate(${rot} ${x + 2 * cell} ${y + 1.5 * cell})`}>
      {cells.map((p) => {
        const m = missing.find((g) => same(g.cell, p));
        const gone = m !== undefined && (m.t === undefined || f >= m.t);
        const fall = m && m.t !== undefined ? Math.min(1, Math.max(0, (f - m.t) / 18)) : 0;
        const [cx, cy] = cen(p);
        return (
          <g key={`${p[0]}${p[1]}`}>
            {gone && (
              <g opacity={m!.t === undefined ? 1 : ease(f, m!.t + 8, 8)}>
                <rect x={px(p[1]) + 4} y={py(p[0]) + 4} width={cell - 8} height={cell - 8} rx={cell * 0.08} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray={`${cell / 8} ${cell / 12}`} />
                <XMark at={[cx, cy]} size={cell * 0.3} opacity={1} />
              </g>
            )}
            {(!gone || fall > 0) && (
              <g opacity={1 - fall} transform={`translate(0 ${fall * cell * 0.5})`}>
                <rect x={px(p[1])} y={py(p[0])} width={cell} height={cell} fill={EMPTY} stroke={GRID} strokeWidth={Math.max(2, cell / 40)} />
              </g>
            )}
          </g>
        );
      })}
      {glows.map((g, i) => {
        const a = fade(g.t, g.out) * (0.6 + 0.4 * Math.sin(f / 5));
        return a <= 0 ? null : (
          <g key={i} opacity={a}>
            {g.cells.map((p) => (
              <rect key={`${p[0]}${p[1]}`} x={px(p[1]) + 3} y={py(p[0]) + 3} width={cell - 6} height={cell - 6} rx={cell * 0.07} fill={g.fill ? 'rgba(12,194,129,0.25)' : 'none'} stroke={g.color ?? AMB} strokeWidth={g.fill ? 3 : 8} />
            ))}
          </g>
        );
      })}
      {boxes.map((b, i) => {
        const a = fade(b.t, b.out);
        return a <= 0 ? null : <rect key={i} opacity={a} x={px(b.c1) + 4} y={py(b.r1) + 4} width={(b.c2 - b.c1 + 1) * cell - 8} height={(b.r2 - b.r1 + 1) * cell - 8} rx={cell * 0.08} fill="rgba(60,131,246,0.10)" stroke={b.color ?? BLU} strokeWidth={6} strokeDasharray="22 14" />;
      })}
      {cut > 0 && <line x1={px(3)} y1={py(1) - 18} x2={px(3)} y2={py(3) + cell + 18} stroke={C.ink} strokeWidth={7} strokeDasharray="18 12" opacity={cut} />}
      {doms.map((d, i) => {
        const a = fade(d.t, d.out);
        if (a <= 0) return null;
        const horiz = d.a[0] === d.b[0];
        const x0 = Math.min(px(d.a[1]), px(d.b[1]));
        const y0 = Math.min(py(d.a[0]), py(d.b[0]));
        const w = horiz ? 2 * cell : cell;
        const h = horiz ? cell : 2 * cell;
        const col = d.red ? RED : horiz ? LIE : STAND;
        const [ax, ay] = cen(d.a);
        const [bx, by] = cen(d.b);
        const L = cell * 0.2;
        const dx = Math.sign(bx - ax);
        const dy = Math.sign(by - ay);
        const mx = (ax + bx) / 2 - dx * L * 0.3;
        const my = (ay + by) / 2 - dy * L * 0.3;
        return (
          <g key={i} opacity={a} transform={`translate(0 ${(1 - a) * -10})`}>
            <rect x={x0 + 7} y={y0 + 7} width={w - 14} height={h - 14} rx={cell * 0.14} fill={col} fillOpacity={0.9} />
            <rect x={x0 + 14} y={y0 + 14} width={w - 28} height={h - 28} rx={cell * 0.1} fill="none" stroke="#fff" strokeWidth={Math.max(2, cell / 40)} />
            {d.arrow && (
              <path d={`M ${mx - dx * L} ${my - dy * L} L ${mx + dx * L} ${my + dy * L} M ${mx + dx * L - (dx ? dx * L * 0.7 : L * 0.7)} ${my + dy * L - (dy ? dy * L * 0.7 : L * 0.7)} L ${mx + dx * L} ${my + dy * L} L ${mx + dx * L + (dx ? -dx * L * 0.7 : L * 0.7)} ${my + dy * L + (dy ? -dy * L * 0.7 : L * 0.7)}`} fill="none" stroke={AMB} strokeWidth={Math.max(5, cell / 22)} strokeLinecap="round" strokeLinejoin="round" />
            )}
          </g>
        );
      })}
      {nums.map((n, i) => {
        const a = fade(n.t, n.out);
        const [cx, cy] = cen(n.cell);
        return a <= 0 ? null : (
          <g key={i} opacity={a}>
            <circle cx={cx} cy={cy} r={cell * 0.28} fill={C.ink} />
            <Lbl p={[cx, cy + 2]} text={n.text} color="#fff" size={cell * 0.36} stroke={false} />
          </g>
        );
      })}
    </g>
  );
};

/** A loose domino (not on a board), lying or standing. */
const Loose: React.FC<{ x: number; y: number; cell: number; stand?: boolean; o?: number }> = ({ x, y, cell, stand, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <rect x={x + 7} y={y + 7} width={(stand ? cell : 2 * cell) - 14} height={(stand ? 2 * cell : cell) - 14} rx={cell * 0.14} fill={stand ? STAND : LIE} fillOpacity={0.9} />
      <rect x={x + 14} y={y + 14} width={(stand ? cell : 2 * cell) - 28} height={(stand ? 2 * cell : cell) - 28} rx={cell * 0.1} fill="none" stroke="#fff" strokeWidth={4} />
    </g>
  );

// main board: cell 150 -> 600 x 450 at (150, 170)
const BX = 150;
const BY = 170;
const CELL = 150;
const Main: React.FC<Omit<React.ComponentProps<typeof Board>, 'x' | 'y' | 'cell'>> = (p) => <Board x={BX} y={BY} cell={CELL} {...p} />;

const CH = ['3', '4', '5', '6', '11'];
type CState = 'right' | 'wrong' | undefined;
const Chips: React.FC<{ x: number; y: number; start?: (i: number) => number; pulse?: (i: number) => number; state?: (i: number) => CState; size?: number }> = ({ x, y, start, pulse, state, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CH.map((v, i) => {
        const st = state?.(i);
        const on = pulse ? pulseAt(f, pulse(i), 26) : 0;
        const bg = st === 'right' ? OK : C.card;
        const col = st === 'right' ? '#fff' : st === 'wrong' ? RED : C.ink;
        const ring = st === 'wrong' ? `0 0 0 5px ${RED}` : on > 0.05 ? `0 0 0 ${6 * on}px ${LIE}` : '0 4px 14px rgba(30,40,80,0.07)';
        return (
          <div key={v} style={{ ...(start ? fadeUp(f, start(i), 10) : {}), background: bg, borderRadius: 18, padding: '8px 24px', display: 'flex', alignItems: 'center', boxShadow: ring, color: col, fontSize: size, fontWeight: 900, transform: `scale(${1 + 0.06 * on})` }}>
            <span style={{ color: st === 'right' ? '#fff' : C.muted, fontSize: 36, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const ALL: Cell[] = [[1, 2], [1, 3], [1, 4], [2, 1], [2, 2], [2, 3], [2, 4], [3, 1], [3, 2], [3, 3]];
const dm = (a: Cell, b: Cell, t: number, out?: number, arrow?: boolean): Dm => ({ a, b, t, out, arrow });

// =============================== scenes ===============================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const snip = (t: number, cx: number, cy: number) => (
    <G t={t - 8} out={t + 14}>
      <Lbl p={[cx, cy]} text="✂" size={90} color={C.ink} stroke={false} />
    </G>
  );
  return (
    <>
      <Stage>
        <Main missing={[{ cell: [1, 1], t: s(0, 0.4) }, { cell: [3, 4], t: s(0, 0.62) }]} />
        {snip(s(0, 0.4), BX + 20, BY + 20)}
        {snip(s(0, 0.62), BX + 4 * CELL - 20, BY + 3 * CELL - 20)}
        <G t={s(0, 0.7)}>
          <Lbl p={[1300, 330]} text="?" color={AMB} size={190} stroke={false} />
        </G>
        <Loose x={1000} y={540} cell={150} o={ease(f, s(0, 0.75), 12)} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Main glows={[{ cells: CORNERS, t: s(1, 0.5), out: s(2, 0), color: RED }]} />
        <Loose x={900} y={730} cell={70} o={ease(f, s(2, 0.45), 12)} />
      </Stage>
      <div style={{ position: 'absolute', left: 900, top: 170, width: 900, background: C.card, borderRadius: 28, padding: '28px 40px', fontSize: 52, fontWeight: 800, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        Two corner squares are removed from a{' '}
        <Mark on={s(1, 0.4)}>
          <Tex tex="3 \times 4" size={56} />
        </Mark>{' '}
        board.
      </div>
      <div style={{ position: 'absolute', left: 900, top: 400, width: 900, background: C.card, borderRadius: 28, padding: '28px 40px', fontSize: 52, fontWeight: 800, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 8) }}>
        Cover the rest with{' '}
        <Mark on={s(2, 0.3)}>
          <Tex tex="1 \times 2" size={56} />
        </Mark>{' '}
        dominoes, no gaps or overlaps.
        <div style={{ fontSize: 46, fontWeight: 700, color: C.muted, marginTop: 8 }}>How many ways?</div>
      </div>
      <Chips x={150} y={690} start={(i) => 8 + 2 * i} pulse={(i) => s(3, 0.06 + 0.17 * i)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Main glows={[{ cells: ALL, t: s(0, 0.5), out: s(1, 0), color: STAND, fill: true }]} />
        <Loose x={900} y={250} cell={150} o={ease(f, s(1, 0.3), 12)} />
        <Loose x={1330} y={190} cell={150} stand o={ease(f, s(1, 0.68), 12)} />
      </Stage>
      <H t={s(1, 0.4)}>
        <Text x={900} y={430} w={400} size={48} weight={800} color={C.muted}>side by side</Text>
      </H>
      <H t={s(1, 0.76)}>
        <Text x={1330} y={540} w={540} size={44} weight={800} color={C.muted}>one above the other</Text>
      </H>
    </>
  );
};

const PauseBoard: React.FC<{ scene: import('../../lib/Explainer').Scene; tex: string; chips?: boolean; missing?: Gone[] }> = ({ scene, tex, chips = true, missing }) => (
  <>
    <Stage>
      <Main missing={missing} />
    </Stage>
    <Tx x={150} y={640} tex={tex} size={60} />
    <Countdown scene={scene} seconds={5} x={1440} y={520} tick={TICK} />
    {chips && <Chips x={150} y={730} />}
  </>
);
const Pause1: SceneComponent = ({ scene }) => <PauseBoard scene={scene} tex={'\\text{Ways to cover it?}'} />;
const Pause2: SceneComponent = ({ scene }) => <PauseBoard scene={scene} tex={'\\text{Ways to cover it?}'} chips={false} missing={TOPS.map((c) => ({ cell: c }))} />;

// ---------- Solution 1 ----------
const Sol1Start: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const arrow = (to: Cell, t: number) => {
    const [x0, y0] = [BX + 0.5 * CELL, BY + 1.5 * CELL];
    const [x1, y1] = [BX + (to[1] - 0.5) * CELL, BY + (to[0] - 0.5) * CELL];
    const dx = x1 - x0;
    const dy = y1 - y0;
    const n = Math.hypot(dx, dy);
    const ux = dx / n;
    const uy = dy / n;
    const ax = x0 + ux * 50;
    const ay = y0 + uy * 50;
    const bx = x1 - ux * 50;
    const by = y1 - uy * 50;
    return (
      <G t={t}>
        <path d={`M ${ax} ${ay} L ${bx} ${by} M ${bx - ux * 28 - uy * 20} ${by - uy * 28 + ux * 20} L ${bx} ${by} L ${bx - ux * 28 + uy * 20} ${by - uy * 28 - ux * 20}`} stroke={AMB} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </G>
    );
  };
  return (
    <>
      <Stage>
        <Main glows={[{ cells: [[2, 1]], t: s(0, 0.45) }]} />
        {arrow([3, 1], s(0, 0.7))}
        {arrow([2, 2], s(0, 0.8))}
        <G t={s(1, 0.15)}>
          <Board x={900} y={260} cell={90} doms={[dm([2, 1], [3, 1], s(1, 0.15))]} />
          <Lbl p={[1080, 590]} text="down" color={STAND} size={56} stroke={false} />
        </G>
        <G t={s(1, 0.4)}>
          <Board x={1330} y={260} cell={90} doms={[dm([2, 1], [2, 2], s(1, 0.4))]} />
          <Lbl p={[1510, 590]} text="right" color={LIE} size={56} stroke={false} />
        </G>
      </Stage>
      <H t={s(1, 0.75)}>
        <Text x={900} y={680} w={900} size={56} weight={900} color={OK}>2 cases</Text>
      </H>
    </>
  );
};

const Sol1Down: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const doms: Dm[] = [
    dm([2, 1], [3, 1], s(0, 0.1)),
    dm([3, 2], [3, 3], s(1, 0.2), s(3, 0)),
    dm([3, 2], [2, 2], s(3, 0.35), undefined, true),
    dm([3, 3], [2, 3], s(3, 0.7), undefined, true),
    dm([2, 4], [1, 4], s(4, 0.2)),
    dm([1, 2], [1, 3], s(4, 0.6)),
  ];
  const mini: [Cell, Cell][][] = [
    [[[1, 2], [2, 2]], [[1, 3], [2, 3]], [[1, 4], [2, 4]]],
    [[[1, 2], [1, 3]], [[2, 2], [2, 3]], [[1, 4], [2, 4]]],
    [[[1, 2], [2, 2]], [[1, 3], [1, 4]], [[2, 3], [2, 4]]],
  ];
  const M = 90;
  return (
    <>
      <Stage>
        <Main
          doms={doms}
          glows={[{ cells: [[3, 2], [3, 3]], t: s(0, 0.6), out: s(1, 0.2) }]}
          boxes={[{ r1: 1, c1: 2, r2: 2, c2: 4, t: s(1, 0.55), out: s(3, 0) }]}
        />
        {mini.map((m, i) => (
          <G key={i} t={s(2, 0.25 + 0.12 * i)} out={s(3, 0)}>
            <g transform={`translate(${900 + i * 320} 190)`}>
              <rect x={0} y={0} width={3 * M} height={2 * M} fill={EMPTY} stroke={GRID} strokeWidth={3} />
              {Array.from({ length: 2 }).map((_, k) => (
                <line key={k} x1={(k + 1) * M} y1={0} x2={(k + 1) * M} y2={2 * M} stroke={GRID} strokeWidth={2} />
              ))}
              <line x1={0} y1={M} x2={3 * M} y2={M} stroke={GRID} strokeWidth={2} />
              {m.map(([a, b], j) => {
                const horiz = a[0] === b[0];
                const x0 = Math.min(a[1], b[1]) - 2;
                const y0 = Math.min(a[0], b[0]) - 1;
                return <rect key={j} x={x0 * M + 5} y={y0 * M + 5} width={(horiz ? 2 : 1) * M - 10} height={(horiz ? 1 : 2) * M - 10} rx={10} fill={horiz ? LIE : STAND} fillOpacity={0.9} />;
              })}
            </g>
          </G>
        ))}
      </Stage>
      <Tag x={900} y={430} t={s(2, 0.88)} out={s(3, 0)}>3 ways</Tag>
      <Tag x={900} y={430} t={s(4, 0.9)} out={s(5, 0)}>1 way</Tag>
      <H t={s(5, 0.15)}>
        <div style={{ position: 'absolute', left: 900, top: 330, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          <Tex tex="3 + 1 =" size={96} />
          <div style={{ opacity: ease(f, s(5, 0.6), 10) }}>
            <Tex tex="4" size={96} color={OK} />
          </div>
        </div>
      </H>
      <H t={s(5, 0.15)}>
        <Text x={900} y={480} w={800} size={46} color={C.muted}>ways for case one</Text>
      </H>
    </>
  );
};

const Sol1Right: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const doms: Dm[] = [
    dm([2, 1], [2, 2], s(0, 0.25)),
    dm([3, 1], [3, 2], s(0, 0.7), undefined, true),
    dm([3, 3], [2, 3], s(1, 0.2), undefined, true),
    dm([2, 4], [1, 4], s(1, 0.65), undefined, true),
    dm([1, 2], [1, 3], s(2, 0.3), undefined, true),
  ];
  const reveal = s(4, 0.97);
  const r = ease(f, reveal, 12);
  return (
    <>
      <Stage>
        <Main doms={doms} />
      </Stage>
      <Tag x={900} y={200} t={s(2, 0.75)} color={AMB}>1 way: every step forced</Tag>
      <H t={s(3, 0.3)}>
        <div style={{ position: 'absolute', left: 900, top: 380, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          <Tex tex="4 + 1" size={96} />
          <div style={{ opacity: ease(f, s(4, 0.1), 10) }}>
            <Tex tex="= 5" size={96} color={OK} />
          </div>
        </div>
      </H>
      <Answer x={1640} y={620} value="C" start={reveal} chime={CHIME} />
      <Chips x={150} y={730} state={(i) => (i === 2 && r > 0.5 ? 'right' : undefined)} />
    </>
  );
};

// ---------- Solution 2 ----------
// the two ways to tile a 2x2 block: two lying, two standing
const Block22 = ({ x, y, t, out }: { x: number; y: number; t: number; out: number }) => {
  const M = 70;
  const ways: [number, number, number, number][][] = [
    [[0, 0, 2, 1], [0, 1, 2, 1]],
    [[0, 0, 1, 2], [1, 0, 1, 2]],
  ];
  return (
    <>
      {ways.map((w, i) => (
        <G key={i} t={t + 4 * i} out={out}>
          <g transform={`translate(${x + i * 200} ${y})`}>
            <rect x={0} y={0} width={2 * M} height={2 * M} fill={EMPTY} stroke={GRID} strokeWidth={3} />
            <line x1={M} y1={0} x2={M} y2={2 * M} stroke={GRID} strokeWidth={2} />
            <line x1={0} y1={M} x2={2 * M} y2={M} stroke={GRID} strokeWidth={2} />
            {w.map(([cx, cy, ww, hh], j) => (
              <rect key={j} x={cx * M + 5} y={cy * M + 5} width={ww * M - 10} height={hh * M - 10} rx={10} fill={ww === 2 ? LIE : STAND} fillOpacity={0.9} />
            ))}
          </g>
        </G>
      ))}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const LEFT: Cell[] = [[1, 2], [2, 1], [2, 2], [3, 1], [3, 2]];
  const nums = LEFT.map((cell, i) => ({ cell, text: String(i + 1), t: s(1, 0.08 + 0.1 * i), out: s(2, 0) }));
  const slots: Glow[] = [1, 2, 3].map((r, i) => ({ cells: [[r, 2], [r, 3]] as Cell[], t: s(3, 0.3 + 0.2 * i), out: s(4, 0) }));
  // line 4 picture: top row crossing, left 2x2 block flips, right forced
  const flip = f < s(4, 0.5);
  const l4: Dm[] = [
    dm([1, 2], [1, 3], s(4, 0.1)),
    ...(flip
      ? [dm([2, 1], [2, 2], s(4, 0.25), s(4, 0.5)), dm([3, 1], [3, 2], s(4, 0.25), s(4, 0.5))]
      : [dm([2, 1], [3, 1], s(4, 0.5)), dm([2, 2], [3, 2], s(4, 0.5))]),
    dm([3, 3], [2, 3], s(4, 0.7)),
    dm([2, 4], [1, 4], s(4, 0.82)),
  ];
  const turn = ease(f, s(5, 0.15), 24);
  const l6: Dm[] = [dm([2, 2], [2, 3], s(6, 0.2))];
  const l7: Dm[] = [
    dm([1, 2], [1, 3], s(7, 0.15)),
    dm([2, 2], [2, 3], s(7, 0.3)),
    dm([3, 2], [3, 3], s(7, 0.45)),
    dm([2, 1], [3, 1], s(7, 0.65)),
    dm([1, 4], [2, 4], s(7, 0.8)),
  ];
  let doms: Dm[] = [];
  if (f >= s(4, 0) && f < s(6, 0)) doms = l4;
  else if (f >= s(6, 0) && f < s(7, 0)) doms = l6;
  else if (f >= s(7, 0)) doms = l7;
  const cutO = ease(f, s(0, 0.4), 12);
  return (
    <>
      <Stage>
        <Main
          cut={cutO}
          doms={doms}
          nums={nums}
          glows={[...slots, { cells: [[1, 2]], t: s(6, 0.5), out: s(7, 0), color: RED }]}
          rot={f >= s(5, 0) && f < s(6, 0) ? 180 * turn : 0}
        />
        <Block22 x={900} y={540} t={s(4, 0.55)} out={s(5, 0)} />
        <G t={s(6, 0.5)} out={s(7, 0)}>
          <Lbl p={[BX + 1.5 * CELL, BY + 0.5 * CELL]} text="stuck" color={RED} size={44} />
        </G>
      </Stage>
      <Tag x={900} y={170} t={s(2, 0.4)} out={s(4, 0)} color={AMB}>5 is odd</Tag>
      <Tag x={900} y={170} t={s(4, 0.88)}>top row crosses: 2</Tag>
      <Tag x={900} y={260} t={s(5, 0.85)}>bottom row crosses: 2</Tag>
      <Tag x={900} y={350} t={s(6, 0.55)} color={RED}>middle row crosses: stuck</Tag>
      <Tag x={900} y={440} t={s(7, 0.88)}>all three cross: 1</Tag>
      <H t={s(8, 0.1)}>
        <div style={{ position: 'absolute', left: 900, top: 580, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          <Tex tex="2 + 2 + 1 =" size={88} />
          <div style={{ opacity: ease(f, s(8, 0.45), 10) }}>
            <Tex tex="5" size={88} color={OK} />
          </div>
        </div>
      </H>
      <Tag x={900} y={700} t={s(8, 0.75)} size={50}>matches Solution 1!</Tag>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const cur = f < s(1, 0) ? 1 : f < s(2, 0) ? 0 : f < s(3, 0) ? 3 : 4;
  const st = (i: number): CState => (i === 2 ? 'right' : i === cur ? 'wrong' : undefined);
  const CASE1: Dm[] = [dm([2, 1], [3, 1], 0)];
  return (
    <>
      <Chips x={150} y={150} state={st} />
      <div style={{ position: 'absolute', left: 150, top: 270, width: 1620, height: 520, background: C.card, borderRadius: 30, borderLeft: `16px solid ${RED}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 6) }} />
      <Stage>
        <G t={s(0, 0.1)} out={s(1, 0)}>
          <Board x={210} y={330} cell={110} doms={CASE1} />
        </G>
        <G t={s(1, 0.1)} out={s(2, 0)}>
          <Board x={210} y={330} cell={110} doms={[dm([2, 1], [3, 1], 0), dm([3, 2], [3, 3], 0)]} boxes={[{ r1: 1, c1: 2, r2: 2, c2: 4, t: 0 }]} />
        </G>
        <G t={s(2, 0.1)} out={s(3, 0)}>
          <Board x={210} y={330} cell={90} doms={[dm([2, 1], [3, 1], 0)]} />
          <Board x={640} y={330} cell={90} doms={[dm([2, 1], [2, 2], 0)]} />
        </G>
        <G t={s(3, 0.1)}>
          <Board x={210} y={330} cell={110} missing={[]} />
        </G>
      </Stage>
      <H t={s(0, 0.45)} out={s(1, 0)}>
        <Tx x={760} y={360} tex={'\\text{case one: } 3 + 1 = 4'} size={64} />
        <Text x={760} y={470} w={950} size={52} weight={900} color={RED}>case two (forced) left out</Text>
      </H>
      <H t={s(1, 0.45)} out={s(2, 0)}>
        <Tx x={760} y={360} tex={'2 \\times 3 \\text{ block: } 3'} size={64} />
        <Text x={760} y={470} w={950} size={52} weight={900} color={RED}>stopped too early</Text>
      </H>
      <H t={s(2, 0.45)} out={s(3, 0)}>
        <Tx x={1100} y={360} tex={'3 + 3 = 6'} size={72} color={RED} />
        <Text x={1100} y={480} w={680} size={50} weight={900} color={RED}>case two is only 1 way</Text>
      </H>
      <H t={s(3, 0.45)}>
        <Tx x={760} y={360} tex={'\\text{no corners missing: } 11'} size={64} />
        <Text x={760} y={470} w={950} size={52} weight={900} color={RED}>that is the whole board</Text>
      </H>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Main missing={[{ cell: [1, 1], t: s(0, 0.55) }, { cell: [1, 4], t: s(0, 0.75) }]} />
        <G t={s(1, 0.3)}>
          <Lbl p={[1300, 560]} text="?" color={AMB} size={190} stroke={false} />
        </G>
      </Stage>
      <div style={{ position: 'absolute', left: 900, top: 170, width: 900, background: C.card, borderRadius: 28, padding: '28px 40px', fontSize: 52, fontWeight: 800, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        Remove both{' '}
        <Mark on={s(0, 0.5)}>top</Mark>{' '}
        corners instead.
      </div>
    </>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const TOPM = TOPS.map((c) => ({ cell: c }));
  const doms: Dm[] = [
    dm([2, 1], [2, 2], s(0, 0.55)),
    dm([3, 1], [3, 2], s(1, 0.2), s(2, 0)),
    dm([1, 2], [1, 3], s(1, 0.5), s(2, 0)),
    dm([2, 1], [3, 1], s(2, 0.3)),
    dm([2, 4], [3, 4], s(3, 0.1), s(4, 0)),
    dm([2, 4], [2, 3], s(4, 0.15)),
    dm([3, 4], [3, 3], s(4, 0.4)),
    dm([1, 3], [1, 2], s(4, 0.6)),
    dm([2, 2], [3, 2], s(4, 0.8)),
  ];
  // the (2,1)-(2,2) domino of the "right" case ends when line 2 starts
  doms[0].out = s(2, 0);
  const thumbs: Dm[][] = [
    [dm([1, 2], [1, 3], 0), dm([2, 2], [2, 3], 0), dm([3, 2], [3, 3], 0)],
    [dm([1, 2], [2, 2], 0), dm([1, 3], [2, 3], 0), dm([3, 2], [3, 3], 0)],
    [dm([1, 2], [1, 3], 0), dm([2, 2], [3, 2], 0), dm([2, 3], [3, 3], 0)],
  ];
  const M = 56;
  const reveal = s(6, 0.97);
  return (
    <>
      <Stage>
        <Main
          missing={TOPM}
          doms={doms}
          glows={[{ cells: [[2, 1]], t: s(0, 0.1), out: s(0, 0.55) }, { cells: [[2, 4]], t: s(2, 0.65), out: s(3, 0) }]}
          boxes={[
            { r1: 2, c1: 3, r2: 3, c2: 4, t: s(1, 0.7), out: s(2, 0) },
            { r1: 1, c1: 2, r2: 3, c2: 3, t: s(3, 0.35), out: s(4, 0) },
          ]}
        />
        <Block22 x={900} y={260} t={s(1, 0.6)} out={s(2, 0)} />
        {thumbs.map((m, i) => (
          <G key={i} t={s(3, 0.5 + 0.12 * i)} out={s(4, 0)}>
            <g transform={`translate(${900 + i * 240} 440)`}>
              <rect x={0} y={0} width={2 * M} height={3 * M} fill={EMPTY} stroke={GRID} strokeWidth={3} />
              <line x1={M} y1={0} x2={M} y2={3 * M} stroke={GRID} strokeWidth={2} />
              <line x1={0} y1={M} x2={2 * M} y2={M} stroke={GRID} strokeWidth={2} />
              <line x1={0} y1={2 * M} x2={2 * M} y2={2 * M} stroke={GRID} strokeWidth={2} />
              {m.map(({ a, b }, j) => {
                const horiz = a[0] === b[0];
                const x0 = Math.min(a[1], b[1]) - 2;
                const y0 = Math.min(a[0], b[0]) - 1;
                return <rect key={j} x={x0 * M + 5} y={y0 * M + 5} width={(horiz ? 2 : 1) * M - 10} height={(horiz ? 1 : 2) * M - 10} rx={10} fill={horiz ? LIE : STAND} fillOpacity={0.9} />;
              })}
            </g>
          </G>
        ))}
      </Stage>
      <Tag x={900} y={170} t={s(1, 0.9)} size={50}>right: 2 ways</Tag>
      <Tag x={900} y={250} t={s(3, 0.9)} size={50}>down, down: 3 ways</Tag>
      <Tag x={900} y={330} t={s(4, 0.92)} size={50}>down, left: 1 way</Tag>
      <H t={s(5, 0.15)}>
        <div style={{ position: 'absolute', left: 900, top: 640, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          <Tex tex="2 + 3 + 1" size={88} />
          <div style={{ opacity: ease(f, s(6, 0.1), 10) }}>
            <Tex tex="= 6" size={88} color={OK} />
          </div>
        </div>
      </H>
      <Answer x={1640} y={500} value="6" start={reveal} chime={CHIME} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const arrow = (to: Cell, t: number) => {
    const x0 = BX + 0.5 * CELL;
    const y0 = BY + 1.5 * CELL;
    const x1 = BX + (to[1] - 0.5) * CELL;
    const y1 = BY + (to[0] - 0.5) * CELL;
    const n = Math.hypot(x1 - x0, y1 - y0);
    const ux = (x1 - x0) / n;
    const uy = (y1 - y0) / n;
    const bx = x1 - ux * 50;
    const by = y1 - uy * 50;
    return (
      <G t={t}>
        <path d={`M ${x0 + ux * 50} ${y0 + uy * 50} L ${bx} ${by} M ${bx - ux * 28 - uy * 20} ${by - uy * 28 + ux * 20} L ${bx} ${by} L ${bx - ux * 28 + uy * 20} ${by - uy * 28 - ux * 20}`} stroke={AMB} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </G>
    );
  };
  const rows = [
    { y: 190, text: 'Find the square with the fewest choices.', color: AMB },
    { y: 380, text: 'Follow what it forces, then add up the cases.', color: STAND },
  ];
  return (
    <>
      <Stage>
        <Main glows={[{ cells: [[2, 1]], t: s(0, 0.3) }]} />
        {arrow([3, 1], s(0, 0.5))}
        {arrow([2, 2], s(0, 0.6))}
      </Stage>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 900, top: r.y, width: 900, height: 150, background: C.card, borderRadius: 28, borderLeft: `14px solid ${r.color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', padding: '0 36px', fontSize: 46, fontWeight: 900, lineHeight: 1.2, color: C.ink, ...fadeUp(f, s(0, 0.2 + 0.4 * i)) }}>
          {r.text}
        </div>
      ))}
      <SignOff start={at(scene, 1, 0.1)} text="Mind the corners!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-start': Sol1Start,
  'sol1-down': Sol1Down,
  'sol1-right': Sol1Right,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 3x4 board with its two dashed missing corners and one loose domino. No placed domino, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 Practice"
    lines={['Can You', <span key="b" style={{ color: RED }}>Cover It?</span>]}
  >
    <svg viewBox="0 0 680 420" style={{ width: '100%', height: '100%' }}>
      <Board x={10} y={60} cell={100} />
      <Loose x={460} y={160} cell={100} />
    </svg>
  </ThumbFrame>
);
