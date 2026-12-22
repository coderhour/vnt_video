import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-seven-digit-code';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// Digit colours are fixed for the whole video.
const DC: Record<number, string> = { 1: '#0cc281', 2: '#7b61ff', 3: '#f59e0b', 4: '#3b82f6' };
const INK = '#333333';
const S = 140;
const G = 22;
const sx = (i: number, x0: number, s = S, g = G) => x0 + i * (s + g);
const digitsOf = (s: string) => s.split('').map(Number);
const alt = (a: number, b: number) => [a, b, a, b, a, b, a];
const bump = (f: number, a: number) => ease(f, a, 5) * (1 - ease(f, a + 7, 8));

// ---------- building blocks ----------
const Tile: React.FC<{ x: number; y: number; s?: number; d: number; start?: number; o?: number; glow?: boolean }> = ({ x, y, s = S, d, start = -100, o = 1, glow }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: s * 0.2, background: DC[d], color: '#fff',
        fontSize: s * 0.62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center',
        transform: `scale(${p})`, opacity: o * Math.min(1, p * 2),
        boxShadow: glow ? '0 0 0 9px rgba(33,196,93,0.4)' : '0 4px 10px rgba(30,40,80,0.12)',
      }}
    >
      {d}
    </div>
  );
};

const Slot: React.FC<{ x: number; y: number; s?: number; o?: number; sc?: number }> = ({ x, y, s = S, o = 1, sc = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: s * 0.2, border: '5px dashed #c3c9d8', background: 'rgba(255,255,255,0.7)', boxSizing: 'border-box', opacity: o, transform: `scale(${sc})` }} />
);

/** A code row: n slots, tiles pop in at from(i). */
const Code: React.FC<{ x0: number; y: number; n?: number; s?: number; g?: number; digits?: number[]; from?: (i: number) => number; o?: number; sc?: number; glow?: number[] }> = ({
  x0, y, n = 7, s = S, g = G, digits, from = () => -100, o = 1, sc = 1, glow = [],
}) => (
  <>
    {range(n).map((i) => (
      <Slot key={`s${i}`} x={sx(i, x0, s, g)} y={y} s={s} o={o} sc={sc} />
    ))}
    {digits?.map((d, i) => <Tile key={`t${i}`} x={sx(i, x0, s, g)} y={y} s={s} d={d} start={from(i)} o={o} glow={glow.includes(i)} />)}
  </>
);

/** Small tile string (no slots). */
const Str: React.FC<{ x: number; y: number; s: number; digits: number[]; start?: number; o?: number }> = ({ x, y, s, digits, start = -100, o = 1 }) => {
  const g = Math.round(s * 0.12);
  return (
    <>
      {digits.map((d, i) => <Tile key={i} x={x + i * (s + g)} y={y} s={s} d={d} start={start + i * 2} o={o} />)}
    </>
  );
};
const strW = (n: number, s: number) => n * s + (n - 1) * Math.round(s * 0.12);

const Brk: React.FC<{ x1: number; x2: number; y: number; o?: number }> = ({ x1, x2, y, o = 1 }) =>
  o <= 0 ? null : (
    <svg style={{ position: 'absolute', left: x1 - 8, top: y, opacity: o }} width={x2 - x1 + 16} height={34}>
      <path d={`M8 2 V24 H${x2 - x1 + 8} V2`} fill="none" stroke={C.red} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );

const Cx: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 64, o = 1 }) =>
  o <= 0 ? null : (
    <svg style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, opacity: o }} width={s} height={s} viewBox="0 0 64 64">
      <path d="M12 12 L52 52 M52 12 L12 52" stroke={C.red} strokeWidth={11} strokeLinecap="round" />
    </svg>
  );

const Ck: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 64, o = 1 }) =>
  o <= 0 ? null : (
    <svg style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, opacity: o }} width={s} height={s} viewBox="0 0 64 64">
      <path d="M10 34 L26 50 L54 14" fill="none" stroke={C.green} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );

/** 2×2 keypad (1 2 / 3 4). `grey` keys fade to 30 % by greyP. `lit(d)` = pulse 0..1. */
const Keypad: React.FC<{ x: number; y: number; k?: number; grey?: number[]; greyP?: number; lit?: (d: number) => number; o?: number }> = ({ x, y, k = 120, grey = [], greyP = 1, lit = () => 0, o = 1 }) => (
  <>
    {range(4).map((i) => {
      const d = i + 1;
      const isGrey = grey.includes(d);
      return (
        <div
          key={d}
          style={{
            position: 'absolute', left: x + (i % 2) * (k + 16), top: y + Math.floor(i / 2) * (k + 16), width: k, height: k, borderRadius: k * 0.2,
            background: DC[d], color: '#fff', fontSize: k * 0.6, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center',
            opacity: o * (isGrey ? 1 - 0.7 * greyP : 1), transform: `scale(${1 + 0.2 * lit(d)})`, boxShadow: '0 4px 10px rgba(30,40,80,0.14)',
          }}
        >
          {d}
        </div>
      );
    })}
  </>
);

const RP: React.FC<{ x: number; y: number; color: string; o?: number; dim?: number; strike?: number; children: React.ReactNode }> = ({ x, y, color, o = 1, dim = 0, strike = 0, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '10px 32px', fontSize: 42, fontWeight: 900, whiteSpace: 'nowrap', opacity: o * (1 - 0.65 * dim), transform: `translateY(${(1 - o) * 20}px)` }}>
    {children}
    {strike > 0 && <div style={{ position: 'absolute', left: 24, top: '50%', height: 6, marginTop: -3, width: `calc(${strike * 100}% - 48px)`, background: '#fff', borderRadius: 3 }} />}
  </div>
);

const Cnt: React.FC<{ x: number; y: number; v: string; start: number; s?: number; color?: string }> = ({ x, y, v, start, s = 76, color = INK }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - s / 2, top: y, width: s, height: s, borderRadius: '50%', background: color, color: '#fff', fontSize: s * 0.6, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})`, opacity: Math.min(1, p * 2) }}>
      {v}
    </div>
  );
};

const Eq: React.FC<{ x?: number; cx?: number; y: number; tex: string; size?: number; start: number; color?: string; o?: number }> = ({ x, cx, y, tex, size = 72, start, color, o = 1 }) => {
  const f = useCurrentFrame();
  const st = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', top: y, whiteSpace: 'nowrap', ...(cx !== undefined ? { left: cx - 900, width: 1800, textAlign: 'center' } : { left: x }), ...st, opacity: (st.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = C.green }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `7px solid ${color}`, borderRadius: 22, opacity: p, transform: `scale(${0.9 + 0.1 * p})`, boxSizing: 'border-box' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; o?: number; border?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, o = 1, border = 'transparent', style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 26, border: `6px solid ${border}`, boxSizing: 'border-box', boxShadow: '0 6px 22px rgba(30,40,80,0.09)', opacity: o, transform: `translateY(${(1 - o) * 22}px)`, ...style }}>
    {children}
  </div>
);

const Badge: React.FC<{ x: number; y: number; text: string; start: number }> = ({ x, y, text, start }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {p > 0 && (
        <div style={{ position: 'absolute', left: x - 330, top: y - 70, width: 660, height: 140, borderRadius: 70, background: C.green, color: '#fff', fontSize: 92, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          {text}
        </div>
      )}
    </>
  );
};

const Fade: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  // visible between `from` and `to` (fade in/out), both frames in scene time
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to === undefined ? 1 : 1 - ease(f, to, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o, pointerEvents: 'none' }}>{children}</div>;
};

// ---------- shared header strips ----------
const BUCKETS = ['1 digit', '2 digits', '3 digits', 'all 4 ✓'];
type Val = [string, number] | null;
const Buckets: React.FC<{ vals: [Val, Val, Val, Val]; red?: number; start?: number }> = ({ vals, red = 1, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {BUCKETS.map((b, i) => {
        const v = vals[i];
        const good = i === 3;
        return (
          <Card key={b} x={100 + i * 364} y={150} w={340} h={118} o={ease(f, start + i * 4, 10)} border={good ? C.green : red > 0 ? `rgba(239,67,67,${red})` : C.line} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px' }}>
            <span style={{ fontSize: 40, fontWeight: 900, color: good ? C.green : INK, whiteSpace: 'nowrap' }}>{b}</span>
            {v && <span style={{ fontSize: 56, fontWeight: 900, color: INK, whiteSpace: 'nowrap', opacity: ease(f, v[1], 8), transform: `scale(${0.6 + 0.4 * pop(f, v[1])})` }}>{v[0]}</span>}
          </Card>
        );
      })}
    </>
  );
};

const Chip2916: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <Card x={1570} y={140} w={290} h={138} o={ease(f, start, 12)} border={C.violet} style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 30, fontWeight: 800, color: C.muted, marginTop: 10 }}>rule 2 only</div>
      <div style={{ fontSize: 70, fontWeight: 900, color: C.violet, lineHeight: 1.1 }}>2916</div>
    </Card>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const p = bump(f, L(0, 0.2));
  return (
    <>
      <Keypad x={200} y={410} lit={(d) => bump(f, L(0, 0.6 + (d - 1) * 0.08))} />
      <Code x0={560} y={470} sc={1 + 0.06 * p} />
      <Text x={1116} y={640} w={700} size={56} weight={900} color={C.muted} align="center" style={fadeUp(f, L(0, 0.25))}>
        7 digits
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Keypad x={200} y={410} />
      <Code x0={560} y={470} />
      <Card x={200} y={110} w={1500} h={200} />
      <div style={{ position: 'absolute', left: 240, top: 126, width: 1420, fontSize: 46, fontWeight: 700, lineHeight: 1.3 }}>
        <span>How many strings of 7 digits, each digit 1, 2, 3 or 4,</span>{' '}
        <span>
          use <b style={{ color: C.violet }}>all four digits</b> and <b style={{ color: C.red }}>never have two equal digits next to each other</b>?
        </span>
      </div>
      <Choices x={300} y={740} start={(i) => -100 + i} items={['1680', '2148', '2160', '2184', '2916']} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const r1 = ease(f, L(0, 0.05), 12);
  const r2 = ease(f, L(1, 0.05), 12);
  const x0 = 404;
  const row1 = digitsOf('1213414');
  const row2 = digitsOf('1232132');
  return (
    <>
      <RP x={100} y={130} color={C.violet} o={r1}>Rule 1: use all four digits</RP>
      {[1, 2, 3, 4].map((d, i) => (
        <div key={d}>
          <Tile x={110 + i * 78} y={215} s={64} d={d} start={L(0, 0.35 + i * 0.1)} />
          <Ck x={110 + i * 78 + 58} y={217} s={34} o={ease(f, L(0, 0.5 + i * 0.1), 8)} />
        </div>
      ))}
      <RP x={1000} y={130} color={C.red} o={r2}>Rule 2: no equal neighbors</RP>
      <Tile x={1010} y={215} s={64} d={1} start={L(1, 0.35)} />
      <Tile x={1084} y={215} s={64} d={1} start={L(1, 0.4)} />
      <Brk x1={1042} x2={1116} y={284} o={ease(f, L(1, 0.55), 8)} />
      <Cx x={1200} y={247} s={56} o={ease(f, L(1, 0.6), 8)} />
      <Code x0={x0} y={360} digits={row1} from={(i) => L(2, 0.05 + i * 0.05)} />
      <Ck x={1620} y={430} o={ease(f, L(2, 0.4), 10)} />
      <Code x0={x0} y={570} digits={row2} from={(i) => L(2, 0.5 + i * 0.05)} />
      <div style={{ position: 'absolute', left: 1570, top: 585, width: 110, height: 110, borderRadius: 22, border: `6px dashed ${DC[4]}`, boxSizing: 'border-box', color: DC[4], fontSize: 68, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.55 * ease(f, L(2, 0.82), 10) }}>4</div>
      <Text x={1625} y={705} w={300} size={42} weight={900} color={C.red} align="center" style={{ opacity: ease(f, L(2, 0.88), 10) }}>4 missing</Text>
      <Cx x={1790} y={640} o={ease(f, L(2, 0.85), 10)} />
    </>
  );
};

const makePause = (title: React.ReactNode, five: boolean): SceneComponent => ({ scene }) => {
  return (
    <>
      <Card x={100} y={130} w={1120} h={five ? 260 : 280}>
        <div style={{ padding: '20px 36px', fontSize: 44, fontWeight: 700, lineHeight: 1.3 }}>{title}</div>
      </Card>
      {!five && <Choices x={100} y={460} start={(i) => 6 + i * 4} items={['1680', '2148', '2160', '2184', '2916']} />}
      {five && (
        <>
          <Keypad x={200} y={520} k={100} />
          <Code x0={540} y={560} n={5} s={100} g={16} sc={1} />
        </>
      )}
      <Countdown scene={scene} seconds={5} x={1530} y={480} tick={TICK} />
    </>
  );
};

const Q1 = (
  <>
    How many strings of 7 digits, each digit 1, 2, 3 or 4, use <b style={{ color: C.violet }}>all four digits</b> and have{' '}
    <b style={{ color: C.red }}>no two equal digits next to each other</b>?
  </>
);
const Q2 = (
  <>
    A <b>5-digit</b> code from the keys 1, 2, 3, 4 must use <b style={{ color: C.violet }}>all four keys</b> with{' '}
    <b style={{ color: C.red }}>no equal neighbors</b>. How many codes?
  </>
);

const Sol1All: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const x0 = 404;
  const y0 = 380;
  const dim = ease(f, L(0, 0.5), 14);
  const demo = ease(f, L(2, 0.04), 10) * (1 - ease(f, L(3, 0.0), 10));
  return (
    <>
      <RP x={100} y={130} color={C.violet} dim={dim} strike={dim}>Rule 1: all four digits</RP>
      <RP x={800} y={130} color={C.red} o={ease(f, 0, 10)}>Rule 2: no equal neighbors</RP>
      <Chip2916 start={L(3, 0.7)} />
      <Code x0={x0} y={y0} />
      {/* demo: slot 1 = 2, slot 2 may be 1, 3 or 4 */}
      <Tile x={x0} y={y0} d={2} start={L(2, 0.04)} o={demo} />
      {/* counts under the slots */}
      <Cnt x={sx(0, x0) + 70} y={540} v="4" start={L(1, 0.35)} />
      <div style={{ opacity: ease(f, L(1, 0.5), 10) * (1 - ease(f, L(2, 0.0), 10)) }}>
        {[1, 2, 3, 4].map((d, i) => <Tile key={d} x={x0 - 40 + i * 72} y={650} s={62} d={d} />)}
      </div>
      <div style={{ opacity: demo }}>
        {[1, 2, 3, 4].map((d, i) => (
          <Tile key={d} x={sx(1, x0) - 40 + i * 72} y={650} s={62} d={d} o={d === 2 ? 0.28 : 1} />
        ))}
        <Cx x={sx(1, x0) - 40 + 72 + 31} y={681} s={50} o={ease(f, L(2, 0.25), 8)} />
      </div>
      <Cnt x={sx(1, x0) + 70} y={540} v="3" start={L(2, 0.42)} />
      {range(5).map((i) => (
        <Cnt key={i} x={sx(i + 2, x0) + 70} y={540} v="3" start={L(2, 0.55 + i * 0.08)} />
      ))}
      <Eq x={170} y={740} tex={'4 \\times 3 \\times 3 \\times 3 \\times 3 \\times 3 \\times 3'} size={64} start={L(3, 0.1)} />
      <Eq x={1050} y={740} tex={'= 4 \\times 3^6 = '} size={64} start={L(3, 0.4)} />
      <div style={{ position: 'absolute', left: 1450, top: 736, padding: '0 18px', border: `6px solid ${C.green}`, borderRadius: 18, opacity: ease(f, L(3, 0.65), 10) }}>
        <Tex tex="2916" size={64} />
      </div>
    </>
  );
};

const Sol1Sort: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const x0 = 404;
  return (
    <>
      <Buckets vals={[['0', L(1, 0.85)], null, null, null]} red={ease(f, L(0, 0.55), 14)} start={L(0, 0.15)} />
      <Chip2916 start={0} />
      <Text x={960} y={400} w={1500} size={52} weight={900} color={C.muted} align="center" style={{ opacity: ease(f, L(0, 0.5), 10) * (1 - ease(f, L(1, 0.05), 10)) }}>
        sort by how many different digits they use
      </Text>
      <Fade from={L(1, 0.05)}>
        <Code x0={x0} y={400} digits={[1, 1, 1, 1, 1, 1, 1]} from={(i) => L(1, 0.08 + i * 0.03)} o={1} />
        {range(6).map((i) => (
          <Brk key={i} x1={sx(i, x0) + 70} x2={sx(i + 1, x0) + 70} y={555} o={ease(f, L(1, 0.35 + i * 0.04), 8)} />
        ))}
        <Cx x={1640} y={470} s={80} o={ease(f, L(1, 0.55), 10)} />
        <Text x={960} y={620} w={1500} size={52} weight={900} color={C.red} align="center" style={{ opacity: ease(f, L(1, 0.6), 10) }}>
          equal neighbors everywhere
        </Text>
      </Fade>
    </>
  );
};

const PAIRS: [number, number][] = [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]];
const Sol1Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const x0 = 404;
  const v2: Val = ['12', L(1, 0.88)];
  const out = 1 - ease(f, L(1, 0.0), 10);
  return (
    <>
      <Buckets vals={[['0', -100], v2, null, null]} />
      <Chip2916 start={-100} />
      <div style={{ opacity: out }}>
        <Code x0={x0} y={360} digits={alt(1, 2)} from={(i) => L(0, 0.3 + i * 0.07)} />
        <Text x={960} y={560} w={1500} size={60} weight={900} color={C.violet} align="center" style={fadeUp(f, L(0, 0.75))}>
          the two digits must take turns
        </Text>
      </div>
      {PAIRS.map(([a, b], k) => {
        const cx = 130 + (k % 3) * 500;
        const cy = 320 + Math.floor(k / 3) * 195;
        const st = L(1, 0.12 + k * 0.08);
        return (
          <Card key={k} x={cx} y={cy} w={450} h={170} o={ease(f, st, 10)}>
            <Str x={25} y={16} s={52} digits={alt(a, b)} start={st} />
            <Str x={25} y={96} s={52} digits={alt(b, a)} start={st + 4} />
          </Card>
        );
      })}
      <Eq cx={960} y={725} tex={'6 \\times 2 = 12'} size={72} start={L(1, 0.7)} />
    </>
  );
};

const NOS = [1, 2, 3, 4];
const SIX: number[][] = [alt(1, 2), alt(2, 1), alt(1, 3), alt(3, 1), alt(2, 3), alt(3, 2)];
const Sol1Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const x0 = 560;
  const v3: Val = ['744', L(3, 0.85)];
  const in1 = ease(f, L(1, 0.0), 12) * (1 - ease(f, L(2, 0.3), 10));
  const in2 = ease(f, L(2, 0.5), 10) * (1 - ease(f, L(3, 0.0), 10));
  const in3 = ease(f, L(3, 0.0), 10);
  const sel = ease(f, L(1, 0.0), 10);
  return (
    <>
      <Buckets vals={[['0', -100], ['12', -100], v3, null]} />
      <Chip2916 start={-100} />
      {/* four "no d" cards */}
      {NOS.map((d, i) => {
        const hl = d === 4;
        return (
          <Card key={d} x={x0 + i * 224} y={320} w={200} h={80} o={ease(f, L(0, 0.15 + i * 0.12), 10) * (hl ? 1 : 1 - 0.55 * sel)} border={hl && sel > 0.5 ? DC[4] : 'transparent'} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontSize: 40, fontWeight: 900 }}>
            no <span style={{ background: DC[d], color: '#fff', borderRadius: 10, width: 52, height: 52, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{d}</span>
          </Card>
        );
      })}
      <Text x={1500} y={325} w={340} size={56} weight={900} color={C.violet} style={fadeUp(f, L(0, 0.75))}>
        4 ways
      </Text>
      {/* "no 4": keypad + row */}
      <div style={{ opacity: in1 }}>
        <Keypad x={200} y={440} grey={[4]} greyP={ease(f, L(1, 0.1), 12)} />
        <Code x0={x0} y={470} />
        <Cnt x={sx(0, x0) + 70} y={630} v="3" start={L(1, 0.3)} />
        {range(6).map((i) => (
          <Cnt key={i} x={sx(i + 1, x0) + 70} y={630} v="2" start={L(1, 0.45 + i * 0.07)} />
        ))}
      </div>
      {/* 192 row moves up when the result rows come in below it */}
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${-290 * in3}px)` }}>
        <Eq x={x0} y={730} tex={'3 \\times 2^6'} size={64} start={L(1, 0.5)} />
        <Eq x={x0 + 215} y={730} tex={'= 192'} size={64} start={L(2, 0.15)} />
      </div>
      {/* six take-turns strings */}
      <div style={{ opacity: in2 }}>
        {SIX.map((s, k) => {
          const px = 260 + (k % 3) * 470;
          const py = 450 + Math.floor(k / 3) * 100;
          const strike = ease(f, L(2, 0.8 + (k % 3) * 0.03), 12);
          return (
            <div key={k} style={{ opacity: ease(f, L(2, 0.5 + k * 0.04), 8) }}>
              <Str x={px} y={py} s={50} digits={s} />
              <div style={{ position: 'absolute', left: px - 10, top: py + 22, height: 6, width: (strW(7, 50) + 20) * strike, background: C.red, borderRadius: 3 }} />
            </div>
          );
        })}
        <Text x={960} y={640} w={1500} size={44} weight={800} color={C.red} align="center" style={{ opacity: ease(f, L(2, 0.85), 10) }}>
          6 take-turns strings
        </Text>
      </div>
      <div style={{ opacity: in3 }}>
        <Eq x={x0} y={590} tex={'192 - 6 = 186'} size={72} start={L(3, 0.08)} />
        <Eq x={x0} y={730} tex={'186 \\times 4 = 744'} size={72} start={L(3, 0.45)} color={C.violet} />
      </div>
    </>
  );
};

const Sol1End: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Buckets vals={[['0', -100], ['12', -100], ['744', -100], ['2160', L(1, 0.6)]]} />
      <Chip2916 start={-100} />
      <Eq x={300} y={380} tex={'2916 - 744 - 12'} size={104} start={L(0, 0.08)} />
      <Eq x={1240} y={380} tex={'= 2160'} size={104} start={L(1, 0.5)} color={C.green} />
      <Badge x={960} y={620} text="C · 2160" start={L(1, 0.8)} />
    </>
  );
};

const MissCard: React.FC<{ d: number; start: number }> = ({ d, start }) => {
  const f = useCurrentFrame();
  return (
    <Card x={100 + (d - 1) * 364} y={150} w={340} h={200} o={ease(f, start, 10)} style={{ textAlign: 'center' }}>
      <div style={{ marginTop: 18, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
        no <span style={{ background: DC[d], color: '#fff', borderRadius: 12, width: 64, height: 64, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{d}</span>
      </div>
      <div style={{ fontSize: 76, fontWeight: 900, color: INK, marginTop: 8, opacity: ease(f, start + 14, 8) }}>192</div>
    </Card>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const sxx = 760;
  const sy = 600;
  const cardStart = [L(1, 0.3), L(1, 0.5), L(1, 0.7), L(0, 0.1)];
  const mid = 1 - ease(f, L(7, 0.0), 10);
  const midStr = mid * (1 - ease(f, L(6, 0.0), 10));
  return (
    <>
      {[1, 2, 3, 4].map((d) => <MissCard key={d} d={d} start={cardStart[d - 1]} />)}
      <Chip2916 start={L(0, 0.2)} />
      <div style={{ opacity: mid }}>
        <Eq x={100} y={390} tex={'- 4 \\times 192 = - 768'} size={68} start={L(2, 0.2)} />
        <Eq x={100} y={480} tex={'+ 6 \\times 2 = + 12'} size={68} start={L(5, 0.4)} color={C.green} />
      </div>
      {/* the take-turns string linked to two cards */}
      <div style={{ opacity: midStr }}>
        <Fade from={L(3, 0.15)}>
          <Stage>
            <line x1={1100} y1={sy - 6} x2={998} y2={358} stroke={C.red} strokeWidth={7} strokeDasharray="14 10" opacity={ease(f, L(3, 0.45), 10)} />
            <line x1={1200} y1={sy - 6} x2={1362} y2={358} stroke={C.red} strokeWidth={7} strokeDasharray="14 10" opacity={ease(f, L(3, 0.6), 10)} />
          </Stage>
          {[3, 2, 1].map((k) => (
            <div key={k} style={{ opacity: 0.25 * ease(f, L(4, 0.35), 12) }}>
              <Str x={sxx + k * 14} y={sy + k * 16} s={100} digits={alt(1 + (k % 3), 2 + (k % 2))} />
            </div>
          ))}
          <Str x={sxx} y={sy} s={100} digits={alt(1, 2)} start={L(3, 0.15)} />
          <div style={{ position: 'absolute', left: sxx + strW(7, 100) + 20, top: sy + 5, width: 96, height: 96, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L(4, 0.1), 10) }}>×2</div>
          <Text x={sxx} y={780} w={800} size={42} weight={800} color={C.muted} style={{ opacity: ease(f, L(4, 0.4), 10) }}>
            11 more just like it
          </Text>
        </Fade>
      </div>
      <Fade from={L(6, 0.1)} to={L(7, 0)}>
        <Card x={760} y={540} w={860} h={250} border={C.line}>
          <div style={{ padding: '16px 30px', fontSize: 44, fontWeight: 900 }}>missing 3 digits</div>
          <Str x={30} y={110} s={64} digits={[1, 1, 1, 1, 1, 1, 1]} start={L(6, 0.25)} />
          {range(6).map((i) => (
            <Brk key={i} x1={30 + i * 71 + 32} x2={30 + (i + 1) * 71 + 32} y={180} o={ease(f, L(6, 0.4), 8)} />
          ))}
          <div style={{ position: 'absolute', left: 560, top: 100, fontSize: 80, fontWeight: 900, opacity: ease(f, L(6, 0.6), 10) }}>
            <span style={{ color: C.red }}>✗</span> → 0
          </div>
        </Card>
      </Fade>
      {/* final */}
      <Eq cx={960} y={420} tex={'2916 - 768 + 12 = 2160'} size={96} start={L(7, 0.2)} />
      <Eq cx={960} y={550} tex={'4 \\cdot 3^6 - 4 \\cdot (3 \\cdot 2^6) + 6 \\cdot (2 \\cdot 1^6)'} size={58} start={L(7, 0.55)} color={C.muted} />
      <Ck x={1780} y={470} s={90} o={ease(f, L(7, 0.85), 10)} />
      <RP x={150} y={680} color={C.violet} o={ease(f, L(8, 0.3), 12)}>Inclusion-exclusion: longer codes, more keys</RP>
      <RP x={150} y={760} color={C.primary} o={ease(f, L(8, 0.6), 12)}>Buckets: see exactly what is removed</RP>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; letter: string; val: string; start: number; children?: React.ReactNode }> = ({ x, y, letter, val, start, children }) => {
  const f = useCurrentFrame();
  return (
    <Card x={x} y={y} w={820} h={330} o={ease(f, start, 12)} border={C.red}>
      <div style={{ position: 'absolute', left: 28, top: 20, display: 'flex', alignItems: 'center', gap: 22 }}>
        <div style={{ width: 76, height: 76, borderRadius: 20, background: C.red, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
        <div style={{ fontSize: 76, fontWeight: 900, color: C.red }}>{val}</div>
      </div>
      {children}
    </Card>
  );
};

const ringPos = (i: number): [number, number] => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / 7;
  return [960 + 240 * Math.cos(a), 430 + 240 * Math.sin(a)];
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cardsOut = 1 - ease(f, L(7, 0.0), 12);
  const word = digitsOf('1234231');
  const straight = ease(f, L(8, 0.2), 22);
  const circled = ease(f, L(4, 0.3), 10);
  return (
    <>
      <div style={{ opacity: cardsOut }}>
        <TrapCard x={100} y={130} letter="E" val="2916" start={L(0, 0.05)}>
          <Eq x={30} y={130} tex={'4 \\times 3^6'} size={60} start={L(0, 0.4)} />
          <Text x={30} y={215} w={760} size={40} weight={800} color={C.muted} style={fadeUp(f, L(0, 0.6))}>nothing removed (forgets rule 1)</Text>
        </TrapCard>
        <TrapCard x={1000} y={130} letter="B" val="2148" start={L(1, 0.05)}>
          <Eq x={30} y={130} tex={'2916 - 768'} size={60} start={L(1, 0.4)} />
          <div style={{ position: 'absolute', left: 400, top: 132, border: `5px dashed ${C.green}`, borderRadius: 18, padding: '0 14px', opacity: 0.5 * ease(f, L(2, 0.2), 10) }}>
            <Tex tex="+ 12" size={60} color={C.green} />
          </div>
          <Text x={30} y={215} w={760} size={40} weight={800} color={C.muted} style={fadeUp(f, L(2, 0.5))}>forgot to add back</Text>
        </TrapCard>
        <TrapCard x={100} y={480} letter="D" val="2184" start={L(3, 0.05)}>
          <Eq x={30} y={110} tex={'2916 - 744'} size={56} start={L(3, 0.4)} />
          <div style={{ position: 'absolute', left: 385, top: 108, padding: '0 12px', borderRadius: 18, border: `6px solid rgba(239,67,67,${circled})`, opacity: ease(f, L(3, 0.55), 10) }}>
            <Tex tex="+ 12" size={56} color={circled > 0.5 ? C.red : INK} />
          </div>
          <Text x={30} y={190} w={760} size={38} weight={800} color={C.muted} style={fadeUp(f, L(3, 0.7))}>if you mixed the two methods</Text>
          <Eq x={30} y={245} tex={'2916 - 744 - 12 = 2160'} size={44} start={L(5, 0.35)} color={C.green} />
        </TrapCard>
        <TrapCard x={1000} y={480} letter="A" val="1680" start={L(6, 0.05)}>
          <Text x={30} y={125} w={760} size={46} weight={800} color={INK} style={fadeUp(f, L(6, 0.5))}>first and last digits must also differ</Text>
        </TrapCard>
      </div>
      {/* ring and straight code */}
      <Fade from={L(7, 0.02)}>
        <div style={{ position: 'absolute', left: 100, top: 140, background: C.red, color: '#fff', borderRadius: 26, padding: '8px 28px', fontSize: 54, fontWeight: 900 }}>A · 1680</div>
        {range(7).map((i) => {
          const [rx, ry] = ringPos(i);
          const s = 110 + 30 * straight;
          const x = (rx - 55) * (1 - straight) + sx(i, 404) * straight;
          const y = (ry - 55) * (1 - straight) + 370 * straight;
          return (
            <div key={i}>
              <Slot x={x} y={y} s={s} />
              {f >= L(8, 0.05 + i * 0.03) && <Tile x={x} y={y} s={s} d={word[i]} start={L(8, 0.05 + i * 0.03)} glow={straight > 0.99 && (i === 0 || i === 6)} />}
            </div>
          );
        })}
        <div style={{ opacity: (1 - straight) * ease(f, L(7, 0.35), 10) }}>
          <div style={{ position: 'absolute', left: 834, top: 212, width: 64, height: 64, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>≠</div>
          <Text x={960} y={385} w={420} size={44} weight={900} color={C.red} align="center" style={{ whiteSpace: 'pre-line' }}>{'ring rule:\nslot 7 ≠ slot 1'}</Text>
          <Text x={960} y={785} w={1500} size={42} weight={800} color={C.muted} align="center" style={{ opacity: ease(f, L(7, 0.7), 10) }}>
            not in our question: our code is a straight line
          </Text>
        </div>
      </Fade>
      <Fade from={L(8, 0.6)}>
        <Ck x={760} y={600} s={80} />
        <Text x={820} y={565} w={900} size={60} weight={900} color={C.green}>still counts</Text>
      </Fade>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Text x={560} y={140} w={1250} size={52} weight={800} style={fadeUp(f, L(0, 0.15))}>
        A 5-digit code, keys 1 to 4: how many?
      </Text>
      <Keypad x={200} y={410} />
      <Code x0={560} y={470} n={5} />
      <RP x={200} y={690} color={C.violet} o={ease(f, L(1, 0.15), 12)}>Rule 1: all four keys</RP>
      <RP x={830} y={690} color={C.red} o={ease(f, L(1, 0.45), 12)}>Rule 2: no equal neighbors</RP>
    </>
  );
};

const VA: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={200} y={130} tex={'4 \\times 3^4 = 324'} size={80} start={L(0, 0.35)} />
      <Eq x={200} y={250} tex={'3 \\times 2^4 = 48'} size={80} start={L(1, 0.1)} />
      <Eq x={200} y={370} tex={'4 \\times 48 = 192'} size={80} start={L(1, 0.65)} />
      <Eq x={200} y={500} tex={'+ \\, 6 \\times 2 = 12'} size={80} start={L(2, 0.4)} color={C.green} />
      <Eq x={200} y={650} tex={'324 - 192 + 12'} size={90} start={L(3, 0.1)} />
      <Eq x={940} y={650} tex={'= 144'} size={90} start={L(3, 0.55)} color={C.green} />
      <Box x={170} y={630} w={1090} h={140} start={L(3, 0.8)} />
      <Answer x={1560} y={420} value="144" start={L(3, 0.9)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={200} y={190} w={1500} h={190} o={ease(f, L(0, 0.1), 12)} border={C.violet} style={{ display: 'flex', alignItems: 'center', padding: '0 50px', fontSize: 56, fontWeight: 900 }}>
        Use every digit? Count without that rule first.
      </Card>
      <Card x={200} y={450} w={1500} h={190} o={ease(f, L(1, 0.1), 12)} border={C.primary} style={{ display: 'flex', alignItems: 'center', padding: '0 50px', fontSize: 56, fontWeight: 900 }}>
        Remove the misses, add back the doubles.
      </Card>
      <SignOff start={L(2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(Q1, false),
  'sol1-all': Sol1All,
  'sol1-sort': Sol1Sort,
  'sol1-two': Sol1Two,
  'sol1-three': Sol1Three,
  'sol1-end': Sol1End,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(Q2, true),
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap + the keypad and a code, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span style={{ color: C.red }}>2148?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 640 }}>
      <Keypad x={20} y={20} k={110} />
      <Code x0={0} y={300} s={82} g={12} digits={digitsOf('1213414')} />
      <Tile x={30} y={470} s={70} d={1} />
      <Tile x={110} y={470} s={70} d={1} />
      <Brk x1={65} x2={145} y={548} />
      <Cx x={230} y={505} s={64} />
    </div>
  </ThumbFrame>
);

export type { Scene };
