import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Stage, XMark } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';

export const SLUG = '2026-11-18-square-two-equilateral';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const S3 = Math.sqrt(3);
type Pt = [number, number];
type M = (p: Pt) => Pt;
const mk = (ox: number, oy: number, u: number): M => ([x, y]) => [ox + u * x, oy - u * y];
const GM = mk(300, 790, 88); // main figure: maths coords (y up) -> pixels
const P: Record<string, Pt> = {
  A: [0, 0], B: [6, 0], C: [6, 6], D: [0, 6],
  E: [3, 3 * S3], F: [6 - 3 * S3, 3], H: [1.5, 1.5 * S3],
  M: [3, 0], N: [6, 3], K: [3, 3], G: [6 - 3 * S3, 3 * S3],
};
const DARK = '#333333';
const VIO = C.violet;
const GRN = C.primary;
const ERR = C.red;
const AMB = C.amber;
const BLU = C.blue;
const PX = 930; // right panel left edge

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const fade = (f: number, a: number, b?: number) => ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b, 10));
const pulse = (f: number, t: number, d = 30) => {
  const x = (f - t) / d;
  return x < 0 || x > 1 ? 0 : Math.sin(Math.PI * x);
};

/** SVG group that fades in at `a` and out at `b`. */
const G: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -20, b, children }) => {
  const f = useCurrentFrame();
  const o = fade(f, a, b);
  if (o < 0.003) return null;
  return <g opacity={o}>{children}</g>;
};
/** HTML layer that fades in at `a` and out at `b`. */
const Hd: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -20, b, children }) => {
  const f = useCurrentFrame();
  const o = fade(f, a, b);
  if (o < 0.003) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

// ---------- SVG pieces ----------
const Pg: React.FC<{ m: M; pts: Pt[]; color: string; fill?: string; fo?: number; w?: number; p?: number; dash?: string; o?: number }> = ({ m, pts, color, fill, fo = 0.2, w = 6, p = 1, dash, o = 1 }) => {
  if (p <= 0 || o <= 0) return null;
  const d = 'M' + pts.map((q) => m(q).join(' ')).join('L') + 'Z';
  return (
    <g opacity={o}>
      {fill && <path d={d} fill={fill} fillOpacity={fo * Math.min(1, p * 1.5)} />}
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" pathLength={1} strokeDasharray={dash ?? `${p} 2`} />
    </g>
  );
};
const Sg: React.FC<{ m: M; a: Pt; b: Pt; color?: string; w?: number; dash?: string; p?: number; o?: number }> = ({ m, a, b, color = DARK, w = 5, dash, p = 1, o = 1 }) => {
  if (p <= 0 || o <= 0) return null;
  const A = m(a);
  const B = m(b);
  return <line x1={A[0]} y1={A[1]} x2={A[0] + (B[0] - A[0]) * p} y2={A[1] + (B[1] - A[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />;
};
const Dt: React.FC<{ m: M; p: Pt; color?: string; r?: number; o?: number }> = ({ m, p, color = DARK, r = 12, o = 1 }) => {
  const q = m(p);
  return <circle cx={q[0]} cy={q[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />;
};
/** Right-angle mark at vertex v, between the directions to q and r. */
const RA: React.FC<{ m: M; v: Pt; q: Pt; r: Pt; s?: number; color?: string }> = ({ m, v, q, r, s = 24, color = DARK }) => {
  const V = m(v);
  const dir = (t: Pt) => {
    const T = m(t);
    const dx = T[0] - V[0];
    const dy = T[1] - V[1];
    const l = Math.hypot(dx, dy);
    return [dx / l, dy / l];
  };
  const [a, b] = dir(q);
  const [c, d] = dir(r);
  const pts = [[V[0] + a * s, V[1] + b * s], [V[0] + (a + c) * s, V[1] + (b + d) * s], [V[0] + c * s, V[1] + d * s]];
  return <polyline points={pts.map((t) => t.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={5} />;
};
/** Arc of radius r around pixel point c from math-angle t1 to t2 (degrees, y up). */
const Arc: React.FC<{ c: Pt; t1: number; t2: number; r: number; color: string; w?: number; p?: number }> = ({ c, t1, t2, r, color, w = 7, p = 1 }) => {
  if (p <= 0) return null;
  const pt = (t: number): Pt => [c[0] + r * Math.cos((t * Math.PI) / 180), c[1] - r * Math.sin((t * Math.PI) / 180)];
  const s = pt(t1);
  const e = pt(t1 + (t2 - t1) * p);
  return <path d={`M ${s[0]} ${s[1]} A ${r} ${r} 0 0 ${t2 > t1 ? 0 : 1} ${e[0]} ${e[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />;
};
const Tick: React.FC<{ m: M; p: Pt; ang: number; color?: string }> = ({ m, p, ang, color = DARK }) => {
  const q = m(p);
  const r = (ang * Math.PI) / 180;
  return <line x1={q[0] - 14 * Math.cos(r)} y1={q[1] + 14 * Math.sin(r)} x2={q[0] + 14 * Math.cos(r)} y2={q[1] - 14 * Math.sin(r)} stroke={color} strokeWidth={6} strokeLinecap="round" />;
};

// ---------- HTML labels ----------
/** Label centred (or left/right anchored) at pixel (x, y). */
const Lb: React.FC<{ x: number; y: number; a?: number; b?: number; size?: number; color?: string; anchor?: 'c' | 'l' | 'r'; bg?: boolean; tex?: string; children?: React.ReactNode; scale?: number }> = ({ x, y, a = -20, b, size = 48, color = C.ink, anchor = 'c', bg, tex, children, scale = 1 }) => {
  const f = useCurrentFrame();
  const o = fade(f, a, b);
  if (o < 0.003) return null;
  const tx = anchor === 'c' ? '-50%' : anchor === 'r' ? '-100%' : '0';
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${tx}, -50%) scale(${scale})`, opacity: o, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, lineHeight: 1.1, ...(bg ? { background: 'rgba(255,255,255,0.88)', borderRadius: 14, padding: '2px 12px' } : {}) }}>
      {tex ? <Tex tex={tex} size={size} color={color} /> : children}
    </div>
  );
};
const VL: React.FC<{ m: M; names?: string; a?: number }> = ({ m, names = 'ABCD', a = -20 }) => {
  const off: Record<string, Pt> = { A: [-34, 30], B: [34, 30], C: [34, -30], D: [-34, -30], E: [0, -40], F: [-38, 0] };
  return (
    <>
      {names.split('').map((n) => {
        const q = m(P[n]);
        return <Lb key={n} x={q[0] + off[n][0]} y={q[1] + off[n][1]} a={a} size={52} color={n === 'E' || n === 'F' ? VIO : C.ink}>{n}</Lb>;
      })}
    </>
  );
};
/** A row of maths on the right panel. */
const Rw: React.FC<{ x?: number; y: number; a: number; b?: number; tex: string; size?: number; color?: string }> = ({ x = PX, y, a, b, tex, size = 52, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Tg: React.FC<{ x: number; y: number; a: number; b?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, a, b, color = VIO, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};
const Cd: React.FC<{ x: number; y: number; w: number; a: number; b?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, a, b, color, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 14) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, a), opacity: o, ...style }}>
      {children}
    </div>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Badge: React.FC<{ x: number; y: number; start: number; b?: number; tex: string; size?: number }> = ({ x, y, start, b, tex, size = 80 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (f < start) return null;
  const o = b === undefined ? 1 : 1 - ease(f, b, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.green, color: '#fff', borderRadius: 40, padding: '14px 40px', transform: `scale(${s})`, transformOrigin: '0 50%', opacity: o, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color="#fff" />
    </div>
  );
};

// ---------- the figure ----------
const T1: Pt[] = [P.A, P.B, P.E];
const T2: Pt[] = [P.B, P.C, P.F];
const SQ: Pt[] = [P.A, P.B, P.C, P.D];
const Base: React.FC<{ m?: M; p1?: number; p2?: number; ef?: number; fo?: number; efw?: number; efColor?: string; sq?: number }> = ({ m = GM, p1 = 1, p2 = 1, ef = 1, fo = 0.2, efw = 7, efColor = DARK, sq = 1 }) => (
  <>
    <Pg m={m} pts={SQ} color={DARK} w={7} p={sq} />
    <Pg m={m} pts={T1} color={VIO} fill={VIO} fo={fo} w={6} p={p1} />
    <Pg m={m} pts={T2} color={GRN} fill={GRN} fo={fo} w={6} p={p2} />
    {ef > 0 && <Sg m={m} a={P.E} b={P.F} color={efColor} w={efw} dash="16 12" o={ef} />}
  </>
);
const Side6: React.FC<{ a?: number; pulseAt?: number; m?: M }> = ({ a = -20, pulseAt = -999, m = GM }) => {
  const f = useCurrentFrame();
  const q = m([0, 3]);
  return <Lb x={q[0] - 38} y={q[1]} a={a} scale={1 + 0.35 * pulse(f, pulseAt)} color={pulse(f, pulseAt) > 0.1 ? GRN : C.ink}>6</Lb>;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = pulse(f, at(scene, 0, 0.72), 36) + pulse(f, at(scene, 0, 0.9), 36);
  const k = GM(P.K);
  return (
    <Bg>
      <Stage>
        <Base efw={7 + 5 * p} efColor={p > 0.2 ? ERR : DARK} ef={ease(f, at(scene, 0, 0.3), 10)} p1={ease(f, at(scene, 0, 0.05), 16)} p2={ease(f, at(scene, 0, 0.15), 16)} />
        <Sg m={GM} a={P.F} b={P.K} color={AMB} w={12} p={ease(f, at(scene, 0, 0.42), 14)} />
        <Sg m={GM} a={P.K} b={P.E} color={BLU} w={12} p={ease(f, at(scene, 0, 0.48), 14)} />
      </Stage>
      <VL m={GM} names="ABCDEF" />
      <Side6 />
      <Lb x={k[0]} y={k[1] + 50} a={at(scene, 0, 0.45)} size={40} color={AMB}>gap</Lb>
      <Lb x={k[0] + 70} y={k[1] - 60} a={at(scene, 0, 0.5)} size={40} color={BLU}>gap</Lb>
      <Cd x={PX} y={290} w={900} a={at(scene, 0, 0.35)} style={{ fontSize: 62, fontWeight: 800, lineHeight: 1.25 }}>
        <span style={{ color: AMB }}>gap</span> + <span style={{ color: BLU }}>gap</span> = <span style={{ color: ERR }}>dashed line</span>?
      </Cd>
      <Tg x={PX} y={560} a={at(scene, 0, 0.75)} color={ERR} size={52}>The diagonal says no!</Tg>
    </Bg>
  );
};

// ---------- question ----------
const CH = ['3\\sqrt6-3\\sqrt2', '3\\sqrt2', '6\\sqrt3-6', '3\\sqrt3', '3\\sqrt6'];
const Choices: React.FC<{ x: number; y: number; w: number; hl: Record<number, number>; a?: number; size?: number }> = ({ x, y, w, hl, a = -20, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 18, opacity: fade(f, a) }}>
      {CH.map((t, i) => {
        const h = hl[i] === undefined ? 0 : ease(f, hl[i], 8);
        return (
          <div key={i} style={{ background: C.card, borderRadius: 20, padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', border: `5px solid ${h > 0.5 ? GRN : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.04 * h})` }}>
            <span style={{ color: C.muted, fontSize: 34, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={size} />
          </div>
        );
      })}
    </div>
  );
};
const QCard: React.FC<{ y: number; w: number; size: number; a?: number }> = ({ y, w, size, a = -20 }) => (
  <Cd x={PX} y={y} w={w} a={a} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>
    Square ABCD has side length 6. Equilateral triangles ABE and BCF are drawn inside the square. What is EF?
  </Cd>
);
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p1 = ease(f, at(scene, 1, 0.12), 28);
  const p2 = ease(f, at(scene, 1, 0.42), 28);
  const q = pulse(f, at(scene, 1, 0.8), 30);
  const m = GM([1.9, 4.1]);
  return (
    <Bg>
      <Stage>
        <Base p1={p1} p2={p2} ef={ease(f, at(scene, 1, 0.78), 10)} efw={7 + 4 * q} />
      </Stage>
      <VL m={GM} names="ABCD" />
      <VL m={GM} names="EF" a={at(scene, 1, 0.85)} />
      <Side6 pulseAt={at(scene, 0, 0.7)} />
      <Lb x={m[0] - 62} y={m[1] - 8} a={at(scene, 1, 0.85)} color={ERR} size={80}>?</Lb>
      <Tg x={PX} y={130} a={0} size={44}>AMC 8-style</Tg>
      <QCard y={205} w={920} size={44} />
      <Choices x={PX} y={470} w={930} hl={{ 0: at(scene, 2, 0.1), 1: at(scene, 2, 0.5), 2: at(scene, 3, 0.1), 3: at(scene, 3, 0.4), 4: at(scene, 3, 0.7) }} />
    </Bg>
  );
};

// ---------- asked ----------
const SIDES: { a: Pt; b: Pt; off: Pt; color: string; t: number }[] = [
  { a: P.A, b: P.E, off: [-40, -10], color: VIO, t: 0.12 },
  { a: P.B, b: P.E, off: [32, -22], color: VIO, t: 0.2 },
  { a: P.A, b: P.B, off: [0, 40], color: VIO, t: 0.28 },
  { a: P.B, b: P.F, off: [8, 40], color: GRN, t: 0.52 },
  { a: P.C, b: P.F, off: [0, -40], color: GRN, t: 0.6 },
  { a: P.B, b: P.C, off: [40, 0], color: GRN, t: 0.68 },
];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = at(scene, 1, 0);
  const pe = pulse(f, at(scene, 1, 0.35), 40);
  return (
    <Bg>
      <Stage>
        <Base ef={ease(f, g, 10)} efw={7 + 6 * pe} efColor={ease(f, g, 10) > 0 ? ERR : DARK} />
        {SIDES.map((s, i) => (
          <G key={i} a={at(scene, 0, s.t)}>
            <Tick m={GM} p={[(s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2]} ang={(Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0]) * 180) / Math.PI + 90} color={s.color} />
          </G>
        ))}
        <G a={g + 4}>
          <Dt m={GM} p={P.E} color={ERR} r={14 + 8 * pe} />
          <Dt m={GM} p={P.F} color={ERR} r={14 + 8 * pe} />
        </G>
      </Stage>
      <VL m={GM} names="ABCDEF" />
      {SIDES.map((s, i) => {
        const q = GM([(s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2]);
        return <Lb key={i} x={q[0] + s.off[0]} y={q[1] + s.off[1]} a={at(scene, 0, s.t)} color={s.color} bg>6</Lb>;
      })}
      <Tg x={PX} y={250} a={at(scene, 0, 0.15)} size={52}>3 equal sides</Tg>
      <Cd x={PX} y={500} w={620} a={g} color={ERR} style={{ padding: '10px 30px' }}>
        <Tex tex={'\\mathrm{EF} = {\\color{#ef4343}?}'} size={96} />
      </Cd>
    </Bg>
  );
};

// ---------- try1 ----------
const PauseWrap: React.FC<{ scene: Scene; x: number; y: number; k: number }> = ({ scene, x, y, k }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: `${x}px ${y}px`, transform: `scale(${k})` }}>
    <Countdown scene={scene} seconds={5} x={x} y={y} tick={TICK} />
  </div>
);
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Stage>
      <Base />
    </Stage>
    <VL m={GM} names="ABCDEF" />
    <Side6 />
    <QCard y={125} w={920} size={40} />
    <PauseWrap scene={scene} x={1390} y={590} k={0.85} />
  </Bg>
);

// ---------- sol1: the grid ----------
const Grid: React.FC<{ a: number }> = ({ a }) => (
  <G a={a}>
    {[1, 2, 3, 4, 5].map((i) => {
      const h1 = GM([0, i]);
      const h2 = GM([6, i]);
      const v1 = GM([i, 0]);
      const v2 = GM([i, 6]);
      return (
        <g key={i} stroke={C.line} strokeWidth={3}>
          <line x1={h1[0]} y1={h1[1]} x2={h2[0]} y2={h2[1]} />
          <line x1={v1[0]} y1={v1[1]} x2={v2[0]} y2={v2[1]} />
        </g>
      );
    })}
  </G>
);
const Ticks: React.FC<{ a: number }> = ({ a }) => (
  <>
    {[1, 2, 3, 4, 5].map((i) => {
      const x = GM([i, 0]);
      const y = GM([0, i]);
      return (
        <div key={i}>
          <Lb x={x[0]} y={x[1] + 38} a={a} size={38} color={C.muted}>{i}</Lb>
          <Lb x={y[0] - 30} y={y[1]} a={a} size={38} color={C.muted}>{i}</Lb>
        </div>
      );
    })}
  </>
);
const CO = (n: string, tex: string): { n: string; tex: string } => ({ n, tex });
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const A = GM(P.A);
  const B = GM(P.B);
  const D = GM(P.D);
  const E = GM(P.E);
  const F = GM(P.F);
  const mm = GM(P.M);
  void CO;
  return (
    <Bg>
      <Stage>
        <Grid a={a(0)} />
        <Pg m={GM} pts={SQ} color={DARK} w={7} />
        <Pg m={GM} pts={T1} color={VIO} fill={VIO} fo={0.1} w={5} />
        <Pg m={GM} pts={T2} color={GRN} fill={GRN} fo={0.1} w={5} />
        <G a={a(2)}>
          <Pg m={GM} pts={[P.A, P.M, P.E]} color={AMB} fill={AMB} fo={0.35} w={6} />
          <RA m={GM} v={P.M} q={P.A} r={P.E} />
        </G>
        <G a={a(1, 0.1)}>
          <Sg m={GM} a={P.E} b={P.M} color={DARK} w={5} dash="4 12" />
          <Tick m={GM} p={[1.5, 0]} ang={90} color={AMB} />
          <Tick m={GM} p={[4.5, 0]} ang={90} color={AMB} />
        </G>
        <G a={a(4, 0.5)}>
          <Dt m={GM} p={P.E} color={VIO} />
        </G>
        <G a={a(5, 0.1)}>
          <Sg m={GM} a={P.F} b={P.N} color={DARK} w={5} dash="4 12" />
          <Tick m={GM} p={[6, 1.5]} ang={0} color={AMB} />
          <Tick m={GM} p={[6, 4.5]} ang={0} color={AMB} />
        </G>
        <G a={a(6, 0.5)}>
          <Dt m={GM} p={P.F} color={VIO} />
        </G>
      </Stage>
      <Ticks a={a(0, 0.3)} />
      <Lb x={A[0] - 20} y={A[1]} anchor="r" a={a(0, 0.2)} tex={'\\mathrm{A}\\ (0,\\,0)'} />
      <Lb x={B[0] + 22} y={B[1] + 4} anchor="l" a={a(0, 0.4)} tex={'\\mathrm{B}\\ (6,\\,0)'} />
      <Lb x={D[0] - 20} y={D[1]} anchor="r" a={a(0, 0.6)} tex={'\\mathrm{D}\\ (0,\\,6)'} />
      <Lb x={GM(P.C)[0] + 22} y={GM(P.C)[1] - 30} anchor="l" a={a(0, 0.8)} color={C.muted}>C</Lb>
      {/* L1 */}
      <Lb x={GM([1.5, 0])[0]} y={GM([1.5, 0])[1] - 44} a={a(1, 0.5)} color={AMB}>3</Lb>
      {/* L2 */}
      <Lb x={GM([1.5, 2.6])[0] - 42} y={GM([1.5, 2.6])[1] - 10} a={a(2, 0.25)} b={a(4, 0)} bg>6</Lb>
      <Lb x={mm[0] + 36} y={(mm[1] + E[1]) / 2} a={a(2, 0.55)} b={a(4, 0.45)} color={ERR} bg>?</Lb>
      <Lb x={mm[0] + 14} y={(mm[1] + E[1]) / 2} anchor="l" a={a(4, 0.5)} tex={'3\\sqrt3'} color={AMB} bg />
      <Lb x={E[0] + 30} y={E[1] - 16} anchor="l" a={a(4, 0.8)} tex={'\\mathrm{E}\\ (3,\\,3\\sqrt3)'} bg />
      {/* L5-L6 */}
      <Lb x={GM([6, 1.5])[0] + 40} y={GM([6, 1.5])[1]} a={a(5, 0.45)} color={AMB}>3</Lb>
      <Tg x={PX} y={500} a={a(5, 0.6)} color={AMB} size={48}>3 high</Tg>
      <Lb x={GM([5, 3])[0] - 10} y={GM([5, 3])[1] - 40} a={a(6, 0.1)} color={AMB} tex={'3\\sqrt3'} bg />
      <Lb x={F[0] + 120} y={F[1] + 110} a={a(6, 0.6)} tex={'\\mathrm{F}\\ (6-3\\sqrt3,\\,3)'} bg anchor="c" />
      {/* panel */}
      <Rw y={170} a={a(3, 0.15)} tex={'6^2 - 3^2 = 36 - 9 = 27'} size={60} />
      <Rw y={270} a={a(4, 0.1)} tex={'\\text{height} = \\sqrt{27}'} size={60} />
      <Rw y={370} a={a(4, 0.3)} tex={'\\sqrt{27} = \\sqrt9\\times\\sqrt3 = 3\\sqrt3'} size={60} />
      <Rw y={600} a={a(6, 0.35)} tex={"\\mathrm{F}\\text{'s } x = 6 - 3\\sqrt3"} size={60} />
      <div style={{ display: 'none' }}>{f}</div>
    </Bg>
  );
};

// ---------- sol1b: the gaps ----------
const LSQ: Pt[] = [P.F, P.K, P.E, P.G];
const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const E = GM(P.E);
  const sq = ease(f, a(2), 14);
  const ef = pulse(f, a(2, 0.55), 40);
  const end5 = a(5, 0.97);
  const end6 = a(6, 0);
  const SC = 150; // px per unit for the size-check bars
  const bx = PX;
  const bar = (len: number, y: number, color: string, ao: number) => (
    <G a={ao}>
      <line x1={bx} y1={y} x2={bx + len * SC} y2={y} stroke={color} strokeWidth={22} strokeLinecap="butt" />
    </G>
  );
  return (
    <Bg>
      <Stage>
        <Grid a={-20} />
        <Pg m={GM} pts={SQ} color={DARK} w={7} />
        <Pg m={GM} pts={T1} color={VIO} fill={VIO} fo={0.1} w={5} />
        <Pg m={GM} pts={T2} color={GRN} fill={GRN} fo={0.1} w={5} />
        <Sg m={GM} a={P.E} b={P.M} color={DARK} w={5} dash="4 12" />
        <Sg m={GM} a={P.F} b={P.N} color={DARK} w={5} dash="4 12" />
        <Pg m={GM} pts={LSQ} color={AMB} fill={AMB} fo={0.3} w={5} o={sq} />
        <Sg m={GM} a={P.F} b={P.K} color={AMB} w={12} p={ease(f, a(0, 0.5), 14)} />
        <Sg m={GM} a={P.K} b={P.E} color={BLU} w={12} p={ease(f, a(1, 0.5), 14)} />
        <Sg m={GM} a={P.E} b={P.F} color={ERR} w={8 + 5 * ef} dash="16 12" o={ease(f, a(2, 0.4), 10)} />
        <Dt m={GM} p={P.E} color={VIO} />
        <Dt m={GM} p={P.F} color={VIO} />
        {bar(4.39, 560, VIO, a(6, 0.35))}
        {bar(3.106, 630, DARK, a(6, 0.5))}
        <G a={a(6, 0.62)}>
          <line x1={bx + 3.106 * SC} y1={535} x2={bx + 3.106 * SC} y2={655} stroke={C.muted} strokeWidth={3} strokeDasharray="6 8" />
          <rect x={bx + 3.106 * SC} y={549} width={1.284 * SC} height={22} fill={ERR} />
        </G>
        <Confetti x={PX + 220} y={560} start={a(5, 0.2)} seed={7} />
      </Stage>
      <Ticks a={-20} />
      <Lb x={GM(P.A)[0] - 20} y={GM(P.A)[1]} anchor="r" tex={'\\mathrm{A}\\ (0,\\,0)'} />
      <Lb x={GM(P.B)[0] + 22} y={GM(P.B)[1] + 4} anchor="l" tex={'\\mathrm{B}\\ (6,\\,0)'} />
      <Lb x={GM(P.D)[0] - 20} y={GM(P.D)[1]} anchor="r" tex={'\\mathrm{D}\\ (0,\\,6)'} />
      <Lb x={GM([1.9, 3])[0]} y={GM([1.9, 3])[1] - 36} a={a(0, 0.55)} tex={'3\\sqrt3-3'} color={AMB} bg />
      <Lb x={GM([3, 4.1])[0] + 14} y={GM([3, 4.1])[1]} anchor="l" a={a(1, 0.55)} tex={'3\\sqrt3-3'} color={BLU} bg />
      {/* panel */}
      <Rw y={170} a={a(0, 0.3)} b={a(3, 0)} tex={'\\text{across: } 3 - (6 - 3\\sqrt3) = 3\\sqrt3 - 3'} />
      <Rw y={260} a={a(1, 0.3)} b={a(3, 0)} tex={'\\text{up: } 3\\sqrt3 - 3'} />
      <Hd a={a(3, 0.08)} b={a(5, 0)}>
        <Stage>
          <rect x={950} y={200} width={190} height={190} fill={C.card} stroke={DARK} strokeWidth={6} />
          <line x1={950} y1={390} x2={1140} y2={200} stroke={ERR} strokeWidth={8} strokeDasharray="14 10" />
        </Stage>
        <Lb x={1045} y={425} size={48}>s</Lb>
        <Lb x={925} y={295} size={48}>s</Lb>
        <Lb x={1112} y={338} size={48} color={ERR}>d</Lb>
      </Hd>
      <Rw x={1200} y={200} a={a(3, 0.45)} b={a(5, 0)} tex={'d^2 = s^2 + s^2'} />
      <Rw x={1200} y={300} a={a(3, 0.8)} b={a(5, 0)} tex={'d = \\sqrt2 \\times s'} />
      <Rw y={470} a={a(4, 0.05)} b={a(5, 0)} tex={'\\mathrm{EF} = \\sqrt2 \\times (3\\sqrt3 - 3)'} />
      <Rw y={555} a={a(4, 0.3)} b={a(5, 0)} tex={'\\sqrt2 \\times 3\\sqrt3 = 3\\sqrt6'} />
      <Rw y={640} a={a(4, 0.65)} b={a(5, 0)} tex={'\\sqrt2 \\times 3 = 3\\sqrt2'} />
      <Rw y={190} a={a(5, 0.1)} b={end6} tex={'\\mathrm{EF} = 3\\sqrt6 - 3\\sqrt2'} size={80} />
      <Badge x={PX} y={360} start={a(5, 0.45)} b={end6} tex={'A \\cdot 3\\sqrt6 - 3\\sqrt2'} />
      <Rw y={170} a={a(6, 0.05)} tex={'3\\sqrt6 \\approx 7.35'} />
      <Rw y={250} a={a(6, 0.12)} tex={'3\\sqrt2 \\approx 4.24'} />
      <Rw y={330} a={a(6, 0.2)} tex={'\\mathrm{EF} \\approx 3.11'} color={GRN} />
      <Lb x={PX + 4.39 * SC + 22} y={560} anchor="l" a={a(6, 0.4)} color={VIO} size={44}>gap + gap</Lb>
      <Lb x={PX + 3.106 * SC + 22} y={640} anchor="l" a={a(6, 0.55)} color={DARK} size={44}>EF</Lb>
      <Tg x={PX} y={685} a={a(6, 0.7)} color={ERR} size={48}>shorter than gap + gap!</Tg>
      <Chime at={end5} />
    </Bg>
  );
};

// ---------- sol2 ----------
const FAN: Pt = [1760, 790];
const RAYL = 430;
const rayEnd = (t: number): Pt => [FAN[0] + RAYL * Math.cos((t * Math.PI) / 180), FAN[1] - RAYL * Math.sin((t * Math.PI) / 180)];
const polar = (t: number, r: number): Pt => [FAN[0] + r * Math.cos((t * Math.PI) / 180), FAN[1] - r * Math.sin((t * Math.PI) / 180)];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const mdl = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const t = (i: number, tt: number, d = 20) => ease(f, a(i, tt), d);
  const L2 = a(2, 0);
  const H = GM(P.H);
  const B = GM(P.B);
  const E = GM(P.E);
  return (
    <Bg>
      <Stage>
        <Pg m={GM} pts={SQ} color={DARK} w={7} />
        <Pg m={GM} pts={T1} color={VIO} fill={VIO} fo={0.07} w={4} o={0.55} />
        <Pg m={GM} pts={T2} color={GRN} fill={GRN} fo={0.07} w={4} o={0.55} />
        <G a={a(0, 0.1)} b={L2}>
          <Pg m={GM} pts={[P.B, P.E, P.F]} color={AMB} fill={AMB} fo={0.3} w={6} />
        </G>
        <G a={L2}>
          <Pg m={GM} pts={[P.B, P.H, P.E]} color={VIO} fill={VIO} fo={0.3} w={6} />
          <Sg m={GM} a={P.E} b={P.H} color={DARK} w={6} p={t(2, 0.05, 14)} />
          <RA m={GM} v={P.H} q={P.E} r={P.F} />
        </G>
        <G a={a(3, 0.05)} b={a(4, 0)}>
          <Pg m={GM} pts={[P.A, P.H, P.B]} color={C.muted} fill={C.muted} fo={0.25} w={4} dash="10 8" />
        </G>
        <G a={a(4, 0.25)}>
          <Sg m={GM} a={P.B} b={P.H} color={VIO} w={13} />
        </G>
        <G a={a(4, 0.6)}>
          <Sg m={GM} a={P.H} b={P.F} color={AMB} w={13} />
        </G>
        <Sg m={GM} a={P.E} b={P.F} color={DARK} w={5} dash="14 12" o={0.8} />
        <Sg m={GM} a={P.B} b={P.F} color={DARK} w={5} o={0.9} />
        {/* the fan (zoom at B) */}
        <G a={a(1, 0)} b={L2}>
          <Sg m={(p) => p} a={FAN} b={rayEnd(180)} color={DARK} w={8} />
          <Sg m={(p) => p} a={FAN} b={rayEnd(90)} color={DARK} w={8} />
          <G a={a(1, 0.04)}>
            <polyline points={`${FAN[0] - 50},${FAN[1]} ${FAN[0] - 50},${FAN[1] - 50} ${FAN[0]},${FAN[1] - 50}`} fill="none" stroke={DARK} strokeWidth={6} />
          </G>
          <G a={a(1, 0.2)}>
            <Sg m={(p) => p} a={FAN} b={rayEnd(150)} color={GRN} w={8} />
            <Arc c={FAN} t1={90} t2={150} r={120} color={GRN} />
          </G>
          <G a={a(1, 0.38)}>
            <Arc c={FAN} t1={180} t2={150} r={210} color={AMB} />
          </G>
          <G a={a(1, 0.55)}>
            <Sg m={(p) => p} a={FAN} b={rayEnd(120)} color={VIO} w={8} />
            <Arc c={FAN} t1={180} t2={120} r={300} color={VIO} />
          </G>
          <G a={a(1, 0.76)}>
            <Arc c={FAN} t1={150} t2={120} r={380} color={BLU} />
          </G>
        </G>
      </Stage>
      <VL m={GM} names="ABCDEF" />
      <Lb x={mdl(GM(P.B), GM(P.E))[0] + 40} y={mdl(GM(P.B), GM(P.E))[1] - 8} a={a(0, 0.25)} b={L2} color={VIO} bg>6</Lb>
      <Lb x={mdl(GM(P.B), GM(P.F))[0] + 6} y={mdl(GM(P.B), GM(P.F))[1] + 44} a={a(0, 0.5)} color={GRN} bg>6</Lb>
      {/* fan labels */}
      <Hd a={a(1, 0)} b={L2}>
        <Lb x={rayEnd(180)[0] - 26} y={rayEnd(180)[1]} size={50}>A</Lb>
        <Lb x={rayEnd(90)[0]} y={rayEnd(90)[1] - 34} size={50}>C</Lb>
        <Lb x={rayEnd(150)[0] - 24} y={rayEnd(150)[1] - 16} a={a(1, 0.2)} size={50} color={GRN}>F</Lb>
        <Lb x={rayEnd(120)[0] - 8} y={rayEnd(120)[1] - 32} a={a(1, 0.55)} size={50} color={VIO}>E</Lb>
        <Lb x={FAN[0] + 28} y={FAN[1] + 24} size={50}>B</Lb>
        <Lb x={polar(150, 60)[0] - 40} y={polar(150, 60)[1] + 52} a={a(1, 0.04)} size={40} color={C.muted}>90</Lb>
        <Lb x={polar(120, 120)[0]} y={polar(120, 120)[1]} a={a(1, 0.2)} color={GRN} size={44} bg>60</Lb>
        <Lb x={polar(165, 210)[0]} y={polar(165, 210)[1]} a={a(1, 0.38)} color={AMB} size={44} bg>30</Lb>
        <Lb x={polar(172, 300)[0]} y={polar(172, 300)[1]} a={a(1, 0.55)} color={VIO} size={44} bg>60</Lb>
        <Lb x={polar(135, 380)[0]} y={polar(135, 380)[1]} a={a(1, 0.76)} color={BLU} size={44} bg>30</Lb>
      </Hd>
      <Rw y={165} a={a(1, 0.38)} tex={'\\angle \\mathrm{ABF} = 90 - {\\color{#0cc281}60} = {\\color{#f59f0a}30}'} />
      <Rw y={250} a={a(1, 0.76)} tex={'\\angle \\mathrm{FBE} = {\\color{#7b61ff}60} - {\\color{#f59f0a}30} = {\\color{#3c83f6}30}'} />
      {/* L2 */}
      <Lb x={B[0] - 100} y={B[1] - 80} a={a(2, 0.5)} color={VIO} size={44} bg>30</Lb>
      <Lb x={H[0] + 88} y={H[1] - 8} a={a(2, 0.5)} color={VIO} size={44} bg>90</Lb>
      <Lb x={E[0]} y={E[1] + 100} a={a(2, 0.7)} color={VIO} size={44} bg>60</Lb>
      <Lb x={H[0] + 60} y={H[1] - 70} a={a(3, 0.3)} color={VIO} size={44} bg>3</Lb>
      <Lb x={GM([3, 0])[0]} y={GM([3, 0])[1] + 48} a={a(3, 0.1)} b={a(4, 0)} color={C.muted} size={44}>6</Lb>
      <Lb x={H[0] - 34} y={H[1] + 30} a={a(2, 0.3)} size={48}>H</Lb>
      <Lb x={GM([3.75, 1.3])[0] + 40} y={GM([3.75, 1.3])[1] - 50} a={a(4, 0.3)} color={VIO} tex={'3\\sqrt3'} bg />
      <Lb x={GM([0.6, 3.15])[0] - 60} y={GM([0.6, 3.15])[1] - 52} a={a(4, 0.65)} color={AMB} tex={'6-3\\sqrt3'} bg />
      <Rw y={340} a={a(2, 0.55)} tex={'180 - 90 - 30 = 60'} />
      <Rw y={425} a={a(3, 0.35)} tex={'\\mathrm{EH} = 6 \\div 2 = 3'} />
      <Rw y={510} a={a(4, 0.3)} tex={'\\mathrm{BH} = 3\\sqrt3'} />
      <Rw y={595} a={a(4, 0.7)} tex={'\\mathrm{HF} = 6 - 3\\sqrt3'} />
    </Bg>
  );
};

// ---------- sol2b ----------
const Sol2b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const L3 = a(3, 0);
  const L4 = a(4, 0);
  const L5 = a(5, 0);
  const L6 = a(6, 0);
  const H = GM(P.H);
  const ck = ease(f, a(5, 0.55), 12);
  return (
    <Bg>
      <Stage>
        <Pg m={GM} pts={SQ} color={DARK} w={7} />
        <Pg m={GM} pts={T1} color={VIO} fill={VIO} fo={0.07} w={4} o={0.55} />
        <Pg m={GM} pts={T2} color={GRN} fill={GRN} fo={0.07} w={4} o={0.55} />
        <Pg m={GM} pts={[P.E, P.H, P.F]} color={AMB} fill={AMB} fo={0.35} w={6} />
        <Sg m={GM} a={P.B} b={P.F} color={DARK} w={4} o={0.6} />
        <Sg m={GM} a={P.E} b={P.F} color={ERR} w={8} dash="14 12" />
        <RA m={GM} v={P.H} q={P.E} r={P.F} />
      </Stage>
      <VL m={GM} names="ABCDEF" />
      <Lb x={H[0] + 60} y={H[1] - 70} color={AMB} size={48} bg>3</Lb>
      <Lb x={GM([0.6, 3.15])[0] - 60} y={GM([0.6, 3.15])[1] - 52} color={AMB} tex={'6-3\\sqrt3'} bg />
      <Lb x={H[0] - 30} y={H[1] + 34} size={48} color={AMB}>H</Lb>
      <Rw y={165} a={a(0, 0.2)} b={L3} tex={'\\mathrm{EF}^2 = 3^2 + (6 - 3\\sqrt3)^2'} />
      <Rw y={250} a={a(1, 0.1)} b={L3} tex={'= 36 - 36\\sqrt3 + 27'} />
      <Rw y={440} a={a(2, 0.1)} b={L3} tex={'\\mathrm{EF}^2 = 9 + 36 - 36\\sqrt3 + 27'} />
      <Rw y={525} a={a(2, 0.6)} b={L3} tex={'= 72 - 36\\sqrt3'} color={GRN} />
      <Rw y={165} a={L3} tex={'\\mathrm{EF}^2 = 72 - 36\\sqrt3'} color={GRN} />
      <Tg x={PX} y={250} a={L3} b={L4} color={VIO} size={44}>square choice A</Tg>
      <Tg x={PX} y={250} a={L4} b={L5} color={VIO} size={44}>the middle part</Tg>
      <Rw y={340} a={a(3, 0.2)} b={L4} tex={'(3\\sqrt6)^2 = 9 \\times 6 = 54'} />
      <Rw y={425} a={a(3, 0.6)} b={L4} tex={'(3\\sqrt2)^2 = 9 \\times 2 = 18'} />
      <Rw y={340} a={a(4, 0.1)} b={L5} tex={'2 \\times 3\\sqrt6 \\times 3\\sqrt2 = 18\\sqrt{12}'} />
      <Rw y={440} a={a(4, 0.4)} b={L5} tex={'\\sqrt{12} = \\sqrt4 \\times \\sqrt3 = 2\\sqrt3'} />
      <Rw y={525} a={a(4, 0.7)} b={L5} tex={'18\\sqrt{12} = 36\\sqrt3'} />
      <Rw y={340} a={a(5, 0.05)} tex={'(3\\sqrt6 - 3\\sqrt2)^2 = 54 + 18 - 36\\sqrt3'} size={48} b={L6} />
      <Rw y={425} a={a(5, 0.35)} tex={'= 72 - 36\\sqrt3'} color={GRN} b={L6} />
      <div style={{ opacity: ck, position: 'absolute', left: PX, top: 520 }} />
      <Cd x={PX} y={535} w={620} a={a(5, 0.55)} b={L6} color={GRN} style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 900, padding: '12px 30px' }}>
        <svg width={64} height={64} viewBox="0 0 54 54">
          <circle cx={27} cy={27} r={27} fill={GRN} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Same answer! <span style={{ color: GRN }}>A</span>
      </Cd>
      <Cd x={PX} y={250} w={880} a={L6} style={{ fontSize: 60, fontWeight: 800, lineHeight: 1.3 }}>
        Pick this one when the angles are friendly
        <div style={{ marginTop: 18, display: 'flex', gap: 24 }}>
          <Tex tex={'30^\\circ'} size={96} color={VIO} />
          <Tex tex={'90^\\circ'} size={96} color={GRN} />
        </div>
      </Cd>
      <Chime at={a(5, 0.97)} />
      <div style={{ display: 'none' }}>{H[0]}</div>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ a: number; b?: number; letter: string; tex: string; x?: number; mark?: number }> = ({ a, b, letter, tex, mark }) => {
  const f = useCurrentFrame();
  return (
    <Cd x={PX} y={150} w={560} a={a} b={b} color={mark !== undefined && f >= mark ? ERR : VIO} style={{ display: 'flex', alignItems: 'center', gap: 22, padding: '10px 30px' }}>
      <span style={{ fontSize: 48, fontWeight: 900, color: C.muted }}>{letter}</span>
      <Tex tex={tex} size={76} />
    </Cd>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const m = GM;
  const gh1 = P.D; // corner of the ghost gap triangle
  const E1: Pt = [3, 6];
  const F1: Pt = [0, 3];
  const R = (i: number) => a(i, 0);
  const xs = (cx: number, cy: number, s: number) => (
    <XMark at={[cx, cy]} size={50} opacity={s} />
  );
  return (
    <Bg>
      <Stage>
        <Pg m={m} pts={SQ} color={DARK} w={7} />
        <Pg m={m} pts={T1} color={VIO} fill={VIO} fo={0.06} w={4} o={0.5} />
        <Pg m={m} pts={T2} color={GRN} fill={GRN} fo={0.06} w={4} o={0.5} />
        {/* B ghost */}
        <G a={a(0, 0.25)} b={R(1) + 90}>
          <Dt m={m} p={E1} color={ERR} />
          <Dt m={m} p={F1} color={ERR} />
          <Sg m={m} a={E1} b={F1} color={ERR} w={7} dash="14 10" />
        </G>
        <G a={a(0, 0.45)} b={R(1)}>
          <Sg m={m} a={gh1} b={E1} color={ERR} w={14} />
          <Sg m={m} a={gh1} b={F1} color={ERR} w={14} />
        </G>
        {/* real E, F */}
        <G a={a(1, 0.1)} b={R(2)}>
          <Sg m={m} a={P.M} b={P.E} color={VIO} w={11} />
          <Dt m={m} p={P.E} color={VIO} />
          <Dt m={m} p={P.F} color={VIO} />
          <Sg m={m} a={P.E} b={P.F} color={DARK} w={5} dash="14 12" o={0.8} />
        </G>
        {/* C */}
        <G a={a(2, 0.1)} b={R(3)}>
          <Sg m={m} a={P.F} b={P.K} color={ERR} w={13} p={ease(f, a(2, 0.15), 12)} />
          <Sg m={m} a={P.K} b={P.E} color={ERR} w={13} p={ease(f, a(2, 0.3), 12)} />
        </G>
        <G a={a(2, 0.65)} b={R(3)}>
          <Sg m={m} a={P.E} b={P.F} color={GRN} w={10} />
        </G>
        {/* D */}
        <G a={a(3, 0.1)} b={R(4)}>
          <Sg m={m} a={P.M} b={P.E} color={AMB} w={14} />
        </G>
        {/* E */}
        <G a={a(4, 0.1)}>
          <Sg m={m} a={P.F} b={P.K} color={AMB} w={13} />
        </G>
        <G a={a(4, 0.5)}>
          <Sg m={m} a={P.F} b={P.K} color={ERR} w={13} />
          <Sg m={m} a={P.K} b={P.E} color={ERR} w={13} dash="2 14" />
        </G>
        {xs(1580, 200, ease(f, a(1, 0.75), 8) * (1 - ease(f, R(2), 8)))}
        {xs(1580, 200, ease(f, a(2, 0.9), 8) * (1 - ease(f, R(3), 8)))}
        {xs(1580, 200, ease(f, a(3, 0.8), 8) * (1 - ease(f, R(4), 8)))}
        {xs(1580, 200, ease(f, a(4, 0.9), 8))}
      </Stage>
      <VL m={m} names="ABCD" />
      <VL m={m} names="EF" a={a(1, 0.1)} />
      <Lb x={m(E1)[0]} y={m(E1)[1] - 40} a={a(0, 0.25)} b={R(1) + 90} color={ERR}>E?</Lb>
      <Lb x={m(F1)[0] - 50} y={m(F1)[1]} a={a(0, 0.32)} b={R(1) + 90} color={ERR}>F?</Lb>
      <Lb x={m([1.5, 6])[0]} y={m([1.5, 6])[1] + 36} a={a(0, 0.5)} b={R(1)} color={ERR} bg>3</Lb>
      <Lb x={m([0, 4.5])[0] + 36} y={m([0, 4.5])[1]} a={a(0, 0.58)} b={R(1)} color={ERR} bg>3</Lb>
      <Lb x={m([3, 2.6])[0] + 14} y={m([3, 2.6])[1]} anchor="l" a={a(1, 0.2)} b={R(2)} color={VIO} tex={'\\sqrt{27}'} bg />
      <Lb x={m([3, 4.1])[0] + 14} y={m([3, 4.1])[1]} a={a(2, 0.2)} b={R(3)} color={ERR} tex={'3\\sqrt3-3'} bg anchor="l" />
      <Lb x={m([1.9, 3])[0]} y={m([1.9, 3])[1] + 40} a={a(2, 0.2)} b={R(3)} color={ERR} tex={'3\\sqrt3-3'} bg />
      <Lb x={m([3, 2.6])[0] + 14} y={m([3, 2.6])[1]} anchor="l" a={a(3, 0.15)} b={R(4)} color={AMB} tex={'3\\sqrt3'} bg />
      <Lb x={m([1.9, 3])[0]} y={m([1.9, 3])[1] + 40} a={a(4, 0.1)} tex={'3\\sqrt3-3'} color={AMB} bg />
      <Lb x={m([1.9, 3])[0] + 20} y={m([1.9, 3])[1] + 100} a={a(4, 0.3)} color={ERR} size={64} scale={1 + 0.3 * pulse(f, a(4, 0.3), 30)}>{'− 3'}</Lb>
      {/* cards and rows */}
      <TrapCard a={R(0)} b={R(2)} letter="B" tex="3\sqrt2" mark={a(1, 0.75)} />
      <TrapCard a={R(2)} b={R(3)} letter="C" tex="6\sqrt3-6" mark={a(2, 0.9)} />
      <TrapCard a={R(3)} b={R(4)} letter="D" tex="3\sqrt3" mark={a(3, 0.8)} />
      <TrapCard a={R(4)} letter="E" tex="3\sqrt6" mark={a(4, 0.9)} />
      <Rw y={290} a={a(0, 0.75)} b={R(1)} tex={'\\sqrt2 \\times 3 = 3\\sqrt2'} />
      <Rw y={290} a={a(1, 0.55)} b={R(2)} tex={'\\sqrt{27} < \\sqrt{36} = 6'} />
      <Rw y={290} a={a(2, 0.45)} b={R(3)} tex={'(3\\sqrt3 - 3) + (3\\sqrt3 - 3) = 6\\sqrt3 - 6'} size={48} />
      <Tg x={PX} y={300} a={a(3, 0.3)} b={R(4)} color={AMB}>a step, not EF</Tg>
      <Rw y={290} a={a(4, 0.5)} tex={'\\text{gap} = 3\\sqrt3'} color={ERR} />
      <Rw y={380} a={a(4, 0.65)} tex={'\\sqrt2 \\times 3\\sqrt3 = 3\\sqrt6'} color={ERR} />
    </Bg>
  );
};

// ---------- variant ----------
const VM = mk(150, 760, 80);
const FP = 6 + 3 * S3; // F after the flip
const Variant: React.FC<{ scene: Scene; flip: number; showQ?: boolean }> = ({ scene, flip, showQ }) => {
  void scene;
  const fx = 6 - 3 * S3 * Math.cos(Math.PI * flip);
  const F2: Pt = [fx, 3];
  const flipping = flip > 0 && flip < 1;
  return (
    <>
      <Stage>
        <Pg m={VM} pts={SQ} color={DARK} w={7} />
        <Pg m={VM} pts={T1} color={VIO} fill={VIO} fo={0.2} w={6} />
        <Pg m={VM} pts={[P.B, P.C, F2]} color={GRN} fill={GRN} fo={0.2} w={6} />
        {flip > 0.02 && <Sg m={VM} a={P.E} b={F2} color={DARK} w={7} dash="16 12" />}
        {flip <= 0.02 && <Sg m={VM} a={P.E} b={P.F} color={DARK} w={7} dash="16 12" />}
        {flipping && <Dt m={VM} p={F2} color={GRN} />}
      </Stage>
      <VL m={VM} names="ABCD" />
      <Lb x={VM(P.E)[0]} y={VM(P.E)[1] - 40} size={52} color={VIO}>E</Lb>
      <Lb x={VM(F2)[0] + (flip > 0.5 ? 30 : -38)} y={VM(F2)[1] - (flip > 0.5 ? 26 : 0)} size={52} color={VIO}>F</Lb>
      <Lb x={VM(P.A)[0] - 20} y={VM([0, 3])[1]} anchor="r" size={48}>6</Lb>
      {showQ}
      <div style={{ display: 'none' }}>{FP}</div>
    </>
  );
};
const VarScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flip = ease(f, at(scene, 0, 0.3), 40);
  const qm = VM([5.0, 5.2]);
  return (
    <Bg>
      <Variant scene={scene} flip={flip} />
      <Lb x={qm[0]} y={qm[1]} a={at(scene, 0, 0.8)} color={ERR} size={80}>?</Lb>
      <Cd x={1130} y={250} w={650} a={at(scene, 0, 0.55)} color={ERR} style={{ padding: '10px 30px' }}>
        <Tex tex={'\\mathrm{EF} = {\\color{#ef4343}?}'} size={96} />
      </Cd>
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Variant scene={scene} flip={1} />
    <Cd x={1130} y={130} w={730} a={-20} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.3 }}>
      Same square, but now triangle BCF is drawn outside the square. What is EF now?
    </Cd>
    <PauseWrap scene={scene} x={1490} y={640} k={0.8} />
  </Bg>
);
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const B = VM(P.B);
  const F2: Pt = [6 + 3 * S3, 3];
  const mid = (p: Pt, q: Pt): Pt => [(VM(p)[0] + VM(q)[0]) / 2, (VM(p)[1] + VM(q)[1]) / 2];
  const bm = mid(P.B, P.E);
  const fm = mid(P.B, F2);
  const end2 = a(2, 0.97);
  const dg = ease(f, a(2, 0.7), 16);
  const dm = VM([3, 3]);
  return (
    <Bg>
      <Stage>
        <Pg m={VM} pts={SQ} color={DARK} w={7} />
        <Pg m={VM} pts={T1} color={VIO} fill={VIO} fo={0.2} w={6} />
        <Pg m={VM} pts={[P.B, P.C, F2]} color={GRN} fill={GRN} fo={0.2} w={6} />
        <G a={a(1, 0.05)}>
          <Pg m={VM} pts={[P.B, P.E, F2]} color={AMB} fill={AMB} fo={0.3} w={6} />
        </G>
        <Sg m={VM} a={P.E} b={F2} color={DARK} w={7} dash="16 12" />
        <G a={a(0, 0.12)}>
          <Arc c={B} t1={180} t2={120} r={120} color={VIO} />
        </G>
        <G a={a(0, 0.38)}>
          <Arc c={B} t1={120} t2={90} r={190} color={BLU} />
        </G>
        <G a={a(0, 0.62)}>
          <Arc c={B} t1={90} t2={30} r={150} color={GRN} />
        </G>
        <G a={a(0, 0.85)}>
          <RA m={VM} v={P.B} q={P.E} r={F2} s={70} color={ERR} />
        </G>
        <Sg m={VM} a={P.B} b={P.D} color={GRN} w={10} dash="16 10" p={dg} />
        <Confetti x={1560} y={780} start={end2 - 24} seed={11} />
      </Stage>
      <VL m={VM} names="ABCD" />
      <Lb x={VM(P.E)[0]} y={VM(P.E)[1] - 40} size={52} color={VIO}>E</Lb>
      <Lb x={VM(F2)[0] + 30} y={VM(F2)[1] - 26} size={52} color={VIO}>F</Lb>
      <Lb x={VM(P.A)[0] - 20} y={VM([0, 3])[1]} anchor="r" size={48}>6</Lb>
      <Lb x={B[0] - 150} y={B[1] - 60} a={a(0, 0.12)} color={VIO} size={44} bg>60</Lb>
      <Lb x={B[0] - 58} y={B[1] - 235} a={a(0, 0.38)} color={BLU} size={44} bg>30</Lb>
      <Lb x={B[0] + 105} y={B[1] - 135} a={a(0, 0.62)} color={GRN} size={44} bg>60</Lb>
      <Lb x={B[0] + 60} y={B[1] - 65} a={a(0, 0.85)} color={ERR} size={44} bg>90</Lb>
      <Lb x={bm[0] - 36} y={bm[1] - 14} a={a(1, 0.2)} color={AMB} bg>6</Lb>
      <Lb x={fm[0] + 6} y={fm[1] + 40} a={a(1, 0.3)} color={AMB} bg>6</Lb>
      <Lb x={dm[0] + 40} y={dm[1] + 34} a={a(2, 0.75)} color={GRN} tex={'6\\sqrt2'} bg />
      <Rw x={1130} y={150} a={a(0, 0.3)} tex={'\\angle \\mathrm{EBC} = 90 - 60 = 30'} />
      <Rw x={1130} y={235} a={a(0, 0.75)} tex={'\\angle \\mathrm{EBF} = 30 + 60 = 90'} />
      <Rw x={1130} y={340} a={a(1, 0.45)} tex={'\\mathrm{EF}^2 = 36 + 36 = 72'} />
      <Rw x={1130} y={440} a={a(2, 0.1)} tex={'\\mathrm{EF} = \\sqrt{72}'} />
      <Rw x={1130} y={525} a={a(2, 0.35)} tex={'= \\sqrt{36} \\times \\sqrt2'} />
      <Badge x={1130} y={620} start={a(2, 0.6)} tex={'6\\sqrt2'} size={100} />
      <Chime at={end2} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const E = GM(P.E);
  const F = GM(P.F);
  return (
    <Bg>
      <Stage>
        <Grid a={a(0, 0.02)} />
        <Pg m={GM} pts={SQ} color={DARK} w={7} />
        <Pg m={GM} pts={T1} color={VIO} fill={VIO} fo={0.1} w={5} />
        <Pg m={GM} pts={T2} color={GRN} fill={GRN} fo={0.1} w={5} />
        <Sg m={GM} a={P.E} b={P.F} color={DARK} w={6} dash="14 12" />
        <Dt m={GM} p={P.E} color={VIO} />
        <Dt m={GM} p={P.F} color={VIO} />
        <G a={a(1, 0.1)}>
          <Pg m={GM} pts={[P.F, P.K, P.E]} color={AMB} fill={AMB} fo={0.3} w={5} />
          <Sg m={GM} a={P.F} b={P.K} color={AMB} w={12} />
          <Sg m={GM} a={P.K} b={P.E} color={BLU} w={12} />
        </G>
      </Stage>
      <VL m={GM} names="ABCD" />
      <Lb x={E[0] + 30} y={E[1] - 16} anchor="l" a={a(0, 0.3)} tex={'\\mathrm{E}\\ (3,\\,3\\sqrt3)'} bg />
      <Lb x={F[0] + 120} y={F[1] + 110} a={a(0, 0.5)} tex={'\\mathrm{F}\\ (6-3\\sqrt3,\\,3)'} bg />
      <Tg x={PX} y={250} a={a(0, 0.55)} color={VIO} size={50}>coordinates of each tip</Tg>
      <Lb x={GM([1.9, 3])[0]} y={GM([1.9, 3])[1] - 36} a={a(1, 0.2)} color={AMB} bg size={44}>across</Lb>
      <Lb x={GM([3, 4.1])[0] + 14} y={GM([3, 4.1])[1]} anchor="l" a={a(1, 0.3)} color={BLU} bg size={44}>up</Lb>
      <Rw y={420} a={a(1, 0.6)} tex={'\\text{equal gaps}: \\ \\text{gap} \\times \\sqrt2'} size={60} />
      <SignOff start={a(2, 0.1)} text="See you at the next one!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  sol1b: Sol1b,
  sol2: Sol2,
  sol2b: Sol2b,
  traps: Traps,
  variant: VarScene,
  try2: Try2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: both triangles, EF dashed, a "3" bar ----------
export const Thumb: React.FC = () => {
  const m = mk(110, 500, 84);
  const bar0 = m([0, 0]);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Longer', <span key="a">than <span style={{ color: ERR }}>3</span>?</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        <Pg m={m} pts={SQ} color={DARK} w={9} />
        <Pg m={m} pts={T1} color={VIO} fill={VIO} fo={0.25} w={8} />
        <Pg m={m} pts={T2} color={GRN} fill={GRN} fo={0.25} w={8} />
        <Sg m={m} a={P.E} b={P.F} color={ERR} w={13} dash="20 14" />
        <Dt m={m} p={P.E} color={ERR} r={14} />
        <Dt m={m} p={P.F} color={ERR} r={14} />
        <line x1={bar0[0]} y1={bar0[1] + 46} x2={bar0[0] + 3 * 84} y2={bar0[1] + 46} stroke={VIO} strokeWidth={20} />
        <text x={bar0[0] + 3 * 84 + 22} y={bar0[1] + 46} fill={VIO} fontSize={70} fontWeight={900} dominantBaseline="central" fontFamily="inherit">3</text>
        <text x={m([0, 3])[0] - 18} y={m([0, 3])[1]} fill={C.ink} fontSize={64} fontWeight={900} textAnchor="end" dominantBaseline="central" fontFamily="inherit">6</text>
      </svg>
    </ThumbFrame>
  );
};
