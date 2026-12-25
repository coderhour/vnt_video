import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-cubes-in-12-factorial';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const CHOICES = ['A  4', 'B  6', 'C  8', 'D  9', 'E  12'];
/** Prime colours (brief): 2 green, 3 violet, 5 amber, the rest grey. */
const PC: Record<number, string> = { 2: C.primary, 3: C.violet, 5: C.amber, 7: C.muted, 11: C.muted, 13: C.muted };

// ---------- pieces ----------

/** A prime tile; drops in from above at `start`. g = 0..1 greys it out. */
const Tile: React.FC<{ x: number; y: number; p: number; start?: number; s?: number; g?: number; o?: number }> = ({ x, y, p, start = 0, s = 56, g = 0, o = 1 }) => {
  const f = useCurrentFrame();
  const a = ease(f, start, 10) * o;
  if (a <= 0.01) return null;
  const dy = -(1 - ease(f, start, 14)) * 40;
  return (
    <div style={{ position: 'absolute', left: x, top: y + dy, width: s, height: s, borderRadius: s * 0.28, background: PC[p], color: '#fff', fontWeight: 900, fontSize: s * 0.64, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: a, filter: `grayscale(${g})`, boxShadow: '0 3px 8px rgba(30,40,80,0.18)' }}>
      {p}
    </div>
  );
};

/** A band around n tiles of a row (tiles `pitch` apart, 56 wide). */
const Band: React.FC<{ x: number; y: number; n: number; pitch: number; start: number; color?: string }> = ({ x, y, n, pitch, start, color = C.ink }) => {
  const f = useCurrentFrame();
  const a = ease(f, start, 12);
  if (a <= 0.01) return null;
  return <div style={{ position: 'absolute', left: x - 8, top: y - 8, width: (n - 1) * pitch + 56 + 16, height: 72, borderRadius: 22, border: `5px solid ${color}`, opacity: a, zIndex: 0 }} />;
};

const Mini: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; color: string; children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ x, y, color, children, start, size = 52, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, border: `4px solid ${color}`, color, borderRadius: 18, padding: '4px 24px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start, 10), ...style }}>
      {children}
    </div>
  );
};

/** Maths row (HTML) that fades up. */
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; opacity?: number }> = ({ x, y, tex, start, size = 60, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Isometric n x n x n block, front-bottom corner at (x, y), unit length u. */
const IsoBlock: React.FC<{ x: number; y: number; u: number; n?: number; fill?: string; stroke?: string; sw?: number; opacity?: number }> = ({ x, y, u, n = 1, fill = '#fff', stroke = C.violet, sw = 5, opacity = 1 }) => {
  const k = 0.866 * u;
  const h = 0.5 * u;
  const P = (a: number, b: number, c: number) => `${x + (b - a) * k},${y - (a + b) * h - c * u}`; // a: right-back, b: left-back... (x grows right with b-a)
  const face = (pts: string, shade: number) => <polygon points={pts} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" style={{ filter: `brightness(${shade})` }} />;
  const lines: React.ReactNode[] = [];
  for (let i = 1; i < n; i++) {
    lines.push(<polyline key={`l${i}`} points={`${P(0, i, 0)} ${P(0, i, n)}`} stroke={stroke} strokeWidth={sw * 0.5} fill="none" />);
    lines.push(<polyline key={`r${i}`} points={`${P(i, 0, 0)} ${P(i, 0, n)}`} stroke={stroke} strokeWidth={sw * 0.5} fill="none" />);
    lines.push(<polyline key={`hl${i}`} points={`${P(0, 0, i)} ${P(0, n, i)}`} stroke={stroke} strokeWidth={sw * 0.5} fill="none" />);
    lines.push(<polyline key={`hr${i}`} points={`${P(0, 0, i)} ${P(n, 0, i)}`} stroke={stroke} strokeWidth={sw * 0.5} fill="none" />);
    lines.push(<polyline key={`t1${i}`} points={`${P(i, 0, n)} ${P(i, n, n)}`} stroke={stroke} strokeWidth={sw * 0.5} fill="none" />);
    lines.push(<polyline key={`t2${i}`} points={`${P(0, i, n)} ${P(n, i, n)}`} stroke={stroke} strokeWidth={sw * 0.5} fill="none" />);
  }
  return (
    <g opacity={opacity}>
      {face(`${P(0, 0, 0)} ${P(0, n, 0)} ${P(0, n, n)} ${P(0, 0, n)}`, 0.96)}
      {face(`${P(0, 0, 0)} ${P(n, 0, 0)} ${P(n, 0, n)} ${P(0, 0, n)}`, 0.9)}
      {face(`${P(0, 0, n)} ${P(0, n, n)} ${P(n, n, n)} ${P(n, 0, n)}`, 1)}
      {lines}
    </g>
  );
};

const SvgText: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; opacity?: number }> = ({ x, y, text, color = C.ink, size = 56, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="middle">
      {text}
    </text>
  );

const ChipRow: React.FC<{ x: number; y: number; start: (i: number) => number; lit?: (i: number) => number; size?: number }> = ({ x, y, start, lit, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 26 }}>
      {CHOICES.map((c, i) => {
        const l = lit ? ease(f, lit(i), 8) * (1 - ease(f, lit(i) + 28, 14)) : 0;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), background: l > 0.01 ? `rgba(12,194,129,${0.12 + 0.2 * l})` : C.card, border: `4px solid ${l > 0.5 ? C.primary : 'transparent'}`, borderRadius: 18, padding: '10px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'pre', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const PromptText: React.FC<{ m?: (i: number, t: number) => number; v?: boolean }> = ({ m, v }) => (
  <>
    How many positive <Mark on={m ? m(3, 0.35) : 1e9}>perfect cubes</Mark> <Mark on={m ? m(3, 0.6) : 1e9}>divide</Mark> <Mark on={m ? m(1, 0.7) : 1e9}>{v ? '16!' : '12!'}</Mark>?
  </>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const by = 800;
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', ...fadeUp(f, 0) }}>
        <Tex tex="12! = 479{,}001{,}600" size={100} />
      </div>
      <Stage>
        {[420, 960, 1500].map((cx, i) => {
          const s = ease(f, at(scene, 0, 0.45 + i * 0.12), 12);
          return (
            <g key={cx} opacity={s}>
              <IsoBlock x={cx} y={by} u={130} stroke={C.violet} />
              <SvgText x={cx} y={by - 330} text="?" color={C.red} size={110} />
            </g>
          );
        })}
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 120, width: 1720, background: C.card, borderRadius: 32, padding: '34px 48px', fontSize: 68, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', boxSizing: 'border-box', ...fadeUp(f, 6) }}>
        <PromptText m={m} />
      </div>
      <Eq x={160} y={400} size={72} start={at(scene, 2, 0.15)} tex="12! = 1 \times 2 \times 3 \times \cdots \times 12" />
      <ChipRow x={190} y={620} start={(i) => at(scene, 4, 0.05 + i * 0.12)} lit={(i) => at(scene, 4, 0.1 + i * 0.15)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = fadeTo(f, at(scene, 1, 0));
  const b = ease(f, at(scene, 1, 0.05), 12);
  return (
    <>
      <Stage>
        <g opacity={a}>
          <IsoBlock x={560} y={720} u={120} n={2} stroke={C.violet} opacity={ease(f, at(scene, 0, 0.25), 12)} />
        </g>
        <g opacity={b}>
          <IsoBlock x={560} y={720} u={120} n={1} stroke={C.violet} />
        </g>
      </Stage>
      <div style={{ opacity: a }}>
        <Eq x={1060} y={380} size={76} start={at(scene, 0, 0.6)} tex="2 \times 2 \times 2 = 8" />
      </div>
      <Eq x={1060} y={380} size={76} start={at(scene, 1, 0.1)} tex="1 \times 1 \times 1 = 1" />
      <Pill x={1060} y={520} color={C.primary} style={{ ...fadeUp(f, at(scene, 1, 0.35)), fontSize: 52 }}>✓ it counts</Pill>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 160, width: 1130, background: C.card, borderRadius: 28, padding: '30px 40px', fontSize: 48, fontWeight: 600, lineHeight: 1.35, boxSizing: 'border-box', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <PromptText v={variant} />
      </div>
      {variant ? (
        <Eq x={140} y={400} size={64} start={10} tex="16! = 1 \times 2 \times \cdots \times 16" />
      ) : (
        <ChipRow x={110} y={470} start={() => 8} size={48} />
      )}
      <Countdown scene={scene} seconds={5} x={1540} y={430} tick={TICK} />
    </>
  );
};

// ---- Solution 1 ----

/** Prime exponents of each card 1..12 and the row slot of each tile (2s rows 0-2, 3s rows 3-4, other primes row 5). */
const V2: Record<number, number> = { 2: 1, 4: 2, 6: 1, 8: 3, 10: 1, 12: 2 };
const V3: Record<number, number> = { 3: 1, 6: 1, 9: 2, 12: 1 };
const CX = (n: number) => 150 + (n - 1) * 140;
const RY = (r: number) => 290 + r * 60;

const Tally: React.FC<{ x: number; y: number; p: number; n: number; start: number }> = ({ x, y, p, n, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, fontSize: 52, fontWeight: 900, color: PC[p], ...fadeUp(f, start) }}>
      <div style={{ width: 56, height: 56, borderRadius: 16, background: PC[p], color: '#fff', fontSize: 36, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{p}</div>× {n}
    </div>
  );
};

const Primes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tiles: React.ReactNode[] = [];
  [2, 4, 6, 8, 10, 12].forEach((n, k) => {
    for (let j = 0; j < V2[n]; j++) tiles.push(<Tile key={`2-${n}-${j}`} p={2} x={CX(n) + 30} y={RY(j)} start={at(scene, 1, 0.04 + k * 0.14 + j * 0.03)} />);
  });
  [3, 6, 9, 12].forEach((n, k) => {
    for (let j = 0; j < V3[n]; j++) tiles.push(<Tile key={`3-${n}-${j}`} p={3} x={CX(n) + 30} y={RY(3 + j)} start={at(scene, 3, 0.2 + k * 0.17 + j * 0.03)} />);
  });
  [[5, 5, 0.1], [5, 10, 0.25], [7, 7, 0.6], [11, 11, 0.8]].forEach(([p, n, t]) => tiles.push(<Tile key={`o-${n}`} p={p} x={CX(n) + 30} y={RY(5)} start={at(scene, 4, t)} />));
  return (
    <>
      {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
        <div key={n} style={{ position: 'absolute', left: CX(n), top: 190, width: 116, height: 80, borderRadius: 20, background: C.card, border: `4px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 0, 0.1 + n * 0.05), 10) }}>
          {n}
        </div>
      ))}
      {tiles}
      <div style={{ opacity: fadeTo(f, at(scene, 3, 0)) }}>
        <Eq x={150} y={668} size={60} start={at(scene, 2, 0.05)} tex="1 + 2 + 1 + 3 + 1 + 2 = 10" />
      </div>
      <Tally x={150} y={772} p={2} n={10} start={at(scene, 2, 0.8)} />
      <Tally x={450} y={772} p={3} n={5} start={at(scene, 3, 0.9)} />
      <Tally x={750} y={772} p={5} n={2} start={at(scene, 4, 0.4)} />
      <Tally x={1050} y={772} p={7} n={1} start={at(scene, 4, 0.7)} />
      <Tally x={1350} y={772} p={11} n={1} start={at(scene, 4, 0.9)} />
    </>
  );
};

const TILE_PITCH = 66;
const RowTiles: React.FC<{ x: number; y: number; p: number; n: number; start: (i: number) => number; g?: number }> = ({ x, y, p, n, start, g = 0 }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <Tile key={i} p={p} x={x + i * TILE_PITCH} y={y} start={start(i)} g={g} />
    ))}
  </>
);

const CountScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rule = fadeTo(f, at(scene, 2, 0));
  const l6 = at(scene, 6, 0.1);
  const Chip: React.FC<{ x: number; y: number; t: string; start: number; bad?: boolean }> = ({ x, y, t, start, bad }) => (
    <Mini x={x} y={y} start={start} color={bad ? C.red : C.ink} style={bad ? { textDecoration: 'line-through' } : undefined}>
      {t}
    </Mini>
  );
  return (
    <>
      {/* L0: three equal groups; L1: a multiple of three times */}
      <div style={{ opacity: rule }}>
        {[0, 1, 2].map((g) => (
          <div key={g}>
            <div style={{ position: 'absolute', left: 190 + g * 320, top: 220, width: 240, height: 100, borderRadius: 24, border: `5px solid ${C.ink}`, background: C.card, ...fadeUp(f, at(scene, 0, 0.3 + g * 0.18)) }}>
              {[2, 2, 3].map((p, i) => (
                <Tile key={i} p={p} x={16 + i * 70} y={20} start={at(scene, 0, 0.3 + g * 0.18)} />
              ))}
            </div>
            {g < 2 && <div style={{ position: 'absolute', left: 190 + g * 320 + 256, top: 232, fontSize: 64, fontWeight: 900, ...fadeUp(f, at(scene, 0, 0.4 + g * 0.18)) }}>×</div>}
          </div>
        ))}
        <div style={{ position: 'absolute', left: 190, top: 350, fontSize: 52, fontWeight: 800, color: C.muted, ...fadeUp(f, at(scene, 0, 0.7)) }}>three equal groups</div>
        <div style={{ position: 'absolute', left: 190, top: 470, ...fadeUp(f, at(scene, 1, 0.3)) }}>
          <Tex tex="0,\ 3,\ 6,\ 9,\ \dots" size={72} color={C.violet} />
        </div>
      </div>
      {/* L2: the 2s */}
      <RowTiles x={150} y={220} p={2} n={10} start={(i) => at(scene, 2, 0.02 + i * 0.015)} />
      {[0, 1, 2].map((g) => (
        <Band key={g} x={150 + g * 3 * TILE_PITCH} y={220} n={3} pitch={TILE_PITCH} start={at(scene, 2, 0.45 + g * 0.1)} color={C.primary} />
      ))}
      {[0, 3, 6, 9].map((v, i) => (
        <Chip key={v} x={900 + i * 100} y={216} t={String(v)} start={at(scene, 2, 0.6 + i * 0.07)} />
      ))}
      <Mini x={1330} y={214} start={at(scene, 2, 0.8)} color={C.primary} size={50}>4 choices</Mini>
      {/* L3: the 3s */}
      <RowTiles x={150} y={340} p={3} n={5} start={(i) => at(scene, 3, 0.02 + i * 0.02)} />
      <Band x={150} y={340} n={3} pitch={TILE_PITCH} start={at(scene, 3, 0.45)} color={C.violet} />
      <Chip x={900} y={336} t="0" start={at(scene, 3, 0.55)} />
      <Chip x={1000} y={336} t="3" start={at(scene, 3, 0.62)} />
      <Chip x={1100} y={336} t="6" start={at(scene, 3, 0.7)} bad />
      <Mini x={1330} y={334} start={at(scene, 3, 0.85)} color={C.violet} size={50}>2 choices</Mini>
      {/* L4: 5, 5, 7, 11 */}
      {[5, 5, 7, 11].map((p, i) => (
        <Tile key={i} p={p} x={150 + i * TILE_PITCH} y={460} start={at(scene, 4, 0.05 + i * 0.1)} g={p === 5 ? ease(f, at(scene, 4, 0.6), 12) : 0} />
      ))}
      <Mini x={900} y={456} start={at(scene, 4, 0.7)} color={C.muted} size={50}>none of these</Mini>
      {/* L5-L7: multiply */}
      <Eq x={150} y={590} size={92} start={at(scene, 5, 0.2)} tex={f >= l6 ? '4 \\times 2 = \\textcolor{#21c45d}{8}' : '4 \\times 2 ='} />
      <Answer x={1000} y={680} value="8" chime={CHIME} start={at(scene, 6, 0.85)} />
      <Confetti x={1000} y={680} start={at(scene, 6, 0.85)} seed={5} />
      <Pill x={1200} y={640} color={C.primary} style={{ ...fadeUp(f, at(scene, 7, 0.2)), fontSize: 56 }}>✓ Choice C</Pill>
    </>
  );
};

// ---- Solution 2 ----

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R = (y: number, p: number, tex: string, ok: boolean, start: number, lead?: string) => (
    <>
      <Tile p={p} x={150} y={y + 15} start={start} s={52} />
      <div style={{ position: 'absolute', left: 230, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 20, ...fadeUp(f, start) }}>
        {lead && <span style={{ fontSize: 44, fontWeight: 800, color: C.muted, width: 150 }}>{lead}</span>}
        <Tex tex={tex} size={50} color={ok ? C.ink : C.red} />
        <span style={{ fontSize: 60, fontWeight: 900, color: ok ? C.primary : C.red }}>{ok ? '✓' : '✗'}</span>
      </div>
    </>
  );
  const roots = [1, 2, 3, 4, 6, 8, 12, 24];
  return (
    <>
      <Eq x={150} y={130} size={64} start={at(scene, 0, 0.35)} tex="\text{cube} = \text{root} \times \text{root} \times \text{root}" />
      {R(250, 2, '3 \\times 3 = 9 \\le 10', true, at(scene, 1, 0.25), 'three')}
      {R(314, 2, '4 \\times 3 = 12 > 10', false, at(scene, 1, 0.7), 'four')}
      {R(396, 3, '1 \\times 3 = 3 \\le 5', true, at(scene, 2, 0.15), 'one')}
      {R(460, 3, '2 \\times 3 = 6 > 5', false, at(scene, 2, 0.6), 'two')}
      {R(542, 5, '1 \\times 3 = 3 > 2', false, at(scene, 3, 0.2), 'one')}
      {R(606, 7, '1 \\times 3 = 3 > 1', false, at(scene, 3, 0.55), 'one')}
      {R(670, 11, '1 \\times 3 = 3 > 1', false, at(scene, 3, 0.7), 'one')}
      <Eq x={1030} y={250} size={60} start={at(scene, 4, 0.2)} tex="2 \times 2 \times 2 \times 3 = 24" />
      {roots.map((r, i) => (
        <Mini key={r} x={1030 + (i % 4) * 190} y={380 + Math.floor(i / 4) * 100} start={at(scene, 5, 0.1 + i * 0.07)} color={C.violet} size={56}>
          {r}
        </Mini>
      ))}
      <Pill x={1030} y={610} color={C.primary} style={{ ...fadeUp(f, at(scene, 5, 0.75)), fontSize: 46, borderRadius: 28 }}>8 roots → 8 cubes</Pill>
      <div style={{ position: 'absolute', left: 1030, top: 735, width: 800, background: C.violet, color: '#fff', borderRadius: 32, padding: '12px 30px', fontSize: 42, fontWeight: 900, lineHeight: 1.25, boxSizing: 'border-box', ...fadeUp(f, at(scene, 6, 0.55)) }}>
        Small biggest root? List the roots.
      </div>
    </>
  );
};

// ---- Common traps ----

type Trap = { l: string; v: string; l1: number; l2: number; t1: string; t2: string; x1: string; x2: string };
const TRAPS: Trap[] = [
  { l: 'A', v: '4', l1: 0, l2: 0, t1: 'only the 2s', t2: '27 is missed', x1: '4 \\times 1 = 4', x2: '27 = 3 \\times 3 \\times 3' },
  { l: 'E', v: '12', l1: 1, l2: 1, t1: 'six 3s allowed?', t2: 'only five 3s', x1: '4 \\times 3 = 12', x2: '6 > 5' },
  { l: 'B', v: '6', l1: 2, l2: 3, t1: 'only six 2s', t2: '8 has three 2s', x1: '3 \\times 2 = 6', x2: '8 = 2 \\times 2 \\times 2' },
  { l: 'D', v: '9', l1: 4, l2: 4, t1: 'adds 125', t2: 'needs three 5s', x1: '5 \\times 5 \\times 5', x2: '\\text{we have two}' },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={960} y={100} w={1600} size={52} weight={900} align="center" style={fadeUp(f, at(scene, 0, 0.05))}>
        Each wrong answer has a story
      </Text>
      {TRAPS.map((c, i) => {
        const s1 = at(scene, c.l1, 0.15);
        const s2 = at(scene, c.l2, c.l1 === c.l2 ? 0.55 : 0.2);
        return (
          <div key={c.v} style={{ position: 'absolute', left: 100 + i * 440, top: 200, width: 400, height: 600, background: C.card, border: `6px solid ${f >= s1 ? C.red : 'transparent'}`, borderRadius: 30, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', boxSizing: 'border-box', textAlign: 'center', ...fadeUp(f, s1 - 8) }}>
            <div style={{ fontSize: 92, fontWeight: 900, color: C.red, marginTop: 12 }}>
              <span style={{ fontSize: 56, color: C.muted, marginRight: 16 }}>{c.l}</span>
              {c.v}
            </div>
            <div style={{ position: 'absolute', top: -26, right: -26, width: 64, height: 64, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s1, 8) }}>✗</div>
            <div style={{ fontSize: 42, fontWeight: 800, color: C.muted, padding: '0 14px', ...fadeUp(f, s1) }}>{c.t1}</div>
            <div style={{ marginTop: 20, display: 'flex', justifyContent: 'center', ...fadeUp(f, s1 + 10) }}>
              <Tex tex={c.x1} size={48} color={C.red} />
            </div>
            <div style={{ marginTop: 30, fontSize: 42, fontWeight: 800, color: C.ink, padding: '0 14px', ...fadeUp(f, s2) }}>{c.t2}</div>
            <div style={{ marginTop: 20, display: 'flex', justifyContent: 'center', ...fadeUp(f, s2 + 10) }}>
              <Tex tex={c.x2} size={48} color={C.ink} />
            </div>
            {c.v === '6' && (
              <div style={{ marginTop: 14, display: 'flex', justifyContent: 'center', gap: 12, ...fadeUp(f, s2 + 14) }}>
                {[0, 1, 2].map((k) => (
                  <div key={k} style={{ width: 56, height: 56, borderRadius: 16, background: C.primary, color: '#fff', fontSize: 36, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>2</div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};

// ---- Variant ----

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={160} y={160} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.15)), fontSize: 48 }}>Your turn!</Pill>
      <Eq x={160} y={300} size={84} start={at(scene, 0, 0.35)} tex="16! = 1 \times 2 \times \cdots \times 16" />
      <div style={{ position: 'absolute', left: 160, top: 480, background: C.card, borderRadius: 28, padding: '22px 44px', fontSize: 62, fontWeight: 800, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 0, 0.7)) }}>
        How many perfect cubes divide <span style={{ color: C.red }}>16!</span>?
      </div>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = 54;
  const x0 = 150;
  const l6 = at(scene, 6, 0.1);
  const bandOf = (i: number) => (i < 10 ? C.ink : i < 11 ? C.amber : C.red);
  const chips = (y: number, vals: number[], l: number, label: string, col: string) => (
    <>
      {vals.map((v, i) => (
        <Mini key={v} x={[1000, 1080, 1160, 1240, 1320, 1432][i]} y={y - 4} start={at(scene, l, 0.05 + i * 0.07)} color={C.ink} style={{ padding: '4px 16px' }}>
          {v}
        </Mini>
      ))}
      <Mini x={1560} y={y - 4} start={at(scene, l, 0.5)} color={col} size={44}>
        {label}
      </Mini>
    </>
  );
  return (
    <>
      {/* 2s: 10 + 1 + 4 */}
      {Array.from({ length: 15 }, (_, i) => (
        <Tile key={`a${i}`} s={48} p={2} x={x0 + i * P} y={200} start={at(scene, 0, 0.1 + i * 0.045)} g={0} />
      ))}
      <div style={{ opacity: fadeTo(f, at(scene, 2, 0)) }}>
        <Eq x={x0} y={690} size={64} start={at(scene, 0, 0.5)} tex="10 + 1 + 4 = 15" />
      </div>
      {/* 3s and 5s */}
      {Array.from({ length: 6 }, (_, i) => (
        <Tile key={`b${i}`} s={48} p={3} x={x0 + i * P} y={320} start={at(scene, 1, 0.05 + i * 0.05)} />
      ))}
      {Array.from({ length: 3 }, (_, i) => (
        <Tile key={`c${i}`} s={48} p={5} x={x0 + i * P} y={440} start={at(scene, 1, 0.55 + i * 0.07)} />
      ))}
      {/* choices */}
      {chips(204, [0, 3, 6, 9, 12, 15].slice(0, 6), 2, '6 choices', C.primary)}
      {chips(324, [0, 3, 6].slice(0, 3), 3, '3 choices', C.violet)}
      <Mini x={1000} y={436} start={at(scene, 3, 0.55)} color={C.amber} size={44}>0 or 3: 2 choices</Mini>
      {/* L4: 7, 7, 11, 13 */}
      {[7, 7, 11, 13].map((p, i) => (
        <Tile key={`d${i}`} s={48} p={p} x={x0 + i * P} y={560} start={at(scene, 4, 0.08 + i * 0.12)} />
      ))}
      <Mini x={1000} y={556} start={at(scene, 4, 0.7)} color={C.muted} size={44}>none of these</Mini>
      {void bandOf}
      <Eq x={x0} y={690} size={84} start={at(scene, 5, 0.2)} tex={f >= l6 ? '6 \\times 3 \\times 2 = \\textcolor{#21c45d}{36}' : '6 \\times 3 \\times 2 ='} />
      <Answer x={1640} y={730} value="36" chime={CHIME} start={at(scene, 6, 0.85)} />
      <Confetti x={1640} y={730} start={at(scene, 6, 0.85)} seed={9} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, at(scene, 2, 0.1));
  const glow = ease(f, at(scene, 1, 0.5), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 130, width: 1600, height: 680, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * cardOut }}>
        <div style={{ position: 'absolute', left: 70, top: 40, fontSize: 44, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 110, display: 'flex', gap: 20, ...fadeUp(f, at(scene, 0, 0.1)) }}>
          {[0, 1].map((g) => (
            <div key={g} style={{ display: 'flex', gap: 10, border: `5px solid ${C.ink}`, borderRadius: 22, padding: '10px 12px', background: 'rgba(255,255,255,0.5)' }}>
              {[2, 2, 2].map((p, i) => (
                <div key={i} style={{ width: 56, height: 56, borderRadius: 16, background: PC[p], color: '#fff', fontSize: 36, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{p}</div>
              ))}
            </div>
          ))}
        </div>
        <div style={{ position: 'absolute', left: 70, top: 240, width: 1460, fontSize: 58, fontWeight: 900, lineHeight: 1.25, ...fadeUp(f, at(scene, 0, 0.4)) }}>
          Count each prime. <span style={{ color: C.primary }}>Use it in groups of three.</span>
        </div>
        <div style={{ position: 'absolute', left: 70, top: 420, display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, at(scene, 1, 0.15)) }}>
          <div style={{ fontSize: 56, fontWeight: 900, background: glow > 0.01 ? `rgba(12,194,129,${0.14 + 0.25 * glow})` : C.card, border: `5px solid ${glow > 0.5 ? C.primary : C.line}`, borderRadius: 20, padding: '4px 30px' }}>0</div>
          <div style={{ fontSize: 52, fontWeight: 900 }}>
            choices <span style={{ color: C.violet }}>×</span> choices <span style={{ color: C.violet }}>×</span> choices
          </div>
        </div>
        <div style={{ position: 'absolute', left: 70, top: 560, fontSize: 46, fontWeight: 800, color: C.muted, ...fadeUp(f, at(scene, 1, 0.55)) }}>Don't forget zero, then multiply.</div>
      </div>
      <SignOff start={at(scene, 2, 0.5)} text="Keep on counting!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.6)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-primes': Primes,
  'sol1-count': CountScene,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-24-cubes-in-12-factorial-thumb`, render.sh -> poster.jpg): a big 12! with empty outlined blocks and "?". No count, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which Blocks', <span style={{ color: C.red }}>Fit?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <text x={340} y={170} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={240} textAnchor="middle" dominantBaseline="middle">12!</text>
      <IsoBlock x={190} y={560} u={92} stroke={C.violet} sw={7} />
      <IsoBlock x={490} y={560} u={92} stroke={C.violet} sw={7} />
      <SvgText x={190} y={330} text="?" color={C.red} size={90} />
      <SvgText x={490} y={330} text="?" color={C.red} size={90} />
    </svg>
  </ThumbFrame>
);
