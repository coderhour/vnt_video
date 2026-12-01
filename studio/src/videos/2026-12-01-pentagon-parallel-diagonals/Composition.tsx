import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-pentagon-parallel-diagonals';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // AD / BC
const VIO = C.violet; // CE / AB
const AMB = C.amber; // AC / DE
const DKG = '#0a7a52'; // PD
const GREY1 = '#8a91a0'; // BD / EA
const GREY2 = '#5b6270'; // EB / CD
const OK = C.green;
const RED = C.red;
const BLU = C.blue;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- building blocks ----------
const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: fade(f, from, to) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end = INF, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: fade(f, start, end) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: fade(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number; color?: string }> = ({ x, y, value, start, r = 120, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};


const MUT = C.muted;
const gl = (f: number, w: [number, number]) => ease(f, w[0], 8) * (1 - ease(f, w[1] - 8, 8));

// ---------- the pentagon (math coords, y up) ----------
type Pt = [number, number];
type Win = [number, number];
const MAIN: Pt[] = [[0, 0], [2, 0], [3.026, 2.819], [1.66, 4.561], [-0.21, 2.819]];
const REG: Pt[] = [[0.045, 0.319], [2.545, 0.319], [3.318, 2.697], [1.295, 4.167], [-0.727, 2.697]];
const IDX: Record<string, number> = { A: 0, B: 1, C: 2, D: 3, E: 4 };
const lineX = (a: Pt, b: Pt, c: Pt, d: Pt): Pt => {
  const d1 = [b[0] - a[0], b[1] - a[1]], d2 = [d[0] - c[0], d[1] - c[1]];
  const den = d1[0] * d2[1] - d1[1] * d2[0];
  const t = ((c[0] - a[0]) * d2[1] - (c[1] - a[1]) * d2[0]) / den;
  return [a[0] + t * d1[0], a[1] + t * d1[1]];
};
const vp = (pts: Pt[], ch: string): Pt => (ch === 'P' ? lineX(pts[0], pts[3], pts[2], pts[4]) : pts[IDX[ch]]);
const sg = (pts: Pt[], n: string): [Pt, Pt] => [vp(pts, n[0]), vp(pts, n[1])];
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);

const PAIR: Record<string, { c: string; n: number }> = {
  AB: { c: VIO, n: 1 }, CE: { c: VIO, n: 1 },
  AD: { c: GRN, n: 2 }, BC: { c: GRN, n: 2 },
  AC: { c: AMB, n: 3 }, DE: { c: AMB, n: 3 },
  BD: { c: GREY1, n: 1 }, AE: { c: GREY1, n: 1 },
  BE: { c: GREY2, n: 2 }, CD: { c: GREY2, n: 2 },
};
const SUB: Record<string, string> = { AP: 'AD', DP: 'AD', CP: 'CE', EP: 'CE' };
const pk = (n: string) => {
  const k = [...n].sort().join('');
  return SUB[k] ?? k;
};

const FX = 400, FY = 742, FS = 118; // A on screen, px per unit
const mm = (p: Pt): Pt => [FX + p[0] * FS, FY - p[1] * FS];

const Chev: React.FC<{ a: Pt; b: Pt; n: number; color: string; o?: number; sw?: number; big?: number }> = ({ a, b, n, color, o = 1, sw = 6, big = 1 }) => {
  let dx = b[0] - a[0], dy = b[1] - a[1];
  if (dx < -1e-6 || (Math.abs(dx) < 1e-6 && dy < 0)) { dx = -dx; dy = -dy; }
  const L = Math.hypot(dx, dy) || 1;
  const u = [dx / L, dy / L], v = [-u[1], u[0]];
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  return (
    <g opacity={o}>
      {range(n).map((i) => {
        const off = (i - (n - 1) / 2) * 18 * big;
        const cx = mx + u[0] * off, cy = my + u[1] * off;
        const p = (du: number, dv: number) => `${cx + (u[0] * du + v[0] * dv) * big},${cy + (u[1] * du + v[1] * dv) * big}`;
        return <polyline key={i} points={`${p(-7, 12)} ${p(6, 0)} ${p(-7, -12)}`} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />;
      })}
    </g>
  );
};

const arcPath = (v: Pt, t1: Pt, t2: Pt, r: number) => {
  const a1 = Math.atan2(t1[1] - v[1], t1[0] - v[0]);
  const a2 = Math.atan2(t2[1] - v[1], t2[0] - v[0]);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  return `M ${v[0] + r * Math.cos(a1)} ${v[1] + r * Math.sin(a1)} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${v[0] + r * Math.cos(a2)} ${v[1] + r * Math.sin(a2)}`;
};

const DIAGS = ['AC', 'BD', 'CE', 'AD', 'BE'];
const RING = ['AD', 'CE', 'BD', 'AC', 'BE'];

type FigProps = {
  pts?: Pt[]; from?: number; end?: number; op?: number; diag?: number;
  hl?: Record<string, Win[]>; hlc?: Record<string, string>; tk?: Record<string, number>;
  adQ?: boolean; p?: number; shade?: { poly: string; color: string; a: number; b?: number; op?: number }[];
  sl?: Record<string, [string, number]>; slc?: Record<string, string>; ring?: number; ringStep?: number; arcs?: number;
  ghost?: { rot: number; sc: number; op: number }; vlab?: boolean; pOff?: Pt;
};

const Fig: React.FC<FigProps> = ({ pts = MAIN, from = -99, end = INF, op = 1, diag = -99, hl = {}, hlc = {}, tk = {}, adQ = false, p: pAt = INF, shade = [], sl = {}, slc = {}, ring = INF, ringStep = 34, arcs = INF, ghost, vlab = true, pOff = [-34, -22] }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= end) return null;
  const o = ease(f, from, 10) * (1 - ease(f, end - 8, 8)) * op;
  const m = (p: Pt): Pt => [FX + p[0] * FS, FY - p[1] * FS];
  const V = (ch: string) => m(vp(pts, ch));
  const poly = (s: string) => [...s].map((c) => V(c).join(',')).join(' ');
  const segS = (n: string): [Pt, Pt] => [V(n[0]), V(n[1])];
  const cx = pts.reduce((a, q) => a + q[0], 0) / 5, cy = pts.reduce((a, q) => a + q[1], 0) / 5;
  const cen = m([cx, cy]);
  const out = (q: Pt, d: number): Pt => {
    const dx = q[0] - cen[0], dy = q[1] - cen[1];
    const L = Math.hypot(dx, dy) || 1;
    return [q[0] + (dx / L) * d, q[1] + (dy / L) * d];
  };
  const colOf = (n: string) => hlc[n] ?? PAIR[pk(n)]?.c ?? C.ink;
  const Pp = V('P');
  const ringX = RING.map((n, j) => {
    const [a, b] = sg(pts, n);
    const [c, d] = sg(pts, RING[(j + 1) % 5]);
    return m(lineX(a, b, c, d));
  });
  return (
    <Ov>
      <g opacity={o}>
        {shade.map((sh, i) => (
          <polygon key={i} points={poly(sh.poly)} fill={sh.color} opacity={(sh.op ?? 0.28) * ease(f, sh.a, 12) * (1 - ease(f, (sh.b ?? INF) - 8, 8))} />
        ))}
        {DIAGS.map((n) => {
          const [a, b] = segS(n);
          return <line key={n} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={PAIR[pk(n)].c} strokeWidth={4} opacity={0.5 * ease(f, diag, 14)} />;
        })}
        <polygon points={pts.map((q) => m(q).join(',')).join(' ')} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        {Object.entries(hl).map(([n, ws]) => {
          const [a, b] = segS(n);
          const g = Math.max(0, ...ws.map((w) => gl(f, w)));
          if (g <= 0) return null;
          return <line key={n} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={colOf(n)} strokeWidth={n === 'AD' ? 16 : 14} strokeLinecap="round" opacity={g * (0.82 + 0.18 * Math.sin(f / 4))} />;
        })}
        {Object.entries(tk).map(([n, st]) => {
          const [a, b] = segS(n);
          return <Chev key={n} a={a} b={b} n={PAIR[pk(n)].n} color={colOf(n)} o={ease(f, st, 10)} />;
        })}
        {f >= arcs && (
          <g opacity={ease(f, arcs, 12)} fill="none" strokeWidth={5} strokeLinecap="round">
            {[36, 47].map((r) => <path key={'a' + r} d={arcPath(Pp, V('D'), V('E'), r)} stroke={C.ink} />)}
            {[36, 47].map((r) => <path key={'b' + r} d={arcPath(Pp, V('A'), V('C'), r)} stroke={C.ink} />)}
            <path d={arcPath(V('D'), V('E'), V('A'), 46)} stroke={BLU} />
            <path d={arcPath(V('A'), V('C'), V('D'), 46)} stroke={BLU} />
          </g>
        )}
        {ghost && ghost.op > 0 && (() => {
          const rr = (ghost.rot * Math.PI) / 180;
          const tf = (ch: string): Pt => {
            const v = V(ch);
            const dx = v[0] - Pp[0], dy = v[1] - Pp[1];
            return [Pp[0] + (dx * Math.cos(rr) - dy * Math.sin(rr)) * ghost.sc, Pp[1] + (dx * Math.sin(rr) + dy * Math.cos(rr)) * ghost.sc];
          };
          const gp = [Pp, tf('D'), tf('E')];
          return <polygon points={gp.map((q) => q.join(',')).join(' ')} fill={BLU} fillOpacity={0.35} stroke={BLU} strokeWidth={5} strokeDasharray="12 8" opacity={ghost.op} />;
        })()}
        {f >= ring - 2 && (
          <g>
            {range(5).map((j) => {
              const st = ring + j * ringStep;
              const [a, b] = j === 0 ? [ringX[4], ringX[0]] : [ringX[j - 1], ringX[j]];
              const t0 = j === 0 ? ring + 4.6 * ringStep : st;
              const col = PAIR[pk(RING[j])].c;
              return <line key={j} x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * ease(f, t0, 14)} y2={a[1] + (b[1] - a[1]) * ease(f, t0, 14)} stroke={col} strokeWidth={9} strokeLinecap="round" opacity={ease(f, t0, 6)} />;
            })}
            {range(5).map((j) => {
              const st = ring + j * ringStep;
              const w: Win = [st, st + ringStep + 10];
              const g = gl(f, w);
              return (
                <g key={j}>
                  {[RING[j], RING[(j + 1) % 5]].map((n) => {
                    const [a, b] = segS(n);
                    return <line key={n} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={PAIR[pk(n)].c} strokeWidth={14} strokeLinecap="round" opacity={g * 0.85} />;
                  })}
                  <circle cx={ringX[j][0]} cy={ringX[j][1]} r={11 * pop(f, st)} fill={C.ink} />
                </g>
              );
            })}
          </g>
        )}
        {pAt < INF && f >= pAt && (
          <g opacity={ease(f, pAt, 8)}>
            <circle cx={Pp[0]} cy={Pp[1]} r={10} fill={BLU} />
            <text x={Pp[0] + pOff[0]} y={Pp[1] + pOff[1]} fontSize={56} fontWeight={900} fill={BLU} textAnchor="middle" fontFamily="inherit">P</text>
          </g>
        )}
        {adQ && (() => {
          const [a, b] = segS('AD');
          const q: Pt = [a[0] + (b[0] - a[0]) * 0.86, a[1] + (b[1] - a[1]) * 0.86];
          return (
            <g>
              <circle cx={q[0]} cy={q[1]} r={30} fill="#fff" stroke={GRN} strokeWidth={6} />
              <text x={q[0]} y={q[1] + 2} fontSize={46} fontWeight={900} fill={GRN} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">?</text>
            </g>
          );
        })()}
        {Object.entries(sl).map(([n, [txt, st]]) => {
          const [a, b] = segS(n);
          const q = out([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], 44);
          return <text key={n} x={q[0]} y={q[1] + 2} fontSize={56} fontWeight={900} fill={slc[n] ?? colOf(n)} textAnchor="middle" dominantBaseline="central" fontFamily="inherit" opacity={ease(f, st, 10)}>{txt}</text>;
        })}
        {pts.map((q, i) => {
          const v = m(q);
          const l = out(v, 48);
          return (
            <g key={i}>
              <circle cx={v[0]} cy={v[1]} r={8} fill={C.ink} />
              {vlab && <text x={l[0]} y={l[1] + 2} fontSize={56} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">{'ABCDE'[i]}</text>}
            </g>
          );
        })}
      </g>
    </Ov>
  );
};

// ---------- small shared pieces ----------
const CH: [string, string][] = [
  ['A', T`\dfrac{3\sqrt5-3}{2}`], ['B', T`\dfrac{3+\sqrt5}{2}`], ['C', T`\dfrac{3+3\sqrt5}{2}`], ['D', T`\dfrac{9+3\sqrt5}{2}`], ['E', T`\dfrac{5+5\sqrt5}{2}`],
];
const ChoiceChip: React.FC<{ i: number; start: number; y0?: number }> = ({ i, start, y0 = 260 }) => {
  const f = useCurrentFrame();
  const x = i % 2 === 0 ? 870 : 1380;
  const y = y0 + Math.floor(i / 2) * 185;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 480, height: 170, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 22, padding: '0 28px', background: '#fff', borderRadius: 22, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10) }}>
      <span style={{ fontSize: 52, color: C.muted, fontWeight: 900 }}>{CH[i][0]}</span>
      <Tex tex={CH[i][1]} size={52} />
    </div>
  );
};

// pair rows: [tex, segments]
const PAIRS: [string, string, string][] = [
  [T`AC\parallel DE`, 'AC', 'DE'], [T`BD\parallel EA`, 'BD', 'AE'], [T`CE\parallel AB`, 'CE', 'AB'], [T`DA\parallel BC`, 'AD', 'BC'], [T`EB\parallel CD`, 'BE', 'CD'],
];
const pairColor = (n: string) => PAIR[pk(n)].c;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const s0 = S(0, 0.3);
  const introTk: Record<string, number> = {};
  PAIRS.forEach(([, a, b]) => { introTk[a] = 55; introTk[b] = 55; });
  return (
    <>
      <Fig adQ tk={introTk} sl={{ AB: ['2', 60], BC: ['3', 66] }} hl={{ AD: [[-99, INF]], AP: [[S(1, 0.1), S(1, 0.45)], [S(1, 0.55), S(1, 0.9)]] }} hlc={{ AP: RED }} />
      <Eq x={900} y={130} tex={T`\text{Every diagonal}\parallel\text{a side}`} start={50} size={56} />
      <Eq x={900} y={225} tex={T`AB=2,\quad BC=3,\quad \textcolor{#0cc281}{AD=\,?}`} start={60} size={60} />
      <Box x={900} y={350} w={940} h={330} start={s0} color={RED} />
      <Label x={940} y={380} start={s0 + 6} size={48} color={C.muted}>The tempting answer</Label>
      <Eq x={960} y={445} tex={T`\dfrac{9+3\sqrt5}{2}`} start={s0 + 10} size={76} color={RED} />
      <Label x={1560} y={480} start={s0 + 24} size={150} color={RED} weight={900}>✗</Label>
      {f > 0 && null}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const pt = (i: number) => S(3, 0.04 + 0.185 * i);
  const tk: Record<string, number> = {};
  const hl: Record<string, Win[]> = {};
  PAIRS.forEach(([, a, b], i) => {
    tk[a] = pt(i); tk[b] = pt(i);
    hl[a] = [[pt(i), pt(i) + 40]]; hl[b] = [[pt(i), pt(i) + 40]];
  });
  return (
    <>
      <Fig diag={-99} hl={hl} tk={tk} sl={{ AB: ['2', S(4, 0.3)], BC: ['3', S(4, 0.5)] }} />
      <Label x={880} y={150} start={S(1, 0.25)} end={S(4, 0)} size={50}>Convex pentagon ABCDE</Label>
      <Label x={880} y={218} start={S(2, 0.1)} end={S(4, 0)} size={50}>Every diagonal is parallel to a side</Label>
      {PAIRS.map(([tex, a], i) => (
        <Eq key={i} x={900} y={300 + i * 92} tex={tex} start={pt(i)} end={S(4, 0)} size={62} color={pairColor(a) === GREY1 ? GREY2 : pairColor(a)} />
      ))}
      <Eq x={880} y={150} tex={T`AB=2`} start={S(4, 0.25)} size={64} color={VIO} />
      <Eq x={1210} y={150} tex={T`BC=3`} start={S(4, 0.45)} size={64} color={GRN} />
      <Eq x={1540} y={150} tex={T`AD=\,?`} start={S(4, 0.7)} size={64} color={GRN} />
      {range(5).map((i) => <ChoiceChip key={i} i={i} start={S(5 + Math.floor(i / 2), i % 2 === 0 ? 0.12 : 0.55)} />)}
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const pt = (i: number) => S(0, 0.04 + 0.17 * i);
  const hl: Record<string, Win[]> = {};
  const tk: Record<string, number> = {};
  PAIRS.forEach(([, a, b], i) => {
    hl[a] = [[pt(i), pt(i) + 30]]; hl[b] = [[pt(i), pt(i) + 30]];
    tk[a] = -99; tk[b] = -99;
  });
  hl.AB = [...hl.AB, [S(1, 0.12), INF]];
  hl.BC = [...hl.BC, [S(1, 0.22), INF]];
  hl.AD = [...hl.AD, [S(1, 0.55), INF]];
  return (
    <>
      <Fig hl={hl} tk={tk} sl={{ AB: ['2', -99], BC: ['3', -99] }} />
      {PAIRS.map(([tex, a], i) => (
        <Eq key={i} x={900} y={200 + i * 92} tex={tex} start={pt(i)} end={S(1, 0)} size={62} color={pairColor(a) === GREY1 ? GREY2 : pairColor(a)} />
      ))}
      <Chip x={880} y={220} start={S(1, 0.1)} color={VIO} soft size={56}><Tex tex={T`AB=2`} size={56} color={VIO} /></Chip>
      <Chip x={880} y={350} start={S(1, 0.2)} color={GRN} soft size={56}><Tex tex={T`BC=3`} size={56} color={GRN} /></Chip>
      <Chip x={880} y={480} start={S(1, 0.5)} color={GRN} size={56}><Tex tex={T`\text{Goal: }AD=\,?`} size={56} color="#fff" /></Chip>
    </>
  );
};

const CDS = 0.42;
const allTk: Record<string, number> = {};
PAIRS.forEach(([, a, b]) => { allTk[a] = -99; allTk[b] = -99; });
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Fig tk={allTk} sl={{ AB: ['2', -99], BC: ['3', -99] }} />
    <Eq x={880} y={120} tex={T`AB=2,\quad BC=3,\quad \textcolor{#0cc281}{AD=\,?}`} start={-99} size={60} />
    {range(5).map((i) => <ChoiceChip key={i} i={i} start={-99} y0={235} />)}
    {/* countdown shrunk into the empty sixth choice slot */}
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${CDS})`, transformOrigin: '0 0' }}>
      <Countdown scene={scene} seconds={5} x={1620 / CDS} y={605 / CDS + 260} tick={TICK} label={<span style={{ fontSize: 96 }}>Pause<span style={{ color: C.primary }}>!</span></span>} />
    </div>
  </>
);

// ---------- solution 1: parallelogram ----------
const SolPara: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const lab = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  const mid = (n: string): Pt => { const [a, b] = sg(MAIN, n); return mm([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); };
  const bc = mid('BC'), ab = mid('AB');
  const bcL: Pt = [bc[0] + 44, bc[1] - 6]; // approx. BC label position
  const abL: Pt = [ab[0], ab[1] + 46];
  const apT: Pt = [mid('AP')[0] - 40, mid('AP')[1]];
  const cpT: Pt = mm([2.55, 3.14]);
  const pr = ease(f, S(4, 0.15), 40);
  const sl: React.CSSProperties = { position: 'absolute', fontSize: 56, fontWeight: 900, transform: 'translate(-50%,-50%)', opacity: ease(f, S(4, 0.12), 6) };
  const a3 = lab(bcL, apT, pr), a2 = lab(abL, cpT, pr);
  return (
    <>
      <Fig p={S(0, 0.5)} sl={{ AB: ['2', -99], BC: ['3', -99] }}
        shade={[{ poly: 'ABCP', color: GRN, a: S(1, 0.3), op: 0.2 }]}
        hl={{ CP: [[S(1, 0.35), S(2, 0.05)]], AB: [[S(1, 0.35), S(2, 0.05)]], AP: [[S(2, 0.1), S(3, 0.3)]], BC: [[S(2, 0.1), S(3, 0.3)]], PD: [[S(5, 0.2), INF]] }}
        hlc={{ PD: DKG }}
        tk={{ CP: S(1, 0.4), AB: S(1, 0.4), AP: S(2, 0.15), BC: S(2, 0.15) }} />
      <Eq x={880} y={150} tex={T`P=AD\cap CE`} start={S(0, 0.5)} size={58} color={BLU} />
      <Eq x={880} y={250} tex={T`CP\parallel AB`} start={S(1, 0.4)} size={58} color={VIO} />
      <Eq x={880} y={340} tex={T`AP\parallel BC`} start={S(2, 0.15)} size={58} color={GRN} />
      <Chip x={880} y={430} start={S(3, 0.1)} color={VIO} size={54}>Parallelogram!</Chip>
      <Eq x={880} y={540} tex={T`AP=BC=3`} start={S(4, 0.4)} size={58} color={GRN} />
      <Eq x={1400} y={540} tex={T`CP=AB=2`} start={S(4, 0.65)} size={58} color={VIO} />
      {f >= S(4, 0.12) && f < S(4, 0.15) + 40 + 400 && (
        <>
          <div style={{ ...sl, left: a3[0], top: a3[1], color: GRN }}>3</div>
          <div style={{ ...sl, left: a2[0], top: a2[1], color: VIO }}>2</div>
        </>
      )}
      <Eq x={880} y={660} tex={T`AD=3+\textcolor{#0a7a52}{PD}`} start={S(5, 0.2)} size={78} />
    </>
  );
};

// ---------- solution 1: bowtie ----------
const SolBowtie: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const rot = 180 * ease(f, S(2, 0.1), 45);
  const sc = lerp(1, 3 / 1.8534, ease(f, S(2, 0.5), 45));
  const gop = ease(f, S(2, 0.05), 10) * (1 - ease(f, S(3, 0), 10));
  return (
    <>
      <Fig p={-99} shade={[{ poly: 'PAC', color: BLU, a: S(0, 0.2), op: 0.16 }, { poly: 'PDE', color: BLU, a: S(0, 0.3), op: 0.38 }]}
        hl={{ DE: [[S(1, 0.2), INF]], AC: [[S(1, 0.2), INF]] }} tk={{ DE: S(1, 0.25), AC: S(1, 0.25) }}
        arcs={S(1, 0.5)} ghost={{ rot, sc, op: gop }} pOff={[-55, 42]} />
      <Label x={880} y={150} start={S(0, 0.1)} end={S(1, 0)} size={56}>A bowtie at P</Label>
      <Eq x={880} y={150} tex={T`DE\parallel AC`} start={S(1, 0.2)} end={S(2, 0)} size={62} color={AMB} />
      <Chip x={880} y={150} start={S(2, 0.1)} end={S(3, 0)} color={BLU} size={54}>same shape</Chip>
      <Eq x={880} y={250} tex={T`\text{scale}=\dfrac{DE}{AC}`} start={S(2, 0.6)} size={54} color={BLU} />
      <Eq x={880} y={420} tex={T`\dfrac{PD}{PA}=\dfrac{DE}{AC}`} start={S(3, 0.2)} size={54} />
      <Eq x={880} y={590} tex={T`\dfrac{PE}{PC}=\dfrac{DE}{AC}`} start={S(3, 0.6)} size={54} />
    </>
  );
};

// ---------- solution 1: the stretch k ----------
const SolK: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig p={-99}
        hl={{
          AD: [[S(0, 0.3), S(1, 0)]], BC: [[S(0, 0.3), S(1, 0)]],
          AP: [[S(1, 0.2), S(1, 0.5)]], PD: [[S(1, 0.5), S(2, 0)]],
          DE: [[S(2, 0.2), S(3, 0)], [S(5, 0.2), S(6, 0)]], AC: [[S(2, 0.2), S(3, 0)], [S(5, 0.2), S(6, 0)]],
          CE: [[S(3, 0.15), S(4, 0)]], AB: [[S(3, 0.15), S(4, 0)]],
        }} hlc={{ PD: DKG }}
        ring={S(4, 0.05)} ringStep={34} />
      <Eq x={880} y={130} tex={T`k=\dfrac{AD}{BC}`} start={S(0, 0.3)} end={S(2, 0.2)} size={50} />
      <Eq x={880} y={265} tex={T`k=\dfrac{AP+PD}{AP}=1+\dfrac{PD}{PA}`} start={S(1, 0.2)} end={S(2, 0.2)} size={50} />
      <Eq x={880} y={130} tex={T`k=1+\dfrac{DE}{AC}`} start={S(2, 0.35)} size={50} />
      <Eq x={880} y={265} tex={T`\dfrac{CE}{AB}=1+\dfrac{DE}{AC}`} start={S(3, 0.35)} size={50} />
      <Label x={880} y={420} start={S(4, 0.05)} end={S(5, 0)} size={46}>5 crossings link all 5 diagonals</Label>
      <Eq x={880} y={405} tex={T`AC=k\cdot DE`} start={S(5, 0.3)} size={54} color={AMB} />
      <Label x={880} y={485} start={S(5, 0.05)} end={S(6, 0)} size={44}>every diagonal = k × its partner side</Label>
      <Eq x={880} y={490} tex={T`\dfrac{DE}{AC}=\dfrac1k`} start={S(6, 0.1)} size={50} />
      <Box x={870} y={630} w={620} h={190} start={S(6, 0.55)} color={OK} />
      <Eq x={900} y={650} tex={T`k=1+\dfrac1k`} start={S(6, 0.6)} size={62} />
    </>
  );
};

// ---------- solution 1: solve ----------
const STRIKE_Y = 593;
const SolSolve: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const e = S(4, 0);
  const strike = ease(f, S(3, 0.3), 14);
  return (
    <>
      <Fig sl={{ AB: ['2', -99], BC: ['3', -99] }} hl={{ AD: [[S(4, 0.15), INF]] }} />
      <Eq x={880} y={120} tex={T`k=1+\dfrac1k\;\Rightarrow\;\phantom{k^2=k+1}`} start={S(0, 0.05)} end={e} size={56} />
      <Eq x={880} y={120} tex={T`\phantom{k=1+\dfrac1k\;\Rightarrow\;}k^2=k+1`} start={S(0, 0.45)} end={e} size={56} />
      <Eq x={880} y={268} tex={T`k^2-k-1=0`} start={S(1, 0.4)} end={e} size={58} />
      <Eq x={880} y={355} tex={T`k=\dfrac{1\pm\sqrt5}{2}`} start={S(2, 0.45)} end={e} size={56} />
      <Eq x={880} y={510} tex={T`k=\dfrac{1-\sqrt5}{2}\approx-0.618`} start={S(3, 0.1)} end={e} size={54} color={RED} />
      <div style={{ position: 'absolute', left: 870, top: STRIKE_Y, width: 640 * strike, height: 8, background: RED, borderRadius: 4, opacity: f < e ? 1 : 0 }} />
      <Label x={1550} y={540} start={S(3, 0.3)} end={e} size={52} color={RED}>negative ✗</Label>
      <Eq x={880} y={672} tex={T`k=\dfrac{1+\sqrt5}{2}\approx1.62`} start={S(3, 0.5)} size={54} color={OK} />
      <Chip x={1450} y={702} start={S(3, 0.7)} color={GRN} size={52}>golden ratio φ</Chip>
      <Eq x={880} y={300} tex={T`AD=3k=\dfrac{3+3\sqrt5}{2}`} start={S(4, 0.2)} size={64} />
      <Badge x={1700} y={420} value="C" start={S(4, 0.88)} r={105} />
      <Chime start={S(4, 1)} />
    </>
  );
};

// ---------- solution 2: stretch a regular pentagon ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const mt = ease(f, S(2, 0.15), 200);
  const pts = REG.map((r, i) => [lerp(r[0], MAIN[i][0], mt), lerp(r[1], MAIN[i][1], mt)] as Pt);
  const ratio = dist(pts[0], pts[3]) / dist(pts[1], pts[2]);
  const tk: Record<string, number> = {};
  PAIRS.forEach(([, a, b]) => { tk[a] = S(0, 0.3); tk[b] = S(0, 0.3); });
  const lit = ease(f, S(4, 0.1), 10) * (1 - ease(f, S(5, 0), 10));
  return (
    <>
      <Fig pts={pts} from={0} tk={tk} hl={{ AD: [[S(2, 0.1), INF]], BC: [[S(2, 0.1), INF]] }} sl={{ AB: ['2', S(6, 0.05)], BC: ['3', S(6, 0.05)] }} />
      <Eq x={880} y={150} tex={T`\text{diagonal}=\varphi\times\text{side}`} start={S(1, 0.3)} size={54} />
      <Box x={870} y={245} w={580} h={100} start={S(0, 0.5)} color={lit > 0.5 ? OK : C.line} />
      <Label x={900} y={262} start={S(0, 0.5)} size={54} color={GRN} weight={900}>AD ÷ BC = {ratio.toFixed(3)}</Label>
      <Label x={880} y={375} start={S(3, 0.1)} end={S(5, 0)} size={48}>parallels stay parallel</Label>
      <Chip x={880} y={375} start={S(5, 0.1)} color={VIO} size={50}>stretched regular pentagon</Chip>
      <Eq x={880} y={490} tex={T`AD=3\varphi`} start={S(6, 0.15)} size={78} color={OK} />
      <Box x={870} y={610} w={960} h={200} start={S(7, 0.2)} color={VIO} />
      <Label x={900} y={630} start={S(7, 0.3)} size={52}>A pentagon full of parallels?</Label>
      <Label x={900} y={710} start={S(7, 0.45)} size={58} color={VIO}>Think golden ratio!</Label>
    </>
  );
};

// ---------- traps ----------
const NX = (v: number) => 900 + v * 100;
const NLY = 730;
const Dot: React.FC<{ v: number; letter: string; start: number; color: string; dx?: number }> = ({ v, letter, start, color, dx = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <>
      <div style={{ position: 'absolute', left: NX(v) - 15, top: NLY - 15, width: 30, height: 30, borderRadius: '50%', background: color, transform: `scale(${p})` }} />
      <div style={{ position: 'absolute', left: NX(v) + dx, top: NLY - 100, transform: `translateX(-50%) scale(${p})`, fontSize: 50, fontWeight: 900, color }}>{letter}</div>
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const bar = (x: number, w: number, color: string, txt: string, st: number) => (
    <div style={{ position: 'absolute', left: x, top: 465, width: w, height: 62, boxSizing: 'border-box', background: color, border: '3px solid #fff', borderRadius: 12, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, st, 10) }}>{txt}</div>
  );
  const twice = [[S(5, 0.45), S(5, 0.6)], [S(5, 0.65), S(5, 0.85)]] as Win[];
  return (
    <>
      <Fig sl={{ AP: ['3', S(0, 0.3)] }} slc={{ AP: GRN }} p={-99}
        hl={{ AP: [[S(0, 0.3), S(1, 0)], ...twice], PD: [[S(0, 0.55), S(1, 0)], [S(2, 0.15), S(3, 0)]] }} hlc={{ PD: DKG }} />
      <Eq x={880} y={150} tex={T`AD=\textcolor{#0cc281}{AP}+\textcolor{#0a7a52}{PD}`} start={S(0, 0.15)} end={S(2, 0)} size={64} />
      {/* number line */}
      <div style={{ position: 'absolute', left: NX(0), top: NLY - 3, width: 900, height: 6, background: C.ink, borderRadius: 3, opacity: ease(f, S(0, 0.2), 10) }} />
      <div style={{ position: 'absolute', left: NX(0), top: NLY - 34, width: 300, height: 68, background: RED, opacity: 0.2 * ease(f, S(1, 0.25), 14), borderRadius: 6 }} />
      {range(10).map((v) => (
        <div key={v} style={{ position: 'absolute', left: NX(v) - 20, top: NLY + 14, width: 40, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted, opacity: ease(f, S(0, 0.2), 10) }}>{v}</div>
      ))}
      <div style={{ position: 'absolute', left: NX(3) - 3, top: NLY - 76, width: 6, height: 80, background: GRN, borderRadius: 3, opacity: ease(f, S(0, 0.3), 10) }} />
      <Label x={NX(3)} y={NLY - 190} center start={S(0, 0.3)} size={46} color={GRN}>AP = 3</Label>
      <Dot v={1.854} letter="A" start={S(1, 0.5)} color={RED} />
      <Dot v={2.618} letter="B" start={S(1, 0.65)} color={RED} />
      <Dot v={4.854} letter="C" start={S(1, 0.85)} color={OK} />
      <Dot v={7.854} letter="D" start={S(4, 0.2)} color={RED} dx={-40} />
      <Dot v={8.09} letter="E" start={S(6, 0.2)} color={RED} dx={40} />
      <Label x={880} y={300} start={S(1, 0.1)} end={S(2, 0)} size={56}>AD must be more than 3</Label>
      {/* trap cards */}
      <Box x={870} y={140} w={980} h={400} start={S(2, 0)} end={S(3, 0)} color={RED} />
      <Chip x={900} y={158} start={S(2, 0.02)} end={S(3, 0)} color={RED} size={52}>A</Chip>
      <Eq x={900} y={240} tex={T`\dfrac{3\sqrt5-3}{2}=\dfrac3k\approx1.85`} start={S(2, 0.2)} end={S(3, 0)} size={56} />
      <Label x={900} y={435} start={S(2, 0.45)} end={S(3, 0)} size={46} color={RED}>÷ k instead of × k. It's only PD!</Label>
      <Box x={870} y={140} w={980} h={400} start={S(3, 0)} end={S(4, 0)} color={RED} />
      <Chip x={900} y={158} start={S(3, 0.02)} end={S(4, 0)} color={RED} size={52}>B</Chip>
      <Eq x={900} y={240} tex={T`\dfrac{3+\sqrt5}{2}=k+1=k^2\approx2.62`} start={S(3, 0.25)} end={S(4, 0)} size={56} />
      <Label x={900} y={435} start={S(3, 0.55)} end={S(4, 0)} size={46} color={RED}>No ×3: BC = 3 never used</Label>
      <Box x={870} y={140} w={980} h={400} start={S(4, 0)} end={S(6, 0)} color={RED} />
      <Chip x={900} y={158} start={S(4, 0.02)} end={S(6, 0)} color={RED} size={52}>D</Chip>
      <Eq x={900} y={240} tex={T`\dfrac{9+3\sqrt5}{2}=3+3k\approx7.85`} start={S(4, 0.2)} end={S(6, 0)} size={56} />
      <Label x={900} y={398} start={S(4, 0.45)} end={S(5, 0.15)} size={46} color={RED}>PD taken as 3k</Label>
      <Label x={900} y={398} start={S(5, 0.2)} end={S(6, 0)} size={46} color={RED}>AP counted twice!</Label>
      {bar(920, 270, GRN, 'AP = 3', S(5, 0.35))}
      {bar(1190, 270, GRN, 'AP = 3', S(5, 0.45))}
      {bar(1460, 167, DKG, 'PD', S(5, 0.45))}
      <Box x={870} y={140} w={980} h={400} start={S(6, 0)} color={RED} />
      <Chip x={900} y={158} start={S(6, 0.02)} color={RED} size={52}>E</Chip>
      <Eq x={900} y={240} tex={T`(2+3)k=5k\approx8.09`} start={S(6, 0.2)} size={56} />
      <Label x={900} y={400} start={S(6, 0.45)} size={46} color={RED}>AD's only partner is BC</Label>
    </>
  );
};

// ---------- variant ----------
const VariantFig: React.FC<{ a: number; b: number; hl2: number }> = ({ a, b, hl2 }) => (
  <Fig hl={{ BD: [[a, INF]], AE: [[b, INF]] }} hlc={{ BD: BLU, AE: BLU }} sl={{ BD: ['6', a], AE: ['?', b] }} slc={{ BD: BLU, AE: BLU }} />
);
const Variant: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <VariantFig a={S(1, 0.1)} b={S(1, 0.55)} hl2={0} />
      <Label x={880} y={150} start={S(0, 0.2)} size={52}>Every diagonal is parallel to a side</Label>
      <Eq x={880} y={260} tex={T`BD=6`} start={S(1, 0.15)} size={76} color={BLU} />
      <Eq x={880} y={380} tex={T`EA=\,?`} start={S(1, 0.55)} size={76} color={BLU} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VariantFig a={-99} b={-99} hl2={0} />
    <Label x={880} y={150} start={-99} size={52}>Every diagonal is parallel to a side</Label>
    <Eq x={880} y={260} tex={T`BD=6`} start={-99} size={76} color={BLU} />
    <Eq x={880} y={380} tex={T`EA=\,?`} start={-99} size={76} color={BLU} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <VariantFig a={S(0, 0.3)} b={S(0, 0.4)} hl2={0} />
      <Eq x={880} y={140} tex={T`BD=k\cdot EA`} start={S(0, 0.5)} size={58} />
      <Eq x={880} y={225} tex={T`EA=\dfrac6k`} start={S(1, 0.15)} size={50} />
      <Eq x={880} y={345} tex={T`\dfrac1k=k-1`} start={S(1, 0.55)} size={50} />
      <Eq x={880} y={465} tex={T`k-1=\dfrac{\sqrt5-1}{2}`} start={S(2, 0.1)} size={50} />
      <Box x={860} y={620} w={990} h={170} start={S(2, 0.4)} color={OK} />
      <Eq x={900} y={670} tex={T`EA=6(k-1)=3\sqrt5-3`} start={S(2, 0.6)} size={58} color={OK} />
      <Chime start={S(2, 1)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const a = ease(f, S(0, 0.15), 14), b = ease(f, S(0, 0.4), 14);
  const pa: Pt = [520, 330], pb: Pt = [900, 330], pc: Pt = [800, 530], pdd: Pt = [420, 530];
  return (
    <>
      <Ov>
        <g opacity={a}>
          <polygon points={[pa, pb, pc, pdd].map((q) => q.join(',')).join(' ')} fill={GRN} fillOpacity={0.18} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <Chev a={pdd} b={pc} n={1} color={VIO} sw={8} big={1.3} />
          <Chev a={pa} b={pb} n={1} color={VIO} sw={8} big={1.3} />
          <Chev a={pa} b={pdd} n={2} color={GRN} sw={8} big={1.3} />
          <Chev a={pb} b={pc} n={2} color={GRN} sw={8} big={1.3} />
        </g>
        <g opacity={b}>
          <polygon points="1280,330 1640,330 1460,430" fill={BLU} fillOpacity={0.3} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <polygon points="1360,590 1560,590 1460,430" fill={BLU} fillOpacity={0.3} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <Chev a={[1280, 330]} b={[1640, 330]} n={3} color={AMB} sw={8} big={1.3} />
          <Chev a={[1360, 590]} b={[1560, 590]} n={3} color={AMB} sw={8} big={1.3} />
        </g>
      </Ov>
      <Label x={660} y={580} center start={S(0, 0.2)} size={52}>parallelogram</Label>
      <Label x={1460} y={625} center start={S(0, 0.45)} size={52}>bowtie</Label>
      <Box x={640} y={650} w={640} h={195} start={S(0, 0.6)} color={OK} />
      <Eq x={960} y={668} center tex={T`k=1+\dfrac1k`} start={S(0, 0.65)} size={62} />
      <SignOff start={S(1, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-para': SolPara,
  'sol1-bowtie': SolBowtie,
  'sol1-k': SolK,
  'sol1-solve': SolSolve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the pentagon to scale, partner colours + ticks, AD thick green dashed with "?". No answer, no choices.
export const Thumb: React.FC = () => {
  const ox = 185, oy = 565, s = 108;
  const m = (p: Pt): Pt => [ox + p[0] * s, oy - p[1] * s];
  const cen = m([1.1, 2.0]);
  const out = (q: Pt, d: number): Pt => { const dx = q[0] - cen[0], dy = q[1] - cen[1]; const L = Math.hypot(dx, dy) || 1; return [q[0] + (dx / L) * d, q[1] + (dy / L) * d]; };
  const L = (n: string): [Pt, Pt] => [m(vp(MAIN, n[0])), m(vp(MAIN, n[1]))];
  const mid = (n: string): Pt => { const [a, b] = L(n); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  const ad = L('AD');
  const q: Pt = [ad[0][0] + (ad[1][0] - ad[0][0]) * 0.8, ad[0][1] + (ad[1][1] - ad[0][1]) * 0.8];
  const tt = (p: Pt, t: string, color: string, size = 60) => (
    <text x={p[0]} y={p[1] + 2} fontSize={size} fontWeight={900} fill={color} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">{t}</text>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Long', <span key="u">Is <span style={{ color: GRN }}>AD</span>?</span>]}>
      <svg width={660} height={650} viewBox="0 0 660 650" style={{ display: 'block' }}>
        <polygon points={MAIN.map((p) => m(p).join(',')).join(' ')} fill="rgba(12,194,129,0.07)" />
        {['AC', 'BD', 'CE', 'BE'].map((n) => { const [a, b] = L(n); return <line key={n} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={PAIR[pk(n)].c} strokeWidth={8} strokeLinecap="round" opacity={0.85} />; })}
        <polygon points={MAIN.map((p) => m(p).join(',')).join(' ')} fill="none" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
        <line x1={ad[0][0]} y1={ad[0][1]} x2={ad[1][0]} y2={ad[1][1]} stroke={GRN} strokeWidth={16} strokeDasharray="30 18" strokeLinecap="round" />
        {['AC', 'DE', 'BD', 'AE', 'CE', 'AB', 'BC', 'CD', 'BE'].map((n) => { const [a, b] = L(n); return <Chev key={n} a={a} b={b} n={PAIR[pk(n)].n} color={PAIR[pk(n)].c} sw={7} big={1.15} />; })}
        <Chev a={ad[0]} b={ad[1]} n={2} color={GRN} sw={7} big={1.15} />
        <circle cx={q[0]} cy={q[1]} r={34} fill="#fff" stroke={GRN} strokeWidth={8} />
        {tt(q, '?', GRN, 54)}
        {MAIN.map((p, i) => tt(out(m(p), 42), 'ABCDE'[i], C.ink, 56))}
        {tt(out(mid('AB'), 40), '2', VIO, 64)}
        {tt(out(mid('BC'), 40), '3', GRN, 64)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void NUNITO;
