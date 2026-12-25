import { Fragment } from 'react';
import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-two-rivers-four-bridges';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const L = at;

export const CG = '#16a34a'; // route 1 (up first)
export const CV = '#7b61ff'; // route 2 (right first)
export const CO = '#ff8a1f'; // bridges
export const CR = C.red;
const RIVER = '#bcd9fb';
const STREET = '#c3c9d6';

export type Pt = [number, number];
export type Cfg = { N: number; a: number; b: number; up: number[]; right: number[]; none?: boolean };
export const MAIN: Cfg = { N: 6, a: 2, b: 3, up: [1, 5], right: [1, 4] };
export const VAR: Cfg = { N: 5, a: 1, b: 2, up: [1, 4], right: [1, 3] };
export const NORIVER: Cfg = { N: 6, a: 2, b: 3, up: [], right: [], none: true };
export type Geo = { u: number; ox: number; oy: number };
export const GM: Geo = { u: 95, ox: 170, oy: 755 };
export const GV: Geo = { u: 115, ox: 170, oy: 755 };

export type BSpec = { color?: string; op?: number; pulse?: number; label?: string; labelAt?: number; x?: number };
export type Seg = { pts: Pt[]; color: string; start: number; dur?: number; w?: number; op?: number; dash?: boolean; head?: boolean };
export type RectSpec = { x0: number; y0: number; x1: number; y1: number; color: string; start: number; op?: number; label?: string };
export type NumSpec = { x: number; y: number; t: string; start: number; faint?: boolean; color?: string; ring?: boolean };
export type TagSpec = { x: number; y: number; t: string; start: number; color?: string; size?: number; end?: number };
export type Walker = { pts: Pt[]; start: number; per?: number; color: string };

export type FigProps = {
  cfg: Cfg;
  g: Geo;
  axis?: boolean;
  show?: number; // frame the whole figure fades in
  bridges?: Record<string, BSpec>; // keys u<x>, r<y>
  shade?: { start: number; pulseTL?: number; pulseBR?: number; op?: number };
  riverHL?: { r1?: number; r2?: number };
  rects?: RectSpec[];
  segs?: Seg[];
  nums?: NumSpec[];
  tags?: TagSpec[];
  walkers?: Walker[];
  xs?: { x: number; y: number; start: number }[];
  pulses?: { x: number; y: number; start: number; color?: string }[];
  startEnd?: number; // frame the START / FINISH dots appear coloured
  streets?: boolean;
};

export const bridgeEnds = (cfg: Cfg, key: string): [Pt, Pt] => {
  const n = Number(key.slice(1));
  return key[0] === 'u' ? [[n, cfg.a], [n, cfg.a + 1]] : [[cfg.b, n], [cfg.b + 1, n]];
};

export const Fig: React.FC<FigProps> = ({ cfg, g, axis = true, show = -20, bridges = {}, shade, riverHL, rects = [], segs = [], nums = [], tags = [], walkers = [], xs = [], pulses = [], streets = true }) => {
  const f = useCurrentFrame();
  const { u, ox, oy } = g;
  const s = u / 95;
  const X = (x: number) => ox + x * u;
  const Y = (y: number) => oy - y * u;
  const { N, a, b } = cfg;
  const op = ease(f, show, 10);
  const isBridge = (k: string) => (cfg.none ? false : k[0] === 'u' ? cfg.up.includes(Number(k.slice(1))) : cfg.right.includes(Number(k.slice(1))));
  const fp = (p: Pt) => `${X(p[0])},${Y(p[1])}`;
  const bk = (k: string): BSpec => bridges[k] ?? {};
  const allB = [...cfg.up.map((x) => `u${x}`), ...cfg.right.map((y) => `r${y}`)];
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: op }} width={1920} height={1080}>
      {/* shaded blocks */}
      {shade && !cfg.none && (() => {
        const o = ease(f, shade.start, 14) * (shade.op ?? 1);
        const xr: [number, number][] = [[-0.35, b + 0.15], [b + 0.85, N + 0.35]];
        const yr: [number, number][] = [[-0.35, a + 0.15], [a + 0.85, N + 0.35]];
        const col = (i: number, j: number) => (i === 0 && j === 1 ? CG : i === 1 && j === 0 ? CV : CO);
        return xr.flatMap((xx, i) => yr.map((yy, j) => {
          const pulse = i === 0 && j === 1 ? shade.pulseTL : i === 1 && j === 0 ? shade.pulseBR : undefined;
          const pp = pulse === undefined ? 0 : Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - pulse) / 40)) * Math.PI));
          return <rect key={`${i}${j}`} x={X(xx[0])} y={Y(yy[1])} width={(xx[1] - xx[0]) * u} height={(yy[1] - yy[0]) * u} rx={18} fill={col(i, j)} opacity={o * (0.13 + 0.3 * pp)} />;
        }));
      })()}
      {/* rivers */}
      {!cfg.none && (
        <>
          <rect x={X(-0.4)} y={Y(a + 0.85)} width={(N + 0.8) * u} height={0.7 * u} fill={RIVER} />
          <rect x={X(b + 0.15)} y={Y(N + 0.4)} width={0.7 * u} height={(N + 0.8) * u} fill={RIVER} />
          {riverHL?.r1 !== undefined && <rect x={X(-0.4)} y={Y(a + 0.85)} width={(N + 0.8) * u} height={0.7 * u} fill="none" stroke={C.blue} strokeWidth={7 * s} opacity={ease(f, riverHL.r1, 10)} />}
          {riverHL?.r2 !== undefined && <rect x={X(b + 0.15)} y={Y(N + 0.4)} width={0.7 * u} height={(N + 0.8) * u} fill="none" stroke={C.blue} strokeWidth={7 * s} opacity={ease(f, riverHL.r2, 10)} />}
        </>
      )}
      {/* streets */}
      {streets && range(N + 1).flatMap((y) => range(N + 1).flatMap((x) => {
        const out = [];
        if (x < N && (cfg.none || x !== b)) out.push(<line key={`h${x}${y}`} x1={X(x)} y1={Y(y)} x2={X(x + 1)} y2={Y(y)} stroke={STREET} strokeWidth={6 * s} strokeLinecap="round" />);
        if (y < N && (cfg.none || y !== a)) out.push(<line key={`v${x}${y}`} x1={X(x)} y1={Y(y)} x2={X(x)} y2={Y(y + 1)} stroke={STREET} strokeWidth={6 * s} strokeLinecap="round" />);
        return out;
      }))}
      {/* rectangles (pieces) */}
      {rects.map((r, i) => {
        const o = ease(f, r.start, 12) * (r.op ?? 1);
        return (
          <g key={i} opacity={o}>
            <rect x={X(r.x0) - 22 * s} y={Y(r.y1) - 22 * s} width={(r.x1 - r.x0) * u + 44 * s} height={(r.y1 - r.y0) * u + 44 * s} rx={26 * s} fill={r.color} fillOpacity={0.16} stroke={r.color} strokeWidth={6 * s} />
          </g>
        );
      })}
      {/* bridges */}
      {allB.map((k) => {
        const [p, q] = bridgeEnds(cfg, k);
        const sp = bk(k);
        const pp = sp.pulse === undefined ? 0 : Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - sp.pulse) / 36)) * Math.PI));
        return (
          <g key={k} opacity={sp.op ?? 1}>
            {pp > 0 && <line x1={X(p[0])} y1={Y(p[1])} x2={X(q[0])} y2={Y(q[1])} stroke={CO} strokeOpacity={0.45 * pp} strokeWidth={(14 + 36 * pp) * s} strokeLinecap="round" />}
            <line x1={X(p[0])} y1={Y(p[1])} x2={X(q[0])} y2={Y(q[1])} stroke={sp.color ?? CO} strokeWidth={14 * s} strokeLinecap="round" />
          </g>
        );
      })}
      {/* route segments */}
      {segs.map((sg, i) => {
        const p = ease(f, sg.start, sg.dur ?? 20);
        if (p <= 0) return null;
        const pts = sg.pts;
        const d = 'M' + pts.map(fp).join(' L');
        const last = pts[pts.length - 1], prev = pts[pts.length - 2];
        const ang = Math.atan2(Y(last[1]) - Y(prev[1]), X(last[0]) - X(prev[0]));
        const w = (sg.w ?? 12) * s;
        return (
          <g key={i} opacity={sg.op ?? 1}>
            <path d={d} pathLength={1} fill="none" stroke={sg.color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={sg.dash ? '0.02 0.014' : 1} strokeDashoffset={sg.dash ? 0 : 1 - p} opacity={sg.dash ? p : 1} />
            {sg.head && p >= 1 && <polygon points={`0,0 ${-w * 2.4},${-w * 1.5} ${-w * 2.4},${w * 1.5}`} fill={sg.color} transform={`translate(${X(last[0])} ${Y(last[1])}) rotate(${(ang * 180) / Math.PI})`} />}
          </g>
        );
      })}
      {/* dots */}
      {range(N + 1).flatMap((y) => range(N + 1).map((x) => {
        const st = x === 0 && y === 0, fin = x === N && y === N;
        return <circle key={`d${x}${y}`} cx={X(x)} cy={Y(y)} r={(st || fin ? 17 : 10) * s} fill={st ? C.primary : fin ? C.violet : '#6b7385'} />;
      }))}
      {/* axis numbers */}
      {axis && range(N + 1).map((i) => (
        <Fragment key={`ax${i}`}>
          <text x={X(i)} y={oy + 60 * s + 8} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.ink}>{i}</text>
          <text x={ox - 66 * s} y={Y(i) + 15} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.ink}>{i}</text>
        </Fragment>
      ))}
      {/* pulses */}
      {pulses.map((p, i) => {
        const t = (f - p.start) % 40;
        if (f < p.start) return null;
        return <circle key={i} cx={X(p.x)} cy={Y(p.y)} r={(20 + t * 1.1) * s} fill="none" stroke={p.color ?? C.violet} strokeWidth={6 * s} opacity={1 - t / 40} />;
      })}
      {/* numbers */}
      {nums.map((n, i) => {
        const o = ease(f, n.start, 8);
        if (o <= 0) return null;
        return (
          <g key={i} opacity={o}>
            <circle cx={X(n.x)} cy={Y(n.y)} r={36 * s} fill={n.faint ? '#eceef4' : '#fff'} stroke={n.ring ? CO : n.faint ? '#eceef4' : '#d5d9e3'} strokeWidth={n.ring ? 9 * s : 3 * s} />
            <text x={X(n.x)} y={Y(n.y) + 17 * s} textAnchor="middle" fontSize={48 * s} fontWeight={900} fill={n.faint ? '#a3a9b8' : n.color ?? C.ink}>{n.t}</text>
          </g>
        );
      })}
      {/* red crosses */}
      {xs.map((x, i) => {
        const p = ease(f, x.start, 10);
        if (p <= 0) return null;
        const cx = X(x.x), cy = Y(x.y), d = 22 * s;
        return <path key={i} d={`M${cx - d} ${cy - d} L${cx + d} ${cy + d} M${cx + d} ${cy - d} L${cx - d} ${cy + d}`} stroke={CR} strokeWidth={9 * s} strokeLinecap="round" opacity={p} />;
      })}
      {/* walkers */}
      {walkers.map((w, i) => {
        const per = w.per ?? 14;
        const k = Math.max(0, f - w.start) / per;
        if (f < w.start) return null;
        const seg = Math.min(w.pts.length - 2, Math.floor(k));
        const t = Math.min(1, k - seg);
        const e = k >= w.pts.length - 1 ? 1 : t;
        const A = w.pts[seg], B = w.pts[Math.min(w.pts.length - 1, seg + 1)];
        const x = A[0] + (B[0] - A[0]) * e, y = A[1] + (B[1] - A[1]) * e;
        return <circle key={i} cx={X(x)} cy={Y(y)} r={22 * s} fill={w.color} stroke="#fff" strokeWidth={6 * s} />;
      })}
      {/* bridge labels + tags (on top) */}
      {allB.map((k) => {
        const sp = bk(k);
        if (!sp.label || sp.labelAt === undefined) return null;
        const [p, q] = bridgeEnds(cfg, k);
        const cx = (X(p[0]) + X(q[0])) / 2, cy = (Y(p[1]) + Y(q[1])) / 2;
        const up = k[0] === 'u';
        const tx = cx, ty = up ? Y(p[1]) + 47 * s : cy - 46 * s;
        return <Pillt key={`l${k}`} x={tx} y={ty} t={sp.label} color={sp.color ?? CO} o={ease(f, sp.labelAt, 8)} />;
      })}
      {tags.map((t, i) => {
        const o = ease(f, t.start, 8) * (t.end === undefined ? 1 : 1 - ease(f, t.end, 8));
        return o > 0 ? <Pillt key={`t${i}`} x={X(t.x)} y={Y(t.y)} t={t.t} color={t.color ?? C.ink} o={o} size={t.size} /> : null;
      })}
    </svg>
  );
};

const Pillt: React.FC<{ x: number; y: number; t: string; color: string; o: number; size?: number }> = ({ x, y, t, color, o, size = 38 }) => {
  const w = t.length * size * 0.56 + 30;
  return (
    <g opacity={o}>
      <rect x={x - w / 2} y={y - size * 0.75} width={w} height={size * 1.5} rx={size * 0.75} fill="#fff" fillOpacity={0.94} stroke={color} strokeWidth={4} />
      <text x={x} y={y + size * 0.36} textAnchor="middle" fontSize={size} fontWeight={900} fill={color}>{t}</text>
    </g>
  );
};

// ---------------------------------------------------------------- panel helpers (HTML, absolute)
export const Box: React.FC<{ x: number; y: number; w?: number; start: number; color?: string; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w = 980, start, color, align = 'left', style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: align, ...fadeUp(f, start), ...(color ? { borderLeft: `10px solid ${color}` } : {}), background: C.card, borderRadius: 22, padding: '14px 28px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', fontSize: 42, fontWeight: 700, lineHeight: 1.3, ...style }}>
      {children}
    </div>
  );
};

export const TexBox: React.FC<{ x: number; y: number; w?: number; start: number; tex: string; color?: string; size?: number }> = ({ x, y, w = 980, start, tex, color, size = 64 }) => (
  <Box x={x} y={y} w={w} start={start} color={color} style={{ whiteSpace: 'nowrap' }}>
    <Tex tex={tex} size={size} color={color} />
  </Box>
);

/** Word chips like "→↑↑" in a row (wraps at `cols`). */
export const Words: React.FC<{ x: number; y: number; words: string[]; start: number; gap?: number; color: string; cols?: number; fs?: number }> = ({ x, y, words, start, gap = 10, color, cols = 6, fs = 40 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {words.map((w, i) => {
        const cw = w.length * fs * 0.95 + 36;
        const col = i % cols, row = Math.floor(i / cols);
        const px = x + col * (4 * fs * 0.95 + 36 + gap), py = y + row * (fs + 36);
        return (
          <div key={i} style={{ position: 'absolute', left: px, top: py, width: cw, textAlign: 'center', fontSize: fs, fontWeight: 900, color, background: '#fff', border: `4px solid ${color}`, borderRadius: 16, padding: '4px 0', ...fadeUp(f, start + i * 8, 10), letterSpacing: 2 }}>
            {w}
          </div>
        );
      })}
    </>
  );
};

export const Count: React.FC<{ x: number; y: number; n: string; start: number; color: string }> = ({ x, y, n, start, color }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 90, height: 90, borderRadius: 45, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, ...fadeUp(f, start, 10) }}>
      {n}
    </div>
  );
};

export const ChoiceRow: React.FC<{ x: number; y: number; w: number; start: number; cols?: number; hl?: (i: number) => boolean }> = ({ x, y, w, start, cols = 5 }) => {
  const f = useCurrentFrame();
  const items = ['32', '54', '86', '120', '924'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 16, ...fadeUp(f, start) }}>
      {items.map((c, i) => (
        <div key={i} style={{ background: C.card, borderRadius: 18, padding: '10px 24px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 34, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 16);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>
  );
};

export const bridgeLabels = (cfg: Cfg, at0: number | Record<string, number>): Record<string, BSpec> => {
  const o: Record<string, BSpec> = {};
  for (const x of cfg.up) o[`u${x}`] = { label: `x = ${x}`, labelAt: typeof at0 === 'number' ? at0 : at0[`u${x}`] };
  for (const y of cfg.right) o[`r${y}`] = { label: `y = ${y}`, labelAt: typeof at0 === 'number' ? at0 : at0[`r${y}`] };
  return o;
};

export const T = (scene: Scene, i: number, t = 0) => at(scene, i, t);
void [clamp];
