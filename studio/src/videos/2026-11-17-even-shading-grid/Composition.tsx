import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Mark, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-17-even-shading-grid';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const NEVER = 1e9;
const AMBER = '#f59f00';
const LIGHT = '#f1f3f5';
const EDGE = '#c9ced6';
type Cell = [number, number];

// ---------- geometry ----------
type Geo = { ox: number; oy: number; cs: number; gp: number; rows: number; cols: number };
const G0: Geo = { ox: 300, oy: 190, cs: 170, gp: 6, rows: 3, cols: 3 };
const GS: Geo = { ox: 140, oy: 190, cs: 130, gp: 6, rows: 3, cols: 3 }; // shrunk grid (rows / three-rows)
const GT: Geo = { ox: 140, oy: 280, cs: 130, gp: 6, rows: 3, cols: 3 }; // traps
const GV: Geo = { ox: 200, oy: 260, cs: 150, gp: 6, rows: 3, cols: 4 }; // 3 by 4 variant
const cp = (g: Geo, r: number, c: number): [number, number] => [g.ox + c * (g.cs + g.gp), g.oy + r * (g.cs + g.gp)];
const cc = (g: Geo, r: number, c: number): [number, number] => { const [x, y] = cp(g, r, c); return [x + g.cs / 2, y + g.cs / 2]; };
const bump = (f: number, s: number, d = 14) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
const sh = (f: number, on: number, off = NEVER) => ease(f, on, 6) * (1 - ease(f, off, 6));
const has = (list: Cell[]) => (r: number, c: number) => list.some(([a, b]) => a === r && b === c);

// worked example: block ■■ / ■□, forced the rest -> ■■□ / ■□■ / □■■
const EX = [[1, 1, 0], [1, 0, 1], [0, 1, 1]];
const BLOCK: Cell[] = [[0, 0], [0, 1], [1, 0], [1, 1]];
const FORCED: Cell[] = [[0, 2], [1, 2], [2, 0], [2, 1], [2, 2]];

type Step<T> = [number, T];
const seq = <T,>(f: number, steps: Step<T>[]): { v: T; t: number } | null => {
  let out: { v: T; t: number } | null = null;
  for (const [t, v] of steps) if (f >= t) out = { v, t };
  return out;
};

// ---------- svg pieces ----------
type GridP = { g: Geo; pick?: (r: number, c: number) => number; dim?: (r: number, c: number) => number; glow?: (r: number, c: number) => number; op?: number };
const Grid: React.FC<GridP> = ({ g, pick = () => 0, dim = () => 0, glow = () => 0, op = 1 }) => (
  <g opacity={op}>
    {range(g.rows).map((r) => range(g.cols).map((c) => {
      const [x, y] = cp(g, r, c);
      const p = pick(r, c), d = dim(r, c), gl = glow(r, c);
      const mx = x + g.cs / 2, my = y + g.cs / 2;
      return (
        <g key={`${r}-${c}`}>
          <rect x={x} y={y} width={g.cs} height={g.cs} rx={g.cs > 80 ? 10 : 5} fill={LIGHT} stroke={EDGE} strokeWidth={g.cs > 80 ? 3 : 2} />
          {d > 0 && <rect x={x} y={y} width={g.cs} height={g.cs} rx={10} fill="#c3c8d2" opacity={d * 0.8} />}
          {gl > 0 && <rect x={x} y={y} width={g.cs} height={g.cs} rx={10} fill={C.violet} opacity={gl * 0.4} />}
          {p > 0 && <rect x={x} y={y} width={g.cs} height={g.cs} rx={g.cs > 80 ? 10 : 5} fill={C.primary} opacity={Math.min(1, p)} transform={`translate(${mx} ${my}) scale(${0.9 + 0.1 * Math.min(1, p)}) translate(${-mx} ${-my})`} />}
        </g>
      );
    }))}
  </g>
);

const Frame: React.FC<{ g: Geo; r0: number; c0: number; r1: number; c1: number; color?: string; op?: number; w?: number; dash?: boolean; pad?: number }> = ({ g, r0, c0, r1, c1, color = C.violet, op = 1, w = 9, dash, pad = 5 }) => {
  if (op <= 0) return null;
  const [x0, y0] = cp(g, r0, c0);
  const [x1, y1] = cp(g, r1, c1);
  return <rect x={x0 - pad} y={y0 - pad} width={x1 + g.cs - x0 + 2 * pad} height={y1 + g.cs - y0 + 2 * pad} rx={16} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash ? '16 10' : undefined} opacity={op} />;
};

const LShape: React.FC<{ g: Geo; op?: number }> = ({ g, op = 1 }) => {
  if (op <= 0) return null;
  const [x0, y0] = cp(g, 0, 0);
  const [x2, y2] = cp(g, 2, 2);
  const e = g.cs, p = 5;
  const d = `M ${x0 - p} ${y0 - p} H ${x2 + e + p} V ${y0 + e + p} H ${x0 + e + p} V ${y2 + e + p} H ${x0 - p} Z`;
  return <path d={d} fill="none" stroke={C.violet} strokeWidth={9} strokeLinejoin="round" opacity={op} />;
};

/** Forced square: amber dashed outline, plus a padlock once it is settled. */
const Forced: React.FC<{ g: Geo; r: number; c: number; dash?: number; lock?: number }> = ({ g, r, c, dash = 1, lock = 0 }) => {
  const [x, y] = cp(g, r, c);
  const s = g.cs * 0.2;
  const lx = x + g.cs - s - 12, ly = y + 10;
  return (
    <g>
      {dash > 0 && <rect x={x + 3} y={y + 3} width={g.cs - 6} height={g.cs - 6} rx={10} fill="none" stroke={AMBER} strokeWidth={6} strokeDasharray="14 9" opacity={dash} />}
      {lock > 0 && (
        <g opacity={lock}>
          <path d={`M ${lx + s * 0.2} ${ly + s * 0.5} V ${ly + s * 0.3} a ${s * 0.3} ${s * 0.3} 0 0 1 ${s * 0.6} 0 V ${ly + s * 0.5}`} fill="none" stroke={AMBER} strokeWidth={5} strokeLinecap="round" />
          <rect x={lx} y={ly + s * 0.45} width={s} height={s * 0.65} rx={5} fill={AMBER} stroke="#fff" strokeWidth={2} />
        </g>
      )}
    </g>
  );
};

const Tick: React.FC<{ x: number; y: number; s: number; color?: string; w?: number }> = ({ x, y, s, color = '#fff', w = 5 }) => (
  <path d={`M ${x - 0.17 * s} ${y} L ${x - 0.05 * s} ${y + 0.12 * s} L ${x + 0.18 * s} ${y - 0.13 * s}`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
);
const XMark: React.FC<{ x: number; y: number; d: number; color?: string; w?: number }> = ({ x, y, d, color = '#fff', w = 5 }) => (
  <g stroke={color} strokeWidth={w} strokeLinecap="round"><line x1={x - d} y1={y - d} x2={x + d} y2={y + d} /><line x1={x + d} y1={y - d} x2={x - d} y2={y + d} /></g>
);
const BigX: React.FC<{ x: number; y: number; r?: number; op?: number }> = ({ x, y, r = 30, op = 1 }) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <circle cx={x} cy={y} r={r} fill="#fff" stroke={C.red} strokeWidth={6} />
      <XMark x={x} y={y} d={r * 0.4} color={C.red} w={8} />
    </g>
  );

type BS = { v: string; k: 'ok' | 'bad' | 'q' } | null;
const ok = (v: string): BS => ({ v, k: 'ok' });
const bad = (v: string): BS => ({ v, k: 'bad' });
const Q: BS = { v: '?', k: 'q' };

const Badge: React.FC<{ x: number; y: number; b: { v: BS; t: number } | null; r?: number; extra?: number }> = ({ x, y, b, r = 30, extra = 1 }) => {
  const f = useCurrentFrame();
  if (!b || !b.v) return null;
  const { v, k } = b.v;
  const col = k === 'ok' ? C.green : k === 'bad' ? C.red : '#9aa1b0';
  const sc = (0.5 + 0.5 * ease(f, b.t, 6)) * (1 + 0.25 * bump(f, b.t, 12)) * extra;
  return (
    <g transform={`translate(${x} ${y}) scale(${sc}) translate(${-x} ${-y})`} opacity={ease(f, b.t, 4)}>
      <circle cx={x} cy={y} r={r} fill={col} stroke="#fff" strokeWidth={3} />
      <text x={x} y={y + 2} fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.25} fill="#fff" textAnchor="middle" dominantBaseline="middle">{v}</text>
      {k !== 'q' && (
        <g>
          <circle cx={x + r * 0.78} cy={y - r * 0.78} r={r * 0.42} fill="#fff" stroke={col} strokeWidth={3} />
          {k === 'ok' ? <Tick x={x + r * 0.78} y={y - r * 0.78} s={r * 1.2} color={col} w={4} /> : <XMark x={x + r * 0.78} y={y - r * 0.78} d={r * 0.16} color={col} w={4} />}
        </g>
      )}
    </g>
  );
};
const RowBadge: React.FC<{ g: Geo; r: number; b: { v: BS; t: number } | null; extra?: number }> = ({ g, r, b, extra }) => {
  const [, y] = cp(g, r, 0);
  return <Badge x={g.ox + g.cols * (g.cs + g.gp) + 46} y={y + g.cs / 2} b={b} r={g.cs > 150 ? 32 : 28} extra={extra} />;
};
const ColBadge: React.FC<{ g: Geo; c: number; b: { v: BS; t: number } | null; extra?: number }> = ({ g, c, b, extra }) => {
  const [x] = cp(g, 0, c);
  return <Badge x={x + g.cs / 2} y={g.oy + g.rows * (g.cs + g.gp) + 40} b={b} r={g.cs > 150 ? 32 : 28} extra={extra} />;
};

const PDot: React.FC<{ g: Geo; r: number; c: number; op?: number }> = ({ g, r, c, op = 1 }) => {
  const [x, y] = cc(g, r, c);
  return op <= 0 ? null : <circle cx={x} cy={y} r={g.cs * 0.17} fill={C.violet} opacity={op} stroke="#fff" strokeWidth={3} />;
};

/** Small grid for lists of shapes. */
const Mini: React.FC<{ x: number; y: number; picks: Cell[]; cs?: number; rows?: number; cols?: number; op?: number; ring?: string; cross?: number }> = ({ x, y, picks, cs = 40, rows = 3, cols = 3, op = 1, ring, cross = 0 }) => {
  if (op <= 0) return null;
  const gp = Math.max(3, Math.round(cs / 10));
  const g: Geo = { ox: x, oy: y, cs, gp, rows, cols };
  const w = cols * cs + (cols - 1) * gp, h = rows * cs + (rows - 1) * gp;
  const pk = has(picks);
  return (
    <g opacity={op}>
      <Grid g={g} pick={(r, c) => (pk(r, c) ? 1 : 0)} />
      {ring && <rect x={x - 8} y={y - 8} width={w + 16} height={h + 16} rx={12} fill="none" stroke={ring} strokeWidth={6} />}
      {cross > 0 && <g opacity={cross}><XMark x={x + w / 2} y={y + h / 2} d={Math.min(w, h) * 0.4} color={C.red} w={8} /></g>}
    </g>
  );
};

// ---------- html pieces ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number }> = ({ x, y, tex, start, size = 64, color = C.ink, out = NEVER }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * (1 - ease(f, out, 10)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Lab: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; w?: number; out?: number; weight?: number; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, w = 900, out = NEVER, weight = 900, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <Text x={x} y={y} w={w} size={size} weight={weight} color={color} style={{ ...s, opacity: (s.opacity as number) * (1 - ease(f, out, 10)), whiteSpace: 'nowrap' }}>
      {children}
    </Text>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; border?: string; start?: number; out?: number; children?: React.ReactNode }> = ({ x, y, w, h, border, start = 0, out = NEVER, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return s <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 26, boxShadow: '0 8px 28px rgba(30,40,80,0.08)', border: border ? `6px solid ${border}` : undefined, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, s)})`, opacity: 1 - ease(f, out, 10) }}>
      {children}
    </div>
  );
};

type Hi = { kind: 'ok' | 'bad'; from: number };
const ChoiceRow: React.FC<{ x: number; y: number; start?: (i: number) => number; hi?: Record<number, Hi> }> = ({ x, y, start = () => 0, hi = {} }) => {
  const f = useCurrentFrame();
  const vals = ['7', '8', '15', '16', '31'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12 }}>
      {vals.map((v, i) => {
        const h = hi[i];
        const p = h ? ease(f, h.from, 10) : 0;
        const col = h ? (h.kind === 'ok' ? C.green : C.red) : C.line;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), position: 'relative', background: h?.kind === 'ok' && p > 0.5 ? C.green : C.card, color: h?.kind === 'ok' && p > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 18px', fontSize: 56, fontWeight: 800, border: `5px solid ${p > 0 ? col : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: 34, marginRight: 8, opacity: 0.7 }}>{'ABCDE'[i]}</span>
            {v}
            {h?.kind === 'bad' && p > 0 && (
              <svg width={44} height={44} viewBox="0 0 44 44" style={{ position: 'absolute', right: -14, top: -22, opacity: p }}>
                <circle cx={22} cy={22} r={20} fill={C.red} />
                <XMark x={22} y={22} d={8} w={6} />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const QTEXT = (m?: { g?: number; s?: number; t?: number; e?: number }) => (
  <>
    In how many ways can you shade <Mark on={m?.s ?? NEVER}>at least one square</Mark> of a <Mark on={m?.g ?? NEVER}>3-by-3 grid</Mark> so that <Mark on={m?.t ?? NEVER}>every row and every column</Mark> has an <Mark on={m?.e ?? NEVER}>even number of shaded squares</Mark>?
  </>
);

// pattern lists
const PATS: Cell[][] = range(16).map((i) => BLOCK.filter((_, k) => (i >> k) & 1));
const mini2 = (x: number, y: number, i: number, op = 1, ring?: string, cross = 0) => <Mini key={i} x={x} y={y} cs={34} rows={2} cols={2} picks={PATS[i]} op={op} ring={ring} cross={cross} />;
const PAIRS: [number, number][] = [[0, 1], [0, 2], [1, 2]];
const NINE: Cell[][] = PAIRS.flatMap((rp) => PAIRS.map((cp2) => rp.flatMap((r) => cp2.map((c) => [r, c] as Cell))));
const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const SIX: Cell[][] = PERMS.map((p) => range(3).flatMap((r) => range(3).filter((c) => p[r] !== c).map((c) => [r, c] as Cell)));

const exPick = (r: number, c: number) => EX[r][c];

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (t: number) => at(scene, 0, t);
  const blk = (r: number, c: number) => (r * 2 + c < 3 ? sh(f, L(0.3) + (r * 2 + c) * 5) : 0);
  const order = [[1, 2], [2, 1], [2, 2]];
  const fp = (r: number, c: number) => {
    const k = order.findIndex(([a, b]) => a === r && b === c);
    return k < 0 ? 0 : sh(f, L(0.55) + (k + 2) * 6);
  };
  const pulse = (r: number, c: number) => (r < 2 && c < 2 ? bump(f, L(0.28), 14) : 0);
  const chip = pop(f, L(0.55));
  const q = ease(f, L(0.88), 8);
  return (
    <>
      <Stage>
        <Grid g={G0} pick={(r, c) => (r < 2 && c < 2 ? blk(r, c) : fp(r, c))} glow={pulse} />
        <Frame g={G0} r0={0} c0={0} r1={1} c1={1} />
      </Stage>
      <div style={{ position: 'absolute', left: 1000, top: 300, transform: `scale(${Math.min(1, chip)})`, transformOrigin: 'left center' }}>
        <Tex tex={`\\textcolor{#7b61ff}{4} \\to 9${q > 0.5 ? '\\;?' : ''}`} size={130} />
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const clear = 1 - ease(f, 2, 14);
  const pulse = (r: number, c: number) => bump(f, L(0, 0.5) + (r * 3 + c) * 4, 12);
  const qs = ease(f, L(2, 0.3), 8);
  return (
    <>
      <Stage>
        <Grid g={G0} pick={(r, c) => EX[r][c] * clear} glow={pulse} />
        <Frame g={G0} r0={0} c0={0} r1={1} c1={1} op={clear} />
        {range(3).map((i) => <RowBadge key={`r${i}`} g={G0} r={i} b={seq(f, [[L(2, 0.3) + i * 3, Q]])} />)}
        {range(3).map((i) => <ColBadge key={`c${i}`} g={G0} c={i} b={seq(f, [[L(2, 0.3) + i * 3 + 9, Q]])} />)}
      </Stage>
      <div style={{ opacity: qs * 0 }} />
      <Card x={1000} y={150} w={860} h={420} start={0}>
        <div style={{ width: 790, fontSize: 48, fontWeight: 600, lineHeight: 1.32 }}>
          {QTEXT({ g: L(0, 0.6), s: L(1, 0.3), t: L(2, 0.2), e: L(2, 0.5) })}
        </div>
      </Card>
      <ChoiceRow x={1000} y={610} start={(i) => 4 + i * 3} />
    </>
  );
};

const Strip: React.FC<{ x: number; y: number; shaded: number[]; cs?: number }> = ({ x, y, shaded, cs = 120 }) => {
  const g: Geo = { ox: x, oy: y, cs, gp: 6, rows: 1, cols: 3 };
  return <Grid g={g} pick={(_, c) => (shaded.includes(c) ? 1 : 0)} />;
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const stripState = seq<{ s: number[]; b: BS }>(f, [
    [L(0, 0.15), { s: [], b: ok('0') }],
    [L(0, 0.5), { s: [1, 2], b: ok('2') }],
    [L(1, 0.05), { s: [1], b: bad('1') }],
    [L(1, 0.3), { s: [0, 1, 2], b: bad('3') }],
  ]);
  const stripOp = ease(f, L(0, 0.1), 8) * (1 - ease(f, L(1, 0.58), 8));
  const flash = (t: number) => bump(f, t, 14);
  const t1 = L(1, 0.7);
  const stamp = ease(f, L(2, 0.5), 8);
  const rowB = (i: number) => seq<BS>(f, [[L(1, 0.7) + i * 3 - 100 > 0 ? 0 : 0, Q], [L(2, 0.05), ok('0')]]);
  return (
    <>
      <Stage>
        <Grid g={G0} />
        {range(3).map((i) => <RowBadge key={`r${i}`} g={G0} r={i} b={rowB(i)} extra={1 + 0.35 * flash(t1)} />)}
        {range(3).map((i) => <ColBadge key={`c${i}`} g={G0} c={i} b={rowB(i)} extra={1 + 0.35 * flash(t1 + 12)} />)}
        <g opacity={stripOp}>
          <Strip x={1000} y={300} shaded={stripState?.v.s ?? []} />
          <Badge x={1000 + 3 * 126 + 50} y={360} b={stripState ? { v: stripState.v.b, t: stripState.t } : null} r={36} />
        </g>
        <g opacity={stamp}>
          <XMark x={G0.ox + 261} y={G0.oy + 261} d={150} color={C.red} w={26} />
        </g>
      </Stage>
      <Lab x={1000} y={450} start={L(0, 0.55)} size={56} color={C.primary} out={L(1, 0.3)}>even = 0 or 2</Lab>
      <Lab x={1000} y={450} start={L(1, 0.4)} size={56} color={C.red} out={L(1, 0.58)}>odd = 1 or 3</Lab>
      <Lab x={1000} y={300} start={L(1, 0.7)} size={56} color={C.violet} out={L(2, 0)}>3 rows</Lab>
      <Lab x={1000} y={380} start={L(1, 0.82)} size={56} color={C.violet} out={L(2, 0)}>3 columns</Lab>
      <Lab x={1000} y={300} start={L(2, 0.35)} size={56} color={C.red}>blank grid: doesn't count</Lab>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  if (variant) {
    const g: Geo = { ox: 140, oy: 500, cs: 100, gp: 5, rows: 3, cols: 4 };
    return (
      <>
        <Card x={110} y={150} w={1150} h={300} start={0}>
          <div style={{ width: 1070, fontSize: 46, fontWeight: 600, lineHeight: 1.4 }}>
            In how many ways can you shade at least one square of a grid 3 rows tall and 4 columns wide so that every row and every column has an even number of shaded squares?
          </div>
        </Card>
        <Stage><Grid g={g} /></Stage>
        <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
      </>
    );
  }
  return (
    <>
      <Card x={110} y={150} w={1150} h={330} start={0}>
        <div style={{ width: 1060, fontSize: 46, fontWeight: 600, lineHeight: 1.4 }}>{QTEXT()}</div>
      </Card>
      <ChoiceRow x={110} y={540} />
      <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
    </>
  );
};

// ---- Solution 1 ----

const FORCED_SHADE = (f: number, ts: Record<string, number>) => (r: number, c: number) => {
  if (r < 2 && c < 2) return 0;
  const t = ts[`${r}${c}`];
  return t === undefined ? 0 : sh(f, t);
};

const Free: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const blockOn = (r: number, c: number) => (r * 2 + c < 3 ? sh(f, L(1, 0.5 + (r * 2 + c) * 0.1)) : 0);
  const fts = { '12': L(3, 0.45), '21': L(4, 0.75), '22': L(5, 0.45) };
  const fs = FORCED_SHADE(f, fts);
  const lockT: Record<string, number> = { '02': L(2, 0.5), '12': L(3, 0.45), '20': L(4, 0.25), '21': L(4, 0.75), '22': L(5, 0.45) };
  const dashT = L(1, 0.85);
  const rb: (BS | null)[][] = [];
  void rb;
  return (
    <>
      <Stage>
        <Grid g={G0} pick={(r, c) => (r < 2 && c < 2 ? blockOn(r, c) : fs(r, c))} />
        <Frame g={G0} r0={0} c0={0} r1={1} c1={1} op={ease(f, L(1, 0.05), 8)} />
        {FORCED.map(([r, c]) => <Forced key={`${r}${c}`} g={G0} r={r} c={c} dash={ease(f, dashT, 8)} lock={ease(f, lockT[`${r}${c}`] ?? NEVER, 6)} />)}
        <RowBadge g={G0} r={0} b={seq<BS>(f, [[L(2, 0.15), ok('2')]])} />
        <RowBadge g={G0} r={1} b={seq<BS>(f, [[L(3, 0.1), bad('1')], [L(3, 0.5), ok('2')]])} />
        <RowBadge g={G0} r={2} b={seq<BS>(f, [[L(5, 0.1), bad('1')], [L(5, 0.5), ok('2')]])} />
        <ColBadge g={G0} c={0} b={seq<BS>(f, [[L(4, 0.05), ok('2')]])} />
        <ColBadge g={G0} c={1} b={seq<BS>(f, [[L(4, 0.5), bad('1')], [L(4, 0.78), ok('2')]])} />
        <ColBadge g={G0} c={2} b={seq<BS>(f, [[L(5, 0.0), Q]])} />
        {/* legend */}
        <g opacity={ease(f, L(0, 0.2), 8)}>
          <rect x={1004} y={206} width={56} height={56} rx={10} fill="none" stroke={C.violet} strokeWidth={8} />
          <rect x={1004} y={296} width={56} height={56} rx={10} fill="none" stroke={AMBER} strokeWidth={6} strokeDasharray="12 8" />
        </g>
      </Stage>
      <Lab x={1090} y={200} start={L(0, 0.2)} size={56} color={C.violet}>free</Lab>
      <Lab x={1090} y={290} start={L(0, 0.35)} size={56} color={AMBER}>forced</Lab>
      <Lab x={1000} y={420} start={L(1, 0.2)} size={52} color={C.violet}>2-by-2 block</Lab>
      <Lab x={1000} y={520} start={L(4, 0.05)} size={56} out={L(4, 0.5)}>column one</Lab>
      <Lab x={1000} y={520} start={L(4, 0.5)} size={56} out={L(5, 0)}>column two</Lab>
    </>
  );
};

const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pulse = 0.5 + 0.5 * Math.sin(f / 5);
  const rowOut = 1 - ease(f, L(1, 0.1), 10);
  const colOk = seq<BS>(f, [[L(0, 0.0), Q], [L(2, 0.75), ok('2')]]);
  const outA = L(3, 0);
  const a = pop(f, L(3, 0.1));
  const b = pop(f, L(3, 0.6));
  return (
    <>
      <Stage>
        <Grid g={G0} pick={exPick} />
        <Frame g={G0} r0={0} c0={0} r1={1} c1={1} />
        {FORCED.map(([r, c]) => <Forced key={`${r}${c}`} g={G0} r={r} c={c} lock={1} />)}
        <g opacity={rowOut}>
          {range(3).map((i) => <RowBadge key={i} g={G0} r={i} b={{ v: ok('2'), t: -100 }} />)}
        </g>
        <ColBadge g={G0} c={0} b={{ v: ok('2'), t: L(2, 0.2) - 200 }} extra={1 + 0.25 * bump(f, L(2, 0.2))} />
        <ColBadge g={G0} c={1} b={{ v: ok('2'), t: L(2, 0.3) - 200 }} extra={1 + 0.25 * bump(f, L(2, 0.35))} />
        <ColBadge g={G0} c={2} b={colOk} extra={1 + 0.5 * bump(f, 0, 30) * (colOk?.v?.k === 'q' ? 1 : 0)} />
        <Frame g={G0} r0={0} c0={2} r1={2} c1={2} op={bump(f, L(0, 0.05), 40) * (0.5 + 0.5 * pulse)} color={C.red} />
        {/* second example */}
        <g opacity={ease(f, L(3, 0.55), 10)}>
          <Mini x={1000} y={470} cs={50} rows={2} cols={2} picks={[[0, 0]]} />
          <text x={1150} y={545} fontFamily={NUNITO} fontWeight={900} fontSize={64} fill={C.ink} textAnchor="middle">→</text>
          <Mini x={1220} y={455} cs={50} picks={[[0, 0], [0, 2], [2, 0], [2, 2]]} />
        </g>
      </Stage>
      <Lab x={1000} y={300} start={L(0, 0.3)} size={56} color={C.red} out={L(1, 0.1)}>never made sure of that!</Lab>
      <Eq x={1000} y={290} tex="\text{even} + \text{even} + \text{even}" start={L(1, 0.2)} size={56} out={outA} />
      <Eq x={1000} y={370} tex="= \; \text{even total}" start={L(1, 0.5)} size={56} out={outA} />
      <Eq x={1000} y={470} tex="- \; \text{column 1: even}" start={L(2, 0.15)} size={56} out={outA} />
      <Eq x={1000} y={550} tex="- \; \text{column 2: even}" start={L(2, 0.35)} size={56} out={outA} />
      <Eq x={1000} y={630} tex="= \; \text{column 3: even}" start={L(2, 0.7)} size={56} color={C.primary} out={outA} />
      <div style={{ position: 'absolute', left: 1000, top: 250, display: 'flex', alignItems: 'center', gap: 20, transform: `scale(${Math.min(1, a)})`, transformOrigin: 'left center' }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 22, padding: '10px 26px', fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap' }}>block pattern</div>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.ink }}>⇄</div>
        <div style={{ background: C.primary, color: '#fff', borderRadius: 22, padding: '10px 26px', fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap' }}>good grid</div>
      </div>
      <div style={{ opacity: b * 0 }} />
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const clear = 1 - ease(f, L(2, 0.3), 10);
  const px = (i: number): [number, number] => [1000 + (i % 8) * 92, 540 + Math.floor(i / 8) * 100];
  const lastT = L(3, 0.8);
  return (
    <>
      <Stage>
        <Grid g={G0} pick={(r, c) => EX[r][c] * clear} />
        <Frame g={G0} r0={0} c0={0} r1={1} c1={1} />
        {BLOCK.map(([r, c]) => {
          const [x, y] = cp(G0, r, c);
          const p = pop(f, L(0, 0.05) + (r * 2 + c) * 5);
          return (
            <g key={`${r}${c}`} opacity={Math.min(1, p)}>
              <circle cx={x + G0.cs - 34} cy={y + 34} r={28} fill={C.violet} stroke="#fff" strokeWidth={3} />
              <text x={x + G0.cs - 34} y={y + 36} fontFamily={NUNITO} fontWeight={900} fontSize={36} fill="#fff" textAnchor="middle" dominantBaseline="middle">2</text>
            </g>
          );
        })}
        {range(16).map((i) => {
          const [x, y] = px(i);
          return mini2(x, y, i, pop(f, L(0, 0.35) + i * 4) > 0.3 ? 1 : 0, i === 0 ? seq(f, [[L(2, 0.2), C.red]])?.v : undefined, i === 0 ? ease(f, L(2, 0.6), 8) : 0);
        })}
      </Stage>
      <Lab x={1000} y={210} start={L(0, 0.1)} size={52} color={C.violet}>each one: shaded or blank</Lab>
      <Eq x={1000} y={300} tex="2 \times 2 \times 2 \times 2 = 16" start={L(1, 0.25)} size={64} />
      <Eq x={1000} y={405} tex={f >= L(3, 0.5) ? '16 - 1 = \\textcolor{#21c45d}{15}' : '16 - 1 ='} start={L(3, 0.05)} size={64} />
      <Lab x={1420} y={414} start={lastT} size={52} color={C.green}>Choice C</Lab>
      <Chime start={lastT} />
    </>
  );
};

// ---- Solution 2 ----

const rowsGeo = (f: number, start: number): Geo => {
  const e = ease(f, start, 20);
  return { ox: 300 - 160 * e, oy: 190, cs: 170 - 40 * e, gp: 6, rows: 3, cols: 3 };
};

const Rows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = rowsGeo(f, L(0, 0.05));
  const set = seq<Cell[]>(f, [
    [L(2, 0.2), [[0, 0], [0, 1]]],
    [L(3, 0.05), []],
    [L(3, 0.15), [[0, 0], [0, 2]]],
    [L(3, 0.35), [[0, 0], [0, 2], [1, 0], [1, 1]]],
    [L(3, 0.62), [[0, 0], [0, 2], [1, 0], [1, 2]]],
    [L(4, 0), [[0, 0], [0, 2], [1, 0], [1, 2]]],
  ]);
  const hp = has(set?.v ?? []);
  const cb = (i: number) =>
    seq<BS>(f, [
      [L(2, 0.45), i < 2 ? bad('1') : null],
      [L(3, 0.0), null],
      [L(3, 0.4), i === 0 ? ok('2') : bad('1')],
      [L(3, 0.65), i === 1 ? ok('0') : ok('2')],
    ]);
  const strips: [number[], string | null][] = [[[], null], [[0, 1], null], [[0, 2], null], [[1, 2], null]];
  const out2 = L(3, 0);
  const out3 = L(4, 0);
  const rect = ease(f, L(3, 0.85), 10);
  return (
    <>
      <Stage>
        <Grid g={g} pick={(r, c) => (hp(r, c) ? 1 : 0)} />
        {range(3).map((c) => <ColBadge key={c} g={g} c={c} b={cb(c)} />)}
        <Frame g={g} r0={0} c0={0} r1={1} c1={2} op={rect} />
        <g opacity={ease(f, L(1, 0.05), 8) * (1 - ease(f, out3, 8))}>
          {strips.map(([s], i) => {
            const x = 760 + i * 230;
            const blankCell = i === 0 ? -1 : [2, 1, 0][i - 1];
            return (
              <g key={i}>
                <Strip x={x} y={280} shaded={s} cs={60} />
                {blankCell >= 0 && <rect x={x + blankCell * 66 - 4} y={276} width={68} height={68} rx={8} fill="none" stroke={AMBER} strokeWidth={5} opacity={ease(f, L(1, 0.5), 8)} />}
              </g>
            );
          })}
        </g>
        <g opacity={ease(f, L(2, 0.7), 8) * (1 - ease(f, out2, 8))}><BigX x={790} y={560} r={30} /></g>
        {/* nine minis */}
        {NINE.map((p, i) => <Mini key={i} x={760 + i * 106} y={540} cs={30} picks={p} op={pop(f, L(4, 0.72) + i * 3) > 0.3 ? 1 : 0} />)}
      </Stage>
      <Lab x={760} y={160} start={L(0, 0.2)} size={56} color={C.primary} out={L(4, 0)}>row by row</Lab>
      <Lab x={760} y={365} start={L(1, 0.3)} size={48} color={C.muted} w={200} out={out3}>blank</Lab>
      <Lab x={990} y={365} start={L(1, 0.45)} size={52} color={C.primary} w={700} out={out3}>leave one out: 3</Lab>
      <Lab x={760} y={440} start={L(2, 0.2)} size={56} color={C.primary} out={out2}>1 row not blank</Lab>
      <Lab x={850} y={530} start={L(2, 0.7)} size={64} color={C.red} out={out2}>0 ways</Lab>
      <Lab x={760} y={440} start={L(3, 0.0)} size={56} color={C.primary} out={out3}>2 rows not blank</Lab>
      <Lab x={760} y={210} start={L(4, 0.15)} size={56} color={C.violet}>pick 2 rows: 3 ways</Lab>
      <Lab x={760} y={290} start={L(4, 0.35)} size={56} color={C.violet}>pick 2 columns: 3 ways</Lab>
      <Eq x={760} y={380} tex="3 \times 3 = 9" start={L(4, 0.6)} size={64} />
      <Card x={1400} y={150} w={460} h={90} start={L(4, 0.85)}><div style={{ fontSize: 52, fontWeight: 800 }}>2 rows: 9</div></Card>
    </>
  );
};

const ThreeRows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = GS;
  const shadeOn = (r: number, c: number) => {
    const on = sh(f, L(0, 0.3) + r * 4, L(2, 0.0));
    const again = sh(f, L(3, 0.0) + r * 3);
    return EX[r][c] * Math.max(on, again);
  };
  const blanks: Cell[] = [[0, 2], [1, 1], [2, 0]];
  const dotsOn = (i: number) => ease(f, L(1, 0.55) + i * 5, 6) * (1 - ease(f, L(2, 0.0), 6));
  // dots stepping (line 2)
  const d0 = seq<number>(f, [[L(2, 0.05), 0], [L(2, 0.12), 1], [L(2, 0.2), 2]]);
  const d1 = seq<number>(f, [[L(2, 0.5), 0], [L(2, 0.58), 1]]);
  const d2 = seq<number>(f, [[L(2, 0.85), 0]]);
  const dropT = L(3, 0);
  const dimF = (r: number, c: number) => {
    const t0 = ease(f, L(2, 0.42), 8), t1 = ease(f, L(2, 0.8), 8);
    const base = (r === 1 && c === 2 ? t0 : 0) + (r === 2 && c === 2 ? t1 : 0) + (r === 2 && c === 1 ? t1 : 0);
    return Math.min(1, base) * (1 - ease(f, dropT, 8));
  };
  const lastT = L(4, 0.85);
  const colB: (i: number) => { v: BS; t: number } | null = (i) => seq<BS>(f, [[L(0, 0.3), Q], [L(1, 0.1) + i * 3, ok('2')], [L(2, 0.0), null]]);
  const rowB: (i: number) => { v: BS; t: number } | null = (i) => seq<BS>(f, [[L(0, 0.3) + i * 3, ok('2')], [L(2, 0.0), null]]);
  const dotFade = 1 - ease(f, dropT, 8);
  return (
    <>
      <Stage>
        <Grid g={g} pick={shadeOn} dim={dimF} />
        {range(3).map((i) => <RowBadge key={`r${i}`} g={g} r={i} b={rowB(i)} />)}
        {range(3).map((i) => <ColBadge key={`c${i}`} g={g} c={i} b={colB(i)} />)}
        {blanks.map(([r, c], i) => <PDot key={i} g={g} r={r} c={c} op={dotsOn(i)} />)}
        {d0 && <PDot g={g} r={0} c={d0.v} op={dotFade} />}
        {d1 && <PDot g={g} r={1} c={d1.v} op={dotFade} />}
        {d2 && <PDot g={g} r={2} c={d2.v} op={dotFade} />}
        {SIX.map((p, i) => <Mini key={i} x={760 + i * 106} y={470} cs={30} picks={p} op={pop(f, L(3, 0.55) + i * 5) > 0.3 ? 1 : 0} />)}
        {NINE.map((p, i) => <Mini key={`n${i}`} x={760 + i * 106} y={360} cs={30} picks={p} op={pop(f, L(5, 0.15) + i * 3) > 0.3 ? 1 : 0} />)}
      </Stage>
      <Lab x={760} y={160} start={L(0, 0.15)} size={52} color={C.primary}>3 rows not blank</Lab>
      <Eq x={760} y={240} tex="3 \times 2 = 6" start={L(0, 0.35)} size={60} out={L(2, 0)} />
      <Lab x={760} y={335} start={L(0, 0.6)} size={52} color={C.violet} out={L(1, 0.0)}>0 or 2 per column: 3 is odd</Lab>
      <Lab x={760} y={335} start={L(1, 0.5)} size={52} color={C.violet} out={L(2, 0.0)}>one blank per row, one per column</Lab>
      <Lab x={760} y={250} start={L(2, 0.05)} size={56} out={L(3, 0)}>top row: 3 spots</Lab>
      <Lab x={760} y={330} start={L(2, 0.45)} size={56} out={L(3, 0)}>next row: 2 left</Lab>
      <Lab x={760} y={410} start={L(2, 0.82)} size={56} out={L(3, 0)}>last row: 1</Lab>
      <Eq x={760} y={240} tex="3 \times 2 \times 1 = 6" start={L(3, 0.4)} size={60} out={L(4, 0.0)} />
      <Eq x={760} y={240} tex={f >= L(4, 0.55) ? '9 + 6 = \\textcolor{#21c45d}{15}' : '9 + 6 ='} start={L(4, 0.25)} size={60} />
      <Card x={1400} y={150} w={460} h={90} start={-100} out={L(5, 0)}><div style={{ fontSize: 52, fontWeight: 800 }}>2 rows: 9</div></Card>
      <Card x={1400} y={260} w={460} h={90} start={L(3, 0.8)} out={L(5, 0)}><div style={{ fontSize: 52, fontWeight: 800 }}>3 rows: 6</div></Card>
      <Lab x={760} y={590} start={L(5, 0.5)} size={52} color={C.primary}>see every shape</Lab>
      <Chime start={lastT} />
    </>
  );
};

// ---- traps ----

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = GT;
  const top = ease(f, L(1, 0.2), 8) * (1 - ease(f, L(3, 0), 8));
  const lsh = ease(f, L(3, 0.2), 8) * (1 - ease(f, L(5, 0), 8));
  const full = ease(f, L(5, 0.2), 8);
  const minisOp = (i: number) => (pop(f, L(0, 0.3) + i * 2) > 0.3 ? 1 : 0) * (1 - ease(f, L(1, 0), 8));
  const [, lbY] = cp(g, 0, 0);
  return (
    <>
      <Stage>
        <Grid g={g} pick={(r, c) => (r === 0 ? full : 0)} />
        <Frame g={g} r0={0} c0={0} r1={0} c1={2} op={top} />
        <LShape g={g} op={lsh} />
        <RowBadge g={g} r={0} b={seq<BS>(f, [[L(5, 0.4), bad('3')]])} />
        {range(16).map((i) => {
          const o = minisOp(i);
          return mini2(760 + (i % 8) * 92, 480 + Math.floor(i / 8) * 100, i, o, i === 0 && o > 0 ? C.red : undefined);
        })}
      </Stage>
      <ChoiceRow x={140} y={150} hi={{ 3: { kind: 'bad', from: L(0, 0.0) }, 0: { kind: 'bad', from: L(1, 0.0) }, 1: { kind: 'bad', from: L(2, 0.0) }, 4: { kind: 'bad', from: L(3, 0.0) } }} />
      <Lab x={760} y={300} start={L(0, 0.3)} size={56} color={C.red} out={L(1, 0)}>blank grid: not allowed</Lab>
      <Lab x={580} y={lbY + 40} start={L(1, 0.25)} size={52} color={C.violet} out={L(3, 0)} w={200}>free?</Lab>
      <Eq x={760} y={300} tex="2 \times 2 \times 2 - 1 = 7" start={L(1, 0.5)} size={64} out={L(2, 0)} />
      <Eq x={760} y={300} tex="2 \times 2 \times 2 = 8" start={L(2, 0.5)} size={64} out={L(3, 0)} />
      <Lab x={760} y={400} start={L(2, 0.7)} size={56} color={C.red} out={L(3, 0)}>blank grid left in</Lab>
      <Lab x={760} y={300} start={L(3, 0.7)} size={56} color={C.violet} out={L(4, 0)}>5 squares</Lab>
      <Eq x={760} y={300} tex="2 \times 2 \times 2 \times 2 \times 2 = 32" start={L(4, 0.15)} size={64} out={L(5, 0)} />
      <Eq x={760} y={400} tex="32 - 1 = 31" start={L(4, 0.6)} size={64} out={L(5, 0)} />
      <Lab x={760} y={300} start={L(5, 0.1)} size={52} color={C.red} out={L(6, 0)}>a full row must be even itself</Lab>
      <Card x={760} y={420} w={1000} h={330} start={L(6, 0.05)} border={C.primary}>
        <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.5, textAlign: 'left', width: 880 }}>
          <div style={fadeUp(f, L(6, 0.15))}><span style={{ color: C.violet }}>Find</span> the free squares.</div>
          <div style={fadeUp(f, L(6, 0.4))}><span style={{ color: AMBER }}>Check</span> the forced ones.</div>
          <div style={fadeUp(f, L(6, 0.65))}><span style={{ color: C.red }}>Remove</span> what's ruled out.</div>
        </div>
      </Card>
    </>
  );
};

// ---- variant ----

const Brackets: React.FC<{ op?: number }> = ({ op = 1 }) => {
  const g = GV;
  const x = g.ox + 4 * (g.cs + g.gp) + 6, y0 = g.oy, y1 = g.oy + 3 * (g.cs + g.gp) - g.gp;
  const by = y1 + 12, bx0 = g.ox, bx1 = g.ox + 4 * (g.cs + g.gp) - g.gp;
  return (
    <g opacity={op} stroke={C.muted} strokeWidth={5} fill="none" strokeLinecap="round">
      <path d={`M ${x} ${y0} h 14 V ${y1} h -14`} />
      <path d={`M ${bx0} ${by} v 14 H ${bx1} v -14`} />
    </g>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = GV;
  return (
    <>
      <Stage><Grid g={g} /><Brackets op={ease(f, L(0, 0.6), 10)} /></Stage>
      <Lab x={g.ox + 4 * (g.cs + g.gp) + 28} y={g.oy + 210} start={L(0, 0.6)} size={48} color={C.muted} w={200}>3 rows</Lab>
      <Lab x={g.ox + 130} y={g.oy + 3 * (g.cs + g.gp) + 18} start={L(0, 0.75)} size={48} color={C.muted} w={300}>4 columns</Lab>
      <Card x={1080} y={160} w={790} h={500} start={0}>
        <div style={{ width: 720, fontSize: 46, fontWeight: 600, lineHeight: 1.4 }}>
          In how many ways can you shade at least one square of a grid 3 rows tall and 4 columns wide so that every row and every column has an even number of shaded squares?
        </div>
      </Card>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = GV;
  const out = L(3, 0);
  const lockT: Record<string, number> = { '03': L(1, 0.15), '13': L(1, 0.25), '20': L(1, 0.55), '21': L(1, 0.63), '22': L(1, 0.71), '23': L(2, 0.15) };
  const lastT = L(3, 0.9);
  const [px, py] = cc(g, 2, 3);
  const pill = ease(f, L(2, 0.5), 8);
  return (
    <>
      <Stage>
        <Grid g={g} />
        <Frame g={g} r0={0} c0={0} r1={1} c1={2} op={ease(f, L(0, 0.1), 8)} />
        {Object.keys(lockT).map((k) => <Forced key={k} g={g} r={+k[0]} c={+k[1]} dash={ease(f, lockT[k], 6)} lock={ease(f, lockT[k], 6)} />)}
        <g opacity={pill}>
          <rect x={px - 85} y={py + 85} width={170} height={64} rx={32} fill={C.green} />
          <text x={px - 22} y={py + 119} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill="#fff" textAnchor="middle" dominantBaseline="middle">even</text>
          <Tick x={px + 52} y={py + 116} s={70} w={7} />
        </g>
      </Stage>
      <Lab x={1000} y={260} start={L(0, 0.1)} size={52} color={C.violet} out={out}>2 rows by 3 columns</Lab>
      <Eq x={1000} y={350} tex="2 \times 3 = 6 \text{ free squares}" start={L(0, 0.6)} size={56} out={out} />
      <Lab x={1000} y={450} start={L(1, 0.15)} size={52} color={AMBER} out={out}>forced by the row</Lab>
      <Lab x={1000} y={530} start={L(1, 0.55)} size={52} color={AMBER} out={out}>forced by the column</Lab>
      <Lab x={1000} y={610} start={L(2, 0.15)} size={52} color={AMBER} out={out}>the corner fixes the bottom row</Lab>
      <Lab x={1000} y={690} start={L(2, 0.55)} size={52} color={C.green} out={out}>even total</Lab>
      <Eq x={1000} y={300} tex="2 \times 2 \times 2 \times 2 \times 2 \times 2 = 64" start={L(3, 0.2)} size={56} />
      <Eq x={1000} y={400} tex={f >= L(3, 0.8) ? '64 - 1 = \\textcolor{#21c45d}{63}' : '64 - 1 ='} start={L(3, 0.55)} size={64} />
      <Chime start={lastT} />
    </>
  );
};

// ---- recap ----

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const out = fadeTo(f, L(2, 0.05));
  const small: Geo = { ox: 1400, oy: 190, cs: 50, gp: 5, rows: 3, cols: 3 };
  const small2: Geo = { ox: 1400, oy: 480, cs: 50, gp: 5, rows: 3, cols: 3 };
  return (
    <>
      <div style={{ opacity: out }}>
        <Card x={140} y={150} w={1150} h={230} start={L(0, 0.05)} border={C.primary}>
          <div style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.3, padding: '0 40px' }}>Find the squares you can set freely. Check the forced ones always work.</div>
        </Card>
        <Card x={140} y={440} w={1150} h={190} start={L(1, 0.05)} border={C.violet}>
          <div style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.3, padding: '0 40px' }}>Remove any case the question rules out.</div>
        </Card>
      </div>
      <Stage>
        <g opacity={out * ease(f, L(0, 0.4), 10)}>
          <Grid g={small} pick={exPick} />
          <Frame g={small} r0={0} c0={0} r1={1} c1={1} w={5} pad={3} />
          {FORCED.map(([r, c]) => <Forced key={`${r}${c}`} g={small} r={r} c={c} dash={0} lock={1} />)}
        </g>
        <g opacity={out * ease(f, L(1, 0.4), 10)}>
          <Grid g={small2} />
          <BigX x={1400 + 80} y={480 + 80} r={34} />
        </g>
      </Stage>
      <SignOff start={L(2, 0.1)} text="Keep shading, keep checking!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  free: Free,
  check: Check,
  count: Count,
  rows: Rows,
  'three-rows': ThreeRows,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the worked example with free block, forced squares and all-even badges. No answer.
export const Thumb: React.FC = () => {
  const g: Geo = { ox: 20, oy: 70, cs: 150, gp: 7, rows: 3, cols: 3 };
  const done = (v: string) => ({ v: ok(v), t: -100 });
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span><span style={{ color: C.violet }}>4</span> squares</span>, 'decide', 'all 9?']}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Grid g={g} pick={exPick} />
        <Frame g={g} r0={0} c0={0} r1={1} c1={1} w={11} />
        {FORCED.map(([r, c]) => <Forced key={`${r}${c}`} g={g} r={r} c={c} lock={1} />)}
        {range(3).map((i) => <RowBadge key={`r${i}`} g={g} r={i} b={done('2')} />)}
        {range(3).map((i) => <ColBadge key={`c${i}`} g={g} c={i} b={done('2')} />)}
      </svg>
    </ThumbFrame>
  );
};
