import type React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer } from '../../lib/ui';

export const SLUG = '2026-12-25-top-piece-equals-base';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;

const GREEN = C.primary; // AH, the "green piece"
const PURPLE = C.violet; // BC, the "purple base"
const ORANGE = C.amber; // the equal angles
const GREY = '#8a91a0';
const ALT = '#b4bac8';
const BLUE = C.blue;

// ---------- geometry (maths coordinates, y up) ----------
const A_: Pt = [3, 15];
const B_: Pt = [0, 0];
const C_: Pt = [13, 0];
const H_: Pt = [3, 2];
const D_: Pt = [3, 0];
const E_: Pt = [9, 6];
const F_: Pt = [0.5, 2.5];
const O_: Pt = [6.5, 6.5];
const K_: Pt = [13, 13];
const R_ = 6.5 * Math.SQRT2;
const SQ4: Pt = [-6, 9]; // fourth corner of the square on EA, EB

type V = { ox: number; oy: number; k: number };
type M = (p: Pt) => Pt;
const mk = (v: V): M => (p) => [v.ox + p[0] * v.k, v.oy - p[1] * v.k];
const V_I: V = { ox: 674, oy: 785, k: 43 };
const V_Q: V = { ox: 1100, oy: 785, k: 43 };
const V_T: V = { ox: 110, oy: 800, k: 32 };
const V_S: V = { ox: 380, oy: 785, k: 43 };
const V_C: V = { ox: 430, oy: 715, k: 36 };
const V_V: V = { ox: 110, oy: 800, k: 70 };

const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const rotP = (p: Pt, c: Pt, th: number): Pt => {
  const dx = p[0] - c[0];
  const dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(th) - dy * Math.sin(th), c[1] + dx * Math.sin(th) + dy * Math.cos(th)];
};
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));
const pts2s = (pts: Pt[]) => pts.map((p) => p.join(',')).join(' ');
const dirS = (p: Pt, q: Pt): Pt => {
  const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  return [(q[0] - p[0]) / d, (q[1] - p[1]) / d];
};

// ---------- drawing primitives (all in maths coords through `m`) ----------
const Seg: React.FC<{ m: M; a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; prog?: number; glow?: number }> = ({ m, a, b, color, w = 7, o = 1, dash, prog = 1, glow = 0 }) => {
  if (o <= 0 || prog <= 0) return null;
  const s = m(a);
  const e = m(lerp(a, b, prog));
  return (
    <>
      {glow > 0 && <line x1={s[0]} y1={s[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w + 26} strokeLinecap="round" opacity={0.3 * glow} />}
      <line x1={s[0]} y1={s[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />
    </>
  );
};
const Shade: React.FC<{ m: M; pts: Pt[]; color: string; o: number; edge?: string; dash?: string; w?: number }> = ({ m, pts, color, o, edge, dash, w = 6 }) =>
  o <= 0 ? null : (
    <>
      {color !== 'none' && <polygon points={pts2s(pts.map(m))} fill={color} opacity={o} />}
      {edge && <polygon points={pts2s(pts.map(m))} fill="none" stroke={edge} strokeWidth={w} strokeLinejoin="round" opacity={Math.min(1, o * 3)} strokeDasharray={dash} />}
    </>
  );
const Lbl: React.FC<{ m: M; p: Pt; dx?: number; dy?: number; text: string; color?: string; size?: number; o?: number }> = ({ m, p, dx = 0, dy = 0, text, color = C.ink, size = 52, o = 1 }) => {
  if (o <= 0) return null;
  const q = m(p);
  return (
    <text x={q[0] + dx} y={q[1] + dy} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );
};
const Dot: React.FC<{ m: M; p: Pt; color: string; r?: number; o?: number }> = ({ m, p, color, r = 11, o = 1 }) => {
  if (o <= 0) return null;
  const q = m(p);
  return <circle cx={q[0]} cy={q[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />;
};
/** Angle arc at P between the rays to a and b (`rad` px). */
const Arc: React.FC<{ m: M; at: Pt; a: Pt; b: Pt; rad?: number; color: string; o?: number; w?: number; prog?: number; scale?: number }> = ({ m, at: P, a, b, rad = 70, color, o = 1, w = 9, prog = 1, scale = 1 }) => {
  if (o <= 0 || prog <= 0) return null;
  const p = m(P);
  const u = dirS(p, m(a));
  const v = dirS(p, m(b));
  const cross = u[0] * v[1] - u[1] * v[0];
  const r = rad * scale;
  const d = `M ${p[0] + u[0] * r} ${p[1] + u[1] * r} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${p[0] + v[0] * r} ${p[1] + v[1] * r}`;
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog} />;
};
/** Right-angle square at screen point p with sides toward screen points a and b. */
const RMarkS: React.FC<{ p: Pt; a: Pt; b: Pt; s?: number; o?: number; color?: string }> = ({ p, a, b, s = 24, o = 1, color = C.ink }) => {
  if (o <= 0) return null;
  const u = dirS(p, a);
  const v = dirS(p, b);
  const q: Pt[] = [
    [p[0] + u[0] * s, p[1] + u[1] * s],
    [p[0] + (u[0] + v[0]) * s, p[1] + (u[1] + v[1]) * s],
    [p[0] + v[0] * s, p[1] + v[1] * s],
  ];
  return <polyline points={pts2s(q)} fill="none" stroke={color} strokeWidth={4} opacity={o} />;
};
const RMark: React.FC<{ m: M; at: Pt; a: Pt; b: Pt; s?: number; o?: number; color?: string }> = ({ m, at: P, a, b, s = 24, o = 1, color }) => (
  <RMarkS p={m(P)} a={m(a)} b={m(b)} s={s} o={o} color={color} />
);
const Ticks: React.FC<{ m: M; p: Pt; q: Pt; n: number; color: string; o: number }> = ({ m, p, q, n, color, o }) => {
  if (o <= 0) return null;
  const a = m(p);
  const b = m(q);
  const c: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const d = dirS(a, b);
  const nx = -d[1];
  const ny = d[0];
  return (
    <g opacity={o} stroke={color} strokeWidth={7} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const off = (i - (n - 1) / 2) * 16;
        const cx = c[0] + d[0] * off;
        const cy = c[1] + d[1] * off;
        return <line key={i} x1={cx - nx * 16} y1={cy - ny * 16} x2={cx + nx * 16} y2={cy + ny * 16} />;
      })}
    </g>
  );
};
/** Parallel-direction chevrons at the middle of a segment (p to q). */
const Par: React.FC<{ m: M; p: Pt; q: Pt; n: number; color: string; o: number; t?: number }> = ({ m, p, q, n, color, o, t = 0.5 }) => {
  if (o <= 0) return null;
  const a = m(p);
  const b = m(q);
  const c = lerp(a, b, t);
  const d = dirS(a, b);
  const nx = -d[1];
  const ny = d[0];
  return (
    <g opacity={o} stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none">
      {Array.from({ length: n }, (_, i) => {
        const off = (i - (n - 1) / 2) * 26;
        const tx = c[0] + d[0] * (off + 10);
        const ty = c[1] + d[1] * (off + 10);
        const bx = tx - d[0] * 20;
        const by = ty - d[1] * 20;
        return <path key={i} d={`M ${bx + nx * 16} ${by + ny * 16} L ${tx} ${ty} L ${bx - nx * 16} ${by - ny * 16}`} />;
      })}
    </g>
  );
};

type LabKey = 'A' | 'B' | 'C' | 'H' | 'D' | 'E';
const LABEL_AT: Record<LabKey, [Pt, number, number]> = {
  A: [A_, 44, -10],
  B: [B_, -34, 30],
  C: [C_, 34, 30],
  H: [H_, -38, 0],
  D: [D_, 0, 42],
  E: [E_, 40, -6],
};

/** The main figure: triangle, AH green, BC purple, and whatever else the scene asks for. */
const Fig: React.FC<{
  m: M;
  alt?: [number, number, number];
  marks?: number;
  lab?: Partial<Record<LabKey, number>>;
  gAH?: number;
  gBC?: number;
  labA?: [number, number];
  markE2?: number;
}> = ({ m, alt = [0, 0, 0], marks = 0, lab = {}, gAH = 0, gBC = 0, labA, markE2 = 0 }) => (
  <>
    <Shade m={m} pts={[A_, B_, C_]} color="none" o={1} edge={C.ink} />
    <Seg m={m} a={A_} b={D_} color={ALT} w={4} prog={alt[0]} />
    <Seg m={m} a={B_} b={E_} color={ALT} w={4} prog={alt[1]} />
    <Seg m={m} a={C_} b={F_} color={ALT} w={4} prog={alt[2]} />
    <Seg m={m} a={B_} b={C_} color={PURPLE} w={14} glow={gBC} />
    <Seg m={m} a={A_} b={H_} color={GREEN} w={14} glow={gAH} />
    <RMark m={m} at={D_} a={A_} b={C_} o={marks * (alt[0] >= 1 ? 1 : 0)} />
    <RMark m={m} at={E_} a={A_} b={B_} o={marks * (alt[1] >= 1 ? 1 : 0)} />
    <RMark m={m} at={F_} a={A_} b={C_} o={marks * (alt[2] >= 1 ? 1 : 0)} />
    <RMark m={m} at={E_} a={C_} b={B_} o={markE2} />
    {(Object.keys(lab) as LabKey[]).map((k) => {
      const [p, dx, dy] = LABEL_AT[k];
      const o = lab[k] ?? 0;
      return <Lbl key={k} m={m} p={p} dx={k === 'A' && labA ? labA[0] : dx} dy={k === 'A' && labA ? labA[1] : dy} text={k} o={o} />;
    })}
  </>
);

// ---------- text panels ----------
const Panel: React.FC<{ x: number; y?: number; w: number; gap?: number; children: React.ReactNode }> = ({ x, y = 130, w, gap = 24, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexDirection: 'column', gap }}>{children}</div>
);
const PBox: React.FC<{ start: number; color?: string; children: React.ReactNode; end?: number; size?: number }> = ({ start, color = C.violet, children, end, size = 50 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ opacity: o, transform: `scale(${0.92 + 0.08 * pop(f, start)})`, background: C.card, border: `6px solid ${color}`, borderRadius: 26, padding: '14px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', visibility: o <= 0.001 ? 'hidden' : 'visible' }}>
      {children}
    </div>
  );
};
const Gd: React.FC<{ c: string; r?: number }> = ({ c, r = 15 }) => <span style={{ display: 'inline-block', width: r * 2, height: r * 2, borderRadius: '50%', background: c }} />;
const Tx: React.FC<{ t: string; size?: number; color?: string }> = ({ t, size = 56, color }) => <Tex tex={t} size={size} color={color} />;
const cG = (s: string) => T`\textcolor{#0cc281}{${s}}`;
const cP = (s: string) => T`\textcolor{#7b61ff}{${s}}`;

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the question card (left) ----------
const CHOICES = ['30°', '36°', '40°', '45°', '60°'];
const QCard: React.FC<{ x: number; y: number; w: number; start: (i: number) => number; size?: number }> = ({ x, y, w, start, size = 46 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 32px', boxShadow: '0 10px 30px rgba(30,40,80,0.10)' }}>
      <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.5 }}>
        In acute triangle <Tex tex="ABC" size={size} />, the altitudes meet at <Tex tex="H" size={size} />, and <Tex tex={T`\textcolor{#0cc281}{AH} = \textcolor{#7b61ff}{BC}`} size={size} />. What is <Tex tex={T`\angle BAC`} size={size} />?
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 22 }}>
        {CHOICES.map((c, i) => (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.bg, borderRadius: 18, padding: '8px 22px', fontSize: 46, fontWeight: 800 }}>
            <span style={{ color: C.muted, fontSize: 34, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const m = mk(V_I);
  const g1 = pulse(f, l(0, 0.2), l(0, 0.5));
  const g2 = pulse(f, l(0, 0.6), l(0, 0.92));
  const p = ease(f, l(1, 0.05), 26);
  const th = (Math.PI / 2) * (1 - p);
  const c0: Pt = [3, 8.5];
  const c1: Pt = [6.5, -0.95];
  const c = lerp(c0, c1, p);
  const e0: Pt = [c[0] + 6.5 * Math.cos(th), c[1] + 6.5 * Math.sin(th)];
  const e1: Pt = [c[0] - 6.5 * Math.cos(th), c[1] - 6.5 * Math.sin(th)];
  return (
    <>
      <Stage>
        <Fig m={m} alt={[1, 1, 1]} gAH={g1} gBC={g2} />
        {p > 0.02 && <Seg m={m} a={e0} b={e1} color={GREEN} w={14} />}
        <Lbl m={m} p={[14.2, -0.45]} text="=" size={96} o={ease(f, l(1, 0.5), 8)} />
        <Lbl m={m} p={A_} dy={-62} text="?" size={110} color={C.violet} o={ease(f, l(1, 0.7), 10)} />
      </Stage>
      <div style={{ position: 'absolute', left: 60, top: 270, width: 500, fontSize: 56, fontWeight: 900, lineHeight: 1.3, ...fadeUp(f, l(0, 0.05)) }}>
        <span style={{ color: GREEN }}>the green piece</span>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 400, width: 500, fontSize: 56, fontWeight: 900, lineHeight: 1.3, ...fadeUp(f, l(0, 0.5)) }}>
        <span style={{ color: PURPLE }}>the purple base</span>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const m = mk(V_Q);
  const a = (k: number) => ease(f, l(0, 0.05 + 0.2 * k), 36);
  const eqO = pulse(f, l(1, 0.45), l(1, 0.95));
  return (
    <>
      <Stage>
        <Fig m={m} alt={[a(0), a(1), a(2)]} marks={ease(f, l(0, 0.8), 8)} lab={{ A: 1, B: 1, C: 1, H: ease(f, l(0, 0.5), 8) }} gAH={eqO} gBC={eqO} />
        <Dot m={m} p={H_} color={C.ink} r={14 + 8 * pulse(f, l(0, 0.55), l(0, 0.8))} o={ease(f, l(0, 0.5), 8)} />
        <Arc m={m} at={A_} a={B_} b={C_} rad={80} color={C.violet} w={9} prog={ease(f, l(1, 0.6), 14)} />
        <Lbl m={m} p={A_} dx={-58} dy={92} text="?" size={80} color={C.violet} o={ease(f, l(1, 0.7), 10)} />
      </Stage>
      <QCard x={60} y={130} w={930} start={(i) => (i < 3 ? l(2, 0.05 + 0.3 * i) : l(3, 0.05 + 0.4 * (i - 3)))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const m = mk(V_Q);
  const altA = ease(f, l(0, 0.3), 30);
  return (
    <>
      <Stage>
        <Fig m={m} alt={[1, 1, 1]} marks={1} lab={{ A: 1, B: 1, C: 1, H: 1 }} gAH={pulse(f, l(2, 0.1), l(2, 0.4))} gBC={pulse(f, l(2, 0.4), l(2, 0.7))} />
        <Seg m={m} a={A_} b={D_} color={C.ink} w={9} prog={altA} o={1 - ease(f, l(1, 0.1), 8)} />
        <Arc m={m} at={A_} a={B_} b={C_} rad={80} color={ORANGE} w={10} prog={ease(f, l(2, 0.6), 14)} />
        <Dot m={m} p={H_} color={C.ink} r={14 + 12 * pulse(f, l(1, 0.5), l(1, 0.9))} />
      </Stage>
      <Panel x={60} w={900}>
        <PBox start={l(0, 0.1)} color={C.ink}>altitude: corner to the opposite side, at 90°</PBox>
        <PBox start={l(1, 0.1)} color={C.blue}>
          <Tx t={T`\text{acute: every angle} < 90^\circ`} size={50} />
        </PBox>
        <PBox start={l(2, 0.3)} color={GREEN}>
          <Tx t={T`${cG('AH')} = ${cP('BC')}`} />
        </PBox>
        <PBox start={l(2, 0.55)} color={C.violet}>
          <Tx t={T`\angle BAC = \;?`} />
        </PBox>
      </Panel>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const m = mk(V_T);
  return (
    <>
      <Stage>
        <Fig m={m} alt={[1, 1, 1]} marks={1} lab={{ A: 1, B: 1, C: 1, H: 1 }} labA={[40, -8]} />
        <Arc m={m} at={A_} a={B_} b={C_} rad={56} color={C.violet} w={8} />
      </Stage>
      <QCard x={620} y={150} w={780} size={42} start={() => 0} />
      <Countdown scene={scene} seconds={5} x={1650} y={400} tick={TICK} />
    </>
  );
};

const SolPair: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const m = mk(V_S);
  const bE = ease(f, l(1, 0.15), 30);
  return (
    <>
      <Stage>
        <Shade m={m} pts={[A_, E_, H_]} color={GREEN} o={0.28 * ease(f, l(2, 0.35), 12)} edge={GREEN} />
        <Shade m={m} pts={[B_, E_, C_]} color={PURPLE} o={0.22 * ease(f, l(3, 0.35), 12)} edge={PURPLE} />
        <Fig m={m} alt={[0, bE, 0]} lab={{ A: 1, B: 1, C: 1, H: 1, E: ease(f, l(1, 0.5), 8) }} gAH={pulse(f, l(0, 0.1), l(0, 0.4)) + pulse(f, l(4, 0.1), l(4, 0.5))} gBC={pulse(f, l(0, 0.5), l(0, 0.85)) + pulse(f, l(4, 0.1), l(4, 0.5))} />
        <RMark m={m} at={E_} a={A_} b={B_} o={ease(f, l(1, 0.65), 6)} />
        <RMark m={m} at={E_} a={C_} b={B_} o={ease(f, l(1, 0.75), 6)} />
      </Stage>
      <Panel x={1030} w={820}>
        <PBox start={l(2, 0.3)} color={GREEN}>
          <Tx t={T`${cG('AH')}`} /> is the longest side
        </PBox>
        <PBox start={l(3, 0.3)} color={PURPLE}>
          <Tx t={T`${cP('BC')}`} /> is the longest side
        </PBox>
        <PBox start={l(4, 0.15)} color={C.green}>
          <Tx t={T`${cG('AH')} = ${cP('BC')}`} /> <span style={{ color: C.green }}>✓</span>
        </PBox>
        <PBox start={l(4, 0.6)} color={ORANGE}>
          angles?
        </PBox>
      </Panel>
    </>
  );
};

const SolAngles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const m = mk(V_S);
  return (
    <>
      <Stage>
        <Shade m={m} pts={[A_, D_, C_]} color={BLUE} o={0.14 * ease(f, l(0, 0.55), 12)} edge={BLUE} dash="14 10" w={5} />
        <Shade m={m} pts={[B_, E_, C_]} color={PURPLE} o={0.14 * ease(f, l(2, 0.1), 12)} edge={PURPLE} dash="14 10" w={5} />
        <Fig m={m} alt={[ease(f, l(0, 0.1), 16), 1, 0]} lab={{ A: 1, B: 1, C: 1, H: 1, E: 1, D: ease(f, l(0, 0.15), 8) }} markE2={1} />
        <RMark m={m} at={E_} a={A_} b={B_} />
        <RMark m={m} at={D_} a={A_} b={C_} o={ease(f, l(0, 0.45), 6)} />
        <Arc m={m} at={A_} a={D_} b={C_} rad={96} color={ORANGE} w={11} prog={ease(f, l(1, 0.1), 14)} />
        <Arc m={m} at={C_} a={A_} b={B_} rad={90} color={GREY} w={11} prog={ease(f, l(1, 0.4), 14)} scale={1 + 0.25 * pulse(f, l(2, 0.25), l(2, 0.6))} />
        <Arc m={m} at={B_} a={E_} b={C_} rad={96} color={ORANGE} w={11} prog={ease(f, l(3, 0.1), 14)} />
      </Stage>
      <Panel x={1030} w={820}>
        <PBox start={l(1, 0.5)} color={ORANGE}>
          <Gd c={ORANGE} /> <Tx t={T`= 90^\circ -`} /> <Gd c={GREY} />
        </PBox>
        <PBox start={l(3, 0.45)} color={ORANGE}>
          <Gd c={ORANGE} /> <Tx t={T`= 90^\circ -`} /> <Gd c={GREY} />
        </PBox>
        <PBox start={l(3, 0.8)} color={C.green}>
          the orange angles are equal
        </PBox>
      </Panel>
    </>
  );
};

/** Rigid pose of a triangle [E, X, Y] (maths coords, X = orange vertex) into the panel: E at `target`, EX pointing right. */
const poseTwin = (tri: Pt[], m: M, target: Pt, s1: number, p: number): Pt[] => {
  const Es = m(tri[0]);
  const Xs = m(tri[1]);
  const phi = -Math.atan2(Xs[1] - Es[1], Xs[0] - Es[0]) * p;
  const s = 1 + (s1 - 1) * p;
  const pos: Pt = [Es[0] + (target[0] - Es[0]) * p, Es[1] + (target[1] - Es[1]) * p];
  return tri.map((q) => {
    const qs = m(q);
    const dx = qs[0] - Es[0];
    const dy = qs[1] - Es[1];
    return [pos[0] + s * (dx * Math.cos(phi) - dy * Math.sin(phi)), pos[1] + s * (dx * Math.sin(phi) + dy * Math.cos(phi))];
  });
};
const TW1: Pt[] = [E_, A_, H_]; // twin AEH
const TW2: Pt[] = [E_, B_, C_]; // twin BEC
const TWIN_S = 26 / 44;
const TG1: Pt = [1080, 700];
const TG2: Pt = [1530, 700];

const TwinsAt: React.FC<{ m: M; p: number; o: number; glow: number; ticks: number; legs: number }> = ({ m, p, o, glow, ticks, legs }) => {
  if (o <= 0) return null;
  const t1 = poseTwin(TW1, m, TG1, TWIN_S, p);
  const t2 = poseTwin(TW2, m, TG2, TWIN_S, p);
  const one = (t: Pt[], color: string, names: string) => (
    <g opacity={o}>
      <polygon points={pts2s(t)} fill={color} fillOpacity={0.25} stroke={color} strokeWidth={6} strokeLinejoin="round" />
      <line x1={t[0][0]} y1={t[0][1]} x2={t[1][0]} y2={t[1][1]} stroke={ORANGE} strokeWidth={8 + 10 * glow} strokeLinecap="round" opacity={0.35 + 0.65 * glow} />
      <RMarkS p={t[0]} a={t[1]} b={t[2]} s={20 + 0 * p} />
      <circle cx={t[1][0]} cy={t[1][1]} r={16} fill={ORANGE} stroke="#fff" strokeWidth={3} />
      {ticks > 0 && (
        <g stroke={C.ink} strokeWidth={7} strokeLinecap="round" opacity={ticks}>
          <line x1={(t[0][0] + t[1][0]) / 2} y1={t[0][1] + 16} x2={(t[0][0] + t[1][0]) / 2} y2={t[0][1] + 48} />
        </g>
      )}
      {legs > 0 && null}
      {[0, 1, 2].map((i) => {
        const cx = (t[0][0] + t[1][0] + t[2][0]) / 3;
        const cy = (t[0][1] + t[1][1] + t[2][1]) / 3;
        const d = dirS([cx, cy], t[i]);
        return (
          <text key={i} x={t[i][0] + d[0] * 40} y={t[i][1] + d[1] * 40} fill={C.ink} opacity={Math.max(0, (p - 0.8) / 0.2)} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10} strokeLinejoin="round">
            {names[i]}
          </text>
        );
      })}
    </g>
  );
  return (
    <>
      {one(t1, GREEN, 'EAH')}
      {one(t2, PURPLE, 'EBC')}
    </>
  );
};

const SolTwins: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const m = mk(V_S);
  const rot = ease(f, l(0, 0.25), 36);
  const th = (Math.PI / 2) * rot;
  const cp = TW1.map((q) => rotP(q, E_, th));
  const copyO = ease(f, l(0, 0.05), 8) * (1 - ease(f, l(1, 0.02), 6));
  const pull = ease(f, l(1, 0.1), 36);
  const twinO = ease(f, l(1, 0.02), 4) * (1 - ease(f, l(3, 0.02), 14));
  const glow = pulse(f, l(1, 0.65), l(1, 0.97));
  const tk = ease(f, l(2, 0.45), 8);
  const sq = [E_, A_, SQ4, B_];
  const sqO = ease(f, l(4, 0.05), 20);
  return (
    <>
      <Stage>
        <Shade m={m} pts={TW2} color={PURPLE} o={0.22 * ease(f, l(0, 0.0), 10)} edge={PURPLE} />
        <Shade m={m} pts={[A_, B_, E_]} color={BLUE} o={0.18 * ease(f, l(3, 0.05), 14)} edge={BLUE} />
        <Shade m={m} pts={sq} color="none" o={sqO} edge={C.ink} dash="16 12" w={5} />
        {copyO > 0 && <polygon points={pts2s(cp.map(m))} fill={GREEN} fillOpacity={0.35 * copyO} stroke={GREEN} strokeWidth={6} strokeLinejoin="round" opacity={copyO} />}
        <Shade m={m} pts={TW1} color={GREEN} o={0.22 * (1 - ease(f, l(1, 0.02), 6)) * ease(f, l(0, 0.0), 10)} edge={GREEN} />
        <Fig m={m} alt={[0, 1, 0]} lab={{ A: 1, B: 1, C: 1, H: 1, E: 1 }} markE2={1} />
        <RMark m={m} at={E_} a={A_} b={B_} />
        <Ticks m={m} p={E_} q={A_} n={1} color={C.ink} o={tk} />
        <Ticks m={m} p={E_} q={B_} n={1} color={C.ink} o={tk} />
        <RMark m={m} at={E_} a={A_} b={B_} s={30} o={ease(f, l(3, 0.5), 6)} />
        <Arc m={m} at={A_} a={B_} b={E_} rad={110} color={BLUE} w={11} prog={ease(f, l(4, 0.55), 14)} />
        <Arc m={m} at={A_} a={H_} b={E_} rad={96} color={ORANGE} w={11} o={1 - ease(f, l(3, 0.02), 10)} />
        <Arc m={m} at={B_} a={C_} b={E_} rad={96} color={ORANGE} w={11} o={1 - ease(f, l(3, 0.02), 10)} />
        <Seg m={m} a={A_} b={E_} color={ORANGE} w={10} o={pulse(f, l(2, 0.05), l(2, 0.4))} glow={1} />
        <Seg m={m} a={B_} b={E_} color={ORANGE} w={10} o={pulse(f, l(2, 0.4), l(2, 0.75))} glow={1} />
        <TwinsAt m={m} p={pull} o={twinO} glow={glow} ticks={tk} legs={0} />
      </Stage>
      <Panel x={1030} w={600}>
        <PBox start={l(0, 0.45)} color={C.green}>
          <Tx t={T`\triangle AEH \cong \triangle BEC`} size={52} />
        </PBox>
        <PBox start={l(2, 0.45)} color={C.ink}>
          <Tx t={T`AE = BE`} />
        </PBox>
        <PBox start={l(4, 0.7)} color={BLUE}>
          <Tx t={T`\angle BAE = 45^\circ`} />
        </PBox>
        <PBox start={l(5, 0.1)} color={C.green}>
          <Tx t={T`\angle BAC = 45^\circ`} />
        </PBox>
      </Panel>
      <Answer x={1760} y={560} value="D" start={l(5, 0.78)} chime={CHIME} />
    </>
  );
};

const CircleFig: React.FC<{ m: M; circ?: number; diam?: number; kc?: number; ka?: number; marks?: number; lab?: Partial<Record<LabKey | 'K', number>>; keepPar?: number }> = ({ m, circ = 1, diam = 0, kc = 0, ka = 0, marks = 0, lab = {} }) => {
  const o = m(O_);
  const r = R_ * (m([1, 0])[0] - m([0, 0])[0]);
  return (
    <>
      <circle cx={o[0]} cy={o[1]} r={r} fill="none" stroke={C.blue} strokeWidth={6} opacity={circ > 0 ? 1 : 0} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - circ} transform={`rotate(-90 ${o[0]} ${o[1]})`} />
      <Shade m={m} pts={[A_, B_, C_]} color="none" o={1} edge={C.ink} />
      <Seg m={m} a={B_} b={C_} color={PURPLE} w={14} />
      <Seg m={m} a={A_} b={H_} color={GREEN} w={14} />
      <Dot m={m} p={H_} color={C.ink} r={9} />
      <Seg m={m} a={B_} b={K_} color={C.blue} w={8} prog={diam} />
      <Seg m={m} a={K_} b={C_} color={C.ink} w={7} prog={kc} />
      <Seg m={m} a={K_} b={A_} color={C.ink} w={7} prog={ka} />
      <RMark m={m} at={C_} a={B_} b={K_} s={26} o={marks} />
      <RMark m={m} at={A_} a={B_} b={K_} s={26} o={marks} />
      <Dot m={m} p={O_} color={C.blue} r={9} o={diam >= 0.5 ? 1 : 0} />
      {(['A', 'B', 'C', 'H', 'K'] as const).map((k) => {
        const p = k === 'K' ? K_ : LABEL_AT[k][0];
        const dx = k === 'A' ? -42 : k === 'K' ? 42 : k === 'H' ? -36 : LABEL_AT[k][1];
        const dy = k === 'A' ? -36 : k === 'K' ? -14 : k === 'H' ? 42 : LABEL_AT[k][2];
        return <Lbl key={k} m={m} p={p} dx={dx} dy={dy} text={k} o={lab[k] ?? 0} />;
      })}
    </>
  );
};

const Sol2Circle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const m = mk(V_C);
  return (
    <>
      <Stage>
        <CircleFig m={m} circ={ease(f, l(0, 0.25), 40)} diam={ease(f, l(1, 0.1), 40)} kc={ease(f, l(2, 0.15), 18)} ka={ease(f, l(2, 0.35), 18)} marks={ease(f, l(3, 0.4), 8)} lab={{ A: 1, B: 1, C: 1, H: 1, K: ease(f, l(1, 0.65), 8) }} />
      </Stage>
      <Panel x={1010} w={800}>
        <PBox start={l(2, 0.3)} color={C.blue}>
          <Tx t={T`BK \text{ is a diameter}`} size={52} />
        </PBox>
        <PBox start={l(3, 0.35)} color={C.ink}>
          <Tx t={T`\angle BCK = 90^\circ`} />
        </PBox>
        <PBox start={l(3, 0.6)} color={C.ink}>
          <Tx t={T`\angle BAK = 90^\circ`} />
        </PBox>
      </Panel>
    </>
  );
};

const Sol2Box: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const m = mk(V_C);
  const cF = ease(f, l(1, 0.05), 24);
  const par = [K_, A_, H_, C_];
  return (
    <>
      <Stage>
        <Shade m={m} pts={par} color={BLUE} o={0.2 * ease(f, l(2, 0.35), 14)} edge={BLUE} />
        <CircleFig m={m} diam={1} kc={1} ka={1} marks={0} lab={{ A: 1, B: 1, C: 1, H: 1, K: 1 }} />
        <Seg m={m} a={H_} b={D_} color={ALT} w={4} prog={ease(f, l(0, 0.1), 14)} />
        <RMark m={m} at={D_} a={A_} b={C_} o={ease(f, l(0, 0.6), 6)} />
        <Lbl m={m} p={D_} dy={40} text="D" o={ease(f, l(0, 0.6), 6)} />
        <Seg m={m} a={C_} b={F_} color={ALT} w={4} prog={cF} />
        <RMark m={m} at={F_} a={A_} b={C_} o={ease(f, l(1, 0.45), 6)} />
        <Par m={m} p={C_} q={K_} n={1} color={ORANGE} o={ease(f, l(0, 0.3), 8)} />
        <Par m={m} p={H_} q={A_} n={1} color={ORANGE} o={ease(f, l(0, 0.4), 8)} t={0.28} />
        <Par m={m} p={A_} q={K_} n={2} color={BLUE} o={ease(f, l(1, 0.55), 8)} />
        <Par m={m} p={H_} q={C_} n={2} color={BLUE} o={ease(f, l(1, 0.65), 8)} t={0.4} />
        <Seg m={m} a={K_} b={C_} color={GREEN} w={10} o={ease(f, l(3, 0.1), 10)} />
      </Stage>
      <Panel x={1010} w={800}>
        <PBox start={l(0, 0.5)} color={ORANGE}>
          <Tx t={T`KC \parallel AH`} />
        </PBox>
        <PBox start={l(1, 0.7)} color={BLUE}>
          <Tx t={T`KA \parallel CH`} />
        </PBox>
        <PBox start={l(2, 0.4)} color={C.green}>
          <Tx t={T`KC = AH`} />
        </PBox>
        <PBox start={l(3, 0.3)} color={C.green}>
          <Tx t={T`KC = ${cG('AH')} = ${cP('BC')}`} />
        </PBox>
      </Panel>
    </>
  );
};

const Sol2Angle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const m = mk(V_C);
  const sight = ease(f, l(1, 0.1), 22);
  const triO = 0.2 * ease(f, l(0, 0.2), 12) * (1 - ease(f, l(1, 0.05), 10));
  return (
    <>
      <Stage>
        <Shade m={m} pts={[B_, C_, K_]} color={BLUE} o={triO} edge={BLUE} />
        <CircleFig m={m} diam={1} kc={1} ka={0} marks={0} lab={{ A: 1, B: 1, C: 1, H: 1, K: 1 }} />
        <Ticks m={m} p={B_} q={C_} n={1} color={C.ink} o={ease(f, l(0, 0.4), 8)} />
        <Ticks m={m} p={K_} q={C_} n={1} color={C.ink} o={ease(f, l(0, 0.4), 8)} />
        <Lbl m={m} p={K_} dx={-10} dy={78} text="45°" size={50} color={BLUE} o={ease(f, l(0, 0.65), 8) * (1 - ease(f, l(1, 0.1), 8))} />
        <Seg m={m} a={K_} b={B_} color={C.blue} w={5} prog={1} />
        <Seg m={m} a={A_} b={C_} color={C.ink} w={5} prog={sight} />
        <Arc m={m} at={K_} a={B_} b={C_} rad={90} color={ORANGE} w={11} prog={ease(f, l(1, 0.45), 14)} />
        <Arc m={m} at={A_} a={B_} b={C_} rad={90} color={ORANGE} w={11} prog={ease(f, l(1, 0.55), 14)} />
        <Lbl m={m} p={A_} dx={70} dy={40} text="45°" size={50} color={C.green} o={ease(f, l(2, 0.25), 8)} />
      </Stage>
      <Panel x={1010} w={830}>
        <PBox start={l(1, 0.65)} color={ORANGE} size={46}>
          same side of BC, same arc BC
        </PBox>
        <PBox start={l(2, 0.15)} color={C.green}>
          <Tx t={T`\angle BAC = 45^\circ`} /> <span style={{ color: C.green }}>✓</span>
        </PBox>
        <PBox start={l(3, 0.3)} color={C.violet} size={46}>
          Solution 1: twin triangles
        </PBox>
        <PBox start={l(3, 0.55)} color={C.blue} size={46}>
          Solution 2: circle and diameter
        </PBox>
      </Panel>
      <Chime start={l(2, 0.8)} />
    </>
  );
};

// ---------- traps: a live figure, BC = 1, angle B = 75 degrees, only the angle at A changes ----------
const TV: V = { ox: 230, oy: 790, k: 320 };
const trapGeo = (alpha: number) => {
  const a = (alpha * Math.PI) / 180;
  const c = Math.sin(a + (75 * Math.PI) / 180) / Math.sin(a);
  const A: Pt = [c * Math.cos((75 * Math.PI) / 180), c * Math.sin((75 * Math.PI) / 180)];
  const H: Pt = [A[0], (A[0] * (1 - A[0])) / A[1]];
  const dx = 1 - A[0];
  const dy = -A[1];
  const t = -(A[0] * dx + A[1] * dy) / (dx * dx + dy * dy);
  const E: Pt = [A[0] + t * dx, A[1] + t * dy];
  return { A, H, E, ah: A[1] - H[1] };
};
const kf = (f: number, fr: number[], v: number[]) => {
  let i = 0;
  while (i < fr.length - 2 && f > fr[i + 1]) i++;
  const p = ease(f, fr[i], fr[i + 1] - fr[i]);
  return v[i] + (v[i + 1] - v[i]) * p;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const m = mk(TV);
  const alpha = kf(f, [0, l(0, 0.1), l(1, 0.5), l(2, 0.3), l(5, 0.0), l(5, 0.3)], [30, 30, 58, 36, 36, 60]);
  const { A, H, E, ah } = trapGeo(alpha);
  const Bp: Pt = [0, 0];
  const Cp: Pt = [1, 0];
  const bs = 280;
  const bTop = (v: number) => 770 - v * bs;
  const stop = ease(f, l(2, 0.3), 10);
  const abeO = stop * (1 - ease(f, l(4, 0.0), 10)) + ease(f, l(6, 0.05), 10); // ABE shows again for the 60 degree line
  const redCard = (i: number, text: string, tex: string, st: number) => (
    <PBox key={i} start={st} color={C.red} size={46}>
      <span style={{ color: C.red }}>{text}</span> <Tx t={tex} size={50} /> <span style={{ color: C.red }}>✗</span>
    </PBox>
  );
  const tri = (cx: number, base: number, s: number): Pt[] => [
    [cx - s / 2, base],
    [cx + s / 2, base],
    [cx, base - (s * Math.sqrt(3)) / 2],
  ];
  const eq = tri(1660, 820, 300);
  const eqO = ease(f, l(5, 0.3), 14) * (1 - ease(f, l(6, 0.0), 8));
  const ctr: Pt = [1660, 820 - (300 * Math.sqrt(3)) / 6];
  return (
    <>
      <Stage>
        <Shade m={m} pts={[A, Bp, E]} color={BLUE} o={0.2 * abeO} edge={BLUE} />
        <polygon points={pts2s([A, Bp, Cp].map(m))} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <Seg m={m} a={Bp} b={E} color={ALT} w={4} />
        <Seg m={m} a={A} b={[A[0], 0]} color={ALT} w={4} />
        <Seg m={m} a={Bp} b={Cp} color={PURPLE} w={14} />
        <Seg m={m} a={A} b={H} color={GREEN} w={14} />
        <Seg m={m} a={A} b={E} color={BLUE} w={10} o={abeO} glow={pulse(f, l(2, 0.55), l(3, 0.8)) + pulse(f, l(6, 0.1), l(6, 0.5))} />
        <Seg m={m} a={Bp} b={E} color={BLUE} w={10} o={ease(f, l(6, 0.05), 10)} glow={pulse(f, l(6, 0.5), l(6, 0.9))} />
        <Lbl m={m} p={E} dx={36} dy={-6} text="E" size={48} />
        <Lbl m={m} p={H} dx={38} dy={-44} text="H" size={44} />
        <Arc m={m} at={A} a={H} b={E} rad={70} color={ORANGE} w={9} />
        <Arc m={m} at={Bp} a={Cp} b={E} rad={90} color={ORANGE} w={9} />
        <Arc m={m} at={Bp} a={E} b={A} rad={112} color={BLUE} w={9} o={stop * (1 - ease(f, l(4, 0.0), 10))} />
        <Lbl m={m} p={Bp} dx={-34} dy={30} text="B" size={48} />
        <Lbl m={m} p={Cp} dx={34} dy={30} text="C" size={48} />
        <Lbl m={m} p={A} dx={40} dy={-10} text="A" size={48} />
        <Lbl m={m} p={Bp} dx={122} dy={-134} text="54°" size={48} color={BLUE} o={stop * (1 - ease(f, l(4, 0.0), 10))} />
        {/* bars: AH green against BC purple */}
        <rect x={640} y={bTop(ah)} width={90} height={ah * bs} fill={GREEN} rx={10} />
        <rect x={760} y={bTop(1)} width={90} height={bs} fill={PURPLE} rx={10} />
        <text x={685} y={812} fontSize={48} fontWeight={900} fontFamily={NUNITO} textAnchor="middle" fill={GREEN}>AH</text>
        <text x={805} y={812} fontSize={48} fontWeight={900} fontFamily={NUNITO} textAnchor="middle" fill={PURPLE}>BC</text>
        {/* equilateral triangle with its altitudes */}
        <g opacity={eqO}>
          <polygon points={pts2s(eq)} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          {eq.map((p, i) => {
            const q = eq[(i + 1) % 3];
            const mid: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
            const o = eq[(i + 2) % 3];
            return <line key={i} x1={o[0]} y1={o[1]} x2={mid[0]} y2={mid[1]} stroke={ALT} strokeWidth={4} />;
          })}
          <circle cx={ctr[0]} cy={ctr[1]} r={8} fill={C.ink} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 80, top: 130, fontSize: 46, fontWeight: 800, color: C.muted, opacity: 1 - ease(f, l(2, 0.6), 10) }}>angle at A slides</div>
      <Panel x={960} w={880}>
        <PBox start={l(1, 0.3)} color={C.ink} end={l(4, 0)}>
          <Tx t={T`\dfrac{${cG('AH')}}{${cP('BC')}} = \dfrac{AE}{BE}`} size={54} />
        </PBox>
        <PBox start={l(3, 0.3)} color={C.green} end={l(4, 0)}>
          <Tx t={T`AE > BE \;\Rightarrow\; ${cG('AH')} > ${cP('BC')}`} size={52} />
        </PBox>
      </Panel>
      <Panel x={960} y={130} w={880}>
        {redCard(0, 'A', T`30^\circ:\; AH \approx 1.73 \cdot BC`, l(4, 0.15))}
        {redCard(1, 'B', T`36^\circ:\; AH \approx 1.38 \cdot BC`, l(4, 0.4))}
        {redCard(2, 'C', T`40^\circ:\; AH \approx 1.19 \cdot BC`, l(4, 0.65))}
      </Panel>
      <Panel x={960} y={730} w={880}>
        <PBox start={l(6, 0.05)} color={BLUE} size={46}>
          <Tx t={T`AE < BE \;\Rightarrow\; ${cG('AH')} < ${cP('BC')}`} size={50} />
        </PBox>
      </Panel>
      <div style={{ position: 'absolute', left: 960, top: 520, width: 520 }}>
        <PBox start={l(5, 0.2)} color={C.red} size={46}>
          <span style={{ color: C.red }}>E</span> <Tx t={T`60^\circ`} size={50} /> <span style={{ color: C.red }}>✗</span>
          <div style={{ width: '100%', fontSize: 46 }}>
            <PBoxInner start={l(6, 0.3)}>
              <Tx t={T`AH \approx 0.58 \cdot BC`} size={46} />
            </PBoxInner>
          </div>
        </PBox>
      </div>
    </>
  );
};
const PBoxInner: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return <div style={{ ...fadeUp(f, start, 10), height: 'auto' }}>{children}</div>;
};

// ---------- variant ----------
const VB: Pt = [0, 0];
const VC: Pt = [10.392, 0];
const VA: Pt = [3.144, 8.638];
const VH: Pt = [3.144, 2.638];
const VE: Pt = [6.098, 5.117];
const VD: Pt = [3.144, 0];
const VA2: Pt = [2 * VE[0] - VA[0], 2 * VE[1] - VA[1]];

const VFig: React.FC<{ m: M; bE?: number; showE?: boolean; shadeABE?: number; mirror?: number; twins?: number; arcs?: number; q?: number; ans?: number }> = ({ m, bE = 0, showE = false, shadeABE = 0, mirror = 0, twins = 0, arcs = 0, q = 1, ans = 0 }) => (
  <>
    <Shade m={m} pts={[VA, VB, VE]} color={BLUE} o={0.2 * shadeABE} edge={BLUE} />
    <Shade m={m} pts={[VA, VE, VH]} color={GREEN} o={0.28 * twins} edge={GREEN} />
    <Shade m={m} pts={[VB, VE, VC]} color={PURPLE} o={0.22 * twins} edge={PURPLE} />
    <Shade m={m} pts={[VA, VB, VA2]} color="none" o={mirror} edge={C.ink} dash="16 12" w={5} />
    <Seg m={m} a={VE} b={VA2} color={C.ink} w={5} dash="16 12" o={mirror} />
    <Shade m={m} pts={[VA, VB, VC]} color="none" o={1} edge={C.ink} />
    <Seg m={m} a={VA} b={VD} color={ALT} w={4} />
    <Seg m={m} a={VB} b={VE} color={ALT} w={4} prog={bE} />
    <Seg m={m} a={VB} b={VC} color={PURPLE} w={14} />
    <Seg m={m} a={VA} b={VH} color={GREEN} w={14} />
    <RMark m={m} at={VE} a={VA} b={VB} o={showE ? 1 : 0} s={26} />
    <Arc m={m} at={VA} a={VH} b={VE} rad={100} color={ORANGE} w={9} o={arcs} />
    <Arc m={m} at={VB} a={VC} b={VE} rad={90} color={ORANGE} w={9} o={arcs} />
    <Lbl m={m} p={VA} dx={44} dy={-12} text="A" />
    <Lbl m={m} p={VB} dx={-34} dy={30} text="B" />
    <Lbl m={m} p={VC} dx={34} dy={30} text="C" />
    <Lbl m={m} p={VH} dx={-38} dy={0} text="H" />
    <Lbl m={m} p={VE} dx={40} dy={-6} text="E" o={showE ? 1 : 0} />
    <Arc m={m} at={VA} a={VB} b={VC} rad={60} color={BLUE} w={9} o={q} />
    <Lbl m={m} p={VA} dx={-92} dy={22} text="60°" size={48} color={BLUE} o={q} />
    <Lbl m={m} p={[3.144, 5.6]} dx={-34} dy={0} text="6" size={52} color={GREEN} o={q} />
    <Lbl m={m} p={[5.2, 0]} dy={-40} text="?" size={64} color={PURPLE} o={q * (1 - ans)} />
    <Lbl m={m} p={[5.2, 0]} dy={-44} text="6√3" size={56} color={PURPLE} o={ans} />
  </>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const m = mk(V_V);
  return (
    <>
      <Stage>
        <VFig m={m} q={ease(f, l(1, 0.3), 10)} />
      </Stage>
      <Panel x={1000} w={860}>
        <PBox start={l(0, 0.3)} color={C.ink} size={46}>
          new acute triangle, altitudes meet at H
        </PBox>
        <PBox start={l(1, 0.15)} color={BLUE}>
          <Tx t={T`\angle A = 60^\circ`} />
        </PBox>
        <PBox start={l(1, 0.3)} color={GREEN}>
          <Tx t={T`${cG('AH')} = 6`} />
        </PBox>
        <PBox start={l(1, 0.55)} color={PURPLE}>
          <Tx t={T`${cP('BC')} = \;?`} />
        </PBox>
      </Panel>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const m = mk(V_V);
  return (
    <>
      <Stage>
        <VFig m={m} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1400} y={400} tick={TICK} />
    </>
  );
};

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const m = mk(V_V);
  const bE = ease(f, l(0, 0.1), 26);
  const mir = ease(f, l(1, 0.15), 20);
  const sd = (p: Pt, q: Pt, dx: number, dy: number, text: string, o: number, color = C.ink) => {
    const a = m(p);
    const b = m(q);
    return o <= 0 ? null : (
      <text x={(a[0] + b[0]) / 2 + dx} y={(a[1] + b[1]) / 2 + dy} fontSize={48} fontWeight={900} fontFamily={NUNITO} textAnchor="middle" dominantBaseline="central" fill={color} opacity={o} paintOrder="stroke" stroke={C.bg} strokeWidth={9}>
        {text}
      </text>
    );
  };
  const sdO = ease(f, l(1, 0.55), 10);
  return (
    <>
      <Stage>
        <VFig m={m} bE={bE} showE={f >= l(0, 0.4)} shadeABE={ease(f, l(0, 0.55), 12) * (1 - ease(f, l(2, 0.1), 10))} mirror={mir * (1 - ease(f, l(2, 0.1), 10))} twins={ease(f, l(2, 0.15), 12)} arcs={ease(f, l(2, 0.3), 10)} q={1} ans={ease(f, l(3, 0.25), 10)} />
        {sd(VA, VE, 44, 10, '1', sdO * (1 - ease(f, l(2, 0.1), 10)))}
        {sd(VB, VE, 44, 36, '√3', ease(f, l(1, 0.65), 10) * (1 - ease(f, l(2, 0.1), 10)))}
        {sd(VA, VB, -50, -20, '2', ease(f, l(1, 0.75), 10) * (1 - ease(f, l(2, 0.1), 10)))}
      </Stage>
      <Panel x={1000} w={860}>
        <PBox start={l(1, 0.8)} color={BLUE}>
          <Tx t={T`BE = \sqrt{3}\cdot AE`} />
        </PBox>
        <PBox start={l(2, 0.5)} color={C.green} size={46}>
          <Tx t={T`\dfrac{${cP('BC')}}{${cG('AH')}} = \dfrac{BE}{AE} = \sqrt{3}`} size={52} />
        </PBox>
        <PBox start={l(3, 0.25)} color={C.green}>
          <Tx t={T`${cP('BC')} = 6\sqrt{3}`} size={62} />
        </PBox>
      </Panel>
      <Chime start={l(3, 0.82)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const m = mk(V_S);
  const rot = ease(f, l(1, 0.1), 36);
  const th = (Math.PI / 2) * rot;
  const cp = TW1.map((q) => rotP(q, E_, th));
  return (
    <>
      <Stage>
        <Shade m={m} pts={TW1} color={GREEN} o={0.22} edge={GREEN} />
        <Shade m={m} pts={TW2} color={PURPLE} o={0.22} edge={PURPLE} />
        {f >= l(1, 0.05) && <polygon points={pts2s(cp.map(m))} fill={GREEN} fillOpacity={0.35} stroke={GREEN} strokeWidth={6} strokeLinejoin="round" />}
        <Fig m={m} alt={[0, 1, 0]} lab={{ A: 1, B: 1, C: 1, H: 1, E: 1 }} markE2={1} />
        <RMark m={m} at={E_} a={A_} b={B_} />
        <Arc m={m} at={A_} a={H_} b={E_} rad={96} color={ORANGE} w={11} prog={ease(f, l(0, 0.3), 14)} scale={1 + 0.25 * pulse(f, l(0, 0.5), l(0, 0.9))} />
        <Arc m={m} at={B_} a={C_} b={E_} rad={96} color={ORANGE} w={11} prog={ease(f, l(0, 0.3), 14)} scale={1 + 0.25 * pulse(f, l(0, 0.5), l(0, 0.9))} />
      </Stage>
      <Panel x={1030} w={820}>
        <PBox start={l(0, 0.4)} color={ORANGE} size={46}>right triangles with a matching angle</PBox>
        <PBox start={l(1, 0.6)} color={C.green} size={46}>same shape + same longest side = twins</PBox>
      </Panel>
      <SignOff start={l(2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-pair': SolPair,
  'sol1-angles': SolAngles,
  'sol1-twins': SolTwins,
  'sol2-circle': Sol2Circle,
  'sol2-box': Sol2Box,
  'sol2-angle': Sol2Angle,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the triangle with AH thick green, BC thick purple, thin altitudes and a "?" arc at A.
export const Thumb: React.FC = () => {
  const m = mk({ ox: 90, oy: 600, k: 37 });
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a"><span style={{ color: GREEN }}>Green</span> =</span>, <span key="b" style={{ color: PURPLE }}>purple?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Shade m={m} pts={[A_, B_, C_]} color="#fff" o={1} edge={C.ink} w={9} />
        <Seg m={m} a={A_} b={D_} color={ALT} w={6} />
        <Seg m={m} a={B_} b={E_} color={ALT} w={6} />
        <Seg m={m} a={C_} b={F_} color={ALT} w={6} />
        <Seg m={m} a={B_} b={C_} color={PURPLE} w={24} />
        <Seg m={m} a={A_} b={H_} color={GREEN} w={24} />
        <Arc m={m} at={A_} a={B_} b={C_} rad={85} color={C.violet} w={12} />
        <Lbl m={m} p={A_} dx={-62} dy={96} text="?" size={104} color={C.violet} />
      </svg>
    </ThumbFrame>
  );
};
