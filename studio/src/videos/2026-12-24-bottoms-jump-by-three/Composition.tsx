import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type Scene, type SceneComponent, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-bottoms-jump-by-three';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const NEVER = 1e9;
const INK = C.ink, VIO = C.violet, RED = C.red, OK = C.green, GRN = C.primary, BLU = C.blue, AMB = C.amber, TEAL = '#0891b2';
const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const cl = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / (b - a)));

// ---------------------------------------------------------------- small HTML helpers
const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = INK, size = 50, w, center, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: 800, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 52, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateX(-50%) scale(${Math.min(1.1, pop(f, start))})`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '4px 30px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, color = C.line, size = 52, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 26, padding: '12px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>;
};

const Row: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end, size = 60, color }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 80 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 200, top: y - 100, width: 400, height: 200, borderRadius: 56, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', whiteSpace: 'nowrap' }}>
      {value}
    </div>
  );
};

const Mark: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end, size = 40 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <g transform={`translate(${x} ${y}) scale(${Math.min(1.15, pop(f, start))})`}>
        <circle r={size} fill={RED} />
        <path d={`M${-size * 0.38} ${-size * 0.38} L${size * 0.38} ${size * 0.38} M${size * 0.38} ${-size * 0.38} L${-size * 0.38} ${size * 0.38}`} fill="none" stroke="#fff" strokeWidth={size * 0.2} strokeLinecap="round" />
      </g>
    </svg>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = 40;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <g transform={`translate(${x} ${y}) scale(${Math.min(1.15, pop(f, start))})`}>
        <circle r={s} fill={OK} />
        <path d={`M${-s * 0.45} 0 L${-s * 0.1} ${s * 0.38} L${s * 0.5} ${-s * 0.35}`} fill="none" stroke="#fff" strokeWidth={s * 0.2} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------- the sum, term by term
type Terms = string[];
const TERMS: Terms = ['1\\times4', '4\\times7', '7\\times10', '', '28\\times31'];
const TERMS_V: Terms = ['1\\times5', '5\\times9', '9\\times13', '', '21\\times25'];
/** glow(i) in 0..1 outlines term i; '' = the dots. */
const Sum: React.FC<{ x: number; y: number; size?: number; terms?: Terms; glow?: (f: number, i: number) => number; op?: number; q?: boolean; tail?: boolean; pre?: boolean }> = ({ x, y, size = 56, terms = TERMS, glow, op = 1, q, tail = q, pre }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap', opacity: op }}>
      {q && <span style={{ fontSize: size * 0.85, fontWeight: 800, marginRight: 10 }}>What is</span>}
      {pre && <Tex tex="+" size={size} />}
      {terms.map((t, i) => {
        const g = glow ? glow(f, i) : 0;
        return (
          <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <span style={{ padding: '2px 10px', borderRadius: 16, border: `5px solid ${g > 0.05 ? VIO : 'transparent'}`, background: g > 0.05 ? C.violetSoft : 'transparent', transform: `scale(${1 + 0.06 * g})` }}>
              <Tex tex={t === '' ? '\\cdots' : `\\dfrac{1}{${t}}`} size={size} />
            </span>
            {i < terms.length - 1 && <Tex tex="+" size={size} />}
          </span>
        );
      })}
      {tail && <span style={{ fontSize: size * 0.85, fontWeight: 800, marginLeft: 6 }}>?</span>}
    </div>
  );
};
const pulse = (a: number, b: number) => (f: number) => (f >= a && f < b ? Math.sin(cl(f, a, b) * Math.PI) ** 0.5 : 0);

const CHOICES = ['1/31', '10/31', '1/3', '30/31', '31/30'];
const Choices: React.FC<{ x: number; y: number; w?: number; size?: number; show: (i: number) => number; hi?: (f: number, i: number) => number; green?: number; greenT?: number }> = ({ x, y, w = 330, size = 54, show, hi, green, greenT = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((c, i) => {
        const o = 0.4 + 0.6 * ease(f, show(i), 10);
        const h = hi ? hi(f, i) : 0;
        const g = green === i && f >= greenT;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (w + 18), top: y, width: w, height: 90, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, opacity: o, background: g ? OK : '#fff', color: g ? '#fff' : INK, borderRadius: 22, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `4px solid ${g ? OK : h > 0.05 ? VIO : C.line}`, transform: `scale(${1 + 0.08 * h})` }}>
            <span style={{ color: g ? '#fff' : C.muted, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size }}>{c}</span>
          </div>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- number line, 0 at x = 160, 1 at x = 1760
const X = (v: number) => 160 + 1600 * v;
const LY = 430;
const BY = LY + 195; // the trip bar
const EY = LY + 250; // equations under it // the line's y
const Axis: React.FC<{ start: number; end?: number; y?: number }> = ({ start, end, y = LY }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const p = ease(f, start, 18);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <line x1={X(0)} y1={y} x2={X(0) + 1600 * p} y2={y} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      {[0, 1].map((v) => <line key={v} x1={X(v)} y1={y - 22} x2={X(v)} y2={y + 22} stroke={INK} strokeWidth={8} strokeLinecap="round" />)}
    </svg>
  );
};
/** Labelled tick under the line: row 0 or 1 (a second, lower row for crowded marks). */
const Mk: React.FC<{ x: number; text: string; start: number; end?: number; row?: number; color?: string; y?: number; size?: number; dx?: number; leader?: boolean }> = ({ x, text, start, end, row = 0, color = INK, y = LY, size = 50, dx = 0, leader = row > 0 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const ty = y + 38 + row * 72;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
        <line x1={x} y1={y - 16} x2={x} y2={y + 16 + (leader ? row * 60 : 0)} stroke={color} strokeWidth={6} strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: x - 90 + dx, top: ty, width: 180, textAlign: 'center', fontSize: size, fontWeight: 900, color, opacity: o, whiteSpace: 'nowrap' }}>{text}</div>
    </>
  );
};
/** An arc over the line from x1 to x2 (any direction), drawn from x1. */
const Arc: React.FC<{ x1: number; x2: number; start: number; end?: number; dur?: number; color?: string; h?: number; y?: number; w?: number }> = ({ x1, x2, start, end, dur = 24, color = BLU, h, y = LY, w = 8 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const span = Math.abs(x2 - x1);
  const hh = h ?? Math.min(170, Math.max(14, span * 0.2));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <path d={`M${x1} ${y - 4} Q${(x1 + x2) / 2} ${y - 4 - 2 * hh} ${x2} ${y - 4}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, dur)} />
    </svg>
  );
};
/** Horizontal bar between two x values; `parts` cuts it in equal parts, the first one green. */
const Bar: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; parts?: number; cut?: number; color?: string; h?: number }> = ({ x1, x2, y, start, end, parts = 1, cut = NEVER, color = TEAL, h = 38 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const grow = ease(f, start, 22);
  const w = (x2 - x1) * grow;
  const c = ease(f, cut, 12);
  const pw = (x2 - x1) / parts;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <rect x={x2 - w} y={y} width={w} height={h} rx={10} fill={color} />
      {c > 0 && <rect x={x1} y={y} width={pw} height={h} rx={10} fill={GRN} opacity={c} />}
      {c > 0 && [...Array(parts - 1)].map((_, i) => <line key={i} x1={x1 + pw * (i + 1)} y1={y - 6} x2={x1 + pw * (i + 1)} y2={y + h + 6} stroke="#fff" strokeWidth={8 * c} strokeLinecap="round" />)}
    </svg>
  );
};

/** Jumps 1 -> 1/d1 -> 1/d2 ... with the given start frames. */
const Jumps: React.FC<{ ds: number[]; starts: number[]; end?: number; dur?: number }> = ({ ds, starts, end, dur = 22 }) => (
  <>
    {ds.slice(0, -1).map((d, i) => <Arc key={i} x1={X(1 / d)} x2={X(1 / ds[i + 1])} start={starts[i]} end={end} dur={dur} />)}
  </>
);

// ============================================================ intro
const STAIR = [1, 4, 7, 10];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (t: number) => L(scene, 0, t);
  return (
    <>
      <Sum x={190} y={150} size={60} />
      {STAIR.map((b, i) => (
        <div key={b} style={{ position: 'absolute', left: 330 + i * 330, top: 700 - i * 110, width: 150, height: 130 + i * 110, borderRadius: '22px 22px 0 0', background: i === 0 ? BLU : i === 1 ? '#5f9bf8' : i === 2 ? '#86b3fa' : '#a9c8fc', color: '#fff', fontSize: 84, fontWeight: 900, display: 'flex', justifyContent: 'center', paddingTop: 18, boxSizing: 'border-box', opacity: ease(f, l(0.2 + 0.14 * i), 10), transform: `translateY(${(1 - ease(f, l(0.2 + 0.14 * i), 12)) * 30}px)`, boxShadow: '0 6px 18px rgba(30,40,80,0.12)' }}>{b}</div>
      ))}
      {[0, 1, 2].map((i) => <Pill key={i} x={330 + i * 330 + 240} y={640 - i * 110 - 60} start={l(0.35 + 0.14 * i)} color={VIO} size={56}>+3</Pill>)}
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const glow = (f: number, i: number) => {
    if (i <= 2) return pulse(L(scene, 1, 0.08 + 0.26 * i), L(scene, 1, 0.32 + 0.26 * i))(f);
    if (i === 4) return pulse(L(scene, 2, 0.05), L(scene, 2, 0.5))(f);
    return 0;
  };
  return (
    <>
      <Card x={110} y={160} w={1700} start={-99} size={50}><div style={{ height: 170 }} /></Card>
      <div style={{ position: 'absolute', left: 140, top: 176 }}><Sum x={0} y={0} q glow={glow} size={56} /></div>
      <Choices x={100} y={560} show={(i) => (i < 3 ? L(scene, 3, 0.05 + 0.25 * i) : L(scene, 4, 0.05 + 0.4 * (i - 3)))} hi={(f, i) => (i < 3 ? pulse(L(scene, 3, 0.05 + 0.25 * i), L(scene, 3, 0.3 + 0.25 * i))(f) : pulse(L(scene, 4, 0.05 + 0.4 * (i - 3)), L(scene, 4, 0.4 + 0.4 * (i - 3)))(f))} />
    </>
  );
};

// ============================================================ asked
const A4 = BLU, A7 = AMB;
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nums = [1, 4, 7, 10, 13, 16, 19, 22, 25, 28];
  const o1 = 1 - 0.65 * ease(f, L(scene, 1, 0), 10);
  return (
    <>
      <Sum x={190} y={140} size={56} op={0.5} />
      <div style={{ opacity: o1 }}>
        <Row x={150} y={320} size={72} start={L(scene, 0, 0.05)} tex={T`1\times{\color{#3c83f6}4}`} />
        <Row x={590} y={320} size={72} start={L(scene, 0, 0.1)} tex={T`{\color{#3c83f6}4}\times{\color{#f59f0a}7}`} />
        <Row x={1030} y={320} size={72} start={L(scene, 0, 0.15)} tex={T`{\color{#f59f0a}7}\times10`} />
        <Pill x={470} y={415} start={L(scene, 0, 0.3)} color={A4} size={44}>same 4</Pill>
        <Pill x={910} y={415} start={L(scene, 0, 0.45)} color={A7} size={44}>same 7</Pill>
        {[0, 1, 2].map((i) => <Pill key={i} x={315 + i * 440} y={505} start={L(scene, 0, 0.62 + 0.1 * i)} color={VIO} size={48}>3 apart</Pill>)}
      </div>
      {nums.map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: 150 + i * 170, top: 590, width: 110, height: 110, borderRadius: 55, background: BLU, color: '#fff', fontSize: n > 9 ? 54 : 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L(scene, 1, 0.12 + 0.06 * i), 8), transform: `scale(${Math.min(1.1, pop(f, L(scene, 1, 0.12 + 0.06 * i)))})` }}>{n}</div>
      ))}
      {[...Array(9)].map((_, i) => <Lbl key={i} x={150 + i * 170 + 140} y={620} w={60} center start={L(scene, 1, 0.2 + 0.06 * i)} color={VIO} size={44}>+3</Lbl>)}
      <Pill x={960} y={730} start={L(scene, 1, 0.8)} color={OK} size={58} solid>10 fractions</Pill>
    </>
  );
};

// ============================================================ try
const Try: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={150} w={1230} start={-99} size={50}><div style={{ height: 310 }} /></Card>
    <div style={{ position: 'absolute', left: 110, top: 175 }}><Sum x={0} y={0} q tail={false} size={48} terms={TERMS.slice(0, 3)} /></div>
    <div style={{ position: 'absolute', left: 110, top: 320 }}><Sum x={0} y={0} pre tail size={48} terms={TERMS.slice(3)} /></div>
    <Choices x={80} y={520} w={230} size={44} show={() => -99} />
    <Countdown scene={scene} seconds={5} x={1600} y={470} tick={TICK} />
  </>
);
const TryV: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={150} w={1230} start={-99} size={50}><div style={{ height: 310 }} /></Card>
    <div style={{ position: 'absolute', left: 110, top: 175 }}><Sum x={0} y={0} q tail={false} size={48} terms={TERMS_V.slice(0, 3)} /></div>
    <div style={{ position: 'absolute', left: 110, top: 320 }}><Sum x={0} y={0} pre tail size={48} terms={TERMS_V.slice(3)} /></div>
    <Countdown scene={scene} seconds={5} x={1600} y={470} tick={TICK} />
  </>
);

// ============================================================ sol1
const ZY = 450, Z4 = 1400, Z7 = 520;
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const zEnd = l(4, 0), lineS = l(5, 0);
  const lastD = [10, 13, 16, 19, 22, 25, 28, 31];
  return (
    <>
      {/* L0-3: zoom on the second fraction */}
      <Row x={140} y={160} size={60} start={l(0, 0.1)} end={zEnd} tex={T`\dfrac{1}{4\times7}=\dfrac{1}{28}`} />
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: win(f, l(1, 0.05), zEnd) }} width={1920} height={1080}>
        <line x1={300} y1={ZY} x2={1620} y2={ZY} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      </svg>
      <Mk x={Z4} y={ZY} text="1/4" start={l(1, 0.1)} end={zEnd} size={56} />
      <Mk x={Z7} y={ZY} text="1/7" start={l(1, 0.1)} end={zEnd} size={56} />
      <Arc x1={Z4} x2={Z7} y={ZY} h={200} start={l(1, 0.35)} end={zEnd} dur={40} />
      <Mk x={Z4} y={ZY} text="7/28" row={1} leader={false} start={l(2, 0.1)} end={zEnd} color={C.muted} size={48} />
      <Mk x={Z7} y={ZY} text="4/28" row={1} leader={false} start={l(2, 0.3)} end={zEnd} color={C.muted} size={48} />
      <Lbl x={960} y={ZY - 295} w={300} center start={l(2, 0.6)} end={zEnd} color={BLU} size={64}>3/28</Lbl>
      <Bar x1={Z7} x2={Z4} y={ZY - 19} start={l(3, 0.05)} end={zEnd} parts={3} cut={l(3, 0.05)} color={BLU} />
      <Lbl x={Z7 + 146} y={ZY + 28} w={200} center start={l(3, 0.25)} end={zEnd} color={GRN} size={50}>1/28</Lbl>
      <Row x={460} y={650} size={60} start={l(3, 0.08)} end={zEnd} tex={T`\dfrac{3}{28}=3\times\dfrac{1}{28}`} />
      <Pill x={1450} y={670} start={l(3, 0.6)} end={zEnd} color={GRN} solid size={50}>one third of the jump</Pill>
      {/* L4: the gap is 3 */}
      <Row x={150} y={170} size={100} start={l(4, 0.1)} end={lineS} color={VIO} tex={T`7-4=3`} />
      <Row x={150} y={360} size={64} start={l(4, 0.5)} end={lineS} tex={T`(1,\,4):\ 4-1=3`} />
      <Row x={150} y={500} size={64} start={l(4, 0.65)} end={lineS} tex={T`(28,\,31):\ 31-28=3`} />
      <Pill x={1300} y={440} start={l(4, 0.85)} end={lineS} color={VIO} size={56}>same gap, every time</Pill>
      {/* L5-: the full line */}
      <Axis start={lineS} end={l(10, 0.9)} />
      <Mk x={X(1)} text="1" start={lineS} end={l(10, 0.9)} />
      <Mk x={X(0)} text="0" row={1} leader={false} start={lineS} end={l(10, 0.9)} />
      <Arc x1={X(1)} x2={X(1 / 4)} start={l(5, 0.4)} end={l(10, 0)} dur={34} />
      <Mk x={X(1 / 4)} text="1/4" start={l(5, 0.85)} end={l(10, 0.9)} />
      <Arc x1={X(1 / 4)} x2={X(1 / 7)} start={l(6, 0.05)} end={l(10, 0)} />
      <Mk x={X(1 / 7)} text="1/7" start={l(6, 0.3)} end={l(10, 0.9)} />
      <Arc x1={X(1 / 7)} x2={X(1 / 10)} start={l(6, 0.5)} end={l(10, 0)} />
      <Mk x={X(1 / 10)} text="1/10" row={1} start={l(6, 0.75)} end={l(10, 0.9)} />
      <Jumps ds={lastD} starts={lastD.map((_, i) => l(7, 0.02 + 0.04 * i))} end={l(10, 0)} dur={12} />
      <Mk x={X(1 / 31)} text="1/31" dx={34} start={l(7, 0.32)} end={l(10, 0.9)} color={RED} />
      {/* L8-10: the whole trip */}
      <Bar x1={X(1 / 31)} x2={X(1)} y={BY} start={l(8, 0.05)} parts={3} cut={l(9, 0.1)} />
      <Row x={200} y={EY} size={60} start={l(8, 0.3)} tex={T`\dfrac{31}{31}-\dfrac{1}{31}=\dfrac{30}{31}`} />
      <Row x={1000} y={EY + 15} size={60} start={l(9, 0.3)} tex={T`30\div3=10`} />
      <Badge x={960} y={300} value="B  10/31" start={l(10, 0.05)} />
      <Chime start={l(10, 0.8)} />
    </>
  );
};

// ============================================================ sol2
const CA = 130, CB = 480, CC = 1070; // table columns
const RY = [235, 345, 505, 665];
const RT = 12; // totals sit a little lower: aligned with the fraction bars
const Sol2: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const hd = (x: number, w: number, t: string) => <Lbl x={x} y={155} w={w} center start={l(0, 0.2)} color={C.muted} size={44}>{t}</Lbl>;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <rect x={110} y={140} width={1200} height={695} rx={26} fill="#fff" stroke={C.line} strokeWidth={6} />
        <line x1={110} y1={215} x2={1310} y2={215} stroke={C.line} strokeWidth={6} />
        {[328, 490, 652].map((y) => <line key={y} x1={130} y1={y} x2={1290} y2={y} stroke={C.line} strokeWidth={3} />)}
      </svg>
      {hd(CA + 175, 380, 'fractions added')}
      {hd(CB + 280, 800, 'working')}
      {hd(CC + 50, 400, 'total')}
      <Row x={CA + 20} y={RY[0]} size={50} start={l(1, 0.05)} tex={T`1/(1\times4)`} />
      <Row x={CC} y={RY[0]} size={60} start={l(1, 0.1)} tex={T`{\color{#0cc281}1}/{\color{#7b61ff}4}`} />
      <Row x={CA + 20} y={RY[1]} size={50} start={l(1, 0.3)} tex={T`\dfrac14+\dfrac{1}{28}`} />
      <Row x={CB} y={RY[1]} size={50} start={l(1, 0.5)} tex={T`\dfrac{7}{28}+\dfrac{1}{28}=\dfrac{8}{28}=\dfrac{2}{7}`} />
      <Row x={CC} y={RY[1] + RT} size={60} start={l(1, 0.8)} tex={T`{\color{#0cc281}2}/{\color{#7b61ff}7}`} />
      <Row x={CA + 20} y={RY[2]} size={50} start={l(2, 0.05)} tex={T`\dfrac27+\dfrac{1}{70}`} />
      <Row x={CB} y={RY[2]} size={50} start={l(2, 0.45)} tex={T`\dfrac{20}{70}+\dfrac{1}{70}=\dfrac{21}{70}=\dfrac{3}{10}`} />
      <Row x={CC} y={RY[2] + RT} size={60} start={l(2, 0.9)} tex={T`{\color{#0cc281}3}/{\color{#7b61ff}10}`} />
      <Pill x={1600} y={300} start={l(3, 0.35)} end={l(4, 0)} color={GRN} size={44}>top: how many</Pill>
      <Pill x={1600} y={420} start={l(3, 0.6)} end={l(4, 0)} color={VIO} size={44}>bottom: last number</Pill>
      <Lbl x={CA + 20} y={RY[3] + 40} size={50} start={l(4, 0.05)}>10 fractions</Lbl>
      <Lbl x={CB} y={RY[3] + 40} size={50} start={l(4, 0.3)}>ends at 31</Lbl>
      <Row x={CC} y={RY[3]} size={60} start={l(4, 0.6)} tex={T`{\color{#0cc281}10}/{\color{#7b61ff}31}`} />
      <Tick x={CB + 400} y={RY[3] + 70} start={l(4, 0.8)} />
      <Pill x={1600} y={560} start={l(5, 0.1)} color={BLU} solid size={50}>quick check</Pill>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: win(useCurrentFrame(), l(5, 0.3)) }} width={1920} height={1080}>
        <line x1={1360} y1={740} x2={1840} y2={740} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <path d="M1840 736 Q1680 676 1520 736 M1520 736 Q1450 706 1380 736 M1380 736 Q1370 726 1362 736" fill="none" stroke={BLU} strokeWidth={7} strokeLinecap="round" />
      </svg>
    </>
  );
};

// ============================================================ traps
const flip = (p: number) => (p < 0.5 ? 180 * p : -180 * (1 - p)); // 0 -> 90, then -90 -> 0: ends upright
const TrapCard: React.FC<{ scene: Scene; i: number; text: string; end?: number; w?: number }> = ({ scene, i, text, end, w = 820 }) => (
  <>
    <Card x={140} y={150} w={w} start={L(scene, i, 0.03)} end={end} color={RED} size={56}>{text}</Card>
    <Mark x={140 + w + 80} y={205} start={L(scene, i, 0.25)} end={end} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const TY = LY + 50; // lower than the other lines: room for the trap card above
  const l = (i: number, t = 0) => L(scene, i, t);
  const e0 = l(1, 0), e1 = l(3, 0), e2 = l(4, 0);
  const gap = Math.sin(cl(f, l(2, 0.15), l(2, 0.9)) * Math.PI);
  return (
    <>
      {/* D: the whole trip */}
      <TrapCard scene={scene} i={0} text="D: 30/31, the whole trip" end={e0} />
      <Axis y={TY} start={l(0, 0)} end={e2} />
      <Mk y={TY} x={X(1)} text="1" start={l(0, 0)} end={e2} />
      <Mk y={TY} x={X(0)} text="0" row={1} leader={false} start={l(0, 0)} end={e2} />
      <Bar x1={X(1 / 31)} x2={X(1)} y={TY - 100} start={l(0, 0.2)} end={e1} />
      <Lbl x={X(1 / 31)} y={TY - 175} start={l(0, 0.5)} end={e0} color={TEAL} size={50}>1 down to 1/31</Lbl>
      <Pill x={960} y={690} start={l(0, 0.7)} end={e0} color={RED} size={52}>no one third taken</Pill>
      {/* C: one third of 1 */}
      <TrapCard scene={scene} i={1} text="C: 1/3, one third of 1" end={e1} />
      <Bar x1={X(0)} x2={X(1)} y={TY - 100} start={e0} end={l(2, 0)} parts={3} cut={l(1, 0.3)} />
      <Lbl x={X(0) + 190} y={TY - 175} w={300} center start={l(1, 0.5)} end={l(2, 0)} color={GRN} size={56}>1/3</Lbl>
      <Pill x={1100} y={690} start={l(1, 0.7)} end={l(2, 0)} color={RED} size={52}>this bar reaches 0</Pill>
      {/* L2: the gap */}
      <Bar x1={X(1 / 31)} x2={X(1)} y={TY - 100} start={l(2, 0)} end={e1} parts={3} cut={-99} />
      <div style={{ position: 'absolute', left: X(0), top: TY - 108, width: X(1 / 31) - X(0), height: 54, borderRadius: 10, background: AMB, opacity: gap, boxShadow: `0 0 ${30 * gap}px ${AMB}` }} />
      <Lbl x={X(1 / 31)} y={TY - 175} start={l(2, 0.3)} end={e1} color={AMB} size={50}>the 1/31 at the end is missing</Lbl>
      <Pill x={1100} y={690} start={l(2, 0.6)} end={e1} color={RED} size={52}>a little less than 1/3</Pill>
      {/* E: flipped */}
      <TrapCard scene={scene} i={3} text="E: 31/30" end={e2} w={440} />
      <div style={{ position: 'absolute', left: 880, top: 120, opacity: win(f, l(3, 0.1), e2), transform: `perspective(600px) rotateX(${flip(ease(f, l(3, 0.3), 24))}deg)`, fontSize: 60 }}>
        <Tex tex={f >= l(3, 0.3) + 12 ? T`\dfrac{31}{30}` : T`\dfrac{30}{31}`} size={72} />
      </div>
      <Bar x1={X(1 / 31)} x2={X(1)} y={TY - 100} start={l(3, 0.1)} end={e2} />
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: win(f, l(3, 0.5), e2) }} width={1920} height={1080}>
        <circle cx={X(31 / 30)} cy={TY} r={16} fill={RED} />
      </svg>
      <Lbl x={1790} y={TY + 120} w={200} center start={l(3, 0.55)} end={e2} color={RED} size={44}>past 1</Lbl>
      <Pill x={900} y={690} start={l(3, 0.75)} end={e2} color={RED} size={52}>the trip stops below 1</Pill>
      {/* A: the landing spot */}
      <TrapCard scene={scene} i={4} text="A: 1/31, only the landing spot" w={1000} />
      <Bar x1={X(0)} x2={X(1 / 31)} y={400} start={l(4, 0.15)} color={RED} />
      <Lbl x={X(1 / 31) + 30} y={392} start={l(4, 0.3)} color={RED} size={50}>1/31</Lbl>
      <Bar x1={X(0)} x2={X(1 / 4)} y={500} start={l(4, 0.55)} color={BLU} />
      <Lbl x={X(1 / 4) + 30} y={492} start={l(4, 0.7)} color={BLU} size={50}>1/4, the first fraction</Lbl>
    </>
  );
};

// ============================================================ variant
const Variant: SceneComponent = ({ scene }) => {
  const glow = (f: number, i: number) => (i <= 2 ? pulse(L(scene, 0, 0.35 + 0.18 * i), L(scene, 0, 0.55 + 0.18 * i))(f) : i === 4 ? pulse(L(scene, 1, 0.05), L(scene, 1, 0.5))(f) : 0);
  return (
    <>
      <Card x={110} y={300} w={1700} start={-99} size={50}><div style={{ height: 170 }} /></Card>
      <div style={{ position: 'absolute', left: 150, top: 324 }}><Sum x={0} y={0} q glow={glow} terms={TERMS_V} /></div>
      <Pill x={960} y={560} start={L(scene, 1, 0.5)} color={VIO} size={56}>bigger jumps</Pill>
    </>
  );
};

// ============================================================ variant-answer
const DV = [1, 5, 9, 13, 17, 21, 25];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Row x={150} y={160} size={60} start={l(0, 0.05)} end={l(1, 0)} tex={T`\dfrac{1}{1\times{\color{#3c83f6}5}}`} />
      <Row x={560} y={160} size={60} start={l(0, 0.1)} end={l(1, 0)} tex={T`\dfrac{1}{{\color{#3c83f6}5}\times9}`} />
      <Row x={970} y={160} size={60} start={l(0, 0.15)} end={l(1, 0)} tex={T`\dfrac{1}{9\times13}`} />
      {[0, 1, 2].map((i) => <Pill key={i} x={250 + i * 410} y={350} start={l(0, 0.3 + 0.12 * i)} end={l(1, 0)} color={VIO} size={50}>4 apart</Pill>)}
      <Bar x1={400} x2={1520} y={500} start={l(0, 0.5)} end={l(1, 0)} parts={4} cut={l(0, 0.55)} color={BLU} h={46} />
      <Lbl x={960} y={580} w={900} center start={l(0, 0.75)} end={l(1, 0)} color={GRN} size={54}>each fraction: one fourth of a jump</Lbl>
      <Axis start={l(1, 0)} />
      <Mk x={X(1)} text="1" start={l(1, 0)} />
      <Mk x={X(0)} text="0" row={1} leader={false} start={l(1, 0)} />
      <Jumps ds={DV} starts={DV.map((_, i) => l(1, 0.05 + 0.07 * i))} dur={20} />
      <Mk x={X(1 / 5)} text="1/5" start={l(1, 0.18)} />
      <Mk x={X(1 / 9)} text="1/9" start={l(1, 0.3)} row={1} />
      <Mk x={X(1 / 25)} text="1/25" dx={34} start={l(1, 0.6)} color={RED} />
      <Bar x1={X(1 / 25)} x2={X(1)} y={BY} start={l(1, 0.55)} parts={4} cut={l(2, 0.1)} />
      <Row x={200} y={EY} size={60} start={l(1, 0.65)} tex={T`1-\dfrac{1}{25}=\dfrac{24}{25}`} />
      <Row x={1000} y={EY + 15} size={60} start={l(2, 0.3)} tex={T`24\div4=6`} />
      <Badge x={960} y={300} value="6/25" start={l(3, 0.05)} />
      <Chime start={l(3, 0.75)} />
    </>
  );
};

// ============================================================ recap
const DR = [1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31];
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const e = l(1, 0);
  return (
    <>
      <Axis start={l(0, 0)} end={e} />
      <Jumps ds={DR} starts={DR.map((_, i) => l(0, 0.1 + 0.07 * i))} end={e} dur={14} />
      <Bar x1={X(1 / 31)} x2={X(1)} y={640} start={l(0, 0.7)} end={e} />
      <Lbl x={960} y={705} w={900} center start={l(0, 0.8)} end={e} color={TEAL} size={54}>one long trip</Lbl>
      <Card x={300} y={190} w={1200} start={l(1, 0.05)} color={BLU} size={64}>gap 3 → one third of the jump</Card>
      <Card x={300} y={380} w={1200} start={l(1, 0.5)} color={VIO} size={64}>gap 4 → one fourth of the jump</Card>
      <SignOff start={l(2, 0.1)} text="Happy jumping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: TryV,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

/** Thumb: the sum as rising stair steps and a big question mark. No answer, no number line. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Where', 'Does It', <span key="a" style={{ color: RED }}>Land?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      {['1\\times4', '4\\times7', '7\\times10'].map((t, i) => (
        <div key={t} style={{ position: 'absolute', left: i * 170, top: 400 - i * 190, width: 240, height: 180, borderRadius: 24, background: '#fff', border: `6px solid ${i === 0 ? BLU : i === 1 ? '#5f9bf8' : '#86b3fa'}`, boxShadow: '0 8px 22px rgba(30,40,80,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex={`\\dfrac{1}{${t}}`} size={56} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 440, top: 330, fontSize: 280, fontWeight: 900, color: VIO, lineHeight: 1 }}>?</div>
    </div>
  </ThumbFrame>
);
