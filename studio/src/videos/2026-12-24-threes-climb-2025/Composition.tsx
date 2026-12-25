import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-threes-climb-2025';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const PUR = '#7b61ff'; // GCD block
const GRN = '#0cc281'; // leftovers
const AMB = '#f59e0b'; // family 1 and 12
const BLU = '#3b82f6'; // family 3 and 4
const RED = C.red;
const GREY = '#b5bccb';
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;
/** Frame near the end of line i (chimes go here so they never cover the spoken number). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 22;

// ---------- building blocks ----------
type Stage = [string, number];
/** One equation that grows: the latest stage whose start has passed is shown (KaTeX strings). */
const EqSeq: React.FC<{ x: number; y: number; stages: Stage[]; size?: number; color?: string; center?: boolean; end?: number }> = ({
  x, y, stages, size = 60, color = C.ink, center = false, end = INF,
}) => {
  const f = useCurrentFrame();
  const first = stages[0][1];
  if (f < first || f >= end) return null;
  let cur = stages[0][0];
  for (const [t, s] of stages) if (f >= s) cur = t;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, first, 12)) * 16}px)`, opacity: ease(f, first, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={cur} size={size} color={color} />
    </div>
  );
};
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink, center = false }) => (
  <EqSeq x={x} y={y} stages={[[tex, start]]} size={size} color={color} center={center} end={end} />
);
/** Several pieces on one baseline, each fading in at its own frame (they keep their place while hidden). */
const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; center?: boolean; color?: string; end?: number }> = ({ x, y, parts, size = 60, center = false, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 6, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; color?: string; start?: number }> = ({ x, y, w, h, color = RED, start = 0 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


/** Green answer pill (e.g. "D) 66"). */
const Ans: React.FC<{ x: number; y: number; start: number; size?: number; children: React.ReactNode }> = ({ x, y, start, size = 110, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.1, pop(f, start))})`, transformOrigin: '0 50%', background: OK, color: '#fff', borderRadius: 999, padding: '6px 50px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 32px rgba(33,196,93,0.35)' }}>{children}</div>
  );
};

/** A plain box with text (cards, tiles). */
const Box: React.FC<{ x: number; y: number; w: number; h?: number; start?: number; end?: number; color?: string; fill?: string; size?: number; weight?: number; fg?: string; dashed?: boolean; dim?: number; pulse?: number; children: React.ReactNode }> = ({
  x, y, w, h, start = 0, end = INF, color = '#cfd4e2', fill = '#fff', size = 56, weight = 900, fg = C.ink, dashed = false, dim = 1, pulse = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 30)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, color: fg, border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: size, fontWeight: weight, lineHeight: 1.15, padding: '4px 10px', whiteSpace: 'nowrap', opacity: ease(f, start, 8) * dim * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px) scale(${1 + 0.12 * p})`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};


// ---------- shared pieces for this video ----------
const LIGHT = '#9fb0e8';
const rowTex = (s: string) => s;
const lineEnd2 = lineEnd;

/** Bars to scale from a shared baseline. Grey until lit(i), then coloured; glow(i) outlines a bar. */
const Bars: React.FC<{ n: number; x0: number; dx: number; w: number; base: number; k: number; term: (i: number) => number; lit: (i: number) => number; fill?: (i: number) => string; glow?: number[]; glowAt?: number; start?: number; end?: number; opacity?: number }> = ({
  n, x0, dx, w, base, k, term, lit, fill, glow = [], glowAt = INF, start = 0, end = INF, opacity = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * opacity;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {Array.from({ length: n }, (_, i) => {
        const on = f >= lit(i);
        const h = k * term(i);
        const g = glow.includes(i) && f >= glowAt;
        const col = on ? (fill ? fill(i) : LIGHT) : '#dde1ec';
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + dx * i, top: base - h, width: w, height: h, background: col, borderRadius: '8px 8px 0 0', boxShadow: g ? `0 0 0 6px ${AMB}, 0 0 28px ${AMB}` : 'none', transform: g ? 'translateY(-8px)' : 'none' }} />
        );
      })}
      <div style={{ position: 'absolute', left: x0 - 20, top: base, width: dx * n + 20, height: 6, background: '#cfd4e2', borderRadius: 3 }} />
    </div>
  );
};

const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 120 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, 0) scale(${Math.min(1.15, pop(f, start))})`, fontSize: size, fontWeight: 900, color: RED, lineHeight: 1 }}>✕</div>;
};
const Tick: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, 0) scale(${Math.min(1.15, pop(f, start))})`, fontSize: size, fontWeight: 900, color: OK, lineHeight: 1 }}>✓</div>;
};
/** Plain wrapped text. */
const Note: React.FC<{ x: number; y: number; w: number; start: number; end?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, w, start, end = INF, size = 44, color = C.ink, weight = 700, align = 'left', children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, lineHeight: 1.25, textAlign: align, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};
/** Number tile (small round chip with a number). */
const Num: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; fg?: string; fill?: string; size?: number; w?: number; dim?: number; pulse?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color = PUR, fg, fill = '#fff', size = 56, w = 130, dim = 1, pulse = INF, children }) => (
  <Box x={x - w / 2} y={y} w={w} h={size * 1.5} start={start} end={end} color={color} fill={fill} fg={fg ?? C.ink} size={size} dim={dim} pulse={pulse}>{children}</Box>
);
const Arrow: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color = OK, size = 46, children }) => (
  <Label x={x} y={y} start={start} end={end} size={size} color={color} weight={900}>{children}</Label>
);

// ---------- intro ----------
const bx = (i: number) => 225 + 50 * i;
const Intro: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const lit = (i: number) => c(0, 0.05 + 0.85 * (i / 29));
  const top = (i: number) => 780 - 5 * (24 + 3 * i);
  return (
    <>
      <Bars n={30} x0={225} dx={50} w={42} base={780} k={5} term={(i) => 24 + 3 * i} lit={lit} fill={(i) => (i === 0 ? PUR : i === 29 ? GRN : LIGHT)} />
      <Label x={bx(0) + 21} y={top(0) - 64} start={c(0, 0.05)} size={50} color={PUR} weight={900}>24</Label>
      <Label x={bx(29) + 21} y={top(29) - 64} start={c(0, 0.85)} size={50} color={GRN} weight={900}>111</Label>
      {[1, 4, 7].map((i) => (
        <Label key={i} x={bx(i) + 46} y={top(i + 1) - 80} start={c(0, 0.15 + ((i - 1) / 3) * 0.1)} size={52} color={OK} weight={900}>+3</Label>
      ))}
      <Eq x={560} y={215} center start={c(1, 0.4)} tex="= 2025" size={120} />
    </>
  );
};

// ---------- question ----------
const CHOICES = ['10', '11', '12', '13', '29'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const ni = <span style={{ fontStyle: 'italic', fontWeight: 900 }}>n</span>;
const QCard: React.FC<{ x?: number; y: number; w: number; size?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y, w, size = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px 22px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      For how many {mk(m1, <>integers {ni} ≥ 2</>)} is there an arithmetic sequence of {ni} {mk(m2, 'positive integers')} with {mk(m3, 'common difference 3')} whose terms {mk(m4, 'add up to 2025')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; greenAt?: number; start?: number }> = ({ x, y, size = 52, greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{LET[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const Question: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <QCard y={125} w={1800} size={64} m1={c(0, 0.25)} m2={c(0, 0.65)} m3={c(1, 0.1)} m4={c(1, 0.55)} />
      <ChoiceRow x={60} y={560} size={64} start={c(2, 0)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const xs = [520, 780, 1040, 1300];
  const vals = [4, 7, 10, 13];
  return (
    <>
      <Label x={960} y={120} start={c(0, 0)} size={50} color={C.muted}>n terms · climb by 3 · total 2025</Label>
      {vals.map((v, i) => (
        <Num key={v} x={xs[i]} y={290} start={c(1, 0.45 + i * 0.12)} size={64} color={LIGHT}>{v}</Num>
      ))}
      {[0, 1, 2].map((i) => (
        <Arrow key={i} x={(xs[i] + xs[i + 1]) / 2} y={305} start={c(1, 0.55 + i * 0.12)} size={46}>+3 →</Arrow>
      ))}
      <Win from={c(2, 0.15)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
          <path d={`M ${xs[0] - 65} 420 L ${xs[0] - 65} 450 L ${xs[3] + 65} 450 L ${xs[3] + 65} 420`} stroke={PUR} strokeWidth={8} fill="none" strokeLinecap="round" />
        </svg>
      </Win>
      <Label x={910} y={470} start={c(2, 0.25)} size={64} color={PUR} weight={900}>n = 4 terms</Label>
      <Chip x={960} y={630} center start={c(2, 0.55)} color={PUR} size={58}>Which lengths n can total 2025?</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={125} w={1250} size={48} />
    <ChoiceRow x={60} y={470} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: pair the ends ----------
const Pairs: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const xs = [520, 780, 1040, 1300];
  const top = [4, 7, 10, 13];
  const bot = [13, 10, 7, 4];
  return (
    <>
      {top.map((v, i) => (
        <Num key={'t' + v} x={xs[i]} y={140} start={c(0, 0.3 + i * 0.1)} size={68} color={LIGHT}>{v}</Num>
      ))}
      {bot.map((v, i) => (
        <Num key={'b' + v + i} x={xs[i]} y={300} start={c(0, 0.65 + i * 0.08)} size={68} color={LIGHT}>{v}</Num>
      ))}
      <Num x={xs[0]} y={140} start={c(2, 0.25)} size={68} color={PUR} fill={PUR} fg="#fff">4</Num>
      <Num x={xs[0]} y={300} start={c(2, 0.3)} size={68} color={GRN} fill={GRN} fg="#fff">13</Num>
      <Label x={260} y={152} start={c(2, 0.3)} size={46} color={PUR} weight={900}>first</Label>
      <Label x={260} y={312} start={c(2, 0.35)} size={46} color={GRN} weight={900}>last</Label>
      {[0, 1, 2].map((i) => (
        <Arrow key={'p' + i} x={(xs[i] + xs[i + 1]) / 2} y={155} start={c(1, 0.2 + i * 0.1)} size={44}>+3 →</Arrow>
      ))}
      {[0, 1, 2].map((i) => (
        <Arrow key={'m' + i} x={(xs[i] + xs[i + 1]) / 2} y={315} start={c(1, 0.55 + i * 0.1)} size={44} color={RED}>−3 →</Arrow>
      ))}
      {xs.map((x, i) => (
        <Num key={'s' + i} x={x} y={450} start={c(2, 0.4 + i * 0.1)} size={72} color={i === 0 ? PUR : '#cfd4e2'} fill={i === 0 ? C.violetSoft : '#fff'}>17</Num>
      ))}
      <Eq x={960} y={545} center start={c(3, 0.15)} tex={T`4 \times 17 = 68 = 2 \times 34`} size={72} />
      <EqSeq x={960} y={630} center size={68} stages={[[T`n \times (\text{first} + \text{last}) = 2 \times \text{total}`, c(3, 0.55)], [T`n \times (\text{first} + \text{last}) = 4050`, c(4, 0.15)]]} />
      <Chip x={960} y={735} center start={c(4, 0.55)} color={PUR} size={54}>n is a factor of 4050</Chip>
    </>
  );
};

// ---------- sol1-cap ----------
const Cap: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const bx2 = (i: number) => 160 + 44 * i;
  const f = useCurrentFrame();
  const p37 = ease(f, c(2, 0.15), 14);
  return (
    <>
      <Bars n={36} x0={160} dx={44} w={36} base={760} k={4} term={(i) => 1 + 3 * i} lit={(i) => c(0, 0.05 + 0.5 * (i / 35))} fill={(i) => (i === 0 ? PUR : i === 35 ? GRN : LIGHT)} />
      <Label x={bx2(0) + 18} y={760 - 4 - 62} start={c(0, 0.1)} size={50} color={PUR} weight={900}>1</Label>
      <Label x={bx2(35) + 18} y={760 - 424 - 62} start={c(0, 0.55)} size={50} color={GRN} weight={900}>106</Label>
      <Eq x={160} y={130} start={c(0, 0.6)} end={c(1, 0.05)} tex={T`1 + 35 \times 3 = 106`} size={64} />
      <Win from={c(1, 0.1)} to={c(2, 0.1)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
          <path d="M 178 735 Q 950 -250 1722 300" stroke={AMB} strokeWidth={7} fill="none" strokeDasharray="14 12" />
        </svg>
      </Win>
      <Eq x={960} y={335} center start={c(1, 0.25)} tex={T`18 \times 107 = 1926`} size={68} />
      <Chip x={960} y={432} center start={c(1, 0.7)} color={OK} soft size={48}>under 2025</Chip>
      {f >= c(2, 0.15) && (
        <div style={{ position: 'absolute', left: bx2(36), top: 760 - 436 * p37, width: 36, height: 436 * p37, background: RED, borderRadius: '8px 8px 0 0' }} />
      )}
      <Label x={bx2(36) + 18} y={760 - 436 - 130} start={c(2, 0.2)} size={50} color={RED} weight={900}>109</Label>
      <Eq x={140} y={150} start={c(2, 0.35)} tex={T`1926 + 109 = 2035 > 2025`} size={64} color={RED} />
      <Chip x={1300} y={165} start={c(2, 0.8)} color={PUR} size={56}>n ≤ 36</Chip>
    </>
  );
};

// ---------- sol1-list ----------
const ODD = [3, 5, 9, 15, 25, 27];
const EVEN = [6, 10, 18, 30, 50, 54];
const List: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const ox = (j: number) => 380 + 230 * j;
  return (
    <>
      <Eq x={960} y={130} center start={c(0, 0.15)} tex={T`4050 = 2 \times 3 \times 3 \times 3 \times 3 \times 5 \times 5`} size={66} />
      <Label x={110} y={280} start={c(1, 0.05)} size={44} color={C.muted}>odd</Label>
      <Num x={130} y={330} start={c(2, 0.05)} size={56} color="#cfd4e2" fg={GREY} w={110}>1</Num>
      <Note x={20} y={425} w={300} start={c(2, 0.1)} size={36} color={C.muted} align="center">n ≥ 2, so not 1</Note>
      {ODD.map((v, j) => (
        <Num key={v} x={ox(j)} y={330} start={c(1, 0.2 + j * 0.11)} size={58} color={PUR} w={150}>{v}</Num>
      ))}
      <Label x={30} y={690} start={c(2, 0.05)} size={44} color={C.muted} center={false}>even = 2 × odd</Label>
      <Num x={130} y={575} start={c(2, 0.1)} size={56} color={AMB} fill={C.violetSoft} w={110}>2</Num>
      {EVEN.map((v, j) => {
        const over = j >= 4;
        return (
          <Num key={v} x={ox(j)} y={575} start={c(2, 0.2 + j * 0.1)} size={58} color={over ? '#cfd4e2' : AMB} fg={over ? GREY : C.ink} dim={over ? 0.7 : 1} w={150}>{v}</Num>
        );
      })}
      {[0, 1, 2, 3, 4, 5].map((j) => (
        <Label key={j} x={ox(j)} y={500} start={c(2, 0.2 + j * 0.1)} size={44} color={j >= 4 ? GREY : AMB} weight={900}>↓ ×2</Label>
      ))}
      <Label x={(ox(4) + ox(5)) / 2} y={700} start={c(2, 0.75)} size={50} color={RED} weight={900}>over 36</Label>
    </>
  );
};

// ---------- sol1-check ----------
const CHK_ODD = [3, 5, 9, 15, 25, 27];
const CHK_EVEN = [2, 6, 10, 18, 30];
const Check2: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const done = lineEnd(scene, 8);
  const tx = (j: number) => 330 + 190 * j;
  const sx = (j: number) => 350 + 240 * j;
  const vals = [330, 333, 336, 339, 342, 345];
  const tickAt = (k: number) => c(8, 0.02 + 0.5 * (k / 10));
  return (
    <>
      {/* chip strip along the top */}
      <Label x={190} y={132} start={0} size={36} color={C.muted}>odd</Label>
      {CHK_ODD.map((v, j) => (
        <Num key={v} x={tx(j)} y={124} start={0} size={48} color={PUR} w={130} pulse={INF}>{v}</Num>
      ))}
      <Label x={190} y={212} start={0} size={36} color={C.muted}>even</Label>
      {CHK_EVEN.map((v, j) => (
        <Num key={v} x={tx(j)} y={204} start={0} size={48} color={AMB} w={130}>{v}</Num>
      ))}
      {/* tick on chip 6 at L3 */}
      <Tick x={tx(1) + 55} y={198} start={c(2, 0.85)} size={42} />
      {/* ticks sweep at L9 */}
      {[...CHK_ODD.map((_, j) => ({ x: tx(j) + 55, y: 118, k: j })), ...CHK_EVEN.map((_, j) => ({ x: tx(j) + 55, y: 198, k: 6 + j }))]
        .filter((t) => !(t.y === 198 && t.k === 7))
        .map((t, i) => <Tick key={i} x={t.x} y={t.y} start={tickAt(t.k)} size={42} />)}

      {/* L1-L3: test six */}
      <Win from={c(0, 0.5)} to={c(3, 0.05)}>
        <Eq x={960} y={290} center start={c(0, 0.55)} tex={T`\text{first} + \text{last} = \dfrac{4050}{6} = 675`} size={72} />
        {Array.from({ length: 6 }, (_, j) => (
          <Box key={j} x={sx(j) - 80} y={480} w={160} h={90} start={c(1, 0.15 + j * 0.05)} color={j === 0 ? PUR : j === 5 ? GRN : '#cfd4e2'} dashed fill="#fff" size={52} fg={j === 0 ? PUR : j === 5 ? GRN : C.ink}>
            {f >= c(2, 0.15 + j * 0.1) ? vals[j] : ''}
          </Box>
        ))}
        {[0, 1, 2, 3, 4].map((j) => (
          <Arrow key={j} x={(sx(j) + sx(j + 1)) / 2} y={492} start={c(1, 0.25 + j * 0.06)} size={46}>+3</Arrow>
        ))}
        <Eq x={960} y={595} center start={c(1, 0.3)} tex={T`\text{last} = \text{first} + 15`} size={64} />
        <EqSeq x={960} y={695} center size={64} stages={[[T`2 \times \text{first} = 675 - 15 = 660`, c(1, 0.65)], [T`\text{first} = 330`, c(2, 0.1)]]} />
      </Win>

      {/* L4-L7: the parity rule */}
      <Eq x={560} y={295} center start={c(3, 0.2)} end={c(4, 0)} tex={T`2 \times \text{first} = \text{odd}`} size={64} />
      <Chip x={1080} y={299} start={c(3, 0.45)} end={c(4, 0)} color={RED} size={46}>first = …½ ?</Chip>
      <Eq x={960} y={415} center start={c(3, 0.7)} end={c(7, 0)} tex={T`2 \times \text{first} = \dfrac{4050}{n} - 3(n-1)`} size={68} />
      <Note x={960 + 190} y={540} w={600} start={c(3, 0.85)} end={c(7, 0)} size={42} color={C.muted}>n − 1 = the number of jumps</Note>
      <EqSplit x={140} y={640} size={60} end={c(7, 0)} parts={[[T`n \text{ odd: } \text{even} - \text{even}`, c(4, 0.25)], [T`\;= \text{even}`, c(6, 0.35)]]} />
      <Note x={1050} y={628} w={800} start={c(4, 0.45)} end={c(7, 0)} size={48}>4050 has one 2: odd n keeps it</Note>
      <EqSplit x={140} y={745} size={60} end={c(7, 0)} parts={[[T`n \text{ even: } \text{odd} - \text{odd}`, c(5, 0.25)], [T`\;= \text{even}`, c(6, 0.55)]]} />
      <Note x={1050} y={733} w={800} start={c(5, 0.45)} end={c(7, 0)} size={48}>even n uses up the only 2</Note>

      {/* L8: start at 1 */}
      <Win from={c(7, 0.1)} to={c(8, 0.0)}>
        <Bars n={36} x0={300} dx={22} w={18} base={700} k={2} term={(i) => 1 + 3 * i} lit={() => 0} fill={(i) => (i === 0 ? PUR : i === 35 ? GRN : LIGHT)} />
        <Note x={1160} y={430} w={600} start={c(7, 0.3)} size={52} weight={800}>start at 1: at most 1926</Note>
        <Chip x={960} y={725} center start={c(7, 0.6)} color={PUR} size={54}>first ≥ 1</Chip>
      </Win>

      {/* L9: the count */}
      <EqSplit x={960} y={320} center size={84} parts={[[T`6 + 5`, c(8, 0.3)], [T`= 11`, c(8, 0.8)]]} />
      <ChoiceRow x={330} y={520} size={72} start={c(8, 0.45)} greenAt={done} />
      <Chime start={done} />
    </>
  );
};

// ---------- solution 2: odd ----------
const Odd: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const tx = (j: number) => 960 + (j - 2) * 260;
  const f = useCurrentFrame();
  const glow = 1 + 0.06 * Math.sin(f / 5);
  const t5 = [399, 402, 405, 408, 411];
  const order = [2, 1, 3, 0, 4];
  const rd = [c(1, 0.35), c(1, 0.6), c(1, 0.6), c(1, 0.8), c(1, 0.8)];
  const tiles3 = ['36', '…', '75', '…', '114'];
  return (
    <>
      <Win from={0} to={c(2, 0.0)}>
        {t5.map((v, j) => (
          <Box key={j} x={tx(j) - 100} y={220} w={200} h={120} start={c(0, 0.2 + 0.05 * j)} color={j === 2 ? AMB : '#cfd4e2'} size={64}
            fill={j === 2 ? 'rgba(245,158,11,0.18)' : '#fff'} pulse={j === 2 ? c(0, 0.5) : INF}>
            {j === 2 ? (f >= c(1, 0.35) ? '405' : <span style={{ transform: `scale(${glow})` }}>mid</span>) : f >= rd[order.indexOf(j)] ? v : ''}
          </Box>
        ))}
        <Eq x={960} y={400} center start={c(1, 0.25)} tex={T`\dfrac{2025}{5} = 405`} size={76} />
      </Win>
      <Win from={c(2, 0.0)}>
        {tiles3.map((v, j) => (
          <Box key={j} x={tx(j) - 110} y={200} w={220} h={120} start={c(2, 0.1 + 0.05 * j)} end={c(3, 0.0)} color={j === 2 ? AMB : j === 0 ? PUR : '#cfd4e2'} size={64} fill={j === 2 ? 'rgba(245,158,11,0.18)' : '#fff'}>
            {v}
          </Box>
        ))}
        <Eq x={540} y={370} center start={c(2, 0.3)} end={c(3, 0.0)} tex={T`\dfrac{2025}{27} = 75`} size={72} />
        <Eq x={1360} y={390} center start={c(2, 0.55)} end={c(3, 0.0)} tex={T`75 - 13 \times 3 = 36`} size={68} />
        <Label x={960} y={560} start={c(2, 0.7)} end={c(3, 0.0)} size={54} color={C.muted}>13 terms on each side</Label>
      </Win>
      <Eq x={960} y={140} center start={c(3, 0.2)} tex={T`\dfrac{2025}{45} = 45`} size={72} />
      <Eq x={960} y={370} center start={c(3, 0.55)} tex={T`45 - 22 \times 3 = 45 - 66 = -21`} size={68} color={RED} />
      <Cross x={1620} y={330} start={c(3, 0.85)} size={130} />
      {[3, 5, 9, 15, 25, 27].map((v, j) => (
        <Num key={v} x={360 + 240 * j} y={590} start={c(4, 0.2 + j * 0.1)} size={62} color={PUR} w={160}>{v}</Num>
      ))}
      <Label x={960} y={740} start={c(4, 0.6)} size={60} color={PUR} weight={900}>6 odd counts</Label>
    </>
  );
};

// ---------- solution 2: even ----------
const Even: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const tx = (j: number) => 250 + 160 * j;
  const mid = [4, 5];
  const vals = [189, 192, 195, 198, 201, 204, 207, 210, 213, 216];
  const peak = (k: number) => 420 - (70 + 70 * (4 - k)); // outer arc k=0 highest
  const showAt = (j: number) => {
    const d = Math.abs(j - 4.5) - 0.5; // 0 for middle two
    return d === 0 ? c(2, 0.3) : c(2, 0.5 + 0.08 * d);
  };
  return (
    <>
      <Win from={0} to={c(3, 0.0)}>
        {Array.from({ length: 10 }, (_, j) => (
          <Box key={j} x={tx(j) - 70} y={420} w={140} h={100} start={c(0, 0.15 + 0.03 * j)} color={mid.includes(j) && f >= c(2, 0.2) ? AMB : '#cfd4e2'} size={50}>
            {f >= showAt(j) ? vals[j] : ''}
          </Box>
        ))}
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {[0, 1, 2, 3, 4].map((k) => {
            const x1 = tx(k), x2 = tx(9 - k), h = 70 + 70 * (4 - k);
            const p = ease(f, c(0, 0.35 + 0.1 * k), 14);
            return <path key={k} d={`M ${x1} 420 C ${x1} ${420 - h / 0.75} ${x2} ${420 - h / 0.75} ${x2} 420`} stroke={PUR} strokeWidth={6} fill="none" opacity={p} strokeDasharray="4000" strokeDashoffset={4000 * (1 - p)} />;
          })}
        </svg>
        {[0, 1, 2, 3, 4].map((k) => (
          <Label key={k} x={960} y={peak(k) + 4} start={c(1, 0.45 + 0.08 * k)} size={44} color={PUR} weight={900}>405</Label>
        ))}
        <Eq x={960} y={555} center start={c(1, 0.2)} tex={T`2025 \div 5 = 405`} size={72} />
        <Eq x={140} y={710} start={c(2, 0.3)} tex={T`201 + 204 = 405`} size={64} />
        <Note x={900} y={700} w={940} start={c(2, 0.6)} size={40} color={C.muted}>405 − 3 = 402, half is 201. A pair total here is always odd, so this is always whole.</Note>
      </Win>
      <Win from={c(3, 0.0)} to={c(4, 0.0)}>
        <Bars n={30} x0={225} dx={50} w={42} base={780} k={5} term={(i) => 24 + 3 * i} lit={() => 0} fill={(i) => (i === 0 ? PUR : i === 29 ? GRN : LIGHT)} glow={[14, 15]} glowAt={c(3, 0.15)} />
        <Label x={225 + 21} y={780 - 120 - 64} start={c(3, 0.6)} size={46} color={PUR} weight={900}>24</Label>
        {[14, 15].map((i) => (
          <Label key={i} x={225 + 50 * i + 21 + (i === 14 ? -26 : 14)} y={780 - 5 * (24 + 3 * i) - 74} start={c(3, 0.2)} size={48} color={AMB} weight={900}>{24 + 3 * i}</Label>
        ))}
        <Eq x={140} y={130} start={c(3, 0.2)} tex={T`66 + 69 = 135`} size={68} />
        <Eq x={140} y={250} start={c(3, 0.55)} tex={T`66 - 14 \times 3 = 24`} size={68} />
        <Chip x={140} y={370} start={c(3, 0.8)} color={OK} size={46}>our first list!</Chip>
      </Win>
      <Win from={c(4, 0.0)} to={c(5, 0.0)}>
        <Eq x={140} y={150} start={c(4, 0.15)} tex={T`2025 \div 25 = 81`} size={72} />
        <Eq x={140} y={300} start={c(4, 0.4)} tex={T`39 + 42 = 81`} size={72} />
        <Eq x={140} y={450} start={c(4, 0.65)} tex={T`39 - 24 \times 3 = -33`} size={72} color={RED} />
        <Cross x={1300} y={400} start={c(4, 0.85)} size={150} />
      </Win>
      <Win from={c(5, 0.0)} to={c(6, 0.0)}>
        <Label x={130} y={170} start={c(5, 0.05)} size={44} color={C.muted} center={false}>pairs</Label>
        <Label x={130} y={370} start={c(5, 0.05)} size={44} color={C.muted} center={false}>terms</Label>
        {[1, 3, 5, 9, 15].map((v, j) => (
          <Num key={v} x={560 + 230 * j} y={150} start={c(5, 0.1 + j * 0.1)} size={62} color={PUR} w={150}>{v}</Num>
        ))}
        {[2, 6, 10, 18, 30].map((v, j) => (
          <Num key={v} x={560 + 230 * j} y={350} start={c(5, 0.3 + j * 0.1)} size={62} color={AMB} w={150}>{v}</Num>
        ))}
        {[0, 1, 2, 3, 4].map((j) => (
          <Label key={j} x={560 + 230 * j} y={262} start={c(5, 0.3 + j * 0.1)} size={44} color={C.muted} weight={900}>↓ ×2</Label>
        ))}
        <Eq x={960} y={540} center start={c(5, 0.65)} tex={T`5 \text{ even} + 6 \text{ odd} = 11`} size={80} />
      </Win>
      <Box x={110} y={290} w={1700} h={190} start={c(6, 0.25)} color={PUR} size={58}>
        <span>Want the lists themselves? <span style={{ color: PUR }}>Start from the middle.</span></span>
      </Box>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to: number; head: string; tex: string; children?: React.ReactNode }> = ({ from, to, head, tex, children }) => (
  <Win from={from} to={to}>
    <Card x={80} y={130} w={1760} h={690} start={from} />
    <Chip x={140} y={165} start={from + 3} color={RED} size={64}>{head}</Chip>
    <Eq x={560} y={180} start={from + 10} tex={tex} size={68} />
    {children}
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const nl = (v: number) => 160 + ((v + 21) / 132) * 1600;
  const dots = Array.from({ length: 45 }, (_, k) => -21 + 3 * k);
  const f = useCurrentFrame();
  return (
    <>
      <TrapCard from={c(0, 0)} to={c(1, 0)} head="A  10" tex={T`10 = 11 - 1`}>
        <Eq x={960} y={420} center start={c(0, 0.5)} tex={T`1011 + 1014 = 2025`} size={84} />
        <Tick x={1560} y={410} start={c(0, 0.75)} size={90} />
        <Chip x={960} y={600} center start={c(0, 0.8)} color={PUR} size={52}>n = 2 terms</Chip>
      </TrapCard>
      <TrapCard from={c(1, 0)} to={c(2, 0)} head="C  12" tex={T`12 = 11 + 1`}>
        <Box x={760} y={380} w={400} h={140} start={c(1, 0.4)} color={PUR} size={92}>2025</Box>
        <Chip x={960} y={580} center start={c(1, 0.5)} color={PUR} size={52}>n = 1 term</Chip>
        <Strike x={720} y={440} w={480} start={c(1, 0.7)} />
      </TrapCard>
      <TrapCard from={c(2, 0)} to={c(4, 0)} head="D  13" tex={T`13 = 11 + 2`}>
        <Num x={560} y={400} start={c(2, 0.45)} size={80} color={RED} fg={RED} w={170}>1</Num>
        <Num x={1100} y={400} start={c(2, 0.65)} size={80} color={RED} fg={RED} w={170}>45</Num>
        <Label x={960} y={320} start={c(2, 0.75)} end={c(3, 0)} size={46} color={RED} weight={800}>two lengths that don't belong</Label>
        <Win from={c(3, 0.15)}>
          {dots.map((v, k) => (
            <div key={k} style={{ position: 'absolute', left: nl(v) - 11, top: 640, width: 22, height: 22, borderRadius: 11, background: v <= 0 ? RED : PUR, opacity: ease(f, c(3, 0.15 + 0.5 * (k / 44)), 8) }} />
          ))}
          <div style={{ position: 'absolute', left: 160, top: 664, width: 1600, height: 5, background: '#cfd4e2' }} />
          <div style={{ position: 'absolute', left: nl(0) - 3, top: 620, width: 6, height: 60, background: C.ink }} />
          <Label x={nl(-21)} y={690} start={c(3, 0.2)} size={46} color={RED} weight={900}>−21</Label>
          <Label x={nl(0)} y={690} start={c(3, 0.2)} size={46} color={C.ink} weight={900}>0</Label>
          <Label x={nl(111)} y={690} start={c(3, 0.2)} size={46} color={PUR} weight={900}>111</Label>
          <Label x={170} y={570} start={c(3, 0.55)} size={46} color={RED} weight={900} center={false}>8 terms at or below 0</Label>
        </Win>
      </TrapCard>
      <TrapCard from={c(4, 0)} to={INF} head="E  29" tex={T`29 = 30 - 1`}>
        <Note x={140} y={290} w={1560} start={c(4, 0.3)} size={50} weight={800}>all 30 factors of 4050, without 1</Note>
        {[45, 50, 54, 75].map((v, j) => (
          <Num key={v} x={330 + 250 * j} y={440} start={c(4, 0.45 + j * 0.08)} size={62} color={RED} fg={RED} w={170}>{v}</Num>
        ))}
        <Label x={1420} y={455} start={c(4, 0.8)} size={60} color={C.muted}>…</Label>
        <Num x={1640} y={440} start={c(4, 0.85)} size={62} color={RED} fg={RED} w={200}>4050</Num>
        <Strike x={1530} y={490} w={220} start={c(4, 0.9)} />
        <Note x={140} y={620} w={1560} start={c(4, 0.7)} size={46} color={RED}>Most of these lists start below zero.</Note>
      </TrapCard>
      <Num x={1700} y={150} start={c(0, 0.3)} size={56} color={OK} fill={OK} fg="#fff" w={130}>11</Num>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; size: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x, y, w, size, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px 26px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'Common difference 2')}, {mk(m2, 'total 90')}, {mk(m3, 'positive integers')}, {mk(m4, <>{ni} ≥ 2</>)}. How many values of {ni}?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <VCard x={150} y={200} w={1620} size={70} m1={at(scene, 0, 0.4)} m2={at(scene, 0, 0.8)} m3={at(scene, 1, 0.1)} m4={at(scene, 1, 0.45)} />
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={150} w={1250} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={500} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAns: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const done = lineEnd(scene, 4);
  const cx = (j: number) => 360 + 240 * j;
  const vs = [2, 3, 4, 5, 6, 9];
  const first = [[2, 44], [3, 28], [5, 14], [6, 10], [9, 2]];
  return (
    <>
      <Eq x={960} y={120} center start={c(0, 0.3)} tex={T`n \times (\text{first} + \text{last}) = 180`} size={72} />
      <Eq x={100} y={245} start={c(1, 0.15)} tex={T`1 + 3 + \cdots + 17 = 81`} size={60} />
      <Eq x={900} y={245} start={c(1, 0.5)} tex={T`81 + 19 = 100 > 90`} size={60} color={RED} />
      <Chip x={1560} y={252} start={c(1, 0.8)} color={PUR} size={50}>n ≤ 9</Chip>
      {vs.map((v, j) => (
        <Num key={v} x={cx(j)} y={345} start={c(2, 0.2 + j * 0.1)} size={60} color={PUR} w={150}>{v}</Num>
      ))}
      <Eq x={160} y={465} start={c(3, 0.2)} tex={T`\dfrac{180}{4} = 45`} size={64} />
      <Eq x={760} y={490} start={c(3, 0.55)} tex={T`45 - 3 \times 2 = 39 = 2 \times \text{first}`} size={60} />
      <Cross x={cx(2)} y={348} start={c(4, 0.15)} size={80} />
      {first.map(([n, fi], j) => (
        <Box key={n} x={110 + j * 340} y={620} w={320} h={100} start={c(4, 0.25 + j * 0.08)} color={OK} size={50}>
          <Tex tex={`${n} \\to ${fi}`} size={54} />
        </Box>
      ))}
      {first.map(([n], j) => <Tick key={n} x={110 + j * 340 + 290} y={605} start={c(4, 0.3 + j * 0.08)} size={42} />)}
      <Chip x={960} y={735} center start={c(4, 0.945)} color={OK} size={54}>5 lengths</Chip>
      <Chime start={c(4, 0.99)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Eq x={960} y={170} center start={c(0, 0.3)} tex={T`n \times (\text{first} + \text{last}) = 2 \times \text{total}`} size={76} />
      {['factor?', 'whole first term?', 'positive first term?'].map((t, i) => (
        <Box key={t} x={60 + i * 600} y={430} w={575} h={140} start={c(1, 0.15 + i * 0.28)} color={[PUR, AMB, OK][i]} size={46} weight={800}>
          <span><span style={{ color: [PUR, AMB, OK][i], marginRight: 14, fontWeight: 900 }}>✓</span>{t}</span>
        </Box>
      ))}
      <SignOff start={c(2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-pairs': Pairs,
  'sol1-cap': Cap,
  'sol1-list': List,
  'sol1-check': Check2,
  'sol2-odd': Odd,
  'sol2-even': Even,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a rising staircase icon with "+3" steps and the total. No terms, no count, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="u">it&apos;s <span style={{ color: RED }}>29</span>?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
      <div style={{ whiteSpace: 'nowrap', fontSize: 150, fontWeight: 900, color: C.ink }}>= 2025</div>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-end', gap: 12, height: 380 }}>
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} style={{ width: 62, height: 90 + 34 * i, background: i === 0 ? PUR : i === 8 ? GRN : LIGHT, borderRadius: '10px 10px 0 0' }} />
        ))}
        {[1, 5].map((i) => (
          <div key={i} style={{ position: 'absolute', left: i * 74 + 46, bottom: 90 + 34 * (i + 1) + 14, fontSize: 56, fontWeight: 900, color: OK }}>+3</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
