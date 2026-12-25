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

export const SLUG = '2026-12-25-nine-angles-smallest-top';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = C.violet; // interior angle
const ORG = '#f59e0b'; // turn (exterior angle)
const GRN = '#0cc281'; // average
const OK = C.green;
const RED = C.red;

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

/** Turn at every corner of a clockwise polygon: incoming direction angle a0 (deg) and the turn d (deg). */
const turns = (P: Pt[]) =>
  P.map((p, i) => {
    const n = P.length;
    const a0 = deg(sub(p, P[(i + n - 1) % n]));
    const a1 = deg(sub(P[(i + 1) % n], p));
    return { a0, d: (((a1 - a0) % 360) + 360) % 360 };
  });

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

const CH = ['136°', '140°', '144°', '148°', '152°'];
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
const NX = (i: number, x0: number, pitch = 108) => x0 + i * pitch;


const winO = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// ---------- scenes ----------

// ---------- figures (exact corners from brief.md / verify.py --coords; y down, clockwise) ----------
const N9P: Pt[] = [[80.3, -257.1], [227.7, -150.1], [265.6, 28.6], [185.1, 193.8], [11.0, 257.1], [-167.0, 202.7], [-265.6, 44.9], [-243.1, -139.0], [-102.3, -257.1]];
const N9T = [36, 42, 38, 44, 37, 41, 39, 43, 40];
const WP: Pt[] = [[58.0, -233.3], [208.2, -153.4], [254.1, 6.7], [202.4, 165.7], [43.3, 233.3], [-132.6, 208.6], [-247.7, 66.5], [-254.1, -117.5], [-116.2, -233.3]];
const OP: Pt[] = [[91.7, -253.7], [245.6, -119.9], [256.5, 89.2], [118.5, 253.7], [-98.4, 246.1], [-252.9, 96.9], [-256.5, -112.2], [-110.0, -253.7]];
const OT = [41, 46, 43, 52, 42, 45, 47, 44];
const INS9 = N9T.map((t) => `${180 - t}°`);
const INS8 = OT.map((t) => `${180 - t}°`);

/** Turn labels outside a polygon (absolute corners P). */
const TL: React.FC<{ P: Pt[]; texts: string[]; off?: number; color?: string; o?: number | number[]; size?: number }> = ({ P, texts, off = 70, color = ORG, o = 1, size = 48 }) => {
  const cen: Pt = [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
  return <>{P.map((p, i) => <Lbl key={i} p={add(p, mul(unit(sub(p, cen)), off))} text={texts[i]} color={color} size={size} o={typeof o === 'number' ? o : o[i]} />)}</>;
};
/** The interior-angle wedge at corner i of absolute polygon P. */
const IW: React.FC<{ P: Pt[]; i: number; r?: number; color: string; o?: number }> = ({ P, i, r = 100, color, o = 1 }) => {
  if (o <= 0) return null;
  const n = P.length, a = P[i];
  const a0 = deg(sub(P[(i + 1) % n], a));
  const d = (((deg(sub(P[(i + n - 1) % n], a)) - a0) % 360) + 360) % 360;
  return <path d={wedge(a, r, a0, d)} fill={color} opacity={o} stroke="#fff" strokeWidth={3} strokeLinejoin="round" />;
};
const ab = (P: Pt[], c: Pt, k: number) => P.map((p) => sp(c, k, p));

/** Level tiles: dashed 140 line, each column shows only its difference from 140 in unit blocks (down = hollow). */
const Tiles: React.FC<{ x0: number; y0: number; pitch: number; bs: number; d: number[]; ly: number; o?: number; lo?: number; lab?: (i: number) => string; lsize?: number }> = ({ x0, y0, pitch, bs, d, ly, o = 1, lo = 1, lab, lsize = 48 }) => {
  if (o <= 0) return null;
  const bw = pitch * 0.7;
  return (
    <g opacity={o}>
      <line x1={x0 - pitch * 0.6} x2={x0 + (d.length - 1) * pitch + pitch * 0.6} y1={y0} y2={y0} stroke={C.ink} strokeWidth={4} strokeDasharray="14 10" />
      <Lbl p={[x0 - pitch * 0.6 + 52, y0 - 30]} text="140°" color={C.ink} size={44} />
      {d.map((v, i) => {
        const xi = x0 + i * pitch;
        const n = Math.ceil(Math.abs(v) - 1e-6);
        return (
          <g key={i}>
            {range(Math.max(0, n)).map((j) => {
              const h = Math.min(1, Math.abs(v) - j) * bs;
              return v > 0
                ? <rect key={j} x={xi - bw / 2} y={y0 - j * bs - h} width={bw} height={h} rx={5} fill={TEAL} stroke="#fff" strokeWidth={2} />
                : <rect key={j} x={xi - bw / 2} y={y0 + j * bs} width={bw} height={h} rx={5} fill="rgba(20,184,166,0.12)" stroke={TEAL} strokeWidth={3} strokeDasharray="8 6" />;
            })}
            <rect x={xi - bw / 2} y={y0 - 5} width={bw} height={10} rx={5} fill={PUR} />
            <Lbl p={[xi, ly]} text={lab ? lab(i) : String(140 + Math.round(v))} color={PUR} size={lsize} o={lo} />
          </g>
        );
      })}
    </g>
  );
};
/** Spread state: move m (1..4) takes m blocks from column 4-m to column 4+m. */
const spreadD = (f: number, st: number[]) =>
  range(9).map((i) => st.reduce((v, s, k) => v + (i === 5 + k ? (k + 1) : i === 3 - k ? -(k + 1) : 0) * ease(f, s, 14), 0));
const Brk: React.FC<{ a: number; b: number; y: number; text: string; bg: string; o: number }> = ({ a, b, y, text, bg, o }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <path d={`M ${a} ${y - 14} L ${a} ${y} L ${b} ${y} L ${b} ${y - 14}`} fill="none" stroke={bg} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      <Tag p={[(a + b) / 2, y + 40]} text={text} bg={bg} size={44} />
    </g>
  );

/** Turn tiles (HTML): one row of rounded tiles holding turn values. */
const TTiles: React.FC<{ texts: string[]; x: number; y: number; start: (i: number) => number; out?: number; glow?: number; gs?: number; gcol?: string; pitch?: number; grey?: number[] }> = ({ texts, x, y, start, out, glow, gs = 0, gcol = PUR, pitch = 120, grey = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {texts.map((t, i) => {
        const s = fadeUp(f, start(i), 10);
        const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 8));
        if (o <= 0) return null;
        const g = i === glow ? ease(f, gs, 10) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * pitch, top: y, width: 104, height: 88, boxSizing: 'border-box', background: grey.includes(i) ? '#c9cdd8' : ORG, color: '#fff', borderRadius: 22, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', outline: g > 0 ? `${9 * g}px solid ${gcol}` : undefined, transform: `${s.transform} scale(${1 + 0.1 * g})`, opacity: o }}>
            {t}
          </div>
        );
      })}
    </>
  );
};
const BigChip: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => <Chip x={x} y={y} start={start} color={OK} size={110}>{children}</Chip>;

/** A generic corner sketch: arriving side from the left, next side turned by T degrees. */
const Corner: React.FC<{ V: Pt; T: number; o: number; ins?: string; trn?: string }> = ({ V, T, o, ins, trn }) => {
  const e: Pt = [V[0] + 170 * Math.cos(rad(T)), V[1] + 170 * Math.sin(rad(T))];
  return (
    <g opacity={o}>
      <Seg a={[V[0] - 190, V[1]]} b={V} color={C.ink} w={9} />
      <Seg a={V} b={[V[0] + 200, V[1]]} color={ORG} w={6} dash="12 8" />
      <Seg a={V} b={e} color={C.ink} w={9} />
      <path d={arcPath(V, 80, T, 180 - T)} fill="none" stroke={PUR} strokeWidth={11} strokeLinecap="round" />
      <path d={arcPath(V, 120, 0, T)} fill="none" stroke={ORG} strokeWidth={11} strokeLinecap="round" />
      {ins && <Lbl p={[V[0] - 20, V[1] + 150]} text={ins} color={PUR} size={48} />}
      {trn && <Lbl p={[V[0] + 175, V[1] + 40]} text={trn} color={ORG} size={48} />}
    </g>
  );
};

const poly = (P: Pt[]) => `M ${P.map((p) => `${p[0]} ${p[1]}`).join(' L ')} Z`;
const TealBlk: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => <rect x={x} y={y} width={w} height={h} rx={6} fill={TEAL} stroke="#fff" strokeWidth={3} />;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const PC: Pt = [540, 470], K = 1.1;
  const P = ab(N9P, PC, K);
  const g = ease(f, c(1, 0.05), 10);
  return (
    <>
      <Chip x={1000} y={210} start={4} color={PUR} size={52}>all different</Chip>
      <Card x={1000} y={400} w={820} start={c(1, 0.15)} size={62} border={PUR}>biggest angle: how small?</Card>
      <Stage>
        <PG pts={N9P} c={PC} k={K} sw={10}>
          {P.map((p, i) => <Ring key={i} p={p} t={lin(f, c(0, 0.08 + 0.085 * i), c(0, 0.08 + 0.085 * i) + 16)} color={PUR} />)}
          <IW P={P} i={0} r={110 + 10 * pulse(f, c(1, 0.3), c(1, 0.6))} color="rgba(123,97,255,0.55)" o={g} />
          <Lbl p={add(P[0], mul(unit(sub(PC, P[0])), 110))} text="?" color={PUR} size={90} o={g} />
        </PG>
      </Stage>
    </>
  );
};

const QTEXT = (c: (i: number, t?: number) => number) => (
  <>
    The <Mark on={c(0, 0.2)}>nine</Mark> interior angles of a <Mark on={c(0, 0.4)}>convex</Mark> polygon are all <Mark on={c(0, 0.6)}>whole numbers</Mark> of degrees, and <Mark on={c(0, 0.85)}>all different</Mark>.{' '}
    <Mark on={c(1, 0.1)}>What is the smallest possible value of the largest angle?</Mark>
  </>
);
const Question: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={100} y={130} w={1100} start={4} size={54}>{QTEXT(c)}</Card>
      <ChoiceRow x={100} y={640} start={c(0, 0.3)} size={62} sweep={c(2, 0.2)} />
      <Stage>
        <PG pts={N9P} c={[1560, 480]} k={0.62} sw={9} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const dart: Pt[] = ([[-170, 100], [-30, -130], [170, 100], [0, 20]] as Pt[]).map((p) => sp([960, 520], 1, p));
  const dO = ease(f, c(0, 0.1), 10) * (1 - ease(f, c(1, 0), 8));
  const A = ab(WP, [470, 540], 0.8), B = ab(N9P, [1390, 540], 0.8);
  const m = ease(f, c(1, 0.45), 12);
  return (
    <>
      <Card x={560} y={150} w={820} start={c(0, 0.3)} out={c(1, 0)} size={50} border={PUR}>convex: every angle &lt; 180°</Card>
      <Chip x={400} y={122} start={c(2, 0.15)} color={ORG} size={52}>largest angle → as small as possible</Chip>
      <Stage>
        <path d={poly(dart)} fill={C.card} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" opacity={dO} />
        <SvgX p={[960, 540]} s={80} o={ease(f, c(0, 0.5), 8) * (1 - ease(f, c(1, 0), 8))} />
        <PG pts={WP} c={[470, 540]} k={0.8} o={ease(f, c(1, 0.1), 12)} />
        <PG pts={N9P} c={[1390, 540]} k={0.8} o={ease(f, c(1, 0.1), 12)} />
        <IW P={A} i={0} r={80} color="rgba(123,97,255,0.6)" o={m} />
        <IW P={B} i={0} r={80} color="rgba(123,97,255,0.6)" o={m} />
        <Tag p={[A[0][0] + 20, A[0][1] - 62]} text="largest" bg={PUR} size={44} o={m} />
        <Tag p={[B[0][0] + 20, B[0][1] - 62]} text="largest" bg={PUR} size={44} o={m} />
      </Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 920, top: 98, width: 940, textAlign: 'center', fontSize: 46, fontWeight: 800, ...fadeUp(f, 6) }}>
        What is the smallest possible value of the largest angle?
      </div>
      <ChoiceRow y={244} start={10} x={920} size={44} />
      <Countdown scene={scene} seconds={5} x={1390} y={590} tick={TICK} />
      <Stage>
        <PG pts={N9P} c={[480, 470]} k={0.85} />
      </Stage>
    </>
  );
};

const Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const PC: Pt = [470, 470], K = 0.8;
  const P = ab(N9P, PC, K);
  const tri = range(7).map((i) => [P[0], P[i + 1], P[i + 2]]);
  const dip = pulse(f, c(4, 0.45), c(4, 0.85));
  const d = range(9).map((i) => (i === 2 ? -dip : i === 6 ? dip : 0));
  const to = ease(f, c(3, 0.45), 12);
  return (
    <>
      <Eq x={960} y={120} start={c(0, 0.3)} out={c(2, 0)} size={56} tex={'\\text{angle sum}=?'} />
      <Eq x={960} y={120} start={c(2, 0.45)} size={56} tex={'7\\times180^\\circ=1260^\\circ'} />
      <Eq x={960} y={215} start={c(3, 0.3)} size={56} tex={'1260^\\circ\\div9=140^\\circ'} />
      <MarkCard x={960} y={325} start={c(4, 0.1)} mark="X" mstart={c(4, 0.3)} w={560} size={52}>all equal</MarkCard>
      <Stage>
        <PG pts={N9P} c={PC} k={K} sw={8} />
        {range(6).map((j) => <Seg key={j} a={P[0]} b={P[j + 2]} color={PUR} w={5} o={ease(f, c(1, 0.12 + 0.1 * j), 8)} />)}
        {tri.map((t, i) => {
          const o = ease(f, c(1, 0.14 + 0.1 * i), 10);
          const cen: Pt = [(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3];
          return (
            <g key={i}>
              <path d={poly(t)} fill={i % 2 ? 'rgba(12,194,129,0.22)' : 'rgba(123,97,255,0.2)'} opacity={o} />
              <Lbl p={cen} text={String(i + 1)} size={48} color={C.ink} o={ease(f, c(1, 0.5 + 0.06 * i), 8)} />
            </g>
          );
        })}
        <Tiles x0={1010} y0={620} pitch={98} bs={30} d={d} ly={720} o={to} />
      </Stage>
    </>
  );
};

const Spread: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const st = [c(1, 0.4), c(2, 0.15), c(2, 0.35), c(2, 0.55)];
  const d = spreadD(f, st);
  const sh = ease(f, c(3, 0.03), 18);
  const pitch = 130 - 20 * sh, x0 = 330 - 180 * sh, y0 = 480;
  const X = (i: number) => x0 + i * pitch;
  const pin = ease(f, c(0, 0.5), 10);
  const P9 = ab(N9P, [1470, 470], 1.1);
  const dr = ease(f, c(3, 0.2), 40);
  return (
    <>
      <Eq x={x0 - 40} y={135} start={4} size={56} tex={'\\text{sum}=1260^\\circ'} />
      <div style={{ position: 'absolute', left: x0 + 440, top: 137 }}><Tick s={64} o={ease(f, c(1, 0.6), 10)} /></div>
      <Chip x={x0 + 560} y={141} start={c(3, 0.25)} color={OK} size={44}>largest: 144°, works</Chip>
      <Stage>
        <Tiles x0={x0} y0={y0} pitch={pitch} bs={36} d={d} ly={y0 + 4 * 36 + 70} />
        <Tag p={[X(4), y0 - 70]} text="stays" bg={PUR} size={40} o={pin} />
        {[0, 1, 2, 3].map((k) => <path key={k} d={`M ${X(3 - k)} ${y0 - 120} Q ${(X(3 - k) + X(5 + k)) / 2} ${y0 - 220 - 20 * k} ${X(5 + k)} ${y0 - 120}`} fill="none" stroke={TEAL} strokeWidth={6} strokeDasharray="4 12" strokeLinecap="round" opacity={win(f, st[k] - 4, st[k] + 30) * 0.8} />)}
        <Brk a={X(0) - 40} b={X(3) + 40} y={y0 + 4 * 36 + 118} text="4 down" bg={TEAL} o={ease(f, c(2, 0.78), 10)} />
        <Brk a={X(5) - 40} b={X(8) + 40} y={y0 + 4 * 36 + 118} text="4 up" bg={TEAL} o={ease(f, c(2, 0.78), 10)} />
        <PG pts={N9P} c={[1470, 470]} k={1.1} labels={INS9} ls={48} inw={88} draw={dr} lo={ease(f, c(3, 0.55), 12)} o={dr > 0 ? 1 : 0} />
      </Stage>
    </>
  );
};

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const X = (i: number) => 150 + i * 130;
  const cx = (i: number) => X(i) + 46;
  return (
    <>
      <Chip x={150} y={135} start={c(0, 0.55)} out={c(1, 0)} color={PUR} size={52}>largest = 143°?</Chip>
      {range(9).map((i) => <NChip key={`u${i}`} x={X(i)} y={200} t={String(144 - i)} kind="plain" start={c(2, 0.1 + 0.07 * i)} size={54} />)}
      {range(9).map((i) => <NChip key={`l${i}`} x={X(i)} y={400} t={String(143 - i)} kind="plain" start={c(1, 0.12 + 0.08 * i)} size={54} />)}
      {range(9).map((i) => <NChip key={`m${i}`} x={X(i)} y={400} t={String(143 - i)} kind="miss" start={c(3, 0.7)} size={54} />).slice(0, 1)}
      <Chip x={1330} y={216} start={c(2, 0.1)} color={PUR} size={40}>winning list</Chip>
      <Chip x={1330} y={416} start={c(1, 0.7)} color={TEAL} size={40}>biggest we can use</Chip>
      <Eq x={150} y={540} start={c(3, 0.2)} size={56} color={RED} tex={'1260-9=1251'} />
      <Chip x={720} y={548} start={c(3, 0.5)} color={RED} size={46}>9° short ✗</Chip>
      <Chip x={150} y={650} start={c(4, 0.1)} out={c(5, 0)} color={RED} size={44}>142, 141, … ✗ even shorter</Chip>
      <Chip x={150} y={740} start={c(4, 0.55)} out={c(5, 0)} color={PUR} size={50}>smallest possible largest angle = ?</Chip>
      <BigChip x={150} y={690} start={c(5, 0.15)}>144° · C</BigChip>
      <Confetti x={640} y={760} start={c(5, 0.3)} seed={11} />
      <Chime start={Math.max(0, c(5, 0.9))} />
      <Stage>
        {range(9).map((i) => <Tag key={i} p={[cx(i), 346]} text="−1" bg={TEAL} size={40} o={ease(f, c(2, 0.45 + 0.04 * i), 8)} />)}
      </Stage>
    </>
  );
};

const TurnS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const PC: Pt = [470, 470], K = 0.85;
  const P = ab(N9P, PC, K);
  const T = turns(P);
  const w0 = c(0, 0.12), w1 = c(0, 0.97);
  const q = lin(f, w0, w1);
  const e = Math.min(8, Math.floor(q * 9));
  const wp = lerp(P[e], P[(e + 1) % 9], q * 9 - e);
  const wa = deg(sub(P[(e + 1) % 9], P[e]));
  const reach = (j: number) => w0 + (w1 - w0) * ((j === 0 ? 9 : j) / 9);
  const O: Pt = [1350, 470];
  let cum = -90;
  const fly = T.map((t, i) => {
    const s1 = cum;
    cum += t.d;
    return { s0: t.a0 + 360 * Math.round((s1 - t.a0) / 360), s1, d: t.d, i };
  });
  const zo = winO(f, c(1, 0.12), c(2, 0));
  const co = ease(f, c(3, 0.0), 8);
  return (
    <>
      <Eq x={1000} y={700} start={c(1, 0.5)} out={c(2, 0)} size={56} tex={`${col(PUR, '\\text{angle}')}+${col(ORG, '\\text{turn}')}=180^\\circ`} />
      <Chip x={1000} y={720} start={c(2, 0.7)} out={c(3, 0)} color={ORG} size={48}>turns add to 360°</Chip>
      <Chip x={900} y={745} start={c(3, 0.55)} out={c(4, 0)} color={PUR} size={46}>largest angle ↔ smallest turn</Chip>
      <Chip x={900} y={740} start={c(4, 0.3)} color={ORG} size={48}>smallest turn → as big as possible</Chip>
      <Stage>
        <PG pts={N9P} c={PC} k={K} />
        {P.map((p, j) => {
          const n = T[j];
          const o = ease(f, reach(j), 8) * (1 - ease(f, c(2, 0.15), 10));
          const dir: Pt = [Math.cos(rad(n.a0)), Math.sin(rad(n.a0))];
          return (
            <g key={j} opacity={o}>
              <Seg a={p} b={add(p, mul(dir, 80))} color={ORG} w={6} dash="12 8" />
              <path d={arcPath(p, 60, n.a0, n.d)} fill="none" stroke={ORG} strokeWidth={11} strokeLinecap="round" />
            </g>
          );
        })}
        {q > 0 && q < 1 && (
          <g transform={`translate(${wp[0]} ${wp[1]}) rotate(${wa})`}>
            <path d="M -14 -20 L 30 0 L -14 20 Z" fill={ORG} stroke="#fff" strokeWidth={4} />
          </g>
        )}
        {fly.map(({ s0, s1, d, i }) => {
          const t = ease(f, c(2, 0.2 + 0.035 * i), 26);
          const r = 36 + (150 - 36) * t;
          const ap = lerp(P[i], O, t);
          const a0 = s0 + (s1 - s0) * t;
          const o = ease(f, c(2, 0.15), 6) * (1 - co);
          return <path key={i} d={wedge(ap, r, a0, d)} fill={i % 2 ? '#fbbf24' : ORG} stroke="#fff" strokeWidth={4} strokeLinejoin="round" opacity={o} />;
        })}
        <Lbl p={O} text="360°" size={64} o={ease(f, c(2, 0.85), 10) * (1 - co)} />
        <Corner V={[1250, 420]} T={60} o={zo} />
        <Corner V={[1060, 420]} T={30} o={ease(f, c(3, 0.1), 10) * (1 - ease(f, c(4, 0), 8))} />
        <Corner V={[1540, 420]} T={110} o={ease(f, c(3, 0.1), 10) * (1 - ease(f, c(4, 0), 8))} />
        <Lbl p={[1130, 620]} text="wide angle" color={PUR} size={46} o={ease(f, c(3, 0.2), 10) * (1 - ease(f, c(4, 0), 8))} />
        <Lbl p={[1130, 668]} text="small turn" color={ORG} size={46} o={ease(f, c(3, 0.3), 10) * (1 - ease(f, c(4, 0), 8))} />
        <Lbl p={[1610, 620]} text="narrow angle" color={PUR} size={46} o={ease(f, c(3, 0.3), 10) * (1 - ease(f, c(4, 0), 8))} />
        <Lbl p={[1610, 668]} text="big turn" color={ORG} size={46} o={ease(f, c(3, 0.4), 10) * (1 - ease(f, c(4, 0), 8))} />
      </Stage>
    </>
  );
};

const Squeeze: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const P = ab(N9P, [1520, 560], 0.6);
  const po = ease(f, c(4, 0.6), 12);
  return (
    <>
      <Eq x={100} y={135} start={c(0, 0.2)} out={c(1, 0)} size={56} tex={'360^\\circ\\div9=40^\\circ'} />
      <MarkCard x={100} y={240} start={c(0, 0.45)} mark="X" mstart={c(0, 0.6)} out={c(1, 0)} w={760} size={48}>all 40: not different</MarkCard>
      <Chip x={100} y={345} start={c(0, 0.78)} out={c(1, 0)} color={PUR} size={48}>smallest turn = 37?</Chip>
      <TTiles texts={range(9).map((i) => String(37 + i))} x={100} y={400} start={(i) => c(1, 0.12 + 0.07 * i)} out={c(3, 0)} glow={4} gs={c(2, 0.15)} />
      <TTiles texts={range(9).map((i) => String(36 + i))} x={100} y={400} start={(i) => c(3, 0.03 + 0.04 * i)} glow={4} gs={c(3, 0.25)} gcol={OK} />
      <Chip x={100} y={520} start={c(1, 0.75)} out={c(2, 0)} color={ORG} size={44}>at least</Chip>
      <Eq x={100} y={610} start={c(2, 0.3)} out={c(3, 0)} size={56} color={RED} tex={'9\\times41=369>360'} />
      <Chip x={100} y={710} start={c(2, 0.7)} out={c(3, 0)} color={RED} size={44}>38, 39, … ✗ even more</Chip>
      <Eq x={100} y={610} start={c(3, 0.3)} out={c(4, 0)} size={56} color={OK} tex={'9\\times40=360'} />
      <Chip x={100} y={520} start={c(4, 0.1)} color={OK} size={48}>smallest turn ≤ 36°</Chip>
      <Eq x={100} y={610} start={c(4, 0.4)} size={56} color={OK} tex={'180^\\circ-36^\\circ=144^\\circ'} />
      <Card x={100} y={720} w={1100} start={c(5, 0.3)} size={46} border={ORG}>many sides → use the turns: always 360°</Card>
      <Chime start={Math.max(0, c(4, 0.92))} />
      <Stage>
        <PG pts={N9P} c={[1520, 560]} k={0.6} o={po} />
        <TL P={P} texts={N9T.map((t) => `${t}°`)} off={66} size={48} o={po} />
      </Stage>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const PC: Pt = [1470, 600], K = 0.6;
  const P = ab(N9P, PC, K);
  const aO = 1 - ease(f, c(2, 0), 8);
  const dd = range(9);
  const eO = ease(f, c(5, 0.1), 10);
  const Ed = range(9).map((i) => (i - 4) * 3);
  return (
    <>
      <ChoiceRow x={100} y={128} start={4} hi={2} hs={0} size={52} />
      <MarkCard x={100} y={232} start={c(0, 0.2)} mark="X" mstart={c(0, 0.6)} out={c(2, 0)} w={760} size={52}>A: 180 − 44 = 136</MarkCard>
      <MarkCard x={100} y={232} start={c(2, 0.2)} mark="X" mstart={c(2, 0.6)} out={c(3, 0)} w={760} size={52}>B: 1260 ÷ 9 = 140</MarkCard>
      <Chip x={1150} y={230} start={c(2, 0.7)} out={c(3, 0)} color={RED} size={48}>all different?</Chip>
      <MarkCard x={100} y={232} start={c(3, 0.2)} mark="X" mstart={c(3, 0.6)} out={c(5, 0)} w={760} size={52}>D: 140, 141, … 148</MarkCard>
      <Eq x={1230} y={420} start={c(4, 0.15)} out={c(5, 0)} size={52} color={RED} tex={'1260+36=1296'} />
      <Chip x={1230} y={520} start={c(4, 0.55)} out={c(5, 0)} color={RED} size={46}>36° too big</Chip>
      <MarkCard x={100} y={232} start={c(5, 0.2)} mark="X" mstart={c(5, 0.6)} w={760} size={52}>E: 3° apart → 152</MarkCard>
      <Eq x={1230} y={300} start={c(5, 0.55)} out={c(6, 0)} size={52} color={OK} tex={'\\text{sum}=1260^\\circ\\checkmark'} />
      <Eq x={1230} y={300} start={c(6, 0.1)} size={56} color={RED} tex={'152>144'} />
      {range(9).map((i) => <NChip key={i} x={100 + i * 120} y={745} t={String(136 + i)} kind="plain" start={c(6, 0.3 + 0.05 * i)} size={48} />)}
      <Chip x={1230} y={745} start={c(6, 0.7)} color={TEAL} size={44}>+1 each step</Chip>
      <Stage>
        <PG pts={N9P} c={PC} k={K} o={aO} />
        <g opacity={ease(f, c(1, 0.1), 10) * aO}>
          <IW P={P} i={3} r={60} color="rgba(239,67,67,0.5)" />
          <IW P={P} i={0} r={60} color="rgba(33,196,93,0.5)" />
          <Seg a={P[3]} b={[1150, 750]} color={C.muted} w={4} />
          <Seg a={P[0]} b={[1150, 400]} color={C.muted} w={4} />
          <Tag p={[900, 750]} text={'turn 44° · angle 136°\nsmallest angle'} bg={RED} size={40} />
          <Tag p={[900, 400]} text={'turn 36° · angle 144°\nlargest angle'} bg={OK} size={40} />
        </g>
        <Tiles x0={190} y0={560} pitch={120} bs={30} d={dd.map(() => 0)} ly={640} o={win(f, c(2, 0.3), c(3, 0))} />
        <Tiles x0={190} y0={640} pitch={120} bs={30} d={dd} ly={700 + 70} lab={(i) => String(140 + i)} o={win(f, c(3, 0.3), c(5, 0))} />
        {dd.map((i) => <Lbl key={i} p={[190 + i * 120, 372]} text="↑" color={TEAL} size={56} o={ease(f, c(3, 0.5 + 0.04 * i), 8) * (1 - ease(f, c(5, 0), 8))} />)}
        <Tiles x0={190} y0={530} pitch={120} bs={10} d={Ed} ly={700} lab={(i) => String(128 + 3 * i)} o={eO} />
        {range(8).map((i) => <Tag key={i} p={[250 + i * 120, 374]} text="+3" bg={TEAL} size={36} o={ease(f, c(5, 0.35 + 0.05 * i), 8)} />)}
        <PG pts={WP} c={[1560, 520]} k={0.45} o={eO} />
      </Stage>
    </>
  );
};

const VarQ: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={100} y={150} w={1100} start={4} size={54}>
        The <Mark on={c(0, 0.3)}>eight</Mark> interior angles of a convex polygon are all whole numbers of degrees, and <Mark on={c(0, 0.7)}>all different</Mark>.{' '}
        <Mark on={c(1, 0.1)}>What is the smallest possible value of the largest angle?</Mark>
      </Card>
      <Chip x={1260} y={150} start={c(0, 0.5)} color={PUR} size={48}>8 angles, all different</Chip>
      <Stage>
        <PG pts={OP} c={[1560, 540]} k={0.8} />
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 150, width: 1000, fontSize: 54, fontWeight: 700, lineHeight: 1.35, background: C.card, borderRadius: 28, padding: '18px 30px', boxSizing: 'border-box', ...fadeUp(f, 4) }}>
        The eight interior angles of a convex polygon are all whole numbers of degrees, and all different. What is the smallest possible value of the largest angle?
      </div>
      <Countdown scene={scene} seconds={5} x={1480} y={470} tick={TICK} />
    </>
  );
};

const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const RY = 400;
  const cxT = (i: number) => 100 + i * 120 + 52;
  const stretch = ease(f, c(4, 0.15), 10);
  const last = f >= c(4, 0.15) + 36 ? '52' : '48';
  const P = ab(OP, [1500, 560], 1);
  const vo = ease(f, c(6, 0.1), 12);
  const arcs: [number, number][] = [[0, 7], [1, 6], [2, 5], [3, 4]];
  const pr = (a: number, b: number, k: number) => {
    const x1 = cxT(a), x2 = cxT(b);
    return <path key={k} d={`M ${x1} ${RY - 10} Q ${(x1 + x2) / 2} ${RY - 130 - 30 * (3 - k)} ${x2} ${RY - 10}`} fill="none" stroke={GRN} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lin(f, c(1, 0.45 + 0.1 * k), c(1, 0.6 + 0.1 * k))} opacity={1 - ease(f, c(2, 0.9), 8)} />;
  };
  return (
    <>
      <Eq x={100} y={135} start={c(0, 0.3)} out={c(1, 0)} size={56} tex={'360^\\circ\\div8=45^\\circ'} />
      <Chip x={100} y={240} start={c(0, 0.65)} out={c(1, 0)} color={ORG} size={48}>smallest turn &lt; 45°</Chip>
      <TTiles texts={range(8).map((i) => String(42 + i))} x={100} y={RY} start={(i) => c(1, 0.08 + 0.05 * i)} out={c(3, 0)} />
      <TTiles texts={range(8).map((i) => String(41 + i))} x={100} y={RY} start={(i) => c(3, 0.03 + 0.04 * i)} out={c(4, 0)} />
      <TTiles texts={range(8).map((i) => (i === 7 ? last : String(41 + i)))} x={100} y={RY} start={() => c(4, 0)} />
      <Chip x={1100} y={300} start={c(1, 0.9)} out={c(2, 0)} color={GRN} size={46}>4 pairs of 91</Chip>
      <Eq x={100} y={540} start={c(1, 0.5)} out={c(2, 0)} size={52} tex={'42+49=91'} />
      <Eq x={100} y={540} start={c(2, 0.2)} out={c(3, 0)} size={56} color={RED} tex={'4\\times91=364>360'} />
      <Chip x={100} y={640} start={c(2, 0.65)} out={c(3, 0)} color={RED} size={44}>43, 44, … ✗ even more</Chip>
      <Eq x={100} y={540} start={c(3, 0.3)} out={c(4, 0)} size={52} tex={'41+48=89'} />
      <Eq x={560} y={540} start={c(3, 0.5)} out={c(4, 0)} size={52} tex={'4\\times89=356'} />
      <Chip x={100} y={640} start={c(3, 0.8)} out={c(4, 0)} color={TEAL} size={44}>4° short</Chip>
      <Eq x={100} y={540} start={c(4, 0.5)} out={c(5, 0)} size={48} color={OK} tex={'41+42+43+44+45+46+47+52=360'} />
      <Chip x={100} y={540} start={c(5, 0.1)} color={ORG} size={52}>smallest turn = 41°</Chip>
      <Eq x={100} y={640} start={c(5, 0.5)} out={c(6, 0)} size={56} tex={'180^\\circ-41^\\circ=?'} />
      <BigChip x={100} y={640} start={c(6, 0.25)}>139°</BigChip>
      <Chime start={Math.max(0, c(6, 0.9))} />
      <Stage>
        {arcs.map(([a, b], k) => pr(a, b, k))}
        {range(4).map((k) => <TealBlk key={k} x={cxT(7) - 24} y={RY - 34 - k * 32} w={48} h={28} />).filter((_, k) => f >= c(4, 0.15) + 8 * k)}
        <g opacity={vo}>
          <PG pts={OP} c={[1500, 560]} k={1} labels={INS8} ls={48} inw={85} />
        </g>
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const st = [c(0, 0.35), c(0, 0.5), c(0, 0.65), c(0, 0.8)];
  const d = spreadD(f, st);
  return (
    <>
      <MarkCard x={120} y={690} start={c(1, 0.15)} mark="X" mstart={c(1, 0.4)} w={800} size={52}>143 ✗ 9° short</MarkCard>
      <MarkCard x={980} y={690} start={c(1, 0.55)} mark="V" mstart={c(1, 0.8)} w={800} size={52}>144 ✓ exact</MarkCard>
      <Stage>
        <Tiles x0={330} y0={330} pitch={130} bs={36} d={d} ly={330 + 144 + 60} />
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-sum': Sum,
  'sol1-spread': Spread,
  'sol1-proof': Proof,
  'sol2-turn': TurnS,
  'sol2-squeeze': Squeeze,
  traps: Traps,
  variant: VarQ,
  try2: Pause2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Shrink the Biggest!", the 9-gon with P0's angle wedge in orange and one "?". No values.
export const Thumb: React.FC = () => {
  const P = ab(N9P, [330, 360], 1);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Shrink the', <span style={{ color: RED }}>Biggest!</span>]}>
      <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
        <path d={poly(P)} fill={C.card} stroke={C.ink} strokeWidth={16} strokeLinejoin="round" />
        <IW P={P} i={0} r={150} color={ORG} />
        <Lbl p={add(P[0], mul(unit(sub([330, 360], P[0])), 78))} text="?" color="#fff" size={110} />
        {[[[-170, -80], [-80, -30]], [[160, -90], [95, -25]]].map(([u, v], i) => {
          const A: Pt = [P[0][0] + u[0], P[0][1] + u[1]], B: Pt = [P[0][0] + v[0], P[0][1] + v[1]];
          const d = unit(sub(B, A)), n: Pt = [-d[1], d[0]];
          return (
            <g key={i}>
              <Seg a={A} b={B} color={C.ink} w={14} />
              <path d={`M ${B[0] + d[0] * 26} ${B[1] + d[1] * 26} L ${B[0] + n[0] * 22} ${B[1] + n[1] * 22} L ${B[0] - n[0] * 22} ${B[1] - n[1] * 22} Z`} fill={C.ink} />
            </g>
          );
        })}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
