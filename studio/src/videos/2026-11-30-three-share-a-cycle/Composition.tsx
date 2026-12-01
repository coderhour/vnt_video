import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti, Mark } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { NUNITO } from '../../lib/fonts';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-three-share-a-cycle';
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

const ChoiceRow: React.FC<{ cx: number; y: number; start: (i: number) => number; size?: number; dim?: number }> = ({ cx, y, start, size = 60, dim = 1 }) => {
  const f = useCurrentFrame();
  const items = ['\\dfrac{1}{6}', '\\dfrac{1}{4}', '\\dfrac{1}{3}', '\\dfrac{3}{8}', '\\dfrac{1}{2}'];
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 20, opacity: dim }}>
      {items.map((t, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: '#fff', borderRadius: 18, padding: '10px 22px', display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: MUT, fontSize: 36, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          <Tex tex={t} size={size} />
        </div>
      ))}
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
const CB: Cyc = { cx: 860, cy: 560, r: 130, ids: [3, 7, 9] };
const CC: Cyc = { cx: 1560, cy: 560, r: 100, ids: [6, 8] };
const P5: [number, number] = [1230, 560];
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

const Five: React.FC<{ o?: number; hl?: number }> = ({ o = 1, hl = 0 }) => (
  <g opacity={o}>
    <SelfLoop x={P5[0]} y={P5[1]} dir={-90} rl={30} />
    <Bead x={P5[0]} y={P5[1]} id={5} hl={hl} />
  </g>
);

const Necks: React.FC<{ o?: number; hl?: (id: number) => number }> = ({ o = 1, hl }) => (
  <g opacity={o}>
    <Necklace c={CA} hl={hl} />
    <Necklace c={CB} hl={hl} />
    <Five />
    <Necklace c={CC} hl={hl} />
  </g>
);

const Halo: React.FC<{ x: number; y: number; r: number; o: number; color?: string }> = ({ x, y, r, o, color = 'rgba(245, 159, 10, 0.22)' }) =>
  o <= 0 ? null : <circle cx={x} cy={y} r={r} fill={color} opacity={o} />;

// ---------- permutation mini panels (necklaces of 3 or 2 numbers) ----------
type PP = { w: number; h: number; pos: [number, number][] };
const TRI: PP = { w: 340, h: 270, pos: [[170, 100], [88, 206], [252, 206]] };
const DUO: PP = { w: 340, h: 270, pos: [[95, 140], [245, 140]] };

const PermPanel: React.FC<{ x: number; y: number; pp: PP; sigma: number[]; start: number; end?: number; tint?: string; bc?: string; arrow?: string }> = ({ x, y, pp, sigma, start, end = INF, tint = '#fff', bc = '#cfd4e2', arrow = MUT }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const r = 36;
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
          const off = 24;
          const mx = (sx + ex) / 2 - uy * off, my = (sy + ey) / 2 + ux * off;
          const tl = Math.hypot(ex - mx, ey - my);
          return (
            <g key={`a${i}`}>
              <path d={`M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`} fill="none" stroke={arrow} strokeWidth={6} strokeLinecap="round" />
              <polygon points={headPts(ex, ey, (ex - mx) / tl, (ey - my) / tl, 20, 15)} fill={arrow} />
            </g>
          );
        })}
        {pp.pos.map(([px, py], i) => <Bead key={i} x={px} y={py} id={i + 1} r={r} fs={46} />)}
      </svg>
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = () => (
  <>
    <Label x={960} y={150} center size={84} weight={900} start={-20}>9 numbers or 90: <span style={{ color: GRN }}>same answer!</span></Label>
    <Layer>
      <Necks />
    </Layer>
  </>
);

const TBL_X = (k: number) => 600 + 100 * (k - 1);
const SIGMA = [4, 1, 7, 2, 5, 8, 9, 6, 3];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tbEnd = L(4, 0);
  const winB = [0.12, 0.34, 0.56, 0.78]; // follow 3 -> 7 -> 9 -> 3
  const orderB = [3, 7, 9, 3];
  const stepOf = (id: number) => {
    // active window for this bead (3 is active in the first and last window)
    let a = 0;
    orderB.forEach((b, j) => {
      const s = L(4, winB[j]), e = j + 1 < 4 ? L(4, winB[j + 1]) : L(4, 1.2);
      if (b === id && f >= s && f < e) a = 1;
    });
    return a;
  };
  const cardOn = f >= L(1, 0.08);
  return (
    <>
      {cardOn && (
        <Label x={960} y={130} center size={48} start={L(1, 0.08)} weight={800}>
          Random permutation σ of 1 to 9. Chance that <Mark on={L(5, 0.15)}><span style={{ fontWeight: 800 }}>1, 2, 3 share a cycle</span></Mark>?
        </Label>
      )}
      <Win from={0} to={tbEnd}>
        <Label x={480} y={238} center size={52} weight={900} color={MUT} start={L(1, 0.5)}>i</Label>
        <Label x={480} y={348} center size={52} weight={900} color={VIO} start={L(2, 0.4)}>σ(i)</Label>
        {range(9).map((k) => <Cell key={`t${k}`} x={TBL_X(k + 1)} y={270} t={k + 1} start={L(1, 0.5) + k * 3} />)}
        {range(9).map((k) => <Cell key={`b${k}`} x={TBL_X(k + 1)} y={380} t={SIGMA[k]} start={L(2, 0.4) + k * 4} bg={VF} bc={VIO} color={VIO} />)}
        <Chip x={1560} y={250} start={L(2, 0.05)} color={VIO} size={64}>9!</Chip>
        <Layer>
          {range(9).map((k) => {
            const s = L(3, 0.1 + 0.07 * k);
            const p = ease(f, s, 10);
            return p > 0 ? <g key={k} opacity={p} stroke={MUT} strokeWidth={6} strokeLinecap="round"><line x1={TBL_X(k + 1)} y1={308} x2={TBL_X(k + 1)} y2={338} /><polyline points={`${TBL_X(k + 1) - 9},329 ${TBL_X(k + 1)},341 ${TBL_X(k + 1) + 9},329`} fill="none" /></g> : null;
          })}
          {range(9).map((k) => <Tick key={`k${k}`} x={TBL_X(k + 1)} y={448} r={20} start={L(3, 0.62) + k * 3} />)}
        </Layer>
        <Label x={1010} y={478} center size={50} weight={800} color={OK} start={L(3, 0.7)}>all different: no two go to the same place</Label>
      </Win>
      <Layer>
        <Necklace c={CB} o={ease(f, L(4, 0.02), 12) * (1 - ease(f, L(6, 0), 14))} arcP={(i) => ease(f, L(4, [0.28, 0.5, 0.72][i]), 12)} hl={(id) => stepOf(id)} arcColor={(i) => (f >= L(4, [0.28, 0.5, 0.72][i]) && f < L(4, [0.5, 0.72, 1.2][i]) ? AMB : MUT)} />
        <g opacity={ease(f, L(5, 0), 14) * (1 - ease(f, L(6, 0), 14))}>
          <Necklace c={CA} />
          <Five />
          <Necklace c={CC} />
        </g>
        <Halo x={CA.cx} y={CA.cy} r={CA.r + RB + 24} o={0.0} />
      </Layer>
      <Say x={960} y={190} size={84} end={L(5, 0)} parts={[['3', L(4, 0.12), GRN], ['→ 7', L(4, 0.34), C.ink], ['→ 9', L(4, 0.56), C.ink], ['→ 3', L(4, 0.78), GRN]]} />
      <Label x={860} y={752} center size={52} color={VIO} start={L(4, 0.84)} end={L(5, 0)}>cycle of 3 = {'{3, 7, 9}'}</Label>
      <ChoiceRow cx={960} y={470} size={64} start={(i) => L(6, 0.1 + 0.17 * i)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const wins = [0.5, 0.62, 0.74, 0.86, 1.0];
  const pulse = (a: number, b: number) => ease(f, L(0, a), 6) * (1 - ease(f, L(0, b), 6));
  const arcHl = (i: number) => (i === 0 || i === 1) && f >= L(0, 0.12) && f < L(0, 0.46);
  const [sx, sy] = bpos(CA, 1);
  return (
    <>
      <Layer>
        <Halo x={CA.cx} y={CA.cy} r={CA.r + RB + 26} o={pulse(wins[0], wins[1])} />
        <Halo x={CB.cx} y={CB.cy} r={CB.r + RB + 26} o={pulse(wins[1], wins[2])} />
        <Halo x={P5[0]} y={P5[1] - 24} r={RB + 52} o={pulse(wins[2], wins[3])} />
        <Halo x={CC.cx} y={CC.cy} r={CC.r + RB + 26} o={pulse(wins[3], wins[4])} />
        <Halo x={CA.cx} y={CA.cy} r={CA.r + RB + 26} o={ease(f, L(1, 0.35), 10)} color={GF} />
        <Necklace c={CA} arcColor={(i) => (arcHl(i) ? AMB : MUT)} hl={(id) => (id === 4 && arcHl(0) ? 1 : 0)} />
        <Necklace c={CB} />
        <Five />
        <Necklace c={CC} />
        <circle cx={sx} cy={sy} r={0} />
      </Layer>
      <Label x={960} y={160} center size={64} weight={900} start={L(0, 0.03)} end={L(0, 0.5)}>one arrow out, one arrow in</Label>
      <Label x={565} y={430} center size={46} color={AMB} start={L(0, 0.14)} end={L(0, 0.46)}>in</Label>
      <Label x={400} y={760} center size={46} color={AMB} start={L(0, 0.2)} end={L(0, 0.46)}>out</Label>
      <Label x={960} y={160} center size={60} weight={900} start={L(0, 0.52)} end={L(1, 0)}>loops, like necklaces</Label>
      <Chip x={960} y={160} center start={L(1, 0.05)} color={GRN} size={58}>1, 2, 3 on the same necklace</Chip>
      <Chip x={860} y={290} center start={L(2, 0.1)} color={RED} size={46}>here 3 is on another necklace: this σ fails</Chip>
    </>
  );
};

const PauseQ: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => {
  const f = useCurrentFrame();
  return (
    <>
      {!variant && (
        <>
          <Label x={100} y={230} w={1000} size={58} start={-20}>Random permutation of 1 to 9. Chance that 1, 2, 3 share a cycle?</Label>
          <ChoiceRow cx={620} y={500} size={50} start={() => -20} />
        </>
      )}
      {variant && (
        <>
          <Label x={100} y={230} w={1150} size={58} start={-20}>Random permutation of 1 to 12. Chance 1, 2, 3, 4 share a cycle?</Label>
          {range(12).map((k) => (
            <Cell key={k} x={140 + k * 84} y={560} w={76} h={70} t={k + 1} start={-20} size={48} bg={k < 4 ? GF : '#fff'} bc={k < 4 ? GRN : '#cfd4e2'} color={k < 4 ? GRN : C.ink} />
          ))}
        </>
      )}
      <Countdown scene={scene} seconds={5} x={1500} y={520} tick={TICK} />
      {f < 0 && null}
    </>
  );
};
const Pause1: SceneComponent = ({ scene }) => <PauseQ scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseQ scene={scene} variant />;

// ---------- Solution 1 ----------
const SX = (k: number) => 604 + 100 * (k - 1);
const SolLength: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const topEnd = L(6, 0);
  const arrowTo = (x1: number, x2: number, y: number, o: number) => (
    <g opacity={o} stroke={MUT} strokeWidth={7} strokeLinecap="round" fill="none">
      <line x1={x1} y1={y} x2={x2} y2={y} />
      <polyline points={`${x2 - 20},${y - 14} ${x2},${y} ${x2 - 20},${y + 14}`} />
    </g>
  );
  const o1 = ease(f, L(1, 0.15), 12) * (1 - ease(f, L(3, 0.2), 10));
  const o2 = ease(f, L(3, 0.45), 12);
  const takenOn = f >= L(3, 0.5);
  return (
    <>
      <Win from={0} to={topEnd}>
        <Layer>
          <Bead x={130} y={270} id={1} s={pop(f, L(0, 0.45))} />
          {arrowTo(185, 548, 270, o1)}
          <Bead x={300} y={270} id="a" s={pop(f, L(3, 0.25))} fs={46} style={{ fill: '#fff', stroke: VIO, tc: VIO }} />
          {arrowTo(176, 252, 270, ease(f, L(3, 0.25), 10))}
          {arrowTo(356, 548, 270, o2)}
        </Layer>
        <Label x={385} y={200} center size={48} color={MUT} start={L(1, 0.15)} end={L(3, 0.2)}>σ(1) = ?</Label>
        {range(9).map((k) => {
          const isOne = k === 0;
          const taken = k === 4 && takenOn;
          return <Cell key={k} x={SX(k + 1)} y={270} start={L(1, 0.1) + k * 2} t={taken ? 'a' : k + 1} bg={isOne ? GF : taken ? '#e6e9f1' : '#fff'} bc={isOne ? GRN : taken ? '#b8bfd0' : '#cfd4e2'} color={isOne ? GRN : taken ? MUT : C.ink} w={88} h={88} />;
        })}
        <Label x={560} y={336} size={46} color={GRN} start={L(1, 0.55)} end={L(3, 0)}>only 1 closes the loop right away</Label>
        <Label x={560} y={336} size={46} color={GRN} start={L(3, 0.62)}>1 of 8 goes back to 1</Label>
      </Win>
      <TexAt x={160} y={405} tex={'P(\\text{length }1)=\\dfrac{1}{9}'} start={L(2, 0.25)} size={52} />
      <TexSwap x={160} y={553} start={L(4, 0.0)} swap={L(4, 0.55)} size={52}
        a={'P(\\text{length }2)=\\dfrac{8}{9}\\times\\dfrac{1}{8}=\\dfrac{1}{9}'}
        b={'P(\\text{length }2)=\\dfrac{\\cancel{8}}{9}\\times\\dfrac{1}{\\cancel{8}}=\\dfrac{1}{9}'} />
      <TexSwap x={160} y={703} start={L(5, 0.0)} swap={L(5, 0.6)} size={52}
        a={'P(\\text{length }3)=\\dfrac{8}{9}\\times\\dfrac{7}{8}\\times\\dfrac{1}{7}=\\dfrac{1}{9}'}
        b={'P(\\text{length }3)=\\dfrac{\\cancel{8}}{9}\\times\\dfrac{\\bcancel{7}}{\\cancel{8}}\\times\\dfrac{1}{\\bcancel{7}}=\\dfrac{1}{9}'} />
      <Win from={L(6, 0)}>
        <Label x={100} y={110} size={50} start={L(6, 0.05)}>each length:</Label>
        <TexAt x={170} y={205} tex={'\\dfrac{1}{9}'} size={72} color={OK} start={L(6, 0.3)} />
        <Layer>
          {range(9).map((k) => {
            const h = 150 * ease(f, L(6, 0.35) + k * 4, 14);
            return <rect key={k} x={SX(k + 1) - 36} y={345 - h} width={72} height={h} rx={10} fill={GRN} opacity={0.85} />;
          })}
          <line x1={540} y1={347} x2={1470} y2={347} stroke={FAINT} strokeWidth={5} />
        </Layer>
        {range(9).map((k) => <Label key={k} x={SX(k + 1)} y={350} center size={48} color={MUT} start={L(6, 0.3)}>{k + 1}</Label>)}
      </Win>
    </>
  );
};

const POOL = (idx: number): [number, number] => [800 + 110 * (idx % 4), 270 + 110 * Math.floor(idx / 4)]; // idx 0..7 = numbers 2..9
const RING = { cx: 330, cy: 310, r: 120 };
const ringPos = (i: number) => pol(RING.cx, RING.cy, RING.r, -90 + i * 72);

const SolMembers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const glowSet = [4, 6, 7, 9];
  const mv = ease(f, L(2, 0.35), 20); // bead 2 flies into the ring
  const [fx, fy] = ringPos(1);
  const [px2, py2] = POOL(0);
  const twoPos: [number, number] = [px2 + (fx - px2) * mv, py2 + (fy - py2) * mv];
  const eyeOn = f >= L(3, 0.1);
  return (
    <>
      <Layer>
        {/* pool of the other eight numbers */}
        {range(8).map((i) => {
          const id = i + 2;
          const [x, y] = POOL(i);
          const o = ease(f, L(0, 0.3) + i * 3, 10);
          if (id === 2) return <g key={id}><Bead x={x} y={y} id={id} dashed o={o * mv} /><Bead x={twoPos[0]} y={twoPos[1]} id={id} o={o} /></g>;
          const hlAmt = glowSet.includes(id) ? ease(f, L(1, 0.5), 10) * (1 - ease(f, L(2, 0.3), 10)) : id === 3 ? (eyeOn ? 0.9 + 0.1 * Math.sin(f / 4) : 0) : 0;
          return <Bead key={id} x={x} y={y} id={id} o={o} hl={hlAmt} />;
        })}
        {/* the ring of length k = 5 */}
        {range(5).map((i) => {
          const [x, y] = ringPos(i);
          const o = ease(f, L(1, 0.12) + i * 3, 10);
          if (i === 0) return <Bead key={i} x={x} y={y} id={1} o={o} />;
          const filled = i === 1 && f >= L(2, 0.35) + 20;
          const eye = eyeOn && i >= 2;
          return filled ? null : <Bead key={i} x={x} y={y} id="" dashed o={o} style={{ fill: '#fff', stroke: eye ? AMB : MUT, tc: C.ink }} />;
        })}
        {f >= L(2, 0.35) + 20 && <Bead x={fx} y={fy} id={2} />}
        {eyeOn && range(3).map((j) => {
          const [x, y] = ringPos(j + 2);
          return <circle key={j} cx={x} cy={y} r={RB + 8} fill="none" stroke={AMB} strokeWidth={6} opacity={ease(f, L(3, 0.1), 8)} />;
        })}
      </Layer>
      <Label x={RING.cx} y={RING.cy - 28} center size={46} weight={900} color={VIO} start={L(1, 0.15)}>k = 5</Label>
      <Label x={RING.cx} y={RING.cy + RING.r + 50} center size={46} color={C.ink} start={L(1, 0.5)} end={L(2, 0)}>k − 1 = 4 slots</Label>
      <Label x={RING.cx} y={RING.cy + RING.r + 50} center size={46} color={C.ink} start={L(3, 0.1)}>k − 2 = 3 spots left</Label>
      <Label x={1010} y={150} center size={46} color={MUT} start={L(0, 0.3)} end={L(3, 0)}>the other 8 numbers</Label>
      <Label x={1010} y={150} center size={46} color={MUT} start={L(3, 0)}>7 numbers left</Label>
      <TexAt x={130} y={555} tex={'P(2\\text{ in})=\\dfrac{k-1}{8}'} size={50} start={L(2, 0.5)} />
      <TexAt x={800} y={555} tex={'P(3\\text{ in too})=\\dfrac{k-2}{7}'} size={50} start={L(3, 0.55)} />
      <TexAt x={130} y={712} tex={'P=\\dfrac{k-1}{8}\\times\\dfrac{k-2}{7}=\\dfrac{(k-1)(k-2)}{56}'} size={52} color={OK} start={L(4, 0.25)} />
    </>
  );
};

const TOPS = [0, 0, 2, 6, 12, 20, 30, 42, 56];
const SolAverage: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = L(4, 0.95);
  return (
    <>
      <Label x={290} y={180} center size={52} weight={900} color={MUT} start={L(0, 0.3)}>k</Label>
      <TexAt x={290} y={272} tex={'(k-1)(k-2)'} size={52} center color={VIO} start={L(1, 0.05)} />
      {range(9).map((k) => <Cell key={`k${k}`} x={560 + 108 * k} y={205} w={100} t={k + 1} start={L(0, 0.3) + k * 3} />)}
      {range(9).map((k) => <Cell key={`v${k}`} x={560 + 108 * k} y={300} w={100} t={TOPS[k]} start={L(1, 0.12 + 0.085 * k)} bg={VF} bc={VIO} color={VIO} />)}
      <TexAt x={420} y={395} tex={'0+0+2+6+12+20+30+42+56=168'} size={52} start={L(2, 0.2)} />
      <TexAt x={420} y={500} tex={'\\dfrac{168}{9\\times56}=\\dfrac{168}{504}'} size={56} start={L(3, 0.1)} />
      <TexAt x={420} y={640} tex={'504=3\\times168'} size={56} start={L(3, 0.62)} />
      <TexAt x={420} y={745} tex={'\\dfrac{168}{504}=\\dfrac{1}{3}'} size={60} color={OK} start={L(4, 0.38)} />
      <Confetti x={1640} y={640} start={end} seed={4} />
      <Badge x={1640} y={640} value={<><span>1/3</span><span style={{ fontSize: 40 }}>choice C</span></>} start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- Solution 2 ----------
const SPOTS: [number, number][] = [
  arcMid(CA, 0), arcMid(CA, 2), pol(CB.cx, CB.cy, CB.r, 0), arcMid(CA, 1), [P5[0], P5[1] - 94],
  pol(CC.cx, CC.cy, CC.r, 0), pol(CB.cx, CB.cy, CB.r, 180), pol(CC.cx, CC.cy, CC.r, 180), [1100, 730],
];
const SPOT_NAMES = ['after 1', 'after 2', 'after 3', 'after 4', 'after 5', 'after 6', 'after 7', 'after 8', 'alone'];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const m0 = L(1, 0.25);
  const pm = ease(f, m0, 26);
  const o9 = 1 - ease(f, L(1, 0.2), 16);
  const a7 = 30 + 60 * pm;
  const erase0 = L(0, 0.3), erase1 = L(0, 0.95);
  const rub = f >= erase0 && f < erase1 ? Math.sin(f / 2.2) : 0;
  const shake = f >= L(0, 0.2) && f < L(0, 0.95) ? Math.sin(f * 1.4) * 5 : 0;
  const [x9, y9] = pol(CB.cx, CB.cy, CB.r, 150);
  const tOn = f >= L(2, 0.0);
  const cur = f < L(3, 0.6) ? -1 : [1, 2, 3, 4, 5, 6, 7, 8].filter((j) => f >= L(4, 0.1 + 0.085 * j)).length;
  const ghostEnd = L(5, 0);
  return (
    <>
      <Layer>
        <Necklace c={CA} />
        <Five />
        <Necklace c={CC} />
        {/* cycle B, erasing 9 */}
        <ArcArrow cx={CB.cx} cy={CB.cy} r={CB.r} a1={-90} a2={a7} />
        <ArcArrow cx={CB.cx} cy={CB.cy} r={CB.r} a1={a7} a2={150} o={o9 * (1 - ease(f, m0, 14))} />
        <ArcArrow cx={CB.cx} cy={CB.cy} r={CB.r} a1={150} a2={270} o={o9} />
        <ArcArrow cx={CB.cx} cy={CB.cy} r={CB.r} a1={a7} a2={270} o={ease(f, m0 + 6, 16)} color={VIO} />
        <Bead x={pol(CB.cx, CB.cy, CB.r, -90)[0]} y={pol(CB.cx, CB.cy, CB.r, -90)[1]} id={3} />
        <Bead x={pol(CB.cx, CB.cy, CB.r, a7)[0]} y={pol(CB.cx, CB.cy, CB.r, a7)[1]} id={7} />
        <Bead x={x9 + shake} y={y9} id={9} o={o9} hl={f >= L(0, 0.2) && f < L(1, 0.2) ? 1 : 0} />
        {/* eraser */}
        {f >= L(0, 0.25) && f < L(1, 0.2) && (
          <g transform={`translate(${x9 - 30 + rub * 22} ${y9 + 74}) rotate(-28)`} opacity={ease(f, L(0, 0.25), 8) * (1 - ease(f, L(1, 0.15), 8))}>
            <rect x={-46} y={-22} width={92} height={44} rx={9} fill="#ffb3b9" stroke={RED} strokeWidth={4} />
            <rect x={6} y={-22} width={40} height={44} rx={9} fill={RED} />
          </g>
        )}
        {/* ticks */}
        {tOn && [bpos(CA, 0), bpos(CA, 2), bpos(CB, 0)].map((p, i) => <Tick key={i} x={p[0] + 36} y={p[1] - 36} start={L(2, 0.5 + 0.12 * i)} />)}
        {/* ghost 9 stepping through its 9 spots (8 number-arrows + alone) */}
        <g opacity={1 - ease(f, ghostEnd - 8, 8)}>
          {cur >= 0 && SPOTS.map((p, k) => {
            if (k > cur) return null;
            const active = k === cur;
            return <Bead key={k} x={p[0]} y={p[1]} id={9} r={31} fs={40} o={active ? 1 : 0.4} style={active ? { fill: '#ece9ff', stroke: VIO, tc: VIO } : { fill: '#fff', stroke: VIO, tc: VIO }} />;
          })}
          {cur === 8 && <SelfLoop x={SPOTS[8][0]} y={SPOTS[8][1]} dir={-90} rb={31} rl={22} w={5} color={VIO} />}
        </g>
      </Layer>
      {/* top banners */}
      <Label x={960} y={165} center size={58} weight={900} start={L(0, 0.05)} end={L(1, 0)}>erase 9 from its cycle</Label>
      <Say x={960} y={150} size={58} end={L(2, 0)} parts={[['7 → 9 → 3', L(1, 0.05)], ['becomes', L(1, 0.3), MUT], ['7 → 3', L(1, 0.4), VIO]]} />
      <Label x={800} y={236} size={48} color={MUT} start={L(1, 0.6)} end={L(2, 0)}>9 alone? Just remove it.</Label>
      <Layer>
        {f >= L(1, 0.6) && f < L(2, 0) && <g opacity={ease(f, L(1, 0.6), 10)}><SelfLoop x={1560} y={290} dir={-90} rb={30} rl={20} w={5} color={MUT} /><Bead x={1560} y={290} id={9} r={30} fs={38} /></g>}
      </Layer>
      <Label x={960} y={165} center size={54} weight={900} start={L(2, 0.05)} end={L(3, 0)}>1, 2 still together. 3 still apart.</Label>
      <Label x={960} y={150} center size={52} weight={800} color={VIO} start={L(3, 0.0)} end={L(5, 0)}>1 permutation of 1–8 ← 9 permutations of 1–9</Label>
      {cur >= 0 && <Say x={960} y={225} size={72} end={ghostEnd} center parts={[[`×${cur + 1}`, L(3, 0.6), VIO], [SPOT_NAMES[cur], L(3, 0.6), MUT]]} />}
      {cur === 8 && <Label x={1100} y={792} center size={44} color={VIO} start={L(4, 0.1 + 0.085 * 8)} end={ghostEnd}>9 alone</Label>}
      <TexAt x={960} y={150} center tex={'9\\times8!=9!'} size={86} color={VIO} start={L(5, 0.15)} />
      <Label x={960} y={290} center size={54} weight={900} color={OK} start={L(5, 0.4)}>every permutation of 1–8: same chance</Label>
    </>
  );
};

// ---------- Solution 2, three numbers ----------
const SolThree: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const PERMS: number[][] = [[1, 2, 3], [2, 1, 3], [3, 2, 1], [1, 3, 2], [2, 3, 1], [3, 1, 2]];
  return (
    <>
      <Win from={0} to={L(1, 0)}>
        {range(9).map((k) => {
          const x = 960 + (k - 4) * 110;
          const crossT = k >= 3 ? L(0, 0.12 + 0.12 * (8 - k)) : INF;
          const crossed = f >= crossT;
          return <Cell key={k} x={x} y={250} w={92} h={80} t={k + 1} start={L(0, 0.02) + k * 2} size={52} bg={k < 3 ? GF : '#fff'} bc={k < 3 ? GRN : '#cfd4e2'} color={k < 3 ? GRN : C.ink} o={crossed ? 0.3 : 1} />;
        })}
        <Layer>
          {range(6).map((j) => {
            const k = 8 - j;
            const x = 960 + (k - 4) * 110;
            const p = ease(f, L(0, 0.12 + 0.12 * j), 8);
            return p > 0 ? <g key={j} opacity={p} stroke={RED} strokeWidth={10} strokeLinecap="round"><line x1={x - 30} y1={250 - 28 * p} x2={x + 30} y2={250 + 28 * p} /><line x1={x + 30} y1={250 - 28 * p} x2={x - 30} y2={250 + 28 * p} /></g> : null;
          })}
        </Layer>
        <Label x={960} y={340} center size={52} color={MUT} start={L(0, 0.75)}>only 1, 2, 3 are left</Label>
      </Win>
      {PERMS.map((s, i) => {
        const three = i >= 4;
        const gAt = three ? L(2, i === 4 ? 0.02 : 0.52) : INF;
        const on = f >= gAt;
        return <PermPanel key={i} x={100 + (i % 3) * 370} y={170 + Math.floor(i / 3) * 290} pp={TRI} sigma={s} start={L(1, 0.1 + 0.13 * i)} tint={on ? GF : '#fff'} bc={on ? GRN : '#cfd4e2'} arrow={on ? GRN : MUT} />;
      })}
      <TexAt x={1560} y={190} center tex={'\\dfrac{2}{6}=\\dfrac{1}{3}'} size={84} color={OK} start={L(3, 0.1)} />
      <Chip x={1560} y={470} center start={L(3, 0.55)} color={OK} size={50}>same answer ✓</Chip>
      <Label x={1560} y={580} center w={600} size={44} color={VIO} start={L(4, 0.1)}>few numbers matter → erase the rest</Label>
      <Label x={1560} y={700} center w={600} size={48} weight={900} color={OK} start={L(4, 0.62)}>9 or 90: same answer</Label>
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
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TrapCard title="Choice E: 1/2" from={L(0, 0)} to={L(2, 0)}>
        <TexAt x={960} y={205} center tex={'P(1,2\\text{ together})=\\dfrac{1}{2}'} size={60} start={L(0, 0.3)} />
        <PermPanel x={560} y={395} pp={DUO} sigma={[1, 2]} start={L(1, 0.18)} />
        <PermPanel x={1020} y={395} pp={DUO} sigma={[2, 1]} start={L(1, 0.34)} tint={GF} bc={GRN} arrow={GRN} />
        <Label x={730} y={672} center size={44} color={MUT} start={L(1, 0.5)}>apart</Label>
        <Label x={1190} y={672} center size={44} color={OK} start={L(1, 0.5)}>1 of 2 joins them</Label>
        <Label x={960} y={740} center size={46} color={RED} start={L(1, 0.7)}>but we need 3 numbers together</Label>
      </TrapCard>
      <TrapCard title="Choice B: 1/4" from={L(2, 0)} to={L(7, 0)}>
        <TexAt x={960} y={215} center tex={'\\dfrac{1}{2}\\times\\dfrac{1}{2}=\\dfrac{1}{4}'} size={52} color={RED} start={L(2, 0.35)} />
        <Strike x={770} y={305} w={380} rot={-14} start={L(3, 0.6)} />
        <Label x={960} y={385} center size={46} color={RED} start={L(3, 0.5)}>independent? They aren't.</Label>
        <TexAt x={960} y={450} center tex={'P(3\\text{ joins}\\mid 1,2\\text{ together})=\\dfrac{2}{3}'} size={50} start={L(5, 0.2)} />
        <Say x={960} y={580} size={44} parts={[['after 1 ✓', L(4, 0.45), OK], ['after 2 ✓', L(4, 0.62), OK], ['alone ✗', L(4, 0.82), RED]]} />
        <TexAt x={960} y={670} center tex={'\\dfrac{1}{2}\\times\\dfrac{2}{3}=\\dfrac{1}{3}'} size={56} color={OK} start={L(6, 0.4)} />
      </TrapCard>
      <TrapCard title="Choice A: 1/6" from={L(7, 0)} to={L(9, 0)}>
        <PermPanel x={250} y={270} pp={TRI} sigma={[2, 3, 1]} start={L(7, 0.4)} tint={RF} bc={RED} arrow={RED} />
        <PermPanel x={740} y={270} pp={TRI} sigma={[3, 1, 2]} start={L(8, 0.15)} tint={GF} bc={GRN} arrow={GRN} />
        <Label x={420} y={565} center size={44} color={MUT} start={L(7, 0.6)}>only this loop counted</Label>
        <Label x={910} y={565} center size={44} color={OK} start={L(8, 0.2)}>a different loop!</Label>
        <TexAt x={1450} y={260} center tex={'\\dfrac{1}{6}'} size={100} color={RED} start={L(7, 0.6)} end={L(8, 0.5)} />
        <TexAt x={1450} y={260} center tex={'\\dfrac{2}{6}'} size={100} color={OK} start={L(8, 0.5)} />
      </TrapCard>
      <TrapCard title="Choice D: 3/8" from={L(9, 0)}>
        <TexAt x={960} y={250} center tex={'\\left(\\dfrac{1}{4}+\\dfrac{1}{2}\\right)\\div2=\\dfrac{3}{8}'} size={76} color={RED} start={L(9, 0.45)} />
        <Label x={960} y={520} center size={58} weight={900} color={RED} start={L(9, 0.7)}>split the difference: no method</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Label x={960} y={190} center w={1500} size={64} weight={800} start={L(0, 0.3)}>Random permutation of 1 to 12.</Label>
      <Label x={960} y={290} center w={1600} size={64} weight={900} start={L(1, 0.15)}>Chance that <Mark on={L(1, 0.4)}>1, 2, 3 and 4 share a cycle</Mark>?</Label>
      {range(12).map((k) => (
        <Cell key={k} x={360 + k * 108} y={520} w={92} h={80} t={k + 1} start={L(0, 0.45) + k * 3} size={52} bg={k < 4 ? GF : '#fff'} bc={k < 4 ? GRN : '#cfd4e2'} color={k < 4 ? GRN : C.ink} />
      ))}
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = L(3, 0.93);
  const ringC = { cx: 560, cy: 610, r: 125 };
  const rp = (i: number) => pol(ringC.cx, ringC.cy, ringC.r, -90 + i * 90);
  const fillAt = [L(2, 0.35), L(2, 0.55), L(2, 0.75)];
  return (
    <>
      {range(12).map((k) => {
        const crossT = k >= 4 ? L(0, 0.1 + 0.1 * (11 - k)) : INF;
        return <Cell key={k} x={360 + k * 108} y={215} w={92} h={80} t={k + 1} start={L(0, 0.0) + k} size={52} bg={k < 4 ? GF : '#fff'} bc={k < 4 ? GRN : '#cfd4e2'} color={k < 4 ? GRN : C.ink} o={f >= crossT ? 0.3 : 1} />;
      })}
      <Layer>
        {range(8).map((j) => {
          const k = 11 - j;
          const x = 360 + k * 108;
          const p = ease(f, L(0, 0.1 + 0.1 * j), 8);
          return p > 0 ? <g key={j} opacity={p} stroke={RED} strokeWidth={10} strokeLinecap="round"><line x1={x - 30} y1={215 - 26 * p} x2={x + 30} y2={215 + 26 * p} /><line x1={x + 30} y1={215 - 26 * p} x2={x - 30} y2={215 + 26 * p} /></g> : null;
        })}
        {f >= L(2, 0.0) && (
          <g opacity={ease(f, L(2, 0.0), 10)}>
            {[0, 1, 2, 3].map((i) => <ArcArrow key={i} cx={ringC.cx} cy={ringC.cy} r={ringC.r} a1={-90 + i * 90} a2={-90 + (i + 1) * 90} p={i === 3 ? ease(f, fillAt[2] + 10, 10) : ease(f, fillAt[i] - 8, 10)} />)}
            <Bead x={rp(0)[0]} y={rp(0)[1]} id={1} />
            {[1, 2, 3].map((i) => (f >= fillAt[i - 1] ? <Bead key={i} x={rp(i)[0]} y={rp(i)[1]} id={[0, 2, 3, 4][i]} s={Math.min(1.05, pop(f, fillAt[i - 1]))} style={i === 3 ? { fill: GRN, stroke: GRN, tc: '#fff' } : undefined} /> : <Bead key={i} x={rp(i)[0]} y={rp(i)[1]} id="" dashed />))}
          </g>
        )}
      </Layer>
      <TexAt x={1000} y={300} tex={'4!=24'} size={80} start={L(1, 0.35)} />
      <TexAt x={1000} y={410} tex={'3\\times2\\times1=6'} size={80} start={L(2, 0.6)} />
      <TexAt x={1000} y={560} tex={'\\dfrac{6}{24}=\\dfrac{1}{4}'} size={96} color={OK} start={L(3, 0.4)} />
      <Confetti x={1660} y={620} start={end} seed={6} />
      <Badge x={1660} y={620} value="1/4" start={end} />
      <Chime start={end} />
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

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <RecapCard y={190} start={L(0, 0.35)} head="Follow one cycle:" color={GRN}>every length is equally likely, and its members are a random group.</RecapCard>
      <RecapCard y={450} start={L(1, 0.3)} head="Erase the extras:" color={VIO}>the chance stays the same.</RecapCard>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the example necklaces, beads 1, 2, 3 green, a big "?". No answer.
const TB = (id: number) => (id >= 1 && id <= 3 ? { fill: GRN, stroke: GRN, tc: '#fff' } : { fill: '#fff', stroke: '#aeb6c8', tc: C.ink });
const TNeck: React.FC<{ c: Cyc }> = ({ c }) => (
  <>
    {c.ids.map((_, i) => <ArcArrow key={i} cx={c.cx} cy={c.cy} r={c.r} a1={angOf(c, i)} a2={i + 1 < c.ids.length ? angOf(c, i + 1) : angOf(c, 0) + 360} rb={34} w={9} color="#7d869b" />)}
    {c.ids.map((id, i) => <Bead key={id} x={bpos(c, i)[0]} y={bpos(c, i)[1]} id={id} r={34} fs={44} style={TB(id)} />)}
  </>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="t">It's <span style={{ color: RED }}>1/4</span>?</span>]}>
    <svg width={660} height={620} viewBox="0 0 660 620">
      <TNeck c={{ cx: 150, cy: 180, r: 100, ids: [1, 4, 2] }} />
      <TNeck c={{ cx: 510, cy: 180, r: 100, ids: [3, 7, 9] }} />
      <text x={330} y={200} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={190} fill={VIO}>?</text>
      <SelfLoop x={160} y={500} dir={-90} rb={34} rl={26} w={9} color="#7d869b" />
      <Bead x={160} y={500} id={5} r={34} fs={44} />
      <TNeck c={{ cx: 450, cy: 490, r: 75, ids: [6, 8] }} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
