import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { interpolate } from 'remotion';

export const SLUG = '2026-12-01-three-friends-cafe';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const ANA = '#0cc281';
const BEN = '#7b61ff';
const CARA = '#f59e0b';
const PEOPLE = [ANA, BEN, CARA];
const NAMES = ['Ana', 'Ben', 'Cara'];
const OK = '#21c45d';
const RED = '#ef4343';
const MUT = C.muted;
const INK = C.ink;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- basic blocks ----------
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
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end = INF, size = 60, color = INK, center = false }) => {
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number }> = ({ x, y, value, start, r = 120 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 0.8, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};

const CheckMark: React.FC<{ x: number; y: number; start: number; end?: number; bad?: boolean; r?: number }> = ({ x, y, start, end = INF, bad = false, r = 30 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  return (
    <svg style={{ position: 'absolute', left: x - r, top: y - r, transform: `scale(${s})` }} width={2 * r} height={2 * r} viewBox="0 0 60 60">
      <circle cx={30} cy={30} r={30} fill={bad ? RED : OK} />
      {bad ? <path d="M18 18 L42 42 M42 18 L18 42" stroke="#fff" strokeWidth={7} strokeLinecap="round" /> : <path d="M15 31 L26 42 L45 20" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

// ---------- timeline figure T ----------
type BarSpec = { i: 0 | 1 | 2; u: number; from?: number; text?: string; hl?: number; hlEnd?: number; to?: number };
const ROW_Y = [300, 370, 440];
const TLX = (u: number, units = 4) => 260 + (u * 1400) / units;

const TL: React.FC<{
  units?: number; lab?: 'time' | 'units' | 't20' | 'none'; flip?: number; bars: BarSpec[];
  glow?: { from: number; a: number; b: number; to?: number }; from?: number; to?: number; names?: boolean;
  over?: (X: (u: number) => number) => React.ReactNode;
}> = ({ units = 4, lab = 'time', flip, bars, glow, from = -99, to = INF, names = true, over }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const X = (u: number) => TLX(u, units);
  const unit = 1400 / units;
  const timeLab = units === 4 ? ['3:00', '3:15', '3:30', '3:45', '4:00'] : ['3:00', '3:20', '3:40', '4:00'];
  const unitLab = Array.from({ length: units + 1 }, (_, i) => String(i));
  const fl = flip === undefined ? 0 : ease(f, flip, 12);
  const labSet = lab === 'none' ? [] : lab === 'units' ? unitLab : timeLab;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return (
    <Ov>
      <g opacity={o}>
        {glow && f >= glow.from && (f < (glow.to ?? INF)) && (
          <rect x={X(glow.a)} y={272} width={X(glow.b) - X(glow.a)} height={228} rx={8} fill={OK} opacity={0.38 * ease(f, glow.from, 10) * (glow.to ? 1 - ease(f, glow.to - 6, 6) : 1)} />
        )}
        {Array.from({ length: units + 1 }, (_, i) => (
          <line key={i} x1={X(i)} y1={280} x2={X(i)} y2={520} stroke={C.line} strokeWidth={3} strokeDasharray="6 8" />
        ))}
        <line x1={250} y1={520} x2={1680} y2={520} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        {Array.from({ length: units + 1 }, (_, i) => (
          <line key={i} x1={X(i)} y1={510} x2={X(i)} y2={534} stroke={INK} strokeWidth={5} />
        ))}
        {labSet.map((t, i) => (
          <text key={i} x={X(i)} y={582} fontSize={44} fontWeight={800} fill={lab === 'units' ? INK : MUT} textAnchor="middle" fontFamily="inherit" opacity={flip === undefined ? 1 : lab === 'units' ? fl : 1 - fl}>{t}</text>
        ))}
        {flip !== undefined && lab === 'time' && unitLab.map((t, i) => (
          <text key={'u' + i} x={X(i)} y={582} fontSize={44} fontWeight={800} fill={INK} textAnchor="middle" fontFamily="inherit" opacity={fl}>{t}</text>
        ))}
        {names && NAMES.map((n, i) => (
          <text key={n} x={236} y={ROW_Y[i] + 35} fontSize={46} fontWeight={900} fill={PEOPLE[i]} textAnchor="end" fontFamily="inherit">{n}</text>
        ))}
        {bars.map((b, k) => {
          const bf = b.from ?? -99;
          const p = ease(f, bf, 14);
          if (p <= 0 || f >= (b.to ?? INF)) return null;
          const x = X(b.u) - (1 - p) * 140;
          const w = unit;
          const y = ROW_Y[b.i];
          const end = X(units);
          const solid = Math.max(0, Math.min(w, end - x));
          const hp = b.hl !== undefined ? ease(f, b.hl, 10) * (b.hlEnd ? 1 - ease(f, b.hlEnd, 8) : 1) : 0;
          return (
            <g key={k} opacity={p}>
              {x + w > end + 1 && <rect x={Math.max(x, end)} y={y} width={x + w - Math.max(x, end)} height={46} rx={10} fill={PEOPLE[b.i]} opacity={0.3} />}
              {solid > 0 && <rect x={x} y={y} width={solid} height={46} rx={10} fill={PEOPLE[b.i]} />}
              {hp > 0 && <rect x={x - 4} y={y - 4} width={w + 8} height={54} rx={12} fill="none" stroke={INK} strokeWidth={7 * hp} />}
              {b.text && <text x={x + w / 2} y={y + 34} fontSize={34} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily="inherit">{b.text}</text>}
            </g>
          );
        })}
        {over && over(X)}
      </g>
    </Ov>
  );
};

// ---------- box figure B (oblique projection) ----------
type V3 = [number, number, number];
type P2 = [number, number];
type Proj = (v: V3) => P2;
const mkP = (ox = 300, oy = 800, k = 1, n = 4): Proj => (v) => {
  const s = (4 / n) * k;
  return [ox + (110 * v[0] + 55 * v[1]) * s, oy - (40 * v[1] + 110 * v[2]) * s];
};
const VIEW: V3 = [-0.5, 1, -0.364];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mean = (vs: V3[]): V3 => [0, 1, 2].map((i) => vs.reduce((s, v) => s + v[i], 0) / vs.length) as V3;
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const tint = (h: string, a: number, k: number) => `rgb(${hex(h).map((c) => Math.round(Math.min(255, (c * a + 255 * (1 - a)) * k))).join(',')})`;

const Poly: React.FC<{ P: Proj; verts: V3[]; faces: number[][]; color?: string; edge?: string; o?: number; skip?: number[]; sw?: number }> = ({ P, verts, faces, color = OK, edge = '#177a3d', o = 1, skip = [], sw = 3 }) => {
  const c = mean(verts);
  const L: V3 = [-0.3, -0.5, 0.8];
  return (
    <g opacity={o}>
      {faces.map((fc, i) => {
        if (skip.includes(i)) return null;
        const vs = fc.map((j) => verts[j]);
        let n = cross(sub(vs[1], vs[0]), sub(vs[2], vs[0]));
        const len = Math.hypot(...n) || 1;
        n = [n[0] / len, n[1] / len, n[2] / len];
        if (dot(n, sub(mean(vs), c)) < 0) n = [-n[0], -n[1], -n[2]];
        if (dot(n, VIEW) >= -0.001) return null;
        const k = 0.8 + 0.2 * Math.max(0, dot(n, L));
        return <polygon key={i} points={vs.map((v) => P(v).join(',')).join(' ')} fill={tint(color, 0.62, k)} stroke={edge} strokeWidth={sw} strokeLinejoin="round" />;
      })}
    </g>
  );
};

/** perm: which person is "first" (0 Ana, 1 Ben, 2 Cara). Local (a,b,c) -> (x,y,z). */
const loc = (perm: number, a: number, b: number, c: number): V3 => (perm === 0 ? [a, b, c] : perm === 1 ? [b, a, c] : [b, c, a]);
const STICK_F = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
const stickV = (perm: number, t1: number): V3[] => {
  const A: [number, number, number][] = [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]];
  return [...A.map(([a, b, c]) => loc(perm, a, b, c)), ...A.map(([a, b, c]) => loc(perm, a + t1, b + t1, c + t1))];
};
const TIP_F = [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]];
const tipV = (perm: number, t0: number): V3[] => {
  const B: [number, number, number][] = [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]];
  return [...B.map(([a, b, c]) => loc(perm, a + t0, b + t0, c + t0)), loc(perm, t0 + 1, t0 + 1, t0 + 1)];
};
const CUBE_F = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
const cubeV = (a: number, b: number): V3[] => [[a, a, a], [b, a, a], [b, b, a], [a, b, a], [a, a, b], [b, a, b], [b, b, b], [a, b, b]] as V3[];

const SquareAt: React.FC<{ P: Proj; t: number; side: number; fill?: string; stroke?: string; dash?: boolean; sw?: number; o?: number; end?: number }> = ({ P, t, side, fill = 'none', stroke = ANA, dash = false, sw = 5, o = 1, end }) => {
  const e = end ?? t + side;
  const pts: V3[] = [[t, t, t], [t, e, t], [t, e, e], [t, t, e]];
  if (side <= 0.001) return <circle cx={P([t, t, t])[0]} cy={P([t, t, t])[1]} r={9} fill={stroke} opacity={o} />;
  return <polygon points={pts.map((v) => P(v).join(',')).join(' ')} fill={fill} stroke={stroke} strokeWidth={sw} strokeDasharray={dash ? '10 8' : undefined} strokeLinejoin="round" opacity={o} />;
};

const BOX_EDGES: [V3, V3, boolean][] = [
  [[0, 0, 0], [1, 0, 0], false], [[0, 0, 0], [0, 1, 0], true], [[0, 0, 0], [0, 0, 1], false],
  [[1, 0, 0], [1, 1, 0], false], [[0, 1, 0], [1, 1, 0], true], [[0, 0, 1], [1, 0, 1], false],
  [[0, 0, 1], [0, 1, 1], false], [[1, 0, 0], [1, 0, 1], false], [[0, 1, 0], [0, 1, 1], true],
  [[1, 1, 0], [1, 1, 1], false], [[1, 0, 1], [1, 1, 1], false], [[0, 1, 1], [1, 1, 1], false],
];

const BoxFrame: React.FC<{ P: Proj; n?: number; prog?: number; ticks?: boolean; labels?: [number, number, number]; fs?: number; hideX?: number }> = ({ P, n = 4, prog = 1, ticks = true, labels, fs = 48, hideX = -9 }) => {
  const f = useCurrentFrame();
  const q = (i: number, a: V3, b: V3) => {
    const p = Math.max(0, Math.min(1, prog * 12 - i));
    return p <= 0 ? null : [P([a[0] * n, a[1] * n, a[2] * n]), P([lerp(a[0], b[0], p) * n, lerp(a[1], b[1], p) * n, lerp(a[2], b[2], p) * n])];
  };
  return (
    <g>
      {BOX_EDGES.map(([a, b, hid], i) => {
        const s = q(i, a, b);
        if (!s) return null;
        return <line key={i} x1={s[0][0]} y1={s[0][1]} x2={s[1][0]} y2={s[1][1]} stroke={hid ? MUT : INK} strokeWidth={hid ? 3 : 5} strokeDasharray={hid ? '9 8' : undefined} strokeLinecap="round" />;
      })}
      {ticks && prog >= 0.99 && Array.from({ length: n + 1 }, (_, i) => {
        const px = P([i, 0, 0]), py = P([n, i, 0]), pz = P([0, 0, i]);
        return (
          <g key={i} fontSize={fs} fontWeight={800} fill={MUT} fontFamily="inherit">
            {Math.abs(i - hideX) > 0.45 && <text x={px[0]} y={px[1] + 48} textAnchor="middle">{i}</text>}
            {i > 0 && <text x={py[0] + 22} y={py[1] + 12}>{i}</text>}
            {i > 0 && <text x={pz[0] - 18} y={pz[1] + 12} textAnchor="end">{i}</text>}
          </g>
        );
      })}
      {labels && (() => {
        const a = P([n, 0, 0]), b = P([n, n, 0]), c = P([0, 0, n]);
        const lab = (t: number) => (t > 0 ? pop(f, t) : 0);
        return (
          <g fontSize={50} fontWeight={900} fontFamily="inherit">
            {labels[0] > 0 && f >= labels[0] && <text x={(P([0, 0, 0])[0] + a[0]) / 2} y={a[1] - 26} textAnchor="middle" fill={ANA} opacity={Math.min(1, lab(labels[0]))}>Ana →</text>}
            {labels[1] > 0 && f >= labels[1] && <text x={b[0] + 62} y={b[1] + 12} fill={BEN} opacity={Math.min(1, lab(labels[1]))}>Ben</text>}
            {labels[2] > 0 && f >= labels[2] && <text x={c[0] - 64} y={c[1] + 4} fill={CARA} textAnchor="end" opacity={Math.min(1, lab(labels[2]))}>Cara</text>}
          </g>
        );
      })()}
    </g>
  );
};

/** The stick + tip as one green solid (perm = who is first). t1 = stick length drawn so far. */
const Solid: React.FC<{ P: Proj; perm?: number; t0?: number; t1?: number; tip?: number; stickO?: number; color?: string }> = ({ P, perm = 0, t0 = 3, t1 = 3, tip = 0, stickO = 1, color = OK }) => (
  <g>
    {tip > 0 && <Poly P={P} verts={tipV(perm, t0)} faces={TIP_F} skip={t1 >= t0 - 0.01 ? [0] : []} o={tip} color={color} />}
    {t1 > 0.02 && <Poly P={P} verts={stickV(perm, t1)} faces={STICK_F} skip={t1 >= t0 - 0.01 && tip > 0 ? [1] : []} o={stickO} color={color} />}
  </g>
);

// ---------- cards ----------
const CH_TEX = [T`\dfrac{1}{64}`, T`\dfrac{1}{8}`, T`\dfrac{5}{32}`, T`\dfrac{3}{16}`, T`\dfrac{7}{16}`];
const ChoiceRow: React.FC<{ x: number; y: number; show: (i: number) => number; lit?: number; size?: number }> = ({ x, y, show, lit = -1, size = 60 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH_TEX.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, show(i), 10), background: i === lit ? C.primarySoft : C.card, border: `4px solid ${i === lit ? ANA : 'transparent'}`, borderRadius: 18, padding: '8px 24px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
          <span style={{ color: MUT, fontSize: 38, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={size} />
        </div>
      ))}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; t: number; fs?: number; mk?: [number, number]; h: number; showChoices?: boolean; chT?: (i: number) => number; lit?: number }> = ({ x, y, w, t, fs = 46, mk = [INF, INF], h, showChoices = true, chT = () => -99, lit = -1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, t, 12) }} />
      <div style={{ position: 'absolute', left: x + 40, top: y + 26, width: w - 80, fontSize: fs, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, t + 4, 12) }}>
        Ana, Ben and Cara each arrive at a cafe at a random time between 3:00 and 4:00. They arrive independently.{' '}
        <Mark on={mk[0]}>Each one stays exactly 15 minutes</Mark>, then leaves. What is the probability that{' '}
        <Mark on={mk[1]}>at some moment, all three are at the cafe together</Mark>?
      </div>
      {showChoices && <ChoiceRow x={x + 30} y={y + h + 24} show={chT} lit={lit} size={fs > 44 ? 68 : 56} />}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Label x={960} y={150} center start={6} size={56} weight={900} color={INK}>3 friends, 1 hour, 15 minutes each</Label>
      <TL lab="time" bars={[{ i: 0, u: 0.9, from: 2, text: '15 min' }, { i: 1, u: 1.5, from: 10 }, { i: 2, u: 1.7, from: 16 }]} glow={{ from: S(0, 0.55), a: 1.7, b: 1.9 }} />
      <div style={{ position: 'absolute', left: 960, top: 660, transform: `translateX(-50%) scale(${f >= S(0, 0.62) ? pop(f, S(0, 0.62)) : 0})`, background: OK, color: '#fff', borderRadius: 999, padding: '10px 54px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.15)' }}>less than 1 in 6</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const chT = (i: number) => S(3, [0.38, 0.5, 0.6, 0.74, 0.9][i]);
  const lit = [0, 1, 2, 3, 4].filter((i) => f >= chT(i) && f < (i < 4 ? chT(i + 1) : chT(4) + 24))[0] ?? -1;
  return <QCard x={60} y={140} w={1800} h={290} t={S(0, 0.04)} mk={[S(1, 0.3), S(2, 0.3)]} chT={chT} lit={lit} />;
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const a = S(1, 0.08), b = S(1, 0.95);
  const m = interpolate(f, [a, a + (b - a) * 0.34, a + (b - a) * 0.66, b], [0.15, 1.62, 1.98, 3.5], clamp);
  const inside = m >= 1.7 && m <= 1.9;
  const col = inside ? OK : MUT;
  const show = f >= a - 4 && f < b + 30;
  return (
    <>
      <TL lab="time" bars={[{ i: 0, u: 0.9, from: S(0, 0.15), text: '15 min' }, { i: 1, u: 1.5, from: S(0, 0.4), text: '15 min' }, { i: 2, u: 1.7, from: S(0, 0.65), text: '15 min' }]}
        glow={{ from: S(1, 0.5), a: 1.7, b: 1.9 }}
        over={(X) => show && (
          <g>
            <line x1={X(m)} y1={250} x2={X(m)} y2={520} stroke={col} strokeWidth={inside ? 12 : 7} strokeDasharray={inside ? undefined : '14 10'} strokeLinecap="round" />
            <circle cx={X(m)} cy={240} r={inside ? 16 : 11} fill={col} />
          </g>
        )} />
      <Label x={960} y={640} center start={S(1, 0.1)} size={60} weight={900} color={MUT} end={S(1, 0.5)}>is there a moment when all 3 are here?</Label>
      <Label x={960} y={650} center start={S(1, 0.55)} size={64} weight={900} color={OK}>all three bars overlap!</Label>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1180} h={300} fs={40} t={-99} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

// ---------- sol1-key ----------
const Sol1Key: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const step = f >= S(3, 0.74);
  const caraU = step ? 2.2 : 1.7;
  return (
    <>
      <TL lab="time" flip={S(0, 0.4)} bars={[{ i: 0, u: 0.9, hl: S(2, 0.2) }, { i: 1, u: 1.5 }, { i: 2, u: caraU }]}
        glow={step ? undefined : { from: S(0, 0.3), a: 1.7, b: 1.9, to: INF }}
        over={(X) => (
          <g>
            {f >= S(1, 0.2) && f >= S(1, 0.2) && (
              <g opacity={ease(f, S(1, 0.2), 10)}>
                <path d={`M${X(0.9)} 275 L${X(0.9)} 262 L${X(1.9)} 262 L${X(1.9)} 275`} fill="none" stroke={INK} strokeWidth={5} />
              </g>
            )}
            {f >= S(2, 0.45) && (
              <line x1={X(1.9)} y1={262} x2={X(1.9)} y2={520} stroke={RED} strokeWidth={6} strokeDasharray="12 9" opacity={ease(f, S(2, 0.45), 10)} />
            )}
            {f >= S(3, 0.2) && !step && <line x1={X(1.7)} y1={262} x2={X(1.7)} y2={520} stroke={CARA} strokeWidth={6} strokeDasharray="12 9" opacity={ease(f, S(3, 0.2), 10)} />}
            {step && <rect x={X(1.9)} y={290} width={X(2.2) - X(1.9)} height={200} fill={RED} opacity={0.28} />}
          </g>
        )} />
      <Label x={960} y={650} center start={S(0, 0.55)} end={S(3, 0.3)} size={52} weight={900} color={MUT}>1 unit = 15 min</Label>
      <Label x={X0(1.4)} y={196} center start={S(1, 0.25)} size={50} weight={900}>1 unit</Label>
      <Label x={X0(1.9) + 130} y={196} center start={S(2, 0.5)} size={50} weight={900} color={RED}>leaves</Label>
      {!step && <CheckMark x={170} y={684} start={S(3, 0.4)} end={S(3, 0.74)} r={32} />}
      {step && <CheckMark x={170} y={684} start={S(3, 0.76)} end={S(4, 0)} bad r={32} />}
      <Label x={236} y={657} start={S(3, 0.4)} end={S(3, 0.74)} size={50} weight={900} color={OK}>last arrival is before the first leaves</Label>
      <Label x={236} y={657} start={S(3, 0.76)} end={S(4, 0)} size={50} weight={900} color={RED}>a gap: not all 3 together</Label>
      <Eq x={960} y={640} center tex={T`\text{last}-\text{first}\le 1`} start={S(4, 0.25)} size={84} color={INK} />
    </>
  );
};
const X0 = (u: number) => TLX(u);

// ---------- box ----------
const BOXP = mkP();
const Sol1Box: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const prog = ease(f, S(0, 0.04), Math.round(scene.lines[0].frames * 0.7));
  const dot = BOXP([0.9, 1.5, 1.7]);
  const dp = f >= S(2, 0.2) ? pop(f, S(2, 0.2)) : 0;
  return (
    <>
      <Ov>
        <BoxFrame P={BOXP} prog={prog} labels={[S(0, 0.4), S(0, 0.6), S(0, 0.8)]} />
        {dp > 0 && (
          <g>
            <circle cx={dot[0]} cy={dot[1]} r={16 * dp} fill={INK} stroke="#fff" strokeWidth={4} />
            <line x1={dot[0]} y1={dot[1]} x2={BOXP([0.9, 1.5, 0])[0]} y2={BOXP([0.9, 1.5, 0])[1]} stroke={MUT} strokeWidth={3} strokeDasharray="6 6" />
          </g>
        )}
      </Ov>
      <Eq x={1140} y={190} tex={T`4\times4\times4=64`} start={S(1, 0.4)} size={84} />
      <Label x={1140} y={330} start={S(1, 0.55)} end={S(2, 0.2)} size={46} color={MUT} weight={800}>all possible hours</Label>
      <Eq x={1140} y={330} tex={T`(0.9,\ 1.5,\ 1.7)`} start={S(2, 0.25)} size={72} end={S(3, 0)} />
      <Label x={1140} y={440} start={S(2, 0.35)} end={S(3, 0)} size={46} color={MUT} weight={800}>one way the hour can go</Label>
      <Eq x={1140} y={470} tex={T`P=\dfrac{\text{good volume}}{64}`} start={S(3, 0.35)} size={72} />
    </>
  );
};

// ---------- stick ----------
const Sol1Stick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const P = BOXP;
  const tSlide = interpolate(f, [S(2, 0.2), S(2, 0.85)], [0, 3], clamp);
  const tShrink = interpolate(f, [S(4, 0.15), S(4, 0.8)], [3, 4], clamp);
  const phase = f < S(2, 0) ? (f < S(0, 0.25) ? -1 : 0) : f < S(4, 0) ? 2 : f < S(5, 0) ? 4 : 5;
  const stickLen = f < S(2, 0.2) ? 0 : tSlide;
  const sq = (t: number, side: number, o = 1, dash = false, fill = 'none') => <SquareAt P={P} t={t} side={side} stroke={ANA} o={o} dash={dash} fill={fill} />;
  const tMark = f < S(2, 0) ? 1.2 : f < S(4, 0) ? tSlide : f < S(5, 0) ? tShrink : -1;
  const tipO = ease(f, S(5, 0.3), 24);
  const pm = tMark >= 0 ? P([tMark, 0, 0]) : null;
  const wire = ease(f, S(6, 0.05), 16);
  const cube = cubeV(3, 4);
  const edges: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  const push = ease(f, S(3, 0.35), 28);
  const deckO = ease(f, S(3, 0.08), 12) * (1 - ease(f, S(4, 0), 10));
  return (
    <>
      <Ov>
        <BoxFrame P={P} labels={[1, 1, 1]} hideX={pm && f >= S(0, 0.2) ? tMark : -9} />
        {/* ghost squares */}
        {f >= S(1, 0.1) && f < S(2, 0.2) && sq(1.2, 1, ease(f, S(1, 0.1), 10), false, 'rgba(33,196,93,0.4)')}
        {stickLen > 0.02 && <Solid P={P} t0={3} t1={stickLen} tip={0} />}
        {f >= S(2, 0.2) && [0, 1, 2, 3].map((g) => tSlide >= g - 0.01 && <SquareAt key={g} P={P} t={g} side={1} stroke="#0a6b47" dash sw={4} />)}
        {f >= S(2, 0.2) && f < S(4, 0) && sq(tSlide, 1, 1, false, 'rgba(33,196,93,0.35)')}
        {f >= S(4, 0) && f < S(5, 0.3) && (
          <g>
            {sq(3, 1, 0.8, true)}
            {tShrink >= 3.49 && sq(3.5, 0.5, 0.8, true)}
            {sq(tShrink, 4 - tShrink, 1, false, 'rgba(33,196,93,0.35)')}
          </g>
        )}
        {f >= S(2, 0.9) && f < S(4, 0) && <Solid P={P} t0={3} t1={3} tip={0} />}
        {f >= S(4, 0) && f < S(5, 0.3) && <Solid P={P} t0={3} t1={3} tip={0} />}
        {f >= S(5, 0.3) && <Solid P={P} t0={3} t1={3} tip={tipO} />}
        {f >= S(5, 0.45) && (() => {
          const a = P([4, 4, 4]), b = P([3, 4, 4]);
          return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={4} strokeDasharray="8 7" opacity={ease(f, S(5, 0.45), 10)} />;
        })()}
        {wire > 0 && edges.map(([a, b], i) => <line key={i} x1={P(cube[a])[0]} y1={P(cube[a])[1]} x2={P(cube[b])[0]} y2={P(cube[b])[1]} stroke={INK} strokeWidth={5} strokeDasharray="10 8" opacity={wire} />)}
        {pm && f >= S(0, 0.2) && (
          <g>
            <circle cx={pm[0]} cy={pm[1]} r={13} fill={ANA} stroke="#fff" strokeWidth={4} />
            <text x={pm[0]} y={pm[1] + 52} fontSize={52} fontWeight={900} fontStyle="italic" fill={ANA} textAnchor="middle" fontFamily="inherit">t</text>
          </g>
        )}
        {/* deck of cards inset */}
        {deckO > 0 && (
          <g opacity={deckO}>
            {Array.from({ length: 8 }, (_, i) => (
              <rect key={i} x={1250 + i * 16 * push} y={480 - i * 30} width={190} height={26} rx={6} fill={i % 2 ? '#fff' : '#e8f6ef'} stroke={ANA} strokeWidth={4} />
            ))}
          </g>
        )}
      </Ov>
      <Eq x={1060} y={230} tex={T`t\le\text{Ben, Cara}\le t+1`} start={S(0, 0.55)} size={64} end={S(2, 0)} />
      <Label x={1060} y={340} start={S(1, 0.25)} end={S(2, 0.5)} size={54} weight={900} color={ANA}>1 × 1 square of choices</Label>
      <Label x={1060} y={230} start={S(2, 0.5)} end={S(3, 0)} size={54} weight={900} color={ANA}>slanted stick, 3 units long</Label>
      <Label x={1060} y={160} start={S(3, 0.1)} end={S(4, 0)} size={50} weight={900} color={MUT}>same cards, pushed over</Label>
      <Eq x={1180} y={560} tex={T`3\times1\times1=3`} start={S(3, 0.6)} end={S(4, 0)} size={76} color={OK} />
      <Label x={1060} y={230} start={S(4, 0.1)} end={S(5, 0)} size={54} weight={900} color={ANA}>squares shrink to a point</Label>
      <Label x={1060} y={230} start={S(5, 0.3)} end={S(6, 0)} size={54} weight={900} color={ANA}>base 1 × 1, height 1</Label>
      <Eq x={1060} y={230} tex={T`\text{pyramid}=\dfrac13\text{ of its box}`} start={S(6, 0.3)} size={62} />
      <Eq x={1060} y={400} tex={T`\text{tip}=\dfrac13`} start={S(6, 0.62)} size={88} color={OK} />
    </>
  );
};

// ---------- total ----------
const Sol1Total: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const o = 1 - ease(f, S(3, 0.0), 10);
  const mini = [0, 1, 2].map((perm) => {
    const ox = 110 + perm * 600;
    const P = mkP(ox, 650, 0.46, 4);
    return { perm, P, ox };
  });
  return (
    <>
      <Eq x={120} y={140} tex={T`3+\dfrac13=\dfrac{10}{3}`} start={S(0, 0.45)} end={S(3, 0.05)} size={76} />
      <Eq x={1000} y={140} tex={T`3\times\dfrac{10}{3}=10`} start={S(2, 0.45)} end={S(3, 0.05)} size={76} color={OK} />
      <Win from={S(1, 0.1)} to={S(3, 0.05)}>
        <Ov>
          <g opacity={o}>
            {mini.map(({ perm, P }) => (
              <g key={perm}>
                <BoxFrame P={P} ticks={false} />
                <Solid P={P} perm={perm} />
              </g>
            ))}
          </g>
        </Ov>
        {mini.map(({ perm, ox }) => (
          <Label key={perm} x={ox + 150} y={700} center start={S(1, 0.15 + perm * 0.2)} size={50} weight={900} color={PEOPLE[perm]}>{NAMES[perm]} first</Label>
        ))}
      </Win>
      <Eq x={960} y={290} center tex={T`\dfrac{10}{64}=\dfrac{5}{32}`} start={S(3, 0.45)} size={120} color={OK} />
      <Badge x={1560} y={400} value="C" start={S(3, 0.82)} r={110} />
      <Chime start={S(3, 0.82)} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const dots = [[1, 1.3], [2, 1.58]] as const;
  return (
    <>
      <TL lab="time" bars={[{ i: 0, u: 0.8, from: 2 }]}
        over={(X) => (
          <g>
            <rect x={X(0.8)} y={350} width={X(1.8) - X(0.8)} height={146} rx={8} fill={OK} opacity={0.2 * ease(f, S(0, 0.45), 10)} stroke={OK} strokeWidth={4} strokeDasharray="10 8" />
            <path d={`M${X(0.8)} 285 L${X(0.8)} 262 L${X(1.8)} 262 L${X(1.8)} 285`} fill="none" stroke={OK} strokeWidth={6} opacity={ease(f, S(0, 0.45), 10)} />
            {dots.map(([i, u]) => f >= S(1, 0.2 + i * 0.12) && (
              <circle key={i} cx={X(u)} cy={ROW_Y[i] + 23} r={18 * Math.min(1, pop(f, S(1, 0.2 + i * 0.12)))} fill={PEOPLE[i]} stroke="#fff" strokeWidth={4} />
            ))}
          </g>
        )} />
      <Eq x={TLX(0.8)} y={170} center tex={T`t`} start={S(0, 0.45)} size={64} color={OK} />
      <Eq x={TLX(1.8)} y={170} center tex={T`t+1`} start={S(0, 0.5)} size={64} color={OK} />
      <Label x={TLX(1.8) + 40} y={366} start={S(1, 0.45)} size={52} weight={900} color={BEN}>1/4</Label>
      <Label x={TLX(1.8) + 40} y={436} start={S(1, 0.6)} size={52} weight={900} color={CARA}>1/4</Label>
      <Eq x={120} y={640} tex={T`\dfrac14\times\dfrac14=\dfrac1{16}`} start={S(2, 0.12)} size={68} />
      <Eq x={860} y={640} tex={T`3\times\dfrac1{16}=\dfrac3{16}`} start={S(2, 0.5)} size={68} />
      <Chip x={1440} y={655} start={S(2, 0.8)} color={RED} size={46}>rough</Chip>
    </>
  );
};

// ---------- sol2-fix ----------
const Sol2Fix: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const mv = ease(f, S(0, 0.15), 24);
  const u = lerp(0.8, 3.5, mv);
  const end = S(2, 0);
  const sq = [130, 98, 66, 34];
  const sqx = [900, 1080, 1220, 1320];
  return (
    <>
      <TL lab="time" to={end} bars={[{ i: 0, u }]}
        over={(X) => (
          <g>
            <rect x={X(3)} y={272} width={X(4) - X(3)} height={236} fill={CARA} opacity={0.22 * ease(f, S(0, 0.05), 10)} />
            {f >= S(0, 0.5) && (
              <g opacity={ease(f, S(0, 0.5), 10)}>
                <rect x={X(3.5)} y={350} width={X(4) - X(3.5)} height={146} fill={OK} opacity={0.2} stroke={OK} strokeWidth={4} strokeDasharray="10 8" />
                <rect x={X(4)} y={350} width={X(4.5) - X(4)} height={146} fill={RED} opacity={0.3} stroke={RED} strokeWidth={4} strokeDasharray="10 8" />
              </g>
            )}
          </g>
        )} />
      <Label x={TLX(3.5)} y={200} center start={S(0, 0.1)} end={end} size={46} weight={900} color={CARA}>3:45–4:00</Label>
      <Label x={TLX(4.25) - 10} y={606} center start={S(0, 0.6)} end={end} size={46} weight={900} color={RED}>cut off</Label>
      <Win from={S(1, 0.05)} to={end}>
        <Eq x={140} y={655} tex={T`\text{chance }\dfrac14`} start={S(1, 0.08)} size={64} />
        <Ov>
          {sq.map((s, i) => f >= S(1, 0.38 + i * 0.1) && (
            <rect key={i} x={sqx[i]} y={760 - s} width={s} height={s} fill="rgba(33,196,93,0.35)" stroke={ANA} strokeWidth={5} opacity={ease(f, S(1, 0.38 + i * 0.1), 8)} />
          ))}
          {f >= S(1, 0.78) && <circle cx={1420} cy={752} r={9} fill={ANA} />}
        </Ov>
      </Win>
      <Eq x={120} y={140} tex={T`\dfrac13\times\dfrac1{16}=\dfrac1{48}`} start={S(2, 0.2)} size={64} />
      <Eq x={120} y={330} tex={T`\dfrac14\times\left(\dfrac1{16}-\dfrac1{48}\right)`} start={S(3, 0.3)} size={64} />
      <Eq x={120} y={530} tex={T`=\dfrac1{96}`} start={S(4, 0.3)} size={72} />
      <Eq x={1020} y={140} tex={T`3\times\dfrac1{96}=\dfrac1{32}`} start={S(5, 0.1)} size={64} />
      <Eq x={1020} y={330} tex={T`\dfrac3{16}-\dfrac1{32}=\dfrac5{32}`} start={S(5, 0.55)} size={64} color={OK} />
      <Chip x={1330} y={600} center start={S(6, 0.45)} color={ANA} size={54}>rough guess, then trim the edge</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to?: number; title: React.ReactNode; children: React.ReactNode; boxed?: boolean }> = ({ from, to = INF, title, children, boxed = true }) => (
  <Win from={from} to={to}>
    {boxed && <div style={{ position: 'absolute', left: 90, top: 130, width: 1740, height: 700, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 34, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />}
    <div style={{ position: 'absolute', left: boxed ? 130 : 1060, top: boxed ? 150 : 140, display: 'flex', alignItems: 'center', gap: 16, background: RED, color: '#fff', borderRadius: 999, padding: '2px 30px', fontSize: 52, fontWeight: 900 }}>{title}</div>
    {children}
  </Win>
);
const tt = (letter: string, val: string) => <span>{letter} · {val}</span>;

const Traps: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  // 2D square for E: origin (260,740), 110 px per unit, y up
  const sx = (a: number) => 260 + a * 110, sy = (b: number) => 740 - b * 110;
  const pts = (ps: [number, number][]) => ps.map(([a, b]) => `${sx(a)},${sy(b)}`).join(' ');
  const BP = BOXP;
  const flash = f >= S(6, 0.2) ? 0.15 + 0.15 * Math.sin((f - S(6, 0.2)) / 4) ** 2 : 0;
  const mv = ease(f, S(3, 0.05), 22);
  const cube = cubeV(0, 1);
  return (
    <>
      <TrapCard from={S(0, 0)} to={S(1, 0)} title={tt('D', '3/16')}>
        <Label x={190} y={330} start={S(0, 0.12)} size={60} weight={900} color={INK}>the rough answer</Label>
        <Label x={190} y={420} start={S(0, 0.3)} size={52} weight={800} color={RED}>no edge fix</Label>
        <Ov>
          <line x1={200} y1={650} x2={1100} y2={650} stroke={INK} strokeWidth={6} />
          <text x={1100} y={720} fontSize={44} fontWeight={800} fill={MUT} textAnchor="middle" fontFamily="inherit">4:00</text>
          <rect x={820} y={560} width={280} height={70} fill={OK} opacity={0.3} stroke={OK} strokeWidth={4} strokeDasharray="10 8" />
          <rect x={1100} y={560} width={280} height={70} fill={RED} opacity={0.32} stroke={RED} strokeWidth={4} strokeDasharray="10 8" />
        </Ov>
        <Label x={1240} y={500} center start={S(0, 0.6)} size={46} weight={900} color={RED}>cut off!</Label>
      </TrapCard>
      <TrapCard from={S(1, 0)} to={S(5, 0)} title={tt('E', '7/16')}>
        <Label x={520} y={158} start={S(1, 0.35)} size={52} weight={900} color={INK}>just 2 friends</Label>
        <Ov>
          <rect x={sx(0)} y={sy(4)} width={440} height={440} fill="#f6f7fb" stroke={INK} strokeWidth={5} />
          {f >= S(2, 0.3) && (
            <g opacity={ease(f, S(2, 0.3), 12)}>
              <polygon points={pts([[0, 0], [1, 0], [4, 3], [4, 4], [3, 4], [0, 1]])} fill={OK} opacity={0.4 * (1 - 0.7 * mv)} />
              <polygon points={pts([[1, 0], [4, 0], [4, 3]])} fill={RED} opacity={0.45} />
              {mv > 0 && <polygon points={pts([[0, 1], [0, 4], [3, 4]])} fill="none" stroke={RED} strokeWidth={4} strokeDasharray="10 8" opacity={0.7} />}
              <polygon points={pts([[mv, 1 - mv], [mv, 4 - mv], [3 + mv, 4 - mv]])} fill={RED} opacity={0.45} />
            </g>
          )}
          <text x={sx(2)} y={sy(0) + 56} fontSize={48} fontWeight={900} fill={ANA} textAnchor="middle" fontFamily="inherit">Ana</text>
          <text x={sx(0) - 20} y={sy(2)} fontSize={48} fontWeight={900} fill={BEN} textAnchor="end" fontFamily="inherit">Ben</text>
          {f >= S(3, 0.35) && (
            <g fontSize={50} fontWeight={900} fill={RED} fontFamily="inherit" opacity={ease(f, S(3, 0.35), 10)}>
              <text x={sx(2.5)} y={sy(0) - 14} textAnchor="middle">3</text>
              <text x={sx(4) + 18} y={sy(1.5) + 18}>3</text>
            </g>
          )}
        </Ov>
        <Eq x={900} y={200} tex={T`\text{miss}=\dfrac{3\times3}{4\times4}=\left(\dfrac34\right)^2`} start={S(3, 0.3)} size={60} color={RED} />
        <Eq x={900} y={440} tex={T`\text{meet}=1-\left(\dfrac34\right)^2=\dfrac7{16}`} start={S(3, 0.65)} size={60} />
        <Label x={900} y={660} start={S(4, 0.2)} size={72} weight={900} color={CARA}>+ Cara</Label>
        <Label x={1180} y={660} start={S(4, 0.45)} size={72} weight={900} color={RED}>↓ smaller</Label>
      </TrapCard>
      <TrapCard from={S(5, 0)} to={S(7, 0)} title={tt('A', '1/64')} boxed={false}>
        <Ov>
          <BoxFrame P={BP} ticks />
          {flash > 0 && <polygon points={[[0, 0, 0], [4, 0, 0], [4, 4, 0], [4, 4, 4], [0, 4, 4], [0, 0, 4]].map((v) => BP(v as V3).join(',')).join(' ')} fill={OK} opacity={flash} />}
          <Poly P={BP} verts={cube} faces={CUBE_F} color={RED} edge="#a31f1f" />
        </Ov>
        <Eq x={1060} y={230} tex={T`\left(\dfrac14\right)^3=\dfrac1{64}`} start={S(5, 0.4)} size={76} />
        <Label x={1060} y={500} start={S(5, 0.7)} size={54} weight={900} color={RED}>3:00–3:15 only</Label>
        <Label x={1060} y={600} start={S(6, 0.2)} size={58} weight={900} color={OK}>they can meet any time</Label>
      </TrapCard>
      <TrapCard from={S(7, 0)} title={tt('B', '1/8')}>
        <Eq x={190} y={250} tex={T`\dfrac18=\dfrac8{64}`} start={S(7, 0.2)} size={76} />
        <Ov>
          {f >= S(7, 0.35) && <rect x={200} y={540} width={640 * ease(f, S(7, 0.35), 18)} height={80} rx={14} fill={RED} />}
          {f >= S(7, 0.6) && <rect x={200} y={650} width={800 * ease(f, S(7, 0.6), 18)} height={80} rx={14} fill={OK} />}
          {f >= S(7, 0.5) && <text x={230} y={598} fontSize={50} fontWeight={900} fill="#fff" fontFamily="inherit">8 / 64</text>}
          {f >= S(7, 0.75) && <text x={230} y={708} fontSize={50} fontWeight={900} fill="#fff" fontFamily="inherit">10 / 64</text>}
        </Ov>
        <Label x={1040} y={550} start={S(7, 0.5)} size={46} weight={900} color={RED}>too small</Label>
        <Label x={1040} y={660} start={S(7, 0.75)} size={46} weight={900} color={OK}>the real good volume</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Chip x={960} y={140} center start={S(0, 0.1)} color={BEN} size={64}>Each stays 20 minutes</Chip>
      <TL units={3} lab="t20" bars={[{ i: 0, u: 0.6, from: S(0, 0.3), text: '20 min' }, { i: 1, u: 1.1, from: S(0, 0.45) }, { i: 2, u: 1.35, from: S(0, 0.6) }]} />
      <Label x={960} y={640} center start={S(1, 0.2)} size={52} weight={900} color={MUT}>1 unit = 20 min</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 190, width: 1180, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '34px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 54, fontWeight: 700, lineHeight: 1.35 }}>
      Same cafe, same hour, but each friend now stays <span style={{ color: BEN, fontWeight: 900 }}>20 minutes</span>. What is the chance all three are there together at some moment?
    </div>
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VP = mkP(300, 800, 1, 3);
const VarAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const prog = ease(f, S(0, 0.05), 40);
  const stick = ease(f, S(1, 0.15), 24) * 2;
  const tip = ease(f, S(1, 0.55), 20);
  return (
    <>
      <Ov>
        <BoxFrame P={VP} n={3} prog={prog} labels={[S(0, 0.4), S(0, 0.5), S(0, 0.6)]} />
        {stick > 0.02 && <Solid P={VP} t0={2} t1={stick} tip={0} />}
        {tip > 0 && <Solid P={VP} t0={2} t1={2} tip={tip} />}
      </Ov>
      <Eq x={1140} y={100} tex={T`3\times3\times3=27`} start={S(0, 0.6)} end={S(3, 0)} size={68} />
      <Eq x={1140} y={215} tex={T`2+\dfrac13`} start={S(1, 0.5)} end={S(2, 0.05)} size={68} />
      <Eq x={1140} y={215} tex={T`2+\dfrac13=\dfrac73`} start={S(2, 0.05)} end={S(3, 0)} size={68} />
      <Eq x={1140} y={420} tex={T`3\times\dfrac73=7`} start={S(2, 0.4)} end={S(3, 0)} size={68} />
      <Eq x={1140} y={630} tex={T`\dfrac7{27}`} start={S(2, 0.78)} size={96} color={OK} />
      <Eq x={1140} y={150} tex={T`\dfrac39-\dfrac2{27}=\dfrac7{27}`} start={S(3, 0.3)} size={64} />
      <CheckMark x={1830} y={230} start={S(3, 0.75)} r={40} />
      <Chime start={S(2, 0.97)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const P = mkP(300, 780, 0.9, 4);
  return (
    <>
      <TL lab="none" to={S(1, 0.0)} bars={[{ i: 0, u: 0.9, from: 2 }, { i: 1, u: 1.5, from: 4 }, { i: 2, u: 1.7, from: 6 }]} glow={{ from: S(0, 0.4), a: 1.7, b: 1.9 }}
        over={(X) => (
          <g opacity={ease(f, S(0, 0.5), 10)}>
            <line x1={X(1.9)} y1={262} x2={X(1.9)} y2={520} stroke={RED} strokeWidth={6} strokeDasharray="12 9" />
            <line x1={X(1.7)} y1={262} x2={X(1.7)} y2={520} stroke={CARA} strokeWidth={6} strokeDasharray="12 9" />
          </g>
        )} />
      <Chip x={960} y={600} center start={S(0, 0.45)} end={S(1, 0)} color={OK} size={52}>last arrival before first leaves</Chip>
      <Win from={S(1, 0.05)} to={S(2, 0.05)}>
        <Ov>
          <BoxFrame P={P} ticks={false} />
          <Solid P={P} />
        </Ov>
        <Eq x={1000} y={330} tex={T`\times 3`} start={S(1, 0.55)} size={150} color={OK} />
      </Win>
      <SignOff start={S(2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-key': Sol1Key,
  'sol1-box': Sol1Box,
  'sol1-stick': Sol1Stick,
  'sol1-total': Sol1Total,
  sol2: Sol2,
  'sol2-fix': Sol2Fix,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three friends' 15-minute visits on a 3:00-4:00 timeline, a big "?" over the overlap.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span key="u" style={{ color: RED }}>3/16?</span>]}>
    <svg width={700} height={600} viewBox="0 0 700 600" style={{ display: 'block' }}>
      {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={70 + i * 140} y1={190} x2={70 + i * 140} y2={500} stroke={C.line} strokeWidth={4} strokeDasharray="8 8" />)}
      <rect x={70 + 1.0 * 140} y={200} width={140} height={80} rx={16} fill={ANA} />
      <rect x={70 + 1.55 * 140} y={290} width={140} height={80} rx={16} fill={BEN} />
      <rect x={70 + 1.8 * 140} y={380} width={140} height={80} rx={16} fill={CARA} />
      <rect x={70 + 1.8 * 140} y={180} width={0.35 * 140} height={300} fill={OK} opacity={0.45} />
      <line x1={50} y1={500} x2={650} y2={500} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <text x={70} y={575} fontSize={52} fontWeight={800} fill={MUT} textAnchor="middle" fontFamily="inherit">3:00</text>
      <text x={630} y={575} fontSize={52} fontWeight={800} fill={MUT} textAnchor="middle" fontFamily="inherit">4:00</text>
      <text x={70 + 1.9 * 140} y={160} fontSize={170} fontWeight={900} fill={OK} textAnchor="middle" fontFamily="inherit">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
