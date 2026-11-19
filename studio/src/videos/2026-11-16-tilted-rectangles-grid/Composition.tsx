import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, Step, XMark, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Answer, Check, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-16-tilted-rectangles-grid';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (dot coords: column c = 0…4 left→right, row r = 0…3 bottom→top) ----------

type Mapper = (p: Pt) => Pt;
const mk = (ox: number, oy: number, u: number): Mapper => ([c, r]) => [ox + u * c, oy - u * r];
const G = mk(200, 680, 150); // the main 5×4 grid: x 200–800, y 230–680

const diamond = (c: number, r: number): Pt[] => [[c + 1, r], [c + 2, r + 1], [c + 1, r + 2], [c, r + 1]];
const sqA = (x0: number): Pt[] => [[x0 + 1, 0], [x0 + 3, 1], [x0 + 2, 3], [x0, 2]];
const sqB = (x0: number): Pt[] => [[x0 + 2, 0], [x0 + 3, 2], [x0 + 1, 3], [x0, 1]];
const longA = (x0: number): Pt[] => [[x0, 2], [x0 + 1, 3], [x0 + 3, 1], [x0 + 2, 0]];
const longB = (x0: number): Pt[] => [[x0 + 3, 2], [x0 + 2, 3], [x0, 1], [x0 + 1, 0]];
const box = (x0: number, y0: number, w: number, h: number): Pt[] => [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]];

const GREEN = C.primary; // upright
const BLUE = C.blue; // little diamond
const VIOLET = C.violet; // bigger tilted square
const AMBER = C.amber; // long tilted rectangle
const BOXC = C.muted; // snug box
const CH = ['60', '66', '70', '74', '80'];

// ---------- small building blocks ----------

const DotGrid: React.FC<{ cols: number; rows: number; g: Mapper; r?: number; pulse?: number }> = ({ cols, rows, g, r = 10, pulse }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {range(rows).flatMap((y) =>
        range(cols).map((x) => {
          const k = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse - x * 2 - y * 5) / 14)));
          const [cx, cy] = g([x, y]);
          return <circle key={`${x}-${y}`} cx={cx} cy={cy} r={r * (1 + 0.55 * k)} fill={C.ink} />;
        }),
      )}
    </g>
  );
};

const SText: React.FC<{ x: number; y: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; opacity?: number; weight?: number; children: React.ReactNode }> = ({ x, y, size = 48, color = C.ink, anchor = 'middle', opacity = 1, weight = 800, children }) =>
  opacity <= 0 ? null : (
    <text x={x} y={y} fill={color} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="middle" opacity={opacity}>
      {children}
    </text>
  );

const Ring: React.FC<{ at: Pt; opacity: number; color?: string }> = ({ at: p, opacity, color = C.amber }) =>
  opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={26} fill="none" stroke={color} strokeWidth={6} opacity={opacity} />;

const Line: React.FC<{ a: Pt; b: Pt; color: string; width?: number; opacity: number }> = ({ a, b, color, width = 8, opacity }) =>
  opacity <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={width} strokeLinecap="round" opacity={opacity} />;

/** Right-angle mark at corner p between the sides toward a and b (screen px). */
const RightAngle: React.FC<{ p: Pt; a: Pt; b: Pt; opacity: number; size?: number }> = ({ p, a, b, opacity, size = 34 }) => {
  if (opacity <= 0) return null;
  const un = (q: Pt): Pt => {
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return [((q[0] - p[0]) / d) * size, ((q[1] - p[1]) / d) * size];
  };
  const u = un(a);
  const v = un(b);
  return <path d={`M ${p[0] + u[0]} ${p[1] + u[1]} L ${p[0] + u[0] + v[0]} ${p[1] + u[1] + v[1]} L ${p[0] + v[0]} ${p[1] + v[1]}`} fill="none" stroke={C.ink} strokeWidth={5} opacity={opacity} />;
};

const idxAt = (f: number, start: number, end: number, n: number) => Math.max(0, Math.min(n - 1, Math.floor((f - start) / ((end - start) / n))));

/** A shape jumping dot to dot through `spots` (no in-between states), leaving faint ghosts. */
const Jump: React.FC<{ spots: Pt[]; draw: (p: Pt, ghost: boolean) => React.ReactNode; start: number; end: number; opacity?: number }> = ({ spots, draw, start, end, opacity = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || opacity <= 0) return null;
  const i = idxAt(f, start, end, spots.length);
  return (
    <g opacity={opacity}>
      {spots.slice(0, i).map((s, j) => (
        <g key={j} opacity={0.18}>
          {draw(s, true)}
        </g>
      ))}
      <g opacity={ease(f, start, 10)}>{draw(spots[i], false)}</g>
    </g>
  );
};

const Counter: React.FC<{ x: number; y: number; text: string; color: string; opacity?: number }> = ({ x, y, text, color, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, fontSize: 60, fontWeight: 900, color, opacity, whiteSpace: 'nowrap' }}>{text}</div>
  );

/** Tex that grows in stages: the last stage whose start frame has passed is shown. */
const Stages: React.FC<{ x: number; y: number; stages: [number, string][]; size?: number; color?: string; opacity?: number }> = ({ x, y, stages, size = 56, color, opacity = 1 }) => {
  const f = useCurrentFrame();
  const cur = [...stages].reverse().find(([s]) => f >= s);
  if (!cur || opacity <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity, ...fadeUp(f, stages[0][0], 10), ...(opacity < 1 ? { opacity } : {}) }}>
      <Tex tex={cur[1]} size={size} color={color} />
    </div>
  );
};

const Work: React.FC<{ x: number; y: number; label?: string; start: number; children: React.ReactNode }> = ({ x, y, label, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start, 12) }}>
      {label && <div style={{ fontSize: 38, fontWeight: 800, color: C.muted, marginBottom: 2 }}>{label}</div>}
      {children}
    </div>
  );
};

type TallyVal = { text: string; from: number; dim?: boolean; tag?: string };
const TALLY = [
  { k: 'up', label: 'upright', color: GREEN },
  { k: 'dia', label: 'little diamonds', color: BLUE },
  { k: 'sq', label: 'tilted squares', color: VIOLET },
  { k: 'long', label: 'long tilted', color: AMBER },
];
const Tally: React.FC<{ x: number; y: number; vals: Record<string, TallyVal>; start?: number; labels?: Record<string, string>; keys?: string[]; step?: number; w?: number }> = ({ x, y, vals, start = 0, labels, keys, step = 92, w = 410 }) => {
  const f = useCurrentFrame();
  const rows = TALLY.filter((t) => !keys || keys.includes(t.k));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, ...fadeUp(f, start, 14) }}>
      {rows.map((t, i) => {
        const v = vals[t.k];
        const shown = v && f >= v.from;
        return (
          <div key={t.k} style={{ height: step, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `3px solid ${C.line}`, opacity: v?.dim ? 0.4 : 1 }}>
            <div style={{ fontSize: 36, fontWeight: 800, color: t.color }}>{labels?.[t.k] ?? t.label}</div>
            <div style={{ fontSize: 56, fontWeight: 900, color: shown ? C.ink : C.line, ...(shown ? fadeUp(f, v.from, 10) : {}) }}>{shown ? v.text : '–'}</div>
          </div>
        );
      })}
    </div>
  );
};

type CS = 'n' | 'red' | 'green' | 'dim';
const ChoiceRow: React.FC<{ x: number; y: number; start?: (i: number) => number; state?: (i: number) => CS }> = ({ x, y, start, state }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
      {CH.map((v, i) => {
        const s = state ? state(i) : 'n';
        const base = start ? fadeUp(f, start(i), 10) : { opacity: 1, transform: 'none' };
        return (
          <div key={i} style={{ ...base, opacity: (base.opacity as number) * (s === 'dim' ? 0.4 : 1), background: s === 'green' ? C.green : C.card, border: `4px solid ${s === 'green' ? C.green : s === 'red' ? C.red : C.line}`, borderRadius: 18, padding: '4px 16px', fontSize: 56, fontWeight: 900, color: s === 'green' ? '#fff' : s === 'red' ? C.red : C.ink, display: 'flex', alignItems: 'baseline', gap: 8, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ fontSize: 34, color: s === 'green' ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; size?: number; w?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, size = 44, w = 960, children, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '34px 48px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...style }}>{children}</div>
);

/** The intro's two guess chips, reused when the answer pays them off. */
const GuessChips: React.FC<{ show: number; grow?: number; q?: boolean }> = ({ show, grow, q = true }) => {
  const f = useCurrentFrame();
  const gp = grow === undefined ? 0 : ease(f, grow, 16);
  return (
    <>
      <div style={{ position: 'absolute', left: 900, top: 330, ...fadeUp(f, show, 12), transform: `scale(${1 + 0.18 * gp})`, transformOrigin: '0 50%' }}>
        <div style={{ fontSize: 64, fontWeight: 900, background: C.card, borderRadius: 28, padding: '10px 36px', border: `6px solid ${gp > 0 ? C.green : C.violet}`, color: gp > 0 ? C.green : C.violet, boxShadow: gp > 0 ? '0 0 0 10px rgba(33,196,93,0.18)' : undefined }}>more than 70</div>
      </div>
      {q && <div style={{ position: 'absolute', left: 1130, top: 430, fontSize: 110, fontWeight: 900, color: C.muted, ...fadeUp(f, show + 4, 12), opacity: ease(f, show + 4, 12) * (1 - 0.7 * gp) }}>?</div>}
      <div style={{ position: 'absolute', left: 900, top: 580, ...fadeUp(f, show + 2, 12), opacity: ease(f, show + 2, 12) * (1 - 0.6 * gp) }}>
        <div style={{ fontSize: 64, fontWeight: 900, background: C.card, borderRadius: 28, padding: '10px 36px', border: `6px solid ${C.blue}`, color: C.blue }}>fewer than 70</div>
      </div>
    </>
  );
};

// A mini box (w × h units, bottom-left (ox, oy), unit u) with its dot lattice and optional shapes.
const MiniBox: React.FC<{ w: number; h: number; ox: number; oy: number; u: number; shapes?: { pts: Pt[]; color: string; dashed?: boolean; progress?: number }[]; dotR?: number; boxColor?: string; opacity?: number }> = ({ w, h, ox, oy, u, shapes = [], dotR = 6, boxColor = BOXC, opacity = 1 }) => {
  const g = mk(ox, oy, u);
  return (
    <g opacity={opacity}>
      <Poly pts={box(0, 0, w, h).map(g)} color={boxColor} width={4} dashed progress={1} />
      {shapes.map((s, i) => (
        <Poly key={i} pts={s.pts.map(g)} color={s.color} fill={s.color} width={5} dashed={s.dashed} progress={s.progress ?? 1} />
      ))}
      <DotGrid cols={w + 1} rows={h + 1} g={g} r={dotR} />
    </g>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Poly pts={box(0, 0, 3, 2).map(G)} color={GREEN} fill={GREEN} progress={ease(f, at(scene, 0, 0.6), 16)} opacity={0.6} />
        <Poly pts={longA(0).map(G)} color={AMBER} fill={AMBER} progress={ease(f, at(scene, 0, 0.72), 18)} opacity={0.7} />
        <DotGrid cols={5} rows={4} g={G} pulse={at(scene, 0, 0.05)} />
      </Stage>
      <Text x={900} y={150} w={900} size={96} weight={900} style={fadeUp(f, at(scene, 0, 0.05), 10)}>
        20 dots
      </Text>
      <GuessChips show={at(scene, 0, 0.5)} />
      <Text x={1380} y={760 - 60} w={460} size={60} weight={900} color={C.amber} style={{ ...fadeUp(f, at(scene, 0, 0.62), 12), transform: `rotate(-4deg) translateY(${(1 - ease(f, at(scene, 0, 0.62), 12)) * 24}px)` }}>
        Guess first!
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const brace = ease(f, at(scene, 1, 0.3), 12);
  return (
    <>
      <QCard x={900} y={140} style={fadeUp(f, 0)}>
        A grid has <Mark on={at(scene, 1, 0.45)}>{'4 rows of 5 dots'}</Mark>, equally spaced.{' '}
        <Mark on={at(scene, 2, 0.1)}>How many rectangles have all four corners at these dots?</Mark>{' '}
        <Mark on={at(scene, 3, 0.1)}>(The rectangles may be tilted, and squares count.)</Mark>
      </QCard>
      <ChoiceRow x={900} y={620} start={(i) => at(scene, 4, 0.1 + i * 0.16)} />
      <Stage>
        <DotGrid cols={5} rows={4} g={G} />
        <g opacity={brace}>
          <path d="M 182 230 H 170 V 680 H 182" fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          <SText x={160} y={455} anchor="end" size={46}>4 rows</SText>
          <path d="M 200 722 V 738 H 800 V 722" fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          <SText x={500} y={790} size={48}>5 dots</SText>
        </g>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const corners: Pt[] = [[0, 0], [3, 0], [3, 2], [0, 2]];
  const sc = corners.map(G);
  const nb = (i: number): [Pt, Pt] => [sc[(i + 1) % 4], sc[(i + 3) % 4]];
  const keep = fadeTo(f, at(scene, 1, 0.5), 0.3);
  return (
    <>
      <Stage>
        <Poly pts={box(0, 0, 3, 2).map(G)} color={GREEN} fill={GREEN} progress={ease(f, at(scene, 1, 0.15), 16)} opacity={keep} />
        <Poly pts={longA(0).map(G)} color={AMBER} fill={AMBER} progress={ease(f, at(scene, 1, 0.62), 18)} />
        {sc.map((p, i) => (
          <Ring key={i} at={p} opacity={ease(f, at(scene, 0, 0.12 + i * 0.14), 10) * fadeTo(f, at(scene, 1, 0.1))} />
        ))}
        {sc.map((p, i) => (
          <RightAngle key={i} p={p} a={nb(i)[0]} b={nb(i)[1]} opacity={ease(f, at(scene, 0, 0.7 + i * 0.07), 10) * fadeTo(f, at(scene, 1, 0.1))} />
        ))}
        <DotGrid cols={5} rows={4} g={G} />
      </Stage>
      <Text x={900} y={220} w={800} size={64} weight={900} color={GREEN} style={fadeUp(f, at(scene, 1, 0.2))}>
        upright
      </Text>
      <Text x={900} y={330} w={800} size={64} weight={900} color={AMBER} style={fadeUp(f, at(scene, 1, 0.65))}>
        tilted
      </Text>
      <div style={{ position: 'absolute', left: 900, top: 490, width: 760, background: C.card, borderRadius: 32, padding: '26px 44px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 52, fontWeight: 900, lineHeight: 1.3, ...fadeUp(f, at(scene, 2, 0.3)) }}>
        <div>Count them all</div>
        <div style={{ color: C.red }}>miss none</div>
        <div style={{ color: C.primary }}>count none twice</div>
      </div>
    </>
  );
};

const makePause = (cols: number, rows: number, prompt: React.ReactNode): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <DotGrid cols={cols} rows={rows} g={G} />
      </Stage>
      <QCard x={900} y={130} size={38} style={{ padding: '24px 44px', ...fadeUp(f, 4) }}>
        {prompt}
      </QCard>
      {cols === 5 && <ChoiceRow x={900} y={430} />}
      <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.6)', transformOrigin: '0 0' }}>
        <Countdown scene={scene} seconds={5} x={2300} y={1154} tick={TICK} />
      </div>
    </>
  );
};

const Upright: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const colX = (c: number) => G([c, 0])[0];
  const rowY = (r: number) => G([0, r])[1];
  const top = G([0, 3])[1];
  const bot = G([0, 0])[1];
  const lit = (c: number, a: number, b: number, kind: 'solid' | 'light') => {
    const o = ease(f, a, 8) * (1 - ease(f, b, 8));
    return <Line key={`${c}-${a}`} a={[colX(c), top]} b={[colX(c), bot]} color={GREEN} width={kind === 'solid' ? 10 : 7} opacity={o * (kind === 'solid' ? 1 : 0.45)} />;
  };
  const p1End = at(scene, 2, 0.5);
  const p2End = at(scene, 3, 0);
  const chip = (x: number, y: number, n: string, from: number) => (
    <div key={`${x}-${y}`} style={{ position: 'absolute', left: x - 30, top: y - 30, width: 60, height: 60, borderRadius: 30, background: GREEN, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, from, 10) }}>
      {n}
    </div>
  );
  const t = (i: number, k: number) => at(scene, i, k);
  return (
    <>
      <Pill x={900} y={140} color={GREEN} style={fadeUp(f, at(scene, 0, 0.1))}>sort by shape</Pill>
      <Tally x={1450} y={210} start={at(scene, 0, 0.4)} vals={{ up: { text: '60', from: t(5, 0.85) } }} />
      <Stage>
        {/* L2: left side and right side */}
        {lit(0, t(1, 0.45), t(2, 0), 'solid')}
        {lit(2, t(1, 0.7), t(2, 0), 'solid')}
        {/* L3: column 1 pairs with 4 others, then column 2 with 3 more */}
        {lit(0, t(2, 0), p1End, 'solid')}
        {[1, 2, 3, 4].map((c) => lit(c, t(2, 0.1 + 0.08 * c), p1End, 'light'))}
        {lit(1, p1End, p2End, 'solid')}
        {[2, 3, 4].map((c) => lit(c, t(2, 0.55 + 0.08 * (c - 2)), p2End, 'light'))}
        {/* L5: rows */}
        <g opacity={ease(f, t(5, 0.0), 8)} />
        {[0, 2].map((r) => (
          <Line key={r} a={[colX(0), rowY(r)]} b={[colX(4), rowY(r)]} color={GREEN} width={8} opacity={ease(f, t(5, 0.12 + r * 0.1), 8) * 0.55} />
        ))}
        {[0, 2].map((c) => (
          <Line key={c} a={[colX(c), top]} b={[colX(c), bot]} color={GREEN} width={8} opacity={ease(f, t(5, 0.1 + c * 0.05), 8) * 0.55} />
        ))}
        <Poly pts={box(0, 0, 2, 2).map(G)} color={GREEN} fill={GREEN} progress={ease(f, t(5, 0.3), 16)} />
        <DotGrid cols={5} rows={4} g={G} />
        {range(5).map((c) => (
          <SText key={c} x={colX(c)} y={178} size={48} color={C.ink} opacity={ease(f, t(1, 0.05 + c * 0.05), 8)}>
            {c + 1}
          </SText>
        ))}
        {range(4).map((r) => (
          <SText key={r} x={140} y={rowY(r)} size={48} color={C.ink} opacity={ease(f, t(4, 0.08 + r * 0.05), 8)}>
            {r + 1}
          </SText>
        ))}
      </Stage>
      {[4, 3, 2, 1].map((n, c) => chip(colX(c), 745, String(n), [t(2, 0.35), t(2, 0.8), t(3, 0.25), t(3, 0.45)][c]))}
      {[3, 2, 1].map((n, r) => chip(70, rowY(r), String(n), [t(4, 0.35), t(4, 0.5), t(4, 0.65)][r]))}
      <Work x={900} y={240} label="pairs of columns" start={t(2, 0.3)}>
        <div style={{ width: 520, height: 70 }} />
      </Work>
      <Stages
        x={900}
        y={295}
        size={50}
        stages={[
          [t(2, 0.35), '4'],
          [t(2, 0.8), '4 + 3'],
          [t(3, 0.25), '4 + 3 + 2'],
          [t(3, 0.45), '4 + 3 + 2 + 1'],
          [t(3, 0.7), '4 + 3 + 2 + 1 = 10'],
        ]}
      />
      <Work x={900} y={400} label="pairs of rows" start={t(4, 0.3)}>
        <div style={{ width: 520, height: 70 }} />
      </Work>
      <Stages
        x={900}
        y={455}
        size={50}
        stages={[
          [t(4, 0.35), '3'],
          [t(4, 0.5), '3 + 2'],
          [t(4, 0.65), '3 + 2 + 1'],
          [t(4, 0.8), '3 + 2 + 1 = 6'],
        ]}
      />
      <Stages x={900} y={590} color={C.green} size={64} stages={[[t(5, 0.5), '10 \\times 6 = 60']]} />
    </>
  );
};

const Tilted: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k: number) => at(scene, i, k);
  const spots6: Pt[] = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]];
  const j4 = [t(3, 0.1), t(3, 0.72)] as const;
  const i4 = idxAt(f, j4[0], j4[1], 6);
  const ab: Pt[] = [[0, 0], [1, 0]];
  const sq0 = [t(5, 0.45), t(5, 0.95)] as const;
  const iSq = f >= t(5, 0.5) ? 1 : 0;
  const iTw = f >= t(6, 0.5) ? 1 : 0;
  const shift = (pts: Pt[], dx: number): Pt[] => pts.map(([c, r]) => [c + dx, r]);
  void sq0;
  return (
    <>
      <Tally
        x={1450}
        y={210}
        vals={{ up: { text: '60', from: 0 }, dia: { text: '6', from: t(3, 0.9) }, sq: { text: '4', from: t(6, 0.88) } }}
      />
      <Stage>
        {/* L2: little diamond + step */}
        <g opacity={fadeTo(f, t(3, 0))}>
          <Poly pts={diamond(0, 0).map(G)} color={BLUE} fill={BLUE} progress={ease(f, t(1, 0.25), 16)} />
          <Step a={G([1, 0])} b={G([2, 1])} label="1 across, 1 up" color={BLUE} opacity={ease(f, t(1, 0.55), 10) * fadeTo(f, t(2, 0))} dx={210} dy={0} />
          <Poly pts={box(0, 0, 2, 2).map(G)} color={BOXC} dashed progress={ease(f, t(2, 0.3), 14)} />
          {diamond(0, 0).map((p, i) => (
            <Ring key={i} at={G(p)} opacity={ease(f, t(2, 0.62 + i * 0.07), 8)} />
          ))}
        </g>
        {/* L4: box + diamond through the 6 spots */}
        <Jump
          spots={spots6}
          start={j4[0]}
          end={j4[1]}
          opacity={fadeTo(f, t(4, 0))}
          draw={(p, ghost) => (
            <>
              {!ghost && <Poly pts={box(p[0], p[1], 2, 2).map(G)} color={BOXC} dashed width={5} progress={1} />}
              <Poly pts={diamond(p[0], p[1]).map(G)} color={BLUE} fill={ghost ? undefined : BLUE} width={ghost ? 4 : 7} progress={1} />
            </>
          )}
        />
        {/* L5: bigger tilted square in its 3×3 box; L6 the box jumps; L7 the twin */}
        <g opacity={ease(f, t(4, 0.2), 8)}>
          {f >= t(5, 0.5) && <g opacity={0.2}><Poly pts={box(0, 0, 3, 3).map(G)} color={BOXC} dashed width={4} progress={1} /><Poly pts={sqA(0).map(G)} color={VIOLET} width={4} progress={1} /></g>}
          {f >= t(6, 0.5) && <g opacity={0.2}><Poly pts={sqB(0).map(G)} color={VIOLET} dashed width={4} progress={1} /></g>}
          <Poly pts={box(iSq === 0 && iTw === 0 ? 0 : iTw, 0, 3, 3).map(G)} color={BOXC} dashed width={6} progress={ease(f, t(5, 0.15), 14)} />
          <Poly pts={sqA(iTw || iSq).map(G)} color={VIOLET} fill={VIOLET} progress={ease(f, t(4, 0.3), 16)} />
          <Poly pts={sqB(iTw).map(G)} color={VIOLET} dashed fill={VIOLET} fillOpacity={0.08} progress={ease(f, t(6, 0.12), 16)} />
        </g>
        <DotGrid cols={5} rows={4} g={G} />
        <Step a={G([1, 0])} b={G([3, 1])} label="2 across, 1 up" color={VIOLET} opacity={ease(f, t(4, 0.62), 10) * fadeTo(f, t(5, 0))} dx={190} dy={30} />
      </Stage>
      <Counter x={900} y={250} text="3 across" color={BLUE} opacity={ease(f, j4[0] + (j4[1] - j4[0]) * 0.5, 8) * fadeTo(f, t(4, 0))} />
      <Counter x={900} y={330} text="2 up" color={BLUE} opacity={ease(f, j4[0] + (j4[1] - j4[0]) * 0.55, 8) * fadeTo(f, t(4, 0))} />
      <Stages x={900} y={440} color={BLUE} stages={[[t(3, 0.78), '3 \\times 2 = 6']]} opacity={fadeTo(f, t(4, 0))} />
      <Counter x={900} y={250} text="2 across" color={VIOLET} opacity={ease(f, t(5, 0.52), 8) * fadeTo(f, t(6, 0))} />
      <Counter x={900} y={330} text="1 up" color={VIOLET} opacity={ease(f, t(5, 0.8), 8) * fadeTo(f, t(6, 0))} />
      <Stages x={900} y={330} color={VIOLET} stages={[[t(6, 0.7), '2 \\times 2 = 4']]} />
    </>
  );
};

const Long: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k: number) => at(scene, i, k);
  const merge = ease(f, t(0, 0.6), 14);
  const dOp = 1 - 0.7 * merge;
  const iBox = f >= t(2, 0.55) ? 1 : 0;
  const fadeA = fadeTo(f, t(3, 0), 0.3);
  const ans = t(4, 0.84);
  const lastRow = f >= t(5, 0) ? 0 : 1;
  return (
    <>
      <div style={{ opacity: fadeTo(f, t(4, 0)) }}>
        <Tally
          x={1450}
          y={210}
          vals={{ up: { text: '60', from: 0 }, dia: { text: '6', from: 0 }, sq: { text: '4', from: 0 }, long: { text: '4', from: t(2, 0.88) } }}
        />
      </div>
      {f >= t(4, 0.92) && lastRow === 1 && <Confetti x={1000} y={640} start={t(4, 0.92)} seed={7} />}
      <Stage>
        {/* L1: two diamonds glue into the long rectangle */}
        <g opacity={fadeTo(f, t(2, 0))}>
          <Poly pts={[[1, 1], [2, 2], [1, 3], [0, 2]].map((p) => G(p as Pt))} color={BLUE} fill={BLUE} progress={ease(f, t(0, 0.1), 16)} opacity={dOp} />
          <Poly pts={[[2, 0], [3, 1], [2, 2], [1, 1]].map((p) => G(p as Pt))} color={BLUE} fill={BLUE} progress={ease(f, t(0, 0.3), 16)} opacity={dOp} />
          <Poly pts={longA(0).map(G)} color={AMBER} fill={AMBER} progress={ease(f, t(0, 0.55), 18)} />
          <Step a={G([0, 2])} b={G([1, 3])} label="1 across, 1 up" color={AMBER} opacity={ease(f, t(1, 0.1), 10)} dx={55} dy={-135} />
          <Step a={G([1, 3])} b={G([3, 1])} label="2 across, 2 down" color={AMBER} opacity={ease(f, t(1, 0.5), 10)} dx={200} dy={-100} />
        </g>
        {/* L3: the 3×3 box, its twin, the box at the second spot */}
        <g opacity={ease(f, t(2, 0.05), 8) * fadeA}>
          <Poly pts={box(iBox, 0, 3, 3).map(G)} color={BOXC} dashed width={6} progress={1} />
          {iBox === 1 && (
            <g opacity={0.2}>
              <Poly pts={box(0, 0, 3, 3).map(G)} color={BOXC} dashed width={4} progress={1} />
              <Poly pts={longA(0).map(G)} color={AMBER} width={4} progress={1} />
              <Poly pts={longB(0).map(G)} color={AMBER} width={4} dashed progress={1} />
            </g>
          )}
          <Poly pts={longA(iBox).map(G)} color={AMBER} fill={AMBER} progress={1} />
          <Poly pts={longB(iBox).map(G)} color={AMBER} fill={AMBER} fillOpacity={0.08} dashed progress={ease(f, t(2, 0.3), 14)} />
        </g>
        {/* L4: a 4×4 box overhangs */}
        <Poly pts={box(0, 0, 4, 4).map(G)} color={C.red} dashed width={6} progress={ease(f, t(3, 0.3), 14)} opacity={fadeTo(f, t(4, 0))} />
        <XMark at={G([4, 4])} opacity={ease(f, t(3, 0.55), 8) * fadeTo(f, t(4, 0))} />
        <DotGrid cols={5} rows={4} g={G} />
      </Stage>
      <Stages x={900} y={440} color={AMBER} stages={[[t(2, 0.78), '2 \\times 2 = 4']]} opacity={fadeTo(f, t(3, 0))} />
      <Text x={900} y={250} w={900} size={56} weight={900} color={C.red} style={{ ...fadeUp(f, t(3, 0.6)), opacity: ease(f, t(3, 0.6), 12) * fadeTo(f, t(4, 0)) }}>
        needs 4 tall
        <br />
        grid is 3 tall
      </Text>
      {/* L5: the sum, the answer */}
      <div style={{ opacity: lastRow }}>
        <Stages
          x={900}
          y={260}
          stages={[
            [t(4, 0.08), '60'],
            [t(4, 0.2), '60 + 6'],
            [t(4, 0.3), '60 + 6 + 4'],
            [t(4, 0.4), '60 + 6 + 4 + 4'],
            [t(4, 0.66), '60 + 6 + 4 + 4 = 74'],
          ]}
          size={60}
        />
        <ChoiceRow x={900} y={440} start={(i) => t(4, 0.45 + i * 0.03)} state={(i) => (i === 3 && f >= ans ? 'green' : 'n')} />
        {f >= ans && <Pill x={1330} y={540} color={C.green} style={{ ...fadeUp(f, ans, 10), fontSize: 36, padding: '4px 22px' }}>Answer</Pill>}
      </div>
      <Sequence from={t(4, 0.93)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {/* L6: the guess pays off */}
      {f >= t(5, 0) && <GuessChips show={t(5, 0.02)} grow={t(5, 0.35)} />}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k: number) => at(scene, i, k);
  const big = fadeTo(f, t(2, 0));
  const g = G;
  const touches: Pt[] = [[0, 2], [1, 3], [3, 1], [2, 0]]; // left, top, right, bottom
  const sides: [Pt, Pt][] = [[[0, 0], [0, 3]], [[0, 3], [3, 3]], [[3, 0], [3, 3]], [[0, 0], [3, 0]]];
  const base = 580;
  const minis: { shape: Pt[]; color: string; dashed?: boolean }[] = [
    { shape: sqA(0), color: VIOLET },
    { shape: sqB(0), color: VIOLET, dashed: true },
    { shape: longA(0), color: AMBER },
    { shape: longB(0), color: AMBER, dashed: true },
  ];
  const mpos: [number, number][] = [[440, base - 210], [670, base - 210], [440, base], [670, base]];
  return (
    <>
      <Stage>
        {/* L1–L2: one snug box */}
        <g opacity={big}>
          <Poly pts={box(0, 0, 3, 3).map(g)} color={BOXC} dashed width={7} progress={ease(f, t(0, 0.1), 14)} />
          <Poly pts={longA(0).map(g)} color={AMBER} fill={AMBER} progress={ease(f, t(0, 0.45), 18)} />
          {sides.map(([a, b], i) => {
            const o = ease(f, t(1, 0.2 + i * 0.17), 8) * (1 - ease(f, t(1, 0.36 + i * 0.17), 8) * 0.6);
            return <Line key={i} a={g(a)} b={g(b)} color={C.red} width={12} opacity={o} />;
          })}
          {touches.map((p, i) => (
            <Ring key={i} at={g(p)} opacity={ease(f, t(1, 0.2 + i * 0.17), 8)} color={C.red} />
          ))}
          <DotGrid cols={4} rows={4} g={g} />
        </g>
        {/* L3: 2×2 box holds 1 */}
        <MiniBox w={2} h={2} ox={120} oy={base} u={90} dotR={7} shapes={[{ pts: diamond(0, 0), color: BLUE, progress: ease(f, t(2, 0.35), 14) }]} opacity={ease(f, t(2, 0.08), 10)} />
        {/* L4: 3×3 box holds 4 */}
        {minis.map((m, i) => (
          <MiniBox key={i} w={3} h={3} ox={mpos[i][0]} oy={mpos[i][1]} u={60} dotR={5} shapes={[{ pts: m.shape, color: m.color, dashed: m.dashed, progress: ease(f, t(3, 0.3 + i * 0.14), 14) }]} opacity={ease(f, t(3, 0.08), 10)} />
        ))}
        {/* L5: 3×2 box holds 0 */}
        <MiniBox w={3} h={2} ox={940} oy={base} u={90} dotR={7} opacity={ease(f, t(4, 0.1), 10)} />
        <XMark at={[1075, base - 90]} size={90} opacity={ease(f, t(4, 0.4), 8)} />
      </Stage>
      <Text x={210} y={625} w={400} size={56} weight={900} color={BLUE} align="center" style={fadeUp(f, t(2, 0.6))}>holds 1</Text>
      <Text x={645} y={625} w={400} size={56} weight={900} color={VIOLET} align="center" style={fadeUp(f, t(3, 0.75))}>holds 4</Text>
      <Text x={1075} y={625} w={400} size={56} weight={900} color={C.red} align="center" style={fadeUp(f, t(4, 0.45))}>holds 0</Text>
    </>
  );
};

const Sol2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k: number) => at(scene, i, k);
  const spots6: Pt[] = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]];
  const j1 = [t(0, 0.4), t(0, 0.9)] as const;
  const j2 = [t(1, 0.1), t(1, 0.7)] as const;
  const n1 = idxAt(f, j1[0], j1[1], 6) + 1;
  const n2 = idxAt(f, j2[0], j2[1], 2) + 1;
  const lab = (x: number, y: number, s: string, color: string, from: number) => (
    <div style={{ position: 'absolute', left: x, top: y, fontSize: 40, fontWeight: 800, color, ...fadeUp(f, from, 10) }}>{s}</div>
  );
  return (
    <>
      <Stage>
        <Jump
          spots={spots6}
          start={j1[0]}
          end={j1[1]}
          opacity={fadeTo(f, t(1, 0))}
          draw={(p, ghost) => (
            <>
              {!ghost && <Poly pts={box(p[0], p[1], 2, 2).map(G)} color={BOXC} dashed width={5} progress={1} />}
              <Poly pts={diamond(p[0], p[1]).map(G)} color={BLUE} fill={ghost ? undefined : BLUE} width={ghost ? 4 : 7} progress={1} />
            </>
          )}
        />
        <Jump
          spots={[[0, 0], [1, 0]]}
          start={j2[0]}
          end={j2[1]}
          opacity={fadeTo(f, t(2, 0))}
          draw={(p, ghost) => <Poly pts={box(p[0], p[1], 3, 3).map(G)} color={VIOLET} dashed width={ghost ? 4 : 7} progress={1} />}
        />
        <DotGrid cols={5} rows={4} g={G} />
      </Stage>
      <Counter x={400} y={715} text={`×${n1}`} color={BLUE} opacity={ease(f, j1[0], 8) * fadeTo(f, t(1, 0))} />
      <Counter x={400} y={715} text={`×${n2}`} color={VIOLET} opacity={ease(f, j2[0], 8) * fadeTo(f, t(2, 0))} />
      {lab(900, 190, '2×2 boxes', BLUE, t(0, 0.65))}
      <Stages x={900} y={240} color={BLUE} stages={[[t(0, 0.7), '6 \\times 1 = 6']]} />
      {lab(900, 350, '3×3 boxes', VIOLET, t(1, 0.45))}
      <Stages x={900} y={400} color={VIOLET} stages={[[t(1, 0.5), '2 \\times 4 = 8']]} />
      <div style={{ position: 'absolute', left: 900, top: 495, width: 560, height: 5, background: C.line, opacity: ease(f, t(2, 0.1), 10) }} />
      <Stages x={900} y={515} stages={[[t(2, 0.15), '6 + 8 = 14'], [t(2, 0.55), '60 + 14 = 74']]} />
      <Check x={900} y={625} start={t(2, 0.75)}>matches Solution 1</Check>
      <Pill x={900} y={735} color={C.primary} style={fadeUp(f, t(3, 0.45))}>big grid? count boxes</Pill>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k: number) => at(scene, i, k);
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => f >= t(i, 0));
  const line = L.lastIndexOf(true);
  const chipState = (i: number): CS => {
    const want = line <= 0 ? 0 : line === 1 ? 1 : line <= 3 ? 2 : line <= 5 ? 4 : -1;
    return i === want ? 'red' : 'n';
  };
  const g = mk(230, 650, 100);
  const showTally = line <= 3;
  const cardOut = line >= 6 ? 0 : 1;
  const dim = (k: string) => {
    if (line === 0) return k !== 'up';
    if (line === 1) return k === 'sq' || k === 'long';
    if (line === 2) return k === 'long';
    return false;
  };
  const val = (k: string, v: string): TallyVal => ({ text: v, from: dim(k) ? 99999 : 0, dim: dim(k) && !(line >= 3 && k === 'long') });
  const forgot = (k: string) => (line <= 2 && dim(k)) || (line >= 3 && k === 'long');
  const sumTex = line === 1 ? '60 + 6 = 66' : line >= 2 ? '60 + 6 + 4 = 70' : '';
  const flipD = interpolate(ease(f, t(5, 0.08), 14), [0, 1], [1, -1]);
  const flipV = interpolate(ease(f, t(5, 0.52), 14), [0, 1], [1, -1]);
  const cx1 = 330 + 110; // 2×2 diamond box, centre x
  const cx2 = 900 + 105;
  return (
    <>
      <ChoiceRow x={900} y={150} state={chipState} />
      <div style={{ position: 'absolute', left: 150, top: 260, width: 1620, height: 500, background: C.card, borderRadius: 36, border: `5px solid ${line >= 6 ? C.green : C.red}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: ease(f, 0, 12) }} />
      {showTally && (
        <>
          <Tally
            x={780}
            y={280}
            w={880}
            step={85}
            vals={{
              up: val('up', '60'),
              dia: val('dia', '6'),
              sq: val('sq', '4'),
              long: { text: '4', from: line >= 3 ? t(3, 0.3) : 99999, dim: false },
            }}
          />
          {TALLY.map((r, i) => (
            <div key={r.k} style={{ position: 'absolute', left: 1230, top: 280 + i * 85 + 16, fontSize: 40, fontWeight: 900, color: C.red, opacity: forgot(r.k) ? ease(f, line >= 3 ? t(3, 0.3) : t(line, 0.35), 10) : 0 }}>
              {r.k === 'long' && line >= 3 ? 'left out: 4' : 'forgot'}
            </div>
          ))}
          {sumTex && <Stages x={780} y={640} stages={[[t(line, 0.55), sumTex]]} size={56} color={C.red} />}
        </>
      )}
      <Stage>
        {showTally && (
          <g opacity={cardOut}>
            <Poly pts={box(0, 0, 3, 2).map(g)} color={GREEN} fill={GREEN} width={5} progress={1} />
            {line >= 1 && <Poly pts={diamond(0, 0).map(g)} color={BLUE} fill={BLUE} width={5} progress={ease(f, t(1, 0.2), 12)} />}
            {line >= 2 && <Poly pts={sqA(0).map(g)} color={VIOLET} fill={VIOLET} width={5} progress={ease(f, t(2, 0.2), 12)} />}
            {line >= 3 && <Poly pts={longA(1).map(g)} color={AMBER} fill={AMBER} width={8} progress={ease(f, t(3, 0.15), 14)} />}
            <DotGrid cols={5} rows={4} g={g} r={8} />
          </g>
        )}
        {/* L5: one diamond, counted as two */}
        {line === 4 && (
          <>
            <MiniBox w={2} h={2} ox={320} oy={640} u={110} dotR={8} shapes={[{ pts: diamond(0, 0), color: BLUE }]} opacity={ease(f, t(4, 0.45), 10)} />
            <MiniBox w={2} h={2} ox={620} oy={640} u={110} dotR={8} shapes={[{ pts: diamond(0, 0), color: BLUE }]} opacity={ease(f, t(4, 0.6), 10)} />
          </>
        )}
        {/* L6: flips */}
        {line === 5 && (
          <>
            <MiniBox w={2} h={2} ox={330} oy={640} u={110} dotR={8} opacity={1} />
            <g opacity={0.35}>
              <Poly pts={diamond(0, 0).map(mk(330, 640, 110))} color={BLUE} width={5} progress={1} />
            </g>
            <g transform={`translate(${cx1} 0) scale(${flipD} 1) translate(${-cx1} 0)`}>
              <Poly pts={diamond(0, 0).map(mk(330, 640, 110))} color={BLUE} fill={BLUE} width={5} progress={1} />
            </g>
            <MiniBox w={3} h={3} ox={900} oy={640} u={70} dotR={6} opacity={1} />
            <g opacity={0.35}>
              <Poly pts={sqA(0).map(mk(900, 640, 70))} color={VIOLET} width={5} progress={1} />
            </g>
            <g transform={`translate(${cx2} 0) scale(${flipV} 1) translate(${-cx2} 0)`} opacity={ease(f, t(5, 0.5), 8)}>
              <Poly pts={sqA(0).map(mk(900, 640, 70))} color={VIOLET} fill={VIOLET} width={5} progress={1} />
            </g>
          </>
        )}
      </Stage>
      {line === 4 && (
        <>
          <Text x={430} y={650} w={330} size={44} weight={800} color={BLUE} align="center" style={fadeUp(f, t(4, 0.5))}>leaning left</Text>
          <Text x={730} y={650} w={330} size={44} weight={800} color={BLUE} align="center" style={fadeUp(f, t(4, 0.65))}>leaning right</Text>
          <Stages x={960} y={440} color={C.red} stages={[[t(4, 0.75), '60 + 2 \\times 6 + 4 + 4 = 80']]} />
        </>
      )}
      {line === 5 && (
        <>
          <Text x={440} y={655} w={400} size={52} weight={900} color={C.green} align="center" style={fadeUp(f, t(5, 0.42))}>same!</Text>
          <Text x={1005} y={655} w={400} size={52} weight={900} color={VIOLET} align="center" style={fadeUp(f, t(5, 0.82))}>new twin</Text>
        </>
      )}
      {/* L7: the habit */}
      {line >= 6 && (
        <div style={{ position: 'absolute', left: 260, top: 420, width: 1400, textAlign: 'center', fontSize: 62, fontWeight: 900, lineHeight: 1.3, color: C.ink, ...fadeUp(f, t(6, 0.1)) }}>
          <span style={{ color: GREEN }}>Upright first</span>, then sort the <span style={{ color: AMBER }}>tilted</span> ones by their <span style={{ color: BOXC }}>snug box</span>.
        </div>
      )}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <DotGrid cols={4} rows={4} g={G} />
        <path d="M 200 722 V 738 H 650 V 722" fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" opacity={ease(f, at(scene, 0, 0.4), 12)} />
        <SText x={425} y={790} size={56} opacity={ease(f, at(scene, 0, 0.4), 12)}>4 rows of 4 dots</SText>
      </Stage>
      <QCard x={900} y={220} style={fadeUp(f, at(scene, 1, 0.05))}>
        <Mark on={at(scene, 1, 0.1)}>How many rectangles have all four corners on dots?</Mark> <Mark on={at(scene, 1, 0.65)}>Tilted ones count too.</Mark>
      </QCard>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k: number) => at(scene, i, k);
  const colX = (c: number) => G([c, 0])[0];
  const rowY = (r: number) => G([0, r])[1];
  const sp4: Pt[] = [[0, 0], [1, 0], [0, 1], [1, 1]];
  const j3 = [t(2, 0.12), t(2, 0.72)] as const;
  const n3 = idxAt(f, j3[0], j3[1], 4) + 1;
  const shapes4: { pts: Pt[]; color: string; dashed?: boolean }[] = [
    { pts: sqA(0), color: VIOLET },
    { pts: sqB(0), color: VIOLET, dashed: true },
    { pts: longA(0), color: AMBER },
    { pts: longB(0), color: AMBER, dashed: true },
  ];
  const s4 = [0, 1, 2, 3].map((i) => t(3, 0.2 + i * 0.17));
  const cur = s4.filter((s) => f >= s).length - 1;
  const ans = t(4, 0.95);
  return (
    <>
      <Tally
        x={1450}
        y={190}
        keys={['up', 'dia', 'sq']}
        labels={{ dia: '2×2 boxes', sq: '3×3 box' }}
        vals={{ up: { text: '36', from: t(1, 0.8) }, dia: { text: '+4', from: t(2, 0.88) }, sq: { text: '+4', from: t(3, 0.85) } }}
      />
      {f >= ans && <Confetti x={1650} y={640} start={ans} seed={9} />}
      <Stage>
        <g opacity={fadeTo(f, t(2, 0), 0.4)}>
          {[0, 2].map((c) => (
            <Line key={c} a={[colX(c), rowY(3)]} b={[colX(c), rowY(0)]} color={GREEN} width={8} opacity={ease(f, t(0, 0.5 + c * 0.1), 8) * fadeTo(f, t(1, 0))} />
          ))}
        </g>
        <Jump
          spots={sp4}
          start={j3[0]}
          end={j3[1]}
          opacity={fadeTo(f, t(3, 0))}
          draw={(p, ghost) => (
            <>
              {!ghost && <Poly pts={box(p[0], p[1], 2, 2).map(G)} color={BOXC} dashed width={5} progress={1} />}
              <Poly pts={diamond(p[0], p[1]).map(G)} color={BLUE} fill={ghost ? undefined : BLUE} width={ghost ? 4 : 7} progress={1} />
            </>
          )}
        />
        <g opacity={ease(f, t(3, 0.05), 8)}>
          <Poly pts={box(0, 0, 3, 3).map(G)} color={BOXC} dashed width={6} progress={1} />
          {shapes4.map((s, i) => (
            <g key={i} opacity={i === cur ? 1 : i < cur ? 0.25 : 0}>
              <Poly pts={s.pts.map(G)} color={s.color} fill={s.color} dashed={s.dashed} fillOpacity={0.12} progress={ease(f, s4[i], 12)} />
            </g>
          ))}
        </g>
        <DotGrid cols={4} rows={4} g={G} />
        {range(4).map((c) => (
          <SText key={c} x={colX(c)} y={178} opacity={ease(f, t(0, 0.18 + c * 0.05), 8)}>
            {c + 1}
          </SText>
        ))}
      </Stage>
      <Counter x={330} y={715} text="×4" color={BLUE} opacity={ease(f, j3[0], 8) * fadeTo(f, t(3, 0)) * (n3 >= 1 ? 1 : 0)} />
      <Stages x={900} y={250} stages={[[t(0, 0.55), '3'], [t(0, 0.7), '3 + 2'], [t(0, 0.8), '3 + 2 + 1'], [t(0, 0.88), '3 + 2 + 1 = 6']]} opacity={fadeTo(f, t(3, 0), 0.4)} />
      <Stages x={900} y={370} stages={[[t(1, 0.5), '6 \\times 6 = 36']]} color={GREEN} opacity={fadeTo(f, t(3, 0), 0.4)} />
      <Stages x={900} y={520} size={60} stages={[[t(4, 0.08), '36'], [t(4, 0.2), '36 + 4'], [t(4, 0.32), '36 + 4 + 4'], [t(4, 0.6), '36 + 4 + 4 = 44']]} />
      <Answer x={1650} y={640} value="44" chime={CHIME} start={ans} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k: number) => at(scene, i, k);
  const cardOut = fadeTo(f, t(3, 0));
  const card = (i: number, from: number, title: React.ReactNode) => (
    <div key={i} style={{ position: 'absolute', left: 160, top: 140 + i * 205, width: 1600, height: 190, background: C.card, borderRadius: 32, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', padding: '0 50px', ...fadeUp(f, from, 12), opacity: ease(f, from, 12) * cardOut }}>
      <div style={{ width: 760, fontSize: 50, fontWeight: 900, lineHeight: 1.2 }}>{title}</div>
    </div>
  );
  const g1 = mk(1260, 150 + 150, 40); // row 1: bottom-left of the mini grid
  const g2 = mk(1000, 140 + 205 + 150, 50);
  const tiny = (k: number) => mk(1270 + k * 80, 140 + 205 + 150, 22);
  const base3 = 140 + 410 + 150;
  const g3a = mk(1000, base3, 44);
  const g3b = mk(1330, base3, 44);
  return (
    <>
      {card(0, 4, <><span style={{ color: GREEN }}>upright:</span> pick 2 columns × 2 rows</>)}
      {card(1, t(1, 0.05), <><span style={{ color: AMBER }}>tilted:</span> sort by snug box, count boxes</>)}
      {card(2, t(2, 0.05), <>mirror twin? check it's a <span style={{ color: VIOLET }}>new shape</span></>)}
      <Stage>
        <g opacity={ease(f, 8, 12) * cardOut}>
          <Poly pts={box(0, 0, 2, 2).map(g1)} color={GREEN} fill={GREEN} width={5} progress={1} />
          <DotGrid cols={5} rows={4} g={g1} r={5} />
        </g>
        <g opacity={ease(f, t(1, 0.3), 12) * cardOut}>
          <MiniBox w={2} h={2} ox={1000} oy={140 + 205 + 150} u={50} dotR={5} shapes={[{ pts: diamond(0, 0), color: BLUE }]} />
          <SText x={1145} y={140 + 205 + 95} size={52} anchor="start">→ 1</SText>
          {shapes4Mini().map((s, k) => (
            <MiniBox key={k} w={3} h={3} ox={1270 + k * 80} oy={140 + 205 + 150} u={22} dotR={3} boxColor={BOXC} shapes={[{ pts: s.pts, color: s.color, dashed: s.dashed }]} />
          ))}
          <SText x={1610} y={140 + 205 + 95} size={52} anchor="start">→ 4</SText>
        </g>
        <g opacity={ease(f, t(2, 0.3), 12) * cardOut}>
          <MiniBox w={2} h={2} ox={1000} oy={base3} u={44} dotR={4} shapes={[{ pts: diamond(0, 0), color: BLUE }]} />
          <SText x={1117} y={base3 - 44} size={56}>=</SText>
          <MiniBox w={2} h={2} ox={1140} oy={base3} u={44} dotR={4} shapes={[{ pts: diamond(0, 0), color: BLUE }]} />
          <MiniBox w={3} h={3} ox={1350} oy={base3} u={44} dotR={4} shapes={[{ pts: sqA(0), color: VIOLET }]} />
          <SText x={1528} y={base3 - 66} size={56}>≠</SText>
          <MiniBox w={3} h={3} ox={1570} oy={base3} u={44} dotR={4} shapes={[{ pts: sqB(0), color: VIOLET, dashed: true }]} />
        </g>
      </Stage>
      <SignOff start={t(3, 0.1)} text="Keep hunting!" />
      <Confetti x={960} y={380} start={t(3, 0.2)} seed={3} />
    </>
  );
};
// helper for the recap's four tiny 3×3 boxes
const shapes4Mini = (): { pts: Pt[]; color: string; dashed?: boolean }[] => [
  { pts: sqA(0), color: VIOLET },
  { pts: sqB(0), color: VIOLET, dashed: true },
  { pts: longA(0), color: AMBER },
  { pts: longB(0), color: AMBER, dashed: true },
];

const QTEXT = <>A grid has 4 rows of 5 dots, equally spaced. How many rectangles have all four corners at these dots? (The rectangles may be tilted, and squares count.)</>;

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, 4, QTEXT),
  'sol1-upright': Upright,
  'sol1-tilted': Tilted,
  'sol1-long': Long,
  sol2: Sol2,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: Variant,
  try2: makePause(4, 4, <>How many rectangles have all four corners on dots? Tilted ones count too.</>),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the 5×4 dot grid with one upright and one tilted rectangle, no count.
const TG = mk(40, 560, 150);
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 Practice"
    lines={[<div>How many</div>, <div style={{ fontSize: 76 }}>rectangles?</div>, <div style={{ fontSize: 46, color: C.red, fontWeight: 800, marginTop: 14 }}>Tilted ones too!</div>]}
  >
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Poly pts={box(0, 0, 3, 2).map(TG)} color={GREEN} fill={GREEN} width={12} progress={1} />
      <Poly pts={longA(1).map(TG)} color={AMBER} fill={AMBER} width={12} progress={1} />
      <DotGrid cols={5} rows={4} g={TG} r={14} />
    </svg>
  </ThumbFrame>
);
