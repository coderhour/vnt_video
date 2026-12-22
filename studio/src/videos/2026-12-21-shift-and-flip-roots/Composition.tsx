import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Check } from '../../lib/ui';

export const SLUG = '2026-12-21-shift-and-flip-roots';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet; // sum of squares
const AMB = C.amber; // the sum of roots
const BLU = C.blue; // the bottom quadratic
const GRN = C.primary;
const OK = C.green;
const RED = C.red;
const MUT = C.muted;
const cl = (hex: string, s: string) => T`{\textcolor{${hex}}{${s}}}`;

// ---------- building blocks ----------
const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: fade(f, from, to) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end) }}>{children}</div>
  );
};

type Stages = [number, string][];
/** One equation. `stages` swap the TeX in place (same spot, no fade) at the given frames. */
const E: React.FC<{ x: number; y: number; start?: number; end?: number; tex?: string; stages?: Stages; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, stages, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  const s0 = start ?? (stages ? stages[0][0] : 0);
  if (f < s0 || f >= end) return null;
  let cur = tex ?? '';
  if (stages) for (const [st, t] of stages) if (f >= st) cur = t;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, s0, 12)) * 16}px)`, opacity: fade(f, s0, end) }}>
      <Tex tex={cur} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: fade(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; width?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff', width = 6, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `${width}px solid ${color}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number; volume?: number }> = ({ start, volume = 0.3 }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number; color?: string }> = ({ x, y, value, start, r = 110, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 0.8, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', whiteSpace: 'nowrap' }}>{value}</div>
  );
};

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; w?: number }> = ({ x1, y1, x2, y2, start, end = INF, color = MUT, w = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hx = (a: number) => ex - 22 * Math.cos(ang + a), hy = (a: number) => ey - 22 * Math.sin(ang + a);
  return (
    <Ov>
      <g opacity={fade(f, start, end)} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none">
        <line x1={x1} y1={y1} x2={ex} y2={ey} />
        {p > 0.9 && <polyline points={`${hx(0.5)},${hy(0.5)} ${ex},${ey} ${hx(-0.5)},${hy(-0.5)}`} />}
      </g>
    </Ov>
  );
};

// ---------- maths strings ----------
const cg = (s: string) => cl(GRN, s); // a, b, c (shifted roots)
const cv = (s: string) => cl(VIO, s); // flips
const cr = (s: string) => cl(RED, s); // traps
const FR = (i: number) => T`\dfrac{1}{(r_${i}-1)^2}`;
const SUM3 = T`${FR(1)}+${FR(2)}+${FR(3)}`;
const CUBIC = T`x^3-3x+1=0`;

const Frac: React.FC<{ tex: string; size: number; hl: number }> = ({ tex, size, hl }) => {
  const f = useCurrentFrame();
  const h = ease(f, hl, 14);
  return (
    <div style={{ padding: '6px 22px', borderRadius: 24, border: `5px solid rgba(123,97,255,${h})`, background: `rgba(123,97,255,${0.1 * h})` }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const FracRow: React.FC<{ x: number; y: number; size: number; start: number; hl?: [number, number, number]; q?: number }> = ({ x, y, size, start, hl = [INF, INF, INF], q = INF }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.12 * Math.max(0, Math.sin(Math.max(0, f - q) / 4)) * (f >= q && f < q + 24 ? 1 : 0);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', ...fadeUp(f, start, 12) }}>
        <Frac tex={FR(1)} size={size} hl={hl[0]} />
        <Tex tex="+" size={size} />
        <Frac tex={FR(2)} size={size} hl={hl[1]} />
        <Tex tex="+" size={size} />
        <Frac tex={FR(3)} size={size} hl={hl[2]} />
        <div style={{ transform: `scale(${pulse})` }}><Tex tex={T`=\;?`} size={size * 1.1} color={VIO} /></div>
      </div>
    </div>
  );
};

const CH_TEX = ['3', '4', '6', '7', '9'];
const ChoiceRow: React.FC<{ x: number; y: number; show: (i: number) => number; size?: number }> = ({ x, y, show, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 26 }}>
      {CH_TEX.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, show(i), 10), display: 'flex', alignItems: 'center', background: C.card, borderRadius: 18, padding: '8px 30px', fontWeight: 900, fontSize: size, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
          <span style={{ color: MUT, fontSize: size * 0.75, marginRight: 14 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const strike = ease(f, S(0, 0.78), 10);
  const tag = (i: number) => (
    <div key={i} style={{ ...fadeUp(f, S(1, 0.02 + i * 0.07), 12), background: '#fff', border: `4px solid ${MUT}`, color: MUT, borderRadius: 999, padding: '4px 26px', fontSize: 46, fontWeight: 800 }}>
      <Tex tex={`r_${i + 1}\\approx\\,?`} size={46} color={MUT} />
    </div>
  );
  return (
    <>
      <E x={960} y={130} tex={CUBIC} start={0} size={84} center />
      <div style={{ position: 'absolute', left: 960, top: 270, transform: 'translateX(-50%)', display: 'flex', gap: 40 }}>{[0, 1, 2].map(tag)}</div>
      <FracRow x={880} y={470} size={60} start={0} hl={[S(1, 0.3), S(1, 0.45), S(1, 0.6)]} q={S(1, 0.78)} />
      <div style={{ position: 'absolute', left: 1500, top: 330, transform: `translateX(-50%) rotate(-6deg) scale(${pop(f, S(0, 0.15))})`, opacity: f >= S(0, 0.15) ? 1 : 0, background: '#fff', border: `7px solid ${RED}`, color: RED, borderRadius: 999, padding: '2px 40px', fontSize: 96, fontWeight: 900, whiteSpace: 'nowrap' }}>
        9?
        <div style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 10, background: RED, borderRadius: 5, transformOrigin: '0 50%', transform: `scaleX(${strike}) rotate(-4deg)` }} />
      </div>
    </>
  );
};

// ---------- question ----------
const QCard: React.FC<{ hlCubic?: number; hlSum?: [number, number, number]; choices?: (i: number) => number; countdownScene?: boolean }> = ({ hlCubic = INF, hlSum, choices }) => {
  const f = useCurrentFrame();
  const hc = ease(f, hlCubic, 16);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 110, width: 1800, height: 740, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 12) }} />
      <div style={{ position: 'absolute', left: 100, top: 132, width: 1720, fontSize: 48, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, 4, 12) }}>
        Let <Tex tex="r_1" size={50} />, <Tex tex="r_2" size={50} /> and <Tex tex="r_3" size={50} /> be the roots of{' '}
        <span style={{ backgroundImage: `linear-gradient(${C.violetSoft}, ${C.violetSoft})`, backgroundSize: `${hc * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: '2px 8px' }}>
          <Tex tex={CUBIC} size={50} />
        </span>
        . What is
      </div>
      <FracRow x={960} y={300} size={52} start={8} hl={hlSum} />
      {choices && <ChoiceRow x={130} y={560} show={choices} size={68} />}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return <QCard hlCubic={S(1, 0.45)} hlSum={[S(2, 0.1), S(2, 0.55), S(2, 0.75)]} choices={(i) => S(3, [0.02, 0.2, 0.42, 0.62, 0.8][i])} />;
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const box = (x: number, w: number, start: number, node: React.ReactNode, color = MUT) => (
    <Box x={x} y={180} w={w} h={200} start={start} color={color} width={5}>
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>{node}</div>
    </Box>
  );
  return (
    <>
      {box(110, 170, 4, <Tex tex="r" size={70} color={GRN} />, GRN)}
      <Arrow x1={290} y1={280} x2={380} y2={280} start={S(0, 0.2)} />
      <Label x={335} y={120} start={S(0, 0.2)} size={40} color={MUT} center>subtract 1</Label>
      {box(390, 300, S(0, 0.25), <Tex tex="r-1" size={70} color={GRN} />, GRN)}
      <Arrow x1={700} y1={280} x2={790} y2={280} start={S(0, 0.5)} />
      <Label x={745} y={120} start={S(0, 0.5)} size={40} color={MUT} center>flip</Label>
      {box(800, 300, S(0, 0.55), <Tex tex={T`\dfrac{1}{r-1}`} size={64} color={VIO} />, VIO)}
      <Arrow x1={1110} y1={280} x2={1200} y2={280} start={S(0, 0.78)} />
      <Label x={1155} y={120} start={S(0, 0.78)} size={40} color={MUT} center>square</Label>
      {box(1210, 400, S(0, 0.82), <Tex tex={T`\left(\dfrac{1}{r-1}\right)^2`} size={64} color={VIO} />, VIO)}
      <Chip x={960} y={470} start={S(1, 0.05)} color={VIO} size={58} center>× 3 roots, then add</Chip>
      <Chip x={960} y={640} start={S(1, 0.5)} color={RED} soft size={56} center>solve for r ?</Chip>
      {f >= S(1, 0.55) && (
        <Ov>
          <line x1={750} y1={692} x2={750 + 420 * ease(f, S(1, 0.55), 12)} y2={692} stroke={RED} strokeWidth={9} strokeLinecap="round" />
        </Ov>
      )}
    </>
  );
};

// ---------- pause cards ----------
const Pause: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; children: React.ReactNode }> = ({ scene, children }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 110, width: 1180, height: 740, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    {children}
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const Pause1: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <Label x={110} y={140} start={-30} size={44} w={1100}>Roots of <Tex tex={CUBIC} size={52} /></Label>
    <div style={{ position: 'absolute', left: 120, top: 250 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, whiteSpace: 'nowrap' }}>
        <Tex tex={T`${FR(1)}+${FR(2)}`} size={60} />
        <Tex tex={T`+\,${FR(3)}=\,?`} size={60} color={VIO} />
      </div>
    </div>
    <ChoiceRow x={90} y={650} show={() => -30} size={56} />
  </Pause>
);

// ---------- solution 1: shift ----------
const Sol1Shift: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const hl = ease(f, S(0, 0.45), 16);
  const g = (s: string) => T`\textcolor{${GRN}}{${s}}`;
  const gl = f >= S(0, 0.45) ? g('r_1-1') : 'r_1-1';
  const FRG = (i: number) => T`\dfrac{1}{(${hl > 0.5 ? g(`r_${i}-1`) : `r_${i}-1`})^2}`;
  void gl;
  const out6 = S(6, 0) - 2;
  return (
    <>
      <Win from={0} to={S(1, 0) + 8}>
        <E x={960} y={300} tex={T`${FRG(1)}+${FRG(2)}+${FRG(3)}`} start={2} size={72} center />
        <Label x={960} y={540} start={S(0, 0.5)} size={56} color={GRN} center>"root minus one" inside every fraction</Label>
      </Win>
      <E x={110} y={150} tex={T`y=x-1\;\Longrightarrow\;x=y+1`} start={S(1, 0.15)} end={out6} size={60} />
      <E x={110} y={245} tex={T`(y+1)^3-3(y+1)+1=0`} start={S(2, 0.2)} end={out6} size={60} />
      <E x={110} y={340} tex={T`(y+1)^3=y^3+3y^2+3y+1`} start={S(3, 0.25)} end={out6} size={60} />
      <E x={110} y={435} stages={[[S(4, 0.15), T`-3(y+1)=-3y-3`], [S(4, 0.72), T`-3(y+1)=-3y-3,\ \ \text{then }+1`]]} end={out6} size={60} />
      <E x={110} y={530} stages={[[S(5, 0.05), T`y^3+3y^2+3y+1-3y-3+1`], [S(5, 0.35), T`y^3+3y^2+\cancel{3y}+1\,\cancel{-3y}-3+1`]]} end={out6} size={60} />
      <E x={1330} y={545} tex={T`1-3+1=-1`} start={S(5, 0.6)} end={out6} size={48} color={MUT} />
      <Box x={90} y={650} w={800} h={110} start={S(5, 0.7)} end={out6} color={OK} width={7} fill="#f2fff7" />
      <E x={120} y={663} tex={T`y^3+3y^2-1=0`} start={S(5, 0.7)} end={out6} size={64} />
      {/* L7, L8 */}
      <Box x={90} y={125} w={800} h={110} start={S(6, 0)} color={OK} width={7} fill="#f2fff7" />
      <E x={120} y={138} tex={T`y^3+3y^2-1=0`} start={S(6, 0)} size={64} />
      <E x={110} y={300} tex={T`${cg('a')}=r_1-1,\ \ ${cg('b')}=r_2-1,\ \ ${cg('c')}=r_3-1`} start={S(6, 0.45)} size={60} />
      <E x={110} y={470} tex={T`S=\dfrac{1}{${cg('a')}^2}+\dfrac{1}{${cg('b')}^2}+\dfrac{1}{${cg('c')}^2}`} start={S(7, 0.45)} size={72} />
      <Chip x={1080} y={660} start={S(7, 0.85)} color={VIO} size={52}>S = our answer</Chip>
    </>
  );
};

// ---------- solution 1: Vieta ----------
const Sol1Vieta: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const out = S(8, 0) - 2;
  const a = cg('a'), b = cg('b'), c = cg('c');
  const rule = (p: string, q: string, k: string) =>
    T`y^3+py^2+qy+k:\quad a+b+c=${cl(p, '-p')},\ \ ab+bc+ca=${cl(q, 'q')},\ \ abc=${cl(k, '-k')}`;
  return (
    <>
      <E x={110} y={118} tex={T`y^3+3y^2+0y-1=0`} start={0} end={out} size={56} />
      {/* L1-L3: Vieta, with the sign rule (y^3 + p y^2 + q y + k) */}
      <E x={110} y={200} stages={[
        [S(0, 0.2), rule(MUT, MUT, MUT)],
        [S(0, 0.35), rule(AMB, MUT, MUT)],
        [S(1, 0.1), rule(MUT, AMB, MUT)],
        [S(2, 0.1), rule(MUT, MUT, AMB)],
        [S(3, 0), rule(MUT, MUT, MUT)],
      ]} end={out} size={48} color={MUT} />
      <E x={110} y={300} tex={T`${a}+${b}+${c}=${cl(AMB, '-(3)')}=-3`} start={S(0, 0.55)} end={out} size={52} />
      <E x={110} y={390} tex={T`${a}${b}+${b}${c}+${c}${a}=${cl(AMB, '0')}`} start={S(1, 0.35)} end={out} size={52} />
      <E x={110} y={480} tex={T`${a}${b}${c}=${cl(AMB, '-(-1)')}=1`} start={S(2, 0.6)} end={out} size={52} />
      {/* L4-L6: flips add to 0 */}
      <E x={800} y={300} stages={[
        [S(3, 0.35), T`${cv(`\\dfrac1a+\\dfrac1b+\\dfrac1c`)}`],
        [S(4, 0.4), T`${cv(`\\dfrac1a+\\dfrac1b+\\dfrac1c`)}=\dfrac{bc+ca+ab}{abc}`],
        [S(5, 0.35), T`${cv(`\\dfrac1a+\\dfrac1b+\\dfrac1c`)}=\dfrac{bc+ca+ab}{abc}=\dfrac01=0`],
      ]} end={out} size={52} />
      <Chip x={1330} y={450} start={S(5, 0.7)} end={out} color={VIO} size={44} center>flips add to 0</Chip>
      {/* L7-L8 */}
      <E x={800} y={560} stages={[
        [S(6, 0.35), T`\dfrac1{ab}+\dfrac1{bc}+\dfrac1{ca}`],
        [S(7, 0.3), T`\dfrac1{ab}+\dfrac1{bc}+\dfrac1{ca}=\dfrac{c+a+b}{abc}=\dfrac{-3}{1}=-3`],
      ]} end={out} size={52} />
      <Chip x={1330} y={720} start={S(7, 0.75)} end={out} color={VIO} size={44} center>pair products = −3</Chip>
      {/* facts that stay */}
      <E x={110} y={130} tex={T`\text{flips add to }\;{0}`} start={S(8, 0)} size={52} color={VIO} />
      <E x={110} y={215} tex={T`\text{pair products add to }\;{-3}`} start={S(8, 0)} size={52} color={VIO} />
      {/* L9-L12 */}
      <E x={110} y={330} stages={[
        [S(8, 0.3), T`\left(\dfrac1a+\dfrac1b+\dfrac1c\right)^2`],
        [S(9, 0.3), T`\left(\dfrac1a+\dfrac1b+\dfrac1c\right)^2=\underbrace{\dfrac1{a^2}+\dfrac1{b^2}+\dfrac1{c^2}}_{S}+2\left(\dfrac1{ab}+\dfrac1{bc}+\dfrac1{ca}\right)`],
      ]} size={52} color={VIO} />
      <E x={110} y={600} stages={[
        [S(10, 0.35), T`0^2=S+2(-3)`],
        [S(11, 0.7), T`0^2=S+2(-3)\;\Rightarrow\;S=6`],
      ]} size={64} />
      {f >= S(11, 0.7) && <Badge x={1600} y={640} value="6" start={S(11, 0.72)} r={110} />}
      <Chip x={1600} y={780} start={S(11, 0.85)} color={OK} size={50} center>Choice C</Chip>
      <Chime start={S(11, 1) - 8} />
    </>
  );
};

// ---------- solution 2: flip the cubic ----------
const Sol2: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const out5 = S(5, 0) - 2;
  const y = (s: string) => cv(s);
  return (
    <>
      <E x={110} y={108} tex={T`\text{a cubic whose roots are }${cv('\\dfrac1a,\\ \\dfrac1b,\\ \\dfrac1c')}`} start={S(0, 0.3)} size={52} />
      <E x={110} y={250} tex={T`z=\dfrac1y\;\Longrightarrow\;y=\dfrac1z`} start={S(1, 0.2)} end={out5} size={56} />
      <E x={110} y={412} tex={T`${y('y')}^3+3${y('y')}^2-1=0`} start={S(2, 0.3)} end={out5} size={60} />
      <E x={110} y={505} tex={T`\dfrac{1}{z^3}+\dfrac{3}{z^2}-1=0`} start={S(3, 0.3)} end={out5} size={56} />
      <E x={110} y={668} stages={[[S(4, 0.15), T`\times z^3:`], [S(4, 0.4), T`\times z^3:\ \ 1+3z-z^3=0`]]} end={out5} size={60} />
      <E x={720} y={505} tex={T`\dfrac{1}{z^3}\!\cdot\! z^3=1,\ \ \dfrac{3}{z^2}\!\cdot\! z^3=3z,\ \ -1\!\cdot\! z^3=-z^3`} start={S(4, 0.55)} end={out5} size={52} color={MUT} />
      <Box x={90} y={240} w={680} h={110} start={S(5, 0.4)} color={VIO} width={7} fill="#f6f3ff" />
      <E x={120} y={253} tex={T`z^3-3z-1=0`} start={S(5, 0.4)} size={64} />
      <E x={110} y={420} tex={T`${cv('\\dfrac1a+\\dfrac1b+\\dfrac1c')}=0\quad(\text{sum})`} start={S(6, 0.45)} size={56} />
      <E x={110} y={540} tex={T`\text{pair products}=-3`} start={S(7, 0.2)} size={56} />
      <E x={110} y={660} stages={[[S(8, 0.25), T`S=0^2-2(-3)`], [S(8, 0.6), T`S=0^2-2(-3)=6`]]} size={64} />
      <Check x={1250} y={665} start={S(8, 0.75)}>6 again</Check>
    </>
  );
};

const Sol2Aha: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={S(1, 0) + 8}>
        <Label x={110} y={125} start={4} size={48} color={MUT}>Original cubic:</Label>
        <E x={560} y={118} tex={T`x^3-3x+1`} start={4} size={60} />
        <E x={110} y={250} tex={T`x=-z:\ \ (-z)^3-3(-z)+1=-z^3+3z+1`} start={S(0, 0.2)} size={60} />
        <E x={110} y={390} tex={T`\times(-1):\ \ ${cv('z^3-3z-1')}`} start={S(0, 0.55)} size={64} />
        <Check x={1100} y={400} start={S(0, 0.8)}>our second cubic!</Check>
      </Win>
      <Win from={S(1, 0)} to={S(2, 0) + 8}>
        <E x={960} y={150} tex={T`\left\{${cv('\\dfrac{1}{r_1-1},\\ \\dfrac{1}{r_2-1},\\ \\dfrac{1}{r_3-1}')}\right\}=\{-r_1,\,-r_2,\,-r_3\}`} start={S(1, 0.25)} size={56} center />
        <Label x={960} y={320} start={S(1, 0.6)} size={48} color={MUT} center>the same three numbers, as a set (not matched in order)</Label>
      </Win>
      <Win from={S(2, 0)}>
        <E x={960} y={150} tex={T`\left\{${cv('\\dfrac{1}{r_1-1},\\ \\dfrac{1}{r_2-1},\\ \\dfrac{1}{r_3-1}')}\right\}=\{-r_1,\,-r_2,\,-r_3\}`} start={-30} size={44} center />
        <Box x={260} y={340} w={1400} h={420} start={S(2, 0.2)} color={VIO} width={7} />
        <Label x={960} y={365} start={S(2, 0.2)} size={56} color={VIO} center weight={900}>When to pick this way</Label>
        <Label x={960} y={470} start={S(2, 0.4)} size={48} center w={1350}>You want a cubic whose roots are exactly the fractions.</Label>
        <E x={960} y={600} tex={T`\text{substitute }\;z=\tfrac1y`} start={S(2, 0.65)} size={64} center color={VIO} />
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ x: number; w: number; y?: number; letter: string; value: string; start: number }> = ({ x, w, y = 130, letter, value, start }) => (
  <Chip x={x + w / 2} y={y} start={start} color={RED} size={60} center>{letter} · {value}</Chip>
);

const Traps: React.FC<{ scene: Parameters<SceneComponent>[0]['scene'] }> = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const x = ease(f, S(7, 0.3), 12);
  const cross = (x0: number, y0: number, w: number, h: number) => (
    <Ov>
      <g stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={0.85}>
        <line x1={x0} y1={y0} x2={x0 + w * x} y2={y0 + h * x} />
        <line x1={x0 + w} y1={y0} x2={x0 + w - w * x} y2={y0 + h * x} />
      </g>
    </Ov>
  );
  return (
    <>
      {/* E 9 */}
      <Win from={0} to={S(3, 0) + 8}>
        <Box x={160} y={120} w={1600} h={720} start={0} color={RED} width={7} />
        <TrapHead x={160} w={1600} y={145} letter="E" value="9" start={4} />
        <E x={960} y={290} tex={T`${cr('a^2+b^2+c^2')}=(-3)^2-2(0)=9`} start={S(1, 0.25)} size={68} center />
        <E x={960} y={450} tex={T`\text{we need }\ \dfrac{1}{a^2}+\dfrac{1}{b^2}+\dfrac{1}{c^2}`} start={S(2, 0.15)} size={60} center />
        <E x={960} y={620} tex={T`\text{not }\ \ ${cr('\\cancel{a^2}+\\cancel{b^2}+\\cancel{c^2}')}`} start={S(2, 0.5)} size={60} center />
        <Chip x={1500} y={620} start={S(2, 0.55)} color={RED} soft size={44} center>forgot the flip</Chip>
      </Win>
      {/* A 3 */}
      <Win from={S(3, 0)} to={S(5, 0) + 8}>
        <Box x={160} y={120} w={1600} h={720} start={S(3, 0)} color={RED} width={7} />
        <TrapHead x={160} w={1600} y={145} letter="A" value="3" start={S(3, 0.05)} />
        <E x={960} y={290} stages={[[S(3, 0.3), T`0^2=S+${cr('1')}\cdot(-3)`], [S(4, 0.1), T`0^2=S+${cr('1')}\cdot(-3)\;\Rightarrow\;S=3`]]} size={68} center />
        <Chip x={1320} y={400} start={S(3, 0.6)} color={RED} soft size={50} center>missing: 2×</Chip>
        <E x={960} y={540} tex={T`(u+v+w)^2=u^2+v^2+w^2+${cr('2')}uv+${cr('2')}vw+${cr('2')}wu`} start={S(4, 0.5)} size={56} center />
        <Label x={960} y={690} start={S(4, 0.7)} size={48} color={MUT} center>each pair product appears twice</Label>
      </Win>
      {/* B 4 and D 7 */}
      <Win from={S(5, 0)}>
        <Box x={110} y={120} w={780} h={280} start={S(5, 0)} color={RED} width={7} />
        <Box x={1030} y={120} w={780} h={280} start={S(5, 0.1)} color={RED} width={7} />
        <TrapHead x={110} w={780} y={150} letter="B" value="4" start={S(5, 0.05)} />
        <TrapHead x={1030} w={780} y={150} letter="D" value="7" start={S(5, 0.15)} />
        <Label x={500} y={280} start={S(5, 0.3)} size={48} color={MUT} center>near miss</Label>
        <Label x={1420} y={280} start={S(5, 0.35)} size={48} color={MUT} center>near miss</Label>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 440, display: 'flex', justifyContent: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 30, whiteSpace: 'nowrap', ...fadeUp(f, S(6, 0.1), 12) }}>
            <Tex tex={T`\approx`} size={64} />
            {[[T`3\dfrac12`, '3.53', 0.2], [T`2\dfrac13`, '2.35', 0.45], [T`\dfrac18`, '0.12', 0.7]].map(([v, tag, t], i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 30, ...fadeUp(f, S(6, t as number), 10) }}>
                {i > 0 && <Tex tex="+" size={64} />}
                <div style={{ textAlign: 'center' }}>
                  <Tex tex={v as string} size={72} color={VIO} />
                  <div style={{ marginTop: 6 }}><Tex tex={tag as string} size={48} color={MUT} /></div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <E x={960} y={700} tex={T`\approx 6`} start={S(7, 0.15)} size={96} center color={OK} />
        {x > 0.02 && cross(110, 120, 780, 280)}
        {x > 0.02 && cross(1030, 120, 780, 280)}
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Box x={110} y={120} w={1700} h={720} start={0} color={VIO} width={7} />
      <Label x={960} y={145} start={4} size={60} color={VIO} center weight={900}>Your turn</Label>
      <E x={960} y={270} tex={T`\text{roots }\,r_1,\,r_2,\,r_3\,\text{ of }\;x^3-4x+2=0`} start={S(0, 0.45)} size={64} center />
      <E x={960} y={470} tex={T`${SUM3}=\,?`} start={S(1, 0.2)} size={64} center />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <Label x={110} y={140} start={-30} size={44} w={1100}>Roots of <Tex tex={T`x^3-4x+2=0`} size={52} /></Label>
    <div style={{ position: 'absolute', left: 120, top: 300 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, whiteSpace: 'nowrap' }}>
        <Tex tex={T`${FR(1)}+${FR(2)}`} size={60} />
        <Tex tex={T`+\,${FR(3)}=\,?`} size={60} color={VIO} />
      </div>
    </div>
  </Pause>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <E x={110} y={130} tex={T`${cg('y')}=x-1:\ \ y^3+3y^2-y-1=0`} start={S(0, 0.3)} size={60} />
      <E x={110} y={280} tex={T`${cv('z')}=\dfrac1y:\ \ z^3+z^2-3z-1=0`} start={S(1, 0.3)} size={60} />
      <E x={110} y={430} tex={T`\text{sum}=-1,\ \ \text{pair products}=-3`} start={S(2, 0.3)} size={60} />
      <E x={110} y={600} stages={[[S(3, 0.15), T`(-1)^2-2(-3)`], [S(3, 0.55), T`(-1)^2-2(-3)=1+6=7`]]} size={64} />
      {f >= S(3, 0.6) && <Badge x={1560} y={640} value="7" start={S(3, 0.62)} r={110} />}
      <Chime start={S(3, 1) - 8} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Box x={170} y={130} w={1580} h={190} start={S(0, 0.2)} color={GRN} width={7} />
      <E x={960} y={165} tex={T`\text{①  Shift: }\ y=x-1\ \ (\text{roots become }r-1)`} start={S(0, 0.2)} size={56} center />
      <Box x={170} y={350} w={1580} h={190} start={S(0, 0.6)} color={VIO} width={7} />
      <E x={960} y={385} tex={T`\text{②  Flip: }\ z=\dfrac1y\ \ (\text{roots become the fractions})`} start={S(0, 0.6)} size={56} center />
      <Box x={170} y={570} w={1580} h={190} start={S(1, 0.2)} color={OK} width={7} />
      <E x={960} y={605} tex={T`\text{③  Vieta: }\ S=(\text{sum})^2-2(\text{pair products})`} start={S(1, 0.2)} size={56} center />
      {f >= 0 && <SignOff start={S(2, 0.1)} text="Keep exploring!" />}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-shift': Sol1Shift,
  'sol1-vieta': Sol1Vieta,
  sol2: Sol2,
  'sol2-aha': Sol2Aha,
  traps: Traps as SceneComponent,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the cubic and the three-fraction sum. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span key="u" style={{ color: RED }}>9?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0 }}>
      <Tex tex={CUBIC} size={64} />
      <div style={{ marginTop: 6, whiteSpace: 'nowrap' }}><Tex tex={T`\text{has roots }\;r_1,\ r_2,\ r_3`} size={44} color={MUT} /></div>
      <div style={{ height: 56 }} />
      <div style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, background: '#fff', borderRadius: 28, padding: '18px 30px', border: `6px solid ${VIO}` }}>
        <Tex tex={T`\displaystyle\sum_{i=1}^{3}\dfrac{1}{(r_i-1)^2}`} size={68} />
        <Tex tex={T`=\,?`} size={90} color={VIO} />
      </div>
    </div>
  </ThumbFrame>
);
