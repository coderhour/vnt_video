import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Choices, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-twelve-drones-lowest-total';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const NEVER = 1e9;
const PUR = '#7b61ff', GRN = '#0cc281', RED = C.red, INK = C.ink, GREY = '#9aa1b0';
const SUM12 = '|x-3|+|2x-3|+\\cdots+|12x-3|';
const X12 = (k: number) => 170 + 84 * (k - 1);
const X8 = (k: number) => 170 + 120 * (k - 1);
const Y = (h: number) => 740 - 150 * h;
const L = (s: Scene, i: number, t = 0) => at(s, i, t);

/** linear keyframes [frame, value] */
const kf = (f: number, pts: [number, number][]) => {
  if (f <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (f <= pts[i][0]) {
      const [a, va] = pts[i - 1], [b, vb] = pts[i];
      return b === a ? vb : va + ((vb - va) * (f - a)) / (b - a);
    }
  }
  return pts[pts.length - 1][1];
};

// ---------------------------------------------------------------- text helpers
const Txt: React.FC<{ y: number; x?: number; w?: number; start: number; end?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; strike?: number; children: React.ReactNode }> = ({ y, x = 1210, w = 650, start, end = NEVER, size = 56, color = INK, weight = 800, align = 'left', strike, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: align, opacity: o, transform: fadeUp(f, start, 14).transform }}>
      <span style={{ position: 'relative', display: 'inline-block', fontSize: size, fontWeight: weight, color, lineHeight: 1.25, whiteSpace: 'nowrap' }}>
        {children}
        {strike !== undefined && <span style={{ position: 'absolute', left: -6, top: '52%', height: 8, borderRadius: 4, background: RED, width: `${ease(f, strike, 10) * 106}%` }} />}
      </span>
    </div>
  );
};
const T: React.FC<{ y: number; x?: number; w?: number; start: number; end?: number; size?: number; color?: string; align?: 'left' | 'center'; strike?: number; children: string }> = ({ y, x = 1210, w = 650, start, end = NEVER, size = 64, color = INK, align = 'left', strike, children }) => (
  <Txt y={y} x={x} w={w} start={start} end={end} align={align} strike={strike} size={size}><Tex tex={children} size={size} color={color} /></Txt>
);
const Card: React.FC<{ y: number; x?: number; w?: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ y, x = 1210, w = 650, start, end = NEVER, color = PUR, size = 48, children, style }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderLeft: `12px solid ${color}`, borderRadius: 20, padding: '10px 26px', fontSize: size, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: o, transform: fadeUp(f, start, 14).transform, ...style }}>{children}</div>
  );
};
const AnswerPill: React.FC<{ x: number; y: number; w: number; text: string; start: number; chimeAt: number }> = ({ x, y, w, text, start, chimeAt }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  return (
    <>
      <Sequence from={chimeAt} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0.01 && <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, textAlign: 'center', transform: `scale(${s})`, background: C.green, color: '#fff', borderRadius: 999, padding: '10px 0', fontSize: 80, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{text}</div>}
    </>
  );
};
const SmallCountdown: React.FC<{ scene: Scene; x: number; y: number }> = ({ scene, x, y }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(0.62)', transformOrigin: `${x}px ${y}px` }}>
    <Countdown scene={scene} seconds={5} x={x} y={y} tick={TICK} />
  </div>
);

// ---------------------------------------------------------------- the sum, one Tex piece per term so terms can pulse
type Pulse = { i: number; from: number; to: number };
const PIECES = ['|x-3|', '{}+|2x-3|', '{}+|3x-3|', '{}+\\cdots', '{}+|12x-3|'];
const PIECES8 = ['|x-3|', '{}+|2x-3|', '{}+|3x-3|', '{}+\\cdots', '{}+|8x-3|'];
const SumRow: React.FC<{ size: number; pulses?: Pulse[]; eight?: boolean }> = ({ size, pulses = [], eight }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
      {(eight ? PIECES8 : PIECES).map((p, i) => {
        const a = pulses.filter((q) => q.i === i).reduce((m, q) => Math.max(m, ease(f, q.from, 8) * (1 - ease(f, q.to, 8))), 0);
        return (
          <span key={i} style={{ background: `rgba(123,97,255,${0.22 * a})`, borderRadius: 12, padding: '0 6px', transform: `scale(${1 + 0.06 * a})`, display: 'inline-block' }}>
            <Tex tex={p} size={size} color={a > 0.5 ? PUR : INK} />
          </span>
        );
      })}
    </div>
  );
};
const AbsSum: React.FC<{ x: number; y: number; w: number; size: number; start: number; end?: number; pulses?: Pulse[]; eight?: boolean }> = ({ x, y, w, size, start, end = NEVER, pulses, eight }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: 'center', opacity: o }}><SumRow size={size} pulses={pulses} eight={eight} /></div>;
};

// ---------------------------------------------------------------- one drone
const stateCol = (k: number, x: number) => (Math.abs(k * x - 3) < 1e-9 ? INK : k * x < 3 ? PUR : GRN);
const DroneSvg: React.FC<{ px: number; k: number; clock: number; op?: number; f: number }> = ({ px, k, clock, op = 1, f }) => {
  const h = Math.abs(k * clock - 3), y = Y(h), col = stateCol(k, clock);
  const r = 14 + 11 * Math.abs(Math.cos(f * 1.1 + k));
  return (
    <g opacity={op}>
      {h > 0.001 && <line x1={px} y1={740} x2={px} y2={y} stroke={col} strokeWidth={5} opacity={0.45} />}
      <rect x={px - 6} y={y - 40} width={12} height={14} fill="#555" />
      <ellipse cx={px - 24} cy={y - 42} rx={r} ry={4.5} fill="#555" />
      <ellipse cx={px + 24} cy={y - 42} rx={r} ry={4.5} fill="#555" />
      <rect x={px - 32} y={y - 28} width={64} height={28} rx={12} fill={col} />
      <circle cx={px - 11} cy={y - 14} r={5} fill="#fff" />
      <circle cx={px + 11} cy={y - 14} r={5} fill="#fff" />
    </g>
  );
};
type Lab = { t: string; c: string; from: number } | null;
/** the 12 (or 8) columns: floor, 3 m line, column numbers and drones with |k·clock − 3| height */
const Fig: React.FC<{ clock: number; n?: number; X?: (k: number) => number; op?: number; kop?: (k: number) => number; lab?: (k: number) => Lab; numScale?: (k: number) => number; ks?: number[] }> = ({ clock, n = 12, X = X12, op = 1, kop, lab, numScale, ks }) => {
  const f = useCurrentFrame();
  const list = ks ?? Array.from({ length: n }, (_, i) => i + 1);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: op }}>
      <line x1={100} y1={740} x2={X(n) + 60} y2={740} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <line x1={100} y1={290} x2={X(n) + 60} y2={290} stroke={GREY} strokeWidth={3} strokeDasharray="14 10" />
      <text x={36} y={308} fontSize={48} fontWeight={800} fill={GREY}>3 m</text>
      {list.map((k) => {
        const s = numScale ? numScale(k) : 1;
        const lb = lab ? lab(k) : null;
        const y = Y(Math.abs(k * clock - 3));
        return (
          <g key={k}>
            <text x={X(k)} y={795} fontSize={48 * s} fontWeight={900} fill={s > 1 ? PUR : GREY} textAnchor="middle" dominantBaseline="central">{k}</text>
            <DroneSvg px={X(k)} k={k} clock={clock} op={kop ? kop(k) : 1} f={f} />
            {lb && <text x={X(k)} y={y - 62} fontSize={52} fontWeight={900} fill={lb.c} textAnchor="middle" opacity={ease(f, lb.from, 8) * (kop ? kop(k) : 1)}>{lb.t}</text>}
          </g>
        );
      })}
    </svg>
  );
};

// ---------------------------------------------------------------- speed bars: down 78 - up
const upSpeed = (x: number) => Array.from({ length: 12 }, (_, i) => i + 1).reduce((s, k) => s + k * Math.min(1, Math.max(0, (x - (3 / k - 0.004)) / 0.004 + 1e-9)), 0);
const Bars: React.FC<{ clock: number; start: number; end?: number; y: number; lowest?: number }> = ({ clock, start, end = NEVER, y, lowest = NEVER }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  const up = upSpeed(clock), down = 78 - up, net = up - down, S = 6;
  const bar = (yy: number, v: number, col: number | string, name: string) => (
    <div style={{ position: 'absolute', left: 0, top: yy, width: 650, height: 70 }}>
      <div style={{ position: 'absolute', left: 0, top: 6, fontSize: 48, fontWeight: 800, color: col as string }}>{name}</div>
      <div style={{ position: 'absolute', left: 150, top: 0, width: Math.max(4, v * S), height: 64, borderRadius: 14, background: col as string }} />
      <div style={{ position: 'absolute', left: 150 + Math.max(4, v * S) + (v * S > 110 ? -100 : 14), top: 6, width: 90, textAlign: 'right', fontSize: 48, fontWeight: 900, color: v * S > 110 ? '#fff' : (col as string) }}>{Math.round(v)}</div>
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: 1210, top: y, width: 650, height: 220, opacity: o }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 650, fontSize: 52, fontWeight: 900, color: f >= lowest ? INK : net < -0.5 ? PUR : net > 0.5 ? GRN : INK }}>{f >= lowest ? '★ lowest total' : net < -0.5 ? '▼ total dropping' : net > 0.5 ? '▲ total climbing' : '■ level'}</div>
      {bar(90, down, PUR, 'down')}
      {bar(170, up, GRN, 'up')}
    </div>
  );
};

const Chip: React.FC<{ y: number; start: number; end?: number; tex: string; color?: string; x?: number }> = ({ y, start, end, tex, color = INK, x = 1210 }) => (
  <T y={y} x={x} w={500} start={start} end={end} size={64} color={color}>{tex}</T>
);

// ================================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const clock = kf(f, [[l(1, 0), 0], [scene.frames, 0.15]]);
  const s = pop(f, l(0, 0.15), 30);
  return (
    <>
      <Fig clock={clock} />
      <AbsSum x={170} y={125} w={1000} size={64} start={0} />
      <div style={{ position: 'absolute', left: 1330, top: 330, transform: `scale(${s})`, background: 'rgba(239,67,67,0.12)', border: `8px solid ${RED}`, borderRadius: 40, padding: '10px 50px', fontSize: 150, fontWeight: 900, color: RED }}>
        <span style={{ position: 'relative', display: 'inline-block' }}>
          18?
          <span style={{ position: 'absolute', left: -14, top: '52%', height: 14, borderRadius: 7, background: INK, width: `${ease(f, l(0, 0.8), 10) * 112}%` }} />
        </span>
      </div>
    </>
  );
};

// ================================================================ question card (shared with try1)
const QCard: React.FC<{ marks?: [number, number]; pulses?: Pulse[]; y?: number }> = ({ marks = [-99, -99], pulses, y = 125 }) => (
  <div style={{ position: 'absolute', left: 170, top: y, width: 1580, boxSizing: 'border-box', background: '#fff', borderLeft: `12px solid ${C.primary}`, borderRadius: 20, padding: '14px 30px', fontSize: 52, fontWeight: 700, lineHeight: 1.35, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
    What is the <Mark on={marks[0]}>smallest possible value</Mark> of
    <div style={{ margin: '6px 0' }}><SumRow size={60} pulses={pulses} /></div>
    over <Mark on={marks[1]}>all real numbers x</Mark>?
  </div>
);
const CHS = ['12', '14', '18', '21', '42'];

const Question: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const pulses: Pulse[] = [{ i: 0, from: l(1, 0.1), to: l(1, 0.45) }, { i: 1, from: l(1, 0.5), to: l(1, 0.95) }, { i: 4, from: l(2, 0.45), to: l(2, 1) }];
  return (
    <>
      <QCard marks={[l(0, 0.3), l(0, 0.65)]} pulses={pulses} />
      <Choices x={560} y={445} start={(i) => l(2, 0.4 + 0.12 * i)} items={CHS} />
    </>
  );
};

// ================================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <AbsSum x={170} y={125} w={1580} size={64} start={0} />
      {Array.from({ length: 12 }, (_, i) => {
        const on = ease(f, l(0, 0.1 + 0.06 * i), 8);
        return (
          <div key={i} style={{ position: 'absolute', left: 195 + 128 * i, top: 300, width: 100, height: 100, borderRadius: 24, boxSizing: 'border-box', background: `rgba(123,97,255,${0.08 + 0.7 * on})`, color: on > 0.5 ? '#fff' : INK, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, 0, 10) }}>{i + 1}</div>
        );
      })}
      <T y={425} x={150} w={300} start={l(0, 0.15)} size={56} color={PUR}>{'|{\\mathbf 1}x-3|'}</T>
      <Txt y={520} x={170} w={1580} align="center" start={l(0, 0.85)} size={72} color={PUR} weight={900}>12 terms</Txt>
      <Card x={170} w={760} y={650} start={l(1, 0.15)} size={52} color={C.primary}>x: any real number</Card>
      <Card x={990} w={760} y={650} start={l(1, 0.55)} size={52} color={PUR}>goal: smallest total</Card>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <Choices x={560} y={445} start={() => -99} items={CHS} />
    <SmallCountdown scene={scene} x={960} y={730} />
  </>
);

// ================================================================ sol1-drone
const SolDrone: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const clock = kf(f, [[l(0, 0.75), 0], [l(2, 0.12), 1.5], [l(3, 0), 2.5]]);
  const lane = 1 - ease(f, l(4, 0), 10);
  const chipTxt = `x = ${clock.toFixed(1)}`;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: lane }}>
        <rect x={400} y={240} width={160} height={510} rx={30} fill="rgba(123,97,255,0.07)" />
        <line x1={100} y1={740} x2={700} y2={740} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <line x1={100} y1={290} x2={700} y2={290} stroke={GREY} strokeWidth={3} strokeDasharray="14 10" />
        <text x={36} y={308} fontSize={48} fontWeight={800} fill={GREY}>3 m</text>
        <DroneSvg px={480} k={2} clock={clock} f={f} />
      </svg>
      <AbsSum x={700} y={125} w={1180} size={48} start={l(3, 0.05)} end={l(4, 0)} pulses={[{ i: 1, from: l(3, 0.2), to: NEVER }]} />
      <Txt x={800} w={900} y={205} start={l(0, 0.3)} end={l(4, 0)} size={52} color={PUR}>speed: 2 m per second</Txt>
      <T x={800} w={900} y={300} start={l(1, 0.15)} end={l(3, 0.1)} size={72} color={PUR}>{'\\text{height} = 3-2x'}</T>
      <T x={800} w={900} y={430} start={l(2, 0.45)} end={l(3, 0.1)} size={72} color={GRN}>{'\\text{height} = 2x-3'}</T>
      <T x={800} w={1000} y={340} start={l(3, 0.15)} end={l(4, 0)} size={88}>{'\\text{height} = |2x-3|'}</T>
      <Txt x={800} w={900} y={570} start={l(1, 0.1)} end={l(3, 0.1)} size={64}>{chipTxt}</Txt>
      <Fig clock={0} op={ease(f, l(4, 0), 12)} />
      <Card x={1210} w={650} y={170} start={l(4, 0.35)} size={48}>total height = the whole sum</Card>
      <Txt x={1210} w={650} y={330} start={l(4, 0.55)} size={48} color={PUR}>column number = speed</Txt>
    </>
  );
};

// ================================================================ sol1-race
const SolRace: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const clock = kf(f, [[l(2, 0.05), 0], [l(3, 0), 0.2], [l(4, 0), 0.24]]);
  return (
    <>
      <Fig clock={clock} />
      <T y={170} start={l(0, 0.45)} end={l(1, 0.05)} size={72}>{'12\\times 3 = 36'}</T>
      <T y={160} start={l(1, 0.15)} end={l(2, 0.1)} size={52} color={RED}>{'x<0:\\ |kx-3|>3'}</T>
      <T y={260} start={l(1, 0.45)} end={l(2, 0.1)} size={52}>{'x=-1:\\ 4,\\,5,\\,6,\\ldots,15'}</T>
      <T y={380} start={l(1, 0.75)} end={l(2, 0.1)} size={64} color={RED}>{'\\text{total}>36'}</T>
      <T y={170} start={l(2, 0.35)} end={l(4, 0)} size={56}>{'1+2+\\cdots+12=78'}</T>
      <Txt y={310} start={l(3, 0.3)} end={l(4, 0)} size={56} color={PUR}>▼ −78 m per second</Txt>
      <Card y={150} start={l(4, 0.25)} size={46}>down speeds {'>'} up speeds → total still drops</Card>
      <Bars clock={clock} start={l(4, 0.5)} y={420} />
    </>
  );
};

// ================================================================ sol1-balance
const SolBalance: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const e12 = l(0, 0.35), e11 = l(1, 0.1), e10 = l(2, 0.1), e9 = l(3, 0.1);
  const clock = kf(f, [[0, 0.24], [e12, 0.25], [e11, 3 / 11], [e10, 0.3], [e9, 1 / 3], [l(4, 0.35), 0.375], [l(4, 0.7), 1 / 3]]);
  return (
    <>
      <Fig clock={clock} />
      <Bars clock={clock} start={0} y={420} lowest={l(4, 0.7)} />
      <T y={140} start={l(5, 0.45)} end={l(6, 0)} size={76}>{'x=\\dfrac{3}{9}=\\dfrac{1}{3}'}</T>
      <T y={100} start={l(6, 0.1)} size={64}>{'12+11+10=33'}</T>
      <T y={190} start={l(6, 0.35)} size={64}>{'33+9=42'}</T>
      <Txt y={190} x={1700} w={160} start={l(6, 0.6)} size={64} color={GRN}>✓</Txt>
      <T y={280} start={l(6, 0.5)} size={60} color={PUR}>{'\\text{half of }78=39'}</T>
    </>
  );
};

// ================================================================ sol1-total
const SolTotal: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const lab = (k: number): Lab => {
    if (k === 1) return { t: '8', c: PUR, from: l(1, 0.75) };
    if (k <= 8) return { t: String(9 - k), c: PUR, from: l(2, 0.1 + 0.06 * (k - 2)) };
    if (k === 9) return { t: '0', c: INK, from: l(3, 0.15) };
    return { t: String(k - 9), c: GRN, from: l(3, 0.35 + 0.12 * (k - 10)) };
  };
  return (
    <>
      <Fig clock={1 / 3} lab={lab} />
      <Chip y={70} start={l(0, 0.15)} tex={'x=\\dfrac{1}{3}'} />
      <Txt y={640} start={l(1, 0.1)} end={l(4, 0)} size={44} color={GREY} w={650}>in thirds of a meter</Txt>
      <T y={260} start={l(1, 0.3)} end={l(2, 0)} size={64}>{'3=\\dfrac{9}{3}'}</T>
      <T y={450} start={l(1, 0.65)} end={l(2, 0)} size={64} color={PUR}>{'9-1=8'}</T>
      <T y={230} start={l(2, 0.55)} size={56} color={PUR}>{'8+7+\\cdots+1=36'}</T>
      <T y={330} start={l(3, 0.6)} size={56} color={GRN}>{'1+2+3=6'}</T>
      <T y={410} start={l(4, 0.02)} size={56}>{'36+6=42'}</T>
      <T y={490} start={l(4, 0.2)} size={80}>{'\\dfrac{42}{3}'}</T>
      <T y={490} start={l(4, 0.66)} size={80}>{'\\phantom{\\dfrac{42}{3}}=14'}</T>
      <AnswerPill x={1535} y={710} w={440} text="B  14" start={l(4, 0.88)} chimeAt={l(4, 1)} />
    </>
  );
};

// ================================================================ sol2-lines
const Sol2Lines: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Card x={170} w={760} y={125} start={l(0, 0.2)} size={52} color={PUR}><Tex tex={'\\text{total}\\ge 14\\text{, always?}'} size={52} /></Card>
      <T x={170} w={760} y={260} start={l(1, 0.3)} end={l(2, 0)} size={68}>{'|a|\\ge a'}</T>
      <T x={900} w={800} y={260} start={l(1, 0.5)} end={l(2, 0)} size={68}>{'|a|\\ge -a'}</T>
      <T x={170} w={1400} y={400} start={l(1, 0.75)} end={l(2, 0)} size={64} color={PUR}>{'a=-5:\\quad 5\\ge -5\\quad\\text{and}\\quad 5\\ge 5'}</T>
      <T x={170} w={700} y={240} start={l(2, 0.15)} size={56} color={PUR}>{'|x-3|\\ge 3-x'}</T>
      <T x={170} w={700} y={310} start={l(2, 0.4)} size={56} color={PUR}>{'|2x-3|\\ge 3-2x'}</T>
      <T x={300} w={700} y={370} start={l(2, 0.6)} size={56} color={PUR}>{'\\vdots'}</T>
      <T x={170} w={700} y={465} start={l(2, 0.75)} size={56} color={PUR}>{'|8x-3|\\ge 3-8x'}</T>
      <T x={950} w={800} y={240} start={l(3, 0.15)} size={56}>{'8\\times 3=24'}</T>
      <T x={950} w={800} y={330} start={l(3, 0.4)} size={56}>{'1+2+\\cdots+8=36'}</T>
      <T x={950} w={800} y={460} start={l(3, 0.7)} size={60} color={PUR}>{'\\text{sum}\\ge 24-36x'}</T>
      <T x={170} w={700} y={565} start={l(4, 0.1)} size={56} color={GRN}>{'|10x-3|\\ge 10x-3'}</T>
      <T x={170} w={700} y={635} start={l(4, 0.2)} size={56} color={GRN}>{'|11x-3|\\ge 11x-3'}</T>
      <T x={170} w={700} y={705} start={l(4, 0.3)} size={56} color={GRN}>{'|12x-3|\\ge 12x-3'}</T>
      <T x={950} w={800} y={585} start={l(4, 0.6)} size={60} color={GRN}>{'\\text{sum}\\ge 33x-9'}</T>
      <T x={950} w={300} y={705} start={l(4, 0.75)} size={56} color={GREY}>{'|9x-3|'}</T>
      <Txt x={1200} w={500} y={710} start={l(4, 0.8)} size={44} color={GREY}>not used yet</Txt>
    </>
  );
};

// ================================================================ sol2-cancel
const Sol2Cancel: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const e = l(3, 0);
  return (
    <>
      <T x={170} w={1500} y={100} start={l(0, 0.1)} end={e} size={68}>{'24-36x+33x-9=15-3x'}</T>
      <Txt x={170} w={800} y={220} start={l(0, 0.7)} end={e} size={56} color={GRN}>need +3x</Txt>
      <T x={170} w={1580} y={320} start={l(1, 0.2)} end={e} size={64}>{'|9x-3|=3|3x-1|'}</T>
      <T x={170} w={1580} y={320} start={l(1, 0.55)} end={e} size={64}>{'\\phantom{|9x-3|=3|3x-1|}\\ge|3x-1|'}</T>
      <T x={170} w={1580} y={320} start={l(1, 0.8)} end={e} size={64}>{'\\phantom{|9x-3|=3|3x-1|\\ge|3x-1|}\\ge 3x-1'}</T>
      <Txt x={620} w={800} y={410} start={l(1, 0.6)} end={e} size={44} color={GREY}>three copies ≥ one copy</Txt>
      <T x={170} w={1500} y={500} start={l(2, 0.1)} end={l(2, 0.55)} size={72}>{'(15-3x)+(3x-1)=14'}</T>
      <T x={170} w={1500} y={500} start={l(2, 0.55)} end={e} size={72}>{'(15\\,\\textcolor{#ef4343}{\\cancel{-3x}})+(\\textcolor{#ef4343}{\\cancel{3x}}-1)=14'}</T>
      <Card x={170} w={900} y={640} start={l(2, 0.8)} end={e} size={56}><Tex tex={'\\text{total}\\ge 14\\text{ for every }x'} size={56} /></Card>
      <T x={170} w={1500} y={150} start={l(3, 0.15)} size={76}>{'x=\\dfrac{1}{3}:\\ \\text{total}=14'}</T>
      <Txt x={1130} w={200} y={160} start={l(3, 0.45)} size={80} color={GRN}>✓</Txt>
      <Card x={170} w={760} y={420} start={l(4, 0.2)} size={54} color={GRN}>drones → find x</Card>
      <Card x={990} w={760} y={420} start={l(4, 0.5)} size={54} color={PUR}>cancel x → proof</Card>
    </>
  );
};

// ================================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const clock = kf(f, [[0, 1 / 3], [l(0, 0.5), 0.5], [l(3, 0), 0.5], [l(3, 0.3), 1 / 3]]);
  const labC = (k: number): Lab => ({ t: String(Math.abs(k - 6)), c: k < 6 ? PUR : k === 6 ? INK : GRN, from: l(0, 0.55 + 0.02 * k) });
  const labA = (k: number): Lab => (k > 9 ? null : { t: String(Math.abs(9 - k)), c: k < 9 ? PUR : INK, from: l(3, 0.3) });
  const labE = (k: number): Lab => ({ t: String(Math.abs(9 - k)), c: k < 9 ? PUR : k === 9 ? INK : GRN, from: l(4, 0.1) });
  const lab = (k: number): Lab => (f < l(3, 0) ? labC(k) : f < l(4, 0) ? labA(k) : labE(k));
  const kop = (k: number) => (k > 9 ? 1 - ease(f, l(3, 0.1), 10) * (1 - ease(f, l(4, 0), 10)) : 1);
  const sw = (k: number) => (k >= 9 ? 1 + 0.25 * ease(f, l(2, 0.5 + 0.05 * (k - 9)), 12) * (1 - ease(f, l(3, 0), 8)) : 1);
  return (
    <>
      <Fig clock={clock} lab={lab} kop={kop} numScale={sw} />
      <Chip y={70} start={l(0, 0.2)} end={l(3, 0)} tex={'x=\\dfrac{1}{2}'} />
      <Txt x={1520} w={340} y={100} start={l(0, 0.2)} end={l(3, 0)} size={48} color={RED}>choice C</Txt>
      <T y={260} start={l(0, 0.7)} end={l(3, 0)} size={64} color={RED}>{'\\dfrac{15+21}{2}=18'}</T>
      <Txt y={450} start={l(1, 0.35)} end={l(3, 0)} size={52}>landed: 7 of 12</Txt>
      <Txt y={540} start={l(2, 0.4)} end={l(3, 0)} size={56} color={RED} strike={l(2, 0.5)}>count drones</Txt>
      <Txt y={620} start={l(2, 0.6)} end={l(3, 0)} size={56} color={GRN}>add speeds ✓</Txt>
      <Chip y={70} start={l(3, 0.2)} end={l(4, 0)} tex={'x=\\dfrac{1}{3}'} />
      <Txt x={1520} w={340} y={100} start={l(3, 0.2)} end={l(4, 0)} size={48} color={RED}>choice A</Txt>
      <T y={260} start={l(3, 0.55)} end={l(4, 0)} size={64} color={RED}>{'\\dfrac{36}{3}=12'}</T>
      <T y={450} start={l(3, 0.8)} end={l(4, 0)} size={64} color={GRN}>{'+\\dfrac{6}{3}'}</T>
      <Txt x={1520} w={340} y={100} start={l(4, 0.15)} end={l(5, 0)} size={48} color={RED}>choice E</Txt>
      <T y={260} start={l(4, 0.4)} end={l(5, 0)} size={64}>{'\\color{#ef4343}{42}\\ \\text{vs}\\ \\dfrac{42}{3}'}</T>
      <Txt x={1520} w={340} y={100} start={l(5, 0.1)} size={48} color={RED}>choice D</Txt>
      <T y={260} start={l(5, 0.3)} size={64} color={RED} strike={l(5, 0.55)}>{'\\dfrac{42}{2}=21'}</T>
      <T y={450} start={l(5, 0.65)} size={64} color={GRN}>{'\\dfrac{42}{3}=14'}</T>
    </>
  );
};

// ================================================================ variant
const Variant: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Fig clock={0} n={8} X={X8} />
      <AbsSum x={170} y={125} w={1580} size={64} start={0} eight />
      <Txt x={1210} w={650} y={400} start={l(0, 0.7)} size={60} color={PUR}>smallest value?</Txt>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Fig clock={0} n={8} X={X8} />
    <AbsSum x={170} y={125} w={1580} size={64} start={-99} eight />
    <Txt x={1210} w={650} y={380} start={-99} size={60} color={PUR}>smallest value?</Txt>
    <SmallCountdown scene={scene} x={1540} y={650} />
  </>
);

// ================================================================ variant-answer
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const clock = kf(f, [[0, 0], [l(1, 0.02), 0], [l(1, 0.14), 0.375], [l(1, 0.3), 3 / 7], [l(1, 0.62), 0.5]]);
  const lab = (k: number): Lab => {
    if (k <= 5) return { t: String(6 - k), c: PUR, from: l(3, 0.1 + 0.12 * (k - 1)) };
    if (k === 6) return { t: '0', c: INK, from: l(4, 0.1) };
    return { t: String(k - 6), c: GRN, from: l(4, 0.4 + 0.12 * (k - 7)) };
  };
  return (
    <>
      <Fig clock={clock} n={8} X={X8} lab={lab} />
      <T y={110} start={l(0, 0.2)} end={l(2, 0)} size={64}>{'1+2+\\cdots+8=36'}</T>
      <T y={220} start={l(0, 0.65)} end={l(2, 0)} size={64} color={PUR}>{'\\text{half}=18'}</T>
      <T y={330} start={l(1, 0.1)} end={l(2, 0)} size={64}>{'8+7=15'}</T>
      <T y={440} start={l(1, 0.5)} end={l(2, 0)} size={64} color={GRN}>{'15+6=21\\ge 18'}</T>
      <T y={110} start={l(2, 0.35)} end={l(3, 0.5)} size={60}>{'x=\\dfrac{3}{6}=\\dfrac{1}{2}'}</T>
      <T x={1210} w={200} y={230} start={l(3, 0.6)} size={64} color={PUR}>{'\\dfrac{15}{2}'}</T>
      <T x={1330} w={300} y={230} start={l(4, 0.75)} size={64} color={GRN}>{'+\\dfrac{3}{2}'}</T>
      <T y={460} start={l(5, 0.2)} size={72}>{'\\dfrac{18}{2}=9'}</T>
      <Txt y={650} start={l(3, 0.2)} size={44} color={GREY}>in halves of a meter</Txt>
      <AnswerPill x={1535} y={715} w={300} text="9" start={l(5, 0.55)} chimeAt={l(5, 1)} />
    </>
  );
};

// ================================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const g = ease(f, l(0, 0.3), 12) * (1 - ease(f, l(1, 0), 10));
  const blocks = [12, 11, 10, 9];
  let acc = 0;
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 230, width: 1920, textAlign: 'center', opacity: ease(f, l(0, 0.05), 10) * (1 - ease(f, l(1, 0), 10)) }}>
        <span style={{ display: 'inline-block', transform: `scale(${1 + 0.1 * g})` }}>
          <Tex tex={'|\\,\\color{#0cc281}{k}\\,x-3|'} size={190} />
        </span>
      </div>
      <Txt x={0} w={1920} align="center" y={520} start={l(0, 0.5)} end={l(1, 0)} size={84} color={GRN} weight={900}>k = speed</Txt>
      <Fig clock={0} op={ease(f, l(1, 0), 12)} numScale={(k) => (k >= 9 ? 1 + 0.25 * ease(f, l(1, 0.3), 12) : 1)} />
      {ease(f, l(1, 0.1), 10) > 0 && (
        <div style={{ position: 'absolute', left: 1230, top: 330, width: 560, opacity: ease(f, l(1, 0.1), 10) }}>
          <div style={{ position: 'absolute', left: 0, top: 0, width: 546, height: 74, borderRadius: 16, border: `4px solid ${GREY}`, boxSizing: 'border-box' }} />
          {blocks.map((b, i) => {
            const x0 = acc * 7;
            acc += b;
            const p = ease(f, l(1, 0.2 + 0.18 * i), 10);
            return <div key={b} style={{ position: 'absolute', left: x0 + 2, top: 4, width: b * 7 * p - 2, height: 66, borderRadius: 12, background: GRN, opacity: 0.55 + 0.1 * i, color: '#fff', fontSize: 48, fontWeight: 900, textAlign: 'center', lineHeight: '66px', overflow: 'hidden', whiteSpace: 'nowrap' }}>{p > 0.9 ? b : ''}</div>;
          })}
          <div style={{ position: 'absolute', left: 39 * 7, top: -26, height: 126, borderLeft: `6px dashed ${RED}` }} />
          <div style={{ position: 'absolute', left: 39 * 7 - 130, top: 110, width: 260, textAlign: 'center', fontSize: 48, fontWeight: 800, color: RED }}>half of 78</div>
        </div>
      )}
      <SignOff start={l(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-drone': SolDrone, 'sol1-race': SolRace, 'sol1-balance': SolBalance,
  'sol1-total': SolTotal, 'sol2-lines': Sol2Lines, 'sol2-cancel': Sol2Cancel, traps: Traps, variant: Variant, try2: Try2,
  'variant-answer': VariantAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: six drones sinking in a staircase over the floor, none landed. No answer, no numbers. */
export const Thumb: React.FC = () => {
  const ys = [5, 4.2, 3.4, 2.6, 1.8, 1].map((h) => 500 - 75 * h);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Find</span>, <span key="b" style={{ color: RED }}>the dip?</span>]}>
      <svg width={640} height={560} viewBox="0 0 640 560">
        <line x1={10} y1={500} x2={630} y2={500} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <line x1={10} y1={65} x2={630} y2={65} stroke={GREY} strokeWidth={5} strokeDasharray="18 12" />
        {ys.map((y, i) => {
          const x = 70 + 100 * i;
          return (
            <g key={i}>
              <line x1={x} y1={500} x2={x} y2={y} stroke={PUR} strokeWidth={6} opacity={0.35} />
              <rect x={x - 6} y={y - 54} width={12} height={16} fill="#555" />
              <ellipse cx={x - 30} cy={y - 56} rx={22} ry={6} fill="#555" />
              <ellipse cx={x + 30} cy={y - 56} rx={22} ry={6} fill="#555" />
              <rect x={x - 40} y={y - 40} width={80} height={40} rx={16} fill={PUR} />
              <circle cx={x - 14} cy={y - 20} r={7} fill="#fff" />
              <circle cx={x + 14} cy={y - 20} r={7} fill="#fff" />
              <path d={`M${x} ${y + 34} L${x - 15} ${y + 14} L${x + 15} ${y + 14} Z`} fill={PUR} />
              <rect x={x - 5} y={y + 4} width={10} height={14} fill={PUR} />
            </g>
          );
        })}
      </svg>
    </ThumbFrame>
  );
};
void clamp;
