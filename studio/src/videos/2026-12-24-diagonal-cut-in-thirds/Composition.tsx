import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';

export const SLUG = '2026-12-24-diagonal-cut-in-thirds';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];
type M = (p: Pt) => Pt;
/** maths coords (y up) -> pixels; `ky` squashes the height (1 = true square). */
const mk = (ox: number, oy: number, ux: number, uy = ux): M => ([x, y]) => [ox + ux * x, oy - uy * y];
const P: Record<string, Pt> = { A: [0, 0], B: [6, 0], C: [6, 6], D: [0, 6], P: [4, 2], Q: [2, 4], M: [3, 3], F: [4, 0] };
const SQ: Pt[] = [P.A, P.B, P.C, P.D];
const GM = mk(300, 730, 88); // true square, side 6
const GS = mk(300, 730, 88, 73); // off scale: 6 wide, 5 tall
const DARK = '#333333';
const VIO = C.violet;
const GRN = C.primary;
const ERR = C.red;
const AMB = C.amber;
const BLU = C.blue;
const PX = 960; // right panel left edge

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const fade = (f: number, a: number, b?: number) => ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b, 10));
const pulse = (f: number, t: number, d = 30) => {
  const x = (f - t) / d;
  return x < 0 || x > 1 ? 0 : Math.sin(Math.PI * x);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const G: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -20, b, children }) => {
  const f = useCurrentFrame();
  const o = fade(f, a, b);
  if (o < 0.003) return null;
  return <g opacity={o}>{children}</g>;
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
const Dt: React.FC<{ m: M; p: Pt; color?: string; r?: number; o?: number; hollow?: boolean }> = ({ m, p, color = DARK, r = 12, o = 1, hollow }) => {
  const q = m(p);
  return <circle cx={q[0]} cy={q[1]} r={r} fill={hollow ? '#fff' : color} stroke={hollow ? color : '#fff'} strokeWidth={hollow ? 5 : 3} opacity={o} />;
};
/** Right-angle mark at vertex v, between the directions to q and r. */
const RA: React.FC<{ m: M; v: Pt; q: Pt; r: Pt; s?: number; color?: string }> = ({ m, v, q, r, s = 24, color = DARK }) => {
  const V = m(v);
  const dir = (t: Pt) => {
    const T = m(t);
    const l = Math.hypot(T[0] - V[0], T[1] - V[1]);
    return [(T[0] - V[0]) / l, (T[1] - V[1]) / l];
  };
  const [a, b] = dir(q);
  const [c, d] = dir(r);
  const pts = [[V[0] + a * s, V[1] + b * s], [V[0] + (a + c) * s, V[1] + (b + d) * s], [V[0] + c * s, V[1] + d * s]];
  return <polyline points={pts.map((t) => t.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={5} />;
};
/** Short tick across the segment a-b at its fraction t (perpendicular in pixel space). */
const PT: React.FC<{ m: M; a: Pt; b: Pt; t: number; color?: string; len?: number }> = ({ m, a, b, t, color = DARK, len = 15 }) => {
  const A = m(a);
  const B = m(b);
  const dx = B[0] - A[0];
  const dy = B[1] - A[1];
  const l = Math.hypot(dx, dy);
  const cx = A[0] + dx * t;
  const cy = A[1] + dy * t;
  return <line x1={cx + (dy / l) * len} y1={cy - (dx / l) * len} x2={cx - (dy / l) * len} y2={cy + (dx / l) * len} stroke={color} strokeWidth={6} strokeLinecap="round" />;
};
/** Arrow a -> b with a head. */
const Ar: React.FC<{ m: M; a: Pt; b: Pt; color: string; p?: number; w?: number }> = ({ m, a, b, color, p = 1, w = 9 }) => {
  if (p <= 0) return null;
  const A = m(a);
  const B = m(b);
  const ex = A[0] + (B[0] - A[0]) * p;
  const ey = A[1] + (B[1] - A[1]) * p;
  const ang = Math.atan2(B[1] - A[1], B[0] - A[0]);
  const h = 24;
  const hd = [[ex, ey], [ex - h * Math.cos(ang - 0.5), ey - h * Math.sin(ang - 0.5)], [ex - h * Math.cos(ang + 0.5), ey - h * Math.sin(ang + 0.5)]];
  return (
    <g opacity={Math.min(1, p * 4)}>
      <line x1={A[0]} y1={A[1]} x2={ex - 12 * Math.cos(ang)} y2={ey - 12 * Math.sin(ang)} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={hd.map((t) => t.join(',')).join(' ')} fill={color} />
    </g>
  );
};

// ---------- HTML labels ----------
const Lb: React.FC<{ x: number; y: number; a?: number; b?: number; size?: number; color?: string; anchor?: 'c' | 'l' | 'r'; bg?: boolean; tex?: string; children?: React.ReactNode; scale?: number }> = ({ x, y, a = -20, b, size = 48, color = C.ink, anchor = 'c', bg, tex, children, scale = 1 }) => {
  const f = useCurrentFrame();
  const o = fade(f, a, b);
  if (o < 0.003) return null;
  const tx = anchor === 'c' ? '-50%' : anchor === 'r' ? '-100%' : '0';
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${tx}, -50%) scale(${scale})`, opacity: o, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, lineHeight: 1.1, ...(bg ? { background: 'rgba(255,255,255,0.9)', borderRadius: 14, padding: '2px 12px' } : {}) }}>
      {tex ? <Tex tex={tex} size={size} color={color} /> : children}
    </div>
  );
};
const VL: React.FC<{ m: M; names?: string; a?: number }> = ({ m, names = 'ABCD', a = -20 }) => {
  const off: Record<string, Pt> = { A: [-34, 30], B: [34, 30], C: [34, -30], D: [-34, -30], P: [36, -34], Q: [36, -34] };
  return (
    <>
      {names.split('').map((n) => {
        const q = m(P[n]);
        return <Lb key={n} x={q[0] + off[n][0]} y={q[1] + off[n][1]} a={a} size={52} color={n === 'P' || n === 'Q' ? VIO : C.ink}>{n}</Lb>;
      })}
    </>
  );
};
const Rw: React.FC<{ x?: number; y: number; a: number; b?: number; tex: string; size?: number; color?: string }> = ({ x = PX, y, a, b, tex, size = 56, color = C.ink }) => {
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
const Badge: React.FC<{ x: number; y: number; start: number; b?: number; tex: string; size?: number; prefix?: string }> = ({ x, y, start, b, tex, size = 80, prefix }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (f < start) return null;
  const o = b === undefined ? 1 : 1 - ease(f, b, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.green, color: '#fff', borderRadius: 40, padding: '14px 40px', transform: `scale(${s})`, transformOrigin: '0 50%', opacity: o, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 24 }}>
      {prefix && <span style={{ fontSize: size * 0.6, fontWeight: 900 }}>{prefix}</span>}
      <Tex tex={tex} size={size} color="#fff" />
    </div>
  );
};

// ---------- the figure ----------
const CH = ['2\\sqrt2', '3\\sqrt2', '2\\sqrt5', '4\\sqrt2', '2\\sqrt{10}'];
const Choices: React.FC<{ x: number; y: number; w: number; hl: Record<number, number>; a?: number; size?: number }> = ({ x, y, w, hl, a = -20, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 18, opacity: fade(f, a) }}>
      {CH.map((t, i) => {
        const h = hl[i] === undefined ? 0 : ease(f, hl[i], 8) * (1 - ease(f, hl[i] + 24, 8));
        return (
          <div key={i} style={{ background: C.card, borderRadius: 20, padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', border: `5px solid ${h > 0.5 ? VIO : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.04 * h})` }}>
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
    Square ABCD has side length 6. Points P and Q cut diagonal BD into three equal parts, with P nearer to B. What is AP?
  </Cd>
);
/** The off-scale (or true) figure: square, diagonal BD, 3 ticks, P/Q dots, dashed AP. */
const Fig: React.FC<{ m: M; sq?: number; bd?: number; ticks?: number; pq?: number; ap?: number; apColor?: string; apW?: number; bdColor?: string; sqColor?: string }> = ({ m, sq = 1, bd = 1, ticks = 1, pq = 1, ap = 1, apColor = GRN, apW = 8, bdColor = VIO, sqColor = DARK }) => (
  <>
    <Pg m={m} pts={SQ} color={sqColor} w={7} p={sq} />
    <Sg m={m} a={P.B} b={P.D} color={bdColor} w={9} p={bd} />
    {ticks > 0 && (
      <g opacity={ticks}>
        {[1 / 6, 1 / 2, 5 / 6].map((t) => <PT key={t} m={m} a={P.B} b={P.D} t={t} color={bdColor} />)}
      </g>
    )}
    {pq > 0 && (
      <g opacity={pq}>
        <Dt m={m} p={P.P} color={VIO} />
        <Dt m={m} p={P.Q} color={VIO} />
      </g>
    )}
    {ap > 0 && <Sg m={m} a={P.A} b={P.P} color={apColor} w={apW} dash="16 12" p={ap} />}
  </>
);
const Six: React.FC<{ m: M; a?: number; pulseAt?: number }> = ({ m, a = -20, pulseAt = -999 }) => {
  const f = useCurrentFrame();
  const q = m([3, 0]);
  return <Lb x={q[0]} y={q[1] + 46} a={a} scale={1 + 0.35 * pulse(f, pulseAt)} color={pulse(f, pulseAt) > 0.1 ? GRN : C.ink}>6</Lb>;
};
const QM: React.FC<{ m: M; a: number }> = ({ m, a }) => {
  const q = m([2, 0.75]);
  return <Lb x={q[0] - 8} y={q[1] - 64} a={a} color={ERR} size={72}>?</Lb>;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bd = ease(f, at(scene, 0, 0.05), 24);
  const t = ease(f, at(scene, 0, 0.3), 20) / 3; // dot rides B -> P, then stops
  const pos: Pt = [6 - 6 * t, 6 * t];
  const dp = GS(pos);
  return (
    <Bg>
      <Stage>
        <Fig m={GS} bd={bd} ticks={ease(f, at(scene, 0, 0.3), 10)} pq={0} ap={ease(f, at(scene, 0, 0.62), 14)} apColor={ERR} />
        <circle cx={dp[0]} cy={dp[1]} r={14} fill={VIO} stroke="#fff" strokeWidth={3} opacity={ease(f, at(scene, 0, 0.28), 6)} />
      </Stage>
      <VL m={GS} names="ABCD" />
      <Lb x={GS(P.P)[0] + 36} y={GS(P.P)[1] - 34} a={at(scene, 0, 0.58)} color={VIO} size={52}>P</Lb>
      <QM m={GS} a={at(scene, 0, 0.8)} />
      <Tg x={PX} y={260} a={at(scene, 0, 0.3)} size={52}>one third of the way</Tg>
      <Cd x={PX} y={400} w={620} a={at(scene, 0, 0.7)} color={ERR} style={{ padding: '10px 30px' }}>
        <Tex tex={'\\mathrm{AP} = {\\color{#ef4343}?}'} size={96} />
      </Cd>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = pulse(f, at(scene, 3, 0.3), 30);
  return (
    <Bg>
      <Stage>
        <Fig m={GS} bd={ease(f, at(scene, 2, 0.05), 22)} ticks={ease(f, at(scene, 2, 0.35), 10)} pq={ease(f, at(scene, 2, 0.6), 10)} ap={ease(f, at(scene, 3, 0.2), 12)} apW={8 + 5 * q} />
      </Stage>
      <VL m={GS} names="ABCD" />
      <VL m={GS} names="PQ" a={at(scene, 2, 0.6)} />
      <Six m={GS} a={at(scene, 1, 0.55)} />
      <QM m={GS} a={at(scene, 3, 0.3)} />
      <QCard y={190} w={920} size={42} />
      <Choices x={PX} y={540} w={930} a={at(scene, 4, 0)} hl={{ 0: at(scene, 4, 0.08), 1: at(scene, 4, 0.28), 2: at(scene, 4, 0.48), 3: at(scene, 4, 0.66), 4: at(scene, 4, 0.84) }} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pa = pulse(f, at(scene, 0, 0.4), 40);
  const side = pulse(f, at(scene, 1, 0.12), 40);
  const dia = pulse(f, at(scene, 1, 0.3), 40);
  return (
    <Bg>
      <Stage>
        <Fig m={GS} sqColor={side > 0.05 ? AMB : DARK} bdColor={dia > 0.05 ? AMB : VIO} apW={8 + 7 * pa} />
        {side > 0.05 && <Sg m={GS} a={P.A} b={P.B} color={AMB} w={14} o={side} />}
        {dia > 0.05 && <Sg m={GS} a={P.B} b={P.D} color={AMB} w={16} o={dia} />}
      </Stage>
      <VL m={GS} names="ABCDPQ" />
      <Six m={GS} />
      <QM m={GS} a={-20} />
      <Tg x={PX} y={260} a={at(scene, 0, 0.1)} color={GRN} size={50}>AP: corner A to P</Tg>
      <Tg x={PX} y={380} a={at(scene, 1, 0.2)} color={AMB} size={50}>not along a side</Tg>
      <Tg x={PX} y={490} a={at(scene, 1, 0.45)} color={AMB} size={50}>not along the diagonal</Tg>
      <Tg x={PX} y={620} a={at(scene, 1, 0.7)} color={ERR} size={50}>not drawn to scale</Tg>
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
      <Fig m={GS} />
    </Stage>
    <VL m={GS} names="ABCDPQ" />
    <Six m={GS} />
    <QM m={GS} a={-20} />
    <QCard y={125} w={920} size={40} />
    <PauseWrap scene={scene} x={1390} y={590} k={0.85} />
  </Bg>
);

// ---------- sol1-walk ----------
const U = 88;
const Grid: React.FC<{ m: M; a: number; n?: number }> = ({ m, a, n = 6 }) => (
  <G a={a}>
    {Array.from({ length: n - 1 }, (_, i) => i + 1).map((i) => {
      const h1 = m([0, i]);
      const h2 = m([n, i]);
      const v1 = m([i, 0]);
      const v2 = m([i, n]);
      return (
        <g key={i} stroke={C.line} strokeWidth={3}>
          <line x1={h1[0]} y1={h1[1]} x2={h2[0]} y2={h2[1]} />
          <line x1={v1[0]} y1={v1[1]} x2={v2[0]} y2={v2[1]} />
        </g>
      );
    })}
  </G>
);
const STAIRS: Pt[] = [[6, 0], [4, 0], [4, 2], [2, 2], [2, 4], [0, 4], [0, 6]];
const SolWalk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const k = ease(f, a(0, 0.15), 40); // stretch to a true square
  const m = mk(300, 730, U, lerp(U * (5 / 6), U, k));
  const stair = (j: number) => ease(f, a(3, 0.15 + 0.22 * j), 14);
  return (
    <Bg>
      <Stage>
        <Grid m={m} a={a(0, 0.5)} />
        <Pg m={m} pts={SQ} color={DARK} w={7} />
        <Sg m={m} a={P.B} b={P.D} color={VIO} w={9} />
        <g opacity={1 - ease(f, a(3, 0.1), 10) * 0.85}>
          <Ar m={m} a={P.B} b={P.A} color={AMB} p={ease(f, a(2, 0.35), 20)} />
          <Ar m={m} a={P.A} b={P.D} color={BLU} p={ease(f, a(2, 0.62), 20)} />
        </g>
        {[0, 1, 2].map((j) => (
          <g key={j}>
            <Ar m={m} a={STAIRS[2 * j]} b={STAIRS[2 * j + 1]} color={AMB} p={stair(j)} w={8} />
            <Ar m={m} a={STAIRS[2 * j + 1]} b={STAIRS[2 * j + 2]} color={BLU} p={stair(j)} w={8} />
          </g>
        ))}
        <Dt m={m} p={P.B} color={DARK} r={13} o={ease(f, a(1, 0.3), 10)} />
        <Dt m={m} p={P.D} color={DARK} r={13} o={ease(f, a(1, 0.6), 10)} />
        <G a={a(4, 0.5)}>
          <Dt m={m} p={P.P} color={GRN} r={16} />
        </G>
      </Stage>
      <VL m={m} names="ABCD" />
      <Lb x={m(P.A)[0] - 40} y={m(P.A)[1] + 80} a={a(0, 0.75)} size={48} anchor="l" tex={'(0,\\,0)'} />
      <Lb x={m(P.B)[0] + 8} y={m(P.B)[1] + 80} a={a(1, 0.35)} size={48} tex={'(6,\\,0)'} />
      <Lb x={m(P.D)[0] - 76} y={m(P.D)[1] - 30} a={a(1, 0.75)} size={48} anchor="r" tex={'(0,\\,6)'} />
      <Lb x={m([3, 0])[0]} y={m([3, 0])[1] + 52} a={a(2, 0.55)} color={AMB} size={48} bg>6 left</Lb>
      <Lb x={m([0, 3])[0] - 24} y={m([0, 3])[1]} a={a(2, 0.9)} color={BLU} size={48} bg anchor="r">6 up</Lb>
      <Tg x={PX} y={200} a={a(0, 0.2)} size={48}>a true square: 6 by 6</Tg>
      <Rw y={330} a={a(2, 0.3)} b={a(3, 0.1)} tex={'\\text{whole diagonal: } 6\\text{ left, }6\\text{ up}'} size={50} />
      <Rw y={330} a={a(3, 0.2)} tex={'\\dfrac13\\text{ of it: } 2\\text{ left, }2\\text{ up}'} size={54} />
      <Rw y={465} a={a(3, 0.5)} tex={'3\\text{ stairs of }2\\text{ left, }2\\text{ up}'} size={54} color={VIO} />
      <Lb x={m([5, 0])[0]} y={m([5, 0])[1] - 36} a={a(3, 0.2)} color={AMB} size={48}>2</Lb>
      <Lb x={m([4, 1])[0] + 36} y={m([4, 1])[1]} a={a(3, 0.3)} color={BLU} size={48}>2</Lb>
      <Lb x={m(P.P)[0] + 34} y={m(P.P)[1] - 44} a={a(4, 0.5)} color={GRN} size={50} bg anchor="l" tex={'\\mathrm{P}\\ (4,\\,2)'} />
      <Tg x={PX} y={575} a={a(4, 0.15)} color={GRN} size={50}>first stair = P</Tg>
    </Bg>
  );
};

// ---------- sol1-dist ----------
const SolDist: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const m = GM;
  const end4 = a(4, 0.97);
  return (
    <Bg>
      <Stage>
        <Grid m={m} a={-20} />
        <Pg m={m} pts={SQ} color={DARK} w={7} />
        <Sg m={m} a={P.B} b={P.D} color={VIO} w={9} />
        <G a={a(0, 0.2)}>
          <Pg m={m} pts={[P.A, P.F, P.P]} color={GRN} fill={GRN} fo={0.15} w={4} />
        </G>
        <Sg m={m} a={P.P} b={P.F} color={DARK} w={6} dash="10 8" p={ease(f, a(0, 0.15), 16)} />
        <G a={a(0, 0.55)}>
          <RA m={m} v={P.F} q={P.A} r={P.P} s={26} />
        </G>
        <Sg m={m} a={P.A} b={P.P} color={GRN} w={10} dash="16 12" />
        <Dt m={m} p={P.P} color={GRN} r={16} />
        <Confetti x={1560} y={780} start={end4 - 24} seed={5} />
      </Stage>
      <VL m={m} names="ABCD" />
      <Lb x={m(P.P)[0] + 34} y={m(P.P)[1] - 40} anchor="l" a={-20} color={GRN} size={50} bg tex={'\\mathrm{P}\\ (4,\\,2)'} />
      <Lb x={m([2, 0])[0]} y={m([2, 0])[1] + 52} a={a(1, 0.35)} color={AMB} size={52} bg>4</Lb>
      <Lb x={m([4, 1])[0] + 40} y={m([4, 1])[1]} a={a(1, 0.7)} color={BLU} size={52}>2</Lb>
      <Rw y={190} a={a(2, 0.15)} tex={'\\mathrm{AP}^2 = 4^2 + 2^2'} />
      <Rw y={290} a={a(2, 0.55)} tex={'= 16 + 4 = 20'} />
      <Rw y={390} a={a(3, 0.15)} tex={'\\mathrm{AP} = \\sqrt{20}'} />
      <Rw y={490} a={a(3, 0.5)} tex={'= \\sqrt{4 \\times 5} = \\sqrt4 \\times \\sqrt5'} />
      <Badge x={PX} y={620} start={a(4, 0.5)} tex={'2\\sqrt5'} size={100} />
      <Badge x={PX + 360} y={625} start={a(5, 0.2)} tex={'\\text{C}'} size={90} />
      <Chime at={end4} />
    </Bg>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const m = GM;
  const tint = ease(f, a(5, 0.1), 14);
  return (
    <Bg>
      <Stage>
        <Pg m={m} pts={SQ} color={DARK} w={7} />
        <Sg m={m} a={P.B} b={P.D} color={VIO} w={9} />
        <Sg m={m} a={P.A} b={P.C} color={AMB} w={9} p={ease(f, a(0, 0.5), 20)} />
        <G a={a(5, 0.1)}>
          <Pg m={m} pts={[P.A, P.M, P.P]} color={GRN} fill={GRN} fo={0.25} w={4} />
        </G>
        <Sg m={m} a={P.A} b={P.P} color={GRN} w={10} dash="16 12" o={tint} />
        <G a={a(0, 0.8)}>
          <Dt m={m} p={P.M} color={DARK} r={14} />
        </G>
        <G a={a(1, 0.5)}>
          <RA m={m} v={P.M} q={P.A} r={P.B} s={26} />
          <PT m={m} a={P.A} b={P.M} t={0.5} color={AMB} />
          <PT m={m} a={P.M} b={P.C} t={0.5} color={AMB} />
          <PT m={m} a={P.B} b={P.M} t={0.5} color={VIO} />
          <PT m={m} a={P.M} b={P.D} t={0.5} color={VIO} />
        </G>
        <Dt m={m} p={P.P} color={VIO} r={14} o={ease(f, a(4, 0), 10)} />
      </Stage>
      <VL m={m} names="ABCD" />
      <Lb x={m(P.M)[0] - 50} y={m(P.M)[1] + 6} a={a(0, 0.85)} size={52}>M</Lb>
      <Lb x={m(P.P)[0] - 8} y={m(P.P)[1] + 52} a={a(4, 0)} color={VIO} size={52}>P</Lb>
      <Lb x={m([1.5, 1.5])[0] - 68} y={m([1.5, 1.5])[1] - 46} a={a(3, 0.5)} color={AMB} size={48} tex={'3\\sqrt2'} />
      <Lb x={m([4.5, 1.5])[0] + 64} y={m([4.5, 1.5])[1] - 46} a={a(3, 0.8)} b={a(4, 0.1)} color={VIO} size={48} tex={'3\\sqrt2'} />
      <Lb x={m([5, 1])[0] - 62} y={m([5, 1])[1] + 38} a={a(4, 0.1)} color={VIO} size={48} tex={'2\\sqrt2'} />
      <Lb x={m([3.5, 2.5])[0] + 58} y={m([3.5, 2.5])[1] - 26} a={a(4, 0.6)} color={VIO} size={48} tex={'\\sqrt2'} />
      <Tg x={PX} y={105} a={a(0, 0.3)} size={46}>no grid this time</Tg>
      <Rw y={210} a={a(2, 0.4)} b={a(3, 0.05)} tex={'\\text{diagonal}^2 = 6^2 + 6^2 = 72'} />
      <Rw y={300} a={a(2, 0.65)} b={a(3, 0.05)} tex={'\\text{diagonal} = \\sqrt{36 \\times 2}'} />
      <Rw y={390} a={a(2, 0.85)} b={a(3, 0.05)} tex={'= 6\\sqrt2'} />
      <Rw y={210} a={a(3, 0.3)} tex={'\\mathrm{AM} = \\mathrm{BM} = 3\\sqrt2'} />
      <Rw y={292} a={a(4, 0.1)} tex={'\\mathrm{BP} = \\dfrac13 \\times 6\\sqrt2 = 2\\sqrt2'} size={52} />
      <Rw y={438} a={a(4, 0.6)} tex={'\\mathrm{PM} = 3\\sqrt2 - 2\\sqrt2 = \\sqrt2'} size={52} />
      <Rw y={523} a={a(5, 0.3)} tex={'\\mathrm{AP}^2 = (3\\sqrt2)^2 + (\\sqrt2)^2'} size={52} />
      <Rw y={608} a={a(5, 0.65)} tex={'= 9 \\times 2 + 2 = 18 + 2 = 20'} />
      <Tg x={PX} y={700} a={a(6, 0.5)} color={GRN} size={46}>no grid? points on a diagonal?</Tg>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; a: number; b?: number; choice: string; tex: string; note: string }> = ({ y, a, b, choice, tex, note }) => (
  <Cd x={PX} y={y} w={850} a={a} b={b} color={ERR} style={{ padding: '10px 28px', display: 'flex', alignItems: 'center', gap: 22 }}>
    <span style={{ color: ERR, fontSize: 48, fontWeight: 900 }}>{choice}</span>
    <Tex tex={tex} size={52} />
    <span style={{ fontSize: 48, fontWeight: 700, color: C.muted }}>{note}</span>
  </Cd>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const m = GM;
  const E: Pt = [6, 2];
  const gl = (i: number) => 0.5 + 0.5 * pulse(f, a(i, 0.5), 50);
  return (
    <Bg>
      <Stage>
        <Grid m={m} a={-20} n={6} />
        <Pg m={m} pts={SQ} color={DARK} w={7} />
        <Sg m={m} a={P.B} b={P.D} color={VIO} w={9} />
        <Sg m={m} a={P.A} b={P.P} color={GRN} w={10} dash="16 12" />
        <Dt m={m} p={P.P} color={GRN} r={14} />
        {/* B: ghost P at the midpoint */}
        <G a={a(0, 0.1)} b={a(1, 0)}>
          <Sg m={m} a={P.A} b={P.M} color={ERR} w={10} dash="10 8" />
          <Dt m={m} p={P.M} color={ERR} hollow r={16} />
        </G>
        {/* E: red 6 by 2 triangle beside the true 4 by 2 one */}
        <G a={a(1, 0.1)} b={a(2, 0)}>
          <Pg m={m} pts={[P.A, P.B, E]} color={ERR} fill={ERR} fo={0.12} w={5} />
          <Pg m={m} pts={[P.A, P.F, P.P]} color={GRN} fill={GRN} fo={0.2} w={5} />
          <Dt m={m} p={E} color={ERR} hollow r={14} />
          <path d={`M${m(P.A)[0]} ${m(P.A)[1] + 14}v20m0 -10H${m(P.B)[0]}m0 -10v20`} fill="none" stroke={ERR} strokeWidth={5} strokeLinecap="round" />
        </G>
        {/* A: BP glows */}
        <G a={a(2, 0.1)} b={a(3, 0)}>
          <Sg m={m} a={P.B} b={P.P} color={AMB} w={22} o={gl(2)} />
        </G>
        {/* D: DP glows */}
        <G a={a(3, 0.1)}>
          <Sg m={m} a={P.D} b={P.P} color={AMB} w={22} o={gl(3)} />
        </G>
      </Stage>
      <VL m={m} names="ABCD" />
      <Lb x={m(P.P)[0] + 36} y={m(P.P)[1] - 34} color={VIO} size={52}>P</Lb>
      <Lb x={m(P.M)[0] - 74} y={m(P.M)[1] + 2} a={a(0, 0.1)} b={a(1, 0)} color={ERR} size={48} bg>M?</Lb>
      <Lb x={m([3, 0])[0]} y={m([3, 0])[1] - 34} a={a(1, 0.3)} b={a(2, 0)} color={GRN} size={48}>4</Lb>
      <Lb x={m([3, 0])[0]} y={m([3, 0])[1] + 62} a={a(1, 0.3)} b={a(2, 0)} color={ERR} size={48} bg>6</Lb>
      <Lb x={m([6, 1])[0] + 40} y={m([6, 1])[1]} a={a(1, 0.4)} b={a(2, 0)} color={ERR} size={48} bg>2</Lb>
      <Lb x={m([5, 1])[0] - 66} y={m([5, 1])[1] + 42} a={a(2, 0.2)} b={a(3, 0)} color={AMB} size={48} bg tex={'2\\sqrt2'} />
      <Lb x={m([2, 4])[0] - 78} y={m([2, 4])[1] + 36} a={a(3, 0.2)} color={AMB} size={48} bg tex={'4\\sqrt2'} />
      <TrapCard y={170} a={a(0, 0.1)} choice="B" tex={'3\\sqrt2'} note="P in the middle" />
      <TrapCard y={310} a={a(1, 0.1)} choice="E" tex={'2\\sqrt{10}'} note="6, not 4" />
      <TrapCard y={450} a={a(2, 0.1)} choice="A" tex={'2\\sqrt2'} note="that is BP" />
      <TrapCard y={590} a={a(3, 0.1)} choice="D" tex={'4\\sqrt2'} note="that is DP" />
    </Bg>
  );
};

// ---------- variant ----------
const VS = mk(300, 730, 44, 36.7); // off scale: 12 wide, 10 tall
const VT = mk(240, 740, 45); // true: side 12
const BD12: [Pt, Pt] = [[12, 0], [0, 12]];
const VFig: React.FC<{ m: M; bd?: number; ticks?: number; dots?: number; ap?: number; apColor?: string; ap2?: number }> = ({ m, bd = 1, ticks = 1, dots = 1, ap = 1, apColor = GRN }) => (
  <>
    <Pg m={m} pts={[[0, 0], [12, 0], [12, 12], [0, 12]]} color={DARK} w={7} />
    <Sg m={m} a={BD12[0]} b={BD12[1]} color={VIO} w={9} p={bd} />
    {ticks > 0 && (
      <g opacity={ticks}>
        {[1 / 8, 3 / 8, 5 / 8, 7 / 8].map((t) => <PT key={t} m={m} a={BD12[0]} b={BD12[1]} t={t} color={VIO} />)}
      </g>
    )}
    {dots > 0 && (
      <g opacity={dots}>
        {[[9, 3], [6, 6], [3, 9]].map((q, i) => <Dt key={i} m={m} p={q as Pt} color={VIO} />)}
      </g>
    )}
    {ap > 0 && <Sg m={m} a={[0, 0]} b={[9, 3]} color={apColor} w={9} dash="16 12" p={ap} />}
  </>
);
const VLabels: React.FC<{ m: M; a: number }> = ({ m, a }) => (
  <>
    <Lb x={m([0, 0])[0] - 34} y={m([0, 0])[1] + 30} a={-20} size={52}>A</Lb>
    <Lb x={m([12, 0])[0] + 34} y={m([12, 0])[1] + 30} a={-20} size={52}>B</Lb>
    <Lb x={m([12, 12])[0] + 34} y={m([12, 12])[1] - 30} a={-20} size={52}>C</Lb>
    <Lb x={m([0, 12])[0] - 34} y={m([0, 12])[1] - 30} a={-20} size={52}>D</Lb>
    <Lb x={m([9, 3])[0] + 36} y={m([9, 3])[1] - 34} a={a} size={52} color={VIO}>P</Lb>
  </>
);
const VarScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <Stage>
        <VFig m={VS} bd={ease(f, at(scene, 1, 0.05), 20)} ticks={ease(f, at(scene, 1, 0.1), 10)} dots={ease(f, at(scene, 1, 0.1), 10)} ap={ease(f, at(scene, 1, 0.8), 12)} />
      </Stage>
      <VLabels m={VS} a={at(scene, 1, 0.15)} />
      <Lb x={VS([6, 0])[0]} y={VS([6, 0])[1] + 46} a={at(scene, 0, 0.7)}>12</Lb>
      <Cd x={PX + 40} y={200} w={880} a={at(scene, 0, 0.1)} style={{ fontSize: 42, fontWeight: 600, lineHeight: 1.3 }}>
        Square side 12. Three points cut diagonal BD into 4 equal parts. P is nearest B. What is AP?
      </Cd>
      <Cd x={PX + 40} y={520} w={560} a={at(scene, 1, 0.8)} color={ERR} style={{ padding: '10px 30px' }}>
        <Tex tex={'\\mathrm{AP} = {\\color{#ef4343}?}'} size={96} />
      </Cd>
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Stage>
      <VFig m={VS} />
    </Stage>
    <VLabels m={VS} a={-20} />
    <Lb x={VS([6, 0])[0]} y={VS([6, 0])[1] + 46} a={-20}>12</Lb>
    <Cd x={PX + 40} y={130} w={880} a={-20} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.3 }}>
      Square side 12. Three points cut diagonal BD into 4 equal parts. P is nearest B. What is AP?
    </Cd>
    <PauseWrap scene={scene} x={1490} y={640} k={0.8} />
  </Bg>
);
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const m = VT;
  const end4 = a(4, 0.97);
  const Pv: Pt = [9, 3];
  const Fv: Pt = [9, 0];
  return (
    <Bg>
      <Stage>
        <Grid m={m} a={-20} n={12} />
        <Pg m={m} pts={[[0, 0], [12, 0], [12, 12], [0, 12]]} color={DARK} w={7} />
        <Sg m={m} a={[12, 0]} b={[0, 12]} color={VIO} w={9} />
        <Ar m={m} a={[12, 0]} b={Fv} color={AMB} p={ease(f, a(0, 0.35), 16)} w={8} />
        <Ar m={m} a={Fv} b={Pv} color={BLU} p={ease(f, a(0, 0.65), 16)} w={8} />
        <G a={a(1, 0.4)}>
          <Pg m={m} pts={[[0, 0], Fv, Pv]} color={GRN} fill={GRN} fo={0.15} w={4} />
          <RA m={m} v={Fv} q={[0, 0]} r={Pv} s={22} />
        </G>
        <Sg m={m} a={[0, 0]} b={Pv} color={GRN} w={9} dash="16 12" o={ease(f, a(1, 0.3), 10)} />
        <G a={a(1, 0.3)}>
          <Dt m={m} p={Pv} color={GRN} r={14} />
        </G>
        <Confetti x={1560} y={780} start={end4 - 24} seed={9} />
      </Stage>
      <Lb x={m([0, 0])[0] - 34} y={m([0, 0])[1] + 30} size={52}>A</Lb>
      <Lb x={m([12, 0])[0] + 34} y={m([12, 0])[1] + 30} size={52}>B</Lb>
      <Lb x={m([12, 12])[0] + 34} y={m([12, 12])[1] - 30} size={52}>C</Lb>
      <Lb x={m([0, 12])[0] - 34} y={m([0, 12])[1] - 30} size={52}>D</Lb>
      <Lb x={m([10.5, 0])[0]} y={m([10.5, 0])[1] + 44} a={a(0, 0.35)} color={AMB} size={48}>3</Lb>
      <Lb x={m([9, 1.5])[0] + 34} y={m([9, 1.5])[1]} a={a(0, 0.65)} color={BLU} size={48}>3</Lb>
      <Lb x={m(Pv)[0] + 28} y={m(Pv)[1] - 40} a={a(1, 0.3)} anchor="l" color={GRN} size={48} bg tex={'\\mathrm{P}\\ (9,\\,3)'} />
      <Lb x={m([4.5, 0])[0]} y={m([4.5, 0])[1] + 50} a={a(2, 0.15)} color={AMB} size={48} bg>9</Lb>
      <Tg x={PX + 120} y={170} a={a(0, 0.2)} size={46}>3 left, 3 up</Tg>
      <Rw x={PX + 120} y={290} a={a(2, 0.4)} tex={'\\mathrm{AP}^2 = 9^2 + 3^2'} />
      <Rw x={PX + 120} y={390} a={a(2, 0.7)} tex={'= 81 + 9 = 90'} />
      <Rw x={PX + 120} y={490} a={a(3, 0.15)} tex={'\\mathrm{AP} = \\sqrt{9 \\times 10} = \\sqrt9 \\times \\sqrt{10}'} size={52} />
      <Badge x={PX + 120} y={610} start={a(4, 0.5)} tex={'3\\sqrt{10}'} size={100} />
      <Chime at={end4} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const m = GM;
  const fl = pulse(f, a(2, 0.3), 45);
  return (
    <Bg>
      <Stage>
        <Grid m={m} a={-20} />
        <Pg m={m} pts={SQ} color={DARK} w={7} />
        <Sg m={m} a={P.B} b={P.D} color={VIO} w={9} />
        <G a={a(0, 0.15)} b={a(1, 0)}>
          <Pg m={m} pts={[P.B, P.P, P.F]} color={AMB} fill={AMB} fo={0.3} w={5} />
        </G>
        <G a={a(1, 0.1)}>
          <Pg m={m} pts={[P.A, P.F, P.P]} color={GRN} fill={GRN} fo={0.25} w={5} />
        </G>
        <Sg m={m} a={P.A} b={P.P} color={GRN} w={10} dash="16 12" />
        <G a={a(2, 0.1)}>
          <Sg m={m} a={P.A} b={P.Q} color={GRN} w={10 + 6 * fl} dash="16 12" />
        </G>
        <Dt m={m} p={P.P} color={VIO} r={14} />
        <Dt m={m} p={P.Q} color={VIO} r={14} o={ease(f, a(2, 0.05), 10)} />
      </Stage>
      <VL m={m} names="ABCD" />
      <Lb x={m(P.P)[0] + 36} y={m(P.P)[1] - 34} color={VIO} size={52}>P</Lb>
      <Lb x={m(P.Q)[0] + 36} y={m(P.Q)[1] - 34} a={a(2, 0.05)} color={VIO} size={52}>Q</Lb>
      <Lb x={m([5, 0])[0] - 36} y={m([5, 0])[1] + 46} a={a(0, 0.5)} b={a(1, 0)} color={AMB} size={48}>1/3 across</Lb>
      <Lb x={m([4, 1])[0] - 12} y={m([4, 1])[1] + 44} anchor="r" a={a(0, 0.65)} b={a(1, 0)} color={AMB} size={48}>1/3 up</Lb>
      <Lb x={m([2, 0])[0]} y={m([2, 0])[1] + 52} a={a(1, 0.3)} color={GRN} size={48} bg>4</Lb>
      <Lb x={m([4, 1])[0] - 36} y={m([4, 1])[1]} a={a(1, 0.4)} color={GRN} size={48} bg>2</Lb>
      <Tg x={PX} y={200} a={a(0, 0.2)} color={AMB} size={48}>one third of the diagonal</Tg>
      <Rw y={320} a={a(0, 0.5)} b={a(1, 0)} tex={'\\dfrac13\\text{ along}\\;\\to\\;\\dfrac13\\text{ across, }\\dfrac13\\text{ up}'} size={50} />
      <Rw y={320} a={a(1, 0.4)} tex={'\\text{4 across, 2 up: Pythagoras}'} size={54} />
      <Rw y={440} a={a(2, 0.2)} tex={'\\mathrm{AQ} = \\;?'} size={64} color={GRN} />
      <SignOff start={a(2, 0.8)} text="See you next time!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-walk': SolWalk,
  'sol1-dist': SolDist,
  sol2: Sol2,
  traps: Traps,
  variant: VarScene,
  try2: Try2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the off-scale square, BD with its ticks, dashed AP and "?" ----------
export const Thumb: React.FC = () => {
  const m = mk(110, 500, 84, 70);
  const q = m([2, 0.9]);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Find the', <span key="a" style={{ color: ERR }}>dashed line</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        <Pg m={m} pts={SQ} color={DARK} w={9} />
        <Sg m={m} a={P.B} b={P.D} color={VIO} w={11} />
        {[1 / 6, 1 / 2, 5 / 6].map((t) => <PT key={t} m={m} a={P.B} b={P.D} t={t} color={VIO} len={20} />)}
        <Sg m={m} a={P.A} b={P.P} color={ERR} w={13} dash="20 14" />
        <Dt m={m} p={P.P} color={VIO} r={15} />
        <Dt m={m} p={P.Q} color={VIO} r={15} />
        <text x={q[0] - 14} y={q[1] - 44} fill={ERR} fontSize={90} fontWeight={900} textAnchor="middle" fontFamily="inherit">?</text>
        <text x={m([3, 0])[0]} y={m([3, 0])[1] + 62} fill={C.ink} fontSize={64} fontWeight={900} textAnchor="middle" fontFamily="inherit">6</text>
      </svg>
    </ThumbFrame>
  );
};
