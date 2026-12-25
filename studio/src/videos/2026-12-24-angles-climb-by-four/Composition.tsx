import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-angles-climb-by-four';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = C.violet; // interior angle
const ORG = '#f59e0b'; // turn (exterior angle)
const GRN = '#0cc281'; // average
const OK = C.green;
const RED = C.red;

// ---------- geometry (screen px, y down; exact corners, see verify.py polygon() and brief.md) ----------
const HEX: Pt[] = [[153, -246], [259, 46], [53, 246], [-200, 164], [-259, -74], [-115, -246]];
const HEXA = [110, 114, 118, 122, 126, 130];
const TRI: Pt[] = [[226, -195], [-36, 195], [-226, -195]];
const TRIA = [56, 60, 64];
const G12: Pt[] = [[108, -233], [240, -64], [206, 129], [64, 233], [-95, 222], [-202, 131], [-240, 14], [-222, -91], [-172, -165], [-113, -208], [-60, -227], [-20, -233]];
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
const HP = HEX.map((p) => sp(HC, 1, p));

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

const CH = ['6', '7', '8', '9', '12'];
const ChoiceRow: React.FC<{ y: number; start: number; hi?: number; hs?: number; x?: number; size?: number }> = ({ y, start, hi, hs = 0, x = 920, size = 52 }) => {
  const f = useCurrentFrame();
  const p = hi === undefined ? 0 : ease(f, hs, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {CH.map((c, i) => {
        const on = i === hi ? p : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 6, 10), background: on > 0 ? OK : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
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

// ---------- turn line ----------
const tx4 = (v: number) => 160 + (v + 10) * 22;
const tx8 = (v: number) => 160 + (v + 10) * 17.5;
const AXY = 520;

const TurnAxis: React.FC<{ tx: (v: number) => number; end: number; o?: number; zo?: number }> = ({ tx, end, o = 1, zo = 1 }) => (
  <g opacity={o}>
    <rect x={tx(-10)} y={440} width={tx(0) - tx(-10)} height={160} fill={RED} opacity={0.13 * zo} />
    <line x1={tx(-10)} y1={AXY} x2={tx(end)} y2={AXY} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
    <line x1={tx(0)} y1={430} x2={tx(0)} y2={610} stroke={C.ink} strokeWidth={9} opacity={zo} />
    <Lbl p={[tx(0), 655]} text="0" size={52} o={zo} />
    <Lbl p={[(tx(-10) + tx(0)) / 2, 475]} text="≤ 0" size={48} color={RED} o={zo} />
  </g>
);

const Dt: React.FC<{ x: number; start: number; color?: string; out?: number; label?: string; y?: number; ring?: number }> = ({ x, start, color = ORG, out, label, y = AXY, ring = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (p <= 0) return null;
  return (
    <g opacity={p}>
      {ring > 0 && <circle cx={x} cy={y} r={30 + 30 * (1 - ring)} fill="none" stroke={color} strokeWidth={8} opacity={ring} />}
      <circle cx={x} cy={y} r={18 * (0.5 + 0.5 * p)} fill={color} />
      {label && <Lbl p={[x, y - 62]} text={label} color={color} size={48} />}
    </g>
  );
};

const GLine: React.FC<{ x: number; start: number; label?: string; out?: number; y0?: number; y1?: number; ty?: number }> = ({ x, start, label, out, y0 = 430, y1 = 655, ty = 690 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (p <= 0) return null;
  return (
    <g opacity={p}>
      <line x1={x} y1={y0} x2={x} y2={y1} stroke={GRN} strokeWidth={8} strokeDasharray="14 9" strokeLinecap="round" />
      {label && <Tag p={[x, ty]} text={label} bg={GRN} size={48} />}
    </g>
  );
};

const Brk: React.FC<{ x0: number; x1: number; y: number; start: number; out?: number; color?: string }> = ({ x0, x1, y, start, out, color = C.ink }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (p <= 0) return null;
  const xe = x0 + (x1 - x0) * p;
  return (
    <g opacity={Math.min(1, p * 3) * (out === undefined ? 1 : 1 - ease(f, out, 8))}>
      <line x1={x0} y1={y} x2={xe} y2={y} stroke={color} strokeWidth={7} strokeLinecap="round" />
      <line x1={x0} y1={y - 16} x2={x0} y2={y + 16} stroke={color} strokeWidth={7} strokeLinecap="round" />
      <line x1={xe} y1={y - 16} x2={xe} y2={y + 16} stroke={color} strokeWidth={7} strokeLinecap="round" />
    </g>
  );
};

const winO = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// ---------- scenes ----------
const HLAB = HEXA.map((a) => `${a}°`);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const pl = pulse(f, c(1, 0.3), c(1, 0.6));
  return (
    <>
      <MarkCard x={1050} y={190} start={c(0, 0.1)} mark="V" mstart={c(0, 0.3)} w={420} size={62}>6 sides</MarkCard>
      <MarkCard x={1050} y={360} start={c(0, 0.66)} mark="X" mstart={c(0, 0.82)} w={420} size={62}>7 sides</MarkCard>
      <Stage>
        <PG pts={HEX} c={HC} labels={HLAB}>
          {range(5).map((i) => {
            const a = HP[i], b = HP[i + 1];
            const m = mid(a, b);
            const out = unit(sub(m, HC));
            const s = c(0, 0.06 + 0.11 * i);
            return (
              <g key={i}>
                <Hop a={add(a, mul(out, 38))} b={add(b, mul(out, 38))} p={ease(f, s, 10)} color={GRN} w={9} />
                <Tag p={add(m, mul(out, 92))} text="+4°" bg={GRN} size={44} o={ease(f, s + 4, 8)} />
              </g>
            );
          })}
        </PG>
        <Lbl p={[1260, 690]} text="?" color={PUR} size={230 + 30 * pl} o={ease(f, c(1, 0.1), 10)} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={120} y={130} w={1680} start={4} size={56}>
        The interior angles of a convex polygon are <Mark on={c(1, 0.3)}>whole numbers of degrees</Mark> that form an arithmetic sequence with{' '}
        <Mark on={c(2, 0.3)}>common difference 4°</Mark>. <Mark on={c(3, 0.1)}>How many different numbers of sides are possible?</Mark>
      </Card>
      <ChoiceRow x={120} y={560} start={c(3, 0.55)} size={80} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const CX = (i: number) => 1000 + i * 160;
  const dart: Pt[] = ([[-110, 70], [0, -90], [110, 70], [0, 10]] as Pt[]).map((p) => sp([1100, 640], 1, p));
  const d = `M ${dart.map((p) => p.join(' ')).join(' L ')} Z`;
  const boxO = ease(f, c(2, 0.15), 10);
  return (
    <>
      <Card x={920} y={370} w={940} start={c(1, 0.45)} size={46} border={PUR}>convex: every angle &lt; 180°</Card>
      <div style={{ position: 'absolute', left: 1380, top: 540, width: 480, height: 290, boxSizing: 'border-box', border: `6px dashed ${PUR}`, borderRadius: 28, background: C.card, opacity: boxO, padding: '14px 22px' }}>
        <div style={{ fontSize: 38, fontWeight: 800, color: C.muted }}>side counts that work</div>
      </div>
      <MarkCard x={1410} y={625} start={c(2, 0.3)} mark="V" mstart={c(2, 0.5)} w={420} size={56}>6 sides</MarkCard>
      <div style={{ position: 'absolute', left: 1410, top: 725, fontSize: 90, fontWeight: 900, color: PUR, ...fadeUp(f, c(2, 0.75)) }}>?</div>
      <Stage>
        <PG pts={HEX} c={HC} labels={HLAB} />
        {range(6).map((i) => (
          <Lbl key={i} p={[CX(i), 285]} text={`${110 + 4 * i}°`} color={PUR} size={52} o={ease(f, c(0, 0.08 + 0.07 * i), 8)} />
        ))}
        {range(5).map((i) => {
          const o = ease(f, c(0, 0.5 + 0.08 * i), 8);
          return (
            <g key={i} opacity={o}>
              <path d={`M ${CX(i) + 12} 240 Q ${CX(i) + 80} 195 ${CX(i + 1) - 12} 240`} fill="none" stroke={GRN} strokeWidth={6} strokeLinecap="round" />
              <Tag p={[CX(i) + 80, 190]} text="+4" bg={GRN} size={48} />
            </g>
          );
        })}
        <path d={d} fill={C.card} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" opacity={ease(f, c(1, 0.12), 10)} />
        <SvgX p={[1290, 640]} s={70} o={ease(f, c(1, 0.3), 8)} />
      </Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 920, top: 110, width: 940, textAlign: 'center', fontSize: 46, fontWeight: 800, ...fadeUp(f, 6) }}>
        How many different numbers of sides are possible?
      </div>
      <ChoiceRow y={250} start={10} x={990} />
      <Countdown scene={scene} seconds={5} x={1390} y={600} tick={TICK} />
      <Stage>
        <PG pts={HEX} c={HC} labels={HLAB} />
      </Stage>
    </>
  );
};

const TurnWalk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const w0 = c(0, 0.12), w1 = c(0, 0.97);
  const q = lin(f, w0, w1);
  const e = Math.min(5, Math.floor(q * 6));
  const wp = lerp(HP[e], HP[(e + 1) % 6], q * 6 - e);
  const wa = deg(sub(HP[(e + 1) % 6], HP[e]));
  const reach = (j: number) => w0 + (w1 - w0) * ((j === 0 ? 6 : j) / 6);
  // zoom on the 110° corner (corner 0)
  const V: Pt = [1400, 400];
  const rayEnd: Pt = [V[0] + 300 * Math.cos(rad(70)), V[1] + 300 * Math.sin(rad(70))];
  const zo = winO(f, c(1, 0.12), c(2, 0));
  const rowsO = winO(f, c(2, 0.0), c(3, 0.02));
  const CXr = (i: number) => 1120 + i * 124;
  // wedges fly into one full circle at O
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
      <Eq x={900} y={650} start={c(3, 0.55)} size={48} tex={'70+66+62+58+54+50=360'} />
      <Stage>
        <PG pts={HEX} c={HC} labels={HLAB} lo={0.85}>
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
          {range(6).map((i) => (
            <g key={i}>
              <Lbl p={[CXr(i) + 40, 210]} text={`${110 + 4 * i}°`} color={PUR} size={48} o={ease(f, c(2, 0.04 + 0.04 * i), 8)} />
              <Lbl p={[CXr(i) + 40, 370]} text={`${70 - 4 * i}°`} color={ORG} size={48} o={ease(f, c(2, 0.4 + 0.06 * i), 8)} />
            </g>
          ))}
          <Tag p={[1300, 290]} text="+4 each" bg={PUR} size={40} o={ease(f, c(2, 0.3), 8)} />
          <Tag p={[1620, 290]} text="−4 each" bg={ORG} size={40} o={ease(f, c(2, 0.7), 8)} />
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

const Avg: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const X = (v: number, a: number) => 960 + (v - a) * 55;
  const Y = 560;
  const v5 = [64, 68, 72, 76, 80];
  const v4 = [84, 88, 92, 96];
  return (
    <>
      <Eq x={300} y={110} start={c(0, 0.25)} size={64} tex={'\\text{average turn}=\\dfrac{360}{n}'} />
      <Chip x={1330} y={130} start={c(1, 0.05)} color={PUR} out={c(2, 0)} size={44}>5 sides</Chip>
      <Chip x={1330} y={130} start={c(2, 0.05)} color={PUR} out={c(4, 0)} size={44}>4 sides</Chip>
      <Eq x={1250} y={730} start={c(1, 0.6)} size={56} out={c(2, 0)} tex={'360\\div5=72'} />
      <Eq x={1250} y={730} start={c(3, 0.45)} size={56} out={c(4, 0)} tex={'360\\div4=90'} />
      <Card x={300} y={330} w={1320} start={c(4, 0.15)} size={44} border={PUR} out={c(5, 0)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, justifyContent: 'center' }}>
          <span>whole turns</span><span style={{ color: PUR }}>→</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>{T('\\dfrac{360}{n}', 56)} is whole</span><span style={{ color: PUR }}>→</span>
          <span style={{ background: C.primarySoft, borderRadius: 12, padding: '0 14px', fontWeight: 900 }}>n divides 360</span>
        </div>
        <div style={{ textAlign: 'center', marginTop: 10, fontSize: 40, color: C.muted, opacity: ease(f, c(4, 0.7), 12) }}>because the step, 4°, is even</div>
      </Card>
      <Eq x={300} y={560} start={c(5, 0.35)} size={72} color={RED} tex={'360\\div7=51.4\\ldots'} />
      <MarkCard x={1130} y={565} start={c(5, 0.5)} mark="X" mstart={c(5, 0.7)} w={420} size={62}>7 sides</MarkCard>
      <Stage>
        <g opacity={(1 - ease(f, c(4, 0), 10)) * ease(f, c(1, 0), 10)}>
          <line x1={420} y1={Y} x2={1500} y2={Y} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
        </g>
        {v5.map((v, i) => <Dt key={v} x={X(v, 72)} y={Y} start={c(1, 0.05 + 0.1 * i)} out={c(2, 0)} label={`${v}°`} />)}
        <GLine x={X(72, 72)} y0={Y - 24} y1={Y + 80} start={c(1, 0.5)} out={c(2, 0)} label="average 72" ty={Y + 183} />
        {v4.map((v, i) => <Dt key={v} x={X(v, 90)} y={Y} start={c(2, 0.05 + 0.1 * i)} out={c(4, 0)} label={f >= c(3, 0.0) ? `${v}°` : undefined} />)}
        <GLine x={X(90, 90)} y0={Y - 24} y1={Y + 80} start={c(2, 0.35)} out={c(4, 0)} label={f >= c(3, 0.0) ? 'average 90' : 'average'} ty={Y + 183} />
        {[-1, 1].map((s) => (
          <g key={s}>
            <Hop a={[X(90, 90), Y + 50]} b={[X(90 + 2 * s, 90), Y + 50]} p={ease(f, c(2, 0.6), 14)} color={GRN} w={9} o={1 - ease(f, c(4, 0), 8)} />
            <Tag p={[X(90 + s, 90), Y + 96]} text="2°" bg={GRN} size={44} o={ease(f, c(2, 0.75), 8) * (1 - ease(f, c(4, 0), 8))} />
          </g>
        ))}
      </Stage>
    </>
  );
};

const Min: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const v12 = range(12).map((i) => 8 + 4 * i);
  const v15 = range(15).map((i) => -4 + 4 * i);
  const g12 = G12.map((p) => sp([1690, 250], 0.34, p));
  return (
    <>
      <Chip x={200} y={135} start={c(0, 0.35)} color={RED} size={44}>every turn &gt; 0</Chip>
      <Eq x={200} y={225} start={c(1, 0.45)} out={c(4, 0)} size={56} tex={'360\\div12=30'} />
      <Eq x={200} y={315} start={c(2, 0.78)} out={c(4, 0)} size={56} tex={'11\\times4=44'} />
      <Eq x={200} y={225} start={c(4, 0.25)} out={c(6, 0)} size={56} tex={'360\\div15=24'} />
      <Eq x={200} y={315} start={c(4, 0.72)} out={c(6, 0)} size={56} tex={'14\\times4=56'} />
      <Eq x={720} y={225} start={c(3, 0.18)} out={c(4, 0)} size={56} tex={'44\\div2=22'} />
      <Eq x={720} y={315} start={c(3, 0.6)} out={c(4, 0)} size={56} tex={'30-22=8^\\circ'} color={OK} />
      <Chip x={1130} y={225} start={c(3, 0.8)} out={c(4, 0)} color={OK} size={44}>12 sides <Tick s={40} color="#fff" /></Chip>
      <Eq x={720} y={225} start={c(5, 0.12)} out={c(6, 0)} size={56} tex={'56\\div2=28'} />
      <Eq x={720} y={315} start={c(5, 0.45)} out={c(6, 0)} size={56} tex={'24-28=-4^\\circ'} color={RED} />
      <Chip x={1130} y={225} start={c(5, 0.85)} out={c(6, 0)} color={RED} size={44}>15 sides <Cross s={40} color="#fff" /></Chip>
      <div style={{ position: 'absolute', left: 300, top: 250, display: 'flex', gap: 22, opacity: ease(f, c(6, 0.08), 12) }}>
        {['18', '20', '24', '…'].map((t) => (
          <div key={t} style={{ background: '#c9cdd8', color: '#fff', borderRadius: 20, padding: '4px 30px', fontSize: 62, fontWeight: 900, textDecoration: t === '…' ? undefined : 'line-through' }}>{t}</div>
        ))}
        <Cross s={70} />
      </div>
      <Chip x={420} y={470} start={c(6, 0.5)} color={GRN} size={56}>average <Arrow color="#fff" /></Chip>
      <Chip x={1000} y={470} start={c(6, 0.75)} color={ORG} size={56}>spread <Arrow up color="#fff" /></Chip>
      <Stage>
        <TurnAxis tx={tx4} end={60} o={ease(f, c(0, 0.08), 10) * (1 - ease(f, c(6, 0), 10))} zo={ease(f, c(0, 0.15), 10)} />
        {/* n = 12 */}
        <GLine x={tx4(30)} start={c(1, 0.55)} out={c(4, 0)} label="average 30" />
        {v12.map((v, i) => <Dt key={v} x={tx4(v)} start={c(2, 0.1 + 0.03 * i)} out={c(4, 0)} color={f >= c(3, 0.65) && v === 8 ? OK : ORG} />)}
        {range(11).map((i) => (
          <path key={i} d={`M ${tx4(v12[i]) + 10} 488 Q ${(tx4(v12[i]) + tx4(v12[i + 1])) / 2} 450 ${tx4(v12[i + 1]) - 10} 488`} fill="none" stroke={ORG} strokeWidth={5} strokeLinecap="round" opacity={ease(f, c(2, 0.3 + 0.04 * i), 8) * (1 - ease(f, c(3, 0), 8))} />
        ))}
        <Brk x0={tx4(8)} x1={tx4(52)} y={600} start={c(2, 0.62)} out={c(3, 0)} />
        <Brk x0={tx4(8)} x1={tx4(30)} y={600} start={c(3, 0.12)} out={c(4, 0)} color={GRN} />
        <path d={`M ${g12.map((p) => p.join(' ')).join(' L ')} Z`} fill={C.card} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" opacity={ease(f, c(3, 0.7), 10) * (1 - ease(f, c(4, 0), 8))} />
        {/* n = 15 */}
        <GLine x={tx4(24)} start={c(4, 0.3)} out={c(6, 0)} label="average 24" />
        {v15.map((v, i) => <Dt key={v} x={tx4(v)} start={c(4, 0.42 + 0.02 * i)} out={c(6, 0)} color={v === -4 && f >= c(5, 0.55) ? RED : ORG} ring={v === -4 ? pulse(f, c(5, 0.55), c(5, 0.8)) : 0} />)}
        <Brk x0={tx4(-4)} x1={tx4(52)} y={600} start={c(4, 0.7)} out={c(5, 0)} />
        <Brk x0={tx4(-4)} x1={tx4(24)} y={600} start={c(5, 0.22)} out={c(6, 0)} color={GRN} />
      </Stage>
    </>
  );
};

const TB = [[3, 120, 4, 116], [4, 90, 6, 84], [5, 72, 8, 64], [6, 60, 10, 50], [8, 45, 14, 31], [9, 40, 16, 24], [10, 36, 18, 18], [12, 30, 22, 8]];
const STRIP_X = 200, STRIP_Y = 720;

const Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const tab = ease(f, c(0, 0.08), 12) * (1 - ease(f, c(2, 0.05), 10));
  const rowPos = (i: number): Pt => [i < 4 ? 120 : 1010, 235 + 96 * (i % 4)];
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', fontSize: 44, fontWeight: 800, opacity: tab }}>
        <span style={{ color: PUR }}>n</span> sides:{' '}
        <span style={{ color: GRN }}>average</span> − half the spread = <span style={{ color: ORG }}>smallest turn</span>
      </div>
      {TB.map((r, i) => {
        const [x, y] = rowPos(i);
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, opacity: tab * ease(f, c(0, 0.15 + 0.07 * i), 8) }}>
            <div style={{ width: 92, textAlign: 'center', background: PUR, color: '#fff', borderRadius: 20, fontSize: 54, fontWeight: 900 }}>{r[0]}</div>
            <Tex tex={`${r[1]}-${r[2]}=${r[3]}`} size={52} />
            <Tick s={46} />
          </div>
        );
      })}
      {TB.map((r, i) => {
        const [x, y] = rowPos(i);
        const s = c(1, 0.12 + 0.095 * i);
        const t = ease(f, s, 18);
        const pos: Pt = lerp([x, y], [NX(i, STRIP_X), STRIP_Y], t);
        const pl = pulse(f, c(2, 0.04 + 0.1 * i), c(2, 0.04 + 0.1 * i + 0.1));
        return <NChip key={i} x={pos[0]} y={pos[1]} t={String(r[0])} kind="plain" start={s} sc={1 + 0.18 * pl} ring={pl} />;
      })}
      <div style={{ position: 'absolute', left: 1240, top: STRIP_Y - 6, width: 330, height: 90, boxSizing: 'border-box', border: `6px dashed ${PUR}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: PUR, opacity: ease(f, c(2, 0.1), 10) * (1 - ease(f, c(3, 0.05), 6)) }}>count = ?</div>
      <ChoiceRow x={300} y={420} start={c(3, 0.0)} hi={2} hs={c(3, 0.5)} size={64} />
      <Badge x={1500} y={480} value="8" start={c(3, 0.06)} />
      <Chime start={Math.max(0, c(3, 0.9) - 4)} />
    </>
  );
};

const BASEY = 790, UP = 9;
const PAIRC = ['#7b61ff', '#3c83f6', '#14b8c9', '#0cc281', '#ec4899', '#a855f7'];

const Stack: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const nar = ease(f, c(2, 0.28), 12) * (1 - ease(f, c(4, 0.05), 12));
  const pitch = 80 - 14 * nar, bw = 70 - 12 * nar;
  const bx = (i: number) => 160 + i * pitch;
  // orange block (the smallest turn): present, then gone for the stairs, then back
  const ob = f < c(6, 0) ? 1 - ease(f, c(2, 0.05), 20) : ease(f, c(6, 0.1), 24);
  const fl = ease(f, c(4, 0.5), 70);
  const stair = (i: number) => (i < 12 ? 4 * i + (22 - 4 * i) * fl : 4 * i);
  const pairO = ease(f, c(4, 0.12), 12) * (1 - ease(f, c(6, 0), 12));
  const showTurnLab = 1 - ease(f, c(2, 0), 10);
  const stairLab = ease(f, c(2, 0.1), 10) * (1 - ease(f, c(4, 0.1), 8));
  const barsO = 1 - ease(f, c(7, 0), 10);
  const chips = range(11).map((i) => i + 3);
  const good = [3, 4, 5, 6, 8, 9, 10, 12];
  return (
    <>
      <Eq x={1170} y={140} start={c(2, 0.2)} out={c(4, 0)} size={48} tex={'0+4+8+\\cdots+48=312'} />
      <Chip x={1180} y={235} start={c(2, 0.62)} out={c(4, 0)} color={OK} size={46}>312 &lt; 360 <Tick s={42} color="#fff" /></Chip>
      <Eq x={1180} y={340} start={c(3, 0.3)} out={c(4, 0)} size={52} tex={'312+52=364'} color={RED} />
      <Chip x={1180} y={435} start={c(3, 0.55)} out={c(4, 0)} color={RED} size={46}>364 &gt; 360 <Cross s={42} color="#fff" /></Chip>
      <Chip x={1180} y={540} start={c(3, 0.8)} out={c(4, 0)} color={PUR} size={50}>n ≤ 13</Chip>
      <Eq x={1160} y={150} start={c(4, 0.15)} out={c(6, 0)} size={48} tex={'0+44=4+40=\\cdots=44'} />
      <Eq x={1180} y={330} start={c(5, 0.35)} out={c(6, 0.3)} size={56} tex={'\\dfrac{4(n-1)}{2}=2(n-1)'} />
      <Eq x={1180} y={475} start={c(5, 0.5)} out={c(6, 0)} size={52} tex={'44\\div2=22'} />
      <Chip x={160} y={200} start={c(4, 0.05)} out={c(7, 0)} color={PUR} size={42}>Example: 12 sides</Chip>
      <Card x={1180} y={590} w={680} start={c(5, 0.62)} out={c(6, 0)} size={40} border={PUR}>whole, because the step 4 is even</Card>
      <Eq x={1140} y={150} start={c(6, 0.3)} out={c(7, 0)} size={48} tex={'n\\times(\\text{whole number})=360'} />
      <Card x={1140} y={290} w={740} start={c(6, 0.72)} out={c(7, 0)} size={42} border={PUR}>so n divides 360 <span style={{ color: C.muted, fontSize: 38 }}>(step 4 is even)</span></Card>
      <div style={{ position: 'absolute', left: 300, top: 395 }}>
        {chips.map((n, i) => (
          <NChip key={n} x={NX(i, 0, 118)} y={0} t={String(n)} kind={good.includes(n) ? 'good' : 'grey'} start={c(7, 0.08 + 0.06 * i)} size={58} />
        ))}
      </div>
      <Chip x={300} y={560} start={c(7, 0.72)} color={OK} size={52}>8 numbers <Tick s={44} color="#fff" /></Chip>
      <Card x={300} y={690} w={1320} start={c(8, 0.3)} size={52} border={OK}>Pick this one to find the biggest shape first.</Card>
      <Stage>
        <g opacity={barsO}>
          <line x1={140} y1={BASEY} x2={1120} y2={BASEY} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
          {range(14).map((i) => {
            const appear = i < 12 ? ease(f, c(0, 0.08 + 0.05 * i), 12) : i === 12 ? ease(f, c(2, 0.45), 10) : ease(f, c(3, 0.3), 10);
            const gone = i >= 12 ? 1 - ease(f, c(4, 0.05), 8) : 1;
            const o = appear * gone;
            if (o <= 0) return null;
            const ho = 72 * ob;
            const H = UP * stair(i) + ho;
            const x = bx(i);
            const red = i === 13;
            return (
              <g key={i} opacity={o}>
                <rect x={x} y={BASEY - H} width={bw} height={Math.max(0, H - ho)} fill={ORG} opacity={1 - ease(f, c(1, 0.3), 14)} rx={5} />
                <rect x={x} y={BASEY - H} width={bw} height={Math.max(0, H - ho)} fill={red ? RED : PUR} opacity={ease(f, c(1, 0.3), 14)} rx={5} />
                <rect x={x} y={BASEY - ho} width={bw} height={ho} fill={ORG} rx={5} />
                {pairO > 0 && i < 12 && <rect x={x} y={BASEY - H} width={bw} height={Math.max(0, H - ho)} fill={PAIRC[Math.min(i, 11 - i)]} opacity={0.75 * pairO} rx={5} />}
                <Lbl p={[x + bw / 2, BASEY - H - 30]} text={String(8 + 4 * i)} color={ORG} size={48} o={showTurnLab * ease(f, c(0, 0.5 + 0.03 * i), 8) * (i < 12 ? 1 : 0)} />
                <Lbl p={[x + bw / 2, BASEY - H - 30]} text={String(4 * i)} color={red ? RED : PUR} size={48} o={stairLab} />
              </g>
            );
          })}
          <g opacity={ease(f, c(5, 0.25), 12) * (1 - ease(f, c(6, 0), 10))}>
            <line x1={150} y1={BASEY - 22 * UP} x2={bx(11) + bw + 10} y2={BASEY - 22 * UP} stroke={GRN} strokeWidth={7} strokeDasharray="14 9" />
            <Tag p={[bx(11) + bw - 40, BASEY - 22 * UP - 44]} text="22" bg={GRN} size={44} />
          </g>
          <g opacity={ease(f, c(6, 0.5), 12)}>
            <Lbl p={[640, BASEY - 30 * UP - 50]} text="8 + 22 = 30 each" color={C.ink} size={52} />
          </g>
        </g>
      </Stage>
    </>
  );
};

type SK = 'good' | 'miss' | 'grey' | 'plain';
const Strip: React.FC<{ items: [string, SK][]; x: number; y: number; start: number; out?: number; gap?: number }> = ({ items, x, y, start, out, gap = 8 }) => (
  <div style={{ position: 'absolute', left: x, top: y }}>
    {items.map(([t, k], i) => (
      <NChip key={`${t}-${k}`} x={NX(i, 0, 106)} y={0} t={t} kind={k} start={start + i * gap} out={out} size={54} />
    ))}
  </div>
);
const G8: [string, SK][] = [['3', 'good'], ['4', 'good'], ['5', 'good'], ['6', 'good'], ['8', 'good'], ['9', 'good'], ['10', 'good'], ['12', 'good']];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const TC: Pt = [1380, 650];
  const dl = ease(f, c(3, 0.3), 12) * (1 - ease(f, c(4, 0), 8));
  return (
    <>
      <Card x={120} y={130} w={760} start={c(0, 0.05)} out={c(1, 0)} border={RED} size={50}><b style={{ color: RED }}>Choice A</b>: 6</Card>
      <Card x={120} y={130} w={760} start={c(1, 0.05)} out={c(3, 0)} border={RED} size={50}><b style={{ color: RED }}>Choice B</b>: 7</Card>
      <Card x={120} y={130} w={760} start={c(3, 0.05)} out={c(5, 0)} border={RED} size={50}><b style={{ color: RED }}>Choice D</b>: 9</Card>
      <Card x={120} y={130} w={760} start={c(5, 0.05)} border={RED} size={50}><b style={{ color: RED }}>Choice E</b>: 12</Card>
      {/* A: 3 4 5 6 8 9, then 10 and 12 missed */}
      <Strip x={120} y={300} start={c(0, 0.1)} out={c(1, 0)} items={[['3', 'good'], ['4', 'good'], ['5', 'good'], ['6', 'good'], ['8', 'good'], ['9', 'good'], ['10', 'miss'], ['12', 'miss']]} />
      <Chip x={800} y={400} start={c(0, 0.6)} out={c(1, 0)} color={RED} size={42}>missed</Chip>
      {/* B: the triangle is missed */}
      <Strip x={120} y={300} start={c(1, 0.1)} out={c(3, 0)} items={[['3', 'miss'], ['4', 'good'], ['5', 'good'], ['6', 'good'], ['8', 'good'], ['9', 'good'], ['10', 'good'], ['12', 'good']]} />
      <Chip x={120} y={400} start={c(1, 0.6)} out={c(3, 0)} color={RED} size={42}>missed</Chip>
      <Eq x={150} y={620} start={c(2, 0.45)} out={c(3, 0)} size={56} tex={'56+60+64=180'} color={OK} />
      <Chip x={150} y={740} start={c(2, 0.75)} out={c(3, 0)} color={OK} size={46}>a real triangle <Tick s={42} color="#fff" /></Chip>
      {/* D: a 2-sided "shape", or 15 */}
      <Strip x={120} y={300} start={c(3, 0.1)} out={c(5, 0)} items={[['2', 'miss'], ...G8]} gap={4} />
      <Chip x={120} y={400} start={c(3, 0.45)} out={c(4, 0)} color={RED} size={42}>not a polygon</Chip>
      <Strip x={120} y={300} start={c(4, 0.1)} out={c(5, 0)} items={[...G8, ['15', 'miss']]} gap={4} />
      <Chip x={1010} y={400} start={c(4, 0.45)} out={c(5, 0)} color={RED} size={48}>smallest turn −4°</Chip>
      {/* E: the most sides */}
      <Strip x={120} y={300} start={c(5, 0.1)} items={G8.map(([t, k]): [string, SK] => [t, t === '12' ? 'plain' : k])} gap={4} />
      <Chip x={820} y={400} start={c(5, 0.4)} color={PUR} size={42}>the most sides</Chip>
      <Card x={300} y={620} w={1320} start={c(5, 0.72)} size={52} border={OK}>Count the chips, not the biggest chip.</Card>
      <Stage>
        <PG pts={TRI} c={TC} k={0.72} labels={TRIA.map((a) => `${a}°`)} ls={46} inw={96} o={winO(f, c(2, 0.08), c(3, 0))} />
        <g opacity={dl}>
          <Seg a={[1240, 640]} b={[1560, 640]} color={C.ink} w={12} />
          <Seg a={[1240, 654]} b={[1560, 654]} color={PUR} w={12} />
        </g>
      </Stage>
    </>
  );
};

const VTEXT = 'The interior angles of a convex polygon are whole numbers of degrees that form an arithmetic sequence with common difference';

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={120} y={130} w={1680} start={4} size={56} border={PUR}>
        {VTEXT} <Mark on={c(0, 0.62)}>8°</Mark>. How many different numbers of sides are possible?
      </Card>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 540, textAlign: 'center', fontSize: 150, fontWeight: 900, color: PUR, ...fadeUp(f, c(0, 0.6)) }}>+8° each time</div>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={120} y={122} w={1680} start={4} size={44} border={PUR}>
        {VTEXT} 8°. How many different numbers of sides are possible?
      </Card>
      <Countdown scene={scene} seconds={5} x={960} y={590} tick={TICK} />
      <div style={{ position: 'absolute', left: 1180, top: 430, fontSize: 90, fontWeight: 900, color: PUR, ...fadeUp(f, 10) }}>+8°</div>
    </>
  );
};

const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const XM = (v: number) => 960 + (v - 90) * 40;
  const Y = 560;
  const v4 = [78, 86, 94, 102];
  const v9 = range(9).map((i) => 8 + 8 * i);
  const v10 = range(10).map((i) => 8 * i);
  const strip: [string, SK][] = [...G8.slice(0, 6), ['10', 'grey'], ['12', 'grey']];
  const axO = ease(f, c(1, 0.05), 12) * (1 - ease(f, c(5, 0), 10));
  const flat = ease(f, c(4, 0.55), 12) * (1 - ease(f, c(5, 0), 8));
  return (
    <>
      <Card x={300} y={225} w={1320} start={c(0, 0.5)} out={c(1, 0)} size={46} border={PUR}>step 8 is even, so the average is still whole: n divides 360</Card>
      <Eq x={200} y={225} start={c(1, 0.25)} out={c(3, 0)} size={56} tex={'360\\div9=40'} />
      <Eq x={200} y={315} start={c(1, 0.65)} out={c(3, 0)} size={56} tex={'8\\times8=64'} />
      <Eq x={680} y={225} start={c(2, 0.12)} out={c(3, 0)} size={56} tex={'64\\div2=32'} />
      <Eq x={680} y={315} start={c(2, 0.45)} out={c(3, 0)} size={56} tex={'40-32=8^\\circ'} color={OK} />
      <Chip x={1100} y={225} start={c(2, 0.8)} out={c(3, 0)} color={OK} size={44}>9 sides <Tick s={40} color="#fff" /></Chip>
      <Eq x={200} y={225} start={c(3, 0.3)} out={c(5, 0)} size={56} tex={'360\\div10=36'} />
      <Eq x={200} y={315} start={c(3, 0.7)} out={c(5, 0)} size={56} tex={'9\\times8=72'} />
      <Eq x={680} y={225} start={c(4, 0.12)} out={c(5, 0)} size={56} tex={'72\\div2=36'} />
      <Eq x={680} y={315} start={c(4, 0.45)} out={c(5, 0)} size={56} tex={'36-36=0^\\circ'} color={RED} />
      <Chip x={1130} y={225} start={c(4, 0.8)} out={c(5, 0)} color={RED} size={44}>10 sides <Cross s={40} color="#fff" /></Chip>
      <Card x={300} y={300} w={1320} start={c(5, 0.3)} size={40} border={PUR}>More sides → smaller smallest turn, so 12 and up are out too</Card>
      <Strip x={300} y={430} start={c(5, 0.1)} items={strip} gap={5} />
      <div style={{ position: 'absolute', left: 300, top: 600, width: 360, height: 100, boxSizing: 'border-box', border: `6px dashed ${PUR}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, color: PUR, opacity: ease(f, c(5, 0.5), 10) * (1 - ease(f, c(6, 0.02), 6)) }}>count = ?</div>
      <Badge x={1000} y={680} value="6" start={c(6, 0.02)} />
      <Chime start={Math.max(0, c(6, 0.8))} />
      <Stage>
        {/* L0: four turns around the average (own scale: 78 to 102 would run off the turn line) */}
        <g opacity={winO(f, c(0, 0.05), c(1, 0))}>
          <line x1={420} y1={Y} x2={1500} y2={Y} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
        </g>
        {v4.map((v, i) => <Dt key={v} x={XM(v)} y={Y} start={c(0, 0.1 + 0.08 * i)} out={c(1, 0)} label={`${v}°`} />)}
        <GLine x={XM(90)} y1={Y + 80} start={c(0, 0.45)} out={c(1, 0)} label="average 90" ty={Y + 183} y0={Y - 24} />
        {[-1, 1].map((s) => (
          <g key={s} opacity={1 - ease(f, c(1, 0), 8)}>
            <Hop a={[XM(90), Y + 50]} b={[XM(90 + 4 * s), Y + 50]} p={ease(f, c(0, 0.62), 14)} color={GRN} w={9} />
            <Tag p={[XM(90 + 2 * s), Y + 96]} text="4°" bg={GRN} size={44} o={ease(f, c(0, 0.75), 8)} />
          </g>
        ))}
        {/* L1+: the turn line, step 8 */}
        <TurnAxis tx={tx8} end={80} o={axO} zo={axO} />
        <GLine x={tx8(40)} start={c(1, 0.45)} out={c(3, 0)} label="average 40" />
        <Brk x0={tx8(8)} x1={tx8(72)} y={600} start={c(1, 0.7)} out={c(2, 0)} />
        <Brk x0={tx8(8)} x1={tx8(40)} y={600} start={c(2, 0.1)} out={c(3, 0)} color={GRN} />
        {v9.map((v, i) => <Dt key={v} x={tx8(v)} start={c(1, 0.5 + 0.03 * i)} out={c(3, 0)} color={v === 8 && f >= c(2, 0.55) ? OK : ORG} />)}
        <GLine x={tx8(36)} start={c(3, 0.45)} out={c(5, 0)} label="average 36" />
        {v10.map((v, i) => <Dt key={v} x={tx8(v)} start={v === 0 ? c(4, 0.55) : c(3, 0.55 + 0.03 * i)} out={c(5, 0)} color={v === 0 ? RED : ORG} ring={v === 0 ? pulse(f, c(4, 0.55), c(4, 0.85)) : 0} />)}
        <Brk x0={tx8(0)} x1={tx8(72)} y={600} start={c(3, 0.8)} out={c(4, 0)} />
        <Brk x0={tx8(0)} x1={tx8(36)} y={600} start={c(4, 0.2)} out={c(5, 0)} color={GRN} />
        <g opacity={flat}>
          <Seg a={[1450, 330]} b={[1790, 330]} color={C.ink} w={9} />
          <circle cx={1620} cy={330} r={14} fill={RED} />
          <Lbl p={[1620, 275]} text="180°" color={PUR} size={52} />
        </g>
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const BY = 330;
  return (
    <>
      <Card x={120} y={620} w={800} start={c(1, 0.2)} size={46} border={PUR}>
        even step: {T('\\dfrac{360}{n}', 56)} is whole
      </Card>
      <Card x={980} y={620} w={800} start={c(1, 0.6)} size={46} border={PUR}>
        smallest turn &gt; 0
      </Card>
      <Eq x={890} y={BY + 105} start={c(0, 0.5)} size={60} color={GRN} tex={'\\dfrac{360}{n}'} />
      <Stage>
        <Seg a={[500, BY]} b={[1420, BY]} color={C.ink} w={12} o={ease(f, 4, 10)} />
        <path d={`M 960 ${BY + 6} L 912 ${BY + 90} L 1008 ${BY + 90} Z`} fill={GRN} opacity={ease(f, 4, 10)} />
        {range(5).map((i) => {
          const t = ease(f, c(0, 0.2 + 0.1 * i), 16);
          return <circle key={i} cx={960 + (i - 2) * 100} cy={BY - 24 - 220 * (1 - t)} r={20} fill={ORG} opacity={t} />;
        })}
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-turn': TurnWalk,
  'sol1-avg': Avg,
  'sol1-min': Min,
  'sol1-answer': Answer,
  sol2: Stack,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "+4° Each / Corner", the hexagon with three corner labels and "?" at the next one. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<><span style={{ color: PUR }}>+4°</span> Each</>, 'Corner']}>
    <svg viewBox="-330 -310 660 620" style={{ width: '100%', height: '100%' }}>
      <PG pts={HEX} c={[0, 0]} sw={16} labels={['110°', '114°', '118°', '', '', '']} ls={66} inw={104}>
        <Lbl p={add(sp([0, 0], 1, HEX[3]), mul(unit(sub([0, 0], HEX[3])), 104))} text="?" color={RED} size={130} />
      </PG>
    </svg>
  </ThumbFrame>
);

export type { Scene };
