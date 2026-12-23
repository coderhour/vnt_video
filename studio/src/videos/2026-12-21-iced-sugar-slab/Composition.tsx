import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-21-iced-sugar-slab';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const ICEC = '#0cc281'; // icing / paint
const PAL = '#bdf0dc'; // one-face cubes
const PURP = '#7b61ff'; // two-face cubes
const AMBR = '#f5a623'; // three-face corner cubes
const OK = C.green;
const RED = C.red;
const NAVY = '#27306b';

// ---------- word timing (words.json, line-relative frames) ----------
type WL = [string, number][];
const WS = (s: Scene, i: number): WL => (WORDS as unknown as Record<string, WL>)[`${s.id}:${i}`] ?? [];
/** Scene frame of the nth spoken `word` of line i (+off). A miss falls back to the END of the line, never the start. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  let seen = 0;
  for (const [w, fr] of WS(s, i)) {
    if (w === word && seen++ === nth) return s.lines[i].from + fr + off;
  }
  return s.lines[i].from + s.lines[i].frames - 1;
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  const last = ws.length ? ws[ws.length - 1][1] : s.lines[i].frames;
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + last + 14);
};

// ---------- 3D prism (slab, layers, cubes) ----------
const D2R = Math.PI / 180;
type Cols = { top: string; front: string; side: string; edge: string; grid: string };
const ICE: Cols = { top: '#5fdcb0', front: '#0cc281', side: '#08a06b', edge: 'rgba(8,60,40,0.35)', grid: 'rgba(255,255,255,0.75)' };
const SUGAR: Cols = { top: '#ffffff', front: '#eceff6', side: '#d5dae8', edge: '#a9b0c6', grid: 'rgba(0,0,0,0.12)' };
type TCell = { i: number; j: number; color: string; start: number };
type PrismProps = {
  cx: number; cy: number; k?: number; A: number; B: number; H: number; theta?: number; phi?: number; cols?: Cols;
  grid?: [number, number, number]; start?: number; end?: number; opacity?: number;
  cells?: TCell[]; inset?: { m: number; color: string; start: number }; glowFront?: number; sheen?: [number, number];
};
const Prism: React.FC<PrismProps> = ({ cx, cy, k = 1, A, B, H, theta = 40, phi = 28, cols = ICE, grid, start = 0, end = INF, opacity = 1, cells = [], inset, glowFront, sheen }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = (start > 0 ? ease(f, start, 10) : 1) * (1 - ease(f, end - 7, 7)) * opacity;
  const c = Math.cos(theta * D2R), s = Math.sin(theta * D2R), sp = Math.sin(phi * D2R), cp = Math.cos(phi * D2R);
  const P = (x: number, y: number, z: number): [number, number] => {
    const X = x - A / 2, Y = y - B / 2, Z = z - H / 2;
    return [cx + (X * c - Y * s) * k, cy + ((X * s + Y * c) * sp - Z * cp) * k];
  };
  const pl = (a: [number, number][]) => a.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const top = [P(0, 0, H), P(A, 0, H), P(A, B, H), P(0, B, H)];
  const front = [P(0, B, 0), P(A, B, 0), P(A, B, H), P(0, B, H)];
  const side = [P(A, 0, 0), P(A, B, 0), P(A, B, H), P(A, 0, H)];
  const lines: [[number, number], [number, number]][] = [];
  if (grid) {
    const [nx, ny, nz] = grid;
    for (let i = 1; i < nx; i++) {
      lines.push([P((A * i) / nx, 0, H), P((A * i) / nx, B, H)]);
      lines.push([P((A * i) / nx, B, 0), P((A * i) / nx, B, H)]);
    }
    for (let j = 1; j < ny; j++) {
      lines.push([P(0, (B * j) / ny, H), P(A, (B * j) / ny, H)]);
      lines.push([P(A, (B * j) / ny, 0), P(A, (B * j) / ny, H)]);
    }
    for (let m = 1; m < nz; m++) {
      lines.push([P(0, B, (H * m) / nz), P(A, B, (H * m) / nz)]);
      lines.push([P(A, 0, (H * m) / nz), P(A, B, (H * m) / nz)]);
    }
  }
  const xs = [...top, ...front, ...side].map((p) => p[0]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <defs>
        <clipPath id={`clip-${SLUG}-${Math.round(cx)}-${Math.round(cy)}`}>
          <polygon points={pl(top)} />
          <polygon points={pl(front)} />
          <polygon points={pl(side)} />
        </clipPath>
      </defs>
      <g strokeLinejoin="round" strokeWidth={3} stroke={cols.edge}>
        {Math.abs(s) > 0.02 && <polygon points={pl(side)} fill={cols.side} />}
        <polygon points={pl(front)} fill={cols.front} />
        <polygon points={pl(top)} fill={cols.top} />
      </g>
      {inset && f >= inset.start && (
        <polygon points={pl([P(inset.m, inset.m, H), P(A - inset.m, inset.m, H), P(A - inset.m, B - inset.m, H), P(inset.m, B - inset.m, H)])} fill={inset.color} opacity={ease(f, inset.start, 14)} stroke="rgba(0,0,0,0.12)" strokeWidth={2} />
      )}
      {grid && lines.map((l, i) => <line key={i} x1={l[0][0]} y1={l[0][1]} x2={l[1][0]} y2={l[1][1]} stroke={cols.grid} strokeWidth={2.5} />)}
      {grid && cells.map((cl, i) => {
        if (f < cl.start) return null;
        const [nx, ny] = grid;
        const dx = A / nx, dy = B / ny;
        const pp = pop(f, cl.start);
        const e = ease(f, cl.start, 6);
        return <polygon key={i} points={pl([P(cl.i * dx, cl.j * dy, H), P((cl.i + 1) * dx, cl.j * dy, H), P((cl.i + 1) * dx, (cl.j + 1) * dy, H), P(cl.i * dx, (cl.j + 1) * dy, H)])} fill={cl.color} opacity={e} stroke="#fff" strokeWidth={4 * Math.min(1, pp)} />;
      })}
      {glowFront !== undefined && f >= glowFront && (
        <polygon points={pl(front)} fill="rgba(12,194,129,0.25)" stroke="#0cc281" strokeWidth={9} opacity={ease(f, glowFront, 10)} strokeLinejoin="round" />
      )}
      {sheen && f >= sheen[0] && f < sheen[1] && (
        <g clipPath={`url(#clip-${SLUG}-${Math.round(cx)}-${Math.round(cy)})`}>
          <polygon
            points={(() => {
              const p = (f - sheen[0]) / (sheen[1] - sheen[0]);
              const bx = x0 - 120 + p * (x1 - x0 + 240);
              return `${bx},${cy - 400} ${bx + 90},${cy - 400} ${bx - 60},${cy + 400} ${bx - 150},${cy + 400}`;
            })()}
            fill="rgba(255,255,255,0.45)"
          />
        </g>
      )}
    </svg>
  );
};

/** Three loose sugar cubes: "built from unit cubes". */
const CubeIcon: React.FC<{ cx: number; cy: number; start: number }> = ({ cx, cy, start }) => (
  <>
    {[[-60, 40], [50, 40], [-5, -20]].map(([dx, dy], i) => (
      <Prism key={i} cx={cx + dx} cy={cy + dy} A={76} B={76} H={76} theta={40} cols={SUGAR} start={start + i * 4} />
    ))}
  </>
);

// ---------- small text building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; start?: number; end?: number; dim?: number }> = ({ x, y, parts, size = 60, center = false, color = C.ink, lastColor, start, end = INF, dim = 1 }) => {
  const f = useCurrentFrame();
  const s0 = start ?? parts[0][1];
  if (f < s0 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: (1 - ease(f, end - 7, 7)) * dim }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; ink?: string; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, center = false, soft = false, ink, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: ink ?? (soft ? color : '#fff'), border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${pop(f, start)})` }} width={size} height={size} viewBox="0 0 64 64">
      <circle cx={32} cy={32} r={30} fill={RED} />
      <path d="M20 20 L44 44 M44 20 L20 44" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[] }> = ({ x = 60, y = 150, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A box that is {mk(g(0), '2 cubes tall')} is built from {mk(g(1), 'unit cubes')}, {mk(g(2), 'painted on all six faces, and taken apart')}. {mk(g(3), 'Exactly 40 cubes have paint on exactly one face')}, and {mk(g(4), '36 have paint on exactly two faces')}. How many cubes are in the box?
    </div>
  );
};
const CHOICES = ['70', '72', '84', '96', '112'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? PURP : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Variant card (no choices): sentence parts fade in as they are said (`t` null = all visible). */
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number; t: number[] | null }> = ({ x = 60, y = 150, w, sz, t }) => {
  const f = useCurrentFrame();
  const segs = ['A box ', '2 cubes tall ', 'is painted on all six faces and taken apart. ', '42 cubes have exactly one painted face ', 'and 40 have exactly two. ', 'How many cubes in all?'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      {segs.map((sg, i) => (
        <span key={i} style={{ opacity: t ? ease(f, t[i], 8) : 1 }}>{sg}</span>
      ))}
    </div>
  );
};
const VarSlab: React.FC<{ cx: number; cy: number; k: number; start?: number }> = ({ cx, cy, k, start = 0 }) => <Prism cx={cx} cy={cy} k={k} A={520} B={440} H={150} cols={ICE} start={start} />;

// ---------- top views ----------
const wave = (x0: number, y0: number, x1: number, y1: number, amp: number, n: number) => {
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
  const nx = -dy / len, ny = dx / len;
  let d = `M${x0},${y0}`;
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const a = i % 2 ? amp : -amp;
    d += ` L${x0 + dx * t + nx * a},${y0 + dy * t + ny * a}`;
  }
  return d;
};
/** UNCOUNTABLE top view of one layer: solid inside block with wavy breaks, solid purple ring, only the 4 corners as cells. */
const TopGeneric: React.FC<{ cx: number; cy: number; start?: number; end?: number; ring?: number; amber?: number; lit?: number[]; slide?: number[]; ghost?: number; tint?: string }> = ({
  cx, cy, start = 0, end = INF, ring = INF, amber = INF, lit = [INF, INF, INF, INF], slide = [0, 0, 0, 0], ghost = 0, tint,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const t = 60, IW = 400, IH = 220;
  const IX = cx - IW / 2, IY = cy - IH / 2;
  const OX = IX - t, OY = IY - t;
  const rp = ease(f, ring, 14);
  const corner = f >= amber ? AMBR : PURP;
  const run = (k: number, x: number, y: number, w: number, h: number, dx: number, dy: number) => {
    const sp = slide[k] ?? 0;
    const lt = f >= lit[k];
    return <rect x={x + dx * sp} y={y + dy * sp} width={w} height={h} fill={lt ? '#a493ff' : PURP} stroke={lt || sp > 0.5 ? NAVY : 'none'} strokeWidth={7} rx={6} />;
  };
  const body = (
    <>
      <rect x={IX} y={IY} width={IW} height={IH} fill={tint ?? PAL} stroke="#8fd6b9" strokeWidth={3} rx={6} />
      <path d={wave(cx, IY, cx, IY + IH, 14, 8)} stroke={C.bg} strokeWidth={26} fill="none" strokeLinejoin="round" />
      <path d={wave(IX, cy, IX + IW, cy, 14, 14)} stroke={C.bg} strokeWidth={26} fill="none" strokeLinejoin="round" />
      <g opacity={rp}>
        {run(0, IX, OY, IW, t, 0, t)}
        {run(2, IX, IY + IH, IW, t, 0, -t)}
        {run(3, OX, IY, t, IH, t, 0)}
        {run(1, IX + IW, IY, t, IH, -t, 0)}
        {[[OX, OY], [IX + IW, OY], [OX, IY + IH], [IX + IW, IY + IH]].map(([x, y], i) => (
          <rect key={i} x={x} y={y} width={t} height={t} fill={corner} stroke="#fff" strokeWidth={4} rx={4} />
        ))}
        {[IX + 6, IX + IW - t - 6].map((x, i) => (
          <g key={i}>
            <rect x={x} y={OY + 6} width={t - 12} height={t - 12} fill="none" stroke="#fff" strokeWidth={3} strokeDasharray="8 6" rx={4} opacity={slide[0] > 0 ? 0 : 1} />
            <rect x={x} y={IY + IH + 6} width={t - 12} height={t - 12} fill="none" stroke="#fff" strokeWidth={3} strokeDasharray="8 6" rx={4} opacity={slide[2] > 0 ? 0 : 1} />
          </g>
        ))}
        <text x={cx} y={OY + 42} fontSize={56} fontWeight={900} fill="#fff" textAnchor="middle" opacity={slide[0] > 0 ? 0 : 1}>…</text>
        <text x={cx} y={IY + IH + 42} fontSize={56} fontWeight={900} fill="#fff" textAnchor="middle" opacity={slide[2] > 0 ? 0 : 1}>…</text>
      </g>
    </>
  );
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080} viewBox="0 0 1920 1080">
      {ghost > 0 && <g opacity={0.35 * ghost} transform={`translate(${70 * ghost}, ${80 * ghost})`}>{body}</g>}
      {body}
    </svg>
  );
};

/** Real, countable top view: inside iw x ih cells (pale green), ring of cells around it (purple, amber corners). */
const TopGrid: React.FC<{ cx: number; cy: number; cell: number; iw: number; ih: number; start?: number; end?: number; ring?: number; ringDur?: number; ringOnly?: boolean }> = ({ cx, cy, cell, iw, ih, start = 0, end = INF, ring = 0, ringDur = 24 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const rp = ease(f, ring, ringDur);
  const cells = [];
  for (let r = -1; r <= ih; r++) {
    for (let c = -1; c <= iw; c++) {
      const inside = r >= 0 && r < ih && c >= 0 && c < iw;
      const corner = (r === -1 || r === ih) && (c === -1 || c === iw);
      const x = cx - (iw * cell) / 2 + c * cell, y = cy - (ih * cell) / 2 + r * cell;
      if (!inside && rp <= 0) continue;
      cells.push(
        <rect key={`${r}-${c}`} x={x + 1} y={y + 1} width={cell - 2} height={cell - 2} rx={5} fill={inside ? PAL : corner ? AMBR : PURP}
          stroke={inside ? '#8fd6b9' : '#fff'} strokeWidth={inside ? 2 : 2} opacity={inside ? 1 : rp} />,
      );
    }
  }
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <g transform={`translate(${cx} ${cy}) scale(${0.94 + 0.06 * rp}) translate(${-cx} ${-cy})`}>{cells}</g>
    </svg>
  );
};

/** Side view of a wall: 2 rows of cells. Wall tab (dot) on every cell, then the top/bottom tab (bar). */
const Strip: React.FC<{ x: number; y: number; cell?: number; left: number; right?: number; gap?: number; start: number; end?: number; wallAt?: number; edgeAt?: number }> = ({
  x, y, cell = 110, left, right = 0, gap = 0, start, end = INF, wallAt = INF, edgeAt = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = left + right;
  const cols = Array.from({ length: n }, (_, i) => i);
  const px = (i: number) => x + i * cell + (i >= left ? gap : 0);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080} viewBox="0 0 1920 1080">
      {[0, 1].map((r) =>
        cols.map((i) => {
          const cxm = px(i) + cell / 2, cym = y + r * cell + cell / 2;
          const dp = pop(f, wallAt + i * 3 + r * 2);
          const ep = pop(f, edgeAt + i * 3 + r * 2);
          return (
            <g key={`${r}-${i}`}>
              <rect x={px(i)} y={y + r * cell} width={cell} height={cell} rx={10} fill="#fff" stroke="#aab1c6" strokeWidth={4} />
              {f >= wallAt + i * 3 + r * 2 && <circle cx={cxm} cy={cym} r={20 * Math.min(1, dp)} fill={ICEC} />}
              {f >= edgeAt + i * 3 + r * 2 && (
                <rect x={cxm - 32} y={r === 0 ? y + 8 : y + 2 * cell - 24} width={64 * Math.min(1, ep)} height={16} rx={8} fill={ICEC} transform={`translate(${32 * (1 - Math.min(1, ep))} 0)`} />
              )}
            </g>
          );
        }),
      )}
      {gap > 0 && <text x={x + left * cell + gap / 2} y={y + cell + 24} fontSize={72} fontWeight={900} fill={C.muted} textAnchor="middle">…</text>}
    </svg>
  );
};

/** Key for the strip's two tabs. */
const TabKey: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <svg width={44} height={44}><circle cx={22} cy={22} r={18} fill={ICEC} /></svg> wall paint
      <svg width={64} height={44} style={{ marginLeft: 28 }}><rect x={0} y={14} width={64} height={16} rx={8} fill={ICEC} /></svg> top or bottom paint
    </div>
  );
};

const Dim: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode; color?: string }> = ({ x, y, start, end, children, color }) => (
  <Label x={x} y={y} start={start} end={end} color={color} size={56} weight={900} center={false}>{children}</Label>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Prism cx={960} cy={500} k={1.05} A={600} B={400} H={120} cols={ICE} sheen={[28, 140]} />
    <Chip x={340} y={250} start={4} color={PURP} size={52}>Ginger</Chip>
    <Chip x={1390} y={600} start={wd(scene, 0, 'two-layer')} color={ICEC} soft size={52} ink="#067a52">2 layers</Chip>
  </>
);

// ---------- question ----------
const SLAB_Q = { cx: 330, cy: 720, k: 0.5 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, 0, 26);
  const pulses = [wd(scene, 4, 'seventy'), wd(scene, 4, 'seventy-two'), wd(scene, 4, 'eighty-four'), wd(scene, 4, 'ninety-six'), wd(scene, 4, 'twelve')];
  return (
    <>
      <Prism cx={960 + (SLAB_Q.cx - 960) * m} cy={500 + (SLAB_Q.cy - 500) * m} k={1.05 + (SLAB_Q.k - 1.05) * m} A={600} B={400} H={120} cols={ICE} />
      <CubeIcon cx={660} cy={730} start={wd(scene, 1, 'built')} />
      <QCard y={150} w={1800} sz={50} m={[wd(scene, 1, 'two'), wd(scene, 1, 'unit'), wd(scene, 2, 'painted'), wd(scene, 3, 'exactly'), wd(scene, 3, 'thirty-six')]} />
      <ChoiceRow x={60} y={450} size={54} pulses={pulses} />
      <Chip x={900} y={640} start={wd(scene, 3, 'one')} color={PAL} ink={C.ink} size={52}>1 face: 40</Chip>
      <Chip x={900} y={745} start={wd(scene, 3, 'two')} color={PURP} size={52}>2 faces: 36</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  return (
    <>
      <QCard y={130} w={1800} sz={48} />
      <ChoiceRow x={60} y={385} size={48} />
      <Chip x={60} y={490} start={wd(scene, 0, 'one')} color={ICEC} soft ink={C.ink} size={50}>40 cubes: exactly 1 painted face</Chip>
      <Chip x={60} y={585} start={wd(scene, 0, 'two', 1)} color={PURP} soft ink={C.ink} size={50}>36 cubes: exactly 2 painted faces</Chip>
      <Label x={60} y={680} start={wd(scene, 0, 'two', 2)} center={false} size={50} weight={800}>
        <Mark on={wd(scene, 0, 'tall')}>only 2 cubes tall</Mark>
      </Label>
      <Chip x={60} y={765} start={wd(scene, 1, 'total')} color={OK} size={52}>Total cubes = ?</Chip>
      <Prism cx={1520} cy={700} k={0.62} A={600} B={400} H={120} cols={ICE} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={530} size={48} />
    <Prism cx={460} cy={730} k={0.5} A={600} B={400} H={120} cols={ICE} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: walls ----------
const Walls: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rot = ease(f, wd(scene, 0, 'one', 0, 20), 40); // turn to face a wall
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const touch = wd(scene, 1, 'touches');
  const inside = wd(scene, 2, 'inside');
  const above = wd(scene, 3, 'above');
  const those = wd(scene, 2, 'those');
  const no1 = wd(scene, 2, 'one');
  return (
    <>
      <Prism cx={960} cy={520} k={0.95} A={600} B={400} H={120} cols={ICE} theta={40 * (1 - rot)} end={L2 + 6} glowFront={wd(scene, 0, 'wall')} />
      <Label x={960} y={190} start={wd(scene, 0, 'one')} end={L2} size={52}>exactly 1 painted face?</Label>
      {/* L2: the wall as a side-view strip */}
      <Label x={960} y={250} start={wd(scene, 1, 'two')} end={L3} size={52}>only 2 cubes tall</Label>
      <Strip x={570} y={330} left={3} right={3} gap={120} start={L2 + 6} end={L3 + 10} wallAt={wd(scene, 1, 'wall', 0, 6)} edgeAt={touch} />
      <TabKey x={530} y={590} start={touch + 12} end={L3 + 10} />
      <Chip x={960} y={690} center start={wd(scene, 1, 'too')} end={L3 + 10} color={PURP} soft size={50}>every wall cube: 2+ painted faces</Chip>
      {/* L3 */}
      <Win from={no1} to={those - 2}>
        <Label x={990} y={420} start={no1} size={56} weight={900} color={RED}>1-face cubes on the walls</Label>
        <Cross x={560} y={445} start={no1} />
      </Win>
      <Win from={those} to={above}>
        <Prism cx={860} cy={330} k={0.6} A={600} B={400} H={40} cols={ICE} inset={{ m: 70, color: PAL, start: inside }} />
        <Prism cx={860} cy={640} k={0.6} A={600} B={400} H={40} cols={ICE} inset={{ m: 70, color: PAL, start: inside + 6 }} />
        <Label x={400} y={300} start={wd(scene, 2, 'top')} size={52} center={false}>top</Label>
        <Label x={400} y={610} start={wd(scene, 2, 'bottom')} size={52} center={false}>bottom</Label>
      </Win>
      {/* L4 */}
      <EqSplit x={1180} y={250} parts={[[T`40`, wd(scene, 3, 'forty')], [T`\div 2 =`, wd(scene, 3, 'bottom')], [T`20`, wd(scene, 3, 'twenty')]]} size={72} lastColor={OK} />
      <TopGeneric cx={640} cy={470} start={above} />
      <Label x={640} y={690} start={wd(scene, 3, 'inside')} size={52}>inside rectangle</Label>
    </>
  );
};

// ---------- solution 1: the ring ----------
const Ring: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const g = ease(f, wd(scene, 1, 'match', 0, -4), 18) * (1 - ease(f, wd(scene, 1, 'match', 0, 28), 18));
  const s1 = ease(f, wd(scene, 2, 'matches'), 16) * (1 - ease(f, wd(scene, 2, 'inside', 0, 20), 14));
  const s2 = ease(f, wd(scene, 2, 'rectangle', 0, -6), 16) * (1 - ease(f, L4 - 8, 10));
  const litT = [wd(scene, 3, 'inside'), wd(scene, 3, 'side', 0, 4), wd(scene, 3, 'shows'), wd(scene, 3, 'up', 0, 4)];
  return (
    <>
      <TopGeneric cx={640} cy={470} ring={wd(scene, 0, 'ring')} amber={wd(scene, 0, 'corners')} ghost={g} slide={[s1, s2, 0, 0]} lit={f >= L4 ? litT : [INF, INF, INF, INF]} />
      <Label x={640} y={690} start={0} end={wd(scene, 0, 'ring') + 6} size={52}>inside rectangle</Label>
      <Chip x={640} y={188} center start={wd(scene, 0, 'two-face')} end={L2} color={PURP} size={52}>2-face cubes</Chip>
      <Label x={640} y={690} start={wd(scene, 1, 'per') - 40} end={L3} size={52}>top = bottom</Label>
      <EqSplit x={1180} y={190} parts={[[T`36`, wd(scene, 1, 'thirty-six')], [T`\div 2 =`, wd(scene, 1, 'two')], [T`18`, wd(scene, 1, 'eighteen')]]} size={72} lastColor={OK} />
      <Chip x={1180} y={285} start={wd(scene, 1, 'per')} color={PURP} soft size={50}>per layer</Chip>
      <Label x={640} y={690} start={wd(scene, 2, 'matches')} end={L4} size={52}>each side fits exactly</Label>
      <EqSplit x={1180} y={370} parts={[[T`2 \times`, wd(scene, 3, 'twice', 1)], [T`(\text{side} + \text{side})`, wd(scene, 3, 'sum')], [T`= 18`, wd(scene, 3, 'eighteen')]]} size={60} />
      <EqSplit x={1180} y={470} parts={[[T`\text{side} + \text{side}`, wd(scene, 3, 'sides')], [T`= 9`, wd(scene, 3, 'nine')]]} size={60} lastColor={OK} />
    </>
  );
};

// ---------- solution 1: pairs ----------
const PAIRS: [string, string, string, string][] = [
  ['one', 'make', 'eight', '1 + 8'],
  ['two', 'seven', 'fourteen', '2 + 7'],
  ['three', 'six', 'eighteen', '3 + 6'],
  ['four', 'five', 'twenty', '4 + 5'],
];
const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const up = ease(f, L2, 14) * 280;
  const end5 = lineEnd(scene, 4);
  const frs = (w: string, n = 0, off = 0) => wd(scene, 1, w, n, off);
  const rowStart = [frs('one'), frs('two'), frs('three'), frs('four')];
  const prodAt = [frs('make'), frs('seven', 0, 12), frs('six', 0, 12), frs('five', 0, 12)];
  const resAt = [frs('eight', 1), frs('fourteen'), frs('eighteen'), frs('twenty')];
  const secAt = [frs('eight'), frs('seven'), frs('six'), frs('five')];
  const greyAt = frs('twenty');
  const insideAt = wd(scene, 2, 'four', 0, -4);
  return (
    <>
      <TopGeneric cx={640} cy={470} ring={0} amber={0} end={insideAt} />
      {/* persisted + new rows (slide up when the list starts) */}
      <EqSplit x={1180} y={470 - up} start={0} parts={[[T`\text{side} + \text{side}`, -30], [T`= 9`, -30]]} end={L4} size={60} lastColor={OK} />
      <EqSplit x={1180} y={555 - up} parts={[[T`\text{side} \times \text{side} = 20`, wd(scene, 0, 'twenty')]]} end={L4} size={60} />
      <Label x={1180} y={360} start={L2} end={L4} size={48} weight={800} color={C.muted} center={false}>pair → product</Label>
      {PAIRS.map(([, , , sum], i) => {
        const last = i === 3;
        const prods = ['1 \\times 8', '2 \\times 7', '3 \\times 6', '4 \\times 5'];
        const res = ['8', '14', '18', '20'];
        return (
          <EqSplit key={i} x={1180} y={430 + 76 * i} end={L4} dim={!last && f >= greyAt ? 0.4 : 1}
            parts={[[sum.split(' + ')[0], rowStart[i]], [`+ ${sum.split(' + ')[1]}`, secAt[i]], [`\\to ${prods[i]} =`, prodAt[i]], [res[i], resAt[i]]]} size={56} lastColor={last ? OK : undefined} />
        );
      })}
      {/* L3: real inside 4 x 5, then the ring grows back */}
      <TopGrid cx={640} cy={490} cell={60} iw={5} ih={4} start={insideAt} end={L5} ring={wd(scene, 2, 'ring')} />
      <Label x={640} y={235} start={wd(scene, 2, 'five')} end={wd(scene, 3, 'seven')} size={60} weight={900}>5</Label>
      <Label x={330} y={470} start={wd(scene, 2, 'four')} end={wd(scene, 3, 'six')} size={60} weight={900}>4</Label>
      <Chip x={720} y={208} start={wd(scene, 2, 'two')} end={L4} color={PURP} size={52}>+2</Chip>
      <Chip x={250} y={540} start={wd(scene, 2, 'two')} end={L4} color={PURP} size={52}>+2</Chip>
      {/* L4: 6 x 7 */}
      <Label x={330} y={470} start={wd(scene, 3, 'six')} end={L5} size={60} weight={900}>6</Label>
      <Label x={640} y={235} start={wd(scene, 3, 'seven')} end={L5} size={60} weight={900}>7</Label>
      <EqSplit x={1180} y={225} parts={[[T`6 \times`, wd(scene, 3, 'six')], [T`7 =`, wd(scene, 3, 'seven')], [T`42`, wd(scene, 3, 'forty-two')]]} size={72} />
      <Prism cx={1500} cy={520} k={1} A={336} B={288} H={96} cols={ICE} grid={[7, 6, 2]} start={wd(scene, 3, 'two')} />
      <Chip x={1500} y={730} center start={wd(scene, 3, 'layers')} color={PURP} size={56}>× 2 layers</Chip>
      {/* L5 */}
      <ChoiceRow x={480} y={140} size={48} start={L5} greenAt={L5 + 8} />
      <Badge x={640} y={520} value="84" start={L5} />
      <Chime start={end5} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const corner = wd(scene, 2, 'corner');
  const eight = wd(scene, 2, 'eight');
  const step = (eight - (corner + 3)) / 7;
  const pulse = (k: number) => Math.round(corner + 3 + k * step);
  const count = [0, 1, 2, 3, 4, 5, 6, 7].filter((k) => f >= pulse(k)).length;
  const cs = (nx: number, ny: number, k0: number): TCell[] =>
    [[0, 0], [nx - 1, 0], [nx - 1, ny - 1], [0, ny - 1]].map(([i, j], n) => ({ i, j, color: AMBR, start: pulse(k0 + n) }));
  const W = 640, x0 = 1200;
  const seg = (n: number) => (n / 84) * W;
  const bar = ease(f, wd(scene, 3, 'forty'), 14);
  return (
    <>
      {/* L1: the side view again, short */}
      <Label x={420} y={230} start={wd(scene, 0, 'two')} end={L3} size={52}>only 2 cubes tall</Label>
      <Strip x={200} y={300} left={4} start={wd(scene, 0, 'slab')} end={L3} wallAt={wd(scene, 0, 'every', 0, 0)} edgeAt={wd(scene, 0, 'touches')} />
      {/* L2 */}
      <Label x={420} y={590} start={wd(scene, 1, 'no')} end={L3} size={52} weight={900}>no hidden bare cube</Label>
      <Chip x={90} y={735} start={wd(scene, 1, 'one', 1)} color={PAL} ink={C.ink} size={50}>1 face</Chip>
      <Chip x={350} y={735} start={wd(scene, 1, 'two')} color={PURP} size={50}>2 faces</Chip>
      <Chip x={640} y={735} start={wd(scene, 1, 'three')} color={AMBR} size={50}>3 faces</Chip>
      {/* L3: the 8 corner cubes of the two layers */}
      <Prism cx={330} cy={440} k={0.8} A={336} B={288} H={48} cols={ICE} grid={[7, 6, 1]} start={corner} cells={cs(7, 6, 0)} />
      <Prism cx={780} cy={440} k={0.8} A={336} B={288} H={48} cols={ICE} grid={[7, 6, 1]} start={corner} cells={cs(7, 6, 4)} />
      <Label x={330} y={600} start={corner} size={52}>top layer</Label>
      <Label x={780} y={600} start={corner} size={52}>bottom layer</Label>
      <Chip x={555} y={250} center start={pulse(0)} color={AMBR} size={64}>× {Math.max(1, count)}</Chip>
      {/* L4: the groups bar */}
      <div style={{ position: 'absolute', left: x0, top: 270, height: 110, width: W, borderRadius: 16, overflow: 'hidden', display: 'flex', background: '#e8eaf1', opacity: bar }}>
        {[[40, PAL, wd(scene, 3, 'forty'), C.ink], [36, PURP, wd(scene, 3, 'thirty-six'), '#fff'], [8, AMBR, wd(scene, 3, 'eight'), '#fff']].map(([n, col, st, ink], i) => (
          <div key={i} style={{ width: seg(n as number) * ease(f, st as number, 12), background: col as string, color: ink as string, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', whiteSpace: 'nowrap' }}>
            {f >= (st as number) + 4 ? n : ''}
          </div>
        ))}
      </div>
      {/* L5: two rows, never chained */}
      <EqSplit x={x0} y={430} parts={[[T`40 + 36 =`, wd(scene, 4, 'forty')], [T`76`, wd(scene, 4, 'seventy-six')]]} size={64} />
      <EqSplit x={x0} y={525} parts={[[T`76 + 8 =`, wd(scene, 4, 'and')], [T`84`, wd(scene, 4, 'eighty-four')]]} size={64} lastColor={OK} />
      {/* L6 */}
      <Label x={x0} y={650} start={wd(scene, 5, 'no')} w={660} center={false} size={50} weight={900}>no cube can hide? add every paint group</Label>
    </>
  );
};

// ---------- traps ----------
const TallyRow: React.FC<{ k: number; chip: string; why: string; start: number }> = ({ k, chip, why, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const y = 130 + 140 * k;
  return (
    <>
      <div style={{ position: 'absolute', left: 1330, top: y, whiteSpace: 'nowrap', background: RED, color: '#fff', borderRadius: 999, padding: '2px 28px', fontSize: 50, fontWeight: 900, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%' }}>{chip}</div>
      <div style={{ position: 'absolute', left: 1330, top: y + 62, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, color: C.ink, opacity: ease(f, start + 6, 10) }}>{why}</div>
    </>
  );
};
const Count: React.FC<{ y: number; start: number; end?: number; ok?: boolean; children: React.ReactNode }> = ({ y, start, end, ok, children }) => (
  <Label x={100} y={y} start={start} end={end} center={false} size={56} weight={900} color={ok ? OK : RED}>{children}</Label>
);
/** "2 × 4 × 9": each number shows when it is said. */
const Dims: React.FC<{ x: number; y: number; d: [number, number, number]; t: [number, number, number] }> = ({ x, y, d, t }) => (
  <EqSplit x={x} y={y} center size={64} parts={[[`${d[0]}`, t[0]], [`\\times ${d[1]}`, t[1]], [`\\times ${d[2]}`, t[2]]]} />
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const ws = (i: number, w: string, n = 0, off = 0) => wd(scene, i, w, n, off);
  const b2 = ws(2, 'trusted', 0, -4); // L3 starts drawing here (L2's boxes stay up until then)
  const b4 = ws(4, 'also', 0, -4);
  const b5 = ws(5, 'two', 0, -6);
  const b6 = ws(6, 'two', 0, -6);
  return (
    <>
      <TallyRow k={0} chip="B  72" why="only the 2-face clue" start={ws(0, 'seventy-two')} />
      <TallyRow k={1} chip="D  96" why="only the 1-face clue" start={ws(2, 'ninety-six')} />
      <TallyRow k={2} chip="D  96" why="a 3-tall box fits" start={ws(4, 'ninety-six')} />
      <TallyRow k={3} chip="A  70" why="too few" start={ws(5, 'seventy')} />
      <TallyRow k={4} chip="E  112" why="too big" start={ws(6, 'twelve')} />
      {/* L1 */}
      <Win from={0} to={L(1) + 4}>
        <Chip x={560} y={420} center start={ws(0, 'seventy-two')} color={RED} size={110}>B  72</Chip>
        <Label x={60} y={170} start={ws(0, 'trusted')} center={false} size={56} weight={900} color={RED}>trusted only the 2-face clue</Label>
      </Win>
      {/* L2: 2 x 4 x 9 */}
      <Win from={L(1)} to={b2}>
        <TopGrid cx={560} cy={480} cell={54} iw={7} ih={2} ring={L(1)} />
        <Dims x={560} y={280} d={[2, 4, 9]} t={[ws(1, 'two'), ws(1, 'four'), ws(1, 'nine')]} />
        <Label x={60} y={170} start={ws(1, 'box')} center={false} size={48} weight={800} color={C.muted}>one box with 36 two-face cubes</Label>
        <Count y={640} start={ws(1, 'thirty-six')} ok>2-face: 36 ✓</Count>
        <Count y={720} start={ws(1, 'twenty-eight')}>1-face: 28 ✗ (need 40)</Count>
      </Win>
      {/* L3 + L4: 2 x 4 x 12 */}
      <Win from={b2} to={b4}>
        <Label x={60} y={170} start={ws(2, 'trusted')} center={false} size={56} weight={900} color={RED}>trusted only the 1-face clue</Label>
        <TopGrid cx={560} cy={480} cell={54} iw={10} ih={2} start={ws(2, 'two', 0, -6)} ring={ws(2, 'two', 0, -6)} ringDur={10} />
        <Dims x={560} y={280} d={[2, 4, 12]} t={[ws(2, 'two'), ws(2, 'four'), ws(2, 'twelve')]} />
        <Count y={640} start={ws(3, 'one-face')} ok>1-face: 40 ✓</Count>
        <Count y={720} start={ws(3, 'forty-eight')}>2-face: 48 ✗ (need 36)</Count>
      </Win>
      {/* L5: 3 x 4 x 8 */}
      <Win from={b4} to={b5}>
        <Prism cx={540} cy={500} k={1} A={352} B={176} H={132} cols={ICE} grid={[8, 4, 3]} start={ws(4, 'also')} />
        <Label x={60} y={170} start={ws(4, 'also')} center={false} size={56} weight={900} color={RED}>also fits a box 3 tall</Label>
        <Label x={900} y={470} start={ws(4, 'three', 0)} center={false} size={56} weight={900}>3 tall</Label>
        <Dims x={540} y={280} d={[3, 4, 8]} t={[ws(4, 'three', 1), ws(4, 'four'), ws(4, 'eight')]} />
        <Chip x={540} y={710} center start={ws(4, 'two', 0, -8)} color={RED} size={56}>ours: 2 tall ✗</Chip>
      </Win>
      {/* L6: 2 x 5 x 7 */}
      <Win from={b5} to={b6}>
        <TopGrid cx={560} cy={460} cell={54} iw={5} ih={3} ring={b5} />
        <Dims x={560} y={235} d={[2, 5, 7]} t={[ws(5, 'two'), ws(5, 'five'), ws(5, 'seven')]} />
        <Count y={620} start={ws(5, 'thirty')}>1-face: 30 ✗ (need 40)</Count>
        <Count y={700} start={ws(5, 'thirty-two')}>2-face: 32 ✗ (need 36)</Count>
        <Chip x={1000} y={650} start={ws(5, 'too')} color={RED} size={56}>too few</Chip>
      </Win>
      {/* L7: 2 x 7 x 8 */}
      <Win from={b6} to={INF}>
        <TopGrid cx={560} cy={445} cell={46} iw={6} ih={5} ring={b6} />
        <Dims x={560} y={190} d={[2, 7, 8]} t={[ws(6, 'two'), ws(6, 'seven'), ws(6, 'eight')]} />
        <Count y={640} start={ws(6, 'sixty')}>1-face: 60 ✗ (need 40)</Count>
        <Count y={720} start={ws(6, 'forty-four')}>2-face: 44 ✗ (need 36)</Count>
        <Chip x={1000} y={680} start={ws(6, 'too')} color={RED} size={56}>too big</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const t = [wd(scene, 0, 'box'), wd(scene, 0, 'two'), wd(scene, 0, 'tall', 0, 6), wd(scene, 1, 'forty-two'), wd(scene, 1, 'forty'), wd(scene, 1, 'how')];
  return (
    <>
      <VCard w={1800} sz={56} y={170} t={t} />
      <VarSlab cx={960} cy={640} k={0.8} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={52} y={170} t={null} />
    <VarSlab cx={560} cy={690} k={0.6} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 4);
  const insideAt = wd(scene, 2, 'three', 0, -10);
  const end5 = lineEnd(scene, 4);
  const w = (i: number, word: string, n = 0, off = 0) => wd(scene, i, word, n, off);
  const x0 = 1170;
  return (
    <>
      <TopGeneric cx={560} cy={520} end={Math.min(insideAt, L5)} />
      <Label x={560} y={740} start={w(0, 'inside')} end={insideAt} size={52}>inside: 21</Label>
      <EqSplit x={x0} y={160} parts={[[T`42`, w(0, 'forty-two')], [T`\div 2 =`, w(0, 'two')], [T`21`, w(0, 'twenty-one')]]} size={64} />
      <EqSplit x={x0} y={244} parts={[[T`40`, w(1, 'forty')], [T`\div 2 =`, w(1, 'two')], [T`20`, w(1, 'twenty')]]} size={64} />
      <EqSplit x={x0} y={328} parts={[[T`2 \times`, w(1, 'two', 1)], [T`(\text{side} + \text{side}) = 20`, w(1, 'inside')]]} size={56} />
      <EqSplit x={x0} y={412} parts={[[T`\text{side} + \text{side}`, w(1, 'add')], [T`= 10`, w(1, 'ten')]]} size={56} lastColor={OK} />
      <Label x={x0} y={505} start={w(2, 'add')} center={false} size={50} weight={800} color={C.muted}>add to 10, multiply to 21</Label>
      <Label x={x0} y={560} start={w(2, 'three')} center={false} size={56} weight={900} color={C.ink}>→ 3 × 7 = 21</Label>
      {/* 3 x 7 inside, then the ring: 5 x 9 */}
      <TopGrid cx={560} cy={520} cell={60} iw={7} ih={3} start={insideAt} end={L5} ring={w(2, 'box')} />
      <Label x={560} y={250} start={w(2, 'seven')} end={w(2, 'nine', 0, -4)} size={60} weight={900}>7</Label>
      <Label x={235} y={500} start={w(2, 'three')} end={w(2, 'five', 0, -4)} size={60} weight={900}>3</Label>
      <Label x={560} y={250} start={w(2, 'nine')} end={L5} size={60} weight={900}>9</Label>
      <Label x={235} y={500} start={w(2, 'five')} end={L5} size={60} weight={900}>5</Label>
      <EqSplit x={x0} y={630} parts={[[T`2`, w(2, 'two')], [T`\times 5`, w(2, 'five')], [T`\times 9`, w(2, 'nine')]]} size={64} />
      {/* L4: groups bar */}
      <VBar x={x0} y={740} W={600} start={w(3, 'forty-two')} a={w(3, 'forty-two')} b={w(3, 'forty')} c={w(3, 'eight')} />
      {/* L5 */}
      <Badge x={560} y={520} value="90" start={L5} />
      <Chime start={end5} />
    </>
  );
};
const VBar: React.FC<{ x: number; y: number; W: number; start: number; a: number; b: number; c: number }> = ({ x, y, W, a, b, c }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const seg = (n: number) => (n / 90) * W;
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: 100, width: W, borderRadius: 16, overflow: 'hidden', display: 'flex', background: '#e8eaf1' }}>
      {([[42, PAL, a, C.ink], [40, PURP, b, '#fff'], [8, AMBR, c, '#fff']] as [number, string, number, string][]).map(([n, col, st, ink], i) => (
        <div key={i} style={{ width: seg(n) * ease(f, st, 12), background: col, color: ink, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', whiteSpace: 'nowrap' }}>
          {f >= st + 4 ? n : ''}
        </div>
      ))}
    </div>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <TopGeneric cx={520} cy={440} ring={L2 + 4} />
      <Chip x={900} y={270} start={wd(scene, 0, 'one-face')} color={PAL} ink={C.ink} size={50}>1-face cubes = top + bottom insides</Chip>
      <Chip x={900} y={390} start={wd(scene, 1, 'two-face')} color={PURP} size={50}>2-face cubes = their edges</Chip>
      <Chip x={900} y={510} start={wd(scene, 1, 'area')} color={C.green} size={50}>area + sum → the box</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Sweet puzzling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-walls': Walls,
  'sol1-ring': Ring,
  'sol1-pairs': Pairs,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale iced slab with two cubes popped out (1 and 2 green faces). No answer, no choices.
const ONE: Cols = { top: ICEC, front: '#eceff6', side: '#d5dae8', edge: '#8d96b0', grid: 'rgba(0,0,0,0.1)' };
const TWO: Cols = { top: ICEC, front: ICEC, side: '#d5dae8', edge: '#8d96b0', grid: 'rgba(0,0,0,0.1)' };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['One Face', <span key="u">or <span style={{ color: PURP }}>Two</span>?</span>]}>
    <div style={{ position: 'absolute', inset: 0 }}>
      <Prism cx={915} cy={300} k={0.78} A={600} B={400} H={120} cols={ICE} />
      <Prism cx={760} cy={590} A={110} B={110} H={110} theta={40} cols={ONE} />
      <Prism cx={1010} cy={590} A={110} B={110} H={110} theta={40} cols={TWO} />
    </div>
  </ThumbFrame>
);
