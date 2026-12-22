import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Choices, Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-22-upright-tile-walls';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const L = (s: Scene, i: number, t = 0) => at(s, i, t);
const NEVER = 1e9;
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

const PUR = '#7b61ff';
const GRN = '#0cc281';
const AMB = '#f5a524';
const TEA = '#14b8a6';
const DK = '#333333';
const GREY = '#8a91a0';
const BLUE = '#3c83f6';

// ---------------------------------------------------------------- board + tiles
type Bd = { n: number; ox: number; oy: number; cs: number; gap?: number };
const MAIN = (n = 7, gap = 0): Bd => ({ n, ox: 120, oy: 330, cs: 110, gap });
const cxOf = (b: Bd, c: number) => b.ox + c * b.cs;
const ryOf = (b: Bd, r: number) => b.oy + r * b.cs + (r === 0 ? -(b.gap ?? 0) : b.gap ?? 0);

/** A tile: row r, column c (0-based), length n; v = upright (a wall, both rows). */
type Tl = { r: number; c: number; n: number; v?: boolean };
type Part = 'W' | [number[], number[]];
const cover = (parts: Part[], c0 = 0): Tl[] => {
  let c = c0;
  const out: Tl[] = [];
  for (const p of parts) {
    if (p === 'W') {
      out.push({ r: 0, c, n: 2, v: true });
      c++;
    } else {
      [0, 1].forEach((row) => {
        let cc = c;
        for (const n of p[row]) {
          out.push({ r: row, c: cc, n });
          cc += n;
        }
      });
      c += p[0].reduce((a, v) => a + v, 0);
    }
  }
  return out;
};
const walls = (idx: number[]): Tl[] => idx.map((c) => ({ r: 0, c, n: 2, v: true }));
const tileColor = (t: Tl) => (t.v ? PUR : t.n === 2 ? GRN : t.n === 3 ? AMB : TEA);

type Tint = (r: number, c: number, f: number) => [string, number] | null;
const Board: React.FC<{ b: Bd; tint?: Tint }> = ({ b, tint }) => {
  const f = useCurrentFrame();
  const w = b.n * b.cs;
  return (
    <g>
      {[0, 1].map((r) => {
        const y = ryOf(b, r);
        return (
          <g key={r}>
            <rect x={b.ox} y={y} width={w} height={b.cs} rx={Math.min(10, b.cs / 8)} fill="#fff" />
            {tint &&
              range(b.n).map((c) => {
                const t = tint(r, c, f);
                return t && t[1] > 0.005 ? <rect key={c} x={cxOf(b, c)} y={y} width={b.cs} height={b.cs} fill={t[0]} opacity={t[1]} /> : null;
              })}
            {range(b.n + 1).map((i) => (
              <line key={i} x1={b.ox + i * b.cs} y1={y} x2={b.ox + i * b.cs} y2={y + b.cs} stroke={C.line} strokeWidth={b.cs > 60 ? 3 : 2} />
            ))}
            <line x1={b.ox} y1={y} x2={b.ox + w} y2={y} stroke={C.line} strokeWidth={b.cs > 60 ? 3 : 2} />
            <line x1={b.ox} y1={y + b.cs} x2={b.ox + w} y2={y + b.cs} stroke={C.line} strokeWidth={b.cs > 60 ? 3 : 2} />
            <rect x={b.ox} y={y} width={w} height={b.cs} rx={Math.min(10, b.cs / 8)} fill="none" stroke={DK} strokeWidth={b.cs > 60 ? 5 : 3} />
          </g>
        );
      })}
    </g>
  );
};

const Tile: React.FC<{ b: Bd; t: Tl; start?: number; end?: number; mode?: 'solid' | 'ghost' | 'red'; glow?: boolean }> = ({ b, t, start = -999, end, mode = 'solid', glow }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 6) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o <= 0.01) return null;
  const pad = b.cs * 0.055;
  const x = cxOf(b, t.c) + pad;
  const y = ryOf(b, t.r) + pad;
  const w = (t.v ? 1 : t.n) * b.cs - 2 * pad;
  const h = t.v ? 2 * b.cs + 2 * (b.gap ?? 0) - 2 * pad : b.cs - 2 * pad;
  const sw = b.cs > 60 ? 4 : 3;
  const sty =
    mode === 'solid' ? { fill: tileColor(t), stroke: DK, strokeWidth: t.v ? sw + 1 : sw }
    : mode === 'red' ? { fill: 'rgba(239,67,67,0.25)', stroke: C.red, strokeWidth: 6, strokeDasharray: '14 10' }
    : { fill: 'rgba(138,145,160,0.10)', stroke: GREY, strokeWidth: 5, strokeDasharray: '14 10' };
  return (
    <g opacity={o} style={{ transformBox: 'fill-box', transformOrigin: 'center', transform: `scale(${0.88 + 0.12 * Math.min(1, o * 1.2)})` }}>
      {glow && <rect x={x - 8} y={y - 8} width={w + 16} height={h + 16} rx={b.cs * 0.2} fill="none" stroke={PUR} strokeWidth={16} opacity={0.35} />}
      <rect x={x} y={y} width={w} height={h} rx={b.cs * 0.14} {...sty} />
    </g>
  );
};

const Tiles: React.FC<{ b: Bd; list: Tl[]; times?: number[]; end?: number; mode?: 'solid' | 'ghost' | 'red' }> = ({ b, list, times, end, mode }) => (
  <>
    {list.map((t, i) => (
      <Tile key={i} b={b} t={t} start={times ? times[i] : -999} end={end} mode={mode} />
    ))}
  </>
);

const spread = (sc: Scene, i: number, t0: number, t1: number, n: number) => range(n).map((k) => L(sc, i, n === 1 ? t0 : t0 + ((t1 - t0) * k) / (n - 1)));

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
    {children}
  </svg>
);

// ---------------------------------------------------------------- HTML helpers
const Fade: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode; w?: number; center?: boolean }> = ({ x, y, start, end, children, w, center }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; solid?: boolean; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, solid, size = 48, center, children }) => (
  <Fade x={x} y={y} start={start} end={end} center={center}>
    <div style={{ display: 'inline-block', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '2px 26px', fontSize: size, fontWeight: 900 }}>{children}</div>
  </Fade>
);

const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end, tex, size = 64, color }) => (
  <Fade x={x} y={y} start={start} end={end}>
    <Tex tex={tex} size={size} color={color} />
  </Fade>
);

const XMk: React.FC<{ cx: number; cy: number; start: number; end?: number; r?: number }> = ({ cx, cy, start, end, r = 30 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <g opacity={o} stroke={C.red} strokeWidth={13} strokeLinecap="round">
      <circle cx={cx} cy={cy} r={r + 18} fill="#fff" stroke="none" opacity={0.85} />
      <line x1={cx - r} y1={cy - r} x2={cx + r} y2={cy + r} />
      <line x1={cx + r} y1={cy - r} x2={cx - r} y2={cy + r} />
    </g>
  );
};

const Reveal: React.FC<{ x: number; y: number; start: number; chimeAt: number; children: React.ReactNode }> = ({ x, y, start, chimeAt, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <>
      <Sequence from={chimeAt} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {p > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${0.7 + 0.3 * p})`, opacity: p, transformOrigin: 'left top', background: C.green, color: '#fff', borderRadius: 36, padding: '6px 54px', fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          {children}
        </div>
      )}
    </>
  );
};

// ---------------------------------------------------------------- stretches, brackets, walls
const RW = [1, 0, 1, 1, 1, 2, 2, 3]; // ways to fill one row of length n with 2s and 3s
const RW2 = [1, 0, 1, 0, 2]; // ... with 2s and 4s
const strs = (n: number, ws: number[]) => {
  const out: { c: number; len: number }[] = [];
  let p = -1;
  for (const w of [...ws, n]) {
    out.push({ c: p + 1, len: w - p - 1 });
    p = w;
  }
  return out;
};

const Brackets: React.FC<{ b: Bd; ws: number[]; rw?: number[]; start: number; end?: number; first?: boolean; ways?: boolean }> = ({ b, ws, rw = RW, start, end, first, ways = true }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  let list = strs(b.n, ws);
  if (first) list = list.slice(0, 1);
  const y0 = b.oy + 2 * b.cs + (b.gap ?? 0) + 18;
  return (
    <div style={{ opacity: o }}>
      {list.map((s, i) => {
        const x1 = cxOf(b, s.c) + 6;
        const w = s.len * b.cs - 12;
        const wy = (rw[s.len] ?? 0) ** 2;
        const bad = wy === 0;
        const cx = x1 + w / 2;
        if (s.len === 0) {
          if (ws.length > 2) return null;
          return (
            <div key={i} style={{ position: 'absolute', left: cxOf(b, s.c), top: y0 - 6, transform: 'translateX(-50%)', fontSize: 44, fontWeight: 900, color: GREY, background: '#fff', border: `3px solid ${C.line}`, borderRadius: 999, padding: '0 16px' }}>0</div>
          );
        }
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x1, top: y0, width: w, height: 16, borderLeft: `5px solid ${GREY}`, borderRight: `5px solid ${GREY}`, borderBottom: `5px solid ${GREY}`, borderRadius: '0 0 10px 10px' }} />
            <div style={{ position: 'absolute', left: cx, top: y0 + 26, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 900, color: bad ? C.red : DK, background: '#fff', border: `4px solid ${bad ? C.red : GREY}`, borderRadius: 999, padding: '0 22px', whiteSpace: 'nowrap' }}>{s.len}</div>
            {ways && (
              <div style={{ position: 'absolute', left: cx, top: y0 + 94, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 900, color: bad ? C.red : PUR, whiteSpace: 'nowrap' }}>{bad ? '✗' : `×${wy}`}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/** A wall configuration shown during [a, b): walls hop from column to column, with automatic stretch brackets. */
type Cfg = { w: number[]; a: number; b?: number };
const WallSeq: React.FC<{ bd: Bd; cfgs: Cfg[]; rw?: number[]; ways?: boolean; first?: boolean }> = ({ bd, cfgs, rw, ways, first }) => (
  <>
    {cfgs.map((c, i) => (
      <Brackets key={`b${i}`} b={bd} ws={c.w} rw={rw} start={c.a} end={c.b} ways={ways} first={first} />
    ))}
  </>
);
const WallTiles: React.FC<{ bd: Bd; cfgs: Cfg[] }> = ({ bd, cfgs }) => (
  <>
    {cfgs.map((c, i) => (
      <Tiles key={i} b={bd} list={walls(c.w)} times={c.w.map(() => c.a)} end={c.b} />
    ))}
  </>
);
/** consecutive configs slice a line from t0 to t1 evenly. */
const hops = (sc: Scene, i: number, t0: number, t1: number, list: number[][]): Cfg[] =>
  list.map((w, k) => ({ w, a: L(sc, i, t0 + ((t1 - t0) * k) / list.length), b: k === list.length - 1 ? L(sc, i, t1) : L(sc, i, t0 + ((t1 - t0) * (k + 1)) / list.length) }));

// ---------------------------------------------------------------- mini row strips and boards
const RowStrip: React.FC<{ x: number; y: number; pieces: number[]; cs?: number; start: number; end?: number; hi?: [number, number] }> = ({ x, y, pieces, cs = 50, start, end, hi }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const pulse = hi ? ease(f, hi[0], 8) * (1 - ease(f, hi[1], 10)) : 0;
  let c = 0;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: o, overflow: 'visible' }} width={pieces.reduce((a, v) => a + v, 0) * cs} height={cs}>
      {pieces.map((n, i) => {
        const x0 = c * cs;
        c += n;
        const col = n === 2 ? GRN : n === 3 ? AMB : TEA;
        return (
          <g key={i}>
            {n === 3 && pulse > 0 && <rect x={x0 - 5} y={-5} width={n * cs - 2 + 10} height={cs - 4 + 10} rx={12} fill="none" stroke={AMB} strokeWidth={10} opacity={pulse * 0.7} />}
            <rect x={x0 + 2} y={2} width={n * cs - 4} height={cs - 4} rx={8} fill={col} stroke={DK} strokeWidth={3} />
          </g>
        );
      })}
    </svg>
  );
};

const MiniBoard: React.FC<{ x: number; y: number; n?: number; cs?: number; list: Tl[]; start: number; end?: number; cross?: boolean; tint?: number[] }> = ({ x, y, n = 7, cs = 40, list, start, end, cross, tint }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const b: Bd = { n, ox: 0, oy: 0, cs };
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: o, overflow: 'visible' }} width={n * cs} height={2 * cs}>
      <Board b={b} tint={tint ? (_r, c) => (tint.includes(c) ? [GREY, 0.28] : null) : undefined} />
      <Tiles b={b} list={list} />
      {cross && (
        <g stroke={C.red} strokeWidth={9} strokeLinecap="round">
          <line x1={10} y1={10} x2={n * cs - 10} y2={2 * cs - 10} />
          <line x1={n * cs - 10} y1={10} x2={10} y2={2 * cs - 10} />
        </g>
      )}
    </svg>
  );
};

// ---------------------------------------------------------------- shared cards
const QCard: React.FC<{ x: number; y: number; w: number; size: number; marks?: number[]; variant?: boolean }> = ({ x, y, w, size, marks = [NEVER, NEVER], variant }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    {variant ? (
      <>
        A <Tex tex="2\times 5" size={size} /> board is covered by <Tex tex="1\times 2" size={size} /> and <Tex tex="1\times 4" size={size} /> tiles, <Mark on={marks[0]}>no gaps or overlaps</Mark>. <Mark on={marks[1]}>Tiles may be turned.</Mark> In how many ways?
      </>
    ) : (
      <>
        A <Tex tex="2\times 7" size={size} /> board is covered by <Tex tex="1\times 2" size={size} /> and <Tex tex="1\times 3" size={size} /> tiles, <Mark on={marks[0]}>with no gaps or overlaps</Mark>. Tiles may be turned. <Mark on={marks[1]}>In how many ways can it be covered?</Mark>
      </>
    )}
  </div>
);

const Swatch: React.FC<{ x: number; y: number; n: number; color: string; start: number; label: string }> = ({ x, y, n, color, start, label }) => (
  <Fade x={x} y={y} start={start}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <div style={{ width: n * 55, height: 55, borderRadius: 12, background: color, border: `4px solid ${DK}`, boxSizing: 'border-box' }} />
      <div style={{ fontSize: 48, fontWeight: 800 }}>{label}</div>
    </div>
  </Fade>
);

const CH5 = ['21', '51', '56', '60', '64'];

// ================================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const bA: Bd = { n: 4, ox: 140, oy: 250, cs: 90 };
  const bB: Bd = { n: 5, ox: 140, oy: 520, cs: 90 };
  const f = useCurrentFrame();
  const pulse = 1 + 0.05 * Math.sin(f * 0.25) * ease(f, L(scene, 1, 0.5), 10);
  return (
    <>
      <Svg>
        <Board b={bA} />
        <Tiles b={bA} list={cover([[[2, 2], [2, 2]]])} />
        <Board b={bB} />
        <Tiles b={bB} list={cover([[[2, 3], [3, 2]]])} />
      </Svg>
      <Svg><g opacity={ease(f, L(scene, 1, 0.5), 10)}><Board b={{ n: 7, ox: 1000, oy: 600, cs: 70 }} /></g></Svg>
      <Chip x={560} y={290} start={L(scene, 0, 0.35)} color={PUR} solid size={64}>7 ways</Chip>
      <Chip x={640} y={560} start={L(scene, 0, 0.75)} color={PUR} solid size={64}>15 ways</Chip>
      <TexAt x={1000} y={200} start={L(scene, 1, 0.0)} tex="7 \times 2 = 14" size={100} />
      <TexAt x={1000} y={360} start={L(scene, 1, 0.15)} tex="15 > 14" size={100} color={C.green} />
      <Fade x={1530} y={540} start={L(scene, 1, 0.45)}>
        <div style={{ fontSize: 220, fontWeight: 900, color: PUR, transform: `scale(${pulse})` }}>?</div>
      </Fade>
    </>
  );
};

// ================================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Board b={MAIN()} />
    </Svg>
    <QCard x={980} y={120} w={880} size={44} marks={[L(scene, 1, 0.2), L(scene, 1, 0.65)]} />
    <Swatch x={120} y={590} n={2} color={GRN} start={L(scene, 0, 0.5)} label="1×2" />
    <Swatch x={380} y={590} n={3} color={AMB} start={L(scene, 0, 0.7)} label="1×3" />
    <Chip x={690} y={582} start={L(scene, 1, 0.45)} color={PUR} size={48}>↻ turn</Chip>
    <Choices x={120} y={720} start={(i) => L(scene, 2, 0.1 + 0.16 * i)} items={CH5} />
  </>
);

// ================================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const b = MAIN();
  return (
    <>
      <Svg>
        <Board b={b} />
        <Tile b={b} t={{ r: 0, c: 1, n: 2 }} start={L(scene, 0, 0.25)} />
        <Tile b={b} t={{ r: 0, c: 4, n: 2, v: true }} start={L(scene, 0, 0.55)} />
      </Svg>
      <Chip x={285} y={580} start={L(scene, 0, 0.3)} color={GRN} size={52} center>flat ✓</Chip>
      <Chip x={725} y={580} start={L(scene, 0, 0.6)} color={PUR} size={52} center>standing ✓</Chip>
    </>
  );
};

// ================================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={130} w={1150} size={46} />
    <Choices x={110} y={560} start={() => 0} items={CH5} />
    <Countdown scene={scene} seconds={5} x={1570} y={540} tick={TICK} />
  </>
);

// ================================================================ key
const Key: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = 20 * ease(f, L(scene, 3, 0.15), 14);
  const b = MAIN(7, g);
  const pad = 6;
  const tx = cxOf(b, 2) + pad;
  const standO = win(f, L(scene, 0, 0.08), L(scene, 0, 0.45));
  const midRow = (r: number) => ryOf(b, r) + b.cs / 2;
  return (
    <>
      <Svg>
        <Board b={b} />
        {standO > 0.01 && (
          <g opacity={standO}>
            <rect x={tx} y={b.oy - b.cs + pad} width={b.cs - 2 * pad} height={3 * b.cs - 2 * pad} rx={14} fill={AMB} stroke={DK} strokeWidth={4} />
            <rect x={tx} y={b.oy - b.cs + pad} width={b.cs - 2 * pad} height={b.cs - pad} rx={14} fill="rgba(239,67,67,0.35)" stroke={C.red} strokeWidth={6} strokeDasharray="14 10" />
            <XMk cx={tx + (b.cs - 2 * pad) / 2} cy={b.oy - b.cs / 2} start={-999} />
          </g>
        )}
        <Tile b={b} t={{ r: 0, c: 2, n: 3 }} start={L(scene, 0, 0.5)} end={L(scene, 1, 0.1)} />
        <Tile b={b} t={{ r: 0, c: 3, n: 2, v: true }} start={L(scene, 1, 0.3)} glow={f >= L(scene, 2, 0)} />
        <Tile b={b} t={{ r: 0, c: 1, n: 2 }} start={L(scene, 2, 0.15)} end={L(scene, 3, 0)} />
        <Tile b={b} t={{ r: 0, c: 2, n: 2 }} mode="red" start={L(scene, 2, 0.55)} end={L(scene, 3, 0)} />
        <XMk cx={cxOf(b, 3) + b.cs / 2} cy={midRow(0)} start={L(scene, 2, 0.6)} end={L(scene, 3, 0)} />
      </Svg>
      <Fade x={960} y={330} start={L(scene, 0, 0.15)} end={L(scene, 2, 0)}>
        <div style={{ fontSize: 72, fontWeight: 900, color: C.red }}>only 2 tall</div>
      </Fade>
      <Chip x={505} y={252} start={L(scene, 1, 0.4)} color={PUR} solid size={48} center>wall</Chip>
      <Fade x={920} y={midRow(0) - 30} start={L(scene, 3, 0.3)}><div style={{ fontSize: 48, fontWeight: 800, color: GRN }}>top row</div></Fade>
      <Fade x={920} y={midRow(1) - 30} start={L(scene, 3, 0.4)}><div style={{ fontSize: 48, fontWeight: 800, color: GRN }}>bottom row</div></Fade>
      <Chip x={500} y={640} start={L(scene, 3, 0.5)} color={PUR} solid size={56} center>filled separately</Chip>
    </>
  );
};

// ================================================================ rows
const ROWS: { len: number; ways: number; pcs: number[][] }[] = [
  { len: 0, ways: 1, pcs: [] },
  { len: 1, ways: 0, pcs: [] },
  { len: 2, ways: 1, pcs: [[2]] },
  { len: 3, ways: 1, pcs: [[3]] },
  { len: 4, ways: 1, pcs: [[2, 2]] },
  { len: 5, ways: 2, pcs: [[2, 3], [3, 2]] },
  { len: 6, ways: 2, pcs: [[3, 3], [2, 2, 2]] },
  { len: 7, ways: 3, pcs: [[3, 2, 2], [2, 3, 2], [2, 2, 3]] },
];
const STRETCH = [1, 0, 1, 1, 1, 4, 4, 9];
const STRETCH_TEX = ['1', '0', '1', '1', '1', '2\\times2=4', '2\\times2=4', '3\\times3=9'];

const Rows: SceneComponent = ({ scene }) => {
  const RC = 44;
  const times = [L(scene, 1, 0.1), L(scene, 1, 0.55), L(scene, 2, 0.1), L(scene, 2, 0.25), L(scene, 2, 0.4), L(scene, 2, 0.6), L(scene, 2, 0.78), L(scene, 3, 0.1)];
  const y = (i: number) => 170 + i * 82;
  return (
    <>
      <Chip x={520} y={100} start={L(scene, 0, 0.2)} color={PUR} size={44}>fill ONE row with 2s and 3s</Chip>
      {ROWS.map((r, i) => (
        <div key={i}>
          <Fade x={120} y={y(i) + 4} start={times[i]}>
            <div style={{ fontSize: 48, fontWeight: 900 }}><span style={{ fontSize: 34, color: C.muted }}>length </span>{r.len}</div>
          </Fade>
          <Fade x={330} y={y(i) + 4} start={times[i] + 4}>
            <div style={{ fontSize: 48, fontWeight: 900, color: r.ways ? PUR : C.red }}>{r.ways} {r.ways === 1 ? 'way' : 'ways'}</div>
          </Fade>
          {r.pcs.map((p, k) => (
            <RowStrip key={k} x={540 + k * (r.len * RC + 24)} y={y(i) + 8} cs={RC} pieces={p} start={times[i] + 6 + k * 3}
              hi={r.len === 7 ? [L(scene, 3, 0.3 + 0.28 * k), L(scene, 3, 0.52 + 0.28 * k)] : undefined} />
          ))}
          {r.len === 0 && <Fade x={540} y={y(i) + 4} start={times[i] + 6}><div style={{ fontSize: 44, color: C.muted, fontWeight: 700 }}>nothing to fill</div></Fade>}
          {r.len === 1 && <Fade x={540} y={y(i) + 4} start={times[i] + 6}><div style={{ fontSize: 52, color: C.red, fontWeight: 900 }}>✗</div></Fade>}
          <Fade x={1590} y={y(i) + 6} start={L(scene, 4, 0.08 + 0.1 * i)}><Tex tex={STRETCH_TEX[i]} size={46} color={r.len >= 5 ? PUR : C.ink} /></Fade>
        </div>
      ))}
      <Chip x={1330} y={100} start={L(scene, 4, 0.0)} color={PUR} size={36}>two rows: ways × ways</Chip>
    </>
  );
};

// ---------------------------------------------------------------- stretch strip (top right)
const StretchStrip: React.FC<{ start: number; y?: number; row?: number }> = ({ start, y = 105, row = 52 }) => (
  <Fade x={1010} y={y} start={start}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, background: '#fff', borderRadius: 18, padding: '4px 16px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      <div style={{ display: 'flex', alignItems: 'center', height: row }}>
        <div style={{ width: 150, fontSize: 34, color: C.muted, fontWeight: 700 }}>stretch</div>
        {range(8).map((i) => <div key={i} style={{ width: 82, textAlign: 'center', fontSize: 48, lineHeight: 1, fontWeight: 700, color: C.muted }}>{i}</div>)}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', height: row }}>
        <div style={{ width: 150, fontSize: 34, color: C.muted, fontWeight: 700 }}>ways</div>
        {STRETCH.map((v, i) => <div key={i} style={{ width: 82, textAlign: 'center', fontSize: 52, lineHeight: 1, fontWeight: 900, color: v ? PUR : C.red }}>{v}</div>)}
      </div>
    </div>
  </Fade>
);

// ================================================================ sol1
const WALLS_LABEL = [0, 1, 2, 3, 4, 5, 6, 7];
const SUM_TOTALS = ['9', '11', '18', '10', '5', '6', '0', '1'];

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b = MAIN();
  const ex = cover([[[2, 2, 3], [3, 2, 2]]]);
  const exT = spread(scene, 1, 0.3, 0.85, 6);
  const c2 = hops(scene, 2, 0.05, 0.95, [[0], [6]]);
  const c3 = hops(scene, 3, 0.1, 0.8, [[2], [3], [4]]);
  const c4 = hops(scene, 4, 0.1, 0.9, [[1], [5]]);
  const c5 = hops(scene, 5, 0.15, 0.95, [[0, 1], [0, 6], [5, 6]]);
  const c6 = hops(scene, 6, 0.05, 0.9, [[2, 6], [3, 6], [2, 3], [3, 4], [0, 3], [0, 4]]);
  const c7a = hops(scene, 7, 0.05, 0.5, [[4, 5, 6], [0, 5, 6], [0, 1, 6], [0, 1, 2]]);
  const c7b = [{ w: [2, 5, 6], a: L(scene, 7, 0.55), b: L(scene, 8, 0) }];
  const c8 = hops(scene, 8, 0.05, 0.95, [[3, 4, 5, 6], [2, 3, 4, 5, 6]]);
  const c9a = hops(scene, 9, 0.05, 0.95, [[1, 2, 3, 4, 5, 6], [0, 1, 2, 3, 4, 5, 6]]);
  const all = [...c2, ...c3, ...c4, ...c5, ...c6, ...c7a, ...c7b, ...c8, ...c9a];
  const cellAt = [L(scene, 1, 0.8), L(scene, 3, 0.9), L(scene, 6, 0.9), L(scene, 7, 0.9), L(scene, 8, 0.4), L(scene, 8, 0.9), L(scene, 9, 0.3), L(scene, 9, 0.9)];
  const mini6: [number[], Tl[], number[]][] = [
    [[2, 6], walls([2, 6]), [0, 1, 3, 4, 5]],
    [[3, 6], walls([3, 6]), [0, 1, 2, 4, 5]],
    [[2, 3], walls([2, 3]), [0, 1, 4, 5, 6]],
    [[3, 4], walls([3, 4]), [0, 1, 2, 5, 6]],
    [[0, 3], walls([0, 3]), [1, 2, 4, 5, 6]],
    [[0, 4], walls([0, 4]), [1, 2, 3, 5, 6]],
  ];
  const leftover = f >= L(scene, 9, 0.05) && f < L(scene, 9, 0.5);
  return (
    <>
      <Svg>
        <Board b={b} />
        <Tiles b={b} list={ex} times={exT} end={L(scene, 2, 0)} />
        <WallTiles bd={b} cfgs={all} />
        {leftover && <Tile b={b} t={{ r: 0, c: 0, n: 2, v: true }} mode="red" start={L(scene, 9, 0.1)} end={L(scene, 9, 0.5)} />}
        <XMk cx={cxOf(b, 0) + 55} cy={b.oy + b.cs} start={L(scene, 9, 0.15)} end={L(scene, 9, 0.5)} />
      </Svg>
      <Brackets b={b} ws={[]} start={L(scene, 1, 0.2)} end={L(scene, 2, 0)} />
      <WallSeq bd={b} cfgs={all} />
      <StretchStrip start={L(scene, 0, 0.3)} />
      {/* case area, right */}
      <TexAt x={980} y={290} start={L(scene, 1, 0.6)} end={L(scene, 2, 0)} tex="3 \times 3 = 9" size={90} />
      <Fade x={980} y={420} start={L(scene, 1, 0.65)} end={L(scene, 2, 0)}><div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>top 2+2+3, bottom 3+2+2</div></Fade>
      <TexAt x={980} y={290} start={L(scene, 2, 0.7)} end={L(scene, 3, 0)} tex="4 + 4" size={90} />
      <TexAt x={980} y={290} start={L(scene, 3, 0.1)} end={L(scene, 4, 0)} tex="1 + 1 + 1 = 3" size={80} />
      <TexAt x={980} y={410} start={L(scene, 3, 0.75)} end={L(scene, 4, 0)} tex="4 + 4 + 3 = 11" size={80} />
      <Chip x={980} y={300} start={L(scene, 4, 0.35)} end={L(scene, 5, 0)} color={C.red} size={52}>a stretch of 1: 0 ways</Chip>
      <TexAt x={980} y={290} start={L(scene, 5, 0.6)} end={L(scene, 6, 0)} tex="4 + 4 + 4 = 12" size={90} />
      {mini6.map(([_w, tiles, tint], i) => (
        <div key={i}>
          <MiniBoard x={980 + (i % 3) * 300} y={270 + Math.floor(i / 3) * 135} list={tiles} tint={tint} start={L(scene, 6, 0.05 + 0.12 * i)} end={L(scene, 7, 0)} />
          <Fade x={980 + (i % 3) * 300 + 100} y={270 + Math.floor(i / 3) * 135 + 84} start={L(scene, 6, 0.08 + 0.12 * i)} end={L(scene, 7, 0)}>
            <div style={{ fontSize: 40, fontWeight: 900, color: PUR }}>×1</div>
          </Fade>
        </div>
      ))}
      <TexAt x={980} y={530} start={L(scene, 6, 0.8)} end={L(scene, 7, 0)} tex="12 + 6 = 18" size={56} />
      <Chip x={980} y={290} start={L(scene, 7, 0.15)} end={L(scene, 8, 0)} color={PUR} size={48}>one 4-stretch: 4 places</Chip>
      <Chip x={980} y={390} start={L(scene, 7, 0.6)} end={L(scene, 8, 0)} color={PUR} size={48}>two 2s: choose 2 of 4 gaps = 6</Chip>
      <TexAt x={980} y={500} start={L(scene, 7, 0.85)} end={L(scene, 8, 0)} tex="4 + 6 = 10" size={72} />
      <Chip x={980} y={290} start={L(scene, 8, 0.1)} end={L(scene, 9, 0)} color={PUR} size={48}>4 walls: one 3, 5 places = 5</Chip>
      <Chip x={980} y={390} start={L(scene, 8, 0.6)} end={L(scene, 9, 0)} color={PUR} size={48}>5 walls: one 2, 6 places = 6</Chip>
      <Chip x={980} y={290} start={L(scene, 9, 0.2)} end={L(scene, 10, 0)} color={C.red} size={48}>6 walls: 0 ways</Chip>
      <Chip x={980} y={390} start={L(scene, 9, 0.6)} end={L(scene, 10, 0)} color={C.green} size={48}>7 walls: 1 way</Chip>
      {/* tally table */}
      <Fade x={980} y={625} start={L(scene, 1, 0.4)}>
        <div style={{ display: 'flex', alignItems: 'center', height: 54 }}>
          <div style={{ width: 120, fontSize: 38, color: C.muted, fontWeight: 700 }}>walls</div>
          {WALLS_LABEL.map((i) => <div key={i} style={{ width: 95, textAlign: 'center', fontSize: 48, fontWeight: 700, color: C.muted }}>{i}</div>)}
        </div>
      </Fade>
      <Fade x={980} y={684} start={L(scene, 1, 0.4)}>
        <div style={{ width: 120, fontSize: 38, color: C.muted, fontWeight: 700 }}>ways</div>
      </Fade>
      {SUM_TOTALS.map((v, i) => (
        <Fade key={i} x={1100 + i * 95} y={678} start={cellAt[i]}>
          <div style={{ width: 95, textAlign: 'center', fontSize: 60, fontWeight: 900, color: v === '0' ? C.red : PUR }}>{v}</div>
        </Fade>
      ))}
      <TexAt x={120} y={765} start={L(scene, 10, 0.5)} tex="9+11+18+10+5+6+0+1" size={56} />
      <TexAt x={1150} y={760} start={L(scene, 11, 0.45)} tex="=60" size={64} color={C.green} />
      <Reveal x={1010} y={290} start={L(scene, 11, 0.5)} chimeAt={L(scene, 11, 0.88)}>D · 60</Reveal>
      <Confetti x={1400} y={400} start={L(scene, 11, 0.5)} seed={7} />
    </>
  );
};

// ================================================================ sol2
const WIDTH_VALS = ['1', '1', '2', '4', '7', '15', '30', '60'];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b = MAIN();
  const first: Cfg[] = [
    { w: [3], a: L(scene, 1, 0.3), b: L(scene, 2, 0) },
    { w: [0], a: L(scene, 6, 0.1), b: L(scene, 7, 0) },
    { w: [1], a: L(scene, 7, 0.1), b: L(scene, 8, 0) },
    { w: [2], a: L(scene, 8, 0.1), b: L(scene, 8, 0.38) },
    { w: [3], a: L(scene, 8, 0.38), b: L(scene, 8, 0.7) },
    { w: [4], a: L(scene, 8, 0.7), b: L(scene, 9, 0) },
    { w: [5], a: L(scene, 9, 0.1), b: L(scene, 9, 0.55) },
    { w: [6], a: L(scene, 9, 0.55), b: L(scene, 10, 0) },
  ];
  const noWall: Cfg = { w: [], a: L(scene, 5, 0.2), b: L(scene, 6, 0) };
  const tint: Tint = (_r, c, ff) => {
    for (const x of first) if (ff >= x.a && ff < (x.b ?? 1e9) && c > x.w[0]) return [BLUE, 0.2 * win(ff, x.a, x.b)];
    return null;
  };
  const restLabel = (k: number) => `2×${6 - k}`;
  const tcell = (i: number) => 1100 + i * 90;
  const cellT = [L(scene, 0, 0.3), L(scene, 3, 0.2), L(scene, 3, 0.4), L(scene, 3, 0.6), L(scene, 3, 0.8), L(scene, 4, 0.3), L(scene, 4, 0.8), L(scene, 10, 0.75)];
  const terms: [string, string, number, string?][] = [
    ['no wall', '9', L(scene, 5, 0.5)],
    ['col 1', '1 \\times 30 = 30', L(scene, 6, 0.55)],
    ['col 2', '0', L(scene, 7, 0.55), 'red'],
    ['col 3', '1 \\times 7 = 7', L(scene, 8, 0.2)],
    ['col 4', '1 \\times 4 = 4', L(scene, 8, 0.5)],
    ['col 5', '1 \\times 2 = 2', L(scene, 8, 0.8)],
    ['col 6', '4 \\times 1 = 4', L(scene, 9, 0.25)],
    ['col 7', '4 \\times 1 = 4', L(scene, 9, 0.65)],
  ];
  return (
    <>
      <Svg>
        <Board b={b} tint={tint} />
        <WallTiles bd={b} cfgs={first} />
        <XMk cx={cxOf(b, 1) + 55} cy={b.oy + 110} start={L(scene, 7, 0.4)} end={L(scene, 8, 0)} />
      </Svg>
      <WallSeq bd={b} cfgs={[first[0], first[1], first[2], first[3], first[4], first[5], first[6], first[7]]} first />
      <Brackets b={b} ws={[]} start={noWall.a} end={noWall.b} />
      {f > 0 && first.map((x, i) => (
        <Fade key={i} x={cxOf(b, x.w[0] + 1) + ((6 - x.w[0]) * 110) / 2} y={b.oy + 2 * b.cs + 30} center start={x.a + 4} end={x.b}>
          {x.w[0] < 6 ? <div style={{ fontSize: 48, fontWeight: 900, color: BLUE, background: '#fff', border: `4px solid ${BLUE}`, borderRadius: 999, padding: '0 22px' }}>{i === 0 ? 'smaller board' : restLabel(x.w[0])}</div> : null}
        </Fade>
      ))}
      <Fade x={880} y={b.oy + 2 * b.cs + 118} start={first[7].a + 4} end={first[7].b}><div style={{ fontSize: 44, fontWeight: 800, color: BLUE }}>empty rest = 1 way</div></Fade>
      <Chip x={290} y={b.oy + 2 * b.cs + 135} start={first[0].a + 4} end={first[0].b} color={GREY} size={44} center>stretch</Chip>
      {/* column numbers (width 7) */}
      {range(7).map((i) => (
        <Fade key={i} x={cxOf(b, i) + 55} y={282} start={L(scene, 5, 0.1)} end={L(scene, 11, 0)} center>
          <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>{i + 1}</div>
        </Fade>
      ))}
      <StretchStrip start={L(scene, 0, 0.5)} row={48} />
      {/* width table */}
      <Fade x={980} y={225} start={L(scene, 0, 0.2)}>
        <div style={{ display: 'flex', alignItems: 'center', height: 50 }}>
          <div style={{ width: 120, fontSize: 36, color: C.muted, fontWeight: 700 }}>width</div>
          {range(8).map((i) => <div key={i} style={{ width: 90, textAlign: 'center', fontSize: 48, fontWeight: 700, color: C.muted }}>{i}</div>)}
        </div>
      </Fade>
      <Fade x={980} y={278} start={L(scene, 0, 0.2)}><div style={{ width: 120, fontSize: 36, color: C.muted, fontWeight: 700 }}>ways</div></Fade>
      {WIDTH_VALS.map((v, i) => (
        <Fade key={i} x={tcell(i) - 0} y={270} start={cellT[i]}>
          <div style={{ width: 90, textAlign: 'center', fontSize: 54, fontWeight: 900, color: i === 0 ? '#c3c8d3' : i === 5 ? C.green : PUR }}>{v}</div>
        </Fade>
      ))}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => i > 0 && i < 7 && f < cellT[i] ? (
        <Fade key={`q${i}`} x={tcell(i)} y={270} start={L(scene, 0, 0.3)} end={cellT[i]}><div style={{ width: 90, textAlign: 'center', fontSize: 54, fontWeight: 900, color: '#c3c8d3' }}>?</div></Fade>
      ) : null)}
      {f < cellT[7] && <Fade x={tcell(7)} y={270} start={L(scene, 0, 0.3)} end={cellT[7]}><div style={{ width: 90, textAlign: 'center', fontSize: 54, fontWeight: 900, color: PUR }}>?</div></Fade>}
      {/* formula, working */}
      <TexAt x={980} y={385} start={L(scene, 2, 0.3)} end={L(scene, 3, 0)} tex="\text{stretch ways}\times\text{smaller board ways}" size={48} />
      <Chip x={980} y={480} start={L(scene, 2, 0.6)} end={L(scene, 3, 0)} color={PUR} size={48}>+ no wall at all</Chip>
      <TexAt x={980} y={385} start={L(scene, 3, 0.5)} end={L(scene, 4, 0)} tex="3\!:\ 1+2+1=4" size={56} />
      <TexAt x={980} y={475} start={L(scene, 3, 0.75)} end={L(scene, 4, 0)} tex="4\!:\ 1+4+1+1=7" size={56} />
      <TexAt x={980} y={385} start={L(scene, 4, 0.2)} end={L(scene, 5, 0)} tex="5\!:\ 4+7+0+2+1+1=15" size={46} />
      <Chip x={980} y={455} start={L(scene, 4, 0.35)} end={L(scene, 5, 0)} color={C.green} solid size={44}>★ opening fact</Chip>
      <TexAt x={980} y={545} start={L(scene, 4, 0.7)} end={L(scene, 5, 0)} tex="6\!:\ 4+15+0+4+2+1+4=30" size={46} />
      {/* width-7 terms */}
      {terms.map(([lab, tex, t, red], i) => (
        <Fade key={i} x={980 + Math.floor(i / 4) * 510} y={385 + (i % 4) * 66} start={t} end={L(scene, 11, 0)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div style={{ width: 130, fontSize: 38, fontWeight: 800, color: C.muted }}>{lab}</div>
            <Tex tex={tex} size={48} color={red ? C.red : C.ink} />
          </div>
        </Fade>
      ))}
      <TexAt x={120} y={700} start={L(scene, 10, 0.2)} end={L(scene, 11, 0)} tex="9+30+0+7+4+2+4+4=\color{#21c45d}{60}" size={60} />
      <Chip x={1260} y={705} start={L(scene, 10, 0.6)} end={L(scene, 11, 0)} color={C.green} solid size={48}>✓ matches!</Chip>
      {/* L11 */}
      <Fade x={1000} y={400} start={L(scene, 11, 0.2)}><Tex tex="2\times 10" size={80} /></Fade>
      <Svg>
        <g opacity={win(f, L(scene, 11, 0.25))}>
          <Board b={{ n: 10, ox: 1000, oy: 520, cs: 60 }} />
        </g>
      </Svg>
      <Fade x={1000} y={680} start={L(scene, 11, 0.45)}><div style={{ fontSize: 48, fontWeight: 800, color: PUR }}>keep the table going →</div></Fade>
    </>
  );
};

// ================================================================ traps
const TCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; letter: string; val: string }> = ({ x, y, w, h, start, letter, val }) => (
  <Fade x={x} y={y} start={start}>
    <div style={{ width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.red}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ position: 'absolute', left: 24, top: 12, fontSize: 48, fontWeight: 900, color: C.red }}>{letter} · {val}</div>
    </div>
  </Fade>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const domino = cover(['W', [[2, 2, 2], [2, 2, 2]]]);
  const noWall = cover([[[2, 2, 3], [3, 2, 2]]]);
  const cs4 = [
    cover(['W', [[3, 3], [2, 2, 2]]]),
    cover(['W', [[2, 2, 2], [3, 3]]]),
    cover([[[3, 3], [2, 2, 2]], 'W']),
    cover([[[2, 2, 2], [3, 3]], 'W']),
  ];
  const chain = ['1', '2', '4', '8', '16', '32', '64'];
  const strike = ease(f, L(scene, 5, 0.35), 10);
  return (
    <>
      <TCard x={100} y={125} w={860} h={200} start={L(scene, 0, 0.05)} letter="A" val="21" />
      <MiniBoard x={130} y={205} list={domino} start={L(scene, 0, 0.2)} />
      <TexAt x={440} y={215} start={L(scene, 0, 0.4)} tex="1\times2\text{ only}\to 21" size={48} />
      <TCard x={980} y={125} w={840} h={200} start={L(scene, 1, 0.05)} letter="B" val="51" />
      <MiniBoard x={1010} y={205} list={noWall} start={L(scene, 1, 0.2)} cross />
      <TexAt x={1320} y={215} start={L(scene, 1, 0.4)} tex="60-9=51" size={56} />
      <TCard x={100} y={340} w={1720} h={220} start={L(scene, 2, 0.05)} letter="C" val="56" />
      {cs4.map((t, i) => (
        <MiniBoard key={i} x={130 + i * 305} y={445} list={t} start={L(scene, 2, 0.2 + 0.18 * i)} tint={undefined} />
      ))}
      <TexAt x={1380} y={455} start={L(scene, 3, 0.4)} tex="60-4=56" size={60} />
      <TCard x={100} y={575} w={1720} h={205} start={L(scene, 4, 0.05)} letter="E" val="64" />
      {chain.map((v, i) => (
        <Fade key={i} x={140 + i * 128} y={680} start={L(scene, 4, 0.15 + 0.07 * i)}>
          <div style={{ fontSize: 64, fontWeight: 900, color: i === 3 && strike > 0.5 ? C.red : C.ink }}>{v}</div>
        </Fade>
      ))}
      <Fade x={140 + 3 * 128 - 8} y={680} start={L(scene, 5, 0.35)}>
        <div style={{ position: 'absolute', left: -6, top: 36, width: 60, height: 7, background: C.red, borderRadius: 4, transform: 'rotate(-12deg)' }} />
      </Fade>
      <Fade x={140 + 3 * 128 + 2} y={615} start={L(scene, 5, 0.5)}><div style={{ fontSize: 64, fontWeight: 900, color: C.red }}>7</div></Fade>
      <Chip x={1090} y={680} start={L(scene, 4, 0.65)} color={AMB} size={48}>×2 each time?</Chip>
    </>
  );
};

// ================================================================ variant
const VariantCard = () => <QCard x={120} y={110} w={1680} size={46} variant />;
const Variant: SceneComponent = ({ scene }) => {
  const b = MAIN(5);
  return (
    <>
      <QCard x={120} y={110} w={1680} size={46} variant marks={[L(scene, 0, 0.5), L(scene, 0, 0.85)]} />
      <Svg>
        <Board b={b} />
      </Svg>
      <Swatch x={120} y={600} n={2} color={GRN} start={L(scene, 0, 0.5)} label="1×2" />
      <Swatch x={370} y={600} n={4} color={TEA} start={L(scene, 0, 0.7)} label="1×4" />
      <Chip x={780} y={592} start={L(scene, 1, 0.4)} color={PUR} solid size={52}>Use the walls</Chip>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard />
    <Svg>
      <Board b={MAIN(5)} />
    </Svg>
    <Countdown scene={scene} seconds={5} x={1570} y={540} tick={TICK} />
  </>
);

// ================================================================ variant-ans
const VariantAns: SceneComponent = ({ scene }) => {
  const b = MAIN(5);
  const c3 = hops(scene, 3, 0.1, 0.97, [[0], [4], [2]]);
  const c4 = [...hops(scene, 4, 0.05, 0.55, [[2, 3, 4], [0, 3, 4], [0, 1, 4], [0, 1, 2]]), { w: [0, 1, 2, 3, 4], a: L(scene, 4, 0.62), b: L(scene, 5, 0) }];
  const all = [...c3, ...c4];
  return (
    <>
      <Svg>
        <Board b={b} />
        <WallTiles bd={b} cfgs={all} />
      </Svg>
      <WallSeq bd={b} cfgs={all} rw={RW2} />
      {/* row table */}
      <Fade x={980} y={120} start={L(scene, 0, 0.1)}>
        <div style={{ display: 'flex', alignItems: 'center', height: 54 }}>
          <div style={{ width: 130, fontSize: 36, color: C.muted, fontWeight: 700 }}>length</div>
          {range(5).map((i) => <div key={i} style={{ width: 110, textAlign: 'center', fontSize: 48, fontWeight: 700, color: C.muted }}>{i}</div>)}
        </div>
      </Fade>
      <Fade x={980} y={186} start={L(scene, 0, 0.1)}><div style={{ width: 130, fontSize: 36, color: C.muted, fontWeight: 700 }}>ways</div></Fade>
      {RW2.map((v, i) => (
        <Fade key={i} x={1110 + i * 110} y={178} start={L(scene, 0, 0.2 + 0.12 * i)}>
          <div style={{ width: 110, textAlign: 'center', fontSize: 56, fontWeight: 900, color: v ? PUR : C.red }}>{v}</div>
        </Fade>
      ))}
      {[1, 3].map((i) => (
        <Fade key={i} x={1110 + i * 110 + 30} y={240} start={L(scene, 0, 0.75)}><div style={{ fontSize: 44, fontWeight: 900, color: C.red }}>odd ✗</div></Fade>
      ))}
      <Fade x={980} y={300} start={L(scene, 1, 0.3)} end={L(scene, 2, 0)}><div style={{ fontSize: 54, fontWeight: 800 }}>walls + stretch squares = 5</div></Fade>
      <Chip x={980} y={400} start={L(scene, 1, 0.6)} end={L(scene, 2, 0)} color={PUR} solid size={52}>stretches even ⇒ walls odd</Chip>
      <RowStrip x={980} y={310} cs={70} pieces={[2, 2]} start={L(scene, 2, 0.2)} end={L(scene, 3, 0)} />
      <Fade x={1290} y={316} start={L(scene, 2, 0.3)} end={L(scene, 3, 0)}><div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>or</div></Fade>
      <RowStrip x={1370} y={310} cs={70} pieces={[4]} start={L(scene, 2, 0.35)} end={L(scene, 3, 0)} />
      <TexAt x={980} y={410} start={L(scene, 2, 0.7)} end={L(scene, 3, 0)} tex="2\times 2=4" size={80} />
      <TexAt x={980} y={310} start={L(scene, 3, 0.55)} end={L(scene, 3, 0.7)} tex="4+4" size={80} />
      <TexAt x={980} y={310} start={L(scene, 3, 0.7)} end={L(scene, 4, 0)} tex="4+4+1=9" size={80} />
      <Chip x={980} y={310} start={L(scene, 4, 0.1)} end={L(scene, 5, 0)} color={PUR} size={48}>3 walls: one 2, 4 places = 4</Chip>
      <Chip x={980} y={410} start={L(scene, 4, 0.7)} end={L(scene, 5, 0)} color={PUR} size={48}>5 walls: 1</Chip>
      <TexAt x={980} y={420} start={L(scene, 5, 0.3)} tex="9+4+1=14" size={110} color={C.green} />
      <Reveal x={980} y={580} start={L(scene, 5, 0.55)} chimeAt={L(scene, 5, 0.85)}>14</Reveal>
    </>
  );
};

// ================================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const b = MAIN();
  const tint: Tint = (_r, c, ff) => (c < 3 ? [GREY, 0.2 * win(ff, L(scene, 1, 0.1))] : c > 3 ? [BLUE, 0.2 * win(ff, L(scene, 1, 0.1))] : null);
  return (
    <>
      <Svg>
        <Board b={b} tint={tint} />
        <Tile b={b} t={{ r: 0, c: 3, n: 2, v: true }} start={L(scene, 0, 0.3)} />
      </Svg>
      <Chip x={285} y={590} start={L(scene, 1, 0.15)} color={GREY} size={48} center>ways</Chip>
      <Fade x={505} y={575} start={L(scene, 1, 0.25)} center><div style={{ fontSize: 80, fontWeight: 900, color: PUR }}>×</div></Fade>
      <Chip x={725} y={590} start={L(scene, 1, 0.2)} color={BLUE} size={48} center>ways</Chip>
      {range(7).map((i) => (
        <Fade key={i} x={cxOf(b, i) + 55} y={248} start={L(scene, 1, 0.5 + 0.04 * i)} center>
          <div style={{ fontSize: 64, fontWeight: 900, color: i === 3 ? PUR : '#c3c8d3' }}>+</div>
        </Fade>
      ))}
      <Fade x={980} y={330} start={L(scene, 1, 0.25)}><div style={{ fontSize: 60, fontWeight: 900 }}><span style={{ color: PUR }}>×</span> inside each part</div></Fade>
      <Fade x={980} y={440} start={L(scene, 1, 0.55)}><div style={{ fontSize: 60, fontWeight: 900 }}><span style={{ color: PUR }}>+</span> over the wall spots</div></Fade>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  key: Key,
  rows: Rows,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-ans': VariantAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: 2x7 board, wall in col 1, two amber 1x3 on top, three green 1x2 below. No answer. */
export const Thumb: React.FC = () => {
  const b: Bd = { n: 7, ox: 8, oy: 8, cs: 98 };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Think It&apos;s</span>, <span key="b"><span style={{ color: C.red }}>64</span>?</span>]}>
      <svg width={700} height={220} style={{ overflow: 'visible' }}>
        <Board b={b} />
        <Tiles b={b} list={cover(['W', [[3, 3], [2, 2, 2]]])} />
      </svg>
    </ThumbFrame>
  );
};
