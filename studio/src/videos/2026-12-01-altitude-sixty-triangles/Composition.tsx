import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-altitude-sixty-triangles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // even / +c
const VIO = C.violet; // odd / -c
const OK = C.green;
const RED = C.red;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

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
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end = INF, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: fade(f, start, end) }}>
      <Tex tex={tex} size={size} color={color} />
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

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number; color?: string }> = ({ x, y, value, start, r = 120, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};


const MUT = C.muted;
const gl = (f: number, w: [number, number]) => ease(f, w[0], 8) * (1 - ease(f, w[1] - 8, 8));

// ---------- figure A: right triangle standing on its hypotenuse (true 75-100-125 shape, 4 px per unit) ----------
const PA: [number, number] = [300, 700];
const PB: [number, number] = [800, 700];
const PC: [number, number] = [480, 460];
const PD: [number, number] = [480, 700];
const pts = (...p: [number, number][]) => p.map((q) => q.join(',')).join(' ');

type FigAProps = {
  tx: number; ty: number; s: number; from?: number; end?: number;
  nums?: [string, string, string]; numsAt?: number; // replace a, b, c by numbers
  altAt?: number; altLabel?: string; altLabel2?: string; altLabel2At?: number;
  hyp?: [number, number]; legs?: [number, number]; side?: [number, number];
  shadeA?: number; shadeB?: number; pq?: number; cLabel?: number; // pq: start of p, q braces; cLabel: start of the whole-c brace
  hideAB?: boolean; opacity?: number;
};
const FigA: React.FC<FigAProps> = ({ tx, ty, s, from = -99, end = INF, nums, numsAt = INF, altAt = INF, altLabel = 'h', altLabel2, altLabel2At = INF, hyp = [INF, INF], legs = [INF, INF], side = [INF, INF], shadeA = INF, shadeB = INF, pq = INF, cLabel = INF, opacity = 1 }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= end) return null;
  const o = ease(f, from, 10) * (1 - ease(f, end - 8, 8)) * opacity;
  const fs = 52 / s;
  const n = nums && f >= numsAt ? nums : ['a', 'b', 'c'];
  const ap = ease(f, altAt, 16);
  const lab2 = altLabel2 && f >= altLabel2At;
  const txt = (x: number, y: number, t: string, color = C.ink, anchor: 'middle' | 'end' | 'start' = 'middle', size = fs) => (
    <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} fontFamily="inherit" fontStyle={/^[a-z]$/.test(t) ? 'italic' : 'normal'}>{t}</text>
  );
  const pqO = ease(f, pq, 12);
  const cO = ease(f, cLabel, 12);
  return (
    <Ov>
      <g opacity={o} transform={`translate(${tx},${ty}) scale(${s})`}>
        <polygon points={pts(PA, PB, PC)} fill="rgba(12,194,129,0.12)" />
        {f >= shadeA && <polygon points={pts(PA, PC, PD)} fill={GRN} opacity={0.3 * ease(f, shadeA, 12)} />}
        {f >= shadeB && <polygon points={pts(PC, PD, PB)} fill={VIO} opacity={0.3 * ease(f, shadeB, 12)} />}
        <polygon points={pts(PA, PB, PC)} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        {/* highlights */}
        {legs[0] < INF && <g opacity={gl(f, legs)}><line x1={PA[0]} y1={PA[1]} x2={PC[0]} y2={PC[1]} stroke={GRN} strokeWidth={14} strokeLinecap="round" /><line x1={PC[0]} y1={PC[1]} x2={PB[0]} y2={PB[1]} stroke={GRN} strokeWidth={14} strokeLinecap="round" /></g>}
        {hyp[0] < INF && <line x1={PA[0]} y1={PA[1]} x2={PB[0]} y2={PB[1]} stroke={GRN} strokeWidth={16} strokeLinecap="round" opacity={gl(f, hyp) * (0.7 + 0.3 * Math.sin(f / 4))} />}
        {side[0] < INF && <g opacity={gl(f, side)}><line x1={PA[0]} y1={PA[1]} x2={PB[0]} y2={PB[1]} stroke={VIO} strokeWidth={14} strokeLinecap="round" /><line x1={PC[0]} y1={PC[1]} x2={PD[0]} y2={PD[1]} stroke={VIO} strokeWidth={12} strokeLinecap="round" /></g>}
        {/* right angle at C */}
        <polyline points="466.8,477.6 484.4,490.8 497.6,473.2" fill="none" stroke={C.ink} strokeWidth={4} />
        {/* altitude */}
        {ap > 0 && <line x1={PC[0]} y1={PC[1]} x2={PC[0]} y2={PC[1] + 240 * ap} stroke={VIO} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" />}
        {ap > 0.95 && <polyline points={pts([PD[0] - 22, PD[1]], [PD[0] - 22, PD[1] - 22], [PD[0], PD[1] - 22])} fill="none" stroke={VIO} strokeWidth={4} />}
        {ap > 0.3 && txt(PD[0] + 24, 600, lab2 ? altLabel2! : altLabel, VIO, 'start', fs * 1.05)}
        {/* side labels */}
        {txt(350, 548, n[0], GRN)}
        {txt(676, 536, n[1], GRN)}
        {pqO < 0.05 && txt(550, 770, n[2], GRN)}
        {pqO >= 0.05 && (
          <g opacity={pqO}>
            <path d="M300,712 L300,728 L480,728 L480,712" fill="none" stroke={GRN} strokeWidth={5} />
            <path d="M480,712 L480,728 L800,728 L800,712" fill="none" stroke={VIO} strokeWidth={5} />
            {txt(390, 790, 'p', GRN)}
            {txt(640, 790, 'q', VIO)}
          </g>
        )}
        {cO > 0.05 && (
          <g opacity={cO}>
            <path d="M300,812 L300,828 L800,828 L800,812" fill="none" stroke={C.ink} strokeWidth={5} />
            {txt(550, 890, 'c', C.ink)}
          </g>
        )}
      </g>
    </Ov>
  );
};

// ---------- figure B: the two hook triangles (true relative size, 20 px per unit) ----------
const FigB: React.FC<{ tx: number; ty: number; from?: number; end?: number; pulseL?: [number, number]; pulseR?: [number, number]; resL?: number; resR?: number; leftLabel?: string; rightLabel?: string }> = ({
  tx, ty, from = -99, end = INF, pulseL = [INF, INF], pulseR = [INF, INF], resL = INF, resR = INF, rightLabel = '12',
}) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= end) return null;
  const o = ease(f, from, 10) * (1 - ease(f, end - 8, 8));
  const pul = (w: [number, number]) => 1 + 0.35 * Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - w[0]) / Math.max(1, w[1] - w[0]))))) ;
  const t = (x: number, y: number, str: string, color: string, size = 52) => (
    <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">{str}</text>
  );
  return (
    <Ov>
      <g opacity={o} transform={`translate(${tx},${ty})`}>
        <polygon points="160,640 360,640 232,544" fill={f >= resL ? 'rgba(239,67,67,0.14)' : 'rgba(12,194,129,0.12)'} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        <polygon points="560,640 1060,640 740,400" fill={f >= resR ? 'rgba(33,196,93,0.2)' : 'rgba(12,194,129,0.12)'} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        <line x1={232} y1={544} x2={232} y2={640} stroke={VIO} strokeWidth={5} strokeDasharray="12 8" />
        <line x1={740} y1={400} x2={740} y2={640} stroke={VIO} strokeWidth={5} strokeDasharray="12 8" />
        {t(160, 566, '6', C.ink)}{t(328, 548, '8', C.ink)}{t(260, 692, '10', C.ink)}
        {t(610, 486, '15', C.ink)}{t(932, 476, '20', C.ink)}{t(810, 696, '25', C.ink)}
        <g transform={`translate(266,596) scale(${pul(pulseL)})`}>{t(0, 0, f >= resL ? '✗' : '?', f >= resL ? RED : VIO, 58)}</g>
        <g transform={`translate(790,520) scale(${pul(pulseR)})`}>{t(0, 0, f >= resR ? rightLabel : '?', f >= resR ? OK : VIO, f >= resR ? 70 : 62)}</g>
        <polyline points="218,640 218,626 232,626" fill="none" stroke={VIO} strokeWidth={3} opacity={0} />
      </g>
    </Ov>
  );
};

// ---------- shared bits ----------
const Mk: React.FC<{ x: number; y: number; start: number; end?: number; ok?: boolean; size?: number }> = ({ x, y, start, end = INF, ok = false, size = 60 }) => (
  <Label x={x} y={y} start={start} end={end} size={size} color={ok ? OK : RED} weight={900}>{ok ? '✓' : '✗'}</Label>
);

const CH_VALS = ['1', '2', '3', '4', '6'];
const ChoiceRow: React.FC<{ x: number; y: number; show: (i: number) => number; lit?: number; red?: number; ok?: number }> = ({ x, y, show, lit = -1, red = -1, ok = -1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CH_VALS.map((c, i) => {
        const on = i === lit, bad = i === red, good = i === ok;
        return (
          <div key={i} style={{ ...fadeUp(f, show(i), 10), background: bad ? RED : good ? OK : on ? GRN : C.card, color: bad || good || on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 22px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: bad || good || on ? '#fff' : MUT, fontSize: 38, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; t: number; mk?: [number, number]; showChoices?: boolean; chT?: (i: number) => number; lit?: number }> = ({ x, y, w, t, mk = [INF, INF], showChoices = true, chT = () => -99, lit = -1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: 440, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, t, 12) }} />
      <div style={{ position: 'absolute', left: x + 40, top: y + 28, width: w - 80, fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, t + 4, 12) }}>
        How many <Mark on={mk[1]}>non-congruent</Mark> right triangles with positive integer side lengths have an altitude of length <Mark on={mk[0]}>60</Mark> to the hypotenuse?
      </div>
      {showChoices && <ChoiceRow x={x + 40} y={y + 330} show={chT} lit={lit} />}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Label x={960} y={150} center start={4} size={60} color={C.ink} weight={900}>A whole-number height?</Label>
      <FigB tx={330} ty={60} pulseL={[S(0, 0.1), S(0, 0.4)]} pulseR={[S(0, 0.42), S(0, 0.9)]} />
      <div style={{ position: 'absolute', left: 960, top: 250, transform: `translateX(-50%) scale(${f >= S(1, 0) ? pop(f, S(1, 0)) : 0})`, background: VIO, color: '#fff', borderRadius: 999, padding: '10px 54px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.15)' }}>Guess first!</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const chT = (i: number) => S(3, [0.3, 0.43, 0.55, 0.67, 0.82][i]);
  const f = useCurrentFrame();
  const lit = [0, 1, 2, 3, 4].filter((i) => f >= chT(i) && f < (i < 4 ? chT(i + 1) : INF))[0] ?? -1;
  return (
    <>
      <QCard x={880} y={130} w={1000} t={0} mk={[S(2, 0.4), S(2, 0.0)]} chT={chT} lit={lit} />
      <FigA tx={-150} ty={-230} s={1} from={0} />
    </>
  );
};

// ---------- asked ----------
const MiniTri: React.FC<{ x: number; flip?: boolean; start: number }> = ({ x, flip, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  const base = 540, w = 150, h = 112;
  const pts2 = flip ? `${x},${base} ${x + w},${base} ${x},${base - h}` : `${x},${base} ${x + w},${base} ${x + w},${base - h}`;
  return (
    <Ov>
      <g opacity={o}>
        <polygon points={pts2} fill="rgba(12,194,129,0.12)" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        <text x={x + w / 2} y={base + 56} fontSize={50} fontWeight={900} fontStyle="italic" fill={GRN} textAnchor="middle" fontFamily="inherit">a</text>
        <text x={flip ? x - 30 : x + w + 30} y={base - h / 2 + 16} fontSize={50} fontWeight={900} fontStyle="italic" fill={GRN} textAnchor="middle" fontFamily="inherit">b</text>
      </g>
    </Ov>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <FigA tx={40} ty={-410} s={1.5} from={0} hyp={[S(0, 0.15), S(1, 0)]} altAt={S(1, 0.3)} />
      <Chip x={780} y={150} center start={S(0, 0.2)} end={S(1, 0)} color={GRN} size={50}>hypotenuse = the long side</Chip>
      <Chip x={780} y={150} center start={S(1, 0.4)} end={S(2, 0)} color={VIO} size={54}>altitude h = 60</Chip>
      <Chip x={780} y={150} center start={S(2, 0.1)} color={C.ink} size={50}>a, b, c are whole numbers</Chip>
      <Label x={1600} y={640} center start={S(2, 0.5)} size={46} color={C.ink}>same triangle</Label>
      <MiniTri x={1330} start={S(2, 0.3)} />
      <Label x={1595} y={440} center start={S(2, 0.35)} size={80} color={C.ink} weight={900}>=</Label>
      <MiniTri x={1700} flip start={S(2, 0.45)} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1100} t={-99} chT={() => -99} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

// ---------- solution 1: area two ways ----------
const Sol1Area: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const X = 720;
  return (
    <>
      <Win from={0} to={S(4, 0) + 6}>
        <FigA tx={-190} ty={-120} s={1} from={0} legs={[S(1, 0.1), S(2, 0)]} side={[S(2, 0.1), S(3, 0)]} altAt={S(2, 0.05)} />
        <Label x={X} y={120} start={S(0, 0.2)} size={64} color={C.ink} weight={900}>Area two ways</Label>
        <Eq x={X} y={200} tex={T`\text{Area}=\dfrac12\cdot a\cdot b`} start={S(1, 0.35)} size={64} />
        <Eq x={X} y={365} tex={T`\text{Area}=\dfrac12\cdot c\cdot h`} start={S(2, 0.4)} size={64} />
        <Box x={X - 30} y={535} w={520} h={250} start={S(3, 0.2)} color={OK} />
        <Eq x={X} y={565} tex={T`h=\dfrac{a\,b}{c}`} start={S(3, 0.3)} size={76} />
      </Win>
      <Win from={S(4, 0) - 4}>
        <FigB tx={0} ty={0} from={S(4, 0)} resL={S(4, 0.6)} resR={S(5, 0.7)} />
        <Eq x={1120} y={130} tex={T`h=\dfrac{a\,b}{c}`} start={S(4, 0)} size={60} />
        <Eq x={1120} y={320} tex={T`h=\dfrac{6\cdot 8}{10}=\dfrac{48}{10}`} start={S(4, 0.45)} size={56} />
        <Chip x={1120} y={470} start={S(4, 0.75)} color={RED} size={46}>✗ not whole</Chip>
        <Eq x={1120} y={550} tex={T`h=\dfrac{15\cdot 20}{25}=\dfrac{300}{25}=12`} start={S(5, 0.3)} size={56} />
        <Chip x={1120} y={700} start={S(5, 0.7)} color={OK} size={46}>✓ whole!</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: scale up a basic triangle ----------
const Sol1Scale: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const X = 700;
  return (
    <>
      <Win from={0} to={S(3, 0) + 6}>
        <Eq x={160} y={130} tex={T`6,8,10=2\times(3,4,5)`} start={S(0, 0.12)} size={58} />
        <Eq x={160} y={225} tex={T`15,20,25=5\times(3,4,5)`} start={S(0, 0.3)} size={58} />
        <Eq x={160} y={315} tex={T`h=\dfrac{k\cdot 12}{5}`} start={S(0, 0.6)} size={62} />
        <Chip x={640} y={350} start={S(1, 0.3)} color={VIO} size={44} soft>5 = the long side</Chip>
        <Eq x={160} y={490} tex={T`12\text{ and }5\text{ share no factor}\Rightarrow k=5,10,15,\ldots`} start={S(1, 0.1)} size={54} />
        <Eq x={160} y={610} tex={T`k=5\Rightarrow h=12`} start={S(2, 0.1)} size={58} />
        <Eq x={160} y={710} tex={T`k=25\Rightarrow h=60`} start={S(2, 0.5)} size={58} />
      </Win>
      <Win from={S(3, 0) - 4}>
        <FigA tx={-250} ty={-150} s={1} from={S(3, 0)} nums={['75', '100', '125']} numsAt={S(3, 0.15)} altAt={S(3, 0)} altLabel="60" />
        <Eq x={X} y={140} tex={T`25\times(3,4,5)=(75,100,125)`} start={S(3, 0.25)} size={56} />
        <Chip x={1680} y={140} start={S(3, 0.7)} color={OK} size={46}>#1</Chip>
        <Eq x={X} y={250} tex={T`(5,12,13):\ h=\dfrac{k\cdot 60}{13}`} start={S(4, 0.2)} size={56} />
        <Eq x={X} y={400} tex={T`k=13\Rightarrow h=60\Rightarrow(65,156,169)`} start={S(5, 0.3)} size={52} />
        <Chip x={1700} y={400} start={S(5, 0.75)} color={OK} size={46}>#2</Chip>
        <Eq x={X} y={500} tex={T`(8,15,17):\ h=\dfrac{k\cdot 120}{17}`} start={S(6, 0.1)} size={56} />
        <Eq x={X} y={650} tex={T`k=17,34,\ldots\Rightarrow h=120,240,\ldots`} start={S(6, 0.55)} size={52} />
        <Chip x={X} y={750} start={S(6, 0.85)} color={RED} size={44}>✗ too tall</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: the rule ----------
const Sol1Rule: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={100} y={140} tex={T`\text{triangle}=k\times(x,y,z)`} start={S(0, 0.35)} size={56} />
      <Chip x={560} y={235} start={S(0, 0.7)} color={VIO} size={42} soft>(x, y, z) is basic</Chip>
      <Label x={100} y={330} start={S(1, 0.2)} size={48} color={C.ink}>x, y, z share no common factor</Label>
      <Label x={100} y={420} start={S(2, 0.2)} size={48} color={C.ink}>z shares no factor with x, or with y</Label>
      <Eq x={100} y={510} tex={T`z^2-x^2=y^2`} start={S(3, 0.15)} size={62} />
      <Label x={100} y={610} start={S(3, 0.45)} size={44} color={C.ink} w={800}>a factor of z and x divides y² too</Label>
      <Chip x={100} y={740} start={S(3, 0.75)} color={RED} size={42}>✗ then all three share it</Chip>
      <Eq x={1000} y={140} tex={T`h=\dfrac{k\,x\,y}{z}`} start={S(4, 0.15)} size={68} />
      <Label x={1000} y={320} start={S(4, 0.5)} size={44} color={VIO}>only k can cancel the z</Label>
      <Eq x={1000} y={400} tex={T`k=z\cdot j`} start={S(4, 0.65)} size={62} />
      <Eq x={1000} y={520} tex={T`h=j\cdot x\cdot y=60`} start={S(5, 0.15)} size={62} />
      <Box x={1000} y={640} w={800} h={110} start={S(5, 0.6)} color={OK} />
      <Eq x={1030} y={655} tex={T`x\cdot y\ \text{divides}\ 60`} start={S(5, 0.65)} size={58} color={OK} />
    </>
  );
};

// ---------- solution 1: the list ----------
const Sol1List: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const rows: [string, string, string, boolean][] = [
    [T`(3,4,5)`, T`x\cdot y=12`, T`12\mid 60`, true],
    [T`(5,12,13)`, T`x\cdot y=60`, T`60\mid 60`, true],
    [T`(7,24,25)`, T`x\cdot y=168`, T`168>60`, false],
  ];
  return (
    <>
      <Eq x={160} y={130} tex={T`x^2<x\,y\le 60`} start={S(0, 0.35)} size={64} />
      <Eq x={160} y={250} tex={T`x\le 7`} start={S(1, 0.3)} size={64} />
      <Label x={560} y={262} start={S(1, 0.5)} size={48} color={MUT}>7² = 49 is under 60, 8² = 64 is over</Label>
      <Label x={160} y={750} start={S(2, 0.75)} end={S(4, 0)} size={48} color={MUT}>x = 1, 2: none · x = 4: (3, 4, 5) again · x = 6: (6, 8, 10) not basic</Label>
      {rows.map(([a, b, c, ok], i) => (
        <div key={i}>
          <Eq x={160} y={400 + i * 110} tex={a} start={S(2, 0.2 + i * 0.22)} size={58} />
          <Eq x={700} y={400 + i * 110} tex={b} start={S(3, 0.1 + i * 0.25)} size={58} />
          <Eq x={1240} y={400 + i * 110} tex={c} start={S(3, 0.2 + i * 0.25)} size={58} color={ok ? OK : RED} />
          <Mk x={1560} y={398 + i * 110} start={S(3, 0.25 + i * 0.25)} ok={ok} />
        </div>
      ))}
      <Chip x={160} y={745} start={S(4, 0.2)} color={OK} size={44}>(75, 100, 125)</Chip>
      <Chip x={620} y={745} start={S(4, 0.3)} color={OK} size={44}>(65, 156, 169)</Chip>
      <Badge x={1750} y={560} value="2" start={S(4, 0.95)} r={100} />
      <Chip x={1750} y={680} center start={S(4, 0.95)} color={OK} size={42} soft>Choice B</Chip>
      <Chime start={S(4, 0.95)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const X = 720;
  return (
    <>
      <FigA tx={-200} ty={-200} s={1} from={0} altAt={-99} altLabel="60" pq={S(0, 0.35)} shadeA={S(1, 0.35)} shadeB={S(1, 0.6)} cLabel={S(4, 0.1)} />
      <Label x={X} y={130} start={S(1, 0.35)} size={48} color={C.ink}>both small triangles match the big one</Label>
      <Eq x={X} y={200} tex={T`\dfrac{p}{60}=\dfrac{60}{q}\Rightarrow p\,q=3600`} start={S(2, 0.5)} size={60} />
      <Eq x={X} y={370} tex={T`\dfrac{p}{a}=\dfrac{a}{c}\Rightarrow a^2=p\,c`} start={S(3, 0.4)} size={60} />
      <Eq x={X} y={520} tex={T`b^2=q\,c`} start={S(3, 0.8)} size={52} color={MUT} />
      <Eq x={X} y={630} tex={T`p+q=c,\ \ p\,q=3600\ \ \text{(both whole)}`} start={S(4, 0.3)} size={54} />
      <Eq x={X} y={730} tex={T`p=a^2/c\ \text{is a fraction}\ \Rightarrow\ p,q\ \text{whole}`} start={S(5, 0.4)} size={54} />
    </>
  );
};

const PAIRS: [number, number][] = [[1, 3600], [2, 1800], [3, 1200], [4, 900], [5, 720], [6, 600], [8, 450], [9, 400], [10, 360], [12, 300], [15, 240], [16, 225], [18, 200], [20, 180], [24, 150], [25, 144], [30, 120], [36, 100], [40, 90], [45, 80], [48, 75], [50, 72]];
const Sol2List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const greyAt = S(5, 0.1);
  return (
    <>
      {PAIRS.map(([p, q], i) => {
        const col = Math.floor(i / 11), row = i % 11;
        const st = S(0, 0.12 + (i / 22) * 0.7);
        const hot = p === 36 ? [S(2, 0), S(3, 0)] : p === 45 ? [S(3, 0), S(5, 0)] : p === 25 ? [S(4, 0), S(5, 0)] : null;
        const hotOn = hot && f >= hot[0] && f < hot[1];
        const keep = p === 45 || p === 25;
        const grey = f >= greyAt && !keep;
        const color = hotOn ? (p === 36 ? RED : OK) : p === 36 && f >= S(3, 0) ? RED : (p === 45 ? f >= S(3, 0) : f >= S(4, 0)) && keep ? OK : grey ? '#c3c8d4' : C.ink;
        return (
          <div key={i} style={{ position: 'absolute', left: 90 + col * 400, top: 118 + row * 58, ...fadeUp(f, st, 8), whiteSpace: 'nowrap', background: hotOn ? (p === 36 ? 'rgba(239,67,67,0.12)' : 'rgba(33,196,93,0.16)') : 'transparent', borderRadius: 14, padding: '0 14px' }}>
            <Tex tex={`(${p},${q})`} size={48} color={color} />
            {grey && <span style={{ marginLeft: 10, fontSize: 36, color: '#c3c8d4', fontWeight: 900 }}>✗</span>}
          </div>
        );
      })}
      <Label x={940} y={140} start={S(1, 0.3)} size={48} color={C.ink} w={940}>c = p + q: are p·c and q·c perfect squares?</Label>
      <Label x={940} y={330} start={S(2, 0.35)} size={50} color={RED} w={940}>(36, 100): 36 × 136 is not a square ✗</Label>
      <Label x={940} y={440} start={S(3, 0.2)} size={50} color={OK} w={940}>(45, 80): c = 125, legs 75 and 100 ✓</Label>
      <Label x={940} y={550} start={S(4, 0.2)} size={50} color={OK} w={940}>(25, 144): c = 169, legs 65 and 156 ✓</Label>
      <Chip x={940} y={620} start={S(5, 0.4)} color={OK} size={52}>2 triangles</Chip>
      <Box x={940} y={710} w={940} h={90} start={S(6, 0.35)} color={VIO}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>Pick it when a rule feels shaky</div>
      </Box>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to?: number; title: string; children: React.ReactNode }> = ({ from, to = INF, title, children }) => (
  <Win from={from} to={to}>
    <Box x={250} y={330} w={1420} h={420} start={from} color={RED}>
      <div style={{ position: 'absolute', left: 40, top: 20, fontSize: 56, fontWeight: 900, color: RED }}>{title}</div>
    </Box>
    {children}
  </Win>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const win: [number, number][] = [[S(0, 0), S(1, 0)], [S(1, 0), S(3, 0)], [S(3, 0), S(4, 0)], [S(4, 0), INF]];
  const which = [0, 1, 2, 3].find((k) => f >= win[k][0] && f < win[k][1]);
  const red = which === undefined ? -1 : [0, 2, 3, 4][which];
  const six = [T`1\times60`, T`2\times30`, T`3\times20`, T`4\times15`, T`5\times12`, T`6\times10`];
  return (
    <>
      <ChoiceRow x={410} y={140} show={() => -99} red={red} />
      <TrapCard from={S(0, 0)} to={S(1, 0)} title="A · 1">
        <Eq x={960} y={470} center tex={T`25\times(3,4,5)=(75,100,125)`} start={S(0, 0.3)} size={64} />
        <Label x={960} y={620} center start={S(0, 0.6)} size={48} color={RED}>(65, 156, 169) is missed</Label>
      </TrapCard>
      <TrapCard from={S(1, 0)} to={S(3, 0)} title="C · 3">
        <Eq x={960} y={450} center tex={T`8\tfrac12\times(8,15,17)`} start={S(1, 0.3)} end={S(2, 0.15)} size={68} />
        <Eq x={960} y={450} center tex={T`(68,\ \boxed{127\tfrac12},\ \boxed{144\tfrac12})`} start={S(2, 0.25)} size={68} color={RED} />
        <Label x={960} y={620} center start={S(2, 0.5)} size={48} color={RED}>two sides are halves: not whole ✗</Label>
      </TrapCard>
      <TrapCard from={S(3, 0)} to={S(4, 0)} title="D · 4">
        <Eq x={960} y={450} center tex={T`2\times 2=4`} start={S(3, 0.25)} size={72} />
        <Label x={960} y={600} center start={S(3, 0.5)} size={48} color={RED}>(75, 100) and (100, 75) counted twice</Label>
      </TrapCard>
      <TrapCard from={S(4, 0)} title="E · 6">
        {six.map((t, i) => {
          const st = S(4, 0.25 + i * 0.08);
          const mid = i === 4;
          const judged = f >= S(5, 0.15);
          const bad = judged && !mid;
          const neutral = mid && f >= S(5, 0.3);
          return (
            <div key={i} style={{ position: 'absolute', left: 300 + (i % 3) * 420, top: 440 + Math.floor(i / 3) * 84, display: 'flex', alignItems: 'center', gap: 12, background: bad ? 'rgba(239,67,67,0.10)' : '#fff', border: `4px solid ${bad ? RED : neutral ? VIO : C.line}`, borderRadius: 20, padding: '0 22px', opacity: ease(f, st, 8) }}>
              <Tex tex={t} size={56} color={bad ? RED : neutral ? VIO : C.ink} />
              {bad && <span style={{ color: RED, fontSize: 52, fontWeight: 900 }}>✗</span>}
            </div>
          );
        })}
        <Label x={300} y={640} start={S(5, 0.2)} size={48} color={RED}>✗ no whole hypotenuse</Label>
        <Label x={960} y={640} start={S(5, 0.6)} size={48} color={VIO}>5 × 12: h = 60/13, not 60</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VariantCard: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 880, top: 130, width: 1000, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '28px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, start, 12) }}>
        Right triangles, whole-number sides, altitude <span style={{ color: VIO, fontWeight: 900 }}>120</span> to the hypotenuse: how many?
      </div>
      <FigA tx={-150} ty={-230} s={1} from={start} altAt={start + 4} altLabel="120" />
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => <VariantCard start={at(scene, 0, 0.1)} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={-99} />
    <Countdown scene={scene} seconds={5} x={1400} y={690} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const rows: [string, string, string, number, boolean][] = [
    [T`(3,4,5)`, T`12\mid 120`, '', 1, true],
    [T`(5,12,13)`, T`60\mid 120`, '', 1, true],
    [T`(8,15,17)`, T`120\mid 120`, '', 1, true],
    [T`(7,24,25)`, T`168>120`, '', 2, false],
    [T`(9,40,41)`, T`360>120`, '', 2, false],
  ];
  const t = [S(1, 0.05), S(1, 0.5), S(2, 0.05), S(3, 0.05), S(3, 0.5)];
  return (
    <>
      <Eq x={160} y={130} tex={T`x\cdot y\ \text{divides}\ 120`} start={S(0, 0.2)} size={58} />
      <Eq x={1000} y={130} tex={T`x^2<120\Rightarrow x\le 10`} start={S(0, 0.55)} size={58} />
      {rows.map(([a, b, , , ok], i) => (
        <div key={i}>
          <Eq x={160} y={290 + i * 100} tex={a} start={t[i]} size={58} />
          <Eq x={700} y={290 + i * 100} tex={b} start={t[i] + 6} size={58} color={ok ? OK : RED} />
          <Mk x={1140} y={288 + i * 100} start={t[i] + 10} ok={ok} />
        </div>
      ))}
      <Badge x={1560} y={470} value="3" start={S(4, 0.8)} r={130} />
      <Chime start={S(4, 0.8)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <FigA tx={-130} ty={-230} s={1} from={0} altAt={-99} />
      <Box x={860} y={130} w={520} h={300} start={S(0, 0.2)} color={OK} />
      <Eq x={900} y={160} tex={T`h=\dfrac{a\,b}{c}`} start={S(0, 0.3)} size={88} />
      <Eq x={900} y={470} tex={T`k\times(x,y,z):\quad x\cdot y\ \text{divides}\ h`} start={S(1, 0.3)} size={60} />
      <SignOff start={S(2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-area': Sol1Area,
  'sol1-scale': Sol1Scale,
  'sol1-rule': Sol1Rule,
  'sol1-list': Sol1List,
  sol2: Sol2,
  'sol2-list': Sol2List,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): figure A (true 3-4-5 shape), purple dashed altitude "60", "?" on the sides. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Just', <span key="u" style={{ color: RED }}>3-4-5?</span>]}>
    <svg width={680} height={560} viewBox="262 410 580 480" style={{ display: 'block' }}>
      <polygon points={pts(PA, PB, PC)} fill="rgba(12,194,129,0.16)" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
      <polyline points="466.8,477.6 484.4,490.8 497.6,473.2" fill="none" stroke={C.ink} strokeWidth={6} />
      <line x1={480} y1={460} x2={480} y2={700} stroke={VIO} strokeWidth={9} strokeDasharray="20 14" strokeLinecap="round" />
      <polyline points="458,700 458,678 480,678" fill="none" stroke={VIO} strokeWidth={6} />
      <text x={506} y={668} fontSize={84} fontWeight={900} fill={VIO} textAnchor="start" fontFamily="inherit">60</text>
      <text x={344} y={548} fontSize={90} fontWeight={900} fill={VIO} textAnchor="middle" fontFamily="inherit">?</text>
      <text x={690} y={534} fontSize={90} fontWeight={900} fill={VIO} textAnchor="middle" fontFamily="inherit">?</text>
      <text x={550} y={792} fontSize={90} fontWeight={900} fill={VIO} textAnchor="middle" fontFamily="inherit">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
void NUNITO;
