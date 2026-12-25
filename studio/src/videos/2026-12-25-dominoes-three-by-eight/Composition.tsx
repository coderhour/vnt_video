import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Choices, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-dominoes-three-by-eight';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281'; // standing domino
const PUR = '#7b61ff'; // flat domino
const AMB = '#f59e0b'; // clean cut
const RED = '#ef4343';
const OK = '#21c45d';
const BLU = C.blue;

// ---------- dominoes and blocks (all built from the blocks of brief.md, asserted legal below) ----------
type D = { k: 'V' | 'H'; c: number; r: number };
const V = (c: number, r: number): D => ({ k: 'V', c, r });
const H = (r: number, c: number): D => ({ k: 'H', c, r });
const zig = (w: number): D[] => {
  const o: D[] = [V(1, 1), V(w, 1)];
  for (let c = 1; c < w; c += 2) o.push(H(3, c));
  for (let c = 2; c <= w - 2; c += 2) o.push(H(1, c), H(2, c));
  return o;
};
const flipD = (d: D): D => (d.k === 'V' ? V(d.c, 3 - d.r) : H(4 - d.r, d.c));
const zag = (w: number) => zig(w).map(flipD);
const FLAT: D[] = [H(1, 1), H(2, 1), H(3, 1)];
const sh = (ds: D[], dc: number): D[] => ds.map((d) => ({ ...d, c: d.c + dc }));
const cellsOf = (d: D): [number, number][] => (d.k === 'V' ? [[d.c, d.r], [d.c, d.r + 1]] : [[d.c, d.r], [d.c + 1, d.r]]);
const legal = (ds: D[], cols: number) => {
  const s = new Set<string>();
  for (const d of ds) for (const [c, r] of cellsOf(d)) {
    if (c < 1 || c > cols || r < 1 || r > 3 || s.has(`${c},${r}`)) return false;
    s.add(`${c},${r}`);
  }
  return s.size === cols * 3;
};
const COV8 = [...FLAT, ...sh(zig(4), 2), ...sh(zag(2), 6)];
const COV6 = [...zig(4), ...sh(zag(2), 4)];
const COV8B = [...zig(6), ...sh(zag(2), 6)];
const widthOf = (b: D[]) => Math.max(...b.flatMap((d) => cellsOf(d).map((x) => x[0])));
for (const b of [FLAT, zig(2), zag(2), zig(4), zag(4), zig(6), zag(6), zig(8), zag(8)]) if (!legal(b, widthOf(b))) throw new Error('illegal block');
if (!legal(COV8, 8) || !legal(COV6, 6) || !legal(COV8B, 8)) throw new Error('illegal covering');

// ---------- pieces ----------
type PD = D & { s?: number; out?: number; ring?: string; ringO?: number; ghost?: string; color?: string };

const Doms: React.FC<{ ds: PD[]; cell: number; x: number; y: number; o?: number; dx?: number; dy?: number }> = ({ ds, cell, x, y, o = 1, dx = 0, dy = 0 }) => {
  const f = useCurrentFrame();
  if (o <= 0) return null;
  return (
    <g opacity={o} transform={`translate(${dx} ${dy})`}>
      {ds.map((d, i) => {
        const p = d.s === undefined ? 1 : ease(f, d.s, 10);
        const q = d.out === undefined ? 1 : 1 - ease(f, d.out, 8);
        const a = p * q;
        if (a <= 0) return null;
        const x0 = x + (d.c - 1) * cell + 6, y0 = y + (d.r - 1) * cell + 6 - (1 - p) * 44;
        const w = (d.k === 'H' ? 2 * cell : cell) - 12, h = (d.k === 'V' ? 2 * cell : cell) - 12;
        const col = d.color ?? (d.k === 'V' ? GRN : PUR);
        return (
          <g key={i} opacity={a}>
            {d.ghost ? (
              <rect x={x0} y={y0} width={w} height={h} rx={cell * 0.14} fill="none" stroke={d.ghost} strokeWidth={7} strokeDasharray="14 10" />
            ) : (
              <rect x={x0} y={y0} width={w} height={h} rx={cell * 0.14} fill={col} stroke="#fff" strokeWidth={2} />
            )}
            {d.ring && (d.ringO ?? 1) > 0 && <rect x={x0 - 4} y={y0 - 4} width={w + 8} height={h + 8} rx={cell * 0.17} fill="none" stroke={d.ring} strokeWidth={10} opacity={d.ringO ?? 1} />}
          </g>
        );
      })}
    </g>
  );
};

const Board: React.FC<{ cols: number; cell: number; x: number; y: number; o?: number; colO?: (c: number) => number; colDx?: (c: number) => number }> = ({ cols, cell, x, y, o = 1, colO, colDx }) => (
  <g opacity={o}>
    {range(cols).map((ci) =>
      range(3).map((ri) => {
        const co = colO ? colO(ci + 1) : 1;
        if (co <= 0) return null;
        return <rect key={`${ci}-${ri}`} x={x + ci * cell + (colDx ? colDx(ci + 1) : 0)} y={y + ri * cell} width={cell} height={cell} fill="#fff" stroke="#c9cdd8" strokeWidth={Math.max(2, cell / 40)} opacity={co} />;
      }),
    )}
  </g>
);

const Glow: React.FC<{ cells: [number, number][]; cell: number; x: number; y: number; color?: string; o: number }> = ({ cells, cell, x, y, color = AMB, o }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {cells.map(([c, r], i) => <rect key={i} x={x + (c - 1) * cell + 3} y={y + (r - 1) * cell + 3} width={cell - 6} height={cell - 6} rx={cell * 0.1} fill={color} fillOpacity={0.4} stroke={color} strokeWidth={6} />)}
    </g>
  );

const CutLine: React.FC<{ x: number; y: number; h: number; color?: string; o?: number; ext?: number; w?: number }> = ({ x, y, h, color = AMB, o = 1, ext = 24, w = 8 }) =>
  o <= 0 ? null : <line x1={x} y1={y - ext} x2={x} y2={y + h + ext} stroke={color} strokeWidth={w} strokeDasharray="16 10" strokeLinecap="round" opacity={o} />;

const Lbl: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ x, y, text, color = C.ink, size = 48, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const SvgX: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 90, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={RED} strokeWidth={14} strokeLinecap="round">
      <line x1={x - s / 2} y1={y - s / 2} x2={x + s / 2} y2={y + s / 2} />
      <line x1={x + s / 2} y1={y - s / 2} x2={x - s / 2} y2={y + s / 2} />
    </g>
  );

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 520, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x, y, w, start, out, border, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color, out, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Txt: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, out, color = C.ink, size = 48, w, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, color, lineHeight: 1.25, whiteSpace: w ? 'normal' : 'nowrap', transform: s.transform, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const pulse = (f: number, a: number, b?: number) => win(f, a, b);

const WCOL: Record<number, string> = { 2: PUR, 4: GRN, 6: BLU, 8: AMB };
/** The strip as rounded bars whose lengths are to scale (`u` px per column); `rest` = a hollow bar for what is left. */
const WBar: React.FC<{ widths: number[]; x: number; y: number; u?: number; h?: number; start: number; out?: number; rest?: number; restLabel?: string; size?: number; labFrac?: number }> = ({ widths, x, y, u = 50, h = 56, start, out, rest, restLabel, size = 44, labFrac = 0.5 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  let cx = x;
  return (
    <g opacity={o} transform={`translate(0 ${(1 - o) * 0})`}>
      {widths.map((w, i) => {
        const bx = cx;
        cx += w * u;
        return (
          <g key={i}>
            <rect x={bx + 2} y={y} width={w * u - 4} height={h} rx={h / 2.6} fill={WCOL[w]} />
            <text x={bx + (w >= 4 ? w * u * labFrac : (w * u) / 2)} y={y + h / 2 + 2} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{w}</text>
          </g>
        );
      })}
      {rest ? (
        <g>
          <rect x={cx + 2} y={y} width={rest * u - 4} height={h} rx={h / 2.6} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="12 8" />
          {restLabel && <text x={cx + (rest * u) / 2} y={y + h / 2 + 2} fill={C.muted} fontFamily={NUNITO} fontWeight={900} fontSize={size - 10} textAnchor="middle" dominantBaseline="central">{restLabel}</text>}
        </g>
      ) : null}
    </g>
  );
};

const CountChip: React.FC<{ x: number; y: number; t: string; start: number; ring?: number; color?: string; w?: number }> = ({ x, y, t, start, ring = 0, color = PUR, w = 150 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  if ((s.opacity as number) <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, minWidth: w, boxSizing: 'border-box', textAlign: 'center', background: color, color: '#fff', borderRadius: 24, padding: '4px 16px', fontSize: 60, fontWeight: 900, outline: ring > 0 ? `${9 * ring}px solid ${AMB}` : undefined, ...s }}>
      {t}
    </div>
  );
};

const Pill: React.FC<{ x: number; y: number; w: number; h: number; start: number; color: string; text: string; size?: number }> = ({ x, y, w, h, start, color, text, size = 84 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: h / 2, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 10px 30px rgba(12,194,129,0.35)' }}>
      {text}
    </div>
  );
};

const CHOICES = ['81', '123', '153', '164', '177'];
const Prompt: React.FC<{ marks?: number[]; size?: number }> = ({ marks = [0, 0, 0, 0], size = 56 }) => (
  <>
    In how many ways can a <Mark on={marks[0]}>3 × 8</Mark> rectangle be completely covered by <Mark on={marks[1]}>1 × 2 dominoes</Mark>, <Mark on={marks[2]}>with no overlaps and no gaps</Mark>? (A domino may lie <Mark on={marks[3]}>either way</Mark>.)
  </>
);
const Tx = (s: string, size = 56, color = C.ink) => <Tex tex={s} size={size} color={color} />;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const ext = ease(f, c(1, 0.12), 16);
  return (
    <>
      <Chip x={440} y={170} start={4} color={PUR} out={c(1, 0.1)} size={60}>3 × 7</Chip>
      <Chip x={440} y={170} start={c(1, 0.12)} color={GRN} size={60}>3 × 8</Chip>
      <Stage>
        <Board cols={8} cell={130} x={440} y={300} colO={(k) => (k <= 7 ? 1 : ext)} colDx={(k) => (k <= 7 ? 0 : (1 - ext) * 220)} />
        <SvgX x={1285} y={625} s={100} o={win(f, c(0, 0.45), c(1, 0.1))} />
        <Lbl x={1700} y={495} text="?" color={PUR} size={300} o={ease(f, c(1, 0.5), 12)} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const so = ease(f, c(1, 0.02), 10);
  const i1 = [c(2, 0.15), c(2, 0.45), c(2, 0.75), c(3, 0.15), c(3, 0.55)];
  return (
    <>
      <Card x={120} y={132} w={1680} start={4} size={54}>
        <Prompt marks={[c(0, 0.35), c(0, 0.8), c(1, 0.12), c(1, 0.8)]} />
      </Card>
      <Choices x={380} y={740} start={(i) => i1[i]} items={CHOICES} />
      <Stage>
        <Board cols={8} cell={90} x={600} y={410} />
        <Doms ds={[{ ...V(1, 1), s: c(1, 0.4) }]} cell={90} x={410} y={410} o={so} />
        <Doms ds={[{ ...H(1, 1), s: c(1, 0.6) }]} cell={90} x={1380} y={410} o={so} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const part: PD[] = [H(1, 1), H(2, 1), H(3, 1), H(1, 3), H(2, 3), H(3, 3), H(1, 5), H(2, 5), H(3, 5), V(7, 1)].map((d, i) => ({ ...d, s: c(1, 0.42 + 0.045 * i) }));
  const b8 = 1 - ease(f, c(1, 0), 10);
  return (
    <>
      <Eq x={1000} y={250} start={c(0, 0.2)} out={c(1, 0)} tex={'3\\times8=24\\text{ squares}'} />
      <Eq x={1000} y={360} start={c(0, 0.5)} out={c(1, 0)} tex={'24\\div2=12\\text{ dominoes}'} />
      <Txt x={350} y={650} start={c(0, 0.7)} out={c(1, 0)}>stands up</Txt>
      <Txt x={850} y={625} start={c(0, 0.85)} out={c(1, 0)}>lies flat</Txt>
      <Eq x={1000} y={250} start={c(1, 0.2)} tex={'3\\times7=21'} />
      <Chip x={1000} y={360} start={c(1, 0.38)} color={RED} size={52}>odd</Chip>
      <Card x={1000} y={490} w={840} start={c(1, 0.9)} size={46} border={RED}>10 dominoes cover 20 squares, one square is left</Card>
      <Stage>
        <Board cols={8} cell={90} x={200} y={250} o={b8} />
        <Doms ds={[{ ...V(1, 1), s: c(0, 0.65) }]} cell={90} x={230} y={560} o={b8} />
        <Doms ds={[{ ...H(1, 1), s: c(0, 0.8) }]} cell={90} x={620} y={560} o={b8} />
        <Board cols={7} cell={90} x={200} y={250} o={ease(f, c(1, 0), 10)} />
        <Doms ds={part} cell={90} x={200} y={250} />
        <Glow cells={[[7, 3]]} cell={90} x={200} y={250} color={RED} o={pulse(f, c(1, 0.85))} />
      </Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={120} y={132} w={1680} start={2} size={54}>
        <Prompt marks={[1, 1, 1, 1]} />
      </Card>
      <Choices x={120} y={740} start={() => 4} items={CHOICES} />
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.82)', transformOrigin: '1480px 380px' }}>
        <Countdown scene={scene} seconds={5} x={1480} y={640} tick={TICK} />
      </div>
      <Stage>
        <Board cols={8} cell={90} x={120} y={410} o={ease(f, 2, 10)} />
      </Stage>
    </>
  );
};

const Cuts: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const X = 440, Y = 300, CELL = 130;
  const stepF = Math.round(scene.lines[0].frames * 0.09);
  const t0 = c(0, 0.28);
  const pull = ease(f, c(1, 0.15), 18);
  const dxOf = (col: number) => (col <= 2 ? -70 : col <= 6 ? 0 : 70) * pull;
  const so = 1 - ease(f, c(2, 0), 10);
  const clean = [2, 6];
  const bx = [X, X + 2 * CELL, X + 6 * CELL];
  const blocks: [D[], number, number][] = [[FLAT, 0, 2], [sh(zig(4), 2), 2, 4], [sh(zag(2), 6), 6, 2]];
  const ringFor = (d: PD, ci: number): PD => {
    let ring: string | undefined, ringO = 0;
    for (let k = 1; k <= 7; k++) {
      if (clean.includes(k)) continue;
      const a = t0 + (k - 1) * stepF;
      if (d.k === 'H' && d.c === k) { ring = RED; ringO = Math.max(ringO, win(f, a, a + stepF - 4)); }
    }
    void ci;
    return { ...d, ring, ringO };
  };
  const sx = (k: number) => X + k * CELL;
  const eq = (i: number) => c(2, i);
  return (
    <>
      <Stage>
        {blocks.map(([ds, cOff, cols], bi) => (
          <g key={bi} opacity={so}>
            <Board cols={cols} cell={CELL} x={bx[bi] + dxOf(cOff + 1)} y={Y} />
            <Doms ds={ds.map((d) => ringFor({ ...d, c: d.c }, bi))} cell={CELL} x={X} y={Y} dx={dxOf(cOff + 1)} />
          </g>
        ))}
        {range(7).map((i) => {
          const k = i + 1;
          const a = t0 + i * stepF;
          const isC = clean.includes(k);
          const o = isC ? ease(f, a, 6) : win(f, a, a + stepF - 6);
          const x = sx(k) + (isC ? (k === 2 ? -35 : 35) * pull : 0);
          return <CutLine key={k} x={x} y={Y} h={3 * CELL} color={isC ? AMB : C.ink} o={o * so} />;
        })}
        {/* L3: odd widths */}
        <Board cols={3} cell={100} x={300} y={300} o={ease(f, eq(0.05), 10) * (1 - ease(f, c(3, 0), 10))} />
      </Stage>
      <Chip x={860} y={740} start={c(1, 0.5)} out={c(2, 0)} color={AMB} size={48}>block</Chip>
      <Chip x={400} y={740} start={c(1, 0.55)} out={c(2, 0)} color={AMB} size={48}>block</Chip>
      <Chip x={1320} y={740} start={c(1, 0.6)} out={c(2, 0)} color={AMB} size={48}>block</Chip>
      <Chip x={sx(2) - 90} y={170} start={c(0, 0.5)} out={c(1, 0)} color={AMB} size={44}>clean cut</Chip>
      <Chip x={sx(6) - 90} y={170} start={c(0, 0.82)} out={c(1, 0)} color={AMB} size={44}>clean cut</Chip>
      <Eq x={760} y={300} start={eq(0.2)} out={c(3, 0)} tex={'3\\times3=9'} size={64} />
      <Chip x={1180} y={312} start={eq(0.35)} out={c(3, 0)} color={RED} size={48}>odd ✗</Chip>
      <Eq x={760} y={430} start={eq(0.6)} out={c(3, 0)} tex={'3\\times5=15'} size={64} />
      <Chip x={1180} y={442} start={eq(0.64)} out={c(3, 0)} color={RED} size={48}>odd ✗</Chip>
      <Eq x={760} y={560} start={eq(0.75)} out={c(3, 0)} tex={'3\\times7=21'} size={64} />
      <Chip x={1180} y={572} start={eq(0.78)} out={c(3, 0)} color={RED} size={48}>odd ✗</Chip>
      {[2, 4, 6, 8].map((w, i) => (
        <div key={w} style={{ position: 'absolute', left: 200 + i * 400, top: 330, width: 340, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 20px', textAlign: 'center', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, c(3, 0.45 + 0.1 * i)) }}>
          <div style={{ fontSize: 56, fontWeight: 900, color: WCOL[w] }}>{w} wide</div>
          <div style={{ marginTop: 14, border: `6px dashed ${C.muted}`, borderRadius: 20, fontSize: 70, fontWeight: 900, color: C.muted, padding: '6px 0' }}>?</div>
          <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginTop: 8 }}>how many?</div>
        </div>
      ))}
    </>
  );
};

/** Shelf of small block copies. */
const Shelf: React.FC<{ items: { ds: D[]; x: number; y: number; s: number }[]; cell: number }> = ({ items, cell }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => {
        const p = ease(f, it.s, 14);
        return <Doms key={i} ds={it.ds} cell={cell} x={it.x} y={it.y} o={p} dx={(1 - p) * -260} />;
      })}
    </>
  );
};

const BlocksTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const X = 200, Y = 300, CELL = 130;
  const SY = 300;
  const shelf = [
    { ds: FLAT, x: 1150, y: SY, s: c(1, 0.7) },
    { ds: zig(2), x: 1330, y: SY, s: c(4, 0.4) },
    { ds: zag(2), x: 1510, y: SY, s: c(4, 0.75) },
  ];
  const ghostO = win(f, c(2, 0.5), c(3, 0));
  const insetO = win(f, c(2, 0.7), c(3, 0));
  const pair: PD[] = [{ ...V(1, 1), s: c(2, 0.2), out: c(5, 0.1) }, { ...H(3, 1), s: c(2, 0.25), out: c(5, 0.1) }];
  const pairKeep: PD[] = [{ ...V(1, 1), s: c(4, 0.0) }, { ...H(3, 1), s: c(4, 0.0) }, { ...V(2, 1), s: c(4, 0.12) }];
  void pairKeep;
  return (
    <>
      <Chip x={X} y={190} start={c(0, 0.1)} out={c(1, 0)} color={AMB} size={48}>3 squares</Chip>
      <Txt x={X + 150} y={700} start={c(0, 0.85)} out={c(1, 0)} color={RED}>1 left</Txt>
      <Txt x={X + 5} y={700} start={c(2, 0.3)} out={c(4, 0.1)} color={GRN}>bottom</Txt>
      <Txt x={X + 5} y={225} start={c(2, 0.6)} out={c(3, 0)} color={C.muted}>top</Txt>
      <Txt x={1290} y={520} w={560} start={c(2, 0.8)} out={c(3, 0)} size={44}>flat in the middle: 2 separate squares left</Txt>
      <Chip x={1150} y={500} start={c(5, 0.1)} color={PUR} size={48}>width 2: 3 blocks</Chip>
      <Chip x={1150} y={230} start={c(1, 0.72)} color={C.muted} size={40}>blocks</Chip>
      <Stage>
        <Board cols={6} cell={CELL} x={X} y={Y} />
        <Glow cells={[[1, 1], [1, 2], [1, 3]]} cell={CELL} x={X} y={Y} o={win(f, c(0, 0.15), c(1, 0))} />
        <Doms ds={[{ ...V(1, 1), s: c(0, 0.55), out: c(1, 0) }]} cell={CELL} x={X} y={Y} />
        <Glow cells={[[1, 3]]} cell={CELL} x={X} y={Y} color={RED} o={win(f, c(0, 0.75), c(1, 0))} />
        <Doms ds={FLAT.map((d, i) => ({ ...d, s: c(1, 0.15 + 0.1 * i), out: c(2, 0) }))} cell={CELL} x={X} y={Y} />
        <CutLine x={X + 2 * CELL} y={Y} h={3 * CELL} o={win(f, c(1, 0.55), c(2, 0))} />
        <Doms ds={pair} cell={CELL} x={X} y={Y} />
        <Doms ds={[{ ...V(1, 2), ghost: C.muted }, { ...H(1, 1), ghost: C.muted }]} cell={CELL} x={X} y={Y} o={ghostO * 0.7} />
        <Board cols={2} cell={56} x={1150} y={520} o={insetO} />
        <Doms ds={[H(2, 1)]} cell={56} x={1150} y={520} o={insetO} />
        <Glow cells={[[1, 1], [1, 3]]} cell={56} x={1150} y={520} color={RED} o={insetO * 0.9} />
        <SvgX x={1206} y={604} s={70} o={insetO} />
        <Glow cells={[[2, 3]]} cell={CELL} x={X} y={Y} color={AMB} o={win(f, c(3, 0.15), c(4, 0.12)) * (0.5 + 0.5 * Math.abs(Math.sin(f / 6)))} />
        <Glow cells={[[2, 1], [2, 2]]} cell={CELL} x={X} y={Y} o={win(f, c(3, 0.45), c(4, 0.12))} />
        <Doms ds={[{ ...V(2, 1), s: c(4, 0.12), out: c(5, 0.1) }]} cell={CELL} x={X} y={Y} />
        <CutLine x={X + 2 * CELL} y={Y} h={3 * CELL} o={win(f, c(4, 0.3), c(5, 0.1))} />
        <Shelf items={shelf} cell={48} />
      </Stage>
    </>
  );
};

const BlocksLong: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const X = 200, Y = 300;
  const ex = ease(f, c(3, 0.68), 14);
  const CELL = 130 - 20 * ex;
  const go = 1 - ease(f, c(4, 0), 12);
  const sy = [190, 340, 490, 640];
  const rows: { w: number; items: D[][]; cnt: string; s: number }[] = [
    { w: 2, items: [FLAT, zig(2), zag(2)], cnt: '3', s: c(4, 0.1) },
    { w: 4, items: [zig(4), zag(4)], cnt: '2', s: c(4, 0.15) },
    { w: 6, items: [zig(6), zag(6)], cnt: '2', s: c(4, 0.35) },
    { w: 8, items: [zig(8), zag(8)], cnt: '2', s: c(4, 0.55) },
  ];
  const base: PD[] = [{ ...V(1, 1), s: 2 }, { ...H(3, 1), s: 2 }];
  const long: PD[] = [
    { ...H(1, 2), s: c(0, 0.3) }, { ...H(2, 2), s: c(0, 0.4) },
    { ...H(3, 3), s: c(1, 0.65) },
    { ...V(4, 1), s: c(3, 0.15), out: c(3, 0.4) },
    { ...H(1, 4), s: c(3, 0.42) }, { ...H(2, 4), s: c(3, 0.46) }, { ...H(3, 5), s: c(3, 0.5) },
    { ...V(6, 1), s: c(3, 0.55), out: c(3, 0.68) },
    { ...H(1, 6), s: c(3, 0.72) }, { ...H(2, 6), s: c(3, 0.75) }, { ...H(3, 7), s: c(3, 0.78) },
    { ...V(8, 1), s: c(3, 0.85) },
  ];
  const ghostV: PD[] = [{ ...V(3, 2), ghost: RED }];
  const gh = win(f, c(1, 0.3), c(1, 0.6));
  const insetO = win(f, c(2, 0.45), c(3, 0));
  return (
    <>
      <g />
      <Chip x={X} y={190} start={c(3, 0.15)} out={c(3, 0.4)} color={GRN} size={48}>4 wide</Chip>
      <Chip x={X} y={190} start={c(3, 0.55)} out={c(3, 0.68)} color={BLU} size={48}>6 wide</Chip>
      <Chip x={X} y={190} start={c(3, 0.86)} out={c(4, 0)} color={AMB} size={48}>8 wide</Chip>
      <Txt x={1150} y={490} start={c(2, 0.5)} out={c(3, 0)}>same as before</Txt>
      {rows.map((r, i) => (
        <div key={i}>
          <Chip x={90} y={sy[i] + 40} start={r.s} color={WCOL[r.w]} size={44}>{r.w} wide</Chip>
          <CountChip x={1500} y={sy[i] + 35} t={r.cnt} start={r.s + 18} color={r.w === 2 ? PUR : OK} />
        </div>
      ))}
      <Stage>
        <g opacity={go}>
          <Board cols={8} cell={CELL} x={X} y={Y} colO={(k) => (k <= 6 ? 1 : ex)} />
          <Doms ds={base} cell={CELL} x={X} y={Y} />
          <Doms ds={long} cell={CELL} x={X} y={Y} />
          <Glow cells={[[3, 3]]} cell={CELL} x={X} y={Y} o={win(f, c(1, 0.05), c(1, 0.62))} />
          <Doms ds={ghostV} cell={CELL} x={X} y={Y} o={gh} />
          <Glow cells={[[3, 2], [3, 3]]} cell={CELL} x={X} y={Y} color={RED} o={pulse(f, c(1, 0.32), c(1, 0.5)) * 0.8} />
          <Glow cells={[[4, 1], [4, 2]]} cell={CELL} x={X} y={Y} o={win(f, c(2, 0.05), c(3, 0.15))} />
          <CutLine x={X + 4 * CELL} y={Y} h={3 * CELL} o={win(f, c(3, 0.2), c(3, 0.4))} />
          <CutLine x={X + 6 * CELL} y={Y} h={3 * CELL} o={win(f, c(3, 0.58), c(3, 0.68))} />
          <CutLine x={X + 8 * CELL} y={Y} h={3 * CELL} o={win(f, c(3, 0.88), c(4, 0))} />
          <Board cols={2} cell={56} x={1150} y={300} o={insetO} />
          <Doms ds={[V(1, 1), H(3, 1)]} cell={56} x={1150} y={300} o={insetO} />
          <Glow cells={[[2, 1], [2, 2]]} cell={56} x={1150} y={300} o={insetO} />
        </g>
        {rows.map((r, i) => {
          let x = 420;
          return (
            <g key={i}>
              {r.items.map((ds, j) => {
                const wcols = ds === FLAT || r.w === 2 ? 2 : r.w;
                const el = <Doms key={j} ds={ds} cell={48} x={x} y={sy[i]} o={ease(f, r.s + 4 * j, 12)} />;
                x += wcols * 48 + 50;
                return el;
              })}
            </g>
          );
        })}
      </Stage>
    </>
  );
};

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const R = [140, 250, 360, 470, 620];
  const bar2 = f < c(3, 0.35) ? [4, 2, 2] : f < c(3, 0.6) ? [2, 4, 2] : [2, 2, 4];
  const ring = pulse(f, c(7, 0.1), c(8, 0.1));
  const sumQ = f < c(8, 0.3);
  return (
    <>
      <Eq x={520} y={230} start={c(0, 0.15)} out={c(1, 0)} size={76} tex={'?+?+\\cdots=8'} />
      <Card x={520} y={380} w={760} start={c(0, 0.55)} out={c(1, 0)} size={52}>widths: 2, 4, 6, 8</Card>
      <Card x={1630} y={290} w={250} start={c(1, 0.1)} size={48} border={PUR}>
        2 → 3<br />4,6,8 →<br />2 each
      </Card>
      <Eq x={520} y={R[0] + 4} start={c(1, 0.45)} tex={'3\\times3\\times3\\times3=81'} />
      <CountChip x={1440} y={R[0]} t="81" start={c(1, 0.85)} ring={ring} />
      <Eq x={520} y={R[1] + 4} start={c(2, 0.4)} tex={'2\\times3\\times3=18'} />
      <Eq x={960} y={R[1] + 4} start={c(3, 0.7)} tex={'\\to\\;3\\times18=54'} />
      <CountChip x={1440} y={R[1]} t="54" start={c(3, 0.9)} ring={ring} />
      <Eq x={520} y={R[2] + 4} start={c(4, 0.45)} tex={'2\\times2=4'} />
      <CountChip x={1440} y={R[2]} t="4" start={c(4, 0.8)} ring={ring} />
      <Eq x={520} y={R[3] + 30} start={c(5, 0.4)} tex={'2\\times3=6'} />
      <Eq x={960} y={R[3] + 30} start={c(5, 0.65)} tex={'2\\times6=12'} />
      <CountChip x={1440} y={R[3] + 25} t="12" start={c(5, 0.88)} ring={ring} />
      <Eq x={520} y={R[4] + 4} start={c(6, 0.4)} tex={'2\\text{ ways}'} />
      <CountChip x={1440} y={R[4]} t="2" start={c(6, 0.6)} ring={ring} />
      <Eq x={140} y={770} start={c(7, 0.25)} out={c(8, 0.3)} size={64} tex={'81+54+4+12+2=\\,?'} />
      <Eq x={140} y={770} start={c(8, 0.35)} size={64} color={OK} tex={'81+54+4+12+2=153'} />
      <Pill x={1260} y={750} w={560} h={130} start={c(8, 0.55)} color={OK} text="153 (C)" />
      <Confetti x={1570} y={800} start={c(8, 0.6)} seed={7} />
      <Chime start={Math.max(0, c(8, 0.92))} />
      <Stage>
        <WBar widths={[2, 2, 2, 2]} x={80} y={R[0] + 6} start={c(1, 0.12)} />
        <WBar widths={bar2} x={80} y={R[1] + 6} start={c(2, 0.12)} />
        <WBar widths={[4, 4]} x={80} y={R[2] + 6} start={c(4, 0.12)} />
        <WBar widths={[6, 2]} x={80} y={R[3] - 8} start={c(5, 0.12)} />
        <WBar widths={[2, 6]} x={80} y={R[3] + 54} start={c(5, 0.18)} />
        <WBar widths={[8]} x={80} y={R[4] + 6} start={c(6, 0.15)} />
      </Stage>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  // four empty boards, then the 3x8 one with its first block tinted
  const four = 1 - ease(f, c(1, 0), 10);
  const bxs = [260, 470, 780, 1210];
  const cols = [2, 4, 6, 8];
  const big = ease(f, c(1, 0.05), 14) * (1 - ease(f, c(2, 0), 10));
  const icon = (w: number) => 30 * w;
  const RY = [170, 330, 490];
  const strip = ease(f, c(5, 0), 10);
  const old = 1 - strip;
  return (
    <>
      {cols.map((w, i) => (
        <Txt key={w} x={bxs[i] + (w * 56) / 2 - 65} y={215} start={c(0, 0.1 + 0.1 * i)} out={c(1, 0)} size={48}>{`3 × ${w}`}</Txt>
      ))}
      {cols.map((w, i) => (
        <Txt key={w} x={bxs[i] + (w * 56) / 2 - 18} y={540} start={c(0, 0.5 + 0.1 * i)} out={c(1, 0)} size={72} color={PUR}>?</Txt>
      ))}
      <Chip x={560} y={230} start={c(1, 0.2)} out={c(2, 0)} color={AMB} size={44}>first block</Chip>
      <Txt x={760} y={640} start={c(1, 0.5)} out={c(2, 0)} color={PUR}>shorter rectangle: known</Txt>
      {/* rows 1-3 */}
      <div style={{ opacity: old }}>
        <Txt x={360} y={RY[0] + 12} start={c(2, 0.1)} size={52}>3 × 2</Txt>
        <Eq x={560} y={RY[0] + 8} start={c(2, 0.4)} tex={'3'} color={PUR} size={64} />
        <Txt x={360} y={RY[1] + 12} start={c(3, 0.05)} size={52}>3 × 4</Txt>
        <Eq x={560} y={RY[1]} start={c(3, 0.2)} tex={'3\\times3=9'} />
        <Eq x={870} y={RY[1]} start={c(3, 0.5)} tex={'+\\,2'} />
        <Eq x={1030} y={RY[1]} start={c(3, 0.78)} tex={'=\\,11'} color={PUR} />
        <Txt x={560} y={RY[1] + 74} start={c(3, 0.25)} size={48} color={C.muted}>block 2</Txt>
        <Txt x={870} y={RY[1] + 74} start={c(3, 0.52)} size={48} color={C.muted}>block 4</Txt>
        <Txt x={360} y={RY[2] + 12} start={c(4, 0.05)} size={52}>3 × 6</Txt>
        <Eq x={560} y={RY[2]} start={c(4, 0.2)} tex={'3\\times11'} />
        <Eq x={820} y={RY[2]} start={c(4, 0.42)} tex={'+\\,2\\times3'} />
        <Eq x={1100} y={RY[2]} start={c(4, 0.62)} tex={'+\\,2'} />
        <Eq x={1260} y={RY[2]} start={c(4, 0.8)} tex={'=\\,41'} color={PUR} />
        <Txt x={560} y={RY[2] + 74} start={c(4, 0.25)} size={48} color={C.muted}>block 2</Txt>
        <Txt x={820} y={RY[2] + 74} start={c(4, 0.45)} size={48} color={C.muted}>block 4</Txt>
        <Txt x={1100} y={RY[2] + 74} start={c(4, 0.64)} size={48} color={C.muted}>block 6</Txt>
      </div>
      {/* known strip */}
      <Eq x={400} y={140} start={c(5, 0.05)} out={c(8, 0)} size={52} tex={'3\\times2:3\\qquad3\\times4:11\\qquad3\\times6:41'} />
      <Eq x={680} y={250} start={c(5, 0.3)} out={c(8, 0)} size={60} tex={'3\\times41=123'} />
      <Eq x={680} y={360} start={c(6, 0.18)} out={c(8, 0)} size={60} tex={'2\\times11=22'} />
      <Eq x={680} y={470} start={c(6, 0.5)} out={c(8, 0)} size={60} tex={'2\\times3=6'} />
      <Eq x={680} y={580} start={c(6, 0.8)} out={c(8, 0)} size={60} tex={'2'} />
      <Eq x={300} y={720} start={c(7, 0.25)} out={c(8, 0)} size={68} color={OK} tex={'123+22+6+2=153'} />
      <Chip x={440} y={380} start={c(8, 0.2)} color={PUR} size={56}>Short: list the blocks</Chip>
      <Chip x={440} y={520} start={c(8, 0.55)} color={GRN} size={56}>Long: build it up</Chip>
      <Chime start={Math.max(0, c(7, 0.92))} />
      <Stage>
        {cols.map((w, i) => <Board key={w} cols={w} cell={56} x={bxs[i]} y={300} o={four * ease(f, c(0, 0.05 + 0.1 * i), 10)} />)}
        <g opacity={big}>
          <Board cols={8} cell={100} x={560} y={300} o={1} />
          <rect x={560} y={300} width={200} height={300} fill={AMB} fillOpacity={0.3} stroke={AMB} strokeWidth={6} />
          <rect x={760} y={300} width={600} height={300} fill="none" stroke={PUR} strokeWidth={6} strokeDasharray="14 10" />
        </g>
        <g opacity={old}>
          <Board cols={2} cell={30} x={160} y={RY[0] + 6} o={ease(f, c(2, 0.05), 10)} />
          <Board cols={4} cell={30} x={160} y={RY[1] + 6} o={ease(f, c(3, 0.0), 10)} />
          <Board cols={6} cell={30} x={160} y={RY[2] + 6} o={ease(f, c(4, 0.0), 10)} />
        </g>
        {[[2, 6, 250, c(5, 0.35)], [4, 4, 360, c(6, 0.2)], [6, 2, 470, c(6, 0.52)], [8, 0, 580, c(6, 0.82)]].map(([w, r, y, s], i) => (
          <WBar key={i} widths={[w]} x={120} y={y + 6} u={60} h={60} start={s} out={c(8, 0)} rest={r || undefined} restLabel={r ? `${r}` : undefined} size={58} />
        ))}
        <Lbl x={0} y={0} text="" o={0} />
      </Stage>
      {void icon}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const lit = f < c(1, 0) ? 0 : f < c(2, 0) ? 1 : f < c(3, 0) ? 3 : f < c(6, 0) ? 5 : 4; // 5 = none
  const litIdx = f < c(1, 0) ? 0 : f < c(2, 0) ? 1 : f < c(3, 0) ? 3 : f < c(6, 0) ? -1 : 4;
  void lit;
  const BX = 900, BY = 330, CELL = 80;
  const ex = ease(f, c(4, 0.45), 14);
  const lift = ease(f, c(4, 0.2), 12) * (1 - ease(f, c(4, 0.38), 12));
  const move = ease(f, c(4, 0.28), 14);
  const frontF = (k: number) => (f >= c(3, 0.3 + 0.25 * k) && (k === 2 || f < c(3, 0.3 + 0.25 * (k + 1))) ? 1 : 0);
  const fronts = [FLAT, zig(2), zag(2)];
  const mv = (2 * CELL) * move;
  const moved = (d: PD): PD => d;
  void moved;
  const tail: PD[] = [V(4, 1), ...sh(zag(2), 4)];
  const head: PD[] = zig(4).filter((d) => !(d.k === 'V' && d.c === 4));
  const add: PD[] = [{ ...H(1, 4), s: c(4, 0.62) }, { ...H(2, 4), s: c(4, 0.66) }, { ...H(3, 5), s: c(4, 0.7) }];
  const b3 = ease(f, c(3, 0), 10);
  const b5 = ease(f, c(5, 0), 10) * (1 - ease(f, c(6, 0), 10));
  const b4 = (1 - ease(f, c(5, 0), 10)) * b3;
  const sol5 = ease(f, c(5, 0), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 420, top: 40, display: 'flex', gap: 22 }}>
        {CHOICES.map((v, i) => {
          const on = i === litIdx;
          return (
            <div key={i} style={{ background: on ? RED : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '8px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
              <span style={{ opacity: 0.7, fontSize: 36, marginRight: 10 }}>{'ABCDE'[i]}</span>{v}
            </div>
          );
        })}
      </div>
      {/* A */}
      <Eq x={420} y={210} start={c(0, 0.25)} out={c(1, 0)} tex={'3\\times3\\times3\\times3=81'} size={64} />
      <Txt x={930} y={510} start={c(0, 0.62)} out={c(1, 0)} color={RED}>forgotten</Txt>
      {/* B */}
      <Eq x={420} y={210} start={c(1, 0.25)} out={c(2, 0)} tex={'3\\times41=123'} size={64} />
      <Txt x={420} y={330} start={c(1, 0.45)} out={c(2, 0)} color={C.muted}>first block 4, 6 or 8 — left out</Txt>
      <Eq x={420} y={470} start={c(1, 0.68)} out={c(2, 0)} tex={'22+6+2=30\\text{ missing}'} color={RED} size={64} />
      {/* D */}
      <Eq x={420} y={210} start={c(2, 0.3)} out={c(3, 0)} tex={'4\\times41=164'} size={64} />
      <Chip x={420} y={350} start={c(2, 0.6)} out={c(3, 0)} color={RED} size={48}>missing a step</Chip>
      {/* stretch */}
      <Chip x={1180} y={200} start={c(3, 0.8)} out={c(4, 0.1)} color={PUR} size={52}>3 ways</Chip>
      <Chip x={1180} y={200} start={c(4, 0.78)} out={c(5, 0)} color={GRN} size={52}>+ 1 way</Chip>
      {/* flat start */}
      <Txt x={300} y={580} start={c(5, 0.12)} out={c(6, 0)} color={RED} size={44}>can't stretch</Txt>
      <Txt x={600} y={580} start={c(5, 0.35)} out={c(6, 0)} color={PUR} size={48}>11 ways</Txt>
      <Eq x={300} y={680} start={c(5, 0.62)} out={c(6, 0)} tex={'164-11=153'} size={64} />
      {/* E */}
      <Eq x={300} y={200} start={c(6, 0.2)} tex={'81+54+4+{\\color{#ef4343}36}+2=177'} size={60} />
      <Eq x={300} y={320} start={c(6, 0.5)} tex={'{\\color{#ef4343}2\\times(6\\times3)=36}'} size={60} />
      <Eq x={300} y={440} start={c(6, 0.75)} tex={'\\text{true row: }2\\times(2\\times3)=12'} size={60} color={OK} />
      <Stage>
        {/* A: dashed zig blocks */}
        <g opacity={win(f, c(0, 0.3), c(1, 0))}>
          <WBar widths={[2, 2, 2, 2]} x={420} y={330} start={c(0, 0.3)} />
          <Doms ds={zig(4)} cell={48} x={420} y={460} o={0.9} />
          <Doms ds={zag(4)} cell={48} x={680} y={460} o={0.9} />
          <rect x={410} y={450} width={212} height={156} rx={16} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="14 10" />
          <rect x={670} y={450} width={212} height={156} rx={16} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="14 10" />
        </g>
        {/* B: dashed blocks */}
        <g opacity={win(f, c(1, 0.5), c(2, 0))}>
          <rect x={420} y={560} width={400} height={80} rx={16} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="14 10" opacity={0} />
        </g>
        {/* 6-wide covering + fronts */}
        <g opacity={b3 * (1 - ease(f, c(5, 0), 10))}>
          <Board cols={8} cell={CELL} x={BX} y={BY} colO={(k) => (k <= 6 ? 1 : ex)} />
          <Doms ds={head} cell={CELL} x={BX} y={BY} />
          <Doms ds={[...tail, ...zag(2).map((d) => ({ ...d, c: d.c + 4 })).slice(0, 0)]} cell={CELL} x={BX} y={BY} dx={mv} dy={-40 * lift} />
          <Doms ds={sh(zag(2), 4).filter(() => false)} cell={CELL} x={BX} y={BY} />
          <Doms ds={add} cell={CELL} x={BX} y={BY} />
          {fronts.map((ds, k) => <Doms key={k} ds={ds} cell={CELL} x={BX - 2 * CELL - 50} y={BY} o={frontF(k) * (1 - ease(f, c(4, 0), 10))} />)}
        </g>
        {/* flat-start covering */}
        <g opacity={sol5 * (1 - ease(f, c(6, 0), 10))}>
          <Doms ds={FLAT} cell={CELL} x={300} y={BY - 40} />
          <Board cols={4} cell={CELL} x={300 + 2 * CELL + 30} y={BY - 40} />
          <SvgX x={300 + CELL} y={BY - 40 + 1.5 * CELL} s={80} o={ease(f, c(5, 0.12), 8)} />
        </g>
        <Lbl x={0} y={0} text="" o={b5 * 0 + b4 * 0} />
      </Stage>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const X = 440, Y = 300, CELL = 130;
  return (
    <>
      <Chip x={X} y={170} start={c(1, 0.45)} color={AMB} size={50}>at least one crosses</Chip>
      <Eq x={X} y={740} start={c(1, 0.75)} tex={'153\\text{ coverings}'} size={64} />
      <Stage>
        <Board cols={8} cell={CELL} x={X} y={Y} />
        <CutLine x={X + 4 * CELL} y={Y} h={3 * CELL} color={C.ink} o={ease(f, c(0, 0.45), 10)} />
        <Doms ds={[{ ...H(2, 4), s: c(1, 0.35), ring: AMB, ringO: 1 }]} cell={CELL} x={X} y={Y} />
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={120} y={132} w={1680} start={2} size={54}>
        Draw a line down the middle of a 3 × 8 rectangle. How many of the 153 coverings have at least one domino crossing that line?
      </Card>
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.82)', transformOrigin: '1480px 380px' }}>
        <Countdown scene={scene} seconds={5} x={1480} y={640} tick={TICK} />
      </div>
      <Stage>
        <Board cols={8} cell={90} x={120} y={440} o={ease(f, 2, 10)} />
        <CutLine x={120 + 4 * 90} y={440} h={270} color={C.ink} o={ease(f, 6, 10)} ext={24} />
      </Stage>
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const X = 440, Y = 300, CELL = 130;
  const pull = ease(f, c(0, 0.45), 18);
  const so = 1 - ease(f, c(3, 0), 10);
  const BY = 150, U = 50;
  const rowsY = [170, 300, 470];
  const mid = 90 + 4 * U;
  const to = ease(f, c(3, 0.1), 10);
  return (
    <>
      <Chip x={X + 330} y={180} start={c(0, 0.6)} out={c(3, 0)} color={AMB} size={50}>nothing crosses</Chip>
      <Eq x={760} y={735} start={c(1, 0.4)} out={c(2, 0)} tex={'11\\times11=121'} size={64} />
      <Eq x={720} y={735} start={c(2, 0.3)} out={c(3, 0)} tex={'153-121=32'} size={64} color={OK} />
      <Eq x={720} y={rowsY[0] + 30} start={c(3, 0.15)} tex={'2'} size={60} />
      <Eq x={720} y={rowsY[1] + 25} start={c(3, 0.3)} tex={'2\\times6=12'} size={60} />
      <Eq x={720} y={rowsY[2] + 5} start={c(3, 0.5)} tex={'3\\times2\\times3=18'} size={60} />
      <Eq x={720} y={680} start={c(3, 0.78)} tex={'2+12+18=32'} size={64} color={OK} />
      <Chime start={Math.max(0, c(2, 0.9))} />
      <Stage>
        <g opacity={so}>
          <Board cols={4} cell={CELL} x={X - 80 * pull} y={Y} />
          <Board cols={4} cell={CELL} x={X + 4 * CELL + 80 * pull} y={Y} />
          <CutLine x={X + 4 * CELL} y={Y} h={3 * CELL} color={C.ink} o={1 - ease(f, c(0, 0.1), 6)} />
          <CutLine x={X + 4 * CELL - 40 * pull} y={Y} h={3 * CELL} o={ease(f, c(0, 0.1), 6)} />
          <CutLine x={X + 4 * CELL + 40 * pull} y={Y} h={3 * CELL} o={ease(f, c(0, 0.1), 6) * pull} />
          <Lbl x={X + 2 * CELL - 80 * pull} y={Y + 1.5 * CELL} text="11" color={PUR} size={110} o={ease(f, c(1, 0.12), 10) * (1 - ease(f, c(2, 0.3), 10))} />
          <Lbl x={X + 6 * CELL + 80 * pull} y={Y + 1.5 * CELL} text="11" color={PUR} size={110} o={ease(f, c(1, 0.22), 10) * (1 - ease(f, c(2, 0.3), 10))} />
        </g>
        <g>
          <WBar widths={[8]} x={90} y={rowsY[0]} start={c(3, 0.1)} labFrac={0.25} />
          <WBar widths={[6, 2]} x={90} y={rowsY[1]} start={c(3, 0.25)} labFrac={0.25} />
          <WBar widths={[2, 6]} x={90} y={rowsY[1] + 62} start={c(3, 0.28)} labFrac={0.75} />
          <WBar widths={[2, 4, 2]} x={90} y={rowsY[2]} start={c(3, 0.45)} labFrac={0.25} />
          <line x1={mid} y1={rowsY[0] - 20} x2={mid} y2={rowsY[2] + 80} stroke={C.ink} strokeWidth={8} strokeDasharray="14 10" opacity={to} />
        </g>
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const CELL = 30;
  const gx = [320, 500, 700, 990];
  const stacks: D[][][] = [[FLAT, zig(2), zag(2)], [zig(4), zag(4)], [zig(6), zag(6)], [zig(8), zag(8)]];
  const cnt = ['3', '2', '2', '2'];
  const join = ease(f, c(0, 0.62), 22);
  const gap = 70 * (1 - join);
  const shelfO = 1 - 0.55 * ease(f, c(0, 0.55), 12);
  return (
    <>
      <Stage>
        <g opacity={shelfO}>
          {stacks.map((st, gi) => st.map((ds, si) => <Doms key={`${gi}-${si}`} ds={ds} cell={CELL} x={gx[gi]} y={110 + si * 100} o={ease(f, c(0, 0.05 + 0.08 * (gi * 2 + si)), 12)} />))}
        </g>
        <Doms ds={FLAT} cell={80} x={640 - gap} y={540} o={ease(f, c(0, 0.5), 12)} />
        <Doms ds={sh(zig(4), 2)} cell={80} x={640} y={540} o={ease(f, c(0, 0.55), 12)} />
        <Doms ds={sh(zag(2), 6)} cell={80} x={640 + gap} y={540} o={ease(f, c(0, 0.6), 12)} />
      </Stage>
      {cnt.map((t, i) => <Eq key={i} x={gx[i] + (i === 0 ? 10 : 40)} y={410} start={c(0, 0.2 + 0.08 * i)} tex={t} size={60} color={PUR} />)}
      <SignOff start={at(scene, 1, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  cuts: Cuts,
  'blocks-two': BlocksTwo,
  'blocks-long': BlocksLong,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'var-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "How Many / Ways?", a 3 x 8 board whose left four columns hold two ordinary blocks, the rest a big "?". No cuts, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['How Many', <span style={{ color: RED }}>Ways?</span>]}>
    <svg viewBox="0 0 620 245" style={{ width: '100%', height: '100%' }}>
      <Board cols={8} cell={75} x={10} y={10} />
      <Doms ds={[...FLAT, ...sh(zig(2), 2)]} cell={75} x={10} y={10} />
      <Lbl x={10 + 6 * 75} y={10 + 1.5 * 75} text="?" color={PUR} size={190} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
