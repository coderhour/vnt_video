import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ease, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-factorial-sum-forever';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const soft = (hex: string, a = '26') => `${hex}${a}`;
const GREY = '#9aa1b0';
const PLUS = C.green;
const MINUS = C.red;
const PAL = [GREY, C.primary, C.violet, C.amber, C.blue, C.red];

// ---------- small helpers ----------
const Abs: React.FC<{ x: number; y: number; w?: number; start?: number; o?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, w, start = 0, o = 1, align = 'left', style, children,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', opacity: p * o, transform: `translateY(${(1 - p) * 24}px)`, ...style }}>
      {children}
    </div>
  );
};

const TexA: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start?: number; o?: number; w?: number; align?: 'left' | 'center' }> = ({
  x, y, tex, size = 56, color, start = 0, o = 1, w, align = 'left',
}) => (
  <Abs x={x} y={y} w={w} align={align} start={start} o={o}>
    <Tex tex={tex} size={size} color={color} />
  </Abs>
);

const Txt: React.FC<{ x: number; y: number; size?: number; color?: string; weight?: number; start?: number; o?: number; w?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, size = 48, color = C.ink, weight = 800, start = 0, o = 1, w, align = 'left', style, children,
}) => (
  <Abs x={x} y={y} w={w} align={align} start={start} o={o} style={{ fontSize: size, fontWeight: weight, color, ...style }}>
    {children}
  </Abs>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Card: React.FC<{ x: number; y: number; w: number; h?: number; start?: number; o?: number; ring?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({
  x, y, w, h, start = 0, o = 1, ring, children, style,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 36px', boxShadow: '0 10px 36px rgba(30,40,80,0.08)', border: ring ? `6px solid ${ring}` : undefined, opacity: p * o, transform: `translateY(${(1 - p) * 24}px)`, ...style }}>
      {children}
    </div>
  );
};

const Hl: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = C.amber, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 14);
  return (
    <span style={{ background: `linear-gradient(${soft(color, '66')}, ${soft(color, '66')})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: '0 8px' }}>{children}</span>
  );
};

/** Big round answer badge; the chime is placed separately (at the END of the line). */
const Badge: React.FC<{ x: number; y: number; start: number; d?: number; children: React.ReactNode }> = ({ x, y, start, d = 240, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d / 2, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {children}
    </div>
  );
};

const Tick: React.FC<{ x: number; y: number; size?: number; start: number }> = ({ x, y, size = 54, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: p, transform: `scale(${0.6 + 0.4 * p})` }}>
      <circle cx={27} cy={27} r={27} fill={C.green} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** Curved arrow from (x1,y1) to (x2,y2), bulging sideways by `bulge`; draws itself. */
const Curve: React.FC<{ x1: number; y1: number; x2: number; y2: number; bulge?: number; start: number; color?: string; w?: number; dash?: boolean; dur?: number }> = ({
  x1, y1, x2, y2, bulge = 90, start, color = C.violet, w = 7, dash = false, dur = 18,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur);
  if (p <= 0) return null;
  const d = `M ${x1} ${y1} C ${x1 + bulge} ${y1}, ${x2 + bulge} ${y2}, ${x2} ${y2}`;
  const dir = y2 > y1 ? 1 : -1;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
      <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '0.04 0.03' : 1} strokeDashoffset={dash ? 0 : 1 - p} opacity={dash ? p : 1} />
      {p > 0.92 && <polygon points={`${x2},${y2} ${x2 + 26},${y2 - dir * 30} ${x2 + 26 - 0},${y2 - dir * 4}`} fill={color} transform={`rotate(0)`} />}
    </svg>
  );
};

// ---------- the jug ----------
const JUG_BODY = 'M70 50 L350 50 L335 520 Q333 540 313 540 L107 540 Q87 540 85 520 Z';
const Jug: React.FC<{ x: number; y: number; s?: number; level: number; streams?: React.ReactNode }> = ({ x, y, s = 1, level, streams }) => {
  const h = level * 480;
  return (
    <svg width={460 * s} height={560 * s} viewBox="0 0 460 560" style={{ position: 'absolute', left: x, top: y, overflow: 'visible' }}>
      <defs>
        <clipPath id="jugclip">
          <path d={JUG_BODY} />
        </clipPath>
      </defs>
      <path d="M345 110 C450 110 450 400 336 410" fill="none" stroke="#b9c1d3" strokeWidth={14} strokeLinecap="round" />
      <path d={JUG_BODY} fill="rgba(255,255,255,0.65)" />
      <g clipPath="url(#jugclip)">
        <rect x={60} y={540 - h} width={300} height={h + 4} fill={C.amber} opacity={0.85} />
        <rect x={60} y={540 - h} width={300} height={10} fill="#fff" opacity={0.35} />
      </g>
      <path d={JUG_BODY} fill="none" stroke="#b9c1d3" strokeWidth={10} strokeLinejoin="round" />
      {streams}
    </svg>
  );
};

// =====================================================================
// intro
// =====================================================================
const LEVELS = [0, 0.5 / 2.6, (0.5 + 5 / 6) / 2.6, (0.5 + 5 / 6 + 11 / 24) / 2.6];
const POUR_CHIPS = [T`\dfrac12`, T`\dfrac56`, T`\dfrac{11}{24}`];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const starts = [at(scene, 0, 0.02), at(scene, 0, 0.18), at(scene, 0, 0.36)];
  let level = 0;
  const streams: React.ReactNode[] = [];
  starts.forEach((s, i) => {
    level += (LEVELS[i + 1] - LEVELS[i]) * ease(f, s + 4, 22);
    const on = f >= s && f < s + 28;
    if (on) {
      const top = 540 - LEVELS[i + 1] * 480;
      streams.push(<rect key={i} x={198} y={-60} width={26} height={top + 60} rx={8} fill={C.amber} opacity={0.9} />);
    }
  });
  const tStart = at(scene, 0, 0.62);
  if (f >= tStart) {
    const top = 540 - LEVELS[3] * 480;
    streams.push(<rect key="t" x={207} y={-60} width={8} height={top + 60} rx={4} fill={C.amber} opacity={0.9} />);
  }
  return (
    <>
      <Jug x={760} y={190} level={level} streams={streams} />
      {POUR_CHIPS.map((t, i) => (
        <Abs key={i} x={90} y={150 + i * 200} w={500} start={starts[i] + 4}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 16, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 30px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <Tex tex={t} size={64} />
            <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>cup</span>
          </div>
        </Abs>
      ))}
      <Txt x={1290} y={200} size={60} color={C.muted} start={tStart + 4}>…and on and on</Txt>
      <Txt x={1290} y={360} size={68} color={C.violet} weight={900} start={at(scene, 0, 0.72)} style={{ whiteSpace: 'normal', width: 560, lineHeight: 1.2 }}>Where does it end?</Txt>
      <Abs x={970} y={380} w={250} align="center" start={at(scene, 0, 0.72)} style={{ fontSize: 230, fontWeight: 900, color: C.violet, textShadow: '0 4px 0 #fff' }}>?</Abs>
    </>
  );
};

// =====================================================================
// the question card
// =====================================================================
const CHOICES = [T`\dfrac32`, T`\dfrac53`, T`2`, T`\dfrac52`, T`3`];
const GEN = T`\dfrac{k^2+k-1}{(k+1)!}`;
const TERMS = [T`\dfrac{1}{2!}`, T`\dfrac{5}{3!}`, T`\dfrac{11}{4!}`, T`\dfrac{19}{5!}`];

const ChoiceRow: React.FC<{ x: number; y: number; lit: (i: number) => number; size?: number; ghost?: number }> = ({ x, y, lit, size = 56, ghost }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CHOICES.map((tx, i) => {
        const p = ease(f, lit(i), 10);
        return (
          <div key={i} style={{ background: C.card, border: `5px solid ${p > 0.5 ? C.violet : C.line}`, borderRadius: 22, padding: '8px 24px', display: 'flex', alignItems: 'center', gap: 14, opacity: p <= 0 ? (ghost === undefined ? 0 : 0.35 * ease(f, ghost, 14)) : 0.35 + 0.65 * p, transform: `scale(${1 + 0.06 * Math.sin(p * Math.PI)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: p > 0.5 ? C.violet : C.muted, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={tx} size={size} />
          </div>
        );
      })}
    </div>
  );
};

const QBlock: React.FC<{ x: number; y: number; w: number; size: number; start?: number; genOn?: number; termsOn?: number[] }> = ({ x, y, w, size, start = 0, genOn = 1e9, termsOn = [1e9, 1e9, 1e9, 1e9] }) => (
  <Card x={x} y={y} w={w} start={start} style={{ padding: '22px 40px 40px' }}>
    <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginBottom: 4 }}>Add forever. Where does the total land?</div>
    <div style={{ whiteSpace: 'nowrap' }}>
      <Tex tex={T`\displaystyle\sum_{k=1}^{\infty}`} size={size} /> <Hl on={genOn} color={C.violet}><Tex tex={GEN} size={size} /></Hl>
    </div>
    <div style={{ whiteSpace: 'nowrap', marginTop: 6 }}>
      <Tex tex={T`=`} size={size} />{' '}
      {TERMS.map((t, i) => (
        <span key={i}>
          <Hl on={termsOn[i]}><Tex tex={t} size={size} /></Hl>
          <Tex tex={T`+`} size={size} />
        </span>
      ))}
      <Tex tex={T`\cdots`} size={size} />
    </div>
  </Card>
);

const Question: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QBlock x={110} y={140} w={1300} size={64} start={0} genOn={l(2, 0.55)} termsOn={[l(3, 0.15), l(3, 0.4), l(3, 0.62), l(3, 0.82)]} />
      <ChoiceRow x={110} y={650} size={60} ghost={6} lit={(i) => l(4, 0.06 + i * 0.17)} />
      <JugMini start={0} />
    </>
  );
};

const JugMini: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  return (
    <div style={{ opacity: p }}>
      <Jug x={1520} y={170} s={0.8} level={LEVELS[3]} />
    </div>
  );
};

// =====================================================================
// asked
// =====================================================================
const Asked: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const topsTex = T`\dfrac{${col(C.green, '1')}}{2!}+\dfrac{${col(C.green, '5')}}{3!}+\dfrac{${col(C.green, '11')}}{4!}+\dfrac{${col(C.green, '19')}}{5!}+\cdots`;
  return (
    <>
      <Card x={410} y={120} w={1100} start={l(0, 0.05)} style={{ textAlign: 'center' }}>
        <Tex tex={T`4! = 4\cdot3\cdot2\cdot1 = 24`} size={72} />
      </Card>
      <Card x={310} y={290} w={1300} start={l(1, 0.05)} style={{ textAlign: 'center' }}>
        <Tex tex={topsTex} size={70} />
      </Card>
      <Abs x={310} y={500} w={640} align="center" start={l(1, 0.15)}>
        <div style={{ fontSize: 48, fontWeight: 900, color: C.green }}>tops: 1, 5, 11, 19</div>
        <div style={{ fontSize: 52, fontWeight: 900, color: C.green }}>↗ slow</div>
      </Abs>
      <Abs x={1010} y={500} w={640} align="center" start={l(1, 0.35)}>
        <div style={{ fontSize: 48, fontWeight: 900, color: C.red }}>bottoms: 2, 6, 24, 120</div>
        <div style={{ fontSize: 52, fontWeight: 900, color: C.red }}>explode!</div>
      </Abs>
      <Abs x={960} y={700} w={800} align="center" start={l(1, 0.7)}>
        <span style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '12px 44px', fontSize: 56, fontWeight: 900 }}>Goal: the exact total</span>
      </Abs>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QBlock x={50} y={130} w={1230} size={58} start={0} />
    <ChoiceRow x={50} y={620} size={52} lit={() => 0} />
    <Countdown scene={scene} seconds={5} x={1580} y={500} tick={TICK} />
  </>
);

// =====================================================================
// solution 1: the table
// =====================================================================
const ROWS = [
  { terms: T`\dfrac12`, total: T`\dfrac12`, gap: T`\dfrac32` },
  { terms: T`\dfrac12+\dfrac56`, total: T`\dfrac43`, gap: T`\dfrac23` },
  { terms: T`\dfrac12+\dfrac56+\dfrac{11}{24}`, total: T`\dfrac{43}{24}`, gap: T`\dfrac5{24}` },
  { terms: T`\dfrac12+\dfrac56+\dfrac{11}{24}+\dfrac{19}{120}`, total: T`\dfrac{39}{20}`, gap: T`\dfrac1{20}` },
];
const TOTALS = [0.5, 4 / 3, 43 / 24, 39 / 20];

const Sol1Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const starts = [l(0, 0.3), l(1, 0.1), l(2, 0.1), l(3, 0.1)];
  const nx = (v: number) => 300 + 400 * v;
  // number-line dot: step from total to total
  let dv = 0;
  TOTALS.forEach((tv, i) => {
    const prev = i === 0 ? 0 : TOTALS[i - 1];
    dv = f >= starts[i] ? prev + (tv - prev) * ease(f, starts[i] + 6, 14) : dv;
  });
  const h2 = ease(f, l(4, 0.35), 14);
  return (
    <>
      <Txt x={100} y={118} size={44} color={C.muted} start={2}>terms added</Txt>
      <Txt x={1130} y={118} size={44} color={C.muted} start={2}>total</Txt>
      <Txt x={1480} y={118} size={44} color={C.violet} start={l(4, 0.35)}>gap to 2</Txt>
      {ROWS.map((r, i) => (
        <div key={i}>
          <TexA x={100} y={170 + i * 135} tex={r.terms} size={48} start={starts[i]} />
          <TexA x={1130} y={170 + i * 135} tex={T`=\ ${r.total}`} size={48} color={i === 3 ? C.violet : undefined} start={starts[i] + 8} />
        </div>
      ))}
      {/* number line */}
      <div style={{ position: 'absolute', left: nx(0), top: 740, width: nx(3) - nx(0), height: 8, borderRadius: 4, background: C.line }} />
      {[0, 1, 2, 3].map((v) => {
        const isTwo = v === 2;
        const p = isTwo ? ease(f, l(4, 0.3), 12) : 1;
        return (
          <div key={v} style={{ position: 'absolute', left: nx(v) - 3, top: 724, opacity: p }}>
            <div style={{ width: 6, height: 40, background: isTwo ? C.violet : C.muted, borderRadius: 3, transform: isTwo ? `scaleY(${1 + 0.3 * h2})` : undefined }} />
            <div style={{ position: 'absolute', top: 44, left: -40, width: 86, textAlign: 'center', fontSize: 52, fontWeight: 900, color: isTwo ? C.violet : C.muted }}>{v}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: nx(dv) - 22, top: 730 - 22 + 8, width: 44, height: 44, borderRadius: '50%', background: C.green, border: '6px solid #fff', boxShadow: '0 4px 12px rgba(30,40,80,0.25)', opacity: ease(f, starts[0], 8) }} />
    </>
  );
};

// =====================================================================
// solution 1: the gaps
// =====================================================================
const EQ = [
  { show: T`=\ ${col(GREY, '\\dfrac1{1!}')}+${col(C.primary, '\\dfrac1{2!}')}`, faint: true },
  { show: T`=\ ${col(C.primary, '\\dfrac1{2!}')}+${col(C.violet, '\\dfrac1{3!}')}` },
  { show: T`=\ ${col(C.violet, '\\dfrac1{3!}')}+${col(C.amber, '\\dfrac1{4!}')}` },
  { show: T`=\ ${col(C.amber, '\\dfrac1{4!}')}+${col(C.blue, '\\dfrac1{5!}')}` },
];
const Sol1Gaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const gapStart = [l(0, 0.45), l(0, 0.58), l(0, 0.72), l(0, 0.88)];
  const eqStart = [l(1, 0.05), l(1, 0.55), l(2, 0.55), l(3, 0.5)];
  const fade = 1 - ease(f, l(4, 0.05), 20);
  const nx = (v: number) => 800 + 2000 * (v - 1.8);
  return (
    <>
      <Txt x={110} y={118} size={44} color={C.muted} start={-20} o={fade}>after</Txt>
      <Txt x={470} y={118} size={44} color={C.muted} start={-20} o={fade}>total</Txt>
      <Txt x={880} y={118} size={44} color={C.violet} start={-20} o={fade}>gap to 2</Txt>
      {ROWS.map((r, i) => (
        <div key={i}>
          <Txt x={110} y={190 + i * 135} size={48} color={C.muted} start={-20} o={fade}>{i + 1} term{i ? 's' : ''}</Txt>
          <TexA x={470} y={170 + i * 135} tex={r.total} size={48} start={-20} o={fade} />
          <TexA x={880} y={170 + i * 135} tex={r.gap} size={48} color={C.violet} start={gapStart[i]} o={fade} />
          <TexA x={1130} y={170 + i * 135} tex={EQ[i].show} size={48} start={eqStart[i]} o={(EQ[i].faint ? 0.45 : 1) * fade} />
        </div>
      ))}
      <Txt x={960} y={170} w={1500} align="center" size={64} color={C.violet} weight={900} start={l(4, 0.1)}>the gaps race to 0</Txt>
      <Txt x={nx(1.8) - 260} y={440} size={48} color={C.muted} start={l(4, 0.1)}>zoom in:</Txt>
      <div style={{ position: 'absolute', left: nx(1.8), top: 476, width: nx(2.1) - nx(1.8), height: 8, borderRadius: 4, background: C.line, opacity: ease(f, l(4, 0.1), 12) }} />
      <div style={{ position: 'absolute', left: nx(2) - 3, top: 452, opacity: ease(f, l(4, 0.1), 12) }}>
        <div style={{ width: 6, height: 56, background: C.violet, borderRadius: 3 }} />
        <div style={{ position: 'absolute', top: 60, left: -40, width: 86, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.violet }}>2</div>
      </div>
      <div style={{ position: 'absolute', left: nx(39 / 20) - 22, top: 458, width: 44, height: 44, borderRadius: '50%', background: C.green, border: '6px solid #fff', boxShadow: '0 4px 12px rgba(30,40,80,0.25)', opacity: ease(f, l(4, 0.1), 12) }} />
      <Abs x={nx(39 / 20) - 170} y={330} w={340} align="center" start={l(4, 0.15)}>
        <Tex tex={T`\dfrac{39}{20}`} size={56} />
      </Abs>
      <Curve x1={nx(39 / 20) + 30} y1={466} x2={nx(2) - 14} y2={466} bulge={0} start={l(4, 0.3)} color={C.violet} w={6} />
    </>
  );
};

// =====================================================================
// solution 1: squeeze
// =====================================================================
const Sol1Squeeze: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const zoom = l(4, 0.0);
  const early = f < zoom - 6 ? 1 : 1 - ease(f, zoom - 6, 10);
  const nx = (v: number) => 200 + 600 * (v - 1);
  const dots = [
    { v: 1.5, tex: T`\dfrac32`, at: 0.1 },
    { v: 5 / 3, tex: T`\dfrac53`, at: 0.25 },
    { v: 2.5, tex: T`\dfrac52`, at: 0.55 },
    { v: 3, tex: T`3`, at: 0.7 },
  ];
  const win = ease(f, zoom + 20, 20);
  const reveal = ease(f, l(6, 0.02), 10);
  const bars = [400, 200, 100, 50, 25];
  return (
    <>
      <div style={{ opacity: early }}>
        <div style={{ opacity: 1 - ease(f, l(2, 0.0), 10) }}>
          <Card x={60} y={125} w={800} start={l(0, 0.05)} style={{ padding: '14px 36px' }}>
            <div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>after the third term</div>
            <Tex tex={T`\dfrac{19}{11} < 2`} size={64} />
            <div style={{ fontSize: 40, fontWeight: 800, color: C.green }}>tops: less than double</div>
          </Card>
          <Card x={900} y={125} w={960} start={l(1, 0.05)} style={{ padding: '14px 36px' }}>
            <div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>bottoms</div>
            <Tex tex={T`4!\xrightarrow{\times 5}5!\xrightarrow{\times 6}6!\xrightarrow{\times 7}\cdots`} size={56} />
            <div style={{ fontSize: 40, fontWeight: 800, color: C.red }}>each time: times 5 or more</div>
          </Card>
          <Card x={140} y={470} w={1640} start={l(1, 0.7)} ring={C.violet} style={{ padding: '14px 36px', textAlign: 'center' }}>
            <Tex tex={T`\text{next term} < \dfrac12\ \text{this term}`} size={66} />
          </Card>
        </div>
        <Card x={140} y={140} w={900} start={l(2, 0.05)} style={{ padding: '14px 36px' }}>
          <Tex tex={T`\text{5th term: }\dfrac{29}{720} < \dfrac1{20}`} size={60} />
        </Card>
        <div style={{ position: 'absolute', left: 140, top: 400, display: 'flex', gap: 6, alignItems: 'center' }}>
          {bars.map((b, i) => {
            const p = ease(f, l(2, 0.45 + i * 0.07), 10);
            return <div key={i} style={{ width: b * p * 0.8, height: 56, background: i === 0 ? C.amber : soft(C.amber, 'aa'), borderRadius: 8 }} />;
          })}
        </div>
        <Abs x={140} y={480} w={900} start={l(2, 0.85)}>
          <div style={{ width: 640, height: 10, borderRadius: 5, background: C.violet }} />
          <div style={{ fontSize: 44, fontWeight: 800, color: C.violet, marginTop: 4 }}>less than double the first bar</div>
        </Abs>
        <Card x={140} y={600} w={1100} start={l(3, 0.15)} ring={C.green} style={{ padding: '10px 36px' }}>
          <Tex tex={T`\text{rest} < 2\cdot\dfrac1{20} = \dfrac1{10}`} size={60} />
        </Card>
      </div>
      {/* zoomed number line */}
      {f >= zoom - 6 && (
        <div style={{ position: 'absolute', inset: 0, opacity: ease(f, zoom - 6, 12) }}>
          <div style={{ position: 'absolute', left: nx(1), top: 470, width: nx(3.1) - nx(1), height: 8, borderRadius: 4, background: C.line }} />
          <div style={{ position: 'absolute', left: nx(39 / 20), top: 400, width: nx(41 / 20) - nx(39 / 20), height: 150, background: C.violetSoft, border: `4px solid ${C.violet}`, borderRadius: 8, opacity: win }} />
          <Abs x={nx(2)} y={300} w={700} align="center" start={zoom + 24}>
            <Tex tex={T`\dfrac{39}{20}\ \text{to}\ \dfrac{41}{20}`} size={56} color={C.violet} />
          </Abs>
          {dots.map((d, i) => (
            <div key={i}>
              <div style={{ position: 'absolute', left: nx(d.v) - 20, top: 454, width: 40, height: 40, borderRadius: '50%', background: C.muted, opacity: ease(f, zoom + 10 + d.at * 80, 10) }} />
              <Abs x={nx(d.v)} y={510} w={200} align="center" start={zoom + 14 + d.at * 80}>
                <Tex tex={d.tex} size={56} />
              </Abs>
            </div>
          ))}
          <div style={{ position: 'absolute', left: nx(2) - 20, top: 454, width: 40, height: 40, borderRadius: '50%', background: reveal > 0.5 ? C.green : GREY, opacity: ease(f, zoom + 40, 10), transform: `scale(${1 + 0.6 * reveal})` }} />
          <Abs x={nx(2) - 120} y={720} w={240} align="center" start={l(5, 0.1)} style={{ fontSize: 48, fontWeight: 800, color: C.violet }}>only one fits</Abs>
          <Abs x={nx(2)} y={565} w={120} align="center" start={l(6, 0.02)} style={{ fontSize: 60, fontWeight: 900, color: C.green }}>2</Abs>
          <Badge x={1500} y={700} start={l(6, 0.05)} d={220}>
            <span style={{ fontSize: 66 }}>C&nbsp;&nbsp;2</span>
          </Badge>
          <Chime start={l(6, 0.9)} />
        </div>
      )}
    </>
  );
};

// =====================================================================
// solution 2: split
// =====================================================================
const Sol2Split: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const stay = (s: string) => col(C.muted, s);
  return (
    <>
      <Txt x={60} y={120} size={44} color={C.muted} start={l(0, 0.3)}>split each term in two</Txt>
      <TexA x={60} y={190} tex={T`k^2+k-1=k(k+1)-1`} size={52} start={l(1, 0.1)} />
      <TexA x={60} y={310} tex={T`\dfrac{k(k+1)}{(k+1)!}-\dfrac{1}{(k+1)!}`} size={52} start={l(2, 0.1)} />
      <TexA x={60} y={500} tex={T`(k+1)! = (k+1)\cdot k\cdot(k-1)!`} size={50} start={l(3, 0.1)} />
      <Abs x={60} y={610} start={l(3, 0.5)}>
        <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>e.g. </span>
        <Tex tex={T`4! = 4\cdot3\cdot2!`} size={48} color={C.muted} />
      </Abs>
      <TexA x={990} y={120} tex={T`\dfrac{\cancel{(k+1)}\,\cancel{k}}{\cancel{(k+1)}\,\cancel{k}\,(k-1)!}=\dfrac{1}{(k-1)!}`} size={52} start={l(4, 0.1)} />
      <Abs x={990} y={290} start={l(5, 0.2)}>
        <div style={{ border: `6px solid ${C.green}`, borderRadius: 24, padding: '6px 28px', background: C.card }}>
          <Tex tex={T`\dfrac{1}{(k-1)!}-\dfrac{1}{(k+1)!}`} size={56} />
        </div>
      </Abs>
      <TexA x={990} y={470} tex={T`k=2:\ \dfrac1{1!}-\dfrac1{3!}=1-\dfrac16=\dfrac56`} size={48} start={l(6, 0.25)} />
      <Tick x={1800} y={500} start={l(6, 0.8)} />
      <Abs x={990} y={610} start={l(7, 0.1)}>
        <span style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: 52, fontWeight: 900 }}>
          <Tex tex={T`0!=1`} size={52} />
        </span>
      </Abs>
      <TexA x={990} y={690} tex={T`k=1:\ \dfrac1{0!}-\dfrac1{2!}=1-\dfrac12=\dfrac12`} size={48} start={l(7, 0.45)} />
      <Tick x={1800} y={720} start={l(7, 0.9)} />
      <div style={{ display: 'none' }}>{stay('')}</div>
    </>
  );
};

// =====================================================================
// row stack (solution 2, variant, thumb)
// =====================================================================
type Pc = { row: number; col: number; sign: '+' | '-'; start: number; strike?: number; fade?: number };
const pieceTex = (sign: '+' | '-', n: number) => (sign === '+' ? col(PLUS, T`+\dfrac{1}{${n}!}`) : col(MINUS, T`-\dfrac{1}{${n}!}`));

/** Diagonal strike across a whole piece (bottom-left to top-right), drawn over `p` in 0..1. */
const Strike: React.FC<{ p: number; color?: string }> = ({ p, color = C.ink }) => (
  <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', left: -8, top: -4, width: 'calc(100% + 16px)', height: 'calc(100% + 8px)', overflow: 'visible', pointerEvents: 'none' }}>
    <line x1={0} y1={100} x2={100} y2={0} pathLength={1} stroke={color} strokeWidth={8} strokeLinecap="round" vectorEffect="non-scaling-stroke" strokeDasharray={1} strokeDashoffset={1 - p} />
  </svg>
);

const Stack: React.FC<{ pieces: Pc[]; cx: (j: number) => number; cy: (r: number) => number; size: number; o?: number }> = ({ pieces, cx, cy, size, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {pieces.map((p, i) => {
        const a = ease(f, p.start, 12);
        if (a <= 0) return null;
        const s = p.strike === undefined ? 0 : ease(f, p.strike, 10);
        // the struck piece stays fully visible until the strike has landed, then dims
        const dimAfter = p.strike === undefined ? 0 : ease(f, p.strike + 14, 12);
        const fd = p.fade === undefined ? 0 : ease(f, p.fade, 20);
        return (
          <div key={i} style={{ position: 'absolute', left: cx(p.col), top: cy(p.row), transform: `translate(-50%,-50%) scale(${0.85 + 0.15 * a})`, opacity: a * o * (1 - fd), whiteSpace: 'nowrap' }}>
            <div style={{ opacity: 1 - 0.6 * dimAfter }}>
              <Tex tex={pieceTex(p.sign, p.col)} size={size} />
            </div>
            {s > 0 && <Strike p={s} />}
          </div>
        );
      })}
    </>
  );
};

const Box: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; color?: string }> = ({ x, y, w = 190, h = 110, start, color = C.green }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, border: `7px solid ${color}`, borderRadius: 22, background: soft(color, '18'), opacity: p, transform: `scale(${0.9 + 0.1 * p})` }} />;
};

const SX = (j: number) => 330 + 215 * j;
const SY = (r: number) => 250 + 100 * (r - 1);

const Sol2Cancel: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const rowStart = (r: number) => 4 + (r - 1) * 5;
  const pieces: Pc[] = [];
  for (let k = 1; k <= 5; k++) {
    const plus: Pc = { row: k, col: k - 1, sign: '+', start: rowStart(k) };
    const minus: Pc = { row: k, col: k + 1, sign: '-', start: rowStart(k) + 3 };
    if (k === 3) plus.strike = l(0, 0.55);
    if (k === 1) minus.strike = l(0, 0.55);
    if (k === 4) plus.strike = l(1, 0.5);
    if (k === 2) minus.strike = l(1, 0.5);
    if (k === 5) plus.strike = l(1, 0.8);
    if (k === 3 && true) minus.strike = l(1, 0.8);
    if (k >= 4) minus.fade = l(3, 0.2 + (k - 4) * 0.2);
    pieces.push(plus, minus);
  }
  const dim = 1 - ease(f, l(5, 0.0), 12);
  const pos = (p: Pc) => ({ x: SX(p.col), y: SY(p.row) });
  const a1 = { x: SX(2) + 70, y1: SY(1) + 50, y2: SY(3) - 50 };
  return (
    <>
      {range(7).map((j) => (
        <Txt key={j} x={SX(j) - 60} y={128} w={120} align="center" size={48} color={C.muted} weight={800} start={0} o={dim}>{j}!</Txt>
      ))}
      {range(5).map((i) => (
        <Txt key={i} x={50} y={SY(i + 1) - 30} size={48} color={C.muted} start={rowStart(i + 1)} style={{ opacity: dim }}>k={i + 1}</Txt>
      ))}
      <Txt x={SX(3) - 30} y={SY(5) + 70} size={56} color={C.muted} start={rowStart(5)} o={dim}>⋮</Txt>
      <Stack pieces={pieces} cx={SX} cy={SY} size={48} o={dim} />
      <div style={{ opacity: dim }}>
        <Curve x1={a1.x} y1={a1.y1} x2={a1.x} y2={a1.y2} bulge={80} start={l(0, 0.45)} color={C.violet} />
        {[3, 4].map((j, i) => (
          <Curve key={j} x1={SX(j) + 70} y1={SY(j - 1) + 50} x2={SX(j) + 70} y2={SY(j + 1) - 50} bulge={80} start={l(1, 0.15 + i * 0.3)} color={C.violet} />
        ))}
        <Abs x={1560} y={220} w={400} align="center" start={l(1, 0.4)} style={{ fontSize: 56, fontWeight: 900, color: C.violet }}>two apart</Abs>
        <Abs x={1560} y={300} w={400} align="center" start={l(1, 0.7)} style={{ fontSize: 48, fontWeight: 900, color: C.red }}>not next door</Abs>
      </div>
      <Box x={SX(0)} y={SY(1)} start={l(2, 0.5)} w={170} />
      <Box x={SX(1)} y={SY(2)} start={l(2, 0.75)} w={170} />
      <Abs x={1500} y={SY(4) + 20} w={400} align="center" start={l(3, 0.6)} o={dim} style={{ fontSize: 60, fontWeight: 900, color: C.muted }}>→ 0</Abs>
      <TexA x={110} y={690} tex={T`${col(C.green, '1')}+${col(C.green, '1')}=2`} size={80} start={l(4, 0.0)} o={dim} />
      <div style={{ opacity: dim }}>
        <Badge x={680} y={740} start={l(4, 0.05)} d={200}>
          <span style={{ fontSize: 66 }}>C&nbsp;&nbsp;2</span>
        </Badge>
      </div>
      <Chime start={l(4, 0.9)} />

      {/* L5: match with solution 1 */}
      <Card x={260} y={150} w={1400} start={l(5, 0.1)} ring={C.violet} style={{ padding: '24px 36px', textAlign: 'center' }}>
        <div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>after 4 terms</div>
        <div><Tex tex={T`\text{left over: }\ {-}\dfrac1{4!}\ {-}\dfrac1{5!}`} size={54} color={C.red} /></div>
        <div><Tex tex={T`\text{gap in Solution 1: }\ \dfrac1{4!}+\dfrac1{5!}`} size={54} color={C.violet} /></div>
      </Card>
      <Card x={260} y={600} w={1400} start={l(6, 0.2)} ring={C.green} style={{ padding: '22px 36px', textAlign: 'center' }}>
        <div style={{ fontSize: 56, fontWeight: 900 }}>
          Factorials on the bottom? <span style={{ color: C.green }}>Split the top.</span>
        </div>
      </Card>
      <div style={{ display: 'none' }}>{JSON.stringify(pos({ row: 1, col: 1, sign: '+', start: 0 }))}</div>
    </>
  );
};

// =====================================================================
// traps
// =====================================================================
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const o = (i: number, t: number) => ({ opacity: ease(f, l(i, t), 12) });
  const nx = (v: number) => 200 + 800 * (v - 1.4);
  const dotAt = (v: number, c: string, s: number, y = 690) => (
    <div style={{ position: 'absolute', left: nx(v) - 20, top: y - 20, width: 40, height: 40, borderRadius: '50%', background: c, opacity: ease(f, s, 10), transform: `scale(${0.7 + 0.3 * ease(f, s, 10)})` }} />
  );
  return (
    <>
      <Card x={50} y={120} w={1080} h={400} start={l(0, 0.05)} ring={C.red} style={{ padding: '14px 28px 14px 128px' }}>
        <div style={{ position: 'absolute', left: 28, top: 28, width: 76, height: 76, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>D</div>
        <Tex tex={T`1+1+\dfrac12=\dfrac52`} size={56} />
        <div style={{ ...o(0, 0.55), marginTop: 2, whiteSpace: 'nowrap' }}>
          <Tex tex={T`\dfrac1{0!}+\dfrac1{1!}+`} size={52} />
          <span style={{ position: 'relative', display: 'inline-block' }}>
            <Tex tex={T`\dfrac1{2!}`} size={52} color={ease(f, l(1, 0.35) + 14, 10) > 0.5 ? C.muted : undefined} />
            {ease(f, l(1, 0.35), 10) > 0 && <Strike p={ease(f, l(1, 0.35), 10)} color={C.red} />}
          </span>
        </div>
        <div style={{ ...o(1, 0.5), fontSize: 42, fontWeight: 800, color: C.red, marginTop: 4 }}>the third is cancelled by row 1</div>
      </Card>
      <Card x={1170} y={120} w={700} h={150} start={l(2, 0.05)} ring={C.red} style={{ padding: '10px 24px 10px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ width: 62, height: 62, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>A</div>
          <div style={{ width: 62, height: 62, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>B</div>
          <div style={{ fontSize: 44, fontWeight: 900, color: C.red }}>too small</div>
        </div>
        <div style={{ ...o(3, 0.3), fontSize: 40, fontWeight: 800, color: C.muted, marginTop: 2 }}>all terms positive: it only grows</div>
      </Card>
      <Card x={1170} y={300} w={700} h={150} start={l(4, 0.05)} ring={C.red} style={{ padding: '10px 24px 10px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ width: 62, height: 62, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>E</div>
          <div style={{ fontSize: 44, fontWeight: 900, color: C.red }}>too big</div>
        </div>
        <div style={{ ...o(4, 0.4), fontSize: 40, fontWeight: 800, color: C.muted, marginTop: 2 }}>above our squeeze ceiling</div>
      </Card>
      {/* shared number line */}
      <Card x={50} y={545} w={1820} h={290} start={l(2, 0.1)} style={{ padding: 0 }}>
        <div />
      </Card>
      {f >= l(2, 0.1) && (
        <>
          <div style={{ position: 'absolute', left: nx(1.4), top: 686, width: nx(3.2) - nx(1.4), height: 8, borderRadius: 4, background: C.line }} />
          {dotAt(1.5, C.red, l(2, 0.3))}
          <Abs x={nx(1.5) - 80} y={715} w={160} align="center" start={l(2, 0.3)}><Tex tex={T`\dfrac32`} size={52} /></Abs>
          {dotAt(5 / 3, C.red, l(2, 0.55))}
          <Abs x={nx(5 / 3) + 10} y={715} w={160} align="center" start={l(2, 0.55)}><Tex tex={T`\dfrac53`} size={52} /></Abs>
          {dotAt(43 / 24, C.green, l(3, 0.15))}
          <Abs x={nx(43 / 24) - 450} y={540} w={440} align="left" start={l(3, 0.15)} style={{ textAlign: 'right' }}>
            <span style={{ fontSize: 40, fontWeight: 800, color: C.green }}>after 3 terms </span>
            <Tex tex={T`\dfrac{43}{24}`} size={48} color={C.green} />
          </Abs>
          {/* ceiling wall + E */}
          <div style={{ position: 'absolute', left: nx(41 / 20) - 5, top: 625, width: 10, height: 75, background: C.violet, borderRadius: 5, opacity: ease(f, l(4, 0.1), 12) }} />
          <Abs x={nx(41 / 20) + 10} y={715} w={260} align="center" start={l(4, 0.1)}><Tex tex={T`\dfrac{41}{20}`} size={52} color={C.violet} /></Abs>
          {dotAt(3, C.red, l(4, 0.45))}
          <Abs x={nx(3) - 80} y={715} w={160} align="center" start={l(4, 0.45)}><Tex tex={T`3`} size={56} /></Abs>
        </>
      )}
    </>
  );
};

// =====================================================================
// variant
// =====================================================================
const VGEN = (stage: number) =>
  stage === 0
    ? T`\dfrac{k(k+1)(k+2)-1}{${col(C.violet, '(k+2)!')}}`
    : stage === 1
      ? T`\dfrac{${col(C.violet, 'k(k+1)(k+2)-1')}}{(k+2)!}`
      : T`\dfrac{k(k+1)(k+2)-1}{(k+2)!}`;

const VCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; s0?: number; s1?: number; s2?: number }> = ({ x, y, w, size, start, s0 = 1e9, s1 = 1e9, s2 = 1e9 }) => {
  const f = useCurrentFrame();
  const stage = f >= s1 ? 1 : f >= s0 ? 0 : 2;
  const hl = (on: number, c: string, node: React.ReactNode) => <Hl on={on} color={c}>{node}</Hl>;
  return (
    <Card x={x} y={y} w={w} start={start} ring={C.violet} style={{ padding: '22px 40px' }}>
      <div style={{ whiteSpace: 'nowrap' }}>
        <Tex tex={T`\displaystyle\sum_{k=1}^{\infty}`} size={size} /> <Tex tex={VGEN(stage === 2 ? 2 : stage)} size={size} />
      </div>
      <div style={{ whiteSpace: 'nowrap', marginTop: 6 }}>
        <Tex tex={T`=`} size={size} />{' '}
        {hl(s2, C.amber, <Tex tex={T`\dfrac{5}{3!}`} size={size} />)}
        <Tex tex={T`+`} size={size} />
        {hl(s2 + 20, C.amber, <Tex tex={T`\dfrac{23}{4!}`} size={size} />)}
        <Tex tex={T`+`} size={size} />
        {hl(s2 + 40, C.amber, <Tex tex={T`\dfrac{59}{5!}`} size={size} />)}
        <Tex tex={T`+\cdots`} size={size} />
      </div>
    </Card>
  );
};

const VariantScene: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return <VCard x={150} y={220} w={1620} size={72} start={l(0, 0.05)} s0={l(0, 0.5)} s1={l(1, 0.5)} s2={l(2, 0.3)} />;
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={50} y={150} w={1230} size={52} start={0} />
    <Countdown scene={scene} seconds={5} x={1580} y={500} tick={TICK} />
  </>
);

const VX = SX;
const VY = (r: number) => 380 + 90 * (r - 1);
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const rs = (r: number) => l(1, 0.05 + 0.1 * r);
  const pieces: Pc[] = [];
  for (let k = 1; k <= 4; k++) {
    pieces.push({ row: k, col: k - 1, sign: '+', start: rs(k) }, { row: k, col: k + 2, sign: '-', start: rs(k) + 3, strike: k === 1 ? l(1, 0.8) : undefined });
  }
  pieces[6].strike = l(1, 0.8); // row 4 plus (col 3) cancels row 1 minus
  pieces[1].strike = l(1, 0.8);
  return (
    <>
      <TexA x={960} y={105} w={1500} align="center" tex={T`\dfrac{1}{(k-1)!}-\dfrac{1}{(k+2)!}`} size={60} start={l(0, 0.15)} />
      {range(7).map((j) => (
        <Txt key={j} x={VX(j) - 60} y={270} w={120} align="center" size={48} color={C.muted} start={l(1, 0.0)}>{j}!</Txt>
      ))}
      <Stack pieces={pieces} cx={VX} cy={VY} size={48} />
      <Curve x1={VX(3) + 70} y1={VY(1) + 50} x2={VX(3) + 70} y2={VY(4) - 50} bulge={90} start={l(1, 0.7)} color={C.violet} />
      <Abs x={1560} y={VY(1) - 30} w={400} align="center" start={l(1, 0.8)} style={{ fontSize: 52, fontWeight: 900, color: C.violet }}>three apart</Abs>
      <Box x={VX(0)} y={VY(1)} start={l(2, 0.35)} w={170} />
      <Box x={VX(1)} y={VY(2)} start={l(2, 0.55)} w={170} />
      <Box x={VX(2)} y={VY(3)} start={l(2, 0.75)} w={170} />
      <TexA x={110} y={675} tex={T`${col(C.green, '1')}+${col(C.green, '1')}+${col(C.green, '\\dfrac12')}`} size={60} start={l(3, 0.1)} />
      <Badge x={780} y={740} start={l(4, 0.05)} d={190}>
        <Tex tex={T`\dfrac52`} size={56} color="#fff" />
      </Badge>
      <Chime start={l(4, 0.9)} />
      <Abs x={930} y={735} start={l(5, 0.3)}>
        <span style={{ display: 'inline-block', background: C.card, border: `5px solid ${C.green}`, borderRadius: 24, padding: '8px 28px', fontSize: 48, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
          Choice D before: <span style={{ color: C.red }}>trap</span>. Here: <span style={{ color: C.green }}>right!</span>
        </span>
      </Abs>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// =====================================================================
// recap
// =====================================================================
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={260} y={130} w={1400} start={l(0, 0.1)} ring={C.violet} style={{ textAlign: 'center', padding: '14px 36px' }}>
        <div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>split → telescope</div>
        <Tex tex={T`\dfrac{1}{(k-1)!}-\dfrac{1}{(k+1)!}`} size={68} />
      </Card>
      <Card x={160} y={520} w={1600} start={l(1, 0.1)} ring={C.green} style={{ padding: '18px 36px' }}>
        <div style={{ fontSize: 52, fontWeight: 900, textAlign: 'center' }}>
          cancel <span style={{ color: C.violet }}>n apart</span> → <span style={{ color: C.green }}>n leftovers</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: 8, fontSize: 50, fontWeight: 800 }}>
          <span><Tex tex={T`\dfrac{1}{(k-1)!}-\dfrac{1}{(k+1)!}`} size={50} /> → <span style={{ color: C.green }}>2</span></span>
          <span><Tex tex={T`\dfrac{1}{(k-1)!}-\dfrac{1}{(k+2)!}`} size={50} /> → <span style={{ color: C.green }}>3</span></span>
        </div>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

// =====================================================================
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-table': Sol1Table,
  'sol1-gaps': Sol1Gaps,
  'sol1-squeeze': Sol1Squeeze,
  'sol2-split': Sol2Split,
  'sol2-cancel': Sol2Cancel,
  traps: Traps,
  variant: VariantScene,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Where Does It Land?", the series on top, three rows of the cancel stack with one "two apart" arrow. No answer.
export const Thumb: React.FC = () => {
  const tx = (j: number) => 70 + 135 * j;
  const ty = (r: number) => 260 + 130 * (r - 1);
  const pcs: Pc[] = [];
  for (let k = 1; k <= 3; k++) pcs.push({ row: k, col: k - 1, sign: '+', start: -50 }, { row: k, col: k + 1, sign: '-', start: -50 });
  const ax = tx(2);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Where', 'Does It', <span style={{ color: C.red }}>Land?</span>]}>
      <div style={{ position: 'relative', width: 680, height: 640 }}>
        <div style={{ position: 'absolute', left: 0, top: 10, width: 680, textAlign: 'center' }}>
          <Tex tex={T`\dfrac{1}{2!}+\dfrac{5}{3!}+\dfrac{11}{4!}+\cdots`} size={62} />
        </div>
        <Stack pieces={pcs} cx={tx} cy={ty} size={54} />
        <svg width={680} height={640} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={ax} y1={ty(1) + 80} x2={ax} y2={ty(3) - 104} stroke={C.violet} strokeWidth={14} strokeLinecap="round" />
          <polygon points={`${ax - 28},${ty(3) - 106} ${ax + 28},${ty(3) - 106} ${ax},${ty(3) - 72}`} fill={C.violet} />
        </svg>
        <div style={{ position: 'absolute', left: tx(3) - 50, top: ty(1) - 30, fontSize: 54, fontWeight: 900, color: C.violet, whiteSpace: 'nowrap' }}>two apart</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
