import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';

export const SLUG = '2026-11-30-random-pairs-gaps';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const VIO = C.violet;
const RED = C.red;
const INK = C.ink;
const AMB = C.amber;
const MUT = C.muted;
const OK = C.green;
const GREY = '#9aa1b0';
const T = String.raw;

// ---------- shared figure: points on a line, segments are arcs above it ----------
const GY = 560;
const px = (k: number, n = 8) => (n === 8 ? 260 : 460) + 200 * (k - 1);
const gc = (k: number, n = 8) => px(k, n) + 100; // centre of gap k
const arcD = (xa: number, xb: number, kk = 0.42) => `M${xa} ${GY} Q${(xa + xb) / 2} ${GY - 2 * kk * (xb - xa)} ${xb} ${GY}`;

const useO = (t: number, out?: number, dur = 10) => {
  const f = useCurrentFrame();
  return ease(f, t, dur) * (out === undefined ? 1 : fadeTo(f, out, 0, dur));
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
    {children}
  </svg>
);

type ArcSpec = { a: number; b: number; t: number; out?: number; color?: string; w?: number; op?: number; kk?: number; dash?: boolean };
type Tint = { k: number; t: number; out?: number; color: string; w?: number };
type ChipSt = { text?: string; bg?: string; fg?: string; stroke?: string; t?: number };

const Arc: React.FC<{ spec: ArcSpec; n: number; thick: number }> = ({ spec, n, thick }) => {
  const f = useCurrentFrame();
  if (f < spec.t) return null;
  const p = ease(f, spec.t, 20);
  const o = (spec.out === undefined ? 1 : fadeTo(f, spec.out, 0, 6)) * (spec.op ?? 1);
  if (o <= 0) return null;
  const d = arcD(px(spec.a, n), px(spec.b, n), spec.kk);
  return (
    <path
      d={d}
      fill="none"
      stroke={spec.color ?? VIO}
      strokeWidth={(spec.w ?? 9) * thick}
      strokeLinecap="round"
      pathLength={1}
      strokeDasharray={spec.dash ? '0.02 0.02' : '1 1'}
      strokeDashoffset={spec.dash ? 0 : 1 - p}
      opacity={o * (spec.dash ? Math.min(1, p * 3) : 1)}
    />
  );
};

/** Speech-bubble-free badge in figure coordinates. */
const Bdg: React.FC<{ cx: number; cy: number; t: number; out?: number; fill: string; text: string; w?: number; h?: number; size?: number; color?: string; stroke?: string }> = ({
  cx, cy, t, out, fill, text, w = 130, h = 70, size = 46, color = '#fff', stroke,
}) => {
  const f = useCurrentFrame();
  if (f < t) return null;
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 8);
  if (o <= 0) return null;
  const s = Math.min(pop(f, t), 1.06);
  return (
    <g opacity={o} transform={`translate(${cx} ${cy}) scale(${s})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={fill} stroke={stroke} strokeWidth={stroke ? 5 : 0} />
      <text y={size * 0.35} textAnchor="middle" fontSize={size} fontWeight={900} fill={color}>{text}</text>
    </g>
  );
};

const Fig: React.FC<{
  n?: number;
  s?: number;
  ox?: number;
  oy?: number;
  arcs?: ArcSpec[];
  tints?: Tint[];
  chips?: boolean | Record<number, ChipSt>;
  chipNum?: boolean;
  labels?: boolean;
  thick?: number;
  fade?: number;
  children?: React.ReactNode;
}> = ({ n = 8, s = 1, ox = 0, oy = 0, arcs = [], tints = [], chips = false, chipNum = false, labels = true, thick = 1, fade = 1, children }) => {
  const f = useCurrentFrame();
  const fs = Math.ceil(48 / s);
  return (
    <Svg>
      <g transform={`translate(${ox} ${oy}) scale(${s})`} opacity={fade}>
        <line x1={px(1, n) - 80} y1={GY} x2={px(n, n) + 80} y2={GY} stroke="#cfd4e0" strokeWidth={6 * thick} strokeLinecap="round" />
        {tints.map((tt, i) => {
          if (f < tt.t) return null;
          const o = ease(f, tt.t, 10) * (tt.out === undefined ? 1 : fadeTo(f, tt.out, 0, 8));
          return <line key={i} x1={px(tt.k, n) + 14} y1={GY} x2={px(tt.k + 1, n) - 14} y2={GY} stroke={tt.color} strokeWidth={(tt.w ?? 20) * thick} opacity={o} />;
        })}
        {arcs.map((a, i) => (
          <Arc key={i} spec={a} n={n} thick={thick} />
        ))}
        {range(n).map((i) => (
          <circle key={i} cx={px(i + 1, n)} cy={GY} r={14 * thick} fill={INK} />
        ))}
        {labels &&
          range(n).map((i) => (
            <text key={i} x={px(i + 1, n)} y={586 + 0.8 * fs} textAnchor="middle" fontSize={fs} fontWeight={800} fill={INK}>
              P<tspan fontSize={fs * 0.7} dy={fs * 0.16}>{i + 1}</tspan>
            </text>
          ))}
        {chips &&
          range(n - 1).map((i) => {
            const k = i + 1;
            const o: ChipSt = typeof chips === 'object' ? chips[k] ?? {} : {};
            if (f < (o.t ?? 0)) return null;
            const w = chipNum ? Math.max(70, 56 / s) : 150;
            const h = chipNum ? w : 62;
            const sz = chipNum ? Math.max(40, 46 / s) : 40;
            return (
              <g key={k} transform={`translate(${gc(k, n)} ${700}) scale(${f >= (o.t ?? 0) && o.t !== undefined ? Math.min(pop(f, o.t), 1.06) : 1})`}>
                <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={chipNum ? h / 2 : 31} fill={o.bg ?? '#fff'} stroke={o.stroke ?? C.line} strokeWidth={o.stroke ? 6 : 3} />
                <text y={sz * 0.35} textAnchor="middle" fontSize={sz} fontWeight={800} fill={o.fg ?? MUT}>
                  {o.text ?? (chipNum ? `${k}` : `gap ${k}`)}
                </text>
              </g>
            );
          })}
        {children}
      </g>
    </Svg>
  );
};

const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; t: number; out?: number }> = ({ x, y, tex, size = 64, color = INK, t, out }) => {
  const o = useO(t, out);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) translateY(${(1 - o) * 16}px)`, opacity: o, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const TxtAt: React.FC<{ x: number; y: number; t: number; out?: number; size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ x, y, t, out, size = 48, color = INK, weight = 800, children }) => {
  const o = useO(t, out);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) translateY(${(1 - o) * 16}px)`, opacity: o, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color }}>
      {children}
    </div>
  );
};

/** Dashed rounded box in figure coordinates. */
const Box: React.FC<{ x: number; y: number; w: number; h: number; t: number; out?: number; color?: string }> = ({ x, y, w, h, t, out, color = VIO }) => {
  const o = useO(t, out);
  if (o <= 0) return null;
  return <rect x={x} y={y} width={w} height={h} rx={28} fill={color} fillOpacity={0.1 * o} stroke={color} strokeWidth={6} strokeDasharray="18 12" opacity={o} />;
};

const Ring: React.FC<{ cx: number; t: number; out?: number; color?: string; r?: number }> = ({ cx, t, out, color = AMB, r = 34 }) => {
  const o = useO(t, out);
  if (o <= 0) return null;
  return <circle cx={cx} cy={GY} r={r} fill="none" stroke={color} strokeWidth={8} opacity={o} />;
};

// ---------- pairings (for the tally grid) ----------
const pairings = (pts: number[]): [number, number][][] => {
  if (!pts.length) return [[]];
  const [a, ...rest] = pts;
  const out: [number, number][][] = [];
  rest.forEach((b, i) => {
    for (const p of pairings([...rest.slice(0, i), ...rest.slice(i + 1)])) out.push([[a, b], ...p]);
  });
  return out;
};
const cover = (p: [number, number][], k: number) => p.filter(([a, b]) => a <= k && k < b).length;
const ALL = pairings(range(8).map((i) => i + 1));
const SAMPLES = range(15).map((i) => ALL[i * 7 + 3]);

const S_PAIRS: [number, number][] = [[1, 3], [2, 6], [4, 5], [7, 8]];
const sArcs = (t0: number, step = 0, extra: Partial<ArcSpec> = {}): ArcSpec[] => S_PAIRS.map(([a, b], i) => ({ a, b, t: t0 + i * step, ...extra }));

// ---------- question card & choices ----------
const SENT = [
  'Points P₁ to P₈ sit on a line, in order.',
  'They are paired at random into four pairs; all 105 pairings are equally likely.',
  'Each pair is joined by a segment. There are 7 gaps between neighbouring points.',
  'What is the expected number of gaps covered by exactly two segments?',
];
const QCard: React.FC<{ t: number[]; y?: number; size?: number }> = ({ t, y = 112, size = 42 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 120, top: y, width: 1680, background: C.card, borderRadius: 28, padding: '16px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {SENT.map((x, i) => (
        <span key={i} style={{ opacity: ease(f, t[i] ?? 0, 10), color: i === 3 ? INK : '#555', fontWeight: i === 3 ? 900 : 700 }}>
          {x}{' '}
        </span>
      ))}
    </div>
  );
};

const CH = [T`\dfrac{12}{7}`, T`\dfrac{72}{35}`, T`\dfrac{74}{35}`, T`\dfrac{76}{35}`, T`\dfrac{12}{5}`];
const CRow: React.FC<{ y: number; t: number[]; glowE?: number; dim?: boolean }> = ({ y, t, glowE, dim }) => {
  const f = useCurrentFrame();
  const g = glowE === undefined ? 0 : ease(f, glowE, 10);
  return (
    <div style={{ position: 'absolute', left: 0, top: y, width: 1920, display: 'flex', justifyContent: 'center', gap: 22 }}>
      {CH.map((c, i) => {
        const e = i === 4 ? g : 0;
        return (
          <div
            key={i}
            style={{
              ...fadeUp(f, t[i], 10),
              opacity: ease(f, t[i], 10) * (dim && i !== 4 ? 0.4 : 1),
              background: e > 0 ? C.green : C.card,
              color: e > 0 ? '#fff' : INK,
              borderRadius: 18,
              padding: '0px 22px',
              fontSize: 64,
              fontWeight: 800,
              boxShadow: e > 0 ? '0 10px 30px rgba(33,196,93,0.4)' : '0 4px 14px rgba(30,40,80,0.07)',
              transform: `translateY(${(1 - ease(f, t[i], 10)) * 24}px) scale(${1 + e * 0.1})`,
            }}
          >
            <span style={{ color: e > 0 ? '#fff' : MUT, fontSize: 40, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={64} />
          </div>
        );
      })}
    </div>
  );
};

// ================= scenes =================
const Intro: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  return (
    <Fig arcs={sArcs(a(0, 0.15), 22)} tints={[{ k: 3, t: a(1, 0.1), color: RED }]}>
      <Bdg cx={gc(3)} cy={700} t={a(1, 0.2)} fill={RED} text="never ×2" w={300} h={84} size={56} />
    </Fig>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <QCard t={[a(0, 0.05), a(0, 0.05), a(0, 0.05), a(0, 0.05)]} />
      <Fig s={0.6} ox={384} oy={236} chips chipNum arcs={sArcs(a(1, 0.45), 14)} />
      <CRow y={684} t={[a(0, 0.4), a(0, 0.45), a(0, 0.5), a(0, 0.55), a(0, 0.6)]} />
    </>
  );
};

const SCORES = [1, 2, 1, 2, 1, 0, 1];
const Asked: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const tints: Tint[] = [2, 4].map((k, j) => ({ k, t: a(1, 0.6 + 0.2 * j), color: GRN }));
  return (
    <>
      <Fig arcs={sArcs(0)} chips tints={tints} chipNum={false}>
        {SCORES.map((c, i) => (
          <Bdg key={i} cx={gc(i + 1)} cy={500} t={a(1, 0.05 + 0.1 * i)} fill={c === 2 ? GRN : c === 0 ? GREY : '#b9bfcd'} text={`×${c}`} w={110} h={64} size={42} />
        ))}
      </Fig>
      <TxtAt x={960} y={150} t={a(1, 0.65)} out={a(2, 0)} color={GRN} size={52}>covered exactly twice: it scores!</TxtAt>
      <TxtAt x={960} y={150} t={a(2, 0.15)} size={52}>average score over all <span style={{ color: VIO }}>105 pairings</span></TxtAt>
    </>
  );
};

const Try1: SceneComponent = ({ scene: s }) => (
  <>
    <QCard t={[0, 0, 0, 0]} />
    <Fig s={0.6} ox={-60} oy={284} chips chipNum arcs={sArcs(0)} />
    <Countdown scene={s} seconds={5} x={1500} y={600} tick={TICK} />
  </>
);

const Tally: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const dimG = 1 - 0.78 * ease(f, a(2, 0.05), 14);
  return (
    <>
      <TxtAt x={960} y={140} t={a(0, 0.05)} size={48}>all 105 pairings (a few shown)</TxtAt>
      <div style={{ opacity: dimG }}>
        {SAMPLES.map((p, i) => {
          const col = i % 5;
          const row = Math.floor(i / 5);
          const sc = range(7).map((k) => k + 1).filter((k) => cover(p, k) === 2);
          const t0 = a(0, 0.15) + i * 5;
          const t1 = a(1, 0.1) + i * 7;
          return (
            <Fig
              key={i}
              s={0.21}
              ox={96 + col * 358 - 260 * 0.21 + 60 * 0.21}
              oy={300 + row * 220 - GY * 0.21}
              labels={false}
              thick={2.2}
              fade={ease(f, t0, 10)}
              arcs={p.map(([x, y]) => ({ a: x, b: y, t: t0, w: 12 }))}
              tints={sc.map((k) => ({ k, t: t1, color: GRN, w: 14 }))}
            >
              {sc.map((k) => (f >= t1 ? <rect key={k} x={gc(k) - 12} y={440} width={24} height={110} rx={10} fill={GRN} opacity={ease(f, t1, 8)} /> : null))}
            </Fig>
          );
        })}
      </div>
      <TexAt x={960} y={480} tex={T`\text{average} = \dfrac{\text{total marks}}{105}`} size={96} t={a(2, 0.15)} />
    </>
  );
};

const Parity: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const Q: [number, number][] = [[1, 2], [3, 7], [4, 5], [6, 8]];
  const chips: Record<number, ChipSt> = {};
  [1, 3, 5, 7].forEach((k, j) => {
    if (f >= a(4, 0.12 + 0.13 * j)) chips[k] = { text: 'odd', bg: k === 3 ? RED : GREY, fg: '#fff', stroke: k === 3 ? RED : GREY, t: a(4, 0.12 + 0.13 * j) };
  });
  [2, 4, 6].forEach((k, j) => {
    if (f >= a(5, 0.1 + 0.12 * j)) chips[k] = { text: `gap ${k}`, bg: C.primarySoft, fg: INK, stroke: GRN, t: a(5, 0.1 + 0.12 * j) };
  });
  const arcs: ArcSpec[] = Q.map(([x, y], i) => {
    const hot = (x === 3 && f >= a(1, 0) && f < a(4, 0)) || (x === 1 && f >= a(2, 0) && f < a(4, 0));
    return { a: x, b: y, t: a(0, 0.05 + 0.1 * i), color: hot ? (x === 3 ? AMB : GRN) : VIO, w: hot ? 16 : 9, op: f >= a(1, 0) && f < a(4, 0) && !hot ? 0.35 : 1 };
  });
  return (
    <>
      <Fig arcs={arcs} chips={{ 3: { stroke: VIO, bg: C.violetSoft, fg: INK }, ...chips }}>
        <Box x={205} y={440} w={510} h={215} t={a(0, 0.3)} out={a(4, 0)} />
        <Bdg cx={460} cy={385} t={a(0, 0.4)} out={a(2, 0)} fill={VIO} text="3 on the left" w={320} h={70} size={42} />
        <Bdg cx={1060} cy={165} t={a(1, 0.2)} out={a(2, 0)} fill={AMB} text="P₃–P₇ crosses gap 3" w={500} h={70} size={42} />
        <Bdg cx={360} cy={405} t={a(2, 0.2)} out={a(4, 0)} fill={GRN} text="stays left" w={230} h={70} size={42} />
        <Bdg cx={960} cy={165} t={a(5, 0.2)} fill={GRN} text="only these can score" w={540} h={80} size={50} />
      </Fig>
      <TexAt x={800} y={135} tex={T`3 - 2 = 1`} size={80} t={a(3, 0.3)} out={a(4, 0)} />
      <TxtAt x={1180} y={135} t={a(3, 0.6)} out={a(4, 0)} color={RED} size={52}>odd!</TxtAt>
    </>
  );
};

const Outer: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Fig
        chips
        arcs={[{ a: 1, b: 2, t: a(1, 0.3), color: GRN, w: 14 }, { a: 7, b: 8, t: a(5, 0.55), color: GRN, w: 14 },
          ...[4, 5, 6, 7, 8].map((j, i) => ({ a: 3, b: j, kk: 0.2, dash: true, w: 7, color: VIO, op: 0.8, t: a(2, 0.35 + 0.08 * i), out: a(3, 0) })),
          { a: 3, b: 4, t: a(3, 0.05), color: AMB, w: 12 },
          ...[6, 7, 8].map((j, i) => ({ a: 5, b: j, kk: 0.2, dash: true, w: 7, color: VIO, op: 0.8, t: a(3, 0.2 + 0.1 * i), out: a(3, 0.75) }))]}
        tints={[{ k: 2, t: a(0, 0.3), color: AMB }, { k: 6, t: a(5, 0.5), color: AMB }]}
      >
        <Box x={205} y={440} w={310} h={215} t={a(0, 0.2)} out={a(2, 0)} />
        <Bdg cx={gc(2)} cy={500} t={a(1, 0.6)} fill={RED} text="×0" w={110} h={64} size={42} />
        <Box x={605} y={440} w={1115} h={215} t={a(2, 0.3)} out={a(5, 0)} color={AMB} />
        <line x1={960} y1={250} x2={960} y2={680} stroke={MUT} strokeWidth={5} strokeDasharray="14 12" opacity={ease(useCurrentFrame(), a(5, 0.35), 10)} />
      </Fig>
      <TxtAt x={960} y={170} t={a(0, 0.2)} out={a(2, 0)} size={48}>gap 2: 2 on the left, so crossed 0 or 2 times</TxtAt>
      <TxtAt x={960} y={170} t={a(2, 0.2)} out={a(3, 0)} size={48} color={MUT}>P₃ has 5 partners to choose from</TxtAt>
      <TxtAt x={960} y={170} t={a(3, 0.15)} out={a(4, 0)} size={48} color={MUT}>P₅ has 3 left, then the last two pair up</TxtAt>
      <TexAt x={960} y={300} tex={T`5 \times 3 = 15`} size={96} t={a(3, 0.6)} out={a(4, 0)} />
      <TexAt x={960} y={300} tex={T`105 - 15 = 90`} size={96} t={a(4, 0.15)} out={a(5, 0.3)} />
      <TxtAt x={560} y={170} t={a(4, 0.6)} color={GRN} size={56}>gap 2: 90</TxtAt>
      <TxtAt x={1360} y={170} t={a(5, 0.6)} color={GRN} size={56}>gap 6: 90</TxtAt>
    </>
  );
};

const Middle: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const swapped = f >= a(4, 0.4);
  return (
    <>
      <Fig
        chips
        tints={[{ k: 4, t: a(0, 0.4), color: AMB }]}
        arcs={[
          { a: 1, b: 2, t: a(1, 0.2), color: GRN, w: 14 },
          { a: 7, b: 8, t: a(3, 0.2), color: GRN, w: 14 },
          { a: 3, b: 5, t: a(1, 0.6), out: a(4, 0.4), color: AMB, w: 12 },
          { a: 4, b: 6, t: a(1, 0.6), out: a(4, 0.4), color: AMB, w: 12 },
          { a: 3, b: 6, t: a(4, 0.42), color: AMB, w: 12 },
          { a: 4, b: 5, t: a(4, 0.42), color: AMB, w: 12 },
        ]}
      >
        <Box x={215} y={440} w={700} h={215} t={a(0, 0.15)} />
        <Box x={1005} y={440} w={700} h={215} t={a(0, 0.15)} />
        <Bdg cx={140} cy={560} t={a(0, 0.25)} fill={VIO} text="4" w={70} h={64} />
        <Bdg cx={1780} cy={560} t={a(0, 0.25)} fill={VIO} text="4" w={70} h={64} />
        <Bdg cx={360} cy={415} t={a(1, 0.3)} fill={GRN} text="left pair" w={220} h={64} size={40} />
        <Bdg cx={1560} cy={415} t={a(3, 0.3)} fill={GRN} text="right pair" w={240} h={64} size={40} />
        <Bdg cx={960} cy={235} t={a(4, 0.75)} fill={AMB} text="× 2 ways" w={250} h={70} size={44} />
      </Fig>
      <TexAt x={560} y={300} tex={T`\binom{4}{2} = 6`} size={72} t={a(2, 0.3)} />
      <TexAt x={1360} y={300} tex={T`\binom{4}{2} = 6`} size={72} t={a(3, 0.5)} />
      <TexAt x={960} y={150} tex={T`\text{gap 4: } 6 \times 6 \times 2 = 72`} size={80} t={a(5, 0.35)} color={GRN} />
      {swapped ? null : null}
    </>
  );
};

const Answer1: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <TxtAt x={460} y={190} t={a(0, 0.1)} size={54} color={GRN}>gap 2: 90</TxtAt>
      <TxtAt x={960} y={190} t={a(0, 0.3)} size={54} color={GRN}>gap 4: 72</TxtAt>
      <TxtAt x={1460} y={190} t={a(0, 0.5)} size={54} color={GRN}>gap 6: 90</TxtAt>
      <TexAt x={960} y={330} tex={T`90 + 72 + 90 = 252`} size={96} t={a(0, 0.65)} />
      <TexAt x={960} y={540} tex={T`\dfrac{252 \div 21}{105 \div 21} = \dfrac{12}{5}`} size={100} t={a(1, 0.2)} />
      <CRow y={690} t={[a(2, 0), a(2, 0), a(2, 0), a(2, 0), a(2, 0)]} glowE={a(2, 0.95)} dim />
      <Confetti x={1400} y={760} start={a(2, 0.95)} seed={7} />
      <Sequence from={a(2, 0.95)} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const Chances: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const arrows: ArcSpec[] = range(7).map((j) => ({ a: 1, b: j + 2, kk: 0.2, dash: true, w: 7, color: j === 0 ? RED : VIO, op: j === 0 ? 1 : 0.8, t: j === 0 ? a(2, 0.15) : a(2, 0.35 + 0.07 * j), out: a(3, 0) }));
  return (
    <>
      <TxtAt x={960} y={140} t={a(1, 0.1)} size={46}>
        average score = chance(gap 2) + chance(gap 4) + chance(gap 6)
      </TxtAt>
      <Fig
        chips
        arcs={[...sArcs(0, 0, { out: a(2, 0) }), ...arrows]}
        tints={[{ k: 2, t: a(0, 0.25), out: a(2, 0), color: GRN }, { k: 4, t: a(0, 0.45), out: a(2, 0), color: GRN }, { k: 6, t: a(0, 0.65), out: a(2, 0), color: GREY }]}
      >
        {[2, 4, 6].map((k, j) => (
          <Bdg key={k} cx={gc(k)} cy={500} t={a(0, 0.25 + 0.2 * j)} out={a(2, 0)} fill={k === 6 ? GREY : GRN} text={k === 6 ? '+0' : '+1'} w={100} h={60} size={40} />
        ))}
      </Fig>
      <TxtAt x={960} y={250} t={a(2, 0.55)} out={a(3, 0)} size={44} color={MUT}>P₁ has 7 possible partners</TxtAt>
      <TxtAt x={960} y={790} t={a(2, 0.75)} out={a(3, 0)} size={44} color={RED}>only P₂ is bad for gap 2</TxtAt>
      <div style={{ opacity: ease(f, a(3, 0.3), 14) }}>
        <TxtAt x={560} y={255} t={a(3, 0.3)} size={48} color={GRN}>gap 2</TxtAt>
        <TexAt x={560} y={410} tex={T`1 - \dfrac{1}{7} = \dfrac{6}{7}`} size={72} t={a(3, 0.35)} />
        <TxtAt x={1360} y={255} t={a(3, 0.75)} size={48} color={GRN}>gap 6</TxtAt>
        <TexAt x={1360} y={410} tex={T`1 - \dfrac{1}{7} = \dfrac{6}{7}`} size={72} t={a(3, 0.8)} />
      </div>
    </>
  );
};

const Mid2: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const ALLX: [number, number][] = [[1, 5], [2, 6], [3, 7], [4, 8]];
  const NONE: [number, number][] = [[1, 2], [3, 4], [5, 6], [7, 8]];
  const GOOD: [number, number][] = [[1, 2], [3, 5], [4, 6], [7, 8]];
  return (
    <>
      <Fig
        chips
        arcs={[
          ...ALLX.map(([x, y], i) => ({ a: x, b: y, t: a(1, 0.1 + 0.12 * i), out: a(2, 0), color: RED, w: 11 })),
          ...NONE.map(([x, y], i) => ({ a: x, b: y, t: a(2, 0.1 + 0.12 * i), out: a(4, 0), color: AMB, w: 11 })),
          ...[2, 3, 4].map((j, i) => ({ a: 1, b: j, kk: 0.2, dash: true, w: 7, color: VIO, op: 0.8, t: a(3, 0.15 + 0.1 * i), out: a(4, 0) })),
          ...GOOD.map(([x, y], i) => ({ a: x, b: y, t: a(4, 0.15 + 0.08 * i), color: GRN, w: 11 })),
        ]}
        tints={[{ k: 4, t: a(1, 0.2), out: a(2, 0), color: RED }, { k: 4, t: a(2, 0.2), out: a(4, 0), color: RED }, { k: 4, t: a(4, 0.3), color: GRN }]}
      >
        <Bdg cx={gc(4)} cy={520} t={a(1, 0.6)} out={a(2, 0)} fill={RED} text="×4" w={110} h={64} size={42} />
        <Bdg cx={gc(4)} cy={520} t={a(2, 0.6)} out={a(4, 0)} fill={RED} text="×0" w={110} h={64} size={42} />
        <Bdg cx={gc(4)} cy={520} t={a(4, 0.5)} fill={GRN} text="×2" w={110} h={64} size={42} />
        <Bdg cx={gc(1)} cy={380} t={a(3, 0.15)} out={a(4, 0)} fill={VIO} text="3 partners" w={280} h={64} size={40} />
      </Fig>
      <TexAt x={960} y={150} tex={T`105 - \text{bad pairings}`} size={76} t={a(0, 0.2)} out={a(1, 0)} />
      <TexAt x={960} y={150} tex={T`\text{all cross: } 4! = 24`} size={76} t={a(1, 0.3)} out={a(2, 0)} color={RED} />
      <TexAt x={960} y={150} tex={T`\text{none cross: } 3 \times 3 = 9`} size={76} t={a(2, 0.3)} out={a(4, 0)} color={AMB} />
      <TexAt x={960} y={150} tex={T`105 - 24 - 9 = 72`} size={76} t={a(4, 0.3)} out={a(5, 0)} />
      <TexAt x={960} y={165} tex={T`\dfrac{72}{105} = \dfrac{24}{35}`} size={84} t={a(5, 0.25)} color={GRN} />
    </>
  );
};

const Add2: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <TexAt x={960} y={210} tex={T`\dfrac{6}{7} + \dfrac{24}{35} + \dfrac{6}{7}`} size={80} t={a(0, 0.1)} />
      <TexAt x={960} y={470} tex={T`= \dfrac{30}{35} + \dfrac{24}{35} + \dfrac{30}{35} = \dfrac{84}{35} = \dfrac{12}{5}`} size={80} t={a(0, 0.4)} color={GRN} />
      <div style={{ position: 'absolute', left: 360, top: 650, width: 1200, textAlign: 'center', background: C.primarySoft, border: `4px solid ${GRN}`, borderRadius: 28, padding: '18px 30px', fontSize: 46, fontWeight: 800, ...fadeUp(f, a(1, 0.1)) }}>
        Use it when the bad cases are easier to count
      </div>
    </>
  );
};

const Traps: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const cards: { x: number; y: number; head: string; tex: string[]; note: string; li: number }[] = [
    { x: 100, y: 105, head: 'A', tex: [T`\dfrac{6}{7} + \dfrac{6}{7} = \dfrac{12}{7}`], note: 'the middle gap is missing', li: 0 },
    { x: 990, y: 105, head: 'B', tex: [T`\dfrac{6}{7} + \dfrac{12}{35} + \dfrac{6}{7} = \dfrac{72}{35}`], note: 'middle: 36/105 = 12/35, no ×2', li: 1 },
    { x: 100, y: 475, head: 'C', tex: [T`\dfrac{5}{7} + \dfrac{24}{35} + \dfrac{5}{7} = \dfrac{74}{35}`], note: '1 − 2/7 = 5/7, but it should be 6/7', li: 2 },
    { x: 990, y: 475, head: 'D', tex: [T`\dfrac{6}{7} + \dfrac{16}{35} + \dfrac{6}{7} = \dfrac{76}{35}`], note: 'middle: 48/105 = 16/35, not 72', li: 4 },
  ];
  const fin = a(4, 0.8);
  return (
    <>
      {cards.map((c, i) => (
        <div
          key={i}
          style={{
            position: 'absolute', left: c.x, top: c.y, width: 830, height: 350, boxSizing: 'border-box', background: '#fff', border: `5px solid ${RED}`, borderRadius: 28, padding: '14px 28px',
            ...fadeUp(f, a(c.li, 0.05)),
            opacity: ease(f, a(c.li, 0.05), 12) * fadeTo(f, fin, 0.1, 12),
          }}
        >
          <div style={{ fontSize: 40, fontWeight: 900, color: RED }}>Choice {c.head}</div>
          {c.tex.map((t, j) => (
            <div key={j} style={{ marginTop: 6, whiteSpace: 'nowrap', opacity: ease(f, a(c.li + j, 0.25 + 0.2 * j), 10) }}>
              <Tex tex={t} size={54} />
            </div>
          ))}
          <div style={{ marginTop: 6, fontSize: 38, fontWeight: 800, color: RED, opacity: ease(f, a(c.li + c.tex.length - 1, 0.55), 10) }}>{c.note}</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 560, top: 380, display: 'flex', alignItems: 'center', gap: 24, background: '#fff', borderRadius: 40, padding: '20px 50px', fontSize: 80, fontWeight: 900, boxShadow: '0 16px 50px rgba(33,196,93,0.35)', opacity: ease(f, fin, 12), transform: `scale(${0.9 + 0.1 * ease(f, fin, 12)})` }}>
        <svg width={90} height={90} viewBox="0 0 54 54">
          <circle cx={27} cy={27} r={27} fill={OK} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        E
        <Tex tex={T`\dfrac{12}{5}`} size={80} />
      </div>
    </>
  );
};

const VAR_PAIRS: [number, number][] = [[1, 4], [2, 3], [5, 6]];
const VQ = [
  'Six points on a line are paired at random: 15 pairings.',
  'What is the expected number of gaps covered by exactly ONE segment?',
];
const VCard: React.FC<{ t: number[]; size?: number }> = ({ t, size = 42 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 120, top: 100, width: 1680, background: C.card, borderRadius: 28, padding: '16px 36px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {VQ.map((x, i) => (
        <div key={i} style={{ opacity: ease(f, t[i], 10) }}>{x}</div>
      ))}
    </div>
  );
};

const Variant: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <VCard t={[a(0, 0.05), a(1, 0.05)]} />
      <Fig n={6} oy={30} chips arcs={VAR_PAIRS.map(([x, y], i) => ({ a: x, b: y, t: a(0, 0.4 + 0.15 * i) }))} />
    </>
  );
};

const Try2: SceneComponent = ({ scene: s }) => (
  <>
    <VCard t={[0, 0]} size={40} />
    <Fig n={6} s={0.6} ox={-126} oy={284} chips chipNum arcs={VAR_PAIRS.map(([x, y]) => ({ a: x, b: y, t: 0 }))} />
    <Countdown scene={s} seconds={5} x={1500} y={600} tick={TICK} />
  </>
);

const VarAns: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const chips: Record<number, ChipSt> = {};
  [2, 4].forEach((k) => {
    if (f >= a(0, 0.35)) chips[k] = { text: 'even', bg: GREY, fg: '#fff', stroke: GREY, t: a(0, 0.35 + 0.1 * (k / 2 - 1)) };
  });
  const ex: [number, number][] = [[1, 2], [3, 5], [4, 6]];
  return (
    <>
      <Fig
        n={6}
        oy={30}
        chips={chips}
        arcs={ex.map(([x, y], i) => ({ a: x, b: y, t: a(2, 0.15 + 0.15 * i), color: i === 1 ? AMB : VIO, w: 11 }))}
        tints={[{ k: 1, t: a(1, 0.2), color: GRN }, { k: 5, t: a(1, 0.5), color: GRN }, { k: 3, t: a(2, 0.4), color: GRN }]}
      >
        <Bdg cx={gc(1, 6)} cy={500} t={a(1, 0.2)} fill={GRN} text="×1" w={110} h={64} size={42} />
        <Bdg cx={gc(5, 6)} cy={500} t={a(1, 0.5)} fill={GRN} text="×1" w={110} h={64} size={42} />
        <Box x={415} y={440} w={510} h={215} t={a(2, 0.05)} out={a(3, 0)} />
      </Fig>
      <TexAt x={960} y={190} tex={T`1 + 1`} size={80} t={a(1, 0.3)} out={a(2, 0)} />
      <TexAt x={960} y={170} tex={T`\text{gap 3: } 3 \times 3 = 9`} size={80} t={a(2, 0.3)} out={a(3, 0)} />
      <TexAt x={960} y={190} tex={T`\dfrac{9}{15} = \dfrac{3}{5}`} size={80} t={a(3, 0.3)} out={a(4, 0.25)} />
      <TexAt x={960} y={190} tex={T`1 + 1 + \dfrac{3}{5} = \dfrac{13}{5}`} size={80} t={a(4, 0.3)} color={OK} />
      <Sequence from={a(4, 0.95)} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 260, top: 200, width: 1400, textAlign: 'center', background: C.card, borderRadius: 36, padding: '50px 40px', boxShadow: '0 10px 40px rgba(30,40,80,0.1)', ...fadeUp(f, a(0, 0.1)) }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: GRN, marginBottom: 16 }}>Key idea</div>
        <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1.2 }}>Add it up gap by gap</div>
        <div style={{ fontSize: 56, fontWeight: 800, color: VIO, marginTop: 20, opacity: ease(f, a(0, 0.45), 12) }}>odd and even rule out gaps</div>
      </div>
      <SignOff start={a(1, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-tally': Tally,
  'sol1-parity': Parity,
  'sol1-outer': Outer,
  'sol1-middle': Middle,
  'sol1-answer': Answer1,
  'sol2-chances': Chances,
  'sol2-middle': Mid2,
  'sol2-add': Add2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 8 points with the arcs of one pairing, a glowing "?" on gap 4. No numbers, no answer.
const ThumbFig: React.FC = () => (
  <svg width={660} height={318} viewBox="190 190 1580 760">
    <line x1={180} y1={GY} x2={1740} y2={GY} stroke="#cfd4e0" strokeWidth={12} strokeLinecap="round" />
    <line x1={px(4) + 18} y1={GY} x2={px(5) - 18} y2={GY} stroke={GRN} strokeWidth={30} />
    {S_PAIRS.map(([x, y], i) => (
      <path key={i} d={arcD(px(x), px(y))} fill="none" stroke={VIO} strokeWidth={22} strokeLinecap="round" />
    ))}
    {range(8).map((i) => (
      <circle key={i} cx={px(i + 1)} cy={GY} r={26} fill={INK} />
    ))}
    <circle cx={gc(4)} cy={740} r={150} fill={GRN} opacity={0.25} />
    <circle cx={gc(4)} cy={740} r={120} fill={GRN} />
    <text x={gc(4)} y={805} textAnchor="middle" fontSize={190} fontWeight={900} fill="#fff">?</text>
  </svg>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Crossed', <span key="t" style={{ color: RED }}>Twice?</span>]}>
    <ThumbFig />
  </ThumbFrame>
);

export type { Scene };
void clamp;
