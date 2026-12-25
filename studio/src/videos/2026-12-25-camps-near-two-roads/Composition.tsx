import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import type { Timeline } from '../../lib/Explainer';

export const SLUG = '2026-12-25-camps-near-two-roads';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Map = (p: Pt) => Pt;
const mk = (ox: number, oy: number, k: number): Map => (p) => [ox + p[0] * k, oy - p[1] * k];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mid = (a: Pt, b: Pt): Pt => lerp(a, b, 0.5);
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const sh = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];

const P1 = '#7b61ff'; // first road
const P2 = '#2f80ed'; // second road
const AMB = '#f59e0b';
const GRN = C.primary;
const RED = '#ef4343';
const OKG = '#21c45d';

// ---------- drawing helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

/** Maths label (HTML overlay at pixel p; same 1920x1080 space as Stage). */
const Tx: React.FC<{ p: Pt; tex: string; size?: number; color?: string; o?: number }> = ({ p, tex, size = 48, color = C.ink, o = 1 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%,-50%)', opacity: o, whiteSpace: 'nowrap', textShadow: `0 0 6px ${C.bg}, 0 0 6px ${C.bg}, 0 0 6px ${C.bg}, 0 0 6px ${C.bg}` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 12, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} stroke="#fff" strokeWidth={3} />);

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 22 }) => {
  if (o <= 0) return null;
  const n = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward);
  const d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c = (i - (n - 1) / 2) * 16;
        const cx = mx + ux * c;
        const cy = my + uy * c;
        return <line key={i} x1={cx - uy * 18} y1={cy + ux * 18} x2={cx + uy * 18} y2={cy - ux * 18} />;
      })}
    </g>
  );
};

const Cross: React.FC<{ p: Pt; s?: number; o: number; w?: number }> = ({ p, s = 40, o, w = 14 }) => {
  if (o <= 0) return null;
  const e = s * o;
  return (
    <g stroke={RED} strokeWidth={w} strokeLinecap="round" opacity={Math.min(1, o * 3)}>
      <line x1={p[0] - s} y1={p[1] - s} x2={p[0] - s + 2 * e} y2={p[1] - s + 2 * e} />
      <line x1={p[0] + s} y1={p[1] - s} x2={p[0] + s - 2 * e} y2={p[1] - s + 2 * e} />
    </g>
  );
};

const Tent: React.FC<{ p: Pt; s?: number; o?: number }> = ({ p, s = 30, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <polygon points={`${p[0] - s},${p[1] + s * 0.7} ${p[0]},${p[1] - s} ${p[0] + s},${p[1] + s * 0.7}`} fill={GRN} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
      <polygon points={`${p[0] - s * 0.25},${p[1] + s * 0.7} ${p[0]},${p[1] - s * 0.1} ${p[0] + s * 0.25},${p[1] + s * 0.7}`} fill="#0a8f60" />
    </g>
  );

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 8;

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1020, size = 54, color = C.ink, out }) => {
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

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = OKG }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: 20, opacity: ease(f, start, 12) }} />;
};

const Lead: React.FC<{ x?: number; y: number; color?: string; start: number; out?: number; size?: number; w?: number; children: React.ReactNode }> = ({ x = 1020, y, color = C.violet, start, out, size = 44, w = 860, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return (
    <Text x={x} y={y} w={w} size={size} weight={900} color={color} style={{ ...s, opacity: o }}>
      {children}
    </Text>
  );
};

const Chip: React.FC<{ x: number; y: number; color: string; start: number; out?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, start, out, size = 44, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <Pill x={x} y={y} color={color} style={{ ...s, opacity: (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10)), fontSize: size }}>
      {children}
    </Pill>
  );
};

const CH = ['20', '24', '30', '36', '40'];
const Chs: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number; dy?: number; row?: boolean }> = ({ x, y, start, hl = 0, dy = 84, row = false }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH.map((c, i) => (
        <div key={c} style={{ position: 'absolute', left: row ? x + i * 176 : x + (i % 3) * 215, top: row ? y : y + Math.floor(i / 3) * dy, ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: row ? '10px 20px' : '10px 26px', fontSize: row ? 40 : 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', outline: hl > 0 && i === 2 ? `6px solid ${OKG}` : undefined }}>
          <span style={{ color: C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </>
  );
};

// ---------- geometry (maths coordinates, y up) ----------
type Geo = { m: number; d1: number; d2: number; k: number; ox: number; oy: number; ym: number };
const G: Geo = { m: 2, d1: 2, d2: 3, k: 60, ox: 520, oy: 470, ym: 6.2 };
const GV: Geo = { m: 3, d1: 3, d2: 4, k: 30, ox: 520, oy: 470, ym: 11.6 };
const gm = (g: Geo): Map => mk(g.ox, g.oy, g.k);
const hy = (g: Geo) => Math.sqrt(1 + g.m * g.m);
/** camp corner: s1 = side of the first road's lane, s2 = side of the second road's. */
const corner = (g: Geo, s1: number, s2: number): Pt => {
  const c1 = s1 * g.d1 * hy(g);
  const c2 = s2 * g.d2 * hy(g);
  const x = (c2 - c1) / (2 * g.m);
  return [x, g.m * x + c1];
};
const CORN: [number, number][] = [[-1, 1], [1, 1], [1, -1], [-1, -1]]; // R, T, L, B
const camps = (g: Geo): Pt[] => CORN.map(([a, b]) => corner(g, a, b));
const foot = (g: Geo, p: Pt, kind: 1 | 2): Pt => {
  const s = kind === 1 ? 1 : -1;
  const t = (p[0] + s * g.m * p[1]) / (1 + g.m * g.m);
  return [t, s * g.m * t];
};
/** point of a lane edge / road at height y (kind 1 = first road y = m x + c, kind 2 = y = -m x + c). */
const edgeAt = (g: Geo, kind: 1 | 2, c: number, y: number): Pt => [kind === 1 ? (y - c) / g.m : (c - y) / g.m, y];
const edge = (g: Geo, kind: 1 | 2, c: number, t = 1): [Pt, Pt] => {
  const m = gm(g);
  return [m(edgeAt(g, kind, c, -g.ym)), m(edgeAt(g, kind, c, -g.ym + 2 * g.ym * t))];
};
const unitv = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
const poly = (ps: Pt[]) => ps.map((q) => q.join(',')).join(' ');
const Z4 = [0, 0, 0, 0];

type FigP = {
  g?: Geo; real?: number; col?: number; axes?: number; rl?: number;
  l1e?: number; l1t?: number; l2e?: number; l2t?: number; dim1?: number;
  camps?: number[]; fill?: number; outline?: number; children?: React.ReactNode;
};
const Fig: React.FC<FigP> = ({ g = G, real = 0, col = 0, axes = 0, rl = 0, l1e = 0, l1t = 0, l2e = 0, l2t = 0, dim1 = 1, camps: co = Z4, fill = 0, outline = 0, children }) => {
  const m = gm(g);
  const h = hy(g);
  const cs = camps(g).map(m);
  const r1 = edge(g, 1, 0);
  const r2 = edge(g, 2, 0);
  const tint = (kind: 1 | 2, d: number, color: string, o: number) => {
    if (o <= 0) return null;
    const a = edge(g, kind, -d * h);
    const b = edge(g, kind, d * h);
    return <polygon points={poly([a[0], a[1], b[1], b[0]])} fill={color} fillOpacity={0.12 * o} />;
  };
  const edges = (kind: 1 | 2, d: number, color: string, t: number, o: number) =>
    t > 0 && o > 0
      ? [-1, 1].map((s) => {
          const e = edge(g, kind, s * d * h, t);
          return <Seg key={s} a={e[0]} b={e[1]} color={color} w={8} o={o} />;
        })
      : null;
  const top1 = m([(0.82 * g.ym) / g.m, 0.82 * g.ym]);
  const top2 = m([(-0.82 * g.ym) / g.m, 0.82 * g.ym]);
  return (
    <>
      {tint(1, g.d1, P1, l1t * dim1)}
      {tint(2, g.d2, P2, l2t)}
      {axes > 0 && (
        <g stroke="#b5bbc9" strokeWidth={4} opacity={axes}>
          <line x1={g.ox - 250} y1={g.oy} x2={g.ox + 260} y2={g.oy} />
          <line x1={g.ox} y1={g.oy - 390} x2={g.ox} y2={g.oy + 390} />
        </g>
      )}
      {real > 0 && (
        <>
          {[r1, r2].map((r, i) => <Seg key={i} a={r[0]} b={r[1]} color="#c4c9d4" w={46} o={real} />)}
          {[r1, r2].map((r, i) => <Seg key={i} a={r[0]} b={r[1]} color="#fff" w={5} o={real} dash="22 16" />)}
        </>
      )}
      {col > 0 && (
        <>
          <Seg a={r1[0]} b={r1[1]} color={P1} w={8} o={col} />
          <Seg a={r2[0]} b={r2[1]} color={P2} w={8} o={col} />
        </>
      )}
      {edges(1, g.d1, P1, l1e, dim1)}
      {edges(2, g.d2, P2, l2e, 1)}
      {rl > 0 && (
        <>
          <Lbl p={sh(top1, 100, 6)} text={`y = ${g.m}x`} color={P1} size={46} o={rl} />
          <Lbl p={sh(top2, -112, 6)} text={`y = −${g.m}x`} color={P2} size={46} o={rl} />
        </>
      )}
      <polygon points={poly(cs)} fill={AMB} fillOpacity={0.26 * fill} />
      {outline > 0 && <polygon points={poly(cs)} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" opacity={outline} />}
      {cs.map((p, i) => <Dot key={i} p={p} color={GRN} r={g.k < 40 ? 11 : 14} o={co[i]} />)}
      {children}
    </>
  );
};

// ---------- insets (own coordinate maps, zoomed) ----------
/** The walk triangle: O, P (-1, m), Q (1, m). v = progress of 6 stages. */
const WALK = (m: number, s: number): { M: Map } => ({ M: mk(520, 640, s) });
const Walk: React.FC<{ m: number; s: number; v: number[] }> = ({ m, s, v }) => {
  const { M } = WALK(m, s);
  const O = M([0, 0]);
  const P = M([-1, m]);
  const Q = M([1, m]);
  const t = (-1 + m * m) / (1 + m * m); // foot of P on OQ: t along (1,m)
  const Fm = M([t, m * t]);
  const yy = m + 0.6;
  const e1 = [M([-0.35, -0.35 * m]), M([yy / m, yy])];
  const e2 = [M([0.35, -0.35 * m]), M([-yy / m, yy])];
  const walkP = lerp(O, P, v[1]);
  const Hd = M([-1, 0]);
  return (
    <>
      <Seg a={e1[0] as Pt} b={e1[1] as Pt} color={P1} w={8} o={v[0]} />
      <Seg a={e2[0] as Pt} b={e2[1] as Pt} color={P2} w={8} o={v[0]} />
      {v[3] > 0 && <polygon points={poly([O, P, Q])} fill={GRN} fillOpacity={0.2 * v[3]} />}
      <Seg a={O} b={Hd} color={C.muted} w={6} o={v[1]} dash="12 10" />
      <Seg a={Hd} b={P} color={C.muted} w={6} o={v[1]} dash="12 10" />
      <Seg a={O} b={walkP} color={AMB} w={12} o={v[1]} />
      <Seg a={P} b={lerp(P, Q, v[2])} color={C.ink} w={8} o={v[2]} />
      <Seg a={O} b={M([0, m])} color={C.muted} w={6} o={v[3]} dash="12 10" />
      <Seg a={O} b={Q} color={P1} w={16} o={v[4] * 0.9} />
      <Seg a={P} b={Fm} color={AMB} w={12} o={v[5]} />
      <RightMark at={Fm} toward={P} along={Q} o={v[5]} s={20} />
      <Dot p={O} color={C.ink} r={12} />
      <Dot p={walkP} color={AMB} r={13} o={v[1]} />
      <Dot p={Q} color={P1} r={13} o={v[2]} />
      <Dot p={P} color={AMB} r={13} o={v[1] > 0.99 ? 1 : 0} />
      <Lbl p={sh(mid(O, Hd), 0, 36)} text="1" size={44} o={v[1] > 0.99 ? 1 : 0} color={C.ink} />
      <Lbl p={sh(mid(Hd, P), -34, 0)} text={String(m)} size={44} o={v[1] > 0.99 ? 1 : 0} color={C.ink} />
      <Lbl p={sh(mid(P, Q), 0, -36)} text="2" size={44} o={v[3]} color={C.ink} />
      <Lbl p={sh(M([0, m / 2]), 28, 0)} text={String(m)} size={44} o={v[3]} color={C.ink} />
      <Lbl p={sh(mid(P, Fm), -24, 32)} text="h" size={50} color={AMB} o={v[5]} />
    </>
  );
};
const WalkTx: React.FC<{ m: number; s: number; v: number[] }> = ({ m, s, v }) => {
  const { M } = WALK(m, s);
  const rt = m === 2 ? '\\sqrt5' : '\\sqrt{10}';
  const O = M([0, 0]);
  const P = M([-1, m]);
  const Q = M([1, m]);
  return (
    <>
      <Tx p={m === 3 ? sh(lerp(M([-1, 0]), P, 0.8), -82, 0) : M([-0.7, 0.55])} tex={rt} o={v[1] > 0.99 ? 1 : 0} color={AMB} />
      <Tx p={sh(mid(O, Q), 78, 30)} tex={rt} o={v[4]} color={P1} />
    </>
  );
};

const Eqs: React.FC<{ rows: [string, number][]; x?: number; y: number; dy?: number; size?: number; color?: string }> = ({ rows, x = 1020, y, dy = 85, size = 54, color }) => (
  <>
    {rows.map(([t, s], i) => <Eq key={i} x={x} y={y + i * dy} start={s} tex={t} size={size} color={color} />)}
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const M = gm(G);
  const R = camps(G)[0];
  const Rp = M(R);
  const f1 = M(foot(G, R, 1));
  const f2 = M(foot(G, R, 2));
  const u1 = M(sh(foot(G, R, 1), 0.5, 1));
  const u2 = M(sh(foot(G, R, 2), 0.5, -1));
  const a = ease(f, at(scene, 0, 0.3), 12);
  const b = ease(f, at(scene, 0, 0.62), 12);
  const q = ease(f, at(scene, 0, 0.92), 10);
  return (
    <>
      <Stage>
        <Fig real={1} col={0}>
          <Seg a={Rp} b={f1} color={C.ink} w={6} o={a} dash="14 10" />
          <Seg a={Rp} b={f2} color={C.ink} w={6} o={b} dash="14 10" />
          <RightMark at={f1} toward={Rp} along={u1} o={a} s={20} />
          <RightMark at={f2} toward={Rp} along={u2} o={b} s={20} />
          <Tent p={Rp} s={30} />
          <Lbl p={sh(mid(Rp, f1), 74, -30)} text="2 miles" size={46} o={a} />
          <Lbl p={sh(mid(Rp, f2), 70, 56)} text="3 miles" size={46} o={b} />
          <Lbl p={sh(Rp, 62, -2)} text="?" color={P1} size={80} o={q} />
        </Fig>
        {[0, 1, 2].map((i) => {
          const o = ease(f, at(scene, 1, 0.1 + i * 0.16), 12);
          return (
            <g key={i}>
              <Tent p={[1090 + i * 220, 470]} s={50} o={o} />
              <Lbl p={[1090 + i * 220, 560]} text="?" color={P1} size={80} o={o} />
            </g>
          );
        })}
      </Stage>
      <Lead y={180} start={at(scene, 1, 0.1)} size={56} color={C.ink}>only four spots work</Lead>
      <Lead y={290} start={at(scene, 1, 0.55)} size={56} color={P1}>what shape do they make?</Lead>
    </>
  );
};

const QCard: React.FC<{ f: number; m: number[]; v?: boolean }> = ({ f, m, v }) => {
  const q = (s: string) => <Tex tex={s} size={38} />;
  return (
    <div style={{ position: 'absolute', left: 1000, top: 90, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 44px', fontSize: 38, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
      {v ? (
        <>
          <Mark on={m[0]}>Distance {q('3')} from {q('y = 3x')}</Mark>, <Mark on={m[1]}>distance {q('4')} from {q('y = -3x')}</Mark>. <Mark on={m[2]}>Area?</Mark>
        </>
      ) : (
        <>
          Exactly four points are at <Mark on={m[1]}>distance {q('2')}</Mark> from the line <Mark on={m[0]}>{q('y = 2x')}</Mark> and at <Mark on={m[1] + 14}>distance {q('3')}</Mark> from the line <Mark on={m[0] + 20}>{q('y = -2x')}</Mark>. What is the <Mark on={m[2]}>area of the quadrilateral</Mark> with these four points as vertices?
        </>
      )}
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r1 = pulse(f, at(scene, 1, 0.3), at(scene, 1, 0.55));
  const r2 = pulse(f, at(scene, 1, 0.62), at(scene, 1, 0.92));
  const rl = ease(f, at(scene, 1, 0.3), 10);
  const M = gm(G);
  const a = edge(G, 1, 0);
  const b = edge(G, 2, 0);
  void M;
  return (
    <>
      <Stage>
        <Fig col={1} axes={1} rl={rl}>
          <Seg a={a[0]} b={a[1]} color={P1} w={22} o={r1} />
          <Seg a={b[0]} b={b[1]} color={P2} w={22} o={r2} />
        </Fig>
      </Stage>
      <QCard f={f} m={[at(scene, 1, 0.3), at(scene, 2, 0.1), at(scene, 3, 0.1)]} />
      <Chs x={1000} y={520} start={(i) => at(scene, 4, 0.12 + i * 0.15)} />
      <div style={{ position: 'absolute', left: 1000, top: 690, width: 880, textAlign: 'center', opacity: ease(f, at(scene, 0, 0.05), 12) }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 80, color: C.violet }}>Vantee</div>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const M = gm(G);
  const X: Pt = [3, 1];
  const Xp = M(X);
  const F1 = M(foot(G, X, 1));
  const S = M([2, 4]);
  const R = camps(G)[0];
  const Rp = M(R);
  const f1 = M(foot(G, R, 1));
  const f2 = M(foot(G, R, 2));
  const u1 = M(sh(foot(G, R, 1), 0.5, 1));
  const u2 = M(sh(foot(G, R, 2), 0.5, -1));
  const z = (i: number, t: number) => ease(f, at(scene, i, t), 12);
  const off = 1 - z(1, 0.02);
  return (
    <>
      <Stage>
        <Fig col={1} axes={1} rl={1}>
          <g opacity={off}>
            <Seg a={Xp} b={S} color={C.muted} w={6} o={z(0, 0.25)} dash="14 10" />
            <Cross p={mid(Xp, S)} s={26} o={z(0, 0.45)} w={10} />
            <Seg a={Xp} b={F1} color={AMB} w={8} o={z(0, 0.65)} />
            <RightMark at={F1} toward={Xp} along={M(sh(foot(G, X, 1), 0.5, 1))} o={z(0, 0.75)} s={20} />
            <Dot p={Xp} color={C.muted} r={12} />
          </g>
          <Seg a={Rp} b={f1} color={AMB} w={8} o={z(1, 0.2)} />
          <Seg a={Rp} b={f2} color={AMB} w={8} o={z(1, 0.45)} />
          <RightMark at={f1} toward={Rp} along={u1} o={z(1, 0.2)} s={20} />
          <RightMark at={f2} toward={Rp} along={u2} o={z(1, 0.45)} s={20} />
          <Ticks p={Rp} q={f1} n={2} color={C.ink} o={z(1, 0.3)} />
          <Ticks p={Rp} q={f2} n={3} color={C.ink} o={z(1, 0.55)} />
          <Dot p={Rp} color={GRN} r={15} o={z(1, 0.05)} />
          <Lbl p={sh(mid(Rp, f1), 40, -10)} text="2" size={50} o={z(1, 0.3)} />
          <Lbl p={sh(mid(Rp, f2), 38, 38)} text="3" size={50} o={z(1, 0.55)} />
        </Fig>
      </Stage>
      <Lead y={150} start={at(scene, 0, 0.1)} out={at(scene, 1, 0)} size={48} color={C.ink}>shortest way = a right angle</Lead>
      <Lead y={250} start={at(scene, 0, 0.45)} size={44} color={C.muted} out={at(scene, 1, 0)}>slanted routes are longer</Lead>
      <Lead y={150} start={at(scene, 1, 0.1)} size={50} color={P1}>2 from the first road</Lead>
      <Lead y={240} start={at(scene, 1, 0.5)} size={50} color={P2}>AND 3 from the second</Lead>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig col={1} axes={1} rl={1} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1440} y={368} tick={TICK} />
      <Text x={1440} y={598} w={800} size={46} weight={900} color={C.violet} align="center" style={fadeUp(f, 6)}>Area of the quadrilateral = ?</Text>
      <Text x={1440} y={664} w={860} size={42} weight={700} color={C.muted} align="center" style={fadeUp(f, 8)}>2 from y = 2x, 3 from y = −2x</Text>
      <Chs x={1000} y={745} row start={() => 0} />
    </>
  );
};

const SolLanes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const M = gm(G);
  const z = (i: number, t: number) => ease(f, at(scene, i, t), 12);
  const h = hy(G);
  const n1: Pt = [G.m / h, -1 / h]; // unit normal to the first road
  const u1: Pt = [1 / h, G.m / h];
  const n2: Pt = [G.m / h, 1 / h]; // unit normal to the second road
  const u2: Pt = [1 / h, -G.m / h];
  const at1 = (s: number, d: number): Pt => [u1[0] * s + n1[0] * d, u1[1] * s + n1[1] * d];
  const at2 = (s: number, d: number): Pt => [u2[0] * s + n2[0] * d, u2[1] * s + n2[1] * d];
  const ticks = Array.from({ length: 11 }, (_, i) => -5.5 + i * 1.1);
  const tkO = (i: number) => z(0, 0.12 + i * 0.075);
  const edgeP = ease(f, at(scene, 1, 0.1), 40);
  const tickFade = 1 - ease(f, at(scene, 1, 0.55), 12);
  const l2p = ease(f, at(scene, 3, 0.3), 40);
  const dim = 1 - 0.6 * z(3, 0.05);
  return (
    <>
      <Stage>
        <Fig col={1} axes={0.6} l1e={edgeP} l1t={ease(f, at(scene, 1, 0.7), 14)} dim1={dim} l2e={l2p} l2t={ease(f, at(scene, 3, 0.8), 14)}>
          {ticks.map((s, i) => (
            <g key={i}>
              <Seg a={M(at1(s, -2))} b={M(at1(s, 2))} color={P1} w={5} o={tkO(i) * tickFade} />
              <Dot p={M(at1(s, -2))} color={P1} r={10} o={tkO(i) * (1 - 0.6 * z(3, 0.05))} />
              <Dot p={M(at1(s, 2))} color={P1} r={10} o={tkO(i) * (1 - 0.6 * z(3, 0.05))} />
            </g>
          ))}
          <Lbl p={sh(M(at1(ticks[2], 1)), 0, 0)} text="2" size={46} o={z(0, 0.3) * tickFade} color={P1} />
          <Seg a={M(at1(2.5, -2))} b={M(at1(2.5, 2))} color={AMB} w={9} o={z(2, 0.1)} />
          <Lbl p={sh(M(at1(2.5, -1)), -38, -22)} text="2" size={46} o={z(2, 0.3)} />
          <Lbl p={sh(M(at1(2.5, 1)), 38, 22)} text="2" size={46} o={z(2, 0.4)} />
          <Seg a={M(at2(2.5, -3))} b={M(at2(2.5, 3))} color={AMB} w={9} o={z(3, 0.5)} />
          <Lbl p={sh(M(at2(2.5, -1.5)), -34, 24)} text="3" size={46} o={z(3, 0.65)} />
          <Lbl p={sh(M(at2(2.5, 1.5)), 36, -22)} text="3" size={46} o={z(3, 0.75)} />
        </Fig>
      </Stage>
      <Lead y={120} start={at(scene, 0, 0.1)} size={46} color={P1}>all points 2 from the first road</Lead>
      <Lead y={210} start={at(scene, 1, 0.1)} size={46} color={C.ink}>two parallel lines</Lead>
      <Eq y={320} size={64} start={at(scene, 2, 0.4)} tex={`2 + 2 = 4`} color={P1} />
      <Lead y={410} start={at(scene, 2, 0.6)} size={46} color={P1}>this lane is 4 wide</Lead>
      <Eq y={520} size={64} start={at(scene, 3, 0.55)} tex={`3 + 3 = 6`} color={P2} />
      <Lead y={610} start={at(scene, 3, 0.7)} size={46} color={P2}>that lane is 6 wide</Lead>
    </>
  );
};

const FigFull: React.FC<{ g?: Geo; camps?: number[]; fill?: number; outline?: number; axes?: number; children?: React.ReactNode }> = ({ g = G, camps: co = [1, 1, 1, 1], fill = 0, outline = 1, axes = 0.6, children }) => (
  <Fig g={g} col={1} axes={axes} rl={0} l1e={1} l1t={1} l2e={1} l2t={1} camps={co} fill={fill} outline={outline}>
    {children}
  </Fig>
);

const SolShape: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const M = gm(G);
  const [R, T, L, B] = camps(G).map(M);
  const z = (i: number, t: number) => ease(f, at(scene, i, t), 12);
  const co = [0, 1, 2, 3].map((i) => z(0, 0.12 + i * 0.2));
  const pa = pulse(f, at(scene, 1, 0.12), at(scene, 1, 0.5));
  const pb = pulse(f, at(scene, 1, 0.5), at(scene, 1, 0.85));
  const hs = Math.sqrt(G.d2 * 2);
  void hs;
  const h = hy(G);
  const Hp = M([R[0] === 0 ? 0 : camps(G)[0][0] - (2 * G.d2) * (G.m / h), camps(G)[0][1] - (2 * G.d2) * (1 / h)]);
  const Wp = M([camps(G)[0][0] - (2 * G.d1) * (G.m / h) * -1 * -1 - 0, camps(G)[0][1]]);
  void Wp;
  const Rm = camps(G)[0];
  const W = M([Rm[0] - 2 * G.d1 * (G.m / h), Rm[1] + 2 * G.d1 * (1 / h)]);
  const rt = z(2, 0.05);
  return (
    <>
      <Stage>
        <FigFull camps={co} fill={z(1, 0.75)} outline={z(1, 0.75)}>
          <Seg a={R} b={T} color={P2} w={16} o={pa} />
          <Seg a={L} b={B} color={P2} w={16} o={pa} />
          <Seg a={T} b={L} color={P1} w={16} o={pb} />
          <Seg a={R} b={B} color={P1} w={16} o={pb} />
          <Seg a={R} b={T} color={AMB} w={16} o={rt} />
          <Seg a={R} b={Hp} color={AMB} w={9} o={z(2, 0.5)} />
          <RightMark at={R} toward={Hp} along={T} o={z(2, 0.55)} s={22} />
          <RightMark at={Hp} toward={R} along={L} o={z(2, 0.55)} s={22} />
          <Lbl p={sh(mid(R, Hp), 6, -42)} text="6" size={52} color={AMB} o={z(2, 0.6)} />
          <Seg a={R} b={W} color={P1} w={9} o={z(3, 0.45)} />
          <RightMark at={W} toward={R} along={T} o={z(3, 0.5)} s={20} />
          <Lbl p={sh(mid(R, W), -4, 40)} text="4" size={52} color={P1} o={z(3, 0.55)} />
          <Lbl p={sh(mid(R, T), 66, 0)} text="?" size={64} color={AMB} o={z(3, 0.2)} />
          <Dot p={L} color={GRN} r={14} />
        </FigFull>
      </Stage>
      <Eq y={130} size={60} start={at(scene, 0, 0.35)} tex={`2 \\times 2 = 4 \\text{ camps}`} />
      <Chip x={1020} y={260} color={GRN} start={at(scene, 1, 0.45)}>parallelogram</Chip>
      <Eq y={380} size={54} start={at(scene, 1, 0.7)} tex={`\\text{area} = \\text{side} \\times \\text{height}`} />
      <Eq y={470} size={54} start={at(scene, 2, 0.45)} tex={`\\text{height} = 6`} color={AMB} />
      <Eq y={560} size={54} start={at(scene, 3, 0.15)} tex={`\\text{side} = {?}`} color={AMB} />
      <Lead y={650} start={at(scene, 3, 0.5)} size={40} color={C.muted}>longer than 4: it leans across</Lead>
    </>
  );
};

const SolWalk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = (i: number, t: number) => ease(f, at(scene, i, t), 12);
  const v = [z(0, 0.2), ease(f, at(scene, 1, 0.2), 40), z(2, 0.3), z(3, 0.15), z(4, 0.15), z(5, 0.2)];
  const M = mk(520, 640, 170);
  return (
    <>
      <Stage>
        <Walk m={2} s={170} v={v} />
        <Lbl p={sh(M([2.35 / 2 + 0.05, 2.6]), 120, 0)} text="y = 2x" color={P1} size={42} o={z(0, 0.3)} />
        <Lbl p={sh(M([-2.35 / 2 - 0.05, 2.6]), -120, 0)} text="y = −2x" color={P2} size={42} o={z(0, 0.3)} />
      </Stage>
      <WalkTx m={2} s={170} v={v} />
      <Lead y={100} start={at(scene, 0, 0.1)} size={42} color={C.ink}>how far from the first road per step?</Lead>
      <Eq y={180} size={54} start={at(scene, 1, 0.55)} tex={`\\sqrt{1^2 + 2^2} = \\sqrt5`} color={AMB} />
      <Eq y={270} size={54} start={at(scene, 3, 0.35)} tex={`\\dfrac12 \\times 2 \\times 2 = 2`} color={GRN} />
      <Eq y={420} size={54} start={at(scene, 6, 0.05)} tex={`\\dfrac12 \\times \\sqrt5 \\times h = 2`} />
      <Eq y={565} size={54} start={at(scene, 6, 0.4)} tex={`\\sqrt5 \\times h = 4`} />
      <Eq y={655} size={60} start={at(scene, 6, 0.7)} tex={`h = \\dfrac{4}{\\sqrt5}`} color={AMB} />
    </>
  );
};

const SolFinish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = (i: number, t: number) => ease(f, at(scene, i, t), 12);
  const M = gm(G);
  const [R, T, L] = camps(G).map(M);
  const Mi = mk(520, 700, 100);
  const O = Mi([0, 0]);
  const Pp = Mi(unitv([0, 0], [-1, 2]).map((q) => q * 5) as Pt);
  const Ff = Mi([1.3416407865, 2.683281573]);
  const walkOut = 1 - z(1, 0.02);
  const triO = z(1, 0.05) * (1 - ease(f, at(scene, 2, 0) - 2, 10));
  const big = ease(f, at(scene, 2, 0) - 2, 10);
  const v = [1, 1, 1, 1, 1, 1];
  const h = hy(G);
  const Rm = camps(G)[0];
  const Hp = M([Rm[0] - 2 * G.d2 * (G.m / h), Rm[1] - 2 * G.d2 * (1 / h)]);
  const ans = z(3, 0.15);
  const gone = 1 - z(4, 0.02);
  const W = M([Rm[0] - 2 * G.d1 * (G.m / h), Rm[1] + 2 * G.d1 * (1 / h)]);
  const upT = (1 - ease(f, at(scene, 2, 0) - 2, 10)) * (1 - ease(f, at(scene, 1, 0), 10));
  return (
    <>
      <Stage>
        <g opacity={walkOut * (1 - ease(f, at(scene, 2, 0) - 2, 10))}>
          <Walk m={2} s={170} v={v} />
        </g>
        <g opacity={triO}>
          <Seg a={O} b={Pp} color={AMB} w={12} />
          <Seg a={Pp} b={Ff} color={P1} w={12} />
          <Seg a={O} b={Ff} color={P1} w={12} />
          <polygon points={poly([O, Pp, Ff])} fill={GRN} fillOpacity={0.18} />
          <RightMark at={Ff} toward={Pp} along={O} o={1} s={22} />
          <Lbl p={sh(mid(O, Pp), -44, 0)} text="5" size={56} color={AMB} o={z(1, 0.2)} />
          <Lbl p={sh(mid(Pp, Ff), 40, -24)} text="4" size={56} color={P1} o={z(1, 0.45)} />
          <Lbl p={sh(mid(O, Ff), 28, 40)} text="3" size={56} color={P1} o={z(1, 0.7)} />
        </g>
        <g opacity={big}>
          <FigFull fill={1}>
            <Seg a={R} b={T} color={AMB} w={16} o={z(2, 0.05) * gone} />
            <Lbl p={sh(mid(R, T), 60, 0)} text="5" size={52} color={AMB} o={z(2, 0.2) * gone} />
            <Seg a={R} b={Hp} color={AMB} w={9} o={z(2, 0.4) * gone} />
            <RightMark at={R} toward={Hp} along={T} o={z(2, 0.4) * gone} s={22} />
            <RightMark at={Hp} toward={R} along={L} o={z(2, 0.4) * gone} s={22} />
            <Lbl p={sh(mid(R, Hp), 6, -42)} text="6" size={52} color={AMB} o={z(2, 0.5) * gone} />
            <Seg a={R} b={W} color={P1} w={9} o={z(4, 0.5)} />
            <RightMark at={W} toward={R} along={T} o={z(4, 0.5)} s={20} />
            <Lbl p={sh(mid(R, W), -4, 40)} text="4" size={52} color={P1} o={z(4, 0.55)} />
            <Seg a={T} b={L} color={AMB} w={16} o={z(4, 0.05)} />
            <Lbl p={sh(mid(T, L), -64, 0)} text="7½" size={52} color={AMB} o={z(4, 0.3)} />
          </FigFull>
        </g>
      </Stage>
      <div style={{ opacity: walkOut * (1 - ease(f, at(scene, 2, 0) - 2, 10)) }}>
        <Eq y={140} size={60} start={at(scene, 0, 0.05)} tex={`\\dfrac{4}{\\sqrt5} \\div \\sqrt5 = \\dfrac45`} color={AMB} out={at(scene, 1, 0)} />
        <Lead y={305} start={at(scene, 0, 0.5)} size={44} color={C.muted} out={at(scene, 1, 0)}>away ÷ walk</Lead>
      </div>
      <Eq y={140} size={60} start={at(scene, 1, 0.1)} tex={`3^2 + 4^2 = 5^2`} out={at(scene, 2, 0)} />
      <Lead y={230} start={at(scene, 1, 0.5)} size={44} color={C.ink} out={at(scene, 2, 0)}>walk 5, away 4, along the road 3</Lead>
      <Lead y={130} start={at(scene, 2, 0.1)} size={44} color={AMB}>side 5 · height 6</Lead>
      <Eq y={220} size={72} start={at(scene, 2, 0.7)} tex={`5 \\times 6 = \\phantom{30}`} color={OKG} out={at(scene, 3, 0.1)} />
      <Eq y={220} size={72} start={at(scene, 3, 0.15)} tex={`5 \\times 6 = 30`} color={OKG} />
      {ans > 0 && <Boxed x={996} y={206} w={470} h={112} start={at(scene, 3, 0.2)} />}
      <Pill x={1500} y={226} color={OKG} style={{ ...fadeUp(f, at(scene, 3, 0.25)), fontSize: 56 }}>C</Pill>
      <Eq y={380} size={52} start={at(scene, 4, 0.3)} tex={`6 \\times \\dfrac54 = 7\\dfrac12`} />
      <Eq y={530} size={52} start={at(scene, 4, 0.65)} tex={`7\\dfrac12 \\times 4 = 30`} color={OKG} />
      <Chime start={endOf(scene, 3)} />
      <div style={{ display: 'none' }}>{upT}</div>
    </>
  );
};

const SolWidth: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = (i: number, t: number) => ease(f, at(scene, i, t), 12);
  const M = gm(G);
  const [R, , L] = camps(G).map(M);
  const big = 1 - ease(f, at(scene, 1, 0) - 2, 10);
  const ins = 1 - big;
  const W = mk(480, 640, 170);
  const O = W([0, 0]);
  const F = W([1 / Math.sqrt(5), 2 / Math.sqrt(5)]);
  const Gp = W([Math.sqrt(5), 0]);
  const rtp = W([1, 0]);
  const rtq = W([1, 2]);
  const tt = z(2, 0.45);
  const A2 = lerp(rtp, F, tt);
  const B2 = lerp(rtq, Gp, tt);
  const ghost = z(2, 0.1);
  const s5 = Math.sqrt(5);
  const e1a = W([s5 - 0.6 / 2, -0.6]);
  const e1b = W([s5 + 1.0 / 2, 1.0]);
  const e1p = lerp(e1a, e1b, ease(f, at(scene, 3, 0.35), 20));
  const e2a = W([-s5 - 0.3 / 2, -0.3]);
  const e2b = W([-s5 + 1.4 / 2, 1.4]);
  const e2p = lerp(e2a, e2b, ease(f, at(scene, 4, 0.1), 20));
  const road = [W([-0.4, -0.8]), W([1.3, 2.6])];
  const left = W([-s5, 0]);
  return (
    <>
      <Stage>
        <g opacity={big}>
          <FigFull fill={1}>
            <Seg a={sh(R, -420, 0)} b={sh(R, 60, 0)} color={C.muted} w={5} o={z(0, 0.4)} dash="14 10" />
            <Seg a={sh(L, -60, 0)} b={sh(L, 420, 0)} color={C.muted} w={5} o={z(0, 0.55)} dash="14 10" />
          </FigFull>
        </g>
        <g opacity={ins}>
          <line x1={W([-2.45, 0])[0]} y1={O[1]} x2={W([2.6, 0])[0]} y2={O[1]} stroke="#b5bbc9" strokeWidth={4} />
          <Seg a={road[0]} b={road[1]} color={P1} w={8} />
          <polygon points={poly([O, A2, B2])} fill={GRN} fillOpacity={0.2 * ghost} stroke={GRN} strokeWidth={5} opacity={ghost} />
          <Seg a={O} b={F} color={P1} w={14} o={z(1, 0.15)} />
          <Seg a={F} b={Gp} color={AMB} w={14} o={z(1, 0.45)} />
          <RightMark at={F} toward={O} along={Gp} o={z(1, 0.55)} s={22} />
          <Lbl p={sh(mid(O, F), -34, 12)} text="1" size={50} o={z(1, 0.3)} />
          <Lbl p={sh(mid(F, Gp), 20, -34)} text="2" size={50} o={z(1, 0.6)} />
          <Seg a={e1a} b={e1p} color={P1} w={8} o={z(3, 0.3)} />
          <Seg a={e2a} b={e2p} color={P1} w={8} o={z(4, 0.05)} />
          <Dot p={Gp} color={P1} r={13} o={z(3, 0.1)} />
          <Dot p={left} color={P1} r={13} o={z(4, 0.05)} />
          <Dot p={O} color={C.ink} r={11} />
          <Seg a={sh(left, 0, 100)} b={sh(Gp, 0, 100)} color={AMB} w={8} o={z(4, 0.5)} />
          <Seg a={sh(left, 0, 86)} b={sh(left, 0, 114)} color={AMB} w={8} o={z(4, 0.5)} />
          <Seg a={sh(Gp, 0, 86)} b={sh(Gp, 0, 114)} color={AMB} w={8} o={z(4, 0.5)} />
        </g>
      </Stage>
      <Tx p={sh(mid(O, Gp), 0, 44)} tex="\sqrt5" color={P1} o={z(3, 0.2) * ins} />
      <Tx p={sh(left, 50, 46)} tex="-\sqrt5" color={P1} o={z(4, 0.2) * ins} />
      <Tx p={sh(mid(left, Gp), 0, 160)} tex="2\sqrt5" color={AMB} size={54} o={z(4, 0.6) * ins} />
      <Lead y={150} start={at(scene, 0, 0.15)} size={46} color={C.muted} out={at(scene, 1, 0)}>flat cuts through left and right corners</Lead>
      <Lead y={110} start={at(scene, 1, 0.1)} size={44} color={C.ink}>1 along the road, then 2 square to it</Lead>
      <Eq y={200} size={56} start={at(scene, 2, 0.1)} tex={`\\sqrt{1^2 + 2^2} = \\sqrt5`} />
      <Lead y={300} start={at(scene, 2, 0.6)} size={42} color={GRN}>flip the road's own triangle</Lead>
      <Lead y={400} start={at(scene, 3, 0.1)} size={44} color={P1}>edge crosses the x-axis at √5</Lead>
      <Eq y={500} size={60} start={at(scene, 4, 0.5)} tex={`\\text{width} = 2\\sqrt5`} color={AMB} />
    </>
  );
};

const SolCorner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = (i: number, t: number) => ease(f, at(scene, i, t), 12);
  const M = gm(G);
  const s5 = Math.sqrt(5);
  const big = 1 - ease(f, at(scene, 1, 0) - 2, 10);
  const ins = 1 - big;
  const Z = mk(440, 680, 380);
  const A = Z([0, 0]);
  const B = Z([s5 / 2 * 2, 0]);
  const Rr = Z([s5 / 2, s5 / 2 * 2 / 2 * 1 + 0]);
  void Rr;
  const base = s5 / 2; // the little base (units), tip at its middle, height = base
  const A2 = Z([0, 0]);
  const B2 = Z([base, 0]);
  const T2 = Z([base / 2, base]);
  void A;
  void B;
  return (
    <>
      <Stage>
        <g opacity={big}>
          <FigFull fill={1} axes={1}>
            <Dot p={M([s5, 0])} color={P1} r={11} o={z(0, 0.1)} />
            <Dot p={M([3 * s5 / 2, 0])} color={P2} r={11} o={z(0, 0.35)} />
          </FigFull>
        </g>
        <g opacity={ins}>
          <polygon points={poly([A2, B2, T2])} fill={GRN} fillOpacity={0.2} />
          <Seg a={A2} b={T2} color={P1} w={10} />
          <Seg a={B2} b={T2} color={P2} w={10} />
          <Seg a={A2} b={B2} color={C.ink} w={8} />
          <Seg a={T2} b={[T2[0], A2[1]]} color={AMB} w={8} o={z(2, 0.2)} dash="12 10" />
          <RightMark at={[T2[0], A2[1]]} toward={T2} along={B2} o={z(2, 0.3)} s={22} />
          <Dot p={T2} color={GRN} r={14} />
        </g>
      </Stage>
      <Tx p={sh(M([s5, 0]), 40, 62)} tex="\sqrt5" color={P1} o={z(0, 0.15) * big} />
      <Tx p={sh(M([3 * s5 / 2, 0]), 92, 76)} tex="\dfrac{3\sqrt5}{2}" color={P2} o={z(0, 0.4) * big} />
      <Tx p={sh(mid(A2, B2), 0, 78)} tex="\dfrac{\sqrt5}{2}" color={C.ink} o={z(1, 0.3) * ins} />
      <Tx p={sh(mid(T2, [T2[0], A2[1]]), 190, 0)} tex="\dfrac{\sqrt5}{2}" color={AMB} o={z(2, 0.4) * ins} />
      <Eq y={120} size={54} start={at(scene, 0, 0.5)} tex={`1\\dfrac12 \\times \\sqrt5`} out={at(scene, 1, 0)} />
      <Lead y={270} start={at(scene, 0, 0.6)} size={42} color={C.muted} out={at(scene, 1, 0)}>3 away, not 2</Lead>
      <Eq y={130} size={52} start={at(scene, 1, 0.1)} tex={`\\dfrac{3\\sqrt5}{2} - \\sqrt5 = \\dfrac{\\sqrt5}{2}`} />
      <Lead y={300} start={at(scene, 1, 0.65)} size={44} color={P1}>1 across, 2 up</Lead>
      <Lead y={380} start={at(scene, 2, 0.1)} size={44} color={AMB}>tip over the middle: as tall as wide</Lead>
    </>
  );
};

const SolPieces: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = (i: number, t: number) => ease(f, at(scene, i, t), 12);
  const M = gm(G);
  const s5 = Math.sqrt(5);
  const [R, T, L, B] = camps(G).map(M);
  const rot = ease(f, at(scene, 0, 0.15), 50) * 180;
  const hR = s5 / 2;
  const X1 = M([-1.677, hR]);
  const X2 = M([1.677, -hR]);
  const slice = z(1, 0.1) * (1 - z(2, 0.05) * 0.55);
  const top = z(2, 0.15);
  const bot = z(3, 0.5);
  const O: Pt = [G.ox, G.oy];
  return (
    <>
      <Stage>
        <FigFull fill={1} axes={1}>
          <g opacity={ease(f, at(scene, 0, 0.1), 8) * (1 - z(1, 0.05))}>
            <polygon points={poly([R, T, L, B])} transform={`rotate(${rot} ${O[0]} ${O[1]})`} fill={P1} fillOpacity={0.15} stroke={P1} strokeWidth={6} strokeDasharray="14 10" />
          </g>
          <Seg a={M([-3.2, hR])} b={M([3.2, hR])} color={C.muted} w={5} o={z(0, 0.55)} dash="12 10" />
          <Seg a={M([-3.2, -hR])} b={M([3.2, -hR])} color={C.muted} w={5} o={z(0, 0.55)} dash="12 10" />
          <polygon points={poly([R, X1, L, X2])} fill={AMB} fillOpacity={0.4 * slice} stroke={AMB} strokeWidth={6} opacity={slice} />
          <polygon points={poly([R, T, X1])} fill={GRN} fillOpacity={0.3 * top} stroke={GRN} strokeWidth={6} opacity={top} />
          <polygon points={poly([L, B, X2])} fill={GRN} fillOpacity={0.3 * bot} stroke={GRN} strokeWidth={6} opacity={bot} />
          <Seg a={T} b={[T[0], X1[1]]} color={C.ink} w={6} o={z(2, 0.4)} dash="12 10" />
        </FigFull>
      </Stage>
      <Tx p={sh(M([3.2, hR]), 150, -58)} tex="\dfrac{\sqrt5}{2}" size={48} color={C.muted} o={z(0, 0.6)} />
      <Tx p={sh(M([3.2, -hR]), 150, 58)} tex="\dfrac{\sqrt5}{2}" size={48} color={C.muted} o={z(0, 0.75)} />
      <Tx p={sh(O, 0, 0)} tex="10" size={56} color={AMB} o={z(1, 0.85) * (1 - z(2, 0.05) * 0.0)} />
      <Tx p={[554, 345]} tex="10" size={52} color={GRN} o={z(3, 0.5)} />
      <Tx p={[486, 650]} tex="10" size={52} color={GRN} o={z(3, 0.7)} />
      <Tx p={sh(T, -84, 80)} tex="2\sqrt5" size={44} color={C.ink} o={z(2, 0.5)} />
      <Eq y={100} size={46} start={at(scene, 1, 0.1)} tex={`\\dfrac{\\sqrt5}{2} + \\dfrac{\\sqrt5}{2} = \\sqrt5`} />
      <Eq y={240} size={52} start={at(scene, 1, 0.55)} tex={`2\\sqrt5 \\times \\sqrt5 = 10`} color={AMB} />
      <Eq y={360} size={46} start={at(scene, 2, 0.2)} tex={`\\text{base} = 2\\sqrt5, \\; \\text{height} = 2\\sqrt5`} color={GRN} />
      <Eq y={450} size={52} start={at(scene, 3, 0.1)} tex={`\\dfrac12 \\times 2\\sqrt5 \\times 2\\sqrt5 = 10`} color={GRN} />
      <Eq y={590} size={64} start={at(scene, 4, 0.1)} tex={`10 + 10 + 10 = 30`} color={OKG} />
      <Pill x={1020} y={710} color={P1} style={{ ...fadeUp(f, at(scene, 4, 0.55)), fontSize: 40 }}>friendly slopes: slice flat</Pill>
      <Chime start={at(scene, 4, 0.49)} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = (i: number, t: number) => ease(f, at(scene, i, t), 12);
  const M = gm(G);
  const [R, T, L] = camps(G).map(M);
  const t1 = at(scene, 1, 0) - 4;
  const t2 = at(scene, 2, 0) - 4;
  const t3 = at(scene, 3, 0) - 4;
  const h = hy(G);
  const Rm = camps(G)[0];
  const W = M([Rm[0] - 2 * G.d1 * (G.m / h), Rm[1] + 2 * G.d1 * (1 / h)]);
  const tri = (x: number, a: number, b: number, o: number, la: string, lb: string) => {
    const p0: Pt = [x, 470];
    const p1: Pt = [x + a * 60, 470];
    const p2: Pt = [x, 470 - b * 60];
    return (
      <g opacity={o}>
        <polygon points={poly([p0, p1, p2])} fill={GRN} fillOpacity={0.2} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <RightMark at={p0} toward={p1} along={p2} o={1} s={20} />
        <Lbl p={[x + a * 30, 516]} text={la} size={48} color={P1} />
        <Lbl p={[x - 36, 470 - b * 30]} text={lb} size={48} color={P2} />
        <Lbl p={[x + a * 30 + 40, 470 - b * 30 - 36]} text="5" size={48} />
      </g>
    );
  };
  const swap = z(3, 0.55);
  return (
    <>
      <Stage>
        <FigFull fill={1}>
          <polygon points="" />
          <g opacity={z(0, 0.1) * (1 - ease(f, t1, 8))}>
            <rect x={770} y={520} width={160} height={240} fill={RED} fillOpacity={0.1} stroke={RED} strokeWidth={6} strokeDasharray="14 10" />
            <Lbl p={[850, 790]} text="4" size={46} color={RED} />
            <Lbl p={[744, 640]} text="6" size={46} color={RED} />
          </g>
          <Seg a={R} b={T} color={AMB} w={16} o={z(1, 0.1) * (1 - ease(f, t2, 8))} />
          <Seg a={R} b={W} color={P1} w={9} o={z(1, 0.15) * (1 - ease(f, t2, 8))} />
          <Lbl p={sh(mid(R, W), -2, 40)} text="4" size={50} color={P1} o={z(1, 0.2) * (1 - ease(f, t2, 8))} />
          <Lbl p={sh(mid(R, T), 60, 0)} text="5" size={50} color={AMB} o={z(1, 0.1) * (1 - ease(f, t2, 8))} />
          <Seg a={R} b={T} color={AMB} w={16} o={z(2, 0.1) * (1 - ease(f, t3, 8))} />
          <Lbl p={sh(mid(R, T), -64, 0)} text="6" size={56} color={C.ink} o={z(2, 0.2) * (1 - ease(f, t3, 8))} />
          <Seg a={sh(mid(R, T), -88, 34)} b={sh(mid(R, T), -40, -34)} color={RED} w={6} o={Math.min(1, z(2, 0.35) * 2) * (1 - ease(f, t3, 8))} />
          <Dot p={L} color={GRN} r={14} />
        </FigFull>
        {tri(1040, 3, 4, z(3, 0.1), '3', '4')}
        {tri(1560, 4, 3, swap, '4', '3')}
      </Stage>
      <Chip x={1020} y={100} color={RED} start={at(scene, 0, 0.1)} out={t1}>B · 24</Chip>
      <Eq y={200} size={60} start={at(scene, 0, 0.45)} out={t1} tex={`4 \\times 6 = 24`} color={RED} />
      <Lead y={310} start={at(scene, 0, 0.6)} out={t1} size={42} color={C.ink}>the shape leans: the lanes don't cross square</Lead>
      <Chip x={1020} y={100} color={RED} start={at(scene, 1, 0.05)} out={t2}>A · 20</Chip>
      <Eq y={200} size={60} start={at(scene, 1, 0.12)} out={t2} tex={`5 \\times 4 = 20`} color={RED} />
      <Lead y={310} start={at(scene, 1, 0.6)} out={t2} size={42} color={C.ink}>the side slants across the lane, so 4 isn't its height</Lead>
      <Chip x={1020} y={100} color={RED} start={at(scene, 2, 0.05)} out={t3}>D · 36</Chip>
      <Eq y={200} size={60} start={at(scene, 2, 0.12)} out={t3} tex={`6 \\times 6 = 36`} color={RED} />
      <Lead y={310} start={at(scene, 2, 0.6)} out={t3} size={42} color={C.ink}>6 is the lane's width, not the side</Lead>
      <Chip x={1020} y={100} color={RED} start={at(scene, 3, 0.05)}>E · 40</Chip>
      <Lead y={180} start={at(scene, 3, 0.5)} size={42} color={C.ink}>mix up the 3 and the 4</Lead>
      <Eq y={570} size={50} start={at(scene, 4, 0.1)} tex={`4 \\div \\dfrac35 = \\dfrac{20}{3}`} color={RED} />
      <Eq y={700} size={50} start={at(scene, 4, 0.55)} tex={`\\dfrac{20}{3} \\times 6 = 40`} color={RED} />
    </>
  );
};

const VQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={GV} col={1} axes={1} rl={ease(f, at(scene, 0, 0.4), 10)} />
      </Stage>
      <div style={{ opacity: ease(f, at(scene, 1, 0.02), 10) }}>
        <QCard f={f} v m={[at(scene, 1, 0.2), at(scene, 1, 0.4), at(scene, 1, 0.8)]} />
      </div>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={GV} col={1} axes={1} rl={1} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1440} y={368} tick={TICK} />
      <Text x={1440} y={632} w={800} size={46} weight={900} color={C.violet} align="center" style={fadeUp(f, 6)}>Area of the shape = ?</Text>
      <Text x={1440} y={722} w={800} size={42} weight={700} color={C.muted} align="center" style={fadeUp(f, 10)}>3 from y = 3x, 4 from y = −3x</Text>
    </>
  );
};

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = (i: number, t: number) => ease(f, at(scene, i, t), 12);
  const M = gm(GV);
  const [R, T, L] = camps(GV).map(M);
  const s = 120;
  const toIns = ease(f, at(scene, 0, 0.6), 12);
  const toBig = ease(f, at(scene, 3, 0) - 2, 10);
  const insO = toIns * (1 - toBig);
  const v = [z(0, 0.65), ease(f, at(scene, 0, 0.7), 24), z(1, 0.1), z(1, 0.35), z(2, 0.1), z(2, 0.3)];
  const h = hy(GV);
  const Rm = camps(GV)[0];
  const Hp = M([Rm[0] - 2 * GV.d2 * (GV.m / h), Rm[1] - 2 * GV.d2 * (1 / h)]);
  const bigO = (1 - toIns) + toBig;
  const hl = z(3, 0.2);
  return (
    <>
      <Stage>
        <g opacity={bigO}>
          <FigFull g={GV} fill={z(4, 0.2)} outline={1} axes={0.6}>
            <Seg a={R} b={T} color={AMB} w={14} o={hl} />
            <Lbl p={sh(mid(R, T), 66, 0)} text="10" size={50} color={AMB} o={hl} />
            <Seg a={R} b={Hp} color={AMB} w={9} o={z(3, 0.6)} />
            <RightMark at={R} toward={Hp} along={T} o={z(3, 0.6)} s={16} />
            <RightMark at={Hp} toward={R} along={L} o={z(3, 0.6)} s={16} />
            <Lbl p={sh(mid(R, Hp), 6, -34)} text="8" size={50} color={AMB} o={z(3, 0.65)} />
            <Dot p={L} color={GRN} r={11} />
          </FigFull>
        </g>
        <g opacity={insO}>
          <Walk m={3} s={s} v={v} />
        </g>
      </Stage>
      <div style={{ opacity: insO }}>
        <WalkTx m={3} s={s} v={v} />
      </div>
      <Chip x={1020} y={100} color={P1} start={at(scene, 0, 0.1)} out={at(scene, 1, 0)} size={42}>6 wide</Chip>
      <Chip x={1280} y={100} color={P2} start={at(scene, 0, 0.3)} out={at(scene, 1, 0)} size={42}>8 wide</Chip>
      <Eq y={190} size={52} start={at(scene, 0, 0.85)} out={at(scene, 2, 0)} tex={`\\sqrt{1^2 + 3^2} = \\sqrt{10}`} color={AMB} />
      <Eq y={265} size={52} start={at(scene, 1, 0.3)} out={at(scene, 3, 0)} tex={`\\dfrac12 \\times 2 \\times 3 = 3`} color={GRN} />
      <Eq y={410} size={50} start={at(scene, 2, 0.05)} out={at(scene, 3, 0)} tex={`\\dfrac12 \\times \\sqrt{10} \\times h = 3`} />
      <Eq y={555} size={50} start={at(scene, 2, 0.35)} out={at(scene, 3, 0)} tex={`h = \\dfrac{6}{\\sqrt{10}}`} />
      <Eq y={700} size={50} start={at(scene, 2, 0.65)} out={at(scene, 3, 0)} tex={`\\dfrac{6}{\\sqrt{10}} \\div \\sqrt{10} = \\dfrac{6}{10} = \\dfrac35`} color={AMB} />
      <Eq y={100} size={52} start={at(scene, 3, 0.1)} tex={`\\text{walk } 5 \\to 3 \\text{ away}`} out={at(scene, 4, 0)} />
      <Eq y={190} size={52} start={at(scene, 3, 0.35)} tex={`\\text{walk } 10 \\to 6 \\text{ away}`} out={at(scene, 4, 0)} />
      <Lead y={400} start={at(scene, 3, 0.6)} size={44} color={AMB} out={at(scene, 4, 0.1)}>side 10 · height 8</Lead>
      <Eq y={290} size={72} start={at(scene, 3, 0.7)} tex={`10 \\times 8 = \\phantom{80}`} color={OKG} out={at(scene, 4, 0.1)} />
      <Eq y={290} size={72} start={at(scene, 4, 0.15)} tex={`10 \\times 8 = 80`} color={OKG} />
      <Boxed x={996} y={276} w={540} h={112} start={at(scene, 4, 0.2)} />
      <Chime start={endOf(scene, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = (i: number, t: number) => ease(f, at(scene, i, t), 12);
  const M = gm(G);
  const [R, T] = camps(G).map(M);
  const p = pulse(f, at(scene, 1, 0.45), at(scene, 1, 0.95));
  const h = hy(G);
  const Rm = camps(G)[0];
  const Hp = M([Rm[0] - 2 * G.d2 * (G.m / h), Rm[1] - 2 * G.d2 * (1 / h)]);
  return (
    <>
      <Stage>
        <Fig col={1} axes={0.6} l1e={z(0, 0.4)} l1t={z(0, 0.6)} l2e={z(1, 0.1) * 1} l2t={z(1, 0.2)} camps={[z(1, 0.35), z(1, 0.4), z(1, 0.45), z(1, 0.5)]} fill={z(1, 0.55)} outline={z(1, 0.5)}>
          <Seg a={R} b={T} color={AMB} w={16} o={p} />
          <Seg a={R} b={Hp} color={AMB} w={9} o={p} />
        </Fig>
      </Stage>
      <Lead y={110} start={at(scene, 0, 0.4)} size={46} color={P1}>a fixed distance = two parallel lines</Lead>
      <Lead y={230} start={at(scene, 1, 0.2)} size={46} color={C.ink}>two lanes = a parallelogram</Lead>
      <Eq y={340} size={56} start={at(scene, 1, 0.55)} tex={`\\text{side} \\times \\text{lane width}`} color={AMB} />
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.3)} seed={7} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-lanes': SolLanes,
  'sol1-shape': SolShape,
  'sol1-walk': SolWalk,
  'sol1-finish': SolFinish,
  'sol2-width': SolWidth,
  'sol2-corner': SolCorner,
  'sol2-pieces': SolPieces,
  traps: Traps,
  variant: VQ,
  try2: Try2,
  'variant-answer': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two roads, one tent with its 2 and 3 (no lanes, no other camps, no outline).
export const Thumb: React.FC = () => {
  const g: Geo = { m: 2, d1: 2, d2: 3, k: 44, ox: 400, oy: 320, ym: 6.4 };
  const M = gm(g);
  const R = camps(g)[0];
  const Rp = M(R);
  const f1 = M(foot(g, R, 1));
  const f2 = M(foot(g, R, 2));
  const u1 = M(sh(foot(g, R, 1), 0.5, 1));
  const u2 = M(sh(foot(g, R, 2), 0.5, -1));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Pitch It</span>, <span key="b" style={{ color: RED, whiteSpace: 'nowrap' }}>Where?</span>]}>
      <svg viewBox="0 0 800 640" style={{ width: '100%', height: '100%' }}>
        <Fig g={g} real={0} col={1}>
          <Seg a={Rp} b={f1} color={C.ink} w={7} dash="14 10" />
          <Seg a={Rp} b={f2} color={C.ink} w={7} dash="14 10" />
          <RightMark at={f1} toward={Rp} along={u1} o={1} s={20} />
          <RightMark at={f2} toward={Rp} along={u2} o={1} s={20} />
          <Tent p={Rp} s={32} />
          <Lbl p={sh(mid(Rp, f1), 34, -52)} text="2" size={70} />
          <Lbl p={sh(mid(Rp, f2), 44, 52)} text="3" size={70} />
        </Fig>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
