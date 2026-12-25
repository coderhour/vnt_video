import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-sum-of-box-volumes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// Edge colours, the same in every scene.
const G = '#0cc281'; // edge 4
const P = '#7b61ff'; // edge 5
const B = '#2f80ed'; // edge 6
const PINK = '#e0559c'; // tiny grid: rows (side of 2)
const AMB = '#f59f0a'; // tiny grid: columns (side of 3)

const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Rev: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, start, 8) }}>{children}</span>;
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

/** Absolute text block that fades up at `start`; `out` fades it away. */
const T: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; w?: number; align?: 'left' | 'center'; weight?: number; out?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, start, size = 52, color = C.ink, w = 960, align = 'left', weight = 800, out, style, children,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, whiteSpace: w >= 1000 ? 'nowrap' : 'normal', transform: s.transform, opacity: o, ...style }}>
      {children}
    </div>
  );
};

const X: React.FC<{ tex: string; size?: number; color?: string }> = ({ tex, size = 56, color }) => <Tex tex={tex} size={size} color={color} />;

const Chip: React.FC<{ color: string; children: React.ReactNode; size?: number; fill?: boolean }> = ({ color, children, size = 52, fill = true }) => (
  <span style={{ display: 'inline-block', background: fill ? color : 'transparent', color: fill ? '#fff' : color, border: `6px solid ${color}`, borderRadius: 18, padding: '0 22px', fontSize: size, fontWeight: 900 }}>{children}</span>
);

const Cross: React.FC<{ s?: number }> = ({ s = 70 }) => (
  <svg width={s} height={s} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={C.red} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
  </svg>
);
const Tick: React.FC<{ s?: number }> = ({ s = 70 }) => (
  <svg width={s} height={s} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={C.green} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Badge: React.FC<{ x: number; y: number; start: number; text: string }> = ({ x, y, start, text }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: 'left center', background: C.green, color: '#fff', borderRadius: 999, padding: '4px 56px', fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {text}
    </div>
  );
};

// ---------- isometric block ----------
type Pt2 = { x: number; y: number };
type Box = [[number, number], [number, number], [number, number]]; // six, five, up
const mkP = (F: Pt2, s: number) => (a: number, b: number, c: number): [number, number] => [F.x + 0.866 * s * (a - b), F.y - 0.5 * s * (a + b) - s * c];
const pts = (a: [number, number][]) => a.map((p) => p.join(',')).join(' ');
const FA: Pt2 = { x: 455, y: 800 };
const SA = 62;
const DA: [number, number, number] = [6, 5, 4];

const Block: React.FC<{ F?: Pt2; s?: number; dims?: [number, number, number]; grid?: boolean }> = ({ F = FA, s = SA, dims = DA, grid = true }) => {
  const p = mkP(F, s);
  const [a, b, c] = dims;
  const ln = (u: [number, number], v: [number, number]) => <line x1={u[0]} y1={u[1]} x2={v[0]} y2={v[1]} stroke="#aab2c6" strokeWidth={1.3} />;
  return (
    <g>
      <polygon points={pts([p(0, 0, 0), p(a, 0, 0), p(a, 0, c), p(0, 0, c)])} fill="#dde2ef" stroke="#8f98af" strokeWidth={3} strokeLinejoin="round" />
      <polygon points={pts([p(0, 0, 0), p(0, b, 0), p(0, b, c), p(0, 0, c)])} fill="#c9d0e3" stroke="#8f98af" strokeWidth={3} strokeLinejoin="round" />
      <polygon points={pts([p(0, 0, c), p(a, 0, c), p(a, b, c), p(0, b, c)])} fill="#f3f5fb" stroke="#8f98af" strokeWidth={3} strokeLinejoin="round" />
      {grid && (
        <g>
          {range(Math.ceil(a) - 1).map((i) => <g key={`r${i}`}>{ln(p(i + 1, 0, 0), p(i + 1, 0, c))}{ln(p(i + 1, 0, c), p(i + 1, b, c))}</g>)}
          {range(Math.ceil(c) - 1).map((i) => <g key={`u${i}`}>{ln(p(0, 0, i + 1), p(a, 0, i + 1))}{ln(p(0, 0, i + 1), p(0, b, i + 1))}</g>)}
          {range(Math.ceil(b) - 1).map((i) => <g key={`l${i}`}>{ln(p(0, i + 1, 0), p(0, i + 1, c))}{ln(p(0, i + 1, c), p(a, i + 1, c))}</g>)}
        </g>
      )}
    </g>
  );
};

/** The three visible faces of a box inside the block, tinted. */
const BoxHi: React.FC<{ box: Box; color: string; o?: number; F?: Pt2; s?: number; pop?: number }> = ({ box, color, o = 1, F = FA, s = SA, pop: pp = 0 }) => {
  if (o <= 0) return null;
  const p = mkP(F, s);
  const [[a0, a1], [b0, b1], [c0, c1]] = box;
  return (
    <g opacity={o} style={pp ? { filter: 'drop-shadow(0 8px 10px rgba(30,40,80,0.35))' } : undefined} transform={pp ? `translate(${-pp * 10} ${-pp * 14})` : undefined}>
      <polygon points={pts([p(a0, b0, c0), p(a1, b0, c0), p(a1, b0, c1), p(a0, b0, c1)])} fill={color} fillOpacity={0.62} stroke={color} strokeWidth={4} strokeLinejoin="round" />
      <polygon points={pts([p(a0, b0, c0), p(a0, b1, c0), p(a0, b1, c1), p(a0, b0, c1)])} fill={color} fillOpacity={0.8} stroke={color} strokeWidth={4} strokeLinejoin="round" />
      <polygon points={pts([p(a0, b0, c1), p(a1, b0, c1), p(a1, b1, c1), p(a0, b1, c1)])} fill={color} fillOpacity={0.45} stroke={color} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
};

const Seg: React.FC<{ a: [number, number]; b: [number, number]; color: string; w: number; o?: number }> = ({ a, b, color, w, o = 1 }) => (
  <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />
);

/** Edge labels 4, 5, 6 around figure A (frame positions given for F = (455, 800), s = 62). */
const EdgeLabels: React.FC<{ o?: number; sc?: (i: number) => number; size?: number }> = ({ o = 1, sc = () => 1, size = 64 }) => {
  const spots: [number, number, string, string][] = [[128, 520, '4', G], [276, 772, '5', P], [666, 764, '6', B]];
  return (
    <>
      {spots.map(([x, y, t, c], i) => (
        <div key={t} style={{ position: 'absolute', left: x - 40, top: y - 45, width: 80, height: 90, textAlign: 'center', fontSize: size, fontWeight: 900, color: c, opacity: o, transform: `scale(${sc(i)})` }}>{t}</div>
      ))}
    </>
  );
};

const BOXES: Box[] = [
  [[0, 2], [0, 3], [2, 4]],
  [[3, 6], [0, 2], [0, 3]],
  [[0, 1], [1, 5], [0, 2]],
  [[2, 5], [2, 5], [3, 4]],
];

const FigA: React.FC<{ extra?: React.ReactNode; labels?: number; scale?: number; fade?: number }> = ({ extra, labels = 1, scale = 1, fade = 1 }) => (
  <>
    <div style={{ position: 'absolute', inset: 0, opacity: fade, transform: `scale(${scale})`, transformOrigin: '455px 560px' }}>
      <Svg>
        <Block />
        {extra}
      </Svg>
      <EdgeLabels o={labels} />
    </div>
  </>
);

// ---------- cube rows ----------
const CubeRow: React.FC<{ x: number; y: number; n: number; size: number; color: string; start?: number; numbered?: boolean; o?: number }> = ({ x, y, n, size, color, start = 0, numbered = false, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', opacity: o }}>
      {range(n).map((i) => (
        <div key={i} style={{ width: size - 6, height: size - 6, margin: 3, background: color, borderRadius: 14, boxShadow: 'inset 0 -6px 0 rgba(0,0,0,0.14)', color: '#fff', fontSize: size * 0.5, fontWeight: 900, display: 'flex', alignItems: numbered ? 'flex-start' : 'center', paddingTop: numbered ? 4 : 0, boxSizing: 'border-box', justifyContent: 'center', ...fadeUp(f, start + i * 3, 10), }}>
          {numbered ? i + 1 : ''}
        </div>
      ))}
    </div>
  );
};

/** One stretch sliding through its places; a staircase below keeps the places already visited. */
const Slide: React.FC<{ x: number; y: number; size: number; w: number; n: number; from: number; to: number; color: string; cx: number; cy: number }> = ({ x, y, size, w, n, from, to, color, cx, cy }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const pr = Math.min(0.999, (f - from) / (to - from));
  const k = Math.floor(pr * n);
  return (
    <>
      {range(k + 1).map((i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * size + 3, top: y + size + 14 + i * 22, width: w * size - 6, height: 14, borderRadius: 7, background: color, opacity: i === k ? 1 : 0.45 }} />
      ))}
      <div style={{ position: 'absolute', left: x + k * size, top: y - 4, width: w * size, height: size + 8, border: `8px solid ${C.ink}`, borderRadius: 18, boxSizing: 'border-box', background: 'rgba(245,159,10,0.28)' }} />
      <div style={{ position: 'absolute', left: cx, top: cy, fontSize: 80, fontWeight: 900, color }}>{'×'}{k + 1}</div>
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const cyc = 60;
  const bi = Math.floor(f / cyc) % BOXES.length;
  const bo = pulse(f % cyc, 6, cyc - 14);
  const count = Math.round(3150 * ease(f, c(0, 0.3), 45));
  const trap = ease(f, c(1, 0), 10);
  const cx = pop(f, c(1, 0.55));
  return (
    <>
      <FigA extra={<BoxHi box={BOXES[bi]} color={P} o={bo} />} />
      <T x={900} y={150} start={c(0, 0.15)} size={64} w={900} out={c(1, 0)} color={C.muted}>The block hides</T>
      <T x={900} y={250} start={c(0, 0.25)} size={190} w={960} out={c(1, 0)} color={C.ink} weight={900}>{count}</T>
      <T x={900} y={470} start={c(0, 0.3)} size={90} w={960} out={c(1, 0)} weight={900}>boxes</T>
      {trap > 0 && (
        <div style={{ position: 'absolute', left: 940, top: 200, width: 840, height: 440, boxSizing: 'border-box', background: C.card, border: `9px solid ${C.red}`, borderRadius: 36, boxShadow: '0 12px 40px rgba(30,40,80,0.1)', opacity: trap, transform: `translateY(${(1 - trap) * 20}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontSize: 60, fontWeight: 900, color: C.red }}>The tempting answer</div>
          <div style={{ fontSize: 190, fontWeight: 900, color: C.red, lineHeight: 1.1 }}>3150</div>
        </div>
      )}
      {cx > 0 && (
        <div style={{ position: 'absolute', left: 960, top: 90, transform: `scale(${cx}) rotate(${-8 * (1 - cx)}deg)`, display: 'flex', alignItems: 'center', gap: 16, background: '#fff', border: `8px solid ${C.red}`, borderRadius: 24, padding: '4px 26px', color: C.red, fontSize: 60, fontWeight: 900 }}>
          <Cross s={72} /> NOT the total volume
        </div>
      )}
    </>
  );
};

const CH = ['3150', '7000', '19600', '39200', '78400'];
// the neutral choice chips: pulses go over the lines in which the choices are read
const Chips: React.FC<{ y: number; start: number; pulses?: [number, number][] }> = ({ y, start, pulses }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH.map((v, i) => {
        const row = i < 3 ? 0 : 1;
        const col = i < 3 ? i : i - 3;
        const pl = pulses ? pulse(f, pulses[i][0], pulses[i][1]) : 0;
        return (
          <div key={v} style={{ position: 'absolute', left: 900 + col * 310, top: y + row * 135, width: 288, boxSizing: 'border-box', textAlign: 'center', ...fadeUp(f, start + i * 3, 10), background: C.card, borderRadius: 22, padding: '8px 14px', fontSize: 60, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', border: `6px solid ${pl > 0.5 ? P : 'transparent'}`, transform: `scale(${1 + 0.06 * pl})` }}>
            <span style={{ color: C.muted, fontSize: 38, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const lp = pulse(f, c(1, 0.05), c(1, 0.4));
  const cube = pulse(f, c(3, 0.1), c(3, 0.45));
  const whole = pulse(f, c(3, 0.5), c(3, 0.95));
  const ul = ease(f, c(4, 0.3), 25);
  const pl: [number, number][] = [
    [c(5, 0.4), c(5, 0.62)], [c(5, 0.72), c(5, 0.95)], [c(6, 0.35), c(6, 0.55)], [c(6, 0.7), c(6, 0.95)], [c(7, 0.4), c(7, 0.95)],
  ];
  return (
    <>
      <FigA extra={<>
        <BoxHi box={[[5, 6], [0, 1], [3, 4]]} color={P} o={cube} />
        <BoxHi box={[[0, 6], [0, 5], [0, 4]]} color={G} o={whole * 0.55} />
      </>} />
      <EdgeLabels sc={(i) => 1 + 0.35 * lp} />
      <T x={900} y={110} start={4} size={50} w={980}>A <span style={{ color: G }}>4</span> × <span style={{ color: P }}>5</span> × <span style={{ color: B }}>6</span> box has <b style={{ color: P }}>120 unit cubes</b>.</T>
      <T x={900} y={200} start={6} size={50} w={980} weight={700} style={{ whiteSpace: 'normal' }}>Count every box made of whole unit cubes inside it.</T>
      <T x={900} y={335} start={8} size={52} w={980} weight={700} style={{ whiteSpace: 'normal' }}>
        <span style={{ position: 'relative' }}>Sum of the volumes
          <span style={{ position: 'absolute', left: 0, bottom: -4, height: 8, width: `${ul * 100}%`, background: P, borderRadius: 4 }} />
        </span> of all these boxes?
      </T>
      <Chips y={460} start={10} pulses={pl} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const strike = ease(f, c(0, 0.22), 16);
  const one = pulse(f, c(1, 0.05), c(1, 0.3));
  const two = pulse(f, c(1, 0.3), c(1, 0.5));
  return (
    <>
      <FigA extra={<>
        <BoxHi box={[[0, 1], [0, 1], [3, 4]]} color={P} o={one} />
        <BoxHi box={[[4, 5], [1, 2], [3, 4]]} color={P} o={two} />
      </>} />
      <T x={900} y={150} start={c(0, 0.1)} size={70} w={960} weight={900}>
        <span style={{ position: 'relative', color: C.muted }}>how many boxes?
          <span style={{ position: 'absolute', left: 0, top: '52%', height: 8, width: `${strike * 100}%`, background: C.red, borderRadius: 4 }} />
        </span>
      </T>
      <div style={{ position: 'absolute', left: 1540, top: 142, opacity: ease(f, c(0, 0.3), 8) }}><Cross s={74} /></div>
      <T x={900} y={290} start={c(0, 0.5)} size={70} w={900} weight={900} color={C.green}>add all the volumes</T>
      <div style={{ position: 'absolute', left: 1640, top: 282, opacity: ease(f, c(0, 0.7), 8) }}><Tick s={74} /></div>
      <T x={900} y={500} start={c(1, 0.5)} size={80} w={960} weight={900}>
        <span style={{ color: P }}>120</span> single cubes
      </T>
      <T x={900} y={620} start={c(1, 0.75)} size={80} w={960} weight={900}>
        <span style={{ color: P }}>120</span> × 1 = <span style={{ color: P }}>120</span>
      </T>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <FigA />
    <T x={900} y={110} start={6} size={52} w={980} weight={700} style={{ whiteSpace: 'normal' }}>Sum of the volumes of all the boxes inside a <span style={{ color: G }}>4</span> × <span style={{ color: P }}>5</span> × <span style={{ color: B }}>6</span> block?</T>
    <Countdown scene={scene} seconds={5} x={1380} y={600} tick={TICK} />
  </>
);

const Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const p = mkP(FA, SA);
  const T0 = p(0, 0, 4);
  const e4 = ease(f, c(0, 0.15), 14);
  const e5 = ease(f, c(0, 0.3), 14);
  const e6 = ease(f, c(0, 0.45), 14);
  const l4 = ease(f, c(1, 0.12), 10);
  const l5 = ease(f, c(1, 0.4), 10);
  const l6 = ease(f, c(1, 0.75), 10);
  const fill = ease(f, c(2, 0.1), 14);
  const out = 1 - ease(f, c(3, 0.05), 20);
  const lerp = (a: [number, number], b: [number, number], t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const cube = (b: Box, col: string, o: number) => <BoxHi key={col + b[0][0] + b[1][0] + b[2][0]} box={b} color={col} o={o * 0.6} />;
  return (
    <>
      <FigA scale={0.6 + 0.4 * out} fade={out} extra={<>
        {cube([[0, 1], [0, 1], [3, 4]], G, l4)}{cube([[0, 1], [0, 1], [2, 3]], G, l4)}
        {cube([[0, 1], [1, 2], [3, 4]], P, l5)}{cube([[0, 1], [2, 3], [3, 4]], P, l5)}
        {cube([[1, 2], [0, 1], [3, 4]], B, l6)}
        <BoxHi box={[[0, 2], [0, 3], [2, 4]]} color={P} o={fill} />
        <Seg a={T0} b={lerp(T0, p(0, 0, 0), e4)} color={G} w={9} />
        <Seg a={T0} b={lerp(T0, p(0, 5, 4), e5)} color={P} w={9} />
        <Seg a={T0} b={lerp(T0, p(6, 0, 4), e6)} color={B} w={9} />
      </>} />
      <T x={900} y={150} start={c(1, 0.12)} size={56} color={G}>2 long on the 4 edge</T>
      <T x={900} y={240} start={c(1, 0.45)} size={56} color={P}>3 long on the 5 edge</T>
      <T x={900} y={330} start={c(1, 0.8)} size={56} color={B}>2 long on the 6 edge</T>
      <T x={900} y={480} start={c(2, 0.45)} size={110} w={980} weight={900}>
        <span style={{ color: G }}>2</span> × <span style={{ color: P }}>3</span> × <span style={{ color: B }}>2</span> = 12
      </T>
      <T x={900} y={610} start={c(3, 0.3)} size={62} w={980} color={C.red}>Thousands of boxes!</T>
      <T x={900} y={690} start={c(3, 0.6)} size={56} w={980} color={C.ink}>Try a tiny version first.</T>
    </>
  );
};

const GX = 130, GY = 440, GU = 110; // small grid
const SmallGrid: React.FC<{ hi?: { c0: number; c1: number; r0: number; r1: number; color: string; o: number }[] }> = ({ hi = [] }) => (
  <>
    <div style={{ position: 'absolute', left: GX, top: GY, width: 3 * GU, height: 2 * GU, background: C.card, border: `4px solid ${C.ink}`, borderRadius: 6, boxSizing: 'border-box' }} />
    <Svg>
      {range(2).map((i) => <line key={`v${i}`} x1={GX + (i + 1) * GU} y1={GY} x2={GX + (i + 1) * GU} y2={GY + 2 * GU} stroke="#aab2c6" strokeWidth={3} />)}
      {range(1).map((i) => <line key={`h${i}`} x1={GX} y1={GY + GU} x2={GX + 3 * GU} y2={GY + GU} stroke="#aab2c6" strokeWidth={3} />)}
      {hi.map((h, i) => h.o > 0 && <rect key={i} x={GX + h.c0 * GU + 4} y={GY + h.r0 * GU + 4} width={(h.c1 - h.c0) * GU - 8} height={(h.r1 - h.r0) * GU - 8} rx={8} fill={h.color} fillOpacity={0.4 * h.o} stroke={h.color} strokeWidth={6} strokeOpacity={h.o} />)}
    </Svg>
  </>
);

const RX = 860, RY = 400, RU = 90; // 4 × 10 rectangle
const ROWS = [1, 1, 2];
const COLS = [1, 1, 1, 2, 2, 3];
const Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const hl = [
    { c0: 0, c1: 1, r0: 0, r1: 1, color: PINK, o: pulse(f, c(0, 0.25), c(0, 0.42)) },
    { c0: 0, c1: 2, r0: 0, r1: 2, color: AMB, o: pulse(f, c(0, 0.45), c(0, 0.65)) },
    { c0: 0, c1: 3, r0: 0, r1: 2, color: P, o: pulse(f, c(0, 0.68), c(0, 0.92)) },
    { c0: 0, c1: 3, r0: 0, r1: 2, color: PINK, o: pulse(f, c(4, 0.18), c(4, 0.52)) },
    { c0: 0, c1: 2, r0: 1, r1: 2, color: AMB, o: pulse(f, c(4, 0.55), c(4, 0.9)) },
  ];
  const rx = [0, ...COLS.map((_, i) => COLS.slice(0, i + 1).reduce((a, b) => a + b, 0))].map((v) => RX + v * RU);
  const ry = [0, ...ROWS.map((_, i) => ROWS.slice(0, i + 1).reduce((a, b) => a + b, 0))].map((v) => RY + v * RU);
  const grow = ease(f, c(3, 0.15), 14);
  const cuts = ease(f, c(3, 0.45), 40);
  const fillAll = ease(f, c(5, 0.12), 24);
  const pa = pulse(f, c(4, 0.18), c(4, 0.52)); // piece A: row 2, last column
  const pb = pulse(f, c(4, 0.55), c(4, 0.9)); // piece B: row 1, 4th column
  const showAreas = ease(f, c(4, 0.9), 10);
  const area = (r: number, col: number) => ROWS[r] * COLS[col];
  return (
    <>
      <SmallGrid hi={hl} />
      <T x={130} y={380} start={4} size={48} color={C.muted} w={400}>2 × 3 grid</T>
      {/* bars: side of 2 */}
      {ROWS.map((h, i) => <div key={`v${i}`} style={{ position: 'absolute', left: 490 + i * 60, top: GY + [0, 1, 0][i] * GU + 6, width: 40, height: h * GU - 12, background: PINK, borderRadius: 10, opacity: ease(f, c(1, 0.3 + i * 0.17), 10) * (1 - grow) }} />)}
      {COLS.map((w, i) => <div key={`h${i}`} style={{ position: 'absolute', left: GX + [0, 1, 2, 0, 1, 0][i] * GU + 6, top: GY + 2 * GU + 16 + i * 24, width: w * GU - 12, height: 18, background: AMB, borderRadius: 8, opacity: ease(f, c(2, 0.15 + i * 0.1), 10) * (1 - grow) }} />)}
      <T x={490} y={690} start={c(1, 0.55)} size={50} color={PINK} w={400}>1 + 1 + 2 = 4</T>
      <T x={490} y={790} start={c(2, 0.7)} size={48} color={AMB} w={760}>1 + 1 + 1 + 2 + 2 + 3 = 10</T>
      {/* the 4 × 10 rectangle */}
      <Svg>
        {grow > 0 && <rect x={RX} y={RY} width={10 * RU} height={4 * RU} fill={C.card} stroke={C.ink} strokeWidth={5} opacity={grow} />}
        {grow > 0 && rx.slice(1, -1).map((x, i) => <line key={`cx${i}`} x1={x} y1={RY} x2={x} y2={RY + 4 * RU * Math.min(1, cuts * 1.4)} stroke={AMB} strokeWidth={5} opacity={grow} />)}
        {grow > 0 && ry.slice(1, -1).map((y, i) => <line key={`cy${i}`} x1={RX} y1={y} x2={RX + 10 * RU * Math.min(1, cuts * 1.4)} y2={y} stroke={PINK} strokeWidth={5} opacity={grow} />)}
        {pa > 0 && <rect x={rx[5] + 4} y={ry[2] + 4} width={COLS[5] * RU - 8} height={2 * RU - 8} fill={PINK} fillOpacity={0.4 * pa} stroke={PINK} strokeWidth={6} strokeOpacity={pa} />}
        {pb > 0 && <rect x={rx[3] + 4} y={ry[1] + 4} width={COLS[3] * RU - 8} height={RU - 8} fill={AMB} fillOpacity={0.4 * pb} stroke={AMB} strokeWidth={6} strokeOpacity={pb} />}
        {fillAll > 0 && <rect x={RX} y={RY} width={10 * RU} height={4 * RU} fill={C.green} fillOpacity={0.22 * fillAll} stroke={C.green} strokeWidth={6} strokeOpacity={fillAll} />}
      </Svg>
      {cuts > 0.3 && COLS.map((w, i) => <div key={`cl${i}`} style={{ position: 'absolute', left: rx[i], top: RY - 62, width: w * RU, textAlign: 'center', fontSize: 48, fontWeight: 900, color: AMB, opacity: ease(f, c(3, 0.6 + i * 0.04), 8) }}>{w}</div>)}
      {cuts > 0.3 && ROWS.map((h, i) => <div key={`rl${i}`} style={{ position: 'absolute', left: RX - 62, top: ry[i] + (h * RU) / 2 - 30, width: 54, textAlign: 'center', fontSize: 48, fontWeight: 900, color: PINK, opacity: ease(f, c(3, 0.7 + i * 0.05), 8) }}>{h}</div>)}
      {showAreas > 0 && ROWS.flatMap((_, r) => COLS.map((_, col) => (
        <div key={`a${r}${col}`} style={{ position: 'absolute', left: rx[col], top: ry[r] + (ROWS[r] * RU) / 2 - 30, width: COLS[col] * RU, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.ink, opacity: showAreas }}>{area(r, col)}</div>
      )))}
      {pa > 0.2 && <T x={1330} y={246} start={c(4, 0.2)} size={64} color={PINK} w={500} out={c(4, 0.55)}>2 × 3 = 6</T>}
      {pb > 0.2 && <T x={1330} y={246} start={c(4, 0.58)} size={64} color={AMB} w={500} out={c(4, 0.92)}>1 × 2 = 2</T>}
      <T x={960} y={250} start={c(5, 0.55)} size={84} color={C.green} w={700} align="center" weight={900}>4 × 10 = 40</T>
    </>
  );
};

const BX = 560, BY = 740; // schematic block
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const d = 5 * ease(f, c(0, 0.15), 40); // depth grows from flat
  const p = mkP({ x: BX, y: BY }, 50);
  const e4 = ease(f, c(1, 0.12), 10);
  const e5 = ease(f, c(1, 0.38), 10);
  const e6 = ease(f, c(1, 0.62), 10);
  const hi = pulse(f, c(0, 0.6), c(0, 0.95));
  return (
    <>
      <Svg>
        <Block F={{ x: BX, y: BY }} s={50} dims={[10, Math.max(0.001, d), 4]} grid={false} />
        {d > 4 && <BoxHi box={[[3, 4.5], [1, 2], [1, 2]]} color={P} o={hi} F={{ x: BX, y: BY }} s={50} />}
        <Seg a={p(0, 0, 0)} b={p(0, 0, 4)} color={G} w={10} o={e4} />
        <Seg a={p(0, 0, 4)} b={p(0, d, 4)} color={P} w={10} o={e5} />
        <Seg a={p(0, 0, 0)} b={p(10, 0, 0)} color={B} w={10} o={e6} />
      </Svg>
      <T x={1000} y={150} start={c(0, 0.3)} size={50} w={500} color={C.muted} style={{ border: `4px solid ${C.muted}`, borderRadius: 999, padding: '0 24px', width: 'auto' }}>not to scale</T>
      <T x={1120} y={290} start={c(1, 0.12)} size={52} color={G}>all lengths on edge 4</T>
      <T x={1120} y={380} start={c(1, 0.38)} size={52} color={P}>all lengths on edge 5</T>
      <T x={1120} y={470} start={c(1, 0.62)} size={52} color={B}>all lengths on edge 6</T>
      <T x={0} y={775} start={c(1, 0.8)} size={52} w={1920} align="center" weight={900}>
        total = (<span style={{ color: G }}>sum for 4</span>) × (<span style={{ color: P }}>sum for 5</span>) × (<span style={{ color: B }}>sum for 6</span>)
      </T>
    </>
  );
};

const TOT20 = (
  <div style={{ display: 'inline-block', border: `7px solid ${G}`, borderRadius: 20, padding: '0 22px', color: G, fontSize: 84, fontWeight: 900, background: C.card }}>20</div>
);

const Four: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const X0 = 140, Y0 = 300, S = 110;
  return (
    <>
      <T x={140} y={190} start={4} size={52} color={G}>the edge of 4</T>
      <CubeRow x={X0} y={Y0} n={4} size={S} color={G} start={4} />
      {f >= c(1, 0) && f < c(2, 0) && <Slide x={X0} y={Y0} size={S} w={2} n={3} from={c(1, 0.08)} to={c(1, 0.9)} color={G} cx={620} cy={300} />}
      {f >= c(2, 0) && f < c(2, 0.5) && <Slide x={X0} y={Y0} size={S} w={3} n={2} from={c(2, 0.08)} to={c(2, 0.45)} color={G} cx={620} cy={300} />}
      {f >= c(2, 0.5) && <Slide x={X0} y={Y0} size={S} w={4} n={1} from={c(2, 0.55)} to={c(2, 0.95)} color={G} cx={620} cy={300} />}
      {f >= c(0, 0) && f < c(1, 0) && <Slide x={X0} y={Y0} size={S} w={1} n={4} from={c(0, 0.15)} to={c(0, 0.95)} color={G} cx={620} cy={300} />}
      <T x={900} y={150} start={c(0, 0.5)} size={60}>1 × 4 places = <b style={{ color: G }}>4</b></T>
      <T x={900} y={250} start={c(1, 0.5)} size={60}>2 × 3 places = <b style={{ color: G }}>6</b></T>
      <T x={900} y={350} start={c(2, 0.3)} size={60}>3 × 2 places = <b style={{ color: G }}>6</b></T>
      <T x={900} y={450} start={c(2, 0.75)} size={60}>4 × 1 place = <b style={{ color: G }}>4</b></T>
      <T x={900} y={600} start={c(3, 0.45)} size={80} w={980}>4 + 6 + 6 + 4 = {TOT20}</T>
    </>
  );
};

const TermDiv: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return <div style={{ width: 130, ...fadeUp(f, start) }}>{children}</div>;
};

const More: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const SZ = 90;
  const terms5 = ['1×5', '2×4', '3×3', '4×2', '5×1'];
  const vals5 = [5, 8, 9, 8, 5];
  const terms6 = ['1×6', '2×5', '3×4', '4×3', '5×2', '6×1'];
  const vals6 = [6, 10, 12, 12, 10, 6];
  const box = (col: string, v: string) => <span style={{ display: 'inline-block', border: `7px solid ${col}`, borderRadius: 20, padding: '0 20px', color: col, fontSize: 76, fontWeight: 900, background: C.card, marginLeft: 12 }}>{v}</span>;
  return (
    <>
      <T x={140} y={160} start={0} size={56} color={G} w={700}>edge 4: {TOT20}</T>
      <CubeRow x={140} y={310} n={5} size={SZ} color={P} start={c(0, 0.05)} />
      <CubeRow x={140} y={570} n={6} size={SZ} color={B} start={c(1, 0.05)} />
      <div style={{ position: 'absolute', left: 760, top: 280, display: 'flex', gap: 28, fontSize: 52, fontWeight: 800, color: P, whiteSpace: 'nowrap' }}>
        {terms5.map((t, i) => <TermDiv key={i} start={c(0, 0.18 + i * 0.09)}>{t}</TermDiv>)}
      </div>
      <T x={760} y={360} start={c(0, 0.5)} size={60} w={1100}>
        {vals5.map((v, i) => <span key={i} style={{ opacity: 1 }}>{i ? ' + ' : ''}{v}</span>)} = {box(P, '35')}
      </T>
      <div style={{ position: 'absolute', left: 760, top: 540, display: 'flex', gap: 28, fontSize: 52, fontWeight: 800, color: B, whiteSpace: 'nowrap' }}>
        {terms6.map((t, i) => <TermDiv key={i} start={c(1, 0.15 + i * 0.08)}>{t}</TermDiv>)}
      </div>
      <T x={760} y={620} start={c(1, 0.45)} size={60} w={1100}>
        {vals6.map((v, i) => <span key={i}>{i ? ' + ' : ''}{v}</span>)} = {box(B, '56')}
      </T>
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const N = (v: string, col: string) => <span style={{ color: col }}>{v}</span>;
  return (
    <>
      <T x={0} y={100} start={c(0, 0.1)} size={100} w={1920} align="center" weight={900}>{N('20', G)} × {N('35', P)} × {N('56', B)}</T>
      <T x={0} y={250} start={c(0, 0.55)} size={100} w={1920} align="center" weight={900}>{N('20', G)} × {N('35', P)} = 700</T>
      <T x={0} y={400} start={c(1, 0.12)} size={100} w={1920} align="center" weight={900}>700 × {N('56', B)}<Rev start={c(1, 0.5)}> = 39200</Rev></T>
      <Badge x={685} y={590} start={c(1, 0.85)} text="D: 39200" />
      <Chime start={c(1, 1)} />
    </>
  );
};

const Mark: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const S = 110, X0 = 140, Y0 = 380;
  const star = (i: number, o: number) => o > 0 && <div key={i} style={{ position: 'absolute', left: X0 + i * S + 22, top: Y0 - 90, fontSize: 70, color: '#f5b50a', opacity: o, transform: `scale(${0.6 + 0.4 * o})` }}>★</div>;
  const s0 = pulse(f, c(1, 0.3), c(1, 0.45));
  const s1 = pulse(f, c(1, 0.5), c(1, 0.65));
  const s2 = ease(f, c(1, 0.7), 8);
  return (
    <>
      <T x={140} y={160} start={c(0, 0.1)} size={56} color={G} w={700}>edge 4: {TOT20}</T>
      <CubeRow x={X0} y={Y0} n={4} size={S} color={G} start={4} numbered />
      {f >= c(1, 0.1) && <div style={{ position: 'absolute', left: X0, top: Y0 - 4, width: 3 * S, height: S + 8, border: `8px solid ${C.ink}`, borderRadius: 18, boxSizing: 'border-box', background: 'rgba(245,159,10,0.25)', opacity: ease(f, c(1, 0.1), 8) }} />}
      {star(0, s0)}{star(1, s1)}{star(2, s2)}
      <T x={760} y={410} start={c(1, 0.15)} size={56} w={1100}>length 3 → <b style={{ color: G }}>3</b> ways to mark</T>
      <T x={140} y={640} start={c(2, 0.25)} size={52} w={1700} weight={800}>sum of lengths = number of <span style={{ color: '#d99a00' }}>marked stretches</span></T>
    </>
  );
};

// ---------- sol2-slide ----------
type TokState = { row: 'top' | 'bot'; i: number }; // i: 1-based cube / spot
const TX = 400, TY = 260, BYY = 560, TS = 110;
const tokPos = (s: TokState, slot: number): [number, number] =>
  s.row === 'top' ? [TX + (s.i - 1) * TS + 17 + slot * 38, TY + TS + 30] : [TX + (s.i - 1) * TS + TS / 2, BYY + TS + 30];
const TokIcon: React.FC<{ kind: number; s?: number }> = ({ kind, s = 40 }) => (
  <svg width={s} height={s} viewBox="-20 -20 40 40" style={{ display: 'block' }}>
    {kind === 0 && <circle r={17} fill="#fff" stroke={G} strokeWidth={6} />}
    {kind === 1 && <polygon points="0,-20 6,-6 20,-6 9,3 13,18 0,10 -13,18 -9,3 -20,-6 -6,-6" fill="#f5b50a" stroke="#c98a00" strokeWidth={2} />}
    {kind === 2 && <rect x={-15} y={-15} width={30} height={30} fill="#fff" stroke={P} strokeWidth={6} rx={5} />}
  </svg>
);
const Slide2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  // keyframes per token: [frame, state]
  const tl: [number, TokState][][] = [
    [[c(0, 0.3), { row: 'top', i: 2 }], [c(1, 0.3), { row: 'top', i: 2 }], [c(2, 0.2), { row: 'bot', i: 2 }], [c(3, 0.0), { row: 'bot', i: 2 }], [c(3, 0.15), { row: 'top', i: 4 }], [c(3, 0.45), { row: 'bot', i: 4 }], [c(4, 0.0), { row: 'bot', i: 4 }]],
    [[c(0, 0.3), { row: 'top', i: 3 }], [c(1, 0.3), { row: 'top', i: 2 }], [c(2, 0.2), { row: 'bot', i: 3 }], [c(3, 0.0), { row: 'bot', i: 3 }], [c(3, 0.15), { row: 'top', i: 4 }], [c(3, 0.45), { row: 'bot', i: 5 }], [c(4, 0.0), { row: 'bot', i: 5 }]],
    [[c(0, 0.3), { row: 'top', i: 3 }], [c(1, 0.3), { row: 'top', i: 2 }], [c(2, 0.2), { row: 'bot', i: 4 }], [c(3, 0.0), { row: 'bot', i: 4 }], [c(3, 0.15), { row: 'top', i: 4 }], [c(3, 0.45), { row: 'bot', i: 6 }], [c(4, 0.0), { row: 'bot', i: 6 }]],
  ];
  // L4: reverse, spots 2, 4, 5 -> first 2, mark 3, last 3
  const rev: TokState[][] = [
    [{ row: 'bot', i: 2 }, { row: 'top', i: 2 }],
    [{ row: 'bot', i: 4 }, { row: 'top', i: 3 }],
    [{ row: 'bot', i: 5 }, { row: 'top', i: 3 }],
  ];
  const dur = 22;
  const posOf = (k: number): [number, number] => {
    const slot = k;
    // build full keyframe path including the reverse
    const path: [number, TokState][] = [...tl[k]];
    path[path.length - 1] = [c(4, 0.0), rev[k][0]];
    path.push([c(4, 0.35), rev[k][0]], [c(4, 0.35) + 24, rev[k][1]]);
    let cur = path[0][1];
    let prev = path[0][1];
    for (let j = 0; j < path.length; j++) {
      const [fr, st] = path[j];
      if (f >= fr) { cur = st; prev = j > 0 ? path[j - 1][1] : st; }
    }
    const idx = path.reduce((a, [fr], j) => (f >= fr ? j : a), 0);
    const fr0 = path[idx][0];
    const dd = idx === 0 ? 0 : ease(f, fr0, idx === path.length - 1 ? 24 : dur);
    const a = tokPos(prev, slot);
    const b = tokPos(cur, slot);
    return [a[0] + (b[0] - a[0]) * dd, a[1] + (b[1] - a[1]) * dd];
  };
  const o = ease(f, c(0, 0.25), 10);
  // stretch overlay on the top row
  const ov = f < c(1, 0.25) ? { l: 2, w: 2 } : f < c(3, 0.1) ? { l: 2, w: 1 } : f < c(3, 0.5) ? { l: 4, w: 1 } : f < c(4, 0.3) ? { l: 4, w: 1 } : { l: 2, w: 2 };
  const ovo = f < c(2, 0.15) ? 1 : f < c(3, 0.1) ? 0 : f < c(3, 0.45) ? 1 : f < c(4, 0.3) ? 0 : ease(f, c(4, 0.6), 10);
  const plus = ease(f, c(2, 0.5), 10);
  return (
    <>
      {/* legend */}
      <div style={{ position: 'absolute', left: 60, top: 240, display: 'flex', flexDirection: 'column', gap: 14, fontSize: 42, fontWeight: 800 }}>
        {['first', 'mark', 'last'].map((w, k) => <div key={w} style={{ display: 'flex', alignItems: 'center', gap: 12, ...fadeUp(f, c(0, 0.05 + k * 0.1)) }}><TokIcon kind={k} s={42} />{w}</div>)}
      </div>
      <CubeRow x={TX} y={TY} n={4} size={TS} color={G} start={4} numbered />
      {range(6).map((i) => (
        <div key={i} style={{ position: 'absolute', left: TX + i * TS + 3, top: BYY + 3, width: TS - 6, height: TS - 6, border: `5px dashed ${i >= 4 ? C.red : '#9aa3b8'}`, borderRadius: 14, boxSizing: 'border-box', color: '#9aa3b8', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 4, opacity: ease(f, c(0, 0.1) + i * 3, 10) }}>{i + 1}</div>
      ))}
      <div style={{ position: 'absolute', left: TX + ov.l * TS - TS + 0, top: TY - 4, width: ov.w * TS, height: TS + 8, border: `8px solid ${C.ink}`, borderRadius: 18, boxSizing: 'border-box', background: 'rgba(245,159,10,0.2)', opacity: ovo }} />
      {range(3).map((k) => {
        const [x, y] = posOf(k);
        return <div key={k} style={{ position: 'absolute', left: x - 20, top: y - 20, opacity: o }}><TokIcon kind={k} /></div>;
      })}
      {/* +0 +1 +2 */}
      {[0, 1, 2].map((k) => (
        <div key={k} style={{ position: 'absolute', left: TX + (1 + k) * TS, top: BYY + TS + 70, width: TS, textAlign: 'center', fontSize: 52, fontWeight: 900, color: k === 0 ? G : k === 1 ? '#c98a00' : P, opacity: plus * (f < c(3, 0.1) ? 1 : 0) }}>+{k}</div>
      ))}
      {[0, 1, 2].map((k) => (
        <div key={`b${k}`} style={{ position: 'absolute', left: TX + (3 + k) * TS, top: BYY + TS + 70, width: TS, textAlign: 'center', fontSize: 52, fontWeight: 900, color: k === 0 ? G : k === 1 ? '#c98a00' : P, opacity: ease(f, c(3, 0.5), 10) * (f < c(4, 0) ? 1 : 0) }}>{k === 0 ? '4' : k === 1 ? '5' : '6'}</div>
      ))}
      <T x={1150} y={250} start={c(3, 0.7)} size={60} w={700}>4 + 2 = 6 spots</T>
      {/* arrows both ways */}
      <svg width={120} height={170} viewBox="0 0 120 170" style={{ position: 'absolute', left: 1180, top: 380, opacity: ease(f, c(4, 0.1), 10) }}>
        <path d="M30 150 L30 24 M10 46 L30 20 L50 46" stroke={G} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M90 20 L90 146 M70 124 L90 150 L110 124" stroke={P} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <T x={1340} y={400} start={c(4, 0.12)} size={46} w={600} color={P}>slide apart</T>
      <T x={1340} y={480} start={c(4, 0.2)} size={46} w={600} color={G}>slide back</T>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {[[340, G, '4 + 2 = 6 spots', 0, 0.2, '6\\times5\\times4', 20], [960, P, '5 + 2 = 7 spots', 1, 0.15, '7\\times6\\times5', 35], [1580, B, '6 + 2 = 8 spots', 1, 0.6, '8\\times7\\times6', 56]].map(([cx, col, hd, i, t, num, v]) => (
        <React.Fragment key={v as number}>
          <T x={(cx as number) - 300} y={140} start={c(i as number, (t as number) - 0.1)} size={48} w={600} align="center" color={col as string}>{hd}</T>
          <T x={(cx as number) - 300} y={225} start={c(i as number, t as number)} w={600} align="center" style={{ display: 'flex', justifyContent: 'center' }}><X tex={`\\dfrac{${num}}{6}=\\textcolor{${col}}{${v}}`} size={66} /></T>
        </React.Fragment>
      ))}
      <T x={0} y={440} start={c(0, 0.6)} size={48} w={1920} align="center" weight={700} color={C.muted}>÷ 6: the same 3 spots can be picked in 3 × 2 × 1 = 6 orders</T>
      <T x={0} y={650} start={c(2, 0.3)} size={80} w={1920} align="center" weight={900}><span style={{ color: G }}>20</span> × <span style={{ color: P }}>35</span> × <span style={{ color: B }}>56</span> = 39200</T>
      <T x={140} y={770} start={c(3, 0.2)} size={46} w={400} color={AMB} style={{ border: `4px solid ${AMB}`, borderRadius: 999, padding: '0 24px', width: 'auto' }}>long edges</T>
      <CubeRow x={500} y={765} n={14} size={64} color={C.muted} start={c(3, 0.3)} />
    </>
  );
};


const TrapCard: React.FC<{ x: number; y: number; start: number; head: string; children: React.ReactNode }> = ({ x, y, start, head, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 345, boxSizing: 'border-box', background: C.card, border: `7px solid ${C.red}`, borderRadius: 30, padding: '8px 30px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...s }}>
      <div style={{ fontSize: 60, fontWeight: 900, color: C.red }}>{head}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const ln = (start: number, size: number, children: React.ReactNode, col: string = C.ink) => (
    <div style={{ fontSize: size, fontWeight: 800, color: col, whiteSpace: 'nowrap', lineHeight: 1.3, ...fadeUp(f, start) }}>{children}</div>
  );
  return (
    <>
      <TrapCard x={50} y={120} start={c(0, 0.05)} head="A · 3150">
        {ln(c(0, 0.4), 52, '10 × 15 × 21 = 3150 boxes')}
        {ln(c(0, 0.6), 48, '4 + 3 + 2 + 1 = 10 on edge 4', C.ink)}
        {ln(c(0, 0.75), 48, '15 and 21 the same way', C.muted)}
      </TrapCard>
      <TrapCard x={990} y={120} start={c(1, 0.05)} head="B · 7000">
        {ln(c(1, 0.3), 48, '1×3 + 2×2 + 3×1 = 10, not 20')}
        {ln(c(1, 0.6), 52, '10 × 20 × 35 = 7000')}
        <div style={{ display: 'flex', alignItems: 'center', gap: 26, marginTop: 6, ...fadeUp(f, c(1, 0.75)) }}>
          <div style={{ position: 'relative', display: 'flex' }}>
            {range(4).map((i) => <div key={i} style={{ width: 54, height: 54, margin: 3, background: G, borderRadius: 9, opacity: i === 3 ? 0.4 : 1 }} />)}
            <div style={{ position: 'absolute', left: 3 * 60 - 2, top: -2, width: 62, height: 62, border: `6px solid ${C.red}`, borderRadius: '50%', boxSizing: 'border-box' }} />
          </div>
          <div style={{ fontSize: 44, fontWeight: 900, color: C.red }}>4th place missed!</div>
        </div>
      </TrapCard>
      <TrapCard x={50} y={490} start={c(2, 0.05)} head="C · 19600">
        {ln(c(2, 0.35), 52, '6 + 10 + 12 = 28')}
        {ln(c(2, 0.5), 44, 'stopped halfway!', C.red)}
        {ln(c(2, 0.7), 52, '20 × 35 × 28 = 19600')}
      </TrapCard>
      <TrapCard x={990} y={490} start={c(3, 0.05)} head="E · 78400">
        {ln(c(3, 0.35), 52, '2 × 20 = 40')}
        {ln(c(3, 0.55), 52, '40 × 35 × 56 = 78400')}
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 4, ...fadeUp(f, c(3, 0.75)) }}>
          <div style={{ display: 'flex' }}>{range(3).map((i) => <div key={i} style={{ width: 46, height: 46, margin: 3, background: G, borderRadius: 8 }} />)}</div>
          <div style={{ fontSize: 44, fontWeight: 900, color: C.red }}>→ ← same stretch</div>
        </div>
      </TrapCard>
    </>
  );
};

const CUBE_F: Pt2 = { x: 480, y: 760 };
const CUBE_S = 90;
const CubeFig: React.FC = () => (
  <>
    <Svg><Block F={CUBE_F} s={CUBE_S} dims={[3, 3, 3]} /></Svg>
    {[[190, 490, G], [330, 730, P], [650, 745, B]].map(([x, y, col], i) => (
      <div key={i} style={{ position: 'absolute', left: (x as number) - 40, top: (y as number) - 45, width: 80, textAlign: 'center', fontSize: 64, fontWeight: 900, color: col as string }}>3</div>
    ))}
  </>
);

const Variant: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <CubeFig />
      <T x={900} y={200} start={c(0, 0.2)} size={50} w={1000}>A 3 × 3 × 3 cube made of unit cubes.</T>
      <T x={900} y={290} start={c(1, 0.1)} size={52} w={980} weight={700} style={{ whiteSpace: 'normal' }}>Sum of the volumes of all the boxes inside it?</T>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <CubeFig />
    <T x={900} y={110} start={6} size={52} w={980} weight={700} style={{ whiteSpace: 'normal' }}>Sum of the volumes of all the boxes inside a 3 × 3 × 3 cube?</T>
    <Countdown scene={scene} seconds={5} x={1380} y={600} tick={TICK} />
  </>
);

const VarAns: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const N = (v: string, col: string) => <span style={{ color: col }}>{v}</span>;
  return (
    <>
      <CubeFig />
      <T x={900} y={110} start={c(0, 0.4)} size={58} w={980}>1 × 3 places = <b style={{ color: G }}>3</b></T>
      <T x={900} y={200} start={c(1, 0.2)} size={58} w={980}>2 × 2 places = <b style={{ color: G }}>4</b></T>
      <T x={900} y={290} start={c(1, 0.45)} size={58} w={980}>3 × 1 place = <b style={{ color: G }}>3</b></T>
      <T x={900} y={400} start={c(1, 0.75)} size={70} w={980} weight={900}>3 + 4 + 3 = {N('10', G)}</T>
      <T x={900} y={540} start={c(2, 0.3)} size={90} w={980} weight={900}>{N('10', G)} × {N('10', P)} × {N('10', B)}<Rev start={c(2, 0.83)}> = 1000</Rev></T>
      <Badge x={940} y={690} start={c(2, 0.85)} text="1000" />
      <Chime start={c(2, 1)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <T x={0} y={150} start={c(0, 0.25)} size={66} w={1920} align="center" weight={900}>add along each edge</T>
      <T x={0} y={260} start={c(0, 0.5)} size={110} w={1920} align="center" weight={900} color={P}>↓</T>
      <T x={0} y={380} start={c(0, 0.6)} size={66} w={1920} align="center" weight={900}>multiply the sums</T>
      <T x={0} y={540} start={c(0, 0.8)} size={100} w={1920} align="center" weight={900}><span style={{ color: G }}>20</span> × <span style={{ color: P }}>35</span> × <span style={{ color: B }}>56</span> = 39200</T>
      <SignOff start={c(1, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-build': Build,
  'sol1-small': Small,
  'sol1-rule': Rule,
  'sol1-four': Four,
  'sol1-more': More,
  'sol1-answer': Answer1,
  'sol2-mark': Mark,
  'sol2-slide': Slide2,
  'sol2-count': Count,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): "Think It's 3150?" + figure A big with edge labels and the example box popping out. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think It\u2019s', <span style={{ color: C.red }}>3150?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 680 }}>
      <svg width={680} height={680} viewBox="130 190 700 700" style={{ position: 'absolute', left: 0, top: 0 }}>
        <Block />
        <BoxHi box={[[0, 2], [0, 3], [2, 4]]} color={P} pop={1} />
      </svg>
      {[[-8, 330, "4", G], [105, 575, "5", P], [495, 565, "6", B]].map(([x, y, t, col], i) => (
        <div key={i} style={{ position: 'absolute', left: x as number, top: (y as number) - 50, fontSize: 84, fontWeight: 900, color: col as string }}>{t}</div>
      ))}
    </div>
  </ThumbFrame>
);
