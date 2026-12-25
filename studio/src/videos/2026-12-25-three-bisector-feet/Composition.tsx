import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-three-bisector-feet';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths plane, y up; see verify.py and brief.md) ----------
const sub = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]];
const add = (p: Pt, q: Pt): Pt => [p[0] + q[0], p[1] + q[1]];
const mul = (p: Pt, k: number): Pt => [p[0] * k, p[1] * k];
const unit = (p: Pt): Pt => mul(p, 1 / Math.hypot(p[0], p[1]));
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const mid = (p: Pt, q: Pt): Pt => lerp(p, q, 0.5);
const off = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];

type Geo = { A: Pt; B: Pt; C: Pt; D: Pt; E: Pt; F: Pt };
const G5: Geo = { A: [0, 0], B: [0, 5], C: [12, 0], D: [60 / 17, 60 / 17], E: [10 / 3, 0], F: [0, 12 / 5] };
const G3: Geo = { A: [0, 0], B: [0, 3], C: [4, 0], D: [12 / 7, 12 / 7], E: [3 / 2, 0], F: [0, 4 / 3] };
const GFOOT: Pt = [300 / 169, 720 / 169];

type View = (p: Pt) => Pt;
const mkV = (ox: number, oy: number, s: number): View => (p) => [ox + s * p[0], oy - s * p[1]];
const VW = mkV(180, 800, 130);
const VP = mkV(110, 640, 70);
const VZ = mkV(160, 770, 140);
const VV = mkV(130, 740, 190);

const PINK = '#ff6fa8';
const PINK_D = '#e0457f';
const CA = C.amber; // corner A
const CB = C.blue; // corner B
const CC = PINK; // corner C
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const Z3: [number, number, number] = [0, 0, 0];
const O3: [number, number, number] = [1, 1, 1];

// ---------- drawing helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number; hollow?: boolean }> = ({ p, color = C.ink, r = 9, o = 1, hollow }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={hollow ? C.bg : color} stroke={hollow ? color : 'none'} strokeWidth={hollow ? 5 : 0} opacity={o} />;

const Tri: React.FC<{ pts: Pt[]; fill: string; o: number; stroke?: string; sw?: number; dash?: string; so?: number; dx?: number; dy?: number }> = ({ pts, fill, o, stroke, sw = 6, dash, so, dx = 0, dy = 0 }) =>
  o <= 0 && !so ? null : (
    <path d={`M ${pts.map((p) => `${p[0]} ${p[1]}`).join(' L ')} Z`} transform={`translate(${dx} ${dy})`} fill={fill} fillOpacity={o} stroke={stroke ?? 'none'} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} strokeOpacity={so ?? Math.min(1, o * 2.5)} />
  );

const RightMark: React.FC<{ at: Pt; a: Pt; b: Pt; o: number; s?: number; color?: string }> = ({ at: t, a, b, o, s = 24, color = C.ink }) => {
  if (o <= 0) return null;
  const d1 = unit(sub(a, t)), d2 = unit(sub(b, t));
  const p1 = add(t, mul(d1, s)), p3 = add(t, mul(d2, s)), p2 = add(p1, mul(d2, s));
  return <path d={`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]}`} fill="none" stroke={color} strokeWidth={5} opacity={o} />;
};

const Tick: React.FC<{ a: Pt; b: Pt; o: number; n?: number }> = ({ a, b, o, n = 1 }) => {
  if (o <= 0) return null;
  const d = unit(sub(b, a));
  const nrm: Pt = [-d[1], d[0]];
  const m = mid(a, b);
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const c0 = add(m, mul(d, (i - (n - 1) / 2) * 14));
        const p = add(c0, mul(nrm, 15)), q = add(c0, mul(nrm, -15));
        return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={o} />;
      })}
    </>
  );
};

/** Arc at vertex v between rays toward a and b. */
const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; color: string; o: number; w?: number }> = ({ v, a, b, r, color, o, w = 7 }) => {
  if (o <= 0) return null;
  const da = unit(sub(a, v)), db = unit(sub(b, v));
  const p = add(v, mul(da, r)), q = add(v, mul(db, r));
  const cross = da[0] * db[1] - da[1] * db[0];
  return <path d={`M ${p[0]} ${p[1]} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${q[0]} ${q[1]}`} fill="none" stroke={color} strokeWidth={w} opacity={o} />;
};

type FigP = {
  g?: Geo; v?: View; s?: number; tri?: number; bis?: [number, number, number]; bisO?: number; arcs?: [number, number, number]; arcW?: [number, number, number];
  abc?: number; showC?: boolean; showB?: boolean; pts?: [number, number, number]; def?: number; sideO?: number; sideT?: [string, string, string]; fig?: boolean; children?: React.ReactNode;
};

/** The main figure: outline, dashed bisectors, half-angle arcs, labels. Layers come in as children. */
const Fig: React.FC<FigP> = ({ g = G5, v = VP, s = 70, tri = 1, bis = Z3, bisO = 1, arcs = Z3, arcW = [7, 7, 7], abc = 1, showC = true, showB = true, pts = Z3, def = 0, sideO = 0, sideT = ['5', '12', '13'], children }) => {
  const A = v(g.A), B = v(g.B), Cc = v(g.C), D = v(g.D), E = v(g.E), F = v(g.F);
  const k = s / 70;
  const bn = unit([Cc[1] - B[1], B[0] - Cc[0]]); // up-right normal of BC
  return (
    <>
      <path d={`M ${A.join(' ')} L ${B.join(' ')} L ${Cc.join(' ')} Z`} fill={C.card} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tri} />
      <Tri pts={[D, E, F]} fill={C.primary} o={0.25 * def} stroke={C.primary} sw={6} so={def > 0 ? 1 : 0} />
      <Seg a={A} b={lerp(A, D, bis[0])} color={C.violet} w={5} dash="16 10" o={bis[0] > 0 ? bisO : 0} />
      <Seg a={B} b={lerp(B, E, bis[1])} color={C.violet} w={5} dash="16 10" o={bis[1] > 0 ? bisO : 0} />
      <Seg a={Cc} b={lerp(Cc, F, bis[2])} color={C.violet} w={5} dash="16 10" o={bis[2] > 0 ? bisO : 0} />
      <Arc v={A} a={B} b={D} r={62 * k} color={CA} o={arcs[0]} w={arcW[0]} />
      <Arc v={A} a={D} b={Cc} r={62 * k} color={CA} o={arcs[0]} w={arcW[0]} />
      <Arc v={B} a={A} b={E} r={80 * k} color={CB} o={arcs[1]} w={arcW[1]} />
      <Arc v={B} a={E} b={Cc} r={80 * k} color={CB} o={arcs[1]} w={arcW[1]} />
      <Arc v={Cc} a={A} b={F} r={125 * k} color={PINK_D} o={arcs[2]} w={arcW[2]} />
      <Arc v={Cc} a={F} b={B} r={125 * k} color={PINK_D} o={arcs[2]} w={arcW[2]} />
      <Dot p={D} o={pts[0]} />
      <Dot p={E} o={pts[1]} />
      <Dot p={F} o={pts[2]} />
      <Lbl p={off(D, 36, -34)} text="D" o={pts[0]} />
      <Lbl p={off(E, 0, 50)} text="E" o={pts[1]} />
      <Lbl p={off(F, -42, 0)} text="F" o={pts[2]} />
      <Lbl p={off(A, -38, 36)} text="A" color={C.muted} size={46} o={abc} />
      {showB && <Lbl p={off(B, -40, -8)} text="B" color={C.muted} size={46} o={abc} />}
      {showC && <Lbl p={off(Cc, 24, 46)} text="C" color={C.muted} size={46} o={abc} />}
      <Lbl p={[A[0] - 52, A[1] + (B[1] - A[1]) * 0.76]} text={sideT[0]} o={sideO} />
      <Lbl p={[A[0] + (Cc[0] - A[0]) * 0.7, A[1] + 54]} text={sideT[1]} o={sideO} />
      <Lbl p={add(lerp(B, Cc, 0.68), mul(bn, 46))} text={sideT[2]} o={sideO} />
      {children}
    </>
  );
};

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1010, size = 52, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 1010, y, w = 870, start, out, border, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x?: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number }> = ({ x = 1010, y, start, color, out, children, size = 42 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

/** KaTeX centred on a screen point (fraction labels on the figure). */
const TexAt: React.FC<{ p: Pt; tex: string; size?: number; color?: string; o?: number }> = ({ p, tex, size = 50, color = C.ink, o = 1 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%,-50%)', opacity: o, whiteSpace: 'nowrap', background: 'rgba(246,247,251,0.85)', borderRadius: 12, padding: '0 6px' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

const T = (s: string, size = 44) => <Tex tex={s} size={size} />;
const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CH = ['\\dfrac{104}{17}', '\\dfrac{15}{2}', '\\dfrac{172}{17}', '\\dfrac{182}{17}', '\\dfrac{364}{17}'];
/** Answer choices, wrapped. hi = index to mark in colour hc from frame hs. */
const ChoiceRow: React.FC<{ y: number; start: number; hi?: number; hc?: string; hs?: number; x?: number; size?: number }> = ({ y, start, hi, hc = C.green, hs = 0, x = 1010, size = 48 }) => {
  const f = useCurrentFrame();
  const p = hi === undefined ? 0 : ease(f, hs, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {CH.map((c, i) => {
        const on = i === hi ? p : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 6, 10), background: on > 0 ? hc : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '14px 14px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.7, marginRight: 8 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={on > 0 ? '#fff' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

/** Zoom inset (x4) on the side AB around F, next to the grey midpoint. Box top-left (bx, by), 300 x 300. */
const FInset: React.FC<{ bx: number; by: number; k: number; o: number; showD?: boolean }> = ({ bx, by, k, o }) => {
  if (o <= 0) return null;
  const cx = bx + 90, cy = by + 150;
  const P = (y: number): Pt => [cx, cy - k * (y - 2.45)];
  const Fp = P(12 / 5), Mp = P(2.5);
  return (
    <g opacity={o}>
      <rect x={bx} y={by} width={300} height={300} rx={22} fill={C.card} stroke={C.violet} strokeWidth={6} />
      <Seg a={P(2.45 - 150 / k)} b={P(2.45 + 150 / k)} color={C.ink} w={8} />
      <Dot p={Mp} color={C.muted} r={13} hollow />
      <Dot p={Fp} r={11} />
      <Lbl p={[cx + 105, Mp[1] - 10]} text="midpoint" color={C.muted} size={38} />
      <Lbl p={[cx + 105, Fp[1] + 24]} text="F" size={46} />
      <text x={bx + 280} y={by + 283} textAnchor="end" fontFamily={NUNITO} fontWeight={800} fontSize={30} fill={C.muted}>zoom ×4</text>
    </g>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const ap = [pulse(f, c(0, 0.05), c(0, 0.3)), pulse(f, c(0, 0.3), c(0, 0.55)), pulse(f, c(0, 0.55), c(0, 0.8))];
  const mp = ease(f, c(1, 0.1), 12);
  const dp = pulse(f, c(1, 0.3), c(1, 0.7));
  const G = G5;
  const mids: Pt[] = [mid(VW(G.B), VW(G.C)), mid(VW(G.A), VW(G.C)), mid(VW(G.A), VW(G.B))];
  return (
    <Stage>
      <Fig v={VW} s={130} bis={O3} arcs={O3} arcW={[7 + 10 * ap[0], 7 + 10 * ap[1], 7 + 10 * ap[2]]} pts={O3} sideO={1} sideT={['5', '12', '13']}>
        {mids.map((m, i) => <Dot key={i} p={m} color={C.muted} r={16 + 4 * dp} o={mp} hollow />)}
        {dp > 0 && [G.D, G.E, G.F].map((p, i) => <circle key={i} cx={VW(p)[0]} cy={VW(p)[1]} r={24 + 14 * dp} fill="none" stroke={C.primary} strokeWidth={7} opacity={dp} />)}
        <FInset bx={1150} by={170} k={520} o={mp} />
      </Fig>
    </Stage>
  );
};

const PROMPT = (
  <>
    Triangle {T('ABC', 40)} has {T('AB=5', 40)}, {T('AC=12', 40)} and {T('BC=13', 40)}. The bisectors of {T('\\angle A', 40)}, {T('\\angle B', 40)} and {T('\\angle C', 40)} meet the opposite sides at {T('D', 40)}, {T('E', 40)} and {T('F', 40)}.
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const hs = [pulse(f, c(0, 0.45), c(0, 0.6)), pulse(f, c(0, 0.6), c(0, 0.78)), pulse(f, c(0, 0.78), c(0, 0.98))];
  const bs = [ease(f, c(1, 0.45), 14), ease(f, c(1, 0.6), 14), ease(f, c(1, 0.75), 14)];
  const dp = pulse(f, c(2, 0.15), c(2, 0.9));
  const sweep = ease(f, c(2, 0.1), 30);
  const [A, B, Cc, D, E, F] = [G5.A, G5.B, G5.C, G5.D, G5.E, G5.F].map(VP);
  return (
    <>
      <Card y={95} start={0} size={40}>
        <div>{PROMPT}</div>
        <div style={{ marginTop: 8, display: 'inline-block', background: `linear-gradient(90deg, rgba(12,194,129,0.35) ${sweep * 100}%, transparent ${sweep * 100}%)`, borderRadius: 8 }}>What is the area of triangle {T('DEF', 40)}?</div>
      </Card>
      <ChoiceRow y={470} start={40} />
      <Stage>
        <Fig tri={ease(f, 2, 24)} bis={bs as [number, number, number]} pts={O3} def={1} sideO={ease(f, c(0, 0.2), 12)}>
          {hs[0] > 0 && <Seg a={A} b={B} color={C.violet} w={14} o={hs[0]} />}
          {hs[1] > 0 && <Seg a={A} b={Cc} color={C.violet} w={14} o={hs[1]} />}
          {hs[2] > 0 && <Seg a={B} b={Cc} color={C.violet} w={14} o={hs[2]} />}
          {dp > 0 && <Tri pts={[D, E, F]} fill="none" o={0} stroke={C.primary} sw={6 + 14 * dp} so={dp} />}
        </Fig>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const [A, B, Cc, D, E, F] = [G5.A, G5.B, G5.C, G5.D, G5.E, G5.F].map(VP);
  const whole = ease(f, c(1, 0.25), 14);
  const only = ease(f, c(1, 0.7), 14);
  return (
    <>
      <Eq y={150} start={c(0, 0.1)} tex={'5^2+12^2=25+144=169=13^2'} size={46} />
      <Chip y={260} start={c(0, 0.6)} color={C.violet}>right angle at A</Chip>
      <Eq y={400} start={c(1, 0.1)} tex={'\\tfrac12\\cdot5\\cdot12=30'} size={56} />
      <Eq y={520} start={c(1, 0.75)} tex={'\\text{shaded}=\\,?'} size={56} color={C.primary} />
      <Stage>
        <Fig pts={O3} def={1} sideO={1}>
          <Tri pts={[A, B, Cc]} fill={C.violet} o={0.14 * whole * (1 - only)} so={0} />
          <RightMark at={A} a={B} b={Cc} o={ease(f, c(0, 0.5), 10)} color={C.violet} s={30} />
          <Tri pts={[D, E, F]} fill={C.primary} o={0.15 * only} stroke={C.primary} sw={6 + 6 * only} so={1} />
        </Fig>
      </Stage>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  return (
    <>
      <Card y={95} start={4} size={42}>
        <div>What is the area of triangle {T('DEF', 42)}?</div>
      </Card>
      <ChoiceRow y={220} start={8} />
      <Stage>
        <Fig bis={O3} pts={O3} def={1} sideO={1} />
      </Stage>
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.86)', transformOrigin: '1440px 832px' }}>
        <Countdown scene={scene} seconds={5} x={1440} y={590} tick={TICK} />
      </div>
    </>
  );
};

const Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, D, E, F } = G5;
  const [pA, pB, pC, pD, pE, pF] = [A, B, Cc, D, E, F].map(VP);
  const wob = Math.sin((f - c(0, 0)) * 0.5) * 6 * (ease(f, c(0, 0.05), 6) * (1 - ease(f, c(0, 0.85), 8)));
  const sl = (a: number, b: number) => pulse(f, a, b) * 18;
  const t1 = pulse(f, c(1, 0.45), c(1, 0.6)), t2 = pulse(f, c(1, 0.62), c(1, 0.77)), t3 = pulse(f, c(1, 0.8), c(1, 0.95));
  const q = ease(f, c(2, 0.15), 12);
  const qp = pulse(f, c(2, 0.2), c(2, 0.9));
  const pcs: Pt[] = [mid(pA, pF), mid(pF, pB), mid(pA, pE), mid(pE, pC), mid(pB, pD), mid(pD, pC)];
  const qOff: Pt[] = [[34, 0], [34, 0], [0, -34], [0, -34], [-22, -30], [-40, 26]];
  const key = (tx: string, cc: string) => `{\\color{${cc}}${tx}}`;
  return (
    <>
      <Chip y={180} start={c(0, 0.3)} color={C.violet}>base? height?</Chip>
      <Eq y={300} start={c(1, 0.1)} size={52} tex={`\\text{DEF}=\\text{whole}-\\text{corners}`} />
      <Eq y={380} start={c(1, 0.3)} size={52} tex={`=30-${key('A', CA)}-${key('B', CB)}-${key('C', PINK_D)}`} />
      <Stage>
        <Fig pts={O3} def={1} sideO={1}>
          <g transform={`rotate(${wob} ${(pD[0] + pE[0] + pF[0]) / 3} ${(pD[1] + pE[1] + pF[1]) / 3})`}>
            <Tri pts={[pD, pE, pF]} fill={C.primary} o={0.25} stroke={C.primary} sw={7} so={1} />
          </g>
          <Tri pts={[pA, pF, pE]} fill={CA} o={0.5 * ease(f, c(1, 0.4), 8)} stroke={CA} sw={5} dx={-sl(c(1, 0.45), c(1, 0.6))} dy={sl(c(1, 0.45), c(1, 0.6))} />
          <Tri pts={[pB, pD, pF]} fill={CB} o={0.5 * ease(f, c(1, 0.6), 8)} stroke={CB} sw={5} dx={-t2 * 18} dy={-t2 * 18} />
          <Tri pts={[pC, pD, pE]} fill={CC} o={0.55 * ease(f, c(1, 0.78), 8)} stroke={PINK_D} sw={5} dx={t3 * 18} dy={t3 * 6} />
          {t1 > 0 && <circle cx={pA[0]} cy={pA[1]} r={0} />}
          {pcs.map((p, i) => <Lbl key={i} p={off(p, qOff[i][0], qOff[i][1])} text="?" color={C.red} size={46} o={q} />)}
          {qp > 0 && [pD, pE, pF].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={22 + 14 * qp} fill="none" stroke={C.primary} strokeWidth={7} opacity={qp} />)}
        </Fig>
      </Stage>
    </>
  );
};

const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const [pA, pB, pC, pD] = [G5.A, G5.B, G5.C, G5.D].map(VP);
  const fAB: Pt = VP([0, G5.D[1]]);
  const fAC: Pt = VP([G5.D[0], 0]);
  const pG = VP(GFOOT);
  const pr = ease(f, c(0, 0.15), 16);
  const hl = ease(f, c(1, 0.05), 10);
  const tint = ease(f, c(1, 0.5), 14);
  const hOut = 1 - ease(f, c(3, 0.1), 10);
  const hg = ease(f, c(3, 0.15), 18);
  const fly = ease(f, c(4, 0.45), 26);
  const bn = unit([pC[1] - pB[1], pB[0] - pC[0]]); // up-right normal of BC
  const s5: Pt = [pA[0] - 52, pA[1] + (pB[1] - pA[1]) * 0.76], s12: Pt = [(pA[0] + pC[0]) / 2, pA[1] + 54];
  const side5 = lerp(s5, add(mid(pB, pD), mul(bn, 74)), fly);
  const side12 = lerp(s12, add(lerp(pD, pC, 0.55), mul(bn, 78)), fly);
  const flyO = Math.min(1, fly * 4);
  return (
    <>
      <Eq y={95} start={c(2, 0.15)} size={50} tex={`${cl(C.violet, '\\text{ABD}')}=\\tfrac12\\cdot5\\cdot h`} />
      <Eq y={180} start={c(2, 0.4)} size={50} tex={`${cl(C.primary, '\\text{ACD}')}=\\tfrac12\\cdot12\\cdot h`} />
      <Eq y={270} start={c(2, 0.7)} size={50} tex={`${cl(C.violet, '\\text{ABD}')}:${cl(C.primary, '\\text{ACD}')}=5:12`} />
      <Chip y={365} start={c(3, 0.2)} color={C.violet} size={38}>same height from A</Chip>
      <Eq y={440} start={c(3, 0.55)} size={50} tex={`${cl(C.violet, '\\text{ABD}')}:${cl(C.primary, '\\text{ACD}')}=\\text{BD}:\\text{DC}`} />
      <Eq y={535} start={c(4, 0.15)} size={56} color={C.green} tex={'\\text{BD}:\\text{DC}=5:12'} />
      <Card y={650} w={870} start={c(5, 0.1)} border={C.violet} size={40}>
        <b style={{ color: C.violet }}>Angle bisector theorem:</b> the two pieces match the two sides next to the angle
      </Card>
      <Stage>
        <Fig bis={[1, 0, 0]} arcs={[1, 0, 0]} pts={[1, 0, 0]} abc={1} sideO={0}>
          <Tri pts={[pA, pB, pD]} fill={C.violet} o={0.22 * tint} so={0} />
          <Tri pts={[pA, pD, pC]} fill={C.primary} o={0.22 * tint} so={0} />
          <Seg a={pD} b={lerp(pD, fAB, pr)} color={C.red} w={6} dash="12 8" o={pr > 0 ? 1 : 0} />
          <Seg a={pD} b={lerp(pD, fAC, pr)} color={C.red} w={6} dash="12 8" o={pr > 0 ? 1 : 0} />
          <RightMark at={fAB} a={pD} b={pB} o={pr >= 1 ? 1 : 0} color={C.red} s={20} />
          <RightMark at={fAC} a={pD} b={pC} o={pr >= 1 ? 1 : 0} color={C.red} s={20} />
          <Tick a={pD} b={fAB} o={ease(f, c(0, 0.6), 8)} />
          <Tick a={pD} b={fAC} o={ease(f, c(0, 0.6), 8)} />
          <Lbl p={off(mid(pD, fAB), 0, 36)} text="h" color={C.red} size={50} o={hl * hOut} />
          <Lbl p={off(mid(pD, fAC), 30, 0)} text="h" color={C.red} size={50} o={hl * hOut} />
          <Seg a={pA} b={lerp(pA, pG, hg)} color={C.violet} w={7} dash="12 8" o={hg > 0 ? 1 : 0} />
          <RightMark at={pG} a={pA} b={pC} o={hg >= 1 ? 1 : 0} color={C.violet} s={20} />
          <Dot p={pG} r={7} o={hg} color={C.violet} />
          <Lbl p={s5} text="5" />
          <Lbl p={s12} text="12" />
          <Lbl p={add(lerp(pB, pC, 0.42), mul(bn, 46))} text="13" />
          <Lbl p={side5} text="5 parts" color={C.violet} size={48} o={flyO} />
          <Lbl p={side12} text="12 parts" color={C.primary} size={48} o={flyO} />
        </Fig>
      </Stage>
    </>
  );
};

const KEYS = ['\\text{BD}:\\text{DC}=5:12', '\\text{AE}:\\text{EC}=5:13', '\\text{AF}:\\text{FB}=12:13'];
/** The three ratios: a strip under the figure, or stacked in the right column from y. */
const Key: React.FC<{ start: number; y?: number }> = ({ start, y }) => (
  <>{KEYS.map((tex, i) => <Eq key={i} x={y === undefined ? 40 + i * 500 : 1010} y={y === undefined ? 772 : y + i * 80} start={start} size={48} color={C.muted} tex={tex} />)}</>
);

const Bar: React.FC<{ y: number; start: number; out?: number; parts: [number, number]; unitW: number; cols: [string, string]; total: string }> = ({ y, start, out, parts, unitW, cols, total }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const grow = ease(f, start, 18);
  return (
    <div style={{ position: 'absolute', left: 1010, top: y, opacity: o }}>
      <div style={{ display: 'flex', width: (parts[0] + parts[1]) * unitW * grow, height: 56, borderRadius: 12, overflow: 'hidden' }}>
        <div style={{ width: parts[0] * unitW, background: cols[0], color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{parts[0]}</div>
        <div style={{ width: parts[1] * unitW, background: cols[1], color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{parts[1]}</div>
      </div>
      <div style={{ fontSize: 38, fontWeight: 800, color: C.muted, marginTop: 4 }}>{total}</div>
    </div>
  );
};

const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const [pA, pB, pC, pD, pE, pF] = [G5.A, G5.B, G5.C, G5.D, G5.E, G5.F].map(VP);
  const p2 = f < c(2, 0);
  const b1 = ease(f, c(0, 0.1), 16) * (1 - ease(f, c(2, 0), 8));
  const b2 = ease(f, c(2, 0.1), 16);
  const g1 = ease(f, c(0, 0.45), 12) * (1 - ease(f, c(2, 0), 8));
  const g2 = ease(f, c(2, 0.45), 12);
  return (
    <>
      <Eq y={95} start={c(0, 0.55)} out={c(2, 0)} size={52} tex={'\\text{AE}:\\text{EC}=5:13'} />
      <Bar y={200} start={c(1, 0.1)} out={c(2, 0)} parts={[5, 13]} unitW={40} cols={[CB, C.muted]} total="18 parts = side AC (12)" />
      <Eq y={320} start={c(1, 0.45)} out={c(2, 0)} size={50} tex={'\\text{AE}=\\dfrac5{18}\\cdot12=\\dfrac{60}{18}=\\dfrac{10}{3}'} />
      <Eq y={95} start={c(2, 0.55)} size={52} tex={'\\text{AF}:\\text{FB}=12:13'} />
      <Bar y={200} start={c(3, 0.1)} parts={[12, 13]} unitW={28} cols={[PINK_D, C.muted]} total="25 parts = side AB (5)" />
      <Eq y={320} start={c(3, 0.45)} size={50} tex={'\\text{AF}=\\dfrac{12}{25}\\cdot5=\\dfrac{60}{25}=\\dfrac{12}{5}'} />
      <Key start={c(3, 0.8)} />
      <Stage>
        <Fig bis={[0, b1, b2]} pts={[0, 1, 1]} sideO={1}>
          {/* B glows: AB (5) and BC (13) */}
          <Seg a={pA} b={pB} color={CB} w={7 + 9 * g1} o={g1} />
          <Seg a={pB} b={pC} color={CB} w={7 + 9 * g1} o={g1} />
          <Seg a={pA} b={pE} color={CB} w={14} o={g1} />
          <Seg a={pE} b={pC} color={C.muted} w={14} o={g1} />
          <Dot p={pE} o={g1} />
          {/* C glows: AC (12) and BC (13) */}
          <Seg a={pA} b={pC} color={PINK_D} w={7 + 9 * g2} o={g2} />
          <Seg a={pB} b={pC} color={PINK_D} w={7 + 9 * g2} o={g2} />
          <Seg a={pA} b={pF} color={PINK_D} w={14} o={g2} />
          <Seg a={pF} b={pB} color={C.muted} w={14} o={g2} />
          <Dot p={pF} o={g2} />
          {p2 && <Dot p={pD} o={0} />}
        </Fig>
      </Stage>
    </>
  );
};

const CornerA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const [pA, pB, pC, pD, pE, pF] = [G5.A, G5.B, G5.C, G5.D, G5.E, G5.F].map(VP);
  const leg = ease(f, c(0, 0.2), 12);
  return (
    <>
      <Eq y={130} start={c(1, 0.1)} size={52} color={CA} tex={'\\tfrac12\\cdot\\dfrac{12}{5}\\cdot\\dfrac{10}{3}=\\tfrac12\\cdot8=4'} />
      <Chip y={300} start={c(1, 0.6)} color={CA}>corner A = 4</Chip>
      <Key start={4} y={430} />
      <Stage>
        <Fig bis={O3} bisO={0.25} pts={O3} sideO={0}>
          <Tri pts={[pA, pF, pE]} fill={CA} o={0.5} stroke={CA} sw={6} />
          <RightMark at={pA} a={pB} b={pC} o={1} color={C.ink} s={26} />
        </Fig>
      </Stage>
      <TexAt p={off(mid(pA, pF), -58, 16)} tex={'\\dfrac{12}{5}'} o={leg} size={48} />
      <TexAt p={off(mid(pA, pE), 0, 70)} tex={'\\dfrac{10}{3}'} o={ease(f, c(0, 0.5), 12)} size={48} />
    </>
  );
};

const CornerB: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const [pA, pB, pC, pD, pE, pF] = [G5.A, G5.B, G5.C, G5.D, G5.E, G5.F].map(VP);
  const abd = ease(f, c(0, 0.1), 14);
  const df = ease(f, c(2, 0.1), 14);
  const afd = 1 - ease(f, c(2, 0.5), 14);
  const bdf = ease(f, c(2, 0.5), 14);
  return (
    <>
      <Eq y={90} start={c(0, 0.5)} size={46} tex={`\\text{BD}=5\\text{ of }5+12=17\\text{ parts}`} />
      <Eq y={170} start={c(1, 0.25)} size={50} tex={`${cl(C.violet, '\\text{ABD}')}=\\dfrac5{17}\\cdot30=\\dfrac{150}{17}`} />
      <Chip y={300} start={c(1, 0.65)} color={C.violet} size={36}>same height from A</Chip>
      <Eq y={375} start={c(2, 0.3)} size={46} tex={`\\text{BF}=13\\text{ of }12+13=25\\text{ parts}`} />
      <Chip y={450} start={c(2, 0.7)} color={CB} size={36}>same height from D</Chip>
      <Eq y={525} start={c(3, 0.2)} size={50} tex={`${cl(CB, '\\text{BDF}')}=\\dfrac{13}{25}\\cdot\\dfrac{150}{17}=\\dfrac{78}{17}`} />
      <Eq y={650} start={c(3, 0.6)} size={44} color={C.muted} tex={'\\dfrac{150}{25}=6,\\ \\ 6\\cdot13=78'} />
      <Key start={4} />
      <Stage>
        <Fig bis={O3} bisO={0.25} pts={O3} sideO={0}>
          <Tri pts={[pA, pB, pD]} fill={C.violet} o={0.25 * abd * (1 - 0.0)} stroke={C.violet} sw={5} so={abd} />
          <Tri pts={[pA, pF, pD]} fill={C.bg} o={0.0} so={0} />
          <Tri pts={[pA, pF, pD]} fill={C.card} o={0.75 * (1 - afd) * df} so={0} />
          <Seg a={pD} b={lerp(pD, pF, df)} color={CB} w={8} o={df > 0 ? 1 : 0} />
          <Tri pts={[pB, pD, pF]} fill={CB} o={0.5 * bdf} stroke={CB} sw={5} so={bdf} />
        </Fig>
      </Stage>
    </>
  );
};

const CornerC: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const [pA, pB, pC, pD, pE, pF] = [G5.A, G5.B, G5.C, G5.D, G5.E, G5.F].map(VP);
  const acd = ease(f, c(0, 0.1), 14);
  const de = ease(f, c(1, 0.5), 14);
  const cde = ease(f, c(2, 0.2), 14);
  return (
    <>
      <Eq y={100} start={c(0, 0.45)} size={50} tex={`${cl(C.primary, '\\text{ACD}')}=\\dfrac{12}{17}\\cdot30`} />
      <Eq y={215} start={c(1, 0.2)} size={50} tex={`=\\dfrac{360}{17}`} />
      <Chip y={345} start={c(2, 0.15)} color={PINK_D} size={36}>CE = 13 of 18 parts, same height from D</Chip>
      <Eq y={425} start={c(2, 0.4)} size={50} tex={`${cl(PINK_D, '\\text{CDE}')}=\\dfrac{13}{18}\\cdot\\dfrac{360}{17}=\\dfrac{260}{17}`} />
      <Eq y={565} start={c(2, 0.7)} size={44} color={C.muted} tex={'\\dfrac{360}{18}=20,\\ \\ 20\\cdot13=260'} />
      <Key start={4} />
      <Stage>
        <Fig bis={O3} bisO={0.25} pts={O3} sideO={0}>
          <Tri pts={[pA, pD, pC]} fill={C.primary} o={0.25 * acd * (1 - 0.7 * cde)} stroke={C.primary} sw={5} so={acd * (1 - cde)} />
          <Seg a={pD} b={lerp(pD, pE, de)} color={PINK_D} w={8} o={de > 0 ? 1 : 0} />
          <Tri pts={[pC, pD, pE]} fill={CC} o={0.55 * cde} stroke={PINK_D} sw={5} so={cde} />
        </Fig>
      </Stage>
    </>
  );
};

const AnswerScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const [pA, pB, pC, pD, pE, pF] = [G5.A, G5.B, G5.C, G5.D, G5.E, G5.F].map(VP);
  const outA = ease(f, c(1, 0.2), 12), outB = ease(f, c(1, 0.45), 12), outC = ease(f, c(1, 0.7), 12);
  const fin = ease(f, c(2, 0.2), 12);
  return (
    <>
      <Eq y={130} start={c(0, 0.25)} size={50} tex={'30=\\dfrac{510}{17}'} />
      <Eq y={130} x={1400} start={c(0, 0.65)} size={50} color={CA} tex={'4=\\dfrac{68}{17}'} />
      <Eq y={270} start={c(1, 0.05)} size={46} tex={`\\dfrac{510}{17}-${cl(CA, '\\dfrac{68}{17}')}-${cl(CB, '\\dfrac{78}{17}')}-${cl(PINK_D, '\\dfrac{260}{17}')}`} />
      <Eq y={400} start={c(2, 0.15)} size={56} color={C.green} tex={'=\\dfrac{104}{17}'} />
      <ChoiceRow y={560} start={c(2, 0.3)} hi={0} hs={c(2, 0.95)} />
      <Answer x={1740} y={420} value="A" start={c(2, 0.97)} chime={CHIME} />
      <Stage>
        <Fig pts={O3} def={0.4 + 0.6 * fin} sideO={0}>
          <Tri pts={[pA, pF, pE]} fill={CA} o={0.5 * (1 - outA)} stroke={CA} sw={5} so={1 - outA} />
          <Tri pts={[pB, pD, pF]} fill={CB} o={0.5 * (1 - outB)} stroke={CB} sw={5} so={1 - outB} />
          <Tri pts={[pC, pD, pE]} fill={CC} o={0.55 * (1 - outC)} stroke={PINK_D} sw={5} so={1 - outC} />
        </Fig>
      </Stage>
    </>
  );
};

/** Solution 2 figure in the zoomed view: clip at x = 6 with a fading edge. */
const ZFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Stage>
    <defs>
      <clipPath id="zclip"><rect x={0} y={0} width={1000} height={1080} /></clipPath>
      <linearGradient id="zfade" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor={C.bg} stopOpacity={0} />
        <stop offset="1" stopColor={C.bg} stopOpacity={1} />
      </linearGradient>
    </defs>
    <g clipPath="url(#zclip)">{children}</g>
    <rect x={910} y={0} width={90} height={1080} fill="url(#zfade)" />
    <text x={930} y={722} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={38} fill={C.muted}>to C ▸</text>
  </Stage>
);

const Shape: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const [pA, pB, pD, pE, pF] = [G5.A, G5.B, G5.D, G5.E, G5.F].map(VZ);
  const fAB: Pt = VZ([0, G5.D[1]]);
  const fAC: Pt = VZ([G5.D[0], 0]);
  const outl = ease(f, c(0, 0.2), 40);
  const split = ease(f, c(1, 0.1), 14);
  const fe = 1 - ease(f, c(2, 0.05), 10);
  const ad = ease(f, c(2, 0.2), 16);
  const tint = ease(f, c(2, 0.5), 14);
  const base = ease(f, c(2, 0.75), 12);
  const pr = ease(f, c(3, 0.15), 16);
  const q = [pA, pF, pD, pE];
  return (
    <>
      <Eq x={1060} y={110} start={c(1, 0.45)} size={52} tex={`${cl(C.primary, '\\text{DEF}')}=\\text{AFDE}-${cl(CA, '4')}`} />
      <Eq x={1060} y={230} start={c(2, 0.65)} size={50} tex={`\\text{AFDE}=${cl(C.violet, '\\text{AFD}')}+${cl(CB, '\\text{ADE}')}`} />
      <Card x={1060} y={380} w={820} start={c(3, 0.4)} border={C.red} size={40}>
        <b style={{ color: C.red }}>D</b> is on the bisector of {T('\\angle A', 40)}: same distance <b style={{ color: C.red }}>h</b> from both sides
      </Card>
      <ZFrame>
        <Fig v={VZ} s={140} showC={false} showB={false} pts={O3} sideO={0} abc={1} bis={[ad, 0, 0]} bisO={1}>
          <path d={`M ${q.map((p) => p.join(' ')).join(' L ')} Z`} fill={C.violet} fillOpacity={0.1 * Math.min(1, outl)} stroke={C.violet} strokeWidth={9} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - outl} />
          <Tri pts={[pD, pE, pF]} fill={C.primary} o={0.3 * split * fe} stroke={C.primary} sw={6} so={split * fe} />
          <Tri pts={[pA, pF, pE]} fill={CA} o={0.45 * split * fe} stroke={CA} sw={6} so={split * fe} />
          <Seg a={pF} b={pE} color={C.ink} w={6} o={split * fe} />
          <Tri pts={[pA, pF, pD]} fill={C.violet} o={0.35 * tint} so={0} />
          <Tri pts={[pA, pD, pE]} fill={CB} o={0.35 * tint} so={0} />
          <Seg a={pA} b={pF} color={C.violet} w={16} o={base} />
          <Seg a={pA} b={pE} color={CB} w={16} o={base} />
          <Seg a={pE} b={lerp(pE, fAC, pr)} color={C.muted} w={5} dash="4 9" o={pr > 0 ? 1 : 0} />
          <Seg a={pD} b={lerp(pD, fAB, pr)} color={C.red} w={6} dash="12 8" o={pr > 0 ? 1 : 0} />
          <Seg a={pD} b={lerp(pD, fAC, pr)} color={C.red} w={6} dash="12 8" o={pr > 0 ? 1 : 0} />
          <RightMark at={fAB} a={pD} b={pB} o={pr >= 1 ? 1 : 0} color={C.red} s={22} />
          <RightMark at={fAC} a={pD} b={off(fAC, 100, 0)} o={pr >= 1 ? 1 : 0} color={C.red} s={22} />
          <Tick a={pD} b={fAB} o={ease(f, c(3, 0.6), 8)} />
          <Tick a={pD} b={fAC} o={ease(f, c(3, 0.6), 8)} />
          <Lbl p={off(mid(pD, fAB), 0, -36)} text="h" color={C.red} size={50} o={ease(f, c(3, 0.55), 10)} />
          <Lbl p={off(mid(pD, fAC), 32, 0)} text="h" color={C.red} size={50} o={ease(f, c(3, 0.55), 10)} />
        </Fig>
      </ZFrame>
    </>
  );
};

const HScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const [pA, pB, pC, pD] = [G5.A, G5.B, G5.C, G5.D].map(VP);
  const fAB: Pt = VP([0, G5.D[1]]);
  const fAC: Pt = VP([G5.D[0], 0]);
  return (
    <>
      <Eq y={140} start={c(0, 0.2)} size={56} tex={`${cl(C.violet, '\\tfrac12\\cdot5h')}+${cl(C.primary, '\\tfrac12\\cdot12h')}=30`} />
      <Eq y={270} start={c(1, 0.1)} size={56} tex={'5h+12h=60'} />
      <Eq y={370} start={c(1, 0.4)} size={56} tex={'17h=60'} />
      <Eq y={480} start={c(1, 0.7)} size={64} color={C.green} tex={'h=\\dfrac{60}{17}'} />
      <Stage>
        <Fig bis={[1, 0, 0]} pts={[1, 0, 0]} sideO={0}>
          <Tri pts={[pA, pB, pD]} fill={C.violet} o={0.25} stroke={C.violet} sw={5} />
          <Tri pts={[pA, pD, pC]} fill={C.primary} o={0.25} stroke={C.primary} sw={5} />
          <Seg a={pD} b={fAB} color={C.red} w={6} dash="12 8" />
          <Seg a={pD} b={fAC} color={C.red} w={6} dash="12 8" />
          <RightMark at={fAB} a={pD} b={pB} o={1} color={C.red} s={20} />
          <RightMark at={fAC} a={pD} b={pC} o={1} color={C.red} s={20} />
          <Lbl p={off(mid(pD, fAB), 0, 36)} text="h" color={C.red} size={50} />
          <Lbl p={off(mid(pD, fAC), 30, 0)} text="h" color={C.red} size={50} />
          <Lbl p={off(mid(pA, pB), -46, 0)} text="5" size={46} o={ease(f, c(0, 0.3), 10)} />
          <Lbl p={off(mid(pA, pC), 0, 54)} text="12" size={46} o={ease(f, c(0, 0.3), 10)} />
        </Fig>
      </Stage>
    </>
  );
};

const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const [pA, pB, pD, pE, pF] = [G5.A, G5.B, G5.D, G5.E, G5.F].map(VZ);
  const fAB: Pt = VZ([0, G5.D[1]]);
  const fAC: Pt = VZ([G5.D[0], 0]);
  const rm = ease(f, c(2, 0.15), 14);
  return (
    <>
      <Eq x={1060} y={110} start={c(0, 0.15)} size={44} tex={`\\dfrac{12}{5}+\\dfrac{10}{3}=\\dfrac{36}{15}+\\dfrac{50}{15}=\\dfrac{86}{15}`} />
      <Eq x={1060} y={240} start={c(1, 0.1)} size={50} tex={`\\tfrac12\\cdot\\dfrac{86}{15}\\cdot\\dfrac{60}{17}`} />
      <Eq x={1060} y={385} start={c(1, 0.5)} size={50} tex={`=\\dfrac{86\\cdot2}{17}=\\dfrac{172}{17}`} />
      <Eq x={1520} y={260} start={c(1, 0.6)} size={40} color={C.muted} tex={`\\dfrac{60}{30}=2`} />
      <Eq x={1060} y={535} start={c(2, 0.3)} size={50} color={C.green} tex={`\\dfrac{172}{17}-\\dfrac{68}{17}=\\dfrac{104}{17}\\ \\checkmark`} />
      <Chip x={1060} y={700} start={c(3, 0.2)} color={C.violet} size={38}>right angle? one height + one corner</Chip>
      <ZFrame>
        <Fig v={VZ} s={140} showC={false} showB={false} pts={O3} sideO={0} abc={1} bis={[1, 0, 0]}>
          <Tri pts={[pA, pF, pD, pE]} fill={C.violet} o={0.14} stroke={C.violet} sw={7} so={1} />
          <Tri pts={[pA, pF, pE]} fill={CA} o={0.45 * (1 - rm)} stroke={CA} sw={6} so={1 - rm} />
          <Tri pts={[pD, pE, pF]} fill={C.primary} o={0.3 * rm} stroke={C.primary} sw={6} so={rm} />
          <Seg a={pD} b={fAB} color={C.red} w={6} dash="12 8" />
          <Seg a={pD} b={fAC} color={C.red} w={6} dash="12 8" />
          <Seg a={pE} b={fAC} color={C.muted} w={5} dash="4 9" />
          <RightMark at={fAB} a={pD} b={pB} o={1} color={C.red} s={22} />
          <RightMark at={fAC} a={pD} b={off(fAC, 100, 0)} o={1} color={C.red} s={22} />
          <Lbl p={off(mid(pD, fAB), 0, -36)} text="h" color={C.red} size={50} />
        </Fig>
      </ZFrame>
      <TexAt p={off(mid(pA, pF), 70, 0)} tex={'\\dfrac{12}{5}'} size={46} o={ease(f, c(0, 0.15), 10)} />
      <TexAt p={off(mid(pA, pE), -14, -70)} tex={'\\dfrac{10}{3}'} size={46} o={ease(f, c(0, 0.15), 10)} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const [pA, pB, pC, pD, pE, pF] = [G5.A, G5.B, G5.C, G5.D, G5.E, G5.F].map(VP);
  const mBC = mid(pB, pC), mAC = mid(pA, pC), mAB = mid(pA, pB);
  const idx = f < c(1, 0) ? 1 : f < c(2, 0) ? -1 : f < c(3, 0) ? 2 : f < c(4, 0) ? 3 : 4;
  const hsAt = [c(0, 0.1), 0, c(2, 0.1), c(3, 0.1), c(4, 0.1)][idx === -1 ? 1 : idx === 1 ? 0 : idx];
  const mp = ease(f, c(0, 0.1), 12) * (1 - ease(f, c(2, 0), 10));
  const fi = ease(f, c(1, 0.5), 12) * (1 - ease(f, c(2, 0), 10));
  const cornerA = ease(f, c(2, 0.4), 12) * (1 - ease(f, c(3, 0), 8));
  const cornerB = ease(f, c(3, 0.4), 12) * (1 - ease(f, c(4, 0), 8));
  const cornerC = ease(f, c(4, 0.4), 12);
  const eqs = ease(f, c(1, 0.25), 12);
  return (
    <>
      <Card y={95} start={c(0, 0.3)} out={c(1, 0)} border={C.red} size={42}>
        <b style={{ color: C.red }}>Choice B</b>: {T('15/2', 46)}
        <div style={{ marginTop: 6 }}>{T('\\tfrac14\\cdot30=\\dfrac{15}{2}', 46)}</div>
        <div style={{ fontSize: 36, color: C.muted, marginTop: 16 }}>what the midpoint triangle gives</div>
      </Card>
      <Card y={95} start={c(1, 0.1)} out={c(2, 0)} border={C.red} size={42}>
        <div style={{ opacity: eqs }}>{T('5\\neq12,\\ \\ 5\\neq13,\\ \\ 12\\neq13', 48)}</div>
        <div style={{ fontSize: 38, color: C.muted, marginTop: 6 }}>three different sides: D, E, F are not midpoints</div>
      </Card>
      <Card y={95} start={c(2, 0.2)} out={c(3, 0)} border={C.red} size={42}>
        <b style={{ color: C.red }}>Choice C</b>: {T('172/17', 46)}
        <div style={{ marginTop: 6 }}>{T(`\\dfrac{104}{17}+${cl(CA, '\\dfrac{68}{17}')}=\\dfrac{172}{17}`, 46)}</div>
        <div style={{ fontSize: 36, color: C.muted, marginTop: 16 }}>that is the shape AFDE</div>
      </Card>
      <Card y={95} start={c(3, 0.2)} out={c(4, 0)} border={C.red} size={42}>
        <b style={{ color: C.red }}>Choice D</b>: {T('182/17', 46)}
        <div style={{ marginTop: 6 }}>{T(`\\dfrac{104}{17}+${cl(CB, '\\dfrac{78}{17}')}=\\dfrac{182}{17}`, 46)}</div>
      </Card>
      <Card y={95} start={c(4, 0.2)} border={C.red} size={42}>
        <b style={{ color: C.red }}>Choice E</b>: {T('364/17', 46)}
        <div style={{ marginTop: 6 }}>{T(`\\dfrac{104}{17}+${cl(PINK_D, '\\dfrac{260}{17}')}=\\dfrac{364}{17}`, 46)}</div>
      </Card>
      <ChoiceRow y={440} start={0} hi={idx === -1 ? undefined : idx} hc={C.red} hs={hsAt} />
      <Stage>
        <Fig pts={O3} def={1} sideO={0}>
          <Tri pts={[mBC, mAC, mAB]} fill={C.red} o={0.3 * mp} stroke={C.red} sw={7} so={mp} />
          {[mBC, mAC, mAB].map((m, i) => <Dot key={i} p={m} color={C.muted} r={13} o={fi} hollow />)}
          <Tri pts={[pA, pF, pE]} fill={CA} o={0.5 * cornerA} stroke={CA} sw={5} so={cornerA} />
          <Tri pts={[pB, pD, pF]} fill={CB} o={0.5 * cornerB} stroke={CB} sw={5} so={cornerB} />
          <Tri pts={[pC, pD, pE]} fill={CC} o={0.55 * cornerC} stroke={PINK_D} sw={5} so={cornerC} />
        </Fig>
        <FInset bx={600} by={120} k={280} o={fi} />
      </Stage>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card y={110} start={0} size={44}>
        {T('AB=3,\\ AC=4,\\ BC=5.', 46)} The bisectors of {T('\\angle A', 44)}, {T('\\angle B', 44)}, {T('\\angle C', 44)} meet the opposite sides at {T('D', 44)}, {T('E', 44)}, {T('F', 44)}. What is the area of triangle {T('DEF', 44)}?
      </Card>
      <Stage>
        <Fig g={G3} v={VV} s={190} tri={ease(f, 4, 24)} bis={O3} pts={O3} def={1} sideO={1} sideT={['3', '4', '5']} />
      </Stage>
    </>
  );
};

const VarPause: SceneComponent = ({ scene }) => (
  <>
    <Card y={110} start={0} size={44}>
      {T('AB=3,\\ AC=4,\\ BC=5.', 46)} What is the area of triangle {T('DEF', 44)}?
    </Card>
    <Stage>
      <Fig g={G3} v={VV} s={190} bis={O3} pts={O3} def={1} sideO={1} sideT={['3', '4', '5']} />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1440} y={560} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G3;
  const [pA, pB, pC, pD, pE, pF] = [g.A, g.B, g.C, g.D, g.E, g.F].map(VV);
  const fAB: Pt = VV([0, g.D[1]]);
  const fAC: Pt = VV([g.D[0], 0]);
  const hh = ease(f, c(2, 0.15), 16);
  const cornerA = ease(f, c(1, 0.4), 12);
  const shape = ease(f, c(4, 0.1), 14);
  return (
    <>
      <Eq y={100} start={c(0, 0.2)} out={c(2, 0)} size={48} tex={`\\dfrac12\\cdot3\\cdot4=6`} />
      <Eq y={245} start={c(0, 0.55)} out={c(2, 0)} size={48} tex={`\\text{AF}=\\dfrac{4}{4+5}\\cdot3=\\dfrac49\\cdot3=\\dfrac43`} />
      <Eq y={390} start={c(1, 0.1)} out={c(2, 0)} size={48} tex={`\\text{AE}=\\dfrac{3}{3+5}\\cdot4=\\dfrac38\\cdot4=\\dfrac32`} />
      <Eq y={535} start={c(1, 0.6)} out={c(2, 0)} size={48} color={CA} tex={`\\dfrac12\\cdot\\dfrac43\\cdot\\dfrac32=1`} />
      <Chip y={400} start={c(2, 0.05)} color={CA}>corner A = 1</Chip>
      <Eq y={100} start={c(2, 0.2)} out={c(3, 0)} size={48} tex={`\\dfrac12\\cdot3h+\\dfrac12\\cdot4h=6`} />
      <Eq y={245} start={c(2, 0.6)} out={c(3, 0)} size={48} tex={`7h=12,\\ \\ h=\\dfrac{12}{7}`} />
      <Eq y={100} start={c(3, 0.15)} size={48} tex={`\\text{AF}+\\text{AE}=\\dfrac43+\\dfrac32=\\dfrac{17}{6}`} />
      <Eq y={245} start={c(3, 0.55)} size={48} tex={`\\text{AFDE}=\\dfrac12\\cdot\\dfrac{17}{6}\\cdot\\dfrac{12}{7}=\\dfrac{17}{7}`} />
      <Eq y={500} start={c(4, 0.4)} size={52} color={C.green} tex={`\\text{DEF}=\\dfrac{17}{7}-1=\\dfrac{10}{7}`} />
      <Answer x={1700} y={720} value="✓" start={c(4, 0.97)} chime={CHIME} />
      <Stage>
        <Fig g={g} v={VV} s={190} bis={[1, 0, 0]} pts={O3} def={shape > 0 ? 0.4 : 1} sideO={1} sideT={['3', '4', '5']}>
          <RightMark at={pA} a={pB} b={pC} o={ease(f, c(0, 0.1), 10)} color={C.violet} s={30} />
          <Tri pts={[pA, pF, pE]} fill={CA} o={0.45 * cornerA * (1 - shape * 0.5)} stroke={CA} sw={5} so={cornerA} />
          <Tri pts={[pA, pF, pD, pE]} fill="none" o={0} stroke={C.violet} sw={9} so={shape} />
          <Seg a={pD} b={lerp(pD, fAB, hh)} color={C.red} w={6} dash="12 8" o={hh > 0 ? 1 : 0} />
          <Seg a={pD} b={lerp(pD, fAC, hh)} color={C.red} w={6} dash="12 8" o={hh > 0 ? 1 : 0} />
          <Lbl p={off(mid(pD, fAB), 0, -34)} text="h" color={C.red} size={46} o={hh} />
          <Lbl p={off(mid(pD, fAC), 30, 0)} text="h" color={C.red} size={46} o={hh} />
        </Fig>
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const [pA, pB, pC, pD, pE, pF] = [G5.A, G5.B, G5.C, G5.D, G5.E, G5.F].map(VP);
  const bis = ease(f, c(0, 0.15), 16);
  const second = ease(f, c(1, 0.05), 10);
  const slide = ease(f, c(1, 0.3), 30) * 70;
  const sl = ease(f, c(1, 0.2), 10) * (1 - 0.8 * ease(f, c(1, 0.7), 25));
  return (
    <>
      <Eq y={160} start={c(0, 0.3)} size={56} tex={`\\text{BD}:\\text{DC}=\\text{AB}:\\text{AC}`} />
      <Eq y={330} start={c(1, 0.4)} size={56} color={C.primary} tex={`\\text{DEF}=\\text{whole}-\\text{corners}`} />
      <Stage>
        <Fig bis={[bis, second * 0, second * 0]} bisO={1} pts={[1, second, second]} def={second} sideO={1}>
          <Tri pts={[pA, pF, pE]} fill={CA} o={0.5 * sl} stroke={CA} sw={5} so={sl} dx={-slide} dy={slide} />
          <Tri pts={[pB, pD, pF]} fill={CB} o={0.5 * sl} stroke={CB} sw={5} so={sl} dx={-slide} dy={-slide} />
          <Tri pts={[pC, pD, pE]} fill={CC} o={0.55 * sl} stroke={PINK_D} sw={5} so={sl} dx={slide} dy={slide * 0.4} />
        </Fig>
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Keep solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-plan': Plan,
  'sol1-rule': Rule,
  'sol1-split': Split,
  'sol1-cornerA': CornerA,
  'sol1-cornerB': CornerB,
  'sol1-cornerC': CornerC,
  'sol1-answer': AnswerScene,
  'sol2-shape': Shape,
  'sol2-h': HScene,
  'sol2-finish': Finish,
  traps: Traps,
  variant: Variant,
  try2: VarPause,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook + the figure with side labels, bisectors and shaded DEF with a "?". No answer, no point labels.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Just a', <span style={{ color: C.red }}>Quarter?</span>]}>
    <svg viewBox="20 340 1000 470" style={{ width: '100%', height: '100%' }}>
      <Fig v={mkV(90, 780, 76)} s={76} bis={O3} bisO={0.55} pts={Z3} def={1} abc={0} sideO={1}>
        <Lbl p={mkV(90, 780, 76)([2.5, 1.75])} text="?" color="#0a8f60" size={100} />
      </Fig>
    </svg>
  </ThumbFrame>
);

export type { Scene };
