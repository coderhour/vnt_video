import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Check, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-own-or-next-seat';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // #0cc281
const OK = C.green; // #21c45d
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const GREY = '#c4cad8';
const rad = (d: number) => (d * Math.PI) / 180;

// ---------- timing ----------
/** Frame (scene-relative) where `phrase` is spoken in line i, estimated from its place in the text. */
const tf = (s: Scene, i: number, phrase: string, off = 0) => {
  const l = s.lines[i];
  const idx = l.text.toLowerCase().indexOf(phrase.toLowerCase());
  if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  return l.from + Math.round(l.frames * Math.min(0.95, 0.04 + 0.86 * (idx / l.text.length))) + off;
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;
const vis = (f: number, a: number, b = INF) => ease(f, a, 8) * (1 - ease(f, b - 8, 8));

// ---------- html building blocks ----------
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: vis(f, start, end) }}>{children}</div>
  );
};
/** A white card with a coloured border; children are laid out inside. */
const Box: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = GRN, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, padding: '14px 26px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: vis(f, start, end), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)`, fontSize: 48, fontWeight: 800, lineHeight: 1.25 }}>
      {children}
    </div>
  );
};
const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: vis(f, start, end), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number }> = ({ x, y, value, start, r = 120 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * (value.length > 2 ? 0.85 : 1), fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
const Cross: React.FC<{ x: number; y: number; size: number; start: number; end?: number }> = ({ x, y, size, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a = ease(f, start, 8);
  const b = ease(f, start + 6, 8);
  const h = size / 2;
  return (
    <g opacity={1 - ease(f, end - 7, 7)} stroke={RED} strokeWidth={12} strokeLinecap="round">
      <line x1={x - h} y1={y - h} x2={x - h + size * a} y2={y - h + size * a} />
      <line x1={x + h} y1={y - h} x2={x + h - size * b} y2={y - h + size * b} />
    </g>
  );
};

// ---------- figure A: the round table ----------
type Arrow = { from: number; to: number; start: number; end?: number; color?: string; w?: number; glow?: boolean };
type XM = { seat: number; start: number; end?: number; op?: number };
type Tok = { guest: number; seat: number; start: number; end?: number; bad?: boolean };
type Ban = { g: number; start: number; op?: number; glow?: boolean };

const seatXY = (n: number, cx: number, cy: number, s: number, k: number): [number, number] => {
  const a = rad(-90 + (360 / n) * (k - 1));
  return [cx + 295 * s * Math.cos(a), cy + 295 * s * Math.sin(a)];
};
const cardXY = (n: number, cx: number, cy: number, s: number, k: number): [number, number] => {
  const a = rad(-90 + (360 / n) * (k - 1));
  return [cx + 140 * s * Math.cos(a), cy + 140 * s * Math.sin(a)];
};
const wrapSeat = (n: number, k: number) => ((k - 1) % n) + 1;

const TableFig: React.FC<{ cx: number; cy: number; s: number; n?: number; cardsAt?: number; bans?: Ban[]; arrows?: Arrow[]; xs?: XM[]; tokens?: Tok[]; lock?: { seat: number; start: number; end?: number }; clock?: number; hl?: { g: number; start: number; end: number } }> = ({
  cx, cy, s, n = 6, cardsAt = 0, bans = [], arrows = [], xs = [], tokens = [], lock, clock, hl,
}) => {
  const f = useCurrentFrame();
  const seatSz = 90 * s;
  const allArrows: Arrow[] = [
    ...bans.map((b): Arrow => ({ from: b.g, to: wrapSeat(n, b.g + 1), start: b.start, color: RED, w: 8, glow: b.glow })),
    ...arrows,
  ];
  const allX: XM[] = [
    ...bans.flatMap((b): XM[] => [
      { seat: b.g, start: b.start + 6, op: b.op },
      { seat: wrapSeat(n, b.g + 1), start: b.start + 14, op: b.op },
    ]),
    ...xs,
  ];
  const bop = (b: Ban) => b.op ?? 1;
  const arrowOp = new Map<number, number>();
  bans.forEach((b) => arrowOp.set(b.g, bop(b)));
  return (
    <g>
      <circle cx={cx} cy={cy} r={195 * s} fill="#eef0f6" stroke={C.ink} strokeWidth={4} />
      {Array.from({ length: n }, (_, i) => {
        const k = i + 1;
        const [x, y] = seatXY(n, cx, cy, s, k);
        return (
          <g key={k}>
            <rect x={x - seatSz / 2} y={y - seatSz / 2} width={seatSz} height={seatSz} rx={16} fill="#fff" stroke="#aeb5c6" strokeWidth={4} />
            <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={C.ink}>{k}</text>
          </g>
        );
      })}
      {clock !== undefined && f >= clock && (() => {
        const r = 375 * s;
        const a0 = rad(-82), a1 = rad(-38);
        const p0: [number, number] = [cx + r * Math.cos(a0), cy + r * Math.sin(a0)];
        const p1: [number, number] = [cx + r * Math.cos(a1), cy + r * Math.sin(a1)];
        const tx = -Math.sin(a1), ty = Math.cos(a1);
        const nx = Math.cos(a1), ny = Math.sin(a1);
        const lx = cx + r * Math.cos(rad(-60)), ly = cy - r - 48;
        return (
          <g opacity={ease(f, clock, 14)} fill="none" stroke={C.muted} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
            <path d={`M${p0[0]} ${p0[1]} A${r} ${r} 0 0 1 ${p1[0]} ${p1[1]}`} />
            <path d={`M${p1[0] - 22 * tx + 14 * nx} ${p1[1] - 22 * ty + 14 * ny} L${p1[0]} ${p1[1]} L${p1[0] - 22 * tx - 14 * nx} ${p1[1] - 22 * ty - 14 * ny}`} />
            <text x={lx} y={ly} textAnchor="middle" dominantBaseline="central" fontSize={44} fontWeight={800} fill={C.muted} stroke="none">clockwise</text>
          </g>
        );
      })()}
      {Array.from({ length: n }, (_, i) => {
        const k = i + 1;
        const [x, y] = cardXY(n, cx, cy, s, k);
        const h = hl && hl.g === k ? Math.max(0, Math.min(1, 1 - ease(f, hl.end - 8, 8))) * ease(f, hl.start, 8) : 0;
        return (
          <g key={k} opacity={ease(f, cardsAt + k * 3, 10)}>
            <rect x={x - 48 - 6 * h} y={y - 30 - 4 * h} width={96 + 12 * h} height={60 + 8 * h} rx={14} fill={VIO} stroke={h > 0.3 ? AMB : '#fff'} strokeWidth={h > 0.3 ? 7 : 3} />
            <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill="#fff">G{k}</text>
          </g>
        );
      })}
      {allArrows.map((a, i) => {
        if (f < a.start || f >= (a.end ?? INF)) return null;
        const p = ease(f, a.start, 14);
        const [x0, y0] = cardXY(n, cx, cy, s, a.from);
        const [x1, y1] = seatXY(n, cx, cy, s, a.to);
        const dx = x1 - x0, dy = y1 - y0;
        const len = Math.hypot(dx, dy);
        const ux = dx / len, uy = dy / len;
        const ext = (hw: number, hh: number) => Math.min(hw / Math.max(Math.abs(ux), 1e-6), hh / Math.max(Math.abs(uy), 1e-6));
        const sx = x0 + ux * (ext(48, 30) + 4), sy = y0 + uy * (ext(48, 30) + 4);
        const ex = x1 - ux * (ext(seatSz / 2, seatSz / 2) + 8), ey = y1 - uy * (ext(seatSz / 2, seatSz / 2) + 8);
        const hd = Math.min(26, 0.7 * Math.hypot(ex - sx, ey - sy));
        const px = sx + (ex - sx) * p, py = sy + (ey - sy) * p;
        const col = a.color ?? RED;
        const glow = a.glow ? 0.5 + 0.5 * Math.sin(f / 4) : 0;
        const o = (arrowOp.get(a.from) ?? 1) * (1 - ease(f, (a.end ?? INF) - 7, 7));
        return (
          <g key={i} opacity={a.glow ? 0.75 + 0.25 * glow : o} stroke={col} fill="none" strokeLinecap="round" strokeLinejoin="round">
            {a.glow && <line x1={sx} y1={sy} x2={px} y2={py} strokeWidth={22} opacity={0.25 * glow} />}
            <line x1={sx} y1={sy} x2={px} y2={py} strokeWidth={a.w ?? 8} />
            {p > 0.85 && <path d={`M${ex - hd * Math.cos(Math.atan2(uy, ux) - 0.5)} ${ey - hd * Math.sin(Math.atan2(uy, ux) - 0.5)} L${ex} ${ey} L${ex - hd * Math.cos(Math.atan2(uy, ux) + 0.5)} ${ey - hd * Math.sin(Math.atan2(uy, ux) + 0.5)}`} strokeWidth={a.w ?? 8} />}
          </g>
        );
      })}
      {allX.map((m, i) => {
        const [x, y] = seatXY(n, cx, cy, s, m.seat);
        return <g key={i} opacity={(m.op ?? 1) * 0.55}><Cross x={x} y={y} size={58 * s} start={m.start} end={m.end} /></g>;
      })}
      {Array.from({ length: n }, (_, i) => {
        const k = i + 1;
        const [x, y] = seatXY(n, cx, cy, s, k);
        return <text key={k} x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={C.ink} stroke="#fff" strokeWidth={7} paintOrder="stroke">{k}</text>;
      })}
      {tokens.map((t, i) => {
        if (f < t.start || f >= (t.end ?? INF)) return null;
        const [x, y] = seatXY(n, cx, cy, s, t.seat);
        const p = pop(f, t.start);
        return (
          <g key={i} opacity={1 - ease(f, (t.end ?? INF) - 7, 7)}>
            <circle cx={x} cy={y} r={40 * p} fill={VIO} stroke={t.bad ? RED : '#fff'} strokeWidth={t.bad ? 9 : 3} />
            <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={46 * p} fontWeight={900} fill="#fff">G{t.guest}</text>
          </g>
        );
      })}
      {lock && f >= lock.start && f < (lock.end ?? INF) && (() => {
        const [x, y] = seatXY(n, cx, cy, s, lock.seat);
        const p = pop(f, lock.start);
        return (
          <g transform={`translate(${x + 62 * s + 18} ${y - 20 * s}) scale(${p})`} opacity={1 - ease(f, (lock.end ?? INF) - 7, 7)}>
            <path d="M-17 0 V-14 A17 17 0 0 1 17 -14 V0" fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
            <rect x={-27} y={-2} width={54} height={42} rx={9} fill={AMB} stroke={C.ink} strokeWidth={5} />
          </g>
        );
      })()}
      {hl === undefined && null}
    </g>
  );
};

// ---------- figure B: the loop ----------
type LS = { c: string; w: number; op: number; halo?: string; haloOp?: number; dash?: string };
type Cap = { j: number; start: number; end?: number; op?: number };
const BASE: LS = { c: RED, w: 10, op: 0.9 };
const nodeXY = (N: number, cx: number, cy: number, R: number, i: number): [number, number] => {
  const a = rad(-90 + (360 / N) * i);
  return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
};
const linkMid = (N: number, cx: number, cy: number, R: number, j: number): [number, number] => {
  const a = nodeXY(N, cx, cy, R, j), b = nodeXY(N, cx, cy, R, (j + 1) % N);
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
};

const Loop: React.FC<{
  cx: number; cy: number; R: number; N?: number; mini?: boolean;
  nodeAt?: (i: number) => number; linkAt?: (j: number) => number; style?: (j: number, f: number) => LS;
  caps?: Cap[]; nodeHalo?: (i: number, f: number) => number; hideLinks?: boolean;
}> = ({ cx, cy, R, N = 12, mini = false, nodeAt = () => 0, linkAt = () => 0, style = () => BASE, caps = [], nodeHalo, hideLinks = false }) => {
  const f = useCurrentFrame();
  const ns = mini ? 12 : N === 10 ? 44 : 40; // half size of a node
  return (
    <g>
      {caps.map((c, i) => {
        if (f < c.start || f >= (c.end ?? INF)) return null;
        const a = nodeXY(N, cx, cy, R, c.j), b = nodeXY(N, cx, cy, R, (c.j + 1) % N), d = nodeXY(N, cx, cy, R, (c.j + 2) % N);
        return <polyline key={i} points={`${a.join(',')} ${b.join(',')} ${d.join(',')}`} fill="none" stroke={GRN} strokeWidth={mini ? 30 : 46} strokeLinecap="round" strokeLinejoin="round" opacity={(c.op ?? 0.2) * vis(f, c.start, c.end ?? INF)} />;
      })}
      {!hideLinks && Array.from({ length: N }, (_, j) => {
        const st = linkAt(j);
        if (f < st) return null;
        const p = ease(f, st, 12);
        const a = nodeXY(N, cx, cy, R, j), b = nodeXY(N, cx, cy, R, (j + 1) % N);
        const s = style(j, f);
        const ex = a[0] + (b[0] - a[0]) * p, ey = a[1] + (b[1] - a[1]) * p;
        return (
          <g key={j} strokeLinecap="round">
            {s.halo && <line x1={a[0]} y1={a[1]} x2={ex} y2={ey} stroke={s.halo} strokeWidth={s.w + 22} opacity={s.haloOp ?? 0.3} />}
            <line x1={a[0]} y1={a[1]} x2={ex} y2={ey} stroke={s.c} strokeWidth={mini ? s.w * 0.6 : s.w} opacity={s.op} strokeDasharray={s.dash} />
          </g>
        );
      })}
      {Array.from({ length: N }, (_, i) => {
        const st = nodeAt(i);
        if (f < st) return null;
        const [x, y] = nodeXY(N, cx, cy, R, i);
        const p = pop(f, st);
        const h = nodeHalo ? nodeHalo(i, f) : 0;
        const even = i % 2 === 0;
        const lab = even ? `S${i / 2 + 1}` : `G${(i + 1) / 2}`;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${p})`}>
            {h > 0 && <circle r={ns + 22 + 6 * Math.sin(f / 4)} fill={RED} opacity={0.25 * h} />}
            {even ? <rect x={-ns} y={-ns} width={2 * ns} height={2 * ns} rx={mini ? 4 : 14} fill="#e7eaf2" stroke="#aeb5c6" strokeWidth={mini ? 3 : 5} /> : <circle r={ns} fill={VIO} stroke="#fff" strokeWidth={mini ? 2 : 4} />}
            {!mini && <text textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={even ? C.ink : '#fff'}>{lab}</text>}
          </g>
        );
      })}
    </g>
  );
};

/** Tally table: "k links: value" rows that fill in as they are spoken. */
const Tally: React.FC<{ x: number; y: number; start: number; rows: { label: string; val: string; at: number }[]; rowH?: number; size?: number; w?: number }> = ({ x, y, start, rows, rowH = 62, size = 48, w = 520 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 24, padding: '10px 28px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) }}>
      {rows.map((r, i) => {
        const on = f >= r.at;
        const p = on ? pop(f, r.at) : 0;
        return (
          <div key={i} style={{ height: rowH, display: 'flex', alignItems: 'center', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap' }}>
            <div style={{ width: size * 4.4, color: C.ink }}>{r.label}</div>
            <div style={{ color: on ? GRN : C.muted, opacity: on ? 1 : 0.5, fontWeight: 900, transform: `scale(${on ? 0.8 + 0.2 * p : 1})`, transformOrigin: '0 50%' }}>{on ? r.val : '?'}</div>
          </div>
        );
      })}
    </div>
  );
};

/** A row of pieces: D = domino (two links), S = single link. */
const Pieces: React.FC<{ x: number; y: number; start: number; end?: number; pieces: string; step?: number; lockedFirst?: boolean }> = ({ x, y, start, end = INF, pieces, step = 6, lockedFirst = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const U = 66;
  let cur = x;
  const items: React.ReactNode[] = [];
  const all = (lockedFirst ? 'L' : '') + pieces;
  all.split('').forEach((ch, i) => {
    const w = ch === 'S' ? U - 6 : 2 * U - 6;
    const p = ease(f, start + i * step, 8);
    const locked = ch === 'L';
    items.push(
      <div key={i} style={{ position: 'absolute', left: cur, top: 0, width: w, height: 62, boxSizing: 'border-box', borderRadius: ch === 'S' ? 14 : 31, background: ch === 'S' ? '#e7eaf2' : locked ? GRN : '#b5ecd5', border: `4px solid ${ch === 'S' ? GREY : GRN}`, color: locked ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900, opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}>
        {ch === 'S' ? 'S' : 'D'}
      </div>,
    );
    cur += w + 6;
  });
  return <div style={{ position: 'absolute', left: 0, top: y, opacity: vis(f, start, end) }}>{items}</div>;
};

// ---------- prompt card ----------
const QCard: React.FC<{ x: number; y: number; w: number; start: number; marks?: number[]; size?: number }> = ({ x, y, w, start, marks = [], size = 44 }) => {
  const f = useCurrentFrame();
  const M = (i: number, children: React.ReactNode) => (marks[i] !== undefined ? <Mark on={marks[i]}>{children}</Mark> : <>{children}</>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '24px 36px', fontSize: size, fontWeight: 600, lineHeight: 1.38, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 12), transform: `translateX(${(1 - ease(f, start, 16)) * 60}px)` }}>
      {M(0, <>Six guests sit around a round table, in seats 1 to 6.</>)} {M(1, <>Guest k&rsquo;s place card is at seat k</>)} {M(2, <>(seat 6 is next to seat 1)</>)}. {M(3, <>No guest may sit in their own seat or in the next seat clockwise.</>)} In how many ways can they sit?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; start: number; pulse?: number[] }> = ({ x, y, start, pulse = [] }) => {
  const f = useCurrentFrame();
  const vals = ['76', '78', '80', '96', '265'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, opacity: ease(f, start, 12) }}>
      {vals.map((v, i) => {
        const pl = pulse[i] !== undefined ? Math.max(0, 1 - Math.abs(f - pulse[i] - 6) / 14) : 0;
        return (
          <div key={v} style={{ transform: `scale(${1 + 0.16 * pl})`, background: '#fff', border: `4px solid ${pl > 0.2 ? GRN : 'transparent'}`, borderRadius: 18, padding: '8px 16px', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 34, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};
const BigBadge: React.FC<{ x: number; y: number; value: string; start: number; r?: number; fs?: number }> = ({ x, y, value, start, r = 120, fs }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs ?? r, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const SPK = (o: LS): (() => LS) => () => o;
const GREEN_LS: LS = { c: GRN, w: 16, op: 1 };
const LIGHT_LS: LS = { c: '#7fe0b8', w: 16, op: 1 };
const GREY_LS: LS = { c: GREY, w: 8, op: 0.7 };

// ================= scenes =================
const PX = 1040; // right panel left edge
const ALL_BOX = (start: number) => (
  <Box x={1300} y={130} w={580} start={start} color={VIO}>all seatings: 720</Box>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 0, 0.6);
  const pulse = 1 + 0.04 * Math.sin(Math.max(0, f - L2) / 5) * ease(f, L2, 8) * (1 - ease(f, L2 + 110, 12));
  const t11 = 24 + 11 * 10 + 12;
  const cx = 1400, cy = 480, R = 250;
  return (
    <>
      <Svg>
        <TableFig cx={470} cy={480} s={1} cardsAt={0} bans={[1, 2, 3, 4, 5, 6].map((g) => ({ g, start: 4 + g * 3, op: 0.4 }))} />
        <g transform={`translate(${cx} ${cy}) scale(${pulse}) translate(${-cx} ${-cy})`}>
          <Loop cx={cx} cy={cy} R={R} mini nodeAt={(i) => 14 + i * 10} linkAt={(j) => 22 + j * 10} />
          <circle cx={cx} cy={cy} r={R + 30} fill="none" stroke={GRN} strokeWidth={10} opacity={0.6 * ease(f, t11, 6) * (1 - ease(f, t11 + 8, 22))} />
        </g>
      </Svg>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const pulse = [tf(scene, 4, 'seventy-six'), tf(scene, 4, 'seventy-eight'), tf(scene, 4, 'eighty'), tf(scene, 4, 'ninety-six'), tf(scene, 4, 'two hundred sixty-five')];
  return (
    <>
      <Svg>
        <TableFig cx={400} cy={540} s={0.85} cardsAt={L2 + 4} clock={L3 + 40} hl={{ g: 1, start: L3 + 4, end: L3 + 60 }} />
      </Svg>
      <QCard x={730} y={130} w={1150} size={42} start={2} marks={[L2 + 10, L3 + 8, tf(scene, 2, 'Seat six'), L4 + 8]} />
      <ChoiceRow x={730} y={730} start={L5} pulse={pulse} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const a1 = tf(scene, 0, 'guest one'), a1b = tf(scene, 0, 'seat two');
  const a2 = tf(scene, 0, 'Guest two');
  const bans = [
    { g: 1, start: a1 },
    { g: 2, start: a2 },
    { g: 6, start: tf(scene, 1, 'Guest six'), glow: false },
    { g: 3, start: L3 + 4 },
    { g: 4, start: L3 + 12 },
    { g: 5, start: L3 + 20 },
  ];
  const wrapStart = tf(scene, 1, 'seat one');
  return (
    <>
      <Svg>
        <TableFig cx={560} cy={480} s={0.95} cardsAt={0} clock={4} bans={bans} arrows={[{ from: 6, to: 1, start: wrapStart, end: L3, color: RED, w: 10, glow: true }]} hl={{ g: 1, start: a1 - 6, end: a1 + 40 }} />
      </Svg>
      <Chip x={PX} y={210} start={a1} color={RED} soft size={46}>own seat</Chip>
      <Chip x={PX} y={300} start={a1b} color={RED} soft size={46}>next seat clockwise</Chip>
      <Chip x={PX} y={390} start={wrapStart} color={RED} soft size={46}>seat 6 is next to seat 1</Chip>
      <Box x={PX} y={540} w={800} start={L3 + 20} color={RED}>
        2 banned seats × 6 guests
        <div style={{ color: RED, fontWeight: 900 }}>= 12 banned pairs</div>
      </Box>
      {void L2}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1200} start={0} size={44} />
    <ChoiceRow x={60} y={700} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

const EX_TOK = (start: number, end?: number): Tok[] => [
  { guest: 1, seat: 1, start, end, bad: true },
  { guest: 3, seat: 4, start: start + 14, end, bad: true },
];

const SolAll: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Svg>
        <TableFig cx={520} cy={480} s={0.9} cardsAt={0} tokens={EX_TOK(L3 + 6)} />
      </Svg>
      <Chip x={PX} y={280} start={4} color={GRN} size={44}>Count all, remove the bad</Chip>
      <TexAt x={PX} y={400} start={L2 + 4} tex={T`6 \times 5 \times 4 \times 3 \times 2 \times 1 = 720`} size={56} />
      {ALL_BOX(tf(scene, 1, 'Seven hundred'))}
      <Chip x={PX} y={560} start={L3 + 40} color={RED} soft size={46}>bad: uses 2 banned pairs</Chip>
    </>
  );
};

const SolForce: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const signs = ['−', '+', '−', '+', '−', '+'];
  return (
    <>
      <Svg>
        <TableFig cx={520} cy={480} s={0.9} cardsAt={0} lock={{ seat: 1, start: L(1, 0.1), end: L(3) }} tokens={[{ guest: 1, seat: 1, start: L(1, 0.1), end: L(3) }, ...EX_TOK(L(3, 0.05))]} />
      </Svg>
      {ALL_BOX(0)}
      <Box x={PX} y={280} w={830} start={4} end={L(1) + 4} color={VIO}>force some banned pairs, others sit anywhere</Box>
      <TexAt x={PX} y={290} start={L(1, 0.4)} tex={T`5! = 5 \times 4 \times 3 \times 2 \times 1 = 120`} size={52} end={L(5)} />
      <TexAt x={PX} y={410} start={L(2, 0.35)} tex={T`720 - 12 \times 120`} size={62} />
      <TexAt x={PX} y={520} start={L(3, 0.3)} tex={T`+ \,(\text{sets of 2}) \times 4!`} size={56} color={OK} />
      <Chip x={PX} y={620} start={L(3, 0.55)} color={RED} soft size={46}>&minus;1</Chip>
      <Chip x={PX + 150} y={620} start={L(3, 0.65)} color={RED} soft size={46}>&minus;1</Chip>
      <Chip x={PX + 320} y={620} start={L(3, 0.85)} color={OK} size={46}>+1</Chip>
      <Label x={PX + 470} y={626} start={L(3, 0.85)} size={40} color={C.muted} center={false}>this seating</Label>
      <Label x={PX} y={715} start={L(4, 0.1)} size={40} color={C.muted} center={false}>pairs forced:</Label>
      {signs.map((sg, i) => (
        <Label key={i} x={PX + 330 + i * 88} y={705} start={L(4, 0.12 + i * 0.1)} size={48} color={C.ink}>{i + 1}</Label>
      ))}
      {signs.map((sg, i) => (
        <Label key={i} x={PX + 330 + i * 88} y={770} start={L(4, 0.2 + i * 0.1)} size={64} color={i % 2 ? OK : RED} weight={900}>{sg}</Label>
      ))}
      <Chip x={PX} y={245} start={L(5, 0.1)} color={VIO} size={50}>inclusion-exclusion</Chip>
      <Label x={PX} y={335} start={L(5, 0.4)} size={48} color={C.ink} center={false}>every bad seating removed once</Label>
    </>
  );
};

const LCX = 550, LCY = 482, LR = 310; // figure B (12 nodes)

const LoopScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const ex1 = L(0, 0.12), ex1b = L(0, 0.2), ex2 = L(0, 0.55), ex2b = L(0, 0.62);
  const build = L(1, 0.3), links = L(2, 0.05), touch = L(3, 0.1), apart = L(3, 0.55);
  const tabFade = 1 - ease(f, L(1) - 10, 10);
  const pairA = (j: number) => j === 0 || j === 1;
  const pairB = (j: number) => j === 0 || j === 3;
  const style = (j: number, ff: number): LS => {
    if (ff >= touch && ff < apart - 8 && pairA(j)) return { c: RED, w: 20, op: 1, halo: RED, haloOp: 0.35 };
    if (ff >= apart && pairB(j)) return { c: GRN, w: 20, op: 1, halo: GRN, haloOp: 0.3 };
    return BASE;
  };
  return (
    <>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity: tabFade }}>
        <TableFig cx={520} cy={480} s={0.9} cardsAt={0}
          arrows={[
            { from: 1, to: 1, start: ex1, end: L(0, 0.5), color: RED, w: 9 },
            { from: 1, to: 2, start: ex1b, end: L(0, 0.5), color: RED, w: 9 },
            { from: 1, to: 2, start: ex2, end: L(1) - 4, color: RED, w: 9 },
            { from: 2, to: 2, start: ex2b, end: L(1) - 4, color: RED, w: 9 },
          ]} />
      </svg>
      <Chip x={PX} y={200} start={ex1} end={L(1)} color={C.muted} soft size={44}>same guest</Chip>
      <Label x={PX} y={290} start={ex1} end={L(1)} size={50} color={C.ink} center={false}>G1–S1 and G1–S2</Label>
      <Chip x={PX} y={420} start={ex2} end={L(1)} color={C.muted} soft size={44}>same seat</Chip>
      <Label x={PX} y={510} start={ex2} end={L(1)} size={50} color={C.ink} center={false}>G1–S2 and G2–S2</Label>
      <Chip x={PX + 560} y={290} start={ex1b + 14} end={L(1)} color={RED} size={50}>clash</Chip>
      <Chip x={PX + 560} y={510} start={ex2b + 14} end={L(1)} color={RED} size={50}>clash</Chip>
      <Svg>
        <Loop cx={LCX} cy={LCY} R={LR} nodeAt={(i) => build + i * 12} linkAt={(j) => links + 6 + j * 13} style={style} nodeHalo={(i, ff) => (i === 1 && ff >= touch && ff < apart - 8 ? 1 : 0)} />
      </Svg>
      <Label x={LCX - 70} y={LCY - 245} start={links + 6 + 11 * 13} size={48} color={RED} weight={900}>wrap</Label>
      <Box x={PX} y={250} w={830} start={links + 6} end={L(3)} color={RED}>each link = one banned pair</Box>
      <Box x={PX} y={420} w={830} start={L(2, 0.7)} end={L(3)} color={VIO}>guest 6 links back to seat 1</Box>
      <Label x={PX} y={290} start={touch} end={apart} size={50} color={RED} weight={900} center={false}>these two touch: clash</Label>
      <Check x={PX} y={540} start={apart + 4}>these two don&rsquo;t touch: fine</Check>
    </>
  );
};

const TALLY6 = (vals: Record<number, number>) =>
  [1, 2, 3, 4, 5, 6].map((k) => ({ label: `${k} link${k > 1 ? 's' : ''}:`, val: ['', '12', '54', '112', '105', '36', '2'][k], at: vals[k] ?? INF }));

const PicksSmall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pick = tf(scene, 1, 'pick one'), grey = tf(scene, 1, 'two neighbors'), glow = tf(scene, 1, 'nine ways');
  const evens = tf(scene, 3, 'first link'), odds = tf(scene, 3, 'second');
  const sweep = (j: number) => 4 + j * 5;
  const cnt = Math.min(12, Math.max(0, Math.floor((f - 4) / 5) + 1));
  const style = (j: number, ff: number): LS => {
    if (ff < L(1)) {
      return ff >= sweep(j) && ff < sweep(j) + 10 ? GREEN_LS : BASE;
    }
    if (ff < L(2)) {
      if (j === 0 && ff >= pick) return GREEN_LS;
      if ((j === 11 || j === 1) && ff >= grey) return GREY_LS;
      if (ff >= glow && j !== 0 && j !== 1 && j !== 11) return { c: RED, w: 12, op: 1, halo: AMB, haloOp: 0.4 };
      return BASE;
    }
    if (ff < L(3)) return j === 0 && ff < L(3) ? { c: GRN, w: 16, op: 0.5 } : BASE;
    if (ff >= odds) return j % 2 === 1 ? GREEN_LS : GREY_LS;
    if (ff >= evens) return j % 2 === 0 ? GREEN_LS : BASE;
    return BASE;
  };
  const tally = TALLY6({ 1: L(0, 0.9), 2: tf(scene, 2, 'fifty-four'), 6: tf(scene, 3, 'just two') });
  return (
    <>
      <Svg>
        <Loop cx={LCX} cy={LCY} R={LR} style={style} />
        {[11, 1].map((j) => {
          const [x, y] = linkMid(12, LCX, LCY, LR, j);
          return <Cross key={j} x={x} y={y} size={34} start={grey} end={L(2)} />;
        })}
      </Svg>
      <Tally x={PX} y={140} start={2} rows={tally} />
      <Label x={PX + 600} y={150} start={sweep(0)} end={L(1)} size={120} color={GRN} weight={900} center={false}>{cnt}</Label>
      <Chip x={PX} y={600} start={glow} end={L(2)} color={AMB} size={50}>9 ways for the second</Chip>
      <TexAt x={PX} y={550} start={L(2, 0.3)} end={L(3)} tex={T`\dfrac{12 \times 9}{2} = 54`} size={66} />
      <Chip x={PX} y={760} start={L(2, 0.1)} end={L(3)} color={C.muted} soft size={44}>each pair counted twice</Chip>
      <Chip x={PX} y={640} start={evens + 10} end={odds} color={GRN} soft size={44}>all in own seat</Chip>
      <Chip x={PX} y={640} start={odds + 10} color={GRN} soft size={44}>all one seat clockwise</Chip>
    </>
  );
};

// example picks drawn as dominoes on the loop (links glued to the next link clockwise)
const exLS = (picks: number[], tPick: number, tGlue: number, tSingle: number, extra?: (j: number, f: number) => LS | null) => (j: number, f: number): LS => {
  const e = extra ? extra(j, f) : null;
  if (e) return e;
  if (picks.includes(j) && f >= tPick) return GREEN_LS;
  if (picks.includes((j + 11) % 12) && f >= tGlue) return LIGHT_LS;
  if (f >= tSingle) return GREY_LS;
  return BASE;
};

const PicksDomino: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const A = [0, 3, 7], B = [0, 3, 6, 9], Cc = [0, 2, 4, 6, 8];
  const L7 = L(6), L8 = L(7);
  const gl = tf(scene, 1, 'next link'), sg = tf(scene, 1, 'That gap');
  const set = f < L7 ? A : f < L8 ? B : Cc;
  const t0 = f < L7 ? tf(scene, 1, 'Glue') : f < L8 ? L7 + 4 : L8 + 4;
  const tg = f < L7 ? gl : f < L8 ? L7 + 22 : L8 + 22;
  const ts = f < L7 ? sg : f < L8 ? L7 + 40 : L8 + 40;
  const lock = L(3, 0.25);
  const style = exLS(set, t0, tg, ts, (j, ff) => (ff >= lock && ff < L(4) && (j === 0 || j === 1) ? { c: j === 0 ? GRN : '#7fe0b8', w: 22, op: 1, halo: GRN, haloOp: 0.35 } : null));
  const caps: Cap[] = [
    ...A.map((j) => ({ j, start: gl, end: L7 })),
    ...B.map((j) => ({ j, start: L7 + 22, end: L8 })),
    ...Cc.map((j) => ({ j, start: L8 + 22 })),
  ];
  const tally = TALLY6({ 1: 0, 2: 0, 6: 0, 3: tf(scene, 5, 'one hundred twelve'), 4: tf(scene, 6, 'one hundred five'), 5: tf(scene, 7, 'thirty-six') });
  const ZY = 580; // text line
  const RY = 500; // pieces row
  return (
    <>
      <Svg>
        <Loop cx={LCX} cy={LCY} R={LR} style={style} caps={caps} />
      </Svg>
      <Tally x={PX} y={130} start={0} rows={tally} rowH={54} size={44} w={470} />
      <Chip x={PX} y={ZY} start={L(0, 0.5)} end={L(1)} color={VIO} size={46}>the domino trick</Chip>
      <Label x={PX} y={ZY} start={L(1, 0.35)} end={L(2)} size={44} color={C.ink} center={false}>pick + next link = a domino</Label>
      <Label x={PX} y={ZY} start={L(2, 0.35)} end={L(3)} size={44} color={C.ink} center={false}>3 dominoes + 6 singles</Label>
      <TexAt x={PX} y={ZY + 80} start={L(2, 0.5)} end={L(3)} tex={T`3 \times 2 + 6 = 12 \text{ links}`} size={58} />
      <Pieces x={PX} y={RY} start={L(3, 0.3)} end={L7} pieces="SDSSDSSS" />
      <Chip x={PX} y={ZY} start={L(3, 0.2)} end={L(4)} color={GRN} soft size={44}>lock one domino: 12 places</Chip>
      <Label x={PX} y={ZY} start={L(4, 0.1)} end={L7} size={44} color={C.ink} center={false}>8 pieces: choose which 2 are dominoes</Label>
      <TexAt x={PX} y={ZY + 80} start={L(4, 0.5)} end={L7} tex={T`\dbinom{8}{2} = 28`} size={58} />
      <TexAt x={PX + 370} y={ZY + 70} start={L(5, 0.15)} end={L7} tex={T`\dfrac{12 \times 28}{3} = 112`} size={56} />
      <Pieces x={PX} y={RY} start={L7 + 4} end={L8} pieces="SDSDSDS" />
      <Label x={PX} y={ZY} start={L7 + 6} end={L8} size={44} color={C.ink} center={false}>4 dominoes + 4 singles: 7 pieces left</Label>
      <TexAt x={PX} y={ZY + 80} start={L7 + 40} end={L8} tex={T`\dbinom{7}{3} = 35`} size={58} />
      <TexAt x={PX + 370} y={ZY + 70} start={tf(scene, 6, 'twelve times thirty-five')} end={L8} tex={T`\dfrac{12 \times 35}{4} = 105`} size={56} />
      <Pieces x={PX} y={RY} start={L8 + 4} pieces="DDDDSS" />
      <Label x={PX} y={ZY} start={L8 + 6} size={44} color={C.ink} center={false}>5 dominoes + 2 singles: 6 pieces left</Label>
      <TexAt x={PX} y={ZY + 80} start={L8 + 40} tex={T`\dbinom{6}{4} = 15`} size={58} />
      <TexAt x={PX + 370} y={ZY + 70} start={tf(scene, 7, 'twelve times fifteen')} tex={T`\dfrac{12 \times 15}{5} = 36`} size={56} />
    </>
  );
};

const SolSum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rows = [
    ['0', '1', '720', '+'],
    ['1', '12', '120', '−'],
    ['2', '54', '24', '+'],
    ['3', '112', '6', '−'],
    ['4', '105', '2', '+'],
    ['5', '36', '1', '−'],
    ['6', '2', '1', '+'],
  ];
  const ts = [
    tf(scene, 1, 'Seven hundred'), tf(scene, 1, 'minus twelve'), tf(scene, 1, 'plus fifty-four'),
    tf(scene, 2, 'minus one hundred twelve'), tf(scene, 2, 'plus one hundred five'), tf(scene, 2, 'minus thirty-six'), tf(scene, 2, 'plus two'),
  ];
  const widths = [150, 190, 250, 160];
  const cell = (w: number): React.CSSProperties => ({ width: w, textAlign: 'center' });
  const terms = [T`720`, T`- 12 \times 120`, T`+ 54 \times 24`, T`- 112 \times 6`, T`+ 105 \times 2`, T`- 36`, T`+ 2`];
  const tok = (i: number) => (
    <div key={i} style={{ opacity: ease(f, ts[i], 8), transform: `translateY(${(1 - ease(f, ts[i], 10)) * 12}px)` }}>
      <Tex tex={terms[i]} size={54} color={i % 2 === 1 && i > 0 ? RED : C.ink} />
    </div>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 130, width: 760, opacity: ease(f, 2, 10) }}>
        <div style={{ display: 'flex', height: 66, alignItems: 'center', fontSize: 40, fontWeight: 900, color: C.muted }}>
          <div style={cell(widths[0])}>links k</div>
          <div style={cell(widths[1])}>picks</div>
          <div style={cell(widths[2])}><Tex tex={T`(6 - k)!`} size={44} color={C.muted} /></div>
          <div style={cell(widths[3])}>sign</div>
        </div>
        {rows.map((r, i) => {
          const a = ts[i] - 6;
          const b = i < 6 ? ts[i + 1] - 6 : L(3);
          const on = ease(f, a, 8) * (1 - ease(f, b, 8));
          const appear = ease(f, 6 + i * 14, 10);
          return (
            <div key={i} style={{ display: 'flex', height: 66, alignItems: 'center', fontSize: 46, fontWeight: 800, background: `rgba(12, 194, 129, ${0.2 * on})`, borderRadius: 14, opacity: appear, color: C.ink }}>
              <div style={cell(widths[0])}>{r[0]}</div>
              <div style={cell(widths[1])}>{r[1]}</div>
              <div style={cell(widths[2])}>{r[2]}</div>
              <div style={{ ...cell(widths[3]), color: r[3] === '+' ? OK : RED, fontWeight: 900 }}>{r[3]}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', left: 900, top: 150, display: 'flex', gap: 26, whiteSpace: 'nowrap' }}>{[0, 1, 2].map(tok)}</div>
      <div style={{ position: 'absolute', left: 900, top: 280, display: 'flex', gap: 26, whiteSpace: 'nowrap' }}>{[3, 4, 5, 6].map(tok)}</div>
      <TexAt x={900} y={420} start={tf(scene, 3, 'and we get')} tex={T`= 80`} size={96} color={OK} />
      <BigBadge x={1560} y={690} value="C) 80" start={lineEnd(scene, 3) + 8} r={150} fs={92} />
      <Chime start={lineEnd(scene, 3) + 8} />
    </>
  );
};

const TCARD = (key: string, x: number, y: number, w: number, h: number, start: number, head: string) => (
  <Box key={key} x={x} y={y} w={w} h={h} start={start} color={RED}>
    <div style={{ display: 'inline-block', background: RED, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 44, fontWeight: 900 }}>{head}</div>
  </Box>
);

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const own = tf(scene, 1, 'all in their own'), nxt = tf(scene, 1, 'or all one');
  const mini = (cx: number, cy: number, st: number, parity: number) => (
    <Loop cx={cx} cy={cy} R={86} mini nodeAt={() => st} linkAt={() => st} style={(j, f) => (f >= (parity ? nxt + 6 : own + 6) && j % 2 === parity ? { c: GRN, w: 22, op: 1 } : { c: GREY, w: 14, op: 0.7 })} />
  );
  return (
    <>
      {TCARD('b', 70, 130, 1780, 360, L(0), 'B  78')}
      <TexAt x={110} y={225} start={L(0, 0.35)} tex={T`720 - 1440 + 1296 - 672 + 210 - 36`} size={50} />
      <TexAt x={110} y={330} start={L(0, 0.6)} tex={T`= 78 \quad (\text{no } +2)`} size={62} color={RED} />
      <Svg>
        {mini(1250, 295, own, 0)}
        {mini(1650, 295, nxt, 1)}
      </Svg>
      <Label x={1250} y={392} start={own} size={40} color={C.muted} w={360}>everyone in own seat</Label>
      <Label x={1650} y={392} start={nxt} size={40} color={C.muted} w={360}>everyone one seat clockwise</Label>

      {TCARD('a', 70, 515, 570, 325, L(2), 'A  76')}
      <TexAt x={110} y={640} start={L(2, 0.4)} tex={T`78 - 2 = 76`} size={72} />
      <Label x={110} y={760} start={L(2, 0.6)} size={44} color={C.muted} center={false}>subtracted the 2</Label>

      {TCARD('d', 670, 515, 570, 325, L(3), 'D  96')}
      <Svg>
        <Loop cx={790} cy={705} R={88} mini nodeAt={() => L(3, 0.1)} linkAt={() => L(3, 0.1)} style={(j) => (j === 11 ? { c: GREY, w: 10, op: 0.8, dash: '8 8' } : { c: RED, w: 14, op: 0.9 })} />
        {(() => { const [x, y] = linkMid(12, 790, 705, 88, 11); return <Cross x={x} y={y} size={34} start={L(3, 0.35)} />; })()}
      </Svg>
      <TexAt x={960} y={640} start={L(3, 0.6)} tex={T`= 96`} size={76} color={RED} />
      <Label x={940} y={750} start={L(3, 0.4)} size={40} color={C.muted} center={false} w={280}>no wrap link</Label>

      {TCARD('e', 1270, 515, 570, 325, L(4), 'E  265')}
      <Svg>
        <Loop cx={1390} cy={705} R={88} mini nodeAt={() => L(4, 0.1)} linkAt={() => L(4, 0.1)} style={(j) => (j % 2 === 0 ? { c: RED, w: 20, op: 1 } : { c: GREY, w: 8, op: 0.35 })} />
      </Svg>
      <TexAt x={1560} y={640} start={L(4, 0.6)} tex={T`= 265`} size={76} color={RED} />
      <Label x={1540} y={750} start={L(4, 0.4)} size={40} color={C.muted} center={false} w={290}>own seats only</Label>
    </>
  );
};

const VCARD: React.FC<{ x: number; y: number; w: number; start: number; mark?: number; size?: number }> = ({ x, y, w, start, mark, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '24px 36px', fontSize: size, fontWeight: 600, lineHeight: 1.38, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 12), transform: `translateX(${(1 - ease(f, start, 16)) * 60}px)` }}>
      <b>5 guests</b>, round table. Not your own seat, not the next seat clockwise.{' '}
      {mark !== undefined ? <Mark on={mark}>How many ways?</Mark> : 'How many ways?'}
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Svg>
        <TableFig cx={520} cy={480} s={0.95} n={5} cardsAt={0} bans={[1, 2, 3, 4, 5].map((g) => ({ g, start: 20 + g * 12, op: 0.8 }))} />
      </Svg>
      <VCARD x={PX} y={250} w={830} start={4} mark={L2 + 4} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <TableFig cx={390} cy={500} s={0.82} n={5} cardsAt={0} bans={[1, 2, 3, 4, 5].map((g) => ({ g, start: 0, op: 0.8 }))} />
    </Svg>
    <VCARD x={730} y={200} w={600} start={0} size={44} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

const VLCX = 550, VLCY = 482, VLR = 310;
const VariantSol: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const one = tf(scene, 1, 'One link'), two = tf(scene, 1, 'Two links');
  const sum = [60, 0, 0];
  void sum;
  const A2 = [0], A3 = [0, 3, 6], A4 = [0, 2, 4, 6];
  const style = (j: number, f: number): LS => {
    if (f < L(1)) return BASE;
    if (f < L(2)) {
      // one link, then two links: pick link 0, grey its neighbours, 7 left
      if (f >= two + 10) {
        if (j === 0) return GREEN_LS;
        if (j === 9 || j === 1) return GREY_LS;
        return f >= two + 50 ? { c: RED, w: 12, op: 1, halo: AMB, haloOp: 0.4 } : BASE;
      }
      return f >= one && f < one + 40 && j === Math.floor((f - one) / 4) % 10 ? GREEN_LS : BASE;
    }
    if (f < L(3)) return exLS(A3, L(2, 0.05), L(2, 0.25), L(2, 0.45))(j, f);
    if (f < L(4, 0.55)) return exLS(A4, L(3, 0.05), L(3, 0.25), L(3, 0.45))(j, f);
    if (f < L(4, 0.9)) return exLS(A4, L(3, 0.05), L(3, 0.25), L(3, 0.45))(j, f);
    return j % 2 === 0 ? GREEN_LS : GREY_LS;
  };
  const caps: Cap[] = [
    ...A3.map((j) => ({ j, start: L(2, 0.25), end: L(3) })),
    ...A4.map((j) => ({ j, start: L(3, 0.25), end: L(4, 0.9) })),
  ];
  void A2;
  const vrows = [
    { label: '1 link:', val: '10', at: tf(scene, 1, 'ten ways') },
    { label: '2 links:', val: '35', at: tf(scene, 1, 'thirty-five') },
    { label: '3 links:', val: '50', at: tf(scene, 2, 'is fifty') },
    { label: '4 links:', val: '25', at: tf(scene, 3, 'twenty-five') },
    { label: '5 links:', val: '2', at: tf(scene, 3, 'Five links') },
  ];
  const ZY = 570;
  return (
    <>
      <Svg>
        <Loop cx={VLCX} cy={VLCY} R={VLR} N={10} nodeAt={(i) => 6 + i * 6} linkAt={(j) => 14 + j * 6} style={style} caps={caps} />
      </Svg>
      <TexAt x={PX} y={130} start={4} tex={T`5! = 120`} size={60} />
      <Chip x={PX + 340} y={140} start={L(0, 0.55)} color={C.muted} soft size={44}>10 links</Chip>
      <Tally x={PX} y={225} start={L(1)} rows={vrows} rowH={56} size={46} w={470} />
      <Chip x={PX + 520} y={240} start={two + 50} end={L(2)} color={AMB} size={46}>7 ways</Chip>
      <TexAt x={PX} y={ZY + 20} start={L(1, 0.6)} end={L(2)} tex={T`\dfrac{10 \times 7}{2} = 35`} size={58} />
      <Label x={PX} y={ZY} start={L(2, 0.3)} end={L(3)} size={44} color={C.ink} center={false}>2 dominoes + 4 singles: 6 pieces left</Label>
      <TexAt x={PX} y={ZY + 80} start={L(2, 0.4)} end={L(3)} tex={T`\dbinom{6}{2} = 15`} size={56} />
      <TexAt x={PX + 370} y={ZY + 70} start={L(2, 0.5)} end={L(3)} tex={T`\dfrac{10 \times 15}{3} = 50`} size={56} />
      <Label x={PX} y={ZY} start={L(3, 0.2)} end={L(4)} size={44} color={C.ink} center={false}>3 dominoes + 2 singles: 5 pieces left</Label>
      <TexAt x={PX} y={ZY + 80} start={L(3, 0.3)} end={L(4)} tex={T`\dbinom{5}{3} = 10`} size={56} />
      <TexAt x={PX + 370} y={ZY + 70} start={L(3, 0.4)} end={L(4)} tex={T`\dfrac{10 \times 10}{4} = 25`} size={56} />
      <TexAt x={PX} y={ZY + 20} start={L(4, 0.05)} tex={T`120 - 10 \times 24 + 35 \times 6`} size={56} />
      <TexAt x={PX} y={ZY + 130} start={L(5, 0.05)} tex={T`- 50 \times 2 + 25 - 2`} size={56} />
      <TexAt x={PX + 520} y={ZY + 130} start={tf(scene, 5, "That's")} tex={T`= 13`} size={56} color={OK} />
      <BigBadge x={1720} y={340} value="13" start={lineEnd(scene, 5) + 8} r={110} />
      <Chime start={lineEnd(scene, 5) + 8} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const picks = [0, 3, 7];
  return (
    <>
      <Svg>
        <Loop cx={LCX} cy={LCY} R={LR} nodeAt={() => 0} linkAt={() => 0} style={(j, f) => (f >= L(1, 0.2) && picks.includes(j) ? GREEN_LS : BASE)} />
      </Svg>
      <Box x={PX} y={200} w={830} start={4} color={VIO}>
        count all
        <div>force banned pairs</div>
        <div style={{ color: OK }}>switch the signs</div>
      </Box>
      <Chip x={PX} y={560} start={L(1, 0.3)} color={GRN} size={56}>no two touching</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol-all': SolAll,
  'sol-force': SolForce,
  loop: LoopScene,
  'picks-small': PicksSmall,
  'picks-domino': PicksDomino,
  'sol-sum': SolSum,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the round table, big; guest 1's card with red X on seats 1 and 2 and an arrow;
// the 12-link loop faint behind. No answer, no choices.
export const Thumb: React.FC = () => {
  const cx = 330, cy = 320;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span key="n" style={{ color: RED }}>265?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 640 }}>
        <svg width={660} height={640} viewBox="0 0 660 640" style={{ position: 'absolute', left: 0, top: 0 }}>
          <Sequence from={-300} layout="none">
            <g opacity={0.2}>
              <Loop cx={cx} cy={cy} R={262} mini />
            </g>
            <TableFig cx={cx} cy={cy} s={0.9} arrows={[{ from: 1, to: 2, start: 0, color: RED, w: 11 }]} xs={[{ seat: 1, start: 0 }, { seat: 2, start: 0 }]} />
          </Sequence>
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
