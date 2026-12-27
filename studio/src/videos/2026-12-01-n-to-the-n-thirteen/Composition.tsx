import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-n-to-the-n-thirteen';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const TEAL = '#0ea5b7';
const GREY = '#9aa1b0';
const RED = C.red;

// ---------- the maths (same as verify.py) ----------
const powMod = (a: number, m: number, p: number) => {
  let v = 1;
  for (let i = 0; i < m; i++) v = (v * a) % p;
  return v;
};
const T13 = range(12).map((i) => range(12).map((j) => powMod(i + 1, j + 1, 13))); // [a-1][m-1]
const T7 = range(6).map((i) => range(6).map((j) => powMod(i + 1, j + 1, 7)));
const GROUP: Record<number, string> = { 12: C.primary, 5: C.amber, 8: C.amber, 4: C.violet, 10: C.violet, 2: TEAL, 6: TEAL, 7: TEAL, 11: TEAL, 1: GREY, 3: GREY, 9: GREY };
const POW2 = range(12).map((k) => powMod(2, k, 13)); // 1,2,4,8,3,6,12,11,9,5,10,7

// ---------- small helpers ----------
const Card: React.FC<{ x: number; y: number; w: number; h?: number; border?: string; bg?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, border = C.line, bg = C.card, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 28, border: `5px solid ${border}`, boxShadow: '0 8px 28px rgba(30,40,80,0.08)', ...style }}>{children}</div>
);

const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; style?: React.CSSProperties; center?: number }> = ({ x, y, tex, size = 56, color = C.ink, style, center }) => (
  <div style={{ position: 'absolute', left: center === undefined ? x : x - center / 2, width: center, top: y, whiteSpace: 'nowrap', textAlign: center === undefined ? 'left' : 'center', ...style }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);

const Lab: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w = 800, size = 48, color = C.ink, weight = 800, align = 'left', style, children }) => (
  <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, ...style }}>{children}</div>
);

const Pill: React.FC<{ x: number; y: number; color: string; w?: number; size?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, color, w, size = 48, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', textAlign: 'center', lineHeight: 1.2, ...style }}>{children}</div>
);

const bump = (f: number, a: number, len = 18) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / len)));
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const PX = 880; // right panel x

// ---------- the 12 x 12 remainder table (SVG) ----------
type Mark = { kind: 'row' | 'col' | 'cell'; r?: number; c?: number; at: number; to?: number; color: string };
type TProps = {
  f: number;
  vals?: number[][];
  x0?: number;
  y0?: number;
  cs?: number;
  fs?: number;
  vis?: (r: number, c: number) => number; // frame the cell value appears (default: visible)
  lit?: (r: number, c: number) => number; // frame the cell turns green (default: never)
  rowOn?: (r: number) => number; // frame the row chip takes its group colour (default: never)
  dim?: (r: number) => number; // 0..1
  marks?: Mark[];
  target?: number; // the remainder that gets counted (12, or 6 for mod 7)
  colHead?: (c: number) => string;
  label?: boolean;
};
const BigTable: React.FC<TProps> = ({ f, vals = T13, x0 = 120, y0 = 175, cs = 56, fs = 38, vis = () => -9999, lit = () => 1e9, rowOn = () => 1e9, dim = () => 0, marks = [], colHead = (c) => String(c), label = true }) => {
  const n = vals.length;
  const cx = (c: number) => x0 + (c - 1) * cs;
  const cy = (r: number) => y0 + (r - 1) * cs;
  return (
    <g fontFamily={NUNITO}>
      {label && (
        <>
          <text x={x0 + n * cs} y={y0 - 62} fontSize={30} fontWeight={800} fill={C.muted} textAnchor="end" dominantBaseline="central">n mod 12</text>
          <text x={x0 - 80} y={y0 + (n * cs) / 2} fontSize={32} fontWeight={800} fill={C.muted} textAnchor="middle" dominantBaseline="central" transform={`rotate(-90 ${x0 - 80} ${y0 + (n * cs) / 2})`}>base a (n mod 13)</text>
        </>
      )}
      {range(n).map((j) => (
        <text key={j} x={cx(j + 1) + cs / 2} y={y0 - 26} fontSize={n > 8 ? 38 : 38} fontWeight={800} fill={C.muted} textAnchor="middle" dominantBaseline="central">{colHead(j + 1)}</text>
      ))}
      {marks.map((m, i) => {
        const o = win(f, m.at, m.to);
        if (o <= 0) return null;
        if (m.kind === 'row') return <rect key={i} x={x0 - 54} y={cy(m.r!) - 2} width={n * cs + 58} height={cs + 4} rx={12} fill={m.color} fillOpacity={0.14 * o} stroke={m.color} strokeWidth={5} strokeOpacity={o} />;
        if (m.kind === 'col') return <rect key={i} x={cx(m.c!) - 2} y={y0 - 4} width={cs + 4} height={n * cs + 8} rx={12} fill={m.color} fillOpacity={0.14 * o} stroke={m.color} strokeWidth={5} strokeOpacity={o} />;
        return null;
      })}
      {range(n).map((i) => {
        const r = i + 1;
        const op = 1 - 0.72 * dim(r);
        const g = GROUP[r] ?? GREY;
        const chip = f >= rowOn(r) ? g : C.muted;
        return (
          <g key={r} opacity={op}>
            <rect x={x0 - 52} y={cy(r) + 3} width={48} height={cs - 6} rx={10} fill={chip} />
            <text x={x0 - 28} y={cy(r) + cs / 2 + 1} fontSize={n > 8 ? 38 : 36} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{r}</text>
            {range(n).map((j) => {
              const c = j + 1;
              const v = vals[i][j];
              const t0 = vis(r, c);
              const show = t0 < -1000 ? 1 : ease(f, t0, 6);
              const s = t0 < -1000 ? 1 : pop(f, t0, 30);
              const l = f >= lit(r, c);
              const px = cx(c) + cs / 2;
              const py = cy(r) + cs / 2;
              return (
                <g key={c}>
                  <rect x={cx(c) + 2} y={cy(r) + 2} width={cs - 4} height={cs - 4} rx={8} fill={C.card} stroke={C.line} strokeWidth={2} />
                  {show > 0 && (
                    <g transform={`translate(${px} ${py}) scale(${(0.55 + 0.45 * Math.min(s, 1.15)) * (l ? 1.04 : 1)})`} opacity={show}>
                      {l && <rect x={-cs / 2 + 2} y={-cs / 2 + 2} width={cs - 4} height={cs - 4} rx={8} fill={C.green} stroke={g} strokeWidth={4} />}
                      <text x={0} y={2} fontSize={fs} fontWeight={800} fill={l ? '#fff' : C.ink} textAnchor="middle" dominantBaseline="central">{v}</text>
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}
      {marks.map((m, i) => {
        const o = win(f, m.at, m.to);
        if (o <= 0 || m.kind !== 'cell') return null;
        return <rect key={i} x={cx(m.c!) - 3} y={cy(m.r!) - 3} width={cs + 6} height={cs + 6} rx={12} fill="none" stroke={m.color} strokeWidth={7} opacity={o} />;
      })}
    </g>
  );
};

/** Content for line i of a scene fades in at its start and out when line i+1 begins. */
const Swap: React.FC<{ scene: Scene; items: React.ReactNode[]; keepLast?: boolean }> = ({ scene, items, keepLast = true }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((n, i) => {
        if (n === null || n === undefined) return null;
        const s = at(scene, i, 0.03);
        const out = i < items.length - 1 || !keepLast ? 1 - ease(f, at(scene, i + 1, 0) - 6, 6) : 1;
        return <div key={i} style={{ ...fadeUp(f, s), opacity: ease(f, s, 14) * out }}>{n}</div>;
      })}
    </>
  );
};

// ---------- question card ----------
const QuestionCard: React.FC<{ x: number; y: number; w: number; o?: number }> = ({ x, y, w, o = 1 }) => (
  <Card x={x} y={y} w={w} border={C.primary} style={{ padding: '26px 36px', opacity: o }}>
    <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.55, color: C.ink }}>
      For how many integers <Tex tex="n" size={50} /> with <Tex tex="1 \le n \le 156" size={50} /> is <Tex tex="n^n + 1" size={52} /> divisible by 13?
    </div>
  </Card>
);
const CHOICES = ['9', '12', '16', '20', '40'];
const ChoiceRow: React.FC<{ x: number; y: number; o?: number; active?: (i: number) => number }> = ({ x, y, o = 1, active = () => 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: o }}>
    {CHOICES.map((c, i) => {
      const a = active(i);
      return (
        <div key={i} style={{ background: a > 0.05 ? C.violetSoft : C.card, border: `4px solid ${a > 0.05 ? C.violet : 'transparent'}`, borderRadius: 18, padding: '10px 24px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.14 * a})` }}>
          <span style={{ color: C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      );
    })}
  </div>
);
const VariantCard: React.FC<{ o?: number; x?: number; y?: number; w?: number }> = ({ o = 1, x = 110, y = 190, w = 1700 }) => (
  <Card x={x} y={y} w={w} border={C.violet} style={{ padding: '26px 36px', opacity: o }}>
    <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.55 }}>
      For <Tex tex="1 \le n \le 42" size={50} />, how many <Tex tex="n" size={50} /> make <Tex tex="n^n + 1" size={52} /> divisible by 7?
    </div>
  </Card>
);

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g1 = at(scene, 0, 0.7);
  return (
    <>
      <Tx x={960} y={140} tex="n^n + 1" size={180} center={1200} style={fadeUp(f, 2)} />
      <Tx x={960} y={360} tex="n = 1, 2, 3, \dots, 156" size={80} center={1500} style={fadeUp(f, at(scene, 0, 0.25))} />
      <Tx x={960} y={470} tex="\div\, 13\ ?" size={100} center={900} color={C.violet} style={fadeUp(f, at(scene, 0, 0.45))} />
      <div style={fadeUp(f, g1)}>
        <Pill x={230} y={750} color={C.violet} size={56} w={640}>12?</Pill>
        <Pill x={1050} y={750} color={C.amber} size={56} w={640}>not 12?</Pill>
        <Lab x={960} y={665} w={600} size={52} color={C.red} weight={900} align="center">Guess!</Lab>
      </div>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const offs = [0.1, 0.28, 0.48, 0.66, 0.82];
  return (
    <>
      <Lab x={960} y={130} w={1700} size={46} color={C.muted} align="center" style={fadeUp(f, 4)}>AMC 10-style question</Lab>
      <QuestionCard x={110} y={210} w={1700} o={ease(f, at(scene, 0, 0), 16)} />
      <ChoiceRow x={150} y={430} o={ease(f, at(scene, 1, 0), 10)} active={(i) => bump(f, at(scene, 1, offs[i]), 30)} />
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tx x={960} y={170} tex="n^n \div 13 \;\to\; \text{remainder } 12" size={84} center={1700} style={fadeUp(f, at(scene, 0, 0.1))} />
      <div style={fadeUp(f, at(scene, 1, 0.1))}>
        <Tx x={960} y={330} tex="12 + 1 = 13" size={100} center={900} color={C.green} />
        <Lab x={960} y={470} w={900} size={52} color={C.primary} weight={900} align="center">✓ a multiple of 13</Lab>
      </div>
      <div style={fadeUp(f, at(scene, 2, 0.05))}>
        <div style={{ filter: 'blur(1.5px)' }}>
          <Tx x={960} y={590} tex="1^1,\ 2^2,\ 3^3,\ \dots,\ 156^{156}" size={74} center={1700} />
        </div>
        <Pill x={330} y={720} color={RED} size={50}>too many to check!</Pill>
        <Pill x={1010} y={720} color={C.primary} size={50} style={{ opacity: ease(f, at(scene, 2, 0.6), 12) }}>find a pattern</Pill>
      </div>
    </>
  );
};

// ============================================================ pause cards
const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? <VariantCard x={80} y={170} w={1000} o={ease(f, 4, 12)} /> : <QuestionCard x={80} y={150} w={1000} o={ease(f, 4, 12)} />}
      {!variant && <ChoiceRow x={80} y={470} o={ease(f, 10, 10)} />}
      <Countdown scene={scene} seconds={5} x={1500} y={520} tick={TICK} />
    </>
  );
};

// ============================================================ sol1-base
const SolBase: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Lab x={110} y={135} w={1500} size={54} color={C.primary} weight={900} style={fadeUp(f, 4)}>Strategy 1: keep only remainders</Lab>
      <div style={fadeUp(f, at(scene, 1, 0.05))}>
        <Tx x={110} y={240} tex="18 = 13 + 5" size={84} />
        <Tx x={110} y={370} tex="18^n \text{ acts like } 5^n" size={74} />
        <Pill x={110} y={500} color={C.violet} size={48} style={{ opacity: ease(f, at(scene, 1, 0.55), 12) }}>base: only its remainder by 13 matters</Pill>
      </div>
      <div style={fadeUp(f, at(scene, 2, 0.05))}>
        <Tx x={110} y={640} tex="n = 13,\ 26,\ 39,\ \dots,\ 156" size={70} />
        <Tx x={110} y={730} tex="\to\ n^n + 1 \text{ leaves } 1" size={64} color={RED} style={{ opacity: ease(f, at(scene, 2, 0.5), 12) }} />
        <Stage>
          <g opacity={ease(f, at(scene, 2, 0.55), 12)}>
            <circle cx={1180} cy={690} r={46} fill={RED} />
            <path d="M1160 670 L1200 710 M1200 670 L1160 710" stroke="#fff" strokeWidth={9} strokeLinecap="round" />
          </g>
        </Stage>
        <Lab x={1260} y={660} w={500} size={48} color={C.muted} style={{ opacity: ease(f, at(scene, 2, 0.35), 12) }}>12 numbers</Lab>
      </div>
    </>
  );
};

// ============================================================ sol1-cycle
const SolCycle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = [0.04, 0.15, 0.26, 0.5, 0.6, 0.7, 0.8, 0.9];
  const t2 = [0.08, 0.3, 0.5, 0.72];
  const r2 = (c: number) => (c <= 8 ? at(scene, 1, t1[c - 1]) : at(scene, 2, t2[c - 9]));
  const rowStart = at(scene, 3, 0.05);
  const rowStep = (at(scene, 3, 0.9) - rowStart) / 11;
  const others = [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const vis = (r: number, c: number) => (r === 2 ? r2(c) : rowStart + others.indexOf(r) * rowStep + c * 0.4);
  return (
    <>
      <Stage>
        <BigTable f={f} vis={vis} rowOn={(r) => (r === 2 ? 4 : 1e9)} marks={[{ kind: 'row', r: 2, at: 4, to: at(scene, 3, 0), color: TEAL }, { kind: 'col', c: 12, at: at(scene, 4, 0.15), color: C.primary }]} />
      </Stage>
      <Swap
        scene={scene}
        items={[
          <>
            <Tx x={PX} y={200} tex="2^1, 2^2, 2^3, \dots" size={84} />
            <Lab x={PX} y={340} w={950} size={52} color={C.muted}>keep only the remainders by 13</Lab>
          </>,
          <>
            <Tx x={PX} y={200} tex="2^1, 2^2, 2^3, \dots" size={84} />
            <Tx x={PX} y={340} tex="2^4 = 16 = 13 + 3" size={72} color={TEAL} style={{ opacity: ease(f, at(scene, 1, 0.4), 10) }} />
          </>,
          <>
            <Tx x={PX} y={200} tex="2, 4, 8, 3, 6, 12, 11, 9," size={72} />
            <Tx x={PX} y={310} tex="5, 10, 7, 1" size={72} style={{ opacity: ease(f, at(scene, 2, 0.05), 10) }} />
            <Pill x={PX} y={460} color={TEAL} size={52} style={{ opacity: ease(f, at(scene, 2, 0.75), 12) }}>12 steps, then back to 1</Pill>
          </>,
          <>
            <Lab x={PX} y={200} w={950} size={56} color={C.primary} weight={900}>every base a = 1 to 12</Lab>
            <Lab x={PX} y={290} w={950} size={56} weight={900}>powers m = 1 to 12</Lab>
          </>,
          <>
            <Tx x={PX} y={200} tex="\text{last column: all } 1" size={80} color={C.primary} />
            <Lab x={PX} y={330} w={950} size={52} color={C.muted}>so every row repeats every 12 steps</Lab>
          </>,
          <>
            <Pill x={PX} y={200} color={C.primary} size={56}>the power only matters mod 12</Pill>
            <Tx x={PX} y={340} tex="m \to m \bmod 12" size={80} />
          </>,
        ]}
      />
    </>
  );
};

// ============================================================ sol1-cells
const SolCells: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = at(scene, 1, 0.05);
  return (
    <>
      <Stage>
        <BigTable
          f={f}
          colHead={(c) => String(c)}
          marks={[
            { kind: 'row', r: 5, at: at(scene, 1, 0.3), color: C.violet },
            { kind: 'col', c: 6, at: at(scene, 1, 0.5), color: C.violet },
            { kind: 'cell', r: 5, c: 6, at: at(scene, 1, 0.65), color: C.green },
          ]}
        />
      </Stage>
      <Swap
        scene={scene}
        items={[
          <>
            <Tx x={PX} y={190} tex="n \to (\text{row},\ \text{column})" size={72} />
            <Tx x={PX} y={310} tex="\text{row} = n \bmod 13" size={68} color={C.violet} />
            <Tx x={PX} y={410} tex="\text{column} = n \bmod 12" size={68} color={C.violet} />
            <Lab x={PX} y={520} w={950} size={44} color={C.muted}>(column 12 stands for remainder 0)</Lab>
          </>,
          <>
            <Tx x={PX} y={190} tex="n = 18" size={80} />
            <Tx x={PX} y={300} tex="18 = 13 + 5 \to \text{row } 5" size={68} />
            <Tx x={PX} y={400} tex="18 = 12 + 6 \to \text{column } 6" size={68} />
            <Tx x={PX} y={520} tex="\text{cell} = 12" size={80} color={C.green} style={{ opacity: ease(f, at(scene, 1, 0.7), 10) }} />
            <Pill x={PX} y={650} color={C.green} size={52} style={{ opacity: ease(f, at(scene, 1, 0.82), 10) }}>✓ 18 works!</Pill>
          </>,
          <>
            <Tx x={PX} y={200} tex="x,\ y \text{ in one cell}" size={72} />
            <Tx x={PX} y={320} tex="x - y \text{ is a multiple of } 12" size={64} />
            <Tx x={PX} y={430} tex="x - y \text{ is a multiple of } 13" size={64} />
          </>,
          <>
            <Tx x={PX} y={200} tex="x - y \text{ is a multiple of } 156" size={64} />
            <Tx x={PX} y={330} tex="x - y < 156" size={80} color={RED} />
            <Pill x={PX} y={470} color={RED} size={52}>too big a gap!</Pill>
          </>,
          <>
            <Tx x={PX} y={200} tex="156 - 12 = 144 \text{ numbers}" size={68} />
            <Tx x={PX} y={320} tex="12 \times 12 = 144 \text{ cells}" size={68} />
            <Pill x={PX} y={460} color={C.violet} size={52}>one number per cell</Pill>
          </>,
          <>
            <Pill x={PX} y={260} color={C.green} size={64}>count the 12s!</Pill>
          </>,
        ]}
      />
    </>
  );
};

// ============================================================ sol1-rows
const GROUP_LINES: { rows: number[]; line: number; label: string; tex: string; color: string; cols: number[] }[] = [
  { rows: [12], line: 1, label: 'cycle 2', tex: '\\text{row } 12:\\ 6', color: C.primary, cols: [1, 3, 5, 7, 9, 11] },
  { rows: [5, 8], line: 2, label: 'cycle 4', tex: '\\text{rows } 5, 8:\\ 3 + 3', color: C.amber, cols: [2, 6, 10] },
  { rows: [4, 10], line: 3, label: 'cycle 6', tex: '\\text{rows } 4, 10:\\ 2 + 2', color: C.violet, cols: [3, 9] },
  { rows: [2, 6, 7, 11], line: 4, label: 'cycle 12', tex: '\\text{rows } 2, 6, 7, 11:\\ 1 + 1 + 1 + 1', color: TEAL, cols: [6] },
  { rows: [1, 3, 9], line: 5, label: 'odd cycles', tex: '\\text{rows } 1, 3, 9:\\ 0', color: GREY, cols: [] },
];
const litFrame = (scene: Scene, r: number, c: number): number => {
  const g = GROUP_LINES.find((x) => x.rows.includes(r) && x.cols.includes(c));
  if (!g) return 1e9;
  const k = g.rows.indexOf(r) * g.cols.length + g.cols.indexOf(c);
  const n = g.rows.length * g.cols.length;
  return at(scene, g.line, 0.18 + (0.55 * k) / Math.max(1, n));
};
const SolRows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowOn = (r: number) => {
    const g = GROUP_LINES.find((x) => x.rows.includes(r))!;
    return at(scene, g.line, 0.05);
  };
  const marks: Mark[] = [{ kind: 'row', r: 5, at: at(scene, 0, 0.1), to: at(scene, 1, 0), color: C.amber }];
  return (
    <>
      <Stage>
        <BigTable f={f} lit={(r, c) => litFrame(scene, r, c)} rowOn={rowOn} marks={marks} />
      </Stage>
      <div style={{ opacity: 1 - ease(f, at(scene, 1, 0) - 6, 6) }}>
        <Tx x={PX} y={180} tex="12 \times 12 = 144 = 11 \cdot 13 + 1" size={62} style={fadeUp(f, at(scene, 0, 0.05))} />
        <Tx x={PX} y={290} tex="\to \text{ remainder } 1" size={62} style={fadeUp(f, at(scene, 0, 0.3))} />
        <Tx x={PX} y={420} tex="\text{row } 5:\ 5,\ 12,\ 8,\ 1" size={70} color={C.amber} style={fadeUp(f, at(scene, 0, 0.55))} />
        <Lab x={PX} y={540} w={950} size={52} weight={900} color={C.green} style={{ opacity: ease(f, at(scene, 0, 0.75), 10) }}>12 sits halfway round</Lab>
      </div>
      {GROUP_LINES.map((g, i) => {
        const s = at(scene, g.line, 0.04);
        const y = [165, 305, 405, 505, 655][i];
        const two = g.rows.length === 4;
        return (
          <div key={i} style={fadeUp(f, s)}>
            <Pill x={PX} y={y + 5} color={g.color} size={40} w={230} style={{ padding: '8px 0' }}>{g.label}</Pill>
            <Tx x={PX + 260} y={y} tex={two ? '\\text{rows } 2, 6, 7, 11:' : g.tex} size={54} color={C.ink} />
            {i === 0 && <Tx x={PX + 260} y={y + 62} tex="12,\ 1,\ 12,\ 1,\ \dots" size={50} color={C.primary} />}
            {two && <Tx x={PX + 260} y={y + 72} tex="1 + 1 + 1 + 1" size={54} color={C.ink} />}
          </div>
        );
      })}
      <Tx x={PX} y={750} tex="\text{odd cycle: } 1, 3, 3 \to 0" size={58} color={GREY} style={fadeUp(f, at(scene, 5, 0.25))} />
    </>
  );
};

// ============================================================ sol1-total
const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <BigTable f={f} lit={(r, c) => (T13[r - 1][c - 1] === 12 ? -9999 : 1e9)} rowOn={() => -9999} />
      </Stage>
      <Tx x={PX} y={190} tex="6 + (3 + 3) + (2 + 2)" size={66} style={fadeUp(f, at(scene, 0, 0.1))} />
      <Tx x={PX} y={290} tex="+\ (1 + 1 + 1 + 1)" size={66} style={fadeUp(f, at(scene, 0, 0.55))} />
      <div style={fadeUp(f, at(scene, 1, 0.1))}>
        <Tx x={PX} y={430} tex="= 20" size={170} color={C.green} />
      </div>
      <Answer x={1640} y={700} value="D" start={at(scene, 1, 0.88)} chime={CHIME} />
    </>
  );
};

// ============================================================ sol2-clock
const SolClock: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bw = 140;
  const bx = (i: number) => 120 + i * bw;
  const pos = (k: number) => bx(k);
  const BASES = range(12).map((b) => b + 1);
  const kOf = (b: number) => POW2.indexOf(b);
  const upper = 1 - ease(f, at(scene, 4, 0) - 6, 8);
  // clock (line 4)
  const CX = 480;
  const CY = 480;
  const ang = (h: number) => ((h / 12) * 2 * Math.PI) - Math.PI / 2;
  return (
    <>
      <div style={{ opacity: upper }}>
        <Lab x={110} y={125} w={1000} size={44} color={C.muted} style={fadeUp(f, 4)}>powers of two, remainders by 13</Lab>
        {range(12).map((k) => {
          const s = at(scene, 0, 0.05 + (0.8 * k) / 12);
          return (
            <div key={k} style={fadeUp(f, s)}>
              <Tx x={pos(k) + bw / 2} y={175} tex={`2^{${k}}`} size={52} center={bw} color={C.muted} />
              <Lab x={pos(k) + bw / 2} y={255} w={bw} size={60} weight={900} color={TEAL} align="center">{POW2[k]}</Lab>
            </div>
          );
        })}
        <div style={fadeUp(f, at(scene, 1, 0.05))}>
          <Lab x={110} y={390} w={1000} size={44} color={C.muted}>every base 1 to 12 is some 2 to the k</Lab>
          {BASES.map((b, i) => (
            <div key={b} style={fadeUp(f, at(scene, 1, 0.12 + (0.7 * i) / 12))}>
              <Lab x={bx(i) + bw / 2} y={455} w={bw} size={56} weight={900} align="center" color={GROUP[b]}>{b}</Lab>
              <Tx x={bx(i) + bw / 2} y={530} tex={`2^{${kOf(b)}}`} size={52} center={bw} color={C.muted} />
            </div>
          ))}
        </div>
        <Tx x={110} y={640} tex="12 = 2^6" size={72} color={C.primary} style={fadeUp(f, at(scene, 2, 0.1))} />
        <Tx x={560} y={650} tex="2^6 = 64 = 4 \cdot 13 + 12" size={62} style={fadeUp(f, at(scene, 2, 0.4))} />
        <Tx x={110} y={760} tex="(2^k)^m = 2^{k \cdot m}" size={74} color={C.violet} style={fadeUp(f, at(scene, 3, 0.1))} />
      </div>
      <Stage>
        <ClockFace f={f} cx={CX} cy={CY} appear={at(scene, 4, 0.05)} ang={ang} ring6={at(scene, 4, 0.6)} />
      </Stage>
      <Tx x={PX} y={230} tex="k \cdot m \text{ lands on } 6" size={76} color={C.primary} style={fadeUp(f, at(scene, 4, 0.5))} />
      <Lab x={PX} y={360} w={950} size={52} color={C.muted} style={{ opacity: ease(f, at(scene, 4, 0.3), 12) }}>powers of 2 repeat every 12, like a clock</Lab>
    </>
  );
};

const ClockFace: React.FC<{ f: number; cx: number; cy: number; appear: number; ang: (h: number) => number; ring6: number; visited?: { h: number; at: number }[]; steps?: { a: number; b: number; at: number }[]; color?: string; red?: boolean }> = ({ f, cx, cy, appear, ang, ring6, visited = [], steps = [], color = C.primary }) => {
  const o = ease(f, appear, 12);
  const R = 255;
  const RL = 322;
  return (
    <g opacity={o} fontFamily={NUNITO}>
      <circle cx={cx} cy={cy} r={R + 18} fill={C.card} stroke={C.line} strokeWidth={6} />
      {range(12).map((h) => (
        <g key={h}>
          <circle cx={cx + R * Math.cos(ang(h))} cy={cy + R * Math.sin(ang(h))} r={9} fill={C.line} />
          <text x={cx + RL * Math.cos(ang(h))} y={cy + RL * Math.sin(ang(h)) + 2} fontSize={50} fontWeight={900} fill={h === 6 ? C.green : C.muted} textAnchor="middle" dominantBaseline="central">{h}</text>
        </g>
      ))}
      {steps.map((s, i) => {
        const q = ease(f, s.at, 8);
        if (q <= 0) return null;
        const x1 = cx + R * Math.cos(ang(s.a));
        const y1 = cy + R * Math.sin(ang(s.a));
        const x2 = cx + R * Math.cos(ang(s.b));
        const y2 = cy + R * Math.sin(ang(s.b));
        return <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * q} y2={y1 + (y2 - y1) * q} stroke={color} strokeWidth={5} strokeOpacity={0.45} strokeLinecap="round" />;
      })}
      {visited.map((v, i) => {
        const s = pop(f, v.at, 30);
        if (s <= 0) return null;
        return <circle key={i} cx={cx + R * Math.cos(ang(v.h))} cy={cy + R * Math.sin(ang(v.h))} r={24 * Math.min(1.15, s)} fill={v.h === 6 ? C.green : color} stroke="#fff" strokeWidth={4} />;
      })}
      <circle cx={cx + R * Math.cos(ang(6))} cy={cy + R * Math.sin(ang(6))} r={36} fill="none" stroke={C.green} strokeWidth={7} opacity={ease(f, ring6, 10)} />
    </g>
  );
};

// ============================================================ sol2-cols
const COLCOUNT = [1, 2, 3, 0, 1, 6, 1, 0, 3, 2, 1, 0];
const COLCASES: { line: number; m: string; hours: number[]; count: number; ms: number[]; land: string }[] = [
  { line: 0, m: '1, 5, 7, 11', hours: [0, 5, 10, 3, 8, 1, 6, 11, 4, 9, 2, 7], count: 1, ms: [1, 5, 7, 11], land: 'every hour once' },
  { line: 1, m: '3, 9', hours: [0, 3, 6, 9], count: 3, ms: [3, 9], land: '0, 3, 6, 9' },
  { line: 2, m: '2, 10', hours: [0, 2, 4, 6, 8, 10], count: 2, ms: [2, 10], land: 'even hours' },
  { line: 3, m: '6', hours: [0, 6], count: 6, ms: [6], land: '0, 6, 0, 6, ...' },
  { line: 4, m: '4, 8, 12', hours: [0, 4, 8], count: 0, ms: [4, 8, 12], land: '0, 4, 8 only' },
];
const SolCols: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const CX = 470;
  const CY = 480;
  const ang = (h: number) => ((h / 12) * 2 * Math.PI) - Math.PI / 2;
  const cell = 76;
  return (
    <>
      {COLCASES.map((cs, ci) => {
        const s = at(scene, cs.line, 0);
        const e = at(scene, cs.line + 1, 0) - 4;
        const visible = ease(f, s, 6) * (1 - (ci < 4 ? ease(f, e, 6) : 0));
        const n = cs.hours.length;
        const t0 = at(scene, cs.line, 0.12);
        const t1 = at(scene, cs.line, 0.7);
        const stepAt = (i: number) => t0 + ((t1 - t0) * i) / Math.max(1, n - 1 || 1);
        const visited = cs.hours.map((h, i) => ({ h, at: stepAt(i) }));
        const steps = cs.hours.slice(1).map((h, i) => ({ a: cs.hours[i], b: h, at: stepAt(i + 1) - 8 }));
        const bad = cs.count === 0;
        return (
          <div key={ci} style={{ opacity: visible, pointerEvents: 'none' }}>
            <Stage>
              <ClockFace f={f} cx={CX} cy={CY} appear={-100} ang={ang} ring6={-100} visited={visited} steps={steps} color={bad ? RED : C.primary} />
            </Stage>
            <Tx x={PX} y={150} tex={`m = ${cs.m}`} size={72} color={C.violet} />
            <Lab x={PX} y={260} w={950} size={50} color={C.muted}>steps of m land on: {cs.land}</Lab>
            <div style={{ opacity: ease(f, at(scene, cs.line, 0.72), 10) }}>
              {bad ? (
                <Pill x={PX} y={350} color={RED} size={68}>0 bases</Pill>
              ) : (
                <Pill x={PX} y={350} color={C.primary} size={68}>{cs.count} {cs.count === 1 ? 'base' : 'bases'}</Pill>
              )}
            </div>
          </div>
        );
      })}
      <Stage>
        {COLCOUNT.map((v, i) => {
          const ci = COLCASES.findIndex((cs) => cs.ms.includes(i + 1));
          const on = ease(f, at(scene, COLCASES[ci].line, 0.8), 10);
          const col = v === 0 ? RED : C.primary;
          return (
            <g key={i} fontFamily={NUNITO} opacity={0.35 + 0.65 * on}>
              <rect x={PX + i * cell} y={580} width={cell - 8} height={150} rx={14} fill={C.card} stroke={on > 0.5 ? col : C.line} strokeWidth={5} />
              <text x={PX + i * cell + (cell - 8) / 2} y={620} fontSize={44} fontWeight={800} fill={C.muted} textAnchor="middle" dominantBaseline="central">{i + 1}</text>
              {on > 0.2 && <text x={PX + i * cell + (cell - 8) / 2} y={690} fontSize={58} fontWeight={900} fill={col} textAnchor="middle" dominantBaseline="central" opacity={on}>{v}</text>}
            </g>
          );
        })}
        <text x={PX} y={555} fontSize={40} fontWeight={800} fill={C.muted} fontFamily={NUNITO}>column m: bases that work</text>
      </Stage>
    </>
  );
};

// ============================================================ sol2-total
const SolTotal2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cell = 120;
  return (
    <>
      <Stage>
        {COLCOUNT.map((v, i) => {
          const col = v === 0 ? RED : v === 1 ? C.primary : v === 2 ? C.amber : v === 3 ? C.violet : TEAL;
          return (
            <g key={i} fontFamily={NUNITO} opacity={ease(f, 4 + i, 10)}>
              <rect x={110 + i * cell} y={150} width={cell - 10} height={170} rx={16} fill={C.card} stroke={col} strokeWidth={6} />
              <text x={110 + i * cell + (cell - 10) / 2} y={195} fontSize={48} fontWeight={800} fill={C.muted} textAnchor="middle" dominantBaseline="central">{i + 1}</text>
              <text x={110 + i * cell + (cell - 10) / 2} y={270} fontSize={72} fontWeight={900} fill={col} textAnchor="middle" dominantBaseline="central">{v}</text>
            </g>
          );
        })}
      </Stage>
      <Tx x={110} y={380} tex="4 \cdot 1 + 2 \cdot 3 + 2 \cdot 2 + 1 \cdot 6 = 4 + 6 + 4 + 6" size={68} style={fadeUp(f, at(scene, 0, 0.1))} />
      <div style={fadeUp(f, at(scene, 1, 0.05))}>
        <Tx x={110} y={470} tex="= 20" size={130} color={C.green} />
      </div>
      <Sequence from={at(scene, 1, 0.8)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Card x={110} y={700} w={1700} border={C.amber} bg="#fff8e8" style={{ padding: '16px 34px', opacity: ease(f, at(scene, 2, 0.1), 14) }}>
        <div style={{ fontSize: 48, fontWeight: 900, lineHeight: 1.3 }}>Pick the clock when one base's powers cover every remainder.</div>
      </Card>
    </>
  );
};

// ============================================================ traps
const TRAPS: { choice: string; tex: string; note: string; x: number; y: number }[] = [
  { choice: 'B  12', tex: '1 \\times 12 = 12', note: 'column 6 alone has 6', x: 90, y: 170 },
  { choice: 'A  9', tex: '12 - 3 = 9', note: 'dropped columns 4, 8, 12', x: 990, y: 170 },
  { choice: 'C  16', tex: '20 - 4 = 16', note: 'missed rows 2, 6, 7, 11', x: 90, y: 490 },
  { choice: 'E  40', tex: '20 + 4 + 4 + 12 = 40', note: 'columns 4, 8, 12 are really 0', x: 990, y: 490 },
];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {TRAPS.map((t, i) => {
        const s = at(scene, i, 0.08);
        return (
          <div key={i} style={fadeUp(f, s)}>
            <Card x={t.x} y={t.y} w={840} h={300} border={RED} style={{ padding: '18px 30px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 54, fontWeight: 900 }}>{t.choice}</div>
                <div style={{ fontSize: 44, fontWeight: 800, color: RED }}>✗ trap</div>
              </div>
              <div style={{ marginTop: 14 }}><Tex tex={t.tex} size={66} /></div>
              <div style={{ marginTop: 10, fontSize: 44, fontWeight: 800, color: C.muted, opacity: ease(f, at(scene, i, 0.55), 10) }}>{t.note}</div>
            </Card>
          </div>
        );
      })}
    </>
  );
};

// ============================================================ variant
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VariantCard o={ease(f, at(scene, 0, 0.3), 12)} />
      <Lab x={110} y={480} w={1500} size={48} color={C.muted} style={{ opacity: ease(f, at(scene, 1, 0.1), 12) }}>Same idea, a smaller table.</Lab>
    </>
  );
};

// ============================================================ variant-sol
const SolVariant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const litV = (r: number, c: number) => {
    if (T7[r - 1][c - 1] !== 6) return 1e9;
    if (r === 6) return at(scene, 1, 0.3 + 0.2 * ((c - 1) / 2));
    return at(scene, 2, r === 3 ? 0.3 : 0.65);
  };
  const rowOnV = (r: number) => (r === 6 ? at(scene, 1, 0.05) : r === 3 || r === 5 ? at(scene, 2, 0.05) : at(scene, 3, 0.1));
  return (
    <>
      <Stage>
        <g>
          <BigTable
            f={f}
            vals={T7}
            x0={150}
            y0={200}
            cs={90}
            fs={52}
            lit={litV}
            rowOn={rowOnV}
            colHead={(c) => String(c)}
            label={false}
            marks={[]}
          />
        </g>
      </Stage>
      <Tx x={PX} y={170} tex="42 = 6 \times 7" size={70} style={fadeUp(f, at(scene, 0, 0.1))} />
      <Pill x={PX} y={290} color={C.violet} size={52} style={{ opacity: ease(f, at(scene, 0, 0.5), 12) }}>count the 6s</Pill>
      <div style={fadeUp(f, at(scene, 1, 0.1))}>
        <Tx x={PX} y={400} tex="\text{row } 6:\ 3" size={64} color={C.primary} />
      </div>
      <div style={fadeUp(f, at(scene, 2, 0.1))}>
        <Tx x={PX} y={490} tex="3^3 = 27 = 3 \cdot 7 + 6" size={56} />
        <Tx x={PX} y={570} tex="5^3 = 125 = 17 \cdot 7 + 6" size={56} />
        <Tx x={PX} y={650} tex="\text{rows } 3, 5:\ 1 + 1" size={60} color={C.violet} />
      </div>
      <div style={fadeUp(f, at(scene, 3, 0.1))}>
        <Tx x={PX} y={750} tex="\text{rows } 1, 2, 4:\ 0" size={60} color={GREY} />
      </div>
      <Tx x={1320} y={165} tex="3 + 1 + 1 = 5" size={72} color={C.green} style={fadeUp(f, at(scene, 4, 0.15))} />
      <Answer x={1650} y={520} value="5" start={at(scene, 4, 0.88)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const CX = 470;
  const CY = 600;
  const R = 150;
  const pa = (k: number) => (k / 12) * 2 * Math.PI - Math.PI / 2;
  return (
    <>
      <div style={fadeUp(f, at(scene, 0, 0.1))}>
        <Card x={100} y={160} w={840} h={190} border={C.primary} style={{ padding: '20px 24px', textAlign: 'center' }}>
          <Tx x={0} y={0} tex="n \bmod p \to \text{base}" size={64} center={780} style={{ position: 'relative', left: 0, marginTop: 12 }} />
        </Card>
        <Card x={980} y={160} w={840} h={190} border={C.violet} style={{ padding: '20px 24px', textAlign: 'center' }}>
          <Tx x={0} y={0} tex="n \bmod (p - 1) \to \text{exponent}" size={56} center={780} style={{ position: 'relative', left: 0, marginTop: 20 }} />
        </Card>
      </div>
      <div style={{ opacity: ease(f, at(scene, 1, 0.05), 14) * (1 - ease(f, at(scene, 2, 0.1), 10)) }}>
        <Stage>
          <g fontFamily={NUNITO}>
            <circle cx={CX} cy={CY} r={R} fill="none" stroke={C.line} strokeWidth={8} />
            {range(12).map((k) => (
              <circle key={k} cx={CX + R * Math.cos(pa(k))} cy={CY + R * Math.sin(pa(k))} r={k === 6 ? 24 : k === 0 ? 20 : 12} fill={k === 6 ? C.green : k === 0 ? C.primary : TEAL} />
            ))}
            <text x={CX} y={CY - R - 42} fontSize={48} fontWeight={900} fill={C.primary} textAnchor="middle" dominantBaseline="central">1</text>
            <text x={CX} y={CY + R + 44} fontSize={48} fontWeight={900} fill={C.green} textAnchor="middle" dominantBaseline="central">−1</text>
          </g>
        </Stage>
        <Tx x={780} y={560} tex="-1 \text{ sits halfway round a cycle}" size={62} color={C.green} />
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-base': SolBase,
  'sol1-cycle': SolCycle,
  'sol1-cells': SolCells,
  'sol1-rows': SolRows,
  'sol1-total': SolTotal,
  'sol2-clock': SolClock,
  'sol2-cols': SolCols,
  'sol2-total': SolTotal2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-sol': SolVariant,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: a big n^n + 1 over a faint 12 x 12 table of remainders. No count, no answer.
export const Thumb: React.FC = () => {
  const cs = 52;
  const tint: Record<string, string> = { '2-6': TEAL, '5-2': C.amber, '5-6': C.amber, '12-1': C.primary, '12-3': C.primary, '4-3': C.violet, '7-6': TEAL };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Over <span style={{ color: RED }}>12</span>,</span>, 'or Under?']}>
      <div style={{ position: 'relative', width: 640, height: 640 }}>
        <div style={{ position: 'absolute', left: 10, top: 12, width: 400, whiteSpace: 'nowrap' }}>
          <Tex tex="n^n + 1" size={108} />
        </div>
        <svg viewBox="0 0 640 640" style={{ position: 'absolute', left: 0, top: 0, width: 640, height: 640 }} fontFamily={NUNITO}>
          {T13.map((row, i) => row.map((v, j) => {
            const t = tint[`${i + 1}-${j + 1}`];
            return (
              <g key={`${i}-${j}`} opacity={t ? 1 : 0.5}>
                <rect x={8 + j * cs} y={170 + i * 38} width={cs - 4} height={34} rx={7} fill={t ? t : C.card} fillOpacity={t ? 0.9 : 1} stroke={C.line} strokeWidth={2} />
                <text x={8 + j * cs + (cs - 4) / 2} y={170 + i * 38 + 18} fontSize={24} fontWeight={800} fill={t ? '#fff' : C.muted} textAnchor="middle" dominantBaseline="central">{t ? v : '?'}</text>
              </g>
            );
          }))}
        </svg>
        <div style={{ position: 'absolute', left: 420, top: 44, background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: 58, fontWeight: 900 }}>÷ 13</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
