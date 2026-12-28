import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti, Mark } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { NUNITO } from '../../lib/fonts';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-start-at-1-meet-2-and-3';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MUT = '#8d9ab3';
const FAINT = '#c8cddb';
const GF = 'rgba(12, 194, 129, 0.16)';
const AF = 'rgba(245, 159, 10, 0.2)';
const RF = 'rgba(239, 67, 67, 0.12)';
const VF = 'rgba(123, 97, 255, 0.14)';
const RB = 42; // bead radius

const rad = (d: number) => (d * Math.PI) / 180;
const pol = (cx: number, cy: number, r: number, deg: number): [number, number] => [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))];

// ---------- generic building blocks ----------
const Layer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

type Part = [string, number, string?];
const Say: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number }> = ({ x, y, parts, size = 64, center = true, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 18, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, c], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size, fontWeight: 900, lineHeight: 1.15, color: c ?? C.ink }}>{t}</span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.08, p)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start: number; end?: number; center?: boolean }> = ({ x, y, tex, size = 64, color = C.ink, start, end = INF, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - p) * 18}px)`, opacity: p * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Two renderings of one row stacked exactly (so layout is identical); the second fades in at `swap`. */
const TexSwap: React.FC<{ x: number; y: number; a: string; b: string; size?: number; start: number; swap: number }> = ({ x, y, a, b, size = 60, start, swap }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 12);
  const s = ease(f, swap, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'grid', whiteSpace: 'nowrap', opacity: p, transform: `translateY(${(1 - p) * 18}px)` }}>
      <div style={{ gridArea: '1 / 1', opacity: 1 - s }}><Tex tex={a} size={size} /></div>
      <div style={{ gridArea: '1 / 1', opacity: s }}><Tex tex={b} size={size} /></div>
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; rot?: number }> = ({ x, y, w, start, end = INF, rot = -3 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: `rotate(${rot}deg)`, transformOrigin: '0 50%' }} />;
};

const Badge: React.FC<{ x: number; y: number; value: React.ReactNode; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 100, lineHeight: 1.05, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Tick: React.FC<{ x: number; y: number; start: number; r?: number }> = ({ x, y, start, r = 24 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${pop(f, start)})`}>
      <circle r={r} fill={OK} stroke="#fff" strokeWidth={4} />
      <path d={`M ${-r * 0.5} 0 L ${-r * 0.1} ${r * 0.4} L ${r * 0.55} ${-r * 0.4}`} stroke="#fff" strokeWidth={r * 0.28} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

const Cell: React.FC<{ x: number; y: number; w?: number; h?: number; t: React.ReactNode; start: number; end?: number; bg?: string; bc?: string; color?: string; size?: number; o?: number }> = ({
  x, y, w = 92, h = 64, t, start, end = INF, bg = '#fff', bc = '#cfd4e2', color = C.ink, size = 48, o = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', background: bg, border: `5px solid ${bc}`, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 8) * o, transform: `scale(${Math.min(1.05, 0.85 + 0.2 * pop(f, start))})` }}>{t}</div>
  );
};

const T = String.raw;
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws when the phrase is not there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped), optionally after a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    cur = -1;
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
    }
    if (cur < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

/** One equation said piece by piece on one baseline: each part [KaTeX, frame, optional KaTeX swapped in at a later frame, swap frame]. */
type TP = [string, number, string?, number?];
const TexRow: React.FC<{ x: number; y: number; parts: TP[]; size?: number; color?: string; center?: boolean; box?: number }> = ({ x, y, parts, size = 56, color = C.ink, center = false, box }) => {
  const f = useCurrentFrame();
  if (f < Math.min(...parts.map((p) => p[1])) - 1) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, boxSizing: 'border-box', padding: '4px 20px', border: `5px solid ${box !== undefined ? `rgba(33, 196, 93, ${ease(f, box, 10)})` : 'transparent'}`, borderRadius: 22 }}>
      {parts.map(([a, s, b, sw], i) => (
        <div key={i} style={{ display: 'grid', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <div style={{ gridArea: '1 / 1', opacity: b !== undefined && sw !== undefined ? 1 - ease(f, sw, 12) : 1 }}><Tex tex={a} size={size} color={color} /></div>
          {b !== undefined && sw !== undefined && <div style={{ gridArea: '1 / 1', opacity: ease(f, sw, 12) }}><Tex tex={b} size={size} color={color} /></div>}
        </div>
      ))}
    </div>
  );
};

const CHOICES = ['\\dfrac{1}{4}', '\\dfrac{1}{3}', '\\dfrac{1}{2}', '\\dfrac{2}{3}', '\\dfrac{3}{4}'];
const ChoiceRow: React.FC<{ cx: number; y: number; start: (i: number) => number; size?: number; mark?: [number, number] }> = ({ cx, y, start, size = 60, mark }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 20 }}>
      {CHOICES.map((t, i) => {
        const ok = mark !== undefined && mark[0] === i && f >= mark[1];
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), boxSizing: 'border-box', background: ok ? GF : '#fff', border: `5px solid ${ok ? OK : 'transparent'}`, borderRadius: 18, padding: '6px 20px', display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: ok ? OK : MUT, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={size} />
            {ok && <span style={{ color: OK, fontSize: 52, fontWeight: 900 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- beads, arrows, necklaces ----------
type BeadStyle = { fill: string; stroke: string; tc: string; glow?: string };
const bs = (id: number | string, hl = 0): BeadStyle => {
  const g = typeof id === 'number' && id >= 1 && id <= 3;
  const glow = hl > 0 ? `rgba(245, 159, 10, ${0.4 * hl})` : undefined;
  if (g) return { fill: GRN, stroke: hl > 0.5 ? AMB : GRN, tc: '#fff', glow };
  return { fill: hl > 0.5 ? AF : '#fff', stroke: hl > 0.5 ? AMB : '#aeb6c8', tc: C.ink, glow };
};

const Bead: React.FC<{ x: number; y: number; id: number | string; r?: number; fs?: number; hl?: number; o?: number; s?: number; dashed?: boolean; style?: BeadStyle }> = ({
  x, y, id, r = RB, fs, hl = 0, o = 1, s = 1, dashed = false, style,
}) => {
  if (o <= 0 || s <= 0) return null;
  const st = style ?? bs(id, hl);
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
      {st.glow && <circle r={r + 11} fill={st.glow} />}
      <circle r={r} fill={dashed ? 'none' : st.fill} stroke={dashed ? MUT : st.stroke} strokeWidth={5} strokeDasharray={dashed ? '10 9' : undefined} />
      {!dashed && (
        <text textAnchor="middle" dominantBaseline="central" y={2} fontFamily={NUNITO} fontWeight={900} fontSize={fs ?? Math.round(r * 1.2)} fill={st.tc}>{id}</text>
      )}
    </g>
  );
};

const headPts = (ex: number, ey: number, tx: number, ty: number, hl: number, hw: number) => {
  const nx = -ty, ny = tx;
  return `${ex},${ey} ${ex - tx * hl + (nx * hw) / 2},${ey - ty * hl + (ny * hw) / 2} ${ex - tx * hl - (nx * hw) / 2},${ey - ty * hl - (ny * hw) / 2}`;
};

/** Clockwise arrow along a circle from bead at angle a1 to bead at angle a2 (a2 > a1, degrees). */
const ArcArrow: React.FC<{ cx: number; cy: number; r: number; a1: number; a2: number; color?: string; o?: number; p?: number; w?: number; rb?: number }> = ({
  cx, cy, r, a1, a2, color = MUT, o = 1, p = 1, w = 7, rb = RB,
}) => {
  if (o <= 0 || p <= 0) return null;
  const gap = (((rb + 9) / r) * 180) / Math.PI;
  const s = a1 + gap, e = a2 - gap;
  if (e <= s) return null;
  const [sx, sy] = pol(cx, cy, r, s);
  const [ex, ey] = pol(cx, cy, r, e);
  const d = `M ${sx} ${sy} A ${r} ${r} 0 ${e - s > 180 ? 1 : 0} 1 ${ex} ${ey}`;
  return (
    <g opacity={o}>
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, p)} />
      {p >= 0.97 && <polygon points={headPts(ex, ey, -Math.sin(rad(e)), Math.cos(rad(e)), w * 4, w * 3)} fill={color} />}
    </g>
  );
};

const SelfLoop: React.FC<{ x: number; y: number; dir?: number; rb?: number; rl?: number; color?: string; o?: number; w?: number }> = ({ x, y, dir = -90, rb = RB, rl = 30, color = MUT, o = 1, w = 7 }) => {
  if (o <= 0) return null;
  const [cx, cy] = pol(x, y, rb + rl * 0.7, dir);
  const s = dir + 180 + 50, e = dir + 180 + 310;
  const [sx, sy] = pol(cx, cy, rl, s);
  const [ex, ey] = pol(cx, cy, rl, e);
  return (
    <g opacity={o}>
      <path d={`M ${sx} ${sy} A ${rl} ${rl} 0 1 1 ${ex} ${ey}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={headPts(ex, ey, -Math.sin(rad(e)), Math.cos(rad(e)), w * 3.6, w * 2.8)} fill={color} />
    </g>
  );
};


type Cyc = { cx: number; cy: number; r: number; ids: number[] };
const CA: Cyc = { cx: 400, cy: 560, r: 130, ids: [1, 4, 2] };
const CB: Cyc = { cx: 960, cy: 560, r: 130, ids: [3, 7, 8] };
const CC: Cyc = { cx: 1480, cy: 560, r: 100, ids: [5, 6] };
const angOf = (c: Cyc, i: number) => -90 + (i * 360) / c.ids.length;
const bpos = (c: Cyc, i: number) => pol(c.cx, c.cy, c.r, angOf(c, i));
const arcMid = (c: Cyc, i: number) => {
  const n = c.ids.length;
  const a2 = i + 1 < n ? angOf(c, i + 1) : angOf(c, 0) + 360;
  return pol(c.cx, c.cy, c.r, (angOf(c, i) + a2) / 2);
};

const Necklace: React.FC<{ c: Cyc; o?: number; arcP?: (i: number) => number; hl?: (id: number) => number; arcColor?: (i: number) => string; beadO?: (id: number) => number }> = ({ c, o = 1, arcP, hl, arcColor, beadO }) => {
  const n = c.ids.length;
  return (
    <g opacity={o}>
      {c.ids.map((_, i) => (
        <ArcArrow key={`a${i}`} cx={c.cx} cy={c.cy} r={c.r} a1={angOf(c, i)} a2={i + 1 < n ? angOf(c, i + 1) : angOf(c, 0) + 360} p={arcP ? arcP(i) : 1} color={arcColor ? arcColor(i) : MUT} />
      ))}
      {c.ids.map((id, i) => {
        const [x, y] = bpos(c, i);
        return <Bead key={id} x={x} y={y} id={id} hl={hl ? hl(id) : 0} o={beadO ? beadO(id) : 1} />;
      })}
    </g>
  );
};
const Halo: React.FC<{ x: number; y: number; r: number; o: number; color?: string }> = ({ x, y, r, o, color = 'rgba(245, 159, 10, 0.22)' }) =>
  o <= 0 ? null : <circle cx={x} cy={y} r={r} fill={color} opacity={o} />;

// ---------- mini panels (necklaces of 3 or 2 numbers) ----------
type PP = { w: number; h: number; pos: [number, number][] };
const TRI: PP = { w: 340, h: 270, pos: [[170, 92], [80, 212], [260, 212]] };
const DUO: PP = { w: 340, h: 270, pos: [[95, 140], [245, 140]] };

const PermPanel: React.FC<{ x: number; y: number; pp: PP; sigma: number[]; start: number; end?: number; tint?: string; bc?: string; arrow?: string }> = ({ x, y, pp, sigma, start, end = INF, tint = '#fff', bc = '#cfd4e2', arrow = MUT }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const r = 32;
  const cen: [number, number] = [pp.pos.reduce((a, p) => a + p[0], 0) / pp.pos.length, pp.pos.reduce((a, p) => a + p[1], 0) / pp.pos.length];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: pp.w, height: pp.h, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1.04, 0.9 + 0.14 * pop(f, start))})` }}>
      <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', background: tint, border: `6px solid ${bc}`, borderRadius: 24 }} />
      <svg width={pp.w} height={pp.h} viewBox={`0 0 ${pp.w} ${pp.h}`} style={{ position: 'absolute', left: 0, top: 0 }}>
        {sigma.map((to, i) => {
          const from = i + 1;
          const [px, py] = pp.pos[i];
          if (to === from) {
            const dir = (Math.atan2(py - cen[1], px - cen[0]) * 180) / Math.PI;
            return <SelfLoop key={`l${i}`} x={px} y={py} dir={dir} rb={r} rl={20} w={6} color={arrow} />;
          }
          const [qx, qy] = pp.pos[to - 1];
          const dx = qx - px, dy = qy - py;
          const len = Math.hypot(dx, dy);
          const ux = dx / len, uy = dy / len;
          const sx = px + ux * (r + 8), sy = py + uy * (r + 8);
          const ex = qx - ux * (r + 10), ey = qy - uy * (r + 10);
          const out = ((sx + ex) / 2 - cen[0]) * -uy + ((sy + ey) / 2 - cen[1]) * ux;
          const off = sigma[to - 1] !== from && out < 0 ? -24 : 24; // a 3-cycle bulges outward, a swap is a lens
          const mx = (sx + ex) / 2 - uy * off, my = (sy + ey) / 2 + ux * off;
          const tl = Math.hypot(ex - mx, ey - my);
          return (
            <g key={`a${i}`}>
              <path d={`M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`} fill="none" stroke={arrow} strokeWidth={6} strokeLinecap="round" />
              <polygon points={headPts(ex, ey, (ex - mx) / tl, (ey - my) / tl, 20, 15)} fill={arrow} />
            </g>
          );
        })}
        {pp.pos.map(([px, py], i) => <Bead key={i} x={px} y={py} id={i + 1} r={r} fs={48} />)}
      </svg>
    </div>
  );
};

// ---------- scenes ----------
const ls = (s: Scene, i: number) => s.lines[i].from;
const Cross: React.FC<{ x: number; y: number; start: number; h?: number }> = ({ x, y, start, h = 26 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 8);
  if (p <= 0) return null;
  return (
    <g opacity={p} stroke={RED} strokeWidth={7} strokeLinecap="round">
      <line x1={x - 30} y1={y - h * p} x2={x + 30} y2={y + h * p} />
      <line x1={x + 30} y1={y - h * p} x2={x - 30} y2={y + h * p} />
    </g>
  );
};

const TBX = (k: number) => 610 + 100 * (k - 1); // table column of place / number k (1..8)
const FX = [4, 1, 7, 2, 6, 5, 8, 3]; // the example order: f(x) = number in place x

const Intro: SceneComponent = ({ scene }) => {
  const t = (p: string, n = 0) => wf(scene, 0, p, 0, 0, n);
  return (
    <>
      <Label x={960} y={150} center size={72} weight={900} start={-20}>Will the list meet <span style={{ color: GRN }}>2</span> and <span style={{ color: GRN }}>3</span>?</Label>
      {range(8).map((k) => <Cell key={k} x={TBX(k + 1)} y={360} w={92} h={80} t={k + 1} start={-20} size={52} bg={k === 1 || k === 2 ? GF : '#fff'} bc={k === 1 || k === 2 ? GRN : '#cfd4e2'} color={k === 1 || k === 2 ? GRN : C.ink} />)}
      <Label x={560} y={470} center size={52} weight={900} start={t('half')}>2 in the list: <span style={{ color: GRN }}>1/2</span>?</Label>
      <Label x={1360} y={470} center size={52} weight={900} start={t('half', 1)}>3 in the list: <span style={{ color: GRN }}>1/2</span>?</Label>
      <TexRow x={960} y={590} center size={72} color={RED} parts={[['\\dfrac{1}{2}\\times\\dfrac{1}{2}', t('times')], ['=\\dfrac{1}{4}', t('one fourth')]]} />
      <Chip x={1500} y={620} center start={t('tempting')} color={RED} size={56}>the trap</Chip>
    </>
  );
};

const QCard: React.FC<{ s: number; mark?: number }> = ({ s, mark }) => (
  <>
    <Label x={960} y={120} center size={48} start={s}>A random order f of 1 to 8: f(x) is the number in place x.</Label>
    <Label x={960} y={176} center size={48} start={s + 10}>Write 1, f(1), f(f(1)), … until 1 comes back.</Label>
    <Label x={960} y={232} center size={48} start={s + 20}>Chance that <Mark on={mark ?? INF}><span style={{ fontWeight: 800 }}>both 2 and 3</span></Mark> are in the list?</Label>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, ...r: number[]) => wf(scene, i, p, ...r);
  const tOne = w(3, 'with one', 1);
  const tP1 = w(3, 'place one');
  const tG4 = w(3, 'go to its place');
  const tW4 = w(3, 'write that number', 2);
  const tW2 = w(4, 'place');
  const tG2 = w(4, 'after');
  const tBack = w(4, 'one comes');
  const lit = f >= tG2 && f < tBack ? 2 : f >= tG4 && f < tG2 ? 4 : f >= tP1 && f < tG4 ? 1 : 0;
  const cellX = (j: number) => 640 + 110 * j;
  return (
    <>
      <QCard s={14} mark={w(5, 'both')} />
      <ChoiceRow cx={960} y={296} size={52} start={(i) => 30 + 3 * i} />
      <Label x={440} y={482} center size={48} weight={900} color={MUT} start={w(1, 'numbers')}>place</Label>
      <Label x={440} y={572} center size={48} weight={900} color={VIO} start={w(1, 'random')}>f(x)</Label>
      {range(8).map((k) => <Cell key={`t${k}`} x={TBX(k + 1)} y={508} h={72} t={k + 1} start={w(1, 'numbers') + k * 3} bg={lit === k + 1 ? AF : '#fff'} bc={lit === k + 1 ? AMB : '#cfd4e2'} />)}
      {range(8).map((k) => <Cell key={`b${k}`} x={TBX(k + 1)} y={598} h={72} t={FX[k]} start={w(1, 'random') + k * 4} bg={VF} bc={VIO} color={VIO} />)}
      <Chip x={1440} y={466} start={w(2, 'factorial')} color={VIO} size={56}>8! orders</Chip>
      <TexAt x={1440} y={576} tex={'f(1)=4'} size={60} color={VIO} start={w(2, 'in place')} />
      <Label x={440} y={707} center size={48} weight={900} start={tOne}>list</Label>
      <Cell x={cellX(0)} y={736} h={72} t={1} start={tOne} bg={GF} bc={GRN} color={GRN} />
      <Cell x={cellX(1)} y={736} h={72} t={4} start={tW4} />
      <Cell x={cellX(2)} y={736} h={72} t={2} start={tW2} />
      <Cell x={cellX(3)} y={736} h={72} t={1} start={w(4, 'one comes')} bg="#fff" bc={MUT} color={MUT} o={0.75} />
      <Chip x={cellX(3) + 90} y={700} start={w(4, 'comes back')} color={RED} size={52}>stop!</Chip>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, ...r: number[]) => wf(scene, i, p, ...r);
  const tD = w(0, 'draw');
  const tOut = w(0, 'one arrow out');
  const tIn = w(0, 'one arrow in');
  const tClose = w(1, 'loops');
  const tNeck = w(1, 'necklaces');
  const rowOp = (1 - ease(f, tClose, 14));
  const cy = (k: number) => TBX(k);
  const arc = [[CA, 0], [CA, 1], [CA, 2], [CB, 0], [CB, 1], [CB, 2], [CC, 0], [CC, 1]] as [Cyc, number][];
  const arcT = (c: Cyc, i: number) => tClose + 4 + 6 * arc.findIndex(([cc, ii]) => cc === c && ii === i);
  const pulse = (a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));
  const outOn = f >= tOut && f < tIn - 6;
  const inOn = f >= tIn && f < ls(scene, 1);
  return (
    <>
      <Label x={960} y={72} center size={48} start={-20}>Both 2 and 3 in the list from 1?</Label>
      <ChoiceRow cx={960} y={128} size={52} start={() => -20} />
      <Layer>
        <g opacity={rowOp}>
          {FX.map((to, k) => {
            const x1 = cy(k + 1), x2 = cy(to), y1 = 492, y2 = 598;
            const on = (k + 1 === 4 && outOn) || (to === 4 && inOn);
            const col = on ? AMB : MUT;
            const len = Math.hypot(x2 - x1, y2 - y1);
            const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
            const p = ease(f, tD + 6 * k, 10);
            return (
              <g key={k} opacity={p}>
                <line x1={x1} y1={y1} x2={x2 - ux * 18} y2={y2 - uy * 18} stroke={col} strokeWidth={on ? 10 : 7} strokeLinecap="round" />
                <polygon points={headPts(x2, y2, ux, uy, 28, 22)} fill={col} />
              </g>
            );
          })}
        </g>
        <Halo x={CA.cx} y={CA.cy} r={CA.r + RB + 26} o={ease(f, w(1, 'cycle of one'), 10)} color={GF} />
        <Halo x={CA.cx} y={CA.cy} r={CA.r + RB + 26} o={pulse(tNeck, tNeck + 14)} />
        <Halo x={CB.cx} y={CB.cy} r={CB.r + RB + 26} o={pulse(tNeck + 12, tNeck + 26)} />
        <Halo x={CC.cx} y={CC.cy} r={CC.r + RB + 26} o={pulse(tNeck + 24, tNeck + 38)} />
        {[CA, CB, CC].map((c) => (
          <Necklace key={c.cx} c={c} o={ease(f, tClose + 2, 10)} arcP={(i) => ease(f, arcT(c, i), 14)} />
        ))}
        <circle cx={bpos(CB, 0)[0]} cy={bpos(CB, 0)[1]} r={RB + 12} fill="none" stroke={RED} strokeWidth={7} opacity={ease(f, w(3, 'three'), 8)} />
      </Layer>
      <Win from={-20} to={tClose + 10}>
        {range(8).map((k) => <Cell key={`t${k}`} x={cy(k + 1)} y={450} h={72} t={k + 1} start={-20} bg={k + 1 === 4 && outOn ? AF : '#fff'} bc={k + 1 === 4 && outOn ? AMB : '#cfd4e2'} />)}
        {range(8).map((k) => <Cell key={`b${k}`} x={cy(k + 1)} y={640} h={72} t={k + 1} start={-20} bg={k + 1 === 4 && inOn ? AF : VF} bc={k + 1 === 4 && inOn ? AMB : VIO} color={VIO} />)}
        <Label x={440} y={420} center size={48} weight={900} color={MUT} start={-20}>place</Label>
        <Label x={440} y={610} center size={48} weight={900} color={VIO} start={-20}>number</Label>
        <Label x={cy(4)} y={355} center size={48} color={AMB} start={w(0, 'out')} end={tIn}>out</Label>
        <Label x={cy(4)} y={690} center size={48} color={AMB} start={tIn + 6}>in</Label>
      </Win>
      <Label x={400} y={770} center size={48} weight={900} color={OK} start={w(1, 'cycle of one')} end={ls(scene, 3)}>our list = cycle of 1</Label>
      <Chip x={960} y={290} center start={w(2, 'one two and three')} color={GRN} size={48}>1, 2, 3 on the same necklace</Chip>
      <Chip x={960} y={745} center start={w(3, 'different necklace')} color={RED} size={48}>3 is on another necklace: not this one</Chip>
    </>
  );
};

const PauseQ: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => (
  <>
    {!variant && (
      <>
        <Label x={960} y={130} center w={1500} size={52} start={-20}>A random order f of 1 to 8; the list 1, f(1), f(f(1)), … stops when 1 comes back. Chance that both 2 and 3 are in the list?</Label>
        <ChoiceRow cx={900} y={330} size={56} start={() => -20} />
        <Label x={440} y={545} center size={48} weight={900} color={MUT} start={-20}>place</Label>
        <Label x={440} y={635} center size={48} weight={900} color={VIO} start={-20}>f(x)</Label>
        {range(8).map((k) => <Cell key={`t${k}`} x={TBX(k + 1)} y={570} h={72} t={k + 1} start={-20} />)}
        {range(8).map((k) => <Cell key={`b${k}`} x={TBX(k + 1)} y={660} h={72} t={FX[k]} start={-20} bg={VF} bc={VIO} color={VIO} />)}
      </>
    )}
    {variant && (
      <>
        <Label x={960} y={150} center w={1500} size={60} start={-20}>A random order of 1 to 10; the list starts at 1. Chance that 2 is in the list but 3 is not?</Label>
        {range(10).map((k) => (
          <Cell key={k} x={780 + (k - 4.5) * 108} y={520} w={92} h={80} t={k + 1} start={-20} size={52} bg={k < 2 ? GF : k === 2 ? RF : '#fff'} bc={k < 2 ? GRN : k === 2 ? RED : '#cfd4e2'} color={k < 2 ? GRN : k === 2 ? RED : C.ink} />
        ))}
      </>
    )}
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <PauseQ scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseQ scene={scene} variant />;

// ---------- Solution 1 ----------
const SX = (k: number) => 604 + 100 * (k - 1);
const SolLength: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, ...r: number[]) => wf(scene, i, p, ...r);
  const topEnd = ls(scene, 6);
  const arrowTo = (x1: number, x2: number, y: number, o: number) => (
    <g opacity={o} stroke={MUT} strokeWidth={7} strokeLinecap="round" fill="none">
      <line x1={x1} y1={y} x2={x2} y2={y} />
      <polyline points={`${x2 - 20},${y - 14} ${x2},${y} ${x2 - 20},${y + 14}`} />
    </g>
  );
  const tNew = w(3, 'new number');
  const o1 = ease(f, w(1, 'where does one go'), 12) * (1 - ease(f, tNew, 10));
  const o2 = ease(f, tNew + 12, 12);
  const takenOn = f >= tNew;
  const tBars = w(6, 'every length');
  return (
    <>
      <Win from={0} to={topEnd}>
        <Layer>
          <Bead x={130} y={215} id={1} s={pop(f, w(0, 'cycle of one', 2))} />
          {arrowTo(185, 548, 215, o1)}
          <Bead x={300} y={215} id="a" s={pop(f, tNew)} fs={48} style={{ fill: '#fff', stroke: VIO, tc: VIO }} />
          {arrowTo(176, 252, 215, ease(f, tNew, 10))}
          {arrowTo(356, 548, 215, o2)}
        </Layer>
        <Label x={385} y={135} center size={48} color={MUT} start={w(1, 'where does')} end={tNew}>f(1) = ?</Label>
        {range(8).map((k) => {
          const isOne = k === 0;
          const taken = k === 4 && takenOn;
          return <Cell key={k} x={SX(k + 1)} y={215} start={w(1, 'eight targets') + k * 2} t={taken ? 'a' : k + 1} bg={isOne ? GF : taken ? '#e6e9f1' : '#fff'} bc={isOne ? GRN : taken ? '#b8bfd0' : '#cfd4e2'} color={isOne ? GRN : taken ? MUT : C.ink} w={88} h={88} />;
        })}
        <Label x={560} y={270} size={48} color={GRN} start={w(1, 'only one itself')} end={ls(scene, 3)}>only 1 itself closes the loop</Label>
        <Label x={560} y={270} size={48} color={GRN} start={w(3, 'one of them')} end={w(4, 'seven over eight')}>1 of 7 goes back to 1</Label>
        <Label x={560} y={270} size={48} color={GRN} start={w(4, 'seven over eight')} end={w(5, 'seven over eight')}>7 of 8 go on, then 1 of 7 goes back to 1</Label>
        <Label x={560} y={270} size={48} color={GRN} start={w(5, 'seven over eight')}>7 of 8 go on, 6 of 7 go on, 1 of 6 goes back</Label>
      </Win>
      <TexRow x={150} y={332} parts={[['P(\\text{length }1)=', w(2, 'length one')], ['\\dfrac{1}{8}', w(2, 'one over eight')]]} />
      <TexRow x={150} y={505} parts={[
        ['P(\\text{length }2)=', w(4, 'length two')],
        ['\\dfrac{7}{8}', w(4, 'seven over eight'), '\\dfrac{\\cancel{7}}{8}', w(4, 'again')],
        ['\\times\\dfrac{1}{7}', w(4, 'times one'), '\\times\\dfrac{1}{\\cancel{7}}', w(4, 'again')],
        ['=\\dfrac{1}{8}', w(4, 'one over eight')],
      ]} />
      <TexRow x={150} y={678} parts={[
        ['P(\\text{length }3)=', w(5, 'length three')],
        ['\\dfrac{7}{8}', w(5, 'seven over eight'), '\\dfrac{\\cancel{7}}{8}', w(5, 'again')],
        ['\\times\\dfrac{6}{7}', w(5, 'times six'), '\\times\\dfrac{\\bcancel{6}}{\\cancel{7}}', w(5, 'again')],
        ['\\times\\dfrac{1}{6}', w(5, 'times one'), '\\times\\dfrac{1}{\\bcancel{6}}', w(5, 'again')],
        ['=\\dfrac{1}{8}', w(5, 'one over eight')],
      ]} />
      <Win from={topEnd}>
        <Label x={100} y={190} size={50} start={tBars}>each length:</Label>
        <TexAt x={430} y={145} tex={'\\dfrac{1}{8}'} size={60} color={OK} start={w(6, 'one over eight')} />
        <Layer>
          {range(8).map((k) => {
            const h = 130 * ease(f, tBars + k * 4, 14);
            return <rect key={k} x={SX(k + 1) - 36} y={265 - h} width={72} height={h} rx={10} fill={GRN} opacity={0.85} />;
          })}
          <line x1={540} y1={267} x2={1370} y2={267} stroke={FAINT} strokeWidth={5} />
        </Layer>
        {range(8).map((k) => <Label key={k} x={SX(k + 1)} y={272} center size={48} color={MUT} start={tBars + k * 4}>{k + 1}</Label>)}
      </Win>
    </>
  );
};

const POOL = (idx: number): [number, number] => [800 + 110 * (idx % 4), 230 + 110 * Math.floor(idx / 4)]; // idx 0..6 = numbers 2..8
const RING = { cx: 330, cy: 292, r: 116 };
const ringPos = (i: number) => pol(RING.cx, RING.cy, RING.r, -90 + i * 72);

const SolMembers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, ...r: number[]) => wf(scene, i, p, ...r);
  const glowSet = [4, 6, 7, 8];
  const tFly = w(2, 'group');
  const mv = ease(f, tFly, 20);
  const [fx, fy] = ringPos(1);
  const [px2, py2] = POOL(0);
  const twoPos: [number, number] = [px2 + (fx - px2) * mv, py2 + (fy - py2) * mv];
  const tEye = w(3, 'three needs');
  const eyeOn = f >= tEye;
  const tRing = w(1, 'say the cycle');
  return (
    <>
      <Layer>
        {range(7).map((i) => {
          const id = i + 2;
          const [x, y] = POOL(i);
          const o = ease(f, w(0, 'join') + i * 3, 10);
          if (id === 2) return <g key={id}><Bead x={x} y={y} id={id} dashed o={o * mv} /><Bead x={twoPos[0]} y={twoPos[1]} id={id} o={o} /></g>;
          const hlAmt = glowSet.includes(id) ? ease(f, w(1, 'random group'), 10) * (1 - ease(f, tFly, 10)) : id === 3 ? (eyeOn ? 0.9 + 0.1 * Math.sin(f / 4) : 0) : 0;
          return <Bead key={id} x={x} y={y} id={id} o={o} hl={hlAmt} />;
        })}
        {range(5).map((i) => {
          const [x, y] = ringPos(i);
          const o = ease(f, tRing + i * 3, 10);
          if (i === 0) return <Bead key={i} x={x} y={y} id={1} o={o} />;
          const filled = i === 1 && f >= tFly + 20;
          const eye = eyeOn && i >= 2;
          return filled ? null : <Bead key={i} x={x} y={y} id="" dashed o={o} style={{ fill: '#fff', stroke: eye ? AMB : MUT, tc: C.ink }} />;
        })}
        {f >= tFly + 20 && <Bead x={fx} y={fy} id={2} />}
        {eyeOn && range(3).map((j) => {
          const [x, y] = ringPos(j + 2);
          return <circle key={j} cx={x} cy={y} r={RB + 8} fill="none" stroke={AMB} strokeWidth={6} opacity={ease(f, tEye, 8)} />;
        })}
      </Layer>
      <Label x={RING.cx} y={RING.cy - 30} center size={48} weight={900} color={VIO} start={w(1, 'length k', 1)}>k = 5</Label>
      <Label x={RING.cx} y={RING.cy + RING.r + 28} center size={48} color={C.ink} start={w(1, 'k minus one')} end={ls(scene, 3)}>k − 1 = 4 slots</Label>
      <Label x={RING.cx} y={RING.cy + RING.r + 28} center size={48} color={C.ink} start={w(3, 'k minus two spots')}>k − 2 = 3 spots left</Label>
      <Label x={1010} y={112} center size={48} color={MUT} start={w(0, 'join')} end={ls(scene, 3)}>the other 7 numbers</Label>
      <Label x={1010} y={112} center size={48} color={MUT} start={w(3, 'six numbers')}>6 numbers left</Label>
      <TexRow x={110} y={516} parts={[['P(2\\text{ in})=', w(2, 'chance')], ['\\dfrac{k-1}{7}', w(2, 'k minus one over seven')]]} />
      <TexRow x={800} y={516} parts={[['P(3\\text{ in too})=', w(3, 'k minus two spots')], ['\\dfrac{k-2}{6}', w(3, 'k minus two over six')]]} />
      <TexRow x={110} y={682} color={OK} box={w(4, 'over forty two', 1)} parts={[
        ['P=', w(4, 'multiply')], ['\\dfrac{k-1}{7}', w(4, 'k minus one')], ['\\times\\dfrac{k-2}{6}', w(4, 'k minus two')], ['=\\dfrac{(k-1)(k-2)}{42}', w(4, 'over forty two')],
      ]} />
    </>
  );
};

const TOPS = [0, 0, 2, 6, 12, 20, 30, 42];
const SolAverage: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, ...r: number[]) => wf(scene, i, p, ...r);
  const tTops = sq(scene, 1, 'zero zero two six twelve twenty thirty forty');
  const tAns = w(3, 'one third');
  const tCl = lineEnd(scene, 3);
  return (
    <>
      <Label x={272} y={154} center size={52} weight={900} color={MUT} start={w(0, 'lengths')}>k</Label>
      <TexAt x={272} y={240} tex={'(k-1)(k-2)'} size={56} center color={VIO} start={tTops[0]} />
      {range(8).map((k) => <Cell key={`k${k}`} x={560 + 108 * k} y={185} w={100} t={k + 1} start={w(0, 'lengths') + k * 3} />)}
      {range(8).map((k) => <Cell key={`v${k}`} x={560 + 108 * k} y={280} w={100} t={TOPS[k]} start={tTops[k]} bg={VF} bc={VIO} color={VIO} />)}
      <Label x={1460} y={160} size={48} color={GRN} start={w(0, 'same chance')}>each 1/8</Label>
      <TexRow x={380} y={345} parts={[['0+0+2+6+12+20+30+42', w(1, 'they add')], ['=112', w(1, 'one hundred twelve')]]} />
      <TexRow x={380} y={440} parts={[['\\dfrac{112}{8\\times42}', w(2, 'divide')], ['=\\dfrac{112}{336}', w(2, 'three hundred thirty six')]]} />
      <TexRow x={1000} y={470} parts={[['336=3\\times112', w(2, 'goes in three', 2)]]} />
      <TexRow x={380} y={620} color={OK} parts={[['\\dfrac{112}{336}=\\dfrac{1}{3}', tAns]]} />
      <Confetti x={1640} y={560} start={tAns} seed={4} />
      <Badge x={1640} y={560} value={<><span>1/3</span><span style={{ fontSize: 48 }}>choice B</span></>} start={tAns} />
      <Chime start={tCl} />
    </>
  );
};

// ---------- Solution 2 ----------
const SPOTS: [number, number][] = [
  arcMid(CA, 0), arcMid(CA, 2), pol(CB.cx, CB.cy, CB.r, 0), arcMid(CA, 1), pol(CC.cx, CC.cy, CC.r, 0), pol(CC.cx, CC.cy, CC.r, 180), pol(CB.cx, CB.cy, CB.r, 180), [1180, 730],
];
const SPOT_NAMES = ['after 1', 'after 2', 'after 3', 'after 4', 'after 5', 'after 6', 'after 7', 'alone'];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, ...r: number[]) => wf(scene, i, p, ...r);
  const tEr = w(0, 'erase');
  const m0 = w(1, 'send it');
  const pm = ease(f, m0, 26);
  const o8 = 1 - ease(f, m0, 16);
  const a7 = 30 + 60 * pm;
  const rub = f >= tEr && f < ls(scene, 1) ? Math.sin(f / 2.2) : 0;
  const shake = f >= tEr && f < ls(scene, 1) ? Math.sin(f * 1.4) * 5 : 0;
  const [x8, y8] = pol(CB.cx, CB.cy, CB.r, 150);
  const [x3, y3] = pol(CB.cx, CB.cy, CB.r, -90);
  const [x7, y7] = pol(CB.cx, CB.cy, CB.r, a7);
  const tk = sq(scene, 2, 'one two three', 'seven');
  const tA = w(4, 'after any');
  const tB = w(4, 'or alone');
  const stepT = [...range(7).map((j) => Math.round(tA + ((tB - tA - 10) * j) / 7)), tB];
  const cur = f < stepT[0] ? -1 : stepT.filter((t) => f >= t).length - 1;
  const ghostEnd = w(4, "it's fair");
  return (
    <>
      <Layer>
        <Necklace c={CA} />
        <Necklace c={CC} />
        <ArcArrow cx={CB.cx} cy={CB.cy} r={CB.r} a1={-90} a2={a7} />
        <ArcArrow cx={CB.cx} cy={CB.cy} r={CB.r} a1={a7} a2={150} o={o8 * (1 - ease(f, m0, 14))} />
        <ArcArrow cx={CB.cx} cy={CB.cy} r={CB.r} a1={150} a2={270} o={o8} />
        <ArcArrow cx={CB.cx} cy={CB.cy} r={CB.r} a1={a7} a2={270} o={ease(f, m0 + 6, 16)} color={VIO} />
        <Bead x={x3} y={y3} id={3} />
        <Bead x={x7} y={y7} id={7} />
        <Bead x={x8 + shake} y={y8} id={8} o={o8} hl={f >= tEr && f < ls(scene, 1) ? 1 : 0} />
        {f >= tEr && f < m0 + 10 && (
          <g transform={`translate(${x8 - 30 + rub * 22} ${y8 + 74}) rotate(-28)`} opacity={ease(f, tEr, 8) * (1 - ease(f, ls(scene, 1), 8))}>
            <rect x={-46} y={-22} width={92} height={44} rx={9} fill="#ffb3b9" stroke={RED} strokeWidth={4} />
            <rect x={6} y={-22} width={40} height={44} rx={9} fill={RED} />
          </g>
        )}
        {[bpos(CA, 0), bpos(CA, 2), bpos(CB, 0)].map((p, i) => <Tick key={i} x={p[0] + 36} y={p[1] - 36} start={tk[i]} />)}
        <g opacity={1 - ease(f, ghostEnd - 8, 8)}>
          {cur >= 0 && SPOTS.map((p, k) => {
            if (k > cur) return null;
            const active = k === cur;
            return <Bead key={k} x={p[0]} y={p[1]} id={8} r={31} fs={40} o={active ? 1 : 0.4} style={active ? { fill: '#ece9ff', stroke: VIO, tc: VIO } : { fill: '#fff', stroke: VIO, tc: VIO }} />;
          })}
          {cur === 7 && <SelfLoop x={SPOTS[7][0]} y={SPOTS[7][1]} dir={-90} rb={31} rl={22} w={5} color={VIO} />}
        </g>
      </Layer>
      <Label x={960} y={165} center size={58} weight={900} start={tEr} end={ls(scene, 1)}>erase 8 from its cycle</Label>
      <Say x={960} y={150} size={58} end={ls(scene, 2)} parts={[['7 → 8 → 3', w(1, 'into eight')], ['becomes', m0, MUT], ['7 → 3', w(1, 'straight there'), VIO]]} />
      <Label x={800} y={236} size={48} color={MUT} start={w(1, 'alone')} end={ls(scene, 2)}>8 alone? Just remove it.</Label>
      <Layer>
        {f >= w(1, 'alone') && f < ls(scene, 2) && <g opacity={ease(f, w(1, 'alone'), 10)}><SelfLoop x={1560} y={300} dir={-90} rb={30} rl={20} w={5} color={MUT} /><Bead x={1560} y={300} id={8} r={30} fs={40} /></g>}
      </Layer>
      <Label x={960} y={165} center size={54} weight={900} start={tk[0]} end={ls(scene, 3)}>1, 2 still together. 3 still apart.</Label>
      <Label x={960} y={150} center size={52} weight={800} color={VIO} start={w(3, 'each order')} end={ls(scene, 4)}>1 order of 1–7 ← 8 orders of 1–8</Label>
      <TexAt x={960} y={140} center tex={'8!=8\\times7!'} size={72} color={VIO} start={ls(scene, 4)} />
      {cur >= 0 && <Say x={960} y={265} size={64} end={ghostEnd} parts={[[`×${cur + 1}`, stepT[0], VIO], [SPOT_NAMES[cur], stepT[0], MUT]]} />}
    </>
  );
};

// ---------- Solution 2, three numbers ----------
const PERMS: number[][] = [[1, 2, 3], [2, 1, 3], [3, 2, 1], [1, 3, 2], [2, 3, 1], [3, 1, 2]];
const SolThree: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, ...r: number[]) => wf(scene, i, p, ...r);
  const crossT = [w(0, 'seven'), w(0, 'six'), w(0, 'so on'), w(0, 'so on', 1)]; // 7, 6, 5, 4
  const tPan = w(1, 'six orders');
  const tG = [w(2, 'one goes'), w(2, 'or one')];
  return (
    <>
      <Win from={0} to={ls(scene, 1)}>
        {range(7).map((k) => {
          const x = 960 + (k - 3) * 110;
          const c = k >= 3 ? crossT[6 - k] : INF;
          return <Cell key={k} x={x} y={250} w={92} h={80} t={k + 1} start={w(0, 'erase') + k * 2} size={52} bg={k < 3 ? GF : '#fff'} bc={k < 3 ? GRN : '#cfd4e2'} color={k < 3 ? GRN : C.ink} o={f >= c ? 0.55 : 1} />;
        })}
        <Layer>
          {range(4).map((j) => <Cross key={j} x={960 + (6 - j - 3) * 110} y={250} start={crossT[j]} />)}
        </Layer>
        <Label x={960} y={340} center size={52} color={MUT} start={w(0, 'just one')}>only 1, 2, 3 are left</Label>
      </Win>
      {PERMS.map((s, i) => {
        const on = i >= 4 && f >= tG[i - 4];
        return <PermPanel key={i} x={100 + (i % 3) * 370} y={170 + Math.floor(i / 3) * 290} pp={TRI} sigma={s} start={tPan + 6 * i} tint={on ? GF : '#fff'} bc={on ? GRN : '#cfd4e2'} arrow={on ? GRN : MUT} />;
      })}
      <TexRow x={1560} y={190} center size={84} color={OK} parts={[['\\dfrac{2}{6}', w(3, 'two out of six')], ['=\\dfrac{1}{3}', w(3, 'one third')]]} />
      <Chip x={1560} y={440} center start={w(3, 'same answer')} color={OK} size={52}>same answer ✓</Chip>
      <Label x={1560} y={570} center w={600} size={48} color={VIO} start={w(4, 'only a few')}>few numbers matter → erase the rest</Label>
      <Label x={1560} y={730} center w={600} size={52} weight={900} color={OK} start={w(4, 'eight or eighty')}>8 or 80: same answer</Label>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ title: string; from: number; to?: number; children: React.ReactNode }> = ({ title, from, to = INF, children }) => (
  <Win from={from} to={to}>
    <div style={{ position: 'absolute', left: 160, top: 135, width: 1600, height: 690, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 34, boxShadow: '0 10px 30px rgba(239,67,67,0.10)' }} />
    <div style={{ position: 'absolute', left: 200, top: 156, background: RED, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 48, fontWeight: 900 }}>{title}</div>
    {children}
  </Win>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, ...r: number[]) => wf(scene, i, p, ...r);
  const tJudge = w(5, 'two of those');
  const spot = (t: number, label: string, good: boolean, x: number) => (
    <span key={label} style={{ position: 'absolute', left: x, top: 575, opacity: ease(f, t, 8), fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', color: f >= tJudge ? (good ? OK : RED) : C.ink }}>{label}{f >= tJudge ? (good ? ' ✓' : ' ✗') : ''}</span>
  );
  const tD = w(7, 'four of the six');
  return (
    <>
      <TrapCard title="Choice C: 1/2" from={0} to={ls(scene, 2)}>
        <TexRow x={960} y={205} center parts={[['P(2\\text{ in the list})=', w(0, 'chance')], ['\\dfrac{1}{2}', w(0, 'one half')]]} />
        <PermPanel x={560} y={395} pp={DUO} sigma={[1, 2]} start={w(1, 'two orders')} />
        <PermPanel x={1020} y={395} pp={DUO} sigma={[2, 1]} start={w(1, 'only one joins')} tint={GF} bc={GRN} arrow={GRN} />
        <Label x={730} y={672} center size={48} color={MUT} start={w(1, 'two orders')}>apart</Label>
        <Label x={1190} y={672} center size={48} color={OK} start={w(1, 'only one joins')}>1 of 2 joins them</Label>
        <Label x={960} y={740} center size={48} color={RED} start={w(1, 'but we need')}>but we need 3 in it too</Label>
      </TrapCard>
      <TrapCard title="Choice A: 1/4" from={ls(scene, 2)} to={ls(scene, 7)}>
        <TexAt x={960} y={195} center tex={'\\dfrac{1}{2}\\times\\dfrac{1}{2}=\\dfrac{1}{4}'} size={56} color={RED} start={w(2, 'multiplying')} />
        <Label x={960} y={350} center size={48} start={w(3, 'two joins')}>2 joins, 3 joins: independent</Label>
        <Strike x={985} y={382} w={300} rot={-2} start={w(3, 'they')} />
        <TexRow x={960} y={425} center size={52} parts={[['P(3\\text{ joins}\\mid 1,2\\text{ together})=', w(5, 'two of those')], ['\\dfrac{2}{3}', w(5, 'two over three')]]} />
        {spot(w(4, 'after one'), 'after 1', true, 480)}
        {spot(w(4, 'after two'), 'after 2', true, 880)}
        {spot(w(4, 'alone'), 'alone', false, 1280)}
        <TexRow x={960} y={655} center color={OK} size={56} parts={[['\\dfrac{1}{2}\\times\\dfrac{2}{3}', w(6, 'one half')], ['=\\dfrac{1}{3}', w(6, 'one third')]]} />
      </TrapCard>
      <TrapCard title="Choice D: 2/3" from={ls(scene, 7)} to={ls(scene, 8)}>
        {PERMS.map((s, i) => {
          const on = [1, 2, 4, 5].includes(i) && f >= tD;
          return <PermPanel key={i} x={190 + (i % 3) * 360} y={240 + Math.floor(i / 3) * 285} pp={TRI} sigma={s} start={w(7, 'chance that') + 5 * i} tint={on ? GF : '#fff'} bc={on ? GRN : '#cfd4e2'} arrow={on ? GRN : MUT} />;
        })}
        <TexRow x={1530} y={290} center size={72} color={OK} parts={[['\\dfrac{4}{6}=\\dfrac{2}{3}', tD]]} />
        <Label x={1530} y={520} center w={420} size={52} weight={900} color={RED} start={w(7, 'both')}>the question says BOTH</Label>
      </TrapCard>
      <TrapCard title="Choice E: 3/4" from={ls(scene, 8)}>
        <TexRow x={960} y={300} center size={72} color={RED} parts={[['1-\\dfrac{1}{2}\\times\\dfrac{1}{2}=\\dfrac{3}{4}', w(8, 'one minus')]]} />
        <Label x={960} y={520} center size={58} weight={900} color={RED} start={w(8, 'independent')}>not independent</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, ...r: number[]) => wf(scene, i, p, ...r);
  const tTwo = w(1, 'two');
  const tNot = w(1, 'but three');
  return (
    <>
      <Label x={960} y={190} center w={1500} size={64} weight={800} start={w(0, 'numbers one to ten')}>A random order of 1 to 10. The list starts at 1.</Label>
      <Label x={960} y={290} center w={1700} size={64} weight={900} start={w(1, "what's")}>Chance that <Mark on={tTwo}><span style={{ fontWeight: 900 }}>2 is in it</span></Mark>, but <Mark on={tNot}><span style={{ fontWeight: 900 }}>3 is <span style={{ color: RED }}>not</span></span></Mark>?</Label>
      {range(10).map((k) => (
        <Cell key={k} x={960 + (k - 4.5) * 108} y={520} w={92} h={80} t={k + 1} start={w(0, 'numbers one to ten') + k * 3} size={52} bg={k < 2 ? GF : '#fff'} bc={k < 2 ? GRN : '#cfd4e2'} color={k < 2 ? GRN : C.ink} />
      ))}
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, ...r: number[]) => wf(scene, i, p, ...r);
  const tSo = w(0, 'so on');
  const tDown = w(0, 'down to');
  const crossT = [w(0, 'ten'), w(0, 'nine'), ...range(4).map((j) => Math.round(tSo + ((tDown - tSo) * j) / 4)), w(0, 'four')]; // 10, 9, 8, 7, 6, 5, 4
  const tPan = w(1, 'six orders');
  const tG = w(2, 'one goes to two');
  const tOne = w(2, "that's just one");
  const tAns = w(3, 'six');
  const CX = (k: number) => 360 + k * 108;
  return (
    <>
      {range(10).map((k) => {
        const c = k >= 3 ? crossT[9 - k] : INF;
        return <Cell key={k} x={CX(k) + 84} y={170} w={92} h={80} t={k + 1} start={k} size={52} bg={k < 2 ? GF : k === 2 ? RF : '#fff'} bc={k < 2 ? GRN : k === 2 ? RED : '#cfd4e2'} color={k < 2 ? GRN : k === 2 ? RED : C.ink} o={f >= c ? 0.55 : 1} />;
      })}
      <Layer>
        {range(7).map((j) => <Cross key={j} x={CX(9 - j) + 84} y={170} start={crossT[j]} />)}
      </Layer>
      {PERMS.map((s, i) => {
        const on = i === 1 && f >= tG;
        return <PermPanel key={i} x={100 + (i % 3) * 370} y={236 + Math.floor(i / 3) * 284} pp={TRI} sigma={s} start={tPan + 6 * i} tint={on ? GF : '#fff'} bc={on ? GRN : '#cfd4e2'} arrow={on ? GRN : MUT} />;
      })}
      <Label x={1560} y={236} center size={56} weight={900} color={OK} start={tOne}>1 of 6 orders</Label>
      <Badge x={1560} y={688} value="1/6" start={tAns} />
      <Confetti x={1560} y={688} start={tAns} seed={6} />
      <Label x={1560} y={326} center size={48} color={MUT} start={tAns + 24}>check: 2 in − both in</Label>
      <TexRow x={1560} y={388} center size={56} parts={[['\\dfrac{1}{2}-\\dfrac{1}{3}=\\dfrac{1}{6}', tAns + 24]]} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const RecapCard: React.FC<{ y: number; start: number; end?: number; head: string; color: string; children: React.ReactNode }> = ({ y, start, end = INF, head, color, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ ...fadeUp(f, start, 14), position: 'absolute', left: 180, top: y, width: 1560, height: 200, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, display: 'flex', alignItems: 'center', padding: '0 44px', fontSize: 56, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 8px 24px rgba(30,40,80,0.08)' }}>
      <div><span style={{ color, fontWeight: 900 }}>{head}</span> {children}</div>
    </div>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <>
    <RecapCard y={190} start={wf(scene, 0, 'follow')} head="Follow one cycle:" color={GRN}>every length is equally likely, and its members are a random group.</RecapCard>
    <RecapCard y={450} start={wf(scene, 1, 'or erase')} head="Erase the extras:" color={VIO}>the chance stays the same.</RecapCard>
    <SignOff start={wf(scene, 2, 'you')} text="You have got this!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-length': SolLength,
  'sol1-members': SolMembers,
  'sol1-average': SolAverage,
  sol2: Sol2,
  'sol2-three': SolThree,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 8 table boxes, box 1 green with a jump to place 4 and a "?" after it. No answer, no necklaces.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Where', 'Does It', <span key="l" style={{ color: RED }}>Lead?</span>]}>
    <svg width={660} height={620} viewBox="0 0 660 620">
      {range(8).map((k) => (
        <g key={k} transform={`translate(${12 + k * 80} 380)`}>
          <rect width={70} height={84} rx={14} fill={k === 0 ? GRN : '#fff'} stroke={k === 0 ? GRN : '#aeb6c8'} strokeWidth={5} />
          <text x={35} y={44} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={50} fill={k === 0 ? '#fff' : C.ink}>{k + 1}</text>
        </g>
      ))}
      <path d="M 47 370 Q 167 190 287 366" fill="none" stroke={AMB} strokeWidth={12} strokeLinecap="round" />
      <polygon points={headPts(291, 374, 0.563, 0.826, 40, 36)} fill={AMB} />
      <text x={450} y={220} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={220} fill={VIO}>?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
