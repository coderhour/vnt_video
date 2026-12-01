import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-missing-square-l-tiles';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- data ----------
type Cell = [number, number]; // (row, column), 1-indexed, row 1 at the top
const CORNER = ['.AABB', 'CCADB', 'CEEDD', 'FEGGH', 'FFGHH'];
const EDGE = ['AA.BB', 'CADDB', 'CCDEE', 'FGGHE', 'FFGHH'];
const CENTER = ['AABCC', 'ABBDC', 'HH.DD', 'GHFEE', 'GGFFE'];

const PASTEL = ['#f6b8d0', '#fbc9a0', '#f7e08a', '#a8dfd8', '#a9d3f5', '#c6b8f5', '#e3b4ee', '#d9cbb0'];
// pinwheel: one hue per 2x3 rectangle, light + dark shade for its two L-tiles
const HUES: Record<string, string> = {
  A: '#b9dcf8', B: '#6fb1ea', // top-left, blue
  C: '#fcd6a6', D: '#f2a24d', // top-right, orange
  E: '#d6cbf9', F: '#a58df0', // bottom-right, violet
  G: '#b2e3da', H: '#5fc4b3', // bottom-left, teal
};
const RECTS: { r0: number; c0: number; r1: number; c1: number; hue: string; dark: string }[] = [
  { r0: 1, c0: 1, r1: 2, c1: 3, hue: '#b9dcf8', dark: '#6fb1ea' },
  { r0: 1, c0: 4, r1: 3, c1: 5, hue: '#fcd6a6', dark: '#f2a24d' },
  { r0: 4, c0: 3, r1: 5, c1: 5, hue: '#d6cbf9', dark: '#a58df0' },
  { r0: 3, c0: 1, r1: 5, c1: 2, hue: '#b2e3da', dark: '#5fc4b3' },
];

const GOLD = '#f5b301';
const SLATE = '#2b2f36';
const DARK = '#5b6b7f';
const LIGHT = '#e8edf2';
const STARS: Cell[] = [1, 3, 5].flatMap((r) => [1, 3, 5].map((c) => [r, c] as Cell));
const isStar = ([r, c]: Cell) => r % 2 === 1 && c % 2 === 1;
const NONSTARS: Cell[] = range(25).map((i) => [Math.floor(i / 5) + 1, (i % 5) + 1] as Cell).filter((x) => !isStar(x));
const KIND: Record<string, string> = { corner: '#f59f0a', edge: '#3c83f6', center: '#e0489a' };
const kindOf = ([r, c]: Cell) => (r === 3 && c === 3 ? 'center' : r % 4 === 1 && c % 4 === 1 ? 'corner' : 'edge');

const parse = (g: string[]) => {
  const m: Record<string, Cell[]> = {};
  let hole: Cell = [0, 0];
  g.forEach((row, ri) =>
    [...row].forEach((ch, ci) => {
      if (ch === '.') hole = [ri + 1, ci + 1];
      else (m[ch] ??= []).push([ri + 1, ci + 1]);
    }),
  );
  return { letters: Object.keys(m).sort(), m, hole };
};

type TileSpec = { cells: Cell[]; fill: string; start: number };
const tilesOf = (g: string[], colors: (ch: string, i: number) => string, t0: number, gap: number): TileSpec[] => {
  const { letters, m } = parse(g);
  return letters.map((ch, i) => ({ cells: m[ch], fill: colors(ch, i), start: t0 + i * gap }));
};
const pastel = (_: string, i: number) => PASTEL[i % 8];
const pinwheel = (ch: string) => HUES[ch];

// ---------- geometry helpers ----------
const ctr = (cell: number, r: number, c: number): [number, number] => [(c - 0.5) * cell, (r - 0.5) * cell];
const win = (f: number, a: number, b?: number, d = 8) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b, d));
const pulse = (f: number, a: number, b: number) => win(f, a, b, 5);

const starPts = (R: number) =>
  range(10)
    .map((i) => {
      const a = (-90 + i * 36) * (Math.PI / 180);
      const rr = i % 2 === 0 ? R : R * 0.42;
      return `${Math.cos(a) * rr},${Math.sin(a) * rr}`;
    })
    .join(' ');

const StarShape: React.FC<{ cx: number; cy: number; R: number; color?: string; s?: number; o?: number }> = ({ cx, cy, R, color = GOLD, s = 1, o = 1 }) =>
  o <= 0 || s <= 0 ? null : (
    <g transform={`translate(${cx} ${cy}) scale(${s})`} opacity={o}>
      <polygon points={starPts(R)} fill={color} stroke="#fff" strokeWidth={R * 0.12} strokeLinejoin="round" />
    </g>
  );

const XMark: React.FC<{ cx: number; cy: number; s?: number; color?: string; o?: number; w?: number }> = ({ cx, cy, s = 18, color = '#9aa3af', o = 1, w = 8 }) =>
  o <= 0 ? null : (
    <path d={`M${cx - s} ${cy - s} L${cx + s} ${cy + s} M${cx + s} ${cy - s} L${cx - s} ${cy + s}`} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />
  );

const Tick: React.FC<{ cx: number; cy: number; r?: number; o?: number; color?: string }> = ({ cx, cy, r = 20, o = 1, color = C.green }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={r} fill={color} />
      <path d={`M${cx - r * 0.5} ${cy + r * 0.02} L${cx - r * 0.12} ${cy + r * 0.4} L${cx + r * 0.55} ${cy - r * 0.38}`} stroke="#fff" strokeWidth={r * 0.26} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

const Lbl: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; o?: number; weight?: number }> = ({ x, y, text, color = C.ink, size = 48, o = 1, weight = 900 }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor="middle" dominantBaseline="central">
      {text}
    </text>
  );

// ---------- Board ----------
const edgePath = (cells: Cell[], cell: number) => {
  const has = (r: number, c: number) => cells.some(([a, b]) => a === r && b === c);
  let d = '';
  for (const [r, c] of cells) {
    const x = (c - 1) * cell;
    const y = (r - 1) * cell;
    if (!has(r - 1, c)) d += `M${x} ${y}h${cell}`;
    if (!has(r + 1, c)) d += `M${x} ${y + cell}h${cell}`;
    if (!has(r, c - 1)) d += `M${x} ${y}v${cell}`;
    if (!has(r, c + 1)) d += `M${x + cell} ${y}v${cell}`;
  }
  return d;
};

/** One merged tile: a pop-in, no inner grid lines, white gap between neighbours. */
const Tile: React.FC<{ t: TileSpec; cell: number }> = ({ t, cell }) => {
  const f = useCurrentFrame();
  if (f < t.start) return null;
  const p = ease(f, t.start, 6);
  const cx = (t.cells.reduce((s, c) => s + c[1], 0) / t.cells.length - 0.5) * cell;
  const cy = (t.cells.reduce((s, c) => s + c[0], 0) / t.cells.length - 0.5) * cell;
  const sc = 0.7 + 0.3 * p;
  return (
    <g opacity={p} transform={`translate(${cx} ${cy}) scale(${sc}) translate(${-cx} ${-cy})`}>
      {t.cells.map(([r, c], i) => (
        <rect key={i} x={(c - 1) * cell - 0.5} y={(r - 1) * cell - 0.5} width={cell + 1} height={cell + 1} fill={t.fill} />
      ))}
      <path d={edgePath(t.cells, cell)} stroke="#fff" strokeWidth={6} fill="none" strokeLinejoin="miter" />
    </g>
  );
};

const Board: React.FC<{
  x: number;
  y: number;
  cell?: number;
  hole?: Cell | null;
  holeO?: number;
  tiles?: TileSpec[];
  checker?: number;
  rot?: number;
  children?: React.ReactNode;
}> = ({ x, y, cell = 110, hole = null, holeO = 1, tiles = [], checker = 0, rot = 0, children }) => {
  const S = cell * 5;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot} ${S / 2} ${S / 2})`}>
      <rect width={S} height={S} fill="#fff" />
      {checker > 0 &&
        range(25).map((i) => {
          const r = Math.floor(i / 5) + 1;
          const c = (i % 5) + 1;
          return <rect key={i} x={(c - 1) * cell} y={(r - 1) * cell} width={cell} height={cell} fill={(r + c) % 2 === 0 ? DARK : LIGHT} opacity={checker} />;
        })}
      {range(4).map((i) => (
        <g key={i} stroke="#c9d1d9" strokeWidth={2} opacity={1 - checker * 0.7}>
          <line x1={(i + 1) * cell} y1={0} x2={(i + 1) * cell} y2={S} />
          <line x1={0} y1={(i + 1) * cell} x2={S} y2={(i + 1) * cell} />
        </g>
      ))}
      {hole && holeO > 0 && (
        <g opacity={holeO}>
          <rect x={(hole[1] - 1) * cell} y={(hole[0] - 1) * cell} width={cell} height={cell} fill={SLATE} />
          <rect x={(hole[1] - 1) * cell + cell * 0.05} y={(hole[0] - 1) * cell + cell * 0.05} width={cell * 0.9} height={cell * 0.9} fill="none" stroke="#000" strokeOpacity={0.5} strokeWidth={cell * 0.1} />
        </g>
      )}
      {tiles.map((t, i) => (
        <Tile key={i} t={t} cell={cell} />
      ))}
      {children}
      <rect width={S} height={S} fill="none" stroke="#333" strokeWidth={4} />
    </g>
  );
};

const CellBox: React.FC<{ cell: number; r: number; c: number; color: string; o?: number; w?: number; fill?: number }> = ({ cell, r, c, color, o = 1, w = 8, fill = 0 }) =>
  o <= 0 ? null : <rect x={(c - 1) * cell + w / 2} y={(r - 1) * cell + w / 2} width={cell - w} height={cell - w} fill={color} fillOpacity={fill * o} stroke={color} strokeWidth={w} opacity={o} rx={6} />;

const BlockBox: React.FC<{ cell: number; r0: number; c0: number; r1: number; c1: number; color: string; o?: number; w?: number; dash?: string; fill?: number }> = ({ cell, r0, c0, r1, c1, color, o = 1, w = 8, dash, fill = 0 }) =>
  o <= 0 ? null : (
    <rect x={(c0 - 1) * cell + w / 2} y={(r0 - 1) * cell + w / 2} width={(c1 - c0 + 1) * cell - w} height={(r1 - r0 + 1) * cell - w} fill={color} fillOpacity={fill * o} stroke={color} strokeWidth={w} strokeDasharray={dash} opacity={o} rx={8} />
  );

/** Stars on the board: each pops in at `start(i)`. */
const StarLayer: React.FC<{ cell: number; list?: Cell[]; start: (i: number) => number; color?: (c: Cell) => string; scale?: number; o?: number }> = ({ cell, list = STARS, start, color, scale = 1, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {list.map((rc, i) => {
        const [x, y] = ctr(cell, rc[0], rc[1]);
        return <StarShape key={i} cx={x} cy={y} R={cell * 0.24 * scale} color={color ? color(rc) : GOLD} s={pop(f, start(i))} o={o} />;
      })}
    </>
  );
};

/** An L-tile icon: a 2x2 block minus one corner. */
const LIcon: React.FC<{ x: number; y: number; cell: number; miss: 0 | 1 | 2 | 3; fill: string; o?: number; rot?: number }> = ({ x, y, cell, miss, fill, o = 1, rot = 0 }) => {
  const cells: Cell[] = ([[1, 1], [1, 2], [2, 1], [2, 2]] as Cell[]).filter((_, i) => i !== miss);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot} ${cell} ${cell})`} opacity={o}>
      {cells.map(([r, c], i) => (
        <rect key={i} x={(c - 1) * cell - 0.5} y={(r - 1) * cell - 0.5} width={cell + 1} height={cell + 1} fill={fill} />
      ))}
      <path d={edgePath(cells, cell)} stroke="#555" strokeWidth={4} fill="none" strokeLinejoin="round" />
    </g>
  );
};

// ---------- html helpers ----------
const Win: React.FC<{ a: number; b?: number; x: number; y: number; w?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ a, b, x, y, w, children, style }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `translateY(${(1 - ease(f, a, 14)) * 20}px)`, whiteSpace: w ? undefined : 'nowrap', ...style }}>{children}</div>
  );
};

const CheckSvg: React.FC<{ size?: number; color?: string }> = ({ size = 54, color = '#fff' }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ verticalAlign: 'middle' }}>
    <path d="M12 28 L23 39 L42 16" stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Chips: React.FC<{ x: number; y: number; start: number; hl?: (i: number) => number; right?: { i: number; at: number } }> = ({ x, y, start, hl, right }) => {
  const f = useCurrentFrame();
  const items = ['1', '4', '9', '13', '25'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {items.map((c, i) => {
        const h = hl ? pulse(f, hl(i), hl(i) + 18) : 0;
        const rt = right && right.i === i ? ease(f, right.at, 8) : 0;
        return (
          <div
            key={c}
            style={{
              ...fadeUp(f, start + i * 3, 10),
              background: rt > 0 ? C.green : C.card,
              color: rt > 0 ? '#fff' : C.ink,
              borderRadius: 18,
              padding: '12px 24px',
              fontSize: 48,
              fontWeight: 800,
              boxShadow: h > 0 ? `0 0 0 ${6 * h}px ${C.violet}` : '0 4px 14px rgba(30,40,80,0.07)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              transform: `scale(${1 + 0.08 * h})`,
            }}
          >
            <span style={{ color: rt > 0 ? '#fff' : C.muted, fontSize: 32, marginRight: 4 }}>{'ABCDE'[i]}</span>
            {c}
            {rt > 0 && <CheckSvg size={44} />}
          </div>
        );
      })}
    </div>
  );
};

const Card: React.FC<{ a: number; b?: number; x: number; y: number; w: number; color: string; children: React.ReactNode }> = ({ a, b, x, y, w, color, children }) => (
  <Win a={a} b={b} x={x} y={y} w={w}>
    <div style={{ background: C.card, border: `6px solid ${color}`, borderRadius: 26, padding: '16px 34px', fontSize: 56, fontWeight: 900, color, boxShadow: '0 8px 30px rgba(30,40,80,0.10)' }}>{children}</div>
  </Win>
);

// ---------- scenes ----------
const CENTERED = { x: 685, y: 170 };
const LEFT = { x: 170, y: 190 };
const CW = 110;

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1, 0);
  const corner = tilesOf(CORNER, pastel, 14, 4);
  const fail: TileSpec[] = [
    { cells: [[1, 1], [2, 1], [2, 2]], fill: PASTEL[0], start: L2 + 14 },
    { cells: [[1, 3], [1, 4], [2, 3]], fill: PASTEL[1], start: L2 + 22 },
    { cells: [[1, 5], [2, 5], [2, 4]], fill: PASTEL[2], start: L2 + 30 },
  ];
  const phase2 = f >= L2;
  const hole: Cell = phase2 ? [1, 2] : [1, 1];
  const flash = pulse(f, L2 + 40, L2 + 80) * (0.5 + 0.5 * Math.sin((f - L2) * 0.6));
  const wob = phase2 && f > L2 + 40 ? Math.sin((f - L2) * 0.9) * 7 * Math.max(0, 1 - (f - L2 - 40) / 60) : 0;
  const okA = at(scene, 0, 0.75);
  const noA = at(scene, 1, 0.55);
  return (
    <>
      <Stage>
        <Board x={CENTERED.x + wob} y={CENTERED.y} hole={hole} holeO={phase2 ? 1 : ease(f, 4, 8)} tiles={phase2 ? fail : corner}>
          {phase2 &&
            [[3, 1], [3, 2], [3, 3], [3, 4], [3, 5], [4, 1], [4, 2], [4, 3], [4, 4], [4, 5], [5, 1], [5, 2], [5, 3], [5, 4], [5, 5]].map((rc, i) => (
              <CellBox key={i} cell={CW} r={rc[0]} c={rc[1]} color={C.red} o={flash} fill={0.35} w={4} />
            ))}
        </Board>
      </Stage>
      {!phase2 && (
        <Win a={okA} x={1290} y={380}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '16px 36px', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 8px 26px rgba(33,196,93,0.3)' }}>
            <CheckSvg size={58} /> 8 L-tiles
          </div>
        </Win>
      )}
      {phase2 && (
        <Win a={noA} x={1290} y={380}>
          <div style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '16px 36px', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 8px 26px rgba(239,67,67,0.3)' }}>
            <span style={{ fontSize: 64, lineHeight: 1 }}>✗</span> impossible
          </div>
        </Win>
      )}
    </>
  );
};

const QMARKS: Cell[] = [[2, 4], [4, 2], [2, 2], [4, 4], [3, 4]];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const l5 = at(scene, 5, 0);
  const qi = Math.min(QMARKS.length - 1, Math.max(0, Math.floor((f - l1 - 20) / 14)));
  const showQ = f >= l1 + 14 && f < l2 + 6;
  const [qx, qy] = ctr(CW, QMARKS[qi][0], QMARKS[qi][1]);
  const t = (s: number) => ({ ...fadeUp(f, s, 10), background: C.violetSoft, borderRadius: 999, padding: '8px 28px', fontSize: 48, fontWeight: 800, color: C.violet, whiteSpace: 'nowrap' as const });
  return (
    <>
      <Stage>
        <Board x={LEFT.x} y={LEFT.y}>
          {showQ && (
            <g>
              <rect x={(QMARKS[qi][1] - 1) * CW + 8} y={(QMARKS[qi][0] - 1) * CW + 8} width={CW - 16} height={CW - 16} rx={10} fill="#9aa3af" />
              <Lbl x={qx} y={qy + 2} text="?" color="#fff" size={70} />
            </g>
          )}
        </Board>
        {/* the L-tile icon turns through its 4 orientations */}
        <LIcon x={1650} y={590} cell={64} miss={Math.min(3, Math.max(0, Math.floor((f - l3 - 8) / 22))) as 0 | 1 | 2 | 3} fill={PASTEL[5]} o={ease(f, l3, 10)} />
      </Stage>
      <div style={{ position: 'absolute', left: 820, top: 140, width: 1040, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 46, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        A <Tex tex="5\times 5" size={48} /> board has one square removed. For how many of the <Tex tex="25" size={48} /> choices of the removed square can the other <Tex tex="24" size={48} /> squares be covered by <Tex tex="8" size={48} /> L-shaped tiles, each made of <Tex tex="3" size={48} /> unit squares, with no gaps and no overlaps?
      </div>
      <Chips x={820} y={620} start={4} hl={(i) => l5 + 8 + i * 17} />
      <div style={{ position: 'absolute', left: 820, top: 735, display: 'flex', gap: 18 }}>
        <div style={t(l2)}>24 squares</div>
        <div style={t(l2 + 40)}>8 tiles</div>
        <div style={t(l4)}>25 choices</div>
      </div>
      {void l3}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 1, 0);
  const drop = ease(f, at(scene, 0, 0.15), 8);
  return (
    <>
      <Stage>
        <Board x={LEFT.x} y={LEFT.y} hole={[4, 4]} holeO={drop}>
          <CellBox cell={CW} r={4} c={4} color={C.violet} o={pulse(f, at(scene, 0, 0.3), at(scene, 0, 0.7))} w={8} />
        </Board>
        {range(4).map((i) => (
          <LIcon key={i} x={860 + i * 190} y={420} cell={60} miss={i as 0 | 1 | 2 | 3} fill={PASTEL[i + 3]} o={ease(f, l2 + 6 + i * 8, 10)} />
        ))}
      </Stage>
      <Win a={at(scene, 0, 0.35)} x={820} y={190} w={1000}>
        <div style={{ fontSize: 54, fontWeight: 800 }}>Cut out one square, then <span style={{ color: C.violet }}>cover the rest</span>.</div>
      </Win>
      <Win a={l2 + 40} x={860} y={620}>
        <Pill x={0} y={0} color={C.violet} style={{ position: 'relative', fontSize: 44 }}>count the squares that work</Pill>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Board x={LEFT.x} y={LEFT.y} />
      </Stage>
      <Text x={820} y={150} w={1040} size={50} weight={800} style={fadeUp(f, 6)}>
        For how many of the squares can we remove it and still cover the rest?
      </Text>
      <Countdown scene={scene} seconds={5} x={1340} y={560} tick={TICK} />
    </>
  );
};

// the 2x2 windows used in step 1
const WINDOWS: { r: number; c: number }[] = [
  { r: 1, c: 1 },
  { r: 2, c: 2 },
  { r: 4, c: 1 },
  { r: 3, c: 4 },
];
const starIn = (r: number, c: number): Cell => [r % 2 === 1 ? r : r + 1, c % 2 === 1 ? c : c + 1];
const L_BLOCK: Cell[] = [[2, 2], [3, 2], [3, 3]];

const Margins: React.FC<{ rows?: number[]; cols?: number[]; o?: number; circle?: { row?: number; col?: number }; circleO?: number; all?: boolean }> = ({ rows = [1, 3, 5], cols = [1, 3, 5], o = 1, circle, circleO = 0 }) => (
  <>
    {rows.map((r) => (
      <g key={'r' + r}>
        {circle?.row === r && <circle cx={LEFT.x - 70} cy={LEFT.y + (r - 0.5) * CW} r={34} fill="none" stroke={C.green} strokeWidth={7} opacity={circleO} />}
        <Lbl x={LEFT.x - 70} y={LEFT.y + (r - 0.5) * CW} text={String(r)} color={C.violet} size={50} o={o} />
      </g>
    ))}
    {cols.map((c) => (
      <g key={'c' + c}>
        {circle?.col === c && <circle cx={LEFT.x + (c - 0.5) * CW} cy={LEFT.y - 38} r={34} fill="none" stroke={C.green} strokeWidth={7} opacity={circleO} />}
        <Lbl x={LEFT.x + (c - 0.5) * CW} y={LEFT.y - 38} text={String(c)} color={C.violet} size={50} o={o} />
      </g>
    ))}
  </>
);

const Sol1Stars: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const starStart = (i: number) => l(2, 0.5) + Math.round((i * 0.45 * scene.lines[2].frames) / 9);
  // window stepping (idx 4)
  const l4 = l(4);
  const steps = [0.1, 0.32, 0.54, 0.76].map((t) => l(4, t));
  const si = f < l4 ? -1 : steps.filter((s) => f >= s).length - 1;
  const w = f >= l(5) ? WINDOWS[1] : si >= 0 ? WINDOWS[si] : WINDOWS[0];
  const showW = f >= steps[0] - 4;
  const ws = starIn(w.r, w.c);
  const rowLabelsAll = f >= l(5);
  const colLabelsAll = f >= l(6);
  const bandO = win(f, l(2, 0.15), undefined, 12);
  const LO = win(f, l(1, 0.35), l(2, 0.0), 8);
  const LO2 = win(f, l(7, 0.1), undefined, 10);
  const glow = f >= l(4) && f < l(5) ? pulse(f, steps[Math.max(0, si)], steps[Math.max(0, si)] + 22) : f >= l(6) ? 0.5 + 0.5 * Math.sin((f - l(6)) * 0.3) : 0;
  const rows = rowLabelsAll ? [1, 2, 3, 4, 5] : [1, 3, 5];
  const cols = colLabelsAll ? [1, 2, 3, 4, 5] : [1, 3, 5];
  return (
    <>
      <Stage>
        <Board x={LEFT.x} y={LEFT.y}>
          {f >= l(7) && <Tile t={{ cells: L_BLOCK, fill: PASTEL[5], start: l(7) }} cell={CW} />}
          {/* bands on rows 1, 3, 5 and columns 1, 3, 5 */}
          {[1, 3, 5].map((r) => (
            <rect key={'br' + r} x={0} y={(r - 1) * CW} width={5 * CW} height={CW} fill={C.violet} opacity={0.1 * bandO * (f >= l(5) ? 0.5 : 1)} />
          ))}
          {[1, 3, 5].map((c) => (
            <rect key={'bc' + c} x={(c - 1) * CW} y={0} width={CW} height={5 * CW} fill={C.violet} opacity={0.1 * bandO * (f >= l(5) ? 0.5 : 1)} />
          ))}
          {/* one L-tile inside its 2x2 block */}
          <g opacity={LO}>
            <Tile t={{ cells: L_BLOCK, fill: PASTEL[5], start: -100 }} cell={CW} />
            <BlockBox cell={CW} r0={2} c0={2} r1={3} c1={3} color={C.violet} dash="16 12" w={7} />
          </g>
          {f >= l(2, 0.5) && (
            <>
              <StarLayer cell={CW} start={starStart} />
            </>
          )}
          {showW && (
            <g>
              <BlockBox cell={CW} r0={w.r} c0={w.c} r1={w.r + 1} c1={w.c + 1} color={C.violet} w={10} />
              {f >= l(4, 0.08) && f < l(5) && (
                <>
                  <circle cx={ctr(CW, ws[0], ws[1])[0]} cy={ctr(CW, ws[0], ws[1])[1]} r={CW * 0.46 * glow} fill={GOLD} opacity={0.35 * glow} />
                  <StarShape cx={ctr(CW, ws[0], ws[1])[0]} cy={ctr(CW, ws[0], ws[1])[1]} R={CW * 0.24} s={1 + 0.35 * glow} />
                </>
              )}
              {f >= l(5) && f < l(7) && (
                <circle cx={ctr(CW, 3, 3)[0]} cy={ctr(CW, 3, 3)[1]} r={CW * 0.46 * glow} fill={GOLD} opacity={0.4 * glow} />
              )}
            </g>
          )}
        </Board>
        <Margins rows={rows} cols={cols} o={win(f, l(2, 0.1), undefined, 10)} circle={{ row: f >= l(5) ? 3 : undefined, col: f >= l(6) ? 3 : undefined }} circleO={win(f, l(5, 0.5), undefined, 8)} />
        {/* the 1 badge for a stepping window */}
        {f >= l(4, 0.08) && f < l(5) && (
          <g opacity={ease(f, steps[Math.max(0, si)] + 6, 6)}>
            <circle cx={LEFT.x + (w.c + 1) * CW + 14} cy={LEFT.y + (w.r - 1) * CW + 14} r={34} fill={C.green} />
            <Lbl x={LEFT.x + (w.c + 1) * CW + 14} y={LEFT.y + (w.r - 1) * CW + 16} text="1" color="#fff" size={52} />
          </g>
        )}
      </Stage>
      <Win a={l(1, 0.4)} b={l(2)} x={860} y={240}>
        <div style={{ fontSize: 54, fontWeight: 800 }}>an L-tile fits in a 2 × 2 block</div>
      </Win>
      <Win a={l(2, 0.55)} b={l(3)} x={860} y={240} w={900}>
        <div style={{ fontSize: 54, fontWeight: 800 }}>odd rows × odd columns <span style={{ color: GOLD }}>★</span></div>
      </Win>
      <Win a={l(3, 0.1)} x={860} y={240}>
        <Tex tex={'3 \\times 3 = 9'} size={110} />
      </Win>
      <Win a={l(3, 0.5)} x={860} y={400}>
        <Pill x={0} y={0} color={GOLD} style={{ position: 'relative', fontSize: 58 }}>9 stars</Pill>
      </Win>
      <Win a={l(4, 0.05)} x={860} y={540} w={960}>
        <div style={{ fontSize: 54, fontWeight: 800, color: C.violet }}>every 2 × 2 block: 1 star</div>
      </Win>
      <Win a={l(5, 0.2)} b={l(6)} x={860} y={640} w={960}>
        <div style={{ fontSize: 50, fontWeight: 800 }}>rows 2 and 3: just one is odd</div>
      </Win>
      <Win a={l(6, 0.2)} b={l(7)} x={860} y={640} w={960}>
        <div style={{ fontSize: 50, fontWeight: 800 }}>1 odd row × 1 odd column = 1 star</div>
      </Win>
      <Win a={l(7, 0.1)} x={860} y={640} w={960} style={{ opacity: LO2 }}>
        <Tex tex={'\\text{L-tile} \\le 1 \\text{ star}'} size={80} color={C.violet} />
      </Win>
    </>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const glow = 0.5 + 0.5 * Math.sin(f * 0.25);
  const lone: Cell = [1, 5];
  const [lx, ly] = ctr(CW, lone[0], lone[1]);
  const xo = (i: number) => ease(f, l(2, 0.35) + i * 3, 8);
  const hl = ease(f, l(3, 0.15), 10);
  return (
    <>
      <Stage>
        <Board x={LEFT.x} y={LEFT.y}>
          <StarLayer cell={CW} start={() => -100} />
          {f >= l(1, 0.15) && f < l(2) && (
            <>
              <circle cx={lx} cy={ly} r={CW * 0.5 * (0.7 + 0.3 * glow)} fill={GOLD} opacity={0.45} />
              <StarShape cx={lx} cy={ly} R={CW * 0.3} />
            </>
          )}
          {NONSTARS.map((rc, i) => {
            const isHl = rc[0] === 1 && rc[1] === 2 && f >= l(3, 0.15);
            return <XMark key={i} cx={ctr(CW, rc[0], rc[1])[0]} cy={ctr(CW, rc[0], rc[1])[1]} o={isHl ? 0 : xo(i) * (f >= l(3) ? 0.45 : 1)} />;
          })}
          {f >= l(3, 0.1) && (
            <>
              <CellBox cell={CW} r={1} c={2} color={C.red} o={hl} fill={0.2} w={10} />
              <XMark cx={ctr(CW, 1, 2)[0]} cy={ctr(CW, 1, 2)[1]} color={C.red} s={26} w={12} o={hl} />
            </>
          )}
        </Board>
      </Stage>
      <Win a={l(0, 0.1)} b={l(1)} x={860} y={220}>
        <Tex tex={'8 \\text{ tiles} \\to \\text{at most } 8 \\text{ stars}'} size={62} />
      </Win>
      <Win a={l(0, 0.45)} b={l(1)} x={860} y={340}>
        <Tex tex={'9 \\text{ stars}'} size={62} color={GOLD} />
      </Win>
      <Win a={l(0, 0.75)} b={l(1)} x={860} y={470}>
        <Tex tex={'8 < 9'} size={110} color={C.violet} />
      </Win>
      <Win a={l(1, 0.1)} b={l(2)} x={860} y={250} w={960}>
        <div style={{ fontSize: 56, fontWeight: 800 }}>
          <span style={{ color: GOLD }}>★</span> uncovered <span style={{ color: C.muted }}>=</span> the removed square
        </div>
      </Win>
      <Win a={l(2, 0.1)} x={860} y={250} w={960}>
        <Pill x={0} y={0} color={C.violet} style={{ position: 'relative', fontSize: 44 }}>removed square must be a star</Pill>
      </Win>
      <Win a={l(2, 0.45)} x={860} y={380}>
        <Tex tex={'\\text{at most } 9 \\text{ choices}'} size={70} />
      </Win>
      <Win a={l(3, 0.15)} x={860} y={560} w={960}>
        <div style={{ fontSize: 56, fontWeight: 900, color: C.red }}>(row 1, column 2): no star ✗</div>
      </Win>
    </>
  );
};

// ---- step 2: build all nine ----
const MINI = 66;
const MINIX = [220, 795, 1370];
const MINIY = 190;
const KINDS = [
  { k: 'corner', label: '4 corners' },
  { k: 'edge', label: '4 edge middles' },
  { k: 'center', label: '1 center' },
];

const Sol2Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const shrink = ease(f, l(5), 20);
  const bx = LEFT.x + (MINIX[0] - LEFT.x) * shrink;
  const by = LEFT.y + (MINIY - LEFT.y) * shrink;
  const bc = CW + (MINI - CW) * shrink;
  const recolor = ease(f, l(1, 0.3), 10);
  const colorOf = (rc: Cell) => (recolor > 0.5 ? KIND[kindOf(rc)] : GOLD);
  const centerT = tilesOf(CENTER, pinwheel, l(4, 0.12), 8).map((t, i) => ({ ...t, start: l(4, 0.1) + i * 9 }));
  const outlineIdx = [0.28, 0.42, 0.56, 0.7].map((t) => l(3, t));
  const outO = (i: number) => ease(f, outlineIdx[i], 8) * (1 - ease(f, l(4, 0.88), 8));
  const cornerP = parse(CORNER);
  const edgeP = parse(EDGE);
  const cornerT = tilesOf(CORNER, pastel, l(5, 0.3), 6);
  const edgeT = tilesOf(EDGE, pastel, l(6, 0.1), 6);
  // idx 7: rotate corner and edge boards in 90 degree steps
  const rotC = 90 * [0.08, 0.2, 0.32].reduce((s, t) => s + ease(f, l(7, t), 8), 0);
  const rotE = 90 * [0.45, 0.57, 0.69].reduce((s, t) => s + ease(f, l(7, t), 8), 0);
  const MAPC: { rc: Cell; t: number }[] = [
    { rc: [3, 3], t: 0.02 },
    { rc: [1, 1], t: 0.04 },
    { rc: [1, 5], t: 0.2 },
    { rc: [5, 5], t: 0.32 },
    { rc: [5, 1], t: 0.44 },
    { rc: [1, 3], t: 0.4 },
    { rc: [3, 5], t: 0.58 },
    { rc: [5, 3], t: 0.7 },
    { rc: [3, 1], t: 0.82 },
  ];
  const MC = 40;
  const MX = 860;
  const MY = 625;
  const mapO = ease(f, l(7), 10);
  const boardsLate = f >= l(5);
  return (
    <>
      <Stage>
        {/* the star board / big pinwheel board */}
        <Board x={bx} y={by} cell={bc} hole={f >= l(3) ? [3, 3] : null} holeO={ease(f, l(3), 8)} tiles={f >= l(4) ? centerT : []}>
          {f < l(3) && <StarLayer cell={bc} start={(i) => 4 + i * 3} color={colorOf} o={f < l(1) ? 0.4 : 1} />}
          {f < l(2) &&
            STARS.map((rc, i) => (
              <Lbl key={i} x={ctr(CW, rc[0], rc[1])[0]} y={ctr(CW, rc[0], rc[1])[1] + 2} text="?" size={72} color={C.violet} o={ease(f, 22 + i * 3, 8) * (1 - ease(f, l(1, 0.25), 8))} />
            ))}
          {f >= l(3) &&
            RECTS.map((r, i) => (
              <BlockBox key={i} cell={bc} r0={r.r0} c0={r.c0} r1={r.r1} c1={r.c1} color={r.dark} o={outO(i)} fill={0.3} w={8} />
            ))}
        </Board>
        {/* legend (idx 1-2) */}
        {KINDS.map((k, i) => (
          <StarShape key={k.k} cx={910} cy={330 + i * 100} R={34} color={KIND[k.k]} s={pop(f, l(2, 0.1 + i * 0.3))} o={win(f, l(2, 0.1), l(3), 6)} />
        ))}
        {/* turn/flip arrow */}
        <g opacity={win(f, l(1, 0.1), l(3), 8)} transform="translate(930 220)">
          <path d="M-34 8 A34 34 0 1 1 8 34" stroke={C.violet} strokeWidth={9} fill="none" strokeLinecap="round" />
          <polygon points="8,16 8,52 32,34" fill={C.violet} />
        </g>
        {/* three mini boards (idx 5-7) */}
        {boardsLate && (
          <>
            <Board x={MINIX[1]} y={MINIY} cell={MINI} hole={cornerP.hole} holeO={ease(f, l(5, 0.2), 8)} tiles={cornerT} rot={rotC} />
            {f >= l(6) && <Board x={MINIX[2]} y={MINIY} cell={MINI} hole={edgeP.hole} holeO={ease(f, l(6), 8)} tiles={edgeT} rot={rotE} />}
          </>
        )}
        {/* star map (idx 7) */}
        <g opacity={mapO}>
          <Board x={MX} y={MY} cell={MC}>
            {STARS.map((rc, i) => (
              <StarShape key={i} cx={ctr(MC, rc[0], rc[1])[0]} cy={ctr(MC, rc[0], rc[1])[1]} R={MC * 0.36} color={KIND[kindOf(rc)]} />
            ))}
            {MAPC.map((m, i) => (
              <Tick key={i} cx={ctr(MC, m.rc[0], m.rc[1])[0] + 10} cy={ctr(MC, m.rc[0], m.rc[1])[1] - 10} r={14} o={ease(f, l(7, m.t), 6)} />
            ))}
          </Board>
        </g>
      </Stage>
      {/* legend labels */}
      {KINDS.map((k, i) => (
        <Win key={k.k} a={l(2, 0.1 + i * 0.3)} b={l(3)} x={965} y={298 + i * 100}>
          <div style={{ fontSize: 56, fontWeight: 800, color: KIND[k.k] }}>{k.label}</div>
        </Win>
      ))}
      <Win a={l(1, 0.1)} b={l(3)} x={985} y={200}>
        <div style={{ fontSize: 52, fontWeight: 800, color: C.violet }}>turn or flip</div>
      </Win>
      <Win a={l(0, 0.55)} b={l(1)} x={860} y={300} w={900}>
        <div style={{ fontSize: 56, fontWeight: 800 }}>Does every star work?</div>
      </Win>
      <Win a={l(3, 0.15)} b={l(4)} x={860} y={300} w={900}>
        <div style={{ fontSize: 54, fontWeight: 800 }}>4 rectangles, each 2 × 3</div>
      </Win>
      <Win a={l(4, 0.45)} b={l(5)} x={950} y={380}>
        <Tex tex={'4 \\times 2 = 8'} size={120} color={C.violet} />
      </Win>
      <Win a={l(4, 0.7)} b={l(5)} x={950} y={540}>
        <div style={{ fontSize: 54, fontWeight: 800, color: C.violet }}>8 tiles</div>
      </Win>
      {boardsLate && (
        <>
          <Win a={l(5, 0.1)} x={MINIX[0] + 165 - 150} y={MINIY + 350} w={300} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 48, fontWeight: 800 }}>center</div>
          </Win>
          <Win a={l(5, 0.25)} x={MINIX[1] + 165 - 150} y={MINIY + 350} w={300} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 48, fontWeight: 800 }}>corner</div>
          </Win>
          <Win a={l(6, 0.05)} x={MINIX[2] + 165 - 150} y={MINIY + 350} w={300} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 48, fontWeight: 800 }}>edge middle</div>
          </Win>
          <Win a={l(5, 0.8)} b={l(7)} x={MINIX[1] + 165 - 150} y={MINIY + 410} w={300} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 44, fontWeight: 800, color: C.violet }}>8 tiles</div>
          </Win>
          <Win a={l(6, 0.8)} b={l(7)} x={MINIX[2] + 165 - 150} y={MINIY + 410} w={300} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 44, fontWeight: 800, color: C.violet }}>8 tiles</div>
          </Win>
        </>
      )}
    </>
  );
};

const Sol2Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const ans = l(1, 0.85);
  return (
    <>
      <Stage>
        <Board x={LEFT.x} y={LEFT.y}>
          <StarLayer cell={CW} start={() => -100} color={(rc) => KIND[kindOf(rc)]} />
          {STARS.map((rc, i) => (
            <Tick key={i} cx={ctr(CW, rc[0], rc[1])[0] + 30} cy={ctr(CW, rc[0], rc[1])[1] - 30} r={16} o={ease(f, 2 + i * 2, 6)} />
          ))}
        </Board>
      </Stage>
      <Win a={l(0, 0.1)} b={l(1)} x={860} y={300} w={960}>
        <div style={{ fontSize: 60, fontWeight: 900 }}>exactly the <span style={{ color: GOLD }}>stars</span></div>
      </Win>
      <Chips x={820} y={680} start={0} right={{ i: 2, at: ans }} />
      <Answer x={1340} y={380} value="9" start={ans} chime={CHIME} />
      <Win a={l(2, 0.1)} x={820} y={520} w={1040}>
        <Pill x={0} y={0} color={C.violet} style={{ position: 'relative', fontSize: 40 }}>mark squares no tile can cover twice</Pill>
      </Win>
    </>
  );
};

// ---- traps ----
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const cx = 860;
  const checker = ease(f, l(2, 0.1), 12) * (1 - ease(f, l(5), 10));
  const darkCells: Cell[] = range(25).map((i) => [Math.floor(i / 5) + 1, (i % 5) + 1] as Cell).filter(([r, c]) => (r + c) % 2 === 0);
  const showStars = f >= l(1) && f < l(2);
  const showStars2 = f >= l(5);
  const cornersO = ease(f, l(1, 0.15), 8);
  const missO = ease(f, l(1, 0.55), 8);
  const flashM = 0.55 + 0.45 * Math.sin(f * 0.35);
  const l3a = ease(f, l(3, 0.18), 8);
  const l3b = ease(f, l(3, 0.6), 8);
  const xo = (i: number) => ease(f, l(6, 0.25) + i * 2, 8);
  return (
    <>
      <Stage>
        <Board x={LEFT.x} y={LEFT.y} hole={f < l(1) ? [3, 3] : null} holeO={ease(f, 4, 8)} checker={checker}>
          {(showStars || showStars2) && (
            <StarLayer cell={CW} start={() => -100} color={(rc) => (showStars && !isCorner(rc) && missO > 0 ? '#c9a24a' : GOLD)} />
          )}
          {showStars &&
            STARS.map((rc, i) => {
              const co = isCorner(rc);
              const [x, y] = ctr(CW, rc[0], rc[1]);
              return co ? <circle key={i} cx={x} cy={y} r={CW * 0.42} fill="none" stroke={C.green} strokeWidth={8} opacity={cornersO} /> : <circle key={i} cx={x} cy={y} r={CW * 0.42} fill={C.red} opacity={0.35 * missO * flashM} />;
            })}
          {/* idx 2: count the dark squares */}
          {f >= l(2) && f < l(5) &&
            darkCells.map((rc, i) => (
              <Lbl key={i} x={ctr(CW, rc[0], rc[1])[0]} y={ctr(CW, rc[0], rc[1])[1] + 2} text={String(i + 1)} color="#fff" size={52} o={ease(f, l(2, 0.2) + i * 4, 6) * (f >= l(3) ? 0.35 : 1)} />
            ))}
          {f >= l(3) && f < l(5) && (
            <>
              <path d={edgePath([[1, 1], [1, 2], [2, 2]], CW)} stroke={C.violet} strokeWidth={9} fill="none" opacity={l3a * (1 - l3b)} />
              <path d={edgePath([[1, 2], [2, 2], [2, 3]], CW)} stroke={C.amber} strokeWidth={9} fill="none" opacity={l3b * (f >= l(4) ? 0.35 : 1)} />
            </>
          )}
          {f >= l(4) && f < l(5) && (
            <>
              <CellBox cell={CW} r={2} c={2} color={C.red} o={ease(f, l(4, 0.1), 8)} w={10} />
              <XMark cx={ctr(CW, 2, 2)[0]} cy={ctr(CW, 2, 2)[1]} color={C.red} s={26} w={12} o={ease(f, l(4, 0.3), 8)} />
            </>
          )}
          {f >= l(6) &&
            NONSTARS.map((rc, i) => <XMark key={i} cx={ctr(CW, rc[0], rc[1])[0]} cy={ctr(CW, rc[0], rc[1])[1]} color={C.red} o={xo(i) * (rc[0] === 1 && rc[1] === 2 ? 1 : 0.7)} w={9} />)}
          {f >= l(6, 0.6) && <CellBox cell={CW} r={1} c={2} color={C.red} o={ease(f, l(6, 0.6), 8)} w={10} fill={0.15} />}
        </Board>
        {/* idx 3: two L close-ups on a checkerboard */}
        {f >= l(3) && f < l(5) && (
          <>
            {([[1, 1], [1, 2], [2, 2]] as Cell[]).map(([r, c], i) => (
              <rect key={'a' + i} x={cx + 60 + (c - 1) * 80} y={500 + (r - 1) * 80} width={80} height={80} fill={(r + c) % 2 === 0 ? DARK : LIGHT} opacity={l3a} />
            ))}
            <path d={edgePath([[1, 1], [1, 2], [2, 2]], 80).replace(/M(-?[\d.]+) (-?[\d.]+)/g, (_m, a, b) => `M${+a + cx + 60} ${+b + 500}`)} stroke={C.violet} strokeWidth={7} fill="none" opacity={l3a} />
            {([[1, 2], [2, 2], [2, 3]] as Cell[]).map(([r, c], i) => (
              <rect key={'b' + i} x={cx + 480 + (c - 2) * 80} y={500 + (r - 1) * 80} width={80} height={80} fill={(r + c) % 2 === 0 ? DARK : LIGHT} opacity={l3b} />
            ))}
            <path d={edgePath([[1, 2], [2, 2], [2, 3]], 80).replace(/M(-?[\d.]+) (-?[\d.]+)/g, (_m, a, b) => `M${+a + cx + 480 - 80} ${+b + 500}`)} stroke={C.amber} strokeWidth={7} fill="none" opacity={l3b} />
          </>
        )}
      </Stage>
      <Card a={l(0, 0.05)} b={l(1)} x={cx} y={210} w={940} color={C.red}>Choice A · 1: only the center?</Card>
      <Card a={l(1, 0.05)} b={l(2)} x={cx} y={210} w={940} color={C.red}>Choice B · 4: only the corners?</Card>
      <Win a={l(1, 0.55)} b={l(2)} x={cx} y={400}>
        <Pill x={0} y={0} color={C.red} style={{ position: 'relative', fontSize: 52 }}>missed: 5 stars</Pill>
      </Win>
      <Card a={l(2, 0.05)} b={l(5)} x={cx} y={210} w={940} color={C.red}>Choice D · 13: dark squares</Card>
      <Win a={l(2, 0.75)} b={l(3)} x={cx} y={400}>
        <Pill x={0} y={0} color={DARK} style={{ position: 'relative', fontSize: 52 }}>13 dark squares</Pill>
      </Win>
      <Win a={l(3, 0.2)} b={l(5)} x={cx + 60} y={690} w={360}>
        <div style={{ fontSize: 52, fontWeight: 900, color: C.violet }}>2 dark</div>
      </Win>
      <Win a={l(3, 0.62)} b={l(5)} x={cx + 480} y={690} w={360}>
        <div style={{ fontSize: 52, fontWeight: 900, color: C.amber }}>1 dark</div>
      </Win>
      <Win a={l(4, 0.1)} b={l(5)} x={cx + 60} y={380} w={900}>
        <div style={{ fontSize: 52, fontWeight: 900, color: C.red }}>dark square (2, 2): no star ✗</div>
      </Win>
      <Card a={l(5, 0.05)} x={cx} y={210} w={940} color={C.red}>Choice E · 25: every square?</Card>
      <Win a={l(6, 0.45)} x={cx} y={400}>
        <Pill x={0} y={0} color={C.red} style={{ position: 'relative', fontSize: 52 }}>16 squares ruled out</Pill>
      </Win>
    </>
  );
};
const isCorner = (rc: Cell) => rc[0] % 4 === 1 && rc[1] % 4 === 1;

// ---- variant ----
const DominoIcon: React.FC<{ x: number; y: number; cell: number; fill: string; o?: number; vertical?: boolean }> = ({ x, y, cell, fill, o = 1, vertical }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <rect width={vertical ? cell : cell * 2} height={vertical ? cell * 2 : cell} fill={fill} stroke="#555" strokeWidth={4} rx={6} />
    <path d={vertical ? `M0 ${cell}h${cell}` : `M${cell} 0v${cell}`} stroke="#555" strokeWidth={3} />
  </g>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const tag = (s: number) => ({ ...fadeUp(f, s, 10), background: C.violetSoft, borderRadius: 999, padding: '8px 28px', fontSize: 48, fontWeight: 800, color: C.violet, whiteSpace: 'nowrap' as const });
  const [qx, qy] = ctr(CW, 2, 4);
  return (
    <>
      <Stage>
        <Board x={LEFT.x} y={LEFT.y}>
          <rect x={3 * CW + 8} y={CW + 8} width={CW - 16} height={CW - 16} rx={10} fill="#9aa3af" opacity={ease(f, l(0, 0.3), 10)} />
          <Lbl x={qx} y={qy + 2} text="?" color="#fff" size={70} o={ease(f, l(0, 0.3), 10)} />
        </Board>
        <DominoIcon x={900} y={240} cell={110} fill={PASTEL[3]} o={ease(f, l(1, 0.1), 10)} />
      </Stage>
      <div style={{ position: 'absolute', left: 860, top: 420, display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'flex-start' }}>
        <div style={tag(l(1, 0.35))}>24 squares</div>
        <div style={tag(l(1, 0.6))}>12 dominoes</div>
        <div style={tag(l(1, 0.35 + 0.01))}>2 squares long</div>
      </div>
      <Win a={l(2, 0.1)} x={1340} y={430} w={520}>
        <div style={{ fontSize: 52, fontWeight: 800 }}>How many choices of the removed square work?</div>
      </Win>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [qx, qy] = ctr(CW, 2, 4);
  return (
    <>
      <Stage>
        <Board x={LEFT.x} y={LEFT.y}>
          <rect x={3 * CW + 8} y={CW + 8} width={CW - 16} height={CW - 16} rx={10} fill="#9aa3af" />
          <Lbl x={qx} y={qy + 2} text="?" color="#fff" size={70} />
        </Board>
        <DominoIcon x={900} y={240} cell={90} fill={PASTEL[3]} />
      </Stage>
      <Text x={1130} y={200} w={720} size={50} weight={800} style={fadeUp(f, 6)}>
        Cover the rest with dominoes. Which squares can go?
      </Text>
      <Countdown scene={scene} seconds={5} x={1340} y={575} tick={TICK} />
    </>
  );
};

const SNAKE: Cell[] = range(5).flatMap((i) => {
  const r = i + 1;
  const cols = r % 2 === 1 ? [1, 2, 3, 4, 5] : [5, 4, 3, 2, 1];
  return cols.map((c) => [r, c] as Cell);
});

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const checker = ease(f, 4, 14);
  const pts = SNAKE.map(([r, c]) => ctr(CW, r, c));
  const prog = Math.max(0, Math.min(1, (f - l(4, 0.12)) / (scene.lines[4].frames * 0.75)));
  const seg = prog * 24;
  const full = Math.floor(seg);
  const part = seg - full;
  const upto: [number, number][] = pts.slice(0, full + 1);
  if (full < 24) upto.push([pts[full][0] + (pts[full + 1][0] - pts[full][0]) * part, pts[full][1] + (pts[full + 1][1] - pts[full][1]) * part]);
  const hole: Cell | null = f >= l(6) ? [3, 3] : null;
  const split = f >= l(6);
  const snakeO = f >= l(7) ? 0.25 : 1;
  const poly = (a: [number, number][]) => a.map((p) => p.join(',')).join(' ');
  const last = upto[upto.length - 1];
  const prev = upto[Math.max(0, upto.length - 2)];
  const ang = (Math.atan2(last[1] - prev[1], last[0] - prev[0]) * 180) / Math.PI;
  const doms = range(12).map((i) => {
    const a = i < 6 ? i * 2 : i * 2 + 1; // spot index (0-based): pairs 1-2 .. 11-12, then 14-15 .. 24-25
    return { cells: [SNAKE[a], SNAKE[a + 1]] as Cell[], i };
  });
  const dstart = (i: number) => l(7, 0.08) + Math.round((i * scene.lines[7].frames * 0.7) / 12);
  const oddHl = ease(f, l(5, 0.6), 10);
  const sw = (fill: string, border?: boolean): React.CSSProperties => ({ display: 'inline-block', width: 52, height: 52, background: fill, border: border ? '3px solid #b6bfca' : undefined, verticalAlign: 'middle', borderRadius: 6 });
  const ans = l(8, 0.85);
  const l9 = ease(f, l(9, 0.1), 10);
  const l9g = ease(f, l(9, 0.45), 10);
  return (
    <>
      <Stage>
        <Board x={LEFT.x} y={LEFT.y} hole={hole} holeO={ease(f, l(6), 8)} checker={checker} tiles={f >= l(7) ? doms.map((d) => ({ cells: d.cells, fill: PASTEL[d.i % 2 ? 4 : 1], start: dstart(d.i) })) : []}>
          {/* idx 2: two dominoes, each 1 dark + 1 light */}
          {f >= l(2) && f < l(3) && (
            <>
              <BlockBox cell={CW} r0={1} c0={1} r1={1} c1={2} color={C.violet} o={ease(f, l(2, 0.2), 8) * (1 - ease(f, l(3), 6))} w={10} />
              <BlockBox cell={CW} r0={3} c0={4} r1={4} c1={4} color={C.amber} o={ease(f, l(2, 0.55), 8) * (1 - ease(f, l(3), 6))} w={10} />
            </>
          )}
          {f >= l(4) && (
            <g opacity={snakeO}>
              <polyline points={poly(upto)} fill="none" stroke={C.violet} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
              {prog > 0 && prog < 1 && <polygon points="0,-18 28,0 0,18" fill={C.violet} transform={`translate(${last[0]} ${last[1]}) rotate(${ang})`} />}
            </g>
          )}
          {/* spot numbers */}
          {f >= l(5) &&
            SNAKE.map(([r, c], i) => {
              const odd = (i + 1) % 2 === 1;
              const isHole = hole && r === 3 && c === 3;
              return (
                <Lbl key={i} x={(c - 1) * CW + 26} y={(r - 1) * CW + 26} text={String(i + 1)} size={42} color={f >= l(7) ? C.ink : odd && oddHl > 0 ? '#ffd34d' : odd ? '#fff' : C.ink} o={isHole ? 0 : ease(f, l(5, 0.02) + i * 3, 6) * (f >= l(7) ? 0.85 : 1)} />
              );
            })}
        </Board>
      </Stage>
      {/* idx 1: counters */}
      <Win a={l(1, 0.3)} b={l(4)} x={860} y={210}>
        <div style={{ fontSize: 56, fontWeight: 900 }}><span style={sw(DARK)} /> 13 dark</div>
      </Win>
      <Win a={l(1, 0.62)} b={l(4)} x={860} y={300}>
        <div style={{ fontSize: 56, fontWeight: 900 }}><span style={sw(LIGHT, true)} /> 12 light</div>
      </Win>
      <Win a={l(2, 0.2)} b={l(3)} x={860} y={440} w={960}>
        <div style={{ fontSize: 52, fontWeight: 800 }}>domino: <span style={sw(DARK)} /> 1 dark + <span style={sw(LIGHT, true)} /> 1 light</div>
      </Win>
      <Win a={l(3, 0.15)} b={l(4)} x={860} y={440} w={1000}>
        <Tex tex={'12 \\text{ dominoes} \\to 12 \\text{ dark}'} size={62} />
      </Win>
      <Win a={l(3, 0.5)} b={l(4)} x={860} y={560} w={960}>
        <Pill x={0} y={0} color={C.violet} style={{ position: 'relative', fontSize: 50 }}>hole must be dark</Pill>
      </Win>
      <Win a={l(5, 0.15)} b={l(6)} x={860} y={300} w={960}>
        <div style={{ fontSize: 54, fontWeight: 900, color: C.violet }}>dark squares = odd spots</div>
      </Win>
      <Win a={l(6, 0.2)} b={l(8)} x={860} y={300} w={960}>
        <div style={{ fontSize: 54, fontWeight: 900 }}>
          <span style={{ color: C.violet }}>12</span> + <span style={{ color: C.violet }}>12</span> <span style={{ color: C.muted, fontSize: 44 }}>(both even)</span>
        <div style={{ fontSize: 40, fontWeight: 800, marginTop: 14 }}>
          odd spot k: <span style={{ color: C.violet }}>(k − 1)</span> + <span style={{ color: C.violet }}>(25 − k)</span>, both even
        </div>
        </div>
      </Win>
      {split && null}
      <Answer x={1340} y={420} value="13" start={ans} chime={CHIME} />
      <Win a={l(9, 0.1)} x={860} y={600} w={940} style={{ opacity: l9 }}>
        <div style={{ background: C.card, border: `6px solid ${l9g > 0.5 ? C.green : C.red}`, borderRadius: 26, padding: '14px 34px', fontSize: 52, fontWeight: 900, color: l9g > 0.5 ? C.green : C.red, boxShadow: '0 8px 30px rgba(30,40,80,0.10)', whiteSpace: 'nowrap' }}>
          {l9g > 0.5 ? (
            <>
              Choice D · 13: with dominoes <CheckSvg size={44} color={C.green} />
            </>
          ) : (
            <>Choice D · 13: dark squares</>
          )}
        </div>
      </Win>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Board x={LEFT.x} y={LEFT.y}>
          <StarLayer cell={CW} start={(i) => 4 + i * 2} />
        </Board>
      </Stage>
      <Win a={l(0, 0.15)} x={860} y={210} w={960}>
        <div style={{ background: C.card, borderRadius: 28, padding: '28px 40px', fontSize: 56, fontWeight: 900, color: C.violet, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', lineHeight: 1.3 }}>
          Mark squares so that no tile can cover two of them.
        </div>
      </Win>
      <Win a={l(1, 0.2)} x={900} y={440}>
        <Tex tex={'9 > 8'} size={130} />
      </Win>
      <Win a={l(1, 0.5)} x={900} y={620} w={960}>
        <div style={{ fontSize: 46, fontWeight: 800, whiteSpace: 'nowrap' }}>more marks than tiles → hole on a mark</div>
      </Win>
      <SignOff start={l(2, 0.1)} text="Keep that pencil moving!" />
      {void f}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-stars': Sol1Stars,
  'sol1-count': Sol1Count,
  'sol2-build': Sol2Build,
  'sol2-answer': Sol2Answer,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the puzzle, three tiles placed, a "?" hole; no stars, no answer.
export const Thumb: React.FC = () => {
  const K = 95;
  const tiles: TileSpec[] = [
    { cells: [[4, 1], [5, 1], [5, 2]], fill: '#f2a24d', start: -100 },
    { cells: [[4, 2], [4, 3], [5, 3]], fill: '#6fb1ea', start: -100 },
    { cells: [[1, 1], [1, 2], [2, 1]], fill: '#a58df0', start: -100 },
  ];
  const [qx, qy] = ctr(K, 2, 4);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Cut Which', <span style={{ color: C.violet }}>Square?</span>]}>
      <svg viewBox="0 0 490 490" style={{ width: '100%', height: '100%' }}>
        <Board x={6} y={6} cell={K} hole={[2, 4]} tiles={tiles}>
          <Lbl x={qx} y={qy + 3} text="?" color="#fff" size={78} />
        </Board>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
