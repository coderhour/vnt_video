import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Choices, Mark } from '../../lib/ui';

export const SLUG = '2026-12-22-strips-on-six-board';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const L = (s: Scene, i: number, t = 0) => at(s, i, t);
const NEVER = 1e9;
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// ---------------------------------------------------------------- board geometry
type Bd = { n: number; ox: number; oy: number; cs: number };
const B6: Bd = { n: 6, ox: 130, oy: 150, cs: 110 };
const B10: Bd = { n: 10, ox: 130, oy: 150, cs: 66 };
const BM: Bd = { n: 6, ox: 1330, oy: 250, cs: 60 };
const RB = ['#0cc281', '#7b61ff', '#f5c542', '#3b82f6'];
const RBN = ['green', 'purple', 'yellow', 'blue'];
const GREY = '#8a91a0';
const DARK = '#333333';

type St = { r: number; c: number; d: 'h' | 'v' };
const sq = (s: St): [number, number][] => range(4).map((i) => [s.r + (s.d === 'v' ? i : 0), s.c + (s.d === 'h' ? i : 0)]);
const H = (r: number, c: number): St => ({ r, c, d: 'h' });
const V = (r: number, c: number): St => ({ r, c, d: 'v' });
const FLAT6 = range(6).map((r) => H(r, 0));
const STAND2 = [V(0, 4), V(0, 5)];
const LAYOUT8 = [...FLAT6, ...STAND2];
const JAM7 = [V(0, 0), H(0, 2), V(1, 2), V(1, 4), V(2, 1), V(2, 3), V(2, 5)];
const JAM_GAPS: [number, number][] = [[0, 1], [1, 1], [1, 3], [1, 5], [4, 0], [5, 0], [5, 2], [5, 4]];
const cellX = (b: Bd, c: number) => b.ox + c * b.cs;
const cellY = (b: Bd, r: number) => b.oy + r * b.cs;
const blockGreen = (r: number, c: number) => (Math.floor(r / 2) + Math.floor(c / 2)) % 2 === 0;

type Tint = (r: number, c: number, f: number) => [string, number] | null;

const Board: React.FC<{ b: Bd; tint?: Tint; blocks?: boolean; children?: React.ReactNode }> = ({ b, tint, blocks, children }) => {
  const f = useCurrentFrame();
  const w = b.n * b.cs;
  return (
    <g>
      <rect x={b.ox} y={b.oy} width={w} height={w} rx={10} fill="#fff" />
      {tint &&
        range(b.n).flatMap((r) =>
          range(b.n).map((c) => {
            const t = tint(r, c, f);
            return t && t[1] > 0.005 ? <rect key={`${r}-${c}`} x={cellX(b, c)} y={cellY(b, r)} width={b.cs} height={b.cs} fill={t[0]} opacity={t[1]} /> : null;
          }),
        )}
      {range(b.n + 1).map((i) => (
        <g key={i}>
          <line x1={b.ox} y1={b.oy + i * b.cs} x2={b.ox + w} y2={b.oy + i * b.cs} stroke={C.line} strokeWidth={blocks ? 2 : 3} />
          <line x1={b.ox + i * b.cs} y1={b.oy} x2={b.ox + i * b.cs} y2={b.oy + w} stroke={C.line} strokeWidth={blocks ? 2 : 3} />
        </g>
      ))}
      {blocks &&
        [2, 4].map((i) => (
          <g key={i}>
            <line x1={b.ox} y1={b.oy + i * b.cs} x2={b.ox + w} y2={b.oy + i * b.cs} stroke={DARK} strokeWidth={5} opacity={0.55} />
            <line x1={b.ox + i * b.cs} y1={b.oy} x2={b.ox + i * b.cs} y2={b.oy + w} stroke={DARK} strokeWidth={5} opacity={0.55} />
          </g>
        ))}
      <rect x={b.ox} y={b.oy} width={w} height={w} rx={10} fill="none" stroke={DARK} strokeWidth={5} />
      {children}
    </g>
  );
};

type Mode = 'fill' | 'line' | 'ghost' | 'red';
const Strip: React.FC<{ b: Bd; s: St; start?: number; end?: number; mode?: Mode; label?: string; at4?: boolean }> = ({ b, s, start = -999, end, mode = 'fill', label }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 6) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o <= 0.01) return null;
  const pad = b.cs * 0.055;
  const x = cellX(b, s.c) + pad;
  const y = cellY(b, s.r) + pad;
  const w = (s.d === 'h' ? 4 : 1) * b.cs - 2 * pad;
  const h = (s.d === 'v' ? 4 : 1) * b.cs - 2 * pad;
  const sty =
    mode === 'fill' ? { fill: C.primary, fillOpacity: 0.85, stroke: DARK, strokeWidth: 5 }
    : mode === 'line' ? { fill: 'none', stroke: DARK, strokeWidth: 5 }
    : mode === 'red' ? { fill: C.red, fillOpacity: 0.25, stroke: C.red, strokeWidth: 6 }
    : { fill: 'rgba(138,145,160,0.10)', stroke: GREY, strokeWidth: 5, strokeDasharray: '14 10' };
  return (
    <g opacity={o} style={{ transformBox: 'fill-box', transformOrigin: 'center', transform: `scale(${0.9 + 0.1 * Math.min(1, o * 1.2)})` }}>
      <rect x={x} y={y} width={w} height={h} rx={b.cs * 0.14} {...sty} />
      {label && (
        <text x={x + w / 2} y={y + h / 2} fontSize={b.cs * 0.6} fontWeight={900} fill={C.violet} textAnchor="middle" dominantBaseline="central">
          {label}
        </text>
      )}
    </g>
  );
};

const Strips: React.FC<{ b: Bd; list: St[]; times: number[]; mode?: Mode; end?: number }> = ({ b, list, times, mode, end }) => (
  <>
    {list.map((s, i) => (
      <Strip key={i} b={b} s={s} start={times[i]} end={end} mode={mode} />
    ))}
  </>
);

/** frames spread over a line: n starts from (line i, t0) to (line i, t1). */
const spread = (sc: Scene, i: number, t0: number, t1: number, n: number) => range(n).map((k) => L(sc, i, n === 1 ? t0 : t0 + ((t1 - t0) * k) / (n - 1)));

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
    {children}
  </svg>
);

/** diagonal rainbow, painted as a sweep (diagonal d at a→b), then scaled by `op`. */
const rainbow = (a: number, bb: number, maxd: number, op: (r: number, c: number, f: number) => number = () => 0.5): Tint => (r, c, f) => {
  const t = a + ((bb - a) * (r + c)) / maxd;
  return [RB[(r + c) % 4], ease(f, t, 10) * op(r, c, f)];
};

/** value of the latest phase, eased in from the previous phase's value. */
const phased = (f: number, ph: { t: number; fn: (r: number, c: number) => number }[], r: number, c: number) => {
  let cur = 0;
  ph.forEach((p, i) => { if (f >= p.t) cur = i; });
  const to = ph[cur].fn(r, c);
  if (cur === 0) return to;
  return ph[cur - 1].fn(r, c) + (to - ph[cur - 1].fn(r, c)) * ease(f, ph[cur].t, 10);
};

// ---------------------------------------------------------------- right-panel pieces
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; solid?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color, solid, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

const Fade: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode; w?: number }> = ({ x, y, start, end, children, w }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>{children}</div>;
};

const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end, tex, size = 64, color }) => (
  <Fade x={x} y={y} start={start} end={end}><Tex tex={tex} size={size} color={color} /></Fade>
);

const Counter: React.FC<{ x: number; y: number; times: number[]; label?: string }> = ({ x, y, times, label = 'strips' }) => {
  const f = useCurrentFrame();
  const n = times.filter((t) => f >= t).length;
  if (n === 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'baseline', gap: 24, whiteSpace: 'nowrap' }}>
      <div style={{ fontSize: 130, fontWeight: 900, color: C.violet }}>×{n}</div>
      <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>{label}</div>
    </div>
  );
};

const Dotc: React.FC<{ x: number; y: number; color: string; r?: number; start: number; end?: number; children?: React.ReactNode }> = ({ x, y, color, r = 36, start, end, children }) => (
  <Fade x={x} y={y} start={start} end={end}>
    <div style={{ width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', fontSize: r * 1.1, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{children}</div>
  </Fade>
);

const XMk: React.FC<{ cx: number; cy: number; start: number; end?: number; r?: number }> = ({ cx, cy, start, end, r = 34 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <g opacity={o} stroke={C.red} strokeWidth={14} strokeLinecap="round">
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

const QCard: React.FC<{ x: number; y: number; w: number; size: number; marks?: number[] }> = ({ x, y, w, size, marks = [NEVER, NEVER] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '30px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    What is the <Mark on={marks[0]}>largest number</Mark> of 1×4 strips that can be placed on a 6×6 board, along the grid lines, <Mark on={marks[1]}>with no two overlapping</Mark>?
  </div>
);

const SQ = (b: Bd, r: number, c: number) => ({ x: cellX(b, c) + b.cs / 2, y: cellY(b, r) + b.cs / 2 });

// ================================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.06 * Math.sin(f * 0.25) * ease(f, L(scene, 0, 0.9), 10);
  return (
    <>
      <Svg>
        <Board b={B6}>
          <Strip b={B6} s={H(0, 0)} />
          <Strip b={B6} s={H(2, 0)} mode="ghost" label="?" start={L(scene, 0, 0.35)} />
        </Board>
      </Svg>
      <Fade x={900} y={170} start={0}><Tex tex="36 \div 4 = 9" size={120} /></Fade>
      <Fade x={900} y={330} start={L(scene, 0, 0.3)}><div style={{ fontSize: 84, fontWeight: 900, color: C.violet }}>strips?</div></Fade>
      <div style={{ transform: `scale(${pulse})`, transformOrigin: '1000px 600px' }}>
        <Chip x={900} y={520} start={L(scene, 0, 0.72)} color={C.violet} solid size={96}>9</Chip>
        <Chip x={1090} y={520} start={L(scene, 0, 0.82)} color={C.violet} size={96}>fewer?</Chip>
      </div>
      <Chip x={900} y={720} start={L(scene, 0, 0.85)} color={C.amber} solid size={52}>Guess now</Chip>
    </>
  );
};

// ================================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <Svg><Board b={B6} /></Svg>
    <QCard x={900} y={130} w={950} size={46} marks={[L(scene, 0, 0.75), L(scene, 1, 0.5)]} />
    <Choices x={900} y={640} start={(i) => L(scene, 2, 0.35 + 0.12 * i)} items={['6', '7', '8', '9', '10']} />
  </>
);

// ================================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const o = SQ(B6, 1, 3);
  return (
    <>
      <Svg>
        <Board b={B6}>
          <Strip b={B6} s={H(1, 1)} start={L(scene, 0, 0.1)} />
          <Strip b={B6} s={V(2, 5)} start={L(scene, 0, 0.5)} />
          <Strip b={B6} s={V(0, 3)} mode="red" start={L(scene, 1, 0.1)} end={L(scene, 1, 0.5)} />
          <XMk cx={o.x} cy={o.y} start={L(scene, 1, 0.2)} end={L(scene, 1, 0.5)} />
        </Board>
      </Svg>
      <Chip x={900} y={190} start={L(scene, 0, 0.3)} color={C.violet} size={52}>4 squares, straight</Chip>
      <Chip x={900} y={330} start={L(scene, 1, 0.1)} color={C.red} size={52}>overlap ✗</Chip>
      <Chip x={900} y={470} start={L(scene, 1, 0.55)} color={C.green} size={52}>gaps allowed ✓</Chip>
      <Chip x={900} y={650} start={L(scene, 2, 0.35)} color={C.violet} solid size={70}>Most strips?</Chip>
    </>
  );
};

// ================================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={130} w={1150} size={46} />
    <Choices x={110} y={560} start={() => 0} items={['6', '7', '8', '9', '10']} />
    <Countdown scene={scene} seconds={5} x={1570} y={540} tick={TICK} />
  </>
);

// ================================================================ sol1-fit
const SolFit: SceneComponent = ({ scene }) => {
  const flatT = spread(scene, 1, 0.1, 0.88, 6);
  const standT = [L(scene, 3, 0.2), L(scene, 3, 0.6)];
  return (
    <>
      <Svg>
        <Board b={B6}
          tint={(r, c, ff) => {
            if (c >= 4 && ff >= L(scene, 2, 0.1) && ff < L(scene, 3, 0)) return [C.violet, 0.16 * win(ff, L(scene, 2, 0.1), L(scene, 3, 0))];
            if (r >= 4 && c >= 4) return ['#8a91a0', 0.35 * ease(ff, L(scene, 4, 0.25), 12)];
            return null;
          }}>
          <Strips b={B6} list={FLAT6} times={flatT} />
          <Strips b={B6} list={STAND2} times={standT} />
        </Board>
      </Svg>
      <Counter x={900} y={150} times={[...flatT, ...standT]} />
      <Chip x={900} y={400} start={L(scene, 2, 0.3)} color={C.violet} size={50}>2 columns left</Chip>
      <Chip x={900} y={540} start={L(scene, 4, 0.3)} color={GREY} size={50}>4 squares, no fit</Chip>
      <Chip x={900} y={690} start={L(scene, 5, 0.3)} color={C.violet} solid size={60}>9th strip?</Chip>
    </>
  );
};

// ================================================================ sol1-area
const SolArea: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Board b={B6} tint={(_r, _c, f) => [C.primary, 0.22 * ease(f, L(scene, 1, 0.2), 14)]}>
        <Strips b={B6} list={LAYOUT8} times={LAYOUT8.map(() => -999)} />
      </Board>
    </Svg>
    <TexAt x={900} y={190} start={L(scene, 0, 0.35)} tex="9 \times 4 = 36" size={110} />
    <Fade x={900} y={380} start={L(scene, 1, 0.2)}><div style={{ fontSize: 70, fontWeight: 900, color: C.primary }}>= the whole board</div></Fade>
    <Chip x={900} y={560} start={L(scene, 2, 0.2)} color={C.violet} solid size={54}>9 strips ⇒ every square covered</Chip>
  </>
);

// ================================================================ sol1-color
const FLAT_A = H(2, 1);
const STAND_B = V(1, 5);
const inSt = (s: St, r: number, c: number) => sq(s).some(([a, b]) => a === r && b === c);

const SolColor: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = L(scene, 2, 0.3), t4 = L(scene, 4, 0.3), t5 = L(scene, 5, 0), t6 = L(scene, 6, 0), t8 = L(scene, 8, 0);
  const ph = [
    { t: -999, fn: () => 0.5 },
    { t: t2, fn: (r: number, c: number) => (inSt(FLAT_A, r, c) ? 0.95 : 0.28) },
    { t: t4, fn: (r: number, c: number) => (inSt(FLAT_A, r, c) || inSt(STAND_B, r, c) ? 0.95 : 0.28) },
    { t: t5, fn: (r: number, c: number) => ((r + c) % 4 === 3 ? 0.95 : 0.22) },
    { t: t6, fn: () => 0.5 },
    { t: t8, fn: (r: number, c: number) => ((r + c) % 4 === 3 ? 0.95 : 0.28) },
  ];
  const pulse = f >= t5 && f < t6 ? 0.88 + 0.12 * Math.sin((f - t5) * 0.4) : 1;
  const sweep = rainbow(L(scene, 0, 0.45), L(scene, 1, 0.85), 10, (r, c, ff) => phased(ff, ph, r, c) * ((r + c) % 4 === 3 ? pulse : 1));
  const tbl: [string, number, number][] = [['green', 9, L(scene, 6, 0.3)], ['purple', 10, L(scene, 6, 0.7)], ['yellow', 9, L(scene, 7, 0.2)], ['blue', 8, L(scene, 7, 0.65)]];
  const l9 = scene.lines.length - 1;
  const outT = spread(scene, l9, 0.05, 0.55, 8);
  const blueCells = range(6).flatMap((r) => range(6).filter((c) => (r + c) % 4 === 3).map((c) => [r, c]));
  return (
    <>
      <Svg>
        <Board b={B6} tint={sweep}>
          <Strip b={B6} s={FLAT_A} mode="line" start={L(scene, 2, 0.1)} end={t6} />
          <Strip b={B6} s={STAND_B} mode="line" start={L(scene, 4, 0.1)} end={t6} />
          {f >= t5 && f < t6 && blueCells.map(([r, c]) => <rect key={`${r}${c}`} x={cellX(B6, c) + 4} y={cellY(B6, r) + 4} width={102} height={102} fill="none" stroke={RB[3]} strokeWidth={6} opacity={win(f, t5, t6)} />)}
          <Strips b={B6} list={LAYOUT8} times={outT} mode="line" />
        </Board>
      </Svg>
      {/* legend */}
      {RBN.map((n, i) => (
        <Chip key={n} x={900 + i * 215} y={170} start={L(scene, 1, 0.12 + 0.2 * i)} end={t6} color={RB[i]} solid size={44}>{n}</Chip>
      ))}
      <Fade x={900} y={250} start={L(scene, 1, 0.75)} end={t6}><div style={{ fontSize: 40, fontWeight: 700, color: C.muted }}>then repeat: green, purple, …</div></Fade>
      {/* one of each */}
      {RB.map((col, i) => (
        <Dotc key={col} x={900 + i * 100} y={340} color={col} start={L(scene, 3, 0.35 + 0.15 * i)} end={t5}>1</Dotc>
      ))}
      <Fade x={1320} y={348} start={L(scene, 3, 0.8)} end={t5}><div style={{ fontSize: 46, fontWeight: 800 }}>1 of each</div></Fade>
      <Chip x={900} y={470} start={L(scene, 5, 0.25)} end={t6} color={RB[3]} solid size={52}>1 blue per strip</Chip>
      {/* table */}
      {tbl.map(([n, v, t], i) => (
        <Fade key={n} x={900} y={160 + i * 82} start={t}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 26, fontSize: 58, fontWeight: 900 }}>
            <div style={{ width: 54, height: 54, borderRadius: '50%', background: RB[i] }} />
            <div style={{ width: 230 }}>{n}</div>
            <div>{v}</div>
          </div>
        </Fade>
      ))}
      <TexAt x={900} y={490} start={L(scene, 7, 0.8)} tex="9+10+9+8=36" size={52} color={C.muted} />
      <Fade x={880} y={398} start={t8}><div style={{ width: 520, height: 82, border: `5px solid ${RB[3]}`, borderRadius: 18 }} /></Fade>
      <TexAt x={900} y={580} start={L(scene, 8, 0.2)} tex="8\text{ blue}\Rightarrow\text{at most }8\text{ strips}" size={56} />
      <Reveal x={900} y={690} start={L(scene, l9, 0.7)} chimeAt={L(scene, l9, 0.88)}>8 · C</Reveal>
    </>
  );
};

// ================================================================ sol2
const POS = (sc: Scene): { t: number; c: number }[] => [{ t: L(sc, 4, 0.3), c: 0 }, { t: L(sc, 5, 0.42), c: 1 }, { t: L(sc, 5, 0.78), c: 2 }];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pos = POS(scene);
  const t2 = L(scene, 2, 0.1), t3 = L(scene, 3, 0.1), t4 = L(scene, 4, 0);
  const ph = [
    { t: -999, fn: () => 0.5 },
    { t: t2, fn: (r: number, c: number) => (blockGreen(r, c) ? 0.8 : 0.2) },
    { t: t3, fn: (r: number, c: number) => (blockGreen(r, c) ? 0.2 : 0.8) },
    { t: t4, fn: () => 0.5 },
  ];
  const blockAppear = (r: number, c: number) => L(scene, 1, 0.15 + (0.65 * ((Math.floor(r / 2) * 3 + Math.floor(c / 2)) / 8)));
  const tint: Tint = (r, c, ff) => [blockGreen(r, c) ? RB[0] : RB[1], ease(ff, blockAppear(r, c), 10) * phased(ff, ph, r, c)];
  const cur = [...pos].reverse().find((p) => f >= p.t);
  const t6 = L(scene, 6, 0);
  const cells = cur ? range(4).map((i) => blockGreen(0, cur.c + i)) : [];
  const runs: { g: boolean; n: number }[] = [];
  cells.forEach((g) => (runs.length && runs[runs.length - 1].g === g ? runs[runs.length - 1].n++ : runs.push({ g, n: 1 })));
  return (
    <>
      <Svg>
        <Board b={B6} tint={tint} blocks={f >= L(scene, 1, 0.1)}>
          {cur && <Strip b={B6} s={H(0, cur.c)} mode="line" start={pos[0].t} end={t6} />}
          <Strip b={B6} s={V(0, 0)} mode="line" start={L(scene, 6, 0.05)} end={L(scene, 7, 0)} />
        </Board>
      </Svg>
      <Chip x={900} y={160} start={L(scene, 0, 0.4)} color={RB[0]} solid size={48}>green</Chip>
      <Chip x={1100} y={160} start={L(scene, 0, 0.55)} color={RB[1]} solid size={48}>purple</Chip>
      <Chip x={900} y={270} start={L(scene, 2, 0.4)} color={RB[0]} size={48}>5 green blocks</Chip>
      <TexAt x={900} y={385} start={L(scene, 3, 0.35)} tex="4 \times 4 = 16" size={72} color={RB[1]} />
      <Fade x={1330} y={398} start={L(scene, 3, 0.5)}><div style={{ fontSize: 46, fontWeight: 800, color: RB[1] }}>purple squares</div></Fade>
      {cur && f < t6 && (
        <div style={{ position: 'absolute', left: 900, top: 520, opacity: win(f, pos[0].t, t6) }}>
          <div style={{ display: 'flex', gap: 8 }}>
            {cells.map((g, i) => <div key={i} style={{ width: 84, height: 84, borderRadius: 14, background: g ? RB[0] : RB[1] }} />)}
          </div>
          <div style={{ display: 'flex', gap: 22, marginTop: 14, fontSize: 64, fontWeight: 900 }}>
            {runs.map((r, i) => <span key={i} style={{ color: r.g ? RB[0] : RB[1] }}>{r.n}{i < runs.length - 1 ? ' ·' : ''}</span>)}
            <span style={{ color: C.muted, fontSize: 48, alignSelf: 'center' }}>→ 2 green + 2 purple</span>
          </div>
        </div>
      )}
      <Chip x={900} y={540} start={L(scene, 6, 0.35)} color={RB[1]} size={52}>2 purple per strip</Chip>
      <TexAt x={900} y={625} start={L(scene, 7, 0.3)} tex="16 \div 2 = 8" size={90} />
      <Chip x={1440} y={640} start={L(scene, 7, 0.65)} color={C.violet} solid size={52}>≤ 8 strips</Chip>
      <Chip x={900} y={750} start={L(scene, 8, 0.3)} color={GREY} size={44}>a 2-wide block = half a strip</Chip>
    </>
  );
};

// ================================================================ traps
const TCard: React.FC<{ start: number; end?: number; label: string; children?: React.ReactNode }> = ({ start, end, label, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 900, top: 150, width: 920, height: 520, opacity: o, background: '#fff', border: `6px solid ${C.red}`, borderRadius: 32, padding: '26px 44px', boxShadow: '0 10px 30px rgba(239,67,67,0.15)' }}>
      <div style={{ fontSize: 60, fontWeight: 900, color: C.red }}>{label}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const aT = spread(scene, 3, 0.1, 0.85, 6);
  const aEnd = L(scene, 5, 0);
  const jT = spread(scene, 5, 0.1, 0.9, 7);
  const bluesOn = (r: number, c: number, f: number): [string, number] | null => ((r + c) % 4 === 3 ? [RB[3], 0.55 * win(f, L(scene, 1, 0.3), L(scene, 2, 0))] : null);
  const gapOn = (r: number, c: number, f: number): [string, number] | null => (JAM_GAPS.some(([a, b]) => a === r && b === c) ? ['#8a91a0', 0.4 * ease(f, L(scene, 6, 0.25), 12)] : null);
  const tint: Tint = (r, c, f) => bluesOn(r, c, f) ?? gapOn(r, c, f);
  const t5 = L(scene, 5, 0);
  return (
    <>
      <Svg>
        <Board b={B6} tint={tint}>
          <Strips b={B6} list={FLAT6} times={aT} end={aEnd} />
          <Strips b={B6} list={STAND2} times={[L(scene, 4, 0.3), L(scene, 4, 0.55)]} mode="ghost" end={aEnd} />
          <Strips b={B6} list={JAM7} times={jT} />
        </Board>
      </Svg>
      <TCard start={L(scene, 0, 0)} end={L(scene, 2, 0)} label="Choice D · 9">
        <div style={{ marginTop: 20 }}><Tex tex="36 \div 4 = 9" size={90} /></div>
        <Fade x={44} y={330} start={L(scene, 1, 0.1)}><div style={{ fontSize: 52, fontWeight: 800 }}>area: might fit <span style={{ color: C.red }}>✗</span></div></Fade>
        <Fade x={44} y={410} start={L(scene, 1, 0.55)}><div style={{ fontSize: 52, fontWeight: 800, color: RB[3] }}>blue says: only 8</div></Fade>
      </TCard>
      <TCard start={L(scene, 2, 0)} end={L(scene, 3, 0)} label="Choice E · 10">
        <div style={{ marginTop: 30 }}><Tex tex="10 \times 4 = 40 > 36" size={90} /></div>
      </TCard>
      <TCard start={L(scene, 3, 0)} end={t5} label="Choice A · 6">
        <div style={{ marginTop: 20, fontSize: 56, fontWeight: 800 }}>one flat strip per row</div>
        <Fade x={44} y={230} start={L(scene, 4, 0.3)}><div style={{ fontSize: 80, fontWeight: 900, color: C.green }}>+2 fit ✓</div></Fade>
      </TCard>
      <TCard start={t5} label="Choice B · 7">
        <div style={{ marginTop: 20, fontSize: 56, fontWeight: 800 }}>a jammed layout</div>
        <Fade x={44} y={220} start={L(scene, 6, 0.25)}><div style={{ fontSize: 64, fontWeight: 900, color: C.red }}>no 8th fits</div></Fade>
        <Fade x={44} y={320} start={L(scene, 7, 0.3)}><Tex tex="\text{stuck}\neq\text{most}" size={86} /></Fade>
      </TCard>
    </>
  );
};

// ================================================================ variant
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg><Board b={B10} /></Svg>
    <Fade x={900} y={190} start={L(scene, 0, 0.3)}><div style={{ fontSize: 66, fontWeight: 900 }}>1×4 strips on a 10×10 board</div></Fade>
    <TexAt x={900} y={360} start={L(scene, 1, 0.1)} tex="100 \div 4 = 25\ ?" size={110} />
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Board b={B10} /></Svg>
    <Countdown scene={scene} seconds={5} x={1390} y={520} tick={TICK} />
  </>
);

// ================================================================ variant-ans
const VariantAns: SceneComponent = ({ scene }) => {
  const flat: St[] = range(10).flatMap((r) => [H(r, 0), H(r, 4)]);
  const stand: St[] = [V(0, 8), V(0, 9), V(4, 8), V(4, 9)];
  const flatT = spread(scene, 3, 0.05, 0.6, 20);
  const standT = spread(scene, 3, 0.68, 0.92, 4);
  const t3 = L(scene, 3, 0);
  const tbl: [string, number, number][] = [['green', 25, 0.15], ['purple', 26, 0.3], ['yellow', 25, 0.5], ['blue', 24, 0.75]];
  return (
    <>
      <Svg>
        <Board b={B10} tint={rainbow(L(scene, 0, 0.1), L(scene, 0, 0.85), 18, () => 0.5)}>
          <Strips b={B10} list={flat} times={flatT} mode="line" />
          <Strips b={B10} list={stand} times={standT} mode="line" />
        </Board>
      </Svg>
      {tbl.map(([n, v, t], i) => (
        <Fade key={n} x={900} y={160 + i * 82} start={L(scene, 1, t)} end={t3}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 26, fontSize: 58, fontWeight: 900 }}>
            <div style={{ width: 54, height: 54, borderRadius: '50%', background: RB[i] }} />
            <div style={{ width: 230 }}>{n}</div>
            <div>{v}</div>
          </div>
        </Fade>
      ))}
      <TexAt x={900} y={490} start={L(scene, 1, 0.85)} end={t3} tex="25+26+25+24=100" size={52} color={C.muted} />
      <TexAt x={900} y={600} start={L(scene, 2, 0.3)} end={t3} tex="\text{1 blue per strip}\Rightarrow\ \le 24" size={56} />
      <Counter x={900} y={170} times={[...flatT, ...standT]} />
      <Fade x={900} y={330} start={L(scene, 3, 0.7)}><div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>2 flat per row ×10, then 4 standing</div></Fade>
      <TexAt x={900} y={440} start={L(scene, 4, 0.1)} tex="20 + 4 = 24" size={100} />
      <Reveal x={900} y={620} start={L(scene, 4, 0.55)} chimeAt={L(scene, 4, 0.9)}>24, not 25</Reveal>
    </>
  );
};

// ================================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
  <>
    {f >= L(scene, 1, 0.05) && <Svg>
      <Board b={BM} tint={rainbow(L(scene, 1, 0.1), L(scene, 1, 0.6), 10, () => 0.5)}>
        <Strip b={BM} s={H(1, 1)} mode="line" start={L(scene, 1, 0.6)} />
        <Strip b={BM} s={V(1, 5)} mode="line" start={L(scene, 1, 0.7)} />
      </Board>
    </Svg>}
    <Fade x={130} y={200} start={L(scene, 0, 0.1)}>
      <div style={{ background: '#fff', borderRadius: 32, padding: '30px 50px', fontSize: 72, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        Area not enough?<br /><span style={{ color: C.primary }}>Color the board.</span>
      </div>
    </Fade>
    <Fade x={130} y={520} start={L(scene, 1, 0.3)}>
      <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.35 }}>
        same mix in every strip →<br /><span style={{ color: RB[3] }}>the rarest color</span> limits the count
      </div>
    </Fade>
    <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
  </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-fit': SolFit,
  'sol1-area': SolArea,
  'sol1-color': SolColor,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-ans': VariantAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: rainbow-tinted 6x6 board, three non-overlapping strips and one dashed "?" ghost. Never 8 strips, no answer. */
export const Thumb: React.FC = () => {
  const b: Bd = { n: 6, ox: 20, oy: 20, cs: 100 };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Room for</span>, <span key="b"><span style={{ color: C.red }}>9</span>?</span>]}>
      <svg width={640} height={640}>
        <Board b={b} tint={(r, c) => [RB[(r + c) % 4], 0.5]}>
          <Strip b={b} s={H(0, 0)} />
          <Strip b={b} s={V(0, 5)} />
          <Strip b={b} s={H(3, 1)} />
          <Strip b={b} s={H(5, 1)} mode="ghost" label="?" />
        </Board>
      </svg>
    </ThumbFrame>
  );
};
void clamp;
