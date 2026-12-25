import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Check, Choices, Confetti, Mark, Pill } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-dots-under-the-ramp';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const NEUTRAL = '#c9ced6';
const GREEN = C.primary; // under the ramp
const BLUE = '#3c9cf6'; // above the ramp
const RAMP = C.violet;
const RED = C.red;
const CHOICES = ['1764', '1782', '1800', '1818', '1850'];

// ---------- geometry (y grows UP in every figure, equal scale) ----------
const W = (x: number, y: number): Pt => [210 + 15 * x, 800 - 15 * y]; // wide grid
const P = (x: number, y: number): Pt => [120 + 10 * x, 780 - 10 * y]; // panel grid
const T = (x: number, y: number): Pt => [180 + 150 * x, 780 - 150 * y]; // tiny ramp 5 x 3
const V = (x: number, y: number): Pt => [160 + 48 * x, 780 - 48 * y]; // variant 20 x 12

// every test is the whole-number test 100*y < 37*x, never floats
const INSIDE: Pt[] = range(99).flatMap((i) => range(36).map((j): Pt => [i + 1, j + 1]));
const BELOW = INSIDE.filter(([x, y]) => 100 * y < 37 * x);
const ABOVE = INSIDE.filter(([x, y]) => 100 * y > 37 * x);
const EDGE: Pt[] = range(101).flatMap((x) => range(38).map((y): Pt => [x, y])).filter(([x, y]) => x === 0 || x === 100 || y === 0 || y === 37);
const TINY: Pt[] = range(4).flatMap((i) => range(2).map((j): Pt => [i + 1, j + 1]));
const tinyBelow = ([x, y]: Pt) => 5 * y < 3 * x;
const VDOTS: Pt[] = range(19).flatMap((i) => range(11).map((j): Pt => [i + 1, j + 1]));
const vBelow = ([x, y]: Pt) => 20 * y < 12 * x;
const vOn = ([x, y]: Pt) => 20 * y === 12 * x;

const win = (f: number, a: number, b = 1e6) => ease(f, a, 10) * (1 - ease(f, b, 10));
const bump = (f: number, s: number, d = 40) => {
  const t = (f - s) / d;
  return t <= 0 || t >= 1 ? 0 : Math.sin(Math.PI * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- small building blocks ----------
const Dots: React.FC<{ pts: Pt[]; map: (x: number, y: number) => Pt; r: number; fill: string; opacity?: number; dx?: number; dy?: number }> = ({ pts, map, r, fill, opacity = 1, dx = 0, dy = 0 }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity} transform={`translate(${dx} ${dy})`} fill={fill}>
      {pts.map(([x, y]) => {
        const [cx, cy] = map(x, y);
        return <circle key={`${x}-${y}`} cx={cx} cy={cy} r={r} />;
      })}
    </g>
  );

const Line: React.FC<{ a: Pt; b: Pt; color: string; width?: number; p?: number; opacity?: number; dash?: string }> = ({ a, b, color, width = 3, p = 1, opacity = 1, dash }) =>
  p <= 0 || opacity <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={width} strokeLinecap="round" opacity={opacity} strokeDasharray={dash} />
  );

const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; o?: number; color?: string }> = ({ x, y, tex, size = 56, o = 1, color }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)`, color }}>
      <Tex tex={tex} size={size} />
    </div>
  );

const Note: React.FC<{ x: number; y: number; o?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, o = 1, size = 44, color = C.ink, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, background: C.card, borderRadius: 20, padding: '6px 26px', fontSize: size, fontWeight: 800, color, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );

const Label: React.FC<{ x: number; y: number; o?: number; size?: number; color?: string; align?: 'left' | 'center' | 'right'; children: React.ReactNode }> = ({ x, y, o = 1, size = 44, color = C.ink, align = 'left', children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: align === 'center' ? x - 300 : align === 'right' ? x - 600 : x, top: y, width: 600, textAlign: align, opacity: o, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{children}</div>
  );

/** Answer badge with a long label ("B) 1782") and the end-of-line chime. */
const Badge: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: C.green, color: '#fff', borderRadius: 999, padding: '4px 48px', fontSize: 92, fontWeight: 900, transform: `scale(${0.6 + 0.4 * s})`, opacity: s, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
          {children}
        </div>
      )}
    </>
  );
};

// ---------- the big (wide) grid ----------
type WideProps = {
  f: number;
  mode?: 'neutral' | 'split';
  rampEnd?: number; // x where the ramp stops
  rampP?: number; // 0..1 how much of it is drawn
  glow?: number;
  tint?: number; // under-ramp tint
  tintAbove?: number;
  rect?: number; // rectangle progress
  edge?: number; // opacity of the edge dots
  shift?: number; // px the two halves drift apart
  dotsO?: number;
  axes?: number;
};
const Wide: React.FC<WideProps> = ({ f, mode = 'neutral', rampEnd = 99, rampP = 1, glow = 0, tint = 0, tintAbove = 0, rect = 0, edge = 0, shift = 0, dotsO = 1, axes = 1 }) => {
  const nx = 0.346;
  const ny = 0.938;
  return (
    <g>
      <g opacity={axes}>
        <Line a={W(0, 0)} b={W(101, 0)} color={C.muted} width={3} />
        <Line a={W(0, 0)} b={W(0, 38)} color={C.muted} width={3} />
      </g>
      {tint > 0 && <path d={`M ${W(0, 0).join(' ')} L ${W(rampEnd, 0).join(' ')} L ${W(rampEnd, 0.37 * rampEnd).join(' ')} Z`} fill={GREEN} opacity={0.2 * tint} />}
      {tintAbove > 0 && <path d={`M ${W(0, 0).join(' ')} L ${W(100, 37).join(' ')} L ${W(0, 37).join(' ')} Z`} fill={BLUE} opacity={0.2 * tintAbove} />}
      <Poly pts={[W(0, 0), W(100, 0), W(100, 37), W(0, 37)]} color={C.muted} width={4} progress={rect} />
      {glow > 0 && <Line a={W(0, 0)} b={W(rampEnd, 0.37 * rampEnd)} color={RAMP} width={16} opacity={0.3 * glow} p={rampP} />}
      <Line a={W(0, 0)} b={W(rampEnd, 0.37 * rampEnd)} color={RAMP} width={3} p={rampP} />
      <Dots pts={EDGE} map={W} r={3.5} fill={NEUTRAL} opacity={edge} />
      {mode === 'neutral' ? (
        <Dots pts={INSIDE} map={W} r={3.5} fill={NEUTRAL} opacity={dotsO} />
      ) : (
        <>
          <Dots pts={BELOW} map={W} r={3.5} fill={GREEN} opacity={dotsO} dx={shift * nx} dy={shift * ny} />
          <Dots pts={ABOVE} map={W} r={3.5} fill={BLUE} opacity={dotsO} dx={-shift * nx} dy={-shift * ny} />
        </>
      )}
    </g>
  );
};

// ---------- the panel grid (columns) ----------
const Panel: React.FC<{ f: number; dim?: number; cols?: number[]; colO?: number; rect?: number }> = ({ f, dim = 1, cols = [], colO = 1, rect = 1 }) => (
  <g>
    <Poly pts={[P(0, 0), P(100, 0), P(100, 37), P(0, 37)]} color={C.muted} width={3} progress={rect} />
    {cols.map((c) => (
      <rect key={c} x={P(c, 0)[0] - 7} y={P(0, 37)[1]} width={14} height={370} fill={C.amber} opacity={0.22 * colO} />
    ))}
    <Line a={P(0, 0)} b={P(100, 37)} color={RAMP} width={3} />
    <Dots pts={BELOW} map={P} r={2.5} fill={GREEN} opacity={dim} />
    <Dots pts={ABOVE} map={P} r={2.5} fill={BLUE} opacity={0.45 * dim} />
    {cols.map((c) => (
      <Dots key={c} pts={BELOW.filter(([x]) => x === c)} map={P} r={5.5} fill={GREEN} opacity={colO} />
    ))}
  </g>
);

// ---------- the tiny 5 x 3 ramp ----------
const TINY_C: Pt = [555, 555];
const Tiny: React.FC<{ f: number; rampP?: number; colored?: number; dotsR?: number; sides?: boolean; flash?: [number, number, number]; opacity?: number }> = ({ f, rampP = 1, colored = 0, dotsR = 0, sides = true, flash = [0, 0, 0], opacity = 1 }) => (
  <g opacity={opacity}>
    <Poly pts={[T(0, 0), T(5, 0), T(5, 3), T(0, 3)]} color={flash[0] > 0.01 ? C.amber : C.muted} width={5 + 6 * flash[0]} progress={rampP} />
    <Line a={T(0, 0)} b={T(5, 3)} color={flash[1] > 0.01 ? C.amber : RAMP} width={10 + 6 * flash[1]} p={rampP} />
    {TINY.map(([x, y]) => {
      const [cx, cy] = T(x, y);
      const col = colored > 0 ? (tinyBelow([x, y]) ? GREEN : BLUE) : NEUTRAL;
      return <circle key={`${x}-${y}`} cx={cx} cy={cy} r={16 + 8 * flash[2]} fill={col} stroke={flash[2] > 0.01 ? C.amber : 'none'} strokeWidth={5} opacity={ease(f, 4, 10)} />;
    })}
    {sides && (
      <>
        <text x={555} y={300} textAnchor="middle" fontSize={50} fontWeight={900} fill={C.ink} opacity={rampP}>5</text>
        <text x={118} y={575} textAnchor="middle" fontSize={50} fontWeight={900} fill={C.ink} opacity={rampP}>3</text>
      </>
    )}
  </g>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b = bump(f, at(scene, 0, 0.3), 40);
  const a = bump(f, at(scene, 0, 0.5), 40);
  return (
    <>
      <Stage>
        <Wide f={f} tint={b} tintAbove={a} />
      </Stage>
      <Label x={W(72, 9)[0]} y={W(72, 9)[1] - 70} size={150} color={GREEN} align="center" o={ease(f, 8, 12)}>?</Label>
      <Label x={W(25, 28)[0]} y={W(25, 28)[1] - 70} size={150} color={BLUE} align="center" o={ease(f, 8, 12)}>?</Label>
      <Pill x={790} y={130} color={C.violet} style={fadeUp(f, at(scene, 0, 0.78))}>Guess now!</Pill>
    </>
  );
};

const CardText: React.FC<{ scene: Scene; compact?: boolean }> = ({ scene, compact }) => (
  <div style={{ position: 'absolute', left: compact ? 60 : 100, top: compact ? 190 : 150, width: compact ? 1000 : 1720, background: C.card, borderRadius: 32, padding: compact ? '30px 40px' : '40px 56px', fontSize: compact ? 46 : 54, fontWeight: 600, lineHeight: compact ? 1.9 : 1.8, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
    How many points <Tex tex="(x, y)" size={compact ? 50 : 58} /> with <Mark on={at(scene, 1, 0.55)}>integer coordinates</Mark> satisfy{' '}
    <Mark on={at(scene, 2, 0.3)}><span style={{ whiteSpace: 'nowrap' }}><Tex tex="1 \le x \le 99" size={compact ? 50 : 58} /></span></Mark> and{' '}
    <Mark on={at(scene, 3, 0.4)}><span style={{ whiteSpace: 'nowrap' }}><Tex tex="1 \le y < \dfrac{37x}{100}" size={compact ? 50 : 58} /></span></Mark>?
  </div>
);

const Question: SceneComponent = ({ scene }) => (
  <>
    <CardText scene={scene} />
    <Choices x={130} y={600} items={CHOICES} start={(i) => i * 3} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = win(f, at(scene, 1, 0.1), at(scene, 2, 0.1));
  const l2 = ease(f, at(scene, 2, 0.1), 16);
  // inset zoom of column 10 (x 8..12, y 0..4.5), 60 px per unit
  const I = (x: number, y: number): Pt => [330 + 60 * (x - 8), 520 - 60 * y];
  return (
    <>
      <Stage>
        <Wide f={f} rampP={ease(f, at(scene, 0, 0.3), 70)} tint={l2} />
        <rect x={W(10, 0)[0] - 8} y={W(0, 37)[1]} width={16} height={555} fill={C.amber} opacity={0.3 * l1} />
        {l1 > 0 && (
          <g opacity={l1}>
            <rect x={270} y={245} width={800} height={310} rx={24} fill={C.card} stroke={C.line} strokeWidth={3} />
            <Line a={I(7.8, 0)} b={I(12.2, 0)} color={C.muted} width={3} />
            <Line a={I(7.8, 0.37 * 7.8)} b={I(12.2, 0.37 * 12.2)} color={RAMP} width={4} />
            {range(5).flatMap((i) => range(4).map((j) => {
              const x = 8 + i;
              const y = j + 1;
              const [cx, cy] = I(x, y);
              const col = x === 10 ? (100 * y < 37 * x ? GREEN : BLUE) : NEUTRAL;
              return <circle key={`${i}-${j}`} cx={cx} cy={cy} r={x === 10 ? 12 : 8} fill={col} />;
            }))}
            <rect x={I(10, 0)[0] - 14} y={I(10, 4.5)[1]} width={28} height={270} fill={C.amber} opacity={0.2} />
          </g>
        )}
      </Stage>
      <TexAt x={1100} y={100} tex="y = \dfrac{37x}{100}" size={56} o={ease(f, at(scene, 0, 0.75), 14)} color={RAMP} />
      {l1 > 0 && (
        <>
          <Label x={610} y={270} size={48} color={RAMP} o={l1}>ramp height 3.7</Label>
          <Note x={610} y={340} o={ease(f, at(scene, 1, 0.55), 12)} color={GREEN} size={48}>x = 10: 3 dots</Note>
        </>
      )}
      <Label x={196} y={752} size={48} color={C.ink} align="right" o={l2}>x = 1</Label>
      <Label x={1724} y={752} size={48} color={C.ink} o={l2}>x = 99</Label>
    </>
  );
};

const makeTry = (): SceneComponent => ({ scene }) => {
  return (
    <>
      <CardText scene={{ ...scene, lines: scene.lines.map((l) => ({ ...l, from: 0 })) } as Scene} compact />
      <Countdown scene={scene} seconds={5} x={1440} y={520} tick={TICK} />
    </>
  );
};
const Try1 = makeTry();

const Box: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const edgeO = ease(f, at(scene, 1, 0.5), 12) * (1 - ease(f, at(scene, 2, 0.2), 14));
  const rampP = ease(f, 0, 20);
  const l3 = ease(f, at(scene, 3, 0.3), 14);
  return (
    <>
      <Stage>
        <Wide f={f} rampEnd={100} rampP={rampP} rect={ease(f, at(scene, 1, 0.45), 40)} edge={edgeO} />
        {l3 > 0 && (
          <g opacity={l3}>
            <path opacity={1 - ease(f, at(scene, 4, 0.1), 10)} d={`M ${W(1, 0)[0]} 230 L ${W(1, 0)[0]} 218 L ${W(99, 0)[0]} 218 L ${W(99, 0)[0]} 230`} stroke={C.ink} strokeWidth={5} fill="none" />
            <path opacity={1 - ease(f, at(scene, 4, 0.1), 10)} d={`M 1735 ${W(0, 1)[1]} L 1747 ${W(0, 1)[1]} L 1747 ${W(0, 36)[1]} L 1735 ${W(0, 36)[1]}`} stroke={C.ink} strokeWidth={5} fill="none" />
          </g>
        )}
      </Stage>
      <TexAt x={520} y={100} tex="x = 100:\ y = \dfrac{37 \times 100}{100} = 37" size={56} o={win(f, at(scene, 0, 0.2), at(scene, 1, 0.1))} />
      <Label x={W(50, 37)[0]} y={175} size={52} align="center" o={ease(f, at(scene, 1, 0.55), 12) * (1 - l3) * (1 - win(f, at(scene, 2, 0.4), at(scene, 3, 0.1)))}>100</Label>
      <Label x={1760} y={W(0, 18.5)[1] - 28} size={52} o={ease(f, at(scene, 1, 0.55), 12) * (1 - l3)}>37</Label>
      <Note x={260} y={118} o={win(f, at(scene, 2, 0.4), at(scene, 3, 0.1))} size={44}>under the ramp, y is less than 37, so y ≤ 36</Note>
      <Label x={W(50, 37)[0]} y={150} size={48} align="center" o={l3 * (1 - ease(f, at(scene, 4, 0.1), 10))} color={C.ink}>x: 1 to 99</Label>
      <Label x={1770} y={W(0, 18.5)[1] - 50} size={48} o={l3 * (1 - ease(f, at(scene, 4, 0.1), 10))}>y: 1<br />to 36</Label>
      <TexAt x={260} y={108} tex="99 \times 36 = 3564" size={62} o={ease(f, at(scene, 4, 0.3), 14)} />
      <Note x={900} y={118} o={ease(f, at(scene, 4, 0.55), 14)} size={44} color={C.muted}>dots inside</Note>
    </>
  );
};

const Turn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut = ease(f, at(scene, 5, 0), 12);
  const rampP = ease(f, 4, 26);
  // L1: the tracing lifts and turns; L3: the coloured dots turn again
  const turnA = ease(f, at(scene, 1, 0.2), at(scene, 1, 0.85) - at(scene, 1, 0.2));
  const turnB = ease(f, at(scene, 3, 0.08), at(scene, 3, 0.5) - at(scene, 3, 0.08));
  const lift = Math.sin(Math.PI * turnA);
  const trace = ease(f, at(scene, 1, 0.05), 10);
  const fl = (s: number): number => bump(f, s, 24);
  const flash: [number, number, number] = [fl(at(scene, 2, 0.12)), fl(at(scene, 2, 0.4)), fl(at(scene, 2, 0.66))];
  const colored = ease(f, at(scene, 3, 0.02), 8);
  const l4 = 1 - ease(f, at(scene, 4, 0), 10); // plain green and blue dots for 'below 4' / 'above 4'
  const arcs = ease(f, at(scene, 3, 0.62), 16);
  const arc = (a: Pt, b: Pt, k: number) => {
    const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const d: Pt = [b[0] - a[0], b[1] - a[1]];
    const L = Math.hypot(d[0], d[1]);
    const c: Pt = [m[0] + (-d[1] / L) * k, m[1] + (d[0] / L) * k];
    return `M ${a[0]} ${a[1]} Q ${c[0]} ${c[1]} ${b[0]} ${b[1]}`;
  };
  const tinyO = 1 - cut;
  return (
    <>
      <Stage>
        <g opacity={tinyO}>
          <Tiny f={f} rampP={rampP} colored={colored} flash={flash} />
          {/* the tracing */}
          {trace > 0 && turnB < 0.001 && (
            <g opacity={trace * 0.9} transform={`translate(0 ${-30 * lift}) rotate(${180 * turnA} ${TINY_C[0]} ${TINY_C[1]})`}>
              <Poly pts={[T(0, 0), T(5, 0), T(5, 3), T(0, 3)]} color={C.ink} width={5} dashed fill={C.ink} fillOpacity={0.05} />
              <Line a={T(0, 0)} b={T(5, 3)} color={C.ink} width={6} dash="14 10" />
              {TINY.map(([x, y]) => (
                <circle key={`${x}-${y}`} cx={T(x, y)[0]} cy={T(x, y)[1]} r={10} fill="none" stroke={C.ink} strokeWidth={5} />
              ))}
              <path d="M 270 400 L 270 350 M 250 372 L 270 348 L 290 372" stroke={RED} strokeWidth={7} fill="none" strokeLinecap="round" />
              <text x={330} y={392} fontSize={44} fontWeight={900} fill={RED}>UP</text>
            </g>
          )}
          {colored * l4 > 0 && (
            <g opacity={l4} transform={`rotate(${180 * turnB} ${TINY_C[0]} ${TINY_C[1]})`}>
              {TINY.map(([x, y]) => (
                <circle key={`${x}-${y}`} cx={T(x, y)[0]} cy={T(x, y)[1]} r={9} fill={tinyBelow([x, y]) ? GREEN : BLUE} stroke="#fff" strokeWidth={4} />
              ))}
            </g>
          )}
          {arcs * l4 > 0 && (
            <g opacity={arcs * l4} fill="none" stroke={C.ink} strokeWidth={5} strokeDasharray="12 9" strokeLinecap="round">
              <path d={arc(T(2, 1), T(3, 2), 60)} />
              <path d={arc(T(4, 1), T(1, 2), -60)} />
            </g>
          )}
        </g>
        <g opacity={cut}>
          <Wide f={f} mode="split" rampEnd={100} rect={1} axes={1} />
        </g>
      </Stage>
      <Note x={1030} y={300} o={ease(f, at(scene, 0, 0.45), 12) * tinyO} size={46}>tiny ramp</Note>
      <Note x={1030} y={450} o={ease(f, at(scene, 4, 0.2), 12) * tinyO} size={64} color={GREEN}>below 4</Note>
      <Note x={1030} y={570} o={ease(f, at(scene, 4, 0.55), 12) * tinyO} size={64} color={BLUE}>above 4</Note>
      <Pill x={700} y={130} color={C.amber} style={{ fontSize: 64, ...fadeUp(f, at(scene, 5, 0.75)) }}>It's a tie!</Pill>
    </>
  );
};

const Check1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const I = (u: number, v: number): Pt => [520 + 190 * u, 400 - 190 * v];
  const l1 = win(f, at(scene, 1, 0.05), at(scene, 2, 0));
  const chip = (i: number, label: string) => {
    // L3 row chips glide right on L4, then the multiples of 100 take their place
    const g = ease(f, at(scene, 4, 0.02), at(scene, 4, 0.4) - at(scene, 4, 0.02));
    return (
      <div key={i} style={{ position: 'absolute', left: lerp(440 + i * 110, 1010 + i * 76, g), top: 120, width: 64, height: 76, borderRadius: 16, background: C.violetSoft, color: C.violet, fontSize: 56, fontWeight: 900, textAlign: 'center', lineHeight: '76px', opacity: win(f, at(scene, 3, 0.3), at(scene, 4, 0.45)) }}>
        {label}
      </div>
    );
  };
  const l3 = win(f, at(scene, 3, 0.05), at(scene, 4, 0.42));
  const m = ease(f, at(scene, 4, 0.42), 12);
  return (
    <>
      <Stage>
        <Wide f={f} mode="split" rampEnd={100} rect={1} glow={ease(f, 0, 10) * (1 - ease(f, at(scene, 1, 0), 10))} />
        {ease(f, at(scene, 0, 0.45), 10) * (1 - ease(f, at(scene, 1, 0), 10)) > 0 && (
          <circle cx={W(60, 22.2)[0]} cy={W(60, 22.2)[1]} r={46} fill="none" stroke={C.amber} strokeWidth={6} strokeDasharray="14 10" opacity={ease(f, at(scene, 0, 0.45), 10) * (1 - ease(f, at(scene, 1, 0), 10))} />
        )}
        {l1 > 0 && (
          <g opacity={l1}>
            <circle cx={W(27, 10)[0]} cy={W(27, 10)[1]} r={13} fill="none" stroke={C.amber} strokeWidth={5} />
            <rect x={270} y={245} width={640} height={310} rx={24} fill={C.card} stroke={C.line} strokeWidth={3} />
            <Line a={I(-1.2, -0.15 - 0.37 * 1.2)} b={I(1.6, -0.15 + 0.37 * 1.6)} color={RAMP} width={5} />
            <circle cx={I(0, 0)[0]} cy={I(0, 0)[1]} r={16} fill={BLUE} />
            <Line a={I(0, -0.15)} b={I(0, -0.02)} color={C.amber} width={4} />
          </g>
        )}
      </Stage>
      <Note x={260} y={118} o={win(f, at(scene, 0, 0.5), at(scene, 1, 0))} size={48} color={C.amber}>ON the ramp?</Note>
      <TexAt x={520} y={100} tex="\dfrac{37 \times 27}{100} = 9.99" size={56} o={win(f, at(scene, 1, 0.3), at(scene, 2, 0))} />
      <Label x={290} y={265} size={48} color={BLUE} o={l1}>dot: 10</Label>
      <Label x={585} y={455} size={48} color={RAMP} o={l1}>ramp: 9.99</Label>
      <Label x={290} y={505} size={32} color={C.muted} o={l1}>not to scale</Label>
      <TexAt x={260} y={100} tex="y = \dfrac{37x}{100}\ \text{must be whole, so 100 divides } 37 \times x" size={48} o={win(f, at(scene, 2, 0.1), at(scene, 3, 0))} />
      <div style={{ position: 'absolute', left: 260, top: 120, opacity: l3, fontSize: 56 }}>
        <Tex tex="100 =" size={56} />
      </div>
      {['2', '2', '5', '5'].map((c, i) => chip(i, c))}
      {[0, 1, 2].map((i) => (
        <div key={`x${i}`} style={{ position: 'absolute', left: 440 + i * 110 + 64, top: 120, width: 46, textAlign: 'center', lineHeight: '76px', fontSize: 48, fontWeight: 900, color: C.ink, opacity: l3 * (1 - ease(f, at(scene, 4, 0.02), 6)) }}>×</div>
      ))}
      <Label x={1010} y={128} size={52} color={C.ink} o={l3}>37</Label>
      <Pill x={1100} y={118} color={C.violet} style={{ opacity: l3, fontSize: 40 }}>prime</Pill>
      <Note x={1380} y={118} o={l3} size={40}>no 2 or 5 in it</Note>
      <TexAt x={260} y={108} tex="x = 100,\ 200,\ 300,\ \dots" size={56} o={m} />
      <Note x={1130} y={118} o={ease(f, at(scene, 4, 0.7), 12)} size={52} color={RED}>
        <Tex tex="x \le 99" size={56} color={RED} />
      </Note>
      {ease(f, at(scene, 4, 0.7), 12) > 0 && (
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} viewBox="0 0 1920 1080">
          <line x1={260} y1={150} x2={925} y2={150} stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={ease(f, at(scene, 4, 0.7), 12)} />
        </svg>
      )}
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sep = ease(f, at(scene, 0, 0.45), 30) * 7;
  return (
    <>
      <Stage>
        <Wide f={f} mode="split" rampEnd={100} rect={1} shift={sep} />
      </Stage>
      <Note x={260} y={118} o={ease(f, 6, 12) * (1 - ease(f, at(scene, 1, 0), 10))} size={48}>on the ramp: 0</Note>
      <TexAt x={260} y={108} tex="3564 \div 2 = 1782" size={62} o={ease(f, at(scene, 1, 0.45), 14)} />
      <Badge x={1360} y={110} start={at(scene, 1, 0.97)}>B) 1782</Badge>
      <Confetti x={1620} y={170} start={at(scene, 1, 0.97)} seed={7} />
    </>
  );
};

const RowT: React.FC<{ x: number; y: number; tex: string; pill?: string; o: number; pillColor?: string; size?: number }> = ({ x, y, tex, pill, o, pillColor = C.primary, size = 56 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 26, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} />
      {pill && <div style={{ background: pillColor, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 42, fontWeight: 900 }}>{pill}</div>}
    </div>
  );

const Heights: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sweep = Math.round(lerp(1, 30, ease(f, at(scene, 0, 0.1), at(scene, 0, 0.85) - at(scene, 0, 0.1))));
  const c1 = at(scene, 1, 0);
  const c2 = at(scene, 2, 0);
  const col = f < c1 ? sweep : f < c2 ? 30 : 70;
  const both = f >= at(scene, 3, 0);
  const cols = both ? [30, 70] : [col];
  const tick = (c: number, o: number) => (
    <g opacity={o}>
      <Line a={P(c, 0)} b={P(c, 0.37 * c)} color={C.ink} width={4} dash="8 6" />
    </g>
  );
  return (
    <>
      <Stage>
        <Panel f={f} cols={cols} />
        {tick(30, ease(f, at(scene, 1, 0.1), 10))}
        {tick(70, ease(f, at(scene, 2, 0.1), 10))}
      </Stage>
      <RowT x={1160} y={170} tex="\dfrac{37 \times 30}{100} = 11.1" pill="11 dots" o={ease(f, at(scene, 1, 0.3), 14)} />
      <RowT x={1160} y={350} tex="\dfrac{37 \times 70}{100} = 25.9" pill="25 dots" o={ease(f, at(scene, 2, 0.3), 14)} />
      <RowT x={1160} y={540} tex="11 + 25 = 36" o={ease(f, at(scene, 3, 0.1), 14)} size={62} />
      <Note x={1160} y={650} o={ease(f, at(scene, 3, 0.7), 12)} color={C.amber} size={48}>luck?</Note>
    </>
  );
};

const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const snap = ease(f, at(scene, 1, 0.4), 22);
  const BY = 745;
  const bar = (x: number, h: number, whole: number, bit: string) => {
    const top = BY - 16 * h;
    const wTop = BY - 16 * whole;
    const dir = x < 400 ? -1 : 1;
    const bh = Math.max(wTop - top, 8);
    return (
      <g>
        <rect x={x - 45} y={wTop} width={90} height={BY - wTop} fill={GREEN} opacity={0.85} />
        <rect x={x - 45 + dir * snap * 130} y={wTop - bh - snap * 20} width={90} height={bh} fill={RED} opacity={0.9} />
        <text x={x + dir * 130} y={wTop - bh - snap * 20 - 14} textAnchor="middle" fontSize={48} fontWeight={900} fill={RED} opacity={snap}>{bit}</text>
      </g>
    );
  };
  const d1 = at(scene, 2, 0.2);
  return (
    <>
      <Stage>
        <Line a={[160, BY]} b={[700, BY]} color={C.muted} width={4} />
        {bar(280, 11.1, 11, '0.1')}
        {bar(520, 25.9, 25, '0.9')}
      </Stage>
      <Label x={280} y={BY - 16 * 11.1 - 60} size={48} align="center" o={ease(f, at(scene, 0, 0.5), 12)}>11.1</Label>
      <Label x={520} y={BY - 16 * 25.9 - 60} size={48} align="center" o={ease(f, at(scene, 0, 0.5), 12)}>25.9</Label>
      <Label x={280} y={758} size={48} align="center" o={ease(f, at(scene, 0, 0.1), 12)}>x = 30</Label>
      <Label x={520} y={758} size={48} align="center" o={ease(f, at(scene, 0, 0.1), 12)}>x = 70</Label>
      <Note x={650} y={560} o={win(f, at(scene, 1, 0.1), at(scene, 2, 0.3))} size={48} color={RED}>not whole</Note>
      <RowT x={880} y={130} tex="30 + 70 = 100" o={win(f, at(scene, 0, 0.05), at(scene, 2, 0))} />
      <RowT x={880} y={225} tex="\dfrac{37 \times 30}{100} + \dfrac{37 \times 70}{100} = \dfrac{37 \times 100}{100}" o={win(f, at(scene, 0, 0.35), at(scene, 2, 0))} size={48} />
      <RowT x={880} y={370} tex="11.1 + 25.9 = 37" o={ease(f, at(scene, 0, 0.75), 14)} />
      <RowT x={880} y={450} tex="0 < \text{each bit} < 1" o={win(f, d1, at(scene, 3, 0))} />
      <RowT x={880} y={535} tex="0 < \text{sum} < 2" pill="whole" o={win(f, at(scene, 2, 0.45), at(scene, 3, 0))} pillColor={C.violet} />
      <RowT x={880} y={lerp(705, 450, ease(f, at(scene, 3, 0), 12))} tex="0.1 + 0.9 = 1" o={ease(f, at(scene, 2, 0.8), 14)} />
      <RowT x={880} y={620} tex="37 - 11 - 25 = \text{whole}" o={win(f, at(scene, 2, 0.6), at(scene, 3, 0))} size={52} />
      <RowT x={880} y={540} tex="37 - 1 = 36" o={ease(f, at(scene, 3, 0.1), 14)} size={62} />
      <Note x={880} y={650} o={ease(f, at(scene, 3, 0.45), 14)} size={48} color={C.violet}>columns x and 100 − x: 36 dots</Note>
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dimEnd = 1 - ease(f, at(scene, 4, 0), 14);
  const arc = (k: number, p: number, w: number, o: number) => {
    const x1 = P(k, 0)[0];
    const x2 = P(100 - k, 0)[0];
    const rx = (x2 - x1) / 2;
    const ry = 0.3 * rx;
    return (
      <path key={k} d={`M ${x1} 405 A ${rx} ${ry} 0 0 1 ${x2} 405`} fill="none" stroke={RAMP} strokeWidth={w} opacity={o} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    );
  };
  const pairs = [at(scene, 0, 0.22), at(scene, 0, 0.42), at(scene, 0, 0.62)];
  const col50 = ease(f, at(scene, 2, 0.1), 12);
  return (
    <>
      <div style={{ opacity: dimEnd }}>
        <Stage>
          <Panel f={f} cols={[50]} colO={col50} />
          {range(46).map((i) => arc(i + 4, 1, 2, 0.25 * ease(f, at(scene, 0, 0.7) + i * 1.2, 10)))}
          {[1, 2, 3].map((k, i) => arc(k, ease(f, pairs[i], 18), 5, 1))}
        </Stage>
        <RowT x={1180} y={120} tex="1 + 99 = 100" o={ease(f, pairs[0], 12)} size={50} />
        <RowT x={1180} y={190} tex="2 + 98 = 100" o={ease(f, pairs[1], 12)} size={50} />
        <RowT x={1180} y={260} tex="\dots" o={ease(f, pairs[2] - 6, 12)} size={50} />
        <RowT x={1180} y={330} tex="49 + 51 = 100" o={ease(f, at(scene, 0, 0.82), 12)} size={50} />
        <RowT x={1180} y={420} tex="49 \times 36 = 1764" o={ease(f, at(scene, 1, 0.45), 14)} size={52} />
        <RowT x={1180} y={510} tex="\dfrac{37 \times 50}{100} = 18.5" pill="18 dots" o={ease(f, at(scene, 2, 0.5), 14)} size={52} />
        <RowT x={1180} y={650} tex="1764 + 18 = 1782" o={ease(f, at(scene, 3, 0.4), 14)} size={62} />
        <Check x={1180} y={745} start={at(scene, 3, 0.7)}>It matches!</Check>
        <Sequence from={at(scene, 3, 0.92)} durationInFrames={60} layout="none">
          <Audio src={CHIME} volume={0.3} />
        </Sequence>
      </div>
      {[['Turn the grid', 'you can draw the rectangle', 0.12, 0], ['Pair the columns', 'you have a list to add', 0.45, 1]].map(([h, s, t, k]) => (
        <div key={h as string} style={{ position: 'absolute', left: 130 + (k as number) * 900, top: 260, width: 800, height: 330, background: C.card, borderRadius: 36, boxShadow: '0 10px 40px rgba(30,40,80,0.10)', padding: '48px 50px', ...fadeUp(f, at(scene, 4, t as number)) }}>
          <div style={{ fontSize: 60, fontWeight: 900, color: k ? BLUE : GREEN }}>{h as string}</div>
          <div style={{ fontSize: 52, fontWeight: 800, marginTop: 24 }}>when {s as string}</div>
        </div>
      ))}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cur = f < at(scene, 1) ? 0 : f < at(scene, 2) ? 2 : f < at(scene, 3) ? 3 : 4;
  const s2 = at(scene, 2, 0.3);
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 120, display: 'flex', gap: 22 }}>
        {CHOICES.map((c, i) => (
          <div key={c} style={{ background: i === cur ? RED : C.card, color: i === cur ? '#fff' : C.ink, opacity: i === cur ? 1 : 0.5, borderRadius: 18, padding: '10px 28px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.7, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}
          </div>
        ))}
      </div>
      <Stage>
        <Panel f={f} dim={1} />
        {/* A: column 50 hollow */}
        {win(f, at(scene, 0, 0.4), at(scene, 1)) > 0 && (
          <g opacity={win(f, at(scene, 0, 0.4), at(scene, 1))} fill="none" stroke={RED} strokeWidth={4}>
            {range(18).map((i) => <circle key={i} cx={P(50, i + 1)[0]} cy={P(50, i + 1)[1]} r={6} />)}
            <rect x={P(50, 0)[0] - 10} y={P(0, 37)[1] - 6} width={20} height={382} strokeDasharray="10 8" />
          </g>
        )}
        {/* C: column 50 really holds 18, not 36 */}
        {win(f, at(scene, 1, 0.3), at(scene, 2)) > 0 && (
          <g opacity={win(f, at(scene, 1, 0.3), at(scene, 2))}>
            <rect x={P(50, 0)[0] - 8} y={P(0, 37)[1]} width={16} height={370} fill={C.amber} opacity={0.3} />
            {range(36).map((i) => <circle key={i} cx={P(50, i + 1)[0]} cy={P(50, i + 1)[1]} r={5} fill={i < 18 ? GREEN : 'none'} stroke={i < 18 ? 'none' : RED} strokeWidth={3} />)}
          </g>
        )}
        {/* D: column x = 100, y 1..36 */}
        {win(f, at(scene, 2, 0.35), at(scene, 3)) > 0 && (
          <g opacity={win(f, at(scene, 2, 0.35), at(scene, 3))}>
            {range(36).map((i) => <circle key={i} cx={P(100, i + 1)[0]} cy={P(100, i + 1)[1]} r={5.5} fill={RED} />)}
          </g>
        )}
        {/* E: the triangle as an area */}
        {ease(f, at(scene, 3, 0.4), 18) > 0 && (
          <path d={`M ${P(0, 0).join(' ')} L ${P(100, 0).join(' ')} L ${P(100, 37).join(' ')} Z`} fill={C.amber} opacity={0.35 * ease(f, at(scene, 3, 0.4), 18)} />
        )}
      </Stage>
      <RowT x={1180} y={300} tex="49 \times 36 = 1764" o={win(f, at(scene, 0, 0.5), at(scene, 1))} size={52} />
      <Note x={1180} y={390} o={win(f, at(scene, 0, 0.6), at(scene, 1))} size={42} color={RED}>column 50 left out</Note>
      <RowT x={1180} y={300} tex="50 \times 36 = 1800" o={win(f, at(scene, 1, 0.25), at(scene, 2))} size={52} />
      <Note x={1180} y={390} o={win(f, at(scene, 1, 0.5), at(scene, 2))} size={42} color={RED}>column 50: 18 dots, not 36</Note>
      <RowT x={1180} y={300} tex="1782 + 36 = 1818" o={win(f, s2 - 10, at(scene, 3))} size={52} />
      <Note x={1180} y={390} o={win(f, at(scene, 2, 0.6), at(scene, 3))} size={42} color={RED}>x stops at 99</Note>
      <RowT x={1180} y={300} tex="\dfrac{100 \times 37}{2} = 1850" o={ease(f, at(scene, 3, 0.35), 14)} size={52} />
      <Note x={1180} y={450} o={ease(f, at(scene, 3, 0.65), 14)} size={42} color={RED}>area ≠ dots</Note>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <div style={{ position: 'absolute', left: 100, top: 190, width: 1720, background: C.card, borderRadius: 32, padding: '40px 56px', fontSize: 54, fontWeight: 600, lineHeight: 1.8, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
    How many points <Tex tex="(x, y)" size={58} /> with integer coordinates satisfy{' '}
    <Mark on={at(scene, 0, 0.55)}><span style={{ whiteSpace: 'nowrap' }}><Tex tex="1 \le x \le 19" size={58} /></span></Mark> and{' '}
    <Mark on={at(scene, 1, 0.25)}><span style={{ whiteSpace: 'nowrap' }}><Tex tex="1 \le y < \dfrac{12x}{20}" size={58} /></span></Mark>?
  </div>
);

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 200, width: 1000, background: C.card, borderRadius: 32, padding: '30px 40px', fontSize: 46, fontWeight: 600, lineHeight: 1.9, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        How many points <Tex tex="(x, y)" size={50} /> with integer coordinates satisfy <span style={{ whiteSpace: 'nowrap' }}><Tex tex="1 \le x \le 19" size={50} /></span> and <span style={{ whiteSpace: 'nowrap' }}><Tex tex="1 \le y < \dfrac{12x}{20}" size={50} /></span>?
      </div>
      <Countdown scene={scene} seconds={5} x={1440} y={520} tick={TICK} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ramp = [at(scene, 2, 0.5), at(scene, 2, 0.68), at(scene, 2, 0.84)];
  const on: Pt[] = [[5, 3], [10, 6], [15, 9]];
  const gone = ease(f, at(scene, 3, 0.15), 16);
  const split = ease(f, at(scene, 4, 0.1), 12);
  return (
    <>
      <Stage>
        <Poly pts={[V(0, 0), V(20, 0), V(20, 12), V(0, 12)]} color={C.muted} width={4} progress={ease(f, 0, 20)} />
        <Line a={V(0, 0)} b={V(20, 12)} color={RAMP} width={3 + 7 * bump(f, at(scene, 1, 0.3), 40)} />
        {VDOTS.map(([x, y]) => {
          const isOn = vOn([x, y]);
          const idx = on.findIndex(([a, b]) => a === x && b === y);
          const red = isOn && f >= ramp[idx];
          const col = red ? RED : split > 0 && !isOn ? (vBelow([x, y]) ? GREEN : BLUE) : NEUTRAL;
          const [cx, cy] = V(x, y);
          const op = red ? 1 - gone : 1;
          return <circle key={`${x}-${y}`} cx={cx} cy={cy} r={red ? 14 : 8} fill={col} opacity={op} />;
        })}
      </Stage>
      <Label x={V(10, 12)[0]} y={130} size={48} align="center" o={win(f, at(scene, 0, 0.2), at(scene, 4, 0.9))}>20</Label>
      <Label x={140} y={V(0, 6)[1] - 28} size={48} align="right" o={win(f, at(scene, 0, 0.2), at(scene, 4, 0.9))}>12</Label>
      <RowT x={1180} y={140} tex="19 \times 11 = 209" o={ease(f, at(scene, 0, 0.55), 14)} />
      <Note x={1180} y={240} o={ease(f, at(scene, 1, 0.1), 12)} size={46} color={RED}>209 is odd</Note>
      <Note x={1180} y={330} o={ease(f, at(scene, 1, 0.5), 12)} size={42}>can't split evenly</Note>
      <RowT x={1180} y={410} tex="\dfrac{12x}{20} = \dfrac{3x}{5}" o={ease(f, at(scene, 2, 0.12), 14)} size={52} />
      <RowT x={1180} y={545} tex="x = 5,\ 10,\ 15" o={ease(f, at(scene, 2, 0.45), 14)} size={52} />
      <RowT x={1180} y={640} tex="209 - 3 = 206" o={ease(f, at(scene, 3, 0.35), 14)} size={52} />
      <RowT x={1180} y={735} tex="206 \div 2 = 103" o={ease(f, at(scene, 4, 0.25), 14)} size={52} />
      <Badge x={560} y={70} start={at(scene, 4, 0.96)}>103</Badge>
      <Confetti x={690} y={125} start={at(scene, 4, 0.96)} seed={5} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const turn = ease(f, at(scene, 0, 0.35), at(scene, 0, 0.8) - at(scene, 0, 0.35));
  const cardOut = 1 - ease(f, at(scene, 2, 0.05), 12);
  return (
    <>
      <div style={{ opacity: cardOut }}>
        <Stage>
          <Poly pts={[T(0, 0), T(5, 0), T(5, 3), T(0, 3)]} color={C.muted} width={5} />
          <Line a={T(0, 0)} b={T(5, 3)} color={RAMP} width={10} />
          <g transform={`rotate(${180 * turn} ${TINY_C[0]} ${TINY_C[1]})`}>
            {TINY.map(([x, y]) => <circle key={`${x}-${y}`} cx={T(x, y)[0]} cy={T(x, y)[1]} r={16} fill={tinyBelow([x, y]) ? GREEN : BLUE} />)}
          </g>
        </Stage>
        <div style={{ position: 'absolute', left: 960, top: 270, width: 920, ...fadeUp(f, at(scene, 1, 0.1)) }}>
          <div style={{ background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
            <span style={{ color: RED }}>1.</span> Take out dots ON the diagonal
          </div>
        </div>
        <div style={{ position: 'absolute', left: 960, top: 440, width: 920, ...fadeUp(f, at(scene, 1, 0.55)) }}>
          <div style={{ background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
            <span style={{ color: GREEN }}>2.</span> Halve the rest
          </div>
        </div>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-box': Box,
  'sol1-turn': Turn,
  'sol1-check': Check1,
  'sol1-answer': Answer1,
  'sol2-heights': Heights,
  'sol2-pairs': Pairs,
  'sol2-total': Total,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the tiny 5 x 3 ramp, all dots one colour, a "?" on each side; no count, no tie.
const TH = (x: number, y: number): Pt => [40 + 120 * x, 500 - 120 * y];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Which side', <span key="w" style={{ color: C.red }}>wins?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Poly pts={[TH(0, 0), TH(5, 0), TH(5, 3), TH(0, 3)]} color={C.muted} width={6} progress={1} />
      <Line a={TH(0, 0)} b={TH(5, 3)} color={RAMP} width={8} />
      {TINY.map(([x, y]) => <circle key={`${x}-${y}`} cx={TH(x, y)[0]} cy={TH(x, y)[1]} r={12} fill="#7d8594" />)}
      <text x={TH(0.5, 2.55)[0]} y={TH(0.5, 2.55)[1] + 30} fontSize={90} fontWeight={900} textAnchor="middle" fill={C.ink}>?</text>
      <text x={TH(4.5, 0.45)[0]} y={TH(4.5, 0.45)[1] + 30} fontSize={90} fontWeight={900} textAnchor="middle" fill={C.ink}>?</text>
    </svg>
  </ThumbFrame>
);
