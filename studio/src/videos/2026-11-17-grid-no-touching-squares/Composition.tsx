import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Mark, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-17-grid-no-touching-squares';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const TEAL = '#14b8a6';
const NEVER = 1e9;
type Cell = [number, number];

// ---------- grid geometry ----------

const GX = 300, GY = 200, CS = 170, GPX = 6;
type GeoP = { ox?: number; oy?: number; cs?: number; gp?: number };
const cpos = (g: GeoP, r: number, c: number): [number, number] => {
  const { ox = GX, oy = GY, cs = CS, gp = GPX } = g;
  return [ox + c * (cs + gp), oy + r * (cs + gp)];
};
const has = (list: Cell[]) => (r: number, c: number) => list.some(([a, b]) => a === r && b === c);
const bump = (f: number, s: number, d = 14) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
/** index of the last start <= f, or -1 */
const stepIdx = (f: number, starts: number[]) => starts.reduce((acc, s, i) => (f >= s ? i : acc), -1);

const CORNERS: Cell[] = [[0, 0], [0, 2], [2, 2], [2, 0]];
const EDGES: Cell[] = [[0, 1], [1, 2], [2, 1], [1, 0]];
const ALL: Cell[] = range(9).map((i) => [Math.floor(i / 3), i % 3] as Cell);

type GridP = GeoP & {
  rows?: number; cols?: number; op?: number;
  pick?: (r: number, c: number) => number;
  dim?: (r: number, c: number) => number;
  tint?: (r: number, c: number) => [string, number] | null;
  ring?: (r: number, c: number) => number;
  label?: (r: number, c: number) => [string, number] | null;
  num?: (r: number, c: number) => string | null;
  glow?: (r: number, c: number) => number;
};

const CheckMark: React.FC<{ x: number; y: number; s: number; color?: string; w?: number }> = ({ x, y, s, color = '#fff', w }) => (
  <path d={`M ${x - 0.17 * s} ${y + 0.0 * s} L ${x - 0.05 * s} ${y + 0.12 * s} L ${x + 0.18 * s} ${y - 0.13 * s}`} stroke={color} strokeWidth={w ?? s * 0.06} fill="none" strokeLinecap="round" strokeLinejoin="round" />
);

const Grid: React.FC<GridP> = ({ ox = GX, oy = GY, cs = CS, gp = GPX, rows = 3, cols = 3, op = 1, pick = () => 0, dim = () => 0, tint = () => null, ring = () => 0, label = () => null, num = () => null, glow = () => 0 }) =>
  op <= 0 ? null : (
    <g opacity={op}>
      {range(rows).map((r) => range(cols).map((c) => {
        const [x, y] = cpos({ ox, oy, cs, gp }, r, c);
        const cx = x + cs / 2, cy = y + cs / 2;
        const p = pick(r, c), d = dim(r, c), t = tint(r, c), rg = ring(r, c), lb = label(r, c), nm = num(r, c), gl = glow(r, c);
        return (
          <g key={`${r}-${c}`}>
            <rect x={x} y={y} width={cs} height={cs} rx={cs * 0.06} fill="#f1f3f5" stroke="#c9ced6" strokeWidth={cs > 80 ? 3 : 2} />
            {d > 0 && <rect x={x} y={y} width={cs} height={cs} rx={cs * 0.06} fill="#d6dae2" opacity={d} />}
            {t && <rect x={x} y={y} width={cs} height={cs} rx={cs * 0.06} fill={t[0]} opacity={t[1] * 0.28} />}
            {gl > 0 && <rect x={x} y={y} width={cs} height={cs} rx={cs * 0.06} fill={C.primary} opacity={gl * 0.45} />}
            {p > 0 && <rect x={x} y={y} width={cs} height={cs} rx={cs * 0.06} fill={C.primary} opacity={p} />}
            {p > 0 && cs > 80 && !nm && <g opacity={p}><circle cx={cx} cy={cy} r={cs * 0.2} fill="#fff" opacity={0.28} /><CheckMark x={cx} y={cy} s={cs} /></g>}
            {rg > 0 && <rect x={x + 4} y={y + 4} width={cs - 8} height={cs - 8} rx={cs * 0.06} fill="none" stroke={TEAL} strokeWidth={9} opacity={rg} />}
            {d > 0.5 && cs > 80 && (
              <g opacity={d} stroke={C.red} strokeWidth={10} strokeLinecap="round">
                <line x1={cx - 24} y1={cy - 24} x2={cx + 24} y2={cy + 24} /><line x1={cx + 24} y1={cy - 24} x2={cx - 24} y2={cy + 24} />
              </g>
            )}
            {lb && <text x={cx} y={y + cs - 18} fontFamily={NUNITO} fontWeight={900} fontSize={cs * 0.235} fill={p > 0.5 ? '#fff' : C.ink} opacity={lb[1] * (1 - Math.min(1, p) * 0.2)} textAnchor="middle">{lb[0]}</text>}
            {nm && <text x={cx} y={cy + cs * 0.02} fontFamily={NUNITO} fontWeight={900} fontSize={cs * 0.5} fill={p > 0.5 ? '#fff' : C.ink} textAnchor="middle" dominantBaseline="middle">{nm}</text>}
          </g>
        );
      }))}
    </g>
  );

/** Thick bar on the edge shared by neighbouring cells a and b, plus optional X badge. */
const Bar: React.FC<GeoP & { a: Cell; b: Cell; op?: number; w?: number; badge?: boolean; color?: string }> = ({ a, b, op = 1, w, badge = false, color = C.red, ...g }) => {
  if (op <= 0) return null;
  const { cs = CS, gp = GPX } = g;
  const th = w ?? Math.max(5, cs * 0.095);
  const [x1, y1] = cpos(g, a[0], a[1]);
  const [x2, y2] = cpos(g, b[0], b[1]);
  const horiz = a[0] === b[0];
  const mx = horiz ? Math.max(x1, x2) - gp / 2 : x1 + cs / 2;
  const my = horiz ? y1 + cs / 2 : Math.max(y1, y2) - gp / 2;
  return (
    <g opacity={op}>
      {horiz ? <rect x={mx - th / 2} y={y1 + 2} width={th} height={cs - 4} rx={th / 2} fill={color} /> : <rect x={x1 + 2} y={my - th / 2} width={cs - 4} height={th} rx={th / 2} fill={color} />}
      {badge && (
        <g>
          <circle cx={mx} cy={my} r={cs * 0.15} fill="#fff" stroke={color} strokeWidth={5} />
          <g stroke={color} strokeWidth={7} strokeLinecap="round"><line x1={mx - 11} y1={my - 11} x2={mx + 11} y2={my + 11} /><line x1={mx + 11} y1={my - 11} x2={mx - 11} y2={my + 11} /></g>
        </g>
      )}
    </g>
  );
};

/** Purple halo behind the cells of a chain (draw before the Grid). */
const Halo: React.FC<GeoP & { cells: Cell[]; op?: number }> = ({ cells, op = 1, ...g }) => {
  const { cs = CS } = g;
  return op <= 0 ? null : (
    <g opacity={op}>
      {cells.map(([r, c]) => {
        const [x, y] = cpos(g, r, c);
        return <rect key={`${r}${c}`} x={x - 10} y={y - 10} width={cs + 20} height={cs + 20} rx={cs * 0.1} fill={C.violet} />;
      })}
    </g>
  );
};

const CornerOk: React.FC<{ x: number; y: number; op?: number; r?: number }> = ({ x, y, op = 1, r = 26 }) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <circle cx={x} cy={y} r={r} fill={C.green} stroke="#fff" strokeWidth={4} />
      <CheckMark x={x} y={y} s={r * 3} w={7} />
    </g>
  );

const BigX: React.FC<{ x: number; y: number; r?: number; op?: number }> = ({ x, y, r = 30, op = 1 }) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <circle cx={x} cy={y} r={r} fill="#fff" stroke={C.red} strokeWidth={6} />
      <g stroke={C.red} strokeWidth={8} strokeLinecap="round"><line x1={x - r * 0.4} y1={y - r * 0.4} x2={x + r * 0.4} y2={y + r * 0.4} /><line x1={x + r * 0.4} y1={y - r * 0.4} x2={x - r * 0.4} y2={y + r * 0.4} /></g>
    </g>
  );

/** Mini grid (cell 44 by default) with the given chosen cells. */
const Mini: React.FC<{ x: number; y: number; picks: Cell[]; cs?: number; op?: number; nums?: Record<string, string>; bars?: [Cell, Cell][]; dimmed?: Cell[]; cross?: number }> = ({ x, y, picks, cs = 44, op = 1, nums, bars = [], dimmed = [], cross = 0 }) => {
  const gp = Math.max(3, Math.round(cs / 11));
  const w = 3 * cs + 2 * gp;
  const pk = has(picks), dm = has(dimmed);
  return (
    <g opacity={op}>
      <Grid ox={x} oy={y} cs={cs} gp={gp} pick={(r, c) => (pk(r, c) ? 1 : 0)} dim={(r, c) => (dm(r, c) ? 0.8 : 0)} num={nums ? (r, c) => nums[`${r}${c}`] ?? null : undefined} />
      {bars.map(([a, b], i) => <Bar key={i} ox={x} oy={y} cs={cs} gp={gp} a={a} b={b} w={Math.max(5, cs * 0.14)} />)}
      {cross > 0 && (
        <g stroke={C.red} strokeWidth={7} strokeLinecap="round" opacity={cross}>
          <line x1={x - 6} y1={y - 6} x2={x + w + 6} y2={y + w + 6} /><line x1={x + w + 6} y1={y - 6} x2={x - 6} y2={y + w + 6} />
        </g>
      )}
    </g>
  );
};

// ---------- html helpers ----------

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number; w?: number }> = ({ x, y, tex, start, size = 64, color = C.ink, out = NEVER, w }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', width: w, ...s, opacity: (s.opacity as number) * (1 - ease(f, out, 10)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Lab: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; w?: number; align?: 'left' | 'center'; out?: number; weight?: number; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, w = 840, align = 'left', out = NEVER, weight = 900, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={align} style={{ ...s, opacity: (s.opacity as number) * (1 - ease(f, out, 10)), whiteSpace: 'nowrap' }}>
      {children}
    </Text>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; border?: string; start?: number; out?: number; dashed?: boolean; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, border, start = 0, out = NEVER, dashed, style, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return s <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: dashed ? 'transparent' : C.card, borderRadius: 26, boxShadow: dashed ? undefined : '0 8px 28px rgba(30,40,80,0.08)', border: border ? `6px ${dashed ? 'dashed' : 'solid'} ${border}` : undefined, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, s)})`, opacity: 1 - ease(f, out, 10), ...style }}>
      {children}
    </div>
  );
};

const Dot: React.FC<{ color: string }> = ({ color }) => <span style={{ display: 'inline-block', width: 34, height: 34, borderRadius: 10, background: color, opacity: 0.8, marginRight: 18, verticalAlign: 'middle' }} />;

type Hi = { kind: 'ok' | 'bad'; from: number };
const ChoiceRow: React.FC<{ x: number; y: number; start?: (i: number) => number; hi?: Record<number, Hi> }> = ({ x, y, start = () => 0, hi = {} }) => {
  const f = useCurrentFrame();
  const vals = ['16', '20', '22', '24', '62'];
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
                <g stroke="#fff" strokeWidth={6} strokeLinecap="round"><line x1={14} y1={14} x2={30} y2={30} /><line x1={30} y1={14} x2={14} y2={30} /></g>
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

const Tally: React.FC<{ x: number; y: number; n: number; crossed?: number; op?: number }> = ({ x, y, n, crossed = 0, op = 1 }) => (
  <g opacity={op}>
    {range(n).map((i) => <rect key={i} x={x + i * 26} y={y} width={10} height={56} rx={5} fill={C.ink} />)}
    {crossed > 0 && <line x1={x - 8} y1={y + 52} x2={x + n * 26 + 4} y2={y + 4} stroke={C.red} strokeWidth={8} strokeLinecap="round" opacity={crossed} />}
  </g>
);

const QTEXT = (marks?: { g: number; s: number; t: number; n: number; v?: undefined }) => (
  <>
    A <Mark on={marks?.g ?? NEVER}>3-by-3 grid</Mark> has <Mark on={marks?.n ?? NEVER}>9 unit squares</Mark>. How many ways can you <Mark on={marks?.s ?? NEVER}>choose 3</Mark> of the squares so that <Mark on={marks?.t ?? NEVER}>no two chosen squares share a side</Mark>?
  </>
);

const Header: React.FC<{ x?: number; y?: number; start: number; out?: number; w?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x = 1000, y = 150, start, out, w = 560, size = 50, color = C.primary, children }) => (
  <Lab x={x} y={y} w={w} start={start} out={out} size={size} color={color}>{children}</Lab>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (t: number) => at(scene, 0, t);
  const bad = ease(f, L(0.78), 8);
  const good = has([[0, 0], [1, 1], [2, 2]]);
  const badSet = has([[0, 0], [0, 1], [2, 2]]);
  const chip = pop(f, L(0.02));
  const xx = ease(f, L(0.8), 8);
  return (
    <>
      <Stage>
        <Grid pick={(r, c) => Math.min(1, (good(r, c) ? 1 - bad : 0) + (badSet(r, c) ? bad : 0))} />
        <Bar a={[0, 0]} b={[0, 1]} op={bad} badge />
      </Stage>
      <div style={{ position: 'absolute', left: 1050, top: 300, transform: `scale(${chip})`, transformOrigin: 'left center' }}>
        <div style={{ position: 'relative', background: C.red, color: '#fff', borderRadius: 36, padding: '8px 54px', fontSize: 150, fontWeight: 900, boxShadow: '0 12px 34px rgba(239,67,67,0.3)' }}>
          62?
          <svg width={76} height={76} viewBox="0 0 44 44" style={{ position: 'absolute', right: -26, top: -30, opacity: xx }}>
            <circle cx={22} cy={22} r={20} fill="#fff" stroke={C.red} strokeWidth={4} />
            <g stroke={C.red} strokeWidth={6} strokeLinecap="round"><line x1={14} y1={14} x2={30} y2={30} /><line x1={30} y1={14} x2={14} y2={30} /></g>
          </svg>
        </div>
      </div>
      <Lab x={1050} y={520} w={760} start={L(0.82)} size={72} color={C.red}>counts these!</Lab>
    </>
  );
};

const QCARD_X = 1000;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pulse = (r: number, c: number) => bump(f, L(0, 0.55) + (r * 3 + c) * 4, 12);
  return (
    <>
      <Stage>
        <Grid glow={pulse} />
      </Stage>
      <Card x={QCARD_X} y={150} w={840} h={420} start={0}>
        <div style={{ width: 770, fontSize: 48, fontWeight: 600, lineHeight: 1.32 }}>
          {QTEXT({ g: L(0, 0.55), n: L(0, 0.78), s: L(1, 0.3), t: L(1, 0.55) })}
        </div>
      </Card>
      <ChoiceRow x={QCARD_X} y={610} start={(i) => L(2, 0.1 + i * 0.12)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const a0 = ease(f, L(0, 0.15), 8) * (1 - ease(f, L(1, 0.0), 8));
  const a1 = ease(f, L(1, 0.12), 8) * (1 - ease(f, L(2, 0.0), 8));
  const a2 = ease(f, L(2, 0.1), 8);
  const A = has([[1, 0], [1, 1]]), B = has([[0, 0], [1, 1]]), D = has([[0, 0], [1, 1], [2, 2]]);
  const [cx, cy] = [GX + CS + GPX / 2, GY + CS + GPX / 2];
  return (
    <>
      <Stage>
        <Grid pick={(r, c) => Math.min(1, (A(r, c) ? a0 : 0) + (B(r, c) ? a1 : 0) + (D(r, c) ? a2 : 0))} />
        <Bar a={[1, 0]} b={[1, 1]} op={a0} badge />
        <CornerOk x={cx} y={cy} op={a1} />
      </Stage>
      <Lab x={1000} y={300} w={840} start={L(0, 0.3)} size={60} color={C.red} out={L(1, 0)}>share a side: NOT allowed</Lab>
      <Lab x={1000} y={300} w={840} start={L(1, 0.3)} size={60} color={C.green} out={L(2, 0)}>corner only: OK</Lab>
      <Card x={1000} y={260} w={800} h={250} border={C.primary} start={L(2, 0.3)}>
        <div style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', lineHeight: 1.25, padding: '0 28px' }}>Pick 3 squares, no two touching edge to edge</div>
      </Card>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  if (variant) {
    return (
      <>
        <Card x={110} y={150} w={1150} h={330} start={0}>
          <div style={{ width: 1060, fontSize: 46, fontWeight: 600, lineHeight: 1.4 }}>
            A 2-by-4 grid has 8 unit squares. How many ways can you choose 3 of the squares so that no two chosen squares share a side?
          </div>
        </Card>
        <Stage>
          <Grid ox={140} oy={540} cs={100} gp={5} rows={2} cols={4} />
        </Stage>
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
      <Stage>
        <Grid ox={140} oy={680} cs={50} gp={4} op={0} />
      </Stage>
      <div style={{ opacity: ease(f, 2, 6) }} />
      <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
    </>
  );
};

// ---- Solution 1 ----

const Center: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cornerT = ease(f, L(1, 0.12), 12);
  const edgeT = ease(f, L(1, 0.42), 12);
  const cenOn = ease(f, L(0, 0.45), 10);
  const pickC = ease(f, L(2, 0.55), 8);
  const edgeOut = ease(f, L(2, 0.7), 10);
  const cornerPulse = bump(f, L(3, 0.1), 40);
  const showLabels = ease(f, L(1, 0.12), 8);
  const sides: [Cell, Cell][] = [[[0, 0], [0, 2]], [[0, 2], [2, 2]], [[2, 0], [2, 2]], [[0, 0], [2, 0]]];
  const diags: [Cell, Cell][] = [[[0, 0], [2, 2]], [[0, 2], [2, 0]]];
  const cs = has(CORNERS), es = has(EDGES);
  const [tx, ty] = cpos({}, 0, 1);
  const showCard = pop(f, L(4, 0.92));
  const miniX = (k: number) => 1000 + k * 205;
  return (
    <>
      <Stage>
        <Grid
          pick={(r, c) => (r === 1 && c === 1 ? pickC : 0)}
          dim={(r, c) => (es(r, c) ? edgeOut * 0.9 : 0)}
          tint={(r, c) => (cs(r, c) ? ['#7b61ff', cornerT] : es(r, c) ? ['#f59f00', edgeT * (1 - edgeOut)] : null)}
          ring={(r, c) => (r === 1 && c === 1 ? cenOn : 0)}
          glow={(r, c) => (cs(r, c) ? cornerPulse * 0.8 : 0)}
          label={(r, c) => (r === 1 && c === 1 ? ['center', cenOn] : cs(r, c) ? ['corner', showLabels] : es(r, c) ? ['edge', edgeT * (1 - edgeOut)] : null)}
        />
        {EDGES.map((e, i) => <Bar key={i} a={[1, 1]} b={e} op={ease(f, L(2, 0.5 + i * 0.07), 8) * (1 - ease(f, L(3, 0), 8))} />)}
        {range(6).map((k) => {
          const pair = k < 4 ? sides[k] : diags[k - 4];
          const x = k < 4 ? miniX(k) : miniX(k - 4);
          const y = k < 4 ? 280 : 530;
          const op = ease(f, L(4, 0.2 + k * 0.1), 8);
          return <Mini key={k} x={x} y={y} cs={50} picks={[[1, 1], pair[0], pair[1]]} op={op} />;
        })}
      </Stage>
      <Header start={L(2, 0.05)} w={540}>Case 1: center picked</Header>
      <div style={{ opacity: 1 - ease(f, L(4, 0), 8) }}>
        <Lab x={1000} y={250} start={L(1, 0.15)} size={56} w={700}><Dot color={C.violet} />4 corners</Lab>
        <Lab x={1000} y={340} start={L(1, 0.45)} size={56} w={700}><Dot color={C.amber} />4 edge squares</Lab>
        <Lab x={1000} y={430} start={L(1, 0.85)} size={56} w={700}><Dot color={TEAL} />1 center</Lab>
        <Lab x={1000} y={560} start={L(3, 0.05)} size={52} color={C.violet} w={780}>the other 2 must be corners</Lab>
        <Lab x={1000} y={650} start={L(3, 0.45)} size={48} color={C.green} w={800}>corners never share a side</Lab>
      </div>
      <Lab x={1000} y={208} start={L(4, 0.2)} size={46} color={C.ink} w={800}>4 along the sides</Lab>
      <Lab x={1000} y={472} start={L(4, 0.5)} size={46} color={C.ink} w={800}>2 diagonal</Lab>
      <Eq x={1000} y={720} tex="4 + 2 = 6" start={L(4, 0.82)} size={68} />
      {showCard > 0 && <Card x={1560} y={140} w={280} h={96} start={L(4, 0.92)} border={C.primary}><span style={{ fontSize: 44, fontWeight: 900 }}>Case 1: 6</span></Card>}
    </>
  );
};

const ROW_Y = [250, 362, 474, 586];
const ROW_LABEL = ['3 corners', '3 edges', '2 corners + edge', 'corner + 2 edges'];
const MX = (k: number) => 1380 + k * 122;

const Ring: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const ct = ease(f, L(0, 0.05), 10);
  const cornersSet = has(CORNERS);
  const ringOn = ease(f, L(0, 0.3), 12);
  const tblOn = ease(f, L(0, 0.72), 12);
  const toCase2 = ease(f, L(8, 0), 12);

  // L1: leave-one-out corners; L2: edges
  const t1 = [0.2, 0.37, 0.54, 0.71].map((t) => L(1, t));
  const t2 = [0.2, 0.37, 0.54, 0.71].map((t) => L(2, t));
  const i1 = stepIdx(f, t1), i2 = stepIdx(f, t2);
  // L3/L4: edge square + the two far corners, rotating
  const t4 = [0.45, 0.58, 0.71, 0.84].map((t) => L(4, t));
  const i4 = stepIdx(f, t4);
  const t6 = [0.4, 0.55, 0.7, 0.85].map((t) => L(6, t));
  const i6 = stepIdx(f, t6);
  const farCorners = (k: number): Cell[] => [[[2, 0], [2, 2]], [[0, 0], [2, 0]], [[0, 0], [0, 2]], [[0, 2], [2, 2]]][k] as Cell[];
  const nearEdges = (k: number): Cell[] => [[[1, 2], [2, 1]], [[1, 0], [2, 1]], [[0, 1], [1, 0]], [[0, 1], [1, 2]]][k] as Cell[];

  // which cells are chosen on the big grid right now
  let picked: Cell[] = [];
  let dimmed: Cell[] = [];
  let bars: [Cell, Cell][] = [];
  const s = f;
  if (s >= L(1, 0.05) && s < L(2, 0)) picked = i1 < 0 ? CORNERS : CORNERS.filter((_, k) => k !== i1);
  else if (s >= L(2, 0) && s < L(3, 0)) picked = i2 < 0 ? EDGES : EDGES.filter((_, k) => k !== i2);
  else if (s >= L(3, 0) && s < L(5, 0)) {
    const top: Cell = [0, 1];
    picked = [top];
    bars = [[top, [0, 0]], [top, [0, 2]]];
    dimmed = [[0, 0], [0, 2]];
    if (s >= L(4, 0.2) && i4 < 0) picked = [top, [2, 0], [2, 2]];
    if (i4 >= 0) { picked = [EDGES[i4], ...farCorners(i4)]; bars = []; dimmed = []; }
  } else if (s >= L(5, 0) && s < L(7, 0)) {
    const tl: Cell = [0, 0];
    picked = [tl];
    bars = [[tl, [0, 1]], [tl, [1, 0]]];
    dimmed = [[0, 1], [1, 0]];
    if (s >= L(6, 0.15) && i6 < 0) picked = [tl, [1, 2], [2, 1]];
    if (i6 >= 0) { picked = [CORNERS[i6], ...nearEdges(i6)]; bars = []; dimmed = []; }
  }
  if (s >= L(3, 0) && s < L(3, 0.0001) + 0) picked = picked;
  const pk = has(picked), dm = has(dimmed);
  const edgeMain = s >= L(3, 0) && s < L(5, 0) && i4 < 0 ? ease(f, L(3, 0.1), 8) : 1;
  const miniSets: Cell[][][] = [
    range(4).map((k) => CORNERS.filter((_, j) => j !== k)),
    range(4).map((k) => EDGES.filter((_, j) => j !== k)),
    range(4).map((k) => [EDGES[k], ...farCorners(k)]),
    range(4).map((k) => [CORNERS[k], ...nearEdges(k)]),
  ];
  const miniStart = [t1, t2, t4, t6];
  const countAt = [L(1, 0.9), L(2, 0.9), L(4, 0.93), L(6, 0.95)];
  const [rx, ry] = cpos({}, 1, 1);
  return (
    <>
      <Stage>
        <Grid
          pick={(r, c) => (pk(r, c) ? 1 : 0)}
          dim={(r, c) => (dm(r, c) ? 0.9 : r === 1 && c === 1 ? ct * 0.9 : 0)}
          label={() => null}
        />
        <path d={`M ${GX - 12} ${GY - 12} h ${3 * CS + 2 * GPX + 24} v ${3 * CS + 2 * GPX + 24} h ${-(3 * CS + 2 * GPX + 24)} z M ${GX + CS + GPX - 8} ${GY + CS + GPX - 8} h ${CS + 16} v ${CS + 16} h ${-(CS + 16)} z`} fill="none" stroke={C.violet} strokeWidth={8} strokeDasharray="22 14" opacity={ringOn * (1 - ease(f, L(1, 0.1), 10))} fillRule="evenodd" />
        {bars.map(([a, b], i) => <Bar key={i} a={a} b={b} op={edgeMain} badge />)}
        {range(4).map((row) =>
          miniSets[row].map((set, k) => {
            const op = ease(f, miniStart[row][k] ?? NEVER, 8) * tblOn * (1 - toCase2 * 0.0) * (1 - ease(f, L(8, 0.0), 12));
            return <Mini key={`${row}-${k}`} x={MX(k)} y={ROW_Y[row] + 2} cs={30} picks={set} op={op} />;
          }),
        )}
        {range(4).map((row) => (
          <rect key={row} x={1290} y={ROW_Y[row] + 14} width={72} height={72} rx={16} fill="none" stroke={C.line} strokeWidth={5} opacity={tblOn * (1 - ease(f, L(8, 0), 12))} />
        ))}
        <circle cx={rx} cy={ry} r={0} />
      </Stage>
      <Header start={0} w={520}>Case 2: no center</Header>
      <Card x={1560} y={140} w={280} h={96} start={0} border={C.primary} out={L(8, 0)}><span style={{ fontSize: 44, fontWeight: 900 }}>Case 1: 6</span></Card>
      <Lab x={GX + 261} y={750} w={522} align="center" start={L(0, 0.35)} size={48} color={C.violet} out={L(1, 0.1)}>ring of 8</Lab>
      <div style={{ opacity: 1 - ease(f, L(8, 0), 12) }}>
        {range(4).map((row) => {
          const o = tblOn;
          return (
            <div key={row} style={{ position: 'absolute', left: 990, top: ROW_Y[row], width: 290, height: 100, display: 'flex', alignItems: 'center', fontSize: 36, fontWeight: 800, lineHeight: 1.1, opacity: o }}>
              {ROW_LABEL[row]}
            </div>
          );
        })}
        {range(4).map((row) => (
          <div key={row} style={{ position: 'absolute', left: 1290, top: ROW_Y[row] + 14, width: 72, height: 72, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: C.primary, opacity: ease(f, countAt[row], 8) }}>4</div>
        ))}
        <Eq x={1000} y={722} tex="4 + 4 + 4 + 4 = 16" start={L(7, 0.55)} size={62} />
      </div>
      <Card x={1000} y={240} w={380} h={96} start={L(8, 0.0)} border={C.primary}><span style={{ fontSize: 44, fontWeight: 900 }}>Case 2: 16</span></Card>
      <Card x={1440} y={240} w={380} h={96} start={L(8, 0.0)} border={C.primary}><span style={{ fontSize: 44, fontWeight: 900 }}>Case 1: 6</span></Card>
      <Eq x={1000} y={390} tex={f >= L(8, 0.88) ? '16 + 6 = \\textcolor{#21c45d}{22}' : '16 + 6 = 22'} start={L(8, 0.35)} size={96} />
      <ChoiceRow x={1000} y={590} start={() => L(8, 0)} hi={{ 2: { kind: 'ok', from: L(8, 0.92) } }} />
      <Chime start={L(8, 0.93)} />
    </>
  );
};

// ---- Solution 2 ----

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const orders = ['123', '132', '213', '231', '312', '321'];
  const diag: Cell[] = [[0, 0], [1, 1], [2, 2]];
  const out0 = L(1, 0);
  const out1 = L(2, 0);
  const slot = (i: number, v: string, t: number) => (
    <div key={i} style={{ position: 'absolute', left: 1000 + i * 190, top: 200, width: 160, height: 150, ...fadeUp(f, L(1, t), 10) }}>
      <div style={{ fontSize: 34, fontWeight: 800, color: C.muted, textAlign: 'center' }}>{['1st pick', '2nd pick', '3rd pick'][i]}</div>
      <div style={{ marginTop: 6, background: C.card, border: `5px solid ${C.primary}`, borderRadius: 22, height: 96, fontSize: 70, fontWeight: 900, textAlign: 'center', lineHeight: '86px' }}>{v}</div>
    </div>
  );
  return (
    <>
      <Stage>
        <Grid />
        {orders.map((o, k) => {
          const x = 1000 + (k % 3) * 220, y = 250 + Math.floor(k / 3) * 190;
          const nums: Record<string, string> = {};
          diag.forEach(([r, c], j) => { nums[`${r}${c}`] = o[j]; });
          return <Mini key={k} x={x} y={y} cs={48} picks={diag} nums={nums} op={ease(f, L(2, 0.12 + k * 0.045), 8) * (1 - ease(f, out1 + 10000, 5))} />;
        })}
      </Stage>
      <div style={{ opacity: 1 - ease(f, out0, 10) }}>
        <Card x={1000} y={200} w={340} h={140} start={L(0, 0.3)} border={C.ink}><span style={{ fontSize: 52, fontWeight: 900 }}>all picks</span></Card>
        <Card x={1420} y={200} w={340} h={140} start={L(0, 0.5)} border={C.red}><span style={{ fontSize: 52, fontWeight: 900, color: C.red }}>bad picks</span></Card>
        <Eq x={1000} y={420} tex="\text{good} = \text{all} - \text{bad}" start={L(0, 0.72)} size={66} />
      </div>
      <div style={{ opacity: ease(f, out0 + 4, 8) * (1 - ease(f, out1, 8)) }}>
        {slot(0, '9', 0.32)}{slot(1, '8', 0.45)}{slot(2, '7', 0.58)}
        <Eq x={1000} y={400} tex="9 \times 8 \times 7 = 504" start={L(1, 0.78)} size={72} />
      </div>
      <Eq x={1000} y={640} tex="3 \times 2 \times 1 = 6" start={L(2, 0.38)} size={62} />
      <Eq x={1000} y={730} tex="504 \div 6 = 84" start={L(2, 0.72)} size={62} />
      <Card x={1440} y={140} w={400} h={90} start={L(2, 0.9)} border={C.primary}><span style={{ fontSize: 42, fontWeight: 900 }}>all picks: 84</span></Card>
    </>
  );
};

const H_EDGES: [Cell, Cell][] = range(3).flatMap((r) => range(2).map((c) => [[r, c], [r, c + 1]] as [Cell, Cell]));
const V_EDGES: [Cell, Cell][] = range(3).flatMap((c) => range(2).map((r) => [[r, c], [r + 1, c]] as [Cell, Cell]));
const ALL_EDGES = [...H_EDGES, ...V_EDGES];

const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const edgeT = (k: number) => L(0, 0.2 + k * 0.045);
  const pairOn = ease(f, L(1, 0.05), 8);
  const l1on = f >= L(1, 0);
  const l2on = f >= L(2, 0);
  const others: Cell[] = ALL.filter(([r, c]) => !(r === 0 && c <= 1));
  const idx = (r: number, c: number) => others.findIndex(([a, b]) => a === r && b === c);
  const flash = (r: number, c: number) => { const k = idx(r, c); return k < 0 ? 0 : bump(f, L(1, 0.25 + k * 0.06), 10); };
  const num = (r: number, c: number) => { const k = idx(r, c); return k >= 0 && f >= L(1, 0.25 + k * 0.06) && f < L(2, 0) ? String(k + 1) : null; };
  const showEq = ease(f, L(2, 0.0), 8);
  return (
    <>
      <Stage>
        <Grid
          pick={(r, c) => (l1on && r === 0 && c <= 1 ? pairOn : 0)}
          glow={flash}
          num={(r, c) => (l1on ? num(r, c) : null)}
        />
        {ALL_EDGES.map(([a, b], k) => <Bar key={k} a={a} b={b} op={ease(f, edgeT(k), 6) * (1 - ease(f, L(1, 0), 8) * (a[0] === 0 && a[1] === 0 && b[0] === 0 && b[1] === 1 ? 0 : 1))} w={14} />)}
        <Bar a={[0, 0]} b={[0, 1]} op={pairOn} badge />
      </Stage>
      <div style={{ opacity: 1 - ease(f, L(1, 0), 8) }}>
        <Lab x={1000} y={240} start={L(0, 0.45)} size={56} w={840}>rows: 2 + 2 + 2 = 6</Lab>
        <Lab x={1000} y={340} start={L(0, 0.7)} size={56} w={840}>columns: 2 + 2 + 2 = 6</Lab>
        <Lab x={1000} y={470} start={L(0, 0.9)} size={64} color={C.red} w={840}>12 touching pairs</Lab>
      </div>
      <Lab x={1000} y={230} start={L(1, 0.05)} size={52} color={C.red} w={840} out={L(2, 0)}>12 pairs, each + 1 more square</Lab>
      <Eq x={1000} y={340} tex="12 \times 7 = 84" start={L(1, 0.78)} size={80} out={L(2, 0)} />
      {l2on && (
        <>
          <Card x={1000} y={260} w={340} h={200} start={L(2, 0.05)} border={C.red}>
            <div style={{ textAlign: 'center' }}><div style={{ fontSize: 100, fontWeight: 900, color: C.red, lineHeight: 1 }}>84</div><div style={{ fontSize: 44, fontWeight: 800 }}>bad picks</div></div>
          </Card>
          <Card x={1520} y={260} w={320} h={200} start={L(2, 0.1)} border={C.ink}>
            <div style={{ textAlign: 'center' }}><div style={{ fontSize: 100, fontWeight: 900, lineHeight: 1 }}>84</div><div style={{ fontSize: 44, fontWeight: 800 }}>all picks</div></div>
          </Card>
          <div style={{ position: 'absolute', left: 1350, top: 270, width: 160, textAlign: 'center', fontSize: 120, fontWeight: 900, lineHeight: '180px', color: f >= L(2, 0.55) ? C.red : C.ink }}>{f >= L(2, 0.55) ? '?!' : '='}</div>
          <Lab x={1000} y={530} start={L(2, 0.6)} size={72} color={C.red} w={840}>every pick?!</Lab>
        </>
      )}
    </>
  );
};

const TOP: Cell[] = [[0, 0], [0, 1], [0, 2]];

const Chains: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const e = (i: number, t: number) => f >= L(i, t);
  // main grid state
  const rowT = [0.1, 0.3, 0.5].map((t) => L(3, t));
  const colT = [0.62, 0.74, 0.86].map((t) => L(3, t));
  const ri = stepIdx(f, rowT), ci = stepIdx(f, colT);
  const straight: Cell[] = ci >= 0 ? range(3).map((r) => [r, ci] as Cell) : ri >= 0 ? range(3).map((c) => [ri, c] as Cell) : [];
  const ghosts: Cell[][] = f < L(3, 0) || f >= L(4, 0) ? [] : [
    ...range(3).filter((k) => ri > k || ci >= 0).map((r) => range(3).map((c) => [r, c] as Cell)),
    ...range(3).filter((k) => ci > k).map((c) => range(3).map((r) => [r, c] as Cell)),
  ];
  // L4 bent
  const lT = [0.12, 0.2, 0.28, 0.36].map((t) => L(4, t));
  const li = stepIdx(f, lT);
  const blockT = [0.52, 0.62, 0.72].map((t) => L(4, t));
  const bi = stepIdx(f, blockT);
  const blocks: Cell[][] = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([br, bc]) => [[br, bc], [br, bc + 1], [br + 1, bc], [br + 1, bc + 1]] as Cell[]);
  const leaveOut = (k: number): Cell[] => blocks[0].filter((_, j) => j !== [3, 2, 1, 0][k]);
  let halo: Cell[] = [];
  let picked: Cell[] = [];
  let bars: [Cell, Cell][] = [];
  let tintCenter = 0;
  const ph = f < L(1, 0) ? 'a' : f < L(2, 0) ? 'b' : f < L(3, 0) ? 'c' : f < L(4, 0) ? 'd' : f < L(5, 0) ? 'e' : 'z';
  if (ph === 'a') { halo = TOP; picked = TOP; bars = [[[0, 0], [0, 1]], [[0, 1], [0, 2]]]; }
  else if (ph === 'b') { halo = TOP; picked = TOP; bars = [[[0, 0], [0, 1]], [[0, 1], [0, 2]]]; }
  else if (ph === 'c') { tintCenter = 1; }
  else if (ph === 'd') { halo = straight; }
  else if (ph === 'e') {
    if (bi >= 0) halo = blocks[bi + 1] ?? [];
    else if (li >= 0) halo = leaveOut(li);
    else if (f >= L(4, 0.05)) halo = blocks[0];
  }
  const leftActive = f >= L(1, 0.15) && f < L(1, 0.5);
  const rightActive = f >= L(1, 0.5);
  const pk = has(picked);
  const nb = has(EDGES);
  const touchOk = ease(f, L(2, 0.25), 8);
  const [cxA, cyA] = [GX + CS + GPX / 2 - 0 + 0, GY + CS + GPX / 2];
  const countedTwice = ease(f, L(1, 0.75), 10);
  const blockCount = bi >= 0 ? bi + 2 : 0;
  const crossT = ease(f, L(5, 0.55), 14);
  return (
    <>
      <Stage>
        {ghosts.map((g, i) => <Halo key={i} cells={g} op={0.22} />)}
        <Halo cells={halo} op={ph === 'a' || ph === 'b' ? 1 : 1} />
        <Grid
          pick={(r, c) => (pk(r, c) ? 1 : 0)}
          tint={(r, c) => (ph === 'c' && nb(r, c) ? ['#f59f00', 1] : null)}
          ring={(r, c) => (ph === 'c' && r === 1 && c === 1 ? 1 : 0)}
          label={(r, c) => (ph === 'c' && r === 1 && c === 1 ? ['center', 1] : null)}
        />
        {bars.map(([a, b], i) => {
          const lft = i === 0;
          const strong = ph === 'a' || (lft ? leftActive : rightActive);
          return <Bar key={i} a={a} b={b} op={strong ? 1 : 0.28} badge />;
        })}
        {ph === 'c' && (
          <>
            <CornerOk x={GX + CS + GPX / 2} y={GY + CS + GPX / 2} op={touchOk} r={24} />
            <CornerOk x={GX + 2 * (CS + GPX) + GPX / 2 + 0} y={GY + 2 * (CS + GPX) - GPX / 2} op={ease(f, L(2, 0.4), 8)} r={24} />
          </>
        )}
        {/* right panel graphics */}
        {range(2).map((k) => {
          const cur = k === 0 ? f >= L(1, 0.15) : f >= L(1, 0.5);
          const pair: [Cell, Cell] = k === 0 ? [[0, 0], [0, 1]] : [[0, 1], [0, 2]];
          const x = 1000, y = 200 + k * 190;
          return (
            <g key={k} opacity={ease(f, L(1, 0.15 + k * 0.35), 8) * (ph === 'b' ? 1 : 0)}>
              <Mini x={x} y={y} cs={50} picks={TOP} bars={[pair]} />
              <Tally x={1490} y={y + 40} n={1} op={cur ? 1 : 0} />
            </g>
          );
        })}
        {ph === 'c' && <Mini x={1000} y={400} cs={50} picks={[[0, 0], [0, 1], [2, 2]]} bars={[[[0, 0], [0, 1]]]} op={ease(f, L(2, 0.75), 10)} />}
        {ph === 'd' && ri >= 0 && <Tally x={1000} y={640} n={0} />}
        {ph === 'e' && <g />}
        {f >= L(5, 0) && f < L(6, 0) && (
          <g>
            <Tally x={1520} y={296} n={2} crossed={0} />
            <line x1={1520 + 20} y1={290} x2={1520 + 48} y2={364} stroke={C.red} strokeWidth={8} strokeLinecap="round" opacity={crossT} />
          </g>
        )}
        {f >= L(4, 0.52) && f < L(5, 0) && <g />}
      </Stage>

      {/* L0-L1 */}
      <Lab x={1000} y={200} start={L(0, 0.35)} size={52} color={C.violet} w={820} out={L(1, 0)}>chain of 3</Lab>
      <Lab x={1000} y={290} start={L(0, 0.7)} size={52} color={C.red} w={820} out={L(1, 0)}>2 touching pairs</Lab>
      <Lab x={1200} y={215} start={L(1, 0.15)} size={44} color={C.ink} w={260} out={L(2, 0)}>left pair</Lab>
      <Lab x={1200} y={405} start={L(1, 0.5)} size={44} color={C.ink} w={260} out={L(2, 0)}>right pair</Lab>
      <Lab x={1000} y={600} start={L(1, 0.75)} size={68} color={C.red} w={840} out={L(2, 0)}>counted 2 times</Lab>
      {/* L2 */}
      <Lab x={1000} y={200} start={L(2, 0.05)} size={52} color={C.ink} w={840} out={L(3, 0)}>2 neighbors never touch</Lab>
      <Lab x={1000} y={290} start={L(2, 0.5)} size={52} color={C.violet} w={840} out={L(3, 0)}>only chains counted twice</Lab>
      <Lab x={1200} y={410} start={L(2, 0.8)} size={52} color={C.green} w={600} out={L(3, 0)}>counted once</Lab>
      {/* L3 */}
      <Eq x={1000} y={330} tex="3 + 3 = 6" start={L(3, 0.6)} size={80} out={L(4, 0)} />
      <Lab x={1000} y={210} start={L(3, 0.1)} size={52} color={C.violet} w={840} out={L(4, 0)}>straight chains</Lab>
      <Lab x={1000} y={440} start={L(3, 0.75)} size={48} color={C.muted} w={840} out={L(4, 0)}>rows 3 + columns 3</Lab>
      {/* L4 */}
      <Lab x={1000} y={210} start={L(4, 0.05)} size={52} color={C.violet} w={840} out={L(5, 0)}>bent chains (L shapes)</Lab>
      <Lab x={1000} y={300} start={L(4, 0.2)} size={60} color={C.ink} w={840} out={L(5, 0)}>{f >= lT[0] && f < blockT[0] ? `in this 2×2 block: ${Math.min(4, li + 1)}` : f >= blockT[0] ? `${blockCount} blocks` : ''}</Lab>
      <Eq x={1000} y={400} tex="4 \times 4 = 16" start={L(4, 0.82)} size={72} out={L(5, 0)} />
      {/* L5-L7: stack */}
      <Eq x={1000} y={170} tex="6 + 16 = 22 \text{ chains}" start={L(5, 0.05)} size={60} out={L(8, 0)} />
      <Lab x={1000} y={300} start={L(5, 0.3)} size={44} color={C.muted} w={420} out={L(6, 0)}>chain: counted 2 times</Lab>
      <Eq x={1620} y={290} tex="84 - 22" start={L(5, 0.5)} size={60} out={L(6, 0)} />
      <Eq x={1000} y={400} tex="\text{bad: } 84 - 22 = \textcolor{#ef4343}{62}" start={L(6, 0.15)} size={60} out={L(8, 0)} />
      {f >= L(6, 0.8) && <div style={{ position: 'absolute', left: 1620, top: 405, background: C.red, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 44, fontWeight: 900, opacity: ease(f, L(6, 0.8), 8) * (1 - ease(f, L(8, 0), 10)) }}>(E)</div>}
      <Eq x={1000} y={520} tex="\text{good: } 84 - 62 = \textcolor{#21c45d}{22}" start={L(7, 0.15)} size={60} out={L(8, 0)} />
      <div style={{ opacity: ease(f, L(5, 0), 8) * (1 - ease(f, L(8, 0), 10)) }}>
        <ChoiceRow x={1000} y={660} hi={{ 4: { kind: 'bad', from: L(6, 0.8) }, 2: { kind: 'ok', from: L(7, 0.92) } }} />
      </div>
      <Chime start={L(7, 0.93)} />
      {/* L8 */}
      <Card x={1000} y={260} w={380} h={190} start={L(8, 0.1)} out={L(9, 0)} border={C.violet}>
        <div style={{ textAlign: 'center' }}><div style={{ fontSize: 100, fontWeight: 900, color: C.violet, lineHeight: 1 }}>22</div><div style={{ fontSize: 44, fontWeight: 800 }}>chains</div></div>
      </Card>
      <Card x={1460} y={260} w={380} h={190} start={L(8, 0.15)} out={L(9, 0)} border={C.green}>
        <div style={{ textAlign: 'center' }}><div style={{ fontSize: 100, fontWeight: 900, color: C.green, lineHeight: 1 }}>22</div><div style={{ fontSize: 44, fontWeight: 800 }}>good picks</div></div>
      </Card>
      <Lab x={1420} y={500} start={L(8, 0.55)} size={60} color={C.amber} w={840} align="center" out={L(9, 0)}>just a coincidence</Lab>
      {/* L9 */}
      <Card x={1000} y={300} w={820} h={250} start={L(9, 0.3)} border={C.primary}>
        <div style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', lineHeight: 1.25, padding: '0 30px' }}>Rule easier to break? Count the bad picks.</div>
      </Card>
    </>
  );
};

// ---- traps ----

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const two = has([[0, 0], [2, 2]]);
  const all2 = ease(f, L(5, 0.1), 8);
  const twoOn = ease(f, L(3, 0.1), 8) * (1 - 0);
    const nums2 = f >= L(4, 0.7);
  const showEdges = f >= L(5, 0) && f < L(6, 0);
  const sides: [Cell, Cell][] = [[[0, 0], [0, 2]], [[0, 2], [2, 2]], [[2, 0], [2, 2]], [[0, 0], [2, 0]]];
  const diags: [Cell, Cell][] = [[[0, 0], [2, 2]], [[0, 2], [2, 0]]];
  const centerOn = f >= L(1, 0) && f < L(2, 0);
  const badEx = f < L(1, 0);
  const bs = has([[0, 0], [0, 1], [2, 2]]);
  return (
    <>
      <Stage>
        <Grid
          pick={(r, c) => (badEx ? (bs(r, c) ? 1 : 0) : f >= L(3, 0) && f < L(6, 0) ? (two(r, c) ? twoOn : 0) : 0)}
          ring={(r, c) => (centerOn && r === 1 && c === 1 ? 1 : 0)}
          op={f >= L(6, 0) ? 0.35 : 1}
          num={(r, c) => (f >= L(4, 0.2) && f < L(5, 0) && ((r === 0 && c === 0) || (r === 2 && c === 2)) ? (nums2 === (r === 2) ? '1' : '2') : null)}
        />
        {badEx && <Bar a={[0, 0]} b={[0, 1]} badge />}
        {showEdges && ALL_EDGES.map(([a, b], k) => <Bar key={k} a={a} b={b} op={ease(f, L(5, 0.05 + k * 0.03), 6)} w={14} />)}
        {range(6).map((k) => {
          const pair = k < 4 ? sides[k] : diags[k - 4];
          return <Mini key={k} x={1000 + k * 140} y={330} cs={36} picks={[[1, 1], pair[0], pair[1]]} op={ease(f, L(2, 0.08 + k * 0.05), 8) * (1 - ease(f, L(3, 0), 8))} cross={k >= 4 ? ease(f, L(2, 0.55), 10) : 0} />;
        })}
      </Stage>
      <ChoiceRow x={1000} y={150} hi={{ 4: { kind: 'bad', from: L(0, 0.05) }, 0: { kind: 'bad', from: L(1, 0.05) }, 1: { kind: 'bad', from: L(2, 0.05) }, 3: { kind: 'bad', from: L(3, 0.05) } }} />
      {/* L0 */}
      <Card x={1000} y={300} w={380} h={170} start={L(0, 0.3)} border={C.red} out={L(1, 0)}>
        <div style={{ textAlign: 'center' }}><div style={{ fontSize: 90, fontWeight: 900, color: C.red, lineHeight: 1 }}>62</div><div style={{ fontSize: 44, fontWeight: 800 }}>bad picks</div></div>
      </Card>
      <Lab x={1000} y={520} start={L(0, 0.6)} size={56} color={C.red} w={840} out={L(1, 0)}>the opposite question</Lab>
      {/* L1 */}
      <Card x={1000} y={300} w={380} h={130} start={L(1, 0.2)} border={C.primary} out={L(2, 0)}><span style={{ fontSize: 44, fontWeight: 900 }}>Case 2: 16</span></Card>
      <Card x={1440} y={300} w={380} h={130} start={L(1, 0.35)} border={C.red} dashed out={L(2, 0)}><span style={{ fontSize: 80, fontWeight: 900, color: C.red }}>?</span></Card>
      <Lab x={1000} y={480} start={L(1, 0.55)} size={52} color={C.red} w={840} out={L(2, 0)}>Case 1 is missing</Lab>
      {/* L2 */}
      <Lab x={1000} y={265} start={L(2, 0.1)} size={44} color={C.muted} w={840} out={L(3, 0)}>center picks</Lab>
      <Lab x={1000} y={470} start={L(2, 0.5)} size={52} color={C.red} w={840} out={L(3, 0)}>2 diagonal pairs missed</Lab>
      <Eq x={1000} y={560} tex="16 + 4 = 20" start={L(2, 0.82)} size={72} out={L(3, 0)} />
      {/* L3 */}
      <Lab x={1000} y={300} start={L(3, 0.25)} size={64} color={C.red} w={840} out={L(4, 0)}>just 2 squares</Lab>
      {/* L4 */}
      <Eq x={1000} y={300} tex="9 \times 8 = 72" start={L(4, 0.05)} size={72} out={L(5, 0)} />
      <Lab x={1000} y={400} start={L(4, 0.35)} size={52} color={C.violet} w={840} out={L(5, 0)}>2 orders: 1, 2 and 2, 1</Lab>
      <Eq x={1000} y={490} tex="72 \div 2 = 36" start={L(4, 0.72)} size={72} out={L(5, 0)} />
      {/* L5 */}
      <Lab x={1000} y={400} start={L(5, 0.25)} size={56} color={C.red} w={840} out={L(6, 0)}>12 touching pairs</Lab>
      <Eq x={1000} y={600} tex="36 - 12 = 24" start={L(5, 0.6)} size={72} out={L(6, 0)} />
      {/* L6 */}
      <Card x={1000} y={300} w={820} h={290} start={L(6, 0.15)} border={C.primary}>
        <div style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', lineHeight: 1.25, padding: '0 34px' }}>Read what's asked. Check every case, including the center.</div>
      </Card>
      {all2 > 5 && null}
    </>
  );
};

// ---- variant ----

const V_OX = 260, V_OY = 440;
const VH: [Cell, Cell][] = range(2).flatMap((r) => range(3).map((c) => [[r, c], [r, c + 1]] as [Cell, Cell]));
const VV: [Cell, Cell][] = range(4).map((c) => [[0, c], [1, c]] as [Cell, Cell]);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (t: number) => at(scene, 0, t);
  const draw = ease(f, L(0.3), 16);
  const [w, h] = [4 * CS + 3 * GPX, 2 * CS + GPX];
  return (
    <>
      <Card x={110} y={140} w={1700} h={200} start={0}>
        <div style={{ width: 1600, fontSize: 48, fontWeight: 600, lineHeight: 1.3 }}>
          A <Mark on={L(0.35)}>2-by-4 grid</Mark> has 8 unit squares. How many ways can you <Mark on={L(0.62)}>choose 3</Mark> of the squares so that <Mark on={L(0.76)}>no two chosen squares share a side</Mark>?
        </div>
      </Card>
      <Stage>
        <Grid ox={V_OX} oy={V_OY} rows={2} cols={4} op={draw} />
        <g stroke={C.violet} strokeWidth={6} fill="none" strokeLinecap="round" opacity={ease(f, L(0.4), 10)}>
          <path d={`M ${V_OX + w + 36} ${V_OY} v ${h}`} /><path d={`M ${V_OX + w + 24} ${V_OY} h 24`} /><path d={`M ${V_OX + w + 24} ${V_OY + h} h 24`} />
          <path d={`M ${V_OX} ${V_OY - 34} h ${w}`} /><path d={`M ${V_OX} ${V_OY - 46} v 24`} /><path d={`M ${V_OX + w} ${V_OY - 46} v 24`} />
        </g>
      </Stage>
      <Lab x={V_OX + w + 74} y={V_OY + h / 2 - 34} w={300} start={L(0.42)} size={52} color={C.violet}>2 tall</Lab>
      <Lab x={V_OX + w / 2} y={V_OY - 96} w={w} align="center" start={L(0.5)} size={52} color={C.violet}>4 wide</Lab>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const OX = 140, OY = 220;
  const geo = { ox: OX, oy: OY };
  const hT = (k: number) => L(1, 0.22 + k * 0.045);
  const vT = (k: number) => L(1, 0.58 + k * 0.05);
  const pairOn = ease(f, L(2, 0.05), 8) * (1 - ease(f, L(3, 0), 8));
  const others: Cell[] = range(8).map((i) => [Math.floor(i / 4), i % 4] as Cell).filter(([r, c]) => !(r === 0 && c <= 1));
  const flash = (r: number, c: number) => { const k = others.findIndex(([a, b]) => a === r && b === c); return k < 0 ? 0 : bump(f, L(2, 0.3 + k * 0.07), 10); };
  // straight chains (L3)
  const sT = [0.1, 0.25, 0.4, 0.55].map((t) => L(3, t));
  const si = stepIdx(f, sT);
  const straightCells: Cell[] = si < 0 ? [] : [[si < 2 ? 0 : 1, 0], [si < 2 ? 0 : 1, 1], [si < 2 ? 0 : 1, 2]].map(([r, c]) => [r, c + (si % 2)] as Cell);
  // bent (L4)
  const lT = [0.12, 0.22, 0.32, 0.42].map((t) => L(4, t));
  const li = stepIdx(f, lT);
  const bT = [0.55, 0.7].map((t) => L(4, t));
  const bi = stepIdx(f, bT);
  const block = (k: number): Cell[] => [[0, k], [0, k + 1], [1, k], [1, k + 1]];
  const lShape = (k: number): Cell[] => block(0).filter((_, j) => j !== [3, 2, 1, 0][k]);
  let halo: Cell[] = [];
  if (f >= L(3, 0) && f < L(3, 0.7)) halo = straightCells;
  else if (f >= L(4, 0.02) && f < L(5, 0)) halo = bi >= 0 ? block(bi + 1) : li >= 0 ? lShape(li) : block(0);
  const tall = ease(f, L(3, 0.72), 10) * (1 - ease(f, L(4, 0), 8));
  const gh = has([[0, 0], [0, 1]]);
  const lastT = L(6, 0.9);
  const [w, h] = [4 * CS + 3 * GPX, 2 * CS + GPX];
  const q = ease(f, L(0, 0), 8);
  return (
    <>
      <Stage>
        <Halo {...geo} cells={halo} />
        <Grid {...geo} rows={2} cols={4} op={q} pick={(r, c) => (gh(r, c) ? pairOn : 0)} glow={flash} />
        {VH.map(([a, b], k) => <Bar key={`h${k}`} {...geo} a={a} b={b} w={14} op={ease(f, hT(k), 6) * (1 - ease(f, L(2, 0), 8))} />)}
        {VV.map(([a, b], k) => <Bar key={`v${k}`} {...geo} a={a} b={b} w={14} op={ease(f, vT(k), 6) * (1 - ease(f, L(2, 0), 8))} />)}
        <Bar {...geo} a={[0, 0]} b={[0, 1]} op={pairOn} badge />
        <g stroke={C.red} strokeWidth={6} fill="none" strokeLinecap="round" opacity={tall}>
          <path d={`M ${OX - 30} ${OY} v ${h}`} /><path d={`M ${OX - 42} ${OY} h 24`} /><path d={`M ${OX - 42} ${OY + h} h 24`} />
        </g>
        {tall > 0 && <BigX x={OX + CS / 2} y={OY + h / 2} r={34} op={tall} />}
      </Stage>
      {/* left notes */}
      <Lab x={OX + w / 2} y={OY + h + 30} w={w} align="center" start={L(1, 0.3)} size={50} color={C.red} out={L(2, 0)}>{f >= vT(0) ? 'columns: 4' : 'rows: 3 + 3 = 6'}</Lab>
      <Lab x={OX + w / 2} y={OY + h + 30} w={w} align="center" start={L(2, 0.5)} size={50} color={C.ink} out={L(3, 0)}>1 pair + the 6 others</Lab>
      <Lab x={OX + w / 2} y={OY + h + 30} w={w} align="center" start={L(3, 0.72)} size={50} color={C.red} out={L(4, 0)}>only 2 tall: no straight chain</Lab>
      <Lab x={OX + w / 2} y={OY + h + 30} w={w} align="center" start={L(4, 0.05)} size={50} color={C.violet} out={L(5, 0)}>{bi >= 0 ? `${bi + 2} blocks` : '2×2 block: 4 L shapes'}</Lab>
      {/* right panel rows */}
      <Eq x={1000} y={170} tex="8 \times 7 \times 6 \div 6 = 56" start={L(0, 0.55)} size={60} />
      <Lab x={1000} y={245} start={L(0, 0.75)} size={40} color={C.muted} w={800}>all picks</Lab>
      <Eq x={1000} y={330} tex="6 + 4 = 10" start={L(1, 0.8)} size={64} out={L(5, 0)} />
      <Lab x={1400} y={348} start={L(1, 0.85)} size={40} color={C.muted} w={460} out={L(5, 0)}>touching pairs</Lab>
      <Eq x={1000} y={430} tex="10 \times 6 = 60" start={L(2, 0.72)} size={64} out={L(5, 0)} />
      <Eq x={1000} y={530} tex="2 + 2 = 4" start={L(3, 0.62)} size={64} out={L(5, 0)} />
      <Lab x={1400} y={548} start={L(3, 0.65)} size={40} color={C.muted} w={440} out={L(5, 0)}>straight chains</Lab>
      <Eq x={1000} y={630} tex="3 \times 4 = 12" start={L(4, 0.8)} size={64} out={L(5, 0)} />
      <Lab x={1400} y={648} start={L(4, 0.82)} size={40} color={C.muted} w={440} out={L(5, 0)}>bent chains</Lab>
      <Eq x={1000} y={330} tex="4 + 12 = 16 \text{ chains}" start={L(5, 0.12)} size={64} />
      <Eq x={1000} y={440} tex="\text{bad: } 60 - 16 = 44" start={L(5, 0.6)} size={64} />
      <div style={{ transform: `scale(${1 + 0.08 * bump(f, lastT, 14)})`, transformOrigin: '1000px 600px' }}>
        <Eq x={1000} y={570} tex={f >= lastT ? '\\text{good: } 56 - 44 = \\textcolor{#21c45d}{12}' : '\\text{good: } 56 - 44 = 12'} start={L(6, 0.1)} size={64} />
      </div>
      <Chime start={lastT} />
    </>
  );
};

// ---- recap ----

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const out = fadeTo(f, L(2, 0.05));
  return (
    <>
      <div style={{ opacity: out }}>
        <Card x={140} y={150} w={1640} h={270} start={L(0, 0.05)} border={C.primary}>
          <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.3, textAlign: 'left', padding: '0 50px', flex: 1 }}>Rule easier to break than follow? Count the bad picks, then subtract.</div>
        </Card>
        <Eq x={540} y={440} tex="\text{all} - \text{bad} = \text{good}" start={L(0, 0.7)} size={64} color={C.primary} />
        <Card x={140} y={540} w={1640} h={230} start={L(1, 0.05)} border={C.violet} style={{ justifyContent: 'flex-start' }}>
          <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.3, textAlign: 'left', padding: '0 50px', maxWidth: 1250 }}>Counting over pairs? Undo anything counted twice.</div>
        </Card>
      </div>
      <Stage>
        <g opacity={out * ease(f, L(1, 0.4), 10)}>
          <Mini x={1440} y={590} cs={50} picks={TOP} bars={[[[0, 0], [0, 1]], [[0, 1], [0, 2]]]} />
          <Tally x={1650} y={620} n={2} />
          <line x1={1670} y1={616} x2={1698} y2={680} stroke={C.red} strokeWidth={8} strokeLinecap="round" opacity={ease(f, L(1, 0.7), 12)} />
        </g>
      </Stage>
      <SignOff start={L(2, 0.1)} text="Keep counting carefully!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  center: Center,
  ring: Ring,
  total: Total,
  pairs: Pairs,
  chains: Chains,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): a good pick next to a bad pick, no answer.
export const Thumb: React.FC = () => {
  const g = has([[0, 0], [1, 1], [2, 2]]);
  const b = has([[0, 0], [0, 1], [2, 2]]);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Think', "it's", <span style={{ color: C.red }}>62?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Grid ox={20} oy={110} cs={138} gp={7} pick={(r, c) => (g(r, c) ? 1 : 0)} />
        <Grid ox={500} oy={150} cs={50} gp={5} pick={(r, c) => (b(r, c) ? 1 : 0)} />
        <Bar ox={500} oy={150} cs={50} gp={5} a={[0, 0]} b={[0, 1]} w={9} />
        <BigX x={570} y={380} r={40} />
      </svg>
    </ThumbFrame>
  );
};
