import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-angles-in-a-row-26';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = C.violet; // interior angle
const ORG = '#f59e0b'; // turn (exterior angle)
const GRN = '#0cc281'; // average
const OK = C.green;
const RED = C.red;

// ---------- geometry (screen px, y down; exact corners, see verify.py polygon() and brief.md) ----------
const PEN: Pt[] = [[142, -225], [241, 48], [6, 225], [-241, 58], [-150, -225]];
const PENT = [70, 73, 71, 74, 72]; // turn at each corner; inside = 180 - turn
const S16: Pt[] = [[42, -254], [141, -227], [216, -157], [261, -64], [261, 40], [230, 141], [153, 213], [56, 254], [-49, 250], [-148, 218], [-221, 145], [-261, 50], [-259, -51], [-226, -147], [-152, -214], [-59, -254]];
const S16T = [15, 28, 21, 26, 17, 30, 20, 25, 16, 27, 22, 24, 18, 29, 19, 23];
const TEAL = '#14b8a6';
const HC: Pt = [560, 470];
const sub = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]];
const add = (p: Pt, q: Pt): Pt => [p[0] + q[0], p[1] + q[1]];
const mul = (p: Pt, k: number): Pt => [p[0] * k, p[1] * k];
const unit = (p: Pt): Pt => mul(p, 1 / Math.hypot(p[0], p[1]));
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const mid = (p: Pt, q: Pt): Pt => lerp(p, q, 0.5);
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; cap?: 'round' | 'butt' }> = ({ a, b, color, w = 8, o = 1, dash, cap = 'round' }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap={cap} opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const TexL: React.FC<{ p: Pt; tex: string; color?: string; size?: number; o?: number }> = ({ p, tex, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <foreignObject x={p[0] - 170} y={p[1] - 70} width={340} height={140} opacity={o} style={{ pointerEvents: 'none' }}>
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', textShadow: `0 0 4px ${C.bg}, 0 0 4px ${C.bg}, 0 0 4px ${C.bg}, 0 0 8px ${C.bg}` }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </foreignObject>
  );

const Tag: React.FC<{ p: Pt; text: string; bg: string; size?: number; rot?: number; o?: number }> = ({ p, text, bg, size = 34, rot = 0, o = 1 }) => {
  if (o <= 0) return null;
  const lines = text.split('\n');
  const w = Math.max(...lines.map((s) => s.length)) * size * 0.56 + 36;
  const h = lines.length * size * 1.15 + 18;
  return (
    <g transform={`translate(${p[0]} ${p[1]}) rotate(${rot})`} opacity={o}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={bg} />
      {lines.map((s, i) => (
        <text key={i} x={0} y={(i - (lines.length - 1) / 2) * size * 1.15} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{s}</text>
      ))}
    </g>
  );
};

const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; color: string; o: number }> = ({ v, a, b, r, color, o }) => {
  if (o <= 0) return null;
  const da = unit(sub(a, v)), db = unit(sub(b, v));
  const p = add(v, mul(da, r)), q = add(v, mul(db, r));
  const cross = da[0] * db[1] - da[1] * db[0];
  return <path d={`M ${p[0]} ${p[1]} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${q[0]} ${q[1]}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" opacity={o} />;
};
const Ring: React.FC<{ p: Pt; t: number; color: string }> = ({ p, t, color }) =>
  t <= 0 || t >= 1 ? null : <circle cx={p[0]} cy={p[1]} r={26 + 36 * t} fill="none" stroke={color} strokeWidth={8} opacity={1 - t} />;

const win = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 920, size = 52, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 920, y, w = 940, start, out, border, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color, out, children, size = 42 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

/** A red-outlined chip with a strike line that grows from `strike`. */
const StrikeChip: React.FC<{ x: number; y: number; start: number; strike: number; children: React.ReactNode; size?: number; color?: string }> = ({ x, y, start, strike, children, size = 90, color = C.red }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const p = ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, border: `7px solid ${color}`, background: C.card, color, borderRadius: 28, padding: '6px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s }}>
      {children}
      <div style={{ position: 'absolute', left: -10, top: '50%', height: 10, width: `calc(${p * 100}% + 20px)`, marginTop: -5, background: color, borderRadius: 5, transform: 'rotate(-4deg)', transformOrigin: 'left center' }} />
    </div>
  );
};

const T = (s: string, size = 44) => <Tex tex={s} size={size} />;
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Hop: React.FC<{ a: Pt; b: Pt; p: number; color: string; w?: number; o?: number }> = ({ a, b, p, color, w = 11, o = 1 }) => {
  if (p <= 0 || o <= 0) return null;
  const e = lerp(a, b, p);
  const d = unit(sub(b, a));
  const n: Pt = [-d[1], d[0]];
  const h1 = add(sub(e, mul(d, 30)), mul(n, 15)), h2 = sub(sub(e, mul(d, 30)), mul(n, 15));
  return (
    <g opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={e[0] - d[0] * 12} y2={e[1] - d[1] * 12} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <path d={`M ${e[0]} ${e[1]} L ${h1[0]} ${h1[1]} L ${h2[0]} ${h2[1]} Z`} fill={color} />
    </g>
  );
};

const sp = (c: Pt, k: number, p: Pt): Pt => [c[0] + k * p[0], c[1] + k * p[1]];
const deg = (p: Pt) => (Math.atan2(p[1], p[0]) * 180) / Math.PI;
const rad = (d: number) => (d * Math.PI) / 180;
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
const HP = PEN.map((p) => sp(HC, 1, p));

/** Turn at every corner of a clockwise polygon: incoming direction angle a0 (deg) and the turn d (deg). */
const turns = (P: Pt[]) =>
  P.map((p, i) => {
    const n = P.length;
    const a0 = deg(sub(p, P[(i + n - 1) % n]));
    const a1 = deg(sub(P[(i + 1) % n], p));
    return { a0, d: (((a1 - a0) % 360) + 360) % 360 };
  });
const HT = turns(HP);

const arcPath = (c: Pt, r: number, a0: number, d: number) => {
  const p: Pt = [c[0] + r * Math.cos(rad(a0)), c[1] + r * Math.sin(rad(a0))];
  const q: Pt = [c[0] + r * Math.cos(rad(a0 + d)), c[1] + r * Math.sin(rad(a0 + d))];
  return `M ${p[0]} ${p[1]} A ${r} ${r} 0 ${Math.abs(d) > 180 ? 1 : 0} ${d > 0 ? 1 : 0} ${q[0]} ${q[1]}`;
};
const wedge = (c: Pt, r: number, a0: number, d: number) => {
  const p: Pt = [c[0] + r * Math.cos(rad(a0)), c[1] + r * Math.sin(rad(a0))];
  const q: Pt = [c[0] + r * Math.cos(rad(a0 + d)), c[1] + r * Math.sin(rad(a0 + d))];
  return `M ${c[0]} ${c[1]} L ${p[0]} ${p[1]} A ${r} ${r} 0 ${d > 180 ? 1 : 0} 1 ${q[0]} ${q[1]} Z`;
};

/** A polygon (exact corners) with inside-angle labels pulled toward the middle. `lo` = label opacity (one number or one per corner). */
const PG: React.FC<{ pts: Pt[]; c: Pt; k?: number; fill?: string; stroke?: string; sw?: number; draw?: number; labels?: string[]; lo?: number | number[]; lc?: string; ls?: number; inw?: number; o?: number; children?: React.ReactNode }> = ({
  pts, c, k = 1, fill = C.card, stroke = C.ink, sw = 8, draw = 1, labels, lo = 1, lc = PUR, ls = 48, inw = 88, o = 1, children,
}) => {
  const P = pts.map((p) => sp(c, k, p));
  const cen: Pt = [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
  return (
    <g opacity={o}>
      <path d={`M ${P.map((p) => `${p[0]} ${p[1]}`).join(' L ')} Z`} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" pathLength={1} strokeDasharray={draw >= 1 ? undefined : 1} strokeDashoffset={draw >= 1 ? undefined : 1 - draw} />
      {labels && P.map((p, i) => <Lbl key={i} p={add(p, mul(unit(sub(cen, p)), inw))} text={labels[i]} color={lc} size={ls} o={typeof lo === 'number' ? lo : lo[i]} />)}
      {children}
    </g>
  );
};

const Cross: React.FC<{ s?: number; o?: number; color?: string }> = ({ s = 56, o = 1, color = RED }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ opacity: o, flex: 'none' }}><path d="M3 3L17 17M17 3L3 17" stroke={color} strokeWidth={3.6} strokeLinecap="round" fill="none" /></svg>
);
const Tick: React.FC<{ s?: number; o?: number; color?: string }> = ({ s = 56, o = 1, color = OK }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ opacity: o, flex: 'none' }}><path d="M3 11L8 16L17 4" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
);
const SvgX: React.FC<{ p: Pt; s?: number; o?: number }> = ({ p, s = 90, o = 1 }) => (
  <>
    <Seg a={[p[0] - s / 2, p[1] - s / 2]} b={[p[0] + s / 2, p[1] + s / 2]} color={RED} w={14} o={o} />
    <Seg a={[p[0] + s / 2, p[1] - s / 2]} b={[p[0] - s / 2, p[1] + s / 2]} color={RED} w={14} o={o} />
  </>
);
const Arrow: React.FC<{ up?: boolean; color: string }> = ({ up, color }) => (
  <svg width={34} height={46} viewBox="0 0 20 28" style={{ flex: 'none' }}>
    <path d={up ? 'M10 26V6M3 13L10 5L17 13' : 'M10 2V22M3 15L10 23L17 15'} stroke="#fff" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
);

/** A status card with a small mark on the right: `X` red cross, `V` green tick. */
const MarkCard: React.FC<{ x: number; y: number; start: number; mark: 'X' | 'V'; mstart?: number; children: React.ReactNode; size?: number; w?: number; out?: number }> = ({ x, y, start, mark, mstart, children, size = 64, w, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const m = mstart === undefined ? 1 : ease(f, mstart, 10);
  const col2 = mark === 'X' ? RED : OK;
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', border: `7px solid ${col2}`, background: C.card, color: C.ink, borderRadius: 28, padding: '6px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, transform: s.transform, opacity: o }}>
      <span>{children}</span>
      {mark === 'X' ? <Cross s={size * 0.9} o={m} /> : <Tick s={size * 0.9} o={m} />}
    </div>
  );
};

const CH = ['9', '15', '16', '25', '26'];
/** Choice row. hi = green choice (from hs); ring = violet-outlined choice (ro..rout); sweep = outline runs A..E from this frame. */
const ChoiceRow: React.FC<{ y: number; start: number; hi?: number; hs?: number; x?: number; size?: number; ring?: number; ro?: number; rout?: number; sweep?: number }> = ({ y, start, hi, hs = 0, x = 920, size = 52, ring, ro = 0, rout, sweep }) => {
  const f = useCurrentFrame();
  const p = hi === undefined ? 0 : ease(f, hs, 10);
  const sw = sweep === undefined || f < sweep ? -1 : Math.floor((f - sweep) / 9);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {CH.map((c, i) => {
        const on = i === hi ? p : 0;
        const rg = i === sw || (i === ring && f >= ro && (rout === undefined || f < rout));
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 6, 10), background: on > 0 ? OK : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', outline: rg ? `7px solid ${PUR}` : undefined }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** A round answer badge that pops at `start`; the chime is separate so it can sit at the end of the line. */
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

/** One number chip. kind: good (green), miss (red), grey (struck out), plain (purple), odd (orange). */
const NChip: React.FC<{ x: number; y: number; t: string; kind?: 'good' | 'miss' | 'grey' | 'plain' | 'odd'; start: number; out?: number; size?: number; ring?: number; sc?: number }> = ({ x, y, t, kind = 'good', start, out, size = 54, ring = 0, sc = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (o <= 0) return null;
  const bg = kind === 'good' ? OK : kind === 'miss' ? RED : kind === 'plain' ? PUR : kind === 'odd' ? ORG : '#c9cdd8';
  return (
    <div style={{ position: 'absolute', left: x, top: y, minWidth: 92, boxSizing: 'border-box', textAlign: 'center', background: bg, color: '#fff', borderRadius: 20, padding: '4px 14px', fontSize: size, fontWeight: 900, outline: ring > 0 ? `${8 * ring}px solid ${PUR}` : undefined, transform: `${s.transform} scale(${sc})`, opacity: o, textDecoration: kind === 'grey' ? 'line-through' : undefined }}>
      {t}
    </div>
  );
};
const NX = (i: number, x0: number, pitch = 108) => x0 + i * pitch;


const winO = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// ---------- bars (one orange bar per turn; 8 px per degree) ----------
const BX = (k: number) => 160 + (k - 1) * 40;
const BY = 760;
const PX = 8;
const BarRun: React.FC<{ vals: number[]; grow: (k: number) => number; extra?: (k: number) => number; color?: string; o?: number; dim?: number[] }> = ({ vals, grow, extra, color = ORG, o = 1, dim = [] }) => (
  <g opacity={o}>
    {vals.map((v, i) => {
      const g = grow(i);
      if (g <= 0) return null;
      const h = v * PX * g;
      const e = extra ? extra(i) * PX : 0;
      return (
        <g key={i}>
          <rect x={BX(i + 1)} y={BY - h} width={32} height={h} rx={4} fill={dim.includes(i) ? '#c9cdd8' : color} />
          {e > 0 && <rect x={BX(i + 1)} y={BY - h - e} width={32} height={e} rx={4} fill={TEAL} />}
        </g>
      );
    })}
    <line x1={140} y1={BY + 3} x2={BX(vals.length) + 52} y2={BY + 3} stroke={C.line} strokeWidth={6} strokeLinecap="round" />
  </g>
);
/** Pair arc joining the tops of bar a and bar b (1-based) with heights va, vb. */
const PairArc: React.FC<{ a: number; b: number; va: number; vb: number; p: number; color?: string }> = ({ a, b, va, vb, p, color = GRN }) => {
  if (p <= 0) return null;
  const x1 = BX(a) + 16, y1 = BY - va * PX - 12, x2 = BX(b) + 16, y2 = BY - vb * PX - 12;
  const ch = Math.hypot(x2 - x1, y2 - y1);
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - ch * 0.3;
  return <path d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={0.9} />;
};
const TealBlk: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => <rect x={x} y={y} width={w} height={h} rx={Math.min(6, h / 2)} fill={TEAL} stroke="#fff" strokeWidth={h > 12 ? 3 : 1} />;
const TRAYX = 1260, TRAYY = 500;
const Tray: React.FC<{ o?: number; showBlocks?: boolean }> = ({ o = 1, showBlocks = true }) => (
  <g opacity={o}>
    <rect x={TRAYX} y={TRAYY} width={600} height={150} rx={26} fill={C.card} stroke={TEAL} strokeWidth={6} strokeDasharray="14 10" />
    <text x={TRAYX + 300} y={TRAYY + 40} fill={TEAL} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central">left over: 9</text>
    {showBlocks && range(9).map((j) => <TealBlk key={j} x={TRAYX + 30 + j * 60} y={TRAYY + 80} w={44} h={44} />)}
  </g>
);
const poly = (P: Pt[]) => `M ${P.map((p) => `${p[0]} ${p[1]}`).join(' L ')} Z`;

// ---------- scenes ----------
const INS = PENT.map((t) => `${180 - t}°`);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const vals = range(26).map((i) => i + 1);
  const fill = ease(f, c(0, 0.7), Math.max(20, c(1, 0.3) - c(0, 0.7)));
  return (
    <>
      <StrikeChip x={160} y={125} start={4} strike={c(0, 0.55)} size={120}>26 sides?</StrikeChip>
      <Chip x={1500} y={160} start={c(0, 0.2)} color={ORG} size={52}>turns</Chip>
      <Stage>
        <BarRun vals={vals} grow={(i) => ease(f, 6 + i * 1.5, 12)} />
        {/* 360 meter */}
        <rect x={160} y={400} width={1600} height={60} rx={30} fill={C.line} />
        <rect x={160} y={400} width={Math.max(0.01, 1560 * fill)} height={60} rx={30} fill={ORG} />
        <line x1={1760} y1={370} x2={1760} y2={490} stroke={C.ink} strokeWidth={9} />
        <Lbl p={[1700, 335]} text="360°" size={56} o={ease(f, 8, 10)} />
        <Tag p={[1650, 530]} text="9° short" bg={TEAL} size={50} o={ease(f, c(1, 0.35), 10)} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={100} y={130} w={1100} start={4} size={54}>
        The interior angles of a <Mark on={c(0, 0.3)}>convex</Mark> polygon are <Mark on={c(0, 0.65)}>consecutive whole numbers</Mark> of degrees.{' '}
        <Mark on={c(1, 0.15)}>What is the largest possible number of sides?</Mark>
      </Card>
      <ChoiceRow x={100} y={600} start={c(0, 0.5)} size={62} sweep={c(2, 0.25)} />
      <Stage>
        <PG pts={PEN} c={[1560, 520]} k={0.62} sw={9} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const PC: Pt = [520, 540];
  const P = PEN.map((p) => sp(PC, 0.95, p));
  const cen: Pt = [P.reduce((s, p) => s + p[0], 0) / 5, P.reduce((s, p) => s + p[1], 0) / 5];
  const lab = (i: number): Pt => add(P[i], mul(unit(sub(cen, P[i])), 88));
  const order = range(5).sort((a, b) => PENT[b] - PENT[a]); // corner index per sorted slot (inside ascending = turn descending)
  const CX = (j: number) => 1020 + j * 160;
  const st = (j: number) => c(0, 0.3 + 0.08 * j);
  const dart: Pt[] = ([[-110, 70], [0, -90], [110, 70], [0, 10]] as Pt[]).map((p) => sp([1280, 660], 1, p));
  return (
    <>
      <Card x={1000} y={400} w={820} start={c(1, 0.45)} size={46} border={PUR}>convex: every angle &lt; 180°</Card>
      <MarkCard x={1000} y={640} start={c(2, 0.3)} mark="V" mstart={c(2, 0.5)} w={420} size={56}>5 sides</MarkCard>
      <Chip x={1450} y={645} start={c(2, 0.75)} color={PUR} size={46}>most sides = ?</Chip>
      <Stage>
        <PG pts={PEN} c={PC} k={0.95} labels={INS} />
        {order.map((ci, j) => {
          const e = ease(f, st(j), 22);
          const a = lab(ci), b: Pt = [CX(j), 250];
          const p = lerp(a, b, e);
          return <Lbl key={j} p={p} text={INS[ci]} color={PUR} size={52} o={f >= st(j) ? 1 : 0} />;
        })}
        {range(4).map((i) => {
          const o = ease(f, c(0, 0.62 + 0.07 * i), 8);
          return (
            <g key={i} opacity={o}>
              <path d={`M ${CX(i) + 44} 205 Q ${CX(i) + 80} 160 ${CX(i + 1) - 44} 205`} fill="none" stroke={GRN} strokeWidth={6} strokeLinecap="round" />
              <Tag p={[CX(i) + 80, 140]} text="+1" bg={GRN} size={44} />
            </g>
          );
        })}
        <path d={poly(dart)} fill={C.card} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" opacity={ease(f, c(1, 0.12), 10) * (1 - ease(f, c(2, 0), 8))} />
        <SvgX p={[1490, 660]} s={70} o={ease(f, c(1, 0.3), 8) * (1 - ease(f, c(2, 0), 8))} />
      </Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 920, top: 110, width: 940, textAlign: 'center', fontSize: 46, fontWeight: 800, ...fadeUp(f, 6) }}>
        What is the largest possible number of sides?
      </div>
      <ChoiceRow y={250} start={10} x={990} />
      <Countdown scene={scene} seconds={5} x={1390} y={600} tick={TICK} />
      <Stage>
        <PG pts={PEN} c={HC} labels={INS} />
      </Stage>
    </>
  );
};

const TurnWalk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const HT = turns(HP);
  const w0 = c(0, 0.12), w1 = c(0, 0.97);
  const q = lin(f, w0, w1);
  const e = Math.min(4, Math.floor(q * 5));
  const wp = lerp(HP[e], HP[(e + 1) % 5], q * 5 - e);
  const wa = deg(sub(HP[(e + 1) % 5], HP[e]));
  const reach = (j: number) => w0 + (w1 - w0) * ((j === 0 ? 5 : j) / 5);
  const V: Pt = [1400, 400];
  const rayEnd: Pt = [V[0] + 300 * Math.cos(rad(70)), V[1] + 300 * Math.sin(rad(70))];
  const zo = winO(f, c(1, 0.12), c(2, 0));
  const rowsO = winO(f, c(2, 0.0), c(3, 0.02));
  const CXr = (i: number) => 1120 + i * 124;
  const O: Pt = [1400, 400];
  let cum = -90;
  const fly = HT.map((t, i) => {
    const s1 = cum;
    cum += t.d;
    const s0 = t.a0 + 360 * Math.round((s1 - t.a0) / 360);
    return { s0, s1, d: t.d, i };
  });
  const circO = ease(f, c(3, 0.62), 10);
  return (
    <>
      <Eq x={1000} y={730} start={c(1, 0.5)} size={56} out={c(2, 0)} tex={`${col(PUR, '110^\\circ')}+${col(ORG, '70^\\circ')}=180^\\circ`} />
      <Eq x={900} y={640} start={c(3, 0.55)} size={50} tex={'70+71+72+73+74=360'} />
      <Chip x={1000} y={735} start={c(3, 0.75)} out={c(4, 0)} color={ORG} size={44}>turns add to 360°</Chip>
      <Chip x={1000} y={735} start={c(4, 0.25)} color={ORG} size={44}>every turn ≥ 1°</Chip>
      <Stage>
        <PG pts={PEN} c={HC} labels={INS} lo={0.85}>
          {HP.map((p, j) => {
            const n = HT[j];
            const o = ease(f, reach(j), 8) * (1 - ease(f, c(3, 0.1), 10));
            const dir = unit([Math.cos(rad(n.a0)), Math.sin(rad(n.a0))]);
            return (
              <g key={j} opacity={o}>
                <Seg a={p} b={add(p, mul(dir, 88))} color={ORG} w={6} dash="12 8" />
                <path d={arcPath(p, 64, n.a0, n.d)} fill="none" stroke={ORG} strokeWidth={11} strokeLinecap="round" />
              </g>
            );
          })}
          {q > 0 && q < 1 && (
            <g transform={`translate(${wp[0]} ${wp[1]}) rotate(${wa})`}>
              <path d="M -14 -20 L 30 0 L -14 20 Z" fill={ORG} stroke="#fff" strokeWidth={4} />
            </g>
          )}
          {zo > 0 && <circle cx={HP[0][0]} cy={HP[0][1]} r={44 + 10 * pulse(f, c(1, 0.2), c(1, 0.5))} fill="none" stroke={PUR} strokeWidth={8} opacity={zo} />}
        </PG>
        <g opacity={zo}>
          <Seg a={[1050, V[1]]} b={V} color={C.ink} w={9} />
          <Seg a={V} b={[1760, V[1]]} color={ORG} w={6} dash="12 8" />
          <Seg a={V} b={rayEnd} color={C.ink} w={9} />
          <path d={arcPath(V, 110, 70, 110)} fill="none" stroke={PUR} strokeWidth={11} strokeLinecap="round" />
          <path d={arcPath(V, 150, 0, 70)} fill="none" stroke={ORG} strokeWidth={11} strokeLinecap="round" />
          <Lbl p={[V[0] + 190 * Math.cos(rad(125)), V[1] + 190 * Math.sin(rad(125))]} text="110°" color={PUR} size={56} />
          <Lbl p={[V[0] + 215 * Math.cos(rad(30)), V[1] + 215 * Math.sin(rad(30))]} text="70°" color={ORG} size={56} />
        </g>
        <g opacity={rowsO}>
          <Lbl p={[1010, 210]} text="inside" color={PUR} size={44} />
          <Lbl p={[1010, 370]} text="turns" color={ORG} size={44} />
          {range(5).map((i) => (
            <g key={i}>
              <Lbl p={[CXr(i) + 40, 210]} text={`${106 + i}°`} color={PUR} size={48} o={ease(f, c(2, 0.04 + 0.04 * i), 8)} />
              <Lbl p={[CXr(i) + 40, 370]} text={`${74 - i}°`} color={ORG} size={48} o={ease(f, c(2, 0.4 + 0.06 * i), 8)} />
            </g>
          ))}
          <Tag p={[1300, 290]} text="+1 each" bg={PUR} size={40} o={ease(f, c(2, 0.3), 8)} />
          <Tag p={[1620, 290]} text="−1 each" bg={ORG} size={40} o={ease(f, c(2, 0.7), 8)} />
        </g>
        {fly.map(({ s0, s1, d, i }) => {
          const t = ease(f, c(3, 0.08 + 0.07 * i), 26);
          const r = 64 + (150 - 64) * t;
          const ap = lerp(HP[i], O, t);
          const a0 = s0 + (s1 - s0) * t;
          const o = ease(f, c(3, 0.05 + 0.07 * i), 6);
          return <path key={i} d={wedge(ap, r, a0, d)} fill={i % 2 ? '#fbbf24' : ORG} stroke="#fff" strokeWidth={4} strokeLinejoin="round" opacity={o} />;
        })}
        <Lbl p={O} text="360°" color={C.ink} size={64} o={circO} />
      </Stage>
    </>
  );
};

const Cap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const vals = range(26).map((i) => i + 1);
  const g = (i: number) => ease(f, c(1, 0.2 + (0.65 * i) / 26), 10);
  const out4 = 1 - ease(f, c(4, 0), 8);
  const b27 = ease(f, c(3, 0.45), 10) * (1 - ease(f, c(3, 0.95), 10));
  return (
    <>
      <Eq x={160} y={120} start={c(0, 0.2)} size={64} tex={'?+?+\\cdots+?=360'} />
      <Card x={160} y={225} w={1000} start={c(0, 0.5)} size={42} border={PUR}>consecutive whole numbers, as many as possible</Card>
      <Eq x={1260} y={310} start={c(2, 0.45)} out={c(4, 0)} size={56} tex={'1+26=27'} />
      <Chip x={1260} y={395} start={c(2, 0.7)} out={c(4, 0)} color={GRN} size={44}>13 pairs</Chip>
      <Eq x={1260} y={490} start={c(3, 0.1)} out={c(4, 0)} size={56} tex={'13\\times27=351'} />
      <Eq x={1260} y={580} start={c(3, 0.6)} out={c(4, 0)} size={50} color={RED} tex={'351+27=378>360'} />
      <Chip x={1260} y={300} start={c(4, 0.1)} color={ORG} size={44}>at most 26 sides</Chip>
      <Eq x={1260} y={385} start={c(4, 0.3)} size={56} tex={'360-351=9'} />
      <Stage>
        <BarRun vals={vals} grow={g} />
        <Lbl p={[BX(1) + 16, BY + 45]} text="1" size={48} o={ease(f, c(1, 0.3), 8)} />
        <Lbl p={[BX(26) + 16, BY + 45]} text="26" size={48} o={ease(f, c(1, 0.85), 8)} />
        {range(13).map((i) => <PairArc key={i} a={i + 1} b={26 - i} va={i + 1} vb={26 - i} p={lin(f, c(2, 0.1 + 0.05 * i), c(2, 0.35 + 0.05 * i)) * out4} />)}
        {b27 > 0 && <rect x={BX(27)} y={BY - 27 * PX * ease(f, c(3, 0.45), 10)} width={32} height={27 * PX * ease(f, c(3, 0.45), 10)} rx={4} fill="#c9cdd8" opacity={b27} />}
        {b27 > 0 && <SvgX p={[BX(27) + 16, BY - 27 * PX - 50]} s={50} o={b27} />}
        <Tray o={ease(f, c(4, 0.45), 10)} />
      </Stage>
    </>
  );
};

const Share: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const vals = range(26).map((i) => i + 1);
  const trayO = 1 - ease(f, c(2, 0.7), 10);
  const u = (j: number) => ease(f, c(0, 0.1 + 0.02 * j), 16) * (1 - ease(f, c(0, 0.8 + 0.012 * j), 14));
  const jump = ease(f, c(0, 0.55), 8) * (1 - ease(f, c(0, 0.8), 8));
  const lift = (i: number) => ease(f, c(2, 0.1 + 0.03 * i), 10);
  return (
    <>
      <Chip x={1260} y={300} start={c(2, 0.45)} out={c(3, 0)} color={RED} size={46}>26 sides <Cross s={40} color="#fff" /></Chip>
      <Eq x={1260} y={390} start={c(2, 0.15)} out={c(3, 0)} size={60} color={RED} tex={'9<26'} />
      <Card x={1260} y={250} w={600} start={c(3, 0.15)} size={48} border={PUR}>
        <div style={{ textAlign: 'center' }}>leftover ÷ number of turns = a whole number?</div>
      </Card>
      <Stage>
        <BarRun vals={vals} grow={() => 1} />
        {/* line 0: the nine blocks land on the last bar (drawn over the opaque tray) */}
        <Tray o={trayO} showBlocks={false} />
        {range(9).map((j) => {
          const e = u(j);
          const ax = TRAYX + 30 + j * 60, ay = TRAYY + 80, bx = BX(26), by = BY - 26 * PX - 8 * (j + 1);
          const used = ease(f, c(2, 0.1 + 0.03 * j), 10);
          return <g key={j} opacity={trayO * (1 - used)}><TealBlk x={ax + (bx - ax) * e} y={ay + (by - ay) * e} w={44 - 12 * e} h={44 - 36 * e} /></g>;
        })}
        <Lbl p={[BX(26) + 16, BY - 26 * PX - 8 * 9 - 36]} text="35" color={TEAL} size={52} o={jump} />
        <Lbl p={[BX(25) - 14, BY - 25 * PX - 34]} text="25" size={48} o={jump} />
        <Tag p={[BX(19), 440]} text={'25 → 35\nnot consecutive'} bg={RED} size={40} o={jump} />
        {/* line 1: +1 for everyone, line 2: only nine fill */}
        {vals.map((v, i) => {
          const o = ease(f, c(1, 0.3 + 0.025 * i), 8);
          const y = BY - v * PX - 8;
          return (
            <g key={i}>
              <rect x={BX(i + 1)} y={y} width={32} height={8} rx={3} fill="none" stroke={TEAL} strokeWidth={3} strokeDasharray="6 4" opacity={o * (i < 9 ? 1 - lift(i) : 1)} />
              {i < 9 && <rect x={BX(i + 1)} y={y} width={32} height={8} rx={3} fill={TEAL} opacity={lift(i)} />}
            </g>
          );
        })}
        <Tag p={[BX(13), 420]} text="+1 for everyone" bg={TEAL} size={44} o={winO(f, c(1, 0.25), c(2, 0.4))} />
        <Lbl p={[BX(1) + 16, BY + 45]} text="1" size={48} />
        <Lbl p={[BX(26) + 16, BY + 45]} text="26" size={48} />
      </Stage>
    </>
  );
};

const ListS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const tableO = 1 - ease(f, c(3, 0.03), 12);
  const R1: [string, string, string, string][] = [['25', '325', '35', '1 each, 10 extra'], ['24', '300', '60', '2 each, 12 extra']];
  const R2: [string, string, string][] = [['23', '84', '15'], ['22', '107', '19'], ['21', '129', '3'], ['20', '150', '10'], ['19', '170', '18'], ['18', '189', '9'], ['17', '207', '3']];
  const hdr: React.CSSProperties = { position: 'absolute', fontSize: 40, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' };
  const cell: React.CSSProperties = { position: 'absolute', fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap' };
  // 16 bars
  const vals = range(16).map((i) => i + 1);
  const gb = (i: number) => ease(f, c(3, 0.1 + 0.025 * i), 10);
  const lift = (i: number) => 14 * ease(f, c(4, 0.45 + 0.01 * i), 14);
  const lifted = ease(f, c(4, 0.45), 14);
  const pol = S16.map((p) => sp([1400, 465], 1, p));
  const dr = lin(f, c(5, 0.3), c(5, 0.7));
  const pc: Pt = [1400, 465];
  return (
    <>
      <div style={{ opacity: tableO }}>
        {['sides', 'smallest sum', 'left over', 'each'].map((h, i) => <div key={i} style={{ ...hdr, left: [100, 230, 525, 720][i], top: 120, ...fadeUp(f, 4) }}>{h}</div>)}
        {R1.map((r, i) => {
          const s = fadeUp(f, c(i, 0.15));
          return r.map((t, k) => <div key={`${i}${k}`} style={{ ...cell, left: [100, 230, 525, 720][k], top: 190 + i * 80, color: k === 3 ? RED : C.ink, ...s }}>{t}</div>).concat(
            <div key={`x${i}`} style={{ position: 'absolute', left: 1140, top: 198 + i * 80, ...s }}><Cross s={46} /></div>);
        })}
        {['sides', 'left over', 'extra'].map((h, i) => <div key={i} style={{ ...hdr, left: [1280, 1410, 1620][i], top: 120, opacity: ease(f, c(2, 0.02), 8) }}>{h}</div>)}
        {R2.map((r, i) => {
          const s = fadeUp(f, c(2, 0.05 + 0.1 * i), 10);
          return (
            <div key={i} style={{ ...s }}>
              {r.map((t, k) => <div key={k} style={{ ...cell, fontSize: 46, left: [1280, 1410, 1620][k], top: 185 + i * 66, color: k === 2 ? RED : C.ink }}>{k === 2 ? `${t} extra` : t}</div>)}
              <div style={{ position: 'absolute', left: 1820, top: 190 + i * 66 }}><Cross s={40} /></div>
            </div>
          );
        })}
      </div>
      <Eq x={900} y={130} start={c(3, 0.7)} out={c(5, 0)} size={56} tex={'8\\times17=136'} />
      <Eq x={900} y={225} start={c(4, 0.1)} out={c(5, 0)} size={56} tex={'360-136=224'} />
      <Eq x={900} y={320} start={c(4, 0.4)} out={c(5, 0)} size={56} color={OK} tex={'224\\div16=14'} />
      <Chip x={900} y={420} start={c(4, 0.6)} out={c(5, 0)} color={TEAL} size={44}>+14 for every turn</Chip>
      <Eq x={160} y={140} start={c(5, 0.45)} size={52} tex={'15+16+\\cdots+30=8\\times45=360'} />
      <Eq x={160} y={235} start={c(5, 0.7)} size={52} color={PUR} tex={'150^\\circ,151^\\circ,\\ldots,165^\\circ'} />
      <Chip x={160} y={335} start={c(6, 0.12)} color={OK} size={92}>16 · C</Chip>
      <Chime start={Math.max(0, c(6, 1))} />
      <Stage>
        <BarRun vals={vals} grow={gb} extra={lift} />
        <Lbl p={[BX(1) + 16, BY + 45]} text="1" size={48} o={ease(f, c(3, 0.2), 8) * (1 - lifted)} />
        <Lbl p={[BX(16) + 16, BY + 45]} text="16" size={48} o={ease(f, c(3, 0.5), 8) * (1 - lifted)} />
        <Lbl p={[BX(1) + 16, BY - 15 * PX - 36]} text="15" color={ORG} size={52} o={ease(f, c(5, 0.1), 8)} />
        <Lbl p={[BX(16) + 16, BY - 30 * PX - 36]} text="30" color={ORG} size={52} o={ease(f, c(5, 0.1), 8)} />
        {range(8).map((i) => <PairArc key={i} a={i + 1} b={16 - i} va={i + 1} vb={16 - i} p={lin(f, c(3, 0.45 + 0.04 * i), c(3, 0.65 + 0.04 * i)) * (1 - lifted)} />)}
        {dr > 0 && <path d={poly(pol)} fill={C.card} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" pathLength={1} strokeDasharray={dr >= 1 ? undefined : 1} strokeDashoffset={dr >= 1 ? undefined : 1 - dr} />}
        {S16.map((p, i) => {
          const o = ease(f, c(5, 0.7 + 0.015 * i), 8);
          const d = unit(sub(p, [0, 0]));
          return <Lbl key={i} p={add(pc, mul(d, 340))} text={`${S16T[i]}°`} color={ORG} size={48} o={o} />;
        })}
      </Stage>
      <Confetti x={1400} y={465} start={c(6, 0.2)} seed={7} />
    </>
  );
};

const PairsS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const TOP = ['first', 'first + 1', '…', 'last'], BOT = ['last', '…', 'first + 1', 'first'];
  const X = (i: number) => 160 + i * 380;
  const box = (t: string, i: number, row: number, s: number) => (
    <div key={`${row}${i}`} style={{ position: 'absolute', left: X(i), top: row ? 290 : 170, width: 280, height: 84, boxSizing: 'border-box', background: C.card, border: `6px solid ${ORG}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, ...fadeUp(f, s) }}>{t}</div>
  );
  const cb = (i: number) => ease(f, c(1, 0.5 + 0.07 * i), 10);
  return (
    <>
      {TOP.map((t, i) => box(t, i, 0, c(0, 0.15 + 0.1 * i)))}
      {BOT.map((t, i) => box(t, i, 1, c(0, 0.55 + 0.1 * i)))}
      {range(4).map((i) => (
        <div key={i} style={{ position: 'absolute', left: X(i) - 14, top: 152, width: 308, height: 262, boxSizing: 'border-box', border: `6px solid ${TEAL}`, borderRadius: 28, opacity: cb(i) }} />
      ))}
      {range(4).map((i) => <div key={i} style={{ position: 'absolute', left: X(i) - 14, top: 418, width: 308, textAlign: 'center', fontSize: 36, fontWeight: 900, color: TEAL, opacity: cb(i) * (1 - ease(f, c(4, 0), 8)) }}>column total</div>)}
      <Stage>
        {range(3).map((i) => <Tag key={i} p={[X(i) + 330, 212]} text="+1" bg={GRN} size={40} o={ease(f, c(1, 0.1 + 0.1 * i), 8)} />)}
        {range(3).map((i) => <Tag key={i} p={[X(i) + 330, 332]} text="−1" bg={ORG} size={40} o={ease(f, c(1, 0.3 + 0.1 * i), 8)} />)}
      </Stage>
      <Eq x={160} y={490} start={c(2, 0.15)} out={c(4, 0)} size={54} tex={'360+360=720'} />
      <Eq x={160} y={575} start={c(2, 0.55)} out={c(4, 0)} size={50} tex={'\\text{sides}\\times\\text{column total}=720'} />
      <Eq x={160} y={660} start={c(3, 0.1)} out={c(4, 0)} size={48} tex={'\\text{column total}=\\text{first}+\\text{last}'} />
      <Eq x={160} y={745} start={c(3, 0.55)} out={c(4, 0)} size={48} tex={'\\text{last}=\\text{first}+(\\text{sides}-1)'} />
      <Eq x={160} y={485} start={c(4, 0.1)} size={50} tex={'\\text{column total}=2\\times\\text{first}+(\\text{sides}-1)'} />
      <Chip x={160} y={590} start={c(4, 0.4)} color={PUR} size={48}>sides even → sides − 1 odd → total odd</Chip>
      <Chip x={160} y={690} start={c(4, 0.6)} color={PUR} size={48}>sides odd → sides − 1 even → total even</Chip>
      <Card x={1270} y={600} w={590} start={c(4, 0.8)} border={PUR} size={54}><div style={{ textAlign: 'center' }}>one odd, one even</div></Card>
    </>
  );
};

const SolveS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const oddO = ease(f, c(1, 0.2), 10);
  return (
    <>
      <Eq x={160} y={130} start={c(0, 0.3)} size={60} tex={'720=16\\times45'} />
      <div style={{ position: 'absolute', left: 900, top: 120, width: 440, height: 190, boxSizing: 'border-box', border: `6px dashed ${PUR}`, borderRadius: 28, background: C.card, padding: '8px 20px', fontSize: 38, fontWeight: 800, color: PUR, opacity: ease(f, c(1, 0.05), 10) }}>even number</div>
      <div style={{ position: 'absolute', left: 1420, top: 120, width: 400, height: 190, boxSizing: 'border-box', border: `6px dashed ${ORG}`, borderRadius: 28, background: C.card, padding: '8px 20px', fontSize: 38, fontWeight: 800, color: ORG, opacity: ease(f, c(1, 0.05), 10) }}>odd number</div>
      <Chip x={160} y={235} start={c(1, 0.02)} color={C.muted} size={48}>16 = 2 × 2 × 2 × 2</Chip>
      {range(4).map((i) => {
        const e = ease(f, c(1, 0.3 + 0.07 * i), 18);
        return <NChip key={i} x={160 + i * 110 + (930 + i * 98 - 160 - i * 110) * e} y={235 + (178 - 235) * e} t="2" kind="plain" start={c(1, 0.02)} size={50} />;
      })}
      <NChip x={1500} y={178} t="45" kind="odd" start={c(1, 0.2)} size={50} />
      <div style={{ position: 'absolute', left: 1450, top: 252, fontSize: 36, fontWeight: 700, color: C.muted, opacity: oddO }}>no twos to give</div>
      <div style={{ position: 'absolute', left: 930, top: 258, fontSize: 38, fontWeight: 800, color: PUR, opacity: ease(f, c(1, 0.8), 10) }}>a multiple of 16</div>
      {/* sides even */}
      <Chip x={160} y={400} start={c(2, 0.1)} out={c(4, 0)} color={PUR} size={42}>sides even</Chip>
      <NChip x={160} y={485} t="16" kind="good" start={c(2, 0.25)} out={c(4, 0)} size={54} />
      <NChip x={300} y={485} t="32" kind="miss" start={c(2, 0.4)} out={c(4, 0)} size={54} />
      <div style={{ position: 'absolute', left: 430, top: 492, fontSize: 40, fontWeight: 700, color: RED, opacity: ease(f, c(2, 0.5), 10) * (1 - ease(f, c(4, 0), 10)) }}>more than 26</div>
      <Eq x={160} y={575} start={c(2, 0.62)} out={c(4, 0)} size={48} tex={'720\\div16=45'} />
      <Eq x={160} y={655} start={c(2, 0.74)} out={c(4, 0)} size={48} tex={'45=2\\times\\text{first}+15'} />
      <Eq x={160} y={735} start={c(2, 0.86)} out={c(4, 0)} size={48} color={OK} tex={'\\text{first}=(45-15)\\div2=15'} />
      {/* sides odd */}
      <Chip x={1000} y={400} start={c(3, 0.08)} color={ORG} size={42}>sides odd: must divide 45</Chip>
      {[['3', 'plain'], ['5', 'plain'], ['9', 'plain'], ['15', 'plain'], ['45', 'grey']].map(([t, k], i) => (
        <NChip key={t} x={1000 + i * 120} y={490} t={t} kind={k as 'plain' | 'grey'} start={c(3, 0.2 + 0.08 * i)} size={52} ring={t === '15' ? pulse(f, c(3, 0.75), c(3, 1.0)) : 0} />
      ))}
      <div style={{ position: 'absolute', left: 1000, top: 575, fontSize: 40, fontWeight: 700, color: C.muted, opacity: ease(f, c(3, 0.55), 10) }}>45 is more than 26</div>
      <Chip x={1000} y={650} start={c(3, 0.75)} color={OK} size={44}>best odd: 15</Chip>
      <Eq x={1400} y={640} start={c(4, 0.1)} size={60} color={OK} tex={'16>15'} />
      <Chip x={160} y={440} start={c(4, 0.25)} color={OK} size={96}>16 · C</Chip>
      <Card x={160} y={620} w={800} start={c(4, 0.55)} size={44} border={PUR}>Big total? Pair the ends.</Card>
      <Chime start={Math.max(0, c(4, 1))} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const ringIdx = f < c(1, 0) ? 0 : f < c(3, 0) ? 1 : f < c(4, 0) ? 3 : 4;
  const strip = range(16).map((i) => 15 + i);
  const SX = (i: number) => 160 + i * 104;
  return (
    <>
      <ChoiceRow x={160} y={120} start={4} size={62} hi={2} hs={c(0, 0)} ring={ringIdx} ro={c(0, 0.1)} />
      {/* A */}
      <Eq x={160} y={310} start={c(0, 0.3)} out={c(1, 0)} size={56} tex={'36+37+\\cdots+44=360'} />
      <Chip x={160} y={420} start={c(0, 0.6)} out={c(1, 0)} color={RED} size={46}>9 sides works, but 9 &lt; 16</Chip>
      {/* B */}
      <Eq x={160} y={290} start={c(1, 0.25)} out={c(3, 0)} size={56} tex={'17+18+\\cdots+31=360'} />
      <Eq x={160} y={375} start={c(1, 0.55)} out={c(3, 0)} size={52} tex={'360\\div15=24'} />
      <Chip x={900} y={385} start={c(1, 0.75)} out={c(3, 0)} color={RED} size={44}>works, but 15 &lt; 16</Chip>
      <Eq x={160} y={470} start={c(2, 0.15)} out={c(3, 0)} size={56} color={ORG} tex={'360\\div16=22.5=22\\tfrac12'} />
      <div style={{ position: 'absolute', left: 1130, top: 482, fontSize: 40, fontWeight: 800, color: C.muted, opacity: ease(f, c(2, 0.4), 10) * (1 - ease(f, c(3, 0), 8)) }}>between two whole turns</div>
      {strip.map((v, i) => <NChip key={v} x={SX(i)} y={600} t={`${v}`} kind="plain" start={c(2, 0.2 + 0.015 * i)} out={c(3, 0)} size={44} />)}
      {/* D, E */}
      <Eq x={160} y={310} start={c(3, 0.25)} out={c(4, 0)} size={56} tex={'2+3+\\cdots+26=350'} />
      <Eq x={160} y={405} start={c(3, 0.55)} out={c(4, 0)} size={56} color={RED} tex={'360-350=10\\text{ short}'} />
      <Eq x={160} y={310} start={c(4, 0.2)} size={56} tex={'1+2+\\cdots+26=351'} />
      <Eq x={160} y={405} start={c(4, 0.5)} size={56} color={RED} tex={'360-351=9\\text{ short}'} />
      <Stage>
        <g opacity={winO(f, c(2, 0.4), c(3, 0))}>
          <path d={`M ${SX(8) - 6 + 0} 580 l -18 -34 l 36 0 z`} fill={ORG} />
          <Tag p={[SX(8) - 6, 725]} text="22½" bg={ORG} size={48} />
        </g>
        <g opacity={ease(f, c(3, 0.6), 10)}><SvgX p={[1500, 360]} s={80} /></g>
      </Stage>
    </>
  );
};

const VarQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={120} y={130} w={1680} start={4} size={56}>
        The interior angles of a convex polygon are consecutive <Mark on={c(0, 0.55)}>ODD</Mark> numbers of degrees. <Mark on={c(1, 0.1)}>What is the largest possible number of sides?</Mark>
      </Card>
      <Stage>
        {['…', '105°', '107°', '109°', '…'].map((t, i) => <Lbl key={i} p={[560 + i * 200, 560]} text={t} color={PUR} size={64} o={ease(f, c(0, 0.2 + 0.08 * i), 8)} />)}
        {[1, 2].map((i) => (
          <g key={i}>
            <path d={`M ${560 + i * 200 + 60} 505 Q ${560 + i * 200 + 100} 460 ${560 + (i + 1) * 200 - 60} 505`} fill="none" stroke={GRN} strokeWidth={6} strokeLinecap="round" opacity={ease(f, c(0, 0.5 + 0.1 * i), 8)} />
            <Tag p={[560 + i * 200 + 100, 440]} text="+2" bg={GRN} size={44} o={ease(f, c(0, 0.55 + 0.1 * i), 8)} />
          </g>
        ))}
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={100} y={130} w={1000} start={4} size={46}>Interior angles: consecutive ODD numbers of degrees. Largest possible number of sides?</Card>
      <div style={{ position: 'absolute', left: 160, top: 470, fontSize: 56, fontWeight: 900, color: PUR, ...fadeUp(f, 14) }}>…, 105°, 107°, 109°, …</div>
      <Countdown scene={scene} seconds={5} x={1480} y={600} tick={TICK} />
    </>
  );
};

const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const vals = range(18).map((i) => 2 * i + 1);
  const gb = (i: number) => ease(f, c(1, 0.1 + 0.03 * i), 10);
  const lift = (i: number) => 2 * ease(f, c(3, 0.45 + 0.012 * i), 14);
  const b19 = ease(f, c(2, 0.2), 10) * (1 - ease(f, c(2, 0.95), 10));
  const lifted = ease(f, c(3, 0.45), 14);
  return (
    <>
      <Eq x={960} y={125} start={c(0, 0.25)} out={c(1, 0.05)} size={56} tex={'180-\\text{odd}=\\text{odd}'} />
      <div style={{ position: 'absolute', left: 960, top: 215, display: 'flex', gap: 14, opacity: 1 - ease(f, c(1, 0), 8) }}>
        {['1', '3', '5', '7', '…'].map((t, i) => <NChip key={i} x={i * 120} y={0} t={t} kind="plain" start={c(0, 0.55 + 0.08 * i)} size={52} />)}
      </div>
      <Eq x={960} y={215} start={c(1, 0.35)} out={c(3, 0)} size={52} tex={'1+3+\\cdots+35=9\\times36=324'} />
      <Chip x={960} y={310} start={c(1, 0.55)} out={c(3, 0)} color={ORG} size={44}>18 turns</Chip>
      <Eq x={960} y={395} start={c(2, 0.45)} out={c(3, 0)} size={56} color={RED} tex={'324+37=361>360'} />
      <Chip x={960} y={485} start={c(2, 0.7)} out={c(3, 0)} color={RED} size={44}>1 too many</Chip>
      <Chip x={960} y={130} start={c(3, 0.08)} out={c(4, 0)} color={ORG} size={46}>at most 18 sides</Chip>
      <Eq x={960} y={225} start={c(3, 0.2)} out={c(4, 0)} size={56} tex={'360-324=36'} />
      <Eq x={960} y={315} start={c(3, 0.35)} out={c(4, 0)} size={56} color={OK} tex={'36\\div18=2'} />
      <Chip x={960} y={405} start={c(3, 0.55)} out={c(4, 0)} color={TEAL} size={44}>+2 keeps every turn odd</Chip>
      <Eq x={960} y={225} start={c(4, 0.05)} size={52} tex={'3+5+\\cdots+37=9\\times40=360'} />
      <Eq x={960} y={315} start={c(4, 0.3)} size={52} color={PUR} tex={'143^\\circ,145^\\circ,\\ldots,177^\\circ'} />
      <Badge x={1550} y={580} value="18" start={c(4, 0.45)} />
      <Chime start={Math.max(0, c(4, 1))} />
      <Stage>
        <BarRun vals={vals} grow={gb} extra={lift} />
        {b19 > 0 && <rect x={BX(19)} y={BY - 37 * PX} width={32} height={37 * PX} rx={4} fill="#c9cdd8" opacity={b19} />}
        {range(9).map((i) => <PairArc key={i} a={i + 1} b={18 - i} va={vals[i]} vb={vals[17 - i]} p={lin(f, c(1, 0.5 + 0.03 * i), c(1, 0.7 + 0.03 * i)) * (1 - lifted)} />)}
        <Lbl p={[BX(1) + 16, BY + 45]} text="1" size={48} o={ease(f, c(1, 0.3), 8) * (1 - lifted)} />
        <Lbl p={[BX(18) + 16, BY + 45]} text="35" size={48} o={ease(f, c(1, 0.6), 8) * (1 - lifted)} />
        <Lbl p={[BX(1) + 16, BY - 3 * PX - 36]} text="3" color={ORG} size={48} o={ease(f, c(4, 0.1), 8)} />
        <Lbl p={[BX(18) + 16, BY - 37 * PX - 36]} text="37" color={ORG} size={48} o={ease(f, c(4, 0.1), 8)} />
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const PC: Pt = [480, 390];
  const K = 0.78;
  const P = S16.map((p) => sp(PC, K, p));
  const HT = turns(P);
  const O: Pt = [1300, 390];
  let cum = -90;
  const fly = HT.map((t, i) => {
    const s1 = cum;
    cum += t.d;
    const s0 = t.a0 + 360 * Math.round((s1 - t.a0) / 360);
    return { s0, s1, d: t.d, i };
  });
  return (
    <>
      <MarkCard x={120} y={690} start={c(1, 0.15)} mark="X" mstart={c(1, 0.4)} w={800} size={44}>26 turns, 9° left</MarkCard>
      <MarkCard x={960} y={690} start={c(1, 0.5)} mark="V" mstart={c(1, 0.8)} w={850} size={44}>16 turns, 224° left, 14° each</MarkCard>
      <Stage>
        <path d={poly(P)} fill={C.card} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
        {fly.map(({ s0, s1, d, i }) => {
          const t = ease(f, c(0, 0.2 + 0.035 * i), 26);
          const r = 36 + (150 - 36) * t;
          const ap = lerp(P[i], O, t);
          const a0 = s0 + (s1 - s0) * t;
          const o = ease(f, c(0, 0.15 + 0.035 * i), 6);
          return <path key={i} d={wedge(ap, r, a0, d)} fill={i % 2 ? '#fbbf24' : ORG} stroke="#fff" strokeWidth={4} strokeLinejoin="round" opacity={o} />;
        })}
        <Lbl p={O} text="360°" size={64} o={ease(f, c(0, 0.85), 10)} />
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-turn': TurnWalk,
  'sol1-cap': Cap,
  'sol1-share': Share,
  'sol1-list': ListS,
  'sol2-pairs': PairsS,
  'sol2-solve': SolveS,
  traps: Traps,
  'variant-q': VarQ,
  try2: Pause2,
  'variant-a': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "9° Left Over!", the staircase of turns 1 to 26 (unlabelled) with nine loose blocks and "?". No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['9°', <span style={{ color: RED }}>Left Over!</span>]}>
    <svg viewBox="0 0 660 620" style={{ width: '100%', height: '100%' }}>
      {range(26).map((i) => <rect key={i} x={20 + i * 24} y={600 - (i + 1) * 15} width={20} height={(i + 1) * 15} rx={3} fill={ORG} />)}
      {range(9).map((j) => <rect key={j} x={30 + (j % 3) * 54} y={40 + Math.floor(j / 3) * 54} width={46} height={46} rx={8} fill={TEAL} />)}
      <Lbl p={[400, 150]} text="?" color={PUR} size={230} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
