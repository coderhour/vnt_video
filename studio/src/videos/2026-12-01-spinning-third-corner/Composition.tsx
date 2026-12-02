import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Check } from '../../lib/ui';

export const SLUG = '2026-12-01-spinning-third-corner';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281';
const VIO = '#7b61ff';
const RED = C.red;
const OK = C.green;
const GREYB = '#cfd5e3';
const AX = '#aab0bf';

const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);

// ---------- primitives ----------
/** Fading item at (x, y): centred, or left-anchored with `left`. Visible from frame s to e. */
const Fd: React.FC<{ x: number; y: number; s?: number; e?: number; left?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, s = -99, e = 1e9, left, style, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10) * (1 - ease(f, e, 10));
  if (p < 0.003) return null;
  const rise = (1 - ease(f, s, 10)) * 16;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${left ? '0' : '-50%'}, calc(-50% + ${rise}px))`, opacity: p, whiteSpace: 'nowrap', ...style }}>{children}</div>
  );
};

const T: React.FC<{ tex: string; size?: number; color?: string }> = ({ tex, size = 56, color }) => <Tex tex={tex} size={size} color={color} />;

const Txt: React.FC<{ size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ size = 48, color = C.ink, weight = 800, children }) => (
  <div style={{ fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap' }}>{children}</div>
);

const Pill: React.FC<{ bg: string; size?: number; outline?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ bg, size = 48, outline, style, children }) => (
  <div style={{ background: outline ? 'transparent' : bg, color: outline ? bg : '#fff', border: outline ? `5px solid ${bg}` : undefined, borderRadius: 999, padding: '6px 32px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...style }}>{children}</div>
);

const Card: React.FC<{ x: number; y: number; w: number; h?: number; border?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, border = GREYB, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `5px solid ${border}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...style }}>{children}</div>
);

const Boxed: React.FC<{ tex: string; size?: number }> = ({ tex, size = 72 }) => (
  <div style={{ border: `6px solid ${OK}`, borderRadius: 24, padding: '8px 36px', background: 'rgba(33,196,93,0.12)' }}>
    <T tex={tex} size={size} color={OK} />
  </div>
);

// ---------- 3D figure ----------
type P3 = [number, number, number];
type V = { ox: number; oy: number; s: number };
type Pr = (p: P3) => [number, number];
const V0: V = { ox: 500, oy: 440, s: 90 };
const V1: V = { ox: 330, oy: 430, s: 60 };
const mk = (v: V): Pr => (p) => [v.ox + v.s * (-0.1736 * p[0] + 0.9848 * p[1]), v.oy - v.s * (-0.3368 * p[0] - 0.0594 * p[1] + 0.9397 * p[2])];
const O3: P3 = [0, 0, 0];
const A3: P3 = [3, 3, 0];
const M3: P3 = [1.5, 1.5, 0];
const G3: P3 = [0, 3, 3];
const RAD = Math.sqrt(13.5);
const circ = (t: number): P3 => [1.5 + (RAD * Math.cos(t)) / Math.SQRT2, 1.5 - (RAD * Math.cos(t)) / Math.SQRT2, RAD * Math.sin(t)];
const T0 = Math.atan2(3, -1.5 * Math.SQRT2); // the corner (0, 3, 3)
const fmt = (p: P3) => `(${p.join(',').replace(/-/g, '−')})`;
const D_A = { z3: [[0, 3, 3], [0, 3, -3], [3, 0, 3], [3, 0, -3]] as P3[], z1: [[-1, 4, 1], [-1, 4, -1], [4, -1, 1], [4, -1, -1]] as P3[] };
const ALL8: P3[] = [...D_A.z3, ...D_A.z1];
const pts = (p: Pr, a: P3[]) => a.map((q) => p(q).join(',')).join(' ');

type DotSpec = { p: P3; s: number; lab?: boolean; glow?: number; col?: string };

type FigProps = {
  v?: V;
  A?: P3;
  side?: number;
  ghost?: { s?: number; e?: number; pulse?: number; wob?: number; tag?: string; ticks?: number; to?: number };
  qs?: number[];
  dots?: DotSpec[];
  ellipse?: { s: number; dur?: number; from?: number } | 'full';
  wall?: number;
  floor?: number;
  oaLab?: number;
  tag3d?: number;
  noAxes?: boolean;
  svg?: (p: Pr, f: number) => React.ReactNode;
  html?: (p: Pr, f: number) => React.ReactNode;
};

const arrow = (p: Pr, a: P3, b: P3, col: string, w = 3) => {
  const [x1, y1] = p(a);
  const [x2, y2] = p(b);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const h = 16;
  return (
    <g stroke={col} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      <polyline points={`${x2 - h * Math.cos(ang - 0.4)},${y2 - h * Math.sin(ang - 0.4)} ${x2},${y2} ${x2 - h * Math.cos(ang + 0.4)},${y2 - h * Math.sin(ang + 0.4)}`} />
    </g>
  );
};

const Fig: React.FC<FigProps> = ({ v = V0, A = A3, side = 0, ghost, qs, dots = [], ellipse, wall, floor, oaLab, tag3d, noAxes, svg, html }) => {
  const f = useCurrentFrame();
  const p = mk(v);
  const sc = v.s / 90;
  const [ox, oy] = p(O3);
  const [ax, ay] = p(A);
  const [mx, my] = p([A[0] / 2, A[1] / 2, 0]);
  const G = ghost && A === A3 ? G3 : null;
  const [gx0, gy0] = G ? p(G) : [0, 0];
  const gv = ghost ? ease(f, ghost.s ?? 0, 10) * (1 - ease(f, ghost.e ?? 1e9, 10)) : 0;
  const wob = ghost?.wob !== undefined ? ease(f, ghost.wob, 8) * (1 - ease(f, ghost.wob + 60, 10)) : 0;
  const gx = gx0 + wob * 14 * Math.sin((f - (ghost?.wob ?? 0)) * 0.55);
  const gy = gy0 + wob * 10 * Math.cos((f - (ghost?.wob ?? 0)) * 0.7);
  const pulse = ghost?.pulse !== undefined ? 1 + 0.35 * Math.max(0, Math.sin(((f - ghost.pulse) / 24) * Math.PI)) * (f > ghost.pulse && f < ghost.pulse + 48 ? 1 : 0) : 1;
  const ell = ellipse === 'full' ? { s: -99, dur: 1, from: T0 } : ellipse;
  const N = 120;
  const ellPts = ell ? range(N + 1).map((k) => p(circ((ell.from ?? T0) + (k / N) * Math.PI * 2))) : [];
  const ep = ell ? ease(f, ell.s, ell.dur ?? 1) : 0;
  const nPts = Math.max(2, Math.round(ep * N) + 1);
  const spec = (q: DotSpec) => ({ pos: p(q.p), sc: pop(f, q.s, 30) });
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {floor !== undefined && (
          <g opacity={ease(f, floor, 14)}>
            <polygon points={pts(p, [[-1, -1, 0], [4, -1, 0], [4, 4, 0], [-1, 4, 0]])} fill={C.primarySoft} stroke={GRN} strokeWidth={2} strokeOpacity={0.5} />
          </g>
        )}
        {!noAxes && floor === undefined && (
          <g stroke={C.line} strokeWidth={1.5} opacity={0.9}>
            {range(6).map((i) => (
              <line key={`a${i}`} x1={p([i - 1, -1, 0])[0]} y1={p([i - 1, -1, 0])[1]} x2={p([i - 1, 4, 0])[0]} y2={p([i - 1, 4, 0])[1]} />
            ))}
            {range(6).map((i) => (
              <line key={`b${i}`} x1={p([-1, i - 1, 0])[0]} y1={p([-1, i - 1, 0])[1]} x2={p([4, i - 1, 0])[0]} y2={p([4, i - 1, 0])[1]} />
            ))}
          </g>
        )}
        {wall !== undefined && (
          <polygon points={pts(p, [[5, -2, -3.2], [5, -2, 3.2], [-2, 5, 3.2], [-2, 5, -3.2]])} fill={GRN} fillOpacity={0.09 * ease(f, wall, 20)} stroke={GRN} strokeOpacity={0.5 * ease(f, wall, 20)} strokeWidth={2} />
        )}
        {!noAxes && (
          <g>
            {arrow(p, O3, [5, 0, 0], AX)}
            {arrow(p, O3, [0, 5, 0], AX)}
            {arrow(p, O3, [0, 0, 3.4], AX)}
            <text x={p([5, 0, 0])[0] - 26} y={p([5, 0, 0])[1] + 44} fontSize={48} fontWeight={800} fill={AX} textAnchor="middle">x</text>
            <text x={p([0, 5, 0])[0] + 24} y={p([0, 5, 0])[1] + 14} fontSize={48} fontWeight={800} fill={AX}>y</text>
            <text x={p([0, 0, 3.4])[0] + 26} y={p([0, 0, 3.4])[1] + 10} fontSize={48} fontWeight={800} fill={AX}>z</text>
          </g>
        )}
        {ell && ep > 0 && <polyline points={ellPts.slice(0, nPts).map((q) => q.join(',')).join(' ')} fill="none" stroke={VIO} strokeWidth={4} strokeDasharray="14 10" opacity={0.8} />}
        {/* ghost triangle */}
        {G && gv > 0.01 && (
          <g opacity={gv}>
            <polyline points={`${ox},${oy} ${gx},${gy} ${ax},${ay}`} fill="none" stroke={VIO} strokeWidth={4} strokeDasharray="12 9" />
            {ghost?.ticks !== undefined && f >= ghost.ticks && (
              <g stroke={VIO} strokeWidth={5} opacity={ease(f, ghost.ticks, 10)}>
                {[[ox, oy, ax, ay, 0], [ox, oy, gx, gy, 0], [ax, ay, gx, gy, 0]].map(([x1, y1, x2, y2], i) => {
                  const mxx = (x1 + x2) / 2;
                  const myy = (y1 + y2) / 2;
                  const a = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2;
                  return <line key={i} x1={mxx - 14 * Math.cos(a)} y1={myy - 14 * Math.sin(a)} x2={mxx + 14 * Math.cos(a)} y2={myy + 14 * Math.sin(a)} />;
                })}
              </g>
            )}
            <text x={gx} y={gy + 22 * pulse} fontSize={64 * pulse} fontWeight={900} fill={VIO} textAnchor="middle">{ghost?.tag ?? '?'}</text>
          </g>
        )}
        {qs?.map((s, i) => {
          const q = ([[-1, 4, 1], [-1, 4, -1], [4, -1, 1], [4, -1, -1]] as P3[])[i];
          const [qx, qy] = p(q);
          const o = ease(f, s, 8) * (1 - ease(f, s + 40, 14)) * 0.65;
          return o > 0.01 ? <text key={i} x={qx} y={qy + 20} fontSize={60 * sc + 18} fontWeight={900} fill={VIO} opacity={o} textAnchor="middle">?</text> : null;
        })}
        {/* side OA */}
        <line x1={ox} y1={oy} x2={ox + (ax - ox) * ease(f, side, 12)} y2={oy + (ay - oy) * ease(f, side, 12)} stroke={GRN} strokeWidth={9} strokeLinecap="round" />
        {svg?.(p, f)}
        <circle cx={ox} cy={oy} r={11 * Math.max(sc, 0.8)} fill={C.ink} />
        <circle cx={ax} cy={ay} r={11 * Math.max(sc, 0.8)} fill={C.ink} />
        {dots.map((q, i) => {
          const { pos, sc: k } = spec(q);
          if (k <= 0) return null;
          const gl = q.glow !== undefined ? ease(f, q.glow, 12) * (0.6 + 0.4 * Math.sin((f - q.glow) * 0.25)) : 0;
          return (
            <g key={i}>
              {gl > 0 && <circle cx={pos[0]} cy={pos[1]} r={26} fill={VIO} opacity={0.28 * gl} />}
              <circle cx={pos[0]} cy={pos[1]} r={12 * k} fill={q.col ?? VIO} />
            </g>
          );
        })}
      </svg>
      {/* labels */}
      {oaLab !== undefined && (
        <>
          <Fd x={ox - 22} y={oy - 4} s={oaLab} left style={{ transform: 'translate(-100%, -50%)' }}><Txt size={48} color={C.ink}>(0,0,0)</Txt></Fd>
          <Fd x={ax + 22} y={ay + 30} s={oaLab + 6} left><Txt size={48} color={C.ink}>({A.join(',')})</Txt></Fd>
        </>
      )}
      {dots.map((q, i) => {
        if (!q.lab) return null;
        const [dx, dy] = p(q.p);
        const right = dx >= mx;
        return (
          <Fd key={i} x={right ? dx + 20 : dx - 20} y={dy + (dy < my ? -14 : 14)} s={q.s + 4} left style={right ? {} : { transform: 'translate(-100%, -50%)' }}>
            <Txt size={48} color={VIO}>{fmt(q.p)}</Txt>
          </Fd>
        );
      })}
      {tag3d !== undefined && (
        <Fd x={v.ox - 440} y={v.oy - 130} s={tag3d} left><Pill bg={AX} size={40} outline>3D view</Pill></Fd>
      )}
      {html?.(p, f)}
    </AbsoluteFill>
  );
};

// ---------- question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; mark?: number; chY: number; chStart?: (i: number) => number; chPulse?: (i: number) => number; pulse?: number }> = ({ x, y, w, size = 46, start = -99, mark = 1e9, chY, chStart = () => -99, chPulse = () => -99, pulse = 1e9 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const hl = ease(f, mark, 18);
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '26px 34px', background: C.card, borderRadius: 28, border: `5px solid ${GREYB}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.32, opacity: p, transform: `translateY(${(1 - p) * 24}px)` }}>
        A lattice point is a point (x, y, z) in space whose coordinates are{' '}
        <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${hl * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: 900 }}>all integers</span>. An equilateral triangle has vertices{' '}
        <span style={{ color: f > pulse && f < pulse + 40 ? VIO : C.ink }}>(0, 0, 0)</span>, <span style={{ color: f > pulse && f < pulse + 40 ? VIO : C.ink }}>(3, 3, 0)</span> and a third vertex that is a lattice point. How many lattice points could be the third vertex?
      </div>
      <div style={{ position: 'absolute', left: x, top: chY, display: 'flex', gap: 22 }}>
        {['2', '4', '6', '8', '12'].map((c, i) => {
          const q = ease(f, chStart(i), 10);
          const sc = 1 + 0.12 * Math.max(0, Math.sin(((f - chPulse(i)) / 22) * Math.PI)) * (f > chPulse(i) && f < chPulse(i) + 22 ? 1 : 0);
          return (
            <div key={i} style={{ opacity: q, transform: `translateY(${(1 - q) * 20}px) scale(${sc})`, background: C.card, borderRadius: 18, padding: '12px 28px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
              <span style={{ color: C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {c}
            </div>
          );
        })}
      </div>
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const sp = ease(f, l(0, 0.55), 12);
  return (
    <AbsoluteFill>
      <Fig v={V0} side={-99} ghost={{ s: -99, wob: l(1, 0.1) }} qs={[l(1, 0.35), l(1, 0.5), l(1, 0.65), l(1, 0.8)]} />
      <div style={{ position: 'absolute', left: 1200, top: 300, width: 500, height: 220, borderRadius: 40, background: C.card, border: `8px solid ${RED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 30px rgba(239,67,67,0.18)' }}>
        <div style={{ position: 'relative', fontSize: 170, fontWeight: 900, color: RED, lineHeight: 1 }}>
          4?
          <div style={{ position: 'absolute', left: -20, top: '56%', height: 14, width: `${sp * 112}%`, background: RED, borderRadius: 7, transform: 'rotate(-6deg)', transformOrigin: 'left center', opacity: sp > 0 ? 1 : 0, mixBlendMode: 'multiply' }} />
        </div>
      </div>
      <Fd x={1450} y={600} s={l(0, 0.6)}><Pill bg={RED} size={52}>the trap</Pill></Fd>
    </AbsoluteFill>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <Fig v={V1} side={-99} ghost={{ s: -99, pulse: l(4, 0.55) }} oaLab={l(3, 0.45)} />
      <QCard x={740} y={130} w={1120} start={l(0, 0)} mark={l(2, 0.5)} chY={560} chStart={(i) => l(1, 0.5 + i * 0.06)} chPulse={(i) => l(5, 0.1 + i * 0.17)} pulse={l(3, 0.5)} />
    </AbsoluteFill>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <Fig v={V1} side={-99} ghost={{ s: -99, ticks: l(0, 0.25) }} oaLab={-98} />
      <Fd x={1300} y={250} s={l(0, 0.3)}><Pill bg={GRN} size={56}>all 3 sides equal</Pill></Fd>
      <Fd x={1300} y={400} s={l(0, 0.7)}><Pill bg={VIO} size={56}>x, y, z are integers</Pill></Fd>
      <Fd x={1300} y={590} s={l(1, 0.35)}><T tex={'\\ldots,\\ \\textcolor{#7b61ff}{-2,\\ -1},\\ 0,\\ 1,\\ 2,\\ \\ldots'} size={68} /></Fd>
      <Fd x={1300} y={700} s={l(1, 0.7)}><Txt size={48} color={VIO}>negatives count too</Txt></Fd>
    </AbsoluteFill>
  );
};

// ---------- pause ----------
const PauseCountdown: React.FC<{ scene: Scene; y: number }> = ({ scene, y }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.66)', transformOrigin: `960px ${y}px` }}>
    <Countdown scene={scene} seconds={5} x={960} y={y} tick={TICK} />
  </div>
);
const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <QCard x={160} y={130} w={1600} size={40} chY={372} chStart={() => -99} />
    <PauseCountdown scene={scene} y={680} />
  </AbsoluteFill>
);

// ---------- sol1-eq ----------
const PX = 1010;
const Num: React.FC<{ n: string; col: string }> = ({ n, col }) => (
  <div style={{ width: 54, height: 54, borderRadius: '50%', background: col, color: '#fff', fontSize: 36, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
);
const RowTex: React.FC<{ y: number; s: number; tex: string; tag?: React.ReactNode; size?: number; color?: string; e?: number }> = ({ y, s, tex, tag, size = 56, color, e }) => (
  <Fd x={PX} y={y} s={s} e={e} left>
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      {tag}
      <T tex={tex} size={size} color={color} />
    </div>
  </Fd>
);
const EXP2 = '\\begin{aligned}&x^2-6x+9+y^2-6y+9\\\\&+z^2=18\\end{aligned}';
const Sol1Eq: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const P = mk(V0);
  const [tx, ty] = P([3, 0, 0]);
  const legA = ease(f, l(1, 0.15), 16);
  const legB = ease(f, l(1, 0.4), 16);
  const [ax, ay] = P([3, 3, 0]);
  const [ox, oy] = P([0, 0, 0]);
  const [gx, gy] = P(G3);
  const d = (a: [number, number], b: [number, number], s: number) => {
    const k = ease(f, s, 14);
    return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * k} y2={a[1] + (b[1] - a[1]) * k} stroke={VIO} strokeWidth={5} strokeDasharray="12 9" />;
  };
  return (
    <AbsoluteFill>
      <Fig
        v={V0}
        side={0}
        ghost={{ s: l(2, 0.25), tag: 'P' }}
        svg={() => (
          <g>
            <line x1={ox} y1={oy} x2={ox + (tx - ox) * legA} y2={oy + (ty - oy) * legA} stroke={AX} strokeWidth={7} strokeLinecap="round" />
            <line x1={tx} y1={ty} x2={tx + (ax - tx) * legB} y2={ty + (ay - ty) * legB} stroke={AX} strokeWidth={7} strokeLinecap="round" />
          </g>
        )}
        html={() => (
          <>
            <Fd x={ox + (tx - ox) / 2 - 36} y={oy + (ty - oy) / 2 + 6} s={l(1, 0.3)}><Txt size={52} color={C.ink}>3</Txt></Fd>
            <Fd x={(tx + ax) / 2} y={(ty + ay) / 2 + 52} s={l(1, 0.55)}><Txt size={52} color={C.ink}>3</Txt></Fd>
            <Fd x={790} y={690} s={l(0, 0.3)} e={l(1, 0.6)}><Pill bg={GRN} size={44}>side² = ?</Pill></Fd>
            <Fd x={790} y={690} s={l(1, 0.6)}><Pill bg={GRN} size={44}>side² = 18</Pill></Fd>
          </>
        )}
      />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {d([ox, oy], [gx, gy], l(2, 0.5))}
        {d([ax, ay], [gx, gy], l(3, 0.45))}
      </svg>
      <RowTex y={170} s={l(1, 0.6)} tex={'3^2+3^2=18'} />
      <RowTex y={290} s={l(2, 0.55)} tex={'x^2+y^2+z^2=18'} tag={<Num n="1" col={OK} />} />
      <RowTex y={410} s={l(3, 0.5)} tex={'(x-3)^2+(y-3)^2+z^2=18'} tag={<Num n="2" col={VIO} />} size={52} />
      <Fd x={PX} y={520} s={l(4, 0.1)} left><T tex={'(x-3)^2=x^2-6x+9'} size={52} color={C.muted} /></Fd>
      <RowTex y={660} s={l(4, 0.5)} tex={EXP2} tag={<Num n="2" col={VIO} />} size={52} />
    </AbsoluteFill>
  );
};

// ---------- sol1-subtract ----------
const Cx = (t: string) => `\\textcolor{#ef4343}{\\cancel{${t}}}`;
const Sol1Subtract: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const struck = f >= l(1, 0.4);
  const e1 = struck ? `${Cx('x^2')}+${Cx('y^2')}+${Cx('z^2')}=18` : 'x^2+y^2+z^2=18';
  const e2 = struck ? `\\begin{aligned}&${Cx('x^2')}-6x+9+${Cx('y^2')}-6y+9\\\\&+${Cx('z^2')}=18\\end{aligned}` : EXP2;
  return (
    <AbsoluteFill>
      <Fig v={V0} side={0} wall={l(3, 0.3)} ghost={{ s: -99, tag: 'P' }}
        html={() => <Fd x={700} y={730} s={l(3, 0.6)}><Pill bg={GRN} size={44}>halfway wall</Pill></Fd>} />
      <Fd x={PX} y={215} s={l(0, 0.3)} left><div style={{ display: 'flex', alignItems: 'center', gap: 16 }}><Num n="2" col={VIO} /><T tex={e2} size={52} /></div></Fd>
      <Fd x={PX} y={335} s={l(0, 0.5)} left><Txt size={90} color={RED} weight={900}>−</Txt></Fd>
      <Fd x={PX} y={430} s={l(0, 0.4)} left><div style={{ display: 'flex', alignItems: 'center', gap: 16 }}><Num n="1" col={OK} /><T tex={e1} size={52} /></div></Fd>
      <div style={{ position: 'absolute', left: PX, top: 490, width: 850, height: 6, background: C.ink, borderRadius: 3, opacity: ease(f, l(2, 0.1), 10) }} />
      <Fd x={PX} y={570} s={l(2, 0.45)} left><T tex={'-6x-6y+18=0'} size={64} /></Fd>
      <Fd x={PX} y={710} s={l(3, 0.4)} left><Boxed tex={'x+y=3'} /></Fd>
    </AbsoluteFill>
  );
};

// ---------- sol1-table ----------
const X0 = 1130;
const COLW = [100, 110, 220, 170, 170];
const colC = (k: number) => X0 + COLW.slice(0, k).reduce((a, b) => a + b, 0) + COLW[k] / 2;
type Row = { c: string[]; ok: boolean | null; at: number[]; bad?: number };
const Cell: React.FC<{ k: number; y: number; s: number; color?: string; children: React.ReactNode }> = ({ k, y, s, color = C.ink, children }) => (
  <Fd x={colC(k)} y={y} s={s}><div style={{ fontSize: 48, fontWeight: 800, color }}>{children}</div></Fd>
);
const TableRow: React.FC<{ i: number; r: Row; top: number; h: number }> = ({ i, r, top, h }) => {
  const f = useCurrentFrame();
  const y = top + i * h + h / 2;
  const o = ease(f, r.at[0], 10);
  return (
    <>
      <div style={{ position: 'absolute', left: X0, top: y - h / 2 + 3, width: COLW.reduce((a, b) => a + b, 0), height: h - 6, borderRadius: 14, background: r.ok === true ? 'rgba(33,196,93,0.14)' : r.ok === false ? 'rgba(239,67,67,0.10)' : 'transparent', opacity: o }} />
      {r.c.map((txt, k) => (
        <Cell key={k} k={k} y={y} s={r.at[k]} color={k === 4 ? (r.ok ? OK : RED) : k === 3 && r.bad === 3 ? RED : C.ink}>{txt}</Cell>
      ))}
    </>
  );
};
const ROWH = 62;
const TOP = 250;
const mkRows = (l: (i: number, t?: number) => number): Row[] => {
  const run = (a: number, n = 5) => range(n).map((k) => a + k * 9);
  return [
    { c: ['0', '3', '9', '9', '±3'], ok: true, at: run(l(1, 0.12)) },
    { c: ['1', '2', '5', '13', '✗'], ok: false, at: run(l(2, 0.1)) },
    { c: ['2', '1', '5', '13', '✗'], ok: false, at: run(l(2, 0.5)) },
    { c: ['3', '0', '9', '9', '±3'], ok: true, at: run(l(3, 0.1)) },
    { c: ['−1', '4', '17', '1', '±1'], ok: true, at: [l(4, 0.55), l(4, 0.7), l(5, 0.1), l(5, 0.3), l(5, 0.55)] },
    { c: ['4', '−1', '17', '1', '±1'], ok: true, at: run(l(6, 0.1)) },
    { c: ['−2', '5', '29', '<0', '✗'], ok: false, bad: 3, at: run(l(7, 0.1)) },
    { c: ['5', '−2', '29', '<0', '✗'], ok: false, bad: 3, at: run(l(7, 0.3)) },
  ];
};
const TableHead: React.FC<{ s: number }> = ({ s }) => (
  <>
    <Fd x={colC(0)} y={205} s={s}><T tex={'x'} size={52} /></Fd>
    <Fd x={colC(1)} y={205} s={s}><T tex={'y'} size={52} /></Fd>
    <Fd x={colC(2)} y={205} s={s}><T tex={'x^2+y^2'} size={52} /></Fd>
    <Fd x={colC(3)} y={205} s={s}><T tex={'z^2'} size={52} /></Fd>
    <Fd x={colC(4)} y={205} s={s}><T tex={'z'} size={52} /></Fd>
    <div style={{ position: 'absolute', left: X0, top: 236, width: COLW.reduce((a, b) => a + b, 0), height: 4, background: GREYB, opacity: 1 }} />
  </>
);
const Sol1Table: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const rows = mkRows(l);
  const dots: DotSpec[] = [
    ...D_A.z3.slice(0, 2).map((p) => ({ p, s: l(1, 0.8), lab: true })),
    ...D_A.z3.slice(2).map((p) => ({ p, s: l(3, 0.55), lab: true })),
    ...D_A.z1.slice(0, 2).map((p) => ({ p, s: l(5, 0.8), lab: true })),
    ...D_A.z1.slice(2).map((p) => ({ p, s: l(6, 0.6), lab: true })),
  ];
  return (
    <AbsoluteFill>
      <Fig v={V0} side={0} wall={-99} dots={dots} />
      <Fd x={1100} y={72} s={l(0, 0.15)} left><T tex={'y=3-x'} size={52} /></Fd>
      <Fd x={1100} y={140} s={l(0, 0.45)} left><T tex={'z^2=18-x^2-y^2'} size={52} /></Fd>
      <TableHead s={l(0, 0.7)} />
      {rows.map((r, i) => (
        <TableRow key={i} i={i} r={r} top={TOP} h={ROWH} />
      ))}
      <Fd x={1100} y={800} s={l(2, 0.75)} e={l(3, 0.1)} left><Pill bg={RED} size={42}>13 is not a square</Pill></Fd>
      <Fd x={1100} y={800} s={l(4, 0.0)} e={l(5, 0.2)} left><Pill bg={VIO} size={42}>don't stop!</Pill></Fd>
      <Fd x={1100} y={800} s={l(7, 0.45)} left><div style={{ display: 'flex', gap: 16, alignItems: 'center' }}><Pill bg={RED} size={42}>29 &gt; 18: too big</Pill><Txt size={40} color={C.muted}>further out: bigger</Txt></div></Fd>
    </AbsoluteFill>
  );
};

// ---------- sol1-answer ----------
const Sol1Answer: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const rows = mkRows(() => -99).map((r) => ({ ...r, at: r.at.map(() => -99) }));
  const shrink = 1 - 0.2 * ease(f, 4, 22);
  const dots: DotSpec[] = ALL8.map((p) => ({ p, s: -99, lab: false, glow: l(0, 0.62) }));
  const dim = 1 - 0.7 * ease(f, l(0, 0.1), 12);
  return (
    <AbsoluteFill>
      <Fig v={V0} side={0} dots={dots} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${shrink})`, transformOrigin: `${X0}px 110px` }}>
        <TableHead s={-99} />
        {rows.map((r, i) => (
          <div key={i} style={{ opacity: r.ok ? 1 : dim }}>
            <TableRow i={i} r={r} top={TOP} h={ROWH} />
          </div>
        ))}
        {[0, 3, 4, 5].map((i) => (
          <Fd key={i} x={X0 + 770 + 40} y={TOP + i * ROWH + ROWH / 2} s={l(0, 0.35 + i * 0.03)} left><Txt size={68} color={VIO} weight={900}>×2</Txt></Fd>
        ))}
      </div>
      <Fd x={1480} y={720} s={l(0, 0.62)}><T tex={'4\\times2=8'} size={110} color={OK} /></Fd>
      <Check x={1130} y={840} start={l(1, 0.1)}>
        <span>Choice D: <b style={{ color: OK }}>8</b></span>
      </Check>
      <Sequence from={l(1, 0.88)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </AbsoluteFill>
  );
};

// ---------- sol2-hinge ----------
const Sol2Hinge: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const P = mk(V0);
  const tA = ease(f, l(1, 0.12), 60) ; // 0 → T0 over line 1
  const tB = ease(f, l(2, 0.1), 150); // T0 → T0 + 2π over line 2
  const t = f < l(2, 0.1) ? tA * T0 : T0 + tB * Math.PI * 2;
  const showC = f >= l(1, 0.05);
  const C3 = circ(t);
  const [cx, cy] = P(C3);
  const [mx, my] = P(M3);
  const [ox, oy] = P(O3);
  const [ax, ay] = P(A3);
  const spots: P3[] = [circ(Math.PI), circ(0)];
  const hh = P(G3);
  // right angle at M between M→A and M→G
  const ua: P3 = [0.5, 0.5, 0];
  const ug: P3 = [-0.4, 0.4, 0.8];
  const ra = [M3, [M3[0] + ua[0] * 0.7, M3[1] + ua[1] * 0.7, 0], [M3[0] + ua[0] * 0.7 + ug[0] * 0.5, M3[1] + ua[1] * 0.7 + ug[1] * 0.5, ug[2] * 0.5], [M3[0] + ug[0] * 0.5, M3[1] + ug[1] * 0.5, ug[2] * 0.5]] as P3[];
  const hinged = f >= l(3, 0.0);
  const Cp = hinged ? G3 : C3;
  const [px, py] = P(Cp);
  void cx;
  void cy;
  return (
    <AbsoluteFill>
      <Fig
        v={V0}
        side={0}
       
        floor={l(0, 0.05)}
        tag3d={l(0, 0.1)}
        ellipse={{ s: l(2, 0.1), dur: 150, from: T0 }}
        svg={(p) => (
          <g>
            {spots.map((s, i) => {
              const [sx, sy] = p(s);
              const o = ease(f, l(0, 0.45 + i * 0.1), 10) * (1 - ease(f, l(1, 0.1), 10));
              return (
                <g key={i} opacity={o}>
                  <polyline points={`${ox},${oy} ${sx},${sy} ${ax},${ay}`} fill={RED} fillOpacity={0.08} stroke={RED} strokeWidth={3} strokeDasharray="8 8" strokeOpacity={0.6} />
                  <circle cx={sx} cy={sy} r={17} fill="none" stroke={RED} strokeWidth={6} />
                </g>
              );
            })}
            {showC && <polygon points={`${ox},${oy} ${px},${py} ${ax},${ay}`} fill={VIO} fillOpacity={0.14} stroke={VIO} strokeWidth={3} />}
            {showC && <circle cx={px} cy={py} r={13} fill={VIO} />}
            {f >= l(2, 0.35) && <circle cx={mx} cy={my} r={22} fill="none" stroke={VIO} strokeWidth={5} opacity={ease(f, l(2, 0.35), 8)} />}
            {f >= l(1, 0.0) && <rect x={mx - 11} y={my - 11} width={22} height={22} rx={5} fill={VIO} opacity={ease(f, l(1, 0), 8)} />}
            {f >= l(3, 0.1) && (
              <g opacity={ease(f, l(3, 0.1), 10)}>
                <line x1={mx} y1={my} x2={hh[0]} y2={hh[1]} stroke={VIO} strokeWidth={7} />
                <line x1={mx} y1={my} x2={ax} y2={ay} stroke={GRN} strokeWidth={14} strokeLinecap="round" opacity={0.65} />
              </g>
            )}
            {f >= l(4, 0.3) && <polygon points={pts(p, ra)} fill="none" stroke={C.ink} strokeWidth={4} opacity={ease(f, l(4, 0.3), 8)} />}
          </g>
        )}
        html={() => (
          <>
            <Fd x={mx - 180} y={my + 150} s={l(2, 0.5)} left style={{ transform: 'translate(0,-50%)' }}><Txt size={48} color={VIO}>(1.5,1.5,0)</Txt></Fd>
            <Fd x={hh[0] + 20} y={(hh[1] + my) / 2 - 40} s={l(3, 0.2)} left><Txt size={60} color={VIO} weight={900}>h</Txt></Fd>
            <Fd x={520} y={585} s={l(3, 0.45)} left><Txt size={48} color={GRN}>half side</Txt></Fd>
          </>
        )}
      />
      <Fd x={1090} y={230} s={l(3, 0.55)} left><T tex={'\\left(\\tfrac{1}{2}\\,\\text{side}\\right)^2=\\dfrac{18}{4}=4.5'} size={56} /></Fd>
      <Fd x={1090} y={400} s={l(4, 0.2)} left><T tex={'h^2=18-4.5=13.5'} size={60} /></Fd>
      <Fd x={1090} y={540} s={l(2, 0.55)} left><Txt size={48} color={C.muted}>the corner traces a circle</Txt></Fd>
    </AbsoluteFill>
  );
};

// ---------- sol2-odd ----------
const Sol2Odd: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const move = ease(f, l(5, 0.0), 18);
  const keyY = 745 - move * (745 - 150);
  const fade = 1 - ease(f, l(5, 0.0), 12);
  const dots: DotSpec[] = [
    ...D_A.z3.map((p) => ({ p, s: l(7, 0.75), lab: true, glow: l(7, 0.8) })),
    ...D_A.z1.map((p) => ({ p, s: l(8, 0.75), lab: true, glow: l(8, 0.8) })),
  ];
  return (
    <AbsoluteFill>
      <Fig v={V0} side={0} ellipse="full" dots={dots}
        svg={(p) => {
          const o = ease(f, l(0, 0.35), 10) * fade;
          return (
            <g opacity={o}>
              {arrow(p, M3, [3.5, 1.5, 0], VIO, 6)}
              {arrow(p, [3.5, 1.5, 0], [3.5, -0.5, 0], RED, 6)}
            </g>
          );
        }}
        html={() => (
          <>
            <Fd x={600} y={596} s={l(0, 0.4)} e={l(5, 0)} left><Txt size={52} color={VIO} weight={900}>d</Txt></Fd>
            <Fd x={440} y={580} s={l(0, 0.55)} e={l(5, 0)} left><Txt size={52} color={RED} weight={900}>−d</Txt></Fd>
          </>
        )}
      />
      <RowTex y={170} s={l(0, 0.45)} e={l(5, 0)} tex={'x=1.5+d'} />
      <RowTex y={260} s={l(0, 0.6)} e={l(5, 0)} tex={'y=1.5-d'} />
      <RowTex y={370} s={l(1, 0.35)} e={l(5, 0)} tex={'d^2+d^2+z^2=13.5'} />
      <Fd x={1090} y={475} s={l(2, 0.3)} e={l(5, 0)} left><T tex={'4d^2+2z^2=27'} size={56} /></Fd>
      <Fd x={1090} y={580} s={l(3, 0.5)} e={l(5, 0)} left>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}><T tex={'k=2d=2x-3'} size={56} /><Pill bg={VIO} size={44}>odd</Pill></div>
      </Fd>
      <Fd x={1090} y={655} s={l(3, 0.75)} e={l(5, 0)} left><Txt size={48} color={C.muted}>x whole → 2x−3 odd</Txt></Fd>
      <div style={{ opacity: 1 }}>
        <Fd x={1090} y={keyY} s={l(4, 0.3)} left><div style={{ border: `5px solid ${VIO}`, borderRadius: 18, padding: '4px 22px' }}><T tex={'k^2+2z^2=27'} size={60} /></div></Fd>
      </div>
      <Fd x={1090} y={270} s={l(5, 0.3)} left>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <T tex={'1,\\ 9,\\ 25'} size={60} />
          <T tex={'\\textcolor{#aab0bf}{49}'} size={60} />
          <Txt size={40} color={C.muted}>too big</Txt>
        </div>
      </Fd>
      <Fd x={1010} y={600} s={l(6, 0.3)} left><div style={{ display: 'flex', alignItems: 'center', gap: 16 }}><T tex={'27-1=26,\\ z^2=13'} size={52} /><Txt size={56} color={RED} weight={900}>✗</Txt></div></Fd>
      <Fd x={1010} y={690} s={l(7, 0.2)} left><div style={{ display: 'flex', alignItems: 'center', gap: 16 }}><T tex={'27-9=18,\\ z^2=9,\\ z=\\pm3'} size={52} /><Txt size={56} color={OK} weight={900}>✓</Txt></div></Fd>
      <Fd x={1010} y={780} s={l(8, 0.2)} left><div style={{ display: 'flex', alignItems: 'center', gap: 16 }}><T tex={'27-25=2,\\ z^2=1,\\ z=\\pm1'} size={52} /><Txt size={56} color={OK} weight={900}>✓</Txt></div></Fd>
      <Fd x={1090} y={440} s={l(9, 0.45)} left><Boxed tex={'2\\times2\\times2=8'} size={68} /></Fd>
      <Sequence from={l(9, 1.0)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </AbsoluteFill>
  );
};

// ---------- sol2-when ----------
const Sol2When: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const dots: DotSpec[] = ALL8.map((p) => ({ p, s: -99 }));
  const pairs = (a: P3, b: P3, col: string, s: number) => (p: Pr, f: number) => {
    const [x1, y1] = p(a);
    const [x2, y2] = p(b);
    return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={col} strokeWidth={4} strokeDasharray="10 8" opacity={ease(f, s, 12)} />;
  };
  return (
    <AbsoluteFill>
      <Fig v={V0} side={0} ellipse="full" dots={dots}
        svg={(p, f) => (
          <g>
            {D_A.z3.concat(D_A.z1).filter((q) => q[2] > 0).map((q, i) => (
              <g key={i}>{pairs(q, [q[0], q[1], -q[2]], AX, l(0, 0.5))(p, f)}</g>
            ))}
            {[[D_A.z3[0], D_A.z3[2]], [D_A.z3[1], D_A.z3[3]], [D_A.z1[0], D_A.z1[2]], [D_A.z1[1], D_A.z1[3]]].map(([a, b], i) => (
              <g key={i}>{pairs(a, b, RED, l(0, 0.7))(p, f)}</g>
            ))}
          </g>
        )}
      />
      <Fd x={1480} y={330} s={l(0, 0.15)}>
        <div style={{ background: C.card, border: `6px solid ${VIO}`, borderRadius: 30, padding: '20px 36px', textAlign: 'center' }}>
          <Txt size={52} color={VIO} weight={900}>spins around an edge</Txt>
          <Txt size={64} color={C.ink} weight={900}>→ think circle</Txt>
        </div>
      </Fd>
      <Fd x={1130} y={560} s={l(0, 0.5)} left><div style={{ display: 'flex', alignItems: 'center', gap: 16 }}><div style={{ width: 60, height: 0, borderTop: `6px dashed ${AX}` }} /><Txt size={44} color={C.muted}>mirror: z → −z</Txt></div></Fd>
      <Fd x={1130} y={640} s={l(0, 0.7)} left><div style={{ display: 'flex', alignItems: 'center', gap: 16 }}><div style={{ width: 60, height: 0, borderTop: `6px dashed ${RED}` }} /><Txt size={44} color={C.muted}>mirror: x ↔ y</Txt></div></Fd>
    </AbsoluteFill>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; s: number; letter: string; val: string; note: string; children?: React.ReactNode }> = ({ x, y, s, letter, val, note, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  return (
    <div style={{ opacity: p, transform: `translateY(${(1 - p) * 24}px)` }}>
      <Card x={x} y={y} w={780} h={320} border={RED}>
        <div style={{ position: 'absolute', left: 30, top: 18, display: 'flex', alignItems: 'baseline', gap: 18 }}>
          <span style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>Choice {letter}</span>
          <span style={{ fontSize: 72, fontWeight: 900, color: RED }}>{val}</span>
        </div>
        <div style={{ position: 'absolute', left: 30, top: 105, width: 720, fontSize: 42, fontWeight: 700, color: C.ink, lineHeight: 1.2 }}>{note}</div>
        {children}
      </Card>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <TrapCard x={160} y={140} s={l(0, 0.1)} letter="B" val="4" note="Only x and y from 0 to 3.">
        <Fd x={30} y={205} s={l(1, 0.1)} left>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <T tex={'2+2=4'} size={60} />
            <Txt size={46} color={VIO}>(0,3,±3) (3,0,±3)</Txt>
          </div>
        </Fd>
        <Fd x={30} y={268} s={l(1, 0.5)} left><Txt size={46} color={RED}>missed: the negatives</Txt></Fd>
      </TrapCard>
      <TrapCard x={980} y={140} s={l(2, 0.1)} letter="C" val="6" note="Counting x from 0 up.">
        <Fd x={30} y={205} s={l(2, 0.35)} left>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <T tex={'2+2+2=6'} size={60} />
            <Txt size={46} color={VIO}>(4,−1,±1) ✓</Txt>
          </div>
        </Fd>
        <Fd x={30} y={268} s={l(2, 0.6)} left><Txt size={46} color={RED}>missed: (−1,4,±1)</Txt></Fd>
      </TrapCard>
      <TrapCard x={160} y={510} s={l(3, 0.1)} letter="A" val="2" note="Flat-paper thinking.">
        <Fd x={30} y={205} s={l(3, 0.4)} left>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            <svg width={160} height={70}><circle cx={35} cy={35} r={20} fill="none" stroke={RED} strokeWidth={7} /><circle cx={115} cy={35} r={20} fill="none" stroke={RED} strokeWidth={7} /></svg>
            <Txt size={46} color={RED}>count 2 spots</Txt>
          </div>
        </Fd>
        <Fd x={30} y={268} s={l(4, 0.1)} left><Txt size={46} color={RED}>neither is a lattice point</Txt></Fd>
      </TrapCard>
      <TrapCard x={980} y={510} s={l(5, 0.1)} letter="E" val="12" note="Also counting x = 1 and 2.">
        <Fd x={30} y={205} s={l(5, 0.4)} left>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <T tex={'z^2=13'} size={56} />
            <Txt size={46} color={RED}>13 ≠ square</Txt>
          </div>
        </Fd>
        <Fd x={30} y={268} s={l(5, 0.6)} left><T tex={'\\textcolor{#ef4343}{\\cancel{8+4=12}}'} size={48} /></Fd>
      </TrapCard>
    </AbsoluteFill>
  );
};

// ---------- variant ----------
const VariantCard: React.FC<{ start?: number; two?: number }> = ({ start = -99, two = -99 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 740, top: 150, width: 1120, boxSizing: 'border-box', padding: '26px 38px', background: C.card, borderRadius: 28, border: `5px solid ${VIO}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.35, opacity: p, transform: `translateY(${(1 - p) * 24}px)` }}>
        An equilateral triangle has corners (0, 0, 0) and (5, 5, 0). Its third corner is a lattice point.
        <div style={{ marginTop: 18, fontWeight: 900, color: VIO, opacity: ease(f, two, 12) }}>How many lattice points?</div>
      </div>
    </>
  );
};
const V2: V = { ox: 330, oy: 480, s: 52 };
const VarFig: React.FC<{ s?: number }> = ({ s = 0 }) => (
  <Fig v={V2} A={[5, 5, 0]} side={s} />
);
const Variant: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <VarFig s={l(0, 0.1)} />
      <VariantCard start={l(0, 0.15)} two={l(1, 0.15)} />
    </AbsoluteFill>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <VarFig s={-99} />
    <VariantCard start={-99} two={-99} />
    <PauseCountdown scene={scene} y={700} />
  </AbsoluteFill>
);

// ---------- variant-answer ----------
const VCOLW = [300, 300, 300, 300];
const VX0 = 960 - 600;
const vC = (k: number) => VX0 + VCOLW.slice(0, k).reduce((a, b) => a + b, 0) + VCOLW[k] / 2;
const VRow: React.FC<{ i: number; s: number; c: string[]; ok: boolean }> = ({ i, s, c, ok }) => {
  const f = useCurrentFrame();
  const y = 330 + i * 76;
  return (
    <>
      <div style={{ position: 'absolute', left: VX0, top: y - 35, width: 1200, height: 70, borderRadius: 14, background: ok ? 'rgba(33,196,93,0.14)' : 'rgba(239,67,67,0.10)', opacity: ease(f, s, 10) }} />
      {c.map((t, k) => (
        <Fd key={k} x={vC(k)} y={y} s={s + k * 9}><div style={{ fontSize: 52, fontWeight: 800, color: k === 3 ? (ok ? OK : RED) : k === 2 && t.startsWith('−') ? RED : C.ink }}>{t}</div></Fd>
      ))}
    </>
  );
};
const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <Fd x={380} y={150} s={l(0, 0.3)}><T tex={'5^2+5^2=50'} size={60} /></Fd>
      <Fd x={880} y={150} s={l(0, 0.65)}><T tex={'x+y=5'} size={60} /></Fd>
      <Fd x={1440} y={150} s={l(1, 0.0)}><T tex={'z^2=50-(x^2+y^2)'} size={60} /></Fd>
      <Fd x={vC(0)} y={250} s={l(1, 0.0)}><T tex={'x'} size={56} /></Fd>
      <Fd x={vC(1)} y={250} s={l(1, 0.0)}><T tex={'x^2+y^2'} size={56} /></Fd>
      <Fd x={vC(2)} y={250} s={l(1, 0.0)}><T tex={'z^2'} size={56} /></Fd>
      <Fd x={vC(3)} y={250} s={l(1, 0.0)}><T tex={'z'} size={56} /></Fd>
      <div style={{ position: 'absolute', left: VX0, top: 285, width: 1200, height: 4, background: GREYB }} />
      <VRow i={0} s={l(1, 0.3)} c={['0 or 5', '25', '25', '±5']} ok />
      <VRow i={1} s={l(2, 0.1)} c={['1 or 4', '17', '33', '✗']} ok={false} />
      <VRow i={2} s={l(2, 0.55)} c={['2 or 3', '13', '37', '✗']} ok={false} />
      <VRow i={3} s={l(3, 0.1)} c={['−1 or 6', '37', '13', '✗']} ok={false} />
      <VRow i={4} s={l(3, 0.55)} c={['−2 or 7', '53', '−3', '✗']} ok={false} />
      <Fd x={1590} y={634} s={l(3, 0.7)} left><Txt size={40} color={RED}>too big</Txt></Fd>
      <Fd x={960} y={745} s={l(4, 0.5)}><Boxed tex={'2\\times2=4'} size={76} /></Fd>
      <Sequence from={l(4, 1.0)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </AbsoluteFill>
  );
};

// ---------- recap ----------
const RCard: React.FC<{ x: number; start: number; children: React.ReactNode; tag: string; border: string }> = ({ x, start, children, tag, border }) => (
  <Fd x={x} y={430} s={start}>
    <div style={{ width: 880, height: 560, boxSizing: 'border-box', background: C.card, borderRadius: 32, border: `6px solid ${border}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
      {children}
      <Pill bg={border} size={46} style={{ marginTop: 14 }}>{tag}</Pill>
    </div>
  </Fd>
);
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const mini: [string, string, boolean][] = [['x=0', 'z=\\pm3', false], ['x=1', '\\text{no}', false], ['x=-1', 'z=\\pm1', true]];
  return (
    <AbsoluteFill>
      <RCard x={500} start={l(0, 0.3)} tag="subtract: squares cancel" border={GRN}>
        <T tex={'x^2+y^2+z^2=18'} size={48} />
        <T tex={'(x-3)^2+(y-3)^2+z^2=18'} size={48} />
        <T tex={'\\downarrow'} size={56} color={RED} />
        <T tex={'x+y=3'} size={76} color={OK} />
      </RCard>
      <RCard x={1420} start={l(1, 0.15)} tag="check the negatives" border={VIO}>
        {mini.map(([a, b, hi], i) => (
          <div key={i} style={{ background: hi ? 'rgba(123,97,255,0.18)' : 'transparent', border: hi ? `5px solid ${VIO}` : '5px solid transparent', borderRadius: 18, padding: '4px 36px', display: 'flex', gap: 30, alignItems: 'center' }}>
            <T tex={a} size={64} />
            <T tex={'\\to'} size={56} />
            <T tex={b} size={64} />
          </div>
        ))}
      </RCard>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </AbsoluteFill>
  );
};

// ---------- thumbnail ----------
export const Thumb: React.FC = () => {
  const k = 0.88;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Think</span>, <span key="b">It's <span style={{ color: RED }}>4</span>?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 640, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: -290 * k, top: -140 * k, width: 1920, height: 1080, transform: `scale(${k})`, transformOrigin: '0 0' }}>
          <Fig v={V0} side={-99} ghost={{ s: -99 }} ellipse="full" />
        </div>
      </div>
    </ThumbFrame>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1,
  'sol1-eq': Sol1Eq, 'sol1-subtract': Sol1Subtract, 'sol1-table': Sol1Table, 'sol1-answer': Sol1Answer,
  'sol2-hinge': Sol2Hinge, 'sol2-odd': Sol2Odd, 'sol2-when': Sol2When,
  traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

void interpolate;
void clamp;
void Card;
