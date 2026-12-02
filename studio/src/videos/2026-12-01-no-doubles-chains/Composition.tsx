import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import type { Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-no-doubles-chains';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREY = '#c3c9d6';
const CHOICE_VALUES = ['27648', '46800', '72000', '93600', '187200'];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const fade = (f: number, a: number, b: number, d = 10) => ease(f, a, d) * (1 - ease(f, b, d));

// ---------- the chain board ----------

type RowDef = { nums: number[]; color: string; loner?: boolean };
const MAIN_ROWS: RowDef[] = [
  { nums: [1, 2, 4, 8, 16], color: C.primary },
  { nums: [3, 6, 12], color: C.violet },
  { nums: [5, 10, 20], color: C.violet },
  { nums: [7, 14], color: C.amber },
  { nums: [9, 18], color: C.amber },
  { nums: [11, 13, 15, 17, 19], color: GREY, loner: true },
];
const VAR_ROWS: RowDef[] = [
  { nums: [1, 2, 4, 8], color: C.primary },
  { nums: [3, 6, 12], color: C.violet },
  { nums: [5, 10], color: C.violet },
  { nums: [7, 14], color: C.amber },
  { nums: [9, 11, 13, 15], color: GREY, loner: true },
];
const BX = (ci: number) => 140 + 150 * ci;
const BY = (ri: number) => 190 + 120 * ri;
const R = 44;
const COUNT_X = 850;

const posMap = (rows: RowDef[]) => {
  const m: Record<number, [number, number]> = {};
  rows.forEach((r, ri) => r.nums.forEach((n, ci) => (m[n] = [BX(ci), BY(ri)])));
  return m;
};
const MAIN_POS = posMap(MAIN_ROWS);

/** A "×2" arrow from bubble centre (x1, y) to (x2, y). */
const Arrow: React.FC<{ x1: number; x2: number; y: number; color?: string; op?: number; w?: number }> = ({ x1, x2, y, color = C.muted, op = 1, w = 6 }) =>
  op <= 0 ? null : (
    <g opacity={op} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M ${x1 + R + 6} ${y} H ${x2 - R - 8}`} />
      <path d={`M ${x2 - R - 22} ${y - 12} L ${x2 - R - 8} ${y} L ${x2 - R - 22} ${y + 12}`} />
    </g>
  );

const Bubble: React.FC<{ x: number; y: number; n: number | string; stroke?: string; op?: number; fill?: string; out?: number; ring?: string; r?: number; fs?: number; dashed?: boolean }> = ({
  x, y, n, stroke = GREY, op = 1, fill, out = 0, ring, r = R, fs = 48, dashed,
}) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <circle cx={x} cy={y} r={r} fill={fill ?? (out > 0.5 ? '#eceef4' : C.card)} stroke={fill ? fill : out > 0.5 ? C.line : stroke} strokeWidth={5} strokeDasharray={dashed ? '9 9' : undefined} />
      {ring && <circle cx={x} cy={y} r={r + 9} fill="none" stroke={ring} strokeWidth={6} />}
      <text x={x} y={y + 2} fontFamily={NUNITO} fontWeight={900} fontSize={fs} fill={fill ? '#fff' : out > 0.5 ? C.muted : C.ink} textAnchor="middle" dominantBaseline="middle">
        {n}
      </text>
    </g>
  );

const Board: React.FC<{
  rows?: RowDef[];
  op?: (n: number) => number;
  fill?: (n: number) => string | undefined;
  out?: (n: number) => number;
  ring?: (n: number) => string | undefined;
  linkOp?: (a: number, b: number) => number;
  linkColor?: (a: number, b: number) => string | undefined;
  pos?: (n: number, p: [number, number]) => [number, number];
}> = ({ rows = MAIN_ROWS, op = () => 1, fill = () => undefined, out = () => 0, ring = () => undefined, linkOp, linkColor, pos = (_n, p) => p }) => {
  const base = posMap(rows);
  return (
    <>
      {rows.map((r) =>
        r.loner
          ? null
          : r.nums.slice(0, -1).map((a, i) => {
              const b = r.nums[i + 1];
              const [ax, ay] = pos(a, base[a]);
              const [bx] = pos(b, base[b]);
              const o = linkOp ? linkOp(a, b) : Math.min(op(a), op(b));
              const col = linkColor?.(a, b) ?? C.muted;
              return <Arrow key={a} x1={ax} x2={bx} y={ay} op={o} color={col} w={col === C.muted ? 6 : 10} />;
            }),
      )}
      {rows.map((r) =>
        r.nums.map((n) => {
          const [x, y] = pos(n, base[n]);
          const stroke = r.color;
          return <Bubble key={n} x={x} y={y} n={n} stroke={stroke} op={op(n)} fill={fill(n)} out={out(n)} ring={ring(n)} />;
        }),
      )}
    </>
  );
};

const Legend: React.FC<{ op: number; x?: number; y?: number }> = ({ op, x = 400, y = 515 }) => (
  <Text x={x} y={y} w={360} size={48} weight={800} color={C.violet} style={{ opacity: op, whiteSpace: 'nowrap' }}>
    → means ×2
  </Text>
);

const RedX: React.FC<{ x: number; y: number; size?: number; op?: number }> = ({ x, y, size = 36, op = 1 }) =>
  op <= 0 ? null : (
    <g opacity={op} stroke={C.red} strokeWidth={11} strokeLinecap="round">
      <line x1={x - size / 2} y1={y - size / 2} x2={x + size / 2} y2={y + size / 2} />
      <line x1={x + size / 2} y1={y - size / 2} x2={x - size / 2} y2={y + size / 2} />
    </g>
  );

const GreenCheck: React.FC<{ x: number; y: number; op?: number; size?: number }> = ({ x, y, op = 1, size = 70 }) =>
  op <= 0 ? null : (
    <g opacity={op} transform={`translate(${x - size / 2} ${y - size / 2}) scale(${size / 54})`}>
      <circle cx={27} cy={27} r={27} fill={C.primary} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

/** Count badge next to a board row. */
const Badge: React.FC<{ x?: number; y: number; v: string; start: number; color?: string; r?: number }> = ({ x = COUNT_X, y, v, start, color = C.primary, r = 42 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={r} fill={color} />
      <text fontFamily={NUNITO} fontWeight={900} fontSize={v.length > 2 ? 44 : 52} fill="#fff" textAnchor="middle" dominantBaseline="middle" y={2}>
        {v}
      </text>
    </g>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; border?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, border, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, boxShadow: '0 8px 28px rgba(30,40,80,0.07)', border: border ? `6px solid ${border}` : undefined, boxSizing: 'border-box', ...style }}>{children}</div>
);

/** A subset chip such as {3, 12}; (x, y) is its left-centre. */
const SetChip: React.FC<{ x: number; y: number; tex: string; start: number; color?: string; op?: number; size?: number; bg?: string }> = ({ x, y, tex, start, color = C.line, op = 1, size = 52, bg = C.card }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y - 42, height: 84, display: 'flex', alignItems: 'center', background: bg, border: `5px solid ${color}`, borderRadius: 20, padding: '0 22px', boxSizing: 'border-box', whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * op }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

/** Answer-choice chips (A to E). */
const Chips: React.FC<{ x: number; y: number; w: number; start: (i: number) => number; size?: number }> = ({ x, y, w, start, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 18 }}>
      {CHOICE_VALUES.map((c, i) => (
        <div key={c} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: 38, marginRight: 14 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

const SetTex = '\\{1, 2, 3, \\ldots, 20\\}';

// ---------- intro ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F0 = at(scene, 0, 0.6);
  const grid = (n: number): [number, number] => {
    const r = Math.floor((n - 1) / 5), c = (n - 1) % 5;
    return [960 + (c - 2) * 170, 330 + (r - 1.5) * 140];
  };
  const pos = (n: number, p: [number, number]): [number, number] => {
    const t = ease(f, F0 + n * 1.5, 30);
    const g = grid(n);
    return [lerp(g[0], p[0], t), lerp(g[1], p[1], t)];
  };
  const linkOp = ease(f, F0 + 85, 14);
  return (
    <>
      <Stage>
        <Board pos={pos} linkOp={() => linkOp} />
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 590, display: 'flex', justifyContent: 'center', opacity: fade(f, at(scene, 0, 0.3), F0 - 4, 12) }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '14px 46px' }}>
          <Tex tex="2^{20} = 1{,}048{,}576 \text{ subsets}" size={64} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 1000, top: 430, ...fadeUp(f, at(scene, 0, 0.86)) }}>
        <div style={{ background: C.primary, color: '#fff', borderRadius: 999, padding: '16px 60px', fontSize: 100, fontWeight: 900 }}>10 puzzles</div>
      </div>
    </>
  );
};

// ---------- question ----------

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={110} y={150} w={1700} h={310} style={fadeUp(f, 0)}>
        <div style={{ position: 'absolute', left: 52, right: 52, top: 36, fontSize: 52, fontWeight: 600, lineHeight: 1.55 }}>
          How many subsets of <Mark on={at(scene, 0, 0.45)}><Tex tex={SetTex} size={56} /></Mark>, <Mark on={at(scene, 2, 0.0)}>including the empty set</Mark>, contain <Mark on={at(scene, 1, 0.2)}>no two numbers where one is exactly twice the other</Mark>?
        </div>
      </Card>
      <Chips x={110} y={520} w={1700} start={(i) => at(scene, 2, 0.35 + i * 0.1)} />
      <Stage>
        {range(20).map((i) => (
          <Bubble key={i} x={330 + (i % 10) * 140 + 70 - 70} y={720 + Math.floor(i / 10) * 100} n={i + 1} r={42} fs={48} op={ease(f, 8 + i * 2, 12) * 0.55} />
        ))}
      </Stage>
    </>
  );
};

// ---------- asked ----------

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: [number, number, number, number, string, number][] = [
    [3, 6, 270, 0.2, '6 = 2 × 3', 0],
    [10, 20, 420, 0.62, '20 = 2 × 10', 0],
  ];
  const l2 = at(scene, 2, 0.08);
  const xa = 380, xb = 640;
  return (
    <>
      <Pill x={330} y={150} color={C.violet} style={{ fontSize: 50, ...fadeUp(f, at(scene, 0, 0.3)) }}>no number together with its double</Pill>
      <Stage>
        {rows.map(([a, b, y, t]) => {
          const o = ease(f, at(scene, 1, t), 12);
          return (
            <g key={a}>
              <Arrow x1={xa} x2={xb} y={y + 90} color={C.red} op={o} w={10} />
              <Bubble x={xa} y={y + 90} n={a} stroke={C.violet} op={o} />
              <Bubble x={xb} y={y + 90} n={b} stroke={C.violet} op={o} />
              <RedX x={(xa + xb) / 2} y={y + 90} size={44} op={ease(f, at(scene, 1, t + 0.15), 8)} />
            </g>
          );
        })}
        <Arrow x1={xa} x2={xb} y={0} op={0} />
        <Bubble x={xa} y={690} n={3} stroke={C.violet} op={ease(f, l2, 12)} />
        <Bubble x={xb} y={690} n={12} stroke={C.violet} op={ease(f, l2, 12)} />
        <GreenCheck x={(xa + xb) / 2} y={690} op={ease(f, l2 + 14, 10)} size={80} />
      </Stage>
      {rows.map(([, , y, t, label]) => (
        <Text key={label} x={800} y={y + 54} w={900} size={56} weight={900} color={C.red} style={{ ...fadeUp(f, at(scene, 1, t + 0.1)), whiteSpace: 'nowrap' }}>
          banned: <span style={{ color: C.ink }}>{label}</span>
        </Text>
      ))}
      <Text x={800} y={654} w={1000} size={56} weight={900} color={C.primary} style={{ ...fadeUp(f, l2 + 16), whiteSpace: 'nowrap' }}>
        fine: <span style={{ color: C.ink }}>12 = 4 × 3</span>
      </Text>
    </>
  );
};

// ---------- pause cards ----------

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={110} y={150} w={1230} h={variant ? 380 : 340} style={fadeUp(f, 0)}>
        <div style={{ position: 'absolute', left: 44, right: 44, top: 34, fontSize: 50, fontWeight: 600, lineHeight: 1.5 }}>
          {variant ? (
            <>
              How many subsets of <Tex tex="\{1, 2, 3, \ldots, 15\}" size={54} /> contain no number together with its double?
            </>
          ) : (
            <>
              How many subsets of <Tex tex={SetTex} size={54} />, including the empty set, contain no two numbers where one is exactly twice the other?
            </>
          )}
        </div>
      </Card>
      {!variant && <Chips x={110} y={580} w={1230} start={() => 4} size={50} />}
      <Countdown scene={scene} seconds={5} x={1620} y={480} tick={TICK} />
    </>
  );
};

// ---------- chains ----------

const Chains: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t: number) => at(scene, i, t);
  const appear: Record<number, number> = {};
  const set = (nums: number[], i: number, t0: number, dt: number) => nums.forEach((n, k) => (appear[n] = L(i, t0 + k * dt)));
  set([1, 2, 4, 8, 16], 1, 0.16, 0.12);
  set([3, 6, 12], 2, 0.1, 0.1);
  set([5, 10, 20], 2, 0.55, 0.1);
  set([7, 14], 3, 0.1, 0.12);
  set([9, 18], 3, 0.55, 0.12);
  set([11, 13, 15, 17, 19], 4, 0.3, 0.09);
  const op = (n: number) => ease(f, appear[n], 10);
  // L5: odd parts and the numbers built from them
  const eq = [L(5, 0.1), L(5, 0.4), L(5, 0.7)];
  const eqNums = [12, 20, 18];
  const oddNums = [3, 5, 9];
  const ring = (n: number) => {
    if (f >= L(7, 0)) return undefined;
    if (f >= L(6, 0) && f < L(7, 0)) return n === 6 || n === 12 ? C.blue : undefined;
    if (f >= eq[0] && f < L(6, 0)) {
      const k = eqNums.indexOf(n);
      return k >= 0 && f >= eq[k] ? C.blue : undefined;
    }
    return undefined;
  };
  const fill = (n: number) => {
    if (f >= eq[0] && f < L(6, 0)) {
      const k = oddNums.indexOf(n);
      if (k >= 0 && f >= eq[k]) return n === 9 ? C.amber : C.violet;
    }
    return undefined;
  };
  const hiLink = (a: number, b: number) => (f >= L(6, 0) && f < L(7, 0) && a === 6 && b === 12 ? C.blue : undefined);
  const ghost = ease(f, L(1, 0.8), 10);
  const boxes: { x: number; y: number; w: number; t: number }[] = [];
  MAIN_ROWS.forEach((r, ri) => {
    if (r.loner) r.nums.forEach((_, ci) => boxes.push({ x: BX(ci) - 60, y: BY(ri), w: 120, t: 0 }));
    else boxes.push({ x: BX(0) - 60, y: BY(ri), w: 150 * (r.nums.length - 1) + 120, t: 0 });
  });
  const boxStart = (i: number) => L(7, 0.08 + i * 0.065);
  const nBoxes = boxes.filter((_, i) => f >= boxStart(i)).length;
  const eqTex = ['12 = \\textcolor{#7b61ff}{3} \\times 2 \\times 2', '20 = \\textcolor{#7b61ff}{5} \\times 2 \\times 2', '18 = \\textcolor{#f59f0a}{9} \\times 2'];
  const rightFade = 1 - ease(f, L(6, 0), 10);
  return (
    <>
      <Stage>
        <Board op={op} fill={fill} ring={ring} linkColor={hiLink} />
        <Arrow x1={BX(4)} x2={BX(5)} y={BY(0)} color={C.red} op={ghost * 0.8} />
        <Bubble x={BX(5)} y={BY(0)} n={32} dashed stroke={GREY} op={ghost} out={1} />
        <RedX x={BX(5)} y={BY(0)} size={52} op={ghost} />
        {boxes.map((b, i) => {
          const p = ease(f, boxStart(i), 10);
          return p > 0 ? <rect key={i} x={b.x} y={b.y - 56} width={b.w} height={112} rx={30} fill="none" stroke={C.blue} strokeWidth={5} strokeDasharray="14 10" opacity={p} /> : null;
        })}
      </Stage>
      <Text x={BX(5) - 120} y={BY(0) + 62} w={250} size={48} weight={900} color={C.red} align="center" style={{ opacity: ghost, whiteSpace: 'nowrap' }}>32 &gt; 20</Text>
      <Legend op={ease(f, L(0, 0.5), 12)} />
      <Text x={960} y={215} w={900} size={64} weight={900} color={C.violet} style={{ opacity: ease(f, L(0, 0.35), 12) * (1 - ease(f, L(1, 0.1), 10)) }}>
        a doubling chain
      </Text>
      <Text x={960} y={300} w={920} size={48} weight={700} color={C.ink} style={{ opacity: ease(f, L(0, 0.6), 12) * (1 - ease(f, L(1, 0.1), 10)), whiteSpace: 'nowrap' }}>
        each number is double the last
      </Text>
      <Text x={BX(4) + 140} y={BY(5) - 25} w={500} size={52} weight={900} color={C.muted} style={{ opacity: ease(f, L(4, 0.75), 12) * (1 - ease(f, L(7, 0), 10)), whiteSpace: 'nowrap' }}>
        stand alone
      </Text>
      <div style={{ opacity: rightFade }}>
        {eqTex.map((t, i) => (
          <div key={i} style={{ position: 'absolute', left: 960, top: 200 + i * 120, ...fadeUp(f, eq[i]) }}>
            <Tex tex={t} size={72} />
          </div>
        ))}
        <Text x={960} y={590} w={900} size={50} weight={800} color={C.violet} style={{ opacity: ease(f, eq[2] + 20, 12) }}>
          the odd part starts the chain
        </Text>
      </div>
      <Card x={960} y={260} w={880} h={230} border={C.blue} style={{ ...fadeUp(f, L(6, 0.15)), opacity: fade(f, L(6, 0.15), L(7, 0), 10) }}>
        <div style={{ position: 'absolute', left: 30, right: 30, top: 28, fontSize: 52, fontWeight: 800, lineHeight: 1.35, textAlign: 'center' }}>
          <Tex tex="6 \to 12" size={60} /> a number and its double sit <span style={{ color: C.blue }}>side by side</span>
        </div>
      </Card>
      {nBoxes > 0 && (
        <div style={{ position: 'absolute', left: 1000, top: 360, ...fadeUp(f, boxStart(0)) }}>
          <div style={{ background: C.blue, color: '#fff', borderRadius: 999, padding: '14px 50px', fontSize: 92, fontWeight: 900 }}>{nBoxes} puzzles</div>
        </div>
      )}
    </>
  );
};

// ---------- count ----------

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t: number) => at(scene, i, t);
  // lit bubbles over time
  const lit: Record<number, boolean> = {};
  const win = (nums: number[], a: number, b: number) => {
    if (f >= a && f < b) nums.forEach((n) => (lit[n] = true));
  };
  win([11], L(1, 0.55), L(2, 0));
  win([7], L(2, 0.5), L(2, 0.75));
  win([14], L(2, 0.75), L(3, 0));
  win([3], L(3, 0.4), L(3, 0.5));
  win([6], L(3, 0.5), L(3, 0.6));
  win([12], L(3, 0.6), L(3, 0.75));
  win([3, 12], L(3, 0.75), L(4, 0));
  const pairs: [number, number][] = [[1, 4], [1, 8], [1, 16], [2, 8], [2, 16], [4, 16]];
  const pt = [0.25, 0.38, 0.5, 0.65, 0.76, 0.9];
  pairs.forEach((p, k) => win(p, L(6, pt[k]), k < 5 ? L(6, pt[k + 1]) : L(7, 0.2)));
  win([1, 4, 16], L(7, 0.6), L(8, 0));
  const fill = (n: number) => (lit[n] ? C.primary : undefined);
  const out = (n: number) => (n === 6 && f >= L(3, 0.75) && f < L(4, 0) ? 1 : 0);
  const longRing = (n: number) => (f >= L(4, 0.2) && [1, 2, 4, 8, 16].includes(n) && !lit[n] && f < L(8, 0.4) ? C.blue : undefined);
  const early = 1 - ease(f, L(4, 0), 10); // chains 11, 7-14, 3-6-12 lists leave at line 4
  const SX = 940;
  const sizes = [
    { label: 'size 0', y: 250, t: L(5, 0.12), cnt: '1', ct: L(5, 0.3) },
    { label: 'size 1', y: 340, t: L(5, 0.5), cnt: '5', ct: L(5, 0.85) },
    { label: 'size 2', y: 435, t: L(6, 0.2), cnt: '6', ct: L(7, 0.3) },
    { label: 'size 3', y: 630, t: L(7, 0.55), cnt: '1', ct: L(7, 0.85) },
  ];
  const singles = ['1', '2', '4', '8', '16'];
  return (
    <>
      <Stage>
        <Board fill={fill} out={out} ring={longRing} />
        <Badge y={BY(5)} v="2" start={L(1, 0.85)} />
        <Badge y={BY(3)} v="3" start={L(2, 0.9)} />
        <Badge y={BY(1)} v="5" start={L(3, 0.92)} />
        <Badge y={BY(0)} v="13" start={L(8, 0.7)} color={C.green} />
      </Stage>
      <Legend op={1} />
      <Pill x={940} y={110} color={C.violet} style={{ fontSize: 50, ...fadeUp(f, L(0, 0.2)), whiteSpace: 'nowrap' }}>never pick two neighbors</Pill>
      <div style={{ opacity: early }}>
        <SetChip x={SX} y={BY(5)} tex="\{\ \}" start={L(1, 0.3)} size={56} />
        <SetChip x={SX + 130} y={BY(5)} tex="\{11\}" start={L(1, 0.55)} />
        <SetChip x={SX} y={BY(3)} tex="\{\ \}" start={L(2, 0.2)} />
        <SetChip x={SX + 130} y={BY(3)} tex="\{7\}" start={L(2, 0.5)} />
        <SetChip x={SX + 265} y={BY(3)} tex="\{14\}" start={L(2, 0.75)} />
        <SetChip x={SX} y={BY(1)} tex="\{\ \}" start={L(3, 0.28)} />
        <SetChip x={SX + 130} y={BY(1)} tex="\{3\}" start={L(3, 0.4)} />
        <SetChip x={SX + 265} y={BY(1)} tex="\{6\}" start={L(3, 0.5)} />
        <SetChip x={SX + 400} y={BY(1)} tex="\{12\}" start={L(3, 0.6)} />
        <SetChip x={SX + 560} y={BY(1)} tex="\{3, 12\}" start={L(3, 0.75)} color={C.primary} />
      </div>
      {sizes.map((s) => (
        <Text key={s.label} x={SX} y={s.y - 30} w={170} size={48} weight={800} color={C.muted} style={{ ...fadeUp(f, s.t), whiteSpace: 'nowrap' }}>{s.label}</Text>
      ))}
      <SetChip x={1120} y={250} tex="\{\ \}" start={L(5, 0.12)} size={56} />
      {singles.map((v, i) => (
        <SetChip key={v} x={1120 + i * 124} y={340} tex={`\\{${v}\\}`} start={L(5, 0.5 + i * 0.07)} size={48} />
      ))}
      {pairs.map((p, k) => (
        <SetChip key={k} x={1120 + (k % 3) * 215} y={435 + Math.floor(k / 3) * 100} tex={`\\{${p[0]}, ${p[1]}\\}`} start={L(6, pt[k])} size={48} />
      ))}
      <SetChip x={1120} y={630} tex="\{1, 4, 16\}" start={L(7, 0.55)} size={48} />
      {sizes.map((s) => (
        <Text key={s.cnt + s.label} x={1815} y={s.y - 30} w={70} size={56} weight={900} color={C.primary} style={{ ...fadeUp(f, s.ct), whiteSpace: 'nowrap' }}>
          {s.cnt}
        </Text>
      ))}
      <div style={{ position: 'absolute', left: 940, top: 700, opacity: ease(f, L(8, 0.2), 12) }}>
        <Tex tex="1 + 5 + 6 + 1 = 13" size={80} />
      </div>
    </>
  );
};

// ---------- multiply ----------

const ProdRow: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; pill?: { v: string; start: number } }> = ({ x = 940, y, tex, start, size = 68, pill }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={size} />
      {pill && f >= pill.start && (
        <div style={{ background: C.green, color: '#fff', borderRadius: 24, padding: '4px 28px', fontSize: 78, fontWeight: 900, transform: `scale(${pop(f, pill.start)})`, display: 'flex', alignItems: 'center', gap: 18, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>
          <span style={{ fontSize: 50, opacity: 0.85 }}>D</span>
          {pill.v}
        </div>
      )}
    </div>
  );
};

const Multiply: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t: number) => at(scene, i, t);
  const fin = L(5, 0.8);
  return (
    <>
      <Stage>
        <Board />
        <Badge y={BY(0)} v="13" start={L(1, 0.1)} />
        <Badge y={BY(1)} v="5" start={L(1, 0.45)} />
        <Badge y={BY(2)} v="5" start={L(1, 0.65)} />
        <Badge y={BY(3)} v="3" start={L(2, 0.1)} />
        <Badge y={BY(4)} v="3" start={L(2, 0.3)} />
      </Stage>
      <Legend op={1} />
      <Pill x={940} y={110} color={C.violet} style={{ fontSize: 64, ...fadeUp(f, 0), whiteSpace: 'nowrap' }}>multiply the chains</Pill>
      <div style={{ position: 'absolute', left: 810, top: BY(5) - 34, background: C.primary, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 48, fontWeight: 900, opacity: ease(f, L(2, 0.5), 10) }}>2 each</div>
      <ProdRow y={225} tex="5 \times 5 = 25" start={L(1, 0.85)} size={64} />
      <ProdRow y={320} tex="3 \times 3 = 9" start={L(2, 0.5)} size={64} />
      <ProdRow y={415} tex="2 \times 2 \times 2 \times 2 \times 2 = 2^5 = 32" start={L(2, 0.75)} size={56} />
      <ProdRow x={1040} y={520} tex="13 \times 25 = 325" start={L(3, 0.3)} />
      <ProdRow x={1040} y={610} tex="325 \times 9 = 2925" start={L(4, 0.3)} />
      <ProdRow x={1040} y={700} tex="2925 \times 32 =" start={L(5, 0.15)} pill={{ v: '93600', start: fin }} />
      <Sequence from={fin} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={1600} y={740} start={fin} seed={7} />
    </>
  );
};

// ---------- fibonacci shortcut ----------

const Fib: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t: number) => at(scene, i, t);
  const bx = (i: number) => 330 + i * 190;
  const BYY = 230;
  const nums = [1, 2, 4, 8, 16];
  const pulse = 0.5 + 0.5 * Math.sin((f - L(1, 0.2)) / 4);
  const last = f >= L(3, 0) ? 'in' : f >= L(2, 0) ? 'out' : 'q';
  const cx = (i: number) => 470 + i * 190;
  const ways = [2, 3, 5, 8, 13];
  const wayStart = [L(4, 0.5), L(4, 0.85), L(5, 0.15), L(5, 0.5), L(5, 0.85)];
  const YB = 640; // bottom of the ways row
  const plus = [2, 3, 4].map((k) => ({ k, start: wayStart[k] - 18, txt: `${ways[k - 2]} + ${ways[k - 1]}` }));
  const hi13 = ease(f, L(6, 0.4), 10);
  return (
    <>
      <Stage>
        {nums.slice(0, -1).map((n, i) => (
          <Arrow key={n} x1={bx(i)} x2={bx(i + 1)} y={BYY} op={ease(f, L(0, 0.4 + i * 0.1), 10) * (i === 3 && last === 'out' ? 0.3 : 1)} color={i === 3 && last === 'in' ? C.red : C.muted} />
        ))}
        {nums.map((n, i) => {
          const isLast = i === 4;
          return (
            <Bubble
              key={n} x={bx(i)} y={BYY} n={n} stroke={C.primary} op={ease(f, L(0, 0.35 + i * 0.1), 10)}
              out={isLast && last === 'out' ? 1 : 0}
              fill={isLast && last === 'in' ? C.primary : undefined}
              ring={isLast && last === 'q' && f >= L(1, 0.2) ? C.violet : undefined}
              r={isLast && last === 'q' && f >= L(1, 0.2) ? R + 6 * pulse : R}
            />
          );
        })}
        <RedX x={bx(3)} y={BYY} size={54} op={last === 'in' ? ease(f, L(3, 0.45), 8) : 0} />
        {/* braces */}
        {last === 'out' && (
          <path d={`M ${bx(0) - 44} ${BYY + 76} V ${BYY + 96} H ${bx(3) + 44} V ${BYY + 76}`} stroke={C.violet} strokeWidth={8} fill="none" strokeLinecap="round" opacity={ease(f, L(2, 0.2), 10)} />
        )}
        {last === 'in' && (
          <path d={`M ${bx(0) - 44} ${BYY + 76} V ${BYY + 96} H ${bx(2) + 44} V ${BYY + 76}`} stroke={C.violet} strokeWidth={8} fill="none" strokeLinecap="round" opacity={ease(f, L(3, 0.65), 10)} />
        )}
        {/* table */}
        {ways.map((v, i) => (
          <g key={i} opacity={ease(f, i < 2 ? L(4, 0.15 + i * 0.1) : wayStart[i] - 12, 10)}>
            <rect x={cx(i) - 80} y={455} width={160} height={90} rx={18} fill={C.card} stroke={C.line} strokeWidth={4} />
            <text x={cx(i)} y={502} fontFamily={NUNITO} fontWeight={900} fontSize={58} fill={C.ink} textAnchor="middle" dominantBaseline="middle">{i + 1}</text>
          </g>
        ))}
        {ways.map((v, i) => {
          const p = ease(f, wayStart[i], 10);
          return (
            <g key={v} opacity={p}>
              <rect x={cx(i) - 80} y={YB - 90} width={160} height={90} rx={18} fill={i === 4 && hi13 > 0 ? C.green : C.card} stroke={i === 4 && hi13 > 0 ? C.green : C.violet} strokeWidth={5} />
              <text x={cx(i)} y={YB - 43} fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={i === 4 && hi13 > 0 ? '#fff' : C.ink} textAnchor="middle" dominantBaseline="middle">{v}</text>
            </g>
          );
        })}
        {plus.map(({ k, start }) => {
          const o = ease(f, start, 10) * (1 - ease(f, wayStart[k] + 40, 12));
          if (o <= 0) return null;
          const a = cx(k - 2), b = cx(k - 1), c = cx(k);
          return (
            <g key={k} opacity={o} stroke={C.violet} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d={`M ${a} ${YB + 6} v 30 H ${c - 14} v -26`} />
              <path d={`M ${b} ${YB + 6} v 14 H ${c + 14} v -10`} />
              <path d={`M ${c - 14} ${YB + 6} l -8 14 M ${c - 14} ${YB + 6} l 8 14`} />
            </g>
          );
        })}
      </Stage>
      <Text x={110} y={470} w={300} size={48} weight={800} color={C.muted} style={{ opacity: ease(f, L(4, 0.1), 10) }}>length</Text>
      <Text x={110} y={YB - 78} w={300} size={48} weight={800} color={C.muted} style={{ opacity: ease(f, L(4, 0.1), 10) }}>ways</Text>
      {plus.map(({ k, start, txt }) => (
        <Text key={k} x={(cx(k - 2) + cx(k - 1)) / 2} y={YB + 44} w={300} size={52} weight={900} color={C.violet} align="center" style={{ opacity: ease(f, start, 10) * (1 - ease(f, wayStart[k] + 40, 12)), whiteSpace: 'nowrap' }}>
          {txt}
        </Text>
      ))}
      <Pill x={1200} y={BYY - 36} color={C.violet} style={{ fontSize: 50, opacity: fade(f, L(1, 0.15), L(2, 0), 10), whiteSpace: 'nowrap' }}>in or out?</Pill>
      <Text x={(bx(0) + bx(3)) / 2} y={BYY + 110} w={bx(3) - bx(0) + 88} size={50} weight={800} color={C.violet} align="center" style={{ opacity: last === 'out' ? ease(f, L(2, 0.35), 10) : 0 }}>count without it</Text>
      <Text x={(bx(0) + bx(2)) / 2} y={BYY + 110} w={bx(2) - bx(0) + 88} size={50} weight={800} color={C.violet} align="center" style={{ opacity: last === 'in' ? ease(f, L(3, 0.7), 10) : 0, whiteSpace: 'nowrap' }}>two shorter</Text>
      <Text x={1400} y={YB - 100} w={400} size={64} weight={900} color={C.violet} style={{ ...fadeUp(f, L(6, 0.05)), opacity: ease(f, L(6, 0.05), 10) * (1 - 0.0) }}>Fibonacci!</Text>
      <Text x={1315} y={YB - 20} w={540} size={48} weight={800} color={C.green} style={{ opacity: hi13, whiteSpace: 'nowrap' }}>13 = our list for 1 to 16</Text>
      <Card x={1250} y={150} w={600} h={200} border={C.primary} style={{ ...fadeUp(f, L(7, 0.45)) }}>
        <div style={{ position: 'absolute', left: 20, right: 20, top: 26, fontSize: 54, fontWeight: 800, lineHeight: 1.3, textAlign: 'center' }}>
          long chain?<br /><span style={{ color: C.primary }}>use the shortcut</span>
        </div>
      </Card>
    </>
  );
};

// ---------- traps ----------

const TrapHead: React.FC<{ letter: string; value: string; start: number; end: number }> = ({ letter, value, start, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 110, top: 150, opacity: fade(f, start, end, 10), background: C.red, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 62, fontWeight: 900 }}>
      Choice {letter}: {value}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t: number) => at(scene, i, t);
  const T = (a: number, b: number) => (f >= L(a, 0) && f < L(b, 0) ? 1 : 0);
  const ob = (start: number, end: number) => fade(f, start, end, 10);
  const tx = (y: number, tex: string, s: number, e: number, size = 64, extra?: React.CSSProperties) => (
    <div style={{ position: 'absolute', left: 130, top: y, opacity: ob(s, e), whiteSpace: 'nowrap', ...extra }}>
      <Tex tex={tex} size={size} />
    </div>
  );
  return (
    <>
      <TrapHead letter="A" value="27648" start={L(0, 0)} end={L(3, 0)} />
      {tx(270, '6 \\times 4 \\times 4 \\times 3 \\times 3 \\times 32 = 27648', L(1, 0.3), L(3, 0), 72)}
      <Text x={130} y={385} w={1500} size={52} weight={800} color={C.muted} style={{ opacity: ob(L(1, 0.7), L(3, 0)), whiteSpace: 'nowrap' }}>a chain of k numbers gives k + 1 ways: nothing, or one number</Text>
      <SetChip x={130} y={560} tex="\{1, 4\}" start={L(2, 0.1)} color={C.primary} op={ob(L(2, 0.1), L(3, 0))} />
      <SetChip x={400} y={560} tex="\{3, 12\}" start={L(2, 0.25)} color={C.primary} op={ob(L(2, 0.25), L(3, 0))} />
      <Stage>
        <GreenCheck x={355} y={560} op={ob(L(2, 0.2), L(3, 0)) } size={56} />
        <GreenCheck x={680} y={560} op={ob(L(2, 0.35), L(3, 0))} size={56} />
      </Stage>
      <Text x={730} y={528} w={1100} size={54} weight={900} color={C.primary} style={{ opacity: ob(L(2, 0.5), L(3, 0)), whiteSpace: 'nowrap' }}>allowed, but not counted</Text>

      <TrapHead letter="B" value="46800" start={L(3, 0)} end={L(5, 0)} />
      {tx(270, '13 \\times 25 \\times 9 \\times 16 = 46800', L(3, 0.25), L(5, 0), 72)}
      {tx(400, '46800 = 93600 \\div 2', L(3, 0.55), L(5, 0), 64)}
      <div style={{ position: 'absolute', left: 130, top: 540, opacity: ob(L(4, 0.5), L(5, 0)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 28 }}>
        <Tex tex="2^4" size={80} color={C.red} />
        <span style={{ fontSize: 56, fontWeight: 900, color: C.red }}>not</span>
        <Tex tex="2^5" size={80} color={C.primary} />
      </div>

      <TrapHead letter="C" value="72000" start={L(5, 0)} end={L(7, 0)} />
      {tx(270, '10 \\times 25 \\times 9 \\times 32 = 72000', L(5, 0.3), L(7, 0), 72)}
      {tx(390, '1 + 5 + 3 + 1 = 10', L(6, 0.1), L(7, 0), 64)}
      <Text x={130} y={510} w={300} size={48} weight={800} color={C.primary} style={{ opacity: ob(L(6, 0.3), L(7, 0)) }}>counted</Text>
      <Text x={130} y={640} w={300} size={48} weight={800} color={C.red} style={{ opacity: ob(L(6, 0.55), L(7, 0)) }}>missed</Text>
      {[['1, 4', 0.32], ['2, 8', 0.4], ['4, 16', 0.48]].map(([p, t], i) => (
        <SetChip key={p as string} x={420 + i * 250} y={540} tex={`\\{${p}\\}`} start={L(6, t as number)} color={C.primary} op={T(5, 7) * ob(L(6, 0), L(7, 0))} />
      ))}
      {[['1, 8', 0.6], ['1, 16', 0.68], ['2, 16', 0.76]].map(([p, t], i) => (
        <SetChip key={p as string} x={420 + i * 250} y={670} tex={`\\{${p}\\}`} start={L(6, t as number)} color={C.red} bg="#fdeaea" op={0.75 * T(5, 7) * ob(L(6, 0), L(7, 0))} />
      ))}

      <TrapHead letter="E" value="187200" start={L(7, 0)} end={L(8, 0) + 9999} />
      {tx(270, '13 \\times 25 \\times 9 \\times 64 = 187200', L(7, 0.2), 1e9, 72)}
      {tx(400, '187200 = 2 \\times 93600', L(7, 0.4), 1e9, 64)}
      <div style={{ position: 'absolute', left: 130, top: 540, opacity: ob(L(7, 0.6), 1e9), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 28 }}>
        <Tex tex="2^6" size={80} color={C.red} />
        <span style={{ fontSize: 56, fontWeight: 900, color: C.red }}>not</span>
        <Tex tex="2^5" size={80} color={C.primary} />
      </div>
    </>
  );
};

// ---------- variant ----------

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={140} y={190} w={1640} h={260} style={fadeUp(f, 0)}>
        <div style={{ position: 'absolute', left: 40, right: 40, top: 36, fontSize: 52, fontWeight: 700, lineHeight: 1.5, textAlign: 'center' }}>
          Subsets of <Tex tex="\{1, 2, \ldots, 15\}" size={64} /> with no number and its double
        </div>
      </Card>
      <Stage>
        {range(15).map((i) => (
          <Bubble key={i} x={285 + i * 100.7} y={640} n={i + 1} r={42} fs={48} stroke={i % 2 === 0 ? C.violet : C.primary} op={ease(f, at(scene, 0, 0.4 + i * 0.02), 10)} />
        ))}
      </Stage>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t: number) => at(scene, i, t);
  const appear: Record<number, number> = {};
  const set = (nums: number[], i: number, t0: number, dt: number) => nums.forEach((n, k) => (appear[n] = L(i, t0 + k * dt)));
  set([1, 2, 4, 8], 0, 0.04, 0.05);
  set([3, 6, 12], 0, 0.3, 0.05);
  set([5, 10], 0, 0.55, 0.05);
  set([7, 14], 0, 0.75, 0.05);
  set([9, 11, 13, 15], 1, 0.35, 0.12);
  const op = (n: number) => ease(f, appear[n], 10);
  const fin = L(4, 0.94);
  return (
    <>
      <Stage>
        <Board rows={VAR_ROWS} op={op} />
        <Badge y={BY(0)} v="8" start={L(2, 0.15)} x={830} />
        <Badge y={BY(1)} v="5" start={L(2, 0.45)} x={830} />
        <Badge y={BY(2)} v="3" start={L(2, 0.58)} x={830} />
        <Badge y={BY(3)} v="3" start={L(2, 0.7)} x={830} />
      </Stage>
      <Legend op={ease(f, 8, 12)} x={390} y={BY(2) - 25} />
      <div style={{ position: 'absolute', left: 690, top: BY(4) - 38, opacity: ease(f, L(2, 0.8), 10), whiteSpace: 'nowrap' }}>
        <Tex tex="2^4 = 16" size={64} />
      </div>
      <Text x={900} y={BY(0) - 28} w={900} size={48} weight={800} color={C.violet} style={{ opacity: ease(f, L(2, 0.3), 10), whiteSpace: 'nowrap' }}>8 from the Fibonacci table</Text>
      <ProdRow x={1000} y={290} tex="8 \times 5 = 40" start={L(3, 0.1)} />
      <ProdRow x={1000} y={380} tex="3 \times 3 = 9" start={L(3, 0.45)} />
      <ProdRow x={1000} y={470} tex="40 \times 9 = 360" start={L(3, 0.65)} />
      <ProdRow x={1000} y={560} tex="360 \times 16 =" start={L(4, 0.15)} pill={{ v: '5760', start: fin }} />
      <Sequence from={fin} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={1620} y={600} start={fin} seed={11} />
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t: number) => at(scene, i, t);
  const cards = [
    { n: '1', title: 'Split into chains', sub: 'only neighbors clash', start: L(0, 0.35), color: C.primary },
    { n: '2', title: 'Count each chain', sub: 'like a row: Fibonacci', start: L(1, 0.2), color: C.violet },
    { n: '3', title: 'Multiply', sub: 'chains do not affect each other', start: L(2, 0.1), color: C.amber },
  ];
  const out = 1 - ease(f, L(3, 0.05), 10);
  return (
    <>
      <div style={{ opacity: out }}>
        {cards.map((c, i) => (
          <Card key={c.n} x={90 + i * 600} y={190} w={560} h={540} border={c.color} style={fadeUp(f, c.start)}>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 24, textAlign: 'center' }}>
              <div style={{ display: 'inline-flex', width: 84, height: 84, borderRadius: '50%', background: c.color, color: '#fff', fontSize: 56, fontWeight: 900, alignItems: 'center', justifyContent: 'center' }}>{c.n}</div>
              <div style={{ fontSize: 54, fontWeight: 900, marginTop: 14 }}>{c.title}</div>
              <div style={{ fontSize: 44, fontWeight: 700, color: C.muted, marginTop: 6, padding: '0 20px', lineHeight: 1.25 }}>{c.sub}</div>
            </div>
            <svg viewBox="0 0 560 540" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
              {i === 0 && (
                <g>
                  <Bubble x={90} y={400} n={1} stroke={C.primary} r={40} fs={44} />
                  <Arrow x1={90} x2={230} y={400} />
                  <Bubble x={230} y={400} n={2} stroke={C.primary} r={40} fs={44} />
                  <Arrow x1={230} x2={370} y={400} />
                  <Bubble x={370} y={400} n={4} stroke={C.primary} r={40} fs={44} />
                  <Bubble x={90} y={490} n={3} stroke={C.violet} r={32} fs={34} />
                  <Arrow x1={90} x2={230} y={490} />
                  <Bubble x={230} y={490} n={6} stroke={C.violet} r={32} fs={34} />
                </g>
              )}
              {i === 1 && (
                <g>
                  {[2, 3, 5, 8, 13].map((v, k) => (
                    <g key={v}>
                      <rect x={34 + k * 98} y={400} width={86} height={86} rx={16} fill={C.card} stroke={C.violet} strokeWidth={5} />
                      <text x={77 + k * 98} y={445} fontFamily={NUNITO} fontWeight={900} fontSize={v > 9 ? 44 : 50} fill={C.ink} textAnchor="middle" dominantBaseline="middle">{v}</text>
                    </g>
                  ))}
                </g>
              )}
            </svg>
            {i === 2 && (
              <div style={{ position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center' }}>
                <Tex tex="13 \times 5 \times 5 \times \cdots" size={54} />
              </div>
            )}
          </Card>
        ))}
      </div>
      <SignOff start={L(3, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  chains: Chains,
  count: Count,
  multiply: Multiply,
  fib: Fib,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'var-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the chain board with a banned 3 → 6 link, no answer.
export const Thumb: React.FC = () => {
  const x = (i: number) => 60 + i * 148;
  const y = (r: number) => 130 + r * 170;
  const rows: [number[], string][] = [
    [[1, 2, 4, 8, 16], C.primary],
    [[3, 6, 12], C.violet],
    [[5, 10, 20], C.violet],
  ];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['3 and 6?', <span style={{ color: C.red }}>Banned!</span>]}>
      <svg viewBox="0 0 720 520" style={{ width: '100%', height: '100%' }}>
        {rows.map(([nums, col], r) =>
          nums.slice(0, -1).map((a, i) => {
            const bad = r === 1 && i === 0;
            return (
              <g key={a} transform={`translate(0 0)`}>
                <path d={`M ${x(i) + 46} ${y(r)} H ${x(i + 1) - 48}`} stroke={bad ? C.red : C.muted} strokeWidth={bad ? 14 : 9} strokeLinecap="round" />
                <path d={`M ${x(i + 1) - 64} ${y(r) - 16} L ${x(i + 1) - 48} ${y(r)} L ${x(i + 1) - 64} ${y(r) + 16}`} stroke={bad ? C.red : C.muted} strokeWidth={bad ? 14 : 9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            );
          }),
        )}
        {rows.map(([nums, col], r) =>
          nums.map((n, i) => <Bubble key={n} x={x(i)} y={y(r)} n={n} stroke={col} r={40} fs={48} />),
        )}
        <RedX x={(x(0) + x(1)) / 2} y={y(1)} size={44} />
      </svg>
    </ThumbFrame>
  );
};
