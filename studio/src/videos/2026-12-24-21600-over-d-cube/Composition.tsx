import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-21600-over-d-cube';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const BLU = C.blue;

/** Scene-relative frame a fraction `t` of the way through line i (no word alignment: the lines are short). */
const q = (s: Scene, i: number, t = 0) => at(s, i, t);

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
void gc;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;
// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Mk: React.FC<{ x: number; y: number; start: number; end?: number; ok?: boolean; size?: number }> = ({ x, y, start, end = INF, ok = true, size = 60 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color: ok ? OK : RED, transform: `scale(${Math.min(1.15, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7) }}>{ok ? '✓' : '✗'}</div>;
};
// ---------- exponent dial ----------
const TR = 32;
const Dial: React.FC<{ cx: number; cy: number; prime: number; max: number; start: number; R?: number; ok?: Record<number, number>; bad?: Record<number, number>; red?: Record<number, number>; glowAt?: number; fade?: number; end?: number }> = ({
  cx, cy, prime, max, start, R = 120, ok = {}, bad = {}, red = {}, glowAt = INF, fade = 1, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const S = 2 * (R + TR + 10);
  const p = Math.min(1, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: cx - S / 2, top: cy - S / 2, width: S, height: S, transform: `scale(${p})`, opacity: ease(f, start, 8) * fade * (1 - ease(f, end - 7, 7)) }}>
      <svg width={S} height={S} style={{ position: 'absolute', left: 0, top: 0 }}>
        <circle cx={S / 2} cy={S / 2} r={R} fill="#fff" stroke="#d6dbe8" strokeWidth={14} />
      </svg>
      <div style={{ position: 'absolute', left: S / 2 - 52, top: S / 2 - 52, width: 104, height: 104, borderRadius: '50%', background: VT, border: `5px solid ${VIO}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 68, fontWeight: 900, color: VIO }}>{prime}</div>
      {Array.from({ length: max + 1 }, (_, i) => {
        const th = ((225 - (i * 270) / max) * Math.PI) / 180;
        const x = S / 2 + R * Math.cos(th);
        const y = S / 2 - R * Math.sin(th);
        const isOk = ok[i] !== undefined && f >= ok[i];
        const isBad = bad[i] !== undefined && f >= bad[i];
        const isRed = red[i] !== undefined && f >= red[i];
        const glow = !isOk && !isBad && i === max && f >= glowAt;
        const g = glow ? 0.5 + 0.5 * Math.sin((f - glowAt) / 5) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x - TR, top: y - TR, width: 2 * TR, height: 2 * TR, boxSizing: 'border-box', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900,
            background: isOk ? OK : isBad ? NEU : '#fff', color: isOk ? '#fff' : isRed ? RED : isBad ? MET : C.ink,
            border: `5px solid ${isOk ? OK : isRed ? RED : glow ? AMB : isBad ? '#cfd4e2' : '#b9c3da'}`, boxShadow: glow ? `0 0 ${10 + 14 * g}px ${AMB}` : 'none',
            transform: `scale(${isOk ? 1 + 0.18 * Math.sin(Math.PI * Math.min(1, (f - ok[i]) / 14)) : 1})` }}>
            {i}
          </div>
        );
      })}
    </div>
  );
};
// ---------- question card and the choice chips ----------
// ---------- cube art ----------
/** An isometric cube, centred at cx, top vertex at ty, edge s, cut into n x n x n unit blocks. */
const IsoCube: React.FC<{ cx: number; ty: number; s: number; n?: number; color?: string; dashed?: boolean; label?: string; start?: number }> = ({ cx, ty, s, n = 1, color = GRN, dashed = false, label, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const a = s * 0.866;
  const P = (x: number, y: number) => `${cx + x},${ty + y}`;
  const face = (ox: number, oy: number, ux: number, uy: number, vx: number, vy: number, shade: number, key: string) => (
    <g key={key}>
      <polygon points={[P(ox, oy), P(ox + ux, oy + uy), P(ox + ux + vx, oy + uy + vy), P(ox + vx, oy + vy)].join(' ')} fill={dashed ? 'rgba(123,97,255,0.10)' : color} fillOpacity={dashed ? 1 : shade} stroke="none" />
      {Array.from({ length: n - 1 }, (_, k) => {
        const t = (k + 1) / n;
        return (
          <g key={k} stroke={dashed ? VIO : '#fff'} strokeWidth={dashed ? 3 : 2.5} opacity={0.7}>
            <line x1={cx + ox + ux * t} y1={ty + oy + uy * t} x2={cx + ox + ux * t + vx} y2={ty + oy + uy * t + vy} />
            <line x1={cx + ox + vx * t} y1={ty + oy + vy * t} x2={cx + ox + vx * t + ux} y2={ty + oy + vy * t + uy} />
          </g>
        );
      })}
    </g>
  );
  const k = Math.min(1, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none', opacity: ease(f, start, 6) }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, transform: `scale(${k})`, transformOrigin: `${cx}px ${ty + s}px` }}>
        {face(-a, s / 2, a, s / 2, a, -s / 2, 1, 'top')}
        {face(-a, s / 2, a, s / 2, 0, s, 0.78, 'l')}
        {face(0, s, a, -s / 2, 0, s, 0.58, 'r')}
        <polygon points={[P(0, 0), P(a, s / 2), P(a, 1.5 * s), P(0, 2 * s), P(-a, 1.5 * s), P(-a, s / 2)].join(' ')} fill="none" stroke={dashed ? VIO : '#fff'} strokeWidth={dashed ? 8 : 5} strokeDasharray={dashed ? '18 12' : undefined} strokeLinejoin="round" />
        <polyline points={[P(-a, s / 2), P(0, s), P(a, s / 2)].join(' ')} fill="none" stroke={dashed ? VIO : '#fff'} strokeWidth={dashed ? 6 : 5} />
        {!(dashed && label) && <line x1={cx} y1={ty + s} x2={cx} y2={ty + 2 * s} stroke={dashed ? VIO : '#fff'} strokeWidth={dashed ? 6 : 5} />}
      </svg>
      {label && <div style={{ position: 'absolute', left: cx - 100, top: ty + s * 0.9, width: 200, textAlign: 'center', fontSize: s * 0.9, fontWeight: 900, color: dashed ? VIO : '#fff' }}>{label}</div>}
    </div>
  );
};

const PC: Record<number, string> = { 2: VIO, 3: BLU, 5: AMB };
const Tile: React.FC<{ x: number; y: number; v: number; start: number; size?: number; ring?: boolean }> = ({ x, y, v, start, size = 84, ring = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: 18, boxSizing: 'border-box', background: PC[v], border: ring ? `6px solid ${C.ink}` : 'none', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.62, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: ease(f, start, 6) }}>{v}</div>
  );
};

// ---------- question card and the choice chips ----------
const CHOICES = ['2', '3', '4', '6', '8'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; N?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, N = 21600, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      How many {mk(m1, <>{N === 21600 ? 'positive divisors ' : 'divisors '}<Tex tex="d" size={sz} /> of <Tex tex={String(N)} size={sz} /></>)} make {mk(m2, <Tex tex={T`\dfrac{${N}}{d}`} size={sz} />)} {mk(m3, 'a perfect cube')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  return (
    <>
      <Eq x={560} y={330} center start={2} tex={T`21600 \div \square =`} size={120} />
      <IsoCube cx={1250} ty={250} s={150} dashed label="?" start={q(scene, 0, 0.45)} />
      <Chip x={900} y={690} center start={q(scene, 0, 0.7)} color={VIO} soft size={54}>a perfect cube?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0.25, 0.4, 0.55, 0.7, 0.85].map((t) => q(scene, 3, t));
  return (
    <>
      <Chip x={60} y={160} start={0} color={VIO} soft size={50}>d divides 21600</Chip>
      <QCard y={330} w={1800} sz={52} m1={q(scene, 1, 0.45)} m2={q(scene, 2, 0.45)} m3={q(scene, 2, 0.85)} />
      <ChoiceRow x={120} y={580} size={60} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  return (
    <>
      <QCard w={1800} sz={48} y={130} />
      <ChoiceRow x={60} y={335} size={48} />
      <Win from={0} to={L1}>
        <IsoCube cx={620} ty={470} s={110} n={2} start={q(scene, 0, 0.5)} />
        <Eq x={960} y={560} start={q(scene, 0, 0.8)} tex={T`2 \times 2 \times 2 = 8`} size={80} />
      </Win>
      <Win from={L1} to={L2}>
        <IsoCube cx={620} ty={500} s={80} start={L1 + 4} />
        <Eq x={960} y={560} start={q(scene, 1, 0.5)} tex={T`1 \times 1 \times 1 = 1`} size={80} />
      </Win>
      <Win from={L2}>
        <Eq x={960} y={540} center start={q(scene, 2, 0.5)} tex={T`21600 \div 21600 = 1`} size={90} />
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1700} sz={48} y={150} />
    <ChoiceRow x={60} y={450} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: flip it ----------
const Flip: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const tx = (n: number, i: number) => 960 - (n * 100) / 2 + i * 100;
  const sortedX = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => 330 + i * 100 + (i >= 5 ? 70 : 0) + (i >= 8 ? 70 : 0));
  const sorted = [2, 2, 2, 2, 2, 3, 3, 3, 5, 5];
  return (
    <>
      <Win from={0} to={L1}>
        <Chip x={560} y={300} start={q(scene, 0, 0.3)} color={MET} size={66}>→ hunt for d</Chip>
        <Strike x={540} y={358} w={460} start={q(scene, 0, 0.45)} />
        <Chip x={560} y={500} start={q(scene, 0, 0.6)} color={OK} size={66}>→ hunt for the cube</Chip>
      </Win>
      <Win from={L1} to={L2}>
        <EqSplit x={960} y={300} center size={78} parts={[[T`\text{cube} \;\leftrightarrow\; d = \dfrac{21600}{\text{cube}}`, q(scene, 1, 0.35)]]} />
        <Chip x={960} y={560} center start={q(scene, 1, 0.65)} color={OK} size={56}>exactly one d</Chip>
      </Win>
      <Win from={L2} to={L5}>
        <Eq x={960} y={170} center start={q(scene, 2, 0.5)} tex={T`21600 = 216 \times 100`} size={72} />
      </Win>
      <Win from={L3} to={L5}>
        <Eq x={960} y={290} center start={q(scene, 3, 0.15)} tex={T`216 = 6 \times 6 \times 6`} size={72} />
        {[2, 2, 2, 3, 3, 3].map((v, i) => (
          <Tile key={i} x={tx(10, i)} y={560} v={v} start={q(scene, 3, 0.55 + i * 0.07)} />
        ))}
      </Win>
      <Win from={L4} to={L5}>
        <Eq x={960} y={400} center start={q(scene, 4, 0.1)} tex={T`100 = 2 \times 2 \times 5 \times 5`} size={72} />
        {[2, 2, 5, 5].map((v, i) => (
          <Tile key={i} x={tx(10, i + 6)} y={560} v={v} ring start={q(scene, 4, 0.6 + i * 0.08)} />
        ))}
      </Win>
      <Win from={L5}>
        {sorted.map((v, i) => (
          <Tile key={i} x={sortedX[i]} y={330} v={v} start={q(scene, 5, 0.05 + i * 0.04)} />
        ))}
        <Label x={sortedX[2] + 42} y={450} size={52} weight={900} color={VIO} start={q(scene, 5, 0.25)}>five 2s</Label>
        <Label x={sortedX[6] + 42} y={450} size={52} weight={900} color={BLU} start={q(scene, 5, 0.5)}>three 3s</Label>
        <Label x={sortedX[8] + 100} y={450} size={52} weight={900} color={AMB} start={q(scene, 5, 0.75)}>two 5s</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: count ----------
const DXC = [330, 780, 1230];
const DCYC = 400;
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L5 = at(scene, 5), L7 = at(scene, 7);
  return (
    <>
      <Win from={0} to={L1}>
        <Card x={260} y={250} w={1400} h={440} start={0} color={VIO} />
        {[0, 1, 2].map((g) => (
          <div key={g}>
            <Tile x={400 + g * 420} y={330} v={2} start={q(scene, 0, 0.3 + g * 0.12)} />
            <Tile x={500 + g * 420} y={330} v={3} start={q(scene, 0, 0.35 + g * 0.12)} />
          </div>
        ))}
        <Label x={960} y={470} size={56} weight={900} color={VIO} start={q(scene, 0, 0.7)}>three equal groups</Label>
        <Label x={960} y={560} size={48} weight={800} color={C.muted} start={q(scene, 0, 0.8)}>one for each copy</Label>
      </Win>
      <Win from={L1} to={L2}>
        <Label x={960} y={190} size={60} weight={900} color={VIO} start={L1 + 4}>uses of a prime: a multiple of 3</Label>
        {[0, 3, 6, 9].map((v, i) => (
          <Chip key={v} x={600 + i * 240} y={400} center start={q(scene, 1, 0.3 + i * 0.15)} color={OK} size={90}>{v}</Chip>
        ))}
      </Win>
      <Win from={L2}>
        <Dial cx={DXC[0]} cy={DCYC} prime={2} max={5} start={L2} ok={{ 0: q(scene, 2, 0.35), 3: q(scene, 2, 0.5) }} bad={{ 1: q(scene, 2, 0.5), 2: q(scene, 2, 0.5), 4: q(scene, 2, 0.5), 5: q(scene, 2, 0.5) }} />
        <Label x={DXC[0]} y={600} size={52} weight={900} color={RED} start={q(scene, 2, 0.62)}>6 is too many</Label>
        <Chip x={DXC[0]} y={675} center start={q(scene, 2, 0.88)} color={OK} size={50}>2 choices</Chip>
      </Win>
      <Win from={at(scene, 3)}>
        <Dial cx={DXC[1]} cy={DCYC} prime={3} max={3} start={at(scene, 3)} ok={{ 0: q(scene, 3, 0.35), 3: q(scene, 3, 0.5) }} bad={{ 1: q(scene, 3, 0.5), 2: q(scene, 3, 0.5) }} />
        <Chip x={DXC[1]} y={675} center start={q(scene, 3, 0.88)} color={OK} size={50}>2 choices</Chip>
      </Win>
      <Win from={at(scene, 4)}>
        <Dial cx={DXC[2]} cy={DCYC} prime={5} max={2} start={at(scene, 4)} ok={{ 0: q(scene, 4, 0.55) }} bad={{ 1: q(scene, 4, 0.35), 2: q(scene, 4, 0.35) }} />
        <Label x={DXC[2]} y={600} size={52} weight={900} color={RED} start={q(scene, 4, 0.45)}>3 won't fit</Label>
        <Chip x={DXC[2]} y={675} center start={q(scene, 4, 0.9)} color={OK} size={50}>1 choice</Chip>
      </Win>
      <Win from={L5}>
        <EqSplit x={330} y={785} size={70} parts={[[T`2`, q(scene, 5, 0.1)], [T`{}\times 2`, q(scene, 5, 0.45)], [T`{}\times 1`, q(scene, 5, 0.75)]]} />
      </Win>
      <Win from={at(scene, 6)}>
        <EqSplit x={760} y={785} size={70} parts={[[T`= 4`, at(scene, 6, 0.3)]]} lastColor={OK} />
        <Confetti x={1680} y={400} start={at(scene, 6)} seed={11} />
        <Badge x={1680} y={400} value="4" start={at(scene, 6)} />
      </Win>
      <Chime start={q(scene, 6, 0.9)} />
      <Win from={L7}>
        <ChoiceRow x={120} y={140} size={56} greenAt={q(scene, 7, 0.3)} />
      </Win>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ---------- solution 2: roots ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const RX = [380, 760, 1140, 1520];
  const roots = [1, 2, 3, 6], cubes = [1, 8, 27, 216], ds = [21600, 2700, 800, 100];
  return (
    <>
      <Win from={0} to={L6}>
        <Eq x={960} y={150} center start={2} tex={T`21600 = 2^5 \times 3^3 \times 5^2`} size={60} />
      </Win>
      <Win from={0} to={L1}>
        <Eq x={960} y={330} center start={q(scene, 0, 0.55)} tex={T`\text{cube} = \text{root} \times \text{root} \times \text{root}`} size={76} />
        <Label x={960} y={500} size={52} weight={800} color={C.muted} start={q(scene, 0, 0.8)}>every prime is used 3 times as often</Label>
      </Win>
      <Win from={L1} to={L3}>
        <EqSplit x={160} y={300} size={64} parts={[[W('two 2s:'), q(scene, 1, 0.3)], [T`2 \times 3 = 6 > 5`, q(scene, 1, 0.5)]]} />
        <Mk x={1000} y={300} ok={false} size={80} start={q(scene, 1, 0.75)} />
        <Label x={1130} y={315} center={false} size={50} weight={900} color={RED} start={q(scene, 1, 0.8)}>too many</Label>
      </Win>
      <Win from={L2} to={L3}>
        <EqSplit x={160} y={450} size={64} parts={[[W('two 3s:'), q(scene, 2, 0.1)], [T`2 \times 3 = 6 > 3`, q(scene, 2, 0.25)]]} />
        <Mk x={1000} y={450} ok={false} size={80} start={q(scene, 2, 0.4)} />
        <EqSplit x={160} y={600} size={64} parts={[[W('one 5:'), q(scene, 2, 0.65)], [T`1 \times 3 = 3 > 2`, q(scene, 2, 0.75)]]} />
        <Mk x={1000} y={600} ok={false} size={80} start={q(scene, 2, 0.9)} />
      </Win>
      <Win from={L3} to={L6}>
        <Eq x={960} y={270} center start={q(scene, 3, 0.2)} tex={T`\text{root divides } 2 \times 3 = 6`} size={72} />
        {roots.map((r, i) => (
          <Chip key={r} x={RX[i]} y={400} center soft color={VIO} size={80} start={q(scene, 3, 0.55 + i * 0.1)}>{r}</Chip>
        ))}
        <Label x={160} y={440} center={false} size={48} weight={900} color={VIO} start={q(scene, 3, 0.5)}>root</Label>
      </Win>
      <Win from={L4} to={L6}>
        {cubes.map((c, i) => (
          <Eq key={c} x={RX[i]} y={555} center start={q(scene, 4, 0.1 + i * 0.12)} tex={String(c)} size={72} color={OK} />
        ))}
        <Label x={160} y={575} center={false} size={48} weight={900} color={OK} start={q(scene, 4, 0.1)}>cube</Label>
      </Win>
      <Win from={L5} to={L6}>
        {ds.map((d, i) => (
          <Eq key={d} x={RX[i]} y={700} center start={q(scene, 5, 0.3 + i * 0.15)} tex={String(d)} size={64} />
        ))}
        <Label x={160} y={712} center={false} size={48} weight={900} color={C.ink} start={q(scene, 5, 0.1)}>d</Label>
      </Win>
      <Win from={L6}>
        <Card x={300} y={260} w={1320} h={440} start={L6} color={VIO} />
        <Label x={960} y={300} start={L6 + 10} size={66} weight={900}>When to pick it</Label>
        <Label x={960} y={420} start={q(scene, 6, 0.45)} size={62} weight={900} color={VIO}>you want to see every d</Label>
        <Label x={960} y={540} start={q(scene, 6, 0.7)} size={62} weight={900} color={GRN}>→ not just count them</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const hdr = (letter: string, val: string, s: number, e: number) => (
    <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{letter} · {val}</Chip>
  );
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('A', '2', 4, L1)}
      {hdr('B', '3', L1 + 4, L2)}
      {hdr('D', '6', L2 + 4, L3)}
      {hdr('E', '8', L3 + 4, INF)}
      <Win from={0} to={L1}>
        <Dial cx={480} cy={560} prime={2} max={5} start={q(scene, 0, 0.2)} ok={{ 0: q(scene, 0, 0.3), 3: q(scene, 0, 0.4) }} bad={{ 1: q(scene, 0, 0.4), 2: q(scene, 0, 0.4), 4: q(scene, 0, 0.4), 5: q(scene, 0, 0.4) }} />
        <Dial cx={1000} cy={560} prime={3} max={3} start={q(scene, 0, 0.6)} fade={0.3} />
        <Label x={1000} y={700} size={56} weight={900} color={RED} start={q(scene, 0, 0.65)}>forgot the 3s</Label>
      </Win>
      <Win from={L1} to={L2}>
        <Eq x={500} y={360} center start={q(scene, 1, 0.5)} tex={T`1, \;\; 8, \;\; 27,`} size={96} color={OK} />
        <div style={{ position: 'absolute', left: 820, top: 352, padding: '0 26px', border: `6px dashed ${RED}`, borderRadius: 20, opacity: ease(useCurrentFrame(), q(scene, 1, 0.8), 8) }}>
          <Tex tex="216" size={96} color={RED} />
        </div>
        <Label x={1180} y={370} center={false} size={56} weight={900} color={RED} start={q(scene, 1, 0.85)}>missed!</Label>
        <Chip x={500} y={560} center start={q(scene, 1, 0.55)} color={VIO} size={52}>3 cubes</Chip>
      </Win>
      <Win from={L2} to={L3}>
        <Dial cx={480} cy={540} prime={3} max={3} start={L2 + 4} ok={{ 0: q(scene, 2, 0.1), 3: q(scene, 2, 0.1) }} red={{ 1: q(scene, 2, 0.3) }} bad={{ 2: q(scene, 2, 0.3) }} />
        <EqSplit x={960} y={470} size={96} parts={[[T`2 \times 3 = 6`, q(scene, 2, 0.15)]]} />
        <Mk x={1560} y={470} ok={false} size={90} start={q(scene, 2, 0.4)} />
        <Label x={960} y={650} center={false} w={800} size={48} weight={900} color={RED} start={q(scene, 2, 0.55)}>a single 3 can't split into 3 equal groups</Label>
      </Win>
      <Win from={L3}>
        <Dial cx={480} cy={540} prime={5} max={2} start={L3 + 4} ok={{ 0: q(scene, 3, 0.1) }} red={{ 2: q(scene, 3, 0.25) }} bad={{ 1: q(scene, 3, 0.25) }} />
        <EqSplit x={960} y={430} size={84} parts={[[T`2 \times 2 \times 2 = 8`, q(scene, 3, 0.3)]]} />
        <Label x={960} y={600} center={false} size={80} weight={900} color={RED} start={q(scene, 3, 0.55)}>25</Label>
        <Strike x={955} y={640} w={130} start={q(scene, 3, 0.7)} />
        <Label x={1130} y={620} center={false} size={52} weight={900} color={RED} start={q(scene, 3, 0.75)}>isn't a cube</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QCard w={1800} sz={60} y={310} N={8000} m1={q(scene, 0, 0.3)} m2={q(scene, 0, 0.55)} m3={q(scene, 0, 0.8)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <QCard w={1780} sz={52} y={240} N={8000} />
    <Countdown scene={scene} seconds={5} x={1600} y={660} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L5 = at(scene, 5);
  const cs = [1, 8, 64, 125, 1000, 8000];
  const cx = [190, 400, 640, 920, 1240, 1600];
  return (
    <>
      <Win from={0} to={L5}>
        <EqSplit x={960} y={140} center size={64} parts={[[T`8000 =`, q(scene, 0, 0.05)], [T`8 \times 1000`, q(scene, 0, 0.1)]]} />
        {[2, 2, 2, 2, 2, 2, 5, 5, 5].map((v, i) => (
          <Tile key={i} x={960 - 4.5 * 96 + i * 96} y={225} v={v} size={84} start={q(scene, 0, 0.35 + i * 0.07)} />
        ))}
      </Win>
      <Win from={L1} to={L5}>
        <Dial cx={420} cy={520} prime={2} max={6} start={L1} ok={{ 0: q(scene, 1, 0.45), 3: q(scene, 1, 0.6), 6: q(scene, 1, 0.75) }} bad={{ 1: q(scene, 1, 0.8), 2: q(scene, 1, 0.8), 4: q(scene, 1, 0.8), 5: q(scene, 1, 0.8) }} />
        <Chip x={420} y={680} center start={q(scene, 1, 0.9)} color={OK} size={50}>3 choices</Chip>
      </Win>
      <Win from={L2} to={L5}>
        <Dial cx={960} cy={520} prime={5} max={3} start={L2} ok={{ 0: q(scene, 2, 0.45), 3: q(scene, 2, 0.6) }} bad={{ 1: q(scene, 2, 0.7), 2: q(scene, 2, 0.7) }} />
        <Chip x={960} y={680} center start={q(scene, 2, 0.88)} color={OK} size={50}>2 choices</Chip>
      </Win>
      <Win from={L3} to={L5}>
        <EqSplit x={1230} y={440} size={90} parts={[[T`3 \times 2`, q(scene, 3, 0.3)]]} />
      </Win>
      <Win from={at(scene, 4)} to={L5}>
        <EqSplit x={1230} y={560} size={90} parts={[[T`= 6`, q(scene, 4, 0.3)]]} lastColor={OK} />
        <Confetti x={1700} y={610} start={at(scene, 4)} seed={4} />
        <Badge x={1700} y={610} value="6" start={at(scene, 4)} />
      </Win>
      <Chime start={q(scene, 4, 0.9)} />
      <Win from={L5}>
        <Label x={960} y={150} size={56} weight={900} color={VIO} start={L5 + 4}>the cubes that divide 8000</Label>
        {cs.map((c, i) => (
          <Chip key={c} x={cx[i]} y={380} center start={q(scene, 5, 0.25 + i * 0.1)} color={GRN} soft size={60}>{c}</Chip>
        ))}
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L1}>
        <Card x={210} y={290} w={1500} h={400} start={0} color={GRN} />
        <Label x={960} y={330} start={q(scene, 0, 0.2)} size={80} weight={900}>Flip it!</Label>
        <Label x={960} y={440} start={q(scene, 0, 0.45)} size={62} weight={800} color={GRN}>count the perfect cubes</Label>
        <Label x={960} y={530} start={q(scene, 0, 0.7)} size={62} weight={800} color={GRN}>that divide the number</Label>
      </Win>
      <Win from={L1} to={L2}>
        <Card x={210} y={250} w={1500} h={480} start={L1} color={VIO} />
        <Dial cx={430} cy={490} prime={2} max={6} start={q(scene, 1, 0.15)} R={95} ok={{ 0: q(scene, 1, 0.2), 3: q(scene, 1, 0.3), 6: q(scene, 1, 0.4) }} bad={{ 1: q(scene, 1, 0.4), 2: q(scene, 1, 0.4), 4: q(scene, 1, 0.4), 5: q(scene, 1, 0.4) }} />
        <Label x={1170} y={330} start={q(scene, 1, 0.2)} size={60} weight={900} color={VIO}>uses: 0, 3, 6, 9, …</Label>
        <Label x={1170} y={450} start={q(scene, 1, 0.5)} size={60} weight={800}>for each prime</Label>
        <Label x={1170} y={570} start={q(scene, 1, 0.8)} size={62} weight={900} color={GRN}>multiply the choices</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.5)} text="Happy hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-flip': Flip,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 21600 ÷ ? beside an outlined block cube. No count, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'Ones', <span key="u" style={{ color: RED }}>Fit?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 660, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: '#fff', border: `6px solid ${VIO}`, borderRadius: 28, padding: '6px 36px', boxShadow: '0 6px 16px rgba(30,40,80,0.15)' }}>
          <Tex tex={T`21600 \div \,?`} size={96} color={C.ink} />
        </div>
      </div>
      <IsoCube cx={330} ty={190} s={170} dashed label="?" start={-30} />
    </div>
  </ThumbFrame>
);

export type { Scene };
