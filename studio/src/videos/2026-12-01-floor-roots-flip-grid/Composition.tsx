import { AbsoluteFill, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-floor-roots-flip-grid';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const V = C.violet;
const G = C.primary;
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- DotZoom: the first 20 of the 500 columns, rows 1..10 (maths plane, y up) ----------

const H = [2, 3, 3, 4, 5, 5, 5, 6, 6, 7, 7, 7, 8, 8, 8, 8, 9, 9, 9, 10]; // floor(sqrt(5j)), j = 1..20
const NC = 20;
const NR = 10;

type DZ = {
  ox?: number;
  oy?: number;
  u?: number;
  grow?: number; // frame the columns start drawing (undefined = already drawn)
  hollow?: number | null; // frame the empty spots appear (undefined = with the columns, null = hidden)
  curve?: number | null; // frame the curve starts drawing (null = none)
  rings?: number | null; // frame the two on-curve dots get ringed
  row?: number | null; // row stripe (1..10)
  rowAt?: number;
  rowTags?: number[]; // columns in `row` ringed as empty (amber)
  rowFilled?: number | null; // column in `row` ringed as filled (green)
  col?: number | null; // column stripe (1..20)
  colAt?: number;
  glow?: number | null; // frame empty spots start to glow
  sweep?: number | null; // frame a row band starts sweeping up
  label?: boolean;
  axes?: boolean;
  opacity?: number;
};

const sx = (ox: number, u: number, x: number) => ox + x * u;
const sy = (oy: number, u: number, y: number) => oy - y * u;

const DotZoom: React.FC<DZ> = ({
  ox = 220, oy = 800, u = 38, grow, hollow, curve = null, rings = null, row = null, rowAt = 0, rowTags = [], rowFilled = null,
  col: hc = null, colAt = 0, glow = null, sweep = null, label = true, axes = true, opacity = 1,
}) => {
  const f = useCurrentFrame();
  const r = u * 0.34;
  const colStart = (j: number) => (grow === undefined ? -1000 : grow + (j - 1) * 4);
  const hollowOn = hollow === null ? null : hollow === undefined ? (grow === undefined ? -1000 : grow) : hollow;
  const path = (() => {
    const pts: string[] = [];
    for (let i = 0; i <= 190; i++) {
      const x = 0.2 + (i / 190) * 19.8;
      pts.push(`${i === 0 ? 'M' : 'L'} ${sx(ox, u, x).toFixed(2)} ${sy(oy, u, Math.sqrt(5 * x)).toFixed(2)}`);
    }
    return pts.join(' ');
  })();
  const glowA = glow === null ? 0 : ease(f, glow, 12) * (0.55 + 0.25 * Math.sin((f - glow) / 6));
  const sweepRow = sweep === null || f < sweep ? 0 : Math.min(NR, 1 + Math.floor((f - sweep) / 11));
  return (
    <g opacity={opacity}>
      {axes && (
        <g stroke={C.muted} strokeWidth={4} strokeLinecap="round" opacity={0.7}>
          <line x1={ox} y1={oy} x2={ox + (NC + 0.7) * u} y2={oy} />
          <line x1={ox} y1={oy} x2={ox} y2={oy - (NR + 0.7) * u} />
        </g>
      )}
      {axes && (
        <g fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.muted}>
          <text x={ox + (NC + 1.2) * u} y={oy + 14}>j</text>
          <text x={ox - 14} y={oy - (NR + 1) * u} textAnchor="middle">k</text>
        </g>
      )}
      {label && (
        <text x={ox + u * 1.2} y={oy - (NR + 0.9) * u} fontFamily={NUNITO} fontWeight={700} fontSize={32} fill={C.muted}>
          first 20 of 500 columns
        </text>
      )}
      {/* row / column stripes (behind the dots) */}
      {row !== null && (
        <rect x={sx(ox, u, 0.5)} y={sy(oy, u, row + 0.5)} width={NC * u} height={u} rx={u * 0.3} fill={C.amber} opacity={0.2 * ease(f, rowAt, 12)} stroke={C.amber} strokeWidth={4} strokeOpacity={ease(f, rowAt, 12)} />
      )}
      {hc !== null && (
        <rect x={sx(ox, u, hc - 0.5)} y={sy(oy, u, NR + 0.5)} width={u} height={NR * u} rx={u * 0.3} fill={V} opacity={0.16 * ease(f, colAt, 12)} stroke={V} strokeWidth={4} strokeOpacity={ease(f, colAt, 12)} />
      )}
      {sweepRow > 0 && (
        <rect x={sx(ox, u, 0.5)} y={sy(oy, u, sweepRow + 0.5)} width={NC * u} height={u} rx={u * 0.3} fill={C.amber} opacity={0.22} />
      )}
      {/* hollow (empty) spots */}
      {hollowOn !== null &&
        range(NC).flatMap((jj) =>
          range(NR - H[jj]).map((n) => {
            const k = H[jj] + n + 1;
            const p = ease(f, hollowOn + jj * 3, 10);
            if (p <= 0) return null;
            return (
              <circle key={`h${jj}-${k}`} cx={sx(ox, u, jj + 1)} cy={sy(oy, u, k)} r={r} fill={glowA > 0 ? C.amber : 'none'} fillOpacity={glowA} stroke={glowA > 0 ? C.amber : '#b9bfcc'} strokeWidth={3.5} opacity={p} />
            );
          }),
        )}
      {/* the curve y = sqrt(5x), exact, under the filled dots */}
      {curve !== null && (
        <path d={path} fill="none" stroke={V} strokeWidth={Math.max(4, u * 0.14)} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, curve, 40)} />
      )}
      {/* filled dots */}
      {range(NC).flatMap((jj) =>
        range(H[jj]).map((n) => {
          const k = n + 1;
          const s = Math.min(1.12, pop(f, colStart(jj + 1) + n * 1.5));
          if (s <= 0.01) return null;
          return <circle key={`d${jj}-${k}`} cx={sx(ox, u, jj + 1)} cy={sy(oy, u, k)} r={r * s} fill={G} />;
        }),
      )}
      {/* rings: the on-curve dots (j=5,k=5) and (j=20,k=10) */}
      {rings !== null &&
        [[5, 5], [20, 10]].map(([j, k]) => (
          <circle key={`ring${j}`} cx={sx(ox, u, j)} cy={sy(oy, u, k)} r={r * 1.75 * (1 + 0.1 * Math.sin((f - rings) / 5))} fill="none" stroke={C.amber} strokeWidth={Math.max(5, u * 0.15)} opacity={ease(f, rings, 10)} />
        ))}
      {/* row tags */}
      {row !== null &&
        rowTags.map((j) => (
          <circle key={`rt${j}`} cx={sx(ox, u, j)} cy={sy(oy, u, row)} r={r * 1.6} fill="none" stroke={C.red} strokeWidth={5} opacity={ease(f, rowAt + 6 + j * 8, 10)} />
        ))}
      {row !== null && rowFilled !== null && (
        <circle cx={sx(ox, u, rowFilled)} cy={sy(oy, u, row)} r={r * 1.6} fill="none" stroke={C.green} strokeWidth={6} opacity={ease(f, rowAt + 50, 10)} />
      )}
    </g>
  );
};

// ---------- small helpers ----------

const SUM = T`\lfloor\sqrt{5}\rfloor+\lfloor\sqrt{10}\rfloor+\lfloor\sqrt{15}\rfloor+\cdots+\lfloor\sqrt{2500}\rfloor`;

const Fade: React.FC<{ a: number; b?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ a, b, children, style }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (b === undefined ? 1 : 1 - ease(f, b, 12));
  return o <= 0 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o, transform: `translateY(${(1 - ease(f, a, 14)) * 18}px)`, ...style }}>{children}</div>;
};

const CenterTex: React.FC<{ y: number; tex: string; size?: number; color?: string; x?: number; w?: number; start: number; end?: number }> = ({ y, tex, size = 60, color = C.ink, x = 960, w = 1700, start, end }) => (
  <Fade a={start} b={end}>
    <div style={{ position: 'absolute', left: x - w / 2, width: w, top: y, textAlign: 'center', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  </Fade>
);

const LeftTex: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start: number; end?: number }> = ({ x, y, tex, size = 56, color = C.ink, start, end }) => (
  <Fade a={start} b={end}>
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  </Fade>
);

/** Small rounded tag. */
const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, color = V, size = 44, center, children }) => (
  <Fade a={start}>
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, whiteSpace: 'nowrap' }}>
      <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900 }}>{children}</div>
    </div>
  </Fade>
);

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; stroke?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, end, stroke, children }) => (
  <Fade a={start} b={end}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, boxShadow: '0 8px 28px rgba(30,40,80,0.09)', border: stroke ? `6px solid ${stroke}` : undefined, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{children}</div>
  </Fade>
);

const CHOICES = ['16415', '16435', '16445', '16455', '16465'];

const Chips: React.FC<{ y: number; x0?: number; w?: number; gap?: number; start: (i: number) => number; plusTen?: number }> = ({ y, x0 = 140, w = 240, gap = 110, start, plusTen }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((c, i) => {
        const lit = f >= start(i) && f < start(i) + 50 ? 1 - ease(f, start(i) + 30, 20) : 0;
        return (
          <div key={c} style={{ position: 'absolute', left: x0 + i * (w + gap), top: y, width: w, height: 84, boxSizing: 'border-box', ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 20, border: `5px solid ${lit > 0 ? V : C.line}`, boxShadow: lit > 0 ? `0 0 ${24 * lit}px ${V}` : '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800 }}>
            <span style={{ color: C.muted, fontSize: 34, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
      {plusTen !== undefined &&
        range(4).map((i) => (
          <div key={i} style={{ position: 'absolute', left: x0 + i * (w + gap) + w + gap / 2 - 45, top: y + 14, width: 90, textAlign: 'center', boxSizing: 'border-box', ...fadeUp(f, plusTen + i * 12), background: C.amber, color: '#fff', fontSize: 32, fontWeight: 900, borderRadius: 999, padding: '4px 0', whiteSpace: 'nowrap' }}>
            +10
          </div>
        ))}
    </>
  );
};

/** Box outline (schematic) with a label inside. */
const BoxOutline: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = V }) => {
  const f = useCurrentFrame();
  return <rect x={x} y={y} width={w} height={h} rx={14} fill={color} fillOpacity={0.08 * ease(f, start, 14)} stroke={color} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, 30)} />;
};

const lineY = (f: number, a: number) => ease(f, a, 14);

// ---------- scenes ----------

const Calculator: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`}>
    <rect width={400} height={520} rx={40} fill="#4b5563" />
    <rect x={30} y={36} width={340} height={150} rx={16} fill="#111827" />
    <path d="M 60 50 L 150 112 L 128 140 L 236 172 M 240 50 L 214 118 L 300 150" stroke="#9ca3af" strokeWidth={5} fill="none" strokeLinecap="round" />
    {range(4).flatMap((i) => range(4).map((j) => <rect key={`${i}${j}`} x={36 + i * 86} y={232 + j * 66} width={66} height={48} rx={14} fill={i === 3 ? '#f59f0a' : '#9ca3af'} />))}
  </g>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const dz = { ox: 900, oy: 800, u: 36 };
  return (
    <AbsoluteFill>
      <Stage>
        <g opacity={0.95}>
          <Calculator x={150} y={230} />
        </g>
        <DotZoom {...dz} grow={0} hollow={L1 + 20} label={false} />
        <BoxOutline x={dz.ox + 0.4 * dz.u} y={dz.oy - 10.6 * dz.u} w={20.2 * dz.u} h={10.2 * dz.u} start={L1 + 10} />
      </Stage>
      <CenterTex y={112} tex={T`\lfloor\sqrt5\rfloor+\lfloor\sqrt{10}\rfloor+\lfloor\sqrt{15}\rfloor+\cdots`} size={60} start={14} />
      <Text x={350} y={775} w={400} size={48} align="center" style={{ ...fadeUp(f, 30) }}>500 square roots</Text>
      <Text x={dz.ox + 0.4 * dz.u} y={dz.oy - 12.7 * dz.u} w={760} size={46} color={V} style={{ ...fadeUp(f, L1 + 30) }}>a box of dots</Text>
    </AbsoluteFill>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const L2 = at(scene, 2);
  // which term is being read during line 1
  const t = (f - L1) / scene.lines[1].frames;
  const cur = f < L1 || t > 0.97 ? -1 : t < 0.2 ? 0 : t < 0.38 ? 1 : t < 0.56 ? 2 : t < 0.7 ? 3 : 4;
  const fl = f >= L2 + 6 ? G : 'inherit';
  const fb = (s: string) => `{\\color{${fl === 'inherit' ? '#333333' : fl}}${s}}`;
  const term = (i: number, s: string) => (cur === i ? col(V, s) : s);
  const sum = [
    term(0, `${fb('\\lfloor')}\\sqrt{5}${fb('\\rfloor')}`),
    term(1, `${fb('\\lfloor')}\\sqrt{10}${fb('\\rfloor')}`),
    term(2, `${fb('\\lfloor')}\\sqrt{15}${fb('\\rfloor')}`),
    term(3, '\\cdots'),
    term(4, `${fb('\\lfloor')}\\sqrt{2500}${fb('\\rfloor')}`),
  ].join('+');
  const n500 = f >= L2 + Math.round(scene.lines[2].frames * 0.55) ? col(C.amber, '500') : '500';
  return (
    <AbsoluteFill>
      <Text x={160} y={118} w={1000} size={44} color={C.muted} style={{ ...fadeUp(f, 4) }}>AMC 10-style question</Text>
      <Card x={90} y={190} w={1740} h={210} start={4}>
        <Tex tex={sum} size={64} />
      </Card>
      <CenterTex y={430} tex={T`\text{sum of }\lfloor\sqrt{5j}\rfloor\text{ for }j=1,2,\ldots,${n500}`} size={56} start={24} />
      <CenterTex y={560} tex={T`\lfloor x\rfloor=x\text{ rounded down to a whole number}`} size={52} color={C.muted} start={L2} />
      <Chips y={700} start={(i) => [at(scene, 3, 0.02), at(scene, 3, 0.5), at(scene, 4, 0.02), at(scene, 4, 0.5), at(scene, 5, 0.02)][i]} />
    </AbsoluteFill>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const L2 = at(scene, 2);
  return (
    <AbsoluteFill>
      <CenterTex y={125} tex={SUM} size={52} color={C.muted} start={0} />
      <CenterTex y={285} tex={T`\sqrt5\approx2.24`} size={96} start={L1 + 30} />
      <CenterTex y={445} tex={T`\lfloor\sqrt5\rfloor=${col(G, '2')}`} size={110} start={L1 + 110} />
      <Fade a={L1 + 110}>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <path d="M 1270 360 C 1330 400 1330 470 1270 520" stroke={C.amber} strokeWidth={8} fill="none" strokeLinecap="round" />
        </svg>
        <Text x={1350} y={420} w={500} size={48} color={C.amber}>round down</Text>
      </Fade>
      <Chips y={700} start={(i) => L2 + 6 + i * 8} plusTen={L2 + 60} />
      {f > L2 + 60 && <Text x={160} y={625} w={1500} size={48} color={C.muted} style={{ ...fadeUp(f, L2 + 60) }}>each choice is 10 more than the one before</Text>}
    </AbsoluteFill>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <CenterTex y={130} tex={SUM} size={56} start={0} />
    <Countdown scene={scene} seconds={5} x={960} y={640} tick={TICK} />
  </AbsoluteFill>
);

// number-line helpers
const NumLineTicks: React.FC<{ y: number; x: (n: number) => number; from: number; to: number; step: number; o?: number }> = ({ y, x, from, to, step, o = 1 }) => (
  <g opacity={o}>
    <line x1={x(from) - 40} y1={y} x2={x(to) + 40} y2={y} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
    {range(Math.floor((to - from) / step) + 1).map((i) => (
      <line key={i} x1={x(from + i * step)} y1={y - 14} x2={x(from + i * step)} y2={y + 14} stroke={C.muted} strokeWidth={4} />
    ))}
  </g>
);

const Square: React.FC<{ x: number; y: number; n: number; o: number; up?: number }> = ({ x, y, n, o, up = 80 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <line x1={x} y1={y} x2={x} y2={y - up} stroke={V} strokeWidth={8} strokeLinecap="round" />
      <text x={x} y={y - up - 14} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={V}>{n}</text>
    </g>
  );

const Gaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = (n: number) => 160 + (n - 45) * 80;
  const y = 470;
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <AbsoluteFill>
      <Stage>
        <NumLineTicks y={y} x={X} from={45} to={65} step={5} o={ease(f, 4, 16)} />
        {[45, 50, 55, 60, 65].map((n, i) => (
          <text key={n} x={X(n)} y={y + 64} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.muted} opacity={ease(f, 8 + i * 6, 12)}>{n}</text>
        ))}
        <rect x={X(49)} y={y - 70} width={X(64) - X(49)} height={70} fill={V} opacity={0.16 * ease(f, L(1, 0.1), 20)} />
        <Square x={X(49)} y={y} n={49} o={ease(f, L(0, 0.4), 12)} />
        <Square x={X(64)} y={y} n={64} o={ease(f, L(0, 0.6), 12)} />
        {[50, 55, 60].map((n, i) => {
          const s = pop(f, L(2, 0.42 + i * 0.2));
          return s > 0.01 ? <circle key={n} cx={X(n)} cy={y} r={24 * Math.min(1.1, s)} fill={G} /> : null;
        })}
      </Stage>
      <CenterTex y={190} tex={T`\lfloor\sqrt n\rfloor=7\iff 49\le n<64`} size={68} start={L(1, 0.1)} />
      <Tag x={X(55)} y={y + 100} center color={G} size={52} start={L(3, 0.1)}>7 appears 3 times</Tag>
      <CenterTex y={715} tex={T`\text{value }m:\ \text{count}=\text{multiples of 5 from }m^2`} size={52} start={L(3, 0.4)} />
      <CenterTex y={785} tex={T`\text{up to just below }(m+1)^2`} size={52} start={L(3, 0.55)} />
    </AbsoluteFill>
  );
};

const GAPS5 = [
  { lo: 25, hi: 36, v: 5, ms: [25, 30, 35] },
  { lo: 36, hi: 49, v: 6, ms: [40, 45] },
  { lo: 49, hi: 64, v: 7, ms: [50, 55, 60] },
  { lo: 64, hi: 81, v: 8, ms: [65, 70, 75, 80] },
  { lo: 81, hi: 100, v: 9, ms: [85, 90, 95] },
];

const Block: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = (n: number) => 160 + (n - 25) * (1600 / 75);
  const y = 430;
  const L = (i: number, t = 0) => at(scene, i, t);
  const SQ = [25, 36, 49, 64, 81, 100];
  const bandCol = [V, G];
  const mult = range(16).map((i) => 25 + i * 5);
  // the time each gap is "read": gap 0 on line 1, gaps 1..4 on line 2
  const readAt = [L(1, 0.15), L(2, 0.15), L(2, 0.38), L(2, 0.62), L(2, 0.84)];
  return (
    <AbsoluteFill>
      <Stage>
        {GAPS5.map((g, i) => (
          <rect key={i} x={X(g.lo)} y={y - 20} width={X(g.hi) - X(g.lo)} height={110} fill={bandCol[i % 2]} opacity={0.14 * ease(f, L(0, 0.35 + i * 0.1), 14)} />
        ))}
        <NumLineTicks y={y} x={X} from={25} to={100} step={5} o={ease(f, 4, 16)} />
        {SQ.map((n, i) => (
          <Square key={n} x={X(n)} y={y} n={n} o={ease(f, L(0, 0.1 + i * 0.11), 12)} up={74} />
        ))}
        {mult.map((n) => {
          const gi = GAPS5.findIndex((g) => n >= g.lo && n < g.hi);
          const on = gi >= 0 && f >= readAt[gi] + (GAPS5[gi].ms.indexOf(n)) * 9;
          const s = on ? Math.min(1.1, pop(f, readAt[gi] + GAPS5[gi].ms.indexOf(n) * 9)) : 0;
          return (
            <g key={n}>
              <circle cx={X(n)} cy={y} r={on ? 17 * s : 10} fill={on ? G : '#b9bfcc'} />
              <text x={X(n)} y={y + 78} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={44} fill={n === 100 ? '#b9bfcc' : on ? C.ink : C.muted} opacity={ease(f, 8, 12)}>{n}</text>
            </g>
          );
        })}
      </Stage>
      {GAPS5.map((g, i) => (
        <Tag key={i} x={(X(g.lo) + X(g.hi)) / 2 - 3} y={600} center color={bandCol[i % 2]} size={52} start={readAt[i] + g.ms.length * 9}>
          {g.v} ×{g.ms.length}
        </Tag>
      ))}
      <CenterTex y={730} tex={T`\text{values }\ 5,\ 6,\ 7,\ 8,\ 9\qquad\text{counts }\ 3,\ 2,\ 3,\ 4,\ 3`} size={56} start={L(2, 0.9)} />
    </AbsoluteFill>
  );
};

const Cell: React.FC<{ x: number; y: number; w?: number; start: number; color?: string; fill?: string; children: React.ReactNode }> = ({ x, y, w = 110, start, color = C.ink, fill = C.card, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 70, ...fadeUp(f, start, 10), background: fill, borderRadius: 16, boxShadow: '0 3px 10px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color }}>
      {children}
    </div>
  );
};

const Pattern: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const lx = 270; // left table cells start
  const rx = 1060;
  const cnt1 = [3, 2, 3, 4, 3];
  const cnt2 = [5, 4, 5, 6, 5];
  return (
    <AbsoluteFill>
      <LeftTex x={150} y={130} tex={T`m:\ (m+1)^2-m^2=2m+1`} size={56} start={4} />
      <LeftTex x={150} y={225} tex={T`m+5:\ (m+6)^2-(m+5)^2=2m+11`} size={56} start={L(0, 0.35)} />
      <Tag x={1450} y={232} color={C.amber} size={52} start={L(0, 0.7)}>+10</Tag>
      <LeftTex x={150} y={325} tex={T`\text{ends move by }10m+25\text{ and }10m+35`} size={56} start={L(1, 0.05)} />
      {/* left table */}
      <Text x={90} y={455} w={190} size={38} color={C.muted} style={{ ...fadeUp(f, L(0, 0.5)) }}>values</Text>
      <Text x={90} y={535} w={190} size={38} color={C.muted} style={{ ...fadeUp(f, L(0, 0.5)) }}>counts</Text>
      {range(5).map((i) => (
        <div key={`a${i}`}>
          <Cell x={lx + i * 120} y={440} start={L(0, 0.5)} color={V} fill={C.violetSoft}>{5 + i}</Cell>
          <Cell x={lx + i * 120} y={520} start={L(0, 0.55)}>{cnt1[i]}</Cell>
        </div>
      ))}
      <Tag x={970} y={490} center color={C.amber} size={46} start={L(1, 0.5)}>+2</Tag>
      <Fade a={L(1, 0.5)}>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <path d="M 900 600 L 1030 600" stroke={C.amber} strokeWidth={8} strokeLinecap="round" />
          <path d="M 1010 580 L 1034 600 L 1010 620" stroke={C.amber} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Fade>
      {/* right table */}
      <Text x={rx - 190 + 30} y={455} w={190} size={38} color={C.muted} style={{ ...fadeUp(f, L(1, 0.6)), display: 'none' }}>values</Text>
      {range(5).map((i) => (
        <div key={`b${i}`}>
          <Cell x={rx + i * 120} y={440} start={L(1, 0.6)} color={V} fill={C.violetSoft} w={112}>{10 + i}</Cell>
          <Cell x={rx + i * 120} y={520} start={L(2, 0.1 + i * 0.16)} w={112} color={C.green}>{cnt2[i]}</Cell>
        </div>
      ))}
      <LeftTex x={150} y={625} tex={T`\sqrt5,\sqrt{10},\sqrt{15},\sqrt{20}\to2,3,3,4`} size={56} start={L(3, 0.05)} />
      <LeftTex x={150} y={715} tex={T`2+3+3+4=${col(G, '12')}`} size={72} start={L(3, 0.6)} />
    </AbsoluteFill>
  );
};

const Balance: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const vals = [5, 6, 7, 8, 9];
  const cnt = [3, 2, 3, 4, 3];
  const cx = (i: number) => 250 + i * 170;
  const base = 620;
  const relabel = ease(f, L(0, 0.5), 14);
  const dev = [-2, -1, 0, 1, 2];
  return (
    <AbsoluteFill>
      <Stage>
        {/* seesaw */}
        <polygon points={`${cx(2) - 50},700 ${cx(2) + 50},700 ${cx(2)},650`} fill={C.muted} opacity={0.8} />
        <rect x={cx(0) - 100} y={base + 8} width={cx(4) - cx(0) + 200} height={22} rx={11} fill="#6b7280" />
        {vals.map((v, i) =>
          range(cnt[i]).map((n) => {
            const glow = (i === 0 || i === 4) && f >= L(2, 0.1) && f < L(3, 0);
            const glow2 = (i === 1 || i === 3) && f >= L(3, 0.1) && f < L(4, 0);
            return (
              <g key={`${i}-${n}`} opacity={ease(f, 6 + i * 6 + n * 3, 10)}>
                <rect x={cx(i) - 60} y={base - (n + 1) * 82} width={120} height={74} rx={14} fill={glow || glow2 ? C.amber : relabel > 0.5 ? C.violetSoft : C.primarySoft} stroke={glow || glow2 ? C.amber : relabel > 0.5 ? V : G} strokeWidth={4} fillOpacity={glow || glow2 ? 0.45 : 1} />
                <text x={cx(i)} y={base - (n + 1) * 82 + 38} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={50} fill={relabel > 0.5 ? V : C.ink}>{relabel > 0.5 ? 7 : v}</text>
              </g>
            );
          }),
        )}
        {vals.map((v, i) => (
          <text key={v} x={cx(i)} y={base + 130} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.muted}>{v}</text>
        ))}
      </Stage>
      {/* deviation tags */}
      <Tag x={cx(0)} y={base - 3 * 82 - 70} center color={C.red} size={48} start={L(2, 0.15)}>−2 ×3</Tag>
      <Tag x={cx(4)} y={base - 3 * 82 - 70} center color={G} size={48} start={L(2, 0.3)}>+2 ×3</Tag>
      <Tag x={cx(1)} y={base - 2 * 82 - 70} center color={C.red} size={48} start={L(3, 0.2)}>−1 ×2</Tag>
      <Tag x={cx(3)} y={base - 4 * 82 - 70} center color={G} size={48} start={L(3, 0.45)}>+1 ×4</Tag>
      {/* right panel */}
      <LeftTex x={1150} y={140} tex={T`15\text{ numbers}`} size={56} color={C.muted} start={L(1, 0.05)} />
      <LeftTex x={1150} y={220} tex={T`7\times15=105`} size={72} start={L(1, 0.4)} />
      <LeftTex x={1150} y={350} tex={T`5,\,9:\ -6+6=0`} size={56} start={L(2, 0.35)} />
      <LeftTex x={1150} y={450} tex={T`6,\,8:\ -2+4=+2`} size={56} start={L(3, 0.55)} />
      <LeftTex x={1150} y={580} tex={T`105+2=${col(G, '107')}`} size={72} start={L(4, 0.1)} />
      <Text x={1150} y={700} w={700} size={40} color={C.muted} style={{ ...fadeUp(f, L(4, 0.5)) }}>every count grew by 2, so every block gets the same +2</Text>
    </AbsoluteFill>
  );
};

const BLOCKS = range(10).map((i) => {
  if (i === 0) return { lo: 0, hi: 4, tex: T`0\text{–}4:\ `, expr: '', mid: 0, size: 0, total: 12 };
  const mid = 7 + 5 * (i - 1);
  const size = 15 + 10 * (i - 1);
  return { lo: 5 * i, hi: 5 * i + 4, tex: `${5 * i}\\text{–}${5 * i + 4}:\\ `, expr: `${mid}\\times${size}+2`, mid, size, total: mid * size + 2 };
});
const RUN = BLOCKS.reduce<number[]>((a, b) => [...a, (a[a.length - 1] ?? 0) + b.total], []);

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const exprAt = (i: number) => L(1, 0.04 + 0.085 * i);
  const resAt = (i: number) => L(2, 0.03 + 0.085 * i);
  const shown = BLOCKS.map((_, i) => f >= resAt(i)).filter(Boolean).length;
  const running = shown ? RUN[shown - 1] : 0;
  return (
    <AbsoluteFill>
      <CenterTex y={105} tex={T`\text{block total}=\text{middle}\times\text{size}+2`} size={58} start={2} />
      {BLOCKS.map((b, i) => {
        const x = i < 5 ? 90 : 1000;
        const y = 205 + (i % 5) * 70;
        const hasRes = f >= resAt(i);
        const tex = i === 0 ? `${b.tex}${hasRes ? '12' : ''}` : `${b.tex}${b.expr}${hasRes ? `=${b.total}` : ''}`;
        const start = i === 0 ? L(2, 0.0) : exprAt(i - 1);
        return <LeftTex key={i} x={x} y={y} tex={tex} size={50} start={start} color={hasRes ? C.ink : C.muted} />;
      })}
      <Fade a={L(2, 0.0)}>
        <div style={{ position: 'absolute', left: 90, top: 585, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 800, color: C.ink }}>
          total so far: <span style={{ color: V, fontWeight: 900, fontSize: 64 }}>{running}</span>
        </div>
      </Fade>
      <LeftTex x={960} y={585} tex={T`\lfloor\sqrt{2500}\rfloor=50`} size={58} start={L(3, 0.1)} />
      <LeftTex x={90} y={705} tex={T`16395+50=${col(C.green, '16445')}`} size={80} start={L(4, 0.15)} />
      <Answer x={1620} y={745} value="C" start={L(4, 0.95)} chime={CHIME} />
    </AbsoluteFill>
  );
};

// ----- Solution 2 -----

const Dots2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <AbsoluteFill>
      <Stage>
        <DotZoom grow={4} hollow={L(0, 0.6)} col={L(1, 0.05) <= f ? 7 : null} colAt={L(1, 0.05)} glow={L(3, 0.1)} sweep={L(3, 0.2)} />
        <BoxOutline x={1080} y={330} w={760} h={80} start={L(2, 0.05)} />
        <rect x={1080} y={330} width={46} height={80} rx={12} fill={V} opacity={0.55 * ease(f, L(2, 0.2), 12)} />
      </Stage>
      <CenterTex y={140} x={1470} w={800} tex={T`\text{column }7:\ \lfloor\sqrt{35}\rfloor=5\text{ dots}`} size={52} start={L(1, 0.15)} end={L(2, 0)} />
      <Fade a={L(1, 0.4)} b={L(2, 0)}>
        <Text x={1460} y={240} w={800} size={48} color={V} align="center">√35 is about 5.9</Text>
      </Fade>
      <CenterTex y={150} x={1470} w={800} tex={T`500\text{ columns, at most }50\text{ tall}`} size={48} start={L(2, 0.1)} />
      <CenterTex y={440} x={1470} w={800} tex={T`500\times50=25000\text{ spots}`} size={56} start={L(2, 0.35)} />
      <Fade a={L(2, 0.25)}>
        <Text x={1460} y={252} w={760} size={34} color={C.muted} align="center">the box (not to scale)</Text>
      </Fade>
      <Fade a={L(3, 0.1)}>
        <Text x={1460} y={570} w={800} size={52} color={C.amber} align="center">count the empty spots</Text>
        <Text x={1460} y={650} w={800} size={44} color={C.muted} align="center">row by row</Text>
      </Fade>
    </AbsoluteFill>
  );
};

const Rows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <AbsoluteFill>
      <Stage>
        <DotZoom grow={undefined} curve={0} row={4} rowAt={L(1, 0.02)} rowTags={[1, 2, 3]} rowFilled={4} />
      </Stage>
      <LeftTex x={1040} y={105} tex={T`\text{row }k\text{ is empty at column }j`} size={50} start={L(0, 0.1)} />
      <LeftTex x={1040} y={175} tex={T`\iff\ 5j<k^2`} size={56} start={L(0, 0.5)} />
      <LeftTex x={1040} y={330} tex={T`j=1,2,3:\ 5j=5,10,15<16`} size={52} start={L(1, 0.3)} color={C.red} />
      <LeftTex x={1040} y={410} tex={T`j=4:\ 5j=20\ge16\to\text{filled}`} size={52} start={L(1, 0.55)} color={C.green} />
      <Tag x={1040} y={480} color={C.amber} size={52} start={L(1, 0.75)}>3 empty in row 4</Tag>
      <LeftTex x={1040} y={240} tex={T`5j\le k^2-1`} size={52} start={L(2, 0.0)} />
      <Text x={1380} y={256} w={480} size={40} color={C.muted} style={{ ...fadeUp(f, L(2, 0.0)) }}>(whole numbers)</Text>
      <LeftTex x={1040} y={575} tex={T`\left\lfloor\dfrac{k^2-1}{5}\right\rfloor`} size={60} start={L(2, 0.15)} />
      <LeftTex x={1060} y={740} tex={T`k=4:\ \lfloor15\div5\rfloor=3`} size={52} start={L(2, 0.55)} />
    </AbsoluteFill>
  );
};

const Table2: React.FC<{ x: number; y: number; start: number; label: string; vals: (string | number)[]; color?: string }> = ({ x, y, start, label, vals, color }) => (
  <>
    <Text x={x} y={y + 12} w={400} size={40} color={C.muted} style={{ whiteSpace: 'nowrap' }}>{label}</Text>
    {vals.map((v, i) => (
      <Cell key={i} x={x + 400 + i * 120} y={y} start={start + i * 6} color={color}>{v}</Cell>
    ))}
  </>
);

const Sum2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = L(4, 0);
  const upper = 1 - ease(f, end, 12);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', inset: 0, opacity: upper }}>
        <LeftTex x={90} y={105} tex={T`1^2+2^2+\cdots+50^2=\dfrac{50\cdot51\cdot101}{6}=42925`} size={54} start={4} />
        <LeftTex x={90} y={215} tex={T`42925-50\quad\text{(one 1 taken from each row)}`} size={50} start={L(0, 0.55)} />
        <div style={{ opacity: ease(f, L(1, 0.02), 12) }}>
          <Table2 x={90} y={290} start={L(1, 0.05)} label="k" vals={[1, 2, 3, 4, 5]} color={V} />
          <Table2 x={90} y={365} start={L(1, 0.18)} label="k² − 1" vals={[0, 3, 8, 15, 24]} />
          <Table2 x={90} y={440} start={L(1, 0.3)} label="left over" vals={[0, 3, 3, 0, 4]} color={C.red} />
        </div>
        <LeftTex x={90} y={522} tex={T`0+3+3+0+4=10,\quad10\times10=100`} size={54} start={L(1, 0.75)} />
        <LeftTex x={90} y={605} tex={T`\dfrac{42925-50-100}{5}=8555`} size={60} start={L(2, 0.35)} />
      </div>
      <LeftTex x={90} y={715} tex={T`25000-8555=${col(C.green, '16445')}`} size={68} start={L(3, 0.1)} />
      <Check x={1130} y={730} start={L(3, 0.55)}>Same answer!</Check>
      <LeftTex x={1180} y={300} tex={T`k=6,7,\ldots\text{ repeat:}`} size={48} start={L(1, 0.6)} end={end} />
      <LeftTex x={1180} y={370} tex={T`(k+5)^2-k^2=10k+25`} size={48} start={L(1, 0.65)} end={end} />
      <LeftTex x={1180} y={440} tex={T`\text{a multiple of }5`} size={48} start={L(1, 0.7)} end={end} />
      {/* chime at the end of line 3 */}
      <Answer x={-500} y={-500} value="" start={L(3, 0.97)} chime={CHIME} />
      <div style={{ position: 'absolute', left: 120, top: 190, opacity: ease(f, end + 6, 12) }}>
        <Pill x={0} y={0} color={G} style={{ position: 'relative', fontSize: 52, display: 'inline-block' }}>short list → count the values</Pill>
      </div>
      <div style={{ position: 'absolute', left: 120, top: 340, opacity: ease(f, end + 40, 12) }}>
        <Pill x={0} y={0} color={V} style={{ position: 'relative', fontSize: 52, display: 'inline-block' }}>long list → flip, count rows</Pill>
      </div>
    </AbsoluteFill>
  );
};

const TRAPS = [
  { k: 'A', v: '16415', l1: T`\sum k^2\div5=8585`, l2: T`25000-8585=16415` },
  { k: 'B', v: '16435', l1: T`\sum\lfloor k^2\div5\rfloor=8565`, l2: T`25000-8565=16435` },
  { k: 'D', v: '16455', l1: T`8565-10-10=8545`, l2: T`25000-8545=16455` },
  { k: 'E', v: '16465', l1: T`8565-30=8535`, l2: T`25000-8535=16465` },
];

const TrapCard: React.FC<{ i: number; y: number; start: number }> = ({ i, y, start }) => {
  const t = TRAPS[i];
  return (
    <Card x={50} y={y} w={960} h={150} start={start} stroke={C.red}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 26, width: '100%', paddingLeft: 22 }}>
        <div style={{ background: C.red, color: '#fff', borderRadius: 18, padding: '8px 18px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>
          {t.k} <span style={{ fontSize: 40 }}>{t.v}</span>
        </div>
        <div style={{ whiteSpace: 'nowrap', lineHeight: 1.1 }}>
          <div><Tex tex={t.l1} size={48} /></div>
          <div><Tex tex={t.l2} size={48} /></div>
        </div>
      </div>
    </Card>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const dzOpacity = ease(f, L(3, 0.0), 12) * (1 - ease(f, L(4, 0.0), 12));
  return (
    <AbsoluteFill>
      <TrapCard i={0} y={150} start={L(1, 0.08)} />
      <TrapCard i={1} y={320} start={L(2, 0.08)} />
      <TrapCard i={2} y={490} start={L(4, 0.1)} />
      <TrapCard i={3} y={660} start={L(4, 0.5)} />
      {/* right side */}
      <Fade a={L(0, 0.2)} b={L(3, 0)}>
        <Text x={1460} y={200} w={800} size={52} align="center" color={C.red}>every wrong choice is a slip in the empty-spot count</Text>
      </Fade>
      <CenterTex y={470} x={1460} w={800} tex={T`\text{answer}=25000-\text{empty spots}`} size={50} start={L(0, 0.6)} end={L(3, 0)} />
      <Stage>
        <DotZoom ox={1100} oy={800} u={38} curve={0} rings={L(3, 0.45)} opacity={dzOpacity} label={false} />
      </Stage>
      <Fade a={L(3, 0.1)} b={L(4, 0)}>
        <Text x={1460} y={150} w={800} size={46} align="center" color={V}>on the curve = filled, not empty</Text>
        <div style={{ position: 'absolute', left: 1060, width: 800, top: 215, textAlign: 'center', whiteSpace: 'nowrap' }}>
          <Tex tex={T`k=5,10,\ldots,50:\ 10\text{ rows}`} size={48} />
        </div>
      </Fade>
      <CenterTex y={310} x={1460} w={800} tex={T`8565-10=8555`} size={64} start={L(3, 0.7)} end={L(4, 0)} />
      <Card x={1040} y={170} w={840} h={230} start={L(4, 0.78)} stroke={C.green}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 18, padding: '8px 18px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>
            C <span style={{ fontSize: 40 }}>16445</span>
          </div>
          <div style={{ whiteSpace: 'nowrap', lineHeight: 1.1 }}>
            <div><Tex tex={T`8565-10=8555`} size={48} /></div>
            <div><Tex tex={T`25000-8555=16445`} size={48} /></div>
          </div>
        </div>
      </Card>
    </AbsoluteFill>
  );
};

const VARSUM = T`\lfloor\sqrt2\rfloor+\lfloor\sqrt4\rfloor+\lfloor\sqrt6\rfloor+\cdots+\lfloor\sqrt{100}\rfloor`;

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  return (
    <AbsoluteFill>
      <Pill x={160} y={150} color={V} style={{ ...fadeUp(f, 4) }}>Your turn</Pill>
      <Card x={90} y={270} w={1740} h={210} start={at(scene, 0, 0.4)}>
        <Tex tex={VARSUM} size={64} />
      </Card>
      <CenterTex y={530} tex={T`\text{sum of }\lfloor\sqrt{2j}\rfloor\text{ for }j=1,2,\ldots,50`} size={58} start={at(scene, 0, 0.3)} />
      <CenterTex y={670} tex={T`\sqrt2,\ \sqrt4,\ \sqrt6,\ \ldots,\ \sqrt{100}`} size={56} color={C.muted} start={L1} />
    </AbsoluteFill>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <CenterTex y={130} tex={VARSUM} size={56} start={0} />
    <Countdown scene={scene} seconds={5} x={960} y={640} tick={TICK} />
  </AbsoluteFill>
);

const EMPTY2 = range(10).map((i) => Math.floor(((i + 1) ** 2 - 1) / 2));

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <AbsoluteFill>
      <Stage>
        <BoxOutline x={110} y={170} w={750} h={150} start={L(0, 0.1)} />
      </Stage>
      <Fade a={L(0, 0.3)}>
        <Text x={485} y={218} w={750} size={52} align="center" color={V}>50 columns × 10 rows</Text>
      </Fade>
      <LeftTex x={950} y={200} tex={T`50\times10=500`} size={64} start={L(0, 0.4)} />
      <LeftTex x={1500} y={150} tex={T`\left\lfloor\dfrac{k^2-1}{2}\right\rfloor`} size={64} start={L(1, 0.2)} />
      <Text x={60} y={412} w={300} size={38} color={C.muted} style={{ ...fadeUp(f, L(2, 0)) }}>row k</Text>
      <Text x={60} y={492} w={300} size={38} color={C.muted} style={{ ...fadeUp(f, L(2, 0)) }}>empty</Text>
      {range(10).map((i) => (
        <div key={i}>
          <Cell x={250 + i * 160} y={400} w={140} start={L(2, 0.02 + i * 0.01)} color={V} fill={C.violetSoft}>{i + 1}</Cell>
          <Cell x={250 + i * 160} y={480} w={140} start={L(2, 0.05 + i * 0.085)}>{EMPTY2[i]}</Cell>
        </div>
      ))}
      <LeftTex x={110} y={600} tex={T`0+1+4+\cdots+49=185`} size={58} start={L(3, 0.05)} />
      <LeftTex x={110} y={695} tex={T`500-185=${col(C.green, '315')}`} size={76} start={L(3, 0.55)} />
      <Answer x={1640} y={745} value="315" start={L(3, 0.97)} chime={CHIME} />
    </AbsoluteFill>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <AbsoluteFill>
      <Card x={90} y={150} w={1740} h={200} start={4}>
        <div style={{ textAlign: 'center', fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>
          Rounded-down roots add up to the <span style={{ color: G }}>dots under the curve</span>.
          <br />
          Flip it: <span style={{ color: V }}>25000 − empty spots</span>, row by row.
        </div>
      </Card>
      <Stage>
        <DotZoom curve={0} rings={L(1, 0.3)} grow={undefined} />
      </Stage>
      <Fade a={L(1, 0.3)}>
        <Text x={1040} y={470} w={800} size={56} weight={900} color={C.amber}>on the curve = filled</Text>
        <Text x={1040} y={560} w={800} size={44} color={C.muted}>rows k = 5, 10, …, 50 each have one</Text>
      </Fade>
      <SignOff start={L(2, 0.1)} text="See you at the next one!" />
    </AbsoluteFill>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-gaps': Gaps,
  'sol1-block': Block,
  'sol1-pattern': Pattern,
  'sol1-balance': Balance,
  'sol1-total': Total,
  'sol2-dots': Dots2,
  'sol2-rows': Rows,
  'sol2-sum': Sum2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): "Flip It Sideways!" + the dot columns, the curve, a rotate arrow and one row stripe. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Flip It', <span style={{ color: V }}>Sideways!</span>]}>
    <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
      <DotZoom ox={14} oy={520} u={30} label={false} axes={false} curve={-100} row={4} rowAt={-100} />
      <path d="M 60 220 C 130 60 440 40 560 190" stroke={C.amber} strokeWidth={16} fill="none" strokeLinecap="round" />
      <path d="M 520 190 L 566 198 L 552 150" stroke={C.amber} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </ThumbFrame>
);

export type { Scene };
