import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Check, Choices, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-sixes-while-you-wait';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const G = '#0cc281'; // 1
const V = '#7b61ff'; // 2
const A = '#f59e0b'; // 6 (what we count)
const BL = '#3b82f6'; // 3 (variant)
const GR = '#9aa1b0';
const RED = C.red;
const FC: Record<number, string> = { 1: G, 2: V, 6: A };

// ---------- dice ----------
const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};

/** A die face. `ring`: 0..1 coloured halo; `cross`: 0..1 dims to 30% and draws one grey diagonal. */
const Die: React.FC<{ cx: number; cy: number; s: number; face: number; col?: string; ring?: number; o?: number; rot?: number; cross?: number; crossCol?: string }> = ({ cx, cy, s, face, col, ring = 0, o = 1, rot = 0, cross = 0, crossCol = GR }) => (
  <g opacity={o} transform={`rotate(${rot} ${cx} ${cy})`}>
    <g opacity={1 - 0.7 * cross}>
    {col && ring > 0 && <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx={s * 0.2} fill="none" stroke={col} strokeOpacity={0.32 * ring} strokeWidth={s * 0.22} />}
    <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx={s * 0.2} fill={C.card} stroke={col ?? GR} strokeWidth={s * 0.07} />
    {col && <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx={s * 0.2} fill={col} fillOpacity={0.13} />}
    {PIPS[face].map(([px, py], i) => (
      <circle key={i} cx={cx + px * s * 0.26} cy={cy + py * s * 0.26} r={s * 0.075} fill={col ? C.ink : GR} />
    ))}
    </g>
    {cross > 0 && <line x1={cx - s * 0.6} y1={cy - s * 0.6} x2={cx - s * 0.6 + s * 1.2 * cross} y2={cy - s * 0.6 + s * 1.2 * cross} stroke={crossCol} strokeWidth={s * 0.09} strokeLinecap="round" opacity={0.85} />}
  </g>
);

const dcol = (n: number) => FC[n];

/** The six faces in a row (brief: size 110, centres x = 300 + 150(k-1), y = 170). */
const SX = (k: number) => 680 + 150 * (k - 1);
const Strip: React.FC<{ y?: number; ring?: number[]; cross?: number[]; dx?: number[]; rot?: number[]; o?: number[] }> = ({ y = 170, ring = [], cross = [], dx = [], rot = [], o = [] }) => (
  <>
    {range(6).map((i) => (
      <Die key={i} cx={SX(i + 1) + (dx[i] ?? 0)} cy={y} s={110} face={i + 1} col={dcol(i + 1)} ring={ring[i] ?? 0} cross={cross[i] ?? 0} rot={rot[i] ?? 0} o={o[i] ?? 1} />
    ))}
  </>
);

const fu = (f: number, start: number, mult = 1): React.CSSProperties => {
  const o = fadeUp(f, start);
  return { ...o, opacity: (o.opacity as number) * mult };
};

const At: React.FC<{ x: number; y: number; tex: string; size: number; color?: string; style?: React.CSSProperties }> = ({ x, y, tex, size, color, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...style }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const Mid: React.FC<{ cx: number; y: number; tex: string; size: number; color?: string; style?: React.CSSProperties }> = ({ cx, y, tex, size, color, style }) => (
  <div style={{ position: 'absolute', left: cx - 800, width: 1600, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', ...style }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const Lab: React.FC<{ cx: number; y: number; w?: number; size?: number; color?: string; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ cx, y, w = 700, size = 52, color = C.ink, weight = 900, style, children }) => (
  <Text x={cx} y={y} w={w} size={size} weight={weight} color={color} align="center" style={style}>{children}</Text>
);
const CPill: React.FC<{ y: number; color: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ y, color, style, children }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', ...style }}>
    <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </div>
);
const Six: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: A, fontWeight: 900 }}>{children}</span>;

/** Answer badge ("C"); the chime lands at `start`. */
const Badge: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {p > 0 && (
        <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: 110, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${p})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{children}</div>
      )}
    </>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Stage box with a header; `h` small = header strip. */
const SBox: React.FC<{ x: number; y: number; w: number; h: number; n: 1 | 2 | 3; sub: string; o?: number; col?: string }> = ({ x, y, w, h, n, sub, o = 1, col }) => {
  const c = col ?? (n === 1 ? G : n === 2 ? V : BL);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `7px solid ${c}`, borderRadius: 30, background: C.card, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: o }}>
      <div style={{ position: 'absolute', left: 28, top: 10, fontSize: 52, fontWeight: 900, color: c, whiteSpace: 'nowrap' }}>
        Stage {n}<span style={{ fontSize: 40, fontWeight: 800, color: C.ink, marginLeft: 18 }}>{sub}</span>
      </div>
    </div>
  );
};

/** A game card: opening die, result text under it. */
const Card: React.FC<{ cx: number; cy: number; w?: number; h?: number; face: number; o?: number; res?: React.ReactNode; resCol?: string; resO?: number }> = ({ cx, cy, w = 220, h = 230, face, o = 1, res, resCol = C.ink, resO = 1 }) => (
  <>
    <Stage>
      <g opacity={o}>
        <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={26} fill={C.card} stroke={C.line} strokeWidth={5} />
        <Die cx={cx} cy={cy - h / 2 + 75} s={100} face={face} col={dcol(face)} ring={0.7} />
      </g>
    </Stage>
    <div style={{ position: 'absolute', left: cx - w / 2, width: w, top: cy + h / 2 - 82, textAlign: 'center', fontSize: 34, fontWeight: 900, color: resCol, opacity: o * resO, lineHeight: 1.1, whiteSpace: 'nowrap' }}>{res}</div>
  </>
);

/** Loop arrow: from (x0,y0) down to yb, left to xl, up to yt, arrowhead pointing up. */
const Loop: React.FC<{ x0: number; y0: number; yb: number; xl: number; yt: number; p: number; col?: string }> = ({ x0, y0, yb, xl, yt, p, col = V }) => {
  const len = Math.abs(yb - y0) + (x0 - xl) + Math.abs(yb - yt);
  return (
    <Stage>
      <g opacity={p > 0 ? 1 : 0}>
        <path d={`M ${x0} ${y0} V ${yb} H ${xl} V ${yt}`} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
        {p > 0.95 && <path d={`M ${xl - 18} ${yt + 28} L ${xl} ${yt} L ${xl + 18} ${yt + 28}`} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}
      </g>
    </Stage>
  );
};

const Slot: React.FC<{ cx: number; cy: number; s: number; n: number; fill: number }> = ({ cx, cy, s, n, fill }) => (
  <g>
    <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx={s * 0.2} fill="none" stroke={GR} strokeWidth={5} strokeDasharray="14 12" opacity={0.7} />
    <text x={cx} y={cy + 2} fontFamily={NUNITO} fontWeight={900} fontSize={s * 0.5} fill={GR} opacity={0.5 * (1 - fill)} textAnchor="middle" dominantBaseline="central">{n}</text>
    {fill > 0 && <Die cx={cx} cy={cy} s={s} face={n} col={dcol(n)} o={fill} />}
  </g>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xs = [560, 960, 1360];
  const l1 = at(scene, 1, 0);
  const dim = ease(f, l1 + 4, 10);
  const eq = ease(f, l1 + 8, 12);
  const icon = (x: number, ok: boolean, st: number) => (
    <g opacity={ease(f, st, 8)}>
      <circle cx={x} cy={590} r={32} fill={ok ? C.primary : GR} />
      {ok ? <path d={`M ${x - 15} ${591} L ${x - 5} ${602} L ${x + 16} ${578}`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <text x={x} y={592} fontFamily={NUNITO} fontWeight={900} fontSize={46} fill="#fff" textAnchor="middle" dominantBaseline="central">?</text>}
    </g>
  );
  return (
    <>
      <Stage>
        <Die cx={560} cy={380} s={240} face={1} col={G} ring={1} />
        <Die cx={960} cy={380} s={240} face={2} col={V} ring={1} o={1 - dim} />
        <Die cx={1360} cy={380} s={240} face={6} col={A} ring={1} />
        {icon(560, true, at(scene, 0, 0.25))}
        <g opacity={1 - dim}>{icon(960, true, at(scene, 0, 0.45))}</g>
        {icon(1360, false, at(scene, 0, 0.75))}
      </Stage>
      <Lab cx={760} y={630} w={600} size={48} color={C.ink} style={{ opacity: ease(f, at(scene, 0, 0.3), 8) * fadeTo(f, l1, 0, 8) }}>must show up</Lab>
      <Lab cx={1360} y={630} w={500} size={48} color={C.ink} style={{ opacity: ease(f, at(scene, 0, 0.8), 8) }}>may never show up</Lab>
      <div style={{ position: 'absolute', left: 860, width: 200, top: 295, textAlign: 'center', fontSize: 190, fontWeight: 900, color: C.ink, opacity: eq, lineHeight: 1 }}>=</div>
      <Lab cx={960} y={720} w={1500} size={64} style={{ opacity: eq }}>
        average <span style={{ color: G }}>1s</span> = average <Six>6s</Six>
      </Lab>
    </>
  );
};

const QTEXT = (
  <>
    A fair six-sided die is rolled until both a <span style={{ color: G, fontWeight: 900 }}>1</span> and a <span style={{ color: V, fontWeight: 900 }}>2</span> have appeared, in either order.
  </>
);
const choiceItems = [T`\dfrac12`, '1', T`\dfrac32`, '2', '3'].map((c, i) => <Tex key={i} tex={c} size={56} />);

const QCard: React.FC<{ hi?: number; mark?: number }> = ({ hi = -1, mark = 1e9 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 110, top: 120, width: 1700, height: 270, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: 135, top: 140, width: 1650, height: 135, borderRadius: 18, background: 'rgba(123,97,255,0.13)', opacity: hi >= 0 ? ease(f, hi, 8) : 0 }} />
      <Text x={160} y={145} w={1600} size={50} weight={700}>{QTEXT}</Text>
      <Text x={160} y={290} w={1600} size={50} weight={700}>
        What is the <Mark on={mark}>expected number of <Six>6s</Six></Mark> rolled?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rolling = f < at(scene, 1, 0);
  const face = rolling ? [4, 1, 5, 3, 6, 2][Math.floor(f / 5) % 6] : 4;
  const wob = rolling ? Math.sin(f * 0.9) * 14 : 0;
  const slots = ease(f, at(scene, 1, 0.15), 12);
  return (
    <>
      <div style={{ opacity: 1 }}>
        <QCard hi={at(scene, 1, 0)} mark={at(scene, 2, 0.1)} />
      </div>
      <Choices x={140} y={430} start={(i) => at(scene, 3, 0.35 + i * 0.12)} items={choiceItems} />
      <Stage>
        <Die cx={380} cy={720} s={180} face={face} col={rolling ? undefined : GR} rot={wob} />
        <g opacity={slots}>
          <Slot cx={1000} cy={720} s={130} n={1} fill={0} />
          <Slot cx={1200} cy={720} s={130} n={2} fill={0} />
        </g>
      </Stage>
      <Lab cx={1100} y={600} w={500} size={44} color={C.muted} style={{ opacity: slots }}>seen so far</Lab>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r1 = [5, 2, 3, 1];
  const r2 = [6, 4, 1, 6, 6, 3, 6, 1, 6, 2];
  const x = (i: number) => 420 + 120 * i;
  return (
    <>
      <Text x={960} y={110} w={1700} size={58} weight={800} align="center" style={fadeUp(f, 4)}>
        expected = the <Mark on={at(scene, 0, 0.3)}>average</Mark> over many games
      </Text>
      <Stage>
        {r1.map((n, i) => (
          <Die key={'a' + i} cx={x(i)} cy={340} s={90} face={n} col={dcol(n)} ring={0.5} o={ease(f, at(scene, 1, 0.02 + 0.06 * i), 10)} />
        ))}
        {r2.map((n, i) => (
          <Die key={'b' + i} cx={x(i)} cy={560} s={90} face={n} col={dcol(n)} ring={0.5} o={ease(f, at(scene, 1, 0.42 + 0.05 * i), 10)} />
        ))}
      </Stage>
      <Text x={x(3) + 90} y={304} w={300} size={52} weight={900} color={C.ink} style={{ opacity: ease(f, at(scene, 1, 0.3), 10) }}><Six>0</Six> sixes</Text>
      <Text x={x(9) + 90} y={524} w={300} size={52} weight={900} color={C.ink} style={{ opacity: ease(f, at(scene, 1, 0.88), 10) }}><Six>5</Six> sixes</Text>
    </>
  );
};

const makePause = (prompt: React.ReactNode[], withChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {prompt.map((p, i) => (
        <Text key={i} x={110} y={150 + i * 150} w={1150} size={50} weight={700} style={fadeUp(f, 6 + i * 4)}>{p}</Text>
      ))}
      {withChoices && <Choices x={110} y={640} start={() => 8} items={choiceItems} />}
      <Countdown scene={scene} seconds={5} x={1560} y={420} tick={TICK} />
    </>
  );
};

const Try1 = makePause([QTEXT, <>What is the expected number of <Six>6s</Six> rolled?</>], true);

// ---- solution 1 ----
const Ignore: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const wob = ease(f, 4, 8) * fadeTo(f, l(1, 0), 0, 6);
  const crossP = ease(f, l(1, 0.1), 14);
  const slide = ease(f, l(2, 0.05), 22);
  const fo = (k: number) => 1 - slide * (k >= 3 && k <= 5 ? 1 : 0);
  const sx = (k: number) => (k === 6 ? slide * (980 - SX(6)) : 0);
  const wobR = (k: number) => (k >= 3 && k <= 5 ? Math.sin((f + k * 5) * 0.8) * 9 * wob : 0);
  const tag = (k: number, cx: number, st: number) => (
    <Lab key={k} cx={cx} y={235} w={200} size={44} color={dcol(k)} style={{ opacity: ease(f, st, 8) }}>1 in 3</Lab>
  );
  const sb = ease(f, l(3, 0.1), 12);
  return (
    <>
      <Stage>
        {range(6).map((i) => {
          const k = i + 1;
          const lit = k === 1 || k === 2 || k === 6;
          return <Die key={k} cx={SX(k) + sx(k)} cy={170} s={110} face={k} col={lit ? dcol(k) : undefined} ring={lit ? 0.6 : 0} rot={wobR(k)} cross={lit ? 0 : crossP} o={fo(k)} />;
        })}
      </Stage>
      {tag(1, 680, l(2, 0.3))}
      {tag(2, 830, l(2, 0.5))}
      {tag(6, 980, l(2, 0.7))}
      <Text x={1060} y={238} w={800} size={44} weight={800} color={C.muted} style={{ opacity: ease(f, l(2, 0.75), 8) }}>of the rolls that matter</Text>
      <div style={{ opacity: sb }}>
        <SBox x={120} y={380} w={800} h={290} n={1} sub="ends at the first 1 or 2" o={sb} />
      </div>
      <SBox x={1000} y={380} w={800} h={290} n={2} sub="ends at the other one" o={ease(f, l(4, 0.1), 12)} />
      <Stage>
        <g opacity={sb}>
          <Die cx={420} cy={560} s={100} face={1} col={G} ring={0.6} />
          <Die cx={560} cy={560} s={100} face={2} col={V} ring={0.6} />
        </g>
        <g opacity={ease(f, l(4, 0.3), 12)}>
          <Die cx={1400} cy={560} s={100} face={2} col={V} ring={0.6} />
        </g>
      </Stage>
    </>
  );
};

const Stage1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const cx = [270, 530, 790];
  const faces = [1, 2, 6];
  const loop = ease(f, l(3, 0.45), 22);
  const six = ease(f, l(3, 0.15), 8);
  return (
    <>
      <Stage>
        <Strip ring={[0.6, 0.6, 0, 0, 0, 0.6]} cross={[0, 0, 1, 1, 1, 0]} />
      </Stage>
      <SBox x={120} y={300} w={800} h={500} n={1} sub="" />
      <At x={1080} y={300} tex={T`x=\text{average 6s in stage 1}`} size={50} style={fu(f, at(scene, 0, 0.3))} />
      <Lab cx={520} y={395} w={780} size={38} color={C.muted} weight={800} style={fu(f, l(1, 0.1))}>typical games (rolls that matter only)</Lab>
      {cx.map((x, i) => (
        <div key={i} style={{ opacity: ease(f, l(1, 0.35 + 0.18 * i), 10) }}>
          <Card cx={x} cy={560} w={220} face={faces[i]}
            res={i < 2 ? <span style={{ opacity: ease(f, l(2, 0.3 + 0.3 * i), 8), color: GR }}>stop: 0 <Six>6s</Six></span> : (
              <>
                <span style={{ opacity: six * fadeTo(f, l(4, 0), 0, 6), position: 'absolute', left: 0, right: 0 }}><Six>1 six</Six></span>
                <span style={{ opacity: ease(f, l(4, 0.1), 8), position: 'absolute', left: 0, right: 0 }}><Tex tex={T`1+x`} size={52} color={C.ink} /></span>
              </>
            )} />
        </div>
      ))}
      <Loop x0={790} y0={680} yb={750} xl={150} yt={420} p={loop} />
      <Lab cx={520} y={700} w={500} size={38} color={V} style={{ opacity: loop > 0.6 ? 1 : 0 }}>start again</Lab>
      <At x={1080} y={385} tex={T`x+x+x=0+0+(1+x)`} size={52} style={fu(f, l(5, 0.08))} />
      <At x={1080} y={465} tex={T`3x=1+x`} size={60} style={fu(f, l(5, 0.55))} />
      <At x={1080} y={545} tex={T`2x=1`} size={60} style={fu(f, l(6, 0.3))} />
      <At x={1080} y={640} tex={T`x=\dfrac12`} size={72} color={C.green} style={fu(f, l(6, 0.6))} />
      <Text x={1400} y={705} w={450} size={44} weight={900} color={A} style={fu(f, l(6, 0.7))}>6s on average</Text>
    </>
  );
};

const Stage2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const c1 = ease(f, l(1, 0.4), 14);
  const sw = ease(f, l(5, 0.35), 16); // swap 1 <-> 2
  const crossA = [0, sw, 1, 1, 1, 0];
  const crossB = [c1 * (1 - sw), 0, 1, 1, 1, 0];
  const cr = (i: number) => (i === 0 ? crossB[0] : i === 1 ? crossA[1] : 1);
  const loop = ease(f, l(3, 0.45), 22);
  return (
    <>
      <Stage>
        <Strip ring={[0.6, 0.6, 0, 0, 0, 0.6]} cross={range(6).map((i) => (i < 2 ? cr(i) : i === 5 ? 0 : 1))} />
      </Stage>
      <SBox x={120} y={300} w={800} h={500} n={2} sub="" o={ease(f, 2, 12)} />
      <Stage>
        <g opacity={ease(f, 6, 10)}>
          <Slot cx={690} cy={362} s={80} n={1} fill={1 - sw} />
          <Slot cx={800} cy={362} s={80} n={2} fill={sw} />
        </g>
      </Stage>
      {[300, 660].map((x, i) => (
        <div key={i} style={{ opacity: ease(f, l(2, 0.35 + 0.3 * i), 10) }}>
          <Card cx={x} cy={600} w={280} face={i === 0 ? (sw > 0.5 ? 1 : 2) : 6}
            res={i === 0 ? <span style={{ opacity: ease(f, l(3, 0.15), 8), color: GR }}>stop: 0 more</span> : (
              <>
                <span style={{ opacity: ease(f, l(3, 0.3), 8) * fadeTo(f, l(3, 0.6), 0, 6), position: 'absolute', left: 0, right: 0 }}><Six>1 six</Six></span>
                <span style={{ opacity: ease(f, l(3, 0.6), 8), position: 'absolute', left: 0, right: 0 }}><Tex tex={T`1+y`} size={52} color={C.ink} /></span>
              </>
            )} />
        </div>
      ))}
      <Loop x0={660} y0={730} yb={775} xl={150} yt={430} p={loop} />
      <At x={1080} y={300} tex={T`y+y=0+(1+y)`} size={64} style={fu(f, l(4, 0.1))} />
      <At x={1080} y={410} tex={T`2y=1+y`} size={72} style={fu(f, l(4, 0.42))} />
      <At x={1080} y={520} tex={T`y=1`} size={90} color={C.green} style={fu(f, l(4, 0.7))} />
      <Text x={1380} y={545} w={450} size={48} weight={900} color={A} style={fu(f, l(4, 0.78))}>6s on average</Text>
      <Lab cx={1460} y={720} w={700} size={44} color={V} style={{ opacity: sw }}>swap their jobs: still y = 1</Lab>
    </>
  );
};

const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <SBox x={120} y={200} w={800} h={340} n={1} sub="" />
      <SBox x={1000} y={200} w={800} h={340} n={2} sub="" />
      <Mid cx={520} y={265} tex={T`\dfrac12`} size={80} style={fu(f, l(0, 0.3))} />
      <Mid cx={1400} y={300} tex={T`1`} size={80} style={fu(f, l(0, 0.55))} />
      <Lab cx={520} y={470} w={500} size={38} color={A} style={fu(f, l(0, 0.35))}>6s on average</Lab>
      <Lab cx={1400} y={470} w={500} size={38} color={A} style={fu(f, l(0, 0.6))}>6s on average</Lab>
      <div style={{ position: 'absolute', left: 420, top: 590, display: 'flex', whiteSpace: 'nowrap' }}>
        <div style={fu(f, l(1, 0.05))}><Tex tex={T`\dfrac12+1`} size={84} /></div>
        <div style={fu(f, l(1, 0.62))}><Tex tex={T`{}=\dfrac32`} size={84} color={C.green} /></div>
      </div>
      <Badge x={1500} y={690} start={l(1, 0.93)}>C</Badge>
    </>
  );
};

// ---- solution 2 ----
const Wait: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const ringA = ease(f, l(1, 0.2), 12);
  const only2 = ease(f, l(4, 0.15), 12);
  const hide1 = fadeTo(f, l(4, 0), 0, 8); // panel rows of stage 1 leave
  const hide2 = fadeTo(f, l(6, 0), 0, 8);
  const bx = (r: number) => 420 + 120 * r;
  const b1 = ease(f, l(6, 0.1), 16);
  const b2 = ease(f, l(6, 0.35), 20);
  return (
    <>
      <Stage>
        <Strip ring={[ringA * (1 - only2), ringA, 0, 0, 0, 0]} o={[1, 1 - 0.75 * 0, 1, 1, 1, 1].map((v, i) => (only2 > 0 && i !== 1 ? 1 - 0.65 * only2 : v))} />
        {only2 > 0 && <Die cx={SX(2)} cy={170} s={110} face={2} col={V} ring={only2} />}
      </Stage>
      <Text x={1500} y={150} w={400} size={42} weight={900} color={C.ink} style={fu(f, l(0, 0.4))}>count <span style={{ color: C.red }}>ALL</span> rolls</Text>
      <div style={{ opacity: hide1 }}>
        <At x={1080} y={250} tex={T`\dfrac26=\dfrac13`} size={64} style={{ ...fu(f, l(1, 0.5)), opacity: ease(f, l(1, 0.5), 12) * fadeTo(f, l(2, 0.45), 0, 8) }} />
        <At x={1080} y={250} tex={T`W=\underbrace{1}_{\text{this roll}}+\underbrace{\dfrac23W}_{\text{start again}}`} size={60} style={fu(f, l(2, 0.5))} />
        <At x={140} y={330} tex={T`W-\dfrac23W=1`} size={60} style={fu(f, l(3, 0.15))} />
        <At x={140} y={470} tex={T`\dfrac13W=1`} size={60} style={fu(f, l(3, 0.4))} />
        <At x={140} y={625} tex={T`W=3`} size={80} color={C.green} style={fu(f, l(3, 0.7))} />
        <Text x={480} y={650} w={500} size={46} weight={900} color={C.ink} style={fu(f, l(3, 0.75))}>rolls on average</Text>
      </div>
      <div style={{ opacity: hide2 }}>
        <At x={1080} y={250} tex={T`\text{miss: }\dfrac56`} size={64} style={fu(f, l(4, 0.5))} />
        <At x={140} y={330} tex={T`V=1+\dfrac56V`} size={60} style={fu(f, l(5, 0.1))} />
        <At x={140} y={470} tex={T`\dfrac16V=1`} size={60} style={fu(f, l(5, 0.4))} />
        <At x={140} y={625} tex={T`V=6`} size={80} color={C.green} style={fu(f, l(5, 0.65))} />
        <Text x={480} y={650} w={500} size={46} weight={900} color={C.ink} style={fu(f, l(5, 0.72))}>rolls on average</Text>
      </div>
      <Stage>
        <rect x={bx(0)} y={470} width={360 * b1} height={110} rx={16} fill={G} opacity={0.9} />
        <rect x={780} y={470} width={720 * b2} height={110} rx={16} fill={V} opacity={0.9} />
      </Stage>
      {b1 > 0.7 && <Lab cx={600} y={497} w={340} size={52} color="#fff" style={{ opacity: b1 }}>3 rolls</Lab>}
      {b2 > 0.7 && <Lab cx={1140} y={497} w={600} size={52} color="#fff" style={{ opacity: b2 }}>6 rolls</Lab>}
      <Mid cx={960} y={650} tex={T`3+6=9`} size={110} color={C.green} style={fu(f, l(6, 0.55))} />
      <Text x={1280} y={690} w={500} size={48} weight={900} color={C.ink} style={fu(f, l(6, 0.62))}>rolls on average</Text>
    </>
  );
};

const Share: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const first = fadeTo(f, l(4, 0), 0, 10);
  const row = [5, 2, 3, 1];
  const drop = ease(f, l(2, 0.15), 22);
  const afterDrop = f > l(2, 0.15) + 22;
  const wob = f < l(1, 0) ? Math.sin(f * 0.8) * 10 : 0;
  const rx = (i: number) => 330 + 190 * i;
  return (
    <>
      <div style={{ opacity: first }}>
        <Stage>
          <Die cx={380} cy={230} s={150} face={4} col={undefined} rot={wob} />
          {row.map((n, i) => {
            const t = ease(f, l(1, 0.1 + 0.17 * i), 12);
            return <Die key={i} cx={rx(i)} cy={430 - (1 - t) * 160} s={110} face={n} col={dcol(n)} ring={0.4} o={t} rot={(1 - t) * 40} />;
          })}
          <rect x={1060} y={300} width={620} height={170} rx={30} fill={C.card} stroke={A} strokeWidth={7} opacity={ease(f, l(2, 0), 10)} />
        </Stage>
        <Lab cx={1370} y={485} w={600} size={42} color={A} style={{ opacity: ease(f, l(2, 0), 10) }}>6s on average</Lab>
        <Mid cx={730} y={150} tex={T`\dfrac16\text{ chance of a 6}`} size={64} style={fu(f, l(0, 0.5))} />
        {f >= l(2, 0.1) && !afterDrop && (
          <div style={{ position: 'absolute', left: 300 + (1310 - 300) * drop, top: 250 + (330 - 250) * drop, opacity: 1 }}>
            <Tex tex={T`+\dfrac16`} size={70} color={A} />
          </div>
        )}
        {afterDrop && <Mid cx={1370} y={335} tex={T`\dfrac16+\dfrac16+\dfrac16+\cdots`} size={52} color={A} style={{ opacity: first }} />}
        <Text x={rx(3) - 110} y={500} w={220} size={40} weight={900} color={RED} align="center" style={{ opacity: ease(f, l(1, 0.1 + 0.17 * 3) + 0.0, 1) * (f > l(1, 0.1 + 0.17 * 3) + 14 ? ease(f, l(1, 0.75), 8) : 0) }}>last roll</Text>
        <Mid cx={900} y={575} tex={T`9\times\dfrac16=\dfrac96=\dfrac32`} size={84} style={fu(f, l(3, 0.15))} />
        <Check x={1430} y={650} start={l(3, 0.85)}>{' '}</Check>
      </div>
      <Chime start={l(3, 0.93)} />
      <Stage>
        <g opacity={ease(f, l(4, 0.1), 12)}>
          <Die cx={560} cy={330} s={200} face={1} col={G} ring={1} />
          <Die cx={1360} cy={330} s={200} face={6} col={A} ring={1} />
        </g>
      </Stage>
      <div style={{ opacity: ease(f, l(4, 0.1), 12) }}>
        <Mid cx={960} y={265} tex={T`=`} size={130} />
        <Mid cx={560} y={490} tex={T`9\times\dfrac16`} size={80} />
        <Mid cx={1360} y={490} tex={T`9\times\dfrac16`} size={80} />
      </div>
      <CPill y={715} color={V} style={fu(f, l(5, 0.55))}>Use it when the average number of rolls is quick to find</CPill>
    </>
  );
};

// ---- traps ----
const MiniBox: React.FC<{ x: number; y: number; w: number; h: number; n: 1 | 2; val?: React.ReactNode; o?: number; sub?: string }> = ({ x, y, w, h, n, val, o = 1, sub }) => {
  const c = n === 1 ? G : V;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `7px solid ${c}`, borderRadius: 26, background: C.card, opacity: o, textAlign: 'center' }}>
      <div style={{ fontSize: 46, fontWeight: 900, color: c, marginTop: 6 }}>Stage {n}</div>
      {sub && <div style={{ fontSize: 36, fontWeight: 800, color: C.muted }}>{sub}</div>}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 18, display: 'flex', justifyContent: 'center' }}>{val}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const wins = [
    { s: l(0, 0), e: l(1, 0), tag: 'A 1/2' },
    { s: l(1, 0), e: l(2, 0), tag: 'B 1' },
    { s: l(2, 0), e: l(4, 0), tag: 'D 2' },
    { s: l(4, 0), e: 1e9, tag: 'E 3' },
  ];
  const vis = (i: number) => ease(f, wins[i].s, 8) * fadeTo(f, wins[i].e, 0, 8);
  const head = (letter: string, val: string) => <At x={150} y={150} tex={T`\text{${letter}}\;\cdot\;${val}`} size={64} color={RED} />;
  const q = (
    <span style={{ fontSize: 100, fontWeight: 900, color: GR, lineHeight: 1 }}>?</span>
  );
  const six = (t: string) => <Tex tex={t} size={56} color={A} />;
  return (
    <>
      {wins.slice(0, 3).map((w, i) => (
        <div key={i} style={{ position: 'absolute', left: 420 + i * 240, top: 25, width: 210, height: 80, border: `5px solid ${RED}`, borderRadius: 20, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900, color: RED, opacity: ease(f, w.e, 10) }}>
          {w.tag}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 110, top: 130, width: 1700, height: 700, border: `7px solid ${RED}`, borderRadius: 36, background: C.card, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }} />
      {/* A */}
      <div style={{ opacity: vis(0) }}>
        {head('A', T`\dfrac12`)}
        <MiniBox x={190} y={330} w={520} h={290} n={1} val={six(T`\dfrac12`)} />
        <MiniBox x={760} y={330} w={520} h={290} n={2} val={q} sub="forgotten" o={ease(f, l(0, 0.5), 10)} />
        <At x={1380} y={410} tex={T`\dfrac12+\;?`} size={64} style={fu(f, l(0, 0.6))} />
      </div>
      {/* B */}
      <div style={{ opacity: vis(1) }}>
        {head('B', '1')}
        <MiniBox x={190} y={330} w={520} h={290} n={1} val={q} sub="forgotten" />
        <MiniBox x={760} y={330} w={520} h={290} n={2} val={six('1')} />
        <At x={1380} y={430} tex={T`?\;+1`} size={64} style={fu(f, l(1, 0.5))} />
      </div>
      {/* D */}
      <div style={{ opacity: vis(2) }}>
        {head('D', '2')}
        <MiniBox x={190} y={290} w={520} h={290} n={1} val={f >= l(3, 0.45) ? six(T`\dfrac12`) : six('1')} />
        <MiniBox x={760} y={290} w={520} h={290} n={2} val={six('1')} />
        <Mid cx={735} y={600} tex={T`1+1=2`} size={60} style={{ opacity: ease(f, l(2, 0.3), 10) * fadeTo(f, l(3, 0.45), 0.35, 8) }} />
        <Stage>
          <g opacity={ease(f, l(3, 0.05), 10)}>
            <Die cx={380} cy={725} s={90} face={1} col={G} ring={0.6} />
            <Die cx={520} cy={725} s={90} face={2} col={V} ring={0.6} />
            <Die cx={1020} cy={725} s={90} face={2} col={V} ring={0.6} />
          </g>
        </Stage>
        <Lab cx={450} y={775} w={500} size={36} color={G} style={{ opacity: ease(f, l(3, 0.1), 10) }}>two enders</Lab>
        <Lab cx={1020} y={775} w={500} size={36} color={V} style={{ opacity: ease(f, l(3, 0.15), 10) }}>one ender</Lab>
      </div>
      {/* E */}
      <div style={{ opacity: vis(3) }}>
        {head('E', '3')}
        <Stage>
          <rect x={420} y={380} width={360} height={110} rx={16} fill={G} opacity={0.9} />
        </Stage>
        <Lab cx={600} y={407} w={340} size={52} color="#fff">3 rolls</Lab>
        <Stage>
          <line x1={580} y1={437} x2={700} y2={437} stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={ease(f, l(4, 0.5), 10)} />
        </Stage>
        <Text x={870} y={400} w={500} size={80} weight={900} color={A} style={{ opacity: ease(f, l(4, 0.6), 10) }}>6s?</Text>
        <Lab cx={600} y={540} w={800} size={44} color={C.muted}>stage 1: average rolls</Lab>
      </div>
    </>
  );
};

// ---- variant ----
const SC = { x: 520, y: 450, r: 290 };
const sliceCol = (k: number) => (k === 1 ? G : k === 2 ? V : k === 3 ? BL : k === 10 ? A : undefined);
const Spinner: React.FC<{ cx: number; cy: number; r: number; fade?: number; lab?: number }> = ({ cx, cy, r, fade = 0, lab = 1 }) => (
  <g>
    {range(10).map((i) => {
      const k = i + 1;
      const a0 = ((36 * (k - 1) - 18) * Math.PI) / 180;
      const a1 = ((36 * (k - 1) + 18) * Math.PI) / 180;
      const p = (a: number, rr: number) => `${cx + rr * Math.sin(a)} ${cy - rr * Math.cos(a)}`;
      const c = sliceCol(k);
      const o = c ? 1 : 1 - 0.7 * fade;
      const am = (36 * (k - 1) * Math.PI) / 180;
      return (
        <g key={k} opacity={o}>
          <path d={`M ${cx} ${cy} L ${p(a0, r)} A ${r} ${r} 0 0 1 ${p(a1, r)} Z`} fill={c ? c : '#fff'} fillOpacity={c ? 0.3 : 1} stroke={c ?? GR} strokeWidth={5} />
          <text x={cx + r * 0.72 * Math.sin(am)} y={cy - r * 0.72 * Math.cos(am) + 2} fontFamily={NUNITO} fontWeight={900} fontSize={r * 0.17} fill={c ? C.ink : GR} textAnchor="middle" dominantBaseline="central" opacity={lab}>{k}</text>
        </g>
      );
    })}
    <circle cx={cx} cy={cy} r={r * 0.07} fill={C.ink} />
    <path d={`M ${cx - 18} ${cy - r - 34} L ${cx + 18} ${cy - r - 34} L ${cx} ${cy - r + 6} Z`} fill={C.ink} />
  </g>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Spinner cx={SC.x} cy={SC.y} r={SC.r} />
        <g opacity={ease(f, l(1, 0.1), 12)}>
          <Slot cx={1180} cy={390} s={130} n={1} fill={0} />
          <Slot cx={1360} cy={390} s={130} n={2} fill={0} />
          <Slot cx={1540} cy={390} s={130} n={3} fill={0} />
        </g>
      </Stage>
      <Text x={960} y={190} w={800} size={52} weight={800} style={fu(f, l(0, 0.2))}>spinner with 10 equal slices</Text>
      <Text x={960} y={560} w={900} size={56} weight={900} style={fu(f, l(1, 0.5))}>expected number of <span style={{ color: A }}>10s</span>?</Text>
    </>
  );
};

const Try2 = (({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Spinner cx={330} cy={520} r={230} />
      </Stage>
      <Text x={650} y={200} w={700} size={50} weight={700} style={fadeUp(f, 6)}>Spin until <span style={{ color: G, fontWeight: 900 }}>1</span>, <span style={{ color: V, fontWeight: 900 }}>2</span> and <span style={{ color: BL, fontWeight: 900 }}>3</span> have all appeared.</Text>
      <Text x={650} y={430} w={700} size={50} weight={700} style={fadeUp(f, 10)}>Expected number of <Six>10s</Six>?</Text>
      <Countdown scene={scene} seconds={5} x={1640} y={420} tick={TICK} />
    </>
  );
}) as SceneComponent;

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const fade = ease(f, l(0, 0.3), 16);
  const head = (n: 1 | 2 | 3, y: number, sub: string, st: number) => (
    <div style={{ position: 'absolute', left: 1000, top: y, fontSize: 50, fontWeight: 900, color: n === 1 ? G : n === 2 ? V : BL, whiteSpace: 'nowrap', ...fadeUp(f, st) }}>
      Stage {n}<span style={{ fontSize: 40, fontWeight: 800, color: C.ink, marginLeft: 16 }}>{sub}</span>
    </div>
  );
  return (
    <>
      <Stage>
        <Spinner cx={SC.x} cy={SC.y} r={SC.r} fade={fade} />
      </Stage>
      {head(1, 130, 'needs a 1, 2 or 3', l(0, 0.6))}
      {head(2, 340, 'two numbers to find', l(0, 0.8))}
      {head(3, 545, 'one number to find', l(0, 0.95))}
      <At x={1000} y={195} tex={T`4x=1+x,\;\;3x=1,\;\;x=\dfrac13`} size={56} style={fu(f, l(1, 0.5))} />
      <At x={1680} y={305} tex={T`\dfrac12`} size={60} color={C.green} style={fu(f, l(2, 0.6))} />
      <At x={1680} y={525} tex={T`1`} size={60} color={C.green} style={fu(f, l(2, 0.85))} />
      <Mid cx={1400} y={700} tex={T`\dfrac13+\dfrac12+1=\dfrac{11}{6}`} size={62} style={fu(f, l(3, 0.4))} />
      <Chime start={l(3, 0.93)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const c = ease(f, l(0, 0.2), 14);
  return (
    <>
      <Stage>
        <Strip ring={[0.6, 0.6, 0, 0, 0, 0.6]} cross={[0, 0, c, c, c, 0]} />
      </Stage>
      <SBox x={120} y={310} w={800} h={110} n={1} sub="" o={ease(f, l(0, 0.5), 12)} />
      <SBox x={1000} y={310} w={800} h={110} n={2} sub="" o={ease(f, l(0, 0.75), 12)} />
      <Mid cx={960} y={470} tex={T`\dfrac12+1=\dfrac32`} size={84} style={fu(f, l(1, 0.2))} />
      <Lab cx={960} y={720} w={900} size={54} color={A} style={fu(f, l(1, 0.5))}>6s on average</Lab>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-ignore': Ignore,
  'sol1-stage1': Stage1,
  'sol1-stage2': Stage2,
  'sol1-add': Add,
  'sol2-wait': Wait,
  'sol2-share': Share,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 1 / 2 dice and a big 6 with a "?". No crosses, no 3/2, no choice row.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Lucky or', <span key="h" style={{ color: RED, whiteSpace: 'nowrap' }}>Rare?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Die cx={110} cy={170} s={170} face={1} col={G} ring={1} />
      <Die cx={325} cy={170} s={170} face={2} col={V} ring={1} />
      <Die cx={555} cy={170} s={180} face={6} col={A} ring={1} />
      <text x={340} y={500} fontFamily={NUNITO} fontWeight={900} fontSize={300} fill={A} textAnchor="middle" dominantBaseline="central">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
