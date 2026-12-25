import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { staticFile } from 'remotion';

export const SLUG = '2026-12-25-sphere-touches-nine-edges';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
/** Eased value through keyframes [frame, value] (the spinning line's slope). */
export const keys = (f: number, k: [number, number][]) => interpolate(f, k.map((a) => a[0]), k.map((a) => a[1]), { ...clamp, easing: Easing.inOut(Easing.ease) });
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));


export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center'; bg?: boolean }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 900, align = 'center', bg }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <span style={bg ? { background: C.bg, borderRadius: 12, padding: '0 8px' } : undefined}><Tex tex={tex} size={size} color={color} /></span>
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 56 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, bg = '#fff', size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- the prism (sphere centre = origin everywhere)
export type V3 = [number, number, number];
export type G = { cx: number; cy: number; s: number; az?: number; el?: number };
const R3 = Math.sqrt(3);
const D2R = Math.PI / 180;
export const DEG = D2R;
export const VT: V3[] = [[-3, -R3, -3], [3, -R3, -3], [0, 2 * R3, -3], [-3, -R3, 3], [3, -R3, 3], [0, 2 * R3, 3]]; // P Q R P' Q' R'
export const NAMES = ['P', 'Q', 'R', "P'", "Q'", "R'"];
export const EDGES: Record<string, [number, number]> = { PQ: [0, 1], PR: [0, 2], QR: [1, 2], tPQ: [3, 4], tPR: [3, 5], tQR: [4, 5], PP: [0, 3], QQ: [1, 4], RR: [2, 5] };
export const BOT = ['PQ', 'PR', 'QR'], TOP = ['tPQ', 'tPR', 'tQR'], SIDE = ['PP', 'QQ', 'RR'], ALL = [...BOT, ...TOP, ...SIDE];
export const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const mid = (n: string): V3 => lerp3(VT[EDGES[n][0]], VT[EDGES[n][1]], 0.5);
const view = (p: V3, az: number, el: number): [number, number, number] => {
  const [x, y, z] = p;
  const u = x * Math.cos(az) - y * Math.sin(az), v = x * Math.sin(az) + y * Math.cos(az);
  return [u, z * Math.cos(el) + v * Math.sin(el), z * Math.sin(el) - v * Math.cos(el)];
};
export type Pj = (p: V3) => [number, number];
export const mkPj = (g: G): Pj => (p) => { const [u, h] = view(p, g.az ?? 20 * D2R, g.el ?? 20 * D2R); return [g.cx + g.s * u, g.cy - g.s * h]; };
export type Es = { c?: string; w?: number; o?: number };

/** The 3D view: translucent ball, nine sticks (back parts dashed and faint where the ball covers them), optional dots on the touch points. */
export const Prism: React.FC<{ g: G; edge?: (n: string) => Es | undefined; ball?: number; tints?: [string, number][]; dots?: (n: string) => number; dotColor?: string; dotR?: number; children?: (pj: Pj) => React.ReactNode }> = ({ g, edge = () => undefined, ball = 1, tints = [], dots, dotColor = C.primary, dotR = 11, children }) => {
  const az = g.az ?? 20 * D2R, el = g.el ?? 20 * D2R, pj = mkPj({ ...g, az, el });
  const poly = (ix: number[]) => ix.map((i) => pj(VT[i]).join(',')).join(' ');
  const N = 40;
  const edges = ALL.map((n) => {
    const st = { c: '#333', w: 8, o: 1, ...(edge(n) ?? {}) };
    if (st.o <= 0) return null;
    const [a, b] = EDGES[n];
    const runs: { back: boolean; pts: string[] }[] = [];
    for (let k = 0; k < N; k++) {
      const m = view(lerp3(VT[a], VT[b], (k + 0.5) / N), az, el);
      const back = m[0] * m[0] + m[1] * m[1] < 12 && m[2] < 0;
      const p0 = pj(lerp3(VT[a], VT[b], k / N)).join(','), p1 = pj(lerp3(VT[a], VT[b], (k + 1) / N)).join(',');
      const last = runs[runs.length - 1];
      if (last && last.back === back) last.pts.push(p1); else runs.push({ back, pts: [p0, p1] });
    }
    return (
      <g key={n} fill="none" stroke={st.c} strokeWidth={st.w} strokeLinecap="round" strokeLinejoin="round">
        {runs.map((r, i) => <polyline key={i} points={r.pts.join(' ')} opacity={st.o * (r.back ? 0.38 : 1)} strokeDasharray={r.back ? '2 14' : undefined} />)}
      </g>
    );
  });
  return (
    <g>
      {tints.map(([c, o], i) => o > 0 && <polygon key={i} points={poly(i === 0 ? [0, 1, 2] : [3, 4, 5])} fill={c} opacity={o} />)}
      <circle cx={g.cx} cy={g.cy} r={g.s * 2 * R3} fill={C.primary} fillOpacity={0.09 * ball} stroke={C.primary} strokeWidth={5} strokeOpacity={0.55 * ball} />
      {edges}
      {dots && ALL.map((n) => { const o = dots(n); if (o <= 0) return null; const [x, y] = pj(mid(n)); return <circle key={n} cx={x} cy={y} r={dotR * (0.4 + 0.6 * o)} fill={dotColor} stroke="#fff" strokeWidth={3} opacity={o} />; })}
      {children?.(pj)}
    </g>
  );
};

/** Label centred on a 3D point (HTML, so it can use the same fades as Lbl). */
export const PT: React.FC<{ pj: Pj; p: V3; dx?: number; dy?: number; start: number; end?: number; color?: string; size?: number; w?: number; children: React.ReactNode }> = ({ pj, p, dx = 0, dy = 0, start, end, color = C.ink, size = 52, w = 240, children }) => {
  const [x, y] = pj(p);
  return <Lbl x={x + dx} y={y + dy - size * 0.6} w={w} size={size} color={color} start={start} end={end} align="center" weight={900}>{children}</Lbl>;
};
export const PTx: React.FC<{ pj: Pj; p: V3; dx?: number; dy?: number; start: number; end?: number; color?: string; size?: number; w?: number; tex: string }> = ({ pj, p, dx = 0, dy = 0, start, end, color = C.ink, size = 56, w = 300, tex }) => {
  const [x, y] = pj(p);
  return <TexAt x={x + dx} y={y + dy - size * 0.75} w={w} start={start} end={end} size={size} color={color} tex={tex} />;
};
/** Corner letters P Q R (P' Q' R'). */
export const Corners: React.FC<{ pj: Pj; start: number; end?: number; top?: boolean; size?: number }> = ({ pj, start, end, top, size = 50 }) => {
  const off: [number, number][] = [[-36, 6], [36, 8], [30, 24]];
  return <>{[0, 1, 2].map((i) => { const k = i + (top ? 3 : 0); return <PTx key={k} pj={pj} p={VT[k]} dx={off[i][0]} dy={off[i][1]} start={start} end={end} size={size} w={140} tex={top ? `${'PQR'[i]}'` : 'PQR'[i]} />; })}</>;
};
/** Right-angle mark at 3D point p between directions d1, d2 (3D vectors). */
export const Rt3: React.FC<{ pj: Pj; p: V3; d1: V3; d2: V3; k?: number; o?: number; color?: string }> = ({ pj, p, d1, d2, k = 0.55, o = 1, color = C.red }) => {
  if (o <= 0) return null;
  const a: V3 = [p[0] + d1[0] * k, p[1] + d1[1] * k, p[2] + d1[2] * k];
  const c: V3 = [p[0] + d2[0] * k, p[1] + d2[1] * k, p[2] + d2[2] * k];
  const b: V3 = [a[0] + d2[0] * k, a[1] + d2[1] * k, a[2] + d2[2] * k];
  return <polyline points={[a, b, c].map((q) => pj(q).join(',')).join(' ')} fill="none" stroke={color} strokeWidth={5} opacity={o} />;
};
export const unit = (a: V3, b: V3): V3 => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const n = Math.hypot(d[0], d[1], d[2]); return [d[0] / n, d[1] / n, d[2] / n]; };
export const seg3 = (pj: Pj, a: V3, b: V3, p = 1) => { const [x1, y1] = pj(a), [x2, y2] = pj(lerp3(a, b, p)); return { x1, y1, x2, y2 }; };

// ---------------------------------------------------------------- shared texts
export const XC = C.violet, YC = C.amber, ZC = C.blue; // stretches x, y, z
export const CH = ['18\\sqrt3', '27\\sqrt3', '54\\sqrt3', '81\\sqrt3', '108\\sqrt3'];
export const Chips5: React.FC<{ x: number; y: number; w?: number; size?: number; show?: (i: number) => number; mark?: number; markAt?: number }> = ({ x, y, w = 860, size = 52, show = () => 0, mark = -1, markAt = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 16 }}>
      {CH.map((c, i) => {
        const o = ease(f, show(i), 8);
        const m = i === mark ? ease(f, markAt, 10) : 0;
        const col = m > 0 ? C.green : C.violet;
        return (
          <div key={i} style={{ opacity: o, transform: `scale(${0.8 + 0.2 * o + 0.06 * m})`, background: m > 0 ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${m > 0 ? col : C.line}`, borderRadius: 20, padding: '6px 22px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: m > 0 ? col : C.muted, fontSize: 40, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: number[] }> = ({ x, y, w, size = 42, marks = [NEVER, NEVER, NEVER] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <div><Mark on={marks[0]}>A prism has two triangular bases.</Mark> Its side edges are perpendicular to the bases.</div>
    <div>A sphere touches all nine edges. One edge of a base has length <Mark on={marks[1]}><Tex tex="6" size={size} /></Mark>.</div>
    <div>What is the <Mark on={marks[2]}>volume</Mark> of the prism?</div>
  </div>
);
export const VCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: number[] }> = ({ x, y, w, size = 42, marks = [NEVER, NEVER] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <div>Another prism with two triangular bases. Its side edges are perpendicular to the bases.</div>
    <div>A sphere touches all nine edges. The nine edge lengths <Mark on={marks[0]}>add up to <Tex tex="36" size={size} /></Mark>.</div>
    <div>What is the <Mark on={marks[1]}>volume</Mark>?</div>
  </div>
);
export const pulse = (f: number, a: number, len = 50) => { const t = Math.min(1, Math.max(0, (f - a) / len)); return Math.sin(t * Math.PI); };
