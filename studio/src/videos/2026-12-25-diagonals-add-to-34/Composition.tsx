import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-diagonals-add-to-34';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // AC, long leg
const AMB = C.amber; // BD, short leg
const VIO = '#7b61ff'; // MN, hidden triangle
const RED = '#ef4343';
const OK = C.green;
const INK = '#333333';
const BG = C.bg;
const RX = 1060; // right panel

type P = [number, number];
const A: P = [100, 520], B: P = [388, 268], Cc: P = [964, 520], D: P = [388, 628], X: P = [388, 520];
const M: P = [244, 394], N: P = [676, 574], K: P = [676, 394], Lq: P = [244, 574];
const QUAD = [A, B, Cc, D];
const pts = (a: P[]) => a.map((p) => p.join(',')).join(' ');
const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const cl = (v: number) => Math.max(0, Math.min(1, v));

const win = (f: number, s: number, e: number, d = 8) => (s <= 0 ? 1 : ease(f, s, d)) * (1 - ease(f, e - 7, 7));
type Win = { s?: number; e?: number };

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    {children}
  </svg>
);

const Ln: React.FC<{ a: P; b: P; c?: string; w?: number; op?: number; dash?: string; gd?: number } & Win> = ({ a, b, c = INK, w = 6, op = 1, dash, gd = 0, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const t = gd ? ease(f, s, gd) : 1;
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * t} y2={a[1] + (b[1] - a[1]) * t} stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op * win(f, s, e, 6)} />;
};
const Pg: React.FC<{ p: P[]; fill?: string; fo?: number; stroke?: string; w?: number; dash?: string; dx?: number; dy?: number } & Win> = ({ p, fill = 'none', fo = 0.3, stroke, w = 5, dash, dx = 0, dy = 0, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const v = win(f, s, e, 10);
  return <polygon points={pts(p)} transform={`translate(${dx} ${dy})`} fill={fill} fillOpacity={fo * v} stroke={stroke ?? 'none'} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} strokeOpacity={v} />;
};
const Dt: React.FC<{ p: P; r?: number; c?: string } & Win> = ({ p, r = 11, c = VIO, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * (s <= 0 ? 1 : Math.min(1.15, pop(f, s)))} fill={c} opacity={win(f, s, e, 4)} />;
};
const Ring: React.FC<{ p: P; c?: string; r?: number } & Win> = ({ p, c = AMB, r = 28, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return <circle cx={p[0]} cy={p[1]} r={r + 6 * Math.sin((f - s) / 5)} fill="none" stroke={c} strokeWidth={6} opacity={win(f, s, e, 6)} />;
};
const Tx: React.FC<{ p: P; c?: string; size?: number; children: React.ReactNode } & Win> = ({ p, c = INK, size = 50, s = 0, e = INF, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return (
    <text x={p[0]} y={p[1]} fontSize={size} fontWeight={900} fill={c} textAnchor="middle" dominantBaseline="central" opacity={win(f, s, e, 8)}
      style={{ paintOrder: 'stroke', stroke: BG, strokeWidth: 9, strokeLinejoin: 'round' }}>
      {children}
    </text>
  );
};
/** Equal-length tick across the middle of a segment. */
const Tk: React.FC<{ a: P; b: P; c?: string } & Win> = ({ a, b, c = VIO, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const nx = (-dy / L) * 14, ny = (dx / L) * 14;
  return <line x1={mx - nx} y1={my - ny} x2={mx + nx} y2={my + ny} stroke={c} strokeWidth={6} strokeLinecap="round" opacity={win(f, s, e, 8)} />;
};
/** Right-angle mark with its corner at v, opening toward (qx, qy). */
const RA: React.FC<{ v: P; qx?: number; qy?: number; d?: number; c?: string } & Win> = ({ v, qx = -1, qy = 1, d = 28, c = INK, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return <polyline points={`${v[0] + qx * d},${v[1]} ${v[0] + qx * d},${v[1] + qy * d} ${v[0]},${v[1] + qy * d}`} fill="none" stroke={c} strokeWidth={5} opacity={win(f, s, e, 8)} />;
};
const Chev: React.FC<{ p: P; c: string } & Win> = ({ p, c, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return <polyline points={`${p[0] - 10},${p[1] - 16} ${p[0] + 10},${p[1]} ${p[0] - 10},${p[1] + 16} ${p[0] + 14},${p[1] - 16} ${p[0] + 34},${p[1]} ${p[0] + 14},${p[1] + 16}`} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" opacity={win(f, s, e, 8)} />;
};
const Cross: React.FC<{ p: P; size?: number } & Win> = ({ p, size = 70, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const k = size / 2 * Math.min(1.1, pop(f, s));
  return (
    <g stroke={RED} strokeWidth={size / 5} strokeLinecap="round" opacity={win(f, s, e, 4)}>
      <line x1={p[0] - k} y1={p[1] - k} x2={p[0] + k} y2={p[1] + k} />
      <line x1={p[0] + k} y1={p[1] - k} x2={p[0] - k} y2={p[1] + k} />
    </g>
  );
};

// ---------- text blocks ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end = INF, size = 54, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: win(f, start, end, 10), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
type Part = [string, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 54, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 50, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: win(f, start, end, 6), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: win(f, start, end, 10) }}>{children}</div>
  );
};
const Box: React.FC<{ x: number; y: number; w: number; start: number; color: string; size?: number; end?: number; children: React.ReactNode }> = ({ x, y, w, start, color, size = 46, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '14px 30px', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, fontSize: size, fontWeight: 800, color: C.ink, lineHeight: 1.25, opacity: win(f, start, end, 10), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Glow: React.FC<{ on: number; off?: number; children: React.ReactNode }> = ({ on, off = INF, children }) => {
  const f = useCurrentFrame();
  const g = Math.sin(Math.PI * cl((f - on) / 40)) * (f < off ? 1 : 0);
  return <g style={{ filter: `drop-shadow(0 0 ${Math.round(14 * g)}px rgba(123,97,255,${0.9 * g}))` }}>{children}</g>;
};

// ---------- the main figure (36 px per unit) ----------
type FigProps = { fill?: number; shape?: number; ac?: number; bd?: number; ra?: number; mn?: number; fillC?: string; acW?: number; bdW?: number };
const Fig: React.FC<FigProps> = ({ fill = 0.16, shape = 1, ac = 1, bd = 1, ra = 0, mn = 1, fillC = GRN, acW = 7, bdW = 7 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <polygon points={pts(QUAD)} fill={fillC} fillOpacity={fill} stroke={INK} strokeWidth={6} strokeLinejoin="round" strokeOpacity={shape} />
      <Ln a={A} b={Cc} c={GRN} w={acW} op={ac} />
      <Ln a={B} b={D} c={AMB} w={bdW} op={bd} />
      <RA v={X} s={ra} />
      <Ln a={M} b={N} c={VIO} w={7} op={mn} />
      <Tx p={[312, 478]} c={VIO} size={52} s={0} e={mn > 0 ? INF : 0}>13</Tx>
      {f >= 0 && <><Dt p={M} s={0} /><Dt p={N} s={0} /></>}
      <Tx p={[56, 526]} size={54} c={INK}>A</Tx>
      <Tx p={[388, 232]} size={54} c={INK}>B</Tx>
      <Tx p={[1012, 526]} size={54} c={INK}>C</Tx>
      <Tx p={[388, 682]} size={54} c={INK}>D</Tx>
    </>
  );
};

// ---------- choices ----------
const CHOICES = ['60', '120', '144', '169', '240'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; start?: number; size?: number; bad?: number[]; good?: number; wrap?: boolean }> = ({ x, y, pulses = [], start = 0, size = 48, bad = [], good = INF, wrap = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexWrap: wrap ? 'wrap' : 'nowrap', width: wrap ? 640 : undefined, gap: 14, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * cl((f - pulses[i]) / 26));
        const isBad = f >= (bad[i] ?? INF);
        const isGood = i === 1 && f >= good;
        const bg = isBad ? RED : isGood ? OK : C.card;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, background: bg, color: isBad || isGood ? '#fff' : C.ink, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: isBad || isGood ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            {c}
            {isBad && (
              <svg width={34} height={34} viewBox="0 0 34 34"><path d="M6 6 L28 28 M28 6 L6 28" stroke="#fff" strokeWidth={6} strokeLinecap="round" /></svg>
            )}
          </div>
        );
      })}
    </div>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const I: React.FC<{ children: React.ReactNode }> = ({ children }) => <i>{children}</i>;
const QCard: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      Convex quadrilateral <I>ABCD</I> has {mk(g(0), 'perpendicular diagonals whose lengths add up to 34')}. {mk(g(1), <>The segment joining the midpoints of <I>AB</I> and <I>CD</I> has length 13</>)}. What is the {mk(g(2), <>area of <I>ABCD</I></>)}?
    </div>
  );
};
const R2 = (s: Scene, i: number, t = 0) => at(s, i, t);
const EL = (s: Scene, i: number) => at(s, i, 1);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = 1 + 0.04 * Math.sin(Math.PI * cl((f - R2(scene, 1, 0.1)) / 40));
  return (
    <>
      <Svg>
        <g transform={`translate(${(1 - p) * 532} ${(1 - p) * 448}) scale(${p})`}>
          <Fig ra={0} />
        </g>
        <Cross p={[1700, 440]} size={150} s={R2(scene, 0, 0.7)} />
        <Tx p={[560, 440]} c={VIO} size={110} s={R2(scene, 1, 0.1)}>?</Tx>
      </Svg>
      <Label x={1080} y={320} start={R2(scene, 0, 0.45)} size={190} weight={900}>240?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, t = 0.5) => R2(scene, i, t);
  const m = [w(0, 0.55), w(1, 0.2), w(2, 0.3)];
  const pulses = [w(3, 0.2), w(3, 0.35), w(3, 0.5), w(3, 0.65), w(3, 0.85)];
  const f = useCurrentFrame();
  const dm = ease(f, R2(scene, 1, 0.1), 10);
  return (
    <>
      <Svg>
        <Fig ra={0} mn={0} acW={7 + 5 * Math.sin(Math.PI * cl((f - w(0, 0.3)) / 40))} bdW={7 + 5 * Math.sin(Math.PI * cl((f - w(0, 0.3)) / 40))} />
        <rect x={0} y={0} width={0} height={0} fill="none" opacity={dm} />
        <Tk a={A} b={M} s={w(1, 0.25)} /><Tk a={M} b={B} s={w(1, 0.25)} />
        <Tk a={Cc} b={N} s={w(1, 0.45)} /><Tk a={N} b={D} s={w(1, 0.45)} />
        <Ln a={M} b={N} c={VIO} w={7} s={w(1, 0.55)} gd={16} />
        <Tx p={[312, 478]} c={VIO} size={52} s={w(1, 0.75)}>13</Tx>
        <Pg p={QUAD} fill={VIO} fo={0.2} s={w(2, 0.2)} e={w(3, 0)} />
        <Tx p={[560, 440]} c={VIO} size={110} s={w(2, 0.25)} e={w(3, 0)}>?</Tx>
      </Svg>
      <QCard x={RX} y={110} w={840} m={m} />
      <ChoiceRow x={RX} y={620} pulses={pulses} start={w(3, 0.1)} wrap />
      <Chip x={100} y={740} start={w(0, 0.6)} color={GRN} size={50}>AC + BD = 34</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = R2(scene, 0, 0.1);
  const sc = 1 + 0.9 * Math.sin(Math.PI * cl((f - s0) / 40));
  const glow = Math.sin(Math.PI * cl((f - R2(scene, 0, 0.5)) / 50));
  const mp = Math.sin(Math.PI * cl((f - R2(scene, 2, 0.1)) / 50));
  return (
    <>
      <Svg>
        <Fig ra={999999} mn={0} />
        <g transform={`translate(${X[0]} ${X[1]}) scale(${sc}) translate(${-X[0]} ${-X[1]})`}><RA v={X} s={0} /></g>
        <polygon points={pts(QUAD)} fill="none" stroke={VIO} strokeWidth={14} opacity={0.6 * glow} strokeLinejoin="round" />
        <Ln a={M} b={N} c={VIO} w={7 + 8 * mp} />
        <Tx p={[312, 478]} c={VIO} size={52}>13</Tx>
      </Svg>
      <Eq x={RX} y={130} tex={T`AC+BD=34`} start={R2(scene, 1, 0.1)} />
      <Eq x={RX} y={250} tex={T`AC=\,?`} start={R2(scene, 1, 0.45)} color={GRN} />
      <Eq x={RX} y={370} tex={T`BD=\,?`} start={R2(scene, 1, 0.7)} color={AMB} />
      <Eq x={RX} y={520} tex={T`13=\,?`} start={R2(scene, 2, 0.45)} color={VIO} />
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Svg><Fig /></Svg>
    <Box x={RX} y={110} w={840} start={0} color={VIO} size={48}>Perpendicular diagonals total 34, midpoint segment 13. Area?</Box>
    <ChoiceRow x={90} y={740} />
    <Countdown scene={scene} seconds={5} x={1480} y={580} tick={TICK} />
  </>
);

// ---------- solution 1: the third midpoint ----------
const Half: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = R2;
  const sc = (a: number, b: number) => 1 - 0.5 * ease(f, a, b - a);
  const s1 = sc(L(scene, 2, 0.12), L(scene, 2, 0.55));
  const s2 = sc(L(scene, 4, 0.45), L(scene, 4, 0.8));
  const ABC: P[] = [A, B, Cc], BCD: P[] = [B, Cc, D];
  const grow = (pp: P[], about: P, s: number) => pp.map((p) => [about[0] + (p[0] - about[0]) * s, about[1] + (p[1] - about[1]) * s] as P);
  const copy1 = grow(ABC, B, s1), copy2 = grow(BCD, Cc, s2);
  const mid = L(scene, 0, 0.4);
  return (
    <>
      <Svg>
        <Pg p={ABC} fill={GRN} fo={0.18} s={L(scene, 1, 0.1)} e={L(scene, 4, 0)} />
        <Pg p={BCD} fill={AMB} fo={0.2} s={L(scene, 4, 0.05)} />
        <Fig bd={f < L(scene, 1, 0.1) ? 1 : 1 - 0.65 * ease(f, L(scene, 1, 0.1), 12) + 0.65 * ease(f, L(scene, 4, 0), 12)} mn={0.4} />
        <Ring p={M} c={VIO} s={L(scene, 0, 0.05)} e={L(scene, 0, 0.55)} />
        <Ring p={N} c={VIO} s={L(scene, 0, 0.05)} e={L(scene, 0, 0.55)} />
        <Dt p={K} s={mid} />
        <Tk a={B} b={K} s={mid + 8} /><Tk a={K} b={Cc} s={mid + 8} />
        <Ln a={M} b={K} c={GRN} w={9} s={L(scene, 1, 0.45)} gd={16} />
        <Pg p={copy1} fo={0.1} fill={GRN} stroke={GRN} dash="14 10" w={5} s={L(scene, 2, 0.1)} e={L(scene, 4, 0.1)} />
        <Chev p={[800, 520]} c={GRN} s={L(scene, 3, 0.3)} /><Chev p={[540, 394]} c={GRN} s={L(scene, 3, 0.3)} />
        <Ln a={K} b={N} c={AMB} w={9} s={L(scene, 4, 0.2)} gd={16} />
        <Pg p={copy2} fo={0.1} fill={AMB} stroke={AMB} dash="14 10" w={5} s={L(scene, 4, 0.4)} />
      </Svg>
      <Eq x={RX} y={160} tex={T`\text{top segment}=\dfrac12\cdot AC`} start={L(scene, 3, 0.45)} />
      <Eq x={RX} y={330} tex={T`\text{side segment}=\dfrac12\cdot BD`} start={L(scene, 4, 0.7)} />
    </>
  );
};

const Tri: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = R2;
  const slide = ease(f, L(scene, 0, 0.2), 28);
  const raPos = lerp(X, K, slide);
  return (
    <>
      <Svg>
        <Fig bd={0.45} ac={0.45} mn={1} />
        <Ln a={M} b={K} c={GRN} w={9} />
        <Ln a={K} b={N} c={AMB} w={9} />
        <Dt p={K} />
        <Pg p={[M, K, N]} fill={VIO} fo={0.35} s={L(scene, 1, 0.25)} />
        <RA v={raPos} s={L(scene, 0, 0.1)} c={RED} />
        <Tx p={[460, 350]} c={GRN} size={54} s={L(scene, 5, 0.5)}>12</Tx>
        <Tx p={[736, 484]} c={AMB} size={54} s={L(scene, 5, 0.5)}>5</Tx>
      </Svg>
      <Eq x={RX} y={110} tex={T`\tfrac12 AC+\tfrac12 BD=\tfrac12\cdot 34`} start={L(scene, 2, 0.25)} size={50} />
      <Eq x={RX} y={230} tex={T`\text{legs add to }17`} start={L(scene, 2, 0.65)} color={VIO} />
      <Chip x={RX} y={370} start={L(scene, 3, 0.55)} color={VIO} size={54}>5, 12, 13</Chip>
      <Eq x={RX} y={500} tex={T`5^2+12^2=25+144=169=13^2`} start={L(scene, 4, 0.45)} size={48} />
      <Eq x={RX} y={630} tex={T`5+12=17`} start={L(scene, 5, 0.3)} color={VIO} />
      <Label x={RX + 330} y={640} start={L(scene, 5, 0.45)} size={56} color={OK}>✓</Label>
    </>
  );
};

const Area1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = R2;
  const sl = Math.sin(Math.PI * cl((f - L(scene, 1, 0.35)) / 70)) * 10;
  const hide = ease(f, 0, 10);
  const end = EL(scene, 4);
  return (
    <>
      <Svg>
        <Fig fill={0} shape={f >= L(scene, 1, 0.1) ? 0 : 1} ac={1} bd={f >= L(scene, 0, 0.1) ? 1 : 0.45} mn={0} />
        <Pg p={[M, K, N]} fill={VIO} fo={0.35 * (1 - hide)} />
        <Pg p={[A, B, Cc]} fill={GRN} fo={0.2} dy={-sl} stroke={INK} w={6} s={L(scene, 1, 0.1)} />
        <Pg p={[A, D, Cc]} fill={VIO} fo={0.2} dy={sl} stroke={INK} w={6} s={L(scene, 1, 0.1)} />
        <Ln a={A} b={Cc} c={GRN} w={7 + 5 * Math.sin(Math.PI * cl((f - L(scene, 2, 0.15)) / 50))} />
        <Ln a={B} b={X} c={AMB} w={11} s={L(scene, 2, 0.45)} op={0.9} />
        <Ln a={X} b={D} c={'#f7c46a'} w={11} s={L(scene, 2, 0.6)} />
        <path d="M 356 268 q -12 0 -12 12 L 344 438 q 0 10 -12 10 q 12 0 12 10 L 344 616 q 0 12 12 12" fill="none" stroke={AMB} strokeWidth={6} strokeLinecap="round" opacity={ease(f, L(scene, 2, 0.75), 10)} />
        <Tx p={[452, 574]} c={AMB} size={54} s={L(scene, 0, 0.5)} e={L(scene, 2, 0.7)}>10</Tx>
        <Tx p={[290, 448]} c={AMB} size={54} s={L(scene, 2, 0.8)}>10</Tx>
        <Tx p={[820, 490]} c={GRN} size={54} s={L(scene, 0, 0.7)} e={L(scene, 2, 0.1)}>24</Tx>
        <Tx p={[740, 490]} c={GRN} size={54} s={L(scene, 2, 0.12)}>base 24</Tx>
        <Dt p={M} c={'#b8a9ff'} s={0} e={1} />
      </Svg>
      <Eq x={RX} y={90} tex={T`2\times 5=10`} start={L(scene, 0, 0.1)} color={AMB} />
      <Eq x={RX} y={185} tex={T`2\times 12=24`} start={L(scene, 0, 0.4)} color={GRN} />
      <Eq x={RX} y={280} tex={T`10+24=34\;\checkmark`} start={L(scene, 0, 0.7)} />
      <Eq x={RX} y={385} tex={T`\dfrac12\times 24\times 10`} start={L(scene, 3, 0.4)} />
      <Eq x={RX} y={515} tex={T`=120`} start={L(scene, 4, 0.35)} color={OK} size={90} />
      <ChoiceRow x={RX} y={665} start={end - 30} good={end - 2} wrap />
      <Badge x={1720} y={480} value="120" start={end} />
      <Chime start={end} />
      <Confetti x={1720} y={480} start={end} seed={4} />
    </>
  );
};

// ---------- solution 2: the square ----------
const TRI0: P[] = [[300, 160], [732, 160], [732, 340]]; // M, K, N slid by (56, -234)
const CEN = '426 466';
const SQ: P[] = [[120, 160], [732, 160], [732, 772], [120, 772]];
const HOLE: P[] = [[300, 160], [732, 340], [552, 772], [120, 592]];
const TriArt: React.FC<{ rot: number; op?: number; dx?: number; dy?: number; sw?: number }> = ({ rot, op = 1, dx = 0, dy = 0, sw = 8 }) => (
  <g transform={`translate(${dx} ${dy}) rotate(${rot} ${CEN})`} opacity={op}>
    <polygon points={pts(TRI0)} fill={VIO} fillOpacity={0.3} stroke="none" />
    <line x1={300} y1={160} x2={732} y2={160} stroke={GRN} strokeWidth={sw} strokeLinecap="round" />
    <line x1={732} y1={160} x2={732} y2={340} stroke={AMB} strokeWidth={sw} strokeLinecap="round" />
    <line x1={300} y1={160} x2={732} y2={340} stroke={VIO} strokeWidth={sw} strokeLinecap="round" />
  </g>
);
/** The big square with its four triangles: n copies shown (1..4). */
const SqArt: React.FC<{ n?: number; hole?: number; sw?: number }> = ({ n = 4, hole = 0, sw = 8 }) => (
  <>
    <polygon points={pts(SQ)} fill="#fff" stroke={INK} strokeWidth={5} />
    <polygon points={pts(HOLE)} fill={GRN} fillOpacity={hole} />
    {[0, 90, 180, 270].slice(0, n).map((r) => <TriArt key={r} rot={r} sw={sw} />)}
  </>
);
const Sq1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = R2;
  const fade = 1 - ease(f, L(scene, 0, 0.4), 14);
  const slide = ease(f, L(scene, 1, 0.12), 26);
  const cp = (k: number, s: number) => ease(f, s, 14) * 90 + 90 * (k - 1); // rotation of copy k while it appears
  const c1 = L(scene, 1, 0.5), c2 = L(scene, 1, 0.68), c3 = L(scene, 1, 0.86);
  const sqOn = ease(f, L(scene, 1, 0), 12);
  const inset = ease(f, L(scene, 4, 0.05), 12) * (1 - ease(f, L(scene, 5, 0), 10));
  const IC: P = [1400, 330], IK = 2.6, IR = 230;
  const a1 = (22.62 * Math.PI) / 180, a2 = (112.62 * Math.PI) / 180;
  const arc = (r: number, t0: number, t1: number) => `M ${300 + r * Math.cos(t0)} ${160 + r * Math.sin(t0)} A ${r} ${r} 0 0 1 ${300 + r * Math.cos(t1)} ${160 + r * Math.sin(t1)}`;
  const u1: P = [Math.cos(a1), Math.sin(a1)], u2: P = [Math.cos(a2), Math.sin(a2)];
  const d = 46;
  const hc = [HOLE[0], HOLE[1], HOLE[2], HOLE[3]];
  const lab = (i: number): P => {
    const a = hc[i], b = hc[(i + 1) % 4];
    const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    return lerp(m, [426, 466], 0.2);
  };
  return (
    <>
      <Svg>
        <g opacity={fade}>
          <Fig bd={0.4} ac={0.4} mn={1} fill={0.1} />
        </g>
        <g transform="translate(0 40)">
        <g opacity={sqOn}>
          <polygon points={pts(SQ)} fill="#fff" stroke={INK} strokeWidth={5} />
          <polygon points={pts(HOLE)} fill={GRN} fillOpacity={0.14 * ease(f, L(scene, 3, 0.1), 12)} stroke={INK} strokeWidth={4} strokeOpacity={ease(f, L(scene, 3, 0.1), 12)} />
        </g>
        <TriArt rot={0} dx={-56 * (1 - slide)} dy={194 * (1 - slide)} />
        {f >= c1 && <TriArt rot={cp(1, c1) + 0} op={ease(f, c1, 6)} />}
        {f >= c2 && <TriArt rot={90 + ease(f, c2, 14) * 90} op={ease(f, c2, 6)} />}
        {f >= c3 && <TriArt rot={180 + ease(f, c3, 14) * 90} op={ease(f, c3, 6)} />}
        <Ln a={[120, 156]} b={[300, 156]} c={AMB} w={7} s={L(scene, 2, 0.1)} e={L(scene, 2, 0.6)} />
        <Ln a={[300, 156]} b={[732, 156]} c={GRN} w={7} s={L(scene, 2, 0.1)} e={L(scene, 2, 0.6)} />
        <Ln a={[120, 148]} b={[732, 148]} c={INK} w={7} s={L(scene, 2, 0.65)} />
        <Tx p={[210, 124]} c={AMB} size={44} s={L(scene, 2, 0.2)} e={L(scene, 2, 0.6)}>short leg</Tx>
        <Tx p={[516, 124]} c={GRN} size={44} s={L(scene, 2, 0.35)} e={L(scene, 2, 0.6)}>long leg</Tx>
        <Tx p={[426, 120]} c={INK} size={54} s={L(scene, 2, 0.7)}>17</Tx>
        <Tx p={lerp([312, 438], [368, 244], slide)} c={VIO} size={52} s={0} e={L(scene, 1, 0.9)}>13</Tx>
        <Tx p={[460, 310]} c={GRN} size={54} s={0} e={L(scene, 0, 0.55)}>12</Tx>
        <Tx p={[736, 444]} c={AMB} size={54} s={0} e={L(scene, 0, 0.55)}>5</Tx>
        {[0, 1, 2, 3].map((i) => <Tx key={i} p={lab(i)} c={VIO} size={50} s={L(scene, 3, 0.25 + 0.1 * i)}>13</Tx>)}
        <Tx p={[426, 466]} c={INK} size={56} s={L(scene, 3, 0.7)} e={L(scene, 4, 0.75)}>square?</Tx>
        <Tx p={[426, 466]} c={OK} size={56} s={L(scene, 4, 0.78)} e={L(scene, 5, 0.5)}>square!</Tx>
        {inset > 0.01 && (
          <g opacity={inset}>
            <defs><clipPath id="zc"><circle cx={IC[0]} cy={IC[1]} r={IR} /></clipPath></defs>
            <circle cx={IC[0]} cy={IC[1]} r={IR} fill="#fff" />
            <g clipPath="url(#zc)">
              <g transform={`translate(${IC[0]} ${IC[1] - 120}) scale(${IK}) translate(-300 -160)`}>
                <SqArt hole={0.14} sw={3} />
                {f >= L(scene, 4, 0.3) && <path d={arc(60, 0, a1)} fill="none" stroke={C.blue} strokeWidth={4} />}
                {f >= L(scene, 4, 0.3) && <path d={arc(60, a2, Math.PI)} fill="none" stroke={'#e255a1'} strokeWidth={4} />}
                {f >= L(scene, 4, 0.7) && <polyline points={`${300 + d * u1[0]},${160 + d * u1[1]} ${300 + d * (u1[0] + u2[0])},${160 + d * (u1[1] + u2[1])} ${300 + d * u2[0]},${160 + d * u2[1]}`} fill="none" stroke={INK} strokeWidth={4} />}
              </g>
            </g>
            <circle cx={IC[0]} cy={IC[1]} r={IR} fill="none" stroke={VIO} strokeWidth={8} />
          </g>
        )}
        <Ring p={[300, 160]} c={VIO} r={36} s={L(scene, 4, 0.05)} e={L(scene, 5, 0)} />
        </g>
      </Svg>
      <Eq x={RX} y={640} tex={T`\text{sharp}+\text{sharp}=90^\circ`} start={L(scene, 4, 0.4)} end={L(scene, 5, 0)} size={50} />
      <Eq x={RX} y={730} tex={T`180^\circ-90^\circ=90^\circ`} start={L(scene, 4, 0.65)} end={L(scene, 5, 0)} size={50} />
      <Eq x={RX} y={220} tex={T`4\text{ triangles}=17^2-13^2`} start={L(scene, 5, 0.3)} size={58} />
      <EqSplit x={RX} y={400} parts={[[T`289-169=`, L(scene, 6, 0.2)], [T`120`, L(scene, 6, 0.75)]]} size={70} lastColor={OK} />
    </>
  );
};

const Match: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = R2;
  const boxOn = ease(f, L(scene, 0, 0.5), 14);
  const shapeOff = 1 - ease(f, L(scene, 3, 0), 14);
  const rects: [P, P][] = [[[100, 268], [388, 520]], [[388, 268], [964, 520]], [[100, 520], [388, 628]], [[388, 520], [964, 628]]];
  const quadTri: P[][] = [[A, B, X], [B, Cc, X], [Cc, D, X], [D, A, X]];
  // middle lines: four 432 x 180 rectangles; one diagonal in each -> 8 triangles
  const mr: [number, number][] = [[100, 268], [532, 268], [100, 448], [532, 448]];
  const tris: P[][] = mr.flatMap(([x, y]) => [
    [[x, y], [x + 432, y], [x + 432, y + 180]] as P[],
    [[x, y], [x, y + 180], [x + 432, y + 180]] as P[],
  ]);
  const t0 = L(scene, 3, 0.35), dt = (EL(scene, 3) - t0 - 20) / 8;
  const cnt = f < t0 ? 0 : Math.min(8, Math.floor((f - t0) / dt) + 1);
  return (
    <>
      <Svg>
        <rect x={100} y={268} width={864} height={360} fill="#fff" fillOpacity={0.8 * boxOn} stroke={INK} strokeWidth={4} strokeDasharray="12 8" strokeOpacity={boxOn * (1 - ease(f, L(scene, 3, 0.3), 10) * 0.6)} />
        <g opacity={shapeOff}>
          {quadTri.map((t, i) => <Pg key={i} p={t} fill={GRN} fo={0.32} s={L(scene, 1, 0.25 + 0.15 * i)} />)}
          <Fig fill={0.12} mn={0} bd={0.7} ac={0.7} />
        </g>
        <g opacity={shapeOff}>
          {rects.map(([a, b], i) => <rect key={i} x={a[0]} y={a[1]} width={b[0] - a[0]} height={b[1] - a[1]} fill="none" stroke={INK} strokeWidth={3} opacity={ease(f, L(scene, 1, 0.1), 10) * (1 - ease(f, L(scene, 3, 0), 10))} />)}
        </g>
        <Ln a={[532, 268]} b={[532, 628]} c={INK} w={5} s={L(scene, 3, 0.1)} gd={14} />
        <Ln a={[100, 448]} b={[964, 448]} c={INK} w={5} s={L(scene, 3, 0.15)} gd={14} />
        {tris.map((t, i) => (
          <g key={i}>
            <Pg p={t} fill={i % 2 ? VIO : GRN} fo={0.3} stroke={INK} w={3} s={Math.round(t0 + dt * i)} />
          </g>
        ))}
        {mr.map(([x, y], i) => <Tx key={i} p={[x + 216, y + 90]} c={INK} size={48} s={L(scene, 3, 0.2 + 0.05 * i)}>{`long × short`}</Tx>)}
      </Svg>
      <Eq x={RX} y={120} tex={T`\text{shape}=\tfrac12\,\text{box}`} start={L(scene, 2, 0.3)} />
      <Label x={RX} y={225} start={L(scene, 3, 0.4)} size={92} color={VIO} weight={900}>{cnt > 0 ? `×${cnt} triangle${cnt > 1 ? 's' : ''}` : ''}</Label>
      <Eq x={RX} y={380} tex={T`\tfrac12\times 8=4\text{ triangles}`} start={L(scene, 4, 0.2)} size={54} />
      <Svg>
        <g opacity={ease(f, L(scene, 4, 0.35), 12)} transform="translate(1660 160) scale(0.28) translate(-120 -160)">
          <SqArt />
        </g>
        <g opacity={ease(f, L(scene, 5, 0.1), 12)}>
          <polygon points="1100,700 1300,700 1100,590" fill={VIO} fillOpacity={0.3} stroke={VIO} strokeWidth={6} strokeLinejoin="round" />
          <rect x={1560} y={560} width={160} height={160} fill={GRN} fillOpacity={0.2} stroke={GRN} strokeWidth={6} />
        </g>
      </Svg>
      <Label x={1200} y={720} start={L(scene, 5, 0.15)} size={48} center>nice triangle</Label>
      <Label x={1640} y={740} start={L(scene, 5, 0.6)} size={48} center color={GRN}>no nice legs</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = R2;
  const bad = [L(scene, 2, 0.3), INF, L(scene, 4, 0.3), L(scene, 3, 0.3), L(scene, 0, 0.3)];
  const t = (i: number) => L(scene, i, 0);
  // tilted square drawn in the panel at 0.45 scale
  const TS = HOLE.map((p) => [p[0] * 0.45 + 1130 - 54, p[1] * 0.45 + 440 - 72] as P);
  const k = (i: number) => ease(f, L(scene, i, 0.2), 12);
  return (
    <>
      <Svg>
        <Pg p={[[100, 268], [964, 268], [964, 628], [100, 628]]} fill={AMB} fo={0.22} s={t(0)} e={t(1)} />
        <Pg p={[[100, 268], [964, 268], [964, 628], [100, 628]]} fill="none" stroke={INK} w={4} dash="12 8" s={t(0)} e={t(2)} />
        <Fig fill={f >= t(1) && f < t(2) ? 0.4 : 0.12} fillC={f >= t(1) && f < t(2) ? GRN : GRN} />
        <Pg p={[M, K, N, Lq]} fill={RED} fo={0.22} stroke={RED} w={6} s={t(2)} e={t(3)} />
        {[K, Lq].map((p, i) => <Dt key={i} p={p} s={t(2) + 4 + i * 4} e={t(3)} />)}
        <Tx p={[460, 350]} c={RED} size={54} s={t(2) + 14} e={t(3)}>12</Tx>
        <Tx p={[736, 484]} c={RED} size={54} s={t(2) + 18} e={t(3)}>5</Tx>
        <g opacity={k(3) * (1 - ease(f, t(4), 10))}>
          <polygon points={pts(TS)} fill={RED} fillOpacity={0.2} stroke={RED} strokeWidth={6} />
          <Tx p={[(TS[0][0] + TS[1][0]) / 2 + 46, (TS[0][1] + TS[1][1]) / 2 - 20]} c={RED} size={50}>13</Tx>
        </g>
        <g opacity={k(5)}>
          <polygon points="1100,600 1360,600 1360,340" fill="none" />
        </g>
        {f >= t(5) && (
          <g opacity={ease(f, t(5), 10)}>
            <polygon points="1090,610 1330,610 1330,370" fill={RED} fillOpacity={0.2} stroke={RED} strokeWidth={6} strokeLinejoin="round" />
            <RA v={[1330, 610]} qx={-1} qy={-1} d={26} c={INK} />
            <Tx p={[1210, 650]} c={INK} size={48}>8.5</Tx>
            <Tx p={[1385, 490]} c={INK} size={48}>8.5</Tx>
          </g>
        )}
      </Svg>
      <ChoiceRow x={RX} y={110} wrap bad={bad} start={0} />
      <Eq x={RX} y={320} tex={T`10\times 24=240`} start={L(scene, 0, 0.5)} end={t(2)} />
      <Eq x={RX} y={440} tex={T`\tfrac12\times 240`} start={L(scene, 1, 0.1)} end={t(2)} />
      <Eq x={RX} y={320} tex={T`5\times 12=60`} start={L(scene, 2, 0.5)} end={t(3)} />
      <Eq x={RX} y={320} tex={T`13\times 13=169`} start={L(scene, 3, 0.5)} end={t(4)} />
      <Eq x={RX} y={320} tex={T`17+17=34`} start={L(scene, 4, 0.45)} end={t(5)} />
      <Eq x={RX} y={440} tex={T`\tfrac12\times 17\times 17=144.5\approx 144`} start={L(scene, 4, 0.7)} end={t(5)} size={48} />
      <Eq x={RX} y={710} tex={T`\sqrt{8.5^2+8.5^2}\approx 12.02\ne 13`} start={L(scene, 5, 0.3)} size={48} />
    </>
  );
};

// ---------- variant ----------
const VA: P = [100, 520], VB: P = [420, 315], VC: P = [940, 520], VD: P = [420, 627];
const VM: P = [260, 418], VN: P = [680, 574], VK: P = [680, 418];
const VFig: React.FC<{ seg?: number; label?: number }> = ({ seg = 0, label = INF }) => (
  <>
    <polygon points={pts([VA, VB, VC, VD])} fill={GRN} fillOpacity={0.16} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <Ln a={VA} b={VC} c={GRN} w={7} />
    <Ln a={VB} b={VD} c={AMB} w={7} />
    <RA v={[420, 520]} />
    <Dt p={VM} s={seg} /><Dt p={VN} s={seg} />
    <Ln a={VM} b={VN} c={VIO} w={7} s={seg} gd={16} />
    <Tx p={[322, 474]} c={VIO} size={52} s={label}>7</Tx>
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const L = R2;
  return (
    <>
      <Svg><VFig seg={L(scene, 1, 0.55)} label={L(scene, 1, 0.75)} /></Svg>
      <Chip x={RX} y={120} start={L(scene, 0, 0.6)} color={GRN} size={56}>total 18</Chip>
      <Chip x={RX} y={270} start={L(scene, 1, 0.75)} color={VIO} size={56}>segment 7</Chip>
      <Eq x={RX} y={420} tex={T`\text{area}=\,?`} start={L(scene, 2, 0.2)} size={64} />
      <Chip x={RX} y={570} start={L(scene, 2, 0.7)} color={AMB} size={50} soft>legs: not whole</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Svg><VFig seg={0} label={0} /></Svg>
    <Box x={RX} y={110} w={840} start={0} color={VIO} size={48}>Diagonals total 18, midpoint segment 7. Area?</Box>
    <Countdown scene={scene} seconds={5} x={1480} y={580} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = R2;
  const end = EL(scene, 2);
  const u = 40, x0 = 1180, y0 = 270, S = 9 * u;
  const s = 2.44 * u;
  const sqp: P[] = [[x0, y0], [x0 + S, y0], [x0 + S, y0 + S], [x0, y0 + S]];
  const hole: P[] = [[x0 + s, y0], [x0 + S, y0 + s], [x0 + S - s, y0 + S], [x0, y0 + S - s]];
  const f = useCurrentFrame();
  const on = ease(f, L(scene, 1, 0.1), 12);
  return (
    <>
      <Svg>
        <VFig seg={0} label={0} />
        <Pg p={[VM, VK, VN]} fill={VIO} fo={0.35} s={L(scene, 0, 0.3)} />
        <Dt p={VK} s={L(scene, 0, 0.1)} />
        <Ln a={VM} b={VK} c={GRN} w={9} s={L(scene, 0, 0.2)} gd={14} />
        <Ln a={VK} b={VN} c={AMB} w={9} s={L(scene, 0, 0.25)} gd={14} />
        <g opacity={on}>
          <polygon points={pts(sqp)} fill="#fff" stroke={INK} strokeWidth={5} />
          <polygon points={pts(hole)} fill={GRN} fillOpacity={0.14} stroke={INK} strokeWidth={4} />
          {[[0, 0], [1, 1], [2, 2], [3, 3]].map(([r], i) => (
            <polygon key={i} points={pts([[x0 + s, y0], [x0 + S, y0], [x0 + S, y0 + s]])} fill={VIO} fillOpacity={0.3} stroke="none" transform={`rotate(${90 * r} ${x0 + S / 2} ${y0 + S / 2})`} />
          ))}
        </g>
        <Tx p={[x0 + S / 2, y0 - 36]} c={INK} size={52} s={L(scene, 1, 0.4)}>9</Tx>
        <Tx p={[x0 + S / 2 + 20, y0 + S / 2 - 40]} c={VIO} size={52} s={L(scene, 1, 0.65)}>7</Tx>
      </Svg>
      <Eq x={RX} y={120} tex={T`\text{legs add to }18\div 2=9`} start={L(scene, 0, 0.45)} size={50} />
      <EqSplit x={RX} y={670} parts={[[T`81-49=`, L(scene, 2, 0.1)], [T`32`, L(scene, 2, 0.6)]]} size={72} lastColor={OK} />
      <Badge x={1700} y={480} value="32" start={end} />
      <Chime start={end} />
      <Confetti x={1700} y={480} start={end} seed={9} />
      <Label x={RX} y={770} start={L(scene, 3, 0.2)} size={58} color={VIO}>diagonals = ? ;)</Label>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = R2;
  const a = ease(f, L(scene, 1, 0), 14);
  const g1 = Math.sin(Math.PI * cl((f - L(scene, 0, 0.25)) / 50));
  const g2 = Math.sin(Math.PI * cl((f - L(scene, 0, 0.55)) / 50));
  return (
    <>
      <Svg>
        <g opacity={1 - a}>
          <Fig fill={0.12} mn={0} acW={7 + 6 * g1} bdW={7 + 6 * g2} />
          <Dt p={K} s={0} />
          <Ln a={M} b={K} c={GRN} w={9} />
          <Ln a={K} b={N} c={AMB} w={9} />
        </g>
        <g opacity={a} transform="translate(100 160) scale(0.75) translate(-120 -160)">
          <SqArt hole={0.14} />
        </g>
      </Svg>
      <Label x={RX} y={150} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)} size={52} color={GRN}>half of AC</Label>
      <Label x={RX} y={250} start={L(scene, 0, 0.6)} end={L(scene, 1, 0)} size={52} color={AMB}>half of BD</Label>
      <Eq x={RX} y={200} tex={T`(\text{leg}+\text{leg})^2`} start={L(scene, 1, 0.2)} size={58} />
      <Eq x={RX} y={320} tex={T`-\,(\text{longest side})^2`} start={L(scene, 1, 0.45)} size={58} color={VIO} />
      <Eq x={RX} y={440} tex={T`=\text{area of }ABCD`} start={L(scene, 1, 0.7)} size={58} color={OK} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-half': Half,
  'sol1-triangle': Tri,
  'sol1-area': Area1,
  'sol2-square': Sq1,
  'sol2-match': Match,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the quadrilateral with perpendicular diagonals and the midpoint segment. No third midpoint, no answer.
const Tn = (p: P): P => [(p[0] - 100) * 0.62 + 30, (p[1] - 268) * 0.62 + 170];
export const Thumb: React.FC = () => {
  const q = QUAD.map(Tn);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Is That</span>, <span key="b" style={{ color: RED }}>Enough?</span>]}>
      <svg width={640} height={640} viewBox="0 0 640 640" style={{ overflow: 'visible' }}>
        <polygon points={pts(q)} fill={GRN} fillOpacity={0.2} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <line x1={Tn(A)[0]} y1={Tn(A)[1]} x2={Tn(Cc)[0]} y2={Tn(Cc)[1]} stroke={GRN} strokeWidth={11} strokeLinecap="round" />
        <line x1={Tn(B)[0]} y1={Tn(B)[1]} x2={Tn(D)[0]} y2={Tn(D)[1]} stroke={AMB} strokeWidth={11} strokeLinecap="round" />
        <RA v={Tn(X)} d={30} c={INK} />
        <line x1={Tn(M)[0]} y1={Tn(M)[1]} x2={Tn(N)[0]} y2={Tn(N)[1]} stroke={VIO} strokeWidth={12} strokeLinecap="round" />
        <circle cx={Tn(M)[0]} cy={Tn(M)[1]} r={14} fill={VIO} /><circle cx={Tn(N)[0]} cy={Tn(N)[1]} r={14} fill={VIO} />
        <text x={Tn([280, 476])[0]} y={Tn([280, 476])[1]} fontSize={54} fontWeight={900} fill={VIO} textAnchor="middle" dominantBaseline="central" style={{ paintOrder: 'stroke', stroke: BG, strokeWidth: 12 }}>13</text>
        <text x={320} y={590} fontSize={52} fontWeight={900} fill={INK} textAnchor="middle">diagonals: 34 total</text>
        <text x={Tn([545, 435])[0]} y={Tn([545, 435])[1]} fontSize={80} fontWeight={900} fill={VIO} textAnchor="middle" dominantBaseline="central">?</text>
      </svg>
    </ThumbFrame>
  );
};
export type { Scene };
