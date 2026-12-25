import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-drone-2025-blocks';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;

// ---------- geometry: maths plane, y UP ----------
const O: Pt = [480, 450];
const mk = (ox: number, oy: number, u: number) => (p: Pt): Pt => [ox + p[0] * u, oy - p[1] * u];
const M = mk(480, 450, 12); // radius 25 -> 300 px
const MV = mk(480, 450, 22); // variant radius 13 -> 286 px
const R = 300;
const RV = 286;

const fam = (a: number, b: number): Pt[] => [[a, b], [-a, b], [a, -b], [-a, -b], [b, a], [-b, a], [b, -a], [-b, -a]];
const F7 = fam(7, 24);
const F15 = fam(15, 20);
const AX: Pt[] = [[0, 25], [25, 0], [0, -25], [-25, 0]];
const sumsq = (p: Pt) => p[0] * p[0] + p[1] * p[1];
if ([...F7, ...F15, ...AX].length !== 20 || [...F7, ...F15, ...AX].some((p) => sumsq(p) !== 625)) throw new Error('bad 20 points');
if (new Set([...F7, ...F15, ...AX].map((p) => p.join())).size !== 20) throw new Error('dup points');
const V12: Pt[] = [...fam(5, 12), [0, 13], [13, 0], [0, -13], [-13, 0]];
if (V12.length !== 12 || V12.some((p) => sumsq(p) !== 169)) throw new Error('bad 12 points');

const VIO = C.violet;
const GRN = C.primary;
const AMB = C.amber;

// ---------- drawing helpers ----------
const Axes: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <g stroke={C.line} strokeWidth={3} opacity={o}>
    <line x1={140} y1={450} x2={820} y2={450} />
    <line x1={480} y1={110} x2={480} y2={790} />
  </g>
);

const Circ: React.FC<{ draw?: number; r?: number; dim?: number; grid?: boolean; stroke?: string }> = ({ draw = 1, r = R, dim = 1, grid, stroke = C.ink }) => (
  <g opacity={dim}>
    <Axes />
    {grid && (
      <g stroke={C.line} strokeWidth={2}>
        {range(11).map((i) => <line key={`v${i}`} x1={180 + i * 60} y1={150} x2={180 + i * 60} y2={750} />)}
        {range(11).map((i) => <line key={`h${i}`} x1={180} y1={150 + i * 60} x2={780} y2={150 + i * 60} />)}
      </g>
    )}
    <circle cx={O[0]} cy={O[1]} r={r} fill={C.card} fillOpacity={Math.min(1, draw * 2) * (grid ? 0.35 : 1)} stroke={stroke} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} transform={`rotate(-90 ${O[0]} ${O[1]})`} />
  </g>
);

const Dt: React.FC<{ p: Pt; m?: (p: Pt) => Pt; color?: string; r?: number; o?: number; s?: number; hollow?: boolean }> = ({ p, m = M, color = C.ink, r = 11, o = 1, s = 1, hollow }) => {
  if (o <= 0 || s <= 0) return null;
  const [x, y] = m(p);
  return <circle cx={x} cy={y} r={r * s} fill={hollow ? 'none' : color} opacity={o} stroke={hollow ? color : '#fff'} strokeWidth={hollow ? 5 : 2.5} strokeDasharray={hollow ? '7 5' : undefined} />;
};

const Lab: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9}>
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; p?: number; o?: number; dash?: string }> = ({ a, b, color = C.ink, w = 6, p = 1, o = 1, dash }) =>
  p <= 0 || o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o: number; p?: number }> = ({ a, b, color, o, p = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  const e: Pt = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  const ang = Math.atan2(e[1] - a[1], e[0] - a[0]);
  const head = (s: number) => [e[0] - 24 * Math.cos(ang + s), e[1] - 24 * Math.sin(ang + s)].join(' ');
  return (
    <g stroke={color} strokeWidth={7} strokeLinecap="round" fill="none" opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} />
      <path d={`M ${head(0.5)} L ${e[0]} ${e[1]} L ${head(-0.5)}`} />
    </g>
  );
};

const RightMark: React.FC<{ v: Pt; a: Pt; b: Pt; size?: number; color?: string; o?: number }> = ({ v, a, b, size = 34, color = C.primary, o = 1 }) => {
  if (o <= 0) return null;
  const ua = [a[0] - v[0], a[1] - v[1]];
  const ub = [b[0] - v[0], b[1] - v[1]];
  const la = Math.hypot(ua[0], ua[1]);
  const lb = Math.hypot(ub[0], ub[1]);
  const p1 = [v[0] + (ua[0] / la) * size, v[1] + (ua[1] / la) * size];
  const p3 = [v[0] + (ub[0] / lb) * size, v[1] + (ub[1] / lb) * size];
  const p2 = [p1[0] + p3[0] - v[0], p1[1] + p3[1] - v[1]];
  return <path d={`M ${p1.join(' ')} L ${p2.join(' ')} L ${p3.join(' ')}`} fill="none" stroke={color} strokeWidth={6} opacity={o} strokeLinejoin="round" />;
};

const House: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} strokeLinejoin="round">
      <path d="M -26 0 L -26 -26 L 0 -50 L 26 -26 L 26 0 Z" fill={AMB} stroke="#fff" strokeWidth={4} />
      <rect x={-7} y={-18} width={14} height={18} fill="#fff" />
    </g>
  );

const Drone: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g stroke={C.ink} strokeWidth={5} strokeLinecap="round">
      <line x1={-26} y1={-18} x2={26} y2={18} />
      <line x1={26} y1={-18} x2={-26} y2={18} />
    </g>
    {[[-26, -18], [26, -18], [-26, 18], [26, 18]].map(([cx, cy], i) => <ellipse key={i} cx={cx} cy={cy} rx={16} ry={7} fill={C.violet} opacity={0.85} stroke="#fff" strokeWidth={2.5} />)}
    <rect x={-13} y={-10} width={26} height={20} rx={7} fill={C.ink} stroke="#fff" strokeWidth={3} />
  </g>
);

const arcPath = (c: Pt, r: number, a0: number, a1: number) =>
  'M ' + range(41).map((i) => {
    const t = ((a0 + ((a1 - a0) * i) / 40) * Math.PI) / 180;
    return `${c[0] + r * Math.cos(t)} ${c[1] + r * Math.sin(t)}`;
  }).join(' L ');

// ---------- panel helpers ----------
const PX = 860;

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PX, size = 56, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; o?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, o = 1, children, style }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 38px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: o, ...style }}>{children}</div>
  );

const Chip: React.FC<{ x: number; y: number; color: string; o?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, o = 1, size = 44, children }) => (
  <Pill x={x} y={y} color={color} style={{ fontSize: size, opacity: o, whiteSpace: 'nowrap' }}>{children}</Pill>
);

const CHOICES = ['12', '16', '20', '24', '36'];
const ChoiceRow: React.FC<{ x: number; y: number; start: number; stagger?: number; size?: number; o?: number; pulse?: [number, number] }> = ({ x, y, start, stagger = 0, size = 48, o = 1, pulse }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: o }}>
      {CHOICES.map((v, i) => (
        <div key={v} style={{ ...fadeUp(f, start + i * stagger, 10), transform: pulse ? `scale(${1 + 0.16 * Math.max(0, Math.sin(((f - (pulse[0] + i * pulse[1])) / 14) * Math.PI)) * (f >= pulse[0] + i * pulse[1] && f < pulse[0] + i * pulse[1] + 14 ? 1 : 0)})` : undefined, background: C.card, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ opacity: 0.6, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {v}
        </div>
      ))}
    </div>
  );
};

const Prompt: React.FC<{ x: number; y: number; w: number; size?: number; o?: number; marks?: [number, number]; variant?: boolean }> = ({ x, y, w, size = 44, o = 1, marks, variant }) => (
  <Card x={x} y={y} w={w} o={o} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.55 }}>
    How many {marks ? <Mark on={marks[0]}>ordered pairs <Tex tex="(x, y)" size={size + 6} /> of integers</Mark> : <>ordered pairs <Tex tex="(x, y)" size={size + 6} /> of integers</>} satisfy{' '}
    {marks ? <Mark on={marks[1]}><Tex tex={variant ? 'x^2 + y^2 = 117^2' : 'x^2 + y^2 = 2025^2'} size={size + 6} /></Mark> : <Tex tex={variant ? 'x^2 + y^2 = 117^2' : 'x^2 + y^2 = 2025^2'} size={size + 6} />}?
    {!variant && (
      <div style={{ marginTop: 6, fontSize: size - 6, color: C.muted, fontWeight: 700 }}>
        (Note that <Tex tex={T`2025 = 3^4 \cdot 5^2`} size={size + 2} color={C.muted} />)
      </div>
    )}
  </Card>
);

/** Chain of radii with "÷ 3" on every arrow; each number lands at starts[i]. */
const Chain: React.FC<{ nums: string[]; starts: number[]; y: number; x0?: number; gap?: number; size?: number }> = ({ nums, starts, y, x0 = PX, gap = 130, size = 58 }) => {
  const f = useCurrentFrame();
  const w = (n: string) => n.length * size * 0.58; // digit width estimate
  let x = x0;
  return (
    <>
      {nums.map((n, i) => {
        const left = x;
        x += w(n) + gap;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left, top: y, fontSize: size, fontWeight: 900, color: i === nums.length - 1 ? C.green : C.ink, whiteSpace: 'nowrap', ...fadeUp(f, starts[i]) }}>{n}</div>
            {i > 0 && (
              <div style={{ position: 'absolute', left: left - gap, top: y - 22, width: gap, textAlign: 'center', whiteSpace: 'nowrap', fontWeight: 900, color: C.muted, opacity: ease(f, starts[i] - 4, 8) }}>
                <div style={{ fontSize: 38, lineHeight: 1 }}>÷ 3</div>
                <div style={{ fontSize: 54, lineHeight: 0.9 }}>→</div>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};

const pauseScene = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        {variant ? (
          <g>
            <Axes />
            <circle cx={O[0]} cy={O[1]} r={RV} fill={C.card} stroke={C.ink} strokeWidth={6} />
          </g>
        ) : (
          <>
            <Circ />
            <House x={O[0]} y={O[1] + 22} />
          </>
        )}
      </Stage>
      <Prompt x={PX} y={112} w={1000} variant={variant} o={ease(f, 2, 10)} />
      <ChoiceRow x={PX} y={variant ? 700 : 442} start={0} size={44} o={variant ? 0 : 1} />
      <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.62)', transformOrigin: '0 0' }}>
        <Countdown scene={scene} seconds={5} x={1470 / 0.62} y={(variant ? 560 : 695) / 0.62} tick={TICK} />
      </div>
    </>
  );
};

// ---------- scenes ----------
const HOME: Pt = [560, 560];
const LAND: Pt = [860, 380];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const fly = ease(f, 6, l(0, 0.85) - 6);
  const dp: Pt = [HOME[0] + (LAND[0] - HOME[0]) * fly, HOME[1] + (LAND[1] - HOME[1]) * fly];
  const landed = ease(f, l(0, 0.85), 8);
  const blink = f > l(1, 0) ? 0.55 + 0.45 * Math.cos(((f - l(1, 0)) / 12) * Math.PI) : 1;
  const sweep = ease(f, l(1, 0.15), 40);
  const r = Math.hypot(LAND[0] - HOME[0], LAND[1] - HOME[1]);
  const a0 = (Math.atan2(LAND[1] - HOME[1], LAND[0] - HOME[0]) * 180) / Math.PI;
  const ang = 56 * sweep;
  return (
    <>
      <Stage>
        <g stroke={C.line} strokeWidth={3}>
          {range(16).map((i) => <line key={`v${i}`} x1={140 + i * 60} y1={140} x2={140 + i * 60} y2={800} />)}
          {range(12).map((i) => <line key={`h${i}`} x1={140} y1={140 + i * 60} x2={1040} y2={140 + i * 60} />)}
        </g>
        {sweep > 0 && <path d={arcPath(HOME, r, a0 - ang, a0 + ang)} fill="none" stroke={C.violet} strokeWidth={7} strokeDasharray="16 12" strokeLinecap="round" />}
        <Seg a={HOME} b={LAND} color={C.violet} w={6} p={fly} />
        <House x={HOME[0]} y={HOME[1] + 20} s={1.1} />
        <circle cx={LAND[0]} cy={LAND[1]} r={30} fill="none" stroke={C.red} strokeWidth={7} opacity={landed * blink} />
        <Lab p={[LAND[0] + 62, LAND[1] - 4]} text="?" color={C.red} size={72} o={landed * blink} />
        <g transform={`rotate(-31 ${(HOME[0] + LAND[0]) / 2} ${(HOME[1] + LAND[1]) / 2})`}>
          <Lab p={[(HOME[0] + LAND[0]) / 2, (HOME[1] + LAND[1]) / 2 + 52]} text="2025 blocks" color={C.violet} size={48} o={ease(f, l(0, 0.45), 10)} />
        </g>
        <Drone x={dp[0]} y={dp[1] - 8 * (1 - landed)} s={1 - 0.15 * landed} />
        <Lab p={[240, 826]} text="not to scale" size={36} color={C.muted} />
      </Stage>
      <Text x={1130} y={300} w={720} size={78} weight={900} color={C.ink} style={fadeUp(f, l(1, 0.1))}>
        How many corners could it be?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Circ />
        <House x={O[0]} y={O[1] + 22} />
      </Stage>
      <Prompt x={PX} y={112} w={1000} marks={[l(0, 0.5), l(1, 0.55)]} />
      <ChoiceRow x={PX} y={462} start={0} pulse={[l(2, 0.15), Math.round((l(2, 0.9) - l(2, 0.15)) / 5)]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const tip: Pt = [O[0] + R * Math.cos(Math.PI * 28 / 180), O[1] - R * Math.sin(Math.PI * 28 / 180)];
  return (
    <>
      <Stage>
        <Circ />
        <House x={O[0]} y={O[1] + 22} o={ease(f, l(0, 0.1), 10)} />
        <Seg a={O} b={tip} color={C.violet} w={7} p={ease(f, l(0, 0.55), 18)} />
        <g transform={`rotate(-28 ${(O[0] + tip[0]) / 2} ${(O[1] + tip[1]) / 2})`}>
          <Lab p={[(O[0] + tip[0]) / 2 + 20, (O[1] + tip[1]) / 2 - 38]} text="2025" color={C.violet} o={ease(f, l(0, 0.8), 10)} />
        </g>
      </Stage>
      <Text x={PX} y={110} w={1000} size={56} weight={900} color={C.primary} style={fadeUp(f, l(1, 0.15))}>x, y: whole numbers</Text>
      <Chip x={PX} y={220} color={GRN} o={ease(f, l(1, 0.6), 10)}>0 is OK</Chip>
      <Chip x={PX + 260} y={220} color={VIO} o={ease(f, l(1, 0.8), 10)}>negatives are OK</Chip>
      <Eq y={400} tex={T`2025 = 3^4 \cdot 5^2`} size={80} start={l(2, 0.55)} color={C.violet} />
    </>
  );
};

const NumLine: React.FC<{ o: number }> = ({ o }) => (
  <g opacity={o}>
    <line x1={250} y1={650} x2={1500} y2={650} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
    {[[500, VIO], [875, GRN], [1250, VIO]].map(([x, c], i) => <circle key={i} cx={x as number} cy={650} r={i === 1 ? 20 : 15} fill={c as string} stroke="#fff" strokeWidth={3} />)}
  </g>
);

const Threes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const listO = ease(f, 4, 8) * (1 - ease(f, l(1, 0.05), 14));
    const nl = ease(f, l(2, 0.05), 12) * (1 - ease(f, l(3, 0.0), 10));
  const tiles = (n: number, x0: number, y0: number, t: number) =>
    range(n * n).map((i) => {
      const loose = i === n * n - 1;
      const g = Math.floor(i / 3);
      const col = loose ? C.red : g % 2 ? C.blue : C.primary;
      const s = ease(f, t + i * 0.7, 8);
      return <rect key={i} x={x0 + (i % n) * 46} y={y0 + Math.floor(i / n) * 46} width={40} height={40} rx={8} fill={col} opacity={s * (1 - ease(f, l(4, 0.0), 10))} />;
    });
  const hit = ease(f, l(4, 0.55), 10);
  const cell = (x: number, y: number, tex: string, t: number, zero?: boolean) => (
    <div style={{ position: 'absolute', left: x, top: y, width: 330, height: 110, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, t), background: zero && hit > 0 ? C.green : C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `4px solid ${zero && hit > 0 ? C.green : C.line}` }}>
      <Tex tex={tex} size={56} color={zero && hit > 0 ? '#fff' : C.ink} />
    </div>
  );
  return (
    <>
      <Stage>
        <NumLine o={nl} />
        <g>{tiles(4, 300, 580, l(3, 0.15))}{tiles(5, 1000, 560, l(3, 0.5))}</g>
      </Stage>
      <Text x={120} y={130} w={1200} size={56} weight={900} color={C.primary} style={fadeUp(f, 2)}>÷ 3: what's left over?</Text>
      <div style={{ position: 'absolute', left: 200, top: 245, opacity: listO, }}>
        {range(6).map((k) => (
          <div key={k} style={{ height: 76, whiteSpace: 'nowrap', opacity: ease(f, 6 + k * 3, 8) }}>
            <Tex tex={k === 5 ? T`\vdots` : T`2025^2 - ${k}^2`} size={56} />
          </div>
        ))}
      </div>
      <Eq x={120} y={215} tex={T`(3k)^2 = 9k^2`} size={68} start={l(1, 0.25)} />
      <Chip x={900} y={230} color={C.green} o={ease(f, l(1, 0.65), 10)}>remainder 0</Chip>
      <Eq x={120} y={350} tex={T`(3k \pm 1)^2 = \underbrace{9k^2 \pm 6k}_{\text{multiple of } 3} + 1`} size={64} start={l(2, 0.3)} />
      <Chip x={1330} y={365} color={VIO} o={ease(f, l(2, 0.75), 10)}>remainder 1</Chip>
      {[[500, T`3k - 1`], [875, T`3k`], [1250, T`3k + 1`]].map(([x, t], i) => (
        <div key={i} style={{ position: 'absolute', left: (x as number) - 160, top: 690, width: 320, textAlign: 'center', whiteSpace: 'nowrap', opacity: nl * ease(f, l(2, 0.1 + i * 0.1), 8) }}>
          <Tex tex={t as string} size={56} color={i === 1 ? C.green : VIO} />
        </div>
      ))}
      <Eq x={520} y={650} tex={T`16 = 15 + 1`} size={60} start={l(3, 0.45)} opacity={1 - ease(f, l(4, 0.0), 10)} />
      <Eq x={1260} y={650} tex={T`25 = 24 + 1`} size={60} start={l(3, 0.8)} opacity={1 - ease(f, l(4, 0.0), 10)} />
      <div style={{ opacity: ease(f, l(4, 0.05), 10) }}>
        {cell(300, 570, '0 + 0 = 0', l(4, 0.1), true)}
        {cell(670, 570, '0 + 1 = 1', l(4, 0.2))}
        {cell(300, 700, '1 + 0 = 1', l(4, 0.3))}
        {cell(670, 700, '1 + 1 = 2', l(4, 0.4))}
        <Card x={1100} y={590} w={720} o={hit} style={{ border: `5px solid ${C.green}`, fontSize: 48, fontWeight: 800, lineHeight: 1.35 }}>
          <span style={{ color: C.green }}>0</span> only when<br />BOTH are multiples of 3
        </Card>
      </div>
    </>
  );
};

const Shrink: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const small = ease(f, l(1, 0.35), 24);
  const rMain = R - 200 * small; // 300 -> 100 (the 675 circle)
  const outerBack = ease(f, l(2, 0.0), 12);
  const chainRs = [300, 230, 170, 120, 80];
  const step = [l(4, 0.1), l(4, 0.33), l(4, 0.61), l(4, 0.86)];
  const cur = f < l(4, 0) ? null : step.filter((s) => f >= s).length; // 0..4
  const grow = ease(f, l(5, 0.1), 22);
  let rShown = rMain;
  if (cur !== null) rShown = cur >= 4 ? chainRs[4] + (R - chainRs[4]) * grow : chainRs[cur];
  const p28 = (r: number): Pt => [O[0] + r * Math.cos((28 * Math.PI) / 180), O[1] - r * Math.sin((28 * Math.PI) / 180)];
  const two = ease(f, l(2, 0.1), 10) * (1 - ease(f, l(4, 0.0), 10));
  const labelNum = f >= l(5, 0.05) ? '25' : cur !== null ? ['2025', '675', '225', '75', '25'][cur] : f < l(1, 0.3) ? '2025' : '675';
  const outerGhost = f >= l(1, 0.35) && f < l(4, 0) ? 0.35 + 0.65 * outerBack : 0;
  const o = p28(300);
  const n = p28(100);
  return (
    <>
      <Stage>
        <Axes />
        {outerGhost > 0 && <circle cx={O[0]} cy={O[1]} r={300} fill="none" stroke={C.ink} strokeWidth={6} opacity={outerGhost} />}
        <circle cx={O[0]} cy={O[1]} r={rShown} fill={C.card} fillOpacity={0.6} stroke={cur !== null && cur >= 4 ? C.green : C.ink} strokeWidth={6} />
        <Lab p={[O[0] - (rShown + 55) * 0.707, O[1] - (rShown + 55) * 0.707]} text={labelNum} color={C.violet} size={52} o={1} />
        {outerGhost > 0 && f < l(4, 0) && f >= l(2, 0) && <Lab p={[O[0] - 355 * 0.707, O[1] - 355 * 0.707]} text="2025" color={C.muted} size={52} o={1} />}
        {two > 0 && (
          <>
            <Dt p={[0, 0]} m={() => o} r={13} color={C.ink} o={two} />
            <Dt p={[0, 0]} m={() => n} r={13} color={C.ink} o={two} />
            <Lab p={[o[0] - 50, o[1] - 52]} text="point" size={44} o={two} />
            <Lab p={[n[0] + 28, n[1] + 52]} text="point" size={44} o={two} />
            <Arrow a={[o[0] - 8 - 16 * 0.469, o[1] + 14 - 16 * 0.883]} b={[n[0] + 12 - 16 * 0.469, n[1] - 10 - 16 * 0.883]} color={C.violet} o={ease(f, l(2, 0.45), 10)} p={ease(f, l(2, 0.45), 14)} />
            <Arrow a={[n[0] - 6 + 16 * 0.469, n[1] + 6 + 16 * 0.883]} b={[o[0] - 12 + 16 * 0.469, o[1] + 16 + 16 * 0.883]} color={AMB} o={ease(f, l(2, 0.75), 10)} p={ease(f, l(2, 0.75), 14)} />
            <Lab p={[(o[0] + n[0]) / 2 - 62, (o[1] + n[1]) / 2 - 38]} text="÷ 3" color={C.violet} size={46} o={ease(f, l(2, 0.5), 10) * two} />
            <Lab p={[(o[0] + n[0]) / 2 + 66, (o[1] + n[1]) / 2 + 52]} text="× 3" color={AMB} size={46} o={ease(f, l(2, 0.8), 10) * two} />
          </>
        )}
        {cur !== null && <Lab p={[240, 826]} text="not to scale" size={36} color={C.muted} />}
      </Stage>
      <Eq y={80} tex={T`x^2 + y^2 = 2025^2`} size={64} start={l(0, 0.1)} />
      <Eq y={180} tex={T`2025^2 = 3 \cdot (3^7 \cdot 5^4)`} size={58} start={l(0, 0.4)} />
      <Eq y={280} tex={T`3 \mid x \text{ and } 3 \mid y`} size={60} start={l(0, 0.75)} color={C.green} />
      <Text x={PX + 560} y={290} w={600} size={44} weight={800} color={C.muted} style={fadeUp(f, l(0, 0.8))}>x, y: multiples of 3</Text>
      <Eq y={400} tex={T`(x \div 3)^2 + (y \div 3)^2 = 675^2`} size={56} start={l(1, 0.3)} opacity={1 - ease(f, l(4, 0.0), 10)} />
      <Chip x={PX} y={520} color={C.green} o={ease(f, l(3, 0.45), 10) * (1 - ease(f, l(4, 0.0), 10))}>same number of points</Chip>
      <Chain nums={['2025', '675', '225', '75', '25']} starts={[l(4, 0.0), ...step]} y={560} />
      <Eq y={700} tex={T`25 = 3 \cdot 8 + 1`} size={60} start={l(5, 0.2)} />
      <Eq x={1380} y={700} tex={T`2025 = 81 \cdot 25`} size={50} start={l(5, 0.7)} color={C.muted} />
    </>
  );
};

const CELL: Record<number, [string, string]> = { 0: ['625 = 25²', AMB], 7: ['576 = 24²', VIO], 15: ['400 = 20²', GRN] };

const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const vals = range(18).map((m) => 625 - m * m);
  const hlStart: Record<number, number> = { 0: l(4, 0.2), 7: l(4, 0.47), 15: l(4, 0.81) };
  const dimAll = ease(f, l(4, 0.05), 12);
  const gone3 = ease(f, l(3, 0), 8);
  const tableO = ease(f, l(3, 0.05), 8) * (1 - ease(f, l(5, 0.0), 12));
  const pillT = (i: number) => l(5, 0.05 + i * 0.28);
  return (
    <>
      <Stage>
        <Circ grid />
        {([[0, 25], [7, 24], [15, 20]] as Pt[]).map((p, i) => <Dt key={i} p={p} color={[AMB, VIO, GRN][i]} s={pop(f, pillT(i) + 4)} />)}
      </Stage>
      <Eq y={100} tex={T`m^2 + n^2 = 25^2 = 625`} size={62} start={l(0, 0.35)} />
      <Chip x={PX} y={200} color={VIO} o={ease(f, l(1, 0.4), 10) * (1 - gone3)}>signs later</Chip>
      <Text x={PX + 330} y={203} w={650} size={46} weight={800} style={{ ...fadeUp(f, l(1, 0.55)), opacity: ease(f, l(1, 0.55), 10) * (1 - gone3) }}>m = the smaller number</Text>
      <Eq y={282} tex={T`18^2 + 18^2 = 324 + 324 = 648 > 625`} size={52} start={l(2, 0.35)} opacity={1 - gone3} />
      <Eq y={355 - 155 * gone3} tex={T`m \le 17`} size={62} start={l(2, 0.75)} color={C.green} />
      <div style={{ position: 'absolute', left: PX, top: 300, opacity: tableO * gone3 }}>
        <Tex tex={T`m \to 625 - m^2`} size={50} color={C.muted} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: tableO }}>
        {vals.map((v, m) => {
          const col = Math.floor(m / 6);
          const row = m % 6;
          const lit = m in CELL;
          const lo = lit ? ease(f, hlStart[m], 12) : 0;
          const dim = lit ? 1 : 1 - 0.65 * dimAll;
          return (
            <div key={m} style={{ position: 'absolute', left: PX - 20 + col * 355, top: 390 + row * 70, width: 350, height: 60, boxSizing: 'border-box', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 8, padding: '0 10px', whiteSpace: 'nowrap', background: lit && lo > 0.5 ? CELL[m][1] : C.card, color: lit && lo > 0.5 ? '#fff' : C.ink, opacity: ease(f, l(3, 0.1 + m * 0.045), 6) * dim, fontSize: 46, fontWeight: 800, border: `3px solid ${C.line}` }}>
              <span style={{ fontSize: 48, width: 62 }}>{m}</span>
              {lit && lo > 0.5 ? CELL[m][0] : v}
            </div>
          );
        })}
      </div>
      {([['(0, 25)', AMB], ['(7, 24)', VIO], ['(15, 20)', GRN]] as [string, string][]).map(([t, c], i) => (
        <div key={i} style={{ position: 'absolute', left: PX, top: 480 + i * 100, ...fadeUp(f, pillT(i)), background: c, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap' }}>{t}</div>
      ))}
    </>
  );
};

const CountRow: React.FC<{ y: number; start: number; color: string; children: React.ReactNode; size?: number }> = ({ y, start, color, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: y, display: 'flex', alignItems: 'center', gap: 26, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <div style={{ width: 34, height: 34, borderRadius: 17, background: color }} />
      {children}
    </div>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const chime = l(4, 0.88);
  const mirrorsV = F7.slice(1);
  const restG = F15.filter((p) => !(p[0] === 15 && p[1] === 20));
  const restA = AX.slice(1);
  return (
    <>
      <Stage>
        <Circ grid />
        <Dt p={[0, 25]} color={AMB} />
        <Dt p={[7, 24]} color={VIO} />
        <Dt p={[15, 20]} color={GRN} />
        {mirrorsV.map((p, i) => <Dt key={`v${i}`} p={p} color={VIO} s={pop(f, i === 0 || (p[0] === 24 && p[1] === 7) ? l(0, 0.4) : l(0, 0.62 + i * 0.05))} />)}
        {restG.map((p, i) => <Dt key={`g${i}`} p={p} color={GRN} s={pop(f, l(1, 0.5 + i * 0.05))} />)}
        {restA.map((p, i) => <Dt key={`a${i}`} p={p} color={AMB} s={pop(f, l(2, 0.5 + i * 0.07))} />)}
      </Stage>
      <CountRow y={100} start={l(1, 0.1)} color={VIO}>
        <Tex tex={T`2 \cdot 2 \cdot 2 = 8`} size={76} />
        <span style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>order, sign, sign</span>
      </CountRow>
      <CountRow y={270} start={l(1, 0.8)} color={GRN}>
        <Tex tex={T`(15, 20) \to 8`} size={64} />
      </CountRow>
      <CountRow y={410} start={l(2, 0.25)} color={AMB}>
        <Tex tex={T`-0 = 0 \qquad (0, 25) \to 4`} size={64} />
      </CountRow>
      <Eq y={580} tex={T`4 + 8 + 8`} size={84} start={l(3, 0.1)} />
      <Eq x={PX + 460} y={580} tex={T`= 20`} size={84} start={l(4, 0.5)} color={C.green} />
      <Pill x={PX} y={705} color={C.green} style={{ ...fadeUp(f, l(4, 0.8)), fontSize: 52 }}>C: 20</Pill>
      <Text x={PX + 230} y={712} w={700} size={38} weight={700} color={C.muted} style={fadeUp(f, l(4, 0.9))}>each one × 81 → a point on the 2025 circle</Text>
      <Sequence from={chime} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const Family: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const P: Pt = [O[0] + R * Math.cos((28 * Math.PI) / 180), O[1] - R * Math.sin((28 * Math.PI) / 180)];
  const F: Pt = [P[0], O[1]];
  const tri = ease(f, l(1, 0.1), 14);
  const gone2 = 1 - ease(f, l(3, 0.0), 10);
  const gone3 = 1 - ease(f, l(4, 0.0), 10);
  return (
    <>
      <Stage>
        <Circ />
        <path d={`M ${O.join(' ')} L ${P.join(' ')} L ${F.join(' ')} Z`} fill={C.primary} opacity={0.18 * tri} />
        <Seg a={O} b={P} color={C.violet} w={7} p={tri} />
        <Seg a={O} b={F} color={C.ink} w={7} p={tri} />
        <Seg a={P} b={F} color={C.ink} w={7} p={ease(f, l(0, 0.5), 16)} />
        <RightMark v={F} a={O} b={P} o={ease(f, l(0, 0.75), 8)} />
        <Dt p={[0, 0]} m={() => P} r={14} color={C.ink} s={pop(f, 4)} />
        <Lab p={[(O[0] + F[0]) / 2, 500]} text="|x|" o={tri} />
        <Lab p={[F[0] - 52, (P[1] + F[1]) / 2 + 20]} text="|y|" o={tri} />
        <Lab p={[(O[0] + P[0]) / 2 - 58, (O[1] + P[1]) / 2 - 38]} text="2025" color={C.violet} o={tri} />
      </Stage>
      <Text x={PX} y={90} w={1000} size={48} weight={900} color={C.primary} style={{ ...fadeUp(f, l(2, 0.1)), opacity: ease(f, l(2, 0.1), 12) * gone2 }}>÷ greatest common factor g</Text>
      <Eq y={180} tex={T`\dfrac{|x|}{g},\; \dfrac{|y|}{g},\; \dfrac{2025}{g}`} size={64} start={l(2, 0.5)} opacity={gone2} />
      <Eq y={90} tex={T`\text{long side} = 3 \cdot \square \;?`} size={60} start={l(3, 0.1)} opacity={gone3} />
      <Pill x={PX + 780} y={92} color={C.red} style={{ opacity: ease(f, l(3, 0.35), 8) * gone3, fontSize: 52 }}>✗</Pill>
      <Card x={PX} y={230} w={960} o={ease(f, l(3, 0.5), 12) * gone3} style={{ border: `5px solid ${C.green}`, fontSize: 46, fontWeight: 800 }}>
        both legs are multiples of 3
      </Card>
      <Text x={PX} y={380} w={1000} size={52} weight={900} color={C.red} style={{ ...fadeUp(f, l(3, 0.8)), opacity: ease(f, l(3, 0.8), 10) * gone3 }}>all three share a 3 ✗</Text>
      <Eq y={110} tex={T`\textcolor{#ef4343}{\cancel{3^4}} \cdot 5^2`} size={84} start={l(4, 0.1)} />
      <Text x={PX} y={260} w={1000} size={44} weight={800} color={C.muted} style={fadeUp(f, l(4, 0.45))}>long side can only be</Text>
      {['1', '5', '25'].map((v, i) => (
        <Pill key={v} x={PX + i * 200} y={350} color={[AMB, GRN, VIO][i]} style={{ ...fadeUp(f, l(4, 0.6 + i * 0.12)), fontSize: 64, padding: '8px 44px' }}>{v}</Pill>
      ))}
    </>
  );
};

const TriFig: React.FC<{ a: number; b: number; k: number; x: number; y: number; o: number; color: string }> = ({ a, b, k, x, y, o, color }) => (
  <g opacity={o}>
    <path d={`M ${x} ${y} L ${x + b * k} ${y} L ${x} ${y - a * k} Z`} fill={color} fillOpacity={0.2} stroke={color} strokeWidth={5} strokeLinejoin="round" />
    <RightMark v={[x, y]} a={[x + 10, y]} b={[x, y - 10]} size={16} color={color} />
  </g>
);

const Count2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const hdr = ease(f, 3, 10);
  const struck = ease(f, l(2, 0.88), 12);
  const cx = [100, 330, 480, 980, 1700];
  const Cell: React.FC<{ x: number; y: number; t: number; children: React.ReactNode }> = ({ x, y, t, children }) => (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, t) }}>{children}</div>
  );
  return (
    <>
      <Stage>
        <line x1={100} y1={205} x2={1840} y2={205} stroke={C.line} strokeWidth={4} />
        <line x1={240} y1={282} x2={330} y2={282} stroke={AMB} strokeWidth={8} strokeLinecap="round" opacity={ease(f, l(0, 0.3), 10)} />
        <TriFig a={3} b={4} k={28} x={240} y={500} o={ease(f, l(1, 0.1), 12)} color={GRN} />
        <TriFig a={7} b={24} k={8} x={240} y={630} o={ease(f, l(2, 0.1), 12)} color={VIO} />
      </Stage>
      {['long side', 'small triangle', '', 'stretch', 'points'].map((h, i) => (
        <div key={i} style={{ position: 'absolute', left: cx[i], top: 135, fontSize: 40, fontWeight: 800, color: C.muted, opacity: hdr, whiteSpace: 'nowrap' }}>{h}</div>
      ))}
      <Cell x={110} y={245} t={l(0, 0.1)}><Tex tex="1" size={64} /></Cell>
      <Cell x={480} y={250} t={l(0, 0.3)}><Tex tex={T`0^2 + 1^2 = 1^2`} size={54} /></Cell>
      <Cell x={980} y={250} t={l(0, 0.55)}><Tex tex={T`\times 2025`} size={54} /></Cell>
      <Cell x={1700} y={236} t={l(0, 0.7)}><span style={{ fontSize: 80, fontWeight: 900, color: AMB }}>4</span></Cell>
      <Cell x={110} y={415} t={l(1, 0.05)}><Tex tex="5" size={64} /></Cell>
      <Cell x={480} y={425} t={l(1, 0.5)}><Tex tex={T`3^2 + 4^2 = 5^2`} size={54} /></Cell>
      <Cell x={980} y={425} t={l(3, 0.15)}><Tex tex={T`\times 405 \to (1215, 1620)`} size={50} /></Cell>
      <Cell x={1700} y={405} t={l(3, 0.45)}><span style={{ fontSize: 80, fontWeight: 900, color: GRN }}>8</span></Cell>
      <Cell x={110} y={570} t={l(2, 0.05)}><Tex tex="25" size={64} /></Cell>
      <Cell x={480} y={580} t={l(2, 0.3)}><Tex tex={T`7^2 + 24^2 = 25^2`} size={54} /></Cell>
      <Cell x={980} y={580} t={l(3, 0.6)}><Tex tex={T`\times 81 \to (567, 1944)`} size={50} /></Cell>
      <Cell x={1700} y={560} t={l(3, 0.85)}><span style={{ fontSize: 80, fontWeight: 900, color: VIO }}>8</span></Cell>
      <div style={{ position: 'absolute', left: 480, top: 690, whiteSpace: 'nowrap', opacity: ease(f, l(2, 0.45), 8) * (1 - ease(f, l(3, 0), 8)) }}>
        <Tex tex={T`15\text{-}20\text{-}25 = (3, 4, 5) \times 5`} size={46} color={C.red} />
        <div style={{ position: 'absolute', left: -6, top: 24, height: 5, width: 560 * struck, background: C.red, borderRadius: 4 }} />
      </div>
      <Eq x={300} y={735} tex={T`4 + 8 + 8 = 20`} size={76} start={l(4, 0.1)} color={C.green} />
      <Chip x={1000} y={750} color={C.violet} o={ease(f, l(4, 0.6), 10)} size={40}>know your triangles → families</Chip>
    </>
  );
};

const TrapHead: React.FC<{ o: number; letter: string }> = ({ o, letter }) => (o <= 0 ? null : <Pill x={PX} y={90} color={C.red} style={{ opacity: o }}>Choice {letter}</Pill>);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const win = (a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b - 10, 10));
  const oB = win(l(0, 0), l(1, 0));
  const oD = win(l(1, 0), l(2, 0));
  const oA = win(l(2, 0), l(5, 0));
  const oE = win(l(5, 0), l(6, 0));
  const oT = ease(f, l(6, 0), 10);
  const bright = oB + oD > 0 ? 1 : 0.3;
  const dotsDim = oA > 0 || oE > 0 || oT > 0 ? 0.3 : 1;
  const rows: [string, number][] = [[T`(3, 4) \times 405`, 0], [T`(9, 12) \times 135`, 1], [T`(27, 36) \times 45`, 2]];
  void bright;
  return (
    <>
      <Stage>
        <Circ dim={dotsDim === 1 ? 1 : 0.5} grid />
        <g opacity={dotsDim}>
          {[...F7].map((p, i) => <Dt key={`v${i}`} p={p} color={VIO} />)}
          {[...F15].map((p, i) => <Dt key={`g${i}`} p={p} color={GRN} />)}
          {AX.map((p, i) => <Dt key={`a${i}`} p={p} color={AMB} hollow={oB > 0.05 && f < l(1, 0)} o={f < l(0, 0.3) ? 0 : 1} />)}
        </g>
        {oD > 0 && AX.map((p, i) => <circle key={`d${i}`} cx={M(p)[0]} cy={M(p)[1]} r={26} fill="none" stroke={C.red} strokeWidth={6} opacity={ease(f, l(1, 0.45), 8) * oD} />)}
        {oD > 0 && <Lab p={[858, 450]} text="same dot" size={40} color={C.red} anchor="start" o={ease(f, l(1, 0.7), 8) * oD} />}
      </Stage>
      <TrapHead o={oB} letter="B" />
      <TrapHead o={oD} letter="D" />
      <TrapHead o={oA} letter="A" />
      <TrapHead o={oE} letter="E" />
      <Eq y={200} tex={T`8 + 8 = 16`} size={84} start={l(0, 0.35)} color={C.red} opacity={oB} />
      <Text x={PX} y={330} w={900} size={44} weight={800} color={C.muted} style={{ opacity: ease(f, l(0, 0.5), 10) * oB }}>no points on the axes</Text>
      <Eq y={200} tex={T`8 + 8 + 8 = 24`} size={84} start={l(1, 0.1)} color={C.red} opacity={oD} />
      <Eq y={310} tex={T`(25, -0) = (25, 0)`} size={66} start={l(1, 0.6)} opacity={oD} />
      <Card x={PX} y={190} w={960} o={ease(f, l(2, 0.15), 12) * oA} style={{ fontSize: 46, fontWeight: 800, border: `5px solid ${C.violet}` }}>
        shortcut: 4 × (number of 5s + 1)
      </Card>
      <Text x={PX} y={330} w={900} size={40} weight={700} color={C.muted} style={{ opacity: ease(f, l(2, 0.6), 10) * oA }}>3s don't add points here</Text>
      <Eq y={420} tex={T`2025 = 3^4 \cdot 5^2`} size={58} start={l(3, 0.1)} opacity={oA * (1 - ease(f, l(4, 0.0), 8))} />
      <Eq y={520} tex={T`4 \times (2 + 1) = 12`} size={70} start={l(3, 0.5)} color={C.red} opacity={oA * (1 - ease(f, l(4, 0.0), 10))} />
      <Eq y={420} tex={T`2025^2 = 3^8 \cdot 5^4`} size={58} start={l(4, 0.1)} opacity={oA * ease(f, l(4, 0.0), 8)} />
      <Eq y={520} tex={T`4 \times (4 + 1) = 20`} size={70} start={l(4, 0.5)} color={C.green} opacity={oA * ease(f, l(4, 0.0), 8)} />
      <Eq y={190} tex={T`4 + 8 + 8 + \textcolor{#ef4343}{8} + \textcolor{#ef4343}{8} = 36`} size={64} start={l(5, 0.2)} opacity={oE} />
      <Chip x={PX} y={330} color={C.red} o={ease(f, l(5, 0.55), 10) * oE} size={44}>9-12-15</Chip>
      <Chip x={PX + 330} y={330} color={C.red} o={ease(f, l(5, 0.75), 10) * oE} size={44}>27-36-45</Chip>
      <div style={{ opacity: oT }}>
        {rows.map(([t, i]) => (
          <Eq key={i} x={PX} y={130 + i * 130} tex={t + T` = (1215, 1620)`} size={50} start={l(6, 0.1 + i * 0.2)} />
        ))}
      </div>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: oT }}>
        {rows.map(([, i]) => <Arrow key={i} a={[1620, 155 + i * 130]} b={[1744, 270]} color={C.violet} o={ease(f, l(6, 0.55 + i * 0.1), 8)} p={ease(f, l(6, 0.55 + i * 0.1), 14)} />)}
        <circle cx={1770} cy={270} r={16} fill={C.violet} stroke="#fff" strokeWidth={3} opacity={ease(f, l(6, 0.6), 8)} />
      </svg>
      <Text x={PX + 100} y={520} w={900} size={46} weight={900} color={C.green} style={{ opacity: ease(f, l(6, 0.8), 10) * oT }}>all land on the very same points</Text>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Axes />
        <circle cx={O[0]} cy={O[1]} r={RV} fill={C.card} stroke={C.ink} strokeWidth={6} />
      </Stage>
      <Prompt x={PX} y={200} w={1000} variant marks={[at(scene, 0, 0.4), at(scene, 0, 0.75)]} o={ease(f, 2, 12)} />
    </>
  );
};

const VCELL: Record<number, string> = { 0: '169 = 13²', 5: '144 = 12²' };

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const vals = range(10).map((m) => 169 - m * m);
  const lit = ease(f, l(2, 0.55), 12);
  const tableO = ease(f, l(2, 0.0), 8) * (1 - ease(f, l(3, 0.05), 12));
  const chime = l(4, 0.85);
  const V4: Pt[] = [[0, 13], [5, 12]];
  const mirrors = [...fam(5, 12).slice(1), ...[[13, 0], [0, -13], [-13, 0]] as Pt[]];
  return (
    <>
      <Stage>
        <Axes />
        <circle cx={O[0]} cy={O[1]} r={RV} fill={C.card} stroke={C.ink} strokeWidth={6} />
        {V4.map((p, i) => <Dt key={i} p={p} m={MV} color={i ? VIO : AMB} s={pop(f, l(2, 0.7 + i * 0.1))} />)}
        {mirrors.map((p, i) => <Dt key={`m${i}`} p={p} m={MV} color={i < 7 ? VIO : AMB} s={pop(f, i < 7 ? l(3, 0.45 + i * 0.03) : l(3, 0.15 + (i - 7) * 0.05))} />)}
      </Stage>
      <Chain nums={['117', '39', '13']} starts={[l(0, 0.1), l(0, 0.45), l(0, 0.8)]} y={90} />
      <Eq y={190} tex={T`m^2 + n^2 = 13^2 = 169`} size={58} start={l(1, 0.1)} />
      <Eq y={280} tex={T`10^2 + 10^2 = 200 > 169`} size={52} start={l(1, 0.5)} />
      <Eq y={365} tex={T`m \le 9`} size={58} start={l(1, 0.85)} color={C.green} />
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: tableO }}>
        {vals.map((v, m) => {
          const on = m in VCELL && lit > 0.5;
          return (
            <div key={m} style={{ position: 'absolute', left: PX + Math.floor(m / 5) * 480, top: 450 + (m % 5) * 66, width: 450, height: 56, boxSizing: 'border-box', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 14, padding: '0 16px', whiteSpace: 'nowrap', background: on ? (m ? VIO : AMB) : C.card, color: on ? '#fff' : C.ink, opacity: ease(f, l(2, 0.05 + m * 0.05), 6) * (m in VCELL ? 1 : 1 - 0.6 * lit), fontSize: 46, fontWeight: 800, border: `3px solid ${C.line}` }}>
              <span style={{ fontSize: 48, width: 60 }}>{m}</span>
              {on ? VCELL[m] : v}
            </div>
          );
        })}
      </div>
      <Eq y={450} tex={T`(0, 13): \; 4`} size={70} start={l(3, 0.15)} color={AMB} />
      <Eq y={560} tex={T`(5, 12): \; 8`} size={70} start={l(3, 0.45)} color={VIO} />
      <Eq y={680} tex={T`4 + 8`} size={76} start={l(3, 0.8)} />
      <Eq x={PX + 280} y={680} tex={T`= 12`} size={76} start={l(4, 0.4)} color={C.green} />
      <Sequence from={chime} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const cardOut = fadeTo(f, l(2, 0.05));
  const dotsIn = ease(f, l(1, 0.1), 10);
  const famCol = (p: Pt) => (F7.some((q) => q[0] === p[0] && q[1] === p[1]) ? VIO : F15.some((q) => q[0] === p[0] && q[1] === p[1]) ? GRN : AMB);
  return (
    <>
      <div style={{ opacity: cardOut }}>
        <Stage>
          <Circ grid />
          {[...F7, ...F15, ...AX].map((p, i) => <Dt key={i} p={p} color={famCol(p)} s={pop(f, l(1, 0.1 + i * 0.02))} o={dotsIn} />)}
          <Lab p={[858, 490]} text="−0 = 0" size={44} color={AMB} anchor="start" o={ease(f, l(1, 0.7), 10)} />
        </Stage>
        <Card x={PX} y={112} w={1000} o={ease(f, 4, 12)} style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.5 }}>
          <Tex tex={T`x^2 + y^2 = \text{multiple of } 3`} size={52} />
          <br />
          <Tex tex={T`\Rightarrow\; x, y \text{ multiples of } 3`} size={52} color={C.green} />
        </Card>
        <Chain nums={['2025', '675', '225', '75', '25']} starts={[l(0, 0.5), l(0, 0.62), l(0, 0.74), l(0, 0.84), l(0, 0.94)]} y={370} />
      </div>
      <SignOff start={l(2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: pauseScene(false),
  'sol1-threes': Threes,
  'sol1-shrink': Shrink,
  'sol1-list': List,
  'sol1-count': Count,
  'sol2-family': Family,
  'sol2-count': Count2,
  traps: Traps,
  variant: Variant,
  try2: pauseScene(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a street grid, home, and a drone flying 2025 blocks to a "?" corner. No answer.
export const Thumb: React.FC = () => {
  const h: Pt = [200, 470];
  const q: Pt = [470, 290];
  const r = Math.hypot(q[0] - h[0], q[1] - h[1]);
  const a0 = (Math.atan2(q[1] - h[1], q[0] - h[0]) * 180) / Math.PI;
  const d: Pt = [h[0] + (q[0] - h[0]) * 0.66, h[1] + (q[1] - h[1]) * 0.66];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Where', 'can it', <span key="n" style={{ color: C.red }}>land?</span>]}>
      <svg viewBox="0 0 660 680" style={{ width: '100%', height: '100%' }}>
        <g stroke={C.line} strokeWidth={8}>
          {range(8).map((i) => <line key={`v${i}`} x1={20 + i * 90} y1={20} x2={20 + i * 90} y2={650} />)}
          {range(8).map((i) => <line key={`h${i}`} x1={20} y1={20 + i * 90} x2={650} y2={20 + i * 90} />)}
        </g>
        <path d={arcPath(h, r, a0 - 52, a0 + 52)} fill="none" stroke={C.violet} strokeWidth={10} strokeDasharray="22 16" strokeLinecap="round" />
        <line x1={h[0]} y1={h[1]} x2={q[0]} y2={q[1]} stroke={C.violet} strokeWidth={14} strokeLinecap="round" />
        <House x={h[0]} y={h[1] + 34} s={1.9} />
        <circle cx={q[0]} cy={q[1]} r={58} fill={C.card} stroke={C.red} strokeWidth={12} />
        <text x={q[0]} y={q[1] + 4} fill={C.red} fontFamily={NUNITO} fontWeight={900} fontSize={96} textAnchor="middle" dominantBaseline="middle">?</text>
        <Drone x={d[0]} y={d[1] - 6} s={1.5} />
        <g transform={`translate(${h[0] + (q[0] - h[0]) * 0.32} ${h[1] + (q[1] - h[1]) * 0.32}) rotate(${a0})`}>
          <text x={0} y={74} fill={C.violet} fontFamily={NUNITO} fontWeight={900} fontSize={66} textAnchor="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={10}>2025</text>
        </g>
      </svg>
    </ThumbFrame>
  );
};
