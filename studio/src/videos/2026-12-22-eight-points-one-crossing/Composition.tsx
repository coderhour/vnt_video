import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-eight-points-one-crossing';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const VIO = C.violet;
const RED = C.red;
const INK = C.ink;
const AMB = C.amber;
const MUT = C.muted;
const OK = C.green;
const GREY = '#9aa1b0';
const T = String.raw;

type Pt = [number, number];
type Geo = { cx: number; cy: number; r: number; n: number };
const ang = (g: Geo, k: number) => (g.n === 8 ? -112.5 : -120) + (360 / g.n) * (k - 1);
const ptR = (g: Geo, k: number, rad = g.r): Pt => {
  const th = ang(g, k) * (Math.PI / 180);
  return [g.cx + rad * Math.cos(th), g.cy + rad * Math.sin(th)];
};
const inter = (p1: Pt, p2: Pt, p3: Pt, p4: Pt): Pt => {
  const d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]);
  const a = p1[0] * p2[1] - p1[1] * p2[0];
  const b = p3[0] * p4[1] - p3[1] * p4[0];
  return [(a * (p3[0] - p4[0]) - (p1[0] - p2[0]) * b) / d, (a * (p3[1] - p4[1]) - (p1[1] - p2[1]) * b) / d];
};
const X4 = (g: Geo, a: [number, number], b: [number, number]) => inter(ptR(g, a[0]), ptR(g, a[1]), ptR(g, b[0]), ptR(g, b[1]));
const mid = (g: Geo, a: number, b: number): Pt => {
  const p = ptR(g, a);
  const q = ptR(g, b);
  return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
};
const rk = (n: number, sh: number, k: number) => ((k - 1 + sh) % n) + 1;
const stepIdx = (f: number, times: number[]) => Math.max(0, times.filter((t) => f >= t).length - 1);

const useO = (t: number, out?: number, dur = 10) => {
  const f = useCurrentFrame();
  return ease(f, t, dur) * (out === undefined ? 1 : fadeTo(f, out, 0, dur));
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
    {children}
  </svg>
);

const G8: Geo = { cx: 560, cy: 458, r: 300, n: 8 };
const G6: Geo = { cx: 560, cy: 458, r: 300, n: 6 };

// ---------- the figure ----------
type Ch = { a: number; b: number; t: number; out?: number; color?: string; w?: number; dash?: boolean; op?: number; dur?: number };
type Dt = { p: Pt; t: number; out?: number; pulse?: number; color?: string };
type Lt = { k: number; ch: string; t: number; out?: number; da?: number };

const Fig: React.FC<{
  g: Geo;
  chords?: Ch[];
  dots?: Dt[];
  ptCol?: Record<number, string>;
  letters?: Lt[];
  labels?: boolean;
  lsz?: number;
  op?: number;
  under?: React.ReactNode;
  over?: React.ReactNode;
  rot?: number;
  ghost?: Ch[];
}> = ({ g, chords = [], dots = [], ptCol = {}, letters = [], labels = true, lsz = 44, op = 1, under, over, rot = 0, ghost = [] }) => {
  const f = useCurrentFrame();
  const sc = Math.max(0.5, g.r / 300);
  const line = (c: Ch, i: number, key: string, ghostMode = false) => {
    if (f < c.t) return null;
    const [x1, y1] = ptR(g, c.a);
    const [x2, y2] = ptR(g, c.b);
    const p = ease(f, c.t, c.dur ?? 20);
    const o = (c.out === undefined ? 1 : fadeTo(f, c.out, 0, 6)) * (c.op ?? 1) * (ghostMode ? 0.28 : 1);
    if (o <= 0) return null;
    const w = (c.w ?? 7) * sc;
    return c.dash || ghostMode ? (
      <line key={key + i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={c.color ?? VIO} strokeWidth={w} strokeLinecap="round" strokeDasharray={`${18 * sc} ${14 * sc}`} opacity={o * (ghostMode ? 1 : ease(f, c.t, 8))} />
    ) : (
      <line key={key + i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={c.color ?? VIO} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} opacity={o} />
    );
  };
  return (
    <Svg>
      <g opacity={op}>
        {under}
        <circle cx={g.cx} cy={g.cy} r={g.r} fill="none" stroke={INK} strokeWidth={4 * sc} />
        {ghost.map((c, i) => line(c, i, 'g', true))}
        <g transform={`rotate(${rot} ${g.cx} ${g.cy})`}>{chords.map((c, i) => line(c, i, 'c'))}</g>
        {dots.map((d, i) => {
          if (f < d.t) return null;
          const o = (d.out === undefined ? 1 : fadeTo(f, d.out, 0, 8)) * ease(f, d.t, 6);
          const s = Math.min(pop(f, d.t), 1.1);
          const pr = d.pulse !== undefined && f >= d.pulse ? ((f - d.pulse) % 36) / 36 : -1;
          return (
            <g key={i} opacity={o}>
              {pr >= 0 && <circle cx={d.p[0]} cy={d.p[1]} r={16 + 40 * pr} fill="none" stroke={AMB} strokeWidth={6} opacity={1 - pr} />}
              <circle cx={d.p[0]} cy={d.p[1]} r={16 * s * sc} fill={d.color ?? AMB} stroke="#fff" strokeWidth={3} />
            </g>
          );
        })}
        {range(g.n).map((i) => {
          const [x, y] = ptR(g, i + 1);
          return <circle key={i} cx={x} cy={y} r={14 * sc} fill={ptCol[i + 1] ?? INK} />;
        })}
        {labels &&
          range(g.n).map((i) => {
            const [x, y] = ptR(g, i + 1, g.r + 50);
            return (
              <text key={i} x={x} y={y + lsz * 0.35} textAnchor="middle" fontSize={lsz} fontWeight={800} fill={GREY}>
                {i + 1}
              </text>
            );
          })}
        {letters.map((l, i) => {
          const o = useO(l.t, l.out);
          if (o <= 0) return null;
          const th = (ang(g, l.k) + (l.da ?? 0)) * (Math.PI / 180);
          const [x, y] = [g.cx + (g.r + 100) * Math.cos(th), g.cy + (g.r + 100) * Math.sin(th)];
          return (
            <text key={i} x={x} y={y + 20} textAnchor="middle" fontSize={60} fontWeight={900} fill={VIO} opacity={o}>
              {l.ch}
            </text>
          );
        })}
        {over}
      </g>
    </Svg>
  );
};

const arcD = (g: Geo, a1: number, a2: number, rad: number) => {
  const p = (a: number) => [g.cx + rad * Math.cos((a * Math.PI) / 180), g.cy + rad * Math.sin((a * Math.PI) / 180)];
  const [x1, y1] = p(a1);
  const [x2, y2] = p(a2);
  return `M${x1} ${y1} A${rad} ${rad} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${x2} ${y2}`;
};
/** Thick arc over m consecutive points starting at point k (k may exceed n: it wraps). */
const GroupArc: React.FC<{ g: Geo; k: number; m: number; rad?: number; color?: string; w?: number; t: number; out?: number }> = ({ g, k, m, rad = 384, color = AMB, w = 12, t, out }) => {
  const o = useO(t, out, 6);
  if (o <= 0) return null;
  return <path d={arcD(g, ang(g, k) - 9, ang(g, k + m - 1) + 9, rad)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};
const StartMark: React.FC<{ g: Geo; k: number; t: number; out?: number; rad?: number }> = ({ g, k, t, out, rad = 384 }) => {
  const o = useO(t, out, 6);
  if (o <= 0) return null;
  const [x, y] = ptR(g, k, rad);
  return <circle cx={x} cy={y} r={13} fill={AMB} opacity={o} />;
};
/** A pie-slice room of the X (centre P, arc from point k1 to k2). */
const Room: React.FC<{ g: Geo; P: Pt; k1: number; k2: number; color: string; t: number; out?: number }> = ({ g, P, k1, k2, color, t, out }) => {
  const o = useO(t, out, 12);
  if (o <= 0) return null;
  const [x1, y1] = ptR(g, k1);
  const [x2, y2] = ptR(g, k2);
  const large = (k2 - k1) * (360 / g.n) > 180 ? 1 : 0;
  return <path d={`M${P[0]} ${P[1]} L${x1} ${y1} A${g.r} ${g.r} 0 ${large} 1 ${x2} ${y2} Z`} fill={color} fillOpacity={0.22 * o} />;
};
const Burst: React.FC<{ p: Pt; t: number; color?: string }> = ({ p, t, color = RED }) => {
  const f = useCurrentFrame();
  if (f < t) return null;
  const e = Math.min(1, (f - t) / 18);
  const fade = 1 - e;
  return (
    <g opacity={fade > 0 ? Math.max(fade, 0) : 0}>
      <circle cx={p[0]} cy={p[1]} r={14 + 46 * e} fill="none" stroke={color} strokeWidth={7} />
      {range(8).map((i) => (
        <line key={i} x1={p[0] + Math.cos((i * Math.PI) / 4) * (22 + 20 * e)} y1={p[1] + Math.sin((i * Math.PI) / 4) * (22 + 20 * e)} x2={p[0] + Math.cos((i * Math.PI) / 4) * (40 + 44 * e)} y2={p[1] + Math.sin((i * Math.PI) / 4) * (40 + 44 * e)} stroke={color} strokeWidth={6} strokeLinecap="round" />
      ))}
    </g>
  );
};
const Badge: React.FC<{ p: Pt; t: number; out?: number; text: string; bg?: string; size?: number }> = ({ p, t, out, text, bg = GRN, size = 44 }) => {
  const f = useCurrentFrame();
  const o = useO(t, out);
  if (o <= 0) return null;
  const w = text.length * size * 0.56 + 44;
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${Math.min(pop(f, t), 1.06)})`} opacity={o}>
      <rect x={-w / 2} y={-size * 0.8} width={w} height={size * 1.6} rx={size * 0.8} fill={bg} />
      <text y={size * 0.36} textAnchor="middle" fontSize={size} fontWeight={900} fill="#fff">{text}</text>
    </g>
  );
};

// ---------- text helpers ----------
const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; t: number; out?: number }> = ({ x, y, tex, size = 64, color = INK, t, out }) => {
  const o = useO(t, out);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) translateY(${(1 - o) * 16}px)`, opacity: o, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const TxtAt: React.FC<{ x: number; y: number; t: number; out?: number; size?: number; color?: string; weight?: number; align?: 'center' | 'left'; children: React.ReactNode }> = ({ x, y, t, out, size = 48, color = INK, weight = 800, align = 'center', children }) => {
  const o = useO(t, out);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${align === 'center' ? '-50%' : '0'}, -50%) translateY(${(1 - o) * 16}px)`, opacity: o, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, textAlign: align }}>
      {children}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; t: number; out?: number; bg?: string; fg?: string; size?: number; strikeT?: number; children: React.ReactNode }> = ({ x, y, t, out, bg = GRN, fg = '#fff', size = 64, strikeT, children }) => {
  const f = useCurrentFrame();
  const o = useO(t, out);
  if (o <= 0) return null;
  const st = strikeT !== undefined && f >= strikeT;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${Math.min(pop(f, t), 1.06)})`, opacity: o, whiteSpace: 'nowrap', background: bg, color: fg, borderRadius: 999, padding: '8px 38px', fontSize: size, fontWeight: 900, textDecoration: st ? 'line-through' : 'none', textDecorationThickness: 9, textDecorationColor: st ? RED : undefined, boxShadow: '0 6px 20px rgba(30,40,80,0.12)' }}>
      {children}
    </div>
  );
};
const Counter: React.FC<{ x: number; y: number; n: number; t: number; out?: number; size?: number; color?: string; pre?: string }> = ({ x, y, n, t, out, size = 120, color = VIO, pre = '×' }) => (
  <TxtAt x={x} y={y} t={t} out={out} size={size} color={color} weight={900}>{pre}{n}</TxtAt>
);
const Card: React.FC<{ x: number; y: number; w: number; t: number; out?: number; size?: number; children: React.ReactNode }> = ({ x, y, w, t, out, size = 46, children }) => {
  const f = useCurrentFrame();
  const o = useO(t, out, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 32px', fontSize: size, lineHeight: 1.3, fontWeight: 800, boxShadow: '0 6px 24px rgba(30,40,80,0.1)', opacity: o, ...fadeUp(f, t) }}>
      {children}
    </div>
  );
};

// ---------- question card & choices ----------
const QS = ['Eight points are marked in clockwise order around a circle.', 'Pair them into four pairs, and draw a chord between each pair.', 'In how many ways can exactly one pair of chords cross inside the circle?'];
const QText: React.FC<{ t: number[]; x?: number; y?: number; w?: number; size?: number }> = ({ t, x = 1000, y = 130, w = 880, size = 46 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 32px', fontSize: size, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {QS.map((q, i) => (
        <div key={i} style={{ opacity: ease(f, t[i], 10), fontWeight: i === 2 ? 900 : 700, color: i === 2 ? INK : '#555', marginTop: i ? 8 : 0 }}>
          {q}
        </div>
      ))}
    </div>
  );
};
const CHS = ['20', '24', '28', '32', '36'];
const CRow: React.FC<{ x: number; y: number; w: number; t: number[]; size?: number; hi?: number; hiT?: number; soft?: boolean; gap?: number }> = ({ x, y, w, t, size = 54, hi, hiT = 0, soft, gap = 12 }) => {
  const f = useCurrentFrame();
  const g = hi === undefined ? 0 : ease(f, hiT, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: 'center', gap, transform: 'translateY(-50%)' }}>
      {CHS.map((c, i) => {
        const e = i === hi ? g : 0;
        return (
          <div key={i} style={{ opacity: ease(f, t[i], 10) * (soft && i !== hi ? 0.55 : 1), background: e > 0 ? OK : C.card, color: e > 0 ? '#fff' : INK, borderRadius: 18, padding: '8px 18px', lineHeight: 1.1, fontSize: size, fontWeight: 800, display: 'flex', alignItems: 'center', boxShadow: e > 0 ? '0 10px 30px rgba(33,196,93,0.4)' : '0 4px 14px rgba(30,40,80,0.07)', transform: `translateY(${(1 - ease(f, t[i], 10)) * 20}px) scale(${1 + e * 0.08})` }}>
            <span style={{ color: e > 0 ? '#fff' : MUT, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- shared drawings ----------
const col = (c: string) => c;
const SAMPLE: [number, number, string][] = [[1, 7, VIO], [4, 8, VIO], [2, 3, GRN], [5, 6, GRN]];
const SAMPLE_COL: Record<number, string> = { 1: VIO, 7: VIO, 4: VIO, 8: VIO, 2: GRN, 3: GRN, 5: GRN, 6: GRN };
const CP = X4(G8, [1, 7], [4, 8]);
const chordsOf = (pairs: [number, number, string?][], t = 0, extra: Partial<Ch> = {}): Ch[] => pairs.map(([a, b, c]) => ({ a, b, color: c ?? VIO, t, ...extra }));
const ends = (pairs: [number, number][], color: string, into: Record<number, string> = {}) => {
  pairs.forEach(([a, b]) => { into[a] = color; into[b] = color; });
  return into;
};

// ================= scenes =================
const Intro: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Fig g={G8} chords={chordsOf(SAMPLE, 0, { dur: 1 })} ptCol={SAMPLE_COL} dots={[{ p: CP, t: 0, pulse: a(0, 2.2) }]} />
      <Chip x={1440} y={330} t={a(0, 0.3)} bg="#fff" fg={RED} size={150} strikeT={a(0, 0.65)}>24?</Chip>
      <Chip x={1440} y={600} t={a(0, 1.9)} bg={VIO} size={60}>just 1 crossing</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const pre: [number, number][] = [[1, 2], [3, 4], [5, 6], [7, 8]];
  return (
    <>
      <Fig g={G8} chords={pre.map(([x, y], i) => ({ a: x, b: y, t: a(1, 0.3 + 0.12 * i), out: a(2, 0), color: GREY, w: 6 }))} />
      <QText t={[a(0, 0.05), a(0, 0.05), a(0, 0.05)]} />
      <CRow x={1000} y={640} w={880} t={[a(3, 0.15), a(3, 0.4), a(3, 0.7), a(4, 0.15), a(4, 0.5)]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const rot = (k: number) => rk(8, 1, k);
  const mg = (cx: number): Geo => ({ cx, cy: 400, r: 170, n: 8 });
  const bl = ['4 chords', 'exactly 1 pair crosses', 'every other pair stays apart'];
  return (
    <>
      <Fig g={G8} chords={chordsOf(SAMPLE, 0, { dur: 1 })} ptCol={SAMPLE_COL} dots={[{ p: CP, t: 0 }]} />
      {bl.map((b, i) => (
        <TxtAt key={i} x={1030} y={250 + 120 * i} t={a(1, 0.15 + 0.3 * i)} out={a(2, 0)} align="left" size={56} color={i === 1 ? VIO : INK}>
          • {b}
        </TxtAt>
      ))}
      <div style={{ opacity: ease(f, a(2, 0.1), 12) }}>
        <Fig g={mg(1200)} labels={false} chords={chordsOf(SAMPLE, a(2, 0.1), { dur: 1 })} ptCol={SAMPLE_COL} dots={[{ p: X4(mg(1200), [1, 7], [4, 8]), t: a(2, 0.1) }]} />
        <Fig g={mg(1690)} labels={false} chords={chordsOf(SAMPLE.map(([x, y, c]) => [rot(x), rot(y), c] as [number, number, string]), a(2, 0.3), { dur: 1 })} ptCol={Object.fromEntries(Object.entries(SAMPLE_COL).map(([k, c]) => [rot(+k), c]))} dots={[{ p: X4(mg(1690), [rot(1), rot(7)], [rot(4), rot(8)]), t: a(2, 0.3) }]} />
      </div>
      <TxtAt x={1445} y={400} t={a(2, 0.3)} size={110} color={RED} weight={900}>≠</TxtAt>
      <TxtAt x={1445} y={660} t={a(2, 0.4)} size={52} color={INK}>points stay put</TxtAt>
      <TxtAt x={1445} y={740} t={a(2, 0.55)} size={44} color={MUT}>a turned drawing is a new pairing</TxtAt>
    </>
  );
};

const Try1: SceneComponent = ({ scene: s }) => {
  const g: Geo = { cx: 1590, cy: 440, r: 180, n: 8 };
  return (
    <>
      <QText t={[0, 0, 0]} x={80} w={780} size={38} y={130} />
      <CRow x={80} y={600} w={780} t={[0, 0, 0, 0, 0]} size={44} gap={8} />
      <Fig g={g} lsz={36} />
      <Countdown scene={s} seconds={5} x={1070} y={470} tick={TICK} />
    </>
  );
};

const XE: Record<number, string> = { 1: VIO, 2: VIO, 5: VIO, 6: VIO };
const Sol1X: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const mg = (cx: number): Geo => ({ cx, cy: 360, r: 150, n: 8 });
  const mini = (cx: number, pairs: [number, number][], t: number) => (
    <Fig g={mg(cx)} labels={false} ptCol={XE} chords={chordsOf(pairs, t, { color: GREY, w: 8, dur: 12 })} />
  );
  return (
    <>
      <Fig
        g={G8}
        ptCol={XE}
        chords={[{ a: 1, b: 5, t: a(2, 0.15), color: VIO, w: 8 }, { a: 2, b: 6, t: a(2, 0.3), color: VIO, w: 8 }]}
        dots={[{ p: X4(G8, [1, 5], [2, 6]), t: a(2, 0.5) }]}
        letters={[{ k: 1, ch: 'A', t: a(1, 0.15), da: -16 }, { k: 2, ch: 'B', t: a(1, 0.4) }, { k: 5, ch: 'C', t: a(1, 0.6), da: -17 }, { k: 6, ch: 'D', t: a(1, 0.8), da: 17 }]}
      />
      <TxtAt x={1440} y={330} t={a(0, 0.2)} out={a(1, 0)} size={380} color={VIO} weight={900}>X</TxtAt>
      <TxtAt x={1440} y={640} t={a(0, 0.5)} out={a(1, 0)} size={52}>4 ends on the circle</TxtAt>
      <div style={{ opacity: ease(useCurrentFrame(), a(2, 0.55), 12) }}>
        <TxtAt x={1230} y={170} t={a(2, 0.55)} size={44}>A–B, C–D</TxtAt>
        <TxtAt x={1660} y={170} t={a(2, 0.6)} size={44}>A–D, B–C</TxtAt>
        {mini(1230, [[1, 2], [5, 6]], a(2, 0.58))}
        {mini(1660, [[1, 6], [2, 5]], a(2, 0.62))}
        <TxtAt x={1230} y={570} t={a(2, 0.7)} size={50} color={RED}>no cross</TxtAt>
        <TxtAt x={1660} y={570} t={a(2, 0.75)} size={50} color={RED}>no cross</TxtAt>
      </div>
      <Chip x={1440} y={720} t={a(2, 0.8)} bg={VIO} size={52}>only A–C and B–D</Chip>
    </>
  );
};

const Sol1Rooms: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const P: Pt = [G8.cx, G8.cy];
  const tints = [VIO, GRN, AMB, '#3c83f6'];
  const rooms: [number, number][] = [[1, 2], [2, 5], [5, 6], [6, 9]];
  const arcCol = tints;
  const q1 = X4(G8, [4, 7], [1, 5]);
  const q2 = X4(G8, [4, 7], [2, 6]);
  const badge = (k1: number, k2: number): Pt => {
    const m = (ang(G8, k1) + ang(G8, k2)) / 2;
    return [G8.cx + 150 * Math.cos((m * Math.PI) / 180), G8.cy + 150 * Math.sin((m * Math.PI) / 180)];
  };
  const counts = ['0', '2', '0', '2'];
  return (
    <>
      <Fig
        g={G8}
        ptCol={XE}
        under={<>{rooms.map(([k1, k2], i) => <Room key={i} g={G8} P={P} k1={k1} k2={k2} color={tints[i]} t={a(0, 0.15 + 0.1 * i)} />)}</>}
        chords={[
          { a: 1, b: 5, t: 0, color: VIO, w: 8, dur: 1 },
          { a: 2, b: 6, t: 0, color: VIO, w: 8, dur: 1 },
          { a: 4, b: 7, t: a(1, 0.2), out: a(3, 0), color: RED, w: 7, dash: true },
          { a: 3, b: 4, t: a(2, 0.15), color: GRN, w: 8 },
          { a: 7, b: 8, t: a(2, 0.4), color: GRN, w: 8 },
        ]}
        over={
          <>
            {rooms.map(([k1, k2], i) => {
              const m = k2 - k1 + 1;
              return <GroupArc key={i} g={G8} k={k1} m={m} rad={386} color={arcCol[i]} w={12} t={a(0, 0.3 + 0.1 * i)} />;
            })}
            <Burst p={q1} t={a(1, 0.55)} />
            <Burst p={q2} t={a(1, 0.7)} />
            {rooms.map(([k1, k2], i) => (
              <Badge key={i} p={badge(k1, k2)} t={a(3, 0.1 + 0.15 * i)} text={counts[i]} bg={tints[i] === AMB ? '#d98a00' : tints[i]} size={50} />
            ))}
          </>
        }
        dots={[{ p: P, t: 0 }]}
      />
      <Chip x={1440} y={300} t={a(0, 0.35)} bg={VIO} size={56}>4 rooms, 4 arcs</Chip>
      <Chip x={1440} y={430} t={a(1, 0.5)} bg={RED} size={52}>jump = cross a wall</Chip>
      <Chip x={1440} y={560} t={a(2, 0.55)} bg={GRN} size={52}>stay inside a room</Chip>
      <TxtAt x={1440} y={720} t={a(3, 0.65)} size={56}>each arc: <span style={{ color: VIO }}>0, 2 or 4</span> points</TxtAt>
    </>
  );
};

const CASES = [
  { x: [5, 6, 7, 8], free: [[1, 4]], label: '4 in one arc' },
  { x: [1, 4, 7, 8], free: [[2, 2], [5, 2]], label: '2 + 2 side by side' },
  { x: [1, 4, 5, 8], free: [[2, 2], [6, 2]], label: '2 + 2 opposite' },
];
const Sol1Cases: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const xs = [330, 960, 1590];
  return (
    <>
      {CASES.map((c, i) => {
        const g: Geo = { cx: xs[i], cy: 400, r: 150, n: 8 };
        const pc: Record<number, string> = {};
        c.x.forEach((k) => (pc[k] = VIO));
        return (
          <React.Fragment key={i}>
            <Fig
              g={g}
              labels={false}
              ptCol={pc}
              op={ease(useCurrentFrame(), a(0, 0.1 + 0.1 * i), 10)}
              over={<>{c.free.map(([k, m], j) => <GroupArc key={j} g={g} k={k} m={m} rad={g.r + 30} w={10} t={a(0, 0.3 + 0.1 * i)} />)}</>}
            />
            <TxtAt x={xs[i]} y={620} t={a(1, 0.15 + 0.3 * i)} size={50} color={INK}>{c.label}</TxtAt>
          </React.Fragment>
        );
      })}
    </>
  );
};

const GB = (g: Geo, k: number, m: number) => ({ g, k, m });
const Case1: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const times = range(8).map((i) => a(0, 0.12 + 0.095 * i));
  const si = stepIdx(f, times);
  const pc = ends([[5, 7], [6, 8]], VIO);
  const mg = (cx: number): Geo => ({ cx, cy: 330, r: 130, n: 8 });
  const mini = (cx: number, pairs: [number, number][], t: number) => (
    <Fig g={mg(cx)} labels={false} ptCol={pc} chords={[...chordsOf([[5, 7], [6, 8]], t, { dur: 1, w: 8 }), ...chordsOf(pairs.map(([x, y]) => [x, y, GRN] as [number, number, string]), t, { dur: 12, w: 8 })]} />
  );
  return (
    <>
      <Fig
        g={G8}
        ptCol={pc}
        chords={[
          { a: 5, b: 7, t: a(1, 0.2), color: VIO, w: 8 },
          { a: 6, b: 8, t: a(1, 0.35), color: VIO, w: 8 },
          { a: 1, b: 2, t: a(2, 0.2), out: a(3, 0.05), color: GRN, w: 8 },
          { a: 3, b: 4, t: a(2, 0.3), out: a(3, 0.05), color: GRN, w: 8 },
          { a: 1, b: 4, t: a(3, 0.2), color: GRN, w: 8 },
          { a: 2, b: 3, t: a(3, 0.3), color: GRN, w: 8 },
        ]}
        dots={[{ p: X4(G8, [5, 7], [6, 8]), t: a(1, 0.55) }]}
        over={
          <>
            {range(8).map((i) => (
              <React.Fragment key={i}>
                <StartMark g={G8} k={i + 1} t={times[i]} out={a(1, 0)} />
                {si === i && f >= times[i] && f < a(1, 0) && <GroupArc g={G8} k={i + 1} m={4} t={times[i]} out={a(1, 0)} />}
              </React.Fragment>
            ))}
          </>
        }
      />
      <Counter x={1440} y={330} n={si + 1} t={times[0]} out={a(1, 0.1)} />
      <TxtAt x={1440} y={460} t={times[0]} out={a(1, 0.1)} size={52}>start spots</TxtAt>
      <div style={{ opacity: ease(f, a(2, 0.3), 12) }}>{mini(1230, [[1, 2], [3, 4]], a(2, 0.3))}</div>
      <div style={{ opacity: ease(f, a(3, 0.3), 12) }}>{mini(1650, [[1, 4], [2, 3]], a(3, 0.3))}</div>
      <TxtAt x={1230} y={530} t={a(2, 0.4)} size={46}>neighbours</TxtAt>
      <TxtAt x={1650} y={530} t={a(3, 0.4)} size={46}>outer + inner</TxtAt>
      <Chip x={1440} y={630} t={a(3, 0.55)} bg={GRN} size={58}>2 ways</Chip>
      <TexAt x={1440} y={760} t={a(4, 0.35)} tex={T`8 \times 2 = 16`} size={100} color={GRN} />
    </>
  );
};

const Case2: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const times = range(8).map((i) => a(2, 0.06 + 0.075 * i));
  const si = f >= times[0] ? stepIdx(f, times) : 0;
  const m = (k: number) => rk(8, si, k);
  const base: [number, number, string][] = [[1, 7, VIO], [4, 8, VIO], [2, 3, GRN], [5, 6, GRN]];
  const ch = base.map(([x, y, c]) => ({ a: m(x), b: m(y), color: c, t: a(0, 0.25), dur: x === 1 && f < times[0] ? 20 : 1, w: 8 }));
  const pc: Record<number, string> = {};
  base.forEach(([x, y, c]) => { pc[m(x)] = c; pc[m(y)] = c; });
  const inside = (x: number, y: number, fac = 0.62): Pt => {
    const p = mid(G8, m(x), m(y));
    return [G8.cx + (p[0] - G8.cx) * fac, G8.cy + (p[1] - G8.cy) * fac];
  };
  return (
    <>
      <Fig
        g={G8}
        ptCol={pc}
        chords={ch}
        dots={[{ p: X4(G8, [m(1), m(7)], [m(4), m(8)]), t: a(0, 0.5) }]}
        over={
          <>
            {range(8).map((i) => <StartMark key={i} g={G8} k={i + 1} t={times[i]} />)}
            <Badge p={inside(2, 3, 0.5)} t={a(1, 0.2)} text="1 way" size={40} />
            <Badge p={inside(5, 6, 0.55)} t={a(1, 0.5)} text="1 way" size={40} />
          </>
        }
      />
      <TxtAt x={1440} y={300} t={a(0, 0.3)} out={times[0]} size={56} color={INK}>X = 1–7 and 4–8</TxtAt>
      <Counter x={1440} y={470} n={si + 1} t={times[0]} />
      <TexAt x={1440} y={680} t={a(2, 0.82)} tex={T`8 \times 1 = 8`} size={100} color={VIO} />
    </>
  );
};

const Case3: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const times = range(8).map((i) => a(0, 0.3 + 0.085 * i));
  const si = f >= times[0] && f < a(1, 0) ? stepIdx(f, times) : 0;
  const m = (k: number) => rk(8, si, k);
  const base: [number, number, string][] = [[1, 5, VIO], [4, 8, VIO], [2, 3, GRN], [6, 7, GRN]];
  const ch = base.map(([x, y, c]) => ({ a: m(x), b: m(y), color: c, t: 0, dur: 1, w: 8 }));
  const pc: Record<number, string> = {};
  base.forEach(([x, y, c]) => { pc[m(x)] = c; pc[m(y)] = c; });
  const rot = 180 * ease(f, a(1, 0.2), 45);
  const pairs = ['(1, 5)', '(2, 6)', '(3, 7)', '(4, 8)'];
  return (
    <>
      <Fig
        g={G8}
        ptCol={pc}
        chords={ch}
        rot={rot}
        ghost={f >= a(1, 0.15) ? chordsOf(base, 0, { dur: 1, w: 8 }) : []}
        dots={[{ p: [G8.cx, G8.cy], t: 0 }]}
        over={<>{range(8).map((i) => <StartMark key={i} g={G8} k={i + 1} t={times[i]} out={a(1, 0)} />)}</>}
      />
      <Counter x={1440} y={330} n={si + 1} t={times[0]} out={a(1, 0.1)} />
      <TxtAt x={1440} y={460} t={times[0]} out={a(1, 0.1)} size={52}>start spots</TxtAt>
      <TxtAt x={1440} y={300} t={a(1, 0.2)} out={a(2, 0)} size={56} color={INK}>half turn: 180°</TxtAt>
      <Chip x={1440} y={460} t={a(1, 0.8)} out={a(2, 0)} bg={GRN} size={56}>lands on itself ✓</Chip>
      <TxtAt x={1440} y={190} t={a(2, 0.08)} size={50} color={MUT}>these starts give the same drawing</TxtAt>
      {pairs.map((p, i) => (
        <TxtAt key={i} x={1130 + 215 * i} y={330} t={a(2, 0.15 + 0.12 * i)} size={56} color={VIO}>{p}</TxtAt>
      ))}
      <TexAt x={1440} y={600} t={a(2, 0.6)} tex={T`8 \div 2 = 4`} size={100} color={AMB} />
    </>
  );
};

const Total: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <TexAt x={960} y={260} t={a(0, 0.1)} tex={T`{\color{#0cc281}16} + {\color{#7b61ff}8} + {\color{#f59f0a}4} = 28`} size={150} />
      <TxtAt x={960} y={420} t={a(0, 0.3)} size={48} color={MUT}>all four-in-a-row · side by side · opposite</TxtAt>
      <CRow x={0} y={640} w={1920} size={72} gap={26} t={[a(0, 0.35), a(0, 0.4), a(0, 0.45), a(0, 0.5), a(0, 0.55)]} hi={2} hiT={a(0, 0.7)} soft />
      <Sequence from={a(0, 0.93)} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const LET: Lt[] = [{ k: 1, ch: 'A', t: 0, da: -16 }, { k: 4, ch: 'B', t: 0 }, { k: 7, ch: 'C', t: 0 }, { k: 8, ch: 'D', t: 0 }];
const Uncross: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const mg = (cx: number): Geo => ({ cx, cy: 360, r: 150, n: 8 });
  const res: { cx: number; v: [number, number][]; title: string }[] = [
    { cx: 1230, v: [[1, 4], [7, 8]], title: 'A–B, C–D' },
    { cx: 1660, v: [[1, 8], [4, 7]], title: 'A–D, B–C' },
  ];
  return (
    <>
      <Fig
        g={G8}
        ptCol={SAMPLE_COL}
        letters={LET.map((l, i) => ({ ...l, t: a(0, 0.1 + 0.05 * i) }))}
        chords={chordsOf(SAMPLE, 0, { dur: 1, w: 8 })}
        dots={[{ p: CP, t: 0 }]}
      />
      {res.map((r, i) => {
        const g = mg(r.cx);
        const pc = ends(r.v, VIO, { ...ends([[2, 3], [5, 6]], GRN) });
        return (
          <React.Fragment key={i}>
            <div style={{ opacity: ease(f, a(i + 1, 0.2), 12) }}>
              <TxtAt x={r.cx} y={170} t={a(i + 1, 0.2)} size={46}>{r.title}</TxtAt>
              <Fig g={g} labels={false} ptCol={pc} chords={[...chordsOf(r.v, a(i + 1, 0.2), { dur: 12, w: 8 }), ...chordsOf([[2, 3, GRN], [5, 6, GRN]], a(i + 1, 0.2), { dur: 1, w: 8 })]} />
            </div>
            <TxtAt x={r.cx} y={570} t={a(3, 0.1 + 0.25 * i)} size={48} color={OK}>✓ 0 crossings</TxtAt>
          </React.Fragment>
        );
      })}
      <TxtAt x={1445} y={730} t={a(4, 0.3)} size={48}>
        <span style={{ color: VIO }}>1</span> one-crossing <span style={{ color: MUT }}>←</span> <span style={{ color: OK }}>2</span> no-crossing
      </TxtAt>
    </>
  );
};

// ---------- the 14 no-crossing drawings ----------
const PIN: [number, number][] = [[1, 2], [3, 4], [5, 6], [7, 8]];
const LAD: [number, number][] = [[1, 2], [8, 3], [7, 4], [6, 5]];
const FRK: [number, number][] = [[1, 2], [3, 4], [5, 8], [6, 7]];
const spin = (p: [number, number][], sh: number) => p.map(([x, y]) => [rk(8, sh, x), rk(8, sh, y)] as [number, number]);
const Small: React.FC<{ cx: number; cy: number; pairs: [number, number][]; t: number; r?: number }> = ({ cx, cy, pairs, t, r = 68 }) => {
  const g: Geo = { cx, cy, r, n: 8 };
  return <Fig g={g} labels={false} op={ease(useCurrentFrame(), t, 10)} chords={chordsOf(pairs.map(([x, y]) => [x, y, GRN] as [number, number, string]), 0, { dur: 1, w: 10 })} />;
};
const Shapes: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const gridO = fadeTo(f, a(2, 0), 0, 10);
  const items: { x: number; y: number; p: [number, number][] }[] = [];
  [0, 1].forEach((j) => items.push({ x: 200 + 220 * j, y: 340, p: spin(PIN, j) }));
  [0, 1, 2, 3].forEach((j) => items.push({ x: 770 + 220 * j, y: 340, p: spin(LAD, j) }));
  range(8).forEach((j) => items.push({ x: 160 + 220 * j, y: 700, p: spin(FRK, j) }));
  const bigG = G8;
  const keep: Ch[] = [{ a: 5, b: 8, t: a(2, 0.1), color: GRN, w: 8 }, { a: 6, b: 7, t: a(2, 0.1), color: GRN, w: 8 }];
  const midRoom = (
    <MidRoom t={a(2, 0.4)} out={a(3, 0.1)} />
  );
  const [x1, y1] = ptR(bigG, 1);
  void x1; void y1;
  return (
    <>
      <div style={{ opacity: gridO }}>
        {items.map((it, i) => <Small key={i} cx={it.x} cy={it.y} pairs={it.p} t={a(0, 0.15 + 0.035 * i)} />)}
        <TxtAt x={310} y={190} t={a(0, 0.3)} size={48} color={INK}>Pinwheels</TxtAt>
        <TxtAt x={1100} y={190} t={a(0, 0.35)} size={48} color={INK}>Ladders</TxtAt>
        <TxtAt x={930} y={535} t={a(0, 0.4)} size={48} color={INK}>Forks</TxtAt>
        <TxtAt x={560} y={190} t={a(1, 0.1)} size={56} color={VIO} weight={900}>↻ 2</TxtAt>
        <TxtAt x={1330} y={190} t={a(1, 0.4)} size={56} color={VIO} weight={900}>↻ 4</TxtAt>
        <TxtAt x={1160} y={535} t={a(1, 0.7)} size={56} color={VIO} weight={900}>↻ 8</TxtAt>
      </div>
      <TxtAt x={1010} y={82} t={a(0, 0.1)} out={a(2, 0)} size={56} weight={900} color={INK}>
        <span style={{ color: VIO }}>14</span> drawings with no crossing
      </TxtAt>
      <Fig
        g={bigG}
        op={ease(f, a(2, 0), 10)}
        under={midRoom}
        chords={[
          ...keep,
          { a: 1, b: 2, t: a(2, 0.1), out: a(2, 0.3), color: GRN, w: 8 },
          { a: 3, b: 4, t: a(2, 0.1), out: a(2, 0.3), color: GRN, w: 8 },
          { a: 1, b: 2, t: a(2, 0.3), out: a(3, 0.1), color: AMB, w: 11, dur: 1 },
          { a: 3, b: 4, t: a(2, 0.3), out: a(3, 0.1), color: AMB, w: 11, dur: 1 },
          { a: 1, b: 3, t: a(3, 0.2), color: VIO, w: 8 },
          { a: 2, b: 4, t: a(3, 0.3), color: VIO, w: 8 },
        ]}
        dots={[{ p: X4(bigG, [1, 3], [2, 4]), t: a(3, 0.5), pulse: a(3, 0.6) }]}
      />
      <Chip x={1440} y={300} t={a(2, 0.3)} out={a(3, 0.1)} bg={AMB} size={56}>a facing pair</Chip>
      <TxtAt x={1440} y={420} t={a(2, 0.45)} out={a(3, 0.1)} size={48}>nothing between them</TxtAt>
      <Chip x={1440} y={350} t={a(3, 0.45)} bg={VIO} size={60}>cross them</Chip>
      <Chip x={1440} y={500} t={a(3, 0.6)} bg={OK} size={60}>exactly 1 crossing</Chip>
    </>
  );
};
const MidRoom: React.FC<{ t: number; out?: number }> = ({ t, out }) => {
  const o = useO(t, out, 12);
  if (o <= 0) return null;
  const P = (k: number) => ptR(G8, k);
  const [p2, p3, p4, p5, p8, p1] = [P(2), P(3), P(4), P(5), P(8), P(1)];
  void p1;
  const d = `M${p2[0]} ${p2[1]} A300 300 0 0 1 ${p3[0]} ${p3[1]} L${p4[0]} ${p4[1]} A300 300 0 0 1 ${p5[0]} ${p5[1]} L${p8[0]} ${p8[1]} A300 300 0 0 1 ${P(1)[0]} ${P(1)[1]} Z`;
  return <path d={d} fill={AMB} fillOpacity={0.25 * o} />;
};

const Count: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const links = (pairs: [number, number][], ls: [number, number][], t0: number, step: number, color: string, outT: number): React.ReactNode =>
    ls.map(([i, j], n) => {
      const p = mid(G8, pairs[i][0], pairs[i][1]);
      const q = mid(G8, pairs[j][0], pairs[j][1]);
      const t = t0 + step * n;
      const o = ease(f, t, 8) * fadeTo(f, outT, 0, 8);
      return o > 0 ? (
        <g key={`${color}${n}${t0}`} opacity={o}>
          <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={8} strokeLinecap="round" />
          <circle cx={p[0]} cy={p[1]} r={12} fill={color} stroke="#fff" strokeWidth={3} />
          <circle cx={q[0]} cy={q[1]} r={12} fill={color} stroke="#fff" strokeWidth={3} />
        </g>
      ) : null;
    });
  const all6: [number, number][] = [[0, 1], [1, 2], [2, 3], [0, 3], [0, 2], [1, 3]];
  const cnt = (t0: number, step: number, n: number) => Math.min(n, Math.max(0, Math.floor((f - t0) / step) + 1));
  const fig = (pairs: [number, number][], t: number, out: number, extra: React.ReactNode) => (
    <Fig g={G8} chords={chordsOf(pairs.map(([x, y]) => [x, y, GRN] as [number, number, string]), t, { dur: 1, w: 9, out })} over={extra} />
  );
  const f2: [number, number][] = [[0, 1], [1, 2], [0, 2]];
  return (
    <>
      {fig(PIN, 0, a(1, 0), links(PIN, all6, a(0, 0.25), 11, AMB, a(1, 0)))}
      {fig(LAD, a(1, 0), a(2, 0), links(LAD, [[0, 1], [1, 2], [2, 3]], a(1, 0.25), 14, AMB, a(2, 0)))}
      {fig(FRK, a(2, 0), 1e9, (
        <>
          {links(FRK, f2, a(2, 0.2), 14, AMB, a(3, 0.3))}
          {links(FRK, [[2, 3]], a(2, 0.6), 14, VIO, a(3, 0.3))}
        </>
      ))}
      <TxtAt x={1440} y={250} t={a(0, 0.25)} out={a(1, 0)} size={84} color={AMB} weight={900}>{cnt(a(0, 0.25), 11, 6)} pairs</TxtAt>
      <TxtAt x={1440} y={250} t={a(1, 0.25)} out={a(2, 0)} size={84} color={AMB} weight={900}>{cnt(a(1, 0.25), 14, 3)} pairs</TxtAt>
      <TxtAt x={1440} y={250} t={a(2, 0.2)} out={a(3, 0.3)} size={84} color={AMB} weight={900}>
        {cnt(a(2, 0.2), 14, 3)} + <span style={{ color: VIO }}>{f >= a(2, 0.6) ? 1 : 0}</span> pairs
      </TxtAt>
      <TexAt x={1440} y={430} t={a(3, 0.3)} tex={T`2 \times 6 + 4 \times 3 + 8 \times 4 = 56`} size={64} />
      <TexAt x={1440} y={580} t={a(4, 0.3)} tex={T`56 \div 2 = 28 \;\checkmark`} size={90} color={OK} />
      <Card x={1030} y={680} w={820} t={a(5, 0.1)} size={44}>
        Pick this one when the no-crossing drawings are <span style={{ color: VIO }}>easy to list</span>.
      </Card>
    </>
  );
};

const Traps: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const R = (x: string) => T`{\color{#ef4343}${x}}`;
  const cards: { x: number; y: number; head: string; tex: string; notes: string[]; li: number; mini?: boolean }[] = [
    { x: 100, y: 120, head: 'A', tex: T`${R('8 \\times 1')} + 8 + 4 = 20`, notes: ['4 in a row pair 1 way?'], li: 0 },
    { x: 990, y: 120, head: 'B', tex: T`16 + 8 = 24`, notes: ['no opposite-arcs case'], li: 2 },
    { x: 100, y: 480, head: 'D', tex: T`16 + 8 + ${R('8')} = 32`, notes: ['a half turn repeats each'], li: 3, mini: true },
    { x: 990, y: 480, head: 'E', tex: T`16 + ${R('16')} + 4 = 36`, notes: ['side by side counted twice'], li: 4 },
  ];
  const mg: Geo = { cx: 700, cy: 640, r: 90, n: 8 };
  const base: [number, number, string][] = [[1, 5, VIO], [4, 8, VIO], [2, 3, GRN], [6, 7, GRN]];
  return (
    <>
      {cards.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: c.x, top: c.y, width: 830, height: 330, boxSizing: 'border-box', background: '#fff', border: `5px solid ${RED}`, borderRadius: 28, padding: '14px 28px', ...fadeUp(f, a(c.li, 0.05)), opacity: ease(f, a(c.li, 0.05), 12) }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: RED }}>Choice {c.head}</div>
          <div style={{ marginTop: 10, whiteSpace: 'nowrap', opacity: ease(f, a(c.li, 0.25), 10) }}>
            <Tex tex={c.tex} size={54} />
          </div>
          {c.notes.map((n, j) => (
            <div key={j} style={{ marginTop: 8, fontSize: 40, fontWeight: 800, color: RED, opacity: ease(f, a(c.li, 0.5 + 0.15 * j), 10) }}>{n}</div>
          ))}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 128, top: 352, display: 'flex', alignItems: 'center', gap: 18, opacity: ease(f, a(1, 0.15), 10), whiteSpace: 'nowrap' }}>
        <span style={{ fontSize: 40, fontWeight: 800, color: GRN }}>really 2 ways:</span>
        <Tex tex={T`8 \times 2 = 16`} size={54} color={GRN} />
      </div>
      <div style={{ opacity: ease(f, a(3, 0.45), 12), position: 'absolute', left: 0, top: 0 }}>
        <Fig g={{ ...mg, cx: 700, cy: 690 }} labels={false} chords={chordsOf(base, 0, { dur: 1, w: 8 })} rot={180 * ease(f, a(3, 0.55), 40)} ghost={chordsOf(base, 0, { dur: 1, w: 8 })} />
      </div>
    </>
  );
};

const Variant: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const L = ['6 points on a circle', 'paired into 3 chords', 'How many pairings have exactly 1 crossing?'];
  return (
    <>
      <Fig g={G6} />
      <div style={{ position: 'absolute', left: 1000, top: 150, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 32px', fontSize: 52, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        {L.map((q, i) => (
          <div key={i} style={{ opacity: ease(f, a(0, 0.1 + 0.3 * i), 10), fontWeight: i === 2 ? 900 : 700, color: i === 2 ? INK : '#555', marginTop: i ? 10 : 0 }}>{q}</div>
        ))}
      </div>
    </>
  );
};

const Try2: SceneComponent = ({ scene: s }) => {
  const g: Geo = { cx: 1590, cy: 440, r: 180, n: 6 };
  const L = ['6 points on a circle', 'paired into 3 chords', 'How many pairings have exactly 1 crossing?'];
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 190, width: 780, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 32px', fontSize: 42, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        {L.map((q, i) => (
          <div key={i} style={{ fontWeight: i === 2 ? 900 : 700, color: i === 2 ? INK : '#555', marginTop: i ? 10 : 0 }}>{q}</div>
        ))}
      </div>
      <Fig g={g} lsz={36} />
      <Countdown scene={s} seconds={5} x={1070} y={470} tick={TICK} />
    </>
  );
};

const VarAns: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const times = range(6).map((i) => a(1, 0.1 + 0.13 * i));
  const si = f >= times[0] ? stepIdx(f, times) : 0;
  const m = (k: number) => rk(6, si, k);
  const base: [number, number, string][] = [[3, 5, VIO], [4, 6, VIO], [1, 2, GRN]];
  const pc: Record<number, string> = {};
  base.forEach(([x, y, c]) => { pc[m(x)] = c; pc[m(y)] = c; });
  return (
    <>
      <Fig
        g={G6}
        ptCol={pc}
        chords={base.map(([x, y, c], i) => ({ a: m(x), b: m(y), color: c, t: a(0, 0.3 + 0.12 * i), dur: f < times[0] ? 20 : 1, w: 8 }))}
        dots={[{ p: X4(G6, [m(3), m(5)], [m(4), m(6)]), t: a(0, 0.5) }]}
        over={<>{range(6).map((i) => <StartMark key={i} g={G6} k={i + 1} t={times[i]} />)}</>}
      />
      <TxtAt x={1440} y={230} t={a(0, 0.2)} out={a(3, 0)} size={56}>the X takes 4 points</TxtAt>
      <TxtAt x={1440} y={340} t={a(0, 0.6)} out={a(3, 0)} size={56} color={MUT}>2 left, side by side</TxtAt>
      <Counter x={1440} y={480} n={si + 1} t={times[0]} out={a(3, 0)} />
      <Chip x={1440} y={600} t={a(1, 0.55)} out={a(3, 0)} bg={GRN} size={54}>free pair: 1 way</Chip>
      <Chip x={1440} y={760} t={a(2, 0.1)} out={a(3, 0)} bg={OK} size={110}>6</Chip>
      <TxtAt x={1440} y={230} t={a(3, 0.1)} size={54}><span style={{ color: VIO }}>5</span> no-crossing drawings</TxtAt>
      <TxtAt x={1440} y={360} t={a(3, 0.35)} size={52}>facing pairs: <span style={{ color: AMB }}>3 + 3 + 2 + 2 + 2 = 12</span></TxtAt>
      <TexAt x={1440} y={520} t={a(3, 0.65)} tex={T`12 \div 2 = 6`} size={100} color={OK} />
      <Sequence from={a(2, 0.93)} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const P: Pt = [G8.cx, G8.cy];
  const tints = [VIO, GRN, AMB, '#3c83f6'];
  const rooms: [number, number][] = [[1, 2], [2, 5], [5, 6], [6, 9]];
  return (
    <>
      <Fig
        g={G8}
        ptCol={XE}
        under={<>{rooms.map(([k1, k2], i) => <Room key={i} g={G8} P={P} k1={k1} k2={k2} color={tints[i]} t={a(0, 0.3 + 0.1 * i)} />)}</>}
        chords={[
          { a: 1, b: 5, t: a(0, 0.1), color: VIO, w: 8 },
          { a: 2, b: 6, t: a(0, 0.2), color: VIO, w: 8 },
          { a: 3, b: 4, t: a(1, 0.3), color: GRN, w: 8 },
          { a: 7, b: 8, t: a(1, 0.45), color: GRN, w: 8 },
        ]}
        dots={[{ p: P, t: a(0, 0.25) }]}
      />
      <Card x={1000} y={180} w={880} t={a(0, 0.05)} size={64}>
        <div style={{ fontSize: 40, color: GRN, marginBottom: 8 }}>Key idea</div>
        Find the <span style={{ color: VIO }}>one crossing</span> first
        <div style={{ fontSize: 48, color: VIO, marginTop: 12, opacity: ease(useCurrentFrame(), a(0, 0.5), 12) }}>its X makes 4 rooms</div>
      </Card>
      <Card x={1000} y={530} w={880} t={a(1, 0.1)} size={48}>
        Other chords stay in their room, so each arc needs an <span style={{ color: GRN }}>even</span> number of points
      </Card>
      <SignOff start={at(s, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-x': Sol1X,
  'sol1-rooms': Sol1Rooms,
  'sol1-cases': Sol1Cases,
  'sol1-case1': Case1,
  'sol1-case2': Case2,
  'sol1-case3': Case3,
  'sol1-total': Total,
  'sol2-uncross': Uncross,
  'sol2-shapes': Shapes,
  'sol2-count': Count,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 8 points, a purple X with a glow at the crossing, two "?" chords. No numbers, no answer.
const TF: Geo = { cx: 960, cy: 450, r: 300, n: 8 };
const ThumbFig: React.FC = () => {
  const c = X4(TF, [1, 7], [4, 8]);
  const q = (x: number, y: number): Pt => {
    const m = mid(TF, x, y);
    return [TF.cx + (m[0] - TF.cx) * 0.62, TF.cy + (m[1] - TF.cy) * 0.62];
  };
  return (
    <svg width={640} height={640} viewBox="600 90 720 720">
      <defs>
        <radialGradient id="gl">
          <stop offset="0" stopColor={AMB} stopOpacity={0.95} />
          <stop offset="1" stopColor={AMB} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={TF.cx} cy={TF.cy} r={TF.r} fill="none" stroke={INK} strokeWidth={8} />
      {([[2, 3], [5, 6]] as [number, number][]).map(([x, y], i) => {
        const p = ptR(TF, x);
        const r = ptR(TF, y);
        const t = q(x, y);
        return (
          <g key={i}>
            <line x1={p[0]} y1={p[1]} x2={r[0]} y2={r[1]} stroke={GREY} strokeWidth={12} strokeLinecap="round" strokeDasharray="22 18" />
            <text x={t[0]} y={t[1] + 28} textAnchor="middle" fontSize={84} fontWeight={900} fill={GREY}>?</text>
          </g>
        );
      })}
      {([[1, 7], [4, 8]] as [number, number][]).map(([x, y], i) => {
        const p = ptR(TF, x);
        const r = ptR(TF, y);
        return <line key={i} x1={p[0]} y1={p[1]} x2={r[0]} y2={r[1]} stroke={VIO} strokeWidth={16} strokeLinecap="round" />;
      })}
      <circle cx={c[0]} cy={c[1]} r={80} fill="url(#gl)" />
      <circle cx={c[0]} cy={c[1]} r={22} fill={AMB} stroke="#fff" strokeWidth={6} />
      {range(8).map((i) => {
        const p = ptR(TF, i + 1);
        return <circle key={i} cx={p[0]} cy={p[1]} r={20} fill={INK} />;
      })}
    </svg>
  );
};
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="t">It&apos;s <span style={{ color: RED }}>24</span>?</span>]}>
    <ThumbFig />
  </ThumbFrame>
);

export type { Scene };
