import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-fold-circle-three-layers';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary;
const VIO = C.violet;
const RED = C.red;
const GOLD = '#f2a900';
const DARK = '#2b2e86'; // the three-layer lens

// ---------- figure geometry (maths coordinates, y up) ----------
const S3 = Math.sqrt(3);
const O: Pt = [0, 0];
const B: Pt = [0, 4];
const A: Pt = [-2 * S3, -2];
const Cc: Pt = [2 * S3, -2];
const P: Pt = [-2 * S3, 2];
const Q: Pt = [2 * S3, 2];
const M1: Pt = [-S3, 1];
const M2: Pt = [S3, 1];

type Map = (p: Pt) => Pt;
const mm = (k: number, ox: number, oy: number): Map => (p) => [ox + k * p[0], oy - k * p[1]];
const M0 = mm(90, 610, 490);

const rad = (d: number) => (d * Math.PI) / 180;
const on = (c: Pt, r: number, deg: number): Pt => [c[0] + r * Math.cos(rad(deg)), c[1] + r * Math.sin(rad(deg))];
const kOf = (m: Map) => m([1, 0])[0] - m([0, 0])[0];
const mv = (m: Map, p: Pt) => `${m(p)[0]} ${m(p)[1]}`;
/** SVG arc command about centre c (radius r units) to angle a1; the pen is assumed to be at angle a0. */
const arcTo = (m: Map, c: Pt, r: number, a0: number, a1: number) => {
  const k = kOf(m);
  const e = m(on(c, r, a1));
  const d = a1 - a0;
  return `A ${r * k} ${r * k} 0 ${Math.abs(d) > 180 ? 1 : 0} ${d < 0 ? 1 : 0} ${e[0]} ${e[1]}`;
};

const capABArc = (m: Map) => `M ${mv(m, A)} ${arcTo(m, O, 4, 210, 90)}`;
const capBCArc = (m: Map) => `M ${mv(m, B)} ${arcTo(m, O, 4, 90, -30)}`;
const capAB = (m: Map) => `${capABArc(m)} Z`;
const capBC = (m: Map) => `${capBCArc(m)} Z`;
const coreArc = (m: Map) => `M ${mv(m, Cc)} ${arcTo(m, O, 4, -30, -150)}`;
const corePath = (m: Map) => `M ${mv(m, A)} L ${mv(m, B)} L ${mv(m, Cc)} ${arcTo(m, O, 4, -30, -150)} Z`;
const lensD = (m: Map) => `M ${mv(m, O)} ${arcTo(m, P, 4, -30, 30)} ${arcTo(m, Q, 4, 150, 210)} Z`;
const halfR = (m: Map) => `M ${mv(m, O)} ${arcTo(m, P, 4, -30, 30)} Z`;
const sectorP = (m: Map) => `M ${mv(m, P)} L ${mv(m, O)} ${arcTo(m, P, 4, -30, 30)} Z`;
const sectorQ = (m: Map) => `M ${mv(m, Q)} L ${mv(m, B)} ${arcTo(m, Q, 4, 150, 210)} Z`;
const flapABd = (m: Map) => `M ${mv(m, A)} ${arcTo(m, P, 4, -90, 30)} Z`;
const flapBCd = (m: Map) => `M ${mv(m, B)} ${arcTo(m, Q, 4, 150, 270)} Z`;
const wedge = (m: Map, c: Pt, r: number, a0: number, a1: number) => `M ${mv(m, c)} L ${mv(m, on(c, r, a0))} ${arcTo(m, c, r, a0, a1)} Z`;

/** Matrix that reflects (s = -1) / squashes (s = 0) the plane across the line p0-p1; s = 1 is the identity. */
const flipM = (s: number, p0: Pt, p1: Pt) => {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const l = Math.hypot(dx, dy);
  const ux = dx / l;
  const uy = dy / l;
  const a = ux * ux + s * uy * uy;
  const b = ux * uy * (1 - s);
  const d = uy * uy + s * ux * ux;
  const e = p0[0] - (a * p0[0] + b * p0[1]);
  const f = p0[1] - (b * p0[0] + d * p0[1]);
  return { a, b, d, e, f, str: `matrix(${a} ${b} ${b} ${d} ${e} ${f})` };
};
const flipPt = (s: number, p0: Pt, p1: Pt, p: Pt): Pt => {
  const t = flipM(s, p0, p1);
  return [t.a * p[0] + t.b * p[1] + t.e, t.b * p[0] + t.d * p[1] + t.f];
};
/** Fold progress: 1 (flat) → -1 (folded over) after `start`. */
const fold = (f: number, start: number, dur = 30) => 1 - 2 * ease(f, start, dur);
const sub = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));

// ---------- SVG helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 7, o = 1, dash, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 9, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

const Ring: React.FC<{ p: Pt; f: number; start: number; color?: string }> = ({ p, f, start, color = GOLD }) => {
  const t = ease(f, start, 24);
  if (t <= 0 || t >= 1) return null;
  return <circle cx={p[0]} cy={p[1]} r={16 + 52 * t} fill="none" stroke={color} strokeWidth={8} opacity={1 - t} />;
};

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o?: number; w?: number }> = ({ a, b, color, o = 1, w = 6 }) => {
  if (o <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hd = (s: number) => [b[0] - 26 * Math.cos(ang + s), b[1] - 26 * Math.sin(ang + s)].join(' ');
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={`M ${hd(0.5)} L ${b[0]} ${b[1]} L ${hd(-0.5)}`} />
    </g>
  );
};

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 24 }) => {
  if (o <= 0) return null;
  const n = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward);
  const d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

/** The paper: core + two caps that fold over their chords (sa / sb: 1 flat → -1 folded), chords, optional lens. */
const Fig: React.FC<{
  m: Map;
  sa?: number;
  sb?: number;
  chordA?: number;
  chordB?: number;
  tintA?: number;
  tintB?: number;
  lens?: number;
  ghost?: boolean;
}> = ({ m, sa = 1, sb = 1, chordA = 1, chordB = 1, tintA = 0, tintB = 0, lens = 0, ghost = true }) => {
  const cap = (arc: string, d: string, s: number, col: string, tint: number, p0: Pt, p1: Pt) => {
    const folded = s < 0;
    return (
      <g transform={flipM(s, m(p0), m(p1)).str}>
        <path d={d} fill={folded ? col : '#fff'} fillOpacity={folded ? 0.42 : 1} />
        {tint > 0 && !folded && <path d={d} fill={col} fillOpacity={0.4 * tint} />}
        <path d={arc} fill="none" stroke={folded ? col : C.ink} strokeWidth={6} strokeLinecap="round" />
      </g>
    );
  };
  const gA = ghost ? (1 - sa) / 2 : 0;
  const gB = ghost ? (1 - sb) / 2 : 0;
  return (
    <>
      <path d={corePath(m)} fill="#fff" />
      <path d={coreArc(m)} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
      {gA > 0 && <path d={capABArc(m)} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray="10 10" opacity={0.7 * gA} />}
      {gB > 0 && <path d={capBCArc(m)} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray="10 10" opacity={0.7 * gB} />}
      {cap(capABArc(m), capAB(m), sa, GREEN, tintA, A, B)}
      {cap(capBCArc(m), capBC(m), sb, VIO, tintB, B, Cc)}
      {lens > 0 && <path d={lensD(m)} fill={DARK} fillOpacity={0.9 * lens} />}
      <Seg a={m(A)} b={m(B)} color={C.ink} w={6} p={chordA} />
      <Seg a={m(B)} b={m(Cc)} color={C.ink} w={6} p={chordB} />
    </>
  );
};

const Letters: React.FC<{ m: Map; o?: { O?: number; A?: number; B?: number; C?: number } }> = ({ m, o = {} }) => {
  const f = { O: 1, A: 1, B: 1, C: 1, ...o };
  const sh = (p: Pt, dx: number, dy: number): Pt => [m(p)[0] + dx, m(p)[1] + dy];
  return (
    <>
      <Dot p={m(O)} r={9} o={f.O} />
      <Dot p={m(A)} r={9} o={f.A} />
      <Dot p={m(B)} r={9} o={f.B} />
      <Dot p={m(Cc)} r={9} o={f.C} />
      <Lbl p={sh(O, -34, 36)} text="O" o={f.O} />
      <Lbl p={sh(A, -40, 28)} text="A" o={f.A} />
      <Lbl p={sh(B, 46, -2)} text="B" o={f.B} />
      <Lbl p={sh(Cc, 44, 26)} text="C" o={f.C} />
    </>
  );
};

/** "3 layers" tag in the empty BC cap, with a leader to the lens. */
const LensTag: React.FC<{ m: Map; o: number; text?: string }> = ({ m, o, text = '3 layers' }) => {
  if (o <= 0) return null;
  const c = m([1.9, 2.75]);
  return (
    <g opacity={o}>
      <Seg a={[c[0] - 100, c[1] + 12]} b={m([0.3, 2.3])} color={DARK} w={5} />
      <rect x={c[0] - 105} y={c[1] - 36} width={210} height={72} rx={36} fill={DARK} />
      <text x={c[0]} y={c[1] + 2} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

// ---------- HTML helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1010, size = 56, color = C.ink, out }) => {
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

const Fade: React.FC<{ start: number; out?: number; children: React.ReactNode }> = ({ start, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ ...s, opacity: o }}>{children}</div>;
};

const Tag: React.FC<{ x: number; y: number; color: string; size?: number; rel?: boolean; children: React.ReactNode }> = ({ x, y, color, size = 52, rel, children }) => (
  <div style={{ position: rel ? 'relative' : 'absolute', left: rel ? 0 : x, top: rel ? 0 : y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
);

const Card: React.FC<{ x: number; y: number; w: number; color?: string; children: React.ReactNode }> = ({ x, y, w, color, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '24px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined }}>{children}</div>
);

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number }> = ({ x, y, ok, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  return (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.green : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

const CH_TEX = ['\\dfrac{8\\pi}{3}-4\\sqrt3', '\\dfrac{16\\pi}{3}-8\\sqrt3', '\\dfrac{32\\pi}{3}-16\\sqrt3', '\\dfrac{16\\pi}{3}-4\\sqrt3', '\\dfrac{32\\pi}{3}-8\\sqrt3'];
type ChipSpec = { start: number; pulse?: [number, number]; ok?: number; bad?: number };
const Chips: React.FC<{ x: number; y: number; specs: ChipSpec[]; cols?: number; w?: number }> = ({ x, y, specs, cols = 2, w = 890 }) => {
  const f = useCurrentFrame();
  const gap = 14;
  const cw = (w - gap * (cols - 1)) / cols;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexWrap: 'wrap', gap, width: w }}>
      {CH_TEX.map((tex, i) => {
        const s = specs[i] ?? { start: 0 };
        const pl = s.pulse ? sub(f, s.pulse[0], s.pulse[1]) : 0;
        const ok = s.ok === undefined ? 0 : ease(f, s.ok, 8);
        const bad = s.bad === undefined ? 0 : ease(f, s.bad, 8);
        const bg = ok > 0 ? C.green : bad > 0 ? RED : C.card;
        const fg = ok > 0 || bad > 0 ? '#fff' : C.ink;
        return (
          <div key={i} style={{ ...fadeUp(f, s.start, 10), width: cw, boxSizing: 'border-box', background: bg, color: fg, borderRadius: 18, padding: '4px 16px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', outline: pl > 0 ? `${6 * pl}px solid ${GOLD}` : undefined, transform: `scale(${1 + 0.05 * pl})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.85, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={tex} size={48} />
            {ok > 0 && <span style={{ marginLeft: 10, fontSize: 44 }}>✓</span>}
            {bad > 0 && <span style={{ marginLeft: 10, fontSize: 44 }}>✗</span>}
          </div>
        );
      })}
    </div>
  );
};

const chordLabelPos = (m: Map, side: 1 | 2): Pt => {
  const p: Pt = side === 1 ? [-S3 - 0.52, 1 + 0.3] : [S3 + 0.52, 1 + 0.3];
  return m(p);
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const f1 = at(scene, 0, 0.3);
  const f2 = at(scene, 1, 0.3);
  const sa = fold(f, f1, 34);
  const sb = fold(f, f2, 34);
  const bc = ease(f, at(scene, 1, 0), 14);
  const tip = flipPt(sa, m(A), m(B), m(P));
  const tipO = ease(f, f1 - 6, 8) * (1 - ease(f, at(scene, 1, 0), 8));
  const lens = ease(f, f2 + 34, 10);
  const flash = sub(f, f2 + 34, f2 + 60);
  return (
    <>
      <Stage>
        <Fig m={m} sa={sa} sb={sb} chordB={bc} lens={lens} />
        <Letters m={m} o={{ A: 0, C: 0, B: 0 }} />
        <Dot p={tip} color={GOLD} r={14} o={tipO} />
        <Ring p={m(O)} f={f} start={f1 + 34} />
        {flash > 0 && <path d={lensD(m)} fill="none" stroke={GOLD} strokeWidth={10 * flash} opacity={flash} />}
      </Stage>
      <Fade start={f1 + 36} out={at(scene, 1, 0.1)}>
        <Tag x={1030} y={300} color={GREEN} size={60}>edge on the center!</Tag>
      </Fade>
      <Fade start={f2 + 36}>
        <div style={{ position: 'absolute', left: 1030, top: 400, background: C.card, border: `6px solid ${DARK}`, borderRadius: 30, padding: '10px 50px', whiteSpace: 'nowrap', fontSize: 112, fontWeight: 900, color: DARK, boxShadow: '0 8px 30px rgba(43,46,134,0.18)' }}>3 layers?</div>
      </Fade>
    </>
  );
};

const FactRows: React.FC<{ t: (i: number, x?: number) => number; r: string; d: string; qmark?: boolean }> = ({ t, r, d }) => (
  <>
    <Eq y={112} start={t(0, 0.6)} size={50} tex={`\\text{Paper disk, center } O,\\ ${r}`} />
    <Eq y={188} start={t(2, 0.3)} size={50} tex={`AB = BC = ${d},\\ \\ A \\neq C`} />
    <Eq y={264} start={t(3, 0.3)} size={50} tex={'\\text{Fold along } AB \\text{ and } BC'} color={C.ink} />
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const m = M0;
  const rad4 = ease(f, t(1, 0.4), 12);
  const labs = ease(f, t(2, 0.5), 12);
  const arr = ease(f, t(3, 0.4), 12);
  const specs: ChipSpec[] = [0, 1, 2, 3, 4].map((i) => ({ start: t(5 + i, 0), pulse: [t(5 + i, 0.3), t(5 + i, 0.3) + 40] }));
  const a1 = m([-1.28 - 0.78, 1.78 + 0.45]);
  const a2 = m([-1.28 + 0.52, 1.78 - 0.3]);
  const b1 = m([1.28 + 0.78, 1.78 + 0.45]);
  const b2 = m([1.28 - 0.52, 1.78 - 0.3]);
  return (
    <>
      <Stage>
        <Fig m={m} />
        <Letters m={m} />
        <Seg a={m(O)} b={m(B)} color={GOLD} w={9} p={rad4} />
        <Lbl p={[m([0, 2])[0] + 34, m([0, 2])[1]]} text="4" color={GOLD} o={rad4} />
        <Lbl p={m([-S3 - 0.6, 1 - 0.1])} text="4√3" color={GREEN} o={labs} />
        <Lbl p={m([S3 + 0.6, 1 - 0.1])} text="4√3" color={VIO} o={labs} />
        <Arrow a={a1} b={a2} color={GREEN} o={arr} />
        <Arrow a={b1} b={b2} color={VIO} o={arr} />
      </Stage>
      <Fade start={t(0, 0.4)}>
        <div style={{ position: 'absolute', left: 990, top: 104, width: 890, height: 326, background: C.card, borderRadius: 30, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      </Fade>
      <FactRows t={t} r="r = 4" d="4\sqrt3" />
      <Eq y={340} start={t(4, 0.2)} size={50} color={GREEN} tex={'\\text{Area with 3 layers} = ?'} x={1010} />
      <Chips x={990} y={438} specs={specs} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const m = M0;
  const ta = ease(f, t(0, 0.2), 14) * (1 - ease(f, t(2, 0.05), 8));
  const tb = ease(f, t(0, 0.6), 14) * (1 - ease(f, t(2, 0.05), 8));
  const tick = ease(f, t(1, 0.55), 12);
  const sa = fold(f, t(2, 0.08), 32);
  const sb = fold(f, t(2, 0.2), 32);
  const lens = ease(f, t(2, 0.2) + 32, 12);
  return (
    <>
      <Stage>
        <Fig m={m} sa={sa} sb={sb} tintA={ta} tintB={tb} lens={lens} />
        <Letters m={m} />
        <Lbl p={m([-2.45, 1.4])} text="flap" color={GREEN} o={ta} />
        <Lbl p={m([2.45, 1.4])} text="flap" color={VIO} o={tb} />
        <Lbl p={m([-S3 + 0.95, 1 - 0.1])} text="4√3" color={GREEN} o={tick * (1 - ease(f, t(2, 0.05), 8))} />
        <Lbl p={m([S3 - 0.95, 1 - 0.1])} text="4√3" color={VIO} o={tick * (1 - ease(f, t(2, 0.05), 8))} />
        <LensTag m={m} o={lens} />
      </Stage>
      <Eq y={150} start={t(0, 0.3)} size={56} tex={'\\text{each fold flips a cap} \\to \\text{flap}'} />
      <Fade start={t(1, 0.55)}>
        <Tag x={1010} y={290} color={C.blue} size={56}>chords on opposite sides of B</Tag>
      </Fade>
      <Eq y={460} start={t(2, 0.35)} size={60} color={DARK} tex={'\\text{disk} + 2\\ \\text{flaps} = 3\\ \\text{layers}'} />
    </>
  );
};

const makePause = (lines: { tex: string; y: number }[], choices: boolean, variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const specs: ChipSpec[] = [0, 1, 2, 3, 4].map((i) => ({ start: 4 + i * 3 }));
  return (
    <>
      <Stage>
        <Fig m={m} sa={variant ? 1 : -1} sb={variant ? 1 : -1} lens={variant ? 0 : 1} />
        <Letters m={m} />
        {variant ? (
          <>
            <Lbl p={m([-S3 - 0.6, 0.9])} text="6√3" color={GREEN} />
            <Lbl p={m([S3 + 0.6, 0.9])} text="6√3" color={VIO} />
            <Seg a={m(O)} b={m(B)} color={GOLD} w={9} />
            <Lbl p={[m([0, 2])[0] + 34, m([0, 2])[1]]} text="6" color={GOLD} />
          </>
        ) : (
          <LensTag m={m} o={1} />
        )}
      </Stage>
      {choices ? <Chips x={990} y={125} specs={specs} cols={1} w={430} /> : lines.map((l, i) => <Eq key={i} y={l.y} start={6 + i * 5} size={54} tex={l.tex} />)}
      <Countdown scene={scene} seconds={5} x={choices ? 1650 : 1500} y={choices ? 420 : 720} tick={TICK} />
    </>
  );
};

const SolChord: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const m = M0;
  const om = ease(f, t(1, 0.1), 14);
  const mb = ease(f, t(1, 0.55), 14);
  const ob = ease(f, t(2, 0.0), 14);
  const lo = ease(f, t(3, 0.0), 12);
  return (
    <>
      <Stage>
        <Fig m={m} />
        <Letters m={m} />
        <Seg a={m(O)} b={m(M1)} color={C.ink} w={6} dash="12 9" p={om} />
        <RightMark at={m(M1)} toward={m(O)} along={m(B)} o={om} s={26} />
        <Dot p={m(M1)} r={10} o={om} />
        <Lbl p={m([-S3 - 0.3, 1 - 0.45])} text="M" o={om} />
        <Seg a={m(M1)} b={m(B)} color={GREEN} w={10} p={mb} />
        <Lbl p={m([-S3 / 2 - 0.62, 2.5 + 0.35])} text="2√3" color={GREEN} o={mb} />
        <Seg a={m(O)} b={m(B)} color={GOLD} w={10} p={ob} />
        <Lbl p={[m([0, 2])[0] + 36, m([0, 2])[1]]} text="4" color={GOLD} o={ob} />
        <Lbl p={m([-S3 / 2 + 0.45, 0.5 - 0.1])} text="2" color={RED} o={lo} />
      </Stage>
      <Eq y={130} start={t(0, 0.5)} size={56} tex={'\\text{distance } O \\text{ to } AB = ?'} />
      <Eq y={225} start={t(1, 0.6)} size={56} tex={'\\text{half chord } MB = 2\\sqrt3'} color={GREEN} />
      <Eq y={330} start={t(2, 0.35)} size={56} tex={'OM^2 = 4^2 - (2\\sqrt3)^2'} />
      <Eq y={425} start={t(2, 0.7)} size={56} tex={'\\phantom{OM^2} = 16 - 12 = 4'} />
      <Eq y={530} start={t(3, 0.2)} size={60} color={RED} tex={'OM = 2'} />
      <Fade start={t(3, 0.5)}>
        <Tag x={1010} y={640} color={RED} size={52}>= half the radius</Tag>
      </Fade>
    </>
  );
};

const SolFold: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const m = M0;
  const ray = ease(f, t(0, 0.1), 16);
  const lab2 = ease(f, t(0, 0.5), 12);
  const f1 = t(1, 0.15);
  const sa = fold(f, f1, 34);
  const tip = flipPt(sa, m(A), m(B), m(P));
  const rayO = ray * (1 - ease(f, f1 + 20, 10));
  const circ = ease(f, t(2, 0.15), 18);
  const pdot = ease(f, t(2, 0.55), 10);
  const hi = ease(f, t(3, 0.05), 12);
  const bp = sub(f, t(3, 0.6), t(3, 0.95));
  return (
    <>
      <Stage>
        <Fig m={m} sa={sa} />
        <Letters m={m} />
        <Seg a={m(O)} b={m(P)} color={C.ink} w={6} dash="12 9" o={rayO} p={ray} />
        <Lbl p={m([-S3 * 0.5 + 0.4, 0.5 - 0.35])} text="2" color={RED} o={lab2 * (1 - ease(f, f1 + 20, 10))} />
        <Lbl p={m([-S3 * 1.5 - 0.4, 1.5 + 0.2])} text="2" color={GREEN} o={lab2 * (1 - ease(f, f1 + 20, 10))} />
        <Dot p={tip} color={GOLD} r={14} o={ease(f, t(0, 0.5), 8)} />
        <Ring p={m(O)} f={f} start={f1 + 34} />
        {circ > 0 && <path d={`M ${mv(m, on(P, 4, -100))} ${arcTo(m, P, 4, -100, 38)}`} fill="none" stroke={GREEN} strokeWidth={6} strokeDasharray="14 10" opacity={circ} />}
        <Dot p={m(P)} r={12} o={pdot} />
        <Lbl p={m([-2 * S3, 2.6])} text="P" o={pdot} />
        <Seg a={m(P)} b={m(A)} color={GREEN} w={7} o={circ * (1 - hi)} />
        <Lbl p={m([-2 * S3 - 0.55, 0.0])} text="4" color={GREEN} o={circ * (1 - hi)} />
        <Seg a={m(P)} b={m(O)} color={RED} w={10} p={hi} />
        <Lbl p={m([-S3 - 0.1, 1.0 + 0.55])} text="4" color={RED} o={hi} />
        {bp > 0 && <circle cx={m(B)[0]} cy={m(B)[1]} r={18 + 26 * bp} fill="none" stroke={GOLD} strokeWidth={8} opacity={bp} />}
      </Stage>
      <Eq y={130} start={t(0, 0.4)} size={56} tex={'\\text{far point: } 2 + 2 = 4 \\text{ from } O'} />
      <Fade start={f1 + 34}>
        <Tag x={1010} y={250} color={GREEN} size={60}>lands on O!</Tag>
      </Fade>
      <Eq y={370} start={t(2, 0.5)} size={56} tex={'P = \\text{mirror image of } O'} />
      <Eq y={470} start={t(3, 0.1)} size={56} color={RED} tex={'PO = 4'} />
      <Eq y={565} start={t(3, 0.3)} size={56} tex={'\\text{circle } P \\text{ passes through } O'} />
      <Fade start={t(3, 0.6)}>
        <Tag x={1010} y={690} color={GOLD} size={52}>B never moves</Tag>
      </Fade>
    </>
  );
};

const SolSecond: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const m = M0;
  const f0 = t(0, 0.1);
  const sb = fold(f, f0, 34);
  const circ = ease(f, t(0, 0.6), 18);
  const pulse = sub(f, t(1, 0.1), t(1, 0.8));
  const tr = ease(f, t(2, 0.2), 28);
  const lens = ease(f, t(3, 0.1), 14);
  return (
    <>
      <Stage>
        <Fig m={m} sa={-1} sb={sb} lens={lens} />
        <Letters m={m} />
        <path d={`M ${mv(m, on(Q, 4, 280))} ${arcTo(m, Q, 4, 280, 142)}`} fill="none" stroke={VIO} strokeWidth={6} strokeDasharray="14 10" opacity={circ} />
        <path d={`M ${mv(m, on(P, 4, -100))} ${arcTo(m, P, 4, -100, 38)}`} fill="none" stroke={GREEN} strokeWidth={6} strokeDasharray="14 10" opacity={0.5} />
        <Dot p={m(Q)} r={12} o={circ} />
        <Lbl p={m([2 * S3, 2.6])} text="Q" o={circ} />
        <Dot p={m(P)} r={12} />
        <Lbl p={m([-2 * S3, 2.6])} text="P" />
        {pulse > 0 && (
          <>
            <circle cx={m(O)[0]} cy={m(O)[1]} r={16 + 30 * pulse} fill="none" stroke={GOLD} strokeWidth={8} opacity={pulse} />
            <circle cx={m(B)[0]} cy={m(B)[1]} r={16 + 30 * pulse} fill="none" stroke={GOLD} strokeWidth={8} opacity={pulse} />
          </>
        )}
        <path d={`M ${mv(m, B)} ${arcTo(m, Q, 4, 150, 210)}`} fill="none" stroke={VIO} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tr} />
        <path d={`M ${mv(m, B)} ${arcTo(m, P, 4, 30, -30)}`} fill="none" stroke={GREEN} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tr} />
        <LensTag m={m} o={lens} />
      </Stage>
      <Eq y={150} start={t(0, 0.6)} size={56} tex={'Q = \\text{other mirror image of } O'} />
      <Eq y={270} start={t(1, 0.3)} size={56} tex={'\\text{circle } Q \\text{ passes through } O, B'} />
      <Eq y={390} start={t(2, 0.3)} size={56} tex={'\\text{both arcs run } B \\to O'} />
      <Eq y={490} start={t(2, 0.7)} size={56} tex={'\\text{they cross only at } B \\text{ and } O'} />
      <Fade start={t(3, 0.3)}>
        <Tag x={1010} y={620} color={DARK} size={56}>lens = 3 layers</Tag>
      </Fade>
    </>
  );
};

// zoomed view for the area scenes
const Z1 = mm(135, 600, 800);
const Z2 = mm(100, 520, 740);
const ZClip: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => (
  <>
    <defs>
      <clipPath id={id}><rect x={30} y={108} width={950} height={742} rx={24} /></clipPath>
    </defs>
    <rect x={30} y={108} width={950} height={742} rx={24} fill={C.bg} stroke={C.line} strokeWidth={4} />
    <g clipPath={`url(#${id})`}>{children}</g>
  </>
);

const SolArea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const m = Z1;
  const tri = ease(f, t(0, 0.05), 18);
  const k = [0.25, 0.55, 0.85].map((x) => ease(f, t(0, x), 10));
  const ang = ease(f, t(1, 0.3), 14);
  const sec = ease(f, t(2, 0.35), 14);
  const half = ease(f, t(2, 0.7), 14);
  const obl = ease(f, t(2, 0.1), 14);
  const tp = (a: Pt, b: Pt, c: Pt) => [a, b, c].map((p) => m(p));
  const tr = tp(P, O, B);
  const done = t(6, 0.95);
  const rowOut = t(6, 0);
  const specs: ChipSpec[] = [0, 1, 2, 3, 4].map((i) => ({ start: t(6, 0.1 + i * 0.03), ok: i === 1 ? t(6, 0.9) : undefined }));
  return (
    <>
      <Stage>
        <ZClip id="sa-clip">
          <Fig m={m} sa={-1} sb={-1} lens={1} ghost={false} />
          <path d={sectorP(m)} fill={GREEN} fillOpacity={0.3 * sec} />
          <path d={`M ${tr.map((p) => p.join(' ')).join(' L ')} Z`} fill="#fff" fillOpacity={0.7 * sec} />
          <path d={halfR(m)} fill={GOLD} fillOpacity={0.95 * half} />
          <path d={`M ${tr.map((p) => p.join(' ')).join(' L ')} Z`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tri} />
          <Seg a={m(O)} b={m(B)} color={C.ink} w={7} dash="12 9" o={obl} />
          <path d={wedge(m, P, 0.8, -30, 30)} fill={GREEN} fillOpacity={0.5 * ang} stroke={GREEN} strokeWidth={4} opacity={ang} />
          <Lbl p={m([-2 * S3 + 1.35, 2])} text="60°" size={50} o={ang} />
          <Dot p={m(P)} r={12} />
          <Dot p={m(O)} r={10} />
          <Dot p={m(B)} r={10} />
          <Lbl p={m([-2 * S3 - 0.05, 2.45])} text="P" />
          <Lbl p={[m(O)[0] - 36, m(O)[1] + 8]} text="O" />
          <Lbl p={[m(B)[0] + 40, m(B)[1] - 4]} text="B" />
          <Lbl p={m([-2.62, 1.0])} text="4" color={RED} o={k[0]} />
          <Lbl p={m([-1.9, 3.35])} text="4" color={RED} o={k[1]} />
          <Lbl p={m([-0.85, 1.9])} text="4" color={RED} o={k[2]} />
        </ZClip>
      </Stage>
      <Eq y={128} start={t(0, 0.1)} out={t(2, 0)} size={56} tex={'PO = PB = OB = 4'} />
      <Eq y={225} start={t(1, 0.1)} out={t(2, 0)} size={56} color={GREEN} tex={'\\text{equilateral} \\Rightarrow \\angle P = 60^\\circ'} />
      <Eq y={128} start={t(2, 0.5)} out={rowOut} size={54} tex={'\\text{half lens} = \\text{slice} - \\text{triangle}'} />
      <Eq y={235} start={t(3, 0.3)} out={rowOut} size={58} color={GREEN} tex={'\\dfrac16 \\cdot 16\\pi = \\dfrac{8\\pi}{3}'} />
      <Eq y={380} start={t(4, 0.3)} out={rowOut} size={58} tex={'\\dfrac{\\sqrt3}{4} \\cdot 4^2 = 4\\sqrt3'} />
      <Eq y={525} start={t(5, 0.15)} out={rowOut} size={58} color={GOLD} tex={'\\text{half lens} = \\dfrac{8\\pi}{3} - 4\\sqrt3'} />
      <Fade start={t(5, 0.6)} out={rowOut}>
        <Tag x={1010} y={690} color={GOLD} size={56}>×2 for both halves</Tag>
      </Fade>
      <Eq y={128} start={t(6, 0.2)} size={62} color={C.green} tex={'\\dfrac{16\\pi}{3} - 8\\sqrt3'} />
      <Chips x={990} y={290} specs={specs} cols={2} />
      <Sequence from={done} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const m = Z2;
  const sl = ease(f, t(1, 0.35), 16);
  const rh = ease(f, t(3, 0.1), 24);
  const glow = sub(f, t(3, 0.5), t(3, 0.95)) + sub(f, t(4, 0.0), t(4, 0.5));
  const ob = ease(f, t(5, 0.2), 14);
  const pts = [P, B, Cc, O].map(() => 1);
  void pts;
  const rhomb = [P, B, Q, O].map((p) => m(p));
  const rhD = `M ${rhomb.map((p) => p.join(' ')).join(' L ')} Z`;
  return (
    <>
      <Stage>
        <ZClip id="s2-clip">
          <path d={`M ${mv(m, on(P, 4, -100))} ${arcTo(m, P, 4, -100, 38)}`} fill="none" stroke={GREEN} strokeWidth={4} strokeDasharray="12 9" opacity={0.6} />
          <path d={`M ${mv(m, on(Q, 4, 280))} ${arcTo(m, Q, 4, 280, 142)}`} fill="none" stroke={VIO} strokeWidth={4} strokeDasharray="12 9" opacity={0.6} />
          <path d={sectorP(m)} fill={GREEN} fillOpacity={0.38 * sl} stroke={GREEN} strokeWidth={5} opacity={sl} />
          <path d={sectorQ(m)} fill={VIO} fillOpacity={0.38 * sl} stroke={VIO} strokeWidth={5} opacity={sl} />
          <path d={lensD(m)} fill="none" stroke={GOLD} strokeWidth={4 + 12 * glow} opacity={Math.min(1, glow) * 0.95} />
          <path d={rhD} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - rh} />
          <Seg a={m(O)} b={m(B)} color={C.ink} w={6} dash="12 9" o={ob} />
          {[P, B, Q, O].map((p, i) => <Dot key={i} p={m(p)} r={12} />)}
          <Lbl p={m([-2 * S3 - 0.05, 2.5])} text="P" />
          <Lbl p={m([2 * S3 + 0.05, 2.5])} text="Q" />
          <Lbl p={[m(B)[0], m(B)[1] - 48]} text="B" />
          <Lbl p={[m(O)[0], m(O)[1] + 52]} text="O" />
          <Lbl p={[m(P)[0] + 90, m(P)[1] + 50]} text="60°" size={50} color={GREEN} o={sl} />
          <Lbl p={[m(Q)[0] - 90, m(Q)[1] + 50]} text="60°" size={50} color={VIO} o={sl} />
        </ZClip>
      </Stage>
      <Eq y={150} start={t(2, 0.3)} out={t(5, 0)} size={58} tex={'\\dfrac{8\\pi}{3} + \\dfrac{8\\pi}{3} = \\dfrac{16\\pi}{3}'} />
      <Fade start={t(3, 0.3)} out={t(5, 0)}>
        <Tag x={1010} y={330} color={C.ink} size={50}>slices cover the rhombus</Tag>
      </Fade>
      <Fade start={t(3, 0.55)} out={t(5, 0)}>
        <Tag x={1010} y={430} color={GOLD} size={50}>overlap = the lens</Tag>
      </Fade>
      <Fade start={t(4, 0.1)} out={t(5, 0)}>
        <Tag x={1010} y={530} color={RED} size={52}>lens counted twice</Tag>
      </Fade>
      <Eq y={640} start={t(4, 0.55)} out={t(5, 0)} size={50} tex={'\\text{slices} - \\text{rhombus} = \\text{lens once}'} />
      <Eq y={130} start={t(5, 0.3)} out={t(6, 0)} size={56} tex={'\\text{rhombus} = 2 \\times 4\\sqrt3'} />
      <Eq y={235} start={t(5, 0.75)} out={t(6, 0)} size={60} tex={'\\phantom{\\text{rhombus}} = 8\\sqrt3'} />
      <Eq y={150} start={t(6, 0.2)} out={t(7, 0)} size={60} color={C.green} tex={'\\dfrac{16\\pi}{3} - 8\\sqrt3'} />
      <Fade start={t(6, 0.55)} out={t(7, 0)}>
        <div style={{ position: 'absolute', left: 1010, top: 330, display: 'flex', alignItems: 'center', gap: 16 }}>
          <svg width={54} height={54} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.green} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <Tag x={0} y={0} rel color={C.green} size={48}>same answer</Tag>
        </div>
      </Fade>
      <Fade start={t(7, 0.25)}>
        <Card x={1000} y={200} w={870} color={GREEN}>
          <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.35 }}>
            Two equal circles overlap? <span style={{ color: GREEN }}>slices</span> − <span style={{ color: RED }}>rhombus</span>
          </div>
        </Card>
      </Fade>
    </>
  );
};

const TrapCard: React.FC<{ letter: string; lines: string[]; start: number; out?: number }> = ({ letter, lines, start, out }) => (
  <Fade start={start} out={out}>
    <div style={{ position: 'absolute', left: 1000, top: 140, width: 880, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 30, padding: '20px 32px', boxShadow: '0 8px 30px rgba(239,67,67,0.15)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginBottom: 10 }}>
        <Tag x={0} y={0} rel color={RED} size={48}>Choice {letter}</Tag>
        <svg width={54} height={54} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={RED} /><path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" /></svg>
      </div>
      {lines.map((l, i) => <div key={i}><Tex tex={l} size={54} /></div>)}
    </div>
  </Fade>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const m = M0;
  const inL = (a: number, b: number) => ease(f, t(a, 0), 10) * (1 - ease(f, t(b, 0), 10));
  const aO = inL(0, 1);
  const cO = inL(1, 2);
  const dO = inL(2, 3);
  const eO = inL(3, 4);
  const last = ease(f, t(4, 0), 10);
  const lensTwo = ease(f, t(1, 0.3), 12) * (1 - ease(f, t(2, 0), 8));
  return (
    <>
      <Stage>
        <Fig m={m} sa={-1} sb={-1} lens={1} />
        <Letters m={m} o={{ A: 0, C: 0 }} />
        {/* A: only the right half of the lens */}
        <path d={halfR(m)} fill={RED} fillOpacity={0.85 * aO} />
        <Lbl p={m([1.0, 0.9])} text="only half" color={RED} size={52} o={aO} />
        {/* C: the lens twice */}
        <path d={lensD(m)} fill={RED} fillOpacity={0.8 * cO} />
        <Lbl p={m([2.3, 2.4])} text="lens × 2" color={RED} size={48} o={lensTwo} />
        {/* D: one whole flap */}
        <path d={flapABd(m)} fill={RED} fillOpacity={0.45 * dO} stroke={RED} strokeWidth={8 * dO} />
        <Lbl p={m([-2.5, 0.3])} text="one flap" color={RED} size={52} o={dO} />
        {/* E: both flaps */}
        <path d={flapABd(m)} fill={RED} fillOpacity={0.4 * eO} />
        <path d={flapBCd(m)} fill={RED} fillOpacity={0.4 * eO} />
        <Lbl p={m([-2.5, 0.3])} text="120°" color={RED} size={52} o={eO} />
        <Lbl p={m([2.5, 0.3])} text="120°" color={RED} size={52} o={eO} />
        {/* last line: the lens sits inside one flap */}
        <path d={flapABd(m)} fill="none" stroke={RED} strokeWidth={9 * last} opacity={last} />
        <path d={lensD(m)} fill={DARK} fillOpacity={0.9 * last} />
        <Lbl p={m([-2.5, 0.3])} text="flap" color={RED} size={52} o={last} />
      </Stage>
      <TrapCard letter="A" start={t(0, 0.1)} out={t(1, 0)} lines={['\\dfrac{8\\pi}{3} - 4\\sqrt3', '= \\text{half the lens}']} />
      <TrapCard letter="C" start={t(1, 0.1)} out={t(2, 0)} lines={['2 \\times \\left(\\dfrac{16\\pi}{3} - 8\\sqrt3\\right)', '= \\dfrac{32\\pi}{3} - 16\\sqrt3']} />
      <TrapCard letter="D" start={t(2, 0.1)} out={t(3, 0)} lines={['\\dfrac{16\\pi}{3} - 4\\sqrt3', '= 120^\\circ \\text{ slice} - \\triangle AOB']} />
      <TrapCard letter="E" start={t(3, 0.1)} out={t(4, 0)} lines={['2 \\times \\left(\\dfrac{16\\pi}{3} - 4\\sqrt3\\right)', '= \\dfrac{32\\pi}{3} - 8\\sqrt3']} />
      <Fade start={t(2, 0.5)} out={t(3, 0)}>
        <Eq y={570} start={0} size={56} tex={'\\text{not the overlap}'} color={RED} />
      </Fade>
      <Fade start={t(3, 0.5)} out={t(4, 0)}>
        <Eq y={570} start={0} size={56} tex={'\\text{two } 120^\\circ \\text{ segments}'} color={RED} />
      </Fade>
      <Eq y={150} start={t(4, 0.1)} size={62} color={RED} tex={'E > \\text{one whole flap}'} />
      <Eq y={280} start={t(4, 0.55)} size={62} color={C.ink} tex={'\\text{overlap} \\le \\text{flap}'} />
      <Mk x={1760} y={160} ok={false} start={t(4, 0.3)} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const m = M0;
  const l1 = ease(f, t(0, 0.4), 12);
  return (
    <>
      <Stage>
        <Fig m={m} />
        <Letters m={m} />
        <Seg a={m(O)} b={m(B)} color={GOLD} w={9} p={l1} />
        <Lbl p={[m([0, 2])[0] + 34, m([0, 2])[1]]} text="6" color={GOLD} o={l1} />
        <Lbl p={m([-S3 - 0.6, 0.9])} text="6√3" color={GREEN} o={l1} />
        <Lbl p={m([S3 + 0.6, 0.9])} text="6√3" color={VIO} o={l1} />
      </Stage>
      <Eq y={150} start={t(0, 0.3)} size={56} tex={'\\text{Disk radius } 6'} />
      <Eq y={250} start={t(0, 0.7)} size={56} tex={'AB = BC = 6\\sqrt3,\\ \\ A \\neq C'} />
      <Eq y={370} start={t(1, 0.2)} size={56} tex={'\\text{Fold along both chords}'} />
      <Eq y={490} start={t(1, 0.6)} size={56} color={GREEN} tex={'\\text{3-layer area} = ?'} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const m = M0;
  const om = ease(f, t(0, 0.1), 14);
  const sa = fold(f, t(0, 0.55), 34);
  const sb = fold(f, t(0, 0.7), 34);
  const lens = ease(f, t(1, 0.0), 14);
  const half = ease(f, t(1, 0.6), 14);
  const sec = ease(f, t(1, 0.45), 14);
  const done = t(3, 0.92);
  return (
    <>
      <Stage>
        <Fig m={m} sa={sa} sb={sb} lens={lens} />
        <Letters m={m} />
        <Seg a={m(O)} b={m(M1)} color={C.ink} w={6} dash="12 9" o={om * (1 - lens)} />
        <Lbl p={m([-S3 / 2 + 0.55, 0.5 - 0.1])} text="3" color={RED} o={om * (1 - lens)} />
        <path d={sectorP(m)} fill={GREEN} fillOpacity={0.3 * sec} />
        <path d={halfR(m)} fill={GOLD} fillOpacity={0.95 * half} />
        <Seg a={m(O)} b={m(B)} color={C.ink} w={7} dash="12 9" o={lens} />
        <Lbl p={[m([0, 2])[0] - 44, m([0, 2])[1] - 70]} text="6" color={C.ink} o={lens} />
        <Dot p={m(P)} r={12} o={ease(f, t(0, 0.9), 8)} />
        <Lbl p={m([-2 * S3, 2.6])} text="P" o={ease(f, t(0, 0.9), 8)} />
      </Stage>
      <Eq y={130} start={t(0, 0.2)} out={t(2, 0)} size={56} tex={'3 = 6 \\div 2'} />
      <Eq y={235} start={t(1, 0.3)} out={t(2, 0)} size={56} tex={'OB = 6'} />
      <Eq y={340} start={t(1, 0.65)} out={t(2, 0)} size={54} tex={'\\text{half} = \\text{slice} - \\text{triangle}'} />
      <Eq y={150} start={t(2, 0.2)} out={t(3, 0.5)} size={58} color={GREEN} tex={'\\dfrac16 \\cdot 36\\pi = 6\\pi'} />
      <Eq y={320} start={t(2, 0.6)} out={t(3, 0.5)} size={58} tex={'\\dfrac{\\sqrt3}{4} \\cdot 6^2 = 9\\sqrt3'} />
      <Eq y={150} start={t(3, 0.2)} size={58} tex={'2\\,(6\\pi - 9\\sqrt3) ='} />
      <Fade start={t(3, 2.2)}>
        <div style={{ position: 'absolute', left: 1010, top: 270, border: `6px solid ${C.green}`, background: 'rgba(33,196,93,0.12)', borderRadius: 22, padding: '10px 36px', whiteSpace: 'nowrap' }}>
          <Tex tex={'12\\pi - 18\\sqrt3'} size={72} color={C.green} />
        </div>
      </Fade>
      <Sequence from={done} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const m = M0;
  const circ = ease(f, t(0, 0.3), 20);
  const sec = ease(f, t(1, 0.2), 14);
  const half = ease(f, t(1, 0.45), 14);
  return (
    <>
      <Stage>
        <Fig m={m} sa={-1} sb={-1} lens={1} />
        <Letters m={m} o={{ A: 0, C: 0 }} />
        <path d={`M ${mv(m, on(P, 4, -100))} ${arcTo(m, P, 4, -100, 38)}`} fill="none" stroke={GREEN} strokeWidth={6} strokeDasharray="14 10" opacity={circ} />
        <Dot p={m(P)} r={12} o={circ} />
        <Lbl p={m([-2 * S3, 2.6])} text="P" o={circ} />
        <path d={sectorP(m)} fill={GREEN} fillOpacity={0.3 * sec} />
        <path d={halfR(m)} fill={GOLD} fillOpacity={0.9 * half} />
      </Stage>
      <Fade start={t(0, 0.15)} out={t(1, 0)}>
        <Card x={1000} y={200} w={880} color={GREEN}>
          <div style={{ fontSize: 58, fontWeight: 800, lineHeight: 1.3 }}>
            Folded edge = the circle’s <span style={{ color: GREEN }}>mirror image</span>
          </div>
        </Card>
      </Fade>
      <Fade start={t(1, 0.15)}>
        <Card x={1000} y={200} w={880} color={VIO}>
          <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.3 }}>Split the overlap into</div>
          <Tex tex={'\\text{slices} - \\text{triangles}'} size={62} color={VIO} />
        </Card>
      </Fade>
      <SignOff start={t(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause([], true, false),
  'sol1-chord': SolChord,
  'sol1-fold': SolFold,
  'sol1-second': SolSecond,
  'sol1-area': SolArea,
  sol2: SolTwo,
  traps: Traps,
  variant: Variant,
  try2: makePause([{ tex: '\\text{radius } 6,\\ AB = BC = 6\\sqrt3', y: 160 }, { tex: '\\text{3-layer area} = ?', y: 290 }], false, true),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the hook + both flaps folded, the dark lens, "4√3" on the chords, "r = 4". No answer.
export const Thumb: React.FC = () => {
  const m = mm(75, 340, 330);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Big', <span key="r" style={{ color: RED }}>Is This?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Fig m={m} sa={-1} sb={-1} lens={1} />
        <Seg a={m(O)} b={m([0, -4])} color={GOLD} w={8} dash="12 9" />
        <Lbl p={m([1.25, -2.1])} text="r = 4" size={52} color={C.ink} />
        <Lbl p={m([-S3 - 0.62, 1.25])} text="4√3" size={50} color="#0a8f60" />
        <Lbl p={m([S3 + 0.62, 1.25])} text="4√3" size={50} color={VIO} />
        <Dot p={m(O)} r={11} />
        <Dot p={m(B)} r={11} />
        <Lbl p={[m(O)[0] - 34, m(O)[1] + 34]} text="O" size={52} />
        <Lbl p={[m(B)[0] + 40, m(B)[1] - 2]} text="B" size={52} />
        <Arrow a={m([3.1, 3.7])} b={m([0.5, 2.5])} color={RED} w={14} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
