import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer, Mark, Pill } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { ThumbFrame } from '../../lib/Thumb';
import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-15-pairs-divisible-by-65';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GOOD = C.green; // good cells
const SECOND = C.violet; // second family
const TRAP = C.red;
const ZERO = '#8fc7ad'; // grey-green for the (0,0) cell
const F5 = C.blue;
const F13 = C.amber;
const tc = (col: string, tex: string) => `\\textcolor{${col}}{${tex}}`;
const CHOICES = ['225', '450', '900', '1296', '1800'];
const sq = (n: number, m: number) => (n * n) % m;

// ---------- helpers ----------

const Eq: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number; center?: boolean }> = ({
  x = 0, y, tex, start, size = 56, color = C.ink, out, center = false,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center ? 0 : x, right: center ? 0 : undefined, top: y, display: 'flex', justifyContent: center ? 'center' : 'flex-start', whiteSpace: 'nowrap', opacity: o, transform: s.transform }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; w?: number; center?: boolean; out?: number; weight?: number; children: React.ReactNode }> = ({
  x, y, start, color = C.ink, size = 42, w, center, out, weight = 900, children,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - (w ?? 800) / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.25, opacity: o, transform: s.transform }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; bg?: string; border?: string; opacity?: number; radius?: number; out?: number; children?: React.ReactNode }> = ({
  x, y, w, h, start, bg = C.card, border = C.line, opacity = 1, radius = 18, out, children,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * opacity * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: radius, background: bg, border: `4px solid ${border}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, whiteSpace: 'nowrap', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.06)', opacity: o, transform: s.transform }}>
      {children}
    </div>
  );
};

/** Green check or red cross, popping in at `start`. (x, y) = centre. */
const Mk: React.FC<{ kind: 'ok' | 'no'; x: number; y: number; start: number; size?: number }> = ({ kind, x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  const col = kind === 'ok' ? C.green : C.red;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={col} />
      {kind === 'ok' ? (
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
      )}
    </svg>
  );
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
    {children}
  </svg>
);

// ---------- remainder grid ----------

type Cell = { a: number; b: number; color: string; start: number };
const CELL_FILL: Record<string, string> = { [GOOD]: 'rgba(33,196,93,0.38)', [SECOND]: 'rgba(123,97,255,0.38)', [ZERO]: 'rgba(143,199,173,0.6)', [TRAP]: 'rgba(239,67,67,0.3)' };

/** n×n grid, columns = a's remainder (left to right), rows = b's remainder (top to bottom). */
const Grid: React.FC<{
  ox: number; oy: number; n: number; cell: number;
  head?: number[]; headSize?: number; headStart?: (i: number) => number; idx?: boolean;
  cells?: Cell[]; opacity?: number; axes?: boolean; axisStart?: number; axisSize?: number; aRight?: boolean;
}> = ({ ox, oy, n, cell, head, headSize = 44, headStart, idx = false, cells = [], opacity = 1, axes = true, axisStart = 0, axisSize = 48, aRight = false }) => {
  const f = useCurrentFrame();
  const W = n * cell;
  const ax = ease(f, axisStart, 12);
  return (
    <g opacity={opacity}>
      {range(n).flatMap((i) => range(n).map((j) => (
        <rect key={`${i}-${j}`} x={ox + i * cell} y={oy + j * cell} width={cell} height={cell} fill="#fff" stroke={C.line} strokeWidth={2} />
      )))}
      {cells.map((c, k) => {
        const p = pop(f, c.start);
        if (p <= 0) return null;
        const cx = ox + (c.a + 0.5) * cell;
        const cy = oy + (c.b + 0.5) * cell;
        const w = (cell - 4) * Math.min(1, p);
        return <rect key={k} x={cx - w / 2} y={cy - w / 2} width={w} height={w} rx={cell * 0.12} fill={CELL_FILL[c.color]} stroke={c.color} strokeWidth={cell > 60 ? 5 : 3} />;
      })}
      {head && head.map((v, i) => {
        const p = ease(f, headStart ? headStart(i) : -100, 10);
        if (p <= 0) return null;
        return (
          <g key={i} opacity={p}>
            <text x={ox + (i + 0.5) * cell} y={oy - 14} fontFamily={NUNITO} fontWeight={900} fontSize={headSize} textAnchor="middle" fill={C.ink}>{v}</text>
            <text x={ox - 16} y={oy + (i + 0.5) * cell + headSize * 0.36} fontFamily={NUNITO} fontWeight={900} fontSize={headSize} textAnchor="end" fill={C.ink}>{v}</text>
            {idx && (
              <>
                <text x={ox + (i + 0.5) * cell} y={oy + W + 36} fontFamily={NUNITO} fontWeight={700} fontSize={32} textAnchor="middle" fill={C.muted}>{i}</text>
                <text x={ox + W + 20} y={oy + (i + 0.5) * cell + 11} fontFamily={NUNITO} fontWeight={700} fontSize={32} textAnchor="start" fill={C.muted}>{i}</text>
              </>
            )}
          </g>
        );
      })}
      {axes && (
        <g opacity={ax}>
          <text x={aRight ? ox + W + 16 : ox + W / 2} y={aRight ? oy - 12 : oy - headSize - 30} fontFamily={NUNITO} fontWeight={900} fontSize={axisSize} textAnchor={aRight ? 'start' : 'middle'} fill={C.ink}>a →</text>
          <text x={ox - headSize - 40} y={oy + W / 2 + axisSize * 0.35} fontFamily={NUNITO} fontWeight={900} fontSize={axisSize} textAnchor="end" fill={C.ink}>b ↓</text>
        </g>
      )}
      <rect x={ox} y={oy} width={W} height={W} fill="none" stroke={C.ink} strokeOpacity={0.35} strokeWidth={3} />
    </g>
  );
};

const good5 = (): [number, number][] => range(5).flatMap((a) => range(5).map((b): [number, number] => [a, b])).filter(([a, b]) => (a * a + b * b) % 5 === 0);
const cells5 = (start: (a: number, b: number) => number): Cell[] =>
  good5().map(([a, b]) => ({ a, b, color: a === 0 && b === 0 ? ZERO : sq(a, 5) === 1 ? GOOD : SECOND, start: start(a, b) }));

const SQ5 = range(5).map((r) => sq(r, 5));
const SQ13 = range(13).map((r) => sq(r, 13));
const cells13 = (g: (b: number) => number, p: (b: number) => number, z: number): Cell[] => [
  ...range(12).map((k): Cell => ({ a: (5 * (k + 1)) % 13, b: k + 1, color: GOOD, start: g(k) })),
  ...range(12).map((k): Cell => ({ a: (8 * (k + 1)) % 13, b: k + 1, color: SECOND, start: p(k) })),
  { a: 0, b: 0, color: ZERO, start: z },
];

// ---------- question card + choices ----------

const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; mark?: { rng?: number; pairs?: number; div?: number } }> = ({ x, y, w, size, start, mark = {} }) => {
  const f = useCurrentFrame();
  const M = (on: number | undefined, children: React.ReactNode) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  const t = size * 1.05;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '30px 48px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div style={{ whiteSpace: 'nowrap' }}>
        {M(mark.rng, <>Pick whole numbers <Tex tex="a" size={t} /> and <Tex tex="b" size={t} />, with <Tex tex="1\le a\le 130" size={t} /> and <Tex tex="1\le b\le 130" size={t} />.</>)}
      </div>
      <div style={{ whiteSpace: 'nowrap' }}>
        For {M(mark.pairs, 'how many ordered pairs')} <Tex tex="(a,b)" size={t} /> is <Tex tex="a^2+b^2" size={t} /> {M(mark.div, <>divisible by <Tex tex="65?" size={t} /></>)}
      </div>
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start: (i: number) => number; ok?: number; okStart?: number; gap?: number }> = ({ x, y, size = 44, start, ok, okStart = 0, gap = 20 }) => {
  const f = useCurrentFrame();
  const g = ok === undefined ? 0 : ease(f, okStart, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const isOk = i === ok;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: isOk && g > 0.5 ? 'rgba(33,196,93,0.18)' : C.card, border: `4px solid ${isOk && g > 0.5 ? C.green : 'transparent'}`, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** Mini picture of the 2×2 blocks: `lit[k]` = block k (row-major) lit, others grey. */
const Blocks: React.FC<{ x: number; y: number; size: number; lit: boolean[]; start: number; color?: string; labelSize?: number; out?: number }> = ({ x, y, size, lit, start, color = GOOD, labelSize = 0, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  const gap = 14;
  const s = (size - gap) / 2;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, opacity: o }}>
      {lit.map((on, k) => (
        <div key={k} style={{ position: 'absolute', left: (k % 2) * (s + gap), top: Math.floor(k / 2) * (s + gap), width: s, height: s, borderRadius: 14, background: on ? CELL_FILL[color] : '#eceef3', border: `5px solid ${on ? color : '#d5d9e3'}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: labelSize, fontWeight: 900, color: on ? C.ink : C.muted }}>
          {labelSize > 0 ? '65×65' : ''}
        </div>
      ))}
    </div>
  );
};

// ---------- Scene: intro ----------

const IN_X = 190;
const IN_Y = 190;
const IN_S = 600;

const BigSquare: React.FC<{ ox: number; oy: number; s: number; lines?: number }> = ({ ox, oy, s, lines = 26 }) => (
  <g>
    <rect x={ox} y={oy} width={s} height={s} fill="#fff" stroke={C.ink} strokeOpacity={0.4} strokeWidth={4} rx={6} />
    {range(lines - 1).map((i) => (
      <g key={i} stroke={C.line} strokeWidth={2}>
        <line x1={ox + ((i + 1) * s) / lines} y1={oy} x2={ox + ((i + 1) * s) / lines} y2={oy + s} />
        <line x1={ox} y1={oy + ((i + 1) * s) / lines} x2={ox + s} y2={oy + ((i + 1) * s) / lines} />
      </g>
    ))}
  </g>
);

const GuessPills: React.FC<{ y: number; start: number; pulse?: boolean; done?: number; stack?: boolean }> = ({ y, start, pulse = true, done, stack = false }) => {
  const f = useCurrentFrame();
  const k = pulse ? 1 + 0.045 * Math.sin((f / 30) * 2 * Math.PI * 1.4) : 1;
  const p = ease(f, start, 10);
  const d = done === undefined ? 0 : ease(f, done, 12);
  return (
    <div style={{ position: 'absolute', left: stack ? 1000 : 0, right: 0, top: y, display: 'flex', flexDirection: stack ? 'column' : 'row', alignItems: stack ? 'flex-start' : undefined, justifyContent: 'center', gap: stack ? 26 : 50, opacity: p, transformOrigin: 'left center', transform: `translateY(${(1 - p) * 24}px) scale(${k})` }}>
      <Pill x={0} y={0} color={C.blue} style={{ position: 'static', fontSize: 50, opacity: 1 - d * 0.55 }}>More than 1,000?</Pill>
      <Pill x={0} y={0} color={C.violet} style={{ position: 'static', fontSize: 50, boxShadow: d > 0.5 ? `0 0 0 8px ${C.green}` : undefined }}>Fewer than 1,000?</Pill>
    </div>
  );
};

const Intro: SceneComponent = ({ scene }) => {
    return (
    <>
      <Svg>
        <BigSquare ox={IN_X} oy={IN_Y} s={IN_S} />
      </Svg>
      <Tag x={IN_X + IN_S / 2} y={IN_Y - 66} start={-100} center w={IN_S} size={46} color={F5}>a: 1 → 130</Tag>
      <div style={{ position: 'absolute', left: IN_X - 56 - 150, top: IN_Y + IN_S / 2 - 30, width: 300, textAlign: 'center', transform: 'rotate(-90deg)', fontSize: 46, fontWeight: 900, color: F13, opacity: 1 }}>b: 1 → 130</div>
      <Eq x={1000} y={200} start={-100} size={130} tex="a^2+b^2" />
      <Tag x={1000} y={380} start={-100} size={96} color={C.violet}>÷ 65 ?</Tag>
      <Tag x={1000} y={540} start={at(scene, 0, 0.1)} size={58} color={C.ink}>130 × 130 = 16,900 pairs</Tag>
      <GuessPills y={650} start={at(scene, 0, 0.45)} stack />
    </>
  );
};

// ---------- Scene: question / name / try ----------

const Question: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={100} y={160} w={1700} size={50} start={at(scene, 0, 0)} mark={{ rng: at(scene, 1, 0.3), pairs: at(scene, 2, 0.15), div: at(scene, 2, 0.6) }} />
    <ChoiceRow x={110} y={560} size={52} start={(i) => (i < 3 ? at(scene, 3, 0.35 + i * 0.22) : at(scene, 4, 0.3 + (i - 3) * 0.35))} />
  </>
);

const NameScene: SceneComponent = () => (
  <>
    <QuestionCard x={100} y={160} w={1700} size={50} start={-100} />
    <ChoiceRow x={110} y={560} size={52} start={() => -100} />
  </>
);

const PauseScene = (seconds: number): SceneComponent => ({ scene }) => {
  return (
    <>
      <QuestionCard x={60} y={150} w={1330} size={38} start={-100} />
      <ChoiceRow x={60} y={460} size={46} gap={14} start={() => -100} />
      <Countdown scene={scene} seconds={seconds} x={1640} y={520} tick={TICK} />
    </>
  );
};

// ---------- Scene: asked ----------

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ox = 170;
  const oy = 190;
  const cell = 90;
  const n = 6;
  const dot = (a: number, b: number, color: string, start: number, lab: string) => {
    const p = pop(f, start);
    return (
      <g key={lab} opacity={Math.min(1, p)}>
        <circle cx={ox + (a - 0.5) * cell} cy={oy + (b - 0.5) * cell} r={39 * Math.min(1, p)} fill={color} />
        <text x={ox + (a - 0.5) * cell} y={oy + (b - 0.5) * cell + 11} fontFamily={NUNITO} fontWeight={900} fontSize={30} textAnchor="middle" fill="#fff">{lab}</text>
      </g>
    );
  };
  return (
    <>
      <Svg>
        <Grid ox={ox} oy={oy} n={n} cell={cell} axes={false} />
        {range(n).map((i) => (
          <g key={i}>
            <text x={ox + (i + 0.5) * cell} y={oy - 16} fontFamily={NUNITO} fontWeight={800} fontSize={34} textAnchor="middle" fill={C.muted}>{i + 1}</text>
            <text x={ox - 18} y={oy + (i + 0.5) * cell + 12} fontFamily={NUNITO} fontWeight={800} fontSize={34} textAnchor="end" fill={C.muted}>{i + 1}</text>
          </g>
        ))}
        {dot(1, 2, F5, at(scene, 0, 0.12), '1,2')}
        {dot(2, 1, F13, at(scene, 0, 0.55), '2,1')}
      </Svg>
      <Tag x={ox + (n * cell) / 2} y={oy - 100} start={0} center w={n * cell} size={44} color={C.muted}>a →</Tag>
      <Eq x={820} y={230} start={at(scene, 0, 0.6)} size={78} tex={`(1,2)\\;\\neq\\;(2,1)`} />
      <Tag x={820} y={350} start={at(scene, 0, 0.7)} size={44} color={C.muted}>two different dots: the order counts</Tag>
      <Eq x={820} y={500} start={at(scene, 1, 0.3)} size={72} tex="130\times130=16{,}900" />
      <Box x={820} y={640} w={1000} h={110} start={at(scene, 1, 0.65)} border={C.violet} bg={C.violetSoft}>
        <span style={{ fontSize: 40 }}>count pairs with</span>
        <Tex tex="65\mid a^2+b^2" size={56} />
      </Box>
    </>
  );
};

// ---------- Scene: sol1-split ----------

const Split: SceneComponent = ({ scene }) => {
    return (
    <>
      <Eq x={130} y={170} start={at(scene, 0, 0.45)} size={84} tex={`65=${tc(F5, '5')}\\times${tc(F13, '13')}`} />
      <Tag x={900} y={196} start={at(scene, 0, 0.8)} size={46} color={C.muted}>no common factor</Tag>
      <Eq x={130} y={340} start={at(scene, 1, 0.2)} size={68} tex={`65\\mid N\\;\\Longleftrightarrow\\;${tc(F5, '5\\mid N')}\\;\\text{and}\\;${tc(F13, '13\\mid N')}`} />
      <Eq x={130} y={520} start={at(scene, 2, 0.35)} size={68} tex={`(a+5)^2=a^2+\\underline{${tc(F5, '10a+25')}}`} />
      <Tag x={130} y={640} start={at(scene, 2, 0.6)} size={46} color={F5}>a multiple of 5</Tag>
      <Tag x={130} y={730} start={at(scene, 2, 0.8)} size={52} color={C.ink}>so only remainders matter</Tag>
    </>
  );
};

// ---------- Scene: sol1-five ----------

const Five: SceneComponent = ({ scene }) => {
  const cs = cells5((a, b) => {
    if (a === 0 && b === 0) return at(scene, 2, 0.1);
    return sq(a, 5) === 1 ? at(scene, 2, 0.3) : at(scene, 2, 0.47);
  });
  return (
    <>
      <Svg>
        <Grid ox={250} oy={230} n={5} cell={110} head={SQ5} headStart={(i) => at(scene, 0, 0.4 + i * 0.1)} idx cells={cs} axisStart={at(scene, 0, 0.1)} />
      </Svg>
      <Tag x={960} y={110} start={at(scene, 0, 0.1)} size={38} color={C.muted}>squares, by 5</Tag>
      <Eq x={960} y={190} start={at(scene, 1, 0.25)} size={64} tex={`${tc(ZERO, '0+0')}=0`} />
      <Eq x={960} y={310} start={at(scene, 1, 0.5)} size={64} tex={`${tc(GOOD, '1+4')}=5`} />
      <Eq x={960} y={430} start={at(scene, 1, 0.72)} size={64} tex={`${tc(SECOND, '4+1')}=5`} />
      <Eq x={960} y={570} start={at(scene, 2, 0.12)} size={64} tex={`${tc(ZERO, '1')}`} />
      <Eq x={960} y={570} start={at(scene, 2, 0.3)} size={64} tex={`${tc(ZERO, '1')}+${tc(GOOD, '4')}`} out={at(scene, 2, 0.47)} />
      <Eq x={960} y={570} start={at(scene, 2, 0.47)} size={64} tex={`${tc(ZERO, '1')}+${tc(GOOD, '4')}+${tc(SECOND, '4')}=9`} />
      <Box x={960} y={690} w={330} h={100} start={at(scene, 2, 0.62)} border={C.green} bg="rgba(33,196,93,0.12)">
        <span style={{ fontSize: 52, fontWeight: 900 }}>9 of 25</span>
      </Box>
    </>
  );
};

// ---------- Scene: sol1-thirteen ----------

const Thirteen: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const OX = 190;
  const OY = 155;
  const CELL = 53;
  const cs = cells13(
    (k) => at(scene, 2, 0.15 + (k / 12) * 0.75),
    (k) => at(scene, 4, 0.25 + (k / 12) * 0.5),
    at(scene, 5, 0.6),
  );
  const swap = at(scene, 3, 0);
  // strip of the squares by 13 (right side, from line 3): remainder r on top, r² by 13 under it
  const SX = 1075; // centre of column 0
  const SW = 64;
  const strip = ease(f, swap + 4, 10);
  const arcP = (i: number) => ease(f, at(scene, 3, 0.3 + i * 0.08), 12);
  const hy = 300;
  return (
    <>
      <Svg>
        <Grid ox={OX} oy={OY} n={13} cell={CELL} head={range(13)} headSize={38} headStart={() => 0} cells={cs} axisSize={44} aRight />
        {strip > 0 && (
          <g opacity={strip}>
            <text x={SX - 40} y={200} fontFamily={NUNITO} fontWeight={900} fontSize={44} textAnchor="end" fill={C.muted}>r</text>
            <text x={SX - 40} y={270} fontFamily={NUNITO} fontWeight={900} fontSize={44} textAnchor="end" fill={C.blue}>r²</text>
            {range(13).map((i) => (
              <g key={i}>
                <text x={SX + i * SW} y={200} fontFamily={NUNITO} fontWeight={800} fontSize={42} textAnchor="middle" fill={C.muted}>{i}</text>
                <text x={SX + i * SW} y={270} fontFamily={NUNITO} fontWeight={800} fontSize={42} textAnchor="middle" fill={C.ink}>{SQ13[i]}</text>
              </g>
            ))}
            <line x1={SX - SW / 2} y1={222} x2={SX + 12.5 * SW} y2={222} stroke={C.line} strokeWidth={3} />
          </g>
        )}
        {range(6).map((k) => {
          const i = k + 1;
          const x1 = SX + i * SW;
          const x2 = SX + (13 - i) * SW;
          const h = 14 + (x2 - x1) * 0.12;
          const p = arcP(k);
          if (p <= 0) return null;
          return <path key={k} d={`M ${x1} ${hy} Q ${(x1 + x2) / 2} ${hy + h * 2} ${x2} ${hy}`} fill="none" stroke={C.blue} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
        })}
      </Svg>
      <Tag x={1050} y={110} start={at(scene, 3, 0.1)} size={36} color={C.muted}>squares by 13</Tag>
      <Eq x={1000} y={170} start={at(scene, 0, 0.3)} size={64} tex={`5^2=25=26-1`} out={swap} />
      <Eq x={1000} y={280} start={at(scene, 1, 0.35)} size={64} tex={`(5b)^2+b^2=26b^2`} out={swap} />
      <Tag x={1000} y={400} start={at(scene, 2, 0.2)} size={46} color={GOOD} out={swap}>26b² is a multiple of 13: a ≡ 5b</Tag>
      <Tag x={1000} y={420} start={at(scene, 3, 0.3)} size={46} color={C.blue}>each nonzero value shows up twice</Tag>
      <Tag x={1000} y={495} start={at(scene, 4, 0.2)} size={46} color={C.ink}>
        partners: <span style={{ color: GOOD }}>a ≡ 5b</span> and <span style={{ color: SECOND }}>a ≡ 8b</span>
      </Tag>
      <Tag x={1000} y={570} start={at(scene, 5, 0.3)} size={46} color={C.ink}>b ≡ 0: only a ≡ 0</Tag>
      <Eq x={1000} y={665} start={at(scene, 6, 0.3)} size={64} tex={`${tc(ZERO, '1')}+${tc(GOOD, '12')}\\times2=25`} />
      <Box x={1000} y={765} w={330} h={85} start={at(scene, 6, 0.6)} border={C.green} bg="rgba(33,196,93,0.12)">
        <span style={{ fontSize: 48, fontWeight: 900 }}>25 of 169</span>
      </Box>
    </>
  );
};

// ---------- Scene: sol1-glue ----------

const Glue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const TX = 190;
  const TY = 470;
  const TC = 66;
  const fillFrom = at(scene, 1, 0.12);
  const per = (at(scene, 1, 0.85) - fillFrom) / 65;
  const swap = at(scene, 3, 0);
  const tab = fadeTo(f, swap, 0, 10) * ease(f, at(scene, 1, 0), 10);
  const num = (n: number) => fillFrom + (n - 1) * per;
  const c5 = good5().map(([a, b]) => ({ a, b, color: sq(a, 5) === 1 ? GOOD : a === 0 && b === 0 ? ZERO : SECOND, start: -100 }));
  const c13 = cells13(() => -100, () => -100, -100);
  return (
    <>
      <Eq x={130} y={160} start={at(scene, 0, 0.3)} size={60} tex={`${tc(C.ink, '47')}=9\\times${tc(F5, '5')}+${tc(F5, '2')}`} out={swap} />
      <Eq x={960} y={160} start={at(scene, 0, 0.6)} size={60} tex={`47=3\\times${tc(F13, '13')}+${tc(F13, '8')}`} out={swap} />
      <Tag x={130} y={260} start={at(scene, 0, 0.45)} size={44} out={swap} color={F5}>remainder 2 by 5</Tag>
      <Tag x={960} y={260} start={at(scene, 0, 0.75)} size={44} out={swap} color={F13}>remainder 8 by 13</Tag>
      <Svg>
        <g opacity={tab}>
          {range(5).flatMap((r) => range(13).map((c) => (
            <rect key={`${r}-${c}`} x={TX + c * TC} y={TY + r * TC} width={TC} height={TC} fill="#fff" stroke={C.line} strokeWidth={2} />
          )))}
          {range(65).map((k) => {
            const n = k + 1;
            const p = ease(f, num(n), 5);
            if (p <= 0) return null;
            const r = n % 5;
            const c = n % 13;
            const is47 = n === 47;
            return (
              <g key={n} opacity={p}>
                <rect x={TX + c * TC + 2} y={TY + r * TC + 2} width={TC - 4} height={TC - 4} rx={8} fill={is47 ? 'rgba(33,196,93,0.3)' : 'rgba(123,97,255,0.12)'} stroke={is47 ? C.green : 'none'} strokeWidth={4} />
                <text x={TX + (c + 0.5) * TC} y={TY + (r + 0.5) * TC + 14} fontFamily={NUNITO} fontWeight={800} fontSize={40} textAnchor="middle" fill={C.ink}>{n}</text>
              </g>
            );
          })}
          <rect x={TX} y={TY} width={13 * TC} height={5 * TC} fill="none" stroke={C.ink} strokeOpacity={0.35} strokeWidth={3} />
          {range(13).map((c) => (
            <text key={`c${c}`} x={TX + (c + 0.5) * TC} y={TY - 14} fontFamily={NUNITO} fontWeight={800} fontSize={38} textAnchor="middle" fill={F13}>{c}</text>
          ))}
          {range(5).map((r) => (
            <text key={`r${r}`} x={TX - 14} y={TY + (r + 0.5) * TC + 13} fontFamily={NUNITO} fontWeight={800} fontSize={38} textAnchor="end" fill={F5}>{r}</text>
          ))}
        </g>
      </Svg>
      <Tag x={TX} y={TY - 100} start={at(scene, 1, 0.05)} size={36} color={F13} out={swap}>remainder by 13 →</Tag>
      <Tag x={40} y={TY + 2 * TC} start={at(scene, 1, 0.05)} size={36} color={F5} out={swap} w={110}>by 5 ↓</Tag>
      <Tag x={1090} y={500} start={at(scene, 2, 0.15)} size={46} color={C.ink} w={790} out={swap}>same pair of remainders?</Tag>
      <Eq x={1090} y={580} start={at(scene, 2, 0.35)} size={56} tex="\Rightarrow\;65\mid\text{difference}" out={swap} />
      <Tag x={1090} y={680} start={at(scene, 2, 0.6)} size={44} color={C.muted} w={790} out={swap}>but 1 to 65 are less than 65 apart</Tag>
      {/* L3: the two grids side by side */}
      <Svg>
        <Grid ox={160} oy={250} n={5} cell={76} cells={c5.map((c) => ({ ...c, start: at(scene, 3, 0.1) }))} axes={false} opacity={ease(f, swap + 4, 10)} />
        <Grid ox={820} oy={190} n={13} cell={46} cells={c13.map((c) => ({ ...c, start: at(scene, 3, 0.15) }))} axes={false} opacity={ease(f, swap + 4, 10)} />
      </Svg>
      <Tag x={655} y={380} start={at(scene, 3, 0.3)} size={56} color={C.violet}>AND</Tag>
      <Tag x={160} y={170} start={at(scene, 3, 0.2)} size={44} color={F5} w={380}>good by 5</Tag>
      <Tag x={820} y={110} start={at(scene, 3, 0.2)} size={44} color={F13}>good by 13</Tag>
      <Eq x={1480} y={290} start={at(scene, 4, 0.2)} size={64} tex={`${tc(F5, '9')}\\times${tc(F13, '25')}`} />
      <Eq x={1480} y={400} start={at(scene, 4, 0.5)} size={72} tex="=225" color={C.green} />
      <Tag x={1480} y={520} start={at(scene, 4, 0.7)} size={40} color={C.muted} w={380}>good pairs per 65 × 65 block</Tag>
    </>
  );
};

// ---------- Scene: sol1-blocks ----------

const goodPairs = (() => {
  const out: [number, number][] = [];
  for (let a = 1; a <= 65; a++) for (let b = 1; b <= 65; b++) if ((a * a + b * b) % 65 === 0) out.push([a, b]);
  return out;
})();

const Blocks130: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ox = 150;
  const oy = 150;
  const S = 640;
  const u = S / 130;
  const split = ease(f, at(scene, 0, 0.12), 14);
  const starts = [at(scene, 0, 0.3), at(scene, 0, 0.58), at(scene, 0, 0.74), at(scene, 0, 0.88)];
  const offs: [number, number][] = [[0, 0], [65, 0], [0, 65], [65, 65]];
  const copies = starts.filter((s) => f >= s).length;
  const dotsP = (k: number) => ease(f, starts[k], k === 0 ? 40 : 12);
  return (
    <>
      <Svg>
        <rect x={ox} y={oy} width={S} height={S} fill="#fff" stroke={C.ink} strokeOpacity={0.4} strokeWidth={4} rx={6} />
        <g stroke={C.ink} strokeOpacity={0.55} strokeWidth={5} opacity={split}>
          <line x1={ox + S / 2} y1={oy} x2={ox + S / 2} y2={oy + S} />
          <line x1={ox} y1={oy + S / 2} x2={ox + S} y2={oy + S / 2} />
        </g>
        {offs.map(([dx, dy], k) => {
          const p = dotsP(k);
          if (p <= 0) return null;
          return (
            <g key={k} fill={k === 0 ? C.green : C.primary} opacity={k === 0 ? 1 : 0.9}>
              {goodPairs.map(([a, b], i) => {
                const q = k === 0 ? Math.min(1, Math.max(0, p * 1.6 - (i / goodPairs.length) * 0.6)) : p;
                return q <= 0 ? null : <circle key={i} cx={ox + (a - 0.5 + dx) * u} cy={oy + (b - 0.5 + dy) * u} r={3.4 * q} />;
              })}
            </g>
          );
        })}
      </Svg>
      {copies > 0 && (
        <div key={copies} style={{ position: 'absolute', left: 960, top: 190, fontSize: 150, fontWeight: 900, color: C.green, transform: `scale(${0.85 + 0.15 * pop(f, starts[copies - 1])})`, transformOrigin: 'left center', opacity: fadeTo(f, at(scene, 1, 0), 0, 10) }}>
          ×{copies}
        </div>
      )}
      <Tag x={960} y={360} start={at(scene, 0, 0.6)} size={46} color={C.muted} w={850} out={at(scene, 1, 0)}>the same pattern in every block</Tag>
      <Eq x={960} y={200} start={at(scene, 1, 0.35)} size={96} tex="4\times225=900" />
      <ChoiceRow x={950} y={380} size={40} gap={12} start={() => at(scene, 1, 0.5)} ok={2} okStart={at(scene, 1, 1)} />
      <Answer x={1120} y={690} value="C" start={at(scene, 1, 1)} chime={CHIME} />
      <Tag x={1290} y={620} start={at(scene, 1, 1)} size={130} color={C.green}>900</Tag>
    </>
  );
};

// ---------- Scene: sol2-magic ----------

const Chip: React.FC<{ x: number; y: number; w: number; start: number; n: string; color: string }> = ({ x, y, w, start, n, color }) => (
  <Box x={x} y={y} w={w} h={100} start={start} border={color} bg={C.card}>
    <span style={{ fontSize: 64, fontWeight: 900, color }}>{n}</span>
  </Box>
);

const Magic: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = at(scene, 6, 0);
  const tbl = ease(f, at(scene, 6, 0.05), 12);
  const cellW = 250;
  const T = (r: number, c: number, v: string, color: string, st: number) => (
    <Box key={`${r}${c}`} x={420 + c * (cellW + 14)} y={300 + r * 124} w={cellW} h={110} start={st} border={color} bg={C.card}>
      <span style={{ fontSize: 72, fontWeight: 900, color }}>{v}</span>
    </Box>
  );
  return (
    <>
      <Tag x={130} y={150} start={at(scene, 0, 0.3)} size={56} color={C.ink} out={out}>Fix b. Hunt for its partners a.</Tag>
      <Eq x={130} y={240} start={at(scene, 1, 0.5)} size={72} tex={`8^2+1=65`} out={out} />
      <Eq x={130} y={350} start={at(scene, 2, 0.4)} size={64} tex={`(8b)^2+b^2=64b^2+b^2=65b^2`} out={out} />
      <Eq x={130} y={470} start={at(scene, 3, 0.45)} size={64} tex={`18^2+1=325=5\\times65`} out={out} />
      <Eq x={130} y={590} start={at(scene, 4, 0.3)} size={64} tex={`57=65-8`} out={out} />
      <Eq x={760} y={590} start={at(scene, 4, 0.55)} size={64} tex={`47=65-18`} out={out} />
      <Chip x={130} y={700} w={150} start={at(scene, 2, 0.8)} n="8" color={SECOND} />
      <Chip x={300} y={700} w={150} start={at(scene, 3, 0.85)} n="18" color={SECOND} />
      <Chip x={470} y={700} w={150} start={at(scene, 4, 0.75)} n="47" color={GOOD} />
      <Chip x={640} y={700} w={150} start={at(scene, 4, 0.9)} n="57" color={GOOD} />
      <Tag x={830} y={690} start={at(scene, 5, 0.1)} size={44} color={C.muted} out={out}>only the remainder by 65 matters</Tag>
      <Tag x={830} y={760} start={at(scene, 5, 0.35)} size={44} color={C.ink} out={out}>b = 1: a = 8, 18, 47, 57, 73, 83, 112, 122</Tag>
      {/* L6–L7: 2×2 table (for b = 1) */}
      {tbl > 0 && (
        <>
          <Tag x={50} y={160} start={at(scene, 6, 0.05)} size={40} color={C.muted}>for b = 1</Tag>
          <Tag x={420 + cellW + 7} y={160} start={at(scene, 7, 0.05)} size={44} color={F13} w={2 * cellW + 14} center>by 13</Tag>
          <Tag x={420} y={225} start={at(scene, 7, 0.1)} size={46} color={F13} w={cellW} center>a ≡ 5b</Tag>
          <Tag x={420 + cellW + 14} y={225} start={at(scene, 7, 0.2)} size={46} color={F13} w={cellW} center>a ≡ 8b</Tag>
          <Tag x={50} y={335} start={at(scene, 6, 0.3)} size={44} color={F5} w={350}>by 5: a ≡ 2b</Tag>
          <Tag x={50} y={459} start={at(scene, 6, 0.45)} size={44} color={F5} w={350}>by 5: a ≡ 3b</Tag>
          <Eq x={50} y={560} start={at(scene, 6, 0.65)} size={64} tex={`2^2=4=5-1`} color={F5} />
          {T(0, 0, '57', GOOD, at(scene, 7, 0.3))}
          {T(0, 1, '47', GOOD, at(scene, 7, 0.38))}
          {T(1, 0, '18', SECOND, at(scene, 7, 0.46))}
          {T(1, 1, '8', SECOND, at(scene, 7, 0.54))}
          <Eq x={1000} y={325} start={at(scene, 7, 0.55)} size={72} tex={`2\\times2=4`} />
          <Tag x={1000} y={420} start={at(scene, 7, 0.62)} size={46} color={C.muted} w={650}>partners per block</Tag>
        </>
      )}
    </>
  );
};

// ---------- Scene: sol2-count ----------

const Count: SceneComponent = ({ scene }) => {
    const X = [130, 520, 1090, 1390];
  const hy = 270;
  const ry = (i: number) => 330 + i * 106;
  const rowBg = (i: number, st: number, color = C.line) => <Box key={i} x={110} y={ry(i) - 8} w={1700} h={98} start={st} border={color} bg={C.card} radius={20} />;
  const lbl = (i: number, st: number, txt: React.ReactNode, color = C.ink) => <Tag x={X[0]} y={ry(i) + 16} start={st} size={36} color={color} w={420}>{txt}</Tag>;
  return (
    <>
      <Eq x={130} y={150} start={at(scene, 0, 0.3)} size={52} tex={`130\\div5=26`} />
      <Eq x={620} y={150} start={at(scene, 0, 0.55)} size={52} tex={`130\\div13=10`} />
      <Eq x={1160} y={150} start={at(scene, 0, 0.82)} size={52} tex={`\\text{both}:\\;65,\\,130\\to2`} />
      <Tag x={X[0]} y={hy} start={at(scene, 1, 0.1)} size={32} color={C.muted}>kind of b</Tag>
      <Tag x={X[1]} y={hy} start={at(scene, 1, 0.1)} size={32} color={C.muted}>how many b</Tag>
      <Tag x={X[2]} y={hy} start={at(scene, 1, 0.1)} size={32} color={C.muted}>partners a each</Tag>
      <Tag x={X[3]} y={hy} start={at(scene, 1, 0.1)} size={32} color={C.muted}>pairs</Tag>
      {/* row 1 */}
      {rowBg(0, at(scene, 1, 0.15))}
      {lbl(0, at(scene, 1, 0.2), 'no factor 5 or 13')}
      <Eq x={X[1]} y={ry(0)} start={at(scene, 1, 0.25)} size={44} tex={`130-26-10+2=96`} />
      <Eq x={X[2]} y={ry(0)} start={at(scene, 1, 0.75)} size={50} tex={`4\\times2=8`} />
      <Eq x={X[3]} y={ry(0)} start={at(scene, 2, 0.3)} size={50} tex={`96\\times8=768`} />
      {/* row 2 */}
      {rowBg(1, at(scene, 3, 0.05))}
      {lbl(1, at(scene, 3, 0.1), 'multiple of 5 only')}
      <Eq x={X[1]} y={ry(1)} start={at(scene, 3, 0.1)} size={50} tex={`26-2=24`} />
      <Eq x={X[2]} y={ry(1)} start={at(scene, 3, 0.45)} size={50} tex={`2\\times2=4`} />
      <Eq x={X[3]} y={ry(1)} start={at(scene, 3, 0.8)} size={50} tex={`24\\times4=96`} />
      {/* row 3 */}
      {rowBg(2, at(scene, 4, 0.05))}
      {lbl(2, at(scene, 4, 0.1), 'multiple of 13 only')}
      <Eq x={X[1]} y={ry(2)} start={at(scene, 4, 0.1)} size={50} tex={`10-2=8`} />
      <Eq x={X[2]} y={ry(2)} start={at(scene, 4, 0.45)} size={50} tex={`2\\times2=4`} />
      <Eq x={X[3]} y={ry(2)} start={at(scene, 4, 0.7)} size={50} tex={`8\\times4=32`} />
      {/* row 4 */}
      {rowBg(3, at(scene, 5, 0.05))}
      {lbl(3, at(scene, 5, 0.1), 'b = 65 or 130')}
      <Eq x={X[1]} y={ry(3)} start={at(scene, 5, 0.1)} size={50} tex={`2`} />
      <Eq x={X[2]} y={ry(3)} start={at(scene, 5, 0.5)} size={50} tex={`2`} />
      <Eq x={X[3]} y={ry(3)} start={at(scene, 5, 0.8)} size={50} tex={`2\\times2=4`} />
      {/* total */}
      <Eq x={130} y={760} start={at(scene, 6, 0.1)} size={64} color={C.green} tex={`768+96+32+4=900`} />
      <Box x={1020} y={760} w={380} h={52} start={at(scene, 7, 0.2)} border={C.blue} bg={C.card} radius={14}>
        <span style={{ fontSize: 30, color: C.muted }}>way 1: count by blocks</span>
      </Box>
      <Box x={1420} y={760} w={400} h={52} start={at(scene, 7, 0.45)} border={C.green} bg={C.card} radius={14}>
        <span style={{ fontSize: 30, color: C.muted }}>way 2: count by rows</span>
      </Box>
    </>
  );
};

// ---------- Scene: traps ----------

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = [
    { l: 'A', tex: '225=9\\times25', line: 0 },
    { l: 'B', tex: '450=225\\times2', line: 1 },
    { l: 'E', tex: '1800=900\\times2', line: 2 },
    { l: 'D', tex: '1296=36^2', line: 4 },
  ];
  const px = 1180;
  const dotP = (st: number, cx: number, cy: number, color: string, lab: string) => {
    const p = pop(f, st);
    return (
      <g key={lab} opacity={Math.min(1, p)}>
        <circle cx={cx} cy={cy} r={40 * Math.min(1, p)} fill={color} />
        <text x={cx} y={cy + 11} fontFamily={NUNITO} fontWeight={900} fontSize={30} textAnchor="middle" fill="#fff">{lab}</text>
      </g>
    );
  };
  return (
    <>
      {rows.map((r, i) => (
        <Box key={r.l} x={100} y={150 + i * 160} w={900} h={130} start={at(scene, r.line, 0.25)} border={TRAP} bg="rgba(239,67,67,0.07)">
          <span style={{ fontSize: 56, fontWeight: 900, color: TRAP, marginRight: 14 }}>{r.l}</span>
          <Tex tex={r.tex} size={60} />
        </Box>
      ))}
      {/* pictures, one per line */}
      <Blocks x={px + 40} y={170} size={380} lit={[true, false, false, false]} start={at(scene, 0, 0.35)} out={at(scene, 1, 0)} />
      <Tag x={px + 40} y={570} start={at(scene, 0, 0.6)} size={44} color={TRAP} w={560} out={at(scene, 1, 0)}>one block, three forgotten</Tag>
      <Blocks x={px + 40} y={170} size={380} lit={[true, true, false, false]} start={at(scene, 1, 0.35)} out={at(scene, 2, 0)} />
      <Tag x={px + 40} y={570} start={at(scene, 1, 0.6)} size={44} color={TRAP} w={560} out={at(scene, 2, 0)}>across only: ×2</Tag>
      <Svg>
        <g opacity={ease(f, at(scene, 1, 0.5), 10) * fadeTo(f, at(scene, 2, 0), 0, 10)}>
          <path d={`M ${px + 40} 140 L ${px + 410} 140 M ${px + 385} 118 L ${px + 410} 140 L ${px + 385} 162`} stroke={C.green} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d={`M ${px + 470} 170 L ${px + 470} 540 M ${px + 448} 515 L ${px + 470} 540 L ${px + 492} 515`} stroke={C.muted} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d={`M ${px + 440} 290 L ${px + 500} 420 M ${px + 500} 290 L ${px + 440} 420`} stroke={TRAP} strokeWidth={14} strokeLinecap="round" />
        </g>
      </Svg>
      <Blocks x={px + 40} y={170} size={380} lit={[true, true, true, true]} start={at(scene, 2, 0.35)} out={at(scene, 3, 0)} />
      <Tag x={px + 40} y={570} start={at(scene, 2, 0.6)} size={44} color={TRAP} w={560} out={at(scene, 3, 0)}>all four, doubled again</Tag>
      <Svg>
        <g opacity={ease(f, at(scene, 3, 0.1), 10) * fadeTo(f, at(scene, 4, 0), 0, 10)}>
          {range(3).flatMap((i) => range(3).map((j) => <rect key={`${i}${j}`} x={1210 + i * 110} y={490 + j * 110} width={110} height={110} fill="#fff" stroke={C.line} strokeWidth={3} />))}
          {dotP(at(scene, 3, 0.15), 1210 + 0.5 * 110, 490 + 1.5 * 110, F5, '1,2')}
          {dotP(at(scene, 3, 0.35), 1210 + 1.5 * 110, 490 + 0.5 * 110, F13, '2,1')}
        </g>
      </Svg>
      <Tag x={px + 40} y={170} start={at(scene, 3, 0.2)} size={44} color={TRAP} w={560} out={at(scene, 4, 0)}>(1,2) and (2,1) are already two cells</Tag>
      <Tag x={px + 40} y={420} start={at(scene, 3, 0.8)} size={60} color={TRAP} out={at(scene, 4, 0)}>counted twice</Tag>
      <Eq x={px + 40} y={300} start={at(scene, 4, 0.3)} size={64} color={TRAP} tex="36^2" />
      <Tag x={px + 40} y={420} start={at(scene, 4, 0.55)} size={46} color={TRAP} w={600}>no step here gives it</Tag>
    </>
  );
};

// ---------- Scene: variant ----------

const VariantCard: React.FC<{ start: number; mark?: number }> = ({ start, mark }) => {
  const f = useCurrentFrame();
  const size = 54;
  const t = size * 1.05;
  return (
    <div style={{ position: 'absolute', left: 100, top: 190, width: 1250, background: C.card, borderRadius: 32, padding: '34px 48px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Now <Tex tex="1\le a\le 20" size={t} /> and <Tex tex="1\le b\le 20" size={t} />. How many ordered pairs <Tex tex="(a,b)" size={t} /> have{' '}
      <span style={{ whiteSpace: 'nowrap' }}>{mark === undefined ? <Tex tex="10\mid a^2+b^2" size={t} /> : <Mark on={mark}><Tex tex="10\mid a^2+b^2" size={t} /></Mark>}?</span>
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={at(scene, 0, 0.4)} mark={at(scene, 1, 0.5)} />
    <Tag x={100} y={560} start={at(scene, 1, 0.7)} size={50} color={C.muted}>same method, new numbers</Tag>
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={-100} />
    <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- Scene: variant-sol ----------

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const par = (a: number, b: number): Cell | null => (a === b ? { a, b, color: GOOD, start: at(scene, 0, 0.55 + a * 0.15) } : null);
  const pc = [par(0, 0), par(1, 1)].filter((x): x is Cell => x !== null);
  const c5 = cells5(() => at(scene, 1, 0.3));
  const bx = 900;
  const by = 320;
  const bs = 380;
  const sp = ease(f, at(scene, 2, 0.5), 12);
  return (
    <>
      <Eq x={130} y={150} start={at(scene, 0, 0.2)} size={72} tex={`10=${tc(F5, '2')}\\times${tc(F13, '5')}`} />
      <Svg>
        <Grid ox={150} oy={400} n={2} cell={130} cells={pc} axes={false} />
        <Grid ox={520} oy={310} n={5} cell={60} cells={c5} axes={false} opacity={ease(f, at(scene, 1, 0), 10)} />
        <g opacity={ease(f, at(scene, 2, 0.4), 10)}>
          <rect x={bx} y={by} width={bs} height={bs} fill="#fff" stroke={C.ink} strokeOpacity={0.4} strokeWidth={4} rx={6} />
          <g stroke={C.ink} strokeOpacity={0.55} strokeWidth={5} opacity={sp}>
            <line x1={bx + bs / 2} y1={by} x2={bx + bs / 2} y2={by + bs} />
            <line x1={bx} y1={by + bs / 2} x2={bx + bs} y2={by + bs / 2} />
          </g>
        </g>
      </Svg>
      {['even', 'odd'].map((t, i) => (
        <Tag key={t} x={150 + i * 130} y={355} start={at(scene, 0, 0.45)} size={34} color={C.muted} w={130} center={false}>{t}</Tag>
      ))}
      <Tag x={150} y={670} start={at(scene, 0, 0.85)} size={48} color={C.green} w={400}>2 of 4 cells</Tag>
      <Tag x={520} y={650} start={at(scene, 1, 0.4)} size={48} color={C.green} w={300}>9 cells</Tag>
      <Eq x={900} y={160} start={at(scene, 2, 0.25)} size={72} tex={`2\\times9=18`} />
      {range(4).map((k) => <Tag key={k} x={bx + (k % 2) * (bs / 2)} y={by + Math.floor(k / 2) * (bs / 2) + bs / 4 - 34} start={at(scene, 2, 0.75 + k * 0.05)} size={60} color={C.green} w={bs / 2} center={false} weight={900}><div style={{ textAlign: 'center' }}>18</div></Tag>)}
      <Tag x={bx + bs + 40} y={by + 10} start={at(scene, 2, 0.6)} size={38} color={C.muted} w={560}>20 × 20 = four 10 × 10 blocks</Tag>
      <Eq x={bx + bs + 40} y={by + 140} start={at(scene, 3, 0.2)} size={76} tex={`4\\times18=72`} />
      <Answer x={1640} y={720} value="72" start={at(scene, 3, 1)} chime={CHIME} />
    </>
  );
};

// ---------- Scene: recap ----------

const Recap: SceneComponent = ({ scene }) => {
    const step = (i: number, n: string, txt: string, st: number) => (
    <Box key={i} x={110 + i * 590} y={470} w={560} h={150} start={st} border={C.violet} bg={C.card}>
      <span style={{ fontSize: 60, fontWeight: 900, color: C.violet }}>{n}</span>
      <span style={{ fontSize: 38, whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.2, maxWidth: 400 }}>{txt}</span>
    </Box>
  );
  return (
    <>
      <GuessPills y={170} start={-100} pulse={false} done={at(scene, 0, 0.35)} />
      <Mk kind="ok" x={1500} y={196} start={at(scene, 0, 0.4)} size={64} />
      <Tag x={960} y={310} start={at(scene, 0, 0.6)} size={64} color={C.green} center w={1400}>900, just under</Tag>
      {step(0, '1', 'Split into parts with no common factor', at(scene, 1, 0.1))}
      {step(1, '2', 'Count the good remainder cells', at(scene, 1, 0.45))}
      {step(2, '3', 'Multiply', at(scene, 1, 0.75))}
      <Tag x={960} y={680} start={at(scene, 2, 0.3)} size={60} color={C.ink} center w={1400}>× blocks across AND down</Tag>
      <SignOff start={at(scene, 3, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  name: NameScene,
  asked: Asked,
  try1: PauseScene(5),
  'sol1-split': Split,
  'sol1-five': Five,
  'sol1-thirteen': Thirteen,
  'sol1-glue': Glue,
  'sol1-blocks': Blocks130,
  'sol2-magic': Magic,
  'sol2-count': Count,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`2026-12-15-pairs-divisible-by-65-thumb`): the 13×13 remainder lattice with its 25 good cells lit. No answer.
export const Thumb: React.FC = () => {
  const CELL = 38;
  const OX = 110;
  const OY = 84;
  const cs = cells13(() => -100, () => -100, -100);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Over', <span key="o"><span style={{ color: C.violet }}>1,000</span>?</span>]}>
      <div style={{ position: 'relative', width: '100%', height: '100%', background: C.card, borderRadius: 36, boxShadow: '0 8px 28px rgba(30,40,80,0.07)' }}>
        <svg viewBox="0 0 660 660" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <Grid ox={OX} oy={OY} n={13} cell={CELL} cells={cs} axes={false} />
          <text x={OX + (13 * CELL) / 2} y={58} fontFamily={NUNITO} fontWeight={900} fontSize={50} textAnchor="middle" fill={C.ink}>a →</text>
          <text x={OX - 20} y={OY + (13 * CELL) / 2 + 16} fontFamily={NUNITO} fontWeight={900} fontSize={50} textAnchor="end" fill={C.ink}>b</text>
          <text x={OX + (13 * CELL) / 2} y={OY + 13 * CELL + 70} fontFamily={NUNITO} fontWeight={900} fontSize={64} textAnchor="middle" fill={C.violet}>÷ 65</text>
        </svg>
      </div>
    </ThumbFrame>
  );
};

