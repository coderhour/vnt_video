import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-corner-circles-hypotenuse';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = '#d98a00';
const RED = C.red;
const BLU = C.blue;
const DY = -50; // the whole figure sits 50 px higher than the brief's coordinates (room for braces above the captions)
type P = [number, number];

// ---------- geometry (brief's screen coordinates) ----------
const B: P = [140, 800], CC: P = [1080, 800], A: P = [741.6, 348.8];
const O1: P = [680, 620], O2: P = [920, 720], T1: P = [680, 800], T2: P = [920, 800], K: P = [680, 720];
const R1 = 180, R2 = 80;
const TOUCH: P = [846.2, 689.2];
const pol = (c: P, r: number, deg: number): P => [c[0] + r * Math.cos((deg * Math.PI) / 180), c[1] + r * Math.sin((deg * Math.PI) / 180)];
const arcD = (c: P, r: number, a0: number, a1: number) => {
  const p0 = pol(c, r, a0), p1 = pol(c, r, a1);
  return `M${p0[0]} ${p0[1]} A${r} ${r} 0 0 ${a1 > a0 ? 1 : 0} ${p1[0]} ${p1[1]}`;
};
const wedgeD = (c: P, r: number, a0: number, a1: number) => `M${c[0]} ${c[1]} L${pol(c, r, a0)[0]} ${pol(c, r, a0)[1]} ${arcD(c, r, a0, a1).replace('M', 'L')} Z`;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpP = (a: P, b: P, t: number): P => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const L = (s: Scene, i: number, t = 0) => at(s, i, t);
const pls = (f: number, s: number, d = 30) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- SVG pieces ----------
const Svg: React.FC<{ dy?: number; children: React.ReactNode }> = ({ dy = DY, children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
    <g transform={`translate(0 ${dy})`}>{children}</g>
  </svg>
);
const G: React.FC<{ s?: number; e?: number; dur?: number; children: React.ReactNode }> = ({ s = 0, e = INF, dur = 10, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return <g opacity={ease(f, s, dur) * (1 - ease(f, e - 8, 8))}>{children}</g>;
};
const Ln: React.FC<{ a: P; b: P; color?: string; w?: number; dash?: boolean; s: number; e?: number; dur?: number }> = ({ a, b, color = C.ink, w = 6, dash = false, s, e = INF, dur = 16 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, dur);
  return (
    <G s={s} e={e} dur={2}>
      <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '14 12' : undefined} />
    </G>
  );
};
const Tx: React.FC<{ x: number; y: number; s: number; e?: number; size?: number; color?: string; anchor?: 'middle' | 'start' | 'end'; children: React.ReactNode }> = ({ x, y, s, e = INF, size = 52, color = C.ink, anchor = 'middle', children }) => (
  <G s={s} e={e} dur={8}>
    <text x={x} y={y} fontSize={size} fontWeight={900} textAnchor={anchor} fill={color} stroke={C.bg} strokeWidth={12} paintOrder="stroke" strokeLinejoin="round">{children}</text>
  </G>
);
const Sub: React.FC<{ n: string }> = ({ n }) => <tspan fontSize={32} dy={10}>{n}</tspan>;
const Tn: React.FC<{ n: string }> = ({ n }) => (
  <>
    T<Sub n={n} />
  </>
);
/** A horizontal brace with a label that can change (labels = [text, from]). */
const Brace: React.FC<{ x1: number; x2: number; y: number; labels: [string, number][]; color: string; size?: number; e?: number; lx?: number }> = ({ x1, x2, y, labels, color, size = 52, e = INF, lx }) => {
  const f = useCurrentFrame();
  const s = labels[0][1];
  const p = ease(f, s, 16);
  let cur = labels[0][0];
  for (const [t, st] of labels) if (f >= st) cur = t;
  return (
    <G s={s} e={e} dur={4}>
      <path d={`M${x1} ${y - 12} V${y} H${x1 + (x2 - x1) * p} ${p >= 1 ? `V${y - 12}` : ''}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      <text x={lx ?? (x1 + x2) / 2} y={y + 56} fontSize={size} fontWeight={900} textAnchor="middle" fill={color} stroke={C.bg} strokeWidth={12} paintOrder="stroke" strokeLinejoin="round" opacity={ease(f, s + 8, 8)}>{cur}</text>
    </G>
  );
};
const RightMark: React.FC<{ p: P; u: P; v: P; size?: number; s: number; e?: number; color?: string }> = ({ p, u, v, size = 30, s, e = INF, color = C.ink }) => (
  <G s={s} e={e}>
    <path d={`M${p[0] + u[0] * size} ${p[1] + u[1] * size} L${p[0] + (u[0] + v[0]) * size} ${p[1] + (u[1] + v[1]) * size} L${p[0] + v[0] * size} ${p[1] + v[1] * size}`} fill="none" stroke={color} strokeWidth={5} />
  </G>
);
const Tick: React.FC<{ a: P; b: P; n?: number; color: string; s: number; e?: number }> = ({ a, b, n = 1, color, s, e = INF }) => {
  const m = lerpP(a, b, 0.5);
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: P = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  const nrm: P = [-u[1], u[0]];
  return (
    <G s={s} e={e}>
      {Array.from({ length: n }, (_, i) => {
        const o = (i - (n - 1) / 2) * 12;
        const c: P = [m[0] + u[0] * o, m[1] + u[1] * o];
        return <line key={i} x1={c[0] - nrm[0] * 14} y1={c[1] - nrm[1] * 14} x2={c[0] + nrm[0] * 14} y2={c[1] + nrm[1] * 14} stroke={color} strokeWidth={6} strokeLinecap="round" />;
      })}
    </G>
  );
};
const Dot: React.FC<{ p: P; color?: string; r?: number; s: number; e?: number }> = ({ p, color = C.ink, r = 9, s, e = INF }) => (
  <G s={s} e={e}>
    <circle cx={p[0]} cy={p[1]} r={r} fill={color} />
  </G>
);
const Poly: React.FC<{ pts: P[]; fill: string; stroke?: string; w?: number; dash?: boolean; s: number; e?: number }> = ({ pts, fill, stroke, w = 6, dash = false, s, e = INF }) => (
  <G s={s} e={e} dur={14}>
    <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} stroke={stroke} strokeWidth={stroke ? w : 0} strokeLinejoin="round" strokeDasharray={dash ? '14 12' : undefined} />
  </G>
);
const Arc: React.FC<{ c: P; r: number; a0: number; a1: number; color: string; s: number; e?: number; w?: number; fill?: string }> = ({ c, r, a0, a1, color, s, e = INF, w = 7, fill }) => (
  <G s={s} e={e}>
    {fill && <path d={wedgeD(c, r, a0, a1)} fill={fill} />}
    <path d={arcD(c, r, a0, a1)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
  </G>
);

// ---------- the main figure ----------
type MainProps = { radii?: boolean; letters?: boolean; p1?: number; p2?: number; marks?: number; dim?: number; children?: React.ReactNode };
const MainFig: React.FC<MainProps> = ({ radii = false, letters = true, p1 = 0, p2 = 0, marks = INF, dim = 1, children }) => (
  <Svg>
    <g opacity={dim}>
      <polygon points={`${B} ${CC} ${A}`} fill="rgba(255,255,255,0.7)" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
      <circle cx={O1[0]} cy={O1[1]} r={R1} fill="rgba(12,194,129,0.15)" stroke={GRN} strokeWidth={6 + 8 * p1} />
      <circle cx={O2[0]} cy={O2[1]} r={R2} fill="rgba(123,97,255,0.16)" stroke={VIO} strokeWidth={6 + 8 * p2} />
      <circle cx={O1[0]} cy={O1[1]} r={8} fill={GRN} />
      <circle cx={O2[0]} cy={O2[1]} r={8} fill={VIO} />
      {radii && (
        <>
          <line x1={O1[0]} y1={O1[1]} x2={T1[0]} y2={T1[1]} stroke={GRN} strokeWidth={6 + 4 * p1} />
          <line x1={O2[0]} y1={O2[1]} x2={T2[0]} y2={T2[1]} stroke={VIO} strokeWidth={6 + 4 * p2} />
          <text x={700} y={725} fontSize={64} fontWeight={900} fill={GRN} stroke="#fff" strokeWidth={10} paintOrder="stroke">9</text>
          <text x={938} y={772} fontSize={56} fontWeight={900} fill={VIO} stroke="#fff" strokeWidth={10} paintOrder="stroke">4</text>
        </>
      )}
      {letters && (
        <>
          <text x={102} y={848} fontSize={56} fontWeight={900} fill={C.ink} textAnchor="middle">B</text>
          <text x={1120} y={848} fontSize={56} fontWeight={900} fill={C.ink} textAnchor="middle">C</text>
          <text x={741.6} y={322} fontSize={56} fontWeight={900} fill={C.ink} textAnchor="middle">A</text>
        </>
      )}
    </g>
    <RightMark p={A} u={[-0.8, 0.6]} v={[0.6, 0.8]} s={marks} />
    {children}
  </Svg>
);

// ---------- question card, choices ----------
const CHOICES = ['47', '48', '51', '56', '61'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m?: number[] }> = ({ x, y, w, sz, m = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.34, ...fadeUp(f, 0, 8) }}>
      {mk(m[0], 'Right triangle ABC has its right angle at A, and AB : AC = 4 : 3.')} {mk(m[1], 'A circle of radius 9 touches AB and BC.')} {mk(m[2], 'A circle of radius 4 touches AC and BC, and touches the first circle.')} {mk(m[3], 'How long is the hypotenuse BC?')}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; start?: number; cols?: number }> = ({ x, y, size, pulses = [], start = 0, cols = 3 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: cols * 200, display: 'flex', flexWrap: 'wrap', gap: 14, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 20px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})`, fontSize: size, fontWeight: 900 }}>
            <span style={{ color: VIO }}>{LET[i]}</span>
            <span>{c}</span>
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 1, 0.05), b = L(scene, 1, 0.6);
  const xs = L(scene, 0, 0.66);
  const flash = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / (b - a + 14)))));
  return (
    <>
      <MainFig radii p1={0} p2={0}>
        <Tx x={610} y={862} s={0} size={56}>BC = ?</Tx>
        {flash > 0 && <line x1={O1[0]} y1={O1[1]} x2={O2[0]} y2={O2[1]} stroke={RED} strokeWidth={12} strokeLinecap="round" opacity={flash} />}
      </MainFig>
      <Card x={1190} y={250} w={650} h={190} start={10} />
      <Eq x={1230} y={282} start={14} tex={T`BC = 48\ ?`} size={100} color={RED} />
      <Svg dy={0}>
        <Ln a={[1730, 285]} b={[1810, 405]} color={RED} w={14} s={xs} dur={8} />
        <Ln a={[1810, 285]} b={[1730, 405]} color={RED} w={14} s={xs + 6} dur={8} />
      </Svg>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = [L(scene, 0, 0.05), L(scene, 1, 0.05), L(scene, 2, 0.05), L(scene, 3, 0.05)];
  const pulses = [L(scene, 4, 0.12), L(scene, 4, 0.45), L(scene, 4, 0.78), L(scene, 5, 0.12), L(scene, 5, 0.5)];
  const q1 = pls(f, L(scene, 1, 0.5), 40), q2 = pls(f, L(scene, 2, 0.5), 40);
  const g = pls(f, L(scene, 3, 0.45), 50);
  return (
    <>
      <MainFig radii p1={q1} p2={q2} marks={m[0] + 6}>
        <G s={L(scene, 2, 0.8)}>
          <circle cx={TOUCH[0]} cy={TOUCH[1]} r={12 + 22 * pls(f, L(scene, 2, 0.8), 30)} fill="none" stroke={AMB} strokeWidth={8} />
        </G>
        {g > 0 && <line x1={B[0]} y1={B[1]} x2={CC[0]} y2={CC[1]} stroke={AMB} strokeWidth={8 + 14 * g} strokeLinecap="round" opacity={0.45 + 0.55 * g} />}
        <Tx x={610} y={862} s={L(scene, 3, 0.2)} size={56} color={AMB}>BC = ?</Tx>
      </MainFig>
      <Chip x={741} y={196} center soft color={VIO} start={m[0] + 8}>AB : AC = 4 : 3</Chip>
      <QCard x={1180} y={110} w={700} sz={36} m={m} />
      <ChoiceRow x={1180} y={610} size={52} pulses={pulses} start={L(scene, 4, 0)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = L(scene, 0, 0.1), s1 = L(scene, 1, 0.15), t1 = L(scene, 1, 0.05);
  return (
    <>
      <MainFig p1={pls(f, s0 + 10, 40)} p2={pls(f, s0 + 50, 40)}>
        <Arc c={B} r={150} a0={0} a1={-36.87} color={GRN} s={s0} fill="rgba(12,194,129,0.35)" />
        <Arc c={CC} r={150} a0={180} a1={233.13} color={VIO} s={s0 + 40} fill="rgba(123,97,255,0.35)" />
        <Tx x={300} y={742} s={s0 + 8} size={48} color={GRN} anchor="start">corner B</Tx>
        <G s={t1}>
          <circle cx={TOUCH[0]} cy={TOUCH[1]} r={12 + 24 * pls(f, t1 + 4, 40)} fill="none" stroke={AMB} strokeWidth={8} />
          <circle cx={TOUCH[0]} cy={TOUCH[1]} r={9} fill={AMB} />
        </G>
        <Tx x={1100} y={742} s={s0 + 48} size={48} color={VIO} anchor="start">corner C</Tx>
      </MainFig>
      <Chip x={1180} y={300} start={s0 + 4} color={GRN} size={52}>circle in corner B</Chip>
      <Chip x={1180} y={410} start={s0 + 44} color={VIO} size={52}>circle in corner C</Chip>
      <Chip x={1180} y={520} start={s1} color={AMB} size={64}>BC = ?</Chip>
    </>
  );
};

// ---------- pause ----------
const ChoiceCompact = () => <ChoiceRow x={1180} y={130} size={52} start={0} />;
const Pause: SceneComponent = ({ scene }) => (
  <>
    <MainFig radii>
      <Tx x={610} y={862} s={0} size={56} color={AMB}>BC = ?</Tx>
    </MainFig>
    <ChoiceCompact />
    <Countdown scene={scene} seconds={5} x={1530} y={610} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Split: SceneComponent = ({ scene }) => {
  const a = L(scene, 0, 0.45), b = L(scene, 1, 0.1);
  return (
    <>
      <MainFig radii>
        <Ln a={O1} b={T1} color={GRN} w={8} dash s={a} />
        <Ln a={O2} b={T2} color={VIO} w={8} dash s={a} />
        <Dot p={T1} color={GRN} r={13} s={a + 10} />
        <Dot p={T2} color={VIO} r={13} s={a + 10} />
        <Tx x={580} y={792} s={a + 14} size={52} color={GRN} anchor="end"><Tn n="1" /></Tx>
        <Tx x={992} y={786} s={a + 18} size={48} color={VIO} anchor="start"><Tn n="2" /></Tx>
        <Brace x1={140} x2={680} y={826} labels={[['?', b + 4]]} color={GRN} e={INF} />
        <Brace x1={680} x2={920} y={826} labels={[['gap', b + 40]]} color={AMB} />
        <Brace x1={920} x2={1080} y={826} labels={[['?', b + 76]]} color={VIO} />
      </MainFig>
      <Eq x={1180} y={200} start={b + 90} tex={T`BC = BT_1 + \text{gap} + T_2C`} size={52} />
    </>
  );
};

// mini 3-4-5 triangle on the right panel
const mb: P = [1250, 780], mc: P = [1550, 780], ma: P = [1442, 636], mi: P = [1430, 720];
const tb: P = [1430, 780], tab: P = [1394, 672], tac: P = [1478, 684];
const Mini: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const fadeSides = l(4, 0.05);
  return (
    <>
      <MainFig dim={0.35} letters={false} />
      <Svg>
        <Poly pts={[mb, mc, ma]} fill="rgba(255,255,255,0.7)" stroke={C.ink} s={l(0, 0.1)} w={7} />
        <Tx x={1305} y={690} s={l(0, 0.35)} e={fadeSides} size={52}>4</Tx>
        <Tx x={1540} y={690} s={l(0, 0.5)} e={fadeSides} size={52}>3</Tx>
        <Tx x={1400} y={845} s={l(0, 0.6)} e={fadeSides} size={52}>5</Tx>
        <RightMark p={ma} u={[-0.8, 0.6]} v={[0.6, 0.8]} size={22} s={l(0, 0.8)} />
        <G s={l(1, 0.15)}>
          <circle cx={mi[0]} cy={mi[1]} r={60} fill="rgba(12,194,129,0.18)" stroke={GRN} strokeWidth={7} />
        </G>
        <Ln a={mi} b={tb} color={GRN} w={7} s={l(1, 0.45)} dur={12} />
        <Dot p={mi} color={GRN} s={l(1, 0.4)} />
        <Tx x={1456} y={766} s={l(1, 0.55)} size={52} color={GRN} anchor="start">r</Tx>
        <Dot p={tb} color={AMB} r={10} s={l(1, 0.6)} />
        <Dot p={tab} color={AMB} r={10} s={l(1, 0.62)} />
        <Dot p={tac} color={AMB} r={10} s={l(1, 0.64)} />
        {/* equal tangent pieces from b (one tick) and from c (two ticks) */}
        <Tick a={mb} b={tb} n={1} color={AMB} s={l(2, 0.3)} />
        <Tick a={mb} b={tab} n={1} color={AMB} s={l(2, 0.3)} />
        <Tick a={mc} b={tb} n={2} color={BLU} s={l(2, 0.6)} />
        <Tick a={mc} b={tac} n={2} color={BLU} s={l(2, 0.6)} />
        {/* the little square at a */}
        <Poly pts={[ma, tab, mi, tac]} fill="rgba(123,97,255,0.25)" s={l(3, 0.2)} />
        <Tx x={1380} y={640} s={l(3, 0.55)} size={52} color={VIO}>r</Tx>
        <Tx x={1500} y={640} s={l(3, 0.7)} size={52} color={VIO}>r</Tx>
        {/* line 4 labels */}
        <Tx x={1340} y={835} s={l(4, 0.3)} e={l(6, 0.35)} size={50} color={AMB}>4 − r</Tx>
        <Tx x={1280} y={690} s={l(4, 0.3)} size={50} color={AMB}>4 − r</Tx>
        <Tx x={1490} y={835} s={l(4, 0.6)} e={l(6, 0.35)} size={50} color={BLU}>3 − r</Tx>
        <Tx x={1590} y={718} s={l(4, 0.6)} size={50} color={BLU}>3 − r</Tx>
        <Tx x={1340} y={835} s={l(6, 0.4)} size={56} color={AMB}>3</Tx>
        <Tx x={1490} y={835} s={l(6, 0.55)} size={56} color={BLU}>2</Tx>
      </Svg>
      <Eq x={1190} y={150} start={l(5, 0.1)} tex={T`(4-r)+(3-r)=5`} size={60} />
      <Eq x={1190} y={245} start={l(5, 0.45)} tex={T`7-2r=5`} size={60} />
      <Eq x={1190} y={340} start={l(5, 0.7)} tex={T`r=1`} size={72} color={OK} />
    </>
  );
};

// ghost scaled from B / C
const gB = (k: number): P[] => [B, [140 + 100 * k, 800], [140 + 20 * 3.2 * k, 800 - 20 * 2.4 * k]];
const gC = (k: number): P[] => [CC, [1080 - 100 * k, 800], [1080 - 20 * 1.8 * k, 800 - 20 * 2.4 * k]];
const Zoom: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const k1 = 1 + 8 * ease(f, l(0, 0.25), 80);
  const k2 = 1 + 3 * ease(f, l(3, 0.15), 70);
  const inc1: P = [140 + 60 * k1, 800 - 20 * k1];
  const inc2: P = [1080 - 40 * k2, 800 - 20 * k2];
  return (
    <>
      <MainFig p1={pls(f, l(1, 0.05), 50)} p2={pls(f, l(3, 0.6), 50)}>
        <G s={l(0, 0.1)} e={l(3, 0.05)}>
          <polygon points={gB(k1).map((p) => p.join(',')).join(' ')} fill="none" stroke={GRN} strokeWidth={6} strokeDasharray="14 12" />
          <circle cx={inc1[0]} cy={inc1[1]} r={20 * k1} fill="rgba(12,194,129,0.12)" stroke={GRN} strokeWidth={5} />
        </G>
        <G s={l(3, 0.1)} e={l(3, 0.95)}>
          <polygon points={gC(k2).map((p) => p.join(',')).join(' ')} fill="none" stroke={VIO} strokeWidth={6} strokeDasharray="14 12" />
          <circle cx={inc2[0]} cy={inc2[1]} r={20 * k2} fill="rgba(123,97,255,0.12)" stroke={VIO} strokeWidth={5} />
        </G>
        <Tx x={1030} y={575} s={l(0, 0.3)} e={l(2, 0.1)} size={64} color={GRN}>×{Math.round(k1)}</Tx>
        <Dot p={T1} color={GRN} r={11} s={0} />
        <Dot p={T2} color={VIO} r={11} s={0} />
        <Tx x={580} y={792} s={0} size={52} color={GRN} anchor="end"><Tn n="1" /></Tx>
        <Tx x={992} y={786} s={0} size={48} color={VIO} anchor="start"><Tn n="2" /></Tx>
        <Brace x1={140} x2={680} y={826} labels={[['?', 0], ['3 × 9 = 27', l(2, 0.35)]]} color={GRN} />
        <Brace x1={680} x2={920} y={826} labels={[['gap', 0]]} color={AMB} />
        <Brace x1={920} x2={1080} y={826} labels={[['?', 0], ['2 × 4 = 8', l(3, 0.8)]]} color={VIO} lx={1000} size={48} />
        <Tx x={1040} y={575} s={l(3, 0.3)} e={l(3, 0.95)} size={64} color={VIO} anchor="start">×{Math.round(k2)}</Tx>
      </MainFig>
    </>
  );
};

// ---------- gap ----------
const Gap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const end = l(5, 0.92);
  const slide = ease(f, l(1, 0.5), 26);
  const K2: P = lerpP(O2, K, slide);
  return (
    <>
      <MainFig>
        <Ln a={O1} b={O2} color={BLU} w={8} s={l(0, 0.1)} />
        <Tx x={735} y={585} s={l(0, 0.45)} size={50} color={BLU}>9 + 4 = 13</Tx>
        <Ln a={O1} b={T1} color={GRN} w={7} dash s={l(1, 0.1)} dur={18} />
        <Ln a={O2} b={T2} color={VIO} w={7} dash s={l(1, 0.2)} dur={18} />
        <Dot p={T1} color={GRN} r={11} s={l(1, 0.1)} />
        <Dot p={T2} color={VIO} r={11} s={l(1, 0.2)} />
        <G s={l(1, 0.5)}>
          <line x1={O2[0]} y1={O2[1]} x2={K2[0]} y2={K2[1]} stroke={AMB} strokeWidth={8} strokeLinecap="round" />
          <circle cx={K2[0]} cy={K2[1]} r={11} fill={AMB} />
        </G>
        <RightMark p={K} u={[0, -1]} v={[1, 0]} size={30} s={l(2, 0.1)} />
        <Tx x={668} y={700} s={l(2, 0.45)} size={50} color={GRN} anchor="end">9 − 4 = 5</Tx>
        <Tx x={800} y={784} s={l(3, 0.15)} size={56} color={AMB}>12</Tx>
        <Brace x1={140} x2={680} y={826} labels={[['27', l(5, 0.15)]]} color={GRN} />
        <Brace x1={680} x2={920} y={826} labels={[['12', l(3, 0.6)]]} color={AMB} />
        <Brace x1={920} x2={1080} y={826} labels={[['8', l(5, 0.3)]]} color={VIO} />
      </MainFig>
      <Chip x={1180} y={130} start={l(3, 0.1)} soft color={BLU} size={52}>5 – 12 – 13</Chip>
      <Eq x={1180} y={250} start={l(4, 0.45)} tex={T`\text{gap} = 2\sqrt{9\times 4}`} size={56} />
      <Eq x={1180} y={340} start={l(4, 0.75)} tex={T`=2\times 6=12`} size={56} />
      <Eq x={1180} y={480} start={l(5, 0.45)} tex={T`27+12+8=47`} size={72} color={end <= f ? OK : C.ink} />
      <Win from={end}>
        <Chip x={1180} y={620} start={end} color={OK} size={64}>A · 47</Chip>
      </Win>
      <Confetti x={1500} y={640} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 (fold the angle) ----------
const Af: P = [1180, 780], Bf: P = [1460, 780], Ef: P = [1810, 780], Cf: P = [1180, 570], Ff: P = [1180, 220];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const bis = lerpP(B, [800, 800 - 660 / 3], 1);
  const e7 = l(8, 0);
  return (
    <>
      <MainFig dim={1} p1={pls(f, l(7, 0.1), 40)}>
        {/* line 1: equal perpendiculars, the bisector at B */}
        <Ln a={O1} b={[572, 476]} color={GRN} w={7} s={l(1, 0.15)} dur={14} e={l(8, 0.0)} />
        <Ln a={O1} b={T1} color={GRN} w={7} s={l(1, 0.15)} dur={14} e={l(8, 0.0)} />
        <Tick a={O1} b={[572, 476]} n={1} color={AMB} s={l(1, 0.35)} e={l(8, 0)} />
        <Tick a={O1} b={T1} n={1} color={AMB} s={l(1, 0.35)} e={l(8, 0)} />
        <Tx x={600} y={560} s={l(1, 0.4)} e={l(8, 0)} size={52} color={GRN}>9</Tx>
        <Tx x={712} y={735} s={l(1, 0.4)} e={l(8, 0)} size={52} color={GRN} anchor="start">9</Tx>
        <Ln a={B} b={bis} color={AMB} w={8} s={l(1, 0.6)} dur={20} />
        <Arc c={B} r={120} a0={0} a1={-18.43} color={BLU} s={l(1, 0.8)} />
        <Arc c={B} r={150} a0={-18.43} a1={-36.87} color={BLU} s={l(1, 0.8)} />
        {/* line 7: 9 up, 27 across */}
        <Poly pts={[B, T1, O1]} fill="rgba(245,159,10,0.22)" s={l(7, 0.1)} e={l(8, 0)} />
        <Brace x1={140} x2={680} y={826} labels={[['27', l(7, 0.55)]]} color={GRN} />
        <Brace x1={680} x2={920} y={826} labels={[['12', l(9, 0.3)]]} color={AMB} />
        <Brace x1={920} x2={1080} y={826} labels={[['8', l(9, 0.0)]]} color={VIO} />
        {/* line 8: bisector at C */}
        <Ln a={CC} b={[1080 - 0.894 * 330, 800 - 0.447 * 330]} color={AMB} w={8} s={l(8, 0.4)} dur={20} />
        <Poly pts={[CC, T2, O2]} fill="rgba(123,97,255,0.25)" s={l(8, 0.55)} />
        <Tx x={955} y={742} s={l(9, 0.0)} size={52} color={VIO}>4</Tx>
      </MainFig>
      {/* fold at B */}
      <Win from={l(1, 0.3)} to={l(8, 0.0)}>
        <Svg>
          <Poly pts={[Af, Bf, Cf]} fill="rgba(255,255,255,0.7)" stroke={C.ink} w={7} s={l(2, 0.1)} />
          <RightMark p={Af} u={[1, 0]} v={[0, -1]} size={26} s={l(2, 0.3)} />
          <Tx x={1320} y={838} s={l(2, 0.4)} size={52}>4</Tx>
          <Tx x={1140} y={685} s={l(2, 0.55)} size={52}>3</Tx>
          <Tx x={1352} y={660} s={l(2, 0.7)} size={52} color={AMB}>5</Tx>
          <Tx x={1205} y={835} s={l(2, 0.3)} size={48}>A</Tx>
          <Tx x={1460} y={835} s={l(2, 0.35)} size={48}>B</Tx>
          <Tx x={1148} y={560} s={l(2, 0.4)} size={48}>C</Tx>
          <Ln a={Bf} b={Ef} color={C.ink} w={7} dash s={l(3, 0.2)} dur={20} />
          <Tx x={1810} y={835} s={l(3, 0.3)} size={48}>E</Tx>
          <Poly pts={[Bf, Cf, Ef]} fill="rgba(245,159,10,0.25)" s={l(3, 0.45)} e={l(5, 0.0)} />
          <Ln a={Cf} b={Ef} color={C.ink} w={7} s={l(3, 0.4)} dur={14} />
          <Tx x={1635} y={838} s={l(3, 0.55)} size={52} color={AMB}>5</Tx>
          <Tick a={Bf} b={Ef} n={1} color={AMB} s={l(3, 0.6)} />
          <Tick a={Bf} b={Cf} n={1} color={AMB} s={l(3, 0.6)} />
          {/* line 4: base angles and the exterior angle */}
          <Arc c={Ef} r={90} a0={180} a1={198.43} color={BLU} s={l(4, 0.1)} w={9} />
          <Arc c={Cf} r={80} a0={18.43} a1={36.87} color={BLU} s={l(4, 0.15)} w={9} />
          <Arc c={Bf} r={70} a0={180} a1={216.87} color={VIO} s={l(4, 0.35)} w={9} />
          {/* line 5: the big right triangle A E C */}
          <Poly pts={[Af, Ef, Cf]} fill="rgba(60,131,246,0.15)" stroke={BLU} w={8} s={l(5, 0.05)} e={l(8, 0)} />
        </Svg>
        <Eq x={1190} y={130} start={l(4, 0.45)} tex={T`\angle B = x + x`} size={56} color={VIO} />
        <Eq x={1190} y={215} start={l(4, 0.8)} tex={T`x=\tfrac{1}{2}\angle B`} size={56} color={BLU} />
        <Chip x={1190} y={310} soft color={BLU} start={l(5, 0.6)} size={50}>legs 3 and 4 + 5 = 9</Chip>
        <Chip x={1190} y={400} soft color={OK} start={l(6, 0.35)} size={54}>1 up : 3 across</Chip>
      </Win>
      {/* fold at C */}
      <Win from={l(8, 0.05)} to={INF}>
        <Svg>
          <Poly pts={[Af, Bf, Cf]} fill="rgba(255,255,255,0.7)" stroke={C.ink} w={7} s={l(8, 0.05)} />
          <RightMark p={Af} u={[1, 0]} v={[0, -1]} size={26} s={l(8, 0.05)} />
          <Tx x={1320} y={838} s={l(8, 0.1)} size={52}>4</Tx>
          <Tx x={1205} y={835} s={l(8, 0.1)} size={48}>A</Tx>
          <Tx x={1460} y={835} s={l(8, 0.1)} size={48}>B</Tx>
          <Tx x={1148} y={560} s={l(8, 0.1)} size={48}>C</Tx>
          <Ln a={Cf} b={Ff} color={C.ink} w={7} dash s={l(8, 0.3)} dur={20} />
          <Tx x={1150} y={215} s={l(8, 0.45)} size={48}>F</Tx>
          <Poly pts={[Cf, Bf, Ff]} fill="rgba(245,159,10,0.25)" s={l(8, 0.55)} e={l(8, 0.97)} />
          <Ln a={Bf} b={Ff} color={C.ink} w={7} s={l(8, 0.55)} dur={14} />
          <Tick a={Cf} b={Ff} n={1} color={AMB} s={l(8, 0.6)} />
          <Tick a={Cf} b={Bf} n={1} color={AMB} s={l(8, 0.6)} />
          <Tx x={1128} y={410} s={l(8, 0.65)} size={52} color={AMB} anchor="end">5</Tx>
          <Poly pts={[Af, Bf, Ff]} fill="rgba(60,131,246,0.15)" stroke={BLU} w={8} s={l(8, 0.8)} />
          <Tx x={1128} y={720} s={l(8, 0.8)} size={52} color={BLU} anchor="end">3</Tx>
          <Arc c={Ff} r={90} a0={63.43} a1={90} color={BLU} s={l(8, 0.75)} w={9} />
        </Svg>
        <Chip x={1500} y={300} soft color={OK} start={l(8, 0.85)} size={46}>1 up : 2 across</Chip>
        <Chip x={1500} y={390} soft color={BLU} start={l(8, 0.75)} size={46}>3 + 5 = 8</Chip>
      </Win>
      <Eq x={110} y={130} start={l(9, 0.78)} tex={T`27+12+8=47`} size={60} color={OK} />
    </>
  );
};

const Cards: SceneComponent = ({ scene }) => {
  const s = L(scene, 0, 0);
  const f = useCurrentFrame();
  const pk = pop(f, L(scene, 0, 0.4));
  return (
    <>
      <Card x={110} y={170} w={820} h={470} start={s} color={GRN} />
      <Card x={990} y={170} w={820} h={470} start={s + 8} color={VIO} />
      <div style={{ position: 'absolute', left: 150, top: 200, width: 740, fontSize: 60, fontWeight: 900, color: GRN, ...fadeUp(f, s + 12) }}>Zoom the incircle</div>
      <div style={{ position: 'absolute', left: 150, top: 300, width: 740, fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, s + 20) }}>Scale up from the 3-4-5 triangle. Corner pieces are 3r and 2r.</div>
      <div style={{ position: 'absolute', left: 1030, top: 200, width: 740, fontSize: 60, fontWeight: 900, color: VIO, transform: `scale(${0.96 + 0.06 * pk})`, transformOrigin: '0 50%', ...fadeUp(f, s + 16) }}>Fold the angle</div>
      <div style={{ position: 'absolute', left: 1030, top: 300, width: 740, fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, s + 24) }}>Halve a corner angle with an isosceles triangle. Read off the slope.</div>
      <Chip x={1400} y={520} center soft color={VIO} start={L(scene, 0, 0.55)} size={50}>half a corner, fast</Chip>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ s: number; e?: number; letter: string; tex: string }> = ({ s, e = INF, letter, tex }) => (
  <>
    <Card x={1170} y={150} w={710} h={230} start={s} end={e} />
    <Chip x={1210} y={168} start={s + 4} end={e} color={RED} size={44}>Choice {letter} ✗</Chip>
    <Eq x={1210} y={252} start={s + 8} end={e} tex={tex} size={68} color={RED} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const r = ease(f, l(1, 0.1), 40);
  const bar0: P = O1, bar1: P = O2;
  const p0 = lerpP(bar0, T1, r), p1 = lerpP(bar1, [940, 800], r);
  const over = ease(f, l(1, 0.5), 10);
  const e2 = ease(f, l(2, 0.3), 30);
  return (
    <>
      <MainFig>
        <G s={l(0, 0.5)} e={l(2, 0)}>
          <line x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke={RED} strokeWidth={14} strokeLinecap="round" />
          <Tx x={(p0[0] + p1[0]) / 2 + (1 - r) * 40} y={(p0[1] + p1[1]) / 2 - 24} s={l(0, 0.5)} size={52} color={RED}>13</Tx>
        </G>
        <Brace x1={680} x2={920} y={826} labels={[['12', l(1, 0.35)]]} color={AMB} e={l(2, 0)} />
        <G s={l(1, 0.55)} e={l(2, 0)}>
          <line x1={920} y1={782} x2={940} y2={782} stroke={RED} strokeWidth={0} />
          <circle cx={930} cy={800} r={26 * over} fill="none" stroke={RED} strokeWidth={7} />
        </G>
        <Tx x={1010} y={738} s={l(1, 0.6)} e={l(2, 0)} size={48} color={RED} anchor="start">too long</Tx>
        {/* E: 26 for the gap */}
        <G s={l(2, 0.3)} e={l(3, 0)}>
          <line x1={680} y1={866} x2={680 + 500 * e2} y2={866} stroke={RED} strokeWidth={14} strokeLinecap="round" />
          <Tx x={930} y={850} s={l(2, 0.5)} size={50} color={RED}>13 + 13 = 26</Tx>
        </G>
        {/* C: wider corner */}
        <Arc c={B} r={150} a0={0} a1={-36.87} color={GRN} s={l(4, 0.0)} e={l(5, 0)} fill="rgba(12,194,129,0.3)" />
        <Arc c={CC} r={150} a0={180} a1={233.13} color={VIO} s={l(4, 0.1)} e={l(5, 0)} fill="rgba(123,97,255,0.3)" />
        <Tx x={300} y={742} s={l(4, 0.2)} e={l(5, 0)} size={52} color={GRN} anchor="start">×3</Tx>
        <Tx x={1100} y={752} s={l(4, 0.4)} e={l(5, 0)} size={56} color={VIO} anchor="start">×2</Tx>
        <Brace x1={920} x2={1080} y={826} labels={[['12 ✗', l(3, 0.55)]]} color={RED} e={l(5, 0)} />
        {/* D: x4 at B */}
        <Brace x1={140} x2={860} y={826} labels={[['4 × 9 = 36', l(5, 0.45)]]} color={RED} />
      </MainFig>
      <TCard s={l(0, 0.1)} e={l(2, 0)} letter="B" tex={T`27+13+8=48`} />
      <TCard s={l(2, 0.1)} e={l(3, 0)} letter="E" tex={T`27+26+8=61`} />
      <TCard s={l(3, 0.1)} e={l(5, 0)} letter="C" tex={T`27+12+12=51`} />
      <TCard s={l(5, 0.1)} letter="D" tex={T`36+12+8=56`} />
      <Chip x={1210} y={420} start={l(4, 0.45)} end={l(5, 0)} color={RED} size={52}>×2, not ×3</Chip>
      <Chip x={1210} y={420} start={l(5, 0.5)} color={RED} size={52}>×4 at B ✗</Chip>
    </>
  );
};

// ---------- variant ----------
const VB: P = [140, 800], VC: P = [1040, 800], VA: P = [464, 368], OB: P = [320, 710], OC: P = [560, 640];
const VarFig: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <Svg>
    <polygon points={`${VB} ${VC} ${VA}`} fill="rgba(255,255,255,0.7)" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    <circle cx={OB[0]} cy={OB[1]} r={90} fill="rgba(12,194,129,0.15)" stroke={GRN} strokeWidth={6} />
    <circle cx={OC[0]} cy={OC[1]} r={160} fill="rgba(123,97,255,0.16)" stroke={VIO} strokeWidth={6} />
    <circle cx={OB[0]} cy={OB[1]} r={8} fill={GRN} />
    <circle cx={OC[0]} cy={OC[1]} r={8} fill={VIO} />
    <line x1={OB[0]} y1={OB[1]} x2={OB[0]} y2={800} stroke={GRN} strokeWidth={6} />
    <line x1={OC[0]} y1={OC[1]} x2={OC[0]} y2={800} stroke={VIO} strokeWidth={6} />
    <text x={338} y={768} fontSize={56} fontWeight={900} fill={GRN} stroke="#fff" strokeWidth={10} paintOrder="stroke">9</text>
    <text x={578} y={776} fontSize={64} fontWeight={900} fill={VIO} stroke="#fff" strokeWidth={10} paintOrder="stroke">16</text>
    <text x={102} y={848} fontSize={56} fontWeight={900} fill={C.ink} textAnchor="middle">B</text>
    <text x={1080} y={848} fontSize={56} fontWeight={900} fill={C.ink} textAnchor="middle">C</text>
    <text x={464} y={342} fontSize={56} fontWeight={900} fill={C.ink} textAnchor="middle">A</text>
    <RightMark p={VA} u={[-0.6, 0.8]} v={[0.8, 0.6]} s={0} />
    {children}
  </Svg>
);
const VCardPanel: React.FC<{ start: number; sz?: number }> = ({ start, sz = 38 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1180, top: 130, width: 700, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.34, ...fadeUp(f, start, 8) }}>
      Now AB : AC = 3 : 4. The circle at B has radius 9, the circle at C has radius 16, and they touch. How long is BC?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VarFig>
      <Tx x={590} y={862} s={L(scene, 1, 0.3)} size={56} color={AMB}>BC = ?</Tx>
    </VarFig>
    <Chip x={380} y={140} center soft color={VIO} start={L(scene, 0, 0.3)} size={50}>AB : AC = 3 : 4</Chip>
    <VCardPanel start={0} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarFig />
    <VCardPanel start={0} sz={36} />
    <Countdown scene={scene} seconds={5} x={1530} y={620} tick={TICK} />
  </>
);
const VarSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const end = l(4, 0.92);
  return (
    <>
      <VarFig>
        <Brace x1={140} x2={320} y={826} labels={[['2 × 9 = 18', l(0, 0.45)]]} color={GRN} size={50} />
        <Brace x1={560} x2={1040} y={826} labels={[['3 × 16 = 48', l(1, 0.45)]]} color={VIO} size={50} />
        <Ln a={OB} b={OC} color={BLU} w={8} s={l(2, 0.1)} />
        <Tx x={480} y={598} s={l(2, 0.25)} size={52} color={BLU}>9 + 16 = 25</Tx>
        <Ln a={[560, 710]} b={OC} color={AMB} w={8} s={l(2, 0.55)} dur={14} />
        <Tx x={585} y={688} s={l(2, 0.7)} size={52} color={AMB} anchor="start">7</Tx>
        <Ln a={OB} b={[560, 710]} color={AMB} w={8} s={l(3, 0.1)} dur={16} />
        <RightMark p={[560, 710]} u={[-1, 0]} v={[0, -1]} size={26} s={l(3, 0.3)} />
        <Tx x={440} y={768} s={l(3, 0.35)} size={52} color={AMB}>24</Tx>
        <Brace x1={320} x2={560} y={826} labels={[['24', l(3, 0.6)]]} color={AMB} size={50} />
      </VarFig>
      <Chip x={1180} y={200} start={l(2, 0.7)} soft color={AMB} size={52}>16 − 9 = 7</Chip>
      <Chip x={1180} y={300} start={l(3, 0.45)} soft color={BLU} size={52}>7 – 24 – 25</Chip>
      <Eq x={1180} y={420} start={l(4, 0.5)} tex={T`18+24+48=90`} size={72} color={f >= end ? OK : C.ink} />
      <Win from={end}>
        <Chip x={1180} y={560} start={end} color={OK} size={64}>BC = 90</Chip>
      </Win>
      <Confetti x={1500} y={620} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const RRow: React.FC<{ y: number; start: number; color: string; tex: string }> = ({ y, start, color, tex }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 140, top: y, width: 1640, boxSizing: 'border-box', background: C.card, borderLeft: `14px solid ${color}`, borderRadius: 24, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10) }}>
      <Tex tex={tex} size={64} />
    </div>
  );
};
const Recap: SceneComponent = ({ scene }) => (
  <>
    <RRow y={150} start={L(scene, 0, 0.35)} color={AMB} tex={T`BC=\text{corner}+\text{gap}+\text{corner}`} />
    <RRow y={330} start={L(scene, 1, 0.1)} color={GRN} tex={T`3\text{-}4\text{-}5:\ \text{narrow corner } 3r,\ \text{wide corner } 2r`} />
    <RRow y={510} start={L(scene, 2, 0.15)} color={VIO} tex={T`\text{gap}=2\sqrt{r_1 r_2}`} />
    <SignOff start={L(scene, 3, 0.1)} text="Keep exploring!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-mini': Mini,
  'sol1-zoom': Zoom,
  'sol1-gap': Gap,
  sol2: Sol2,
  'sol2-when': Cards,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-solve': VarSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the main figure, a red "?" under BC. No 47, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="u">It&apos;s <span style={{ color: RED }}>48</span>?</span>]}>
    <svg width={680} height={380} viewBox="100 300 1020 570" style={{ overflow: 'visible' }}>
      <polygon points={`${B} ${CC} ${A}`} fill="rgba(255,255,255,0.8)" stroke={C.ink} strokeWidth={14} strokeLinejoin="round" />
      <circle cx={O1[0]} cy={O1[1]} r={R1} fill="rgba(12,194,129,0.22)" stroke={GRN} strokeWidth={14} />
      <circle cx={O2[0]} cy={O2[1]} r={R2} fill="rgba(123,97,255,0.25)" stroke={VIO} strokeWidth={14} />
      <text x={640} y={640} fontSize={170} fontWeight={900} textAnchor="middle" fill={GRN} stroke={C.bg} strokeWidth={14} paintOrder="stroke">9</text>
      <text x={920} y={752} fontSize={130} fontWeight={900} textAnchor="middle" fill={VIO} stroke={C.bg} strokeWidth={12} paintOrder="stroke">4</text>
      <text x={610} y={868} fontSize={150} fontWeight={900} textAnchor="middle" fill={RED}>?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
