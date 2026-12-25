import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Check, Confetti } from '../../lib/ui';

export const SLUG = '2026-12-25-three-fractions-one-cubic';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // r
const VIO = C.violet; // s
const AMB = C.amber; // t
const OK = C.green;
const RED = C.red;
const MUT = C.muted;
const CHIPBG = '#d4f3e6'; // soft green chip behind r² − 2r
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
/** One equation. `stages` swap the TeX in place at the given frames. */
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
  const hx = (a: number) => ex - 24 * Math.cos(ang + a), hy = (a: number) => ey - 24 * Math.sin(ang + a);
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
const cr_ = (s: string) => cl(GRN, s); // r
const cs_ = (s: string) => cl(VIO, s); // s
const ct_ = (s: string) => cl(AMB, s); // t
const cRed = (s: string) => cl(RED, s);
const ROOT: Record<string, [string, string]> = { r: ['r', GRN], s: ['s', VIO], t: ['t', AMB] };
const rt = (v: 'r' | 's' | 't') => cl(ROOT[v][1], ROOT[v][0]);
const BOT = (v: 'r' | 's' | 't') => T`\colorbox{${CHIPBG}}{$${rt(v)}^2-2${rt(v)}$}`;
const FR = (v: 'r' | 's' | 't') => T`\dfrac{1}{${BOT(v)}}`;
const FR3 = T`${FR('r')}+${FR('s')}+${FR('t')}`;
const CUBIC = T`x^3-2x^2-x+1=0`;
const CUBIC0 = T`x^3-2x^2-x+1`;
const VS = ['r', 's', 't'] as const;

const Frac: React.FC<{ tex: string; size: number; hl: number; color?: string }> = ({ tex, size, hl, color = VIO }) => {
  const f = useCurrentFrame();
  const h = ease(f, hl, 14);
  return (
    <div style={{ padding: '6px 22px', borderRadius: 24, border: `5px solid ${color}${Math.round(h * 255).toString(16).padStart(2, '0')}`, background: `${color}${Math.round(h * 26).toString(16).padStart(2, '0')}` }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const FracRow: React.FC<{ x: number; y: number; size: number; start: number; hl?: [number, number, number] }> = ({ x, y, size, start, hl = [INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', ...fadeUp(f, start, 12) }}>
        <Frac tex={FR('r')} size={size} hl={hl[0]} />
        <Tex tex="+" size={size} />
        <Frac tex={FR('s')} size={size} hl={hl[1]} />
        <Tex tex="+" size={size} />
        <Frac tex={FR('t')} size={size} hl={hl[2]} />
        <Tex tex="=\;?" size={size * 1.1} color={VIO} />
      </div>
    </div>
  );
};

const CH_TEX = ['-2', '-1', '1', '2', '3'];
const ChoiceRow: React.FC<{ x: number; y: number; show: (i: number) => number; size?: number }> = ({ x, y, show, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 26 }}>
      {CH_TEX.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, show(i), 10), display: 'flex', alignItems: 'center', background: C.card, borderRadius: 18, padding: '8px 30px', fontWeight: 900, fontSize: size, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
          <span style={{ color: MUT, fontSize: size * 0.75, marginRight: 14 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={size} />
        </div>
      ))}
    </div>
  );
};

const RootDot: React.FC<{ v: 'r' | 's' | 't'; x: number; y: number; start: number; size?: number }> = ({ v, x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: ROOT[v][1], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900, transform: `scale(${pop(f, start)})` }}>{ROOT[v][0]}</div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const xs = [450, 960, 1470];
  const pulse = (start: number) => 1 + 0.14 * Math.max(0, Math.sin(Math.max(0, f - start) / 3.5)) * (f >= start && f < start + 20 ? 1 : 0);
  return (
    <>
      <Box x={620} y={40} w={680} h={110} start={0} color={MUT} width={5}>
        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}><Tex tex={CUBIC} size={60} /></div>
      </Box>
      {xs.map((x, i) => (
        <Arrow key={i} x1={960 + (x - 960) * 0.25} y1={160} x2={x} y2={250} start={4 + i * 4} color={ROOT[VS[i]][1]} />
      ))}
      {xs.map((x, i) => <RootDot key={i} v={VS[i]} x={x} y={285} start={14 + i * 4} />)}
      {xs.map((x, i) => (
        <div key={i}>
          <Arrow x1={x} y1={325} x2={x} y2={385} start={24 + i * 4} color={ROOT[VS[i]][1]} />
          <div style={{ position: 'absolute', left: x, top: 400, transform: 'translateX(-50%)' }}>
            <div style={{ ...fadeUp(f, 30 + i * 4, 12), background: '#fff', borderRadius: 24, padding: '6px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.10)', whiteSpace: 'nowrap' }}><Tex tex={FR(VS[i])} size={56} /></div>
          </div>
        </div>
      ))}
      <Label x={960} y={625} start={S(0, 0.66)} size={86} center weight={900}>
        <span style={{ display: 'inline-block', transform: `scale(${pulse(S(1, 0.1))})` }}>total = ?</span>
      </Label>
      <Chip x={500} y={745} start={S(0, 0.7)} color={OK} size={54} center>
        <span style={{ display: 'inline-block', transform: `scale(${pulse(S(1, 0.2))})` }}>↑ above 0</span>
      </Chip>
      <Chip x={1420} y={745} start={S(0, 0.8)} color={RED} size={54} center>
        <span style={{ display: 'inline-block', transform: `scale(${pulse(S(1, 0.3))})` }}>↓ below 0</span>
      </Chip>
    </>
  );
};

// ---------- question ----------
const QCard: React.FC<{ hlCubic?: number; hlSum?: [number, number, number]; choices?: (i: number) => number }> = ({ hlCubic = INF, hlSum, choices }) => {
  const f = useCurrentFrame();
  const hc = ease(f, hlCubic, 16);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 110, width: 1800, height: 740, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 12) }} />
      <div style={{ position: 'absolute', left: 100, top: 135, width: 1720, fontSize: 48, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, 4, 12) }}>
        Let <Tex tex="r" size={50} color={GRN} />, <Tex tex="s" size={50} color={VIO} /> and <Tex tex="t" size={50} color={AMB} /> be the roots of{' '}
        <span style={{ backgroundImage: `linear-gradient(${C.violetSoft}, ${C.violetSoft})`, backgroundSize: `${hc * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: '2px 8px' }}>
          <Tex tex={CUBIC} size={50} />
        </span>
        . What is
      </div>
      <FracRow x={960} y={320} size={52} start={8} hl={hlSum} />
      {choices && <ChoiceRow x={150} y={640} show={choices} size={68} />}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return <QCard hlCubic={S(0, 0.5)} hlSum={[S(1, 0.15), S(1, 0.45), S(1, 0.75)]} choices={(i) => S(2, [0.12, 0.3, 0.5, 0.68, 0.84][i])} />;
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const xs = [450, 960, 1470];
  const pulse = 1 + 0.12 * Math.max(0, Math.sin(Math.max(0, f - S(1, 0.7)) / 3.5)) * (f >= S(1, 0.7) && f < S(1, 0.7) + 20 ? 1 : 0);
  return (
    <>
      <Chip x={960} y={110} start={4} color={GRN} soft size={54} center>root → makes the equation true</Chip>
      <E x={960} y={200} tex={CUBIC} start={S(0, 0.15)} size={60} center />
      {xs.map((x, i) => (
        <div key={i}>
          <RootDot v={VS[i]} x={x} y={340} start={S(0, 0.45 + i * 0.12)} />
          <Arrow x1={x} y1={380} x2={x} y2={440} start={S(0, 0.55 + i * 0.12)} color={ROOT[VS[i]][1]} />
          <div style={{ position: 'absolute', left: x, top: 455, transform: 'translateX(-50%)' }}>
            <div style={{ ...fadeUp(f, S(0, 0.6 + i * 0.12), 12), background: '#fff', borderRadius: 24, padding: '6px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.10)', whiteSpace: 'nowrap' }}><Tex tex={FR(VS[i])} size={56} /></div>
          </div>
        </div>
      ))}
      <Chip x={700} y={740} start={S(1, 0.05)} color={RED} soft size={54} center>solve for r, s, t</Chip>
      {f >= S(1, 0.3) && (
        <Ov>
          <line x1={470} y1={792} x2={470 + 460 * ease(f, S(1, 0.3), 12)} y2={792} stroke={RED} strokeWidth={9} strokeLinecap="round" />
        </Ov>
      )}
      <Chip x={1330} y={740} start={S(1, 0.6)} color={VIO} size={60} center>
        <span style={{ display: 'inline-block', transform: `scale(${pulse})` }}>total = ?</span>
      </Chip>
    </>
  );
};

// ---------- pause cards ----------
const Pause: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; children: React.ReactNode }> = ({ scene, children }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 70, width: 1230, height: 780, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    {children}
    <Countdown scene={scene} seconds={5} x={1580} y={460} tick={TICK} />
  </>
);

const Pause1: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <Label x={110} y={130} start={-30} size={44} w={1150}>Roots of <Tex tex={CUBIC} size={52} /></Label>
    <div style={{ position: 'absolute', left: 110, top: 225, whiteSpace: 'nowrap' }}>
      <Tex tex={T`${FR('r')}+${FR('s')}`} size={56} />
      <div style={{ height: 14 }} />
      <Tex tex={T`+\,${FR('t')}=\,?`} size={56} color={VIO} />
    </div>
    <ChoiceRow x={100} y={640} show={() => -30} size={52} />
  </Pause>
);

// ---------- solution 1: simplify ----------
const Sol1Simplify: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const hl = f >= S(1, 0.3);
  const ch = (s: string) => (hl ? T`\colorbox{#ffe9a8}{$${s}$}` : s);
  const rr = rt('r');
  return (
    <>
      <E x={1000} y={95} tex={T`${FR('r')}`} start={2} size={52} />
      <E x={110} y={130} stages={[
        [S(0, 0.3), T`${rr}^3-2${rr}^2-${rr}+1=0`],
        [S(1, 0.3), T`${ch(T`${rr}^3-2${rr}^2`)}-${rr}+1=0`],
      ]} size={56} />
      <E x={110} y={245} stages={[
        [S(2, 0.3), T`${rr}^3-2${rr}^2=${rr}-1`],
      ]} size={56} />
      <E x={110} y={345} stages={[
        [S(3, 0.2), T`${rr}\cdot(${BOT('r')})=${rr}-1`],
      ]} size={56} />
      <E x={110} y={455} tex={T`${BOT('r')}=\dfrac{${rr}-1}{${rr}}`} start={S(4, 0.5)} size={56} />
      <E x={1000} y={350} tex={T`x=0:\ 0-0-0+1=1\neq 0`} start={S(5, 0.4)} size={50} color={MUT} />
      <E x={1000} y={425} tex={T`\text{so }\ ${rr}\neq 0`} start={S(5, 0.6)} size={50} color={MUT} />
      <E x={110} y={660} tex={T`${FR('r')}=\dfrac{${rr}}{${rr}-1}`} start={S(6, 0.3)} size={52} />
      <E x={1000} y={660} tex={T`x=1:\ 1-2-1+1=-1\neq 0`} start={S(7, 0.45)} size={50} color={MUT} />
      <E x={1000} y={735} tex={T`\text{so }\ ${rr}\neq 1`} start={S(7, 0.65)} size={50} color={MUT} />
    </>
  );
};

// ---------- the two boxes (checklist) ----------
const Boxes: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; mode: 'split' | 'finish'; glow1?: number; fill2?: number }> = ({ scene, mode, glow1 = INF, fill2 = INF }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const g = ease(f, glow1, 14);
  if (mode === 'split') {
    return (
      <>
        <Box x={110} y={680} w={420} h={110} start={S(2, 0.55)} color={OK} width={6} fill="#f2fff7">
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tex tex="1+1+1" size={60} /></div>
        </Box>
        <Box x={600} y={655} w={1150} h={165} start={S(2, 0.7)} color={VIO} width={6} fill="#f6f3ff">
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>
            <Tex tex={T`\dfrac{1}{${rt('r')}-1}+\dfrac{1}{${rt('s')}-1}+\dfrac{1}{${rt('t')}-1}`} size={56} />
          </div>
        </Box>
      </>
    );
  }
  return (
    <>
      <div style={{ position: 'absolute', left: 1330, top: 115, width: 470, height: 110, boxSizing: 'border-box', background: g > 0 ? '#e6ffee' : '#f2fff7', border: `${6 + 4 * g}px solid ${OK}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: g > 0 ? '0 0 36px rgba(33,196,93,0.55)' : 'none' }}>
        <Tex tex="1+1+1" size={60} />
      </div>
      <div style={{ position: 'absolute', left: 1330, top: 245, width: 470, height: 170, boxSizing: 'border-box', background: '#f6f3ff', border: `6px solid ${VIO}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>
        <Tex tex={f >= fill2 ? T`-2` : T`\dfrac1a+\dfrac1b+\dfrac1c`} size={54} />
      </div>
    </>
  );
};

// ---------- solution 1: split ----------
const Sol1Split: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const rr = rt('r');
  const roots = ['r', 's', 't'] as const;
  return (
    <>
      <E x={110} y={130} stages={[
        [S(0, 0.2), T`\dfrac{${rr}}{${rr}-1}`],
        [S(0, 0.6), T`\dfrac{${rr}}{${rr}-1}=\dfrac{(${rr}-1)+1}{${rr}-1}`],
      ]} size={58} />
      <E x={110} y={290} stages={[
        [S(1, 0.2), T`=\dfrac{${rr}-1}{${rr}-1}+\dfrac{1}{${rr}-1}`],
        [S(1, 0.65), T`=\dfrac{${rr}-1}{${rr}-1}+\dfrac{1}{${rr}-1}=1+\dfrac{1}{${rr}-1}`],
      ]} size={58} />
      {roots.map((v, i) => (
        <E key={v} x={110 + i * 520} y={470} tex={T`1+\dfrac{1}{${rt(v)}-1}`} start={S(2, 0.05 + i * 0.12)} size={56} />
      ))}
      <Boxes scene={scene} mode="split" />
    </>
  );
};

// ---------- solution 1: shift ----------
const COLX = [660, 930, 1200, 1470];
const Cells: React.FC<{ y: number; start: number; label?: string; cells: string[]; size?: number; color?: string; end?: number }> = ({ y, start, label, cells, size = 56, color = C.ink, end = INF }) => (
  <>
    {label && <E x={110} y={y} tex={label} start={start} end={end} size={48} color={MUT} />}
    {cells.map((c, i) => c && <E key={i} x={COLX[i]} y={y} tex={c} start={start} end={end} size={size} color={color} />)}
  </>
);

const Sol1Shift: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <E x={110} y={130} tex={T`y=x-1`} start={S(0, 0.15)} size={64} color={OK} />
      <E x={690} y={130} tex={T`\underline{${cr_('r')}-1},\ \ \underline{${cs_('s')}-1},\ \ \underline{${ct_('t')}-1}`} start={S(0, 0.55)} size={60} />
      <E x={110} y={220} tex={T`x=y+1`} start={S(1, 0.1)} size={56} />
      <E x={110} y={300} tex={T`(y+1)^3-2(y+1)^2-(y+1)+1=0`} start={S(1, 0.45)} size={52} />
      <Cells y={385} start={S(2, 0.3)} label={T`(y+1)^3`} cells={['y^3', '+3y^2', '+3y', '+1']} />
      <Cells y={470} start={S(3, 0.3)} label={T`-2(y+1)^2`} cells={['', '-2y^2', '-4y', '-2']} />
      <Cells y={555} start={S(4, 0.3)} label={T`-(y+1)+1`} cells={['', '', '-y', '']} />
      {f >= S(5, 0.05) && (
        <Ov>
          <line x1={640} y1={640} x2={640 + 1000 * ease(f, S(5, 0.05), 14)} y2={640} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        </Ov>
      )}
      <Cells y={655} start={S(5, 0.35)} label={T`\text{sum}`} cells={['y^3', '+y^2', '-2y', '-1']} color={OK} />
      <E x={1700} y={655} tex="=0" start={S(5, 0.35)} size={56} color={OK} />
      <E x={660} y={765} stages={[[S(5, 0.45), T`3-2=1`], [S(5, 0.6), T`3-2=1,\quad 3-4-1=-2`], [S(5, 0.75), T`3-2=1,\quad 3-4-1=-2,\quad 1-2=-1`]]} size={48} color={MUT} />
    </>
  );
};

// ---------- solution 1: finish ----------
const Sol1Finish: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const a = cr_('a'), b = cs_('b'), c = ct_('c');
  const glowQ = f >= S(3, 0.1) && f < S(3, 0.85);
  const q = glowQ ? T`\colorbox{#ffe9a8}{$${a}${b}+${b}${c}+${c}${a}$}` : T`${a}${b}+${b}${c}+${c}${a}`;
  return (
    <>
      <Boxes scene={scene} mode="finish" glow1={S(4, 0.6)} fill2={S(4, 0.4)} />
      <E x={110} y={130} tex={T`${a}=${cr_('r')}-1,\ \ ${b}=${cs_('s')}-1,\ \ ${c}=${ct_('t')}-1`} start={S(0, 0.25)} size={52} />
      <E x={110} y={215} stages={[
        [S(1, 0.15), T`\dfrac1${a}+\dfrac1${b}+\dfrac1${c}`],
        [S(1, 0.55), T`\dfrac1${a}+\dfrac1${b}+\dfrac1${c}=\dfrac{${b}${c}+${a}${c}+${a}${b}}{${a}${b}${c}}`],
      ]} size={52} />
      <Win from={S(2, 0)} to={S(5, 0)}>
      <E x={110} y={440} tex={T`(y-${a})(y-${b})(y-${c})=y^3-(${a}+${b}+${c})y^2+(${a}${b}+${b}${c}+${c}${a})y-${a}${b}${c}`} start={S(2, 0.2)} size={46} />
      <E x={110} y={530} tex={T`\phantom{(y-a)(y-b)(y-c)}=y^3+\ \ y^2\,-\,2y\,-\,1`} start={S(2, 0.55)} size={46} />
      </Win>
      <E x={110} y={620} stages={[
        [S(3, 0.1), T`${q}=-2`],
      ]} size={52} />
      <E x={820} y={620} tex={T`-${a}${b}${c}=-1\ \Rightarrow\ ${a}${b}${c}=1`} start={S(3, 0.55)} size={52} />
      <E x={110} y={725} tex={T`\dfrac{-2}{1}=-2`} start={S(4, 0.15)} size={56} />
      <E x={560} y={725} tex={T`3+(-2)=3-2=1`} start={S(5, 0.15)} size={60} color={OK} />
      <Badge x={1770} y={760} value="1" start={S(5, 0.82)} r={80} />
      <Chip x={1480} y={735} start={S(5, 0.86)} color={OK} size={54} center>Choice C</Chip>
      <Confetti x={1770} y={760} start={S(5, 0.85)} seed={7} />
      <Chime start={S(5, 1) - 8} />
    </>
  );
};

// ---------- solution 2: bottom ----------
const Sol2Bottom: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const rr = rt('r');
  const k = T`\colorbox{${CHIPBG}}{$k$}`;
  const out4 = S(4, 0) - 2;
  const out5 = S(5, 0) - 2;
  void f;
  return (
    <>
      <Win from={0} to={out4}>
        <E x={110} y={130} tex={T`${k}=${BOT('r')}`} start={S(0, 0.35)} size={60} />
        <E x={110} y={245} tex={T`${rr}\cdot k=${rr}-1`} start={S(1, 0.1)} end={S(2, 0) - 2} size={56} />
        <E x={110} y={335} tex={T`1=${rr}-${rr}k`} start={S(1, 0.4)} end={S(2, 0) - 2} size={56} />
        <E x={110} y={425} tex={T`1=${rr}(1-k)`} start={S(1, 0.7)} end={S(2, 0) - 2} size={56} />
        <E x={110} y={245} tex={T`1=${rr}(1-k)`} start={S(2, 0)} size={56} color={MUT} />
        <E x={110} y={330} tex={T`${rr}=\dfrac{1}{1-k}`} start={S(2, 0.1)} size={60} />
        <E x={760} y={355} tex={T`${rr}(1-k)=1,\ \text{so }1-k\neq 0`} start={S(2, 0.3)} size={48} color={MUT} />
        <E x={110} y={490} tex={T`\dfrac{1}{(1-k)^3}-\dfrac{2}{(1-k)^2}-\dfrac{1}{1-k}+1=0`} start={S(2, 0.55)} size={56} />
        <E x={110} y={705} tex={T`1-2(1-k)-(1-k)^2+(1-k)^3=0`} start={S(3, 0.4)} size={56} />
      </Win>
      <Win from={out4 + 2} to={out5}>
        <E x={110} y={130} tex={T`1-2(1-k)-(1-k)^2+(1-k)^3=0`} start={out4 + 2} size={46} color={MUT} />
        <Cells y={230} start={S(4, 0.1)} label={T`1`} cells={['1', '', '', '']} />
        <Cells y={315} start={S(4, 0.25)} label={T`-2(1-k)`} cells={['-2', '+2k', '', '']} />
        <Cells y={400} start={S(4, 0.4)} label={T`-(1-k)^2`} cells={['-1', '+2k', '-k^2', '']} />
        <Cells y={485} start={S(4, 0.55)} label={T`(1-k)^3`} cells={['1', '-3k', '+3k^2', '-k^3']} />
        <Cells y={595} start={S(4, 0.7)} label={T`\text{sum}`} cells={['-1', '+k', '+2k^2', '-k^3']} color={OK} />
        <E x={1750} y={595} tex="=0" start={S(4, 0.7)} size={56} color={OK} />
        <E x={110} y={715} tex={T`\text{switch every sign:}\ \ k^3-2k^2-k+1=0`} start={S(4, 0.85)} size={60} />
      </Win>
      <Win from={S(5, 0) - 2}>
        <E x={960} y={330} tex={T`x^3-2x^2-x+1=0`} start={S(5, 0.05)} size={72} center />
        <SlideCubic start={S(5, 0.3)} />
        <Check x={1200} y={640} start={S(5, 0.8)}>the SAME cubic!</Check>
      </Win>
    </>
  );
};

const SlideCubic: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 22);
  const y = 130 + (450 - 130) * p;
  const locked = p > 0.98;
  return (
    <>
      <E x={960} y={y} tex={T`k^3-2k^2-k+1=0`} start={start - 8} size={72} center color={VIO} />
      {locked && <Box x={480} y={295} w={960} h={270} start={start + 20} color={OK} width={7} fill="rgba(33,196,93,0.06)" />}
    </>
  );
};

// ---------- solution 2: finish ----------
const XL = (v: number) => 200 + (v + 1.5) * 300; // number line x
const Sol2Finish: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const a = XL(-0.802), b = XL(0.555), c = XL(2.247);
  const LY = 560;
  const pos: Record<string, number> = { s: a, r: b, t: c };
  const arc = (x1: number, x2: number, up: boolean, col: string, start: number) => {
    const p = ease(f, start, 18);
    const mx = (x1 + x2) / 2, h = Math.min(250, 70 + Math.abs(x2 - x1) * 0.28) * (up ? -1 : 1);
    return (
      <Ov>
        <path d={`M ${x1} ${LY - 34 * (up ? 1 : -1)} Q ${mx} ${LY + h * 1.7} ${x2} ${LY - 34 * (up ? 1 : -1)}`} fill="none" stroke={col} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        {p > 0.95 && <circle cx={x2} cy={LY - 34 * (up ? 1 : -1)} r={11} fill={col} />}
      </Ov>
    );
  };
  const out0 = S(1, 0) - 2;
  const out3 = S(3, 0) - 2;
  const out4 = S(5, 0) - 2;
  return (
    <>
      <Win from={0} to={out0}>
        {/* table */}
        <Label x={110} y={135} start={S(0, 0.1)} size={48} color={MUT}>x</Label>
        <Label x={110} y={230} start={S(0, 0.1)} size={48} color={MUT}><Tex tex={T`${CUBIC0}`} size={48} color={MUT} /></Label>
        {[-1, 0, 1, 3].map((v, i) => (
          <div key={v}>
            <E x={660 + i * 290} y={125} tex={String(v)} start={S(0, 0.1 + i * 0.05)} size={60} center />
            <E x={660 + i * 290} y={225} tex={String([-1, 1, -1, 7][i])} start={S(0, 0.2 + i * 0.05)} size={60} center color={[-1, 1, -1, 7][i] < 0 ? RED : OK} />
          </div>
        ))}
        {[0, 1, 2].map((i) => (
          <Chip key={i} x={660 + i * 290 + 145} y={310} start={S(0, 0.45 + i * 0.1)} color={RED} soft size={44} center>a root</Chip>
        ))}
        <Label x={960} y={400} start={S(0, 0.5)} size={48} color={MUT} center>each flip hides a root, and 3 flips = 3 roots</Label>
      </Win>
      <Win from={S(0, 0.45)} to={out3}>
        <Ov>
          <line x1={XL(-1.5)} y1={LY} x2={XL(3.5)} y2={LY} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          {[-1, 0, 1, 2, 3].map((v) => (
            <g key={v}>
              <line x1={XL(v)} y1={LY - 12} x2={XL(v)} y2={LY + 12} stroke={C.ink} strokeWidth={5} />
            </g>
          ))}
        </Ov>
        {[-1, 0, 1, 2, 3].map((v) => (
          <E key={v} x={XL(v)} y={LY + 24} tex={String(v)} start={S(0, 0.5)} size={48} center color={MUT} />
        ))}
        {(['s', 'r', 't'] as const).map((v, i) => (
          <RootDot key={v} v={v} x={pos[v]} y={LY} start={S(0, 0.7 + i * 0.08)} size={58} />
        ))}
        <Label x={960} y={790} start={S(0, 0.85)} size={44} color={MUT} center>we may name the roots in any order</Label>
      </Win>
      <Win from={S(1, 0)} to={S(2, 0) + 6}>
        <E x={110} y={135} tex={T`k\ \mapsto\ ${rt('r')}=\dfrac{1}{1-k}:\ \text{one }k,\ \text{one }r`} start={S(1, 0.25)} size={56} />
        <E x={110} y={280} tex={T`\text{three roots}\ \Rightarrow\ \text{three different bottoms}`} start={S(1, 0.6)} size={56} />
      </Win>
      <Win from={S(2, 0)} to={out3}>
        <E x={110} y={135} tex={T`${rt('r')}^2-2${rt('r')}=${rt('s')},\ \ ${rt('s')}^2-2${rt('s')}=${rt('t')},\ \ ${rt('t')}^2-2${rt('t')}=${rt('r')}`} start={S(2, 0.15)} size={52} />
        {arc(pos.r, pos.s, true, GRN, S(2, 0.25))}
        {arc(pos.s, pos.t, true, VIO, S(2, 0.5))}
        {arc(pos.t, pos.r, false, AMB, S(2, 0.75))}
      </Win>
      <Win from={S(3, 0)} to={out4}>
        <E x={110} y={140} tex={T`\dfrac1${rt('r')}+\dfrac1${rt('s')}+\dfrac1${rt('t')}=\dfrac{${rt('s')}${rt('t')}+${rt('r')}${rt('t')}+${rt('r')}${rt('s')}}{${rt('r')}${rt('s')}${rt('t')}}`} start={S(3, 0.4)} size={58} />
      </Win>
      <Win from={S(4, 0) - 2} to={out4}>
        <E x={110} y={140} tex={T`\dfrac1${rt('r')}+\dfrac1${rt('s')}+\dfrac1${rt('t')}=\dfrac{${rt('s')}${rt('t')}+${rt('r')}${rt('t')}+${rt('r')}${rt('s')}}{${rt('r')}${rt('s')}${rt('t')}}`} start={-30} size={58} />
        <E x={110} y={310} tex={T`x^3-(r+s+t)x^2+(rs+st+tr)x-rst`} start={S(4, 0.1)} size={48} />
        <E x={110} y={385} tex={T`x^3-2x^2-x+1`} start={S(4, 0.2)} size={48} />
        <E x={110} y={475} tex={T`rs+st+tr=-1`} start={S(4, 0.4)} size={56} />
        <E x={110} y={560} tex={T`-rst=1\ \Rightarrow\ rst=-1`} start={S(4, 0.6)} size={56} />
        <E x={110} y={665} tex={T`\dfrac{-1}{-1}=1`} start={S(4, 0.8)} size={62} color={OK} />
        <Check x={640} y={680} start={S(4, 0.88)}>1 again</Check>
        <Chime start={S(4, 1) - 8} />
      </Win>
      <Win from={out4 + 2}>
        <Box x={190} y={150} w={1540} h={260} start={out4 + 2} color={VIO} width={7} />
        <Label x={960} y={185} start={S(5, 0.15)} size={52} color={VIO} center weight={900}>want an equation for the bottoms</Label>
        <E x={960} y={290} tex={T`\to\ \text{follow the bottoms this way}`} start={S(5, 0.3)} size={56} center />
        <Box x={190} y={470} w={1540} h={260} start={S(5, 0.6)} color={GRN} width={7} />
        <Label x={960} y={505} start={S(5, 0.65)} size={52} color={GRN} center weight={900}>just the sum</Label>
        <E x={960} y={610} tex={T`\to\ \text{split each fraction}`} start={S(5, 0.8)} size={56} center />
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ letter: string; value: string; start: number }> = ({ letter, value, start }) => (
  <Chip x={960} y={150} start={start} color={RED} size={60} center>{letter} · {value}</Chip>
);

const Traps: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const card = (i: number, to: number | undefined, children: React.ReactNode) => (
    <Win from={S(i, 0)} to={to}>
      <Box x={160} y={110} w={1600} h={740} start={S(i, 0)} color={RED} width={7} />
      {children}
    </Win>
  );
  const pulse = 1 + 0.12 * Math.max(0, Math.sin(Math.max(0, f - S(4, 0.75)) / 3.5)) * (f >= S(4, 0.75) && f < S(4, 0.75) + 20 ? 1 : 0);
  return (
    <>
      {card(0, S(1, 0) + 8, (
        <>
          <TrapHead letter="A" value="−2" start={S(0, 0.05)} />
          <E x={960} y={330} tex={T`-2\ +\ \textcolor{#c9ced8}{1}\ +\ \textcolor{#c9ced8}{1}\ +\ \textcolor{#c9ced8}{1}`} start={S(0, 0.3)} size={90} center />
          <Chip x={960} y={560} start={S(0, 0.6)} color={RED} soft size={56} center>the three 1s are missing</Chip>
        </>
      ))}
      {card(1, S(2, 0) + 8, (
        <>
          <TrapHead letter="B" value="−1" start={S(1, 0.05)} />
          <E x={960} y={330} tex={T`-2+1=-1`} start={S(1, 0.3)} size={96} center />
          <Chip x={960} y={560} start={S(1, 0.6)} color={RED} soft size={56} center>only one 1</Chip>
        </>
      ))}
      {card(2, S(3, 0) + 8, (
        <>
          <TrapHead letter="D" value="2" start={S(2, 0.05)} />
          <E x={960} y={300} tex={T`-(r+s+t)=-2\ \Rightarrow\ r+s+t=2`} start={S(2, 0.25)} size={72} center />
          <Chip x={960} y={560} start={S(2, 0.6)} color={RED} soft size={56} center>roots, not fractions</Chip>
        </>
      ))}
      {card(3, S(4, 0) + 8, (
        <>
          <TrapHead letter="E" value="3" start={S(3, 0.05)} />
          <E x={960} y={330} tex={T`1+1+1=3\ \ \textcolor{#c9ced8}{-2}`} start={S(3, 0.3)} size={96} center />
          <Chip x={960} y={560} start={S(3, 0.6)} color={RED} soft size={56} center>the −2 is lost</Chip>
        </>
      ))}
      <Win from={S(4, 0)}>
        <Box x={160} y={110} w={1600} h={740} start={S(4, 0)} color={OK} width={7} />
        {(['s', 't', 'r'] as const).map((v, i) => (
          <div key={v}>
            <div style={{ position: 'absolute', left: 420 + i * 540, top: 190, transform: 'translateX(-50%)' }}>
              <div style={{ ...fadeUp(f, S(4, 0.08 + i * 0.1), 12), background: '#fff', borderRadius: 24, padding: '6px 24px', boxShadow: '0 4px 14px rgba(30,40,80,0.10)', whiteSpace: 'nowrap' }}><Tex tex={T`\dfrac{1}{${rt(v)}}`} size={80} /></div>
            </div>
            <Chip x={420 + i * 540} y={430} start={S(4, 0.3 + i * 0.12)} color={i === 0 ? RED : OK} size={60} center>{i === 0 ? '−' : '+'}</Chip>
          </div>
        ))}
        <E x={960} y={560} tex={T`-\ +\ +\ \Rightarrow\ \text{total }=1`} start={S(4, 0.6)} size={80} center color={OK} />
        <Chip x={960} y={730} start={S(4, 0.75)} color={OK} size={60} center>
          <span style={{ display: 'inline-block', transform: `scale(${pulse})` }}>↑ above 0</span>
        </Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VAR_CUBIC = T`x^3-x^2-2x+1=0`;
const VB = (v: 'r' | 's' | 't') => T`${rt(v)}^2-${rt(v)}-1`;
const VFR = (v: 'r' | 's' | 't') => T`\dfrac{1}{${VB(v)}}`;
const Variant: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Box x={110} y={100} w={1700} h={720} start={0} color={VIO} width={7} />
      <Label x={960} y={130} start={4} size={60} color={VIO} center weight={900}>Your turn</Label>
      <E x={960} y={270} tex={VAR_CUBIC} start={S(0, 0.5)} size={76} center />
      <E x={960} y={480} tex={T`${VFR('r')}+${VFR('s')}+${VFR('t')}=\,?`} start={S(1, 0.2)} size={60} center />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <Label x={110} y={130} start={-30} size={44} w={1150}>Roots of <Tex tex={VAR_CUBIC} size={52} /></Label>
    <div style={{ position: 'absolute', left: 110, top: 285, whiteSpace: 'nowrap' }}>
      <Tex tex={T`${VFR('r')}+${VFR('s')}`} size={60} />
      <div style={{ height: 14 }} />
      <Tex tex={T`+\,${VFR('t')}=\,?`} size={60} color={VIO} />
    </div>
  </Pause>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const rr = rt('r');
  return (
    <>
      <E x={110} y={130} tex={T`${rr}(${rr}^2-${rr}-1)=${rr}^3-${rr}^2-${rr}`} start={S(0, 0.2)} size={52} />
      <E x={110} y={215} tex={T`${rr}^3-${rr}^2-2${rr}+1=0\ \Rightarrow\ ${rr}^3-${rr}^2-${rr}=${rr}-1`} start={S(0, 0.6)} size={52} />
      <E x={110} y={295} tex={T`\dfrac{1}{${rr}^2-${rr}-1}=\dfrac{${rr}}{${rr}-1}=1+\dfrac{1}{${rr}-1}`} start={S(1, 0.25)} size={56} />
      <E x={110} y={440} tex={T`x=0\ \text{gives}\ 1,\ \ x=1\ \text{gives}\ -1:\ \text{neither is a root}`} start={S(1, 0.65)} size={48} color={MUT} />
      <E x={110} y={515} tex={T`y=x-1:\ \ y^3+2y^2-y-1=0`} start={S(2, 0.15)} size={56} />
      <E x={110} y={595} tex={T`(y^3+3y^2+3y+1)-(y^2+2y+1)-(2y+2)+1`} start={S(2, 0.5)} end={S(3, 0)} size={48} color={MUT} />
      <E x={110} y={595} tex={T`\text{pairs}=-1,\ \ -\text{product}=-1\ \Rightarrow\ \text{product}=1`} start={S(3, 0.05)} size={50} />
      <E x={110} y={670} tex={T`\dfrac{-1}{1}=-1`} start={S(3, 0.3)} size={60} />
      <E x={660} y={710} tex={T`3+(-1)=2`} start={S(4, 0.2)} size={60} color={OK} />
      {f >= S(4, 0.7) && <Badge x={1580} y={420} value="2" start={S(4, 0.72)} r={110} />}
      <Chime start={S(4, 1) - 8} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const rr = rt('r');
  return (
    <>
      <Box x={170} y={100} w={1580} h={270} start={S(0, 0.2)} color={GRN} width={7} />
      <E x={960} y={125} tex={T`${FR('r')}\ \to\ 1+\dfrac{1}{${rr}-1}`} start={S(0, 0.25)} size={64} center />
      <Box x={170} y={400} w={1580} h={140} start={S(1, 0.1)} color={VIO} width={7} />
      <E x={960} y={430} tex={T`y=x-1\ \ \to\ \text{new cubic}`} start={S(1, 0.15)} size={60} center />
      <Box x={170} y={570} w={1580} h={250} start={S(1, 0.5)} color={OK} width={7} />
      <E x={960} y={610} tex={T`\dfrac{\text{pairs}}{\text{product}}`} start={S(1, 0.55)} size={56} center />
      <SignOff start={S(2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-simplify': Sol1Simplify,
  'sol1-split': Sol1Split,
  'sol1-shift': Sol1Shift,
  'sol1-finish': Sol1Finish,
  'sol2-bottom': Sol2Bottom,
  'sol2-finish': Sol2Finish,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): one fraction in green, two unknown tiles, and an above/below 0 arrow pair. No cubic, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Above or', <span key="u"><span style={{ color: RED }}>below</span> 0?</span>]}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
        <div style={{ whiteSpace: 'nowrap', background: '#fff', borderRadius: 28, padding: '16px 34px', border: `6px solid ${GRN}` }}>
          <Tex tex={FR('r')} size={104} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <Tex tex="+" size={80} />
          <div style={{ background: VIO, color: '#fff', borderRadius: 24, padding: '2px 44px', fontSize: 96, fontWeight: 900 }}>?</div>
          <Tex tex="+" size={80} />
          <div style={{ background: AMB, color: '#fff', borderRadius: 24, padding: '2px 44px', fontSize: 96, fontWeight: 900 }}>?</div>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <div style={{ fontSize: 110, fontWeight: 900, color: OK, lineHeight: 1 }}>↑</div>
        <div style={{ width: 130, borderTop: `10px solid ${C.ink}`, textAlign: 'center', fontSize: 80, fontWeight: 900, paddingTop: 2 }}>0</div>
        <div style={{ fontSize: 110, fontWeight: 900, color: RED, lineHeight: 1 }}>↓</div>
      </div>
    </div>
  </ThumbFrame>
);
