import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-hexagon-pinwheel-core';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y up) ----------
const S3 = Math.sqrt(3);
const [A, B, Cc, D, E, F]: Pt[] = [[2, 0], [1, S3], [-1, S3], [-2, 0], [-1, -S3], [1, -S3]];
const BIG: Pt[] = [A, B, Cc, D, E, F];
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const MAB = mid(A, B);
const N = mid(B, Cc);
const M = mid(Cc, D);
const K = mid(D, E);
const MEF = mid(E, F);
const MP = mid(F, A);
const O: Pt = [0, 0];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const pt = (p: Pt, q: Pt, t: number): Pt => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
const lineX = (a: Pt, b: Pt, c: Pt, d: Pt): Pt => {
  const r = [b[0] - a[0], b[1] - a[1]];
  const s = [d[0] - c[0], d[1] - c[1]];
  const den = r[0] * s[1] - r[1] * s[0];
  const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den;
  return [a[0] + t * r[0], a[1] + t * r[1]];
};
type Sg = [Pt, Pt];
const SEGS: Sg[] = [[A, M], [B, K], [Cc, MEF], [D, MP], [E, MAB], [F, N]];
const VSEGS: Sg[] = [[A, N], [B, M], [Cc, K], [D, MEF], [E, MP], [F, MAB]];
const cross = (segs: Sg[]): Pt[] => segs.map((s, i) => lineX(s[0], s[1], segs[(i + 1) % 6][0], segs[(i + 1) % 6][1]));
const SMALL = cross(SEGS);
const VSMALL = cross(VSEGS);
const P6 = lineX(F, N, A, M); // (5/13, 3√3/13)
const P8 = lineX(B, K, A, M); // (-2/13, 4√3/13)
const rot = (p: Pt, deg: number): Pt => {
  const a = (deg * Math.PI) / 180;
  return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
};

type Map = (p: Pt) => Pt;
const view = (ox: number, oy: number, k: number): Map => (p) => [ox + p[0] * k, oy - p[1] * k];
const M0 = view(520, 470, 160);
const PX = 980; // right panel x

const VIO = C.violet;
const BLU = C.blue;
const AMB = C.amber;
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- small helpers ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Ln: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; p?: number; dash?: string }> = ({ a, b, color, w = 6, o = 1, p = 1, dash }) =>
  o <= 0 || p <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} stroke={C.bg} strokeWidth={3} />);

const Poly2: React.FC<{ pts: Pt[]; fill?: string; fo?: number; stroke?: string; w?: number; o?: number; dash?: string }> = ({ pts, fill, fo = 0.2, stroke, w = 4, o = 1, dash }) =>
  o <= 0 ? null : (
    <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill ?? 'none'} fillOpacity={fo} stroke={stroke ?? 'none'} strokeWidth={w} strokeLinejoin="round" opacity={o} strokeDasharray={dash} />
  );

const Layer: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = 0, b, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = PX, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 60 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.6 + 0.4 * o})` }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.green : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Parallel mark: a small chevron on the segment pq. */
const ParMark: React.FC<{ p: Pt; q: Pt; color: string; o: number; t?: number }> = ({ p, q, color, o, t = 0.5 }) => {
  if (o <= 0) return null;
  const c = pt(p, q, t);
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
  const n = [-u[1], u[0]];
  const s = 16;
  const tip: Pt = [c[0] + u[0] * s * 0.6, c[1] + u[1] * s * 0.6];
  const l1: Pt = [c[0] - u[0] * s * 0.6 + n[0] * s, c[1] - u[1] * s * 0.6 + n[1] * s];
  const l2: Pt = [c[0] - u[0] * s * 0.6 - n[0] * s, c[1] - u[1] * s * 0.6 - n[1] * s];
  return <path d={`M ${l1.join(' ')} L ${tip.join(' ')} L ${l2.join(' ')}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
};

const Tick: React.FC<{ p: Pt; q: Pt; color: string; o: number }> = ({ p, q, color, o }) => {
  if (o <= 0) return null;
  const c = mid(p, q);
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const n = [-(q[1] - p[1]) / L, (q[0] - p[0]) / L];
  return <line x1={c[0] - n[0] * 14} y1={c[1] - n[1] * 14} x2={c[0] + n[0] * 14} y2={c[1] + n[1] * 14} stroke={color} strokeWidth={6} strokeLinecap="round" opacity={o} />;
};

const RightAngle: React.FC<{ at: Pt; d1: Pt; d2: Pt; o: number; s?: number }> = ({ at: t, d1, d2, o, s = 24 }) => {
  if (o <= 0) return null;
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a.join(' ')} L ${b.join(' ')} L ${c.join(' ')}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

// ---------- the figure ----------
type SegStyle = { o: number; c: string; w: number; p: number };
const DEF: SegStyle = { o: 1, c: VIO, w: 3, p: 1 };

const Fig: React.FC<{
  m: Map;
  segs?: Sg[];
  small?: Pt[];
  st?: (i: number) => Partial<SegStyle>;
  smallFill?: number;
  smallW?: number;
  smallColor?: string;
  letters?: number;
  fs?: number;
  under?: React.ReactNode;
  children?: React.ReactNode;
}> = ({ m, segs = SEGS, small = SMALL, st, smallFill = 0.35, smallW = 3, smallColor = C.primary, letters = 1, fs = 48, under, children }) => (
  <>
    <Poly2 pts={BIG.map(m)} fill={C.card} fo={1} stroke={C.ink} w={6} />
    {under}
    {smallFill > 0 && <Poly2 pts={small.map(m)} fill={C.primary} fo={smallFill} stroke={smallColor} w={smallW} />}
    {segs.map((s, i) => {
      const d = { ...DEF, ...(st ? st(i) : {}) };
      return <Ln key={i} a={m(s[0])} b={m(s[1])} color={d.c} w={d.w} o={d.o} p={d.p} />;
    })}
    {children}
    {['A', 'B', 'C', 'D', 'E', 'F'].map((t, i) => (
      <Lbl key={t} p={m([BIG[i][0] * 1.16, BIG[i][1] * 1.16])} text={t} size={fs} o={letters} />
    ))}
  </>
);

// ---------- choices ----------
const CH = ['\\dfrac{4}{169}', '\\dfrac{1}{13}', '\\dfrac{1}{7}', '\\dfrac{2}{13}', '\\dfrac{\\sqrt{13}}{13}'];
const Chips: React.FC<{ x: number; y: number; cols: number; size?: number; start: (i: number) => number; hl?: (number | undefined)[]; w?: number; pad?: string; dim?: (i: number) => number }> = ({ x, y, cols, size = 56, start, hl = [], w = 280, pad = '12px 22px', dim }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'grid', gridTemplateColumns: `repeat(${cols}, ${w}px)`, gap: 16 }}>
      {CH.map((c, i) => {
        const on = hl[i] === 1;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), ...(dim ? { opacity: (fadeUp(f, start(i), 10).opacity as number) * dim(i) } : {}), background: on ? 'rgba(33,196,93,0.16)' : C.card, border: `5px solid ${on ? C.green : 'transparent'}`, borderRadius: 18, padding: pad, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 36 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- mini triangle (the famous 1/7 puzzle) ----------
const MiniTri: React.FC<{ a: Pt; b: Pt; c: Pt; o: number; shade: number; label?: boolean; lc?: string }> = ({ a, b, c, o, shade, label, lc = C.muted }) => {
  if (o <= 0) return null;
  const d = pt(b, c, 1 / 3);
  const e = pt(c, a, 1 / 3);
  const g = pt(a, b, 1 / 3);
  const i1 = lineX(a, d, b, e);
  const i2 = lineX(b, e, c, g);
  const i3 = lineX(c, g, a, d);
  return (
    <g opacity={o}>
      <Poly2 pts={[a, b, c]} fill={C.card} fo={1} stroke={C.muted} w={6} />
      <Ln a={a} b={d} color={C.muted} w={4} />
      <Ln a={b} b={e} color={C.muted} w={4} />
      <Ln a={c} b={g} color={C.muted} w={4} />
      <Poly2 pts={[i1, i2, i3]} fill={VIO} fo={0.45 * shade} stroke={VIO} w={4} o={shade} />
      {label && <Lbl p={[(a[0] + b[0] + c[0]) / 3, c[1] + 60]} text="famous triangle: 1/7" color={lc} size={48} />}
    </g>
  );
};

// ======================= scenes =======================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const chip = pop(f, at(scene, 0, 0.2));
  const strike = ease(f, at(scene, 0, 0.9), 10);
  const tri = ease(f, at(scene, 0, 0.45), 12);
  const x = ease(f, at(scene, 0, 0.85), 8);
  return (
    <>
      <Stage>
        <Fig m={m} />
        <MiniTri a={[1580, 150]} b={[1400, 520]} c={[1790, 520]} o={tri} shade={ease(f, at(scene, 0, 0.6), 14)} label />
        {tri > 0 && <line x1={1400} y1={450} x2={920} y2={450} stroke={C.red} strokeWidth={8} strokeDasharray="18 14" strokeLinecap="round" opacity={ease(f, at(scene, 0, 0.8), 10)} />}
      </Stage>
      {chip > 0 && (
        <div style={{ position: 'absolute', left: 1000, top: 130, background: C.red, color: '#fff', borderRadius: 36, padding: '8px 40px', fontSize: 112, fontWeight: 900, transform: `scale(${chip})`, transformOrigin: 'left center' }}>
          1/7?
          <div style={{ position: 'absolute', left: 0, top: '52%', height: 14, width: `${strike * 100}%`, background: C.ink, borderRadius: 7 }} />
        </div>
      )}
      <Mk x={1130} y={418} ok={false} start={at(scene, 0, 0.85)} size={64} />
      <Text x={1000} y={690} w={800} size={48} weight={800} color={C.red} style={{ opacity: x }}>
        this hexagon breaks it
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const p1 = ease(f, at(scene, 2, 0.1), 20);
  const p2 = ease(f, at(scene, 2, 0.45), 20);
  const p3 = ease(f, at(scene, 2, 0.72), 20);
  const rd = (i: number) => 0.4 + 0.6 * ease(f, at(scene, i, 0), 8);
  const small = ease(f, at(scene, 3, 0.45), 14);
  const pulse = 1 + 0.6 * Math.sin(ease(f, at(scene, 3, 0.45), 40) * Math.PI);
  return (
    <>
      <Stage>
        <Fig m={m} small={SMALL} smallFill={0.35 * small} smallW={3 + 5 * (pulse - 1)} st={(i) => (i === 0 ? { p: p1, w: 5 } : i === 1 ? { p: p2, w: 5 } : { o: p3 * 0.9 })}>
          <Dot p={m(M)} color={VIO} o={p1} />
          <Lbl p={[m(M)[0] - 36, m(M)[1] - 36]} text="M" color={VIO} o={p1} />
          <Dot p={m(K)} color={VIO} o={p2} />
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: PX, top: 110, width: 880, background: C.card, borderRadius: 24, padding: '22px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 36, fontWeight: 700, lineHeight: 1.3, opacity: ease(f, 0, 10) }}>
        <div style={{ opacity: rd(1) }}>Regular hexagon ABCDEF. Each corner is joined to a midpoint two sides ahead.</div>
        <div style={{ marginTop: 10, color: VIO, opacity: rd(2) }}>A → middle of CD, B → middle of DE, and so on around.</div>
        <div style={{ marginTop: 10, opacity: rd(3) }}>The six segments enclose a small shaded hexagon. What fraction of ABCDEF is shaded?</div>
      </div>
      <Chips x={PX} y={525} cols={3} w={280} size={48} start={() => 0} dim={(i) => (i < 3 ? rd(4) : rd(5))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const s1 = ease(f, at(scene, 0, 0.2), 10);
  const s2 = ease(f, at(scene, 0, 0.32), 10);
  const arrow = ease(f, at(scene, 0, 0.5), 22);
  const goal = ease(f, at(scene, 1, 0.1), 14);
  const off = (p: Pt, d: number): Pt => [p[0] * (1 + d / 1.6), p[1] * (1 + d / 1.6)];
  return (
    <>
      <Stage>
        <Fig m={m} st={(i) => (i === 0 ? { w: 7, o: 1 } : { o: 0.35 })} smallFill={0.35}>
          <Ln a={m(A)} b={m(M)} color={VIO} w={7} p={arrow} />
          <Dot p={m(M)} color={VIO} o={arrow} r={13} />
        </Fig>
        {/* skip marks on AB and BC */}
        <circle cx={m(off(MAB, 0.5))[0]} cy={m(off(MAB, 0.5))[1]} r={30} fill={C.muted} opacity={s1} />
        <text x={m(off(MAB, 0.5))[0]} y={m(off(MAB, 0.5))[1]} fill="#fff" opacity={s1} fontFamily={NUNITO} fontWeight={900} fontSize={44} textAnchor="middle" dominantBaseline="central">1</text>
        <circle cx={m(off(N, 0.5))[0]} cy={m(off(N, 0.5))[1]} r={30} fill={C.muted} opacity={s2} />
        <text x={m(off(N, 0.5))[0]} y={m(off(N, 0.5))[1]} fill="#fff" opacity={s2} fontFamily={NUNITO} fontWeight={900} fontSize={44} textAnchor="middle" dominantBaseline="central">2</text>
      </Stage>
      <Text x={PX} y={130} w={880} size={48} weight={800} color={C.muted} style={{ opacity: s1 }}>
        skip AB, then skip BC
      </Text>
      <Text x={PX} y={210} w={880} size={48} weight={800} color={VIO} style={{ opacity: arrow }}>
        aim at the middle of CD
      </Text>
      <div style={{ position: 'absolute', left: PX, top: 400, background: C.card, borderRadius: 24, padding: '22px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 1, 0.1)), opacity: goal }}>
        <Tex tex={'\\dfrac{\\text{small area}}{\\text{big area}}=\\;?'} size={64} />
      </div>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig m={M0} />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1420} y={390} tick={TICK} />
    <Chips x={PX - 30} y={690} cols={5} size={48} w={170} pad="8px 14px" start={() => 0} />
  </>
);

const Axes: React.FC<{ m: Map; o: number }> = ({ m, o }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <Ln a={m([-2.3, 0])} b={m([2.3, 0])} color={C.muted} w={3} />
      <Ln a={m([0, -2])} b={m([0, 2])} color={C.muted} w={3} />
    </g>
  );

const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const turn = ease(f, at(scene, 0, 0.12), 60) * 60;
  const land = ease(f, at(scene, 0, 0.78), 10);
  const ghostO = ease(f, at(scene, 0, 0.1), 8) * (1 - ease(f, at(scene, 1, 0), 10));
  const land2 = land * (1 - ease(f, at(scene, 1, 0), 10));
  const t2 = ease(f, at(scene, 1, 0.2), 10);
  const ax = ease(f, at(scene, 2, 0.1), 14);
  const tags = ease(f, at(scene, 3, 0.15), 14);
  const mm = ease(f, at(scene, 4, 0.2), 14);
  return (
    <>
      <Stage>
        <Fig
          m={m}
          st={(i) => (i === 1 && land > 0 && land2 > 0 ? { w: 3 + 3 * land2, c: AMB } : { o: ax > 0 ? 0.55 : 1 })}
          under={
            <>
              {ax > 0 &&
                BIG.map((p, i) => (
                  <Poly2 key={i} pts={[m(O), m(p), m(BIG[(i + 1) % 6])]} fill={VIO} fo={i % 2 ? 0.08 : 0.03} stroke={C.line} w={3} o={ax} />
                ))}
              <Axes m={m} o={ax} />
            </>
          }
        >
          {SEGS.map((s, i) => (
            <Ln key={`g${i}`} a={m(rot(s[0], turn))} b={m(rot(s[1], turn))} color={AMB} w={6} o={ghostO * (i === 0 ? 1 : 0.55)} dash={i === 0 ? undefined : '14 12'} />
          ))}
          {SMALL.map((p, i) => (
            <Tick key={i} p={m(p)} q={m(SMALL[(i + 1) % 6])} color={C.ink} o={t2} />
          ))}
          <Dot p={m(A)} color={C.ink} o={tags} />
          <Dot p={m(Cc)} color={C.ink} o={tags} />
          <Dot p={m(D)} color={C.ink} o={tags} />
          <Ln a={m(Cc)} b={m([-1, 0])} color={C.ink} w={4} dash="10 10" o={tags} />
          <Lbl p={[m([-1, 0.87])[0] + 50, m([-1, 0.87])[1]]} text="√3" size={48} o={tags} />
          <Lbl p={[m(A)[0] + 20, m(A)[1] + 62]} text="(2, 0)" o={tags} />
          <Lbl p={[m(Cc)[0] - 125, m(Cc)[1] + 30]} text="(−1, √3)" o={tags} />
          <Lbl p={[m(D)[0] + 30, m(D)[1] + 62]} text="(−2, 0)" o={tags} />
          <Lbl p={m([2.02, 1.17])} text="side 2" o={ax} />
          <Dot p={m(M)} color={VIO} o={mm} r={12} />
          <Lbl p={[m(M)[0] - 38, m(M)[1] - 38]} text="M" color={VIO} o={mm} />
        </Fig>
      </Stage>
      <Layer a={at(scene, 0, 0.1)} b={at(scene, 1, 0)}>
        <Text x={PX} y={200} w={880} size={80} weight={900} color={AMB}>turn 60°</Text>
        <Text x={PX} y={310} w={880} size={44} weight={700} color={C.muted}>each segment lands on the next</Text>
      </Layer>
      <Layer a={at(scene, 1, 0.2)} b={at(scene, 2, 0)}>
        <div style={{ position: 'absolute', left: PX, top: 200, background: C.primary, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 64, fontWeight: 900 }}>regular</div>
        <Text x={PX} y={320} w={880} size={44} weight={700} color={C.muted}>6 equal sides, 6 equal angles</Text>
      </Layer>
      <Eq y={200} start={at(scene, 2, 0.3)} tex={'\\text{side } 2,\\ \\text{centre } (0,0)'} />
      <Eq y={420} start={at(scene, 4, 0.3)} tex={cl('#7b61ff', 'M') + '=\\left(-\\dfrac{3}{2},\\ \\dfrac{\\sqrt3}{2}\\right)'} />
    </>
  );
};

const AM: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const L = ease(f, at(scene, 0, 0.2), 20);
  const sq = ease(f, at(scene, 2, 0.2), 14);
  const Q: Pt = [-1.5, 0];
  return (
    <>
      <Stage>
        <Fig m={m} st={(i) => (i === 0 ? { w: 8 } : { o: 0.25 })} smallFill={0.2} under={<Axes m={m} o={0.7} />}>
          <Ln a={m(A)} b={m(Q)} color={BLU} w={7} p={L} />
          <Ln a={m(Q)} b={m(M)} color={AMB} w={7} p={ease(f, at(scene, 0, 0.5), 16)} />
          <RightAngle at={m(Q)} d1={[1, 0]} d2={[0, -1]} o={L} />
          <Dot p={m(A)} color={VIO} r={12} />
          <Dot p={m(M)} color={VIO} r={12} />
          <Lbl p={[m(M)[0] - 38, m(M)[1] - 38]} text="M" color={VIO} />
          <Lbl p={m([1.2, -0.25])} text="7/2" color={BLU} o={L} />
          <Lbl p={m([-0.95, 0.38])} text="√3/2" color={AMB} o={ease(f, at(scene, 0, 0.6), 12)} />
          <Lbl p={m([0.2, 0.78])} text="√13" color={VIO} o={sq} />
          <Lbl p={m([2.02, 1.17])} text="2" color={C.ink} o={sq} />
        </Fig>
      </Stage>
      <Eq y={100} start={at(scene, 1, 0.1)} tex={'\\left(\\dfrac{7}{2}\\right)^2+\\left(\\dfrac{\\sqrt3}{2}\\right)^2'} />
      <Eq y={355} start={at(scene, 1, 0.45)} tex={'=\\dfrac{49}{4}+\\dfrac{3}{4}=\\dfrac{52}{4}=13'} />
      <Eq y={530} start={at(scene, 2, 0.15)} tex={cl('#7b61ff', 'AM') + '=\\sqrt{13}'} />
      <Eq y={660} start={at(scene, 2, 0.45)} tex={'\\text{side}=2'} />
    </>
  );
};

const Cross: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const hl = ease(f, at(scene, 0, 0.5), 12);
  const d6 = ease(f, at(scene, 6, 0.7), 12);
  const d8 = ease(f, at(scene, 9, 0.55), 12);
  const nk = ease(f, at(scene, 0, 0.45), 12);
  const col = (i: number): Partial<SegStyle> =>
    i === 0 ? { w: 8 } : i === 5 ? { c: BLU, w: 3 + 3 * hl, o: 0.25 + 0.75 * hl } : i === 1 ? { c: AMB, w: 3 + 3 * hl, o: 0.25 + 0.75 * hl } : { o: 0.15 };
  return (
    <>
      <Stage>
        <Fig m={m} st={col} smallFill={0.2} under={<Axes m={m} o={0.5} />}>
          <Dot p={m(N)} color={BLU} o={nk} />
          <Lbl p={[m(N)[0], m(N)[1] - 40]} text="N" color={BLU} o={nk} />
          <Dot p={m(K)} color={AMB} o={nk} />
          <Lbl p={[m(K)[0] - 36, m(K)[1] + 30]} text="K" color={AMB} o={nk} />
          <Dot p={m(M)} color={VIO} o={nk} />
          <Lbl p={[m(M)[0] - 36, m(M)[1] - 36]} text="M" color={VIO} o={nk} />
          <Dot p={m(P6)} color={C.ink} r={13} o={d6} />
          <circle cx={m(P6)[0]} cy={m(P6)[1]} r={26} fill="none" stroke={C.ink} strokeWidth={5} opacity={d6 * (1 - ease(f, at(scene, 6, 0.95), 20))} />
          <Dot p={m(P8)} color={C.ink} r={13} o={d8} />
          <circle cx={m(P8)[0]} cy={m(P8)[1]} r={26} fill="none" stroke={C.ink} strokeWidth={5} opacity={d8 * (1 - ease(f, at(scene, 9, 0.95), 20))} />
        </Fig>
      </Stage>
      <Eq y={110} start={at(scene, 1, 0.5)} size={56} tex={'\\text{height}=(\\text{number})\\cdot\\sqrt3'} color={C.muted} out={at(scene, 2, 0)} />
      <Eq y={100} start={at(scene, 2, 0.35)} tex={cl('#7b61ff', 'AM:') + '\\;y=\\sqrt3\\cdot\\dfrac{2-x}{7}'} />
      <Eq y={218} size={40} color={C.muted} start={at(scene, 3, 0.3)} tex={'x=2\\to0\\;(A),\\; x=-\\tfrac32\\to\\tfrac{\\sqrt3}{2}\\;(M)'} />
      <Eq y={275} start={at(scene, 4, 0.35)} tex={cl('#3c83f6', "\\text{F's line:}") + '\\;y=\\sqrt3\\,(1-2x)'} />
      <Eq y={348} size={40} color={C.muted} start={at(scene, 5, 0.3)} tex={'x=1\\to-\\sqrt3\\;(F),\\; x=0\\to\\sqrt3\\;(N)'} />
      <Eq y={410} size={52} start={at(scene, 6, 0.3)} tex={'2-x=7-14x\\Rightarrow x=\\dfrac{5}{13}'} />
      <Eq y={570} start={at(scene, 7, 0.35)} tex={cl('#f59f0a', "\\text{B's line:}") + '\\;y=\\sqrt3\\cdot\\dfrac{3x+2}{5}'} />
      <Eq y={700} size={40} color={C.muted} start={at(scene, 8, 0.3)} tex={'x=1\\to\\sqrt3\\;(B),\\; x=-\\tfrac32\\to-\\tfrac{\\sqrt3}{2}\\;(K)'} />
      <Eq y={765} size={52} start={at(scene, 9, 0.15)} tex={'10-5x=21x+14\\Rightarrow x=-\\dfrac{2}{13}'} />
    </>
  );
};

const Ratio: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = ease(f, 0, 24);
  const ox = lerp(520, 412.5, z);
  const oy = lerp(470, 499.6, z);
  const k = lerp(160, 230, z);
  const m = view(ox, oy, k);
  const trav = ease(f, at(scene, 0, 0.1), 60);
  const ticks = ease(f, at(scene, 1, 0.5), 14);
  const ticks2 = ease(f, at(scene, 2, 0.4), 14);
  const piece = ease(f, at(scene, 3, 0.3), 14);
  const t1 = pt(A, M, 6 / 13);
  const t2 = pt(A, M, 8 / 13);
  const a = m(A);
  const mm = m(M);
  const yl = 770;
  const nbelow = (p: Pt, d: number): Pt => [p[0] - 0.2402 * d, p[1] + 0.9707 * d];
  const nabove = (p: Pt, d: number): Pt => [p[0] + 0.2402 * d, p[1] - 0.9707 * d];
  const cur = pt(A, M, trav);
  const sqO = ease(f, at(scene, 5, 0.2), 14);
  const showB = ease(f, at(scene, 6, 0.93), 6);
  return (
    <>
      <Stage>
        <Fig m={m} letters={0} st={(i) => (i === 0 ? { w: 7 } : i === 5 || i === 1 ? { o: 0.7, c: i === 5 ? BLU : AMB, w: 3 } : { o: 0.2 })} smallFill={0.35}>
          <Ln a={m(t1)} b={m(t2)} color={C.primary} w={14} o={piece} />
          <Dot p={a} color={VIO} r={12} />
          <Dot p={mm} color={VIO} r={12} />
          <Lbl p={[a[0] + 44, a[1] + 40]} text="A" />
          <Lbl p={[mm[0] - 6, mm[1] - 48]} text="M" />
          {/* number line under AM */}
          <g opacity={ease(f, 4, 14)}>
            <Ln a={[a[0], yl]} b={[mm[0], yl]} color={C.ink} w={5} />
            <Ln a={[a[0], a[1] + 14]} b={[a[0], yl]} color={C.muted} w={3} dash="8 10" />
            <Ln a={[mm[0], mm[1] + 14]} b={[mm[0], yl]} color={C.muted} w={3} dash="8 10" />
            <Lbl p={[a[0], yl + 46]} text="2" />
            <Lbl p={[mm[0] + 10, yl + 46]} text="−3/2" />
            <Lbl p={[(a[0] + mm[0]) / 2, yl - 50]} text="7/2" color={BLU} o={ease(f, at(scene, 0, 0.75), 12)} />
          </g>
          <Dot p={m(cur)} color={C.ink} r={11} o={trav > 0 && trav < 1 ? 1 : 0} />
          <Dot p={[m(cur)[0], yl]} color={C.ink} r={11} o={trav > 0 && trav < 1 ? 1 : 0} />
          {ticks > 0 && (
            <>
              <Dot p={m(t1)} color={C.ink} r={9} o={ticks} />
              <Dot p={m(t2)} color={C.ink} r={9} o={ticks2} />
              <Lbl p={nbelow(m(t1), 62)} text="6/13" o={ticks} />
              <Lbl p={nabove(m(t2), 62)} text="8/13" o={ticks2} />
            </>
          )}
        </Fig>
      </Stage>
      <Eq y={90} size={50} start={at(scene, 1, 0.5)} tex={'\\dfrac{2-\\frac{5}{13}}{7/2}=\\dfrac{21}{13}\\cdot\\dfrac{2}{7}=\\dfrac{6}{13}'} out={at(scene, 3, 0)} />
      <Eq y={250} size={50} start={at(scene, 2, 0.4)} tex={'\\dfrac{2+\\frac{2}{13}}{7/2}=\\dfrac{28}{13}\\cdot\\dfrac{2}{7}=\\dfrac{8}{13}'} out={at(scene, 3, 0)} />
      <Eq y={100} start={at(scene, 3, 0.35)} tex={'\\text{small side}=\\dfrac{2}{13}\\,AM'} color={C.primary} out={at(scene, 4, 0)} />
      <Eq y={100} start={at(scene, 4, 0.15)} tex={'\\dfrac{2}{13}\\cdot\\sqrt{13}=\\dfrac{2}{\\sqrt{13}}'} out={at(scene, 6, 0)} />
      <Eq y={275} start={at(scene, 4, 0.55)} tex={'\\dfrac{2/\\sqrt{13}}{2}=\\dfrac{1}{\\sqrt{13}}'} out={at(scene, 6, 0)} />
      <svg style={{ position: 'absolute', left: PX, top: 450, width: 200, height: 160, opacity: sqO * (1 - ease(f, at(scene, 6, 0), 10)) }} viewBox="0 0 200 160">
        <rect x={0} y={90} width={50} height={50} fill={VIO} fillOpacity={0.2} stroke={VIO} strokeWidth={5} />
        <rect x={80} y={50} width={100} height={100} fill={VIO} fillOpacity={0.2} stroke={VIO} strokeWidth={5} />
      </svg>
      <Eq y={620} x={PX} start={at(scene, 5, 0.35)} tex={'\\text{lengths }\\times k\\Rightarrow\\text{area }\\times k^2'} out={at(scene, 6, 0)} />
      <Eq y={140} start={at(scene, 6, 0.1)} size={64} tex={'\\left(\\dfrac{1}{\\sqrt{13}}\\right)^2'} />
      <Eq y={140} x={PX + 330} start={at(scene, 6, 0.6)} size={64} tex={'=\\dfrac{1}{13}'} />
      <Chips x={PX - 30} y={430} cols={5} size={48} w={170} pad="8px 14px" start={() => at(scene, 6, 0.3)} hl={[undefined, showB > 0.5 ? 1 : undefined]} />
      <Mk x={PX + 125} y={395} ok start={at(scene, 6, 0.93)} size={64} />
      <Chime start={at(scene, 6, 0.95)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const u: Pt = [3.5 / Math.sqrt(13), -0.866025 / Math.sqrt(13)]; // direction M -> ... (A-M reversed sign) used for extension
  const e = 0.55;
  const ext = (p: Pt, s: number): Pt => [p[0] + u[0] * s, p[1] + u[1] * s];
  // AM: A is at +u end, M at -u end. DM': M' at +u end, D at -u end.
  const q1 = ext(A, e);
  const q2 = ext(M, -e);
  const q3 = ext(D, -e);
  const q4 = ext(MP, e);
  const n: Pt = [0.8660254 / Math.sqrt(13), 3.5 / Math.sqrt(13)];
  const gap = (2 * S3) / Math.sqrt(13);
  const g1: Pt = [-n[0] * gap / 2, -n[1] * gap / 2];
  const g2: Pt = [n[0] * gap / 2, n[1] * gap / 2];
  const turn = ease(f, at(scene, 1, 0.1), 60) * 180;
  const ghostO = ease(f, at(scene, 1, 0.05), 8) * (1 - ease(f, at(scene, 1, 0.95), 12) * 0.6);
  const par = ease(f, at(scene, 1, 0.75), 10);
  const strip = ease(f, at(scene, 2, 0.1), 16) * (1 - ease(f, at(scene, 4, 0), 10));
  const gapO = ease(f, at(scene, 2, 0.4), 12);
  const h = ease(f, at(scene, 3, 0.15), 16);
  const h2 = ease(f, at(scene, 3, 0.55), 12);
  const para = ease(f, at(scene, 4, 0.2), 16);
  const diag = ease(f, at(scene, 5, 0.1), 14);
  const flash = 1 + 0.7 * Math.sin(ease(f, at(scene, 6, 0.65), 24) * Math.PI);
  const xb = 0.85;
  const hOut = 1 - 0.5 * ease(f, at(scene, 7, 0), 12);
  const last = at(scene, 9, 0);
  return (
    <>
      <Stage>
        <Fig
          m={m}
          st={(i) => (i === 0 || i === 3 ? { w: 7, o: 1 } : { o: 0.18 })}
          smallW={3}
          smallFill={0.3}
          under={
            <>
              <Poly2 pts={[q1, q2, q3, q4].map(m)} fill={VIO} fo={0.12} o={strip} />
              <Poly2 pts={[A, M, D, MP].map(m)} fill={VIO} fo={0.18} stroke={VIO} w={4} o={para} />
            </>
          }
        >
          {strip > 0 && (
            <>
              <Ln a={m(q1)} b={m(q2)} color={VIO} w={3} dash="12 10" o={strip} />
              <Ln a={m(q3)} b={m(q4)} color={VIO} w={3} dash="12 10" o={strip} />
              {/* the two small-hexagon sides on those lines */}
              <Ln a={m(P6)} b={m(P8)} color={C.primary} w={10} o={gapO} />
              <Ln a={m(rot(P6, 180))} b={m(rot(P8, 180))} color={C.primary} w={10} o={gapO} />
              <Ln a={m(g1)} b={m(g2)} color={C.ink} w={5} o={gapO} />
              <Dot p={m(g1)} color={C.ink} r={7} o={gapO} />
              <Dot p={m(g2)} color={C.ink} r={7} o={gapO} />
            </>
          )}
          <Lbl p={m([1.0, -0.25])} text="gap" color={C.ink} size={48} o={gapO * (1 - ease(f, at(scene, 4, 0), 10))} />
          {/* ghost half-turn */}
          <Ln a={m(rot(A, turn))} b={m(rot(M, turn))} color={AMB} w={9} o={ghostO} />
          <ParMark p={m(M)} q={m(A)} color={C.ink} o={par} t={0.22} />
          <ParMark p={m(D)} q={m(MP)} color={C.ink} o={par} t={0.22} />
          <ParMark p={m(M)} q={m(A)} color={C.ink} o={par} t={0.34} />
          <ParMark p={m(D)} q={m(MP)} color={C.ink} o={par} t={0.34} />
          {/* big height */}
          <g opacity={h * hOut}>
            <Ln a={m([xb, -S3])} b={m([xb, S3])} color={AMB} w={6} p={h} />
            <Ln a={m([xb - 0.12, 0])} b={m([xb + 0.12, 0])} color={AMB} w={5} o={h2} />
            <Lbl p={m([0.5, 0.95])} text="√3" color={AMB} o={h2} />
            <Lbl p={m([0.5, -0.95])} text="√3" color={AMB} o={h2} />
          </g>
          {/* parallelogram diagonal and heights */}
          <Ln a={m(A)} b={m(D)} color={C.ink} w={5} p={diag} />
          <Lbl p={m([0.95, -0.25])} text="4" color={C.ink} o={diag} />
          <Ln a={m(M)} b={m([-1.5, 0])} color={C.ink} w={4} dash="8 8" o={diag} />
          <Ln a={m(MP)} b={m([1.5, 0])} color={C.ink} w={4} dash="8 8" o={diag} />
          <Lbl p={m([-1.95, 0.45])} text="√3/2" color={C.ink} o={diag} />
          <Lbl p={m([1.95, -0.45])} text="√3/2" color={C.ink} o={diag} />
          <Dot p={m(M)} color={VIO} r={11} o={ease(f, at(scene, 4, 0), 10)} />
          <Dot p={m(MP)} color={VIO} r={11} o={ease(f, at(scene, 4, 0), 10)} />
          <Lbl p={[m(M)[0] - 38, m(M)[1] - 38]} text="M" color={VIO} o={ease(f, at(scene, 4, 0), 10)} />
        </Fig>
      </Stage>
      <Eq y={110} start={at(scene, 3, 0.7)} tex={cl('#f59f0a', '\\text{big height}') + '=2\\sqrt3'} out={last} />
      <Eq y={280} start={at(scene, 6, 0.1)} tex={'2\\times\\dfrac12\\cdot4\\cdot\\dfrac{\\sqrt3}{2}=2\\sqrt3'} out={at(scene, 8, 0)} />
      <Text x={PX} y={440} w={880} size={48} weight={900} color={AMB} style={{ opacity: ease(f, at(scene, 6, 0.7), 10) * (1 - ease(f, at(scene, 8, 0), 10)), transform: `scale(${flash})`, transformOrigin: 'left center' }}>
        the big height!
      </Text>
      <Eq y={560} start={at(scene, 7, 0.45)} tex={'\\sqrt{13}\\times\\text{gap}=2\\sqrt3'} out={at(scene, 8, 0)} />
      <Eq y={280} start={at(scene, 8, 0.05)} tex={'\\text{gap}=\\dfrac{2\\sqrt3}{\\sqrt{13}}'} out={last} />
      <Eq y={440} start={at(scene, 8, 0.3)} tex={'\\dfrac{\\text{gap}}{\\text{big height}}=\\dfrac{1}{\\sqrt{13}}'} out={last} />
      <Eq y={610} start={at(scene, 8, 0.6)} tex={'\\left(\\dfrac{1}{\\sqrt{13}}\\right)^2=\\dfrac{1}{13}'} color={C.green} out={last} />
      <Layer a={0} b={last}>
        <Mk x={PX + 640} y={640} ok start={at(scene, 8, 0.9)} size={64} />
      </Layer>
      <Chime start={at(scene, 8, 0.95)} />
      <Layer a={last}>
        <div style={{ position: 'absolute', left: PX, top: 300, width: 860, background: C.card, border: `6px solid ${C.primary}`, borderRadius: 28, padding: '32px 40px', fontSize: 56, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 10px 30px rgba(30,40,80,0.1)' }}>
          <span style={{ color: C.primary }}>Tip: </span>
          parallel opposite lines → measure the gap
        </div>
      </Layer>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const s = (i: number) => at(scene, i, 0);
  const e = (i: number) => at(scene, i + 1, 0) - 2;
  const side = ease(f, s(1), 14) * (1 - ease(f, s(2), 10));
  const cmp = ease(f, s(3), 14);
  const card = (i: number, letter: string, title: string, h = 720) => (
    <>
      <div style={{ position: 'absolute', left: PX - 20, top: 100, width: 900, height: h, border: `6px solid ${C.red}`, borderRadius: 32, background: C.card }} />
      <div style={{ position: 'absolute', left: PX, top: 118, background: C.red, color: '#fff', borderRadius: 999, padding: '8px 32px', fontSize: 48, fontWeight: 900 }}>
        {letter} {title}
      </div>
    </>
  );
  return (
    <>
      <Stage>
        <Fig m={m} st={(i) => (i === 0 && f >= s(1) ? { w: 8 } : { o: 0.3 })} smallFill={0.25}>
          <Ln a={m(P6)} b={m(P8)} color={C.primary} w={12} o={side} />
          <Lbl p={m([0.2, 0.78])} text="√13" color={VIO} o={cmp} />
          <Lbl p={m([2.02, 1.17])} text="2" color={AMB} o={cmp} />
          <Ln a={m(A)} b={m(B)} color={AMB} w={9} o={cmp} />
        </Fig>
      </Stage>
      {/* C: the triangle */}
      <Layer a={s(0)} b={e(0)}>
        {card(0, 'C', '1/7')}
        <Stage>
          <MiniTri a={[1400, 270]} b={[1130, 640]} c={[1660, 640]} o={1} shade={ease(f, s(0) + 40, 14)} />
          <Lbl p={[1400, 700]} text="= 1/7 of the triangle" color={VIO} size={48} o={ease(f, s(0) + 60, 14)} />
        </Stage>
        <Text x={PX + 20} y={745} w={860} size={48} weight={900} color={C.red} style={fadeUp(f, s(0) + 100)}>triangle ≠ hexagon</Text>
      </Layer>
      {/* D */}
      <Layer a={s(1)} b={e(1)}>
        {card(1, 'D', '2/13', 500)}
        <Eq y={280} x={PX + 20} start={s(1) + 20} tex={'\\dfrac{\\text{small side}}{AM}=\\dfrac{2}{13}'} />
        <Text x={PX + 20} y={480} w={860} size={56} weight={900} color={C.red} style={fadeUp(f, s(1) + 110)}>a length, not an area</Text>
      </Layer>
      {/* A */}
      <Layer a={s(2)} b={e(2)}>
        {card(2, 'A', '4/169', 440)}
        <Eq y={280} x={PX + 20} start={s(2) + 15} tex={'\\left(\\dfrac{2}{13}\\right)^2=\\dfrac{4}{169}'} />
        <Text x={PX + 20} y={450} w={860} size={48} weight={900} color={C.red} style={fadeUp(f, s(2) + 60)}>it squares the wrong fraction</Text>
      </Layer>
      {/* AM vs side */}
      <Layer a={s(3)} b={e(3)}>
        {card(3, '✗', 'AM is not the side', 500)}
        <Eq y={250} x={PX + 20} start={s(3) + 15} tex={cl('#7b61ff', 'AM') + '=\\sqrt{13}'} />
        <Mk x={PX + 620} y={262} ok={false} start={s(3) + 60} size={64} />
        <Eq y={420} x={PX + 20} start={s(3) + 45} tex={cl('#f59f0a', '\\text{big side}') + '=2'} />
        <Mk x={PX + 620} y={432} ok start={s(3) + 100} size={64} />
      </Layer>
      {/* E */}
      <Layer a={s(4)}>
        {card(4, 'E', '√13/13')}
        <Eq y={240} x={PX + 20} start={s(4) + 15} tex={'\\dfrac{\\sqrt{13}}{13}=\\dfrac{1}{\\sqrt{13}}'} />
        <Text x={PX + 20} y={430} w={860} size={48} weight={800} color={C.red} style={fadeUp(f, s(4) + 70)}>the side ratio, not squared</Text>
        <Text x={PX + 20} y={560} w={400} size={56} weight={900} color={C.green} style={fadeUp(f, s(4) + 150)}>square it! →</Text>
        <Eq y={535} x={PX + 440} start={s(4) + 170} tex={'\\dfrac{1}{13}'} color={C.green} />
      </Layer>
    </>
  );
};

const VF: React.FC<{ m: Map; st?: (i: number) => Partial<SegStyle>; smallFill?: number; children?: React.ReactNode; under?: React.ReactNode }> = ({ m, st, smallFill = 0.2, children, under }) => (
  <Fig m={m} segs={VSEGS} small={VSMALL} st={st} smallFill={smallFill} under={under}>
    {children}
  </Fig>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const a = ease(f, at(scene, 0, 0.4), 20);
  const rest = ease(f, at(scene, 1, 0.3), 20);
  return (
    <>
      <Stage>
        <VF m={m} smallFill={0.2 * rest} st={(i) => (i === 0 ? { p: a, w: 5 } : { o: rest })}>
          <Dot p={m(N)} color={VIO} o={a} />
        </VF>
      </Stage>
      <div style={{ position: 'absolute', left: PX, top: 150, width: 880, background: C.card, borderRadius: 24, padding: '22px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 44, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, at(scene, 0, 0.1)) }}>
        Join each corner to the middle of the <span style={{ color: VIO, fontWeight: 900 }}>NEXT</span> side.
        <div style={{ marginTop: 10, color: VIO, ...fadeUp(f, at(scene, 1, 0)) }}>A → middle of BC, B → middle of CD, …</div>
      </div>
      <div style={{ position: 'absolute', left: PX, top: 450, background: C.card, borderRadius: 24, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 1, 0.7)) }}>
        <Tex tex={'\\dfrac{\\text{small area}}{\\text{big area}}=\\;?'} size={64} />
      </div>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <VF m={M0} />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1420} y={460} tick={TICK} />
  </>
);

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const Q: Pt = [0, -S3];
  const hi = ease(f, at(scene, 0, 0.25), 12);
  const par = ease(f, at(scene, 0, 0.75), 10);
  const tri = ease(f, at(scene, 1, 0.1), 14);
  const triOut = 1 - ease(f, at(scene, 2, 0), 10);
  const para = ease(f, at(scene, 2, 0.15), 16);
  const hts = ease(f, at(scene, 2, 0.5), 14);
  return (
    <>
      <Stage>
        <VF
          m={m}
          smallFill={0.15}
          st={(i) => (i === 0 || i === 3 ? { w: 7, o: 1 } : { o: 0.18 + 0.05 * (1 - hi) })}
          under={<Poly2 pts={[A, N, D, Q].map(m)} fill={VIO} fo={0.18} stroke={VIO} w={4} o={para} />}
        >
          <Dot p={m(N)} color={VIO} o={hi} r={11} />
          <Dot p={m(Q)} color={VIO} o={hi} r={11} />
          <ParMark p={m(A)} q={m(N)} color={C.ink} o={par} t={0.3} />
          <ParMark p={m(A)} q={m(N)} color={C.ink} o={par} t={0.42} />
          <ParMark p={m(Q)} q={m(D)} color={C.ink} o={par} t={0.3} />
          <ParMark p={m(Q)} q={m(D)} color={C.ink} o={par} t={0.42} />
          {/* right triangle A O N */}
          <Ln a={m(A)} b={m(O)} color={BLU} w={7} p={tri} />
          <Ln a={m(O)} b={m(N)} color={AMB} w={7} p={tri} />
          <RightAngle at={m(O)} d1={[1, 0]} d2={[0, -1]} o={tri * triOut} />
          <Lbl p={m([1, -0.25])} text="2" color={BLU} o={tri * triOut} />
          <Lbl p={m([-0.3, 0.9])} text="√3" color={AMB} o={tri * triOut} />
          <Lbl p={m([1.28, 1.12])} text="√7" color={VIO} o={ease(f, at(scene, 1, 0.55), 12)} />
          {/* parallelogram diagonal + heights */}
          <Ln a={m(A)} b={m(D)} color={C.ink} w={5} p={para} />
          <Lbl p={m([1.0, -0.25])} text="4" color={C.ink} o={para} />
          <Ln a={m(N)} b={m(O)} color={C.ink} w={4} dash="8 8" o={hts} />
          <Ln a={m(Q)} b={m(O)} color={C.ink} w={4} dash="8 8" o={hts} />
          <Lbl p={m([-0.3, 0.9])} text="√3" color={C.ink} o={hts} />
          <Lbl p={m([-0.3, -0.9])} text="√3" color={C.ink} o={hts} />
        </VF>
      </Stage>
      <Eq y={100} start={at(scene, 1, 0.45)} tex={'2^2+(\\sqrt3)^2=4+3=7'} out={at(scene, 3, 0)} />
      <Eq y={100} start={at(scene, 3, 0.2)} tex={'2\\times\\dfrac12\\cdot4\\cdot\\sqrt3=4\\sqrt3'} />
      <Eq y={245} start={at(scene, 3, 0.6)} tex={'=2\\times 2\\sqrt3'} />
      <Eq y={340} start={at(scene, 4, 0.3)} tex={'\\sqrt7\\times\\text{gap}=2\\times(2\\sqrt3)'} />
      <Eq y={445} start={at(scene, 5, 0.1)} size={56} tex={'\\text{gap}=\\dfrac{2}{\\sqrt7}\\times\\text{big height}'} />
      <Eq y={625} start={at(scene, 5, 0.72)} size={56} tex={'\\left(\\dfrac{2}{\\sqrt7}\\right)^2=\\dfrac47'} color={C.green} />
      <Chime start={at(scene, 5, 0.95)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const t = ease(f, at(scene, 0, 0.4), 14);
  const c1 = ease(f, at(scene, 1, 0.1), 14);
  const c2 = ease(f, at(scene, 1, 0.4), 14);
  const sq = ease(f, at(scene, 1, 0.75), 14);
  const card = (o: number, y: number, tex: string) => (
    <div style={{ position: 'absolute', left: PX, top: y, background: C.card, borderRadius: 24, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 24}px)` }}>
      <Tex tex={tex} size={56} />
    </div>
  );
  return (
    <>
      <Stage>
        <Fig m={m} smallFill={0.35} st={() => ({ o: 0.4 })}>
          {SMALL.map((p, i) => (
            <Tick key={i} p={m(p)} q={m(SMALL[(i + 1) % 6])} color={C.ink} o={t} />
          ))}
        </Fig>
      </Stage>
      <Text x={PX} y={130} w={880} size={64} weight={900} color={C.primary} style={fadeUp(f, at(scene, 0, 0.35))}>symmetry ⇒ regular</Text>
      {card(c1, 230, '\\text{side: }\\dfrac{1}{\\sqrt{13}}')}
      {card(c2, 440, '\\text{gap: }\\dfrac{1}{\\sqrt{13}}')}
      {card(sq, 650, '\\text{square: }\\dfrac{1}{13}')}
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-setup': Setup,
  'sol1-am': AM,
  'sol1-cross': Cross,
  'sol1-ratio': Ratio,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap + the figure, no numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span style={{ color: C.red }}>1/7?</span>]}>
    <svg viewBox="0 0 660 660" style={{ width: '100%', height: '100%' }}>
      <Fig m={view(330, 330, 128)} smallFill={0.6} smallW={4} fs={46} st={() => ({ w: 6 })} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void clamp;
