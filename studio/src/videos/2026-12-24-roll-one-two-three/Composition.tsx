import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-roll-one-two-three';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const G = '#0cc281'; // 1
const V = '#7b61ff'; // 2
const A = '#f59e0b'; // 3
const BL = '#3b82f6'; // 4 (variant)
const GR = '#9aa1b0';
const RED = C.red;
const FC: Record<number, string> = { 1: G, 2: V, 3: A, 4: BL };

// ---------- dice ----------
const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};

const Die: React.FC<{ cx: number; cy: number; s: number; face: number; col?: string; lit?: number; o?: number; rot?: number; tint?: string }> = ({ cx, cy, s, face, col, lit = 0, o = 1, rot = 0, tint }) => (
  <g opacity={o} transform={`rotate(${rot} ${cx} ${cy})`}>
    {col && lit > 0 && <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx={s * 0.2} fill="none" stroke={col} strokeOpacity={0.32 * lit} strokeWidth={s * 0.22} />}
    <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx={s * 0.2} fill={C.card} stroke={col ?? GR} strokeWidth={s * 0.07} />
    {col && <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx={s * 0.2} fill={col} fillOpacity={0.13} />}
    {tint && <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx={s * 0.2} fill={tint} />}
    {PIPS[face].map(([px, py], i) => (
      <circle key={i} cx={cx + px * s * 0.26} cy={cy + py * s * 0.26} r={s * 0.075} fill={col ? C.ink : GR} />
    ))}
  </g>
);

/** Numbered tile for the 12-sided die strip. */
const Tile: React.FC<{ cx: number; cy: number; s: number; n: number; col?: string; o?: number }> = ({ cx, cy, s, n, col, o = 1 }) => (
  <g opacity={o}>
    <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx={s * 0.2} fill={C.card} stroke={col ?? GR} strokeWidth={s * 0.07} />
    {col && <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx={s * 0.2} fill={col} fillOpacity={0.18} />}
    <text x={cx} y={cy + 2} fontFamily={NUNITO} fontWeight={900} fontSize={s * 0.55} fill={col ? C.ink : GR} textAnchor="middle" dominantBaseline="central">{n}</text>
  </g>
);

/** The six faces in a row (centre cx). lit[i]: 0..1 lucky; dim[i]: 0..1 dimmed to 35%. */
const stripX = (cx: number, s: number, face: number) => cx + (face - 3.5) * s * 1.3;
const Strip: React.FC<{ cx: number; y: number; s: number; lit: number[]; dim: number[] }> = ({ cx, y, s, lit, dim }) => (
  <>
    {range(6).map((i) => (
      <Die key={i} cx={stripX(cx, s, i + 1)} cy={y} s={s} face={i + 1} col={lit[i] > 0.5 ? FC[i + 1] : undefined} lit={lit[i]} o={1 - 0.65 * dim[i]} />
    ))}
  </>
);

type Fill = { p: number; from?: [number, number] };
/** Collected tray: n slots, dashed when empty, the coloured die when filled (flying in from `from`). */
const trayX = (cx: number, s: number, n: number, k: number) => cx + (k - (n + 1) / 2) * s * 1.35;
const Tray: React.FC<{ cx: number; y: number; s: number; n: number; fill: Fill[] }> = ({ cx, y, s, n, fill }) => (
  <>
    {range(n).map((i) => {
      const x = trayX(cx, s, n, i + 1);
      const fl = fill[i];
      const px = fl.from ? fl.from[0] + (x - fl.from[0]) * fl.p : x;
      const py = fl.from ? fl.from[1] + (y - fl.from[1]) * fl.p : y;
      return (
        <g key={i}>
          <rect x={x - s / 2} y={y - s / 2} width={s} height={s} rx={s * 0.2} fill="none" stroke={GR} strokeWidth={5} strokeDasharray="14 12" opacity={0.7} />
          <text x={x} y={y + 2} fontFamily={NUNITO} fontWeight={900} fontSize={s * 0.5} fill={GR} opacity={0.5 * (1 - fl.p)} textAnchor="middle" dominantBaseline="central">{i + 1}</text>
          {fl.p > 0 && <Die cx={px} cy={py} s={s} face={i + 1} col={FC[i + 1]} lit={fl.p > 0.98 ? 0 : 0} o={fl.from ? 1 : fl.p} />}
        </g>
      );
    })}
  </>
);

const fu = (f: number, start: number, mult = 1): React.CSSProperties => {
  const o = fadeUp(f, start);
  return { ...o, opacity: (o.opacity as number) * mult };
};

/** A Tex block, left edge x, top y. */
const At: React.FC<{ x: number; y: number; tex: string; size: number; color?: string; style?: React.CSSProperties }> = ({ x, y, tex, size, color, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...style }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
/** A Tex block centred on cx. */
const Mid: React.FC<{ cx: number; y: number; tex: string; size: number; color?: string; style?: React.CSSProperties }> = ({ cx, y, tex, size, color, style }) => (
  <div style={{ position: 'absolute', left: cx - 800, width: 1600, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', ...style }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
/** Centred label. */
const Lab: React.FC<{ cx: number; y: number; w?: number; size?: number; color?: string; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ cx, y, w = 700, size = 52, color = C.ink, weight = 900, style, children }) => (
  <Text x={cx} y={y} w={w} size={size} weight={weight} color={color} align="center" style={style}>{children}</Text>
);
const CPill: React.FC<{ y: number; color: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ y, color, style, children }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', ...style }}>
    <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </div>
);

/** Wide answer badge ("C · 11"); the chime lands at `start`. */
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
        <div style={{ position: 'absolute', left: x - 190, top: y - 85, width: 380, height: 170, borderRadius: 85, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${p})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{children}</div>
      )}
    </>
  );
};

const Bar: React.FC<{ x: number; y: number; w: number; h: number; col: string; p?: number; label?: string; size?: number; dashed?: boolean; o?: number }> = ({ x, y, w, h, col, p = 1, label, size = 56, dashed, o = 1 }) => (
  <g opacity={o}>
    <rect x={x} y={y - h / 2} width={Math.max(0, w * p)} height={h} rx={14} fill={dashed ? 'none' : col} fillOpacity={0.9} stroke={col} strokeWidth={dashed ? 6 : 0} strokeDasharray={dashed ? '14 10' : undefined} />
    {label && p > 0.6 && <text x={x + w / 2} y={y + 2} fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={dashed ? col : '#fff'} textAnchor="middle" dominantBaseline="central">{label}</text>}
  </g>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xs = [560, 960, 1360];
  const l0 = [0.08, 0.2, 0.32];
  const l1 = at(scene, 1, 0);
  const cross = ease(f, at(scene, 1, 0.05), 10);
  return (
    <>
      <Stage>
        {xs.map((x, i) => (
          <Die key={i} cx={x} cy={330} s={170} face={i + 1} col={FC[i + 1]} lit={1} />
        ))}
        {xs.map((x, i) => (
          <Bar key={'b' + i} x={630} y={705 + i * 52} w={660} h={36} col={FC[i + 1]} p={ease(f, at(scene, 1, 0.15 + i * 0.15), 16)} label={f > at(scene, 1, 0.45) ? '6' : undefined} size={36} />
        ))}
        {cross > 0 && (
          <g stroke={RED} strokeWidth={16} strokeLinecap="round" opacity={cross}>
            <line x1={1190} y1={535} x2={1190 + 180 * cross} y2={535 + 110 * cross} />
            <line x1={1370} y1={535} x2={1370 - 180 * cross} y2={535 + 110 * cross} />
          </g>
        )}
      </Stage>
      {xs.map((x, i) => (
        <Lab key={i} cx={x} y={440} w={300} size={56} color={FC[i + 1]} style={{ opacity: ease(f, at(scene, 0, l0[i]), 8) * fadeTo(f, l1, 0, 10) }}>6 rolls</Lab>
      ))}
      <Mid cx={960} y={520} tex={T`6+6+6=18?`} size={100} style={fu(f, at(scene, 0, 0.6))} />
      <Text x={1330} y={715} w={500} size={56} weight={900} color={V} style={{ opacity: ease(f, at(scene, 1, 0.5), 10) }}>waits overlap</Text>
    </>
  );
};

const QTEXT = ['A fair six-sided die is rolled until each of 1, 2 and 3 has appeared at least once.'];
const choiceItems = ['9', '10', '11', '12', '18'].map((c, i) => <Tex key={i} tex={c} size={56} />);
const colored = (t: string) =>
  t.split(/\b([123])\b/).map((p, k) => (/^[123]$/.test(p) ? <span key={k} style={{ color: FC[+p], fontWeight: 900 }}>{p}</span> : p));

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rolling = f < at(scene, 1, 0);
  const face = rolling ? [4, 1, 5, 3, 6, 2][Math.floor(f / 5) % 6] : 4;
  const wob = rolling ? Math.sin(f * 0.9) * 14 : 0;
  const tray = ease(f, at(scene, 1, 0.1), 12);
  return (
    <>
      <div style={{ position: 'absolute', left: 110, top: 100, width: 1700, height: 280, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: 135, top: 120, width: 1650, height: 145, borderRadius: 18, background: 'rgba(123,97,255,0.13)', opacity: f >= at(scene, 1, 0) && f < at(scene, 2, 0) ? 1 : 0 }} />
      <Text x={160} y={125} w={1600} size={50} weight={700}>{colored(QTEXT[0])}</Text>
      <Text x={160} y={275} w={1600} size={50} weight={700}>
        What is the <Mark on={at(scene, 2, 0.1)}>expected number of rolls</Mark>?
      </Text>
      <Choices x={140} y={415} start={(i) => at(scene, 3, 0.3 + i * 0.1)} items={choiceItems} />
      <Stage>
        <Die cx={330} cy={680} s={180} face={face} col={rolling ? undefined : GR} rot={wob} />
        <g opacity={tray}><Tray cx={1100} y={690} s={130} n={3} fill={[{ p: 0 }, { p: 0 }, { p: 0 }]} /></g>
      </Stage>
      <Text x={1100 - 200} y={570} w={400} size={44} weight={800} color={C.muted} align="center" style={{ opacity: tray }}>collected</Text>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o1 = ease(f, at(scene, 1, 0.05), 12);
  const fl = [0.15, 0.4, 0.65].map((t) => ease(f, at(scene, 1, t), 14));
  const sample = (cy: number, order: number[], o: number) => (
    <>
      {order.map((n, i) => (
        <Die key={i} cx={800 + i * 190} cy={cy} s={110} face={n} col={FC[n]} lit={1} o={o * ease(f, at(scene, 1, 0.1 + 0.2 * i + (cy > 500 ? 0.1 : 0)), 10)} />
      ))}
      {[0, 1].map((i) => (
        <path key={i} d={`M ${800 + i * 190 + 70} ${cy} l 50 0 m -16 -14 l 16 14 l -16 14`} stroke={GR} strokeWidth={7} fill="none" strokeLinecap="round" opacity={o} />
      ))}
    </>
  );
  return (
    <>
      <Text x={960} y={110} w={1700} size={58} weight={800} align="center" style={fadeUp(f, 4)}>
        expected = the <Mark on={at(scene, 0, 0.3)}>average</Mark> over many games
      </Text>
      <Stage>
        <g opacity={o1}>
          <Tray cx={330} y={470} s={110} n={3} fill={fl.map((p) => ({ p }))} />
        </g>
        {sample(380, [2, 1, 3], o1)}
        {sample(560, [3, 1, 2], o1)}
      </Stage>
      <Text x={330} y={340} w={400} size={44} weight={800} color={C.muted} align="center" style={{ opacity: o1 }}>collected</Text>
      <CPill y={720} color={V} style={fu(f, at(scene, 1, 0.8))}>repeats are OK</CPill>
    </>
  );
};

const makePause = (prompt: React.ReactNode[], withChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {prompt.map((p, i) => (
        <Text key={i} x={110} y={150 + i * 130} w={1150} size={50} weight={700} style={fadeUp(f, 6 + i * 4)}>{p}</Text>
      ))}
      {withChoices && <Choices x={110} y={640} start={() => 8} items={choiceItems} />}
      <Countdown scene={scene} seconds={5} x={1560} y={420} tick={TICK} />
    </>
  );
};

const Try1 = makePause(
  [<>{colored('A fair die is rolled until each of 1, 2 and 3 has appeared.')}</>, 'Expected number of rolls?'],
  true,
);

// ---- solution 1 ----
const Wait: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const lit3 = ease(f, l(1, 0.2), 12);
  const lit1 = ease(f, l(6, 0.15), 12);
  const dimA = ease(f, l(1, 0.2), 12); // faces 4-6 (and 1,2 until lit)
  const dim1 = dimA * (1 - lit1);
  const dim = [dim1, dimA, 0, dimA, dimA, dimA];
  const lit = [lit1, 0, lit3, 0, 0, 0];
  const loop = ease(f, l(3, 0.15), 30);
  const leftFade = fadeTo(f, l(6, 0), 0, 10);
  const miss = ease(f, l(3, 0.05), 12);
  return (
    <>
      <Text x={110} y={125} w={900} size={52} weight={800} style={fadeUp(f, 4)}>Tool: waiting for a lucky face</Text>
      <Stage>
        <Strip cx={500} y={268} s={100} lit={lit} dim={dim} />
        <g opacity={leftFade}>
          <g opacity={miss}>
            <circle cx={230} cy={660} r={65} fill={C.card} stroke={C.ink} strokeWidth={8} />
            <circle cx={720} cy={660} r={65} fill={C.card} stroke={GR} strokeWidth={8} />
            <path d="M 305 660 L 645 660 m -22 -18 l 22 18 l -22 18" stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" />
            <g fontFamily={NUNITO} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={C.ink}>
              <text x={230} y={660} fontSize={42}>Start</text>
              <text x={720} y={660} fontSize={42}>miss</text>
              <text x={475} y={606} fontSize={52} fill={C.muted}>5/6</text>
            </g>
          </g>
          <path d="M 720 725 C 720 830, 230 830, 230 725" fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - loop} opacity={loop > 0 ? 1 : 0} />
          {loop > 0.98 && <path d="M 230 722 l -18 30 M 230 722 l 18 30" stroke={RED} strokeWidth={8} strokeLinecap="round" fill="none" />}
        </g>
      </Stage>
      <div style={{ opacity: fadeTo(f, l(6, 0.05), 0, 10) * ease(f, l(1, 0.4), 12), position: 'absolute', left: 402, top: 335, whiteSpace: 'nowrap' }}>
        <Tex tex={T`\dfrac16`} size={58} />
      </div>
      <Text x={490} y={365} w={500} size={44} weight={800} color={C.muted} style={{ opacity: ease(f, l(1, 0.5), 12) * leftFade }}>chance on every roll</Text>
      <Text x={110} y={485} w={900} size={56} weight={900} color={V} style={{ ...fu(f, l(2, 0.1), leftFade) }}>W = average wait</Text>
      <Text x={475} y={700} w={400} size={44} weight={800} color={RED} align="center" style={{ opacity: loop * leftFade }}>back to start</Text>
      {/* right panel */}
      <div style={{ position: 'absolute', left: 1000, top: 110, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
        <div style={fu(f, l(2, 0.45))}><Tex tex={T`W=1`} size={60} /></div>
        <div style={fu(f, l(3, 0.4))}><Tex tex={T`+\dfrac56W`} size={60} /></div>
      </div>
      <Text x={1140} y={50} w={400} size={44} weight={800} color={C.muted} style={fu(f, l(2, 0.6))}>this roll</Text>
      <At x={1000} y={270} tex={T`W-\dfrac56W=1`} size={60} style={fu(f, l(4, 0.3))} />
      <At x={1000} y={410} tex={T`\dfrac16W=1`} size={60} style={fu(f, l(4, 0.62))} />
      <At x={1000} y={562} tex={T`W=6`} size={72} color={C.green} style={fu(f, l(5, 0.45))} />
      <Text x={1280} y={577} w={600} size={48} weight={800} color={C.green} style={fu(f, l(5, 0.6))}>rolls on average</Text>
      {/* two lucky faces */}
      <At x={110} y={355} tex={T`W=1+\dfrac46W`} size={60} style={fu(f, l(6, 0.35))} />
      <At x={110} y={518} tex={T`\dfrac26W=1`} size={60} style={fu(f, l(6, 0.6))} />
      <At x={110} y={680} tex={T`W=3`} size={72} color={C.green} style={fu(f, l(6, 0.85))} />
      <div style={{ position: 'absolute', left: 1000, top: 668, background: C.card, border: `6px solid ${V}`, borderRadius: 24, padding: '10px 30px', whiteSpace: 'nowrap', ...fu(f, l(7, 0.45)) }}>
        <Tex tex={T`\text{average wait}=\dfrac{6}{\text{lucky faces}}`} size={46} />
      </div>
    </>
  );
};

const Stages: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const SS = 90;
  const SCX = 960;
  const SY = 100;
  const p2 = ease(f, l(2, 0.05), 22);
  const p1 = ease(f, l(4, 0.05), 22);
  const litIn = (i: number) => ease(f, l(0, 0.2 + 0.2 * i), 10);
  const lit = [litIn(0) * (1 - p1), litIn(1) * (1 - p2), litIn(2), 0, 0, 0];
  const dimOut = ease(f, l(0, 0.1), 10);
  const dim = [p1, p2, 0, dimOut, dimOut, dimOut];
  const TY = 775;
  const fromOf = (face: number): [number, number] => [stripX(SCX, SS, face), SY];
  const cols = [380, 960, 1540];
  const head = (i: number, start: number, n: number) => (
    <div key={i} style={{ position: 'absolute', left: cols[i] - 285, width: 570, top: 205, textAlign: 'center', fontSize: 52, fontWeight: 900, lineHeight: 1.2, ...fadeUp(f, start) }}>
      <div style={{ color: [G, V, A][i] }}>Stage {i + 1}</div>
      <div style={{ color: C.ink, fontSize: 48 }}>{n} lucky {n === 1 ? 'face' : 'faces'}</div>
    </div>
  );
  const ul = ease(f, l(5, 0.1), 28);
  return (
    <>
      <Stage>
        <Strip cx={SCX} y={SY} s={SS} lit={lit} dim={dim} />
        <Tray cx={960} y={TY} s={110} n={3} fill={[{ p: p1, from: fromOf(1) }, { p: p2, from: fromOf(2) }, { p: 0 }]} />
        <path d="M 150 345 L 1810 345 m -24 -20 l 24 20 l -24 20" stroke={V} strokeWidth={9} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ul} opacity={ul > 0 ? 1 : 0} />
      </Stage>
      <div style={{ position: 'absolute', left: 1560, top: 700, whiteSpace: 'nowrap', opacity: 0.8 }}>
        <Tex tex={T`\dfrac{6}{\text{lucky faces}}`} size={48} />
      </div>
      {head(0, l(0, 0.5), 3)}
      {head(1, l(2, 0.3), 2)}
      {head(2, l(4, 0.3), 1)}
      <Mid cx={cols[0]} y={380} tex={T`\dfrac63=2`} size={84} style={fu(f, l(1, 0.3))} />
      <Lab cx={cols[0]} y={585} w={500} size={44} weight={800} color={C.muted} style={fu(f, l(1, 0.55))}>rolls on average</Lab>
      <Mid cx={cols[1]} y={380} tex={T`\dfrac62=3`} size={84} style={fu(f, l(3, 0.3))} />
      <Mid cx={cols[2]} y={380} tex={T`\dfrac61=6`} size={84} style={fu(f, l(4, 0.5))} />
      <Lab cx={cols[2]} y={585} w={500} size={48} weight={800} color={C.muted} style={fu(f, l(4, 0.7))}>six more rolls</Lab>
      <Pill x={270} y={740} color={V} style={fu(f, l(5, 0.1))}>any order</Pill>
    </>
  );
};

const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const U = 110;
  const segs = [
    { x: 355, w: 2 * U, n: '2', c: G, s: 'Stage 1' },
    { x: 355 + 2 * U, w: 3 * U, n: '3', c: V, s: 'Stage 2' },
    { x: 355 + 5 * U, w: 6 * U, n: '6', c: A, s: 'Stage 3' },
  ];
  const pulse = 1 + 0.07 * Math.sin(Math.max(0, f - l(2, 0.1)) * 0.35) * (f > l(2, 0.1) && f < l(2, 0.1) + 50 ? 1 : 0);
  return (
    <>
      <Text x={355} y={290} w={800} size={48} weight={800} color={C.muted} style={fadeUp(f, 4)}>average rolls per stage</Text>
      <Stage>
        {segs.map((s, i) => {
          const p = ease(f, l(0, 0.1 + 0.3 * i), 18);
          const k = i === 2 ? pulse : 1;
          return <Bar key={i} x={s.x - (k - 1) * s.w / 2} y={450 - (k - 1) * 0} w={s.w * k} h={130 * k} col={s.c} p={p} label={s.n} size={80} />;
        })}
      </Stage>
      {segs.map((s, i) => (
        <Lab key={i} cx={s.x + s.w / 2} y={535} w={s.w} size={48} color={s.c} style={{ opacity: ease(f, l(0, 0.3 + 0.3 * i), 10) }}>{s.s}</Lab>
      ))}
      <Lab cx={355 + 5 * U + 3 * U} y={280} w={400} size={60} color={A} style={{ opacity: ease(f, l(2, 0.15), 10) }}>6 of 11</Lab>
      <At x={355} y={640} tex={T`2+3+6=11`} size={110} color={C.green} style={fu(f, l(1, 0.5))} />
      <Badge x={1450} y={700} start={l(1, 0.93)}>C · 11</Badge>
    </>
  );
};

// ---- solution 2 ----
const GAME = [5, 3, 6, 1, 3, 4, 2];
const gx = (k: number) => 360 + 200 * (k - 1);
const Game: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const hide = fadeTo(f, l(7, 0), 0, 10);
  const first = [{ r: 2, f: 3, c: A, t: 0.18 }, { r: 4, f: 1, c: G, t: 0.42 }, { r: 7, f: 2, c: V, t: 0.7 }];
  const tintA = ease(f, l(3, 0.3), 10) * 0.3;
  const gameO = hide;
  const sol = fadeTo(f, l(6, 0), 0, 10);
  const s0 = fadeTo(f, l(7, 0.37), 0, 8) * ease(f, l(7, 0.1), 10);
  const s1 = ease(f, l(7, 0.37), 8) * fadeTo(f, l(7, 0.68), 0, 8);
  const s2 = ease(f, l(7, 0.68), 8);
  const F = (c: number) => (c === 0 ? T`\text{first}` : c === 1 ? T`\text{middle}` : T`\text{last}`);
  const X = (t: string, on: boolean) => (on ? T`\cancel{${t}}` : t);
  const expr = (st: number) => {
    const c1 = st >= 1;
    const c2 = st >= 2;
    return T`(${X(F(0), c1)}+${X(F(1), c1)}+${F(2)})-(${X(F(0), c1)}+${X(F(0), c2)}+${X(F(1), c1)})+${X(F(0), c2)}=${F(2)}`;
  };
  return (
    <>
      <Text x={960} y={300} w={800} size={140} weight={900} color={RED} align="center" style={{ opacity: ease(f, l(0, 0.1), 10) * fadeTo(f, l(1, 0), 0, 8) }}>18</Text>
      <CPill y={470} color={V} style={{ opacity: ease(f, l(0, 0.5), 10) * fadeTo(f, l(1, 0), 0, 8) }}>repair</CPill>
      <Stage>
        <g opacity={gameO}>
          {GAME.map((v, i) => {
            const k = i + 1;
            const o = ease(f, l(1, 0.05 + 0.11 * i), 8);
            const tint = k <= 2 && tintA > 0 ? `rgba(239,67,67,${tintA})` : undefined;
            return <Die key={i} cx={gx(k)} cy={215} s={120} face={v} col={v <= 3 ? FC[v] : undefined} lit={0} o={o} tint={tint} />;
          })}
          {first.map((q, i) => {
            const p = ease(f, l(2, q.t), 14);
            return (
              <g key={i}>
                <rect x={gx(q.r) - 76} y={215 - 76} width={152} height={152} rx={28} fill="none" stroke={q.c} strokeWidth={10} opacity={p} />
                <Bar x={260} y={385 + 70 * i} w={200 * q.r} h={54} col={q.c} p={p} label={`${q.f} at roll ${q.r}`} size={48} />
              </g>
            );
          })}
        </g>
      </Stage>
      {GAME.map((v, i) => (
        <Lab key={i} cx={gx(i + 1)} y={296} w={100} size={48} color={C.muted} style={{ opacity: ease(f, l(1, 0.05 + 0.11 * i), 8) * gameO }}>{i + 1}</Lab>
      ))}
      <div style={{ opacity: sol }}>
        <At x={200} y={585} tex={T`2+4+7=13`} size={84} style={fu(f, l(3, 0.15), fadeTo(f, l(5, 0), 0, 10))} />
        <Pill x={960} y={608} color={RED} style={fu(f, l(3, 0.5), fadeTo(f, l(5, 0), 0, 10))}>too many</Pill>
        {[T`\{3,1\}\to2`, T`\{3,2\}\to2`, T`\{1,2\}\to4`].map((t, i) => (
          <div key={i} style={{ position: 'absolute', left: 200 + i * 540, top: 725, width: 480, height: 110, background: C.card, borderRadius: 22, boxShadow: '0 4px 14px rgba(30,40,80,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...fu(f, l(4, 0.1 + 0.3 * i), fadeTo(f, l(6, 0), 0, 10)) }}>
            <Tex tex={t} size={64} />
          </div>
        ))}
        <At x={200} y={585} tex={T`2+2+4=8`} size={84} style={fu(f, l(5, 0.1))} />
        <At x={1000} y={585} tex={T`13-8=5`} size={84} style={fu(f, l(5, 0.5))} />
      </div>
      <div style={{ opacity: hide }}>
        <At x={700} y={590} tex={T`5+2=7`} size={100} color={C.green} style={fu(f, l(6, 0.65))} />
        <Check x={1230} y={620} start={l(6, 0.93)}>= 7 rolls</Check>
      </div>
      <Text x={960} y={150} w={1600} size={56} weight={800} align="center" style={{ opacity: s0 + s1 + s2 > 0 ? ease(f, l(7, 0.0), 10) : 0 }}>In every game:</Text>
      <Mid cx={960} y={380} tex={expr(0)} size={52} style={{ opacity: s0 }} />
      <Mid cx={960} y={380} tex={expr(1)} size={52} style={{ opacity: s1 }} />
      <Mid cx={960} y={380} tex={expr(2)} size={52} style={{ opacity: s2 }} />
    </>
  );
};

const Avg: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const cols = [330, 960, 1590];
  const pairs: [number, number][] = [[1, 2], [1, 3], [2, 3]];
  const o1 = ease(f, l(1, 0.1), 12);
  const o3 = ease(f, l(3, 0.1), 12);
  return (
    <>
      <Text x={1050} y={25} w={1000} size={46} weight={800} align="center" style={fadeUp(f, 4)}>true in every game → true on average</Text>
      <Lab cx={cols[0]} y={125} w={500} size={48} color={C.muted} style={{ opacity: o1 }}>singles</Lab>
      <Lab cx={cols[1]} y={125} w={500} size={48} color={C.muted} style={{ opacity: ease(f, l(2, 0.05), 12) }}>pairs</Lab>
      <Lab cx={cols[2]} y={125} w={500} size={48} color={C.muted} style={{ opacity: o3 }}>all three</Lab>
      <Stage>
        {[1, 2, 3].map((n, i) => (
          <Die key={n} cx={cols[0] + (i - 1) * 130} cy={285} s={100} face={n} col={FC[n]} lit={1} o={o1} />
        ))}
        {pairs.map((pr, i) => {
          const o = ease(f, l(2, 0.1 + 0.2 * i), 10);
          return (
            <g key={i}>
              <Die cx={cols[1] - 190} cy={235 + i * 120} s={70} face={pr[0]} col={FC[pr[0]]} lit={1} o={o} />
              <Die cx={cols[1] - 100} cy={235 + i * 120} s={70} face={pr[1]} col={FC[pr[1]]} lit={1} o={o} />
            </g>
          );
        })}
        {[1, 2, 3].map((n, i) => (
          <Die key={n} cx={cols[2] + (i - 1) * 130} cy={285} s={100} face={n} col={FC[n]} lit={1} o={o3} />
        ))}
      </Stage>
      <Mid cx={cols[0]} y={395} tex={T`3\times6=18`} size={72} style={fu(f, l(1, 0.45))} />
      <Lab cx={cols[0]} y={495} w={500} size={44} weight={800} color={C.muted} style={fu(f, l(1, 0.65))}>rolls on average</Lab>
      {pairs.map((_, i) => (
        <At key={i} x={cols[1] - 40} y={201 + i * 120} tex={T`6\div2=3`} size={52} style={fu(f, l(2, 0.3 + 0.2 * i))} />
      ))}
      <Mid cx={cols[1]} y={545} tex={T`3\times3=9`} size={64} style={fu(f, l(2, 0.8))} />
      <Mid cx={cols[2]} y={395} tex={T`\dfrac63=2`} size={72} style={fu(f, l(3, 0.45))} />
      <At x={380} y={640} tex={T`18-9+2=11`} size={84} color={C.green} style={fu(f, l(4, 0.3))} />
      <Check x={1190} y={660} start={l(4, 0.75)}>same answer</Check>
      <CPill y={760} color={V} style={fu(f, l(5, 0.2))}>use it for the LAST of several waits running side by side</CPill>
    </>
  );
};

// ---- traps ----
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const U = 55;
  const wins = [
    { s: l(0, 0), e: l(2, 0), tag: 'E 18' },
    { s: l(2, 0), e: l(3, 0), tag: 'A 9' },
    { s: l(3, 0), e: l(5, 0), tag: 'B 10' },
    { s: l(5, 0), e: 1e9, tag: 'D 12' },
  ];
  const vis = (i: number) => ease(f, wins[i].s, 8) * fadeTo(f, wins[i].e, 0, 8);
  const slide = ease(f, l(1, 0.2), 26);
  const head = (letter: string, val: string) => (
    <Text x={150} y={150} w={500} size={84} weight={900} color={RED}>{letter} · {val}</Text>
  );
  const BX = 400;
  const strip = ease(f, l(4, 0.05), 12);
  return (
    <>
      {wins.slice(0, 3).map((w, i) => (
        <div key={i} style={{ position: 'absolute', left: 420 + i * 230, top: 25, width: 200, height: 80, border: `5px solid ${RED}`, borderRadius: 20, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: RED, opacity: ease(f, w.e, 10) }}>
          {w.tag}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 110, top: 130, width: 1700, height: 700, border: `7px solid ${RED}`, borderRadius: 36, background: C.card, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }} />
      {/* E */}
      <div style={{ opacity: vis(0) }}>
        {head('E', '18')}
        <At x={700} y={150} tex={T`6+6+6=18`} size={84} />
        <Stage>
          {range(3).map((j) => {
            const p = ease(f, l(0, 0.25 + 0.25 * j), 16);
            return <Bar key={j} x={BX + 6 * U * j * (1 - slide)} y={440 + 90 * j * slide} w={6 * U} h={64} col={FC[j + 1]} p={p} label="6" size={48} />;
          })}
        </Stage>
        <Text x={1050} y={550} w={700} size={56} weight={900} color={V} style={{ opacity: ease(f, l(1, 0.55), 10) }}>they overlap in time</Text>
      </div>
      {/* A */}
      <div style={{ opacity: vis(1) }}>
        {head('A', '9')}
        <At x={700} y={150} tex={T`3+6=9`} size={84} />
        <Stage>
          <Bar x={BX} y={470} w={2 * U} h={80} col={RED} dashed label="?" size={56} p={ease(f, l(2, 0.2), 10)} />
          <Bar x={BX + 2 * U} y={470} w={3 * U} h={80} col={V} label="3" size={56} p={ease(f, l(2, 0.4), 12)} />
          <Bar x={BX + 5 * U} y={470} w={6 * U} h={80} col={A} label="6" size={56} p={ease(f, l(2, 0.55), 14)} />
        </Stage>
        <Text x={BX - 40} y={540} w={600} size={50} weight={900} color={RED} style={fu(f, l(2, 0.7))}>stage 1 missing</Text>
      </div>
      {/* B */}
      <div style={{ opacity: vis(2) }}>
        {head('B', '10')}
        <At x={700} y={150} tex={T`1+3+6=10`} size={84} />
        <Stage>
          <Bar x={BX} y={380} w={1 * U} h={70} col={G} label="1" size={48} p={ease(f, l(3, 0.2), 10)} />
          <Bar x={BX + U} y={380} w={3 * U} h={70} col={V} label="3" size={56} p={ease(f, l(3, 0.4), 12)} />
          <Bar x={BX + 4 * U} y={380} w={6 * U} h={70} col={A} label="6" size={56} p={ease(f, l(3, 0.55), 14)} />
          <g opacity={strip}>
            <Strip cx={960} y={600} s={90} lit={[1, 1, 1, 0, 0, 0]} dim={[0, 0, 0, 0, 0, 0]} />
          </g>
        </Stage>
        <Lab cx={stripX(960, 90, 5)} y={665} w={420} size={48} color={RED} style={{ opacity: ease(f, l(4, 0.3), 10) }}>nothing new</Lab>
        <Text x={400} y={450} w={900} size={48} weight={800} color={C.muted} style={fu(f, l(4, 0.1))}>the first roll is not always new</Text>
        <At x={1260} y={440} tex={T`\cancel{1}\to2`} size={80} color={RED} style={fu(f, l(4, 0.75))} />
      </div>
      {/* D */}
      <div style={{ opacity: vis(3) }}>
        {head('D', '12')}
        <At x={700} y={150} tex={T`11+1=12`} size={84} />
        <Stage>
          <Bar x={BX} y={440} w={2 * U} h={70} col={G} label="2" size={48} p={ease(f, l(5, 0.1), 10)} />
          <Bar x={BX + 2 * U} y={440} w={3 * U} h={70} col={V} label="3" size={56} p={ease(f, l(5, 0.3), 12)} />
          <Bar x={BX + 5 * U} y={440} w={6 * U} h={70} col={A} label="6" size={56} p={ease(f, l(5, 0.5), 14)} />
          <Bar x={BX + 11 * U} y={440} w={1 * U} h={70} col={RED} dashed p={ease(f, l(5, 0.7), 10)} />
          {f > l(6, 0.3) && (
            <g stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={ease(f, l(6, 0.3), 8)}>
              <line x1={BX + 11 * U - 10} y1={395} x2={BX + 12 * U + 10} y2={485} />
              <line x1={BX + 12 * U + 10} y1={395} x2={BX + 11 * U - 10} y2={485} />
            </g>
          )}
        </Stage>
        <Lab cx={BX + 8 * U} y={540} w={500} size={48} color={A} style={fu(f, l(6, 0.1))}>game over</Lab>
        <Lab cx={BX + 11.5 * U + 80} y={510} w={300} size={48} color={RED} style={fu(f, l(5, 0.8))}>extra roll</Lab>
      </div>
    </>
  );
};

// ---- variant ----
const tileX = (n: number) => 245 + 130 * (n - 1);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const a = ease(f, l(0, 0.3), 12);
  const b = ease(f, l(1, 0.1), 12);
  const pts = range(12).map((k) => {
    const an = ((k * 30 - 90) * Math.PI) / 180;
    return `${330 + 170 * Math.cos(an)},${300 + 170 * Math.sin(an)}`;
  });
  return (
    <>
      <Stage>
        <g opacity={a}>
          <polygon points={pts.join(' ')} fill={C.card} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
          <text x={330} y={304} fontFamily={NUNITO} fontWeight={900} fontSize={110} fill={C.ink} textAnchor="middle" dominantBaseline="central">12</text>
        </g>
        {range(12).map((i) => (
          <Tile key={i} cx={tileX(i + 1)} cy={630} s={100} n={i + 1} col={FC[i + 1]} o={a * (FC[i + 1] ? 1 : 0.5)} />
        ))}
        <g opacity={b}><Tray cx={960} y={775} s={100} n={4} fill={[{ p: 0 }, { p: 0 }, { p: 0 }, { p: 0 }]} /></g>
      </Stage>
      <Lab cx={330} y={480} w={500} size={48} color={C.muted} style={{ opacity: a }}>12-sided die</Lab>
      <Text x={640} y={170} w={1150} size={54} weight={800} style={fu(f, l(1, 0.1))}>
        Stop when <span style={{ color: G }}>1</span>, <span style={{ color: V }}>2</span>, <span style={{ color: A }}>3</span> and <span style={{ color: BL }}>4</span> have all appeared.
      </Text>
      <Text x={640} y={340} w={1150} size={54} weight={900} color={C.violet} style={fu(f, l(1, 0.6))}>Expected number of rolls?</Text>
    </>
  );
};

const Try2 = makePause(
  [
    <>Roll a fair 12-sided die until <span style={{ color: G, fontWeight: 900 }}>1</span>, <span style={{ color: V, fontWeight: 900 }}>2</span>, <span style={{ color: A, fontWeight: 900 }}>3</span> and <span style={{ color: BL, fontWeight: 900 }}>4</span> have all appeared.</>,
    'Expected number of rolls?',
  ],
  false,
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const cols = [230, 710, 1190, 1670];
  const ns = [4, 3, 2, 1];
  const ws = [3, 4, 6, 12];
  return (
    <>
      <Stage>
        {range(12).map((i) => (
          <Tile key={i} cx={tileX(i + 1)} cy={175} s={80} n={i + 1} col={FC[i + 1]} o={ease(f, 4, 10) * (FC[i + 1] ? 1 : 0.5)} />
        ))}
      </Stage>
      {cols.map((x, i) => (
        <div key={i} style={{ position: 'absolute', left: x - 240, width: 480, top: 240, textAlign: 'center', fontSize: 52, fontWeight: 900, lineHeight: 1.2, ...fadeUp(f, l(0, 0.1 + 0.2 * i)) }}>
          <div style={{ color: [G, V, A, BL][i] }}>Stage {i + 1}</div>
          <div style={{ fontSize: 48, color: C.ink }}>{ns[i]} lucky {ns[i] === 1 ? 'face' : 'faces'}</div>
        </div>
      ))}
      {cols.map((x, i) => (
        <Mid key={i} cx={x} y={425} tex={T`\dfrac{12}{${ns[i]}}=${ws[i]}`} size={72} style={fu(f, l(1, 0.1 + 0.22 * i))} />
      ))}
      <div style={{ position: 'absolute', left: 180, top: 665, display: 'flex', whiteSpace: 'nowrap' }}>
        <div style={fu(f, l(2, 0.1))}><Tex tex={T`3+4+6+12`} size={100} color={C.green} /></div>
        <div style={fu(f, l(2, 0.62))}><Tex tex={T`{}=25`} size={100} color={C.green} /></div>
      </div>
      <Answer x={1450} y={725} value="25" start={l(2, 0.93)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const ts = [0.15, 0.4, 0.65];
  const fills = ts.map((t) => ease(f, l(0, t), 14));
  const need = (txt: string, a: number, b: number, col = C.muted) => (
    <Lab cx={960} y={445} w={900} size={60} color={col} style={{ opacity: ease(f, a, 8) * fadeTo(f, b, 0, 8) }}>{txt}</Lab>
  );
  return (
    <>
      <Text x={960} y={90} w={1700} size={72} weight={900} align="center" style={fadeUp(f, l(0, 0.05))}>Break the wait into stages</Text>
      <Stage>
        <Tray cx={960} y={300} s={140} n={3} fill={fills.map((p) => ({ p }))} />
      </Stage>
      {need('3 still needed', 4, l(0, ts[0]))}
      {need('2 still needed', l(0, ts[0]), l(0, ts[1]))}
      {need('1 still needed', l(0, ts[1]), l(0, ts[2]))}
      {need('all collected: stop!', l(0, ts[2]), l(1, 0), C.green)}
      <Mid cx={960} y={500} tex={T`\dfrac63+\dfrac62+\dfrac61=11`} size={96} style={fu(f, l(1, 0.2))} />
      <Lab cx={960} y={760} w={1200} size={54} color={V} style={fu(f, l(1, 0.5))}>add the average waits</Lab>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-wait': Wait,
  'sol1-stages': Stages,
  'sol1-add': Add,
  'sol2-game': Game,
  'sol2-avg': Avg,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the wrong sum + three coloured dice, a grey 5 rolling in. No 11, no 18.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="h" style={{ color: RED, whiteSpace: 'nowrap' }}>6 + 6 + 6?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <g transform="translate(45 35) scale(0.87)">
      <Die cx={360} cy={95} s={200} face={5} rot={18} />
      <Die cx={150} cy={290} s={240} face={1} col={G} lit={1} rot={-9} />
      <Die cx={520} cy={340} s={240} face={2} col={V} lit={1} rot={8} />
      <Die cx={300} cy={540} s={240} face={3} col={A} lit={1} rot={-4} />
      </g>
    </svg>
  </ThumbFrame>
);

export type { Scene };
