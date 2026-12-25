import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-three-jumps-back-home';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const ON = -30; // "already there at frame 0"
export const PU = C.violet;
export const OR = '#ff8a1f';
export const GR = C.primary;
export const RD = C.red;
export const GREY = '#b9bfcc';
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const pulse = (f: number, t: number, amp = 0.07) => 1 + amp * Math.sin(Math.min(1, Math.max(0, (f - t) / 22)) * Math.PI);
export const tc = (col: string, tex: string) => String.raw`\textcolor{${col}}{${tex}}`;

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

// ---------------------------------------------------------------- absolutely positioned fade boxes
export const Ab: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, align = 'left', style, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `translate(${align === 'center' ? '-50%' : '0'}, ${(1 - o) * 14}px)`, whiteSpace: 'nowrap', ...style }}>{children}</div>;
};
export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; align?: 'left' | 'center'; style?: React.CSSProperties }> = ({ x, y, start, end, tex, size = 56, color = C.ink, align = 'left', style }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={style}><Tex tex={tex} size={size} color={color} /></Ab>
);
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; align?: 'left' | 'center'; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, align = 'left', weight = 800, style, children }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={{ fontSize: size, fontWeight: weight, color, lineHeight: 1.2, ...style }}>{children}</Ab>
);
export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, align = 'left', children }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={{ background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>{children}</Ab>
);
export const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; border?: string; bg?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, start, end, border, bg = '#fff', style, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '12px 30px', fontSize: 44, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, ...style }}>{children}</div>;
};
export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
/** Green tick or red cross badge. */
export const Mk: React.FC<{ x: number; y: number; start: number; end?: number; ok: boolean; size?: number }> = ({ x, y, start, end, ok, size = 56 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o <= 0) return null;
  const col = ok ? C.green : RD;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.6 + 0.4 * o})` }}>
      <circle cx={27} cy={27} r={27} fill={col} />
      <path d={ok ? 'M15 28 L24 37 L40 19' : 'M17 17 L37 37 M37 17 L17 37'} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------------------------------------------------------------- the discs-and-arrows figure
export type P = { x: number; y: number };
export const ring = (n: number, cx = 480, cy = 480, R = 270): P[] =>
  Array.from({ length: n }, (_, i) => ({ x: cx + R * Math.sin((2 * Math.PI * i) / n), y: cy - R * Math.cos((2 * Math.PI * i) / n) }));
export const HEX = ring(6);
export const HEP = ring(7);
const unit = (a: P, b: P) => {
  const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  return { ux: (b.x - a.x) / d, uy: (b.y - a.y) / d };
};

export const Discs: React.FC<{ pos: P[]; r?: number; size?: number; stroke?: (i: number) => string | undefined; tint?: (i: number) => string | undefined; show?: number; end?: number }> = ({ pos, r = 46, size = 56, stroke = () => undefined, tint = () => undefined, show = ON, end }) => {
  const f = useCurrentFrame();
  const o = win(f, show, end);
  return (
    <g opacity={o}>
      {pos.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r={r} fill={tint(i) ?? '#fff'} stroke={stroke(i) ?? GREY} strokeWidth={stroke(i) ? 8 : 6} />
          <text x={p.x} y={p.y + 3} fontSize={size} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={C.ink}>{i + 1}</text>
        </g>
      ))}
    </g>
  );
};

export const Arrow: React.FC<{ pos: P[]; r?: number; a: number; b: number; t: number; end?: number; color?: string; dash?: boolean; off?: number; w?: number; dur?: number; head?: number }> = ({ pos, r = 46, a, b, t, end, color = C.ink, dash, off = 0, w = 8, dur = 14, head = 26 }) => {
  const f = useCurrentFrame();
  const o = win(f, t, end);
  if (o <= 0) return null;
  const A = pos[a], B = pos[b];
  const { ux, uy } = unit(A, B);
  const nx = -uy, ny = ux;
  const sx = A.x + ux * (r + 4) + nx * off, sy = A.y + uy * (r + 4) + ny * off;
  const ex = B.x - ux * (r + 6) + nx * off, ey = B.y - uy * (r + 6) + ny * off;
  const p = ease(f, t, dur);
  const tx = sx + (ex - sx) * p, ty = sy + (ey - sy) * p;
  const bx = tx - ux * head, by = ty - uy * head;
  return (
    <g opacity={end === undefined ? 1 : o}>
      <line x1={sx} y1={sy} x2={bx + ux * 4} y2={by + uy * 4} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '16 12' : undefined} />
      {p > 0.2 && <polygon points={`${tx},${ty} ${bx + nx * head * 0.5},${by + ny * head * 0.5} ${bx - nx * head * 0.5},${by - ny * head * 0.5}`} fill={color} />}
    </g>
  );
};

/** Arrow from a disc to itself: a small ring on the outer side. */
export const SelfLoop: React.FC<{ pos: P[]; r?: number; i: number; t: number; end?: number; color?: string; center?: P; lr?: number; dash?: boolean }> = ({ pos, r = 46, i, t, end, color = GR, center = { x: 480, y: 480 }, lr = 30, dash }) => {
  const f = useCurrentFrame();
  const o = win(f, t, end);
  if (o <= 0) return null;
  const c = pos[i];
  const { ux, uy } = unit(center, c);
  const nx = -uy, ny = ux;
  const lx = c.x + ux * (r + lr * 0.55), ly = c.y + uy * (r + lr * 0.55);
  const qx = lx + nx * lr, qy = ly + ny * lr;
  return (
    <g opacity={o}>
      <circle cx={lx} cy={ly} r={lr} fill="none" stroke={color} strokeWidth={lr < 30 ? 5 : 8} strokeDasharray={dash ? '12 9' : undefined} />
      <polygon points={`${qx - ux * 14},${qy - uy * 14} ${qx + ux * 8 + nx * 13},${qy + uy * 8 + ny * 13} ${qx + ux * 8 - nx * 13},${qy + uy * 8 - ny * 13}`} fill={color} />
    </g>
  );
};

/** A ring marker that hops disc to disc along `path` (indices into pos), one hop per `hop` frames. */
export const Token: React.FC<{ pos: P[]; path: number[]; t: number; hop?: number; end?: number; color?: string; r?: number }> = ({ pos, path, t, hop = 22, end, color = OR, r = 32 }) => {
  const f = useCurrentFrame();
  const o = ease(f, t - 8, 8) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o <= 0) return null;
  const k = Math.max(0, (f - t) / hop);
  const i = Math.min(path.length - 1, Math.floor(k));
  const fr = i >= path.length - 1 ? 0 : Math.min(1, (k - i) / 0.65);
  const e = fr * fr * (3 - 2 * fr);
  const A = pos[path[i]], B = pos[path[Math.min(path.length - 1, i + 1)]];
  return <circle cx={A.x + (B.x - A.x) * e} cy={A.y + (B.y - A.y) * e} r={r} fill="rgba(255,138,31,0.18)" stroke={color} strokeWidth={9} opacity={o} />;
};
/** How many jumps the token (same t/hop) has completed. */
export const jumps = (f: number, t: number, hop = 22, n = 3) => Math.max(0, Math.min(n, Math.floor((f - t) / hop + 0.65)));

/** Loop of three on the figure: arrows a->b->c->a (forward) or reversed. */
export const Tri: React.FC<{ pos: P[]; r?: number; ids: [number, number, number]; t: number; end?: number; color: string; rev?: boolean; w?: number; stagger?: number; dash?: boolean; head?: number }> = ({ pos, r = 46, ids, t, end, color, rev, w = 8, stagger = 8, dash, head }) => {
  const [a, b, c] = rev ? [ids[0], ids[2], ids[1]] : ids;
  return (
    <>
      <Arrow pos={pos} r={r} a={a} b={b} t={t} end={end} color={color} off={0} w={w} dash={dash} head={head} />
      <Arrow pos={pos} r={r} a={b} b={c} t={t + stagger} end={end} color={color} off={0} w={w} dash={dash} head={head} />
      <Arrow pos={pos} r={r} a={c} b={a} t={t + 2 * stagger} end={end} color={color} off={0} w={w} dash={dash} head={head} />
    </>
  );
};

// ---------------------------------------------------------------- "0 loops / 1 loop / 2 loops" list (right panel)
export const LIST_Y = [120, 210, 300];
export const LoopList: React.FC<{ show: number; vals: [string, number][]; tie?: number; x?: number; w?: number; hdr?: [number, number, number] }> = ({ show, vals, tie = NEVER, x = 1000, hdr }) => {
  const f = useCurrentFrame();
  const labels = ['0 loops', '1 loop', '2 loops'];
  const cols = [GR, PU, OR];
  return (
    <>
      {labels.map((l, i) => {
        const o = ease(f, hdr ? hdr[i] : show, 10);
        const v = vals[i];
        const vo = ease(f, v ? v[1] : NEVER, 10);
        const tp = i > 0 ? pulse(f, tie, 0.14) : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: LIST_Y[i], opacity: o, display: 'flex', alignItems: 'center', gap: 28, transform: `translateY(${(1 - o) * 12}px)` }}>
            <div style={{ width: 230, fontSize: 52, fontWeight: 900, color: cols[i] }}>{l}</div>
            <div style={{ width: 260, height: 76, boxSizing: 'border-box', border: `5px solid ${vo > 0.5 ? cols[i] : C.line}`, borderRadius: 20, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: cols[i], transform: `scale(${tp})` }}>
              <span style={{ opacity: vo }}>{v ? v[0] : ''}</span>
            </div>
          </div>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- mini-figure helper: neutral small discs
export const miniStroke = (col?: string) => () => col;
