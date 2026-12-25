import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-divisor-360-by-six';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// Prime colours: twos = blue, threes = violet, five = amber.
const PRIME: Record<number, string> = { 2: C.blue, 3: C.violet, 5: C.amber };

const cue = (scene: Scene, i: number, t = 0) => at(scene, i, t);

// ---------- building blocks ----------

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; opacity?: number }> = ({ x, y, tex, start, size = 56, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, boxShadow: '0 8px 28px rgba(30,40,80,0.07)', ...style }}>{children}</div>
);

/** A face-down card; `q` shows the "?". */
const Back: React.FC<{ w: number; h: number; q?: boolean; style?: React.CSSProperties }> = ({ w, h, q, style }) => (
  <div
    style={{
      width: w, height: h, borderRadius: 26, border: '6px solid #fff', boxShadow: '0 8px 24px rgba(30,40,80,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: `repeating-linear-gradient(45deg, ${C.violet}, ${C.violet} 14px, #9a86ff 14px, #9a86ff 28px)`, color: '#fff', fontSize: h * 0.42, fontWeight: 900, fontFamily: NUNITO, ...style,
    }}
  >
    {q ? '?' : ''}
  </div>
);

const Ball: React.FC<{ x: number; y: number; p: number; r?: number; s?: number }> = ({ x, y, p, r = 32, s = 1 }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={r} fill={PRIME[p]} />
      <text y={r * 0.06} fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.5} fill="#fff" textAnchor="middle" dominantBaseline="middle">{p}</text>
    </g>
  );

const Balls: React.FC<{ ps: number[]; x: number; y: number; r?: number; gap?: number; start: number; stagger?: number }> = ({ ps, x, y, r = 32, gap = 80, start, stagger = 4 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  let cx = x;
  return (
    <>
      {ps.map((p, i) => {
        if (i > 0 && ps[i - 1] !== p) cx += gap * 0.35;
        const px = cx;
        cx += gap;
        return <Ball key={i} x={px} y={y} p={p} r={r} s={pop(f, start + i * stagger, fps)} />;
      })}
    </>
  );
};

/** The prime table: one row per prime, tiles 0..n. */
type Row = { label: string; color: string; n: number; at: number; strike?: number; count?: string; countAt?: number; count2?: string; count2At?: number; count2Color?: string; countOut?: number };
const TX = 400;
const TP = 116;
const PrimeTable: React.FC<{ y0: number; rows: Row[]; pitch?: number; labelAt?: number }> = ({ y0, rows, pitch = 130 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      {rows.map((r, k) => {
        const y = y0 + k * pitch;
        const cOut = r.countOut !== undefined ? fadeTo(f, r.countOut, 0, 8) : 1;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: 160, top: y + 14, fontSize: 52, fontWeight: 900, color: r.color, ...fadeUp(f, r.at) }}>{r.label}</div>
            {range(r.n).map((v) => {
              const st = r.strike === v ? ease(f, r.strike !== undefined ? (r as any).strikeAt ?? 0 : 0, 10) : 0;
              const sc = pop(f, r.at + 4 + v * 4, fps);
              return (
                <div key={v} style={{ position: 'absolute', left: TX + v * TP, top: y, width: 100, height: 100, borderRadius: 22, background: C.card, border: `5px solid ${st > 0 ? C.red : r.color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: st > 0 ? C.red : r.color, transform: `scale(${sc})`, opacity: sc > 0 ? (st > 0 ? 1 - 0.45 * st : 1) : 0, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
                  {v}
                  {st > 0 && (
                    <svg width={100} height={100} style={{ position: 'absolute', left: -5, top: -5 }}>
                      <line x1={14} y1={14} x2={14 + 72 * st} y2={14 + 72 * st} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
                      <line x1={86} y1={14} x2={86 - 72 * st} y2={14 + 72 * st} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
                    </svg>
                  )}
                </div>
              );
            })}
            {r.count && r.countAt !== undefined && (
              <div style={{ position: 'absolute', left: TX + r.n * TP + 24, top: y + 8, fontSize: 70, fontWeight: 900, color: C.green, ...fadeUp(f, r.countAt), opacity: (fadeUp(f, r.countAt).opacity as number) * cOut }}>{r.count}</div>
            )}
            {r.count2 && r.count2At !== undefined && (
              <div style={{ position: 'absolute', left: TX + r.n * TP + 24, top: y + 8, fontSize: 70, fontWeight: 900, color: r.count2Color ?? C.green, ...fadeUp(f, r.count2At) }}>{r.count2}</div>
            )}
          </div>
        );
      })}
    </>
  );
};
const withStrike = (r: Row, strikeAt: number): Row => ({ ...r, strike: 0, ...({ strikeAt } as object) });

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = cue(scene, 0, 0.1);
  return (
    <>
      <Text x={960} y={120} w={1600} size={80} weight={900} align="center" style={fadeUp(f, 0)}>A random divisor</Text>
      <Card x={200} y={260} w={640} h={470} style={fadeUp(f, 4)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontSize: 190, fontWeight: 900, color: C.primary, lineHeight: 1 }}>360</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', fontSize: 52, fontWeight: 800, color: C.muted }}>the number</div>
      </Card>
      <div style={{ position: 'absolute', left: 900, top: 450, fontSize: 100, fontWeight: 900, color: C.muted, ...fadeUp(f, a) }}>→</div>
      <div style={{ position: 'absolute', left: 1080, top: 260, ...fadeUp(f, a + 6) }}>
        <Back w={340} h={470} q />
      </div>
      <Text x={1450} y={430} w={420} size={52} weight={800} color={C.violet} style={fadeUp(f, cue(scene, 0, 0.6))}>Does 6 go into it?</Text>
    </>
  );
};

const FR = ['\\dfrac{1}{4}', '\\dfrac{1}{3}', '\\dfrac{3}{8}', '\\dfrac{1}{2}', '\\dfrac{2}{3}'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 170, width: 1600, background: C.card, borderRadius: 32, padding: '44px 60px', fontSize: 60, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        A <Mark on={cue(scene, 1, 0.3)}>positive divisor of <Tex tex="360" size={64} /></Mark> is picked at random. What<br />is the{' '}
        <Mark on={cue(scene, 2, 0.1)}>
          probability that it is a multiple of <Tex tex="6" size={64} />
        </Mark>
        ?
      </div>
      <Choices x={160} y={600} items={FR.map((c) => <Tex key={c} tex={c} size={60} />)} start={(i) => cue(scene, 3, 0.1 + i * 0.14)} />
    </>
  );
};

const Chip: React.FC<{ v: string; w?: number; state?: 'bad' | 'good' | 'none'; scale?: number }> = ({ v, w = 150, state = 'none', scale = 1 }) => (
  <div style={{ textAlign: 'center', transform: `scale(${scale})`, opacity: Math.min(1, scale) }}>
    <div style={{ width: w, height: 92, borderRadius: 22, background: C.card, border: `5px solid ${state === 'bad' ? C.red : state === 'good' ? C.green : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      <Tex tex={v} size={56} color={state === 'bad' ? C.red : state === 'good' ? C.green : C.ink} />
      {state !== 'none' && (
        <div style={{ position: 'absolute', top: -20, right: -20, width: 48, height: 48, borderRadius: '50%', background: state === 'bad' ? C.red : C.green, color: '#fff', fontSize: 32, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {state === 'bad' ? '✗' : '✓'}
        </div>
      )}
    </div>
  </div>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      <Eq x={160} y={160} start={cue(scene, 0, 0.1)} size={64} tex="360 \div 12 = 30" />
      <div style={{ position: 'absolute', left: 900, top: 150, ...fadeUp(f, cue(scene, 0, 0.3)) }}>
        <Chip v="12" state={f >= cue(scene, 0, 0.9) ? 'good' : 'none'} />
      </div>
      <Eq x={1100} y={160} start={cue(scene, 0, 0.5)} size={64} tex="12 = 6 + 6" />
      <Eq x={160} y={320} start={cue(scene, 1, 0.1)} size={64} tex="360 \div 10 = 36" />
      <div style={{ position: 'absolute', left: 900, top: 310, ...fadeUp(f, cue(scene, 1, 0.2)) }}>
        <Chip v="10" scale={pop(f, cue(scene, 1, 0.2), fps)} state={f >= cue(scene, 1, 0.65) ? 'bad' : 'none'} />
      </div>
      <Text x={1100} y={330} w={760} size={48} weight={800} color={C.red} style={fadeUp(f, cue(scene, 1, 0.65))}>not a multiple of 6</Text>
      <Card x={160} y={500} w={1560} h={260} style={fadeUp(f, cue(scene, 2, 0.1))}>
        <div style={{ position: 'absolute', left: 60, top: 55, display: 'flex', alignItems: 'center', gap: 40, whiteSpace: 'nowrap' }}>
          <Tex tex="\dfrac{\text{multiples of } 6}{\text{all divisors}}" size={64} color={C.primary} />
          <span style={{ fontSize: 48, fontWeight: 800, color: C.muted, ...fadeUp(f, cue(scene, 2, 0.6)) }}>two counts</span>
        </div>
      </Card>
    </>
  );
};

const makePause = (seconds: number, body: React.ReactNode): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={110} y={220} w={900} h={460} style={fadeUp(f, 0)}>
        <div style={{ position: 'absolute', left: 54, right: 54, top: 50, fontSize: 56, fontWeight: 700, lineHeight: 1.5 }}>{body}</div>
      </Card>
      <Countdown scene={scene} seconds={seconds} x={1440} y={480} tick={TICK} />
    </>
  );
};

// ---- Solution 1 ----

const Primes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={160} y={135} color={C.violet} style={fadeUp(f, 4)}>Break into primes</Pill>
      <Eq x={160} y={230} start={cue(scene, 0, 0.55)} size={64} tex="360 = 36 \times 10" />
      <Eq x={160} y={350} start={cue(scene, 1, 0.1)} size={64} tex="36 = 2 \times 2 \times 3 \times 3" />
      <Eq x={160} y={460} start={cue(scene, 1, 0.65)} size={64} tex="10 = 2 \times 5" />
      <Stage>
        <Balls ps={[2, 2, 2, 3, 3, 5]} x={200} y={680} r={44} gap={110} start={cue(scene, 2, 0.05)} stagger={14} />
      </Stage>
    </>
  );
};

const All: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: Row[] = [
    { label: 'twos', color: C.blue, n: 4, at: cue(scene, 0, 0.35), count: '4', countAt: cue(scene, 0, 0.9) },
    { label: 'threes', color: C.violet, n: 3, at: cue(scene, 1, 0.05), count: '3', countAt: cue(scene, 1, 0.4) },
    { label: 'five', color: C.amber, n: 2, at: cue(scene, 1, 0.45), count: '2', countAt: cue(scene, 1, 0.95) },
  ];
  return (
    <>
      <Pill x={160} y={140} color={C.primary} style={fadeUp(f, 4)}>All the divisors</Pill>
      <PrimeTable y0={300} rows={rows} />
      <Eq x={1160} y={430} start={cue(scene, 2, 0.45)} size={68} tex="4 \times 3 \times 2" />
      <Eq x={1160} y={560} start={cue(scene, 2, 0.8)} size={80} color={C.green} tex="= 24" />
    </>
  );
};

const Six: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sA = cue(scene, 1, 0.1);
  const rows: Row[] = [
    withStrike({ label: 'twos', color: C.blue, n: 4, at: 2, count: '3', countAt: cue(scene, 1, 0.4) }, sA),
    withStrike({ label: 'threes', color: C.violet, n: 3, at: 6, count: '2', countAt: cue(scene, 1, 0.85) }, cue(scene, 1, 0.8)),
    { label: 'five', color: C.amber, n: 2, at: 10, count: '2', countAt: cue(scene, 2, 0.15) },
  ];
  const q = 1 - ease(f, cue(scene, 4, 0.05), 6);
  return (
    <>
      <Pill x={160} y={140} color={C.violet} style={fadeUp(f, 4)}>Multiples of 6</Pill>
      <PrimeTable y0={300} rows={rows} />
      <Eq x={1160} y={150} start={cue(scene, 0, 0.55)} size={64} color={C.violet} tex="6 = 2 \times 3" />
      <Eq x={1160} y={330} start={cue(scene, 2, 0.5)} size={64} tex="3 \times 2 \times 2" />
      <Eq x={1160} y={450} start={cue(scene, 2, 0.85)} size={72} color={C.green} tex="= 12" />
      <Eq x={1160} y={600} start={cue(scene, 3, 0.4)} size={68} opacity={q} tex="\dfrac{12}{24} = \; ?" />
      <Eq x={1160} y={600} start={cue(scene, 4, 0.05)} size={68} color={C.green} tex="\dfrac{12}{24} = \dfrac{1}{2}" />
      <Answer x={1700} y={420} value="D" chime={CHIME} start={cue(scene, 4, 0.9)} />
      <Confetti x={1700} y={420} start={cue(scene, 4, 0.9)} seed={7} />
    </>
  );
};

// ---- Solution 2 ----

const PAIRS: [number, number][] = [[1, 60], [2, 30], [3, 20], [4, 15], [5, 12], [6, 10]];

const Second: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      <Eq x={160} y={130} start={cue(scene, 0, 0.5)} size={64} tex="6 \times {?}" />
      <Eq x={160} y={250} start={cue(scene, 1, 0.1)} size={64} tex="360 = 6 \times 60" />
      <Text x={800} y={262} w={1060} size={48} weight={800} color={C.violet} style={fadeUp(f, cue(scene, 1, 0.65))}>
        ? divides 60
      </Text>
      {PAIRS.map(([a, b], i) => {
        const line = i < 3 ? 2 : 3;
        const k = i % 3;
        const s = cue(scene, line, 0.12 + k * (line === 2 ? 0.28 : 0.3));
        const sc = pop(f, s, fps);
        const lit = f >= cue(scene, 5, 0.1) + i * 3;
        return (
          <div key={i} style={{ position: 'absolute', left: 160 + k * 380, top: 400 + (i < 3 ? 0 : 120), transform: `scale(${sc})`, opacity: Math.min(1, sc) }}>
            <Chip v={`${a} \\times ${b}`} w={330} state={lit ? 'good' : 'none'} />
          </div>
        );
      })}
      {[7, 8, 9].map((v, k) => (
        <div key={v} style={{ position: 'absolute', left: 160 + k * 190, top: 680, ...fadeUp(f, cue(scene, 4, 0.05 + k * 0.1)) }}>
          <Chip v={String(v)} w={150} state="bad" />
        </div>
      ))}
      <Eq x={1300} y={130} start={cue(scene, 5, 0.1)} size={60} tex="6 \text{ pairs} \times 2 = 12" />
      <Eq x={1340} y={260} start={cue(scene, 5, 0.6)} size={68} color={C.green} tex="\dfrac{12}{24}" />
      <div style={{ position: 'absolute', left: 760, top: 680, background: C.violet, color: '#fff', borderRadius: 28, padding: '12px 36px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, cue(scene, 6, 0.35)) }}>
        Short list: 60 is smaller than 360
      </div>
    </>
  );
};

// ---- traps ----

type Trap = { letter: string; fr: string; r1: React.ReactNode; r2: React.ReactNode; l1: number; l2: number };
const T = (tex: string, size = 48, color?: string) => <Tex tex={tex} size={size} color={color} />;
const TRAPS: Trap[] = [
  { letter: 'E', fr: '\\dfrac{2}{3}', l1: 0, l2: 1, r1: <>16 of 24 have a 3</>, r2: <>{T('15 = 3 \\times 5')} no 2 ✗</> },
  { letter: 'B', fr: '\\dfrac{1}{3}', l1: 2, l2: 2, r1: <>8 of 24 have NO 3</>, r2: <>none can work ✗</> },
  { letter: 'A', fr: '\\dfrac{1}{4}', l1: 3, l2: 4, r1: T('\\dfrac{1}{2} \\times \\dfrac{1}{2}'), r2: <>really {T('\\dfrac{3}{4}', 48, C.green)} have a 2</> },
  { letter: 'C', fr: '\\dfrac{3}{8}', l1: 5, l2: 6, r1: T('\\dfrac{3}{4} \\times \\dfrac{1}{2}'), r2: T('\\dfrac{3}{4} \\times \\dfrac{2}{3} = \\dfrac{1}{2}', 48, C.green) },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {TRAPS.map((c, i) => {
        const x = 100 + (i % 2) * 900;
        const y = 125 + Math.floor(i / 2) * 365;
        const on = cue(scene, c.l1, 0.1);
        const shown = f >= on;
        return (
          <div key={c.letter} style={{ position: 'absolute', left: x, top: y, width: 820, height: 340, background: C.card, borderRadius: 28, border: `6px solid ${shown ? C.red : 'transparent'}`, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', ...fadeUp(f, 4 + i * 4, 12) }}>
            <div style={{ position: 'absolute', left: 30, top: 90, display: 'flex', alignItems: 'center', gap: 22 }}>
              <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>{c.letter}</span>
              <Tex tex={c.fr} size={72} color={shown ? C.red : C.ink} />
            </div>
            <div style={{ position: 'absolute', left: 300, top: 40, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', fontSize: 46, fontWeight: 800, ...fadeUp(f, cue(scene, c.l1, 0.3)) }}>{c.r1}</div>
            <div style={{ position: 'absolute', left: 300, top: 190, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', fontSize: 46, fontWeight: 800, color: C.ink, ...fadeUp(f, cue(scene, c.l2, c.l1 === c.l2 ? 0.7 : 0.15)) }}>{c.r2}</div>
          </div>
        );
      })}
    </>
  );
};

// ---- variant ----

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={120} y={150} color={C.violet} style={fadeUp(f, cue(scene, 0, 0.2))}>Your turn!</Pill>
      <div style={{ position: 'absolute', left: 120, top: 270, width: 1120, fontSize: 60, fontWeight: 800, lineHeight: 1.5 }}>
        <div style={fadeUp(f, cue(scene, 0, 0.3))}>
          A positive divisor of <span style={{ color: C.primary }}><Tex tex="240" size={64} /></span> is picked at random.
        </div>
        <div style={fadeUp(f, cue(scene, 1, 0.05))}>
          Probability it is a <span style={{ color: C.violet }}>multiple of <Tex tex="10" size={64} /></span>?
        </div>
      </div>
      <div style={{ position: 'absolute', left: 1400, top: 220, ...fadeUp(f, cue(scene, 0, 0.5)) }}>
        <Back w={320} h={440} q />
      </div>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sAt = cue(scene, 2, 0.3);
  const rows: Row[] = [
    { label: 'twos', color: C.blue, n: 5, at: cue(scene, 1, 0.1), count: '5', countAt: cue(scene, 1, 0.3), countOut: cue(scene, 2, 0.1), count2: '4', count2At: cue(scene, 2, 0.4) },
    { label: 'three', color: C.violet, n: 2, at: cue(scene, 1, 0.3), count: '2', countAt: cue(scene, 1, 0.5), countOut: cue(scene, 2, 0.1), count2: '2', count2At: cue(scene, 2, 0.6) },
    { label: 'five', color: C.amber, n: 2, at: cue(scene, 1, 0.5), count: '2', countAt: cue(scene, 1, 0.7), countOut: cue(scene, 2, 0.1), count2: '1', count2At: cue(scene, 2, 0.8) },
  ].map((r, k) => (k === 1 ? r : withStrike(r, sAt + k * 6)));
  return (
    <>
      <Eq x={160} y={110} start={cue(scene, 0, 0.5)} size={64} tex="240 = 24 \times 10" />
      <Stage>
        <Balls ps={[2, 2, 2, 2, 3, 5]} x={900} y={150} r={36} gap={84} start={cue(scene, 0, 0.75)} stagger={5} />
      </Stage>
      <PrimeTable y0={290} rows={rows} pitch={125} />
      <Eq x={1180} y={300} start={cue(scene, 1, 0.8)} size={60} tex="5 \times 2 \times 2" />
      <Eq x={1180} y={400} start={cue(scene, 1, 0.9)} size={64} color={C.green} tex="= 20" />
      <Eq x={1180} y={510} start={cue(scene, 3, 0.1)} size={60} tex="4 \times 2 \times 1 = 8" />
      <Eq x={1180} y={630} start={cue(scene, 3, 0.65)} size={64} opacity={1 - ease(f, cue(scene, 4, 0.05), 6)} tex="\dfrac{8}{20} = \; ?" />
      <Eq x={1180} y={630} start={cue(scene, 4, 0.05)} size={64} color={C.green} tex="\dfrac{8}{20} = \dfrac{2}{5}" />
      <Confetti x={1700} y={560} start={cue(scene, 4, 0.1)} seed={11} />
      <Sequence from={cue(scene, 4, 0.9)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const signAt = cue(scene, 1, 0.8);
  const out = fadeTo(f, signAt);
  const sA = cue(scene, 1, 0.15);
  const rows: Row[] = [
    withStrike({ label: 'twos', color: C.blue, n: 4, at: cue(scene, 0, 0.35) }, sA),
    withStrike({ label: 'threes', color: C.violet, n: 3, at: cue(scene, 0, 0.5) }, sA + 8),
    { label: 'five', color: C.amber, n: 2, at: cue(scene, 0, 0.65) },
  ];
  return (
    <div style={{ opacity: out }}>
      <Text x={160} y={110} w={1600} size={56} weight={900} color={C.primary} style={fadeUp(f, 4)}>Primes first, then count the choices</Text>
      <PrimeTable y0={260} rows={rows} />
      <Text x={1160} y={300} w={700} size={52} weight={900} color={C.violet} style={fadeUp(f, cue(scene, 1, 0.1))}>
        needed prime: cross out 0
      </Text>
    </div>
  );
};

const RecapScene: SceneComponent = (p) => {
  const signAt = cue(p.scene, 1, 0.8);
  return (
    <>
      <Recap {...p} />
      <SignOff start={signAt} text="Happy dividing!" />
      <Confetti x={960} y={380} start={signAt + 4} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, <>A random divisor of <Tex tex="360" size={60} />: probability it is a multiple of <span style={{ whiteSpace: 'nowrap' }}><Tex tex="6" size={60} color={C.violet} />?</span></>),
  'sol1-primes': Primes,
  'sol1-all': All,
  'sol1-six': Six,
  sol2: Second,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, <>A random divisor of <Tex tex="240" size={60} />: probability it is a multiple of <span style={{ whiteSpace: 'nowrap' }}><Tex tex="10" size={60} color={C.violet} />?</span></>),
  'variant-answer': VariantAnswer,
  recap: RecapScene,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-24-divisor-360-by-six-thumb`): a big 360 and a fan of face-down cards, one turned with "?". No 24, 12 or fraction.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Lucky', <span style={{ color: C.red }}>pick?</span>]}>
    <div style={{ position: 'relative', width: 620, height: 600 }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, textAlign: 'center', fontSize: 200, fontWeight: 900, color: C.primary, lineHeight: 1 }}>360</div>
      {[-26, -9, 9].map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 20 + i * 100, top: 250, transform: `rotate(${r}deg)`, transformOrigin: '50% 100%' }}>
          <Back w={190} h={290} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 320, top: 250, transform: 'rotate(26deg)', transformOrigin: '50% 100%' }}>
        <Back w={190} h={290} q />
      </div>
    </div>
  </ThumbFrame>
);
