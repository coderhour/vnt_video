import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { at, Explainer, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';

export const SLUG = '2026-12-25-roots-seen-from-minus-one';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const BLU = C.blue; // r - 1 row, the 45 clue
const GRN = C.primary; // r row
const VIO = C.violet; // r + 1 row, the 525 clue
const RED = C.red;
const AMB = C.amber;
const OK = C.green;
const F = (f: number, a: number, d = 12) => ease(f, a, d);
const vis = (f: number, s: number, e?: number, fi = 12, fo = 10) => F(f, s, fi) * (e === undefined ? 1 : 1 - F(f, e, fo));
const pulse = (f: number, s: number, d = 30) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
const doneOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 8;

// ---------------------------------------------------------------- generic pieces
const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; box?: boolean; edge?: string; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, size = 50, color = C.ink, weight = 800, w = 880, box, edge, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, boxSizing: 'border-box', textAlign: align, fontSize: size, fontWeight: weight, color, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, ...(box && { background: '#fff', borderRadius: 24, padding: '16px 30px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', border: edge ? `6px solid ${edge}` : undefined }) }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; box?: boolean; edge?: string; glow?: number; center?: boolean }> = ({ x, y, start, end, tex, size = 56, color = C.ink, box, edge, glow = 0, center }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - F(f, start, 14)) * 24}px)`, ...(box && { background: '#fff', borderRadius: 22, padding: '8px 28px', boxShadow: glow > 0 ? `0 0 0 ${8 * glow}px rgba(245,159,10,0.55)` : '0 4px 16px rgba(30,40,80,0.08)', border: edge ? `6px solid ${edge}` : undefined }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The two clues, always at the top of the solution scenes. */
const Strip: React.FC<{ fs?: number; a?: string; b?: string; dimA?: number; glowA?: number; glowB?: number; mv?: number; start?: number }> = ({ fs = 56, a = 'P(1) = 45', b = 'P(-1) = 525', dimA, glowA = 0, glowB = 0, mv = 0, start = -30 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, undefined, 12);
  const dim = dimA === undefined ? 0 : F(f, dimA, 12);
  const m = mv === 0 ? 0 : F(f, mv, 18);
  const box = (cx: number, tex: string, edge: string, glow: number, op: number, sc = 1) => (
    <div style={{ position: 'absolute', left: cx - 210, top: 44, width: 420, height: 84, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', borderRadius: 24, border: `6px solid ${edge}`, boxShadow: glow > 0 ? `0 0 0 ${10 * glow}px rgba(245,159,10,0.5)` : '0 4px 16px rgba(30,40,80,0.08)', opacity: op, transform: `scale(${sc})` }}>
      <Tex tex={tex} size={fs} color={edge} />
    </div>
  );
  return (
    <div style={{ opacity: o }}>
      {box(790, a, BLU, glowA, 1 - 0.7 * dim)}
      {box(1250, b, VIO, glowB, 1, 1 + 0.06 * m)}
    </div>
  );
};

type CardP = { cx: number; cy: number; text: string; start: number; end?: number; color: string; size?: number; fs?: number; glow?: number; strike?: number; dashed?: boolean; fill?: string; tc?: string };
const Card: React.FC<CardP> = ({ cx, cy, text, start, end, color, size = 150, fs = 64, glow = 0, strike = 0, dashed, fill = '#fff', tc }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 8, 10);
  const s = pop(f, start);
  if (o <= 0 || s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.16, border: `${size > 120 ? 7 : 6}px ${dashed ? 'dashed' : 'solid'} ${color}`, background: fill, boxShadow: glow > 0 ? `0 0 0 ${10 * glow}px rgba(245,159,10,0.55)` : '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: tc ?? color, opacity: o, transform: `scale(${s})`, whiteSpace: 'nowrap' }}>
      {text}
      {strike > 0 && <div style={{ position: 'absolute', left: 8, top: '50%', height: 9, width: `${strike * 100 - 12}%`, background: RED, borderRadius: 5, transform: 'rotate(-12deg)' }} />}
    </div>
  );
};

const XS = [520, 740, 960, 1180];
const Y_B = 300; // r - 1 row
const Y_G = 520; // r row
const Y_P = 740; // r + 1 row

/** Four (or three) slot cards with "×" between them, a row label on the left and "= total" on the right. */
const SRow: React.FC<{ cy: number; color: string; vals: string[]; starts: number[]; label?: string; labelStart?: number; total?: string; totalStart?: number; totalColor?: string; end?: number; xs?: number[]; glow?: number; strikeAt?: number; dashed?: boolean; fs?: number; size?: number; totalX?: number; bad?: number[]; tcs?: string[] }> = ({ cy, color, vals, starts, label, labelStart, total, totalStart, totalColor, end, xs = XS, glow = 0, strikeAt, dashed, fs = 64, size = 150, totalX, bad = [], tcs }) => {
  const f = useCurrentFrame();
  const st = strikeAt === undefined ? 0 : F(f, strikeAt, 10);
  return (
    <>
      {vals.map((v, i) => (
        <Card key={i} cx={xs[i]} cy={cy} text={v} start={starts[i]} end={end} color={bad.includes(i) ? RED : color} size={size} fs={fs} glow={glow} strike={st} dashed={dashed} tc={tcs?.[i]} />
      ))}
      {vals.slice(1).map((_, i) => (
        <Tx key={i} x={(xs[i] + xs[i + 1]) / 2} y={cy - 36} start={starts[i + 1] + 4} end={end} size={52} color={C.muted} w={60} align="center" weight={900}>×</Tx>
      ))}
      {label && <Eq x={xs[0] - size / 2 - 170} y={cy - 36} start={labelStart ?? starts[0]} end={end} tex={label} size={52} color={color} center />}
      {total && <Tx x={totalX ?? xs[xs.length - 1] + size / 2 + 30} y={cy - 40} start={totalStart ?? starts[starts.length - 1] + 6} end={end} size={60} color={totalColor ?? color} w={620} weight={900}>{total}</Tx>}
    </>
  );
};

/** A step arrow between two rows at column x, with a "+1" / "-1" label. */
const DArrow: React.FC<{ x: number; y1: number; y2: number; label: string; color?: string; start: number; end?: number; dashed?: boolean }> = ({ x, y1, y2, label, color = C.muted, start, end, dashed }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 10, 10);
  if (o <= 0) return null;
  const p = F(f, start, 14);
  const ye = y1 + (y2 - y1) * p;
  const sgn = Math.sign(y2 - y1);
  return (
    <svg style={{ position: 'absolute', left: x - 70, top: Math.min(y1, y2) - 12, width: 220, height: Math.abs(y2 - y1) + 24, opacity: o, overflow: 'visible' }}>
      <line x1={70} y1={y1 - Math.min(y1, y2) + 12} x2={70} y2={ye - Math.min(y1, y2) + 12 - sgn * 10} stroke={color} strokeWidth={7} strokeLinecap="round" strokeDasharray={dashed ? '10 10' : undefined} />
      <path d={`M ${56} ${ye - Math.min(y1, y2) + 12 - sgn * 22} L 70 ${ye - Math.min(y1, y2) + 12} L 84 ${ye - Math.min(y1, y2) + 12 - sgn * 22}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      <text x={102} y={(Math.abs(y2 - y1) + 24) / 2 + 14} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={color}>{label}</text>
    </svg>
  );
};
const ArrowRow: React.FC<{ y1: number; y2: number; label: string; color?: string; start: number; end?: number; dashed?: boolean; xs?: number[]; gap?: number }> = ({ y1, y2, label, color, start, end, dashed, xs = XS, gap = 0 }) => (
  <>{xs.map((x, i) => <DArrow key={i} x={x} y1={y1} y2={y2} label={label} color={color} start={start + i * gap} end={end} dashed={dashed} />)}</>
);

const Badge: React.FC<{ x: number; y: number; start: number; text: string; color?: string; size?: number }> = ({ x, y, start, text, color = OK, size = 76 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 28, padding: '10px 40px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 12px 32px rgba(33,196,93,0.35)' }}>{text}</div>
  );
};

// ---------------------------------------------------------------- question card + choices
const Mark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>
      {children}
    </span>
  );
};
const T = (s: string, size = 50) => <Tex tex={s} size={size} />;

const QCard: React.FC<{ marks?: number[] }> = ({ marks = [] }) => {
  const M = (i: number, children: React.ReactNode) => <Mark on={marks[i] ?? 1e9}>{children}</Mark>;
  return (
    <div style={{ position: 'absolute', left: 140, top: 135, width: 1640, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '28px 44px', fontSize: 50, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 6px 24px rgba(30,40,80,0.09)' }}>
      A polynomial {T('P(x) = ')}{M(0, T('x^4'))}{T(' + ')}{M(1, T('ax^3 + bx^2 + cx + d'))} has {M(2, <>four positive integer roots, not necessarily distinct</>)}. Given that {M(3, T('P(1) = 45'))} and {M(3, T('P(-1) = 525'))}, what is {M(4, T('P(0)'))}?
    </div>
  );
};

const CHOICES = ['96', '192', '240', '256', '525'];
const Chs: React.FC<{ x: number; y: number; hi?: number[]; start?: number }> = ({ x, y, hi = [], start = 0 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, undefined, 14);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: o }}>
      {CHOICES.map((c, i) => {
        const h = F(f, hi[i] ?? 1e9, 10);
        return (
          <div key={i} style={{ background: h > 0 ? C.primarySoft : '#fff', borderRadius: 18, padding: '10px 28px', fontSize: 52, fontWeight: 800, border: `4px solid ${h > 0 ? GRN : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.06 * h * (1 - F(f, (hi[i] ?? 1e9) + 12, 14))})` }}>
            <span style={{ color: C.muted, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tick = F(f, L(0, 0.32), 10);
  const strike = F(f, L(0, 0.82), 10);
  const g = pulse(f, L(1, 0.2), 40);
  const clue = (cx: number, tex: string, edge: string, glow: number) => (
    <div style={{ position: 'absolute', left: cx - 420, top: 150, width: 840, height: 190, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', borderRadius: 32, border: `8px solid ${edge}`, boxShadow: glow > 0 ? `0 0 0 ${14 * glow}px rgba(245,159,10,0.5)` : '0 6px 24px rgba(30,40,80,0.1)' }}>
      <Tex tex={tex} size={104} color={edge} />
    </div>
  );
  return (
    <>
      {clue(500, 'P(1) = 45', BLU, 0)}
      {clue(1420, 'P(-1) = 525', VIO, g)}
      {tick > 0 && (
        <svg style={{ position: 'absolute', left: 860, top: 120, width: 110, height: 110, transform: `scale(${tick})` }} viewBox="0 0 54 54">
          <circle cx={27} cy={27} r={27} fill={OK} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <div style={{ position: 'absolute', left: 710, top: 450, width: 500, height: 200, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', borderRadius: 32, border: `8px solid ${strike > 0 ? RED : C.muted}`, boxShadow: '0 6px 24px rgba(30,40,80,0.1)' }}>
        <Tex tex={'240?'} size={120} color={strike > 0 ? RED : C.ink} />
        <div style={{ position: 'absolute', left: 30, top: '50%', height: 12, width: `${strike * 100 - 12}%`, background: RED, borderRadius: 6, transform: 'rotate(-6deg)' }} />
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard marks={[L(0, 0.55), L(1, 0.2), L(2, 0.2), L(3, 0.1), L(3, 0.7)]} />
      <Chs x={250} y={600} start={L(4, 0)} hi={[L(4, 0.3), L(4, 0.45), L(4, 0.58), L(4, 0.7), L(4, 0.82)]} />
    </>
  );
};

const NL: React.FC<{ y: number; start: number }> = ({ y, start }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, undefined, 14);
  return (
    <svg style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, opacity: o }}>
      <line x1={400} y1={y} x2={1520} y2={y} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
      {[560, 960, 1360].map((x, i) => (
        <g key={i}>
          <line x1={x} y1={y - 22} x2={x} y2={y + 22} stroke={C.ink} strokeWidth={8} />
          <text x={x} y={y + 90} fontSize={60} fontWeight={900} fontFamily={NUNITO} textAnchor="middle" fill={C.ink}>{['−1', '0', '1'][i]}</text>
        </g>
      ))}
    </svg>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const q = pulse(f, L(1, 0.5), 50);
  return (
    <>
      <Eq x={960} y={230} start={L(0, 0.35)} tex={'P(r) = 0 \\;\\Rightarrow\\; r \\text{ is a root}'} size={84} center box edge={GRN} />
      <NL y={640} start={L(1, 0.05)} />
      <Tx x={560} y={450} start={L(1, 0.15)} size={84} color={VIO} w={300} align="center" weight={900}>525</Tx>
      <Tx x={960} y={450} start={L(1, 0.5)} size={92} color={RED} w={300} align="center" weight={900}>
        <span style={{ display: 'inline-block', transform: `scale(${1 + 0.25 * q})` }}>?</span>
      </Tx>
      <Tx x={1360} y={450} start={L(1, 0.2)} size={84} color={BLU} w={300} align="center" weight={900}>45</Tx>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Tx x={110} y={150} start={-30} size={50} w={1000} weight={700} box>
      {T('P(x) = x^4 + ax^3 + bx^2 + cx + d')}
      <div style={{ fontSize: 46, marginTop: 6 }}>four positive integer roots</div>
      <div style={{ marginTop: 6 }}>{T('P(1) = 45')}, {T('P(-1) = 525')}</div>
      <div style={{ marginTop: 6 }}>{T('P(0) = \\,?')}</div>
    </Tx>
    <Chs x={110} y={640} start={-30} />
    <Countdown scene={scene} seconds={5} x={1480} y={490} tick={TICK} />
  </>
);

// ---- solution 1
const One: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const polyDark = vis(f, -10, L(0, 0.3), 8, 10);
  const polyGray = vis(f, L(0, 0.3), L(1, 0.1), 10, 10);
  const oneGlow = pulse(f, L(2, 0.15), 36);
  const prodTex = '(x - r_1)(x - r_2)(x - r_3)(x - r_4)';
  const rXs = [520, 740, 960, 1180];
  return (
    <>
      <Strip />
      {/* line 0: a, b, c, d fade */}
      <Eq x={960} y={170} start={-10} end={L(0, 0.3)} tex={'P(x) = x^4 + ax^3 + bx^2 + cx + d'} size={60} center />
      <Eq x={960} y={170} start={L(0, 0.3)} end={L(1, 0.1)} tex={'P(x) = x^4 + \\color{#c8ccd6}{ax^3 + bx^2 + cx + d}'} size={60} center />
      {/* the four unknown roots */}
      {rXs.map((x, i) => (
        <Card key={i} cx={x} cy={400} text="r" start={L(0, 0.55 + 0.08 * i)} end={L(3, 0.0)} color={GRN} />
      ))}
      {rXs.map((x, i) => (
        <Eq key={i} x={x} y={490} start={L(0, 0.6 + 0.08 * i)} end={L(3, 0.0)} tex={`r_${i + 1}`} size={52} color={C.muted} center />
      ))}
      {/* line 1 + 2: the product, and the hidden 1 */}
      <Eq x={960} y={170} start={L(1, 0.2)} end={L(2, 0.2)} tex={`P(x) = ${prodTex}`} size={60} center />
      <Eq x={960} y={170} start={L(2, 0.2)} end={L(2, 0.8)} tex={`P(x) = \\textcolor{#f59f0a}{1 \\cdot}${prodTex}`} size={60} center glow={oneGlow} />
      <Eq x={960} y={170} start={L(2, 0.8)} end={L(3, 0.0)} tex={`P(x) = ${prodTex}`} size={60} center />
      <Tx x={960} y={250} start={L(2, 0.2)} end={L(3, 0)} size={48} color={AMB} w={1200} align="center">there is a hidden 1 in front of x⁴</Tx>
      {/* line 3: plug in 1 */}
      <Eq x={960} y={170} start={L(3, 0.1)} tex={'P(1) = (1 - r_1)(1 - r_2)(1 - r_3)(1 - r_4)'} size={60} center />
      <Tx x={960} y={260} start={L(3, 0.55)} end={L(4, 0)} size={50} color={RED} w={900} align="center">r ≥ 1, so 1 − r ≤ 0</Tx>
      {/* line 4: flip */}
      <Eq x={960} y={290} start={L(4, 0.12)} tex={'= (r_1 - 1)(r_2 - 1)(r_3 - 1)(r_4 - 1)'} size={60} center color={BLU} />
      <Eq x={960} y={420} start={L(4, 0.55)} tex={'(-)(-) = +\\qquad (-)(-) = +'} size={64} center box edge={AMB} />
      {/* line 5: blue slots */}
      <SRow cy={640} color={BLU} vals={['r−1', 'r−1', 'r−1', 'r−1']} starts={[0, 1, 2, 3].map((i) => L(5, 0.1 + 0.1 * i))} total="= 45" fs={52} />
    </>
  );
};

const NumLine: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = (v: number) => 960 + 110 * (v - 3);
  const y = 400;
  const o = vis(f, L(2, 0.0), undefined, 14);
  const br1 = F(f, L(2, 0.45), 16);
  const br2 = F(f, L(3, 0.1), 16);
  const two = F(f, L(3, 0.45), 14);
  const glow = pulse(f, L(3, 0.5), 40);
  const rx = X(5);
  const ticks = [-2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8];
  return (
    <svg style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, opacity: o, overflow: 'visible' }}>
      <line x1={X(-2.4)} y1={y} x2={X(8.4)} y2={y} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
      {ticks.map((v) => (
        <g key={v}>
          <line x1={X(v)} y1={y - 16} x2={X(v)} y2={y + 16} stroke={C.ink} strokeWidth={5} />
          {[-1, 0, 1].includes(v) && <text x={X(v)} y={y + 82} fontSize={58} fontWeight={900} fontFamily={NUNITO} textAnchor="middle" fill={C.ink}>{v === -1 ? '−1' : v}</text>}
        </g>
      ))}
      {/* the root */}
      <circle cx={rx} cy={y} r={20} fill={GRN} stroke="#fff" strokeWidth={4} />
      <text x={rx} y={y + 82} fontSize={58} fontWeight={900} fontFamily={NUNITO} textAnchor="middle" fill={GRN}>r</text>
      {/* r - 1: from 1 to r, above */}
      {br1 > 0 && (
        <g opacity={br1}>
          <path d={`M ${X(1)} ${y - 40} v -22 H ${X(1) + (rx - X(1)) * br1} v 22`} fill="none" stroke={BLU} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
          <text x={(X(1) + rx) / 2} y={y - 90} fontSize={60} fontWeight={900} fontFamily={NUNITO} textAnchor="middle" fill={BLU}>r − 1</text>
        </g>
      )}
      {/* r + 1: from -1 to r, below */}
      {br2 > 0 && (
        <g opacity={br2}>
          <path d={`M ${X(-1)} ${y + 130} v 22 H ${X(-1) + (rx - X(-1)) * br2} v -22`} fill="none" stroke={VIO} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
          <text x={(X(-1) + rx) / 2} y={y + 230} fontSize={60} fontWeight={900} fontFamily={NUNITO} textAnchor="middle" fill={VIO}>r + 1</text>
        </g>
      )}
      {/* the extra 2 */}
      {two > 0 && (
        <g opacity={two}>
          <line x1={X(-1)} y1={y} x2={X(1)} y2={y} stroke={AMB} strokeWidth={14 + 8 * glow} strokeLinecap="round" />
          <text x={X(0)} y={y - 34} fontSize={64} fontWeight={900} fontFamily={NUNITO} textAnchor="middle" fill={AMB}>2</text>
        </g>
      )}
    </svg>
  );
};

const MinusOne: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Strip glowB={pulse(useCurrentFrame(), L(0, 0.1), 40)} />
      <Eq x={960} y={170} start={L(0, 0.1)} end={L(2, 0)} tex={'P(-1) = (-1 - r_1)(-1 - r_2)(-1 - r_3)(-1 - r_4)'} size={56} center />
      <Eq x={960} y={290} start={L(0, 0.55)} end={L(2, 0)} tex={'= (r_1 + 1)(r_2 + 1)(r_3 + 1)(r_4 + 1)'} size={60} center color={VIO} />
      <SRow cy={560} color={VIO} vals={['r+1', 'r+1', 'r+1', 'r+1']} starts={[0, 1, 2, 3].map((i) => L(1, 0.15 + 0.1 * i))} total="= 525" end={L(2, 0)} fs={52} />
      <NumLine scene={scene} />
      <Eq x={960} y={690} start={L(3, 0.55)} tex={'(r - 1) + 2 = r + 1'} size={64} center box edge={AMB} />
    </>
  );
};

// list rows for 45 (small cards)
const LX = [250, 390, 530, 670];
const LROWS: { vals: string[]; y: number }[] = [
  { vals: ['1', '3', '3', '5'], y: 270 },
  { vals: ['1', '1', '5', '9'], y: 400 },
  { vals: ['1', '1', '3', '15'], y: 530 },
  { vals: ['1', '1', '1', '45'], y: 660 },
];

const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rowStarts: number[][] = [
    [L(2, 0.12), L(2, 0.3), L(2, 0.48), L(2, 0.72)],
    [L(3, 0.2), L(3, 0.2), L(3, 0.2), L(3, 0.2)],
    [L(3, 0.62), L(3, 0.62), L(3, 0.62), L(3, 0.62)],
    [L(4, 0.2), L(4, 0.2), L(4, 0.2), L(4, 0.2)],
  ];
  const emptyEnd = L(2, 0.1);
  const tile = (x: number, txt: string, s: number, e?: number, col = BLU) => <Card key={x + txt} cx={x} cy={360} text={txt} start={s} end={e} color={col} size={120} fs={64} />;
  return (
    <>
      <Strip />
      {/* line 0: four empty slots */}
      <SRow cy={270} color={BLU} vals={['?', '?', '?', '?']} starts={[0, 1, 2, 3].map((i) => L(0, 0.2 + 0.08 * i))} end={emptyEnd} xs={LX} size={100} fs={52} total="= 45" totalX={750} />
      <Tx x={1000} y={200} start={L(0, 0.4)} end={L(1, 0)} size={48} w={820} box edge={BLU}>r − 1 is a whole number, and not 0, since the product is 45</Tx>
      {/* line 1: prime tiles */}
      <Eq x={1400} y={200} start={L(1, 0.1)} tex={'45 = 3 \\cdot 3 \\cdot 5'} size={72} center />
      {tile(1180, '3', L(1, 0.4), L(2, 0.3))}
      {tile(1340, '3', L(1, 0.55), L(2, 0.3))}
      {tile(1500, '5', L(1, 0.7), L(2, 0.3))}
      <Tx x={1360} y={440} start={L(1, 0.8)} end={L(2, 0)} size={48} color={C.muted} w={700} align="center">three primes, four spots</Tx>
      {/* the list */}
      {LROWS.map((r, ri) => (
        <SRow key={ri} cy={r.y} color={BLU} vals={r.vals} starts={rowStarts[ri]} xs={LX} size={100} fs={52} tcs={r.vals.map((v, i) => (ri === 0 && i === 0 ? C.muted : ri === 1 && i === 3 ? AMB : ri === 2 && i === 3 ? AMB : ri === 3 && i === 3 ? AMB : BLU))} bad={[]} />
      ))}
      {/* glue notes */}
      <Tx x={1000} y={520} start={L(3, 0.2)} end={L(4, 0)} size={52} w={860}>3 · 3 = <span style={{ color: AMB }}>9</span> → 1, 1, 5, 9</Tx>
      <Tx x={1000} y={620} start={L(3, 0.62)} end={L(4, 0)} size={52} w={860}>3 · 5 = <span style={{ color: AMB }}>15</span> → 1, 1, 3, 15</Tx>
      <Tx x={1000} y={560} start={L(4, 0.2)} size={52} w={860}>3 · 3 · 5 = <span style={{ color: AMB }}>45</span> → 1, 1, 1, 45</Tx>
      {/* bracket and count */}
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
        <path d={`M 780 ${230} q 30 0 30 30 v ${400 - 60} q 0 30 -30 30`} fill="none" stroke={OK} strokeWidth={9} strokeLinecap="round" strokeDasharray={900} strokeDashoffset={900 * (1 - F(f, L(4, 0.55), 20))} />
      </svg>
      <Tx x={1000} y={400} start={L(4, 0.6)} size={64} color={OK} w={820} weight={900}>4 ways, that's all!</Tx>
    </>
  );
};

const Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const X1 = [240, 375, 510, 645];
  const X2 = [850, 985, 1120, 1255];
  const rows = [
    { y: 300, a: ['1', '3', '3', '5'], b: ['3', '5', '5', '7'], tot: '= 525 ✓', s: L(3, 0.1), good: true },
    { y: 430, a: ['1', '1', '5', '9'], b: ['3', '3', '7', '11'], tot: '= 693 ✗', s: L(2, 0.55) },
    { y: 560, a: ['1', '1', '3', '15'], b: ['3', '3', '5', '17'], tot: '= 765 ✗', s: L(2, 0.12) },
    { y: 690, a: ['1', '1', '1', '45'], b: ['3', '3', '3', '47'], tot: '= 1269 ✗', s: L(1, 0.15) },
  ];
  const glow = pulse(f, L(3, 0.45), 40);
  return (
    <>
      <Strip glowB={pulse(f, L(0, 0.4), 40)} />
      <Tx x={800} y={150} start={L(0, 0.15)} size={56} color={VIO} w={500} weight={900}>target: 525</Tx>
      <Tx x={745} y={160} start={L(0, 0.15)} size={52} color={AMB} w={150} weight={900} align="center">+2</Tx>
      {rows.map((r, ri) => (
        <div key={ri}>
          <SRow cy={r.y} color={BLU} vals={r.a} starts={[0, 0, 0, 0].map(() => -30)} xs={X1} size={100} fs={52} />
          <Tx x={745} y={r.y - 36} start={r.s} size={56} color={AMB} w={110} align="center" weight={900}>→</Tx>
          <SRow cy={r.y} color={r.good ? OK : VIO} vals={r.b} starts={[0, 1, 2, 3].map((i) => r.s + 4 + i * 3)} xs={X2} size={100} fs={52} glow={r.good ? glow : 0} />
          <Tx x={1340} y={r.y - 36} start={r.s + 18} size={56} color={r.good ? OK : RED} w={520} weight={900}>{r.tot}</Tx>
        </div>
      ))}
      <Chime at={doneOf(scene, 3)} />
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = doneOf(scene, 2);
  return (
    <>
      <Strip />
      <SRow cy={Y_B} color={BLU} vals={['1', '3', '3', '5']} starts={[0, 1, 2, 3].map((i) => L(0, 0.05 + 0.07 * i))} label="r - 1" total="= 45" />
      <ArrowRow y1={Y_B + 75} y2={Y_G - 75} label="+1" color={AMB} start={L(0, 0.4)} />
      <SRow cy={Y_G} color={GRN} vals={['2', '4', '4', '6']} starts={[0, 1, 2, 3].map((i) => L(0, 0.55 + 0.07 * i))} label="r" glow={pulse(f, L(0, 0.8), 30)} />
      <Eq x={300} y={610} start={L(1, 0.15)} end={L(2, 0)} tex={'P(0) = (-r_1)(-r_2)(-r_3)(-r_4) = r_1 r_2 r_3 r_4'} size={60} />
      <Eq x={300} y={705} start={L(1, 0.6)} end={L(2, 0)} tex={'(-)(-) = +\\qquad (-)(-) = +'} size={60} box edge={AMB} />
      <Eq x={300} y={650} start={L(2, 0.2)} tex={'2 \\times 4 \\times 4 \\times 6'} size={72} />
      <Eq x={300} y={650} start={L(2, 0.65)} tex={'\\phantom{2 \\times 4 \\times 4 \\times 6} = 192'} size={72} />
      <Badge x={1120} y={640} start={done} text="192 · B" />
      <Confetti x={1370} y={690} start={done} seed={7} />
      <Chime at={done} />
    </>
  );
};

// ---- solution 2
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const drops = [0, 1, 2, 3].map((i) => L(3, 0.1 + 0.14 * i));
  const primes = ['3', '5', '5', '7'];
  const trayY = 700;
  const slotY = 500;
  const oneT = F(f, L(2, 0.35), 14) * (1 - F(f, L(2, 0.65), 14)); // 1-tile goes to a slot and bounces back
  const oneO = vis(f, L(2, 0.3), L(2, 0.95), 8, 10);
  return (
    <>
      <Strip dimA={L(0, 0.3)} mv={L(0, 0.3)} glowB={pulse(f, L(0, 0.3), 40)} />
      <Eq x={300} y={190} start={L(1, 0.15)} tex={'525 = 3 \\cdot 5 \\cdot 5 \\cdot 7'} size={72} color={VIO} />
      <SRow cy={slotY} color={VIO} vals={primes} starts={drops.map((d) => d + 14)} label="r + 1" total="= 525" />
      {[0, 1, 2, 3].map((i) => (
        <Card key={'e' + i} cx={XS[i]} cy={slotY} text="?" start={L(0, 0.55 + 0.06 * i)} end={drops[i] + 14} color={VIO} />
      ))}
      <Tx x={960} y={780} start={L(1, 0.6)} end={L(3, 0.3)} size={52} color={VIO} w={420} weight={900} align="center">4 primes</Tx>
      {/* line 1: tiles */}
      {primes.map((p, i) => (
        <div key={i} style={{ position: 'absolute', left: XS[i] - 55, top: trayY + (slotY - trayY) * F(f, drops[i], 14) - 55, opacity: vis(f, L(1, 0.35 + 0.12 * i), drops[i] + 12, 8, 6), width: 110, height: 110, boxSizing: 'border-box', borderRadius: 20, border: `6px solid ${VIO}`, background: C.violetSoft, color: VIO, fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{p}</div>
      ))}
      {/* line 2: a 1 tile bounces off */}
      <Eq x={300} y={300} start={L(2, 0.1)} tex={'r \\ge 1 \\;\\Rightarrow\\; r + 1 \\ge 2'} size={60} />
      {oneO > 0 && (
        <div style={{ position: 'absolute', left: 1600 + (1180 - 1600) * oneT - 55, top: trayY + (slotY - trayY) * oneT - 55, opacity: oneO, width: 110, height: 110, boxSizing: 'border-box', borderRadius: 20, border: `6px solid ${C.muted}`, background: '#fff', color: C.muted, fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>1</div>
      )}
      <Tx x={1450} y={770} start={L(2, 0.6)} end={L(3, 0)} size={48} color={RED} w={420} weight={900}>no 1s here ✗</Tx>
      <Tx x={960} y={780} start={L(3, 0.75)} size={52} color={VIO} w={900} weight={900} align="center">4 primes, 4 spots</Tx>
    </>
  );
};

const Roots2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const ys = [250, 455, 660];
  const rowsEnd = L(2, 0.0);
  const lit = pulse(f, L(1, 0.05), 40);
  return (
    <>
      <Strip dimA={-40} glowA={lit} />
      <Tx x={1310} y={425} start={L(1, 0.15)} end={rowsEnd} size={48} color={AMB} w={500} weight={900}>45: not needed!</Tx>
      <SRow cy={ys[0]} color={VIO} vals={['3', '5', '5', '7']} starts={[-40, -40, -40, -40]} label="r + 1" total="= 525" end={rowsEnd} />
      <ArrowRow y1={ys[0] + 75} y2={ys[1] - 75} label="−1" color={AMB} start={L(0, 0.05)} end={rowsEnd} gap={2} />
      <SRow cy={ys[1]} color={GRN} vals={['2', '4', '4', '6']} starts={[0, 1, 2, 3].map((i) => L(0, 0.2 + 0.07 * i))} label="r" end={rowsEnd} />
      <Eq x={300} y={745} start={L(0, 0.65)} end={rowsEnd} tex={'2 \\times 4 \\times 4 \\times 6 = 192'} size={64} />
      <ArrowRow y1={ys[1] + 75} y2={ys[2] - 75} label="−1" color={AMB} start={L(1, 0.4)} end={rowsEnd} gap={2} />
      <SRow cy={ys[2]} color={BLU} vals={['1', '3', '3', '5']} starts={[0, 1, 2, 3].map((i) => L(1, 0.5 + 0.07 * i))} label="r - 1" total="= 45 ✓" totalColor={OK} end={rowsEnd} />
      <Tx x={150} y={290} start={L(2, 0.1)} size={56} w={780} box edge={BLU}>
        <div style={{ color: BLU, fontSize: 62, fontWeight: 900 }}>Start with 45</div>
        spots can be 1<br />→ <b>4 ways</b>
      </Tx>
      <Tx x={1000} y={290} start={L(2, 0.35)} size={56} w={780} box edge={VIO}>
        <div style={{ color: VIO, fontSize: 62, fontWeight: 900 }}>Start with 525</div>
        no spot can be 1<br />→ <b style={{ color: OK }}>1 way</b>
      </Tx>
      <div style={{ position: 'absolute', left: 994, top: 284, width: 792, height: 320, borderRadius: 30, boxShadow: `0 0 0 ${10 * pulse(f, L(2, 0.5), 40)}px rgba(245,159,10,0.5)` }} />
    </>
  );
};

// ---- traps
const Phase: React.FC<{ s: number; e?: number; children: React.ReactNode }> = ({ s, e, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, s - 4, e, 10, 8);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const Head: React.FC<{ x?: number; y?: number; start: number; strikeAt: number; text: string }> = ({ x = 110, y = 160, start, strikeAt, text }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, undefined, 10);
  const k = F(f, strikeAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, background: k > 0 ? C.muted : RED, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {text}{k > 0 && ' ✗'}
      {k > 0 && <div style={{ position: 'absolute', left: 16, top: '50%', height: 8, width: `${k * 100 - 4}%`, background: '#fff', borderRadius: 4 }} />}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const S = (i: number) => L(i, 0);
  const E = (i: number) => L(i + 1, 0) - 4;
  const four = (a: number) => [0, 1, 2, 3].map((i) => a + i * 4);
  const lb = pulse(f, L(0, 0.2), 30);
  return (
    <>
      <Strip glowA={0} />
      {/* C */}
      <Phase s={S(0)} e={L(2, 0)}>
        <Head start={S(0)} strikeAt={doneOf(scene, 1)} text="C · 240" />
        <SRow cy={Y_B} color={BLU} vals={['1', '1', '5', '9']} starts={four(L(0, 0.1))} label="r - 1" total="= 45 ✓" totalColor={OK} totalStart={L(1, 0.15)} />
        <ArrowRow y1={Y_B + 75} y2={Y_G - 75} label="+1" color={AMB} start={L(0, 0.3)} />
        <SRow cy={Y_G} color={GRN} vals={['2', '2', '6', '10']} starts={four(L(0, 0.5))} label="r" total="= 240" />
        <ArrowRow y1={Y_G + 75} y2={Y_P - 75} label="+1" color={AMB} start={L(1, 0.35)} />
        <SRow cy={Y_P} color={VIO} vals={['3', '3', '7', '11']} starts={four(L(1, 0.4))} label="r + 1" total="= 693 ≠ 525 ✗" totalColor={RED} totalStart={L(1, 0.7)} bad={[]} />
      </Phase>
      {/* D */}
      <Phase s={S(2)} e={L(3, 0)}>
        <Head start={S(2)} strikeAt={doneOf(scene, 2)} text="D · 256" />
        <SRow cy={Y_G} color={GRN} vals={['2', '2', '4', '16']} starts={four(L(2, 0.1))} label="r" total="= 256" />
        <ArrowRow y1={Y_G - 75} y2={Y_B + 75} label="−1" color={AMB} start={L(2, 0.35)} />
        <SRow cy={Y_B} color={BLU} vals={['1', '1', '3', '15']} starts={four(L(2, 0.45))} label="r - 1" total="= 45 ✓" totalColor={OK} totalStart={L(2, 0.65)} />
        <ArrowRow y1={Y_G + 75} y2={Y_P - 75} label="+1" color={AMB} start={L(2, 0.55)} />
        <SRow cy={Y_P} color={VIO} vals={['3', '3', '5', '17']} starts={four(L(2, 0.65))} label="r + 1" total="= 765 ≠ 525 ✗" totalColor={RED} totalStart={L(2, 0.85)} />
      </Phase>
      {/* E */}
      <Phase s={S(3)} e={L(4, 0)}>
        <Head start={S(3)} strikeAt={doneOf(scene, 3)} text="E · 525" />
        <SRow cy={Y_P} color={VIO} vals={['3', '5', '5', '7']} starts={four(L(3, 0.1))} label="r + 1" total="= 525" />
        <ArrowRow y1={Y_P - 75} y2={Y_G + 75} label="−1 ?" color={RED} start={L(3, 0.5)} dashed />
        <SRow cy={Y_G} color={RED} vals={['', '', '', '']} starts={four(L(3, 0.6))} label="r" dashed total="" />
        <Tx x={960} y={170} start={L(3, 0.7)} size={52} color={RED} w={900} align="center">we multiplied r + 1 instead of r</Tx>
      </Phase>
      {/* A */}
      <Phase s={S(4)}>
        <Head start={S(4)} strikeAt={doneOf(scene, 4)} text="A · 96" />
        <SRow cy={Y_G} color={GRN} vals={['2', '2', '4', '6']} starts={four(L(4, 0.1))} label="r" total="= 96" />
        <ArrowRow y1={Y_G - 75} y2={Y_B + 75} label="−1" color={AMB} start={L(4, 0.35)} />
        <SRow cy={Y_B} color={BLU} vals={['1', '1', '3', '5']} starts={four(L(4, 0.5))} label="r - 1" total="= 15 ≠ 45 ✗" totalColor={RED} totalStart={L(4, 0.75)} />
      </Phase>
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: lb * 0 }} />
    </>
  );
};

// ---- variant
const VCard: React.FC<{ start?: number; l2?: number }> = ({ start = -30, l2 = 1e9 }) => (
  <>
    <Tx x={110} y={160} start={start} size={54} w={1700} box edge={VIO}>
      Polynomial {T('P(x) = x^3 + ax^2 + bx + c', 56)} with three positive integer roots (some may be equal)
    </Tx>
    <Tx x={110} y={400} start={l2} size={60} w={1700} box edge={BLU}>
      {T('P(1) = -45', 64)}, {T('P(-1) = -231', 64)}, {T('P(0) = \\,?', 64)}
    </Tx>
  </>
);
const VariantQ: SceneComponent = ({ scene }) => <VCard start={at(scene, 0, 0.1)} l2={at(scene, 1, 0.1)} />;
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Tx x={110} y={150} start={-30} size={54} w={1100} box edge={VIO}>
      {T('P(x) = x^3 + ax^2 + bx + c', 52)}
      <div style={{ fontSize: 46, marginTop: 6 }}>three positive integer roots</div>
    </Tx>
    <Tx x={110} y={400} start={-30} size={60} w={1100} box edge={BLU}>
      {T('P(1) = -45', 60)}, {T('P(-1) = -231', 60)}
      <div style={{ marginTop: 4 }}>{T('P(0) = \\,?', 60)}</div>
    </Tx>
    <Countdown scene={scene} seconds={5} x={1480} y={490} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const xs = [630, 850, 1070];
  const slotY = 545;
  const gY = 745;
  const sz = 130;
  const drops = [0, 1, 2].map((i) => L(1, 0.35 + 0.15 * i));
  const done = doneOf(scene, 4);
  const trayY = 400;
  const nums = ['3', '7', '11'];
  return (
    <>
      <Strip fs={48} a="P(1) = -45" b="P(-1) = -231" />
      <Eq x={190} y={150} start={L(0, 0.1)} end={L(1, 0)} tex={'P(-1) = (-1 - r_1)(-1 - r_2)(-1 - r_3)'} size={56} />
      <Eq x={190} y={235} start={L(0, 0.4)} end={L(1, 0)} tex={'= -(r_1 + 1)(r_2 + 1)(r_3 + 1) = -231'} size={56} />
      <Eq x={960} y={335} start={L(0, 0.7)} end={L(1, 0)} tex={'(r_1 + 1)(r_2 + 1)(r_3 + 1) = 231'} size={64} center box edge={VIO} />
      <SRow cy={slotY} color={VIO} vals={nums} starts={drops.map((d) => d + 14)} xs={xs} size={sz} fs={56} label="r + 1" total="= 231" />
      {[0, 1, 2].map((i) => (
        <Card key={i} cx={xs[i]} cy={slotY} text="?" start={L(0, 0.85 + 0.04 * i)} end={drops[i] + 14} color={VIO} size={sz} fs={56} />
      ))}
      <Eq x={960} y={170} start={L(1, 0.05)} end={L(2, 0)} tex={'231 = 3 \\cdot 7 \\cdot 11'} size={68} center />
      <Tx x={960} y={255} start={L(1, 0.7)} end={L(2, 0)} size={48} color={C.muted} w={900} align="center">r + 1 ≥ 2, so no 1s</Tx>
      {nums.map((p, i) => (
        <div key={i} style={{ position: 'absolute', left: xs[i] - 55, top: trayY + (slotY - trayY) * F(f, drops[i], 14) - 55, opacity: vis(f, L(1, 0.15 + 0.1 * i), drops[i] + 12, 8, 6), width: 110, height: 110, boxSizing: 'border-box', borderRadius: 20, border: `6px solid ${VIO}`, background: C.violetSoft, color: VIO, fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{p}</div>
      ))}
      <ArrowRow y1={slotY + sz / 2} y2={gY - sz / 2} label="−1" color={AMB} start={L(2, 0.25)} xs={xs} gap={3} />
      <SRow cy={gY} color={GRN} vals={['2', '6', '10']} starts={[0, 1, 2].map((i) => L(2, 0.5 + 0.1 * i))} xs={xs} size={sz} fs={56} label="r" />
      <Eq x={1250} y={230} start={L(3, 0.2)} tex={'1 \\times 5 \\times 9 = 45'} size={60} />
      <Tx x={1250} y={320} start={L(3, 0.6)} size={56} color={OK} w={440} weight={900}>P(1) = −45 ✓</Tx>
      <Eq x={1250} y={725} start={L(4, 0.12)} tex={'2 \\times 6 \\times 10'} size={60} />
      <Eq x={1250} y={725} start={L(4, 0.3)} tex={'\\phantom{2 \\times 6 \\times 10} = 120'} size={60} />
      <Badge x={1250} y={610} start={done} text="P(0) = −120" size={68} />
      <Chime at={done} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={140} y={110} start={L(0, 0.15)} tex={'P(1) = (r_1 - 1)(r_2 - 1)\\cdots = 45'} size={62} color={BLU} />
      <Eq x={140} y={230} start={L(0, 0.35)} tex={'P(-1) = (r_1 + 1)(r_2 + 1)\\cdots = 525'} size={62} color={VIO} />
      <Tx x={140} y={350} start={L(0, 0.55)} size={50} w={900}><span style={{ color: OK }}>✓</span> whole-number roots</Tx>
      <Tx x={140} y={430} start={L(0, 0.75)} size={50} w={900}><span style={{ color: OK }}>✓</span> nothing in front of x⁴</Tx>
      <Eq x={140} y={560} start={L(1, 0.15)} tex={'r - 1 \\;\\xrightarrow{+1}\\; r'} size={68} color={BLU} />
      <Eq x={140} y={680} start={L(1, 0.4)} tex={'r + 1 \\;\\xrightarrow{-1}\\; r'} size={68} color={VIO} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-one': One,
  'sol1-minus-one': MinusOne,
  'sol1-list': List,
  'sol1-test': Test,
  'sol1-answer': Answer1,
  'sol2-primes': Sol2,
  'sol2-roots': Roots2,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 Practice" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two big clue cards over four unknown roots. No roots, no 192, no choices.
const TC: React.FC<{ y: number; w: number; text: string; color: string; fs: number }> = ({ y, w, text, color, fs }) => (
  <g>
    <rect x={400 - w / 2} y={y} width={w} height={120} rx={26} fill="#fff" stroke={color} strokeWidth={10} />
    <text x={400} y={y + 62} fontFamily={NUNITO} fontWeight={900} fontSize={fs} fill={color} textAnchor="middle" dominantBaseline="central">{text}</text>
  </g>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Hidden</span>, <span key="b" style={{ color: RED }}>roots?</span>]}>
    <svg viewBox="0 0 800 560" style={{ width: '100%', height: '100%' }}>
      <TC y={10} w={660} text="P(1) = 45" color={BLU} fs={84} />
      <TC y={160} w={760} text="P(−1) = 525" color={VIO} fs={84} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={20 + i * 195} y={340} width={170} height={170} rx={30} fill="#fff" stroke={GRN} strokeWidth={10} />
          <text x={105 + i * 195} y={430} fontFamily={NUNITO} fontWeight={900} fontSize={110} fill={GRN} textAnchor="middle" dominantBaseline="central">?</text>
        </g>
      ))}
    </svg>
  </ThumbFrame>
);
