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

export const SLUG = '2026-12-25-angles-equal-steps';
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

const CH = ['16', '18', '20', '24', '26'];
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

/** One number chip. kind: good (green), miss (red), grey (struck out), plain (purple). */
const NChip: React.FC<{ x: number; y: number; t: string; kind?: 'good' | 'miss' | 'grey' | 'plain'; start: number; out?: number; size?: number; ring?: number; sc?: number }> = ({ x, y, t, kind = 'good', start, out, size = 54, ring = 0, sc = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (o <= 0) return null;
  const bg = kind === 'good' ? OK : kind === 'miss' ? RED : kind === 'plain' ? PUR : '#c9cdd8';
  return (
    <div style={{ position: 'absolute', left: x, top: y, minWidth: 92, boxSizing: 'border-box', textAlign: 'center', background: bg, color: '#fff', borderRadius: 20, padding: '4px 14px', fontSize: size, fontWeight: 900, outline: ring > 0 ? `${8 * ring}px solid ${PUR}` : undefined, transform: `${s.transform} scale(${sc})`, opacity: o, textDecoration: kind === 'grey' ? 'line-through' : undefined }}>
      {t}
    </div>
  );
};
const TRAYX = 1260;
const NX = (i: number, x0: number, pitch = 108) => x0 + i * pitch;


const winO = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));


// ---------- geometry (px offsets from the centre, y down, clockwise; see brief.md and verify.py --coords) ----------
const HEXP: Pt[] = [[202, -220], [227, 72], [78, 249], [-168, 183], [-230, 10], [-169, -220]];
const HEXT = [85, 45, 65, 55, 35, 75]; // turn at each corner; inside = 180 - turn
const HINS = HEXT.map((t) => `${180 - t}°`);
const G18: Pt[] = [[87, -260], [162, -204], [230, -146], [255, -52], [268, 35], [230, 125], [181, 197], [96, 244], [12, 265], [-84, 250], [-165, 207], [-222, 141], [-261, 53], [-259, -34], [-236, -128], [-176, -192], [-99, -252], [-11, -260]];
const G18T = [37, 3, 35, 7, 31, 11, 27, 15, 23, 19, 21, 17, 25, 13, 29, 9, 33, 5];
const NON: Pt[] = [[133, -230], [225, -71], [238, 87], [111, 214], [-43, 241], [-198, 152], [-238, 0], [-191, -175], [-41, -230]];
const NONI = [120, 155, 130, 145, 140, 135, 150, 125, 160];
const STONE = '#9a8a72';

const poly = (P: Pt[]) => `M ${P.map((p) => `${p[0]} ${p[1]}`).join(' L ')} Z`;
const centroid = (P: Pt[]): Pt => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];

// ---------- bars (one orange bar per turn) ----------
const BX = (k: number) => 160 + (k - 1) * 40;
const BY = 780;
const Bars: React.FC<{ vals: number[]; grow: (i: number) => number; extra?: (i: number) => number; px?: number; o?: number; dim?: boolean }> = ({ vals, grow, extra, px = 8, o = 1, dim }) => (
  <g opacity={o}>
    {vals.map((v, i) => {
      const g = grow(i);
      if (g <= 0) return null;
      const h = v * px * g;
      const e = extra ? extra(i) * px : 0;
      return (
        <g key={i}>
          <rect x={BX(i + 1)} y={BY - h} width={32} height={h} rx={4} fill={dim ? '#c9cdd8' : ORG} />
          {e > 0 && <rect x={BX(i + 1)} y={BY - h - e} width={32} height={e} rx={4} fill={TEAL} stroke="#fff" strokeWidth={2} />}
        </g>
      );
    })}
    <line x1={140} y1={BY + 3} x2={BX(vals.length) + 52} y2={BY + 3} stroke={C.line} strokeWidth={6} strokeLinecap="round" />
  </g>
);
const PairArc: React.FC<{ a: number; b: number; va: number; vb: number; p: number; px?: number }> = ({ a, b, va, vb, p, px = 8 }) => {
  if (p <= 0) return null;
  const x1 = BX(a) + 16, y1 = BY - va * px - 12, x2 = BX(b) + 16, y2 = BY - vb * px - 12;
  const ch = Math.hypot(x2 - x1, y2 - y1);
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - ch * 0.3;
  return <path d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`} fill="none" stroke={GRN} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={0.9} />;
};
const TealBlk: React.FC<{ x: number; y: number; w: number; h: number; o?: number }> = ({ x, y, w, h, o = 1 }) => <rect x={x} y={y} width={w} height={h} rx={Math.min(6, h / 2)} fill={TEAL} stroke="#fff" strokeWidth={3} opacity={o} />;
/** A bracket over bars a..b (1-based) at height y with a label. */
const Brace: React.FC<{ a: number; b: number; y: number; text: string; o: number }> = ({ a, b, y, text, o }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <path d={`M ${BX(a)} ${y + 20} V ${y} H ${BX(b) + 32} V ${y + 20}`} fill="none" stroke={ORG} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      <Lbl p={[(BX(a) + BX(b) + 32) / 2, y - 38]} text={text} color={ORG} size={52} />
    </g>
  );

/** The meter that fills toward 360 (x 160 to 1160); red beyond the line. */
const Meter: React.FC<{ val: number; o?: number }> = ({ val, o = 1 }) => {
  const w = (v: number) => (v / 360) * 1000;
  return (
    <g opacity={o}>
      <rect x={160} y={140} width={1000} height={46} rx={23} fill={C.line} />
      <rect x={160} y={140} width={Math.max(0.01, w(Math.min(val, 360)))} height={46} rx={23} fill={ORG} />
      {val > 360 && <rect x={1160} y={140} width={w(val - 360)} height={46} rx={4} fill={RED} />}
      <line x1={1160} y1={120} x2={1160} y2={206} stroke={C.ink} strokeWidth={8} />
      <Lbl p={[1160, 96]} text="360°" size={50} />
    </g>
  );
};

type Row = { c: string[]; s: number; st?: 'bad' | 'ok' | 'plain'; g?: number };
/** A small table (heads + rows). A row fades up at `s`, turns grey at `g`. */
const Table: React.FC<{ x: number; y: number; w: number[]; heads: string[]; rows: Row[]; size?: number; out?: number; hs: number }> = ({ x, y, w, heads, rows, size = 46, out, hs }) => {
  const f = useCurrentFrame();
  const oo = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (oo <= 0) return null;
  const line = (cells: string[], top: number, color: string, sz: number, o: number, key: string, bg?: string, tr?: string) => (
    <div key={key} style={{ position: 'absolute', left: 0, top, display: 'flex', opacity: o, transform: tr, background: bg, borderRadius: 16 }}>
      {cells.map((t, i) => (
        <div key={i} style={{ width: w[i], textAlign: 'center', fontSize: sz, fontWeight: 900, color, whiteSpace: 'nowrap', padding: '4px 0' }}>{t}</div>
      ))}
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: oo }}>
      {line(heads, 0, C.muted, size * 0.82, ease(f, hs, 10), 'h')}
      {rows.map((r, i) => {
        const s = fadeUp(f, r.s, 12);
        const gr = r.g === undefined ? 0 : ease(f, r.g, 10);
        const color = r.st === 'bad' ? RED : r.st === 'ok' ? OK : C.ink;
        return line(r.c, 62 + i * 62, color, size, (s.opacity as number) * (1 - 0.6 * gr), 'r' + i, r.st === 'ok' ? 'rgba(33,196,93,0.12)' : undefined, s.transform as string);
      })}
    </div>
  );
};

/** A generic dots-and-labels polygon: stroke + draw + corner dots + optional outside / inside labels. */
const Gon: React.FC<{ pts: Pt[]; c: Pt; k: number; draw?: number; dots?: (i: number) => number; out?: (i: number) => string | null; outColor?: string; outSize?: number; inn?: (i: number) => string | null; innO?: (i: number) => number; outO?: (i: number) => number; ls?: number }> = ({
  pts, c, k, draw = 1, dots, out, outColor = ORG, outSize = 42, inn, innO, outO, ls = 40,
}) => {
  const P = pts.map((p) => sp(c, k, p));
  const cen = centroid(P);
  if (draw <= 0) return null;
  return (
    <g>
      <path d={poly(P)} fill={draw >= 1 ? C.card : 'none'} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" pathLength={1} strokeDasharray={draw >= 1 ? undefined : 1} strokeDashoffset={draw >= 1 ? undefined : 1 - draw} />
      {dots && P.map((p, i) => (dots(i) > 0 ? <circle key={i} cx={p[0]} cy={p[1]} r={9 * dots(i)} fill={C.ink} /> : null))}
      {out && P.map((p, i) => <Lbl key={'o' + i} p={add(p, mul(unit(sub(p, cen)), 50))} text={out(i) ?? ''} color={outColor} size={outSize} o={outO ? outO(i) : 1} />)}
      {inn && P.map((p, i) => <Lbl key={'n' + i} p={add(p, mul(unit(sub(cen, p)), 74))} text={inn(i) ?? ''} color={PUR} size={ls} o={innO ? innO(i) : 1} />)}
    </g>
  );
};

/** A small castle wall: a stone outline with a round tower on every corner. */
const Castle: React.FC<{ pts: Pt[]; c: Pt; k: number; towers: (i: number) => number; labels?: string[]; lo?: number }> = ({ pts, c, k, towers, labels, lo = 1 }) => {
  const P = pts.map((p) => sp(c, k, p));
  const cen = centroid(P);
  return (
    <g>
      <path d={poly(P)} fill="#efe6d4" stroke={STONE} strokeWidth={26 * k} strokeLinejoin="round" />
      <path d={poly(P)} fill="none" stroke="#c7b99c" strokeWidth={7 * k} strokeDasharray={`${28 * k} ${20 * k}`} strokeLinejoin="round" />
      {P.map((p, i) => {
        const s = towers(i);
        return s > 0 ? (
          <g key={i} transform={`translate(${p[0]} ${p[1]}) scale(${s * k})`}>
            <circle r={36} fill="#cfc1a3" stroke="#7a6b52" strokeWidth={8} />
            <circle r={15} fill="#8a7a60" />
          </g>
        ) : null;
      })}
      {labels && P.map((p, i) => <Lbl key={'l' + i} p={add(p, mul(unit(sub(cen, p)), 100 * k))} text={labels[i]} color={PUR} size={56 * Math.max(k, 0.85)} o={lo} />)}
    </g>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const HC0: Pt = [560, 480];
  return (
    <>
      <Chip x={1120} y={170} start={c(1, 0.5)} color={PUR} size={56}>corners = ?</Chip>
      <Stage>
        <Castle pts={HEXP} c={HC0} k={1} towers={(i) => pop(f, 8 + i * 9)} />
        {range(6).map((i) => {
          const h = (i + 1) * 58;
          const o = ease(f, c(1, 0.1 + 0.07 * i), 10);
          return <rect key={i} x={1120 + i * 110} y={760 - h} width={100} height={h} rx={8} fill={PUR} opacity={o * (0.45 + 0.1 * i)} />;
        })}
        {range(5).map((i) => (
          <Tag key={i} p={[1175 + i * 110 + 55, 760 - (i + 1) * 58 - 56]} text="+" bg={GRN} size={40} o={ease(f, c(1, 0.3 + 0.07 * i), 10)} />
        ))}
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Card x={100} y={130} w={1150} start={4} size={50}>
        The interior angles of a convex polygon, measured in degrees, are all <Mark on={c(0, 0.6)}>integers</Mark> and form an <Mark on={c(1, 0.2)}>arithmetic sequence</Mark> with a{' '}
        <Mark on={c(1, 0.6)}>nonzero common difference</Mark>. <Mark on={c(2, 0.15)}>What is the greatest possible number of sides?</Mark>
      </Card>
      <ChoiceRow x={100} y={680} start={c(0, 0.5)} size={58} />
      <Chip x={1290} y={150} start={c(0, 0.65)} out={c(1, 0)} color={PUR} size={40}>integers = whole numbers</Chip>
      <Stage>
        <PG pts={HEXP} c={[1560, 520]} k={0.62} sw={9} o={ease(f, 8, 12)} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const PC: Pt = [500, 560];
  const K = 0.9;
  const P = HEXP.map((p) => sp(PC, K, p));
  const cen = centroid(P);
  const lab = (i: number): Pt => add(P[i], mul(unit(sub(cen, P[i])), 84));
  const order = range(6).sort((a, b) => HEXT[b] - HEXT[a]);
  const CX = (j: number) => 1030 + j * 150;
  const st = (j: number) => c(0, 0.3 + 0.07 * j);
  const dart: Pt[] = ([[-110, 70], [0, -90], [110, 70], [0, 10]] as Pt[]).map((p) => sp([1230, 660], 1, p));
  const dartO = ease(f, c(2, 0.1), 10) * (1 - ease(f, c(3, 0), 8));
  return (
    <>
      <Chip x={1000} y={330} start={c(0, 0.55)} out={c(1, 0.3)} color={TEAL} size={38}>any order around the shape is fine</Chip>
      <Chip x={1000} y={330} start={c(1, 0.6)} color={ORG} size={44}>step ≠ 0</Chip>
      <Card x={1000} y={430} w={850} start={c(2, 0.45)} out={c(3, 0)} size={46} border={PUR}>convex: every angle &lt; 180°</Card>
      <Chip x={1000} y={640} start={c(3, 0.15)} color={PUR} size={46}>step: +1, +2, +3, …</Chip>
      <Chip x={1000} y={740} start={c(3, 0.55)} color={PUR} size={46}>most sides = ?</Chip>
      <Stage>
        <PG pts={HEXP} c={PC} k={K} labels={HINS} lo={range(6).map((i) => (f < st(order.indexOf(i)) ? 1 : 0))} />
        {order.map((ci, j) => {
          const e = ease(f, st(j), 22);
          const p = lerp(lab(ci), [CX(j), 250], e);
          return <Lbl key={j} p={p} text={HINS[ci]} color={PUR} size={52} o={f >= st(j) ? 1 : 0} />;
        })}
        {range(5).map((i) => {
          const o = ease(f, c(1, 0.12 + 0.07 * i), 8);
          return (
            <g key={i} opacity={o}>
              <path d={`M ${CX(i) + 44} 205 Q ${CX(i) + 75} 160 ${CX(i + 1) - 44} 205`} fill="none" stroke={GRN} strokeWidth={6} strokeLinecap="round" />
              <Tag p={[CX(i) + 75, 140]} text="+10" bg={GRN} size={40} />
            </g>
          );
        })}
        <path d={poly(dart)} fill={C.card} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" opacity={dartO} />
        <SvgX p={[1230, 660]} s={70} o={dartO} />
      </Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 920, top: 110, width: 940, textAlign: 'center', fontSize: 44, fontWeight: 800, ...fadeUp(f, 6) }}>
        What is the greatest possible number of sides?
      </div>
      <ChoiceRow y={250} start={10} x={990} />
      <Countdown scene={scene} seconds={5} x={1390} y={600} tick={TICK} />
      <Stage>
        <PG pts={HEXP} c={[500, 480]} labels={HINS} />
      </Stage>
    </>
  );
};

const TurnWalk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const HC1: Pt = [520, 480];
  const HP = HEXP.map((p) => sp(HC1, 1, p));
  const HT = turns(HP);
  const n = 6;
  const w0 = c(0, 0.12), w1 = c(0, 0.97);
  const q = lin(f, w0, w1);
  const e = Math.min(n - 1, Math.floor(q * n));
  const wp = lerp(HP[e], HP[(e + 1) % n], q * n - e);
  const wa = deg(sub(HP[(e + 1) % n], HP[e]));
  const reach = (j: number) => w0 + (w1 - w0) * ((j === 0 ? n : j) / n);
  const V: Pt = [1450, 400];
  const T0 = 35; // the 145° corner: turn 35
  const rayEnd: Pt = [V[0] + 300 * Math.cos(rad(T0)), V[1] + 300 * Math.sin(rad(T0))];
  const zo = winO(f, c(1, 0.12), c(2, 0));
  const rowsO = winO(f, c(2, 0.0), c(3, 0.02));
  const CXr = (i: number) => 1120 + i * 128;
  const O: Pt = [1400, 400];
  let cum = -90;
  const fly = HT.map((t, i) => {
    const s1 = cum;
    cum += t.d;
    const s0 = t.a0 + 360 * Math.round((s1 - t.a0) / 360);
    return { s0, s1, d: t.d, i };
  });
  const circO = ease(f, c(3, 0.7), 10);
  const k145 = HEXT.indexOf(35);
  return (
    <>
      <Eq x={1000} y={730} start={c(1, 0.5)} size={56} out={c(2, 0)} tex={`${col(PUR, '145^\\circ')}+${col(ORG, '35^\\circ')}=180^\\circ`} />
      <Eq x={880} y={650} start={c(3, 0.6)} size={50} tex={'35+45+55+65+75+85=360'} />
      <Chip x={1000} y={745} start={c(3, 0.8)} out={c(4, 0)} color={ORG} size={44}>turns add to 360°</Chip>
      <Chip x={1000} y={745} start={c(4, 0.25)} color={ORG} size={44}>every turn ≥ 1°</Chip>
      <Stage>
        <PG pts={HEXP} c={HC1} labels={HINS} lo={0.85}>
          {HP.map((p, j) => {
            const nn = HT[j];
            const o = ease(f, reach(j), 8) * (1 - ease(f, c(3, 0.1), 10));
            const dir = unit([Math.cos(rad(nn.a0)), Math.sin(rad(nn.a0))]);
            return (
              <g key={j} opacity={o}>
                <Seg a={p} b={add(p, mul(dir, 88))} color={ORG} w={6} dash="12 8" />
                <path d={arcPath(p, 64, nn.a0, nn.d)} fill="none" stroke={ORG} strokeWidth={11} strokeLinecap="round" />
              </g>
            );
          })}
          {q > 0 && q < 1 && (
            <g transform={`translate(${wp[0]} ${wp[1]}) rotate(${wa})`}>
              <path d="M -14 -20 L 30 0 L -14 20 Z" fill={ORG} stroke="#fff" strokeWidth={4} />
            </g>
          )}
          {zo > 0 && <circle cx={HP[k145][0]} cy={HP[k145][1]} r={26 + 6 * pulse(f, c(1, 0.2), c(1, 0.5))} fill="none" stroke={PUR} strokeWidth={8} opacity={zo} />}
        </PG>
        <g opacity={zo}>
          <Seg a={[1050, V[1]]} b={V} color={C.ink} w={9} />
          <Seg a={V} b={[1800, V[1]]} color={ORG} w={6} dash="12 8" />
          <Seg a={V} b={rayEnd} color={C.ink} w={9} />
          <path d={arcPath(V, 110, T0, 180 - T0)} fill="none" stroke={PUR} strokeWidth={11} strokeLinecap="round" />
          <path d={arcPath(V, 150, 0, T0)} fill="none" stroke={ORG} strokeWidth={11} strokeLinecap="round" />
          <Lbl p={[V[0] + 200 * Math.cos(rad(T0 + 72)), V[1] + 200 * Math.sin(rad(T0 + 72))]} text="145°" color={PUR} size={56} />
          <Lbl p={[V[0] + 245 * Math.cos(rad(14)), V[1] + 245 * Math.sin(rad(14)) + 6]} text="35°" color={ORG} size={52} />
        </g>
        <g opacity={rowsO}>
          <Lbl p={[1010, 210]} text="inside" color={PUR} size={44} />
          <Lbl p={[1010, 370]} text="turns" color={ORG} size={44} />
          {range(6).map((i) => (
            <g key={i}>
              <Lbl p={[CXr(i) + 40, 210]} text={`${95 + 10 * i}°`} color={PUR} size={48} o={ease(f, c(2, 0.04 + 0.04 * i), 8)} />
              <Lbl p={[CXr(i) + 40, 370]} text={`${85 - 10 * i}°`} color={ORG} size={48} o={ease(f, c(2, 0.4 + 0.06 * i), 8)} />
            </g>
          ))}
          <Tag p={[1370, 290]} text="+10 each" bg={PUR} size={40} o={ease(f, c(2, 0.3), 8)} />
          <Tag p={[1690, 290]} text="−10 each" bg={ORG} size={40} o={ease(f, c(2, 0.7), 8)} />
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

const StepsS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const A = range(26).map((i) => i + 1);
  const B = range(18).map((i) => 2 * i + 1);
  const D = range(16).map((i) => 3 * i + 1);
  const oA = 1 - ease(f, c(3, 0.05), 10);
  const oB = ease(f, c(3, 0.1), 10) * (1 - ease(f, c(5, 0.05), 10));
  const oD = ease(f, c(5, 0.1), 10);
  const vA = 351 * ease(f, c(1, 0.35), 60);
  const vB = 324 * ease(f, c(3, 0.35), 50);
  const vD = 376 * ease(f, c(5, 0.35), 50);
  const val = f < c(3, 0) ? vA : f < c(5, 0) ? vB : vD;
  return (
    <>
      <Eq x={1260} y={130} start={c(1, 0.3)} out={c(3, 0)} size={46} tex={'1+2+\\cdots+26'} />
      <Eq x={1260} y={205} start={c(1, 0.75)} out={c(3, 0)} size={46} tex={'=13\\times27'} />
      <Eq x={1260} y={280} start={c(2, 0.2)} out={c(3, 0)} size={46} tex={'=351'} />
      <Eq x={1260} y={355} start={c(2, 0.55)} out={c(3, 0)} size={46} color={RED} tex={'351+27=378>360'} />
      <Eq x={1260} y={130} start={c(3, 0.3)} out={c(5, 0)} size={46} tex={'1+3+\\cdots+35'} />
      <Eq x={1260} y={205} start={c(3, 0.7)} out={c(5, 0)} size={46} tex={'=9\\times36'} />
      <Eq x={1260} y={280} start={c(4, 0.2)} out={c(5, 0)} size={46} tex={'=324'} />
      <Eq x={1260} y={355} start={c(4, 0.5)} out={c(5, 0)} size={46} color={RED} tex={'324+37=361>360'} />
      <Eq x={1260} y={130} start={c(5, 0.25)} size={46} tex={'1+4+\\cdots+46'} />
      <Eq x={1260} y={205} start={c(5, 0.5)} size={46} tex={'=8\\times47'} />
      <Eq x={1260} y={280} start={c(5, 0.75)} size={46} color={RED} tex={'=376>360'} />
      <Table x={1260} y={430} w={[150, 300, 170]} heads={['step', 'smallest total', 'at most']} hs={c(2, 0.4)} rows={[
        { c: ['1', '351', '26'], s: c(2, 0.7) },
        { c: ['2', '324', '18'], s: c(4, 0.7) },
        { c: ['3', '330', '15'], s: c(5, 0.9), g: c(6, 0.3) },
        { c: ['4, 5, …', 'even fewer', ''], s: c(6, 0.15), g: c(6, 0.3) },
      ]} />
      <Stage>
        <Meter val={val} o={ease(f, 4, 10)} />
        <Bars vals={A} o={oA} grow={(i) => (i < 3 ? ease(f, c(0, 0.5 + 0.12 * i), 10) : ease(f, c(1, 0.05 + 0.02 * i), 12))} />
        {range(13).map((i) => <PairArc key={i} a={i + 1} b={26 - i} va={A[i]} vb={A[25 - i]} p={lin(f, c(1, 0.5 + 0.02 * i), c(1, 0.6 + 0.02 * i)) * oA} />)}
        <Bars vals={B} o={oB} grow={(i) => ease(f, c(3, 0.1 + 0.025 * i), 12)} />
        {range(9).map((i) => <PairArc key={i} a={i + 1} b={18 - i} va={B[i]} vb={B[17 - i]} p={lin(f, c(3, 0.5 + 0.03 * i), c(3, 0.6 + 0.03 * i)) * oB} />)}
        <Brace a={1} b={18} y={450} text="18 turns" o={ease(f, c(3, 0.45), 10) * oB} />
        <Bars vals={D} o={oD} dim={f > c(6, 0.3)} grow={(i) => ease(f, c(5, 0.1 + 0.03 * i), 12)} />
        <Brace a={1} b={16} y={365} text="16 turns" o={ease(f, c(5, 0.5), 10) * oD} />
        <Lbl p={[BX(1) + 16, BY + 45]} text="1" size={48} o={ease(f, c(0, 0.6), 8) * oA} />
        <Lbl p={[BX(2) + 16, BY + 45]} text="2" size={48} o={ease(f, c(0, 0.7), 8) * oA} />
        <Lbl p={[BX(3) + 16, BY + 45]} text="3" size={48} o={ease(f, c(1, 0.3), 8) * oA} />
        <Lbl p={[BX(26) + 16, BY + 45]} text="26" size={48} o={ease(f, c(1, 0.6), 8) * oA} />
        <Lbl p={[BX(1) + 16, BY + 45]} text="1" size={48} o={ease(f, c(3, 0.2), 8) * oB} />
        <Lbl p={[BX(2) + 16, BY + 45]} text="3" size={48} o={ease(f, c(3, 0.25), 8) * oB} />
        <Lbl p={[BX(18) + 16, BY + 45]} text="35" size={48} o={ease(f, c(3, 0.6), 8) * oB} />
        <Lbl p={[BX(1) + 16, BY + 45]} text="1" size={48} o={ease(f, c(5, 0.2), 8) * oD} />
        <Lbl p={[BX(2) + 16, BY + 45]} text="4" size={48} o={ease(f, c(5, 0.25), 8) * oD} />
        <Lbl p={[BX(16) + 16, BY + 45]} text="46" size={48} o={ease(f, c(5, 0.6), 8) * oD} />
        <Tag p={[BX(1) + 90, 690]} text="start small" bg={ORG} size={40} o={winO(f, c(0, 0.35), c(1, 0.1))} />
        <Tag p={[BX(5) + 40, 590]} text="small step" bg={GRN} size={40} o={winO(f, c(0, 0.65), c(1, 0.1))} />
      </Stage>
    </>
  );
};

const ShareS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const A = range(26).map((i) => i + 1);
  const blocksOut = ease(f, c(3, 0), 10);
  return (
    <>
      <Eq x={1260} y={300} start={c(0, 0.2)} out={c(3, 0)} size={56} tex={'360-351=9'} />
      <Eq x={160} y={230} start={c(2, 0.55)} out={c(3, 0)} size={56} color={RED} tex={'9<26'} />
      <Eq x={160} y={130} start={c(3, 0.2)} out={c(4, 0.85)} size={46} tex={'351-26=325,\\ 360-325=35'} />
      <Eq x={160} y={200} start={c(3, 0.55)} out={c(4, 0.85)} size={50} tex={'35=25\\times1+10'} />
      <Eq x={160} y={290} start={c(3, 0.75)} out={c(4, 0.85)} size={46} tex={'325-25=300,\\ 360-300=60'} />
      <Eq x={160} y={360} start={c(3, 0.9)} out={c(4, 0.85)} size={50} tex={'60=24\\times2+12'} />
      <Table x={1260} y={130} w={[170, 240, 190]} heads={['sides', 'left over', 'extra']} hs={c(3, 0.2)} rows={[
        { c: ['25', '35', '10 ✗'], s: c(3, 0.55), st: 'bad' },
        { c: ['24', '60', '12 ✗'], s: c(3, 0.9), st: 'bad' },
        { c: ['23', '84', '15 ✗'], s: c(4, 0.05), st: 'bad' },
        { c: ['22', '107', '19 ✗'], s: c(4, 0.2), st: 'bad' },
        { c: ['21', '129', '3 ✗'], s: c(4, 0.35), st: 'bad' },
        { c: ['20', '150', '10 ✗'], s: c(4, 0.5), st: 'bad' },
        { c: ['19', '170', '18 ✗'], s: c(4, 0.65), st: 'bad' },
      ]} />
      <Chip x={160} y={450} start={c(4, 0.8)} color={ORG} size={46}>step 1: can't beat 18 sides</Chip>
      <Stage>
        <Bars vals={A} grow={(i) => ease(f, 2 + i * 0.6, 10)} />
        <g opacity={1 - blocksOut}>
          <rect x={TRAYX} y={430} width={600} height={150} rx={26} fill={C.card} stroke={TEAL} strokeWidth={6} strokeDasharray="14 10" />
          <Lbl p={[TRAYX + 300, 470]} text="left over: 9" color={TEAL} size={48} o={ease(f, c(0, 0.15), 10)} />
          {range(9).map((j) => <TealBlk key={j} x={TRAYX + 30 + j * 60} y={510} w={44} h={44} o={ease(f, c(0, 0.3 + 0.05 * j), 8)} />)}
        </g>
        {A.map((v, i) => {
          const o = ease(f, c(1, 0.15 + 0.012 * i), 10) * (1 - blocksOut);
          const filled = i < 9 ? ease(f, c(2, 0.15 + 0.04 * i), 10) * (1 - blocksOut) : 0;
          const y = BY - v * 8 - 8;
          return (
            <g key={i}>
              {o > 0 && <rect x={BX(i + 1)} y={y} width={32} height={8} rx={2} fill="none" stroke={TEAL} strokeWidth={3} strokeDasharray="6 4" opacity={o} />}
              {filled > 0 && <rect x={BX(i + 1)} y={y} width={32} height={8} rx={2} fill={TEAL} opacity={filled} />}
            </g>
          );
        })}
        <rect x={BX(26)} y={BY - 26 * 8} width={32} height={26 * 8} rx={4} fill="#c9cdd8" opacity={ease(f, c(3, 0), 10)} />
        <rect x={BX(25)} y={BY - 25 * 8} width={32} height={25 * 8} rx={4} fill="#c9cdd8" opacity={ease(f, c(3, 0.75), 10)} />
        <Tag p={[640, 470]} text="+1 for everyone" bg={TEAL} size={44} o={winO(f, c(1, 0.3), c(2, 0.05))} />
        <SvgX p={[1000, 520]} s={80} o={ease(f, c(2, 0.7), 10) * (1 - ease(f, c(3, 0), 8))} />
      </Stage>
    </>
  );
};

const WinS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const B = range(18).map((i) => 2 * i + 1);
  const GC: Pt = [1500, 470];
  const GK = 0.92;
  const lift = (i: number) => 2 * ease(f, c(1, 0.2 + 0.015 * i), 14);
  const trayO = ease(f, c(0, 0.1), 10) * (1 - ease(f, c(2, 0), 10));
  const used = ease(f, c(1, 0.2), 30);
  const k0 = G18T.indexOf(37), k1 = G18T.indexOf(3);
  return (
    <>
      <Eq x={160} y={130} start={c(0, 0.25)} out={c(3, 0)} size={52} tex={'360-324=36'} />
      <Eq x={160} y={215} start={c(1, 0.1)} out={c(3, 0)} size={52} color={OK} tex={'36\\div18=2'} />
      <Eq x={160} y={300} start={c(2, 0.35)} out={c(3, 0)} size={50} tex={'3+5+\\cdots+37=9\\times40=360'} />
      <Eq x={160} y={130} start={c(3, 0.15)} out={c(4, 0.55)} size={52} tex={'180-37=143'} />
      <Eq x={160} y={215} start={c(3, 0.35)} out={c(4, 0.55)} size={52} tex={'180-3=177'} />
      <Chip x={160} y={300} start={c(3, 0.6)} out={c(4, 0.55)} color={OK} size={44}>all &lt; 180° ✓</Chip>
      <Chip x={160} y={170} start={c(4, 0.62)} color={OK} size={96}>18 · B</Chip>
      <Confetti x={400} y={220} start={c(4, 1)} seed={11} />
      <Chime start={Math.max(0, c(4, 1))} />
      <Stage>
        <Bars vals={B} grow={(i) => ease(f, 2 + i * 0.6, 10)} extra={lift} />
        <g opacity={trayO}>
          <rect x={TRAYX} y={420} width={600} height={250} rx={26} fill={C.card} stroke={TEAL} strokeWidth={6} strokeDasharray="14 10" />
          <Lbl p={[TRAYX + 300, 458]} text="left over: 36" color={TEAL} size={48} />
          {range(36).map((j) => <TealBlk key={j} x={TRAYX + 24 + (j % 12) * 48} y={490 + Math.floor(j / 12) * 52} w={40} h={42} o={j < 36 * (1 - used) ? ease(f, c(0, 0.3 + 0.012 * j), 8) : 0} />)}
        </g>
        <Tag p={[480, 420]} text="+2 for everyone" bg={TEAL} size={44} o={winO(f, c(1, 0.15), c(2, 0)) } />
        <Lbl p={[BX(1) + 16, BY - 3 * 8 - 40]} text="3" color={ORG} size={48} o={ease(f, c(2, 0.3), 8)} />
        <Lbl p={[BX(18) + 16, BY - 37 * 8 - 40]} text="37" color={ORG} size={48} o={ease(f, c(2, 0.3), 8)} />
        <Gon
          pts={G18} c={GC} k={GK} draw={ease(f, c(2, 0.15), 60)}
          dots={(i) => ease(f, c(2, 0.2 + 0.03 * i), 8)}
          out={(i) => `${G18T[i]}`} outO={(i) => ease(f, c(2, 0.3 + 0.035 * i), 8)}
        />
        <circle cx={sp(GC, GK, G18[k0])[0]} cy={sp(GC, GK, G18[k0])[1]} r={24} fill="none" stroke={PUR} strokeWidth={8} opacity={ease(f, c(3, 0.15), 8)} />
        <circle cx={sp(GC, GK, G18[k1])[0]} cy={sp(GC, GK, G18[k1])[1]} r={24} fill="none" stroke={PUR} strokeWidth={8} opacity={ease(f, c(3, 0.35), 8)} />
      </Stage>
    </>
  );
};

const BoxCell: React.FC<{ x: number; y: number; tex: string; start: number; lit?: number; w?: number }> = ({ x, y, tex, start, lit, w = 270 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 12);
  const on = lit === undefined ? 0 : ease(f, lit, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 110, boxSizing: 'border-box', background: C.card, borderRadius: 22, border: `7px solid ${on > 0.5 ? TEAL : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 20px rgba(30,40,80,0.07)', ...s }}>
      <Tex tex={tex} size={52} />
    </div>
  );
};

const PairsS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const top = ['a', 'a+d', '\\cdots', '\\ell-d', '\\ell'];
  const bot = ['\\ell', '\\ell-d', '\\cdots', 'a+d', 'a'];
  const X = (j: number) => 150 + j * 330;
  const cellsO = 1 - ease(f, c(3, 0), 10);
  const strip = [26, 25, 24, 23, 22, 21, 20, 19, 18];
  const good = [24, 20, 18];
  return (
    <>
      <Eq x={160} y={130} start={c(0, 0.2)} out={c(1, 0.05)} size={64} tex={'n\\text{ sides},\\ n\\text{ turns}'} />
      <div style={{ opacity: cellsO }}>
        {top.map((t, j) => <BoxCell key={j} x={X(j)} y={230} tex={t} start={c(1, 0.1 + 0.05 * j)} lit={c(2, 0.1 + 0.05 * j)} />)}
        {bot.map((t, j) => <BoxCell key={j} x={X(j)} y={400} tex={t} start={c(1, 0.45 + 0.05 * j)} lit={c(2, 0.1 + 0.05 * j)} />)}
        <Chip x={X(0)} y={160} start={c(1, 0.3)} color={PUR} size={36}>smallest</Chip>
        <Chip x={X(4) + 30} y={160} start={c(1, 0.3)} color={PUR} size={36}>largest</Chip>
        <Chip x={X(1) + 60} y={160} start={c(1, 0.55)} color={GRN} size={38}>+d</Chip>
        <Chip x={X(3) + 60} y={160} start={c(1, 0.55)} color={GRN} size={38}>+d</Chip>
        <Chip x={X(1) + 60} y={525} start={c(1, 0.8)} color={ORG} size={38}>−d</Chip>
        <Chip x={X(3) + 60} y={525} start={c(1, 0.8)} color={ORG} size={38}>−d</Chip>
        <Chip x={700} y={610} start={c(2, 0.3)} out={c(3, 0)} color={TEAL} size={40}>every column: same total</Chip>
        <Eq x={160} y={705} start={c(2, 0.55)} out={c(3, 0)} size={52} tex={'360+360=720'} />
        <Eq x={760} y={705} start={c(2, 0.8)} out={c(3, 0)} size={52} tex={'n\\times\\text{column total}=720'} />
      </div>
      <Eq x={160} y={130} start={c(3, 0.1)} size={56} tex={'n\\text{ divides }720'} />
      {strip.map((v, i) => <NChip key={v} x={150 + i * 190} y={270} t={`${v}`} kind={good.includes(v) ? 'good' : 'grey'} start={c(3, 0.3 + 0.03 * i)} size={56} />)}
      <Chip x={150} y={205} start={c(3, 0.45)} color={ORG} size={34}>limit</Chip>
      <Eq x={160} y={420} start={c(3, 0.55)} size={50} tex={'720=24\\times30'} />
      <Eq x={700} y={420} start={c(3, 0.7)} size={50} tex={'720=20\\times36'} />
      <Eq x={1240} y={420} start={c(3, 0.85)} size={50} tex={'720=18\\times40'} />
    </>
  );
};

const TestS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const Y = 330, X0 = 250, P = 230;
  const cs = [c(0, 0), c(4, 0), c(6, 0)];
  const ce = [c(4, 0), c(6, 0), 1e9];
  const co = (k: number) => ease(f, cs[k] + (k ? 0 : 2), 10) * (1 - (k < 2 ? ease(f, ce[k], 10) : 0));
  const avgs = [15, 18, 20];
  const px = (k: number, v: number) => X0 + 3 * P + (v - avgs[k]) * P;
  const Dot: React.FC<{ x: number; o: number }> = ({ x, o }) => <circle cx={x} cy={Y} r={26} fill={PUR} stroke="#fff" strokeWidth={5} opacity={o} />;
  const half = (k: number, a: number, b: number) => 0.5 + 0.5 * ease(f, a, b - a); // dot offset: 0.5 -> 1
  // case 0 dots slide at line 2; case 1 at line 5; case 2 sits at 1
  const off0 = f < c(2, 0.1) ? 0.5 : half(0, c(2, 0.1), c(2, 0.4));
  const off1 = f < c(5, 0.05) ? 0.5 : half(1, c(5, 0.05), c(5, 0.3));
  const offs = [off0, off1, 1];
  const e1 = [c(0, 0.2), c(4, 0.1), c(6, 0.1)];
  return (
    <>
      <Chip x={160} y={135} start={2} out={c(4, 0)} color={PUR} size={48}>24 sides</Chip>
      <Chip x={160} y={135} start={c(4, 0.05)} out={c(6, 0)} color={PUR} size={48}>20 sides</Chip>
      <Chip x={160} y={135} start={c(6, 0.05)} color={PUR} size={48}>18 sides</Chip>
      {/* case 0: 24 sides */}
      <Eq x={160} y={470} start={c(0, 0.25)} out={c(4, 0)} size={52} tex={'360\\div24=15'} />
      <Eq x={160} y={550} start={c(2, 0.5)} out={c(4, 0)} size={52} tex={'23\\times2=46'} />
      <Chip x={160} y={632} start={c(2, 0.3)} out={c(4, 0)} color={TEAL} size={40}>24 turns = 23 steps</Chip>
      <Eq x={980} y={470} start={c(3, 0.2)} out={c(4, 0)} size={52} tex={'46\\div2=23'} />
      <Eq x={980} y={550} start={c(3, 0.55)} out={c(4, 0)} size={52} color={RED} tex={'15-23=-8<0'} />
      {/* case 1: 20 sides */}
      <Eq x={160} y={470} start={c(4, 0.3)} out={c(6, 0)} size={52} tex={'360\\div20=18'} />
      <Eq x={160} y={550} start={c(5, 0.4)} out={c(6, 0)} size={52} tex={'19\\times2=38'} />
      <Chip x={160} y={632} start={c(5, 0.3)} out={c(6, 0)} color={TEAL} size={40}>20 turns = 19 steps</Chip>
      <Eq x={980} y={470} start={c(5, 0.6)} out={c(6, 0)} size={52} tex={'38\\div2=19'} />
      <Eq x={980} y={550} start={c(5, 0.8)} out={c(6, 0)} size={52} color={RED} tex={'18-19=-1<0'} />
      <Chip x={1380} y={632} start={c(5, 0.9)} out={c(6, 0)} color={RED} size={40}>so close</Chip>
      {/* case 2: 18 sides */}
      <Eq x={160} y={470} start={c(6, 0.25)} out={c(7, 0)} size={52} tex={'360\\div18=20'} />
      <Eq x={160} y={550} start={c(6, 0.45)} out={c(7, 0)} size={52} tex={'17\\times2=34'} />
      <Eq x={980} y={470} start={c(6, 0.6)} out={c(7, 0)} size={52} tex={'34\\div2=17'} />
      <Eq x={980} y={550} start={c(6, 0.78)} out={c(7, 0)} size={52} color={OK} tex={'20-17=3'} />
      <Chip x={1380} y={550} start={c(6, 0.82)} out={c(7, 0)} color={OK} size={44}>
        3 ✓
      </Chip>
      <Card x={160} y={470} w={1600} start={c(7, 0.2)} size={54} border={ORG}>Few numbers to test? Use the average.</Card>
      <Chip x={1330} y={110} start={c(6, 0.9)} color={OK} size={64}>18 · B</Chip>
      <Chime start={Math.max(0, c(6, 1))} />
      <Stage>
        {range(3).map((k) => {
          const o = co(k);
          const a = avgs[k];
          return (
            <g key={k} opacity={o}>
              <line x1={160} y1={Y} x2={1720} y2={Y} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
              {range(7).map((i) => {
                const v = a - 3 + i;
                return (
                  <g key={i}>
                    <line x1={px(k, v)} y1={Y - 16} x2={px(k, v)} y2={Y + 16} stroke={C.ink} strokeWidth={6} />
                    <Lbl p={[px(k, v), Y + 62]} text={`${v}`} size={44} color={C.muted} />
                  </g>
                );
              })}
              <path d={`M ${px(k, a) - 28} 245 L ${px(k, a) + 28} 245 L ${px(k, a)} 285 Z`} fill={GRN} />
              <Lbl p={[px(k, a), 205]} text={`average ${a}`} color={GRN} size={50} o={ease(f, e1[k], 10)} />
              <Dot x={px(k, a - offs[k])} o={ease(f, e1[k] + 4, 10)} />
              <Dot x={px(k, a + offs[k])} o={ease(f, e1[k] + 8, 10)} />
            </g>
          );
        })}
        {/* labels on the two middle dots */}
        <Tag p={[px(0, 14.5) - 20, 270]} text="12th" bg={ORG} size={34} o={winO(f, c(0, 0.55), c(1, 0.05))} />
        <Tag p={[px(0, 15.5) + 20, 270]} text="13th" bg={ORG} size={34} o={winO(f, c(0, 0.55), c(1, 0.05))} />
        <Lbl p={[px(0, 14.5) - 80, 270]} text="14½ ✗" color={RED} size={48} o={winO(f, c(1, 0.3), c(2, 0.1))} />
        <Lbl p={[px(0, 15.5) + 80, 270]} text="15½ ✗" color={RED} size={48} o={winO(f, c(1, 0.45), c(2, 0.1))} />
        <Lbl p={[px(1, 17.5) - 80, 270]} text="17½ ✗" color={RED} size={48} o={winO(f, c(4, 0.65), c(5, 0.05))} />
        <Lbl p={[px(1, 18.5) + 80, 270]} text="18½ ✗" color={RED} size={48} o={winO(f, c(4, 0.75), c(5, 0.05))} />
      </Stage>
    </>
  );
};

const TrapS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const dart: Pt[] = ([[-60, 40], [0, -50], [60, 40], [0, 5]] as Pt[]).map((p) => sp([1650, 560], 1, p));
  return (
    <>
      <ChoiceRow x={160} y={120} start={4} hi={1} hs={6} size={58} />
      {/* A */}
      <Chip x={160} y={300} start={c(0, 0.05)} out={c(1, 0)} color={PUR} size={48}>A · 16</Chip>
      <Eq x={160} y={400} start={c(0, 0.2)} out={c(1, 0)} size={52} tex={'15+16+\\cdots+30=360'} />
      <Chip x={160} y={500} start={c(0, 0.45)} out={c(1, 0)} color={ORG} size={44}>step 1, but only 16 sides</Chip>
      <Eq x={160} y={600} start={c(0, 0.65)} out={c(1, 0)} size={46} color={RED} tex={'17\\text{ turns: }207\\text{ left}, 3\\text{ extra}'} />
      <Eq x={160} y={680} start={c(0, 0.8)} out={c(1, 0)} size={46} color={RED} tex={'18\\text{ turns: }189\\text{ left}, 9\\text{ extra}'} />
      {/* C */}
      <Chip x={160} y={300} start={c(1, 0.05)} out={c(2, 0)} color={PUR} size={48}>C · 20</Chip>
      <Eq x={160} y={400} start={c(1, 0.2)} out={c(2, 0)} size={52} tex={'-1+1+3+\\cdots+37=360'} />
      <Chip x={160} y={500} start={c(1, 0.4)} out={c(2, 0)} color={ORG} size={44}>the first turn is −1°</Chip>
      <Eq x={160} y={600} start={c(1, 0.6)} out={c(2, 0)} size={52} color={RED} tex={'180-(-1)=181^\\circ'} />
      {/* D */}
      <Chip x={160} y={300} start={c(2, 0.05)} out={c(3, 0)} color={PUR} size={48}>D · 24</Chip>
      <Eq x={160} y={400} start={c(2, 0.2)} out={c(3, 0)} size={52} tex={'3.5+4.5+\\cdots+26.5=360'} />
      <Chip x={160} y={500} start={c(2, 0.4)} out={c(3, 0)} color={RED} size={44}>3½ is not a whole number</Chip>
      {/* E */}
      <Chip x={160} y={300} start={c(3, 0.05)} color={PUR} size={48}>E · 26</Chip>
      <Eq x={160} y={400} start={c(3, 0.2)} size={52} tex={'1+2+\\cdots+26=351'} />
      <Eq x={160} y={500} start={c(3, 0.45)} size={52} color={RED} tex={'360-351=9\\text{ short}'} />
      <Stage>
        <path d={poly(dart)} fill={C.card} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" opacity={winO(f, c(1, 0.6), c(2, 0))} />
        <SvgX p={[1650, 560]} s={50} o={winO(f, c(1, 0.65), c(2, 0))} />
      </Stage>
    </>
  );
};

const VarQ: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={160} y={220} w={1600} start={4} size={60}>
        Same rules, but every interior angle is also a <Mark on={c(0, 0.6)}>multiple of 5°</Mark>. <Mark on={c(1, 0.1)}>What is the greatest possible number of sides?</Mark>
      </Card>
      <Chip x={160} y={560} start={c(0, 0.65)} color={PUR} size={50}>multiple of 5°: 120°, 125°, 130°, …</Chip>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={100} y={130} w={1100} start={4} size={46}>Same rules, but every interior angle is also a multiple of 5°. Greatest possible number of sides?</Card>
      <div style={{ position: 'absolute', left: 120, top: 500, fontSize: 52, fontWeight: 900, color: ORG, ...fadeUp(f, 14) }}>Look for the smallest step you can use!</div>
      <Countdown scene={scene} seconds={5} x={1480} y={600} tick={TICK} />
    </>
  );
};

const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const S5 = range(11).map((i) => 5 * (i + 1));
  const S5b = range(9).map((i) => 5 * (i + 1));
  const S10 = range(8).map((i) => 10 * i + 5);
  const o1 = 1 - ease(f, c(4, 0), 10);
  const o2 = ease(f, c(4, 0.05), 10);
  const lift = (i: number) => 15 * ease(f, c(3, 0.45 + 0.02 * i), 16);
  const NC: Pt = [1520, 470];
  const nonO = ease(f, c(3, 0.3), 10) * (1 - ease(f, c(4, 0), 8));
  const b12 = winO(f, c(1, 0.6), c(2, 0));
  const nonCen = centroid(NON.map((p) => sp(NC, 0.95, p)));
  return (
    <>
      <Eq x={720} y={125} start={c(0, 0.25)} out={c(1, 0)} size={56} tex={'180=36\\times5'} />
      <Chip x={720} y={215} start={c(0, 0.55)} out={c(1, 0)} color={ORG} size={42}>smallest start 5, smallest step 5</Chip>
      <Eq x={720} y={130} start={c(1, 0.2)} out={c(2, 0)} size={52} tex={'5+10+\\cdots+55=330'} />
      <Chip x={720} y={220} start={c(1, 0.45)} out={c(2, 0)} color={ORG} size={42}>11 turns</Chip>
      <Eq x={720} y={310} start={c(1, 0.7)} out={c(2, 0)} size={52} color={RED} tex={'330+60=390>360'} />
      <Eq x={720} y={130} start={c(2, 0.15)} out={c(3, 0)} size={52} tex={'360-330=30'} />
      <Eq x={720} y={215} start={c(2, 0.35)} out={c(3, 0)} size={52} color={RED} tex={'11\\times5=55>30'} />
      <Eq x={720} y={300} start={c(2, 0.6)} out={c(3, 0)} size={52} tex={'10\\text{ turns: }360-275=85'} />
      <Eq x={720} y={385} start={c(2, 0.8)} out={c(3, 0)} size={52} color={RED} tex={'85\\div10\\text{ is not whole}'} />
      <Eq x={720} y={130} start={c(3, 0.1)} out={c(4, 0)} size={52} tex={'9\\text{ turns: }360-225=135'} />
      <Eq x={720} y={215} start={c(3, 0.3)} out={c(4, 0)} size={52} color={OK} tex={'135\\div9=15'} />
      <Chip x={720} y={305} start={c(3, 0.4)} out={c(4, 0)} color={TEAL} size={42}>15 is a multiple of 5 ✓</Chip>
      <Eq x={720} y={130} start={c(4, 0.15)} size={52} tex={'5+15+\\cdots+75=320'} />
      <Chip x={720} y={220} start={c(4, 0.35)} color={ORG} size={42}>step 10: 8 turns</Chip>
      <Eq x={720} y={310} start={c(4, 0.55)} size={52} color={RED} tex={'320+85=405>360'} />
      <Badge x={1500} y={560} value="9" start={c(4, 0.8)} />
      <Chime start={Math.max(0, c(4, 1))} />
      <Stage>
        <Bars vals={S5} px={6} o={f < c(2, 0.6) ? 1 : 0} grow={(i) => (i === 0 ? ease(f, c(0, 0.3), 10) : ease(f, c(1, 0.05 + 0.03 * i), 12))} />
        <Bars vals={S5.slice(0, 10)} px={6} o={f >= c(2, 0.6) && f < c(3, 0) ? 1 : 0} grow={() => 1} />
        <Bars vals={S5b} px={6} o={(f >= c(3, 0) ? 1 : 0) * o1} grow={() => 1} extra={lift} />
        {b12 > 0 && <rect x={BX(12)} y={BY - 60 * 6} width={32} height={60 * 6} rx={4} fill="#c9cdd8" opacity={b12} />}
        <Bars vals={S10} px={6} o={o2} grow={(i) => ease(f, c(4, 0.05 + 0.04 * i), 12)} />
        <Lbl p={[BX(1) + 16, BY - 20 * 6 - 40]} text="20" color={ORG} size={48} o={ease(f, c(3, 0.75), 8) * o1} />
        <Lbl p={[BX(9) + 16, BY - 60 * 6 - 40]} text="60" color={ORG} size={48} o={ease(f, c(3, 0.75), 8) * o1} />
        <g opacity={nonO}>
          <Gon pts={NON} c={NC} k={0.95} draw={ease(f, c(3, 0.3), 20)} dots={() => 1} out={(i) => `${180 - NONI[i]}`} outO={(i) => ease(f, c(3, 0.4 + 0.03 * i), 8)} outSize={40} />
        </g>
      </Stage>
    </>
  );
};

const RecapS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const PC: Pt = [480, 400];
  const K = 0.75;
  const P = G18.map((p) => sp(PC, K, p));
  const HT = turns(P);
  const O: Pt = [1300, 400];
  let cum = -90;
  const fly = HT.map((t, i) => {
    const s1 = cum;
    cum += t.d;
    const s0 = t.a0 + 360 * Math.round((s1 - t.a0) / 360);
    return { s0, s1, d: t.d, i };
  });
  return (
    <>
      <MarkCard x={120} y={700} start={c(1, 0.15)} mark="X" mstart={c(1, 0.4)} w={800} size={44}>step 1 → 16 sides</MarkCard>
      <MarkCard x={960} y={700} start={c(1, 0.5)} mark="V" mstart={c(1, 0.8)} w={850} size={44}>step 2 → 18 sides</MarkCard>
      <Stage>
        <Gon pts={G18} c={PC} k={K} dots={() => 1} />
        {fly.map(({ s0, s1, d, i }) => {
          const t = ease(f, c(0, 0.2 + 0.03 * i), 26);
          const r = 30 + (150 - 30) * t;
          const ap = lerp(P[i], O, t);
          const a0 = s0 + (s1 - s0) * t;
          const o = ease(f, c(0, 0.15 + 0.03 * i), 6);
          return <path key={i} d={wedge(ap, r, a0, d)} fill={i % 2 ? '#fbbf24' : ORG} stroke="#fff" strokeWidth={3} strokeLinejoin="round" opacity={o} />;
        })}
        <Lbl p={O} text="360°" size={64} o={ease(f, c(0, 0.88), 10)} />
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-turn': TurnWalk,
  'sol1-steps': StepsS,
  'sol1-share': ShareS,
  'sol1-win': WinS,
  'sol2-pairs': PairsS,
  'sol2-test': TestS,
  traps: TrapS,
  'variant-q': VarQ,
  try2: Pause2,
  'variant-a': VAns,
  recap: RecapS,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Max Corners?", the castle-wall hexagon with only its six inside angles. No turns, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Max', <span style={{ color: RED }}>Corners?</span>]}>
    <svg viewBox="0 0 660 620" style={{ width: '100%', height: '100%' }}>
      <Castle pts={HEXP} c={[330, 320]} k={1.08} towers={() => 1} labels={HINS} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
