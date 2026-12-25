import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-juice-three-rounds';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const NEVER = 99999;
const c01 = (x: number) => Math.max(0, Math.min(1, x));
const JUICE = '#ff8a1f';
const WATER = '#4aa3f7';
const PURPLE = C.violet;

// ---------- bottle figure (volumes to scale: 360 px per liter, floor y = 780) ----------
const FLOOR = 780;
const PXL = 360;
const TOP = 290; // straight sides up to here (5/4 L and 4/3 L fit)
const AX = 310;
const BX = 750;

const mixCol = (fr: number) => {
  const a = [74, 163, 247];
  const b = [255, 138, 31];
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * fr)).join(',')})`;
};

type Layer = { L: number; frac: number };

const outline = (cx: number) =>
  `M${cx - 130},${FLOOR} L${cx - 130},${TOP} L${cx - 60},235 L${cx - 60},200 L${cx + 60},200 L${cx + 60},235 L${cx + 130},${TOP} L${cx + 130},${FLOOR} Z`;

const Bottle: React.FC<{ id: string; cx: number; layers: Layer[]; label?: string; labelSize?: number; cup?: number; numbered?: boolean; glow?: number }> = ({
  id, cx, layers, label, labelSize = 56, cup, numbered, glow = 0,
}) => {
  let y = FLOOR;
  const total = layers.reduce((s, l) => s + l.L, 0);
  const cups = cup ? Math.floor(total / cup + 1e-6) : 0;
  return (
    <g>
      <clipPath id={`clip-${id}`}>
        <path d={outline(cx)} />
      </clipPath>
      {glow > 0 && <path d={outline(cx)} fill="none" stroke={PURPLE} strokeWidth={30} strokeLinejoin="round" opacity={0.35 * glow} />}
      <path d={outline(cx)} fill="#ffffff" fillOpacity={0.6} />
      <g clipPath={`url(#clip-${id})`}>
        {layers.map((l, i) => {
          const h = l.L * PXL;
          y -= h;
          return <rect key={i} x={cx - 131} y={y} width={262} height={h + 0.5} fill={mixCol(l.frac)} />;
        })}
        {cup &&
          Array.from({ length: cups }, (_, k) => {
            const yy = FLOOR - (k + 1) * cup * PXL;
            return <line key={k} x1={cx - 130} x2={cx + 130} y1={yy} y2={yy} stroke="#fff" strokeWidth={5} strokeDasharray="16 10" />;
          })}
        {cup && numbered &&
          Array.from({ length: cups }, (_, k) => (
            <text key={k} x={cx} y={FLOOR - (k + 0.5) * cup * PXL} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central" stroke="rgba(30,40,80,0.55)" strokeWidth={8} paintOrder="stroke">
              {k + 1}
            </text>
          ))}
      </g>
      <path d={outline(cx)} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      {label && (
        <text x={cx} y={818} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={labelSize} textAnchor="middle" dominantBaseline="central">
          {label}
        </text>
      )}
    </g>
  );
};

type Pour = { dir: 'AB' | 'BA'; s: number; d: number };
type Bs = { a: [number, number]; b: [number, number] }; // [liters, juice fraction]
type Sim = { A: Layer[]; B: Layer[]; cup: null | { x: number; y: number; frac: number } };

/** Exact pour-by-pour state at frame f: a cup lifts out, travels over an arc, lands, then the target blends. */
const sim = (init: Bs, pours: Pour[], c: number, f: number): Sim => {
  const a = { L: init.a[0], fr: init.a[1] };
  const b = { L: init.b[0], fr: init.b[1] };
  let cup: Sim['cup'] = null;
  for (const p of pours) {
    if (f < p.s) break;
    const src = p.dir === 'AB' ? a : b;
    const dst = p.dir === 'AB' ? b : a;
    const mixed = (dst.L * dst.fr + c * src.fr) / (dst.L + c);
    const t = Math.min(1, (f - p.s) / p.d);
    if (t >= 1) {
      src.L -= c;
      dst.fr = mixed;
      dst.L += c;
      continue;
    }
    src.L -= c * c01(t / 0.3);
    dst.L += c * c01((t - 0.75) / 0.25);
    dst.fr += (mixed - dst.fr) * c01((t - 0.85) / 0.15);
    if (t > 0.3 && t < 0.78) {
      const u = (t - 0.3) / 0.45;
      const x0 = p.dir === 'AB' ? AX : BX;
      const x1 = p.dir === 'AB' ? BX : AX;
      cup = { x: x0 + (x1 - x0) * u, y: (1 - u) * (1 - u) * 185 + 2 * u * (1 - u) * 20 + u * u * 185, frac: src.fr };
    }
    break;
  }
  return { A: [{ L: a.L, frac: a.fr }], B: [{ L: b.L, frac: b.fr }], cup };
};

/** Both bottles (and the travelling cup) in one group; `s` scales the whole figure around the origin (ox, oy). */
const Bottles: React.FC<{
  st: Sim; ox?: number; oy?: number; s?: number; c?: number; cupLabel?: string; cup?: number; numA?: boolean; numB?: boolean; ref1L?: boolean; glowA?: number; labelSize?: number; only?: 'A' | 'B';
}> = ({ st, ox = 0, oy = 0, s = 1, c = 0.25, cupLabel = '1/4 L', cup, numA, numB, ref1L, glowA, labelSize, only }) => {
  const fz = (d: number) => Math.max(d, 46 / s);
  return (
  <Stage>
    <g transform={`translate(${ox} ${oy}) scale(${s})`}>
      {ref1L && (
        <>
          <line x1={150} x2={910} y1={FLOOR - PXL} y2={FLOOR - PXL} stroke={C.muted} strokeWidth={3} strokeDasharray="12 12" />
          <text x={530} y={FLOOR - PXL - 40} fill={C.muted} fontFamily={NUNITO} fontWeight={900} fontSize={fz(46)} textAnchor="middle" dominantBaseline="central">1 L</text>
        </>
      )}
      {only !== 'B' && <Bottle id="a" cx={AX} layers={st.A} label="Bottle A" cup={cup} numbered={numA} glow={glowA} labelSize={labelSize} />}
      {only !== 'A' && <Bottle id="b" cx={BX} layers={st.B} label="Bottle B" cup={cup} numbered={numB} labelSize={labelSize} />}
      {st.cup && (
        <g>
          <rect x={st.cup.x - 55} y={st.cup.y - (c * PXL) / 2} width={110} height={c * PXL} rx={14} fill={mixCol(st.cup.frac)} stroke={C.ink} strokeWidth={6} />
          <text x={st.cup.x} y={st.cup.y - (c * PXL) / 2 - fz(50) * 0.7} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={fz(50)} textAnchor="middle" dominantBaseline="central" stroke={C.bg} strokeWidth={9} paintOrder="stroke">
            {cupLabel}
          </text>
        </g>
      )}
    </g>
  </Stage>
  );
};

const FULL: Bs = { a: [1, 1], b: [1, 0] };

// ---------- small helpers ----------
const Eq: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; o?: number }> = ({ x, y, start, tex, size = 50, color = C.ink, o = 1 }) => {
  const f = useCurrentFrame();
  const u = fadeUp(f, start);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...u, opacity: (u.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; color?: string; o?: number; children: React.ReactNode }> = ({ x, y, w, h, start, color = C.line, o = 1, children }) => {
  const f = useCurrentFrame();
  const u = fadeUp(f, start);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `5px solid ${color}`, borderRadius: 24, padding: '14px 28px', display: 'flex', alignItems: 'center', gap: 22, fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...u, opacity: (u.opacity as number) * o }}>
      {children}
    </div>
  );
};

const SvgText: React.FC<{ x: number; y: number; size?: number; color?: string; o?: number; anchor?: 'start' | 'middle' | 'end'; halo?: boolean; children: React.ReactNode }> = ({ x, y, size = 48, color = C.ink, o = 1, anchor = 'middle', halo = true, children }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" stroke={C.bg} strokeWidth={halo ? 9 : 0} paintOrder="stroke" strokeLinejoin="round">
      {children}
    </text>
  );

const Bracket: React.FC<{ x1: number; x2: number; y: number; color: string; o?: number }> = ({ x1, x2, y, color, o = 1 }) =>
  o <= 0 ? null : <path d={`M${x1},${y + 18} V${y} H${x2} V${y + 18}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

const Marker: React.FC<{ x: number; y: number; color: string; o?: number; r?: number }> = ({ x, y, color, o = 1, r = 26 }) => (
  <circle cx={x} cy={y} r={r} fill={color} stroke="#fff" strokeWidth={7} opacity={o} />
);

// ---------- question card + choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: number[]; start?: number }> = ({ x, y, w, size = 48, marks = [NEVER, NEVER, NEVER, NEVER], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      <Mark on={marks[0]}>Bottle A holds 1 liter of juice and bottle B holds 1 liter of water.</Mark>{' '}
      <Mark on={marks[1]}>One round means: pour 1/4 liter from A into B and mix well, then</Mark>{' '}
      <Mark on={marks[2]}>pour 1/4 liter from B back into A and mix well.</Mark>{' '}
      <Mark on={marks[3]}>After 3 rounds, what fraction of the liquid in bottle A is juice?</Mark>
    </div>
  );
};

const CH = ['\\dfrac{27}{64}', '\\dfrac{76}{125}', '\\dfrac{17}{25}', '\\dfrac{3}{4}', '\\dfrac{4}{5}'];
const Chip: React.FC<{ x: number; y: number; w: number; i: number; start: number; state?: 'neutral' | 'red' | 'green' | 'dim'; o?: number; size?: number }> = ({ x, y, w, i, start, state = 'neutral', o = 1, size = 48 }) => {
  const f = useCurrentFrame();
  const u = fadeUp(f, start, 10);
  const col = state === 'red' ? C.red : state === 'green' ? C.green : C.line;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 160, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, background: state === 'green' ? 'rgba(33,196,93,0.14)' : state === 'red' ? 'rgba(239,67,67,0.10)' : C.card, border: `5px solid ${col}`, borderRadius: 20, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...u, opacity: (u.opacity as number) * o * (state === 'dim' ? 0.4 : 1) }}>
      <span style={{ color: C.muted, fontSize: 32, fontWeight: 800 }}>{'ABCDE'[i]}</span>
      <Tex tex={CH[i]} size={size} color={state === 'red' ? C.red : state === 'green' ? C.green : C.ink} />
    </div>
  );
};
const gridPos = (i: number): [number, number] => [1000 + (i % 3) * 290, 470 + Math.floor(i / 3) * 130];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = at(scene, 1, 0);
  const strike = ease(f, at(scene, 0, 0.78), 14);
  const u = c01((f - s1) / 70);
  // curved arrow B -> A (quadratic arc above the necks), orange drops riding along it
  const P = (t: number): [number, number] => {
    const x0 = 430 + BX, x1 = 430 + AX, cy = 70, y0 = 175;
    return [(1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * ((x0 + x1) / 2) + t * t * x1, (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * cy + t * t * y0];
  };
  return (
    <>
      <Bottles st={sim(FULL, [], 0.25, 0)} ox={430} />
      <div style={{ position: 'absolute', left: 40, top: 330, width: 560, textAlign: 'center', ...fadeUp(f, 6) }}>
        <div style={{ fontSize: 140, fontWeight: 900, color: C.red, position: 'relative', display: 'inline-block' }}>
          <Tex tex={'\\dfrac{27}{64}'} size={150} color={C.red} />
          <svg width={330} height={430} style={{ position: 'absolute', left: -20, top: -20 }}>
            <line x1={10} y1={410} x2={10 + 300 * strike} y2={410 - 390 * strike} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
          </svg>
        </div>
      </div>
      <Stage>
        {u > 0 && (
          <>
            <path d={`M${P(0)[0]},${P(0)[1]} Q${430 + (AX + BX) / 2},70 ${P(1)[0]},${P(1)[1]}`} fill="none" stroke={JUICE} strokeWidth={10} strokeLinecap="round" strokeDasharray="1 1" pathLength={1} strokeDashoffset={1 - u} opacity={0.9} />
            {[0, 1, 2, 3].map((k) => {
              const t = c01((f - s1) / 70 - k * 0.12);
              const [px, py] = P(t);
              return t > 0 && t < 1 ? <circle key={k} cx={px} cy={py} r={13} fill={JUICE} /> : null;
            })}
          </>
        )}
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const m = [at(scene, 0, 0.1), at(scene, 1, 0.1), at(scene, 2, 0.1), at(scene, 3, 0.1)];
  const f = useCurrentFrame();
  const pours: Pour[] = [
    { dir: 'AB', s: at(scene, 1, 0.45), d: 70 },
    { dir: 'BA', s: at(scene, 2, 0.4), d: 70 },
  ];
  return (
    <>
      <Bottles st={sim(FULL, pours, 0.25, f)} ox={79.5} oy={131} s={0.85} />
      <QCard x={980} y={150} w={880} marks={m} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chip = (r: number) => at(scene, 1, 0.12 + r * 0.2);
  const glow = ease(f, at(scene, 2, 0.05), 14);
  return (
    <>
      <Bottles st={sim(FULL, [], 0.25, 0)} glowA={glow} />
      {[0, 1, 2].map((r) => (
        <Card key={r} x={1000} y={140 + r * 100} w={440} h={86} start={chip(r)}>
          <span>Round {r + 1}</span>
          <span style={{ color: JUICE }}>→</span>
          <span style={{ color: C.blue }}>←</span>
        </Card>
      ))}
      <Text x={1000} y={432} w={440} size={54} weight={900} color={C.violet} style={fadeUp(f, at(scene, 1, 0.6))}>
        3 × 2 = 6 pours
      </Text>
      <Card x={1480} y={140} w={380} h={290} start={at(scene, 2, 0.05)} color={PURPLE}>
        <div style={{ textAlign: 'center', width: '100%', fontSize: 40, lineHeight: 1.1, whiteSpace: 'nowrap' }}>
          <div>juice</div>
          <div style={{ height: 6, background: C.ink, margin: '8px 0' }} />
          <div>all liquid in A</div>
          <div style={{ marginTop: 10, fontSize: 56, color: PURPLE }}>= ?</div>
        </div>
      </Card>
      {[0, 1, 2, 3, 4].map((i) => (
        <Chip key={i} x={1000 + (i % 3) * 290} y={510 + Math.floor(i / 3) * 170} w={270} i={i} start={at(scene, 2, 0.55 + i * 0.07)} />
      ))}
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={140} w={980} size={44} />
    {[0, 1, 2, 3, 4].map((i) => (
      <Chip key={i} x={60 + i * 212} y={640} w={200} i={i} start={0} />
    ))}
    <Countdown scene={scene} seconds={5} x={1530} y={470} tick={TICK} />
  </>
);

// --- Solution 1 ---
const Rules: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pours: Pour[] = [
    { dir: 'AB', s: at(scene, 1, 0.45), d: 70 },
    { dir: 'BA', s: at(scene, 2, 0.45), d: 70 },
  ];
  const showA = f < at(scene, 2, 0);
  const st = sim(FULL, pours, 0.25, f);
  const strip = ease(f, at(scene, 3, 0.35), 20);
  return (
    <>
      <Bottles st={st} ox={79.5} oy={131} s={0.85} cup={0.25} numA={showA} numB={!showA} />
      <Card x={980} y={150} w={880} h={150} start={at(scene, 1, 0.15)} color={JUICE}>
        <span>A keeps</span><Tex tex={'\\dfrac34'} size={48} /><span>of its juice</span>
      </Card>
      <Card x={980} y={330} w={880} h={150} start={at(scene, 2, 0.15)} color={C.blue}>
        <span>B gives back</span><Tex tex={'\\dfrac15'} size={48} /><span>of its juice</span>
      </Card>
      <Card x={980} y={510} w={880} h={260} start={at(scene, 3, 0.1)} color={PURPLE}>
        <div style={{ width: '100%' }}>
          <div style={{ fontSize: 46 }}>juice in A + juice in B = 1 L</div>
          <svg width={800} height={110} style={{ marginTop: 18 }}>
            <rect x={0} y={20} width={800 * strip} height={70} rx={14} fill="none" stroke={C.ink} strokeWidth={5} />
            <rect x={0} y={20} width={560 * strip} height={70} rx={14} fill={JUICE} />
            <rect x={560 * strip} y={20} width={240 * strip} height={70} rx={14} fill="#ffc27a" />
            <line x1={560 * strip} x2={560 * strip} y1={20} y2={90} stroke={C.ink} strokeWidth={5} />
            <text x={280 * strip} y={56} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={44} textAnchor="middle" dominantBaseline="central" opacity={strip}>in A</text>
            <text x={680 * strip} y={56} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={44} textAnchor="middle" dominantBaseline="central" opacity={strip}>in B</text>
          </svg>
        </div>
      </Card>
    </>
  );
};

type Cell = { tex: string; start: number }[];
const COLS = [
  ['A keeps', '× 3/4'],
  ['B has', '1 − that'],
  ['B gives back', '× 1/5'],
  ['A now has', ''],
];
const TX = 620;
const CW = 300;
const rowY = (r: number, dim: boolean) => 215 + r * 64 + (dim ? 0 : 30); // earlier rows are one-line slash fractions, only the live (last) row is tall, so it sits lower
const slash = (t: string) => t.replace(/\\dfrac\{(\d+)\}\{(\d+)\}/g, '$1/$2').replace(/\\dfrac(\d)(\d)/g, '$1/$2');
const Table: React.FC<{ rows: { cells: Cell[]; dim: boolean }[] }> = ({ rows }) => {
  const f = useCurrentFrame();
  return (
    <>
      {COLS.map((h, c) => (
        <div key={c} style={{ position: 'absolute', left: TX + c * CW, top: 98, width: CW, textAlign: 'center', fontSize: 36, fontWeight: 800, lineHeight: 1.15, color: C.muted }}>
          <div>{h[0]}</div>
          <div style={{ fontSize: 48 }}>{h[1] || '\u00a0'}</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 560, top: 200, width: 1300, height: 4, background: C.line }} />
      {rows.map((row, r) => (
        <div key={r}>
          <div style={{ position: 'absolute', left: 560, top: rowY(r, row.dim) + (row.dim ? 3 : 31), width: 50, fontSize: 44, fontWeight: 900, color: C.muted, opacity: row.dim ? 0.5 : 1 }}>{r + 1}</div>
          {row.cells.map((cell, c) => {
            const live = [...cell].reverse().find((x) => f >= x.start);
            if (!live) return null;
            const u = fadeUp(f, live.start);
            return (
              <div key={c} style={{ position: 'absolute', left: TX + c * CW, top: rowY(r, row.dim), width: CW, textAlign: 'center', whiteSpace: 'nowrap', ...u, opacity: (u.opacity as number) * (row.dim ? 0.5 : 1) }}>
                <Tex tex={row.dim ? slash(live.tex) : live.tex} size={48} color={c === 3 ? JUICE : C.ink} />
              </div>
            );
          })}
        </div>
      ))}
    </>
  );
};
const D = { 1: [['\\dfrac34'], ['\\dfrac14'], ['\\dfrac{1}{20}'], ['\\dfrac45']], 2: [['\\dfrac35'], ['\\dfrac25'], ['\\dfrac{2}{25}'], ['\\dfrac{17}{25}']] } as const;
const done = (k: 1 | 2): { cells: Cell[]; dim: boolean } => ({ cells: D[k].map((a) => [{ tex: a[0], start: -999 }]), dim: true });

const SA = 520; // two equation slots, 145 px apart; at most 2 rows are on screen
const SB = 665;
const WX = 560;
const WX2 = 1190;

const roundScene = (n: 1 | 2 | 3): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const init: Bs = n === 1 ? FULL : n === 2 ? { a: [1, 0.8], b: [1, 0.2] } : { a: [1, 0.68], b: [1, 0.32] };
  const p0 = n === 3 ? at(scene, 0, 0.3) : at(scene, 0, 0.35);
  const p1 = n === 1 ? at(scene, 1, 0.12) : n === 2 ? at(scene, 1, 0.55) : at(scene, 1, 0.5);
  const pours: Pour[] = [
    { dir: 'AB', s: p0, d: 70 },
    { dir: 'BA', s: p1, d: 70 },
  ];
  const st = sim(init, pours, 0.25, f);
  const rowsDone = n === 1 ? [] : n === 2 ? [done(1)] : [done(1), done(2)];
    let live: Cell[];
  let w: React.ReactNode;
  const fo = (k: number) => 1 - ease(f, at(scene, k, 0), 10);
  const E = (x: number, y: number, start: number, tex: string, o = 1, size = 48) => <Eq key={tex} x={x} y={y} start={start} tex={tex} size={size} o={o} />;
  if (n === 1) {
    live = [[{ tex: '\\dfrac34', start: at(scene, 0, 0.35) }], [{ tex: '\\dfrac14', start: at(scene, 0, 0.8) }], [{ tex: '\\dfrac{1}{20}', start: at(scene, 1, 0.85) }], [{ tex: '\\dfrac45', start: at(scene, 2, 0.88) }]];
    w = (
      <>
        {E(WX, SA, at(scene, 0, 0.3), '\\dfrac34 \\times 1 = \\dfrac34', fo(2))}
        {E(WX2, SA, at(scene, 0, 0.7), '1 - \\dfrac34 = \\dfrac14', fo(2))}
        {E(WX, SB, at(scene, 1, 0.55), '\\dfrac15 \\times \\dfrac14 = \\dfrac{1}{20}', fo(2))}
        {E(WX, SA, at(scene, 2, 0.1), '\\dfrac34 + \\dfrac1{20} = \\dfrac{15}{20} + \\dfrac1{20} = \\dfrac{16}{20} = \\dfrac45')}
        {E(WX, SB, at(scene, 3, 0.35), '\\dfrac45 \\text{ L of juice in } 1 \\text{ L} \\to \\dfrac45 \\text{ juice}')}
      </>
    );
  } else if (n === 2) {
    live = [[{ tex: '\\dfrac35', start: at(scene, 0, 0.85) }], [{ tex: '\\dfrac25', start: at(scene, 1, 0.12) }], [{ tex: '\\dfrac{2}{25}', start: at(scene, 1, 0.85) }], [{ tex: '\\dfrac{17}{25}', start: at(scene, 2, 0.9) }]];
    w = (
      <>
        {E(WX, SA, at(scene, 0, 0.6), '\\dfrac34 \\times \\dfrac45 = \\dfrac35', fo(2))}
        {E(WX, SB, at(scene, 1, 0.08), '1 - \\dfrac35 = \\dfrac25', fo(2))}
        {E(WX2, SB, at(scene, 1, 0.5), '\\dfrac15 \\times \\dfrac25 = \\dfrac{2}{25}', fo(2))}
        {E(WX, SA, at(scene, 2, 0.1), '\\dfrac35 + \\dfrac{2}{25} \\overset{\\textstyle\\times 5}{=} \\dfrac{15}{25} + \\dfrac{2}{25} = \\dfrac{17}{25}')}
      </>
    );
  } else {
    live = [
      [{ tex: '\\dfrac{51}{100}', start: at(scene, 0, 0.88) }],
      [{ tex: '\\dfrac{49}{100}', start: at(scene, 1, 0.1) }],
      [{ tex: '\\dfrac{49}{500}', start: at(scene, 1, 0.85) }],
      [{ tex: '\\dfrac{304}{500}', start: at(scene, 2, 0.92) }, { tex: '\\dfrac{76}{125}', start: at(scene, 3, 0.55) }],
    ];
    w = (
      <>
        {E(WX, SA, at(scene, 0, 0.7), '\\dfrac34 \\times \\dfrac{17}{25} = \\dfrac{51}{100}', fo(2))}
        {E(WX, SB, at(scene, 1, 0.05), '1 - \\dfrac{51}{100} = \\dfrac{49}{100}', fo(2))}
        {E(WX2, SB, at(scene, 1, 0.5), '\\dfrac15 \\times \\dfrac{49}{100} = \\dfrac{49}{500}', fo(2))}
        {E(WX, SA, at(scene, 2, 0.1), '\\dfrac{51}{100} + \\dfrac{49}{500} \\overset{\\textstyle\\times 5}{=} \\dfrac{255}{500} + \\dfrac{49}{500} = \\dfrac{304}{500}', fo(3))}
      </>
    );
  }
  const rows = [...rowsDone, { cells: live, dim: false }];
  return (
    <>
      <Bottles st={st} ox={-63} oy={106} s={0.62} labelSize={80} ref1L={n === 1} />
      <Table rows={rows} />
      {w}
      {n === 3 && (
        <>
          <Eq x={640} y={620} start={at(scene, 3, 0.1)} size={72} tex={'\\dfrac{304}{500} ='} />
          <Eq x={930} y={620} start={at(scene, 3, 0.45)} size={72} tex={'\\dfrac{76}{125}'} />
          <Text x={865} y={548} w={190} size={46} align="center" color={C.red} style={fadeUp(f, at(scene, 3, 0.15))}>÷ 4</Text>
          <Text x={865} y={745} w={190} size={46} align="center" color={C.red} style={fadeUp(f, at(scene, 3, 0.2))}>÷ 4</Text>
          <Pill x={1130} y={690} color={C.green} style={{ opacity: ease(f, at(scene, 3, 0.9), 10), fontSize: 44 }}>Choice B ✓</Pill>
          <Answer x={1700} y={740} value="B" start={at(scene, 3, 0.98)} chime={CHIME} />
          <Confetti x={1400} y={580} start={at(scene, 3, 0.98)} seed={11} />
        </>
      )}
    </>
  );
};

// --- Solution 2 ---
const LX0 = 260;
const LEN = 1400;
const X = (v: number) => LX0 + LEN * v;

const Line: React.FC<{ y: number; o?: number }> = ({ y, o = 1 }) => (
  <>
    <line x1={LX0} x2={X(1)} y1={y} y2={y} stroke={C.ink} strokeWidth={8} strokeLinecap="round" opacity={o} />
  </>
);

const Sol2Line: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 560;
  const m = ease(f, at(scene, 0, 0.45), 14);
  const br = ease(f, at(scene, 1, 0.1), 16);
  return (
    <>
      <Text x={LX0} y={250} w={700} size={52} weight={900} color={C.muted} style={fadeUp(f, 4)}>juice fraction</Text>
      <Stage>
        <Line y={y} />
        <SvgText x={X(0)} y={y + 52} size={48} o={ease(f, 6, 10)}>0</SvgText>
        <SvgText x={X(1)} y={y + 52} size={48} o={ease(f, 6, 10)}>1</SvgText>
        <Marker x={X(1)} y={y} color={JUICE} o={m} />
        <Marker x={X(0)} y={y} color={WATER} o={m} />
        <SvgText x={X(1)} y={y - 70} color={JUICE} o={m}>Bottle A</SvgText>
        <SvgText x={X(0)} y={y + 118} color={C.blue} o={m}>Bottle B</SvgText>
        <Bracket x1={X(0)} x2={X(0) + (X(1) - X(0)) * br} y={y - 140} color={PURPLE} o={br} />
        <SvgText x={960} y={y - 195} color={PURPLE} size={56} o={br}>gap = 1</SvgText>
      </Stage>
    </>
  );
};

const Shrink: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 640;
  const s0 = at(scene, 0, 0.12);
  const unmix = ease(f, at(scene, 1, 0.05), 24); // mix only after the voice has named the extra cup
  const afterPour1 = f >= s0;
  const l2 = at(scene, 2, 0.1);
  const mix2 = ease(f, at(scene, 3, 0.05), 24);
  let A: Layer[];
  let B: Layer[];
  if (f < s0) {
    A = [{ L: 1, frac: 1 }];
    B = [{ L: 1, frac: 0 }];
  } else if (f < l2) {
    A = [{ L: 0.75, frac: 1 }];
    B = [{ L: 1, frac: 0 + 0.2 * unmix }, { L: 0.25, frac: 1 - 0.8 * unmix }];
    if (unmix >= 1) B = [{ L: 1.25, frac: 0.2 }];
  } else {
    const k = 0.8 + 0 * mix2;
    void k;
    B = [{ L: 1, frac: 0.2 }];
    A = [{ L: 0.75, frac: 1 + (0.8 - 1) * mix2 }, { L: 0.25, frac: 0.2 + (0.8 - 0.2) * mix2 }];
    if (mix2 >= 1) A = [{ L: 1, frac: 0.8 }];
  }
  void afterPour1;
  const bMove = ease(f, at(scene, 1, 0.5), 30);
  const aMove = ease(f, at(scene, 3, 0.5), 30);
  const bx = X(0.2 * bMove);
  const ax = X(1 - 0.2 * aMove);
  const pulse = ease(f, at(scene, 0, 0.0), 6) * (1 - ease(f, at(scene, 0, 0.35), 20));
  const t1 = ease(f, at(scene, 1, 0.25), 12);
  const t3 = ease(f, at(scene, 3, 0.25), 12);
  const gapOn = ease(f, at(scene, 4, 0.55), 14);
  return (
    <>
      <Bottles st={{ A, B, cup: null }} ox={19} oy={55} s={0.45} cup={0.25} labelSize={88} />
      <Text x={440} y={240} w={420} size={40} color={C.muted} style={{ opacity: f >= s0 && f < l2 ? 1 - unmix : 0 }}>before mixing</Text>
      <Text x={60} y={480} w={420} size={40} color={C.muted} style={{ opacity: f >= l2 ? 1 - mix2 : 0 }}>before mixing</Text>
      <Text x={560} y={130} w={420} size={60} weight={900} color={C.green} style={fadeUp(f, at(scene, 1, 0.6))}>gap × <Tex tex={'\\dfrac45'} size={64} color={C.green} /></Text>
      <Text x={1040} y={130} w={420} size={60} weight={900} color={C.green} style={fadeUp(f, at(scene, 3, 0.6))}>gap × <Tex tex={'\\dfrac34'} size={64} color={C.green} /></Text>
      <Card x={560} y={300} w={880} h={150} start={at(scene, 4, 0.1)} color={PURPLE}>
        <Tex tex={'\\dfrac45 \\times \\dfrac34 = \\dfrac35'} size={50} />
        <span style={{ color: PURPLE, fontSize: 44 }}>each round: gap × </span><Tex tex={'\\dfrac35'} size={50} color={PURPLE} />
      </Card>
      <Stage>
        <Line y={y} />
        {[1, 2, 3, 4].map((k) => (
          <line key={k} x1={X(0.2 * k)} x2={X(0.2 * k)} y1={y - 26} y2={y + 26} stroke={C.muted} strokeWidth={5} opacity={t1} />
        ))}
        <line x1={X(0)} x2={X(0.2)} y1={y} y2={y} stroke={C.green} strokeWidth={16} strokeLinecap="round" opacity={t1 * (1 - t3)} />
        <line x1={X(0.8)} x2={X(1)} y1={y} y2={y} stroke={C.green} strokeWidth={16} strokeLinecap="round" opacity={t3} />
        <Bracket x1={bx} x2={ax} y={y - 80} color={PURPLE} o={1} />
        <Marker x={bx} y={y} color={WATER} />
        <Marker x={ax} y={y} color={JUICE} r={26 + 10 * pulse} />
        <SvgText x={ax} y={y - 130} color={JUICE}>Bottle A</SvgText>
        <SvgText x={bx} y={y + 100} color={C.blue}>Bottle B</SvgText>
        <SvgText x={X(0.2)} y={y + 52} size={48} o={bMove >= 1 ? 1 : 0}>1/5</SvgText>
        <SvgText x={X(0.8)} y={y + 52} size={48} o={aMove >= 1 ? 1 : 0}>4/5</SvgText>
        <Bracket x1={X(0.2)} x2={X(0.8)} y={y + 130} color={C.green} o={gapOn} />
      </Stage>
    </>
  );
};

const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 520;
  const L = (a: number, b: number, k: number) => a + (b - a) * ease(f, k, 24);
  // round 2: B 1/5 -> 8/25, then A 4/5 -> 17/25; round 3: B -> 49/125, A -> 76/125 (no labels on the positions)
  const t = [at(scene, 0, 0.1), at(scene, 0, 0.22), at(scene, 0, 0.5), at(scene, 0, 0.62)];
  const bv = f < t[2] ? L(0.2, 0.32, t[0]) : L(0.32, 0.392, t[2]);
  const av = f < t[3] ? L(0.8, 0.68, t[1]) : L(0.68, 0.608, t[3]);
  const out = 1 - ease(f, at(scene, 2, 0), 10); // number-line phase fades out at line 3
  const bars = ease(f, at(scene, 2, 0.05), 14);
  const A = 0.608, B = 0.392;
  const last = 1 - ease(f, at(scene, 5, 0), 12);
  const gapTerms = ['1', '\\dfrac35', '\\dfrac{9}{25}', '\\dfrac{27}{125}'];
  // the chain trails the number line: each gap shows when its A move ends (round 1 is already drawn at the start)
  const gapStart = [2, 8, t[1] + 24, t[3] + 24];
  return (
    <>
      <div style={{ opacity: out }}>
        <Text x={LX0} y={135} w={600} size={44} weight={900} color={C.muted} style={fadeUp(f, 2)}>the gap</Text>
        {gapTerms.map((g, i) => (
          <Eq key={i} x={LX0 + 40 + i * 330} y={i ? 190 : 220} start={gapStart[i]} tex={(i ? '\\rightarrow\\; ' : '') + g} size={54} color={PURPLE} />
        ))}
        <Stage>
          <Line y={y} />
          <Bracket x1={X(bv)} x2={X(av)} y={y - 90} color={PURPLE} />
          <Marker x={X(bv)} y={y} color={WATER} />
          <Marker x={X(av)} y={y} color={JUICE} />
          <SvgText x={X(av)} y={y - 140} color={JUICE}>Bottle A</SvgText>
          <SvgText x={X(bv)} y={y + 60} color={C.blue}>Bottle B</SvgText>
        </Stage>
      </div>
      <div style={{ opacity: last }}>
        <Eq x={LX0} y={350} start={at(scene, 1, 0.55)} tex={'A + B = 1'} size={58} />
        {bars > 0 && (
          <Stage>
            <g opacity={bars}>
              <rect x={LX0} y={140} width={LEN * A} height={64} rx={12} fill={JUICE} />
              <rect x={LX0} y={230} width={LEN * B} height={64} rx={12} fill={WATER} />
              <rect x={LX0 + LEN * B} y={230} width={LEN * (A - B)} height={64} rx={12} fill={PURPLE} />
              <SvgText x={LX0 - 20} y={172} anchor="end" size={44} color={JUICE}>Bottle A</SvgText>
              <SvgText x={LX0 - 20} y={262} anchor="end" size={44} color={C.blue}>Bottle B</SvgText>
              <SvgText x={LX0 + LEN * B + (LEN * (A - B)) / 2} y={262} size={44} color="#fff" halo={false}>gap</SvgText>
            </g>
          </Stage>
        )}
        <Eq x={LX0} y={450} start={at(scene, 2, 0.6)} tex={'2 \\times A = 1 + \\text{gap}'} size={58} />
        <Eq x={LX0} y={560} start={at(scene, 3, 0.1)} tex={'\\dfrac{125}{125} + \\dfrac{27}{125} = \\dfrac{152}{125}'} size={50} />
        <Eq x={LX0} y={725} start={at(scene, 4, 0.1)} tex={'\\dfrac{152}{125} \\div 2 = \\dfrac{76}{125}'} size={54} color={C.green} />
        <Answer x={1600} y={640} value="B" start={at(scene, 4, 0.8)} chime={CHIME} />
      </div>
      <Card x={300} y={300} w={1300} h={110} start={at(scene, 5, 0.1)} color={C.blue}>1–2 rounds: track the juice</Card>
      <Card x={300} y={460} w={1300} h={110} start={at(scene, 5, 0.55)} color={PURPLE}>many rounds: use the gap</Card>
    </>
  );
};

// --- traps ---
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const aOut = 1 - ease(f, at(scene, 3, 0), 10);
  const eqOut = 1 - ease(f, at(scene, 2, 0), 10);
  const cups = ease(f, at(scene, 1, 0.1), 14) * eqOut;
  const nl = ease(f, at(scene, 2, 0.1), 14) * aOut;
  const ec = ease(f, at(scene, 3, 0.05), 14) * (1 - ease(f, at(scene, 4, 0), 10));
  const cx = (i: number) => 80 + i * 360;
  const states: ('neutral' | 'red' | 'green')[] = [f >= at(scene, 0, 0.05) ? 'red' : 'neutral', 'green', f >= at(scene, 3, 0.45) ? 'red' : 'neutral', f >= at(scene, 4, 0.1) ? 'red' : 'neutral', f >= at(scene, 3, 0.15) ? 'red' : 'neutral'];
  const y = 600;
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <Chip key={i} x={cx(i)} y={130} w={320} i={i} start={0} state={states[i]} />
      ))}
      <Eq x={400} y={310} start={at(scene, 0, 0.4)} tex={'\\dfrac34 \\times \\dfrac34 \\times \\dfrac34 = \\dfrac{27}{64}'} size={64} color={C.red} o={eqOut} />
      {cups > 0 && (
        <Stage>
          <g opacity={cups}>
            <rect x={380} y={490} width={170} height={150} rx={20} fill={WATER} stroke={C.ink} strokeWidth={6} />
            <line x1={370} y1={480} x2={560} y2={650} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
            <line x1={560} y1={480} x2={370} y2={650} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
            <SvgText x={465} y={700} size={48} color={C.red}>only water?</SvgText>
            <path d="M600,565 H830" stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
            <path d="M800,535 L840,565 L800,595" fill="none" stroke={C.ink} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
            <rect x={880} y={490} width={170} height={150} rx={20} fill={mixCol(0.2)} stroke={C.ink} strokeWidth={6} />
            <SvgText x={965} y={700} size={48} color={C.ink}>B's mix</SvgText>
            <text x={1100} y={565} fill={C.ink} fontFamily={NUNITO} fontWeight={800} fontSize={48} dominantBaseline="central">has juice in it</text>
          </g>
        </Stage>
      )}
      {nl > 0 && (
        <>
          <Text x={LX0} y={400} w={1500} size={50} weight={900} color={C.ink} style={{ opacity: nl }}>after every round: A right of 1/2, B left</Text>
          <Stage>
            <g opacity={nl}>
              <Line y={y} />
              <line x1={X(0.5)} x2={X(0.5)} y1={y - 36} y2={y + 36} stroke={C.ink} strokeWidth={8} />
              <SvgText x={X(0.5)} y={y + 80} size={48}>1/2 = 32/64</SvgText>
              <Marker x={X(27 / 64)} y={y} color={C.red} />
              <SvgText x={X(27 / 64)} y={y - 64} size={52} color={C.red}>27/64</SvgText>
            </g>
          </Stage>
        </>
      )}
      <div style={{ opacity: ec }}>
        <Card x={300} y={300} w={640} h={150} start={at(scene, 3, 0.1)} color={C.red}>after round 1: <Tex tex={'\\dfrac45'} size={48} /></Card>
        <Card x={980} y={300} w={640} h={150} start={at(scene, 3, 0.5)} color={C.red}>after round 2: <Tex tex={'\\dfrac{17}{25}'} size={48} /></Card>
        <Card x={500} y={500} w={920} h={120} start={at(scene, 3, 0.8)} color={PURPLE}>we need round 3</Card>
      </div>
      {f >= at(scene, 4, 0) && (
        <>
          <Bottles st={{ A: [{ L: 0.75, frac: 1 }], B: [], cup: null }} ox={383} oy={190} s={0.7} only="A" labelSize={64} />
          <Text x={1000} y={470} w={860} size={52} weight={900} color={C.red} style={fadeUp(f, at(scene, 4, 0.25))}>
            3/4 L of juice, after 1 pour of 6
          </Text>
        </>
      )}
    </>
  );
};

// --- variant ---
const VQ = 'Bottle A: 1 L of juice. Bottle B: 1 L of water. One round: pour 1/3 L from A into B and mix, then 1/3 L from B back into A and mix. After 4 rounds, what fraction of bottle A is juice?';
const VCard: React.FC<{ x: number; y: number; w: number; size: number; start: number }> = ({ x, y, w, size, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      {VQ}
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = ease(f, at(scene, 1, 0.2), 14);
  return (
    <>
      <Bottles st={sim(FULL, [], 1 / 3, 0)} />
      <Stage>
        <g opacity={a}>
          <path d="M470,300 Q530,250 590,300" fill="none" stroke={JUICE} strokeWidth={10} strokeLinecap="round" />
          <path d="M565,280 L592,302 L560,312" fill="none" stroke={JUICE} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M590,500 Q530,550 470,500" fill="none" stroke={C.blue} strokeWidth={10} strokeLinecap="round" />
          <path d="M495,480 L468,500 L500,512" fill="none" stroke={C.blue} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
          <SvgText x={530} y={215} size={50}>1/3 L</SvgText>
          <SvgText x={530} y={590} size={50}>1/3 L</SvgText>
        </g>
      </Stage>
      <Pill x={980} y={150} color={PURPLE} style={fadeUp(f, at(scene, 1, 0.3))}>4 rounds</Pill>
      <VCard x={980} y={250} w={880} size={46} start={4} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={120} w={960} size={46} start={0} />
    <Countdown scene={scene} seconds={5} x={1500} y={470} tick={TICK} />
  </>
);

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = 1 / 3;
  const pours: Pour[] = [
    { dir: 'AB', s: at(scene, 0, 0.5), d: 70 },
    { dir: 'BA', s: at(scene, 2, 0.1), d: 70 },
  ];
  const st = sim(FULL, pours, c, f);
  const nx0 = 1060, nx1 = 1740, ny = 220;
  const NX = (v: number) => nx0 + (nx1 - nx0) * v;
  const bM = ease(f, at(scene, 1, 0.45), 28);
  const aM = ease(f, at(scene, 2, 0.8), 28);
  const chain = ['1', '\\dfrac12', '\\dfrac14', '\\dfrac18', '\\dfrac1{16}'];
  const phase2 = f < at(scene, 2, 0);
  const o12 = 1 - ease(f, at(scene, 3, 0), 10);
  const o3 = 1 - ease(f, at(scene, 4, 0), 10);
  return (
    <>
      <Bottles st={st} ox={79.5} oy={131} s={0.85} c={c} cup={c} cupLabel="1/3 L" numB={f >= at(scene, 0, 0.75) && phase2} numA={f >= at(scene, 2, 0.75)} />
      <Stage>
        <line x1={nx0} x2={nx1} y1={ny} y2={ny} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
        <Marker x={NX(0.25 * bM)} y={ny} color={WATER} />
        <Marker x={NX(1 - 0.25 * aM)} y={ny} color={JUICE} />
        <SvgText x={NX(1 - 0.25 * aM)} y={ny - 62} color={JUICE} size={44}>Bottle A</SvgText>
        <SvgText x={NX(0.25 * bM)} y={ny + 62} color={C.blue} size={44}>Bottle B</SvgText>
      </Stage>
      <div style={{ opacity: o12 }}>
        <Text x={1000} y={330} w={860} size={56} weight={900} color={C.green} style={fadeUp(f, at(scene, 1, 0.55))}>gap × <Tex tex={'\\dfrac34'} size={52} color={C.green} /></Text>
        <Text x={1000} y={470} w={860} size={56} weight={900} color={C.green} style={fadeUp(f, at(scene, 2, 0.85))}>gap × <Tex tex={'\\dfrac23'} size={52} color={C.green} /></Text>
      </div>
      <div style={{ opacity: o3 }}>
        <Eq x={1000} y={360} start={at(scene, 3, 0.05)} tex={'\\dfrac34 \\times \\dfrac23 = \\dfrac12'} size={54} color={PURPLE} />
        <div style={{ position: 'absolute', left: 1000, top: 520, whiteSpace: 'nowrap' }}>
          {chain.map((g, i) => (
            <span key={i} style={{ display: 'inline-block', marginRight: 14, ...fadeUp(f, at(scene, 3, 0.35 + i * 0.1)) }}>
              <Tex tex={(i ? '\\rightarrow\\;' : '') + g} size={48} />
            </span>
          ))}
        </div>
      </div>
      <Eq x={1000} y={360} start={at(scene, 4, 0.15)} tex={'1 + \\dfrac1{16} = \\dfrac{17}{16}'} size={52} />
      <Eq x={1000} y={510} start={at(scene, 4, 0.5)} tex={'\\dfrac{17}{16} \\div 2 = \\dfrac{17}{32}'} size={56} color={C.green} />
      <Sequence from={at(scene, 4, 0.8)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 600;
  const s = 6 * ease(f, 8, at(scene, 0, 0.95) - 8);
  const g = Math.pow(0.6, s);
  const bx = X(0.5 - 0.5 * g);
  const ax = X(0.5 + 0.5 * g);
  return (
    <>
      <Stage>
        <Line y={y} />
        <line x1={X(0.5)} x2={X(0.5)} y1={y - 40} y2={y + 40} stroke={C.ink} strokeWidth={8} />
        <SvgText x={X(0.5)} y={y + 130} size={52}>1/2</SvgText>
        <Marker x={bx} y={y} color={WATER} />
        <Marker x={ax} y={y} color={JUICE} />
        <SvgText x={ax} y={y - 62} color={JUICE} anchor="start">Bottle A</SvgText>
        <SvgText x={bx} y={y + 62} color={C.blue} anchor="end">Bottle B</SvgText>
      </Stage>
      <Card x={260} y={130} w={1300} h={110} start={at(scene, 1, 0.05)} color={PURPLE}>each round: gap × the same number</Card>
      <Card x={260} y={270} w={1300} h={110} start={at(scene, 1, 0.45)} color={C.blue}>A + B = 1</Card>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rules': Rules,
  'sol1-round1': roundScene(1),
  'sol1-round2': roundScene(2),
  'sol1-round3': roundScene(3),
  'sol2-line': Sol2Line,
  'sol2-shrink': Shrink,
  'sol2-finish': Finish,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two bottles, pour there and back, x3. No fractions, no choices, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Pour. Stir.', <span style={{ color: C.red }}>Repeat.</span>]}>
    <svg viewBox="150 130 1000 720" style={{ width: '100%', height: '100%' }}>
      <Bottle id="ta" cx={310} layers={[{ L: 1, frac: 1 }]} />
      <Bottle id="tb" cx={850} layers={[{ L: 1, frac: 0 }]} />
      <path d="M470,330 Q580,230 690,330" fill="none" stroke={C.ink} strokeWidth={16} strokeLinecap="round" />
      <path d="M655,300 L695,335 L645,350" fill="none" stroke={C.ink} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M690,640 Q580,740 470,640" fill="none" stroke={C.ink} strokeWidth={16} strokeLinecap="round" />
      <path d="M505,610 L465,645 L515,660" fill="none" stroke={C.ink} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
      <text x={580} y={490} fill={C.violet} fontFamily={NUNITO} fontWeight={900} fontSize={130} textAnchor="middle" dominantBaseline="central">×3</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
