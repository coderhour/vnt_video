import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at as L, type SceneComponent, type Scene, type Timeline, Explainer } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Poly } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer, Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-taxicab-ten-blocks';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = '#7b61ff';
const BLU = C.blue;
const ORG = '#ff8a1f';
const GRN = C.primary;
const AMB = C.amber;
const RED = C.red;
const GREY = '#8a91a0';

type Pt = [number, number];
type Geo = { u: number; ox: number; oy: number; x0: number; x1: number; y0: number; y1: number };
const GM: Geo = { u: 90, ox: 380, oy: 560, x0: -3, x1: 7, y0: -3, y1: 5 };
const GT: Geo = { u: 66, ox: 340, oy: 520, x0: -3, x1: 7, y0: -4, y1: 6 };
const GV: Geo = { u: 80, ox: 340, oy: 640, x0: -3, x1: 8, y0: -2, y1: 6 };

// ---- pieces (maths coordinates)
const RECT: Pt[] = [[0, 0], [4, 0], [4, 2], [0, 2]];
const TOP: Pt[] = [[0, 2], [4, 2], [4, 4], [0, 4]];
const BOT: Pt[] = [[0, -2], [4, -2], [4, 0], [0, 0]];
const LEFT: Pt[] = [[-2, 0], [0, 0], [0, 2], [-2, 2]];
const RIGHT: Pt[] = [[4, 0], [6, 0], [6, 2], [4, 2]];
const TRI: Pt[][] = [[[4, 2], [6, 2], [4, 4]], [[0, 2], [-2, 2], [0, 4]], [[0, 0], [-2, 0], [0, -2]], [[4, 0], [6, 0], [4, -2]]];
const OCT: Pt[] = [[0, -2], [4, -2], [6, 0], [6, 2], [4, 4], [0, 4], [-2, 2], [-2, 0]];
const BOX: Pt[] = [[-2, -2], [6, -2], [6, 4], [-2, 4]];
const BOXTRI: Pt[][] = [[[6, 4], [6, 2], [4, 4]], [[-2, 4], [-2, 2], [0, 4]], [[-2, -2], [-2, 0], [0, -2]], [[6, -2], [6, 0], [4, -2]]];
const BOXSQ: Pt[][] = [[[4, 2], [6, 2], [6, 4], [4, 4]], [[-2, 2], [0, 2], [0, 4], [-2, 4]], [[-2, -2], [0, -2], [0, 0], [-2, 0]], [[4, -2], [6, -2], [6, 0], [4, 0]]];
const SQ: Pt[] = [[7, 1], [2, 6], [-3, 1], [2, -4]];
const LSOFT = 'rgba(12, 194, 129, 0.35)';

// ---- figure
type Fill = { pts: Pt[]; color: string; start: number; dur?: number; op?: number; line?: string; w?: number; dash?: boolean; end?: number; fall?: number };
type Path = { pts: Pt[]; color: string; start: number; dur?: number; w?: number; end?: number; head?: boolean; to?: Pt[]; m0?: number; md?: number; dash?: boolean };
type Dot = { p: Pt; color: string; start: number; end?: number; r?: number; label?: string; ld?: Pt; pulse?: number };
type Tx = { p: Pt; t: string; start: number; end?: number; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; pulse?: boolean };
type Mv = { pts: Pt[]; start: number; dur: number; color: string; end?: number; r?: number; label?: string };
type Zoom = { c: Pt; keys: [number, number][] };
type FigP = { g: Geo; fills?: Fill[]; paths?: Path[]; dots?: Dot[]; texts?: Tx[]; mvs?: Mv[]; zoom?: Zoom; ticks?: boolean; vlines?: { x: number; start: number; color: string; end?: number }[]; hlines?: { y: number; start: number; color: string; end?: number }[] };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const fo = (f: number, end?: number) => (end === undefined ? 1 : 1 - ease(f, end, 10));

const along = (pts: Pt[], t: number): Pt => {
  const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = segs.reduce((a, b) => a + b, 0) || 1;
  let d = Math.min(1, Math.max(0, t)) * total;
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i] || i === segs.length - 1) {
      const k = segs[i] === 0 ? 0 : Math.min(1, d / segs[i]);
      return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)];
    }
    d -= segs[i];
  }
  return pts[0];
};

const Fig: React.FC<FigP> = ({ g, fills = [], paths = [], dots = [], texts = [], mvs = [], zoom, ticks = true, vlines = [], hlines = [] }) => {
  const f = useCurrentFrame();
  const s = zoom ? interpolate(f, zoom.keys.map((k) => k[0]), zoom.keys.map((k) => k[1]), clamp) : 1;
  const zc: Pt = zoom ? [g.ox + zoom.c[0] * g.u, g.oy - zoom.c[1] * g.u] : [0, 0];
  const X = (x: number) => (zoom ? zc[0] + (g.ox + x * g.u - zc[0]) * s : g.ox + x * g.u);
  const Y = (y: number) => (zoom ? zc[1] + (g.oy - y * g.u - zc[1]) * s : g.oy - y * g.u);
  const P = (p: Pt): Pt => [X(p[0]), Y(p[1])];
  const halo = { stroke: C.bg, strokeWidth: 9, paintOrder: 'stroke' as const, strokeLinejoin: 'round' as const };
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {range(g.x1 - g.x0 + 1).map((i) => {
        const x = g.x0 + i;
        return <line key={`vx${i}`} x1={X(x)} x2={X(x)} y1={Y(g.y0)} y2={Y(g.y1)} stroke={x === 0 ? '#aab1c2' : C.line} strokeWidth={x === 0 ? 4 : 2} />;
      })}
      {range(g.y1 - g.y0 + 1).map((i) => {
        const y = g.y0 + i;
        return <line key={`hy${i}`} x1={X(g.x0)} x2={X(g.x1)} y1={Y(y)} y2={Y(y)} stroke={y === 0 ? '#aab1c2' : C.line} strokeWidth={y === 0 ? 4 : 2} />;
      })}
      {ticks &&
        range(g.x1 - g.x0 + 1).map((i) => {
          const x = g.x0 + i;
          return x === 0 ? null : <text key={`tx${i}`} x={X(x)} y={Y(0) + 30} fontSize={26} fontWeight={700} fill={C.muted} textAnchor="middle" fontFamily={NUNITO}>{x}</text>;
        })}
      {ticks &&
        range(g.y1 - g.y0 + 1).map((i) => {
          const y = g.y0 + i;
          return y === 0 ? null : <text key={`ty${i}`} x={X(0) - 12} y={Y(y) + 9} fontSize={26} fontWeight={700} fill={C.muted} textAnchor="end" fontFamily={NUNITO}>{y}</text>;
        })}
      {vlines.map((l, i) => <line key={`vl${i}`} x1={X(l.x)} x2={X(l.x)} y1={Y(g.y1)} y2={Y(g.y0)} stroke={l.color} strokeWidth={6} strokeDasharray="16 10" opacity={ease(f, l.start, 12) * fo(f, l.end)} />)}
      {hlines.map((l, i) => <line key={`hl${i}`} x1={X(g.x0)} x2={X(g.x1)} y1={Y(l.y)} y2={Y(l.y)} stroke={l.color} strokeWidth={6} strokeDasharray="16 10" opacity={ease(f, l.start, 12) * fo(f, l.end)} />)}
      {fills.map((q, i) => {
        const dy = q.fall === undefined ? 0 : ease(f, q.fall, 22) * 260;
        const o = (q.op ?? 0.25) / 0.25; // Poly fills at 0.16 by default; scale to the wanted opacity
        return (
          <g key={`f${i}`} transform={`translate(0 ${dy})`}>
            <Poly pts={q.pts.map(P)} progress={ease(f, q.start, q.dur ?? 20)} color={q.line ?? q.color} width={q.w ?? (q.line ? 7 : 0)} fill={q.color} fillOpacity={q.dash ? 0 : Math.min(1, 0.25 * o)} dashed={q.dash} opacity={fo(f, q.end) * (q.fall === undefined ? 1 : 1 - ease(f, q.fall + 8, 16))} />
          </g>
        );
      })}
      {paths.map((q, i) => {
        const m = q.to ? ease(f, q.m0 ?? 0, q.md ?? 20) : 0;
        const pts = q.pts.map((p, k) => (q.to ? ([lerp(p[0], q.to[k][0], m), lerp(p[1], q.to[k][1], m)] as Pt) : p)).map(P);
        const d = `M ${pts.map((p) => p.join(' ')).join(' L ')}`;
        const p = ease(f, q.start, q.dur ?? 20);
        if (p <= 0) return null;
        const a = pts[pts.length - 2];
        const b = pts[pts.length - 1];
        const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
        const hp = (k: number) => `${b[0] - 24 * Math.cos(ang + k)},${b[1] - 24 * Math.sin(ang + k)}`;
        return (
          <g key={`p${i}`} opacity={fo(f, q.end) * (q.dash ? p : 1)}>
            <path d={d} fill="none" stroke={q.color} strokeWidth={q.w ?? 9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={q.dash ? '14 12' : 1} strokeDashoffset={q.dash ? 0 : 1 - p} />
            {q.head && p > 0.95 && <polygon points={`${b[0]},${b[1]} ${hp(0.5)} ${hp(-0.5)}`} fill={q.color} />}
          </g>
        );
      })}
      {mvs.map((m, i) => {
        if (f < m.start || f > (m.end ?? 1e9) + 10) return null;
        const t = interpolate(f, [m.start, m.start + m.dur], [0, 1], clamp);
        const p = P(along(m.pts, t));
        return (
          <g key={`m${i}`} opacity={fo(f, m.end)}>
            <circle cx={p[0]} cy={p[1]} r={m.r ?? 17} fill={m.color} stroke="#fff" strokeWidth={4} />
            {m.label && <text x={p[0] + 24} y={p[1] - 22} fontSize={52} fontWeight={900} fill={m.color} fontFamily={NUNITO} {...halo}>{m.label}</text>}
          </g>
        );
      })}
      {dots.map((d, i) => {
        const sc = pop(f, d.start);
        if (sc <= 0) return null;
        const p = P(d.p);
        const t = d.pulse === undefined ? -1 : f - d.pulse;
        return (
          <g key={`d${i}`} opacity={fo(f, d.end)}>
            {t >= 0 && t < 60 && <circle cx={p[0]} cy={p[1]} r={20 + (t % 30) * 1.8} fill="none" stroke={d.color} strokeWidth={5} opacity={1 - (t % 30) / 30} />}
            <circle cx={p[0]} cy={p[1]} r={(d.r ?? 17) * sc} fill={d.color} stroke="#fff" strokeWidth={4} />
            {d.label && <text x={p[0] + (d.ld?.[0] ?? 28)} y={p[1] + (d.ld?.[1] ?? -22)} fontSize={52} fontWeight={900} fill={d.color} fontFamily={NUNITO} textAnchor="middle" {...halo}>{d.label}</text>}
          </g>
        );
      })}
      {texts.map((t, i) => {
        const o = ease(f, t.start, 10) * fo(f, t.end);
        if (o <= 0) return null;
        const p = P(t.p);
        const sc = t.pulse ? 1 + 0.18 * Math.sin((f - t.start) / 5) : 1;
        return (
          <text key={`t${i}`} x={p[0]} y={p[1]} opacity={o} fontSize={t.size ?? 44} fontWeight={900} fill={t.color ?? C.ink} textAnchor={t.anchor ?? 'middle'} dominantBaseline="middle" fontFamily={NUNITO} transform={`translate(${p[0]} ${p[1]}) scale(${sc}) translate(${-p[0]} ${-p[1]})`} {...halo}>
            {t.t}
          </text>
        );
      })}
    </svg>
  );
};

// ---- panel pieces
const Bx: React.FC<{ x: number; y: number; w: number; start: number; end?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, start, end, children, style }) => {
  const f = useCurrentFrame();
  const u = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 26, padding: '22px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontWeight: 700, ...style, opacity: (u.opacity as number) * fo(f, end), transform: u.transform }}>
      {children}
    </div>
  );
};

const PX = 1090;
const R: React.FC<{ y: number; start: number; end?: number; tex: string; color?: string; size?: number; x?: number }> = ({ y, start, end, tex, color = C.ink, size = 56, x = PX }) => {
  const f = useCurrentFrame();
  const u = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontWeight: 800, opacity: (u.opacity as number) * fo(f, end), transform: u.transform }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const OPTS = ['24', '32', '40', '48', '50'];
const Chips: React.FC<{ y: number; start: (i: number) => number; lit?: { i: number; a: number; b: number }[]; win?: number; strike?: Record<number, number>; x?: number }> = ({ y, start, lit = [], win, strike = {}, x = PX }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {OPTS.map((c, i) => {
        const l = lit.filter((q) => q.i === i).reduce((m, q) => Math.max(m, ease(f, q.a, 8) * (1 - ease(f, q.b, 8))), 0);
        const w = i === 2 && win !== undefined ? ease(f, win, 10) : 0;
        const st = strike[i] === undefined ? 0 : ease(f, strike[i], 10);
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), position: 'relative', background: w > 0 ? C.green : l > 0 ? `rgba(123,97,255,${0.12 + 0.2 * l})` : C.card, color: w > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 22px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', outline: l > 0 ? `4px solid ${PUR}` : 'none' }}>
            <span style={{ color: w > 0 ? '#fff' : C.muted, fontSize: 30, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
            {st > 0 && <div style={{ position: 'absolute', left: 8, right: 8, top: '50%', height: 6, background: RED, borderRadius: 3, transform: `scaleX(${st})`, transformOrigin: 'left' }} />}
          </div>
        );
      })}
    </div>
  );
};

const AB = (g: Geo, a: Pt = [0, 0], b: Pt = [4, 2], start = -5, pa?: number, pb?: number): Dot[] => [
  { p: a, color: PUR, start, r: 18, label: 'A', ld: [34, 46], pulse: pa },
  { p: b, color: BLU, start, r: 18, label: 'B', ld: [34, -26], pulse: pb },
];

const Call: React.FC<{ scene: Scene; i: number; t?: number; children: React.ReactNode; color?: string }> = ({ scene, i, t = 0.1, children, color }) => <Mark on={L(scene, i, t)}><span style={{ color }}>{children}</span></Mark>;

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const t = L(scene, 1, 0.1);
  const corners: Dot[] = SQ.map((p) => ({ p, color: RED, start: t, r: 16, pulse: t }));
  return (
    <>
      <Fig g={GT} dots={[...AB(GT), ...corners]} fills={[{ pts: SQ, color: RED, start: -20, dur: 1, op: 0.0, line: RED, dash: true, w: 8 }]} texts={[{ p: [2, 4.2], t: 'area 50?', start: -10, size: 48, color: RED }]} />
      <Bx x={1010} y={300} w={860} start={-5} style={{ textAlign: 'center' }}>
        <Tex tex="\text{to } A + \text{to } B \le 10" size={64} />
      </Bx>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <Fig
      g={GM}
      dots={AB(GM, [0, 0], [4, 2], -5, L(scene, 1, 0.1), L(scene, 1, 0.5))}
      paths={[{ pts: [[-2, 3.5], [1, 3.5], [1, 1.5]], color: GREY, start: L(scene, 0, 0.35), dur: 30, end: L(scene, 1, 0), head: true, w: 10 }]}
      texts={[
        { p: [-0.5, 4.05], t: '3 across', start: L(scene, 0, 0.5), end: L(scene, 1, 0), color: GREY, size: 40 },
        { p: [2.1, 2.5], t: '2 down', start: L(scene, 0, 0.6), end: L(scene, 1, 0), color: GREY, size: 40 },
        { p: [-0.2, 0.55], t: '(0, 0)', start: L(scene, 1, 0.15), color: PUR, size: 40, anchor: 'end' },
        { p: [4.25, 1.55], t: '(4, 2)', start: L(scene, 1, 0.55), color: BLU, size: 40, anchor: 'start' },
      ]}
    />
    <Bx x={1060} y={105} w={820} start={0}>
      <div style={{ fontSize: 36, lineHeight: 1.32 }}>
        The <Call scene={scene} i={0} t={0.2}>taxicab distance</Call> between <span style={{ whiteSpace: 'nowrap' }}>(a, b)</span> and <span style={{ whiteSpace: 'nowrap' }}>(c, d)</span> is <Tex tex="|a-c|+|b-d|" size={40} />. Let <span style={{ whiteSpace: 'nowrap' }}>A = (0, 0)</span> and <span style={{ whiteSpace: 'nowrap' }}>B = (4, 2)</span>. What is the <Call scene={scene} i={3} t={0.2}>area of the region</Call> of points P whose taxicab distances to A and to B <Call scene={scene} i={2} t={0.2}>add up to at most 10</Call>?
      </div>
    </Bx>
    <R y={470} start={L(scene, 2, 0.1)} tex="(P\to A)+(P\to B)\le 10" color={PUR} size={52} />
    <div style={{ position: 'absolute', left: PX, top: 560, ...fadeUp(useCurrentFrame(), L(scene, 3, 0.1)) }}>
      <Tex tex="\text{area}=\,?" size={56} />
      <UL on={L(scene, 3, 0.4)} />
    </div>
    <Chips y={700} start={(i) => L(scene, 4, 0.05 + i * 0.12)} lit={OPTS.map((_, i) => ({ i, a: L(scene, 4, 0.1 + i * 0.17), b: L(scene, 4, 0.1 + i * 0.17 + 0.17) }))} />
  </>
);
const UL: React.FC<{ on: number }> = ({ on }) => <div style={{ height: 8, borderRadius: 4, background: GRN, width: 330 * ease(useCurrentFrame(), on, 14), marginTop: -4 }} />;

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Fig
      g={GM}
      dots={[...AB(GM), { p: [5, 1], color: ORG, start: -5, r: 19, label: 'P', ld: [30, -24] }]}
      paths={[
        { pts: [[5, 0.92], [0.08, 0.92], [0.08, 0]], color: PUR, start: L(scene, 0, 0.3), dur: 50, head: true },
        { pts: [[5, 1.08], [4, 1.08], [4, 2]], color: BLU, start: L(scene, 1, 0.1), dur: 30, head: true },
      ]}
      texts={[{ p: [5.9, 0.4], t: '✓', start: L(scene, 2, 0.15), color: C.green, size: 80 }]}
    />
    <R y={150} start={L(scene, 0, 0.55)} tex="\text{P to A: } 5+1=6" color={PUR} />
    <R y={280} start={L(scene, 1, 0.3)} tex="\text{P to B: } 1+1=2" color={BLU} />
    <R y={410} start={L(scene, 2, 0.1)} tex="6+2=8\le 10\ \checkmark" color={C.green} size={60} />
    <Bx x={PX} y={570} w={780} start={L(scene, 2, 0.5)}><div style={{ fontSize: 44 }}>Area of <b>ALL</b> such points = <b>?</b></div></Bx>
  </>
);

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig g={GM} dots={AB(GM)} />
    <Countdown scene={scene} seconds={5} x={1650} y={350} tick={TICK} />
    <R y={600} start={4} tex="(P\to A)+(P\to B)\le 10" size={46} />
    <R y={670} start={6} tex="\text{area}=\,?" size={46} />
    <Chips y={750} start={(i) => 8 + i * 3} />
  </>
);

// ============================================================ sol1-inside
const Inside: SceneComponent = ({ scene }) => {
  const a = L(scene, 2, 0.15);
  const m = L(scene, 3, 0.1);
  const dur = scene.frames - L(scene, 4, 0.05) - 6;
  const loop: Pt[] = [[2.5, 1.5], [3.6, 0.5], [2, 0], [0.5, 0.6], [0, 1.6], [1.5, 2], [3.2, 1.2], [4, 0.5], [3, 2], [1, 1], [2.5, 1.5]];
  return (
    <>
      <Fig
        g={GM}
        dots={[...AB(GM), { p: [2.5, 1.5], color: ORG, start: a, end: L(scene, 4, 0), r: 18, label: 'P', ld: [24, -24] }]}
        fills={[{ pts: RECT, color: GRN, start: L(scene, 1, 0.3), dur: 30, op: 0.22, line: GRN, w: 8 }]}
        paths={[
          { pts: [[0, 0], [2.5, 0]], color: PUR, start: a + 4, dur: 14, to: [[0, -0.85], [2.5, -0.85]], m0: m, md: 24, end: L(scene, 4, 0.8) },
          { pts: [[2.5, 0], [2.5, 1.5]], color: PUR, start: a + 18, dur: 12, to: [[4.5, 0], [4.5, 1.5]], m0: m, md: 24, end: L(scene, 4, 0.8) },
          { pts: [[2.5, 1.5], [4, 1.5]], color: BLU, start: a + 34, dur: 14, to: [[2.5, -0.85], [4, -0.85]], m0: m, md: 24, end: L(scene, 4, 0.8) },
          { pts: [[4, 1.5], [4, 2]], color: BLU, start: a + 48, dur: 8, to: [[4.5, 1.5], [4.5, 2]], m0: m, md: 24, end: L(scene, 4, 0.8) },
        ]}
        texts={[
          { p: [2, -0.45], t: '4', start: L(scene, 1, 0.5), end: m, color: GRN, size: 52 },
          { p: [4.45, 1], t: '2', start: L(scene, 1, 0.6), end: m, color: GRN, size: 52 },
          { p: [1.2, 0.58], t: 'area 8', start: L(scene, 1, 0.75), end: a, color: GRN, size: 46 },
          { p: [1.25, -1.4], t: '4 across', start: m + 24, end: L(scene, 4, 0.8), color: PUR, size: 44 },
          { p: [5.0, 1.0], t: '2 up', start: m + 24, end: L(scene, 4, 0.8), color: BLU, size: 44, anchor: 'start' },
        ]}
        mvs={[{ pts: loop, start: L(scene, 4, 0.05), dur: Math.max(60, dur), color: ORG, label: 'P' }]}
      />
      <R y={150} start={L(scene, 1, 0.5)} tex="\text{area}=4\times 2=8" color={GRN} size={56} />
      <R y={300} start={L(scene, 3, 0.55)} tex="4+2=6" size={64} />
      <R y={450} start={L(scene, 4, 0.05)} tex="\text{total}=6" color={C.primary} size={72} />
    </>
  );
};

// ============================================================ sol1-step
const Step: SceneComponent = ({ scene }) => {
  const arrows: Path[] = [
    { pts: [[2, 2], [2, 3]], color: AMB, start: L(scene, 2, 0.1), dur: 14, head: true },
    { pts: [[2, 0], [2, -1]], color: AMB, start: L(scene, 2, 0.2), dur: 14, head: true },
    { pts: [[0, 1], [-1, 1]], color: AMB, start: L(scene, 2, 0.3), dur: 14, head: true },
    { pts: [[4, 1], [5, 1]], color: AMB, start: L(scene, 2, 0.4), dur: 14, head: true },
  ].map((p) => ({ ...p, end: L(scene, 3, 0.1) }) as Path);
  return (
    <>
      <Fig
        g={GM}
        dots={[...AB(GM), { p: [4.5, 1], color: ORG, start: L(scene, 3, 0), r: 18 }]}
        fills={[{ pts: RECT, color: GRN, start: -30, dur: 1, op: 0.22, line: GRN, w: 8 }]}
        mvs={[{ pts: [[4, 1], [5, 1]], start: L(scene, 0, 0.5), dur: 24, color: ORG, end: L(scene, 2, 0) }]}
        paths={arrows}
        texts={[
          { p: [5.3, 0.5], t: '+1 to A', start: L(scene, 1, 0.1), end: L(scene, 2, 0), color: PUR, size: 42, anchor: 'start' },
          { p: [5.3, 1.5], t: '+1 to B', start: L(scene, 1, 0.3), end: L(scene, 2, 0), color: BLU, size: 42, anchor: 'start' },
          { p: [2.6, 2.5], t: '+2', start: L(scene, 2, 0.15), end: L(scene, 3, 0.1), color: AMB, size: 52 },
          { p: [1.4, -0.75], t: '+2', start: L(scene, 2, 0.25), end: L(scene, 3, 0.1), color: AMB, size: 52 },
          { p: [-0.5, 1.5], t: '+2', start: L(scene, 2, 0.35), end: L(scene, 3, 0.1), color: AMB, size: 52 },
          { p: [4.5, 0.45], t: '+2', start: L(scene, 2, 0.45), end: L(scene, 3, 0.1), color: AMB, size: 52 },
          { p: [4.6, 0.4], t: 'half step: +1', start: L(scene, 3, 0.3), color: AMB, size: 44, anchor: 'start' },
        ]}
      />
      <R y={150} start={L(scene, 0, 0.1)} end={L(scene, 4, 0)} tex="\text{total } 6" size={60} />
      <R y={280} start={L(scene, 1, 0.55)} end={L(scene, 4, 0)} tex="6+2=8" size={60} />
      <R y={410} start={L(scene, 2, 0.5)} end={L(scene, 4, 0)} tex="\text{each step out: } +2" color={AMB} size={54} />
      <R y={540} start={L(scene, 3, 0.45)} end={L(scene, 4, 0)} tex="\text{half a step: total } 7" size={54} />
      <R y={190} start={L(scene, 4, 0.1)} tex="10-6=4\ \text{spare}" size={64} />
      <R y={330} start={L(scene, 4, 0.55)} tex="4\div 2=2\ \text{steps}" color={C.primary} size={64} />
    </>
  );
};

// ============================================================ sol1-strips
const Strips: SceneComponent = ({ scene }) => (
  <>
    <Fig
      g={GM}
      dots={AB(GM)}
      fills={[
        { pts: RECT, color: GRN, start: -30, dur: 1, op: 0.3, line: GRN, w: 8 },
        { pts: TOP, color: GRN, start: L(scene, 0, 0.15), dur: 30, op: 0.14, line: GRN, w: 5 },
        { pts: BOT, color: GRN, start: L(scene, 1, 0.1), dur: 30, op: 0.14, line: GRN, w: 5 },
        { pts: LEFT, color: GRN, start: L(scene, 2, 0.1), dur: 24, op: 0.14, line: GRN, w: 5 },
        { pts: RIGHT, color: GRN, start: L(scene, 2, 0.3), dur: 24, op: 0.14, line: GRN, w: 5 },
      ]}
      texts={[
        { p: [2, 3], t: '8', start: L(scene, 0, 0.6), color: GRN, size: 56 },
        { p: [2, -1], t: '8', start: L(scene, 1, 0.6), color: GRN, size: 56 },
        { p: [-1, 1], t: '4', start: L(scene, 2, 0.6), color: GRN, size: 56 },
        { p: [5, 1], t: '4', start: L(scene, 2, 0.8), color: GRN, size: 56 },
        ...[[5, 3], [-1, 3], [-1, -1], [5, -1]].map((p) => ({ p: p as Pt, t: '?', start: L(scene, 3, 0.45), color: AMB, size: 80, pulse: true })),
      ]}
    />
    <R y={130} start={L(scene, 0, 0.5)} tex="4\times 2=8" />
    <R y={240} start={L(scene, 1, 0.5)} tex="8+8=16" />
    <R y={350} start={L(scene, 2, 0.35)} tex="2\times 2=4\ \text{each}" />
    <R y={460} start={L(scene, 2, 0.75)} tex="4+4=8" />
    <R y={600} start={L(scene, 3, 0.2)} tex="8+16+8=32" color={C.primary} size={68} />
  </>
);

// ============================================================ sol1-corners
const Corners: SceneComponent = ({ scene }) => {
  const z: Zoom = { c: [5, 3], keys: [[0, 1], [L(scene, 0, 0.4), 1.5], [L(scene, 4, 0.55), 1.5], [L(scene, 4, 0.55) + 26, 1]] };
  const t2 = [L(scene, 2, 0.1), L(scene, 2, 0.4), L(scene, 2, 0.7)];
  const t3 = L(scene, 3, 0.35);
  const t4 = L(scene, 4, 0.3);
  return (
    <>
      <Fig
        g={GM}
        zoom={z}
        dots={[
          ...AB(GM),
          { p: [6, 2], color: ORG, start: t2[0], r: 14, label: undefined },
          { p: [5, 3], color: ORG, start: t2[1], r: 14 },
          { p: [4, 4], color: ORG, start: t2[2], r: 14 },
        ]}
        fills={[
          { pts: RECT, color: GRN, start: -30, dur: 1, op: 0.3, line: GRN, w: 8 },
          { pts: TOP, color: GRN, start: -30, dur: 1, op: 0.14, line: GRN, w: 5 },
          { pts: BOT, color: GRN, start: -30, dur: 1, op: 0.14, line: GRN, w: 5 },
          { pts: LEFT, color: GRN, start: -30, dur: 1, op: 0.14, line: GRN, w: 5 },
          { pts: RIGHT, color: GRN, start: -30, dur: 1, op: 0.14, line: GRN, w: 5 },
          { pts: [[4, 2], [6, 2], [6, 4], [4, 4]], color: AMB, start: L(scene, 0, 0.3), dur: 1, dash: true, line: AMB, w: 6, end: t3 },
          { pts: TRI[0], color: AMB, start: t3 + 14, dur: 24, op: 0.4, line: AMB, w: 5 },
          { pts: TRI[1], color: AMB, start: t4 + 6, dur: 20, op: 0.4, line: AMB, w: 5 },
          { pts: TRI[2], color: AMB, start: t4 + 12, dur: 20, op: 0.4, line: AMB, w: 5 },
          { pts: TRI[3], color: AMB, start: t4 + 18, dur: 20, op: 0.4, line: AMB, w: 5 },
        ]}
        paths={[
          { pts: [[4, 2], [5, 2], [5, 3]], color: ORG, start: L(scene, 1, 0.1), dur: 30, w: 8, head: true, end: t2[0] },
          { pts: [[6, 2], [4, 4]], color: AMB, start: t3, dur: 18, w: 8 },
        ]}
        mvs={[{ pts: [[4, 2], [5, 2], [5, 3]], start: L(scene, 0, 0.55), dur: 36, color: ORG, end: L(scene, 1, 0.9), label: 'P' }]}
        texts={[
          { p: [5.9, 1.55], t: 'total 10', start: t2[0] + 4, end: L(scene, 4, 0.5), color: ORG, size: 40, anchor: 'end' },
          { p: [5.15, 3.45], t: 'total 10', start: t2[1] + 4, end: L(scene, 4, 0.5), color: ORG, size: 40, anchor: 'start' },
          { p: [4.1, 4.5], t: 'total 10', start: t2[2] + 4, end: L(scene, 4, 0.5), color: ORG, size: 40, anchor: 'start' },
        ]}
      />
      <R y={150} start={L(scene, 1, 0.2)} end={t4} tex="\text{right}+\text{up}\le 2" color={AMB} size={60} />
      <R y={270} start={L(scene, 2, 0.5)} end={t4} tex="2+0,\ 1+1,\ 0+2" size={56} />
      <R y={150} start={L(scene, 4, 0.1)} tex="\dfrac{2\times 2}{2}=2" size={64} />
      <R y={330} start={L(scene, 4, 0.55)} tex="4\times 2=8" color={AMB} size={64} />
      <R y={470} start={L(scene, 5, 0.3)} tex="32+8=40" color={C.primary} size={72} />
      <Chips y={700} start={(i) => L(scene, 5, 0.02 + i * 0.05)} win={L(scene, 5, 0.97)} />
      <Answer x={1700} y={410} value="C" start={L(scene, 5, 1)} chime={CHIME} />
      <Confetti x={1700} y={410} start={L(scene, 5, 1)} seed={7} />
    </>
  );
};

// ============================================================ sol2-box
const SBox: SceneComponent = ({ scene }) => {
  return (
    <>
      <Fig
        g={GM}
        dots={AB(GM)}
        hlines={[{ y: 0, start: L(scene, 1, 0.1), color: PUR, end: L(scene, 2, 0) }, { y: 2, start: L(scene, 1, 0.3), color: BLU, end: L(scene, 2, 0) }]}
        vlines={[{ x: -2, start: L(scene, 3, 0.55), color: GRN }, { x: 6, start: L(scene, 3, 0.7), color: GRN }]}
        fills={[{ pts: BOX, color: GRN, start: L(scene, 4, 0.7), dur: 30, op: 0.12, line: GRN, w: 7 }]}
        paths={[
          { pts: [[0, -1], [4, -1]], color: GREY, start: L(scene, 2, 0.5), dur: 14, end: L(scene, 3, 0.3), w: 8 },
          { pts: [[-2.5, 0], [-2.5, 2]], color: GREY, start: L(scene, 1, 0.3), dur: 14, end: L(scene, 2, 0), w: 8 },
        ]}
        texts={[
          { p: [2, -1.55], t: '4 needed', start: L(scene, 2, 0.55), end: L(scene, 3, 0.3), color: GREY, size: 40 },
          { p: [-2.3, 1], t: '2 apart', start: L(scene, 1, 0.35), end: L(scene, 2, 0), color: GREY, size: 40, anchor: 'start' },
          { p: [-2, -2.6], t: 'x = −2', start: L(scene, 3, 0.6), color: GRN, size: 40 },
          { p: [6, -2.6], t: 'x = 6', start: L(scene, 3, 0.75), color: GRN, size: 40 },
          { p: [-2.5, 4], t: 'y = 4', start: L(scene, 4, 0.5), color: GRN, size: 40, anchor: 'end' },
          { p: [-2.5, -2], t: 'y = −2', start: L(scene, 4, 0.35), color: GRN, size: 40, anchor: 'end' },
        ]}
      />
      <R y={120} start={L(scene, 0, 0.65)} tex="\text{across: } |x|+|x-4|" color={PUR} size={54} />
      <R y={220} start={L(scene, 0, 0.8)} tex="\text{up-down: } |y|+|y-2|" color={BLU} size={54} />
      <R y={360} start={L(scene, 1, 0.5)} end={L(scene, 2, 0)} tex="\text{up-down}\ge 2" size={60} />
      <R y={360} start={L(scene, 2, 0.3)} end={L(scene, 3, 0)} tex="\text{across}\le 10-2=8" size={58} />
      <R y={470} start={L(scene, 2, 0.8)} end={L(scene, 3, 0)} tex="8-4=4\ \text{extra}" color={AMB} size={58} />
      <R y={360} start={L(scene, 3, 0.1)} end={L(scene, 4, 0)} tex="4\div 2=2\ \text{steps}" size={58} />
      <R y={470} start={L(scene, 3, 0.55)} end={L(scene, 4, 0)} tex="-2\le x\le 6" color={GRN} size={62} />
      <R y={360} start={L(scene, 4, 0.1)} tex="\text{up-down}\le 10-4=6" size={54} />
      <R y={580} start={L(scene, 4, 0.3)} tex="6-2=4\ \text{extra, } 2\ \text{steps}" size={54} />
      <R y={690} start={L(scene, 4, 0.5)} tex="-2\le y\le 4" color={GRN} size={62} />
    </>
  );
};

// ============================================================ sol2-trim
const Trim: SceneComponent = ({ scene }) => {
  const w0 = L(scene, 3, 0.05);
  return (
    <>
      <Fig
        g={GM}
        dots={[
          ...AB(GM),
          { p: [6, 4], color: RED, start: L(scene, 1, 0.1), r: 16, end: L(scene, 2, 0) },
          { p: [6, 2], color: ORG, start: L(scene, 2, 0.3), r: 15 },
          { p: [4, 4], color: ORG, start: L(scene, 2, 0.6), r: 15 },
        ]}
        fills={[
          { pts: BOX, color: GRN, start: -30, dur: 1, op: 0.1, line: GRN, w: 7 },
          ...BOXTRI.map((p, i): Fill => ({ pts: p, color: RED, start: L(scene, 4, 0.05 + i * 0.1), dur: 10, op: 0.35, line: RED, w: 4, fall: L(scene, 4, 0.2 + i * 0.12) + 10 })),
          { pts: OCT, color: GRN, start: L(scene, 4, 0.8), dur: 20, op: 0.18, line: GRN, w: 8 },
        ]}
        paths={[
          { pts: [[6, 2], [5, 2], [5, 3], [4, 3], [4, 4]], color: GREY, start: w0, dur: 50, w: 6, end: L(scene, 4, 0) },
          { pts: [[6, 2], [4, 4]], color: AMB, start: L(scene, 3, 0.65), dur: 16, w: 9, end: L(scene, 4, 0.9) },
        ]}
        mvs={[{ pts: [[6, 2], [5, 2], [5, 3], [4, 3], [4, 4]], start: w0, dur: 50, color: ORG, end: L(scene, 3, 0.65), r: 12 }]}
        texts={[
          { p: [6.2, 2], t: '8 + 2 = 10', start: L(scene, 2, 0.35), color: ORG, size: 40, anchor: 'start' },
          { p: [3.9, 4.5], t: '8 + 2 = 10', start: L(scene, 2, 0.65), color: ORG, size: 40, anchor: 'end' },
          { p: [6.2, 4.45], t: '14', start: L(scene, 1, 0.5), end: L(scene, 2, 0), color: RED, size: 48, anchor: 'start' },
        ]}
      />
      <R y={130} start={L(scene, 0, 0.5)} tex="8\times 6=48" size={66} />
      <R y={260} start={L(scene, 1, 0.3)} end={L(scene, 2, 0)} tex="\text{to A: } 6+4=10" color={PUR} size={54} />
      <R y={360} start={L(scene, 1, 0.5)} end={L(scene, 2, 0)} tex="\text{to B: } 2+2=4" color={BLU} size={54} />
      <R y={460} start={L(scene, 1, 0.75)} end={L(scene, 2, 0)} tex="14>10\ \times" color={RED} size={62} />
      <R y={430} start={L(scene, 3, 0.3)} end={L(scene, 4, 0)} tex="\text{left } {-2},\ \text{up } {+2}" color={AMB} size={56} />
      <R y={430} start={L(scene, 4, 0.5)} tex="48-4\times 2=48-8=40" color={C.primary} size={52} />
      <Bx x={PX} y={540} w={760} start={L(scene, 5, 0.1)}><div style={{ fontSize: 42 }}><b>Box:</b> quick to add up</div></Bx>
      <Bx x={PX} y={660} w={760} start={L(scene, 5, 0.55)}><div style={{ fontSize: 42 }}><b>Pieces:</b> shows why</div></Bx>
    </>
  );
};

// ============================================================ traps
const Card: React.FC<{ y: number; h: number; start: number; strike?: number; letter: string; children: React.ReactNode }> = ({ y, h, start, strike, letter, children }) => {
  const f = useCurrentFrame();
  const st = strike === undefined ? 0 : ease(f, strike, 12);
  return (
    <Bx x={990} y={y} w={890} start={start} style={{ height: h, boxSizing: 'border-box', padding: '12px 28px', display: 'flex', alignItems: 'center', gap: 24, border: st > 0 ? `4px solid ${RED}` : '4px solid transparent' }}>
      <div style={{ background: st > 0 ? RED : C.violet, color: '#fff', borderRadius: 16, width: 64, height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900, flex: 'none' }}>{letter}</div>
      <div style={{ flex: 1, opacity: 1 - 0.45 * st }}>{children}</div>
      {st > 0 && <div style={{ position: 'absolute', left: 20, right: 20, top: '50%', height: 7, background: RED, borderRadius: 4, transform: `scaleX(${st})`, transformOrigin: 'left' }} />}
    </Bx>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const e1 = L(scene, 1, 0);
  const faint: Fill = { pts: OCT, color: GRN, start: L(scene, 1, 0.3), dur: 20, op: 0.14, line: GRN, w: 5, end: L(scene, 2, 0) };
  const lit = (pts: Pt[], i: number, c = GRN): Fill => ({ pts, color: c, start: L(scene, i, 0.15), dur: 16, op: 0.32, line: c, w: 4, end: L(scene, i + 1, 0) });
  const dark = (pts: Pt[], i: number): Fill => ({ pts, color: '#6b7280', start: L(scene, i, 0.15), dur: 16, op: 0.3, line: '#6b7280', w: 4, end: L(scene, i + 1, 0) });
  return (
    <>
      <Fig
        g={GT}
        ticks={false}
        dots={[...AB(GT), { p: [7, 1], color: RED, start: L(scene, 1, 0.1), r: 15, end: L(scene, 2, 0) }]}
        fills={[
          { pts: SQ, color: RED, start: L(scene, 0, 0.1), dur: 1, op: 0, line: RED, dash: true, w: 7, end: L(scene, 2, 0) },
          faint,
          { pts: BOX, color: AMB, start: L(scene, 2, 0.15), dur: 20, op: 0.08, line: AMB, w: 6, end: L(scene, 3, 0) },
          ...BOXSQ.map((p) => ({ pts: p, color: AMB, start: L(scene, 2, 0.5), dur: 12, op: 0.35, line: AMB, w: 3, end: L(scene, 3, 0) }) as Fill),
          lit(RECT, 3), lit(TOP, 3), lit(BOT, 3), lit(LEFT, 3), lit(RIGHT, 3),
          ...TRI.map((p) => dark(p, 3)),
          lit(RECT, 4), lit(TOP, 4), lit(BOT, 4),
          dark(LEFT, 4), dark(RIGHT, 4),
        ]}
        paths={[{ pts: [[2, 1], [7, 1]], color: RED, start: L(scene, 0, 0.3), dur: 20, w: 7, end: L(scene, 2, 0) }]}
        texts={[
          { p: [4.5, 1.55], t: '5', start: L(scene, 0, 0.45), end: L(scene, 1, 0), color: RED, size: 52 },
          { p: [7.1, 1.6], t: '(7, 1)', start: L(scene, 1, 0.15), end: L(scene, 2, 0), color: RED, size: 48, anchor: 'start' },
        ]}
      />
      <Card y={95} h={150} start={L(scene, 0, 0.3)} strike={L(scene, 1, 0.85)} letter="E"><Tex tex="\dfrac{10\times 10}{2}=50" size={52} /></Card>
      <R y={258} x={1010} start={L(scene, 1, 0.25)} tex="\text{to A: } 7+1=8" color={PUR} size={50} />
      <R y={328} x={1010} start={L(scene, 1, 0.45)} tex="\text{to B: } 3+1=4" color={BLU} size={50} />
      <R y={398} x={1010} start={L(scene, 1, 0.65)} tex="8+4=12>10\ \times" color={RED} size={50} />
      <Card y={485} h={100} start={L(scene, 2, 0.25)} strike={L(scene, 2, 0.95)} letter="D"><Tex tex="32+4\times 4=48" size={52} /></Card>
      <Card y={600} h={100} start={L(scene, 3, 0.25)} strike={L(scene, 3, 0.95)} letter="B"><Tex tex="8+16+8=32" size={52} /></Card>
      <Card y={715} h={100} start={L(scene, 4, 0.25)} strike={L(scene, 4, 0.95)} letter="A"><Tex tex="8+16=24" size={52} /></Card>
    </>
  );
};

// ============================================================ variant
const VA: Pt = [1, 1];
const VB: Pt = [4, 3];
const VOCT: Pt[] = [[1, -2], [4, -2], [7, 1], [7, 3], [4, 6], [1, 6], [-2, 3], [-2, 1]];
const VRECT: Pt[] = [[1, 1], [4, 1], [4, 3], [1, 3]];
const VTOP: Pt[] = [[1, 3], [4, 3], [4, 6], [1, 6]];
const VBOT: Pt[] = [[1, -2], [4, -2], [4, 1], [1, 1]];
const VLEFT: Pt[] = [[-2, 1], [1, 1], [1, 3], [-2, 3]];
const VRIGHT: Pt[] = [[4, 1], [7, 1], [7, 3], [4, 3]];
const VTRI: Pt[][] = [[[4, 3], [7, 3], [4, 6]], [[1, 3], [-2, 3], [1, 6]], [[1, 1], [-2, 1], [1, -2]], [[4, 1], [7, 1], [4, -2]]];

const VariantQ: SceneComponent = ({ scene }) => (
  <>
    <Fig g={GV} dots={AB(GV, VA, VB, L(scene, 0, 0.5), L(scene, 0, 0.55), L(scene, 0, 0.75))} texts={[
      { p: [0.8, 1.5], t: '(1, 1)', start: L(scene, 0, 0.6), color: PUR, size: 40, anchor: 'end' },
      { p: [4.25, 2.5], t: '(4, 3)', start: L(scene, 0, 0.8), color: BLU, size: 40, anchor: 'start' },
    ]} />
    <Bx x={PX} y={120} w={780} start={L(scene, 0, 0.4)}><div style={{ fontSize: 56 }}>A = (1, 1), B = (4, 3)</div></Bx>
    <R y={300} start={L(scene, 1, 0.2)} tex="(P\to A)+(P\to B)\le 11" size={54} />
    <R y={420} start={L(scene, 2, 0.3)} tex="\text{area}=\,?" size={64} />
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Fig g={GV} dots={AB(GV, VA, VB)} />
    <Countdown scene={scene} seconds={5} x={1650} y={350} tick={TICK} />
    <Bx x={PX} y={585} w={780} start={4} style={{ padding: '10px 30px' }}><div style={{ fontSize: 46 }}>A = (1, 1), B = (4, 3)</div></Bx>
    <R y={710} start={6} tex="(P\to A)+(P\to B)\le 11" size={46} />
    <R y={765} start={8} tex="\text{area}=\,?" size={46} />
  </>
);

const VariantA: SceneComponent = ({ scene }) => {
  const t = L(scene, 2, 0.45);
  const sf = (pts: Pt[], s: number, d = 24): Fill => ({ pts, color: GRN, start: s, dur: d, op: 0.14, line: GRN, w: 5 });
  return (
    <>
      <Fig
        g={GV}
        dots={AB(GV, VA, VB)}
        fills={[
          { pts: VRECT, color: GRN, start: L(scene, 0, 0.25), dur: 28, op: 0.3, line: GRN, w: 8 },
          sf(VTOP, L(scene, 2, 0.12)), sf(VBOT, L(scene, 2, 0.2)), sf(VLEFT, t), sf(VRIGHT, t + 6),
          ...VTRI.map((p, i): Fill => ({ pts: p, color: AMB, start: L(scene, 3, 0.3 + i * 0.1), dur: 20, op: 0.4, line: AMB, w: 5 })),
          { pts: VOCT, color: GRN, start: L(scene, 3, 0.85), dur: 24, op: 0, line: GRN, w: 8 },
        ]}
        texts={[
          { p: [2.5, 2], t: '6', start: L(scene, 0, 0.5), color: GRN, size: 52 },
          { p: [2.5, 4.5], t: '9', start: L(scene, 2, 0.2), color: GRN, size: 52 },
          { p: [2.5, -1.2], t: '9', start: L(scene, 2, 0.28), color: GRN, size: 52 },
          { p: [-1.2, 2], t: '6', start: t + 4, color: GRN, size: 52 },
          { p: [5.5, 2], t: '6', start: t + 10, color: GRN, size: 52 },
        ]}
      />
      <R y={110} start={L(scene, 0, 0.3)} end={L(scene, 2, 0)} tex="3\times 2=6" size={56} />
      <R y={210} start={L(scene, 0, 0.7)} end={L(scene, 2, 0)} tex="\text{total inside: } 3+2=5" size={52} />
      <R y={330} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} tex="11-5=6\ \text{spare}" size={56} />
      <R y={430} start={L(scene, 1, 0.55)} end={L(scene, 2, 0)} tex="6\div 2=3\ \text{steps}" color={C.primary} size={56} />
      <R y={130} start={L(scene, 2, 0.2)} end={L(scene, 3, 0)} tex="3\times 3=9\ \text{each}" size={56} />
      <R y={230} start={t} end={L(scene, 3, 0)} tex="3\times 2=6\ \text{each}" size={56} />
      <R y={340} start={L(scene, 2, 0.8)} end={L(scene, 3, 0)} tex="9+9+6+6=30" color={C.primary} size={62} />
      <R y={170} start={L(scene, 3, 0.45)} end={L(scene, 4, 0)} tex="4\times\dfrac{3\times 3}{2}=18" color={AMB} size={62} />
      <R y={190} start={L(scene, 4, 0.1)} tex="6+30+18=54" color={C.primary} size={72} />
      <Bx x={PX} y={680} w={720} start={L(scene, 4, 0.6)}><Tex tex="\text{box: } 9\times 8-18=54\ \checkmark" size={46} /></Bx>
      <Answer x={1700} y={440} value="54" start={L(scene, 4, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glow = ease(f, L(scene, 0, 0.1), 14) * (1 - ease(f, L(scene, 1, 0), 10));
  const piece = (pts: Pt[], a: number, b: number, c: string, op = 0.4): Fill => ({ pts, color: c, start: a, dur: 14, op, line: c, w: 5, end: b });
  const s1 = [L(scene, 1, 0.02), L(scene, 1, 0.34), L(scene, 1, 0.66), L(scene, 2, 0)];
  return (
    <>
      <Fig
        g={GM}
        dots={AB(GM)}
        fills={[
          { pts: OCT, color: GRN, start: -30, dur: 1, op: 0.1, line: GRN, w: 6 },
          piece(RECT, L(scene, 0, 0.1), s1[1], GRN, 0.15 + 0.3 * glow),
          piece(RECT, s1[0], s1[1], GRN, 0.5),
          ...[TOP, BOT, LEFT, RIGHT].map((p) => piece(p, s1[1], s1[2], GRN, 0.4)),
          ...TRI.map((p) => piece(p, s1[2], s1[3], AMB, 0.5)),
        ]}
        paths={[{ pts: [[4, 1], [5, 1]], color: AMB, start: L(scene, 0, 0.5), dur: 16, head: true, end: L(scene, 1, 0), w: 10 }]}
        texts={[
          { p: [2, 1], t: 'total 6', start: L(scene, 0, 0.2), end: L(scene, 1, 0), color: GRN, size: 52 },
          { p: [5.0, 1.55], t: '+2', start: L(scene, 0, 0.6), end: L(scene, 1, 0), color: AMB, size: 56 },
        ]}
      />
      {[['rectangle', GRN], ['strips', GRN], ['corner triangles', AMB]].map(([n, c], i) => (
        <Bx key={n} x={PX} y={200 + i * 140} w={700} start={L(scene, 1, 0.02 + i * 0.32)} style={{ borderLeft: `14px solid ${c}`, fontSize: 52 }}>{n}</Bx>
      ))}
      <SignOff start={L(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-inside': Inside,
  'sol1-step': Step,
  'sol1-strips': Strips,
  'sol1-corners': Corners,
  'sol2-box': SBox,
  'sol2-trim': Trim,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: street grid, A (0,0), B (4,2), P (5,1) and its two right-angled routes. Hook "Where Can P Go?". No region, no answer. */
export const Thumb: React.FC = () => {
  const u = 90;
  const X = (x: number) => 25 + (x + 0.5) * u;
  const Y = (y: number) => 500 - (y + 0.6) * u;
  const route = (pts: Pt[]) => `M ${pts.map((p) => `${X(p[0])} ${Y(p[1])}`).join(' L ')}`;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Where Can', <span key="g">P <span style={{ color: RED }}>Go?</span></span>]}>
      <svg width={650} height={640} viewBox="0 0 650 640">
        {range(7).map((i) => <line key={`v${i}`} x1={X(i)} x2={X(i)} y1={Y(-0.6)} y2={Y(3.3)} stroke="#d5dae6" strokeWidth={5} />)}
        {range(4).map((i) => <line key={`h${i}`} x1={X(-0.5)} x2={X(6.3)} y1={Y(i)} y2={Y(i)} stroke="#d5dae6" strokeWidth={5} />)}
        <path d={route([[5, 0.9], [0.1, 0.9], [0.1, 0]])} fill="none" stroke={PUR} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
        <path d={route([[5, 1.1], [4, 1.1], [4, 2]])} fill="none" stroke={BLU} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={X(0)} cy={Y(0)} r={26} fill={PUR} stroke="#fff" strokeWidth={6} />
        <circle cx={X(4)} cy={Y(2)} r={26} fill={BLU} stroke="#fff" strokeWidth={6} />
        <circle cx={X(5)} cy={Y(1)} r={28} fill={ORG} stroke="#fff" strokeWidth={6} />
        <text x={X(0) - 36} y={Y(0) + 70} fontSize={72} fontWeight={900} fill={PUR} fontFamily={NUNITO} textAnchor="middle">A</text>
        <text x={X(4) + 6} y={Y(2) - 38} fontSize={72} fontWeight={900} fill={BLU} fontFamily={NUNITO} textAnchor="middle">B</text>
        <text x={X(5) + 20} y={Y(1) + 82} fontSize={72} fontWeight={900} fill={ORG} fontFamily={NUNITO} textAnchor="middle">P</text>
        <text x={325} y={Y(3.4) - 24} fontSize={68} fontWeight={900} fill={C.ink} fontFamily={NUNITO} textAnchor="middle">total ≤ 10</text>
      </svg>
    </ThumbFrame>
  );
};
