import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Mark } from '../../lib/ui';

export const SLUG = '2026-12-01-chairs-beside-someone';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // chosen chair
const GRY = '#9aa0a6'; // empty chair outline
const RED = C.red;
const VIO = C.violet; // inside blocks
const AMB = C.amber; // end blocks
const OK = C.green;
const INK = C.ink;
const T = String.raw;
const LATE = 1e9;

// ---------- helpers ----------
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 14}px)`, pointerEvents: 'none' }}>{children}</div>
  );
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, size = 60, color = INK, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 50, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1.15, transform: center ? 'translateX(-50%)' : undefined }}>{children}</div>
  </H>
);
/** A maths row that fades in at the first step; later steps swap the tex in place. */
const TS: React.FC<{ x: number; y: number; steps: [number, string][]; size?: number; color?: string; center?: boolean; out?: number }> = ({ x, y, steps, size = 60, color = INK, center, out }) => {
  const f = useCurrentFrame();
  let cur = steps[0][1];
  for (const [t, tex] of steps) if (f >= t) cur = tex;
  return (
    <H t={steps[0][0]} out={out}>
      <Tx x={x} y={y} tex={cur} size={size} color={color} center={center} />
    </H>
  );
};
const Pl: React.FC<{ x: number; y: number; t: number; out?: number; bg: string; size?: number; children: React.ReactNode }> = ({ x, y, t, out, bg, size = 46, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', background: bg, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </H>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
const Chime: React.FC<{ at: number; vol?: number }> = ({ at: s, vol = 0.3 }) => (
  <Sequence from={Math.max(0, s)} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={vol} />
  </Sequence>
);

// ---------- chairs ----------
type Kind = 'empty' | 'chosen' | 'lonely' | 'ghost' | 'removed';
const Person: React.FC<{ s: number }> = ({ s }) => (
  <g fill="#fff">
    <circle cx={0} cy={-s * 0.14} r={s * 0.14} />
    <path d={`M ${-s * 0.24} ${s * 0.27} Q ${-s * 0.24} ${s * 0.02} 0 ${s * 0.02} Q ${s * 0.24} ${s * 0.02} ${s * 0.24} ${s * 0.27} Z`} />
  </g>
);
const ChairG: React.FC<{ x: number; y: number; s: number; kind?: Kind; sc?: number; op?: number; q?: boolean }> = ({ x, y, s, kind = 'empty', sc = 1, op = 1, q }) => {
  const stroke = kind === 'lonely' ? RED : kind === 'chosen' ? GRN : GRY;
  const fill = kind === 'chosen' ? GRN : kind === 'lonely' ? 'rgba(239,67,67,0.15)' : '#fff';
  const dashed = kind === 'ghost' || kind === 'removed';
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={op}>
      <rect x={-s / 2} y={-s / 2} width={s} height={s} rx={s * 0.2} fill={fill} stroke={q ? RED : stroke} strokeWidth={Math.max(3, s * 0.055)} strokeDasharray={dashed ? `${s * 0.12} ${s * 0.1}` : undefined} opacity={dashed ? 0.8 : 1} />
      {kind === 'chosen' && <Person s={s} />}
      {kind === 'lonely' && <text y={s * 0.2} textAnchor="middle" fontSize={s * 0.64} fontWeight={900} fill={RED}>!</text>}
      {q && <text y={s * 0.2} textAnchor="middle" fontSize={s * 0.64} fontWeight={900} fill={RED}>?</text>}
      {kind === 'removed' && <line x1={-s * 0.28} y1={0} x2={s * 0.28} y2={0} stroke={RED} strokeWidth={s * 0.1} strokeLinecap="round" />}
    </g>
  );
};
/** A row of chairs numbered 1..n. chosen[i] / lonely[i] = frame at which chair i changes. */
const Row: React.FC<{ n: number; x0: number; pitch: number; y: number; s: number; chosen?: Record<number, number>; lonely?: Record<number, number>; op?: number; q?: Record<number, boolean> }> = ({ n, x0, pitch, y, s, chosen = {}, lonely = {}, op = 1, q = {} }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={op}>
      {range(n).map((k) => {
        const i = k + 1;
        const x = x0 + pitch * k;
        if (lonely[i] !== undefined && f >= lonely[i]) return <ChairG key={i} x={x} y={y} s={s} kind="lonely" sc={0.85 + 0.15 * pop(f, lonely[i])} />;
        if (chosen[i] !== undefined && f >= chosen[i]) return <ChairG key={i} x={x} y={y} s={s} kind="chosen" sc={0.7 + 0.3 * pop(f, chosen[i])} />;
        return <ChairG key={i} x={x} y={y} s={s} q={q[i]} />;
      })}
    </g>
  );
};
const Arrow: React.FC<{ x1: number; x2: number; y: number; color?: string; p?: number; w?: number }> = ({ x1, x2, y, color = GRN, p = 1, w = 6 }) => {
  if (p <= 0) return null;
  const d = Math.sign(x2 - x1);
  const xe = x1 + (x2 - x1) * p;
  const h = w * 2.6;
  return (
    <g>
      <line x1={x1} y1={y} x2={xe - d * h * 0.5} y2={y} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${xe},${y} ${xe - d * h},${y - h * 0.65} ${xe - d * h},${y + h * 0.65}`} fill={color} />
    </g>
  );
};
const Brace: React.FC<{ x1: number; x2: number; y: number; color: string; p: number }> = ({ x1, x2, y, color, p }) =>
  p <= 0 ? null : (
    <path d={`M ${x1} ${y - 16} L ${x1} ${y} L ${x2} ${y} L ${x2} ${y - 16}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  );
const Star: React.FC<{ x: number; y: number; r?: number; color?: string; sc?: number }> = ({ x, y, r = 34, color = RED, sc = 1 }) => {
  const pts = range(10).map((k) => {
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    const rr = k % 2 === 0 ? r : r * 0.45;
    return `${(x + Math.cos(a) * rr * sc).toFixed(1)},${(y + Math.sin(a) * rr * sc).toFixed(1)}`;
  });
  return <polygon points={pts.join(' ')} fill={color} />;
};
const Bar: React.FC<{ x: number; y: number }> = ({ x, y }) => <rect x={x - 6} y={y - 36} width={12} height={72} rx={6} fill={VIO} />;

// ---------- Figure C: block slots ----------
type Slot = { v?: React.ReactNode; col?: string; dim?: boolean };
const SX7 = [260, 493, 727, 960, 1193, 1427, 1660];
const SX5 = [400, 680, 960, 1240, 1520];
const Slots: React.FC<{ xs: number[]; y?: number; slots: Slot[]; op?: number; caps?: boolean; capSize?: number }> = ({ xs, y = 600, slots, op = 1, caps = true, capSize = 40 }) => {
  const last = xs.length - 1;
  return (
    <g opacity={op}>
      {xs.map((x, i) => {
        const col = i === 0 || i === last ? AMB : VIO;
        const s = slots[i] ?? {};
        return (
          <g key={i}>
            <rect x={x - 75} y={y - 60} width={150} height={120} rx={24} fill="#fff" stroke={col} strokeWidth={6} />
            {s.v !== undefined && (
              <text x={x} y={y + 22} textAnchor="middle" fontSize={64} fontWeight={900} fill={s.col ?? (s.dim ? '#b5bac4' : INK)}>
                {s.v}
              </text>
            )}
            {caps && (
              <text x={x} y={y + 108} textAnchor="middle" fontSize={capSize} fontWeight={800} fill={col}>
                {i === 0 || i === last ? 'max 1' : 'max 2'}
              </text>
            )}
          </g>
        );
      })}
      {range(last).map((i) => (
        <ChairG key={`s${i}`} x={(xs[i] + xs[i + 1]) / 2} y={y} s={52} kind="chosen" />
      ))}
    </g>
  );
};
const Ledger: React.FC<{ lines: { t: number; text: string; color?: string }[]; out?: number }> = ({ lines, out }) => (
  <H t={lines[0].t} out={out}>
    <div style={{ position: 'absolute', left: 1530, top: 205, width: 370, background: C.card, borderRadius: 24, padding: '16px 24px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <LedgerRows lines={lines} />
    </div>
  </H>
);
const LedgerRows: React.FC<{ lines: { t: number; text: string; color?: string }[] }> = ({ lines }) => {
  const f = useCurrentFrame();
  return (
    <>
      {lines.map((l, i) => {
        const p = ease(f, l.t, 12);
        return (
          <div key={i} style={{ fontSize: 50, fontWeight: 900, color: l.color ?? INK, opacity: p, height: p > 0 ? undefined : 0, overflow: 'hidden', lineHeight: 1.35, whiteSpace: 'nowrap' }}>
            {l.text}
          </div>
        );
      })}
    </>
  );
};

// ---------- question card + chips ----------
const QCard: React.FC<{ x: number; y: number; w: number; size: number; marks?: [number, number, number] }> = ({ x, y, w, size, marks = [LATE, LATE, LATE] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.09)' }}>
    <Mark on={marks[0]}>Fifteen chairs</Mark> stand in a row. In how many ways can <Mark on={marks[1]}>6 of the chairs be chosen</Mark> for people to sit in so that <Mark on={marks[2]}>every empty chair is next to at least one chosen chair</Mark>?
  </div>
);
const CHOICES = ['5', '35', '65', '95', '266'];
const Chips: React.FC<{ x: number; y: number; starts: number[]; pulses?: number[]; green?: number; greenAt?: number }> = ({ x, y, starts, pulses = [], green = -1, greenAt = LATE }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CHOICES.map((c, i) => {
        const p = ease(f, starts[i], 10);
        const pl = pulses[i] === undefined ? 0 : Math.max(0, 1 - Math.abs(f - (pulses[i] + 8)) / 14);
        const g = i === green && f >= greenAt;
        return (
          <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px) scale(${1 + pl * 0.14})`, background: g ? OK : C.card, color: g ? '#fff' : INK, outline: pl > 0.1 ? `5px solid ${VIO}` : undefined, borderRadius: 18, padding: '12px 22px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: g ? '#fff' : C.muted, fontSize: 36, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {g && ' ✓'}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Svg>
        <Row n={18} x0={105} pitch={100} y={330} s={84} />
        <rect x={560} y={462} width={800} height={110} rx={30} fill="#fff" stroke={C.line} strokeWidth={4} opacity={ease(f, 8, 12)} />
        {range(6).map((i) => (
          <ChairG key={i} x={960 + (i - 2.5) * 110} y={517} s={70} kind="chosen" sc={pop(f, 12 + i * 4)} />
        ))}
      </Svg>
      <Tag x={960} y={168} t={0} size={64} center>18 chairs</Tag>
      <Tag x={960} y={586} t={20} size={46} center color={GRN}>6 people</Tag>
      <Pl x={960} y={655} t={k(0, 0.4)} bg={VIO} size={48}>every empty chair beside someone</Pl>
      <Pl x={960} y={745} t={k(0, 0.75)} bg={OK} size={66}>exactly 1 way</Pl>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const k = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Svg>
        <Row n={15} x0={120} pitch={120} y={150} s={64} />
      </Svg>
      <QCard x={210} y={290} w={1500} size={54} marks={[k(0, 0.55), k(1, 0.45), k(2, 0.35)]} />
      <Chips x={430} y={740} starts={[k(3, 0.05), k(3, 0.35), k(3, 0.65), k(4, 0.05), k(4, 0.5)]} pulses={[k(3, 0.05), k(3, 0.35), k(3, 0.65), k(4, 0.05), k(4, 0.5)]} />
    </>
  );
};

const VALID = [1, 4, 7, 10, 12, 15];
const BAD = [3, 5, 7, 9, 12, 14];
const px = (i: number) => 120 + 120 * (i - 1);
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const reset = k(2, 0.52);
  const chosen: Record<number, number> = {};
  VALID.forEach((c, j) => (chosen[c] = k(1, 0.08 + j * 0.1)));
  const bad: Record<number, number> = {};
  BAD.forEach((c, j) => (bad[c] = reset + 4 + j * 4));
  const isBad = f >= reset;
  const empties = range(15).map((j) => j + 1).filter((i) => !(isBad ? BAD : VALID).includes(i));
  return (
    <>
      <Svg>
        <Row n={15} x0={120} pitch={120} y={330} s={96} chosen={isBad ? bad : chosen} lonely={isBad ? { 1: reset + 34 } : {}} />
        {!isBad &&
          empties.map((i, j) => {
            const nb = (VALID.includes(i + 1) ? i + 1 : i - 1);
            return <Arrow key={i} x1={px(i) + (nb > i ? 12 : -12)} x2={px(nb) + (nb > i ? -52 : 52)} y={252} p={ease(f, k(2, 0.04 + j * 0.035), 10)} w={5} />;
          })}
        {isBad && (
          <>
            <line x1={px(1) - 40} y1={420} x2={px(1) + 40} y2={500} stroke={RED} strokeWidth={0} />
          </>
        )}
      </Svg>
      <Tag x={700} y={535} t={k(1, 0.5)} color={GRN} size={56} center>6 chosen</Tag>
      <Tag x={1220} y={535} t={k(1, 0.6)} color={GRY} size={56} center>9 empty</Tag>
      <H t={k(2, 0.4)} out={reset}>
        <svg width={1920} height={1080} style={{ position: 'absolute' }}>
          <circle cx={960} cy={650} r={44} fill={OK} />
          <path d="M938 652 L953 667 L984 634" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </H>
      <Tag x={1030} y={622} t={k(2, 0.4)} out={reset} color={OK} size={50}>every empty chair covered</Tag>
      <Tag x={340} y={420} t={reset + 34} color={RED} size={50} center>nobody beside it</Tag>
      <H t={reset + 44}>
        <svg width={1920} height={1080} style={{ position: 'absolute' }}>
          <circle cx={960} cy={650} r={44} fill={RED} />
          <path d="M940 630 L980 670 M980 630 L940 670" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
        </svg>
      </H>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Row n={15} x0={120} pitch={120} y={150} s={64} />
    </Svg>
    <QCard x={60} y={290} w={1140} size={46} />
    <Chips x={90} y={700} starts={[0, 0, 0, 0, 0]} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// blocks scene --------------------------------------------------------------
const BCH = [2, 5, 7, 10, 12, 15];
const BBL = [
  { x1: 72, x2: 168, n: 1, end: true },
  { x1: 312, x2: 528, n: 2 },
  { x1: 672, x2: 768, n: 1 },
  { x1: 912, x2: 1128, n: 2 },
  { x1: 1272, x2: 1368, n: 1 },
  { x1: 1512, x2: 1728, n: 2 },
  { x1: 1870, x2: 1870, n: 0, end: true },
];
const BSIZES = [1, 2, 1, 2, 1, 2, 0];
const Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const chosen: Record<number, number> = {};
  BCH.forEach((c) => (chosen[c] = -100));
  const tint = ease(f, k(0, 0.4), 16);
  const l7 = k(6, 0.0);
  const slotIn = ease(f, k(6, 0.45), 14);
  const glide = ease(f, k(6, 0.4), 24);
  const braceOut = 1 - ease(f, k(6, 0.35), 12);
  const rowDim = 1 - 0.65 * ease(f, k(6, 0.4), 14);
  const lab = (i: number) => {
    const bx = BBL[i].end && i === 6 ? 1870 : (BBL[i].x1 + BBL[i].x2) / 2;
    return { x: bx + (SX7[i] - bx) * glide, y: 465 + (600 - 465) * glide };
  };
  const cur = [0, 1, 2, 3, 4, 5, 6].filter((i) => f >= k(i)).pop() ?? 0;
  // mini rows
  const mini = (xs: number[], states: Kind[], q?: number) => (
    <Svg>
      {xs.map((x, i) => (
        <ChairG key={i} x={x} y={705} s={96} kind={states[i]} />
      ))}
    </Svg>
  );
  return (
    <>
      <Svg>
        {BBL.map((b, i) =>
          b.x2 > b.x1 ? <rect key={i} x={b.x1 - 8} y={262} width={b.x2 - b.x1 + 16} height={136} rx={26} fill={b.end ? 'rgba(245,159,10,0.16)' : C.violetSoft} opacity={tint * braceOut} /> : null,
        )}
        <Row n={15} x0={120} pitch={120} y={330} s={96} chosen={chosen} op={rowDim} />
        {BBL.map((b, i) => {
          const col = b.end ? AMB : VIO;
          const p = ease(f, k(1, 0.1 + i * 0.1), 14);
          if (b.x2 === b.x1) {
            return p > 0 ? <line key={i} x1={b.x1} y1={352} x2={b.x1} y2={400} stroke={col} strokeWidth={9} strokeLinecap="round" opacity={p * braceOut} /> : null;
          }
          return (
            <g key={i} opacity={braceOut}>
              <Brace x1={b.x1} x2={b.x2} y={412} color={col} p={p} />
            </g>
          );
        })}
        {cur === 2 && (
          <>
            <Arrow x1={345} x2={262} y={270} p={ease(f, k(2, 0.35), 12)} />
            <Arrow x1={495} x2={578} y={270} p={ease(f, k(2, 0.5), 12)} />
          </>
        )}
        {/* mini rows */}
        {cur === 3 && (
          <g>
            {[720, 840, 960, 1080, 1200].map((x, i) => (
              <ChairG key={i} x={x} y={705} s={96} kind={i === 0 || i === 4 ? 'chosen' : i === 2 && f >= k(3, 0.45) ? 'lonely' : 'empty'} sc={i === 2 && f >= k(3, 0.45) ? 0.85 + 0.15 * pop(f, k(3, 0.45)) : 1} />
            ))}
          </g>
        )}
        {cur === 4 && (
          <g>
            {[840, 960, 1080].map((x, i) => (
              <ChairG key={i} x={x} y={705} s={96} kind={i === 2 ? 'chosen' : i === 0 && f >= k(4, 0.4) ? 'lonely' : 'empty'} sc={i === 0 && f >= k(4, 0.4) ? 0.85 + 0.15 * pop(f, k(4, 0.4)) : 1} />
            ))}
          </g>
        )}
        {cur === 5 && (
          <g>
            <ChairG x={900} y={705} s={96} kind="chosen" />
            <ChairG x={1020} y={705} s={96} kind="chosen" />
            <line x1={960} y1={665} x2={960} y2={745} stroke={VIO} strokeWidth={9} strokeLinecap="round" opacity={ease(f, k(5, 0.35), 10)} />
          </g>
        )}
        <Slots xs={SX7} slots={[]} op={slotIn} />
      </Svg>
      <Tag x={960} y={528} t={k(1, 0.55)} out={k(2, 0)} color={INK} size={52} center>7 blocks = <span style={{ color: AMB }}>2 ends</span> + <span style={{ color: VIO }}>5 inside</span></Tag>
      <Tag x={960} y={528} t={k(2, 0.45)} out={k(3, 0)} color={VIO} size={52} center>inside: up to 2</Tag>
      <Tag x={960} y={528} t={k(3, 0.5)} out={k(4, 0)} color={RED} size={52} center>3: the middle chair is lonely</Tag>
      <Tag x={960} y={528} t={k(4, 0.45)} out={k(5, 0)} color={AMB} size={52} center>end: up to 1</Tag>
      <Tag x={960} y={528} t={k(5, 0.4)} out={k(6, 0)} color={VIO} size={52} center>0 is fine</Tag>
      <H t={k(6, 0.05)}>
        {range(7).map((i) => {
          const l = lab(i);
          return (
            <div key={i} style={{ position: 'absolute', left: l.x - 40, top: l.y - 40, width: 80, textAlign: 'center', fontSize: 64, fontWeight: 900, color: i === 0 || i === 6 ? AMB : VIO, opacity: 1, lineHeight: '80px' }}>
              {BSIZES[i]}
            </div>
          );
        })}
      </H>
    </>
  );
};

// cases scene ---------------------------------------------------------------
const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const cur = range(13).filter((i) => f >= k(i)).pop() ?? 0;
  const p = (i: number) => Math.max(0, Math.min(1, (f - k(i)) / scene.lines[i].frames));
  const g: Slot = { v: 2, dim: true };
  let ends: Slot[] = [{}, {}];
  let ins: Slot[] = range(5).map(() => ({}));
  let counter: React.ReactNode = null;
  const step5 = (a: number, b: number) => Math.min(4, Math.max(0, Math.floor(((p(cur) - a) / (b - a)) * 5)));
  if (cur >= 1 && cur <= 2) {
    ends = [{ v: 0, dim: true }, { v: 0, dim: true }];
    ins = range(5).map(() => g);
  }
  if (cur === 3) {
    const s = step5(0.12, 0.85);
    ends = [{ v: 0, dim: true }, { v: 0, dim: true }];
    ins = range(5).map((i) => (i === s ? { v: 1, col: GRN } : g));
    counter = p(3) < 0.88 ? <>× {s + 1}</> : <>5 ways</>;
  }
  const phase = Math.floor(Math.max(0, f - k(4, 0.5)) / 22) % 2;
  if (cur === 4) {
    ends = f >= k(4, 0.1) ? (phase === 0 ? [{ v: 1, col: GRN }, { v: 0, dim: true }] : [{ v: 0, dim: true }, { v: 1, col: GRN }]) : [{ v: 0, dim: true }, { v: 0, dim: true }];
    ins = range(5).map(() => g);
  }
  if (cur >= 5 && cur <= 7) ends = [{ v: 1, col: GRN }, { v: 0, dim: true }];
  if (cur === 5) ins = range(5).map(() => g);
  if (cur === 6) {
    const q = p(6);
    if (q < 0.45) {
      const s = step5(0.06, 0.43);
      ins = range(5).map((i) => (i === s ? { v: 0, col: GRN } : g));
      counter = q < 0.4 ? <>× {s + 1}</> : <>5</>;
    } else if (q < 0.72) ins = [1, 2, 1, 2, 2].map((v) => ({ v, col: v === 1 ? GRN : undefined }));
    else ins = [2, 2, 1, 1, 2].map((v) => ({ v, col: v === 1 ? GRN : undefined }));
  }
  if (cur === 7) ins = range(5).map(() => g);
  if (cur >= 8 && cur <= 10) ends = [{ v: 1, col: GRN }, { v: 1, col: GRN }];
  if (cur === 8) ins = range(5).map(() => g);
  if (cur === 9) ins = [1, 1, 2, 1, 2].map((v) => ({ v, col: v === 1 ? GRN : undefined }));
  if (cur === 10) {
    const q = p(10);
    if (q < 0.7) ins = [0, 2, 1, 2, 2].map((v) => ({ v, col: v < 2 ? GRN : undefined }));
    else ins = range(5).map(() => g);
  }
  if (cur === 11) {
    ends = [{ v: 1, col: GRN }, { v: 1, col: GRN }];
    ins = range(5).map((i) => (i === 2 ? { v: '−3', col: RED } : g));
  }
  if (cur === 12) {
    ends = [{ v: 1, dim: true }, { v: 1, dim: true }];
    ins = range(5).map(() => g);
  }
  const slots = [ends[0], ...ins, ends[1]];
  const pill = (n: number, label: string, t: number) => {
    const on = f >= t;
    return (
      <div key={n} style={{ background: on ? (n === 1 ? GRN : n === 2 ? VIO : AMB) : C.card, color: on ? '#fff' : C.muted, borderRadius: 999, padding: '8px 22px', fontSize: 32, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
        {label}
      </div>
    );
  };
  const totalChip = cur >= 1 && cur <= 2 ? '9' : cur === 5 ? '8' : cur === 8 ? '7' : null;
  const fade = cur === 12 ? 0.3 : 1;
  const sumOn = k(12, 0.05);
  return (
    <>
      <Svg>
        <Slots xs={SX7} slots={slots} op={fade} />
        {/* the red X on the -3 slot */}
        {cur === 11 && f >= k(11, 0.3) && (
          <g opacity={ease(f, k(11, 0.3), 8)}>
            <path d="M 905 545 L 1015 655 M 1015 545 L 905 655" stroke={RED} strokeWidth={10} strokeLinecap="round" />
          </g>
        )}
      </Svg>
      <H t={k(0, 0.15)}>
        <div style={{ position: 'absolute', left: 150, top: 150, display: 'flex', gap: 16 }}>
          {pill(1, 'Case 1: both ends chosen', k(1, 0.05))}
          {pill(2, 'Case 2: one end empty', k(4, 0.02))}
          {pill(3, 'Case 3: both ends empty', k(8, 0.02))}
        </div>
      </H>
      {totalChip && (
        <Pl x={760} y={745} t={cur === 1 ? k(1, 0.55) : k(cur, 0.1)} bg={C.muted} size={46}>total = {totalChip}</Pl>
      )}
      {counter && <Tag x={1180} y={742} t={k(cur, 0.1)} color={GRN} size={56} center>{counter}</Tag>}
      {/* rows */}
      <TS x={800} y={240} steps={[[k(2, 0.25), T`5\times 2=10`]]} out={k(3, 0)} />
      <TS x={800} y={320} steps={[[k(2, 0.6), T`10-9=1\ \text{short}`]]} out={k(3, 0)} size={56} />
      <Tag x={800} y={250} t={k(3, 0.85)} out={k(4, 0)} color={GRN} size={56}>one block holds 1: 5 ways</Tag>
      <Tag x={800} y={240} t={k(4, 0.3)} out={k(5, 0)} size={56} color={VIO}>× 2 : left or right</Tag>
      <TS x={800} y={240} steps={[[k(5, 0.3), T`\text{inside: }8=10-2`]]} out={k(6, 0)} size={56} />
      <Tag x={800} y={240} t={k(6, 0.08)} out={k(7, 0)} size={52} color={GRN}>{p(6) < 0.45 ? 'one block holds 0: 5 ways' : 'two blocks hold 1:'}</Tag>
      <TS x={800} y={320} steps={[[k(6, 0.5), T`\binom{5}{2}=10`]]} out={k(7, 0)} size={64} />
      <TS x={800} y={240} steps={[[k(7, 0.15), T`(5+10)\times 2`], [k(7, 0.55), T`(5+10)\times 2=30`]]} out={k(8, 0)} />
      <TS x={800} y={240} steps={[[k(8, 0.3), T`\text{inside: }7=10-3`]]} out={k(9, 0)} size={56} />
      <Tag x={800} y={240} t={k(9, 0.08)} out={k(10, 0)} size={52} color={GRN}>three blocks hold 1:</Tag>
      <TS x={800} y={320} steps={[[k(9, 0.4), T`\binom{5}{3}=10`]]} out={k(10, 0)} size={64} />
      <Tag x={800} y={240} t={k(10, 0.06)} out={k(11, 0)} size={52} color={GRN}>one holds 0, another holds 1:</Tag>
      <TS x={800} y={320} steps={[[k(10, 0.25), T`5\times 4=20`]]} out={k(11, 0)} size={64} />
      <TS x={800} y={400} steps={[[k(10, 0.7), T`10+20=30`]]} out={k(11, 0)} size={64} color={OK} />
      <Tag x={800} y={240} t={k(11, 0.1)} out={k(12, 0)} size={52} color={RED}>a block holds only 2</Tag>
      <TS x={960} y={250} steps={[[sumOn, T`5+30+30`], [k(12, 0.68), T`5+30+30=65`]]} center size={96} out={LATE} />
      <Ledger
        lines={[
          { t: k(3, 0.9), text: 'Case 1: 5', color: GRN },
          { t: k(7, 0.75), text: 'Case 2: 30', color: VIO },
          { t: k(10, 0.8), text: 'Case 3: 30', color: AMB },
        ]}
      />
      <Chips x={430} y={760} starts={[k(12, 0.6), k(12, 0.6), k(12, 0.6), k(12, 0.6), k(12, 0.6)]} green={2} greenAt={k(12, 0.68)} />
      <Chime at={k(12, 0.97)} />
    </>
  );
};

// full scene ----------------------------------------------------------------
const Full: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const cur = range(12).filter((i) => f >= k(i)).pop() ?? 0;
  const p = (i: number) => Math.max(0, Math.min(1, (f - k(i)) / scene.lines[i].frames));
  const bx = (i: number) => 105 + 100 * (i - 1);
  const FULLC = [2, 5, 8, 11, 14, 17];
  const chosen: Record<number, number> = {};
  FULLC.forEach((c, j) => (chosen[c] = k(2, 0.1 + j * 0.1)));
  const capsN = [1, 2, 2, 2, 2, 2, 1];
  const rowOp = cur <= 2 ? 1 : 1 - ease(f, k(3, 0), 12);
  const slotOp = cur >= 4 && cur <= 5 ? 1 - ease(f, k(4, 0), 10) : cur >= 6 ? ease(f, k(6, 0), 12) * (1 - ease(f, k(11, 0), 10)) : 1;
  const icons = (): React.ReactNode => {
    const out: React.ReactNode[] = [];
    capsN.forEach((n, s) => {
      range(n).forEach((j) => {
        const x = SX7[s] + (n === 2 ? (j === 0 ? -36 : 36) : 0);
        const order = capsN.slice(0, s).reduce((a, b) => a + b, 0) + j;
        const inT = k(1, 0.15 + order * 0.055);
        // removal: block 2 (slot 1) second chair, block 4 (slot 3) both chairs
        const rm = s === 1 && j === 1 ? k(3, 0.3) : s === 3 && j === 0 ? k(3, 0.5) : s === 3 && j === 1 ? k(3, 0.7) : LATE;
        const gone = f >= rm;
        const lift = ease(f, rm, 22);
        if (f < inT) return;
        out.push(<ChairG key={`${s}${j}`} x={x} y={600} s={46} kind={gone ? 'removed' : 'empty'} sc={pop(f, inT)} />);
        if (gone && lift < 1) out.push(<ChairG key={`l${s}${j}`} x={x} y={600 - 90 * lift} s={46} kind="empty" op={1 - lift} />);
      });
    });
    return out;
  };
  // stars and bars strip (L5): | * | | * * | | |
  const STRIP = ['b', 's', 'b', 'b', 's', 's', 'b', 'b', 'b'];
  const cw = 110;
  const sx = (i: number) => 960 + (i - 4) * cw;
  const stripOn = cur >= 4 && cur <= 5;
  const stripOp = cur === 4 ? ease(f, k(4, 0.05), 10) : cur === 5 ? 1 - ease(f, k(6, 0), 10) : 0;
  const stripAll = cur >= 4 && f < k(6, 0.0) + 12 ? 1 : 0;
  // bad-case slots
  const sl: Slot[] = [];
  const baseV = (i: number) => capsN[i];
  for (let i = 0; i < 7; i++) sl.push({ v: baseV(i), dim: cur >= 6 });
  if (cur <= 5) for (let i = 0; i < 7; i++) sl[i] = {};
  if (cur === 6) sl[0] = { v: '−2', col: RED };
  let counter: React.ReactNode = null;
  if (cur === 7) {
    sl[0] = { v: '−2', col: RED };
    const s = Math.min(6, Math.max(0, Math.floor(((p(7) - 0.4) / 0.4) * 7)));
    counter = p(7) < 0.85 ? <>× {s + 1}</> : <>7 bad</>;
  }
  if (cur === 8) {
    sl[6] = { v: '−2', col: RED };
  }
  let s10 = 0;
  if (cur === 9) {
    s10 = Math.min(4, Math.max(0, Math.floor(((p(9) - 0.2) / 0.6) * 5)));
    sl[1 + s10] = { v: '−3', col: RED };
    counter = p(9) < 0.85 ? <>× {s10 + 1}</> : <>5 bad</>;
  }
  if (cur >= 10) {
    // hold the numbers dim
  }
  const star3 = cur === 7 ? Math.min(6, Math.max(0, Math.floor(((p(7) - 0.4) / 0.4) * 7))) : 0;
  const ledgerLines = [
    { t: k(5, 0.7), text: '84 ways', color: INK },
    { t: k(7, 0.9), text: f < k(8, 0.3) ? '− 7 left' : '− 14 ends', color: RED },
    { t: k(9, 0.9), text: '− 5 inside', color: RED },
  ];
  return (
    <>
      <Svg>
        <Row n={18} x0={105} pitch={100} y={330} s={84} chosen={chosen} op={rowOp} />
        <Slots xs={SX7} slots={sl} op={cur <= 3 ? ease(f, k(1, 0), 10) * (cur === 0 ? 0 : 1) : slotOp} caps={cur >= 6 || cur <= 3} />
        {cur >= 1 && cur <= 3 && icons()}
        {stripAll === 1 && (
          <g opacity={stripOp}>
            {STRIP.map((c, i) => {
              const t = k(4, 0.1 + i * 0.07);
              const o = ease(f, t, 8);
              return c === 'b' ? (
                <g key={i} opacity={o}>
                  <Bar x={sx(i)} y={330} />
                </g>
              ) : (
                <g key={i} opacity={o}>
                  <Star x={sx(i)} y={330} r={42} />
                </g>
              );
            })}
            <path d={`M ${sx(0) - 50} 400 L ${sx(0) - 50} 416 L ${sx(8) + 50} 416 L ${sx(8) + 50} 400`} stroke={C.muted} strokeWidth={6} fill="none" opacity={ease(f, k(5, 0.1), 10)} strokeLinecap="round" />
          </g>
        )}
        {cur === 7 && p(7) > 0.35 && <Star x={SX7[star3]} y={490} r={40} />}
        {cur === 7 && <><Star x={SX7[0] - 22} y={490} r={34} /><Star x={SX7[0] + 22} y={490} r={34} /></>}
      </Svg>
      <Tag x={960} y={170} t={k(0, 0.3)} out={k(2, 0.5)} color={C.muted} size={56} center>18 chairs</Tag>
      <TS x={960} y={745} steps={[[k(1, 0.7), T`1+2+2+2+2+2+1=12`], [k(2, 0.0), T`12+6=18`], [k(3, 0.05), T`18-15=3`]]} center size={62} out={k(4, 0)} />
      <Pl x={960} y={190} t={k(2, 0.7)} out={k(3, 0)} bg={OK} size={60}>only 1 way</Pl>
      <Tag x={960} y={225} t={k(3, 0.4)} out={k(4, 0)} color={RED} size={50} center>remove 3 empty chairs</Tag>
      <Tag x={960} y={226} t={k(4, 0.3)} out={k(6, 0)} color={C.muted} size={46} center>3 stars = removed chairs · 6 bars split 7 blocks</Tag>
      <Tag x={960} y={440} t={k(5, 0.1)} out={k(6, 0)} size={50} center color={C.muted}>9 spots</Tag>
      <TS x={960} y={630} steps={[[k(5, 0.45), T`\binom{9}{3}=84`]]} center size={72} out={k(6, 0)} />
      <Tag x={960} y={748} t={k(6, 0.3)} out={k(7, 0)} color={RED} size={50} center>the end block holds only 1</Tag>
      <Tag x={960} y={748} t={k(7, 0.08)} out={k(8, 0)} color={RED} size={50} center>{counter ?? 'left end −2, then 1 more'}</Tag>
      <TS x={960} y={745} steps={[[k(8, 0.3), T`7+7=14`]]} center size={64} out={k(9, 0)} />
      <Tag x={960} y={748} t={k(9, 0.1)} out={k(10, 0)} color={RED} size={50} center>{counter ?? 'one chair too many'}</Tag>
      <TS x={960} y={750} steps={[[k(10, 0.12), T`84-14-5`], [k(10, 0.72), T`84-14-5=65`]]} center size={72} out={k(11, 0.0)} color={OK} />
      <Ledger lines={ledgerLines} out={k(11, 0)} />
      <Pl x={1600} y={755} t={k(10, 0.75)} out={k(11, 0)} bg={OK} size={50}>C ✓</Pl>
      <Chime at={k(10, 0.97)} vol={0.16} />
      {cur === 11 && (
        <H t={k(11, 0.05)}>
          <div style={{ position: 'absolute', left: 260, top: 330, width: 1400, background: C.card, borderRadius: 36, padding: '36px 50px', textAlign: 'center', fontSize: 64, fontWeight: 900, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.1)', border: `6px solid ${GRN}` }}>
            Every block has a limit?
            <br />
            <span style={{ color: GRN }}>Start full, count what you remove.</span>
          </div>
        </H>
      )}
    </>
  );
};

// traps scene ---------------------------------------------------------------
const TrapCard: React.FC<{ x: number; t: number; letter: string; value: string; children: React.ReactNode }> = ({ x, t, letter, value, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, t, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: 170, width: 430, height: 590, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, background: C.card, borderRadius: 30, overflow: 'hidden', boxShadow: '0 8px 30px rgba(30,40,80,0.1)' }}>
      <div style={{ background: RED, color: '#fff', padding: '12px 30px', display: 'flex', alignItems: 'baseline', gap: 16 }}>
        <span style={{ fontSize: 42, fontWeight: 800 }}>{letter}</span>
        <span style={{ fontSize: 80, fontWeight: 900 }}>{value}</span>
      </div>
      <div style={{ padding: '24px 28px', fontSize: 46, fontWeight: 800, lineHeight: 1.3 }}>{children}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const xs = [34, 482, 930, 1378];
  const circ = ease(f, k(2, 0.55), 14);
  const redp = ease(f, k(4, 0.4), 12);
  return (
    <>
      <TrapCard x={xs[0]} t={k(0, 0.05)} letter="A" value="5">
        <div>case 1 only</div>
        <div style={{ fontSize: 70, color: GRN, marginTop: 20 }}>5</div>
        <div style={{ fontSize: 40, color: C.muted, fontWeight: 700 }}>both ends chosen</div>
      </TrapCard>
      <TrapCard x={xs[1]} t={k(1, 0.05)} letter="B" value="35">
        <div style={{ fontSize: 62 }}>
          5 + 30 <span style={{ color: C.muted, textDecoration: 'line-through', textDecorationColor: RED, textDecorationThickness: 6, border: `4px dashed ${C.muted}`, borderRadius: 16, padding: '0 10px', opacity: 0.5 + 0.5 * ease(f, k(1, 0.5), 10) }}>+ 30</span>
        </div>
        <div style={{ fontSize: 42, color: RED, marginTop: 24, opacity: ease(f, k(1, 0.55), 10) }}>case 3 is missing</div>
      </TrapCard>
      <TrapCard x={xs[2]} t={k(2, 0.05)} letter="D" value="95">
        <div style={{ fontSize: 48, whiteSpace: 'nowrap', letterSpacing: -1 }}>
          5 + 30 + <span style={{ border: `5px solid ${RED}`, borderRadius: 999, padding: '0 6px', opacity: 1, outlineOffset: 0, borderColor: circ > 0 ? RED : 'transparent' }}>2 ×</span> 30
        </div>
        <div style={{ fontSize: 40, color: RED, marginTop: 24, opacity: circ }}>both ends empty: 1 choice, not 2</div>
      </TrapCard>
      <TrapCard x={xs[3]} t={k(3, 0.05)} letter="E" value="266">
        <div style={{ fontSize: 44 }}>an end block may hold 2</div>
        <svg width={374} height={150} viewBox="0 0 374 150" style={{ marginTop: 14, opacity: ease(f, k(4, 0.1), 10) }}>
          <ChairG x={65} y={75} s={96} kind={redp > 0.5 ? 'lonely' : 'empty'} />
          <ChairG x={187} y={75} s={96} />
          <ChairG x={309} y={75} s={96} kind="chosen" />
        </svg>
        <div style={{ fontSize: 38, color: RED, opacity: redp, lineHeight: 1.2 }}>the outer chair has nobody beside it</div>
      </TrapCard>
      <Pl x={960} y={775} t={k(4, 0.7)} bg={OK} size={50}>C · 65 ✓</Pl>
    </>
  );
};

// variant -------------------------------------------------------------------
const VCARD = (y: number, x = 960, w = 1400) => (
  <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 56, fontWeight: 700, lineHeight: 1.4, textAlign: 'center', boxShadow: '0 8px 30px rgba(30,40,80,0.09)' }}>
    <span style={{ color: VIO }}>10 chairs</span> in a row, choose <span style={{ color: GRN }}>4</span>. Every empty chair is next to a chosen chair. How many ways?
  </div>
);
const Variant: SceneComponent = ({ scene }) => {
  const k = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Svg>
        <Row n={10} x0={285} pitch={150} y={330} s={110} />
      </Svg>
      <H t={k(0, 0.5)}>
        <Tag x={960} y={190} t={0} size={56} color={VIO} center>10 chairs, choose 4</Tag>
      </H>
      <H t={k(1, 0.05)}>{VCARD(520)}</H>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Row n={10} x0={285} pitch={150} y={170} s={80} />
    </Svg>
    <div style={{ position: 'absolute', left: 0, top: 0 }}>{VCARD(330, 600, 1000)}</div>
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const cur = range(5).filter((i) => f >= k(i)).pop() ?? 0;
  const FULL10 = [2, 5, 8, 11];
  const chosen: Record<number, number> = {};
  FULL10.forEach((c, j) => (chosen[c] = k(1, 0.55 + j * 0.08)));
  const rowOp = cur === 1 ? ease(f, k(1, 0.5), 12) : cur === 2 ? 1 - 0.0 : 0;
  const rowGone = 1 - ease(f, k(3, 0), 10);
  const sl: Slot[] = range(5).map(() => ({}));
  if (cur >= 1) range(5).forEach((i) => (sl[i] = { v: i === 0 || i === 4 ? 1 : 2, dim: cur >= 2 }));
  if (cur === 4) {
    if (f >= k(4, 0.05) && f < k(4, 0.28)) sl[0] = { v: '−2', col: RED };
    else if (f >= k(4, 0.28)) sl[4] = { v: '−2', col: RED };
  }
  const STRIP = ['s', 's', 'b', 'b', 'b', 'b'];
  const sx = (i: number) => 960 + (i - 2.5) * 110;
  const stripOn = cur >= 3;
  const ansAt = k(4, 0.96);
  return (
    <>
      <Svg>
        <Slots xs={SX5} slots={sl} op={ease(f, 0, 10)} />
        {cur >= 1 && cur <= 2 && (
          <Row n={12} x0={960 - 5.5 * 130} pitch={130} y={330} s={88} chosen={{ 2: k(1, 0.6), 5: k(1, 0.68), 8: k(1, 0.76), 11: k(1, 0.84) }} op={ease(f, k(1, 0.55), 10) * (cur === 2 ? rowGone * 0 + 0.5 : 1)} />
        )}
        {stripOn &&
          STRIP.map((c, i) => {
            const o = ease(f, k(3, 0.1 + i * 0.08), 8);
            return (
              <g key={i} opacity={o}>
                {c === 'b' ? <Bar x={sx(i)} y={330} /> : <Star x={sx(i)} y={330} r={42} />}
              </g>
            );
          })}
      </Svg>
      <Tag x={960} y={170} t={k(0, 0.3)} out={k(1, 0)} color={C.muted} size={52} center>4 chosen → 5 blocks</Tag>
      <TS x={960} y={745} steps={[[k(1, 0.1), T`1+3\times 2+1=8`], [k(1, 0.5), T`8+4=12\ \text{chairs}`], [k(2, 0.25), T`12-10=2`], [k(3, 0.0), T`\binom{6}{2}=15`], [k(4, 0.55), T`15-2`], [k(4, 0.9), T`15-2=13`]]} center size={64} out={LATE} />
      <Tag x={960} y={420} t={k(2, 0.6)} out={k(3, 0)} color={RED} size={50} center>remove 2 empty chairs</Tag>
      <Tag x={960} y={420} t={k(3, 0.3)} out={k(4, 0)} color={C.muted} size={46} center>2 stars · 4 bars = 6 spots</Tag>
      <Tag x={960} y={440} t={k(4, 0.3)} color={RED} size={50} center>2 bad: an end can't lose 2</Tag>
      <Answer x={1640} y={300} value="13" start={ansAt} chime={CHIME} />
    </>
  );
};

// recap ---------------------------------------------------------------------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const tile = (x: number, label: string, tex: string, col: string, t: number) => {
    const p = ease(f, t, 14);
    return (
      <div style={{ position: 'absolute', left: x, top: 300, width: 600, height: 190, opacity: p, transform: `translateY(${(1 - p) * 24}px)`, background: C.card, borderRadius: 30, border: `6px solid ${col}`, boxShadow: '0 8px 30px rgba(30,40,80,0.1)', textAlign: 'center' }}>
        <div style={{ fontSize: 44, fontWeight: 900, color: col, marginTop: 14 }}>{label}</div>
        <div style={{ marginTop: 6 }}>
          <Tex tex={tex} size={74} />
        </div>
      </div>
    );
  };
  return (
    <>
      <Svg>
        <Slots xs={SX7} slots={[]} op={ease(f, 0, 12)} />
      </Svg>
      <Tag x={960} y={200} t={k(0, 0.3)} color={VIO} size={56} center>seating rule → block limits</Tag>
      {tile(250, 'cases', T`5+30+30`, GRN, k(1, 0.2))}
      {tile(1070, 'start full', T`84-14-5`, VIO, k(1, 0.55))}
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  blocks: Blocks,
  cases: Cases,
  full: Full,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 15 chairs in two rows, six chosen, arrows to neighbours, a red "?" on chair 1. No answer, no choices.
const THUMB_CHOSEN = [2, 5, 7, 10, 12, 15];
export const Thumb: React.FC = () => {
  const pos = (i: number): [number, number] => (i <= 8 ? [60 + 80 * (i - 1), 120] : [60 + 80 * (i - 9), 280]);
  const empties = range(15).map((j) => j + 1).filter((i) => !THUMB_CHOSEN.includes(i));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Every', 'Seat', <span key="c" style={{ color: GRN }}>Covered?</span>]}>
      <svg width={660} height={360} viewBox="0 0 660 360">
        {range(15).map((j) => {
          const i = j + 1;
          const [x, y] = pos(i);
          const ch = THUMB_CHOSEN.includes(i);
          return <ChairG key={i} x={x} y={y} s={68} kind={ch ? 'chosen' : 'empty'} q={i === 1} />;
        })}
        {empties.map((i) => {
          if (i === 1) return null;
          const [x, y] = pos(i);
          const rowStart = i <= 8 ? 1 : 9;
          const rowEnd = i <= 8 ? 8 : 15;
          let nb = THUMB_CHOSEN.includes(i + 1) && i + 1 <= rowEnd ? i + 1 : i - 1;
          if (nb < rowStart) nb = i + 1;
          const dir = nb > i ? 1 : -1;
          return <Arrow key={i} x1={x + dir * 8} x2={x + dir * 40} y={y - 52} w={6} />;
        })}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
