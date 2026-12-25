import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import type { Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer, Check } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-three-averages-eight-six';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const GREEN_D = '#0f7a37';
const NEVER = 1e9;
const CA = '#0ea5a4'; // arithmetic mean
const CG = C.violet; // geometric mean
const CH = C.amber; // harmonic mean
const CX = C.blue; // larger number
const CY = '#ec4899'; // smaller number
const CHOICES = [T`8\sqrt7`, T`12\sqrt7`, T`16\sqrt7`, T`8\sqrt{46}`, T`8\sqrt{55}`];
const col = (c: string, s: string) => `\\textcolor{${c}}{${s}}`;
const tA = col(CA, 'A');
const tG = col(CG, 'G');
const tH = col(CH, 'H');

// ---------- helpers ----------

const bump = (f: number, s: number, d = 16) => {
  const t = (f - s) / d;
  return t < 0 || t > 1 ? 0 : Math.sin(Math.PI * t);
};

const Eq: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number; h?: number }> = ({
  x = 0, y, tex, start, size = 56, color = C.ink, out, h,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: s.transform, ...(h ? { height: h, display: 'flex', alignItems: 'center' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; w?: number; out?: number; weight?: number; children: React.ReactNode }> = ({
  x, y, start, color = C.ink, size = 44, w, out, weight = 900, children,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.25, opacity: o, transform: s.transform }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; bg?: string; border?: string; radius?: number; out?: number; children?: React.ReactNode }> = ({
  x, y, w, h, start, bg = C.card, border = C.line, radius = 22, out, children,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: radius, background: bg, border: `5px solid ${border}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.06)', opacity: o, transform: s.transform }}>
      {children}
    </div>
  );
};

/** Whole group visible from `from` until `to` (fades out). */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -100, to = NEVER, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * fadeTo(f, to, 0, 10);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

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

/** Highlighter sweep over a phrase (weight stays fixed so the text never reflows). */
const Hl: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = C.primarySoft, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 16);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color},${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: 800 }}>
      {children}
    </span>
  );
};

/** Red cross over a region (a crossed-out expression). */
const Cross: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  return (
    <svg width={w} height={h} style={{ position: 'absolute', left: x, top: y }}>
      <line x1={8} y1={8} x2={8 + (w - 16) * p} y2={8 + (h - 16) * p} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
      <line x1={w - 8} y1={8} x2={w - 8 - (w - 16) * p} y2={8 + (h - 16) * p} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
    </svg>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: t }) => (
  <Sequence from={t} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- number line pieces ----------

const Line: React.FC<{ x1: number; x2: number; y: number; start?: number }> = ({ x1, x2, y, start = -100 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x1, top: y - 5, width: (x2 - x1) * ease(f, start, 18), height: 10, borderRadius: 5, background: '#c3c9d6' }} />;
};

/** A pin on the line at (x, y): dot, stem and a label above. */
const Pin: React.FC<{ x: number; y: number; color: string; start?: number; label?: React.ReactNode; lift?: number; r?: number }> = ({ x, y, color, start = -100, label, lift = 78, r = 20 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: p }}>
      <div style={{ position: 'absolute', left: x - 3, top: y - lift + 40, width: 6, height: lift - 40, background: color, borderRadius: 3 }} />
      <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, border: '5px solid #fff', boxSizing: 'border-box', boxShadow: '0 3px 10px rgba(30,40,80,0.2)' }} />
      {label && <div style={{ position: 'absolute', left: x, top: y - lift - 6, transform: 'translate(-50%,-100%)', whiteSpace: 'nowrap', fontSize: 44, fontWeight: 900, color, lineHeight: 1.1 }}>{label}</div>}
    </div>
  );
};

/** A horizontal brace under the line with a label below. */
const Brace: React.FC<{ x1: number; x2: number; y: number; label: React.ReactNode; start?: number; color?: string; size?: number; out?: number }> = ({ x1, x2, y, label, start = -100, color = C.muted, size = 56, out }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (p <= 0) return null;
  const w = x2 - x1;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: p }}>
      <svg width={w + 12} height={30} style={{ position: 'absolute', left: x1 - 6, top: y }}>
        <path d={`M6 2 V20 H${w + 6} V2`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={w * 2 + 60} strokeDashoffset={(w * 2 + 60) * (1 - p)} />
      </svg>
      <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: y + 30, transform: 'translateX(-50%)', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1.15 }}>{label}</div>
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; out?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 52, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) ${s.transform ?? ''}`, background: C.card, border: `5px solid ${color}`, borderRadius: 22, padding: '2px 22px', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1.25, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: o }}>
      {children}
    </div>
  );
};

const REMIND = (start: number) => (
  <Box x={1370} y={98} w={500} h={90} start={start} border={CG}>
    <Tex tex={T`${tA}\times${tH}=${tG}^2`} size={52} />
  </Box>
);

// ---------- the pinwheel (true scale: x side 0.8308 s, y side 0.1692 s) ----------

const XS = 0.8308;
const YS = 0.1692;

const Wheel: React.FC<{ x: number; y: number; s: number; starts: number[]; ghost?: boolean; slide?: number; labels?: boolean; holeAt?: number; holeLabel?: boolean; fill?: string }> = ({
  x, y, s, starts, ghost, slide = 0, labels, holeAt = NEVER, holeLabel, fill = 'rgba(60,131,246,0.2)',
}) => {
  const f = useCurrentFrame();
  const a = XS * s;
  const b = YS * s;
  const rects: [number, number, number, number][] = [[0, 0, a, b], [a, 0, b, a], [b, a, a, b], [0, b, b, a]];
  const dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  return (
    <>
      {rects.map(([l, t, w, h], i) => {
        const p = ease(f, starts[i], 18);
        if (p <= 0 && !ghost) return null;
        const vertical = h > w;
        const lab = labels && p > 0.9;
        return (
          <div key={i} style={{ position: 'absolute', left: x + l + dirs[i][0] * slide * (1 - p), top: y + t + dirs[i][1] * slide * (1 - p), width: w, height: h, boxSizing: 'border-box', background: p > 0 ? fill : 'transparent', border: `${Math.max(3, s / 150)}px ${p > 0 ? 'solid' : 'dashed'} ${p > 0 ? CX : C.line}`, opacity: p > 0 ? Math.max(p, 0.001) * 1 : 1, borderRadius: s / 60, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {lab && (
              <>
                <span style={{ fontSize: 56, fontWeight: 900, color: CX, lineHeight: 1, position: 'relative', top: vertical ? 0 : -10 }}>x</span>
                <span style={{ position: 'absolute', fontSize: 52, fontWeight: 900, color: CY, lineHeight: 1, ...(vertical ? { top: 6, left: '50%', transform: 'translateX(-50%)' } : { left: 14, top: 'calc(50% - 10px)', transform: 'translateY(-50%)' }) }}>y</span>
              </>
            )}
          </div>
        );
      })}
      {f >= holeAt && (
        <div style={{ position: 'absolute', left: x + b, top: y + b, width: a - b, height: a - b, background: 'rgba(245,159,10,0.25)', border: `${Math.max(3, s / 150)}px solid ${C.amber}`, boxSizing: 'border-box', opacity: ease(f, holeAt, 12), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {holeLabel && <Tex tex={T`x-y`} size={72} color={GREEN_D} />}
        </div>
      )}
    </>
  );
};

// ---------- question card + choices ----------

const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; marks?: number[] }> = ({ x, y, w, size, start, marks = [] }) => {
  const f = useCurrentFrame();
  const m = (i: number) => marks[i] ?? NEVER;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '22px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      For two positive numbers, the arithmetic mean is <Hl on={m(0)}>8 more</Hl> than the geometric mean, and the geometric mean is <Hl on={m(1)}>6 more</Hl> than the harmonic mean.
      {' '}(The harmonic mean of x and y is <Hl on={m(2)}><Tex tex={T`\dfrac{2xy}{x+y}`} size={size + 4} /></Hl>.){' '}
      What is <Hl on={m(3)}>the larger number minus the smaller</Hl>?
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; size: number; start: (i: number) => number; gap?: number; hi?: number; hiAt?: number }> = ({ x, y, size, start, gap = 22, hi, hiAt = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const on = hi === i && f >= hiAt;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), display: 'flex', alignItems: 'center', background: on ? 'rgba(33,196,93,0.18)' : C.card, border: `3px solid ${on ? C.green : C.line}`, borderRadius: 18, padding: '8px 22px', whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- the unscaled line with H, G, A (zoomed) ----------

const ZoomLine: React.FC<{ y: number; hx: number; gx: number; ax: number; start?: number; names?: boolean; braces?: boolean; bsize?: number; lsize?: number; lift?: number }> = ({ y, hx, gx, ax, start = -100, names = true, braces = true, bsize = 56, lsize = 44, lift = 78 }) => (
  <>
    <Line x1={hx - 90} x2={ax + 90} y={y} start={start} />
    <Pin x={hx} y={y} color={CH} start={start} lift={lift} label={names ? <span style={{ fontSize: lsize }}>harmonic mean</span> : undefined} />
    <Pin x={gx} y={y} color={CG} start={start} lift={lift} label={names ? <span style={{ fontSize: lsize }}>geometric mean</span> : undefined} />
    <Pin x={ax} y={y} color={CA} start={start} lift={lift} label={names ? <span style={{ fontSize: lsize }}>arithmetic mean</span> : undefined} />
    {braces && <Brace x1={hx} x2={gx} y={y + 40} label="6" start={start} size={bsize} />}
    {braces && <Brace x1={gx} x2={ax} y={y + 40} label="8" start={start} size={bsize} />}
  </>
);

// ---------- Scene: intro ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bob = (k: number) => 10 * Math.sin((f + k) / 14);
  const c1 = f >= at(scene, 1, 0.28);
  const c2 = f >= at(scene, 1, 0.5);
  return (
    <>
      <ZoomLine y={400} hx={435} gx={885} ax={1485} />
      <Brace x1={435} x2={1485} y={560} label={<Tex tex={T`6+8=14`} size={64} />} start={at(scene, 0, 0.35)} color={C.ink} />
      <div style={{ position: 'absolute', left: 810, top: 110 + bob(0), width: 110, height: 110, borderRadius: '50%', background: CX, color: '#fff', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px rgba(60,131,246,0.35)' }}>?</div>
      <div style={{ position: 'absolute', left: 1010, top: 130 + bob(20), width: 110, height: 110, borderRadius: '50%', background: CY, color: '#fff', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px rgba(236,72,153,0.35)' }}>?</div>
      <Box x={290} y={700} w={640} h={120} start={-100} border={c1 ? C.violet : C.line} bg={c1 ? C.violetSoft : C.card}>
        <span style={{ fontSize: 56 }}>closer than 14?</span>
      </Box>
      <Box x={990} y={700} w={640} h={120} start={-100} border={c2 ? C.violet : C.line} bg={c2 ? C.violetSoft : C.card}>
        <span style={{ fontSize: 56 }}>farther than 14?</span>
      </Box>
    </>
  );
};

// ---------- Scene: question ----------

const Question: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={100} y={90} w={1720} size={44} start={-100} marks={[at(scene, 0, 0.55), at(scene, 1, 0.5), at(scene, 2, 0.5), at(scene, 3, 0.2)]} />
    <ChoiceRow x={110} y={495} size={54} start={(i) => (i < 3 ? at(scene, 4, 0.1 + i * 0.25) : at(scene, 5, 0.05 + (i - 3) * 0.3))} />
    <ZoomLine y={700} hx={435} gx={885} ax={1485} names={false} bsize={46} lift={60} />
  </>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={60} y={110} w={1330} size={38} start={-100} />
    <ChoiceRow x={60} y={560} size={46} gap={14} start={() => -100} />
    <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- Scene: asked ----------

const Asked: SceneComponent = ({ scene }) => {
  const card = (x: number, c: string, name: string, tex: string, start: number) => (
    <Box x={x} y={130} w={540} h={290} start={start} border={c}>
      <div style={{ textAlign: 'center', lineHeight: 1.2 }}>
        <div style={{ fontSize: 44, fontWeight: 900, color: c, marginBottom: 14 }}>{name}</div>
        <Tex tex={tex} size={68} />
      </div>
    </Box>
  );
  return (
    <>
      {card(100, CA, 'A = arithmetic mean', T`\dfrac{x+y}{2}`, at(scene, 0, 0.3))}
      {card(690, CG, 'G = geometric mean', T`\sqrt{xy}`, at(scene, 1, 0.1))}
      {card(1280, CH, 'H = harmonic mean', T`\dfrac{2xy}{x+y}`, at(scene, 1, 0.9))}
      <Eq x={160} y={490} start={at(scene, 2, 0.2)} size={64} tex={T`x>y`} />
      <Eq x={520} y={490} start={at(scene, 2, 0.4)} size={64} tex={T`${tA}-${tG}=8`} />
      <Eq x={1000} y={490} start={at(scene, 2, 0.55)} size={64} tex={T`${tG}-${tH}=6`} />
      <Eq x={560} y={640} start={at(scene, 2, 0.85)} size={80} tex={T`\boxed{x-y=\,?}`} />
    </>
  );
};

// ---------- Scene: sol1-link ----------

const Sol1Link: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = (s: number) => (f >= s && f < s + 28 ? 0.55 + 0.45 * Math.sin(((f - s) / 28) * Math.PI) : 0);
  const t4 = at(scene, 4, 0.1);
  const out5 = at(scene, 5, 0);
  const num = (x: number, n: string, c: string, s: number) => (
    <Box x={x} y={150} w={x > 400 ? 210 : 150} h={90} start={s} border={c}>
      <span style={{ fontSize: 66, color: c }}>{n}</span>
    </Box>
  );
  const hi = (y: number, w: number) => (
    <div style={{ position: 'absolute', left: 245, top: y - 6, width: w, height: 90, borderRadius: 18, background: 'rgba(12,194,129,0.14)', opacity: pulse(t4) }} />
  );
  return (
    <>
      <Win to={out5}>
        {num(260, '5', CY, at(scene, 0, 0.2))}
        {num(450, '45', CX, at(scene, 0, 0.4))}
        {hi(278, 900)}
        {hi(388, 900)}
        {hi(520, 900)}
        <Eq x={260} y={290} start={at(scene, 1, 0.1)} size={56} tex={T`${tA}:\;5+45=50,\;\;50\div2=${col(CA, '25')}`} />
        <Eq x={260} y={400} start={at(scene, 2, 0.1)} size={56} tex={T`${tG}:\;5\times45=225,\;\;\sqrt{225}=${col(CG, '15')}`} />
        <Eq x={260} y={520} start={at(scene, 3, 0.1)} size={56} tex={T`${tH}:\;\dfrac{2\times225}{50}=\dfrac{450}{50}=${col(CH, '9')}`} />
        <Eq x={260} y={700} start={t4} size={64} tex={T`${col(CA, '25')}\times${col(CH, '9')}=225=${col(CG, '15')}^2`} />
      </Win>
      <Eq x={260} y={170} start={at(scene, 5, 0.05)} size={72} out={at(scene, 5, 0.42)} tex={T`\dfrac{x+y}{2}\times\dfrac{2xy}{x+y}`} />
      <Eq x={260} y={170} start={at(scene, 5, 0.42)} size={72} out={at(scene, 5, 0.7)} tex={T`\dfrac{\cancel{x+y}}{2}\times\dfrac{2xy}{\cancel{x+y}}`} />
      <Eq x={260} y={170} start={at(scene, 5, 0.7)} size={72} out={at(scene, 5, 0.86)} tex={T`\dfrac{\cancel{x+y}}{\cancel2}\times\dfrac{\cancel2xy}{\cancel{x+y}}`} />
      <Eq x={260} y={170} start={at(scene, 5, 0.86)} size={72} tex={T`\dfrac{\cancel{x+y}}{\cancel2}\times\dfrac{\cancel2xy}{\cancel{x+y}}=xy`} />
      <Box x={260} y={470} w={1000} h={150} start={at(scene, 6, 0.3)} border={CG} bg={C.violetSoft}>
        <Tex tex={T`${tA}\times${tH}=xy=${tG}^2`} size={78} />
      </Box>
    </>
  );
};

// ---------- Scene: sol1-solve ----------

const Sol1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t4 = at(scene, 4, 0);
  const y = 340;
  const lab = (a: string, b: string) => <Tex tex={f >= t4 ? b : a} size={52} />;
  const o3 = at(scene, 3, 0);
  return (
    <>
      {REMIND(-100)}
      <Line x1={345} x2={1575} y={y} start={at(scene, 0, 0.1)} />
      <Pin x={435} y={y} color={CH} start={at(scene, 0, 0.3)} lift={64} label={lab(T`H=G-6`, T`H=18`)} />
      <Pin x={885} y={y} color={CG} start={at(scene, 0, 0.5)} lift={64} label={lab(T`G`, T`G=24`)} />
      <Pin x={1485} y={y} color={CA} start={at(scene, 0, 0.7)} lift={64} label={lab(T`A=G+8`, T`A=32`)} />
      <Brace x1={435} x2={885} y={y + 36} label="6" start={at(scene, 0, 0.8)} size={48} />
      <Brace x1={885} x2={1485} y={y + 36} label="8" start={at(scene, 0, 0.9)} size={48} />
      <Eq x={400} y={500} start={at(scene, 1, 0.45)} size={66} out={o3} tex={T`(G+8)(G-6)=G^2`} />
      <Eq x={400} y={590} start={at(scene, 2, 0.2)} size={62} out={o3} tex={T`G^2+8G-6G-48=G^2`} />
      <Eq x={400} y={680} start={at(scene, 2, 0.65)} size={62} out={o3} tex={T`G^2+2G-48=G^2`} />
      <Eq x={400} y={500} start={at(scene, 3, 0.15)} size={66} tex={T`2G-48=0`} />
      <Eq x={400} y={600} start={at(scene, 3, 0.4)} size={66} tex={T`2G=48`} />
      <Eq x={400} y={700} start={at(scene, 3, 0.7)} size={72} color={GREEN_D} tex={T`G=24`} />
    </>
  );
};

// ---------- Scene: sol1-square ----------

const SQ = { x: 160, y: 190, s: 600 };

const Sol1Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const starts = [at(scene, 2, 0.1), at(scene, 2, 0.3), at(scene, 2, 0.5), at(scene, 2, 0.7)];
  const n = starts.filter((s) => f >= s + 6).length;
  const t7 = at(scene, 7, 0);
  const holeAt = at(scene, 3, 0.08);
  const outline = ease(f, at(scene, 1, 0.15), 30);
  const X = (v: number) => 160 + 25 * v;
  const yb = 430;
  const barY = SQ.y + SQ.s * YS - 14;
  return (
    <>
      <Win to={t7}>
        <Eq x={880} y={170} start={at(scene, 0, 0.1)} size={64} tex={T`x+y=2\times32=64`} />
        <Eq x={880} y={275} start={at(scene, 0, 0.55)} size={64} tex={T`xy=24^2=576`} />
        <svg width={620} height={620} style={{ position: 'absolute', left: SQ.x - 10, top: SQ.y - 10 }}>
          <rect x={10} y={10} width={600} height={600} fill="none" stroke={C.ink} strokeWidth={5} strokeDasharray={2400} strokeDashoffset={2400 * (1 - outline)} opacity={f >= starts[0] ? 0.25 : 1} />
        </svg>
        <Tag x={SQ.x + 180} y={SQ.y - 80} start={at(scene, 1, 0.5)} size={56}>
          <Tex tex={T`x+y=64`} size={56} />
        </Tag>
        <Wheel x={SQ.x} y={SQ.y} s={SQ.s} starts={starts} slide={140} labels holeAt={holeAt} holeLabel={f >= at(scene, 3, 0.75)} />
        {n > 0 && <Tag x={1640} y={170} start={starts[0]} size={90} color={CG}>{`×${n}`}</Tag>}
        {/* x overhangs y on the hole's top row */}
        <Win from={at(scene, 3, 0.25)}>
          <div style={{ position: 'absolute', left: SQ.x, top: barY, width: SQ.s * XS * ease(f, at(scene, 3, 0.25), 14), height: 10, borderRadius: 5, background: CX, opacity: 0.85 }} />
          <div style={{ position: 'absolute', left: SQ.x, top: barY, width: SQ.s * YS * ease(f, at(scene, 3, 0.5), 12), height: 10, borderRadius: 5, background: CY }} />
        </Win>
        <Eq x={880} y={440} start={at(scene, 4, 0.2)} size={58} tex={T`(x-y)^2=64^2-4\times24^2`} />
        <Eq x={880} y={540} start={at(scene, 5, 0.1)} size={58} tex={T`=4096-2304=1792`} />
        <Eq x={880} y={640} start={at(scene, 6, 0.1)} size={58} tex={T`1792=256\times7=16^2\times7`} />
        <Eq x={880} y={740} start={at(scene, 6, 0.55)} size={72} color={GREEN_D} tex={T`x-y=16\sqrt7`} />
      </Win>
      <Answer x={1785} y={640} value="C" start={at(scene, 6, 1)} chime={CHIME} />
      <Win from={t7}>
        <Line x1={X(0)} x2={X(64)} y={yb} start={t7} />
        <Pin x={X(10.83)} y={yb} color={CY} start={at(scene, 7, 0.05)} label={<Tex tex={T`y\approx10.8`} size={46} color={CY} />} />
        <Pin x={X(18)} y={yb} color={CH} start={at(scene, 7, 0.12)} lift={140} label={<Tex tex={T`18`} size={52} color={CH} />} />
        <Pin x={X(24)} y={yb} color={CG} start={at(scene, 7, 0.19)} label={<Tex tex={T`24`} size={52} color={CG} />} />
        <Pin x={X(32)} y={yb} color={CA} start={at(scene, 7, 0.26)} lift={140} label={<Tex tex={T`32`} size={52} color={CA} />} />
        <Pin x={X(53.17)} y={yb} color={CX} start={at(scene, 7, 0.33)} label={<Tex tex={T`x\approx53.2`} size={46} color={CX} />} />
        <Brace x1={X(18)} x2={X(32)} y={yb + 40} label="14" start={at(scene, 7, 0.45)} size={56} />
        <Brace x1={X(10.83)} x2={X(53.17)} y={yb + 190} label={<Tex tex={T`16\sqrt7\approx42.3`} size={64} color={GREEN_D} />} start={at(scene, 7, 0.55)} color={C.green} />
        <Box x={1200} y={720} w={440} h={110} start={at(scene, 7, 0.75)} border={C.green} bg="rgba(33,196,93,0.14)">
          <span style={{ fontSize: 50 }}>farther than 14</span>
        </Box>
        <Mk kind="ok" x={1200} y={775} start={at(scene, 7, 0.8)} size={64} />
      </Win>
    </>
  );
};

// ---------- Scene: sol2-ratio ----------

const Sol2Ratio: SceneComponent = ({ scene }) => {
  const o1 = at(scene, 1, 0);
  const o2 = at(scene, 2, 0);
  const o4 = at(scene, 4, 0);
  const P = 240;
  const part = (i: number, label: React.ReactNode, c: string, dashed?: boolean, s = -100) => (
    <Box key={i} x={260 + i * P} y={330} w={P} h={100} start={s} border={c} radius={14} bg={dashed ? 'rgba(14,165,164,0.12)' : C.violetSoft}>
      <span style={{ fontSize: 56, color: c }}>{label}</span>
    </Box>
  );
  return (
    <>
      {REMIND(-100)}
      <Win to={o1}>
        <Eq x={260} y={170} start={at(scene, 0, 0.1)} size={66} tex={T`${tA}\times${tH}=${tG}\times${tG}`} />
        <Tag x={1000} y={185} start={at(scene, 0, 0.4)} size={50} color={C.muted}>
          <Tex tex={T`\div(G\times H)\text{ on both sides}`} size={50} color={C.muted} />
        </Tag>
        <Eq x={260} y={320} start={at(scene, 0, 0.65)} size={80} tex={T`\dfrac{${tA}}{${tG}}=\dfrac{${tG}}{${tH}}`} />
      </Win>
      <Win from={o1} to={o2}>
        <Chip x={420} y={300} start={at(scene, 1, 0.05)} color={CH} size={80}>H</Chip>
        <Chip x={960} y={300} start={at(scene, 1, 0.3)} color={CG} size={80}>G</Chip>
        <Chip x={1500} y={300} start={at(scene, 1, 0.55)} color={CA} size={80}>A</Chip>
        <Tag x={560} y={290} start={at(scene, 1, 0.3)} size={72} color={C.ink}>→</Tag>
        <Tag x={1100} y={290} start={at(scene, 1, 0.6)} size={72} color={C.ink}>→</Tag>
        <Tag x={530} y={200} start={at(scene, 1, 0.3)} size={56} color={C.red}>×m</Tag>
        <Tag x={1070} y={200} start={at(scene, 1, 0.6)} size={56} color={C.red}>×m</Tag>
      </Win>
      <Win from={o2} to={o4}>
        <Box x={260} y={170} w={450} h={90} start={at(scene, 2, 0.1)} border={CH} bg="rgba(245,159,10,0.15)" radius={14}>
          <Tex tex={T`${tG}-${tH}=6`} size={52} />
        </Box>
        <Box x={260} y={400} w={600} h={90} start={at(scene, 2, 0.35)} border={CA} bg="rgba(14,165,164,0.15)" radius={14}>
          <Tex tex={T`${tA}-${tG}=8`} size={52} />
        </Box>
        <Tag x={300} y={285} start={at(scene, 2, 0.3)} size={60} color={C.red}>{'↓ ×m'}</Tag>
        <Eq x={260} y={520} start={at(scene, 2, 0.6)} size={60} tex={T`${tA}-${tG}=m${tG}-m${tH}=m(${tG}-${tH})`} />
        <Eq x={260} y={640} start={at(scene, 3, 0.15)} size={72} tex={T`m=\dfrac86=\dfrac43`} />
      </Win>
      <Win from={o4}>
        {[0, 1, 2].map((i) => part(i, i === 1 && false ? '' : (ease(useCurrentFrame(), at(scene, 4, 0.55), 10) > 0.5 ? '8' : ''), CG, false, at(scene, 4, 0.08 + i * 0.05)))}
        {part(3, '8', CA, true, at(scene, 4, 0.3))}
        <Brace x1={260} x2={260 + 3 * P} y={445} label="G" start={at(scene, 4, 0.12)} color={CG} size={56} />
        <Tag x={260 + 3 * P + 20} y={250} start={at(scene, 4, 0.3)} size={48} color={CA}>one more equal part</Tag>
        <Eq x={260} y={600} start={at(scene, 4, 0.72)} size={66} tex={T`${tG}=3\times8=24`} />
        <Eq x={260} y={700} start={at(scene, 4, 0.88)} size={66} tex={T`${tA}=4\times8=32`} />
      </Win>
    </>
  );
};

// ---------- Scene: sol2-center ----------

const Sol2Center: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = (v: number) => 160 + 25 * v;
  const yb = 430;
  const d = 8 * Math.sqrt(7);
  const o1 = at(scene, 1, 0);
  const o2 = at(scene, 2, 0);
  const o3 = at(scene, 3, 0);
  const o4 = at(scene, 4, 0);
  const o5 = at(scene, 5, 0);
  const lit1 = f >= at(scene, 4, 0.3);
  const lit2 = f >= at(scene, 4, 0.55);
  const ar = (x1: number, x2: number, on: boolean, s: number) => {
    const p = ease(f, s, 16);
    const w = Math.abs(x2 - x1);
    const left = Math.min(x1, x2);
    return (
      <svg width={w + 20} height={60} style={{ position: 'absolute', left: left - 10, top: 490, opacity: p }}>
        <line x1={x1 < x2 ? 10 : w + 10} y1={30} x2={x1 < x2 ? 10 + w * p : w + 10 - w * p} y2={30} stroke={on ? C.green : C.muted} strokeWidth={on ? 12 : 8} strokeLinecap="round" />
        <path d={x1 < x2 ? `M${w - 6} 10 L${w + 10} 30 L${w - 6} 50` : `M${26} 10 L10 30 L26 50`} stroke={on ? C.green : C.muted} strokeWidth={on ? 12 : 8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={p > 0.9 ? 1 : 0} />
      </svg>
    );
  };
  return (
    <>
      <Win to={o5}>
        <Line x1={X(0)} x2={X(64)} y={yb} />
        <Pin x={X(18)} y={yb} color={CH} lift={130} label={<Tex tex={T`H=18`} size={46} color={CH} />} />
        <Pin x={X(24)} y={yb} color={CG} label={<Tex tex={T`G=24`} size={46} color={CG} />} />
        <Pin x={X(32)} y={yb} color={CA} start={at(scene, 0, 0.1)} lift={130} label={<Tex tex={T`A=32`} size={46} color={CA} />} />
        <Pin x={X(32 - d)} y={yb} color={CY} start={at(scene, 0, 0.55)} label={<Tex tex={T`32-d`} size={46} color={CY} />} />
        <Pin x={X(32 + d)} y={yb} color={CX} start={at(scene, 0, 0.7)} label={<Tex tex={T`32+d`} size={46} color={CX} />} />
        <div style={{ position: 'absolute', left: X(32) - 3, top: 495, width: 6, height: 50, borderRadius: 3, background: C.ink, opacity: ease(f, at(scene, 0, 0.35), 10) }} />
        {ar(X(32) - 10, X(32 - d), lit1, at(scene, 0, 0.35))}
        {ar(X(32) + 10, X(32 + d), lit2, at(scene, 0, 0.35))}
        <Tag x={(X(32) + X(32 - d)) / 2 - 12} y={545} start={at(scene, 0, 0.5)} size={56} color={C.ink}>d</Tag>
        <Tag x={(X(32) + X(32 + d)) / 2 - 12} y={545} start={at(scene, 0, 0.5)} size={56} color={C.ink}>d</Tag>
        <Tag x={260} y={640} start={at(scene, 0, 0.8)} size={46} color={C.muted} out={o1}>{"sum = 64, and the d's cancel"}</Tag>
        <Eq x={260} y={640} start={at(scene, 1, 0.1)} size={56} out={o2} tex={T`(32+d)(32-d)=32^2-d^2`} />
        <Eq x={260} y={730} start={at(scene, 1, 0.6)} size={56} out={o2} tex={T`32^2-d^2=24^2`} />
        <Eq x={260} y={650} start={at(scene, 2, 0.15)} size={56} out={o3} tex={T`d^2=32^2-24^2=1024-576=448`} />
        <Eq x={260} y={650} start={at(scene, 3, 0.1)} size={56} out={o4} tex={T`448=64\times7`} />
        <Eq x={260} y={740} start={at(scene, 3, 0.5)} size={64} out={o4} tex={T`d=8\sqrt7`} />
        <Eq x={260} y={680} start={at(scene, 4, 0.55)} size={68} color={GREEN_D} tex={T`2\times8\sqrt7=16\sqrt7`} />
      </Win>
      <Answer x={1790} y={720} value="C" start={at(scene, 4, 1)} chime={CHIME} />
      <Win from={o5}>
        <Box x={260} y={250} w={1400} h={430} start={at(scene, 5, 0.1)} border={CG} radius={32}>
          <div style={{ textAlign: 'center', lineHeight: 1.4 }}>
            <div style={{ fontSize: 60, fontWeight: 900, color: CG }}>gaps known → ratio</div>
            <div style={{ fontSize: 60, fontWeight: 900, color: CA, marginTop: 36 }}>average + product known → middle ± d</div>
          </div>
        </Box>
      </Win>
    </>
  );
};

// ---------- Scene: traps ----------

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Lab: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <span style={{ fontSize: 54, color: C.red, width: 330, flexShrink: 0, fontWeight: 900 }}>{children}</span>
  );
  const row: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 28, width: '100%', padding: '0 36px', boxSizing: 'border-box' };
  const lit4 = at(scene, 3, 0.72);
  return (
    <>
      <Box x={110} y={124} w={1700} h={162} start={at(scene, 0, 0.3)} border={C.red} bg="#fff5f5" radius={28}>
        <div style={row}>
          <Lab>A: <Tex tex={T`8\sqrt7`} size={54} color={C.red} /></Lab>
          <Tex tex={T`d=8\sqrt7`} size={54} />
          <Tex tex={T`x-y=2d`} size={54} color={C.red} />
          <svg width={330} height={80} viewBox="0 0 330 80">
            <line x1={10} y1={50} x2={320} y2={50} stroke="#c3c9d6" strokeWidth={8} strokeLinecap="round" />
            <circle cx={165} cy={50} r={14} fill={CA} />
            <line x1={165} y1={50} x2={310} y2={50} stroke={C.red} strokeWidth={8} />
            <text x={238} y={30} fontSize={34} fontWeight={900} fill={C.red} textAnchor="middle">d</text>
          </svg>
        </div>
      </Box>
      <Box x={110} y={300} w={1700} h={162} start={at(scene, 1, 0.3)} border={C.red} bg="#fff5f5" radius={28}>
        <div style={row}>
          <Lab>B: <Tex tex={T`12\sqrt7`} size={54} color={C.red} /></Lab>
          <Tex tex={T`2\sqrt{24^2-18^2}=2\sqrt{252}=12\sqrt7`} size={50} />
          <div style={{ fontSize: 42, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: ease(f, at(scene, 1, 0.65), 10) }}>right pair: 32 and 24</div>
        </div>
      </Box>
      <Box x={110} y={476} w={1700} h={162} start={at(scene, 2, 0.3)} border={C.red} bg="#fff5f5" radius={28}>
        <div style={row}>
          <Lab>D: <Tex tex={T`8\sqrt{46}`} size={54} color={C.red} /></Lab>
          <Tex tex={T`64^2-2\times576=2944,\;\sqrt{2944}=8\sqrt{46}`} size={46} />
        </div>
      </Box>
      <Box x={110} y={652} w={1700} h={162} start={at(scene, 3, 0.3)} border={C.red} bg="#fff5f5" radius={28}>
        <div style={row}>
          <Lab>E: <Tex tex={T`8\sqrt{55}`} size={54} color={C.red} /></Lab>
          <Tex tex={T`64^2-576=3520,\;\sqrt{3520}=8\sqrt{55}`} size={46} />
        </div>
      </Box>
      <Win from={at(scene, 2, 0.35)}>
        <Wheel x={1620} y={492} s={130} ghost starts={[at(scene, 2, 0.5), at(scene, 2, 0.6), NEVER, NEVER]} />
      </Win>
      <Win from={at(scene, 3, 0.35)}>
        <Wheel x={1620} y={668} s={130} ghost starts={[at(scene, 3, 0.45), lit4, lit4 + 8, lit4 + 16]} />
      </Win>
    </>
  );
};

// ---------- Scenes: variant ----------

const VarFig: React.FC<{ y: number; hx: number; gx: number; ax: number; start: number; hl?: number; hl2?: number; names?: boolean }> = ({ y, hx, gx, ax, start, hl = NEVER, hl2 = NEVER, names = true }) => {
  const f = useCurrentFrame();
  const on = f >= hl;
  const on2 = f >= hl2;
  return (
    <>
      <Line x1={hx - 80} x2={ax + 80} y={y} start={start} />
      <Pin x={hx} y={y} color={CH} start={start} lift={60} label={names ? 'H' : undefined} />
      <Pin x={gx} y={y} color={CG} start={start} lift={60} label={names ? 'G' : undefined} />
      <Pin x={ax} y={y} color={CA} start={start} lift={60} label={names ? 'A' : undefined} />
      <Brace x1={hx} x2={gx} y={y + 36} label="4" start={start} size={56} color={on2 ? C.red : C.muted} />
      <Brace x1={gx} x2={ax} y={y + 36} label="5" start={start} size={56} color={on ? C.red : C.muted} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <VarFig y={300} hx={360} gx={760} ax={1260} start={at(scene, 0, 0)} hl={at(scene, 0, 0.3)} hl2={at(scene, 1, 0.2)} />
    <Eq x={400} y={520} start={at(scene, 0, 0.3)} size={64} tex={T`${tA}-${tG}=5`} />
    <Eq x={900} y={520} start={at(scene, 1, 0.2)} size={64} tex={T`${tG}-${tH}=4`} />
    <Chip x={640} y={680} start={at(scene, 1, 0.55)} color={CX} size={70}>x = ?</Chip>
    <Chip x={1000} y={680} start={at(scene, 1, 0.65)} color={CY} size={70}>y = ?</Chip>
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VarFig y={300} hx={200} gx={440} ax={740} start={-100} />
    <Eq x={150} y={520} start={-100} size={56} tex={T`${tA}-${tG}=5\qquad ${tG}-${tH}=4`} />
    <Chip x={380} y={660} start={-100} color={CX} size={60}>x = ?</Chip>
    <Chip x={640} y={660} start={-100} color={CY} size={60}>y = ?</Chip>
    <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- Scene: variant-sol ----------

const VariantSol: SceneComponent = ({ scene }) => {
  const o2 = at(scene, 2, 0);
  const o4 = at(scene, 4, 0);
  const X = (v: number) => 260 + 30 * (v - 10) + 300;
  const yb = 690;
  const P = 200;
  const part = (i: number, dashed: boolean, s: number) => (
    <Box key={i} x={260 + i * P} y={330} w={P} h={90} start={s} border={dashed ? CA : CG} radius={14} bg={dashed ? 'rgba(14,165,164,0.12)' : C.violetSoft}>
      <span style={{ fontSize: 52, color: dashed ? CA : CG }}>5</span>
    </Box>
  );
  return (
    <>
      <Eq x={260} y={130} start={at(scene, 0, 0.2)} size={64} tex={T`4\to5,\quad m=\dfrac54`} />
      <Win from={at(scene, 1, 0)} to={o2}>
        {[0, 1, 2, 3].map((i) => part(i, false, at(scene, 1, 0.1 + i * 0.1)))}
        {part(4, true, at(scene, 1, 0.5))}
        <Eq x={260} y={470} start={at(scene, 1, 0.65)} size={60} tex={T`${tG}=4\times5=20`} />
        <Eq x={1000} y={470} start={at(scene, 1, 0.85)} size={60} tex={T`${tA}=5\times5=25`} />
      </Win>
      <Eq x={260} y={290} start={at(scene, 2, 0.15)} size={60} out={o4} tex={T`d^2=25^2-20^2=625-400=225`} />
      <Eq x={260} y={390} start={at(scene, 2, 0.7)} size={66} out={o4} tex={T`d=15`} />
      <Win from={at(scene, 3, 0)}>
        <Line x1={X(5)} x2={X(45)} y={yb} start={at(scene, 3, 0.05)} />
        <Pin x={X(10)} y={yb} color={CY} start={at(scene, 3, 0.15)} lift={90} label={<Tex tex="10" size={52} color={CY} />} />
        <Pin x={X(25)} y={yb} color={CA} start={at(scene, 3, 0.1)} lift={90} label={<Tex tex="25" size={52} color={CA} />} />
        <Pin x={X(40)} y={yb} color={CX} start={at(scene, 3, 0.2)} lift={90} label={<Tex tex="40" size={52} color={CX} />} />
        <Brace x1={X(10)} x2={X(25)} y={yb + 36} label="15" start={at(scene, 3, 0.35)} color={CA} size={52} />
        <Brace x1={X(25)} x2={X(40)} y={yb + 36} label="15" start={at(scene, 3, 0.55)} color={CA} size={52} />
        <Box x={1480} y={170} w={340} h={110} start={at(scene, 3, 0.85)} border={C.green} bg="rgba(33,196,93,0.18)">
          <span style={{ fontSize: 50 }}>40 and 10</span>
        </Box>
        <Chime at={at(scene, 3, 1) - 6} />
      </Win>
      <Check x={260} y={290} start={at(scene, 4, 0.55)}>
        <Tex tex={T`xy=400,\;x+y=50,\;${tH}=\dfrac{2\times400}{50}=16=20-4`} size={52} />
      </Check>
    </>
  );
};

// ---------- Scene: recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const t1 = at(scene, 1, 0);
  return (
    <>
      <Win to={t1}>
        <Eq x={460} y={200} start={at(scene, 0, 0.2)} size={110} tex={T`${tA}\times${tH}=${tG}^2`} />
        <Tag x={160} y={480} start={at(scene, 0, 0.55)} size={56} color={C.ink}>
          <span style={{ color: CA }}>arithmetic mean</span> × <span style={{ color: CH }}>harmonic mean</span> = <span style={{ color: CG }}>(geometric mean)²</span>
        </Tag>
      </Win>
      <Win from={t1}>
        <Wheel x={160} y={200} s={400} starts={[at(scene, 1, 0.05), at(scene, 1, 0.1), at(scene, 1, 0.15), at(scene, 1, 0.2)]} holeAt={at(scene, 1, 0.3)} />
        <Eq x={720} y={340} start={at(scene, 1, 0.35)} size={80} tex={T`(x-y)^2=(x+y)^2-4xy`} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-link': Sol1Link,
  'sol1-solve': Sol1Solve,
  'sol1-square': Sol1Square,
  'sol2-ratio': Sol2Ratio,
  'sol2-center': Sol2Center,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// ---------- Thumb: three pins on a line, gaps 6 and 8 (3:4), two "?" balls above the middle. No answer. ----------

export const Thumb: React.FC = () => {
  const y = 430;
  const hx = 70;
  const gx = 292;
  const ax = 588;
  const brace = (x1: number, x2: number, label: string) => (
    <>
      <svg width={x2 - x1 + 12} height={30} style={{ position: 'absolute', left: x1 - 6, top: y + 40 }}>
        <path d={`M6 2 V20 H${x2 - x1 + 6} V2`} stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: 'absolute', left: x1, width: x2 - x1, top: y + 70, textAlign: 'center', fontSize: 120, fontWeight: 900, lineHeight: 1.1 }}>{label}</div>
    </>
  );
  const ball = (x: number, yy: number, c: string) => (
    <div style={{ position: 'absolute', left: x - 70, top: yy, width: 140, height: 140, borderRadius: '50%', background: c, color: '#fff', fontSize: 110, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 24px rgba(30,40,80,0.25)' }}>?</div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Far', <span key="s" style={{ color: C.red }}>Apart?</span>]}>
      <div style={{ position: 'relative', width: '100%', height: '100%', background: C.card, borderRadius: 36, boxShadow: '0 8px 28px rgba(30,40,80,0.07)' }}>
        <div style={{ position: 'absolute', left: 20, top: y - 8, width: 620, height: 16, borderRadius: 8, background: '#c3c9d6' }} />
        {[[hx, CH], [gx, CG], [ax, CA]].map(([x, c]) => (
          <div key={x as number} style={{ position: 'absolute', left: (x as number) - 32, top: y - 32, width: 64, height: 64, borderRadius: '50%', background: c as string, border: '8px solid #fff', boxSizing: 'border-box', boxShadow: '0 4px 12px rgba(30,40,80,0.25)' }} />
        ))}
        {brace(hx, gx, '6')}
        {brace(gx, ax, '8')}
        {ball(230, 120, CX)}
        {ball(420, 150, CY)}
      </div>
    </ThumbFrame>
  );
};
