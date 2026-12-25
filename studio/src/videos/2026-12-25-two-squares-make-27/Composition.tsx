import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Answer, Choices } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-two-squares-make-27';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet;
const GRN = C.primary;
const RED = C.red;
const AMB = C.amber;
const GREY = '#d5d9e3';

void clamp;

// ---------- small building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one row, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number }> = ({ x, y, parts, size = 56, center = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 36, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800 }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; strike?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, center = false, soft = false, strike = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = ease(f, strike, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * (1 - 0.35 * s), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
      {s > 0 && <div style={{ position: 'absolute', left: -8, top: '50%', width: `${s * 112}%`, height: 8, borderRadius: 4, background: RED === color ? '#222' : RED, transform: 'rotate(-8deg)' }} />}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), fontSize: size, fontWeight: weight, color }}>
      {children}
    </div>
  );
};

const Mk: React.FC<{ x: number; y: number; start: number; end?: number; ok: boolean }> = ({ x, y, start, end, ok }) => (
  <Label x={x} y={y} start={start} end={end} center={false} size={56} weight={900} color={ok ? C.green : RED}>
    {ok ? '✓' : '✗'}
  </Label>
);

const Sfx: React.FC<{ start: number; src: string; volume?: number }> = ({ start, src, volume = 0.3 }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={src} volume={volume} />
  </Sequence>
);

const TEAL = C.primary;
const BLU = C.blue;
const AMBF = '#fde3b0';
const hl = (s: string) => T`\colorbox{${AMBF}}{$${s}$}`;
const CH = hl(T`\dfrac{x^2}{x+3}`);

// ---------- question card ----------
const QEQ = T`x^2+\dfrac{9x^2}{(x+3)^2}=27`;
const QEQ2 = T`x^2+\dfrac{x^2}{(x+1)^2}=15`;
const QCard: React.FC<{ x?: number; y: number; w: number; v?: 1 | 2; size?: number; underline?: number }> = ({ x = 60, y, w, v = 1, size = 52, underline = INF }) => {
  const f = useCurrentFrame();
  const u = ease(f, underline, 18);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, -10, 1), textAlign: 'center' }}>
      <div>What is the <span style={{ backgroundImage: `linear-gradient(${VIO},${VIO})`, backgroundSize: `${u * 100}% 6px`, backgroundPosition: 'left bottom', backgroundRepeat: 'no-repeat', paddingBottom: 4 }}>sum of all real solutions</span> of</div>
      <div style={{ marginTop: 6 }}><Tex tex={v === 1 ? QEQ : QEQ2} size={size + 12} />?</div>
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; hi?: number }> = ({ x, y, start = -20, hi = INF }) => {
  const f = useCurrentFrame();
  const items = ['-9', '-6', '-3', '0', '3'];
  const on = f >= hi;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: ease(f, start, 10) }}>
      {items.map((c, i) => {
        const win = on && i === 4;
        return (
          <div key={i} style={{ background: win ? C.green : C.card, color: win ? '#fff' : C.ink, borderRadius: 18, padding: '12px 30px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: win ? `scale(${1 + 0.12 * pop(f, hi)})` : undefined }}>
            <span style={{ color: win ? '#fff' : C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c.replace('-', '\u2212')}
          </div>
        );
      })}
    </div>
  );
};

// ---------- rugs ----------
const Rug: React.FC<{ x: number; y: number; w: number; h: number; c: string }> = ({ x, y, w, h, c }) => (
  <g>
    {Array.from({ length: Math.round(h / 22) }, (_, i) => (
      <React.Fragment key={i}>
        <line x1={x - 14} x2={x} y1={y + 10 + i * 22} y2={y + 10 + i * 22} stroke={c} strokeWidth={4} />
        <line x1={x + w} x2={x + w + 14} y1={y + 10 + i * 22} y2={y + 10 + i * 22} stroke={c} strokeWidth={4} />
      </React.Fragment>
    ))}
    <rect x={x} y={y} width={w} height={h} fill={c + '30'} stroke={c} strokeWidth={6} />
    <rect x={x + w * 0.1} y={y + h * 0.1} width={w * 0.8} height={h * 0.8} fill="none" stroke={c} strokeWidth={4} opacity={0.6} />
    <rect x={x + w * 0.22} y={y + h * 0.22} width={w * 0.56} height={h * 0.56} fill={c + '25'} stroke={c} strokeWidth={3} opacity={0.6} />
  </g>
);
const Rugs: React.FC<{ s?: number; ox?: number; oy?: number }> = ({ s = 1, ox = 0, oy = 0 }) => (
  <Stage>
    <g transform={`translate(${ox} ${oy}) scale(${s})`}>
      <line x1={100} x2={840} y1={742} y2={742} stroke="#b8bfd0" strokeWidth={6} />
      <Rug x={160} y={300} w={440} h={440} c={TEAL} />
      <Rug x={600} y={560} w={180} h={180} c={VIO} />
    </g>
  </Stage>
);

const Intro: SceneComponent = ({ scene }) => (
  <>
    <Rugs />
    <Chip x={960} y={150} center start={at(scene, 0, 0.45)} color={C.muted} soft size={56}>total 27 square feet</Chip>
    <Label x={380} y={190} start={at(scene, 1, 0.3)} size={80} color={TEAL} weight={900}>x</Label>
    <Chip x={620} y={330} start={at(scene, 1, 0.65)} color={VIO} soft size={40}><Tex tex={T`\dfrac{3x}{x+3}`} size={60} color={VIO} /></Chip>
    <Label x={470} y={790} start={at(scene, 0, 0.5)} size={40} color={C.muted} weight={700}>not to scale</Label>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = (a: number) => 1 + 0.06 * Math.sin(Math.min(1, Math.max(0, (f - a) / 24)) * Math.PI);
  return (
    <>
      <div style={{ transform: `scale(${pulse(at(scene, 0, 0.3))})`, transformOrigin: '50% 20%' }}>
        <QCard x={60} y={125} w={1800} size={56} underline={at(scene, 1, 0.45)} />
      </div>
      <ChoiceRow x={470} y={475} start={at(scene, 1, 0.75)} />
      <div style={{ opacity: 0.7 }}><Rugs s={0.55} ox={500} oy={432} /></div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const lx = 960, ly = 400;
  return (
    <>
      <Label x={960} y={110} start={at(scene, 0, 0.25)} size={56} color={C.ink}>solution = any x that makes it true</Label>
      <Stage>
        <g opacity={ease(f, at(scene, 0, 0.5), 14)}>
          <line x1={140} x2={1780} y1={ly} y2={ly} stroke="#9aa3b8" strokeWidth={6} strokeLinecap="round" />
          <line x1={lx} x2={lx} y1={ly - 20} y2={ly + 20} stroke="#9aa3b8" strokeWidth={6} />
          {[-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6].map((k) => (
            <circle key={k} cx={lx + k * 130} cy={ly} r={9} fill={k < 0 ? VIO : TEAL} opacity={ease(f, at(scene, 0, 0.55) + Math.abs(k) * 2, 10) * 0.8} />
          ))}
        </g>
      </Stage>
      <Label x={lx} y={ly + 40} start={at(scene, 0, 0.5)} size={52} color={C.muted}>0</Label>
      <Label x={lx - 450} y={ly - 130} start={at(scene, 0, 0.6)} size={56} color={VIO} weight={900}>negative OK</Label>
      <Label x={lx + 450} y={ly - 130} start={at(scene, 0, 0.7)} size={56} color={TEAL} weight={900}>positive OK</Label>
      <Chip x={960} y={640} center start={L1 + 12} color={GRN} size={60}>every real x → add</Chip>
    </>
  );
};

const Pause: React.FC<{ scene: Scene; v?: 1 | 2; choices?: boolean }> = ({ scene, v = 1, choices = true }) => (
  <>
    <QCard x={60} y={choices ? 120 : 200} w={1240} v={v} size={48} />
    {choices && <ChoiceRow x={60} y={470} />}
    <Countdown scene={scene} seconds={5} x={1600} y={470} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Dock: React.FC<{ tex: string; start: number; color?: string; y?: number; x?: number; end?: number; size?: number }> = ({ tex, start, color = VIO, y = 100, x = 1250, end, size = 52 }) => (
  <Eq x={x} y={y} start={start} end={end} tex={tex} size={size} color={color} />
);
const BDOCK = T`b=\dfrac{3x}{x+3}`;

const Name: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const bo = ease(f, L(1, 0.35), 12);
  return (
    <>
      <Eq x={120} y={150} start={L(0, 0.2)} tex={T`9x^2=(3x)^2`} size={64} />
      <EqSplit x={120} y={290} size={60} parts={[[T`\dfrac{9x^2}{(x+3)^2}=\Bigl(`, L(0, 0.55)], [<span key="b" style={{ display: 'inline-block', border: `${6 * bo}px solid ${VIO}`, borderRadius: 14, padding: '2px 12px' }}><Tex tex={T`\dfrac{3x}{x+3}`} size={60} /></span>, L(0, 0.75)], [T`\Bigr)^2`, L(0, 0.75)]]} />
      <Dock tex={BDOCK} start={L(1, 0.55)} />
      <Eq x={120} y={520} start={L(2, 0.35)} tex={T`{\color{#0cc281}x}^2+{\color{#7b61ff}b}^2=27`} size={96} />
    </>
  );
};

type FigP = { slide?: number; areas?: number; sides?: number; c1?: number; c2?: number; left?: number; leftLab?: number; pulseL?: [number, number]; pulseS?: [number, number]; ps?: number };
const FigA: React.FC<FigP & { s?: number; ox?: number; oy?: number; tag?: boolean }> = ({ slide = -30, areas = INF, sides = INF, c1 = INF, c2 = INF, left = INF, leftLab = INF, pulseL = [INF, INF], pulseS = [INF, INF], s = 1, ox = 0, oy = 0, tag = true }) => {
  const f = useCurrentFrame();
  const sl = (1 - ease(f, slide, 22)) * 220;
  const pl = f >= pulseL[0] && f < pulseL[1] ? 0.5 + 0.5 * Math.sin(((f - pulseL[0]) / 14) * Math.PI) : 0;
  const ps = f >= pulseS[0] && f < pulseS[1] ? 0.5 + 0.5 * Math.sin(((f - pulseS[0]) / 14) * Math.PI) : 0;
  const cut1 = ease(f, c1, 14), cut2 = ease(f, c2, 14), lf = ease(f, left, 10);
  const oa = ease(f, areas, 10) * (1 - ease(f, c1, 8));
  const tx = (v: number, y: number, str: string, size: number, col: string, op = 1) => (
    <text x={v} y={y} textAnchor="middle" fontSize={size} fontWeight={900} fill={col} opacity={op} style={{ fontFamily: 'inherit' }}>{str}</text>
  );
  return (
    <Stage>
      <g transform={`translate(${ox} ${oy}) scale(${s})`}>
        <line x1={100} x2={880} y1={742} y2={742} stroke="#b8bfd0" strokeWidth={6} />
        <rect x={160} y={300} width={440} height={440} fill={TEAL + '30'} stroke={TEAL} strokeWidth={6} />
        <g transform={`translate(${sl} 0)`}>
          <rect x={600} y={560} width={180} height={180} fill={VIO + '30'} stroke={VIO} strokeWidth={6} />
          {tx(690, 670, 'b²', 56, VIO, oa)}
          <g opacity={ease(f, sides, 10)}>{tx(815, 665, 'b', 60, VIO)}</g>
        </g>
        {tx(380, 540, 'x²', 80, TEAL, oa)}
        <g opacity={ease(f, sides, 10)}>{tx(112, 535, 'x', 60, TEAL)}</g>
        {/* strips */}
        <rect x={160} y={300} width={180} height={440} fill={BLU} opacity={0.28 * cut1 + 0.3 * ps * cut1} />
        <rect x={340} y={560} width={440} height={180} fill={BLU} opacity={(0.28 + 0.3 * ps) * cut2} />
        <rect x={340} y={300} width={260} height={260} fill={TEAL} opacity={(0.18 + 0.4 * pl) * lf} />
        <line x1={600} x2={600} y1={560} y2={740} stroke={TEAL} strokeWidth={6} opacity={1 - cut2} />
        <line x1={340} x2={340} y1={300} y2={300 + 440 * cut1} stroke={C.ink} strokeWidth={6} strokeDasharray="14 10" />
        <line x1={340} x2={340 + 440 * cut2} y1={560} y2={560} stroke={C.ink} strokeWidth={6} strokeDasharray="14 10" />
        <rect x={340} y={300} width={260} height={260} fill="none" stroke={C.green} strokeWidth={8} opacity={lf} />
        {tx(250, 262, 'b', 60, VIO, cut1)}
        {tx(250, 540, 'xb', 56, BLU, cut1 * (1 - lf * 0))}
        {tx(560, 664, 'xb', 56, BLU, cut2)}
        {tx(470, 450, '(x−b)²', 56, C.green, lf * ease(f, leftLab, 8))}
        {tx(470, 262, 'x − b', 56, C.green, lf)}
        <g opacity={ease(f, c2, 10)}>{tx(560, 790, 'x', 60, TEAL)}</g>
        {tag && tx(250, 840, 'not to scale', 38, C.muted, ease(f, slide + 20, 10))}
      </g>
    </Stage>
  );
};

const Cut: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <FigA slide={L(0, 0.15)} areas={L(0, 0.55)} sides={L(0, 0.7)} c1={L(1, 0.1)} c2={L(1, 0.55)} left={L(2, 0.05)} leftLab={L(3, 0.1)} pulseL={[L(3, 0.35), L(3, 0.55)]} pulseS={[L(3, 0.62), L(3, 0.95)]} />
      <Eq x={880} y={150} start={L(3, 0.12)} tex={T`x^2+b^2=(x-b)^2+2xb`} size={64} />
      <Eq x={880} y={350} start={L(4, 0.1)} tex={T`(x-b)^2+2xb=x^2-2xb+b^2+2xb`} size={50} />
      <Eq x={880} y={470} start={L(4, 0.4)} tex={T`=x^2\cancel{-2xb}+b^2\cancel{+2xb}`} size={56} />
      <Eq x={880} y={590} start={L(4, 0.7)} tex={T`=x^2+b^2`} size={64} />
      <Chip x={880} y={700} start={L(4, 0.8)} color={C.green} size={44} soft>true for all numbers</Chip>
    </>
  );
};

const Same: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Dock tex={BDOCK} start={-10} />
      <Eq x={120} y={140} start={L(0, 0.15)} tex={T`x-b=\dfrac{x(x+3)}{x+3}-\dfrac{3x}{x+3}`} size={52} />
      <Eq x={120} y={320} start={L(1, 0.1)} end={L(1, 0.5)} tex={T`=\dfrac{x^2+3x-3x}{x+3}`} size={52} />
      <Eq x={120} y={320} start={L(1, 0.5)} tex={T`=\dfrac{x^2+\cancel{3x}-\cancel{3x}}{x+3}`} size={52} />
      <Eq x={900} y={320} start={L(1, 0.75)} end={L(3, 0.3)} tex={T`=\dfrac{x^2}{x+3}`} size={52} />
      <Eq x={900} y={320} start={L(3, 0.3)} tex={T`=${CH}`} size={52} />
      <Eq x={120} y={520} start={L(2, 0.1)} tex={T`2xb=2x\cdot\dfrac{3x}{x+3}=\dfrac{6x^2}{x+3}`} size={52} />
      <Eq x={960} y={520} start={L(3, 0.1)} end={L(3, 0.3)} tex={T`=6\cdot\dfrac{x^2}{x+3}`} size={52} />
      <Eq x={960} y={520} start={L(3, 0.3)} tex={T`=6\cdot${CH}`} size={52} />
      <Dock tex={T`t=${CH}`} start={L(3, 0.8)} color={C.ink} y={300} x={1300} />
    </>
  );
};

const AMBT = T`{\color{#f59f0a}t}`;
const Tcase: React.FC<{ x: number; y: number; start: number; end?: number; label: string; active?: boolean; color?: string }> = ({ x, y, start, end, label, active, color = C.muted }) => (
  <Chip x={x} y={y} start={start} end={end} color={active ? VIO : color} soft={!active} size={52}>{label}</Chip>
);
const TT: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={120} y={140} start={L(0, 0.1)} end={L(0, 0.55)} tex={T`(x-b)^2+2xb=27`} size={72} />
      <Eq x={120} y={140} start={L(0, 0.55)} tex={T`${AMBT}^2+6${AMBT}=27`} size={80} />
      <Eq x={120} y={310} start={L(1, 0.08)} tex={T`t^2+6t-27=0`} size={64} />
      <Eq x={120} y={450} start={L(1, 0.4)} tex={T`9\times(-3)=-27`} size={52} color={C.muted} />
      <Eq x={760} y={450} start={L(1, 0.55)} tex={T`9+(-3)=6`} size={52} color={C.muted} />
      <Eq x={120} y={570} start={L(1, 0.8)} tex={T`(t+9)(t-3)=0`} size={72} />
      <Tcase x={240} y={740} start={L(2, 0.5)} label="t = 3" />
      <Tcase x={640} y={740} start={L(2, 0.75)} label={'t = \u22129'} />
    </>
  );
};

const Back: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const nx = (v: number) => 800 + 160 * v;
  const ly = 750;
  const o = ease(f, L(2, 0.25), 12);
  return (
    <>
      <Tcase x={700} y={40} start={-10} label="t = 3" active />
      <Eq x={120} y={130} start={L(0, 0.15)} tex={T`\dfrac{x^2}{x+3}=3`} size={56} />
      <Eq x={120} y={320} start={L(0, 0.55)} tex={T`x^2=3(x+3)=3x+9`} size={56} />
      <Eq x={1000} y={130} start={L(1, 0.1)} tex={T`x^2-3x=9`} size={52} />
      <Eq x={1000} y={230} start={L(1, 0.35)} tex={T`x^2-3x+2.25=9+2.25`} size={52} />
      <Eq x={1000} y={330} start={L(1, 0.65)} tex={T`(x-1.5)^2=11.25`} size={56} />
      <Eq x={120} y={480} start={L(2, 0.5)} tex={T`x=1.5\pm\sqrt{11.25}`} size={56} />
      <Stage>
        <g opacity={o}>
          <line x1={300} x2={1700} y1={ly} y2={ly} stroke="#9aa3b8" strokeWidth={5} strokeLinecap="round" />
          <line x1={nx(1.5)} x2={nx(1.5)} y1={ly - 16} y2={ly + 16} stroke={C.ink} strokeWidth={5} />
          <circle cx={nx(-1.85)} cy={ly} r={14} fill={TEAL} opacity={ease(f, L(2, 0.7), 8)} />
          <circle cx={nx(4.85)} cy={ly} r={14} fill={TEAL} opacity={ease(f, L(2, 0.7), 8)} />
          <line x1={nx(1.5)} x2={nx(-1.85) + 18} y1={ly - 40} y2={ly - 40} stroke={VIO} strokeWidth={7} opacity={ease(f, L(2, 0.8), 10)} />
          <line x1={nx(1.5)} x2={nx(4.85) - 18} y1={ly - 40} y2={ly - 40} stroke={VIO} strokeWidth={7} opacity={ease(f, L(2, 0.8), 10)} />
        </g>
      </Stage>
      <Label x={nx(1.5)} y={ly + 28} start={L(2, 0.4)} size={48} color={C.muted}>1.5</Label>
      <Chip x={1220} y={440} start={L(2, 0.85)} color={C.green} soft size={50}>real ✓</Chip>
      <Eq x={1000} y={540} start={L(3, 0.3)} tex={T`2\times1.5=3`} size={64} />
      <Chip x={1400} y={545} start={L(3, 0.65)} color={VIO} size={44}>sum of this pair: 3</Chip>
    </>
  );
};

const Check: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = L(3, 0.86);
  return (
    <>
      <Tcase x={700} y={40} start={-10} end={L(3, 0.1)} label={'t = \u22129'} active />
      <Eq x={120} y={130} start={L(0, 0.2)} tex={T`x^2=-9(x+3)`} size={56} />
      <Eq x={120} y={270} start={L(0, 0.6)} tex={T`x^2+9x+27=0`} size={56} />
      <Eq x={1000} y={130} start={L(1, 0.1)} tex={T`x^2+9x+20.25=-27+20.25`} size={52} />
      <Eq x={1000} y={260} start={L(1, 0.5)} tex={T`(x+4.5)^2=-6.75`} size={60} />
      <Eq x={1000} y={390} start={L(2, 0.1)} tex={T`\text{square}\ge0`} size={52} color={RED} />
      <Chip x={1000} y={550} start={L(2, 0.6)} color={RED} size={52}>not real ✗</Chip>
      <Win from={L(3, 0.1)}>
        <Chip x={600} y={620} center start={L(3, 0.8)} color={C.green} size={80}>sum = 3 ✓</Chip>
      </Win>
      <ChoiceRow x={470} y={750} hi={end} />
      <Sfx start={end} src={CHIME} />
    </>
  );
};

// ---------- solution 2 ----------
const QTOP = (boxed: boolean) => (boxed ? T`x^2+\dfrac{9x^2}{\left(\fcolorbox{#3c83f6}{#d9e8ff}{$x+3$}\right)^2}=27` : QEQ);
const Shift: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={1100} y={70} center start={-10} end={L(0, 0.3)} tex={QTOP(false)} size={60} />
      <Eq x={1100} y={70} center start={L(0, 0.3)} tex={QTOP(true)} size={60} />
      <Win to={L(2)}>
        <Eq x={120} y={300} start={L(0, 0.55)} tex={T`y=x+3`} size={64} color={BLU} />
        <Eq x={700} y={300} start={L(1, 0.08)} tex={T`x=y-3`} size={64} color={BLU} />
        <Eq x={120} y={400} start={L(1, 0.4)} tex={T`x^2\left(1+\dfrac{9}{(x+3)^2}\right)=27`} size={56} />
        <Eq x={120} y={590} start={L(1, 0.72)} tex={T`(y-3)^2\left(1+\dfrac{9}{y^2}\right)=27`} size={56} />
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Eq x={120} y={300} start={-10} tex={T`(y-3)^2\left(1+\dfrac{9}{y^2}\right)=27`} size={56} />
        <Eq x={120} y={470} start={L(2, 0.1)} tex={T`(y-3)^2\cdot\dfrac{y^2+9}{y^2}=27`} size={56} />
        <Eq x={120} y={650} start={L(2, 0.5)} tex={T`\dfrac{(y-3)^2}{y}\cdot\dfrac{y^2+9}{y}=27`} size={56} />
      </Win>
      <Win from={L(3)}>
        <Eq x={120} y={300} start={-10} tex={T`\dfrac{(y-3)^2}{y}\cdot\dfrac{y^2+9}{y}=27`} size={56} />
        <Eq x={120} y={470} start={L(3, 0.1)} tex={T`(y-3)^2=y^2-6y+9`} size={52} color={C.muted} />
        <Eq x={120} y={590} start={L(3, 0.4)} end={L(3, 0.78)} tex={T`\left(y-6+\dfrac{9}{y}\right)\left(y+\dfrac{9}{y}\right)=27`} size={60} />
        <Eq x={120} y={590} start={L(3, 0.78)} tex={T`\left(${hl('y')}-6+${hl(T`\dfrac9y`)}\right)\left(${hl('y')}+${hl(T`\dfrac9y`)}\right)=27`} size={60} />
      </Win>
    </>
  );
};

const U: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={120} y={130} start={L(0, 0.25)} tex={T`u=${hl(T`y+\dfrac9y`)}`} size={64} />
      <Eq x={120} y={365} start={L(0, 0.65)} tex={T`(u-6)\times u=27`} size={72} />
      <Eq x={120} y={500} start={L(1, 0.1)} tex={T`3\times9=27`} size={52} />
      <Eq x={120} y={610} start={L(1, 0.2)} tex={T`9-6=3`} size={52} color={C.muted} />
      <Eq x={560} y={500} start={L(1, 0.3)} tex={T`u=9`} size={60} color={GRN} />
      <Eq x={1000} y={500} start={L(1, 0.55)} tex={T`(-9)\times(-3)=27`} size={52} />
      <Eq x={1000} y={610} start={L(1, 0.65)} tex={T`-3-6=-9`} size={52} color={C.muted} />
      <Eq x={1560} y={500} start={L(1, 0.78)} tex={T`u=-3`} size={60} color={GRN} />
      <Eq x={120} y={735} start={L(1, 0.9)} tex={T`u^2-6u-27=(u-9)(u+3)`} size={52} />
      <Label x={1100} y={745} center={false} start={L(1, 0.92)} size={44} color={C.muted}>so there are no others</Label>
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = L(2, 0.92);
  return (
    <>
      <Win to={L(4)}>
        <Eq x={120} y={120} start={L(0, 0.15)} tex={T`y+\dfrac9y=9`} size={56} />
        <Eq x={120} y={300} start={L(0, 0.6)} tex={T`y^2-9y+9=0`} size={56} />
        <Eq x={120} y={430} start={L(1, 0.1)} tex={T`y^2-9y+20.25=11.25`} size={52} />
        <Eq x={120} y={540} start={L(1, 0.4)} tex={T`(y-4.5)^2=11.25`} size={56} />
        <Eq x={120} y={660} start={L(1, 0.7)} tex={T`2\times4.5=9`} size={56} />
        <Chip x={560} y={665} start={L(1, 0.85)} color={C.green} soft size={46}>real ✓</Chip>
        <Eq x={1000} y={130} start={L(2, 0.1)} tex={T`x=y-3`} size={56} />
        <Eq x={1000} y={250} start={L(2, 0.5)} tex={T`9-3-3=3`} size={64} />
        <Chip x={1480} y={255} start={L(2, 0.85)} color={C.green} size={50}>✓</Chip>
        <Eq x={1000} y={410} start={L(3, 0.2)} tex={T`y^2+3y+9=0`} size={52} />
        <Eq x={1000} y={520} start={L(3, 0.5)} tex={T`(y+1.5)^2=-6.75`} size={52} />
        <Chip x={1000} y={640} start={L(3, 0.75)} color={RED} size={46}>not real ✗</Chip>
      </Win>
      <Sfx start={end} src={CHIME} volume={0.18} />
      <Win from={L(4)}>
        <div style={{ position: 'absolute', inset: 0, background: C.bg }} />
        <Chip x={960} y={200} center start={L(4, 0.15)} color={BLU} size={64}>messy bottom → rename it</Chip>
        <Chip x={960} y={420} center start={L(4, 0.55)} color={TEAL} size={64}>two squares → cut them up</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Tag: React.FC<{ start: number; end?: number; tag: string }> = ({ start, end, tag }) => (
  <Chip x={440} y={40} start={start} end={end} color={RED} size={52}>{tag}</Chip>
);
const Card: React.FC<{ x: number; y: number; start: number; label: string; stamp?: string; end?: number }> = ({ x, y, start, label, stamp, end }) => {
  const f = useCurrentFrame();
  if (f < start || (end !== undefined && f >= end)) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 520, height: 150, background: '#fff', borderRadius: 24, boxShadow: '0 6px 24px rgba(30,40,80,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: ease(f, start, 8) }}>
      {label}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const mk = (i: number, x = 1700) => <Label x={x} y={110} start={L(i, 0.9)} end={L(i + 1)} size={96} weight={900} color={RED}>✗</Label>;
  return (
    <>
      <Win to={L(1)}>
        <Tag start={4} tag={'Choice B: \u22126'} />
        <Eq x={120} y={230} start={L(0, 0.3)} tex={T`3+(-9)=-6`} size={80} />
        <Card x={120} y={440} start={L(0, 0.45)} label="pair 1: sum 3" />
        <Card x={720} y={440} start={L(0, 0.6)} label={'pair 2: sum \u22129'} />
        <Chip x={1280} y={485} start={L(0, 0.75)} color={RED} size={48}>not real</Chip>
        {mk(0)}
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Tag start={L(1)} tag={'Choice A: \u22129'} />
        <Eq x={120} y={230} start={L(1, 0.2)} tex={T`x^2+9x+27=0`} size={72} />
        <Chip x={120} y={430} start={L(1, 0.5)} color={VIO} size={52}>{'sum \u22129'}</Chip>
        <Chip x={560} y={430} start={L(1, 0.7)} color={RED} size={52}>not real</Chip>
        {mk(1)}
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Tag start={L(2)} tag={'Choice C: \u22123'} />
        <Eq x={120} y={230} start={L(2, 0.15)} tex={T`-3`} size={96} color={RED} />
        <div style={{ position: 'absolute', left: 420, top: 238, display: 'flex', alignItems: 'center', gap: 4, opacity: ease(f, L(2, 0.3), 10) }}>
          <Tex tex={T`x^2`} size={80} />
          <span style={{ display: 'inline-block', border: `7px solid ${RED}`, borderRadius: 999, padding: '0 18px', opacity: ease(f, L(2, 0.5), 10) }}><Tex tex={T`-`} size={80} color={RED} /></span>
          <Tex tex={T`3x-9=0`} size={80} />
        </div>
        <Eq x={120} y={470} start={L(2, 0.7)} tex={T`\text{sum}=+3`} size={72} color={GRN} />
        {mk(2)}
      </Win>
      <Win from={L(3)}>
        <Tag start={L(3)} tag="Choice D: 0" />
        <Stage>
          <line x1={300} x2={1620} y1={400} y2={400} stroke="#9aa3b8" strokeWidth={6} strokeLinecap="round" />
          <line x1={960} x2={960} y1={380} y2={420} stroke={C.ink} strokeWidth={6} />
          <circle cx={680} cy={400} r={16} fill={VIO} opacity={ease(f, L(3, 0.2), 8)} />
          <circle cx={1240} cy={400} r={16} fill={TEAL} opacity={ease(f, L(3, 0.2), 8)} />
        </Stage>
        <Label x={680} y={270} start={L(3, 0.25)} size={60} color={VIO} weight={900}><Tex tex={T`-x`} size={64} color={VIO} /></Label>
        <Label x={1240} y={270} start={L(3, 0.25)} size={60} color={TEAL} weight={900}><Tex tex="x" size={64} color={TEAL} /></Label>
        <Label x={960} y={430} start={L(3, 0.3)} size={48} color={C.muted}>0</Label>
        <Eq x={960} y={550} center start={L(3, 0.55)} end={L(4, 0.1)} tex={T`x+(-x)=0`} size={72} />
        {mk(3)}
        <Win from={L(4)}>
          <Stage>
            <rect x={960} y={560} width={360} height={46} rx={10} fill={TEAL} opacity={0.8} />
            <rect x={960} y={650} width={180} height={46} rx={10} fill={VIO} opacity={0.8} />
          </Stage>
          <Eq x={1350} y={535} start={L(4, 0.3)} tex={T`x+3`} size={64} color={TEAL} />
          <Eq x={1190} y={625} start={L(4, 0.45)} tex={T`-x+3`} size={64} color={VIO} />
          <Chip x={420} y={590} start={L(4, 0.6)} color={RED} size={52}>different sizes</Chip>
          <Label x={1700} y={110} start={L(4, 0.9)} size={96} weight={900} color={RED}>✗</Label>
        </Win>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard x={160} y={200} w={1600} v={2} size={56} />
    <Chip x={960} y={560} center start={at(scene, 1, 0.55)} color={VIO} size={60}>t = ? and t = ?</Chip>
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = L(6, 1);
  const shown = L(6, 0.85);
  return (
    <>
      <Win to={L(3)}>
        <Eq x={120} y={150} start={L(0, 0.1)} tex={T`b=\dfrac{x}{x+1}`} size={56} />
        <Eq x={120} y={290} start={L(0, 0.45)} tex={T`x-b=\dfrac{x^2+x-x}{x+1}=\dfrac{x^2}{x+1}=t`} size={52} />
        <Eq x={120} y={450} start={L(1, 0.1)} tex={T`2xb=\dfrac{2x^2}{x+1}=2t`} size={52} />
        <Eq x={1000} y={455} start={L(1, 0.55)} tex={T`t^2+2t=15`} size={60} />
        <Eq x={120} y={630} start={L(2, 0.1)} tex={T`(t-3)(t+5)=0`} size={64} />
        <Tcase x={820} y={635} start={L(2, 0.55)} label="t = 3" />
        <Tcase x={1120} y={635} start={L(2, 0.75)} label={'t = \u22125'} />
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Tcase x={700} y={40} start={L(3)} label="t = 3" active />
        <Eq x={120} y={120} start={L(3, 0.05)} tex={T`\dfrac{x^2}{x+1}=3`} size={52} />
        <Eq x={120} y={280} start={L(3, 0.2)} tex={T`x^2=3(x+1)=3x+3`} size={52} />
        <Eq x={120} y={390} start={L(3, 0.3)} tex={T`x^2-3x+2.25=3+2.25`} size={52} />
        <Eq x={120} y={500} start={L(3, 0.4)} tex={T`(x-1.5)^2=5.25`} size={56} />
        <Chip x={120} y={620} start={L(3, 0.7)} color={C.green} soft size={50}>real ✓, sum 3</Chip>
      </Win>
      <Win from={L(4)}>
        <Chip x={1050} y={150} start={L(4)} color={C.green} soft size={44}>t = 3: real ✓, sum 3</Chip>
        <Tcase x={700} y={40} start={L(4)} label={'t = \u22125'} active />
        <Eq x={120} y={140} start={L(4, 0.05)} tex={T`x^2=-5(x+1)=-5x-5`} size={48} />
        <Eq x={120} y={240} start={L(4, 0.2)} tex={T`x^2+5x+6.25=-5+6.25`} size={48} />
        <Eq x={120} y={340} start={L(4, 0.4)} tex={T`(x+2.5)^2=1.25`} size={52} />
        <Chip x={720} y={345} start={L(4, 0.8)} color={C.green} soft size={46}>real ✓</Chip>
        <Eq x={120} y={470} start={L(5, 0.2)} tex={T`2\times(-2.5)=-5`} size={52} />
        <Chip x={720} y={475} start={L(5, 0.6)} color={VIO} size={46}>{'sum \u22125'}</Chip>
        <EqSplit x={120} y={600} size={84} parts={[[T`3+(-5)=`, L(6, 0.35)], [T`-2`, shown], [<span key="ok" style={{ color: C.green, fontWeight: 900 }}>✓</span>, shown]]} />
      </Win>
      <Sfx start={end} src={CHIME} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const L1 = L(1), L2 = L(2);
  return (
    <>
      <Win to={L1}>
        <FigA slide={-30} areas={INF} sides={INF} c1={-10} c2={-10} left={-10} leftLab={INF} tag={false} s={0.8} ox={0} oy={60} />
        <Eq x={880} y={250} start={L(0, 0.4)} tex={T`x^2+b^2=(x-b)^2+2xb`} size={64} />
      </Win>
      <Win from={L1} to={L2 + 30}>
        <Eq x={960} y={120} center start={L(1, 0.1)} tex={T`t^2+6t=27`} size={80} />
        <Eq x={500} y={340} center start={L(1, 0.25)} tex={T`${CH}`} size={72} />
        <Eq x={1250} y={350} center start={L(1, 0.35)} tex={T`6\cdot${CH}`} size={64} />
        <Chip x={640} y={640} center start={L(1, 0.6)} color={C.green} soft size={52}>t = 3: real ✓</Chip>
        <Chip x={1280} y={640} center start={L(1, 0.75)} color={RED} soft size={52}>{'t = \u22129: not real ✗'}</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: ({ scene }) => <Pause scene={scene} />,
  's1-name': Name,
  's1-cut': Cut,
  's1-same': Same,
  's1-t': TT,
  's1-back': Back,
  's1-check': Check,
  's2-shift': Shift,
  's2-u': U,
  's2-solve': Solve,
  traps: Traps,
  variant: Variant,
  try2: ({ scene }) => <Pause scene={scene} v={2} choices={false} />,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the bare equation only. No choices, no answer, no b, t or y, no cut-up squares.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Ugly', <span key="g" style={{ color: RED }}>Fraction?</span>]}>
    <div style={{ background: '#fff', borderRadius: 36, padding: '60px 30px', boxShadow: '0 10px 40px rgba(30,40,80,0.14)', display: 'flex', justifyContent: 'center', width: 660, boxSizing: 'border-box' }}>
      <div style={{ whiteSpace: 'nowrap' }}><Tex tex={T`x^2+{\Large\dfrac{9x^2}{(x+3)^2}}=27`} size={46} /></div>
    </div>
  </ThumbFrame>
);

export type { Scene };
