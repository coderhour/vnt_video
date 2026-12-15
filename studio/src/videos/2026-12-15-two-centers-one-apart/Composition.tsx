import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Pill } from '../../lib/ui';

export const SLUG = '2026-12-15-two-centers-one-apart';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const GI = C.primary; // incircle / I
const GO = C.violet; // circumcircle / O
const CA = '#f59f0a'; // corner A tangents
const CB = '#3c83f6'; // corner B tangents
const CC = '#e0529c'; // corner C tangents

// ---------- geometry: maths plane, y up, 40 px per unit, origin at screen (180, 610) ----------
const K = 40;
const m = (x: number, y: number): Pt => [180 + K * x, 610 - K * y];
const PB = m(0, 0);
const PC = m(14, 0);
const PA = m(5, 12);
const PH = m(5, 0);
const PI = m(6, 4);
const OY = 33 / 8;
const PO = m(7, OY);
const R_I = 4 * K; // 160
const R_O = (65 / 8) * K; // 325
const TBC = m(6, 0);
const TAB = m(30 / 13, 72 / 13);
const TCA = m(9.2, 6.4);
const PM = m(9.5, 6); // midpoint of CA (trap D)
const GAPMID: Pt = [(PI[0] + PO[0]) / 2, (PI[1] + PO[1]) / 2];
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; prog?: number }> = ({ a, b, color, w = 7, o = 1, dash, prog = 1 }) => {
  if (o <= 0 || prog <= 0) return null;
  const e = lerp(a, b, prog);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );
const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />);
const Shade: React.FC<{ pts: Pt[]; color: string; o: number }> = ({ pts, color, o }) => (o <= 0 ? null : <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} opacity={o} />);
const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 28 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />);
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));

/** A circle that draws itself on (prog 0→1). */
const Circ: React.FC<{ c: Pt; r: number; color: string; prog?: number; o?: number; w?: number; fill?: boolean; fo?: number; dash?: string }> = ({ c, r, color, prog = 1, o = 1, w = 7, fill = false, fo = 0.1, dash }) => {
  if (o <= 0 || prog <= 0) return null;
  return (
    <g opacity={o}>
      {fill && <circle cx={c[0]} cy={c[1]} r={r} fill={color} opacity={fo * Math.min(1, prog * 1.5)} />}
      <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={dash ?? `${prog} 1`} transform={`rotate(-90 ${c[0]} ${c[1]})`} />
    </g>
  );
};

const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c = (i - (n - 1) / 2) * 14;
        const cx = mx + ux * c;
        const cy = my + uy * c;
        return <line key={i} x1={cx - uy * 16} y1={cy + ux * 16} x2={cx + uy * 16} y2={cy - ux * 16} />;
      })}
    </g>
  );
};
const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 22 }) => {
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
/** Point `d` px away from the middle of pq, on the side away from `from`. */
const away = (p: Pt, q: Pt, from: Pt, d: number): Pt => {
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  let nx = -(q[1] - p[1]) / len;
  let ny = (q[0] - p[0]) / len;
  if ((mx - from[0]) * nx + (my - from[1]) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [mx + nx * d, my + ny * d];
};

/** Triangle outline + vertex letters (+ optional side labels) for any triangle (pixel points). */
const TriP: React.FC<{ a: Pt; b: Pt; c: Pt; prog?: number; letters?: number; sides?: [string, string, string]; sideO?: number; sideColor?: string; fill?: string; fo?: number; lw?: number; ia?: Pt; ib?: Pt; ic?: Pt }> = ({ a, b, c, prog = 1, letters = 1, sides, sideO = 1, sideColor = C.ink, fill, fo = 0.1, lw = 8, ia = [56, 6], ib = [-44, 30], ic = [44, 30] }) => {
  const cen: Pt = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
  return (
    <g>
      <Poly pts={[a, b, c]} progress={prog} color={C.ink} width={lw} fill={fill} fillOpacity={fo} />
      <Lbl p={[a[0] + ia[0], a[1] + ia[1]]} text="A" o={letters} />
      <Lbl p={[b[0] + ib[0], b[1] + ib[1]]} text="B" o={letters} />
      <Lbl p={[c[0] + ic[0], c[1] + ic[1]]} text="C" o={letters} />
      {sides && (
        <>
          <Lbl p={away(a, b, cen, 40)} text={sides[0]} o={sideO} color={sideColor} />
          <Lbl p={away(b, c, cen, 42)} text={sides[1]} o={sideO} color={sideColor} />
          <Lbl p={away(c, a, cen, 40)} text={sides[2]} o={sideO} color={sideColor} />
        </>
      )}
    </g>
  );
};
const Tri: React.FC<{ ia?: Pt; prog?: number; letters?: number; sides?: boolean; sideO?: number; sideColor?: string; fill?: string; fo?: number; lw?: number }> = ({ sides, ...rest }) => (
  <TriP a={PA} b={PB} c={PC} sides={sides ? ['13', '14', '15'] : undefined} {...rest} />
);

const GridG: React.FC<{ o: number }> = ({ o }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={C.line} strokeWidth={2.5}>
      {Array.from({ length: 15 }, (_, i) => (
        <line key={`v${i}`} x1={m(i, 0)[0]} y1={m(i, 0)[1]} x2={m(i, 12)[0]} y2={m(i, 12)[1]} />
      ))}
      {Array.from({ length: 13 }, (_, j) => (
        <line key={`h${j}`} x1={m(0, j)[0]} y1={m(0, j)[1]} x2={m(14, j)[0]} y2={m(14, j)[1]} />
      ))}
    </g>
  );

/** I and O (dots + letters) and the two circles. */
const Centers: React.FC<{ circ?: number; labels?: number; dots?: number; cO?: number; cI?: number; wI?: number; wO?: number }> = ({ circ = 1, labels = 1, dots = 1, cO, cI, wI = 7, wO = 7 }) => (
  <g>
    <Circ c={PI} r={R_I} color={GI} prog={circ} o={cI ?? 1} w={wI} fill fo={0.08} />
    <Circ c={PO} r={R_O} color={GO} prog={circ} o={cO ?? 1} w={wO} />
    <Dot p={PI} color={GI} r={11} o={dots} />
    <Dot p={PO} color={GO} r={11} o={dots} />
    <Lbl p={[PI[0] - 30, PI[1] + 46]} text="I" color={GI} o={labels} />
    <Lbl p={[PO[0] + 34, PO[1] - 44]} text="O" color={GO} o={labels} />
  </g>
);

// ---------- the x6 magnifier on the I–O gap ----------
const ZOOM = 6;
const LR = 170;
const magIO = (cx: number, cy: number): { i: Pt; o: Pt } => ({ i: [cx - 0.5 * K * ZOOM, cy + (K / 16) * ZOOM], o: [cx + 0.5 * K * ZOOM, cy - (K / 16) * ZOOM] });
const MagSvg: React.FC<{ cx: number; cy: number; o: number; link?: number; q?: number; legs?: number; legs2?: number; zone?: number }> = ({ cx, cy, o, link = 1, q = 0, legs = 0, legs2 = 0, zone = 1 }) => {
  if (o <= 0) return null;
  const { i, o: oo } = magIO(cx, cy);
  const corner: Pt = [oo[0], i[1]];
  const ang = Math.atan2(cy - GAPMID[1], cx - GAPMID[0]);
  const edge: Pt = [cx - Math.cos(ang) * LR, cy - Math.sin(ang) * LR];
  return (
    <g opacity={o}>
      <Circ c={GAPMID} r={30} color={C.ink} o={zone} w={5} />
      <Seg a={[GAPMID[0] + Math.cos(ang) * 30, GAPMID[1] + Math.sin(ang) * 30]} b={edge} color={C.ink} w={4} dash="10 9" o={0.45 * link} />
      <circle cx={cx} cy={cy} r={LR} fill="#fff" stroke={C.ink} strokeWidth={7} />
      <Seg a={i} b={oo} color={C.red} w={6} dash="12 9" o={q} />
      <Lbl p={[cx, cy - 78]} text="?" color={C.red} size={72} o={q} />
      <Seg a={i} b={corner} color={CB} w={8} prog={legs} o={legs > 0 ? 1 : 0} />
      <Seg a={corner} b={oo} color={CA} w={8} prog={legs2} o={legs2 > 0 ? 1 : 0} />
      <RightMark at={corner} toward={i} along={oo} o={legs2} s={20} />
      <Dot p={i} color={GI} r={13} />
      <Dot p={oo} color={GO} r={13} />
      <Lbl p={[i[0] - 8, i[1] + 52]} text="I" color={GI} size={52} o={legs > 0 ? 0 : 1} />
      <Lbl p={[oo[0] + 6, oo[1] - 46]} text="O" color={GO} size={52} o={q > 0 ? 0 : 1} />
      <Lbl p={[cx, cy + LR - 34]} text="×6" color={C.muted} size={44} />
    </g>
  );
};
/** HTML labels of the lens (fractions in KaTeX). */
const MagTex: React.FC<{ cx: number; cy: number; o: number; legs: number; legs2: number }> = ({ cx, cy, o, legs, legs2 }) => {
  const { i, o: oo } = magIO(cx, cy);
  return (
    <div style={{ opacity: o }}>
      {legs > 0 && <TexAt p={[(i[0] + oo[0]) / 2, i[1] + 52]} tex="1" size={56} color={CB} o={legs} />}
      {legs2 > 0 && <TexAt p={[oo[0] - 84, (i[1] + oo[1]) / 2 - 44]} tex={T`\dfrac18`} size={52} color={CA} o={legs2} />}
    </div>
  );
};

/** KaTeX centred on a pixel point (HTML overlay), optional white pill behind it. */
const TexAt: React.FC<{ p: Pt; tex: string; size?: number; color?: string; o?: number; bg?: boolean }> = ({ p, tex, size = 52, color = C.ink, o = 1, bg = false }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%,-50%)', whiteSpace: 'nowrap', opacity: o, ...(bg && { background: 'rgba(255,255,255,0.92)', borderRadius: 16, padding: '4px 14px' }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

// ---------- panel helpers (HTML, right side) ----------
const PX = 900;
const Rw: React.FC<{ y: number; start: number; tex: string; size?: number; color?: string; x?: number; end?: number }> = ({ y, start, tex, size = 52, color = C.ink, x = PX, end }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : fadeTo(f, end, 0);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 12) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Note: React.FC<{ from: number; to?: number; y?: number; x?: number; w?: number; size?: number; color?: string; children: React.ReactNode }> = ({ from, to, y = 300, x = PX, w = 960, size = 52, color = C.ink, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 12) * (to === undefined ? 1 : 1 - ease(f, to, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, color, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>{children}</div>;
};
const Box: React.FC<{ x: number; y: number; w: number; start: number; color?: string; end?: number; children: React.ReactNode }> = ({ x, y, w, start, color = C.violet, end, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start) * (end === undefined ? 1 : fadeTo(f, end, 0));
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 28, padding: '18px 30px', textAlign: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${p})`, boxShadow: '0 10px 30px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const CH = [T`\dfrac{\sqrt{65}}{8}`, T`\dfrac{\sqrt{65}}{4}`, T`\dfrac{3\sqrt{65}}{8}`, T`\dfrac{\sqrt{65}}{2}`, T`\sqrt{65}`];
const Chip: React.FC<{ i: number; x: number; y: number; start: number; glow?: number; w?: number; tex?: string; strike?: number; h?: number; dim?: number }> = ({ i, x, y, start, glow = 0, w = 300, tex, strike = 0, h = 132, dim = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, background: glow > 0 ? 'rgba(33,196,93,0.18)' : C.card, border: `5px solid ${glow > 0 ? C.green : C.line}`, borderRadius: 22, boxShadow: glow > 0 ? `0 0 ${30 * glow}px rgba(33,196,93,0.6)` : '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (1 - dim) }}>
      <span style={{ fontSize: 40, color: C.muted, fontWeight: 900 }}>{'ABCDE'[i]}</span>
      <Tex tex={tex ?? CH[i]} size={52} />
      {strike > 0 && <div style={{ position: 'absolute', left: 14, right: 14, top: h / 2 - 3, height: 7, borderRadius: 4, background: C.red, transform: `scaleX(${strike})`, transformOrigin: 'left' }} />}
    </div>
  );
};

const Pause: (qtext: string) => SceneComponent = (qtext) => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Tri sides />
        <Centers />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1440} y={400} tick={TICK} />
      <Note from={4} y={700} x={PX} size={48}>
        <span style={fadeUp(f, 4)}>{qtext}</span>
      </Note>
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const lens = ease(f, l(1, 0.05), 14);
  return (
    <>
      <Stage>
        <Tri sides />
        <Centers circ={1} cI={1} cO={1} labels={ease(f, 28, 8)} dots={ease(f, 28, 8)} />
        <Ring p={PI} color={GI} o={pulse(f, 30, 50)} r={34} />
        <Ring p={PO} color={GO} o={pulse(f, 44, 64)} r={34} />
        <MagSvg cx={1650} cy={470} o={lens} link={1} zone={1} />
      </Stage>
      <Note from={12} y={130} x={PX} size={52} w={960}>
        <span style={{ color: GI }}>I</span>: center of the inscribed circle
      </Note>
      <Note from={30} y={215} x={PX} size={52} w={960}>
        <span style={{ color: GO }}>O</span>: center of the circle through the corners
      </Note>
      <Box x={950} y={650} w={910} start={l(1, 0.3)} color={C.violet}>
        <div>
          more than <span style={{ color: C.red }}>1</span> unit, or less?
        </div>
        <div style={{ color: C.primary, marginTop: 6 }}>Guess now!</div>
      </Box>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const sideP = pulse(f, l(0, 0.1), l(1, 0));
  const inP = pulse(f, l(1, 0.45), l(2, 0));
  const ouP = pulse(f, l(2, 0.4), l(3, 0));
  const chipAt = (i: number) => [l(3, 0.08), l(3, 0.4), l(3, 0.75), l(4, 0.1), l(4, 0.5)][i];
  return (
    <>
      <Stage>
        <Tri sides sideO={1} sideColor={sideP > 0.3 ? C.red : C.ink} />
        <Centers circ={1} wI={7 + 6 * inP} wO={7 + 6 * ouP} />
        <Ring p={PI} color={GI} o={inP * 0.8} r={190} />
      </Stage>
      <div style={{ position: 'absolute', left: PX, top: 100, width: 960, boxSizing: 'border-box', background: C.card, border: `5px solid ${C.line}`, borderRadius: 28, padding: '22px 34px', fontSize: 46, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 10px 30px rgba(30,40,80,0.08)', ...fadeUp(f, 0) }}>
        A triangle has side lengths <b style={{ color: sideP > 0.3 ? C.red : C.ink }}>13, 14, and 15</b>. What is the distance between the center of its{' '}
        <b style={{ color: inP > 0.3 ? GI : C.ink }}>inscribed circle</b> and the center of the circle <b style={{ color: ouP > 0.3 ? GO : C.ink }}>through its vertices</b>?
      </div>
      {CH.map((_, i) => {
        const g = pulse(f, chipAt(i), chipAt(i) + 30);
        return <Chip key={i} i={i} x={PX + (i % 3) * 320} y={430 + Math.floor(i / 3) * 165} w={300} h={150} start={l(2, 0.6)} glow={g} />;
      })}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const a1 = ease(f, l(1, 0.1), 16);
  const a2 = ease(f, l(2, 0.05), 16);
  return (
    <>
      <Stage>
        <Tri letters={1} />
        <Circ c={PI} r={R_I} color={GI} prog={a1} fill fo={0.14} w={9} />
        {[TBC, TAB, TCA].map((p, i) => (
          <Dot key={i} p={p} color={GI} r={11} o={ease(f, l(1, 0.3 + i * 0.12), 8)} />
        ))}
        <Dot p={PI} color={GI} r={12} o={ease(f, l(1, 0.5), 8)} />
        <Lbl p={[PI[0] - 30, PI[1] + 46]} text="I" color={GI} o={ease(f, l(1, 0.55), 8)} />
        <Circ c={PO} r={R_O} color={GO} prog={a2} w={9} />
        {[PA, PB, PC].map((p, i) => (
          <Dot key={i} p={p} color={GO} r={11} o={ease(f, l(2, 0.25 + i * 0.12), 8)} />
        ))}
        <Dot p={PO} color={GO} r={12} o={ease(f, l(2, 0.5), 8)} />
        <Lbl p={[PO[0] + 34, PO[1] - 44]} text="O" color={GO} o={ease(f, l(2, 0.55), 8)} />
        <Seg a={PI} b={PO} color={C.red} w={5} dash="8 8" o={ease(f, l(2, 0.65), 10)} />
        <Lbl p={[GAPMID[0] + 6, GAPMID[1] - 66]} text="?" color={C.red} size={72} o={ease(f, l(2, 0.7), 10)} />
      </Stage>
      <Note from={l(1, 0.2)} y={170} size={52}>
        <span style={{ color: GI }}>Inscribed circle</span>: touches all 3 sides. Its center is <span style={{ color: GI }}>I</span>.
      </Note>
      <Note from={l(2, 0.15)} y={400} size={52}>
        <span style={{ color: GO }}>Circle through A, B, C</span>. Its center is <span style={{ color: GO }}>O</span>.
      </Note>
      <Note from={l(2, 0.6)} y={640} size={60} color={C.red}>
        Distance from I to O = ?
      </Note>
    </>
  );
};

const Try1 = Pause('Distance from I to O?');

const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <GridG o={ease(f, 4, 20)} />
        <g stroke={C.muted} strokeWidth={4} opacity={ease(f, 8, 20)}>
          <line x1={m(0, 0)[0]} y1={m(0, 0)[1]} x2={m(14.6, 0)[0]} y2={m(14.6, 0)[1]} />
          <line x1={m(0, 0)[0]} y1={m(0, 0)[1]} x2={m(0, 12.6)[0]} y2={m(0, 12.6)[1]} />
        </g>
        <Shade pts={[PB, PH, PA]} color={C.violet} o={0.2 * ease(f, l(3, 0.1), 14)} />
        <Shade pts={[PH, PC, PA]} color={CA} o={0.22 * ease(f, l(3, 0.1), 14)} />
        <Tri letters={0} lw={7} />
        <Dot p={PB} color={C.ink} o={ease(f, l(1, 0.3), 8)} />
        <Dot p={PC} color={C.ink} o={ease(f, l(1, 0.6), 8)} />
        <Lbl p={[PB[0] - 40, PB[1] + 30]} text="B" o={ease(f, l(1, 0.3), 8)} />
        <Lbl p={[PC[0] + 40, PC[1] + 30]} text="C" o={ease(f, l(1, 0.6), 8)} />
        <Seg a={PA} b={PH} color={C.red} w={7} dash="14 10" prog={ease(f, l(2, 0.1), 25)} />
        <Dot p={PH} color={C.red} r={8} o={ease(f, l(2, 0.25), 8)} />
        <Lbl p={[(PB[0] + PH[0]) / 2, PB[1] + 46]} text="5" o={ease(f, l(4, 0.15), 10)} />
        <Lbl p={[(PH[0] + PC[0]) / 2, PB[1] + 46]} text="9" o={ease(f, l(4, 0.3), 10)} />
        <RightMark at={PH} toward={PA} along={PB} o={ease(f, l(3, 0.15), 10)} s={26} />
        <Lbl p={[PH[0] - 36, (PA[1] + PH[1]) / 2]} text="12" color={C.red} o={ease(f, l(3, 0.8), 10)} />
        <Dot p={PA} color={C.ink} o={ease(f, l(2, 0.05), 8)} />
        <Lbl p={[PA[0] + 56, PA[1] + 6]} text="A" o={ease(f, l(2, 0.05), 8)} />
      </Stage>
      <Rw y={110} start={l(1, 0.3)} tex={T`B=(0,0)\quad C=(14,0)`} />
      <Box x={PX} y={240} w={400} start={l(3, 0.25)} color={C.violet}>
        5 · 12 · 13
      </Box>
      <Box x={PX + 440} y={240} w={400} start={l(3, 0.45)} color={CA}>
        9 · 12 · 15
      </Box>
      <Rw y={380} start={l(3, 0.8)} tex={T`\text{height}=12`} color={C.red} />
      <Rw y={470} start={l(4, 0.45)} tex={T`5+9=14\ \checkmark`} color={C.green} />
      <Rw y={565} start={l(5, 0.1)} tex={T`A=(5,12)`} />
      <Rw y={665} start={l(5, 0.5)} tex={T`\text{Area}=\dfrac12\cdot14\cdot12=84`} size={60} />
    </>
  );
};

const Incenter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const slice = ease(f, l(0, 0.3), 14) * (1 - 0.8 * ease(f, l(4, 0), 14));
  const tan = ease(f, l(4, 0.05), 14);
  const lab = ease(f, l(5, 0.2), 12);
  return (
    <>
      <Stage>
        <GridG o={0.55} />
        <Shade pts={[PA, PB, PI]} color={CB} o={0.16 * slice} />
        <Shade pts={[PB, PC, PI]} color={CC} o={0.16 * slice} />
        <Shade pts={[PC, PA, PI]} color={CA} o={0.16 * slice} />
        <Tri />
        <Circ c={PI} r={R_I} color={GI} prog={ease(f, l(3, 0.25), 20)} w={6} fill fo={0.06} />
        {/* the three slices meet at I */}
        <Seg a={PI} b={PA} color={C.ink} w={4} dash="10 9" o={ease(f, l(0, 0.3), 10) * (1 - ease(f, l(1, 0), 10))} />
        <Seg a={PI} b={PB} color={C.ink} w={4} dash="10 9" o={ease(f, l(0, 0.4), 10) * (1 - ease(f, l(1, 0), 10))} />
        <Seg a={PI} b={PC} color={C.ink} w={4} dash="10 9" o={ease(f, l(0, 0.5), 10) * (1 - ease(f, l(1, 0), 10))} />
        {/* radii to the three sides */}
        <Seg a={PI} b={TBC} color={GI} w={7} prog={ease(f, l(1, 0.1), 14)} />
        <Seg a={PI} b={TAB} color={GI} w={7} prog={ease(f, l(1, 0.3), 14)} />
        <Seg a={PI} b={TCA} color={GI} w={7} prog={ease(f, l(1, 0.5), 14)} />
        <RightMark at={TBC} toward={PI} along={PC} o={ease(f, l(1, 0.5), 8)} s={18} />
        <RightMark at={TAB} toward={PI} along={PB} o={ease(f, l(1, 0.65), 8)} s={18} />
        <RightMark at={TCA} toward={PI} along={PC} o={ease(f, l(1, 0.8), 8)} s={18} />
        <Dot p={PI} color={GI} r={12} />
        <Lbl p={[PI[0] - 30, PI[1] + 50]} text="I" color={GI} />
        <Lbl p={[PI[0] + 22, PI[1] + 60]} text="r" color={GI} size={48} o={ease(f, l(1, 0.5), 8) * (1 - ease(f, l(3, 0), 8))} />
        <Lbl p={[PI[0] + 30, (PI[1] + TBC[1]) / 2]} text="4" color={GI} size={52} o={ease(f, l(3, 0.45), 8)} />
        {/* six tangent segments: equal pairs share a colour */}
        <Seg a={PB} b={TBC} color={CB} w={9} prog={tan} />
        <Seg a={PB} b={TAB} color={CB} w={9} prog={tan} />
        <Seg a={PC} b={TBC} color={CC} w={9} prog={tan} />
        <Seg a={PC} b={TCA} color={CC} w={9} prog={tan} />
        <Seg a={PA} b={TAB} color={CA} w={9} prog={tan} />
        <Seg a={PA} b={TCA} color={CA} w={9} prog={tan} />
        <Lbl p={[300, 655]} text="x" color={CB} size={52} o={lab} />
        <Lbl p={[168, 499]} text="x" color={CB} size={52} o={lab} />
        <Lbl p={[580, 655]} text="14−x" color={CC} size={48} o={lab} />
        <Lbl p={[724, 468]} text="14−x" color={CC} size={48} o={lab} />
        <Lbl p={[250, 238]} text="13−x" color={CA} size={48} o={lab} />
        <Lbl p={[548, 206]} text="13−x" color={CA} size={48} o={lab} />
        <Seg a={PA} b={PC} color={C.ink} w={4} o={pulse(f, l(6, 0.1), l(6, 0.7)) * 0.9} />
        <Dot p={TBC} color={GI} r={11} o={ease(f, l(7, 0.1), 8)} />
        <Lbl p={[TBC[0], TBC[1] + 52]} text="6" color={C.ink} size={52} o={ease(f, l(7, 0.1), 8) * (1 - lab)} />
      </Stage>
      <Rw y={110} start={l(2, 0.45)} tex={T`\dfrac12\,r\,(13+14+15)=21r`} />
      <Rw y={250} start={l(3, 0.15)} tex={T`21r=84\ \Rightarrow\ r=4`} color={GI} />
      <Rw y={375} start={l(5, 0.45)} tex={T`B:x\quad C:14-x\quad A:13-x`} size={50} />
      <Rw y={495} start={l(6, 0.2)} tex={T`(13-x)+(14-x)=15`} />
      <Rw y={610} start={l(6, 0.55)} tex={T`27-2x=15\ \Rightarrow\ x=6`} />
      <Rw y={735} start={l(7, 0.4)} tex={T`I=(6,4)`} color={GI} size={64} />
    </>
  );
};

const Circum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const s0 = l(2, 0.05);
  const w = ease(f, s0, 12) * (1 - ease(f, l(2, 0.75), 14));
  const oy = OY + 3.4 * Math.sin(Math.max(0, f - s0) / 40 * Math.PI) * w;
  const Op = m(7, oy);
  const E = m(7, 0);
  const P12 = m(7, 12);
  return (
    <>
      <Stage>
        <GridG o={0.5} />
        <Shade pts={[PB, E, Op]} color={CB} o={0.18 * ease(f, l(3, 0.1), 14) * (1 - ease(f, l(4, 0), 10))} />
        <Shade pts={[PA, P12, Op]} color={CA} o={0.2 * ease(f, l(4, 0.1), 14)} />
        <Tri letters={1} ia={[-44, -4]} />
        <Circ c={PI} r={R_I} color={GI} o={0.3} w={5} />
        <Dot p={PI} color={GI} r={10} o={0.6} />
        {/* equal distances OB = OC */}
        <Seg a={Op} b={PB} color={CB} w={6} dash="12 10" o={ease(f, l(0, 0.15), 10)} />
        <Seg a={Op} b={PC} color={CC} w={6} dash="12 10" o={ease(f, l(0, 0.3), 10)} />
        <Ticks p={Op} q={PB} n={1} color={C.ink} o={ease(f, l(0, 0.55), 8)} />
        <Ticks p={Op} q={PC} n={1} color={C.ink} o={ease(f, l(0, 0.55), 8)} />
        {/* perpendicular bisector x = 7 */}
        <Seg a={E} b={P12} color={C.muted} w={5} dash="14 10" prog={ease(f, l(1, 0.1), 24)} />
        <Dot p={E} color={C.muted} r={8} o={ease(f, l(1, 0.1), 8)} />
        <Lbl p={[E[0], E[1] + 46]} text="7" size={52} o={ease(f, l(1, 0.35), 8)} />
        <RightMark at={E} toward={m(7, 1)} along={PC} o={ease(f, l(1, 0.4), 8)} s={20} />
        <Ticks p={PB} q={E} n={2} color={C.ink} o={ease(f, l(1, 0.5), 8)} />
        <Ticks p={E} q={PC} n={2} color={C.ink} o={ease(f, l(1, 0.5), 8)} />
        {/* O and its height y */}
        <Seg a={E} b={Op} color={C.red} w={6} dash="8 8" o={ease(f, l(2, 0.1), 10)} />
        <Lbl p={[E[0] + 34, (E[1] + Op[1]) / 2 + 36]} text="y" color={C.red} size={56} o={ease(f, l(2, 0.15), 8)} />
        <Seg a={Op} b={PA} color={CA} w={6} dash="12 10" o={ease(f, l(2, 0.45), 10)} />
        {/* OB triangle (legs 7, y) */}
        <Seg a={Op} b={PB} color={CB} w={9} o={ease(f, l(3, 0.1), 10)} />
        <Lbl p={[(PB[0] + E[0]) / 2, PB[1] + 46]} text="7" color={CB} size={52} o={ease(f, l(3, 0.2), 8)} />
        <RightMark at={E} toward={Op} along={PB} o={ease(f, l(3, 0.2), 8)} s={20} />
        {/* OA triangle (legs 2, 12 − y) */}
        <Seg a={Op} b={PA} color={CA} w={9} o={ease(f, l(4, 0.1), 10)} />
        <Seg a={PA} b={P12} color={C.ink} w={5} dash="10 8" o={ease(f, l(4, 0.15), 10)} />
        <Lbl p={[(PA[0] + P12[0]) / 2 + 28, PA[1] + 42]} text="2" color={CA} size={52} o={ease(f, l(4, 0.25), 8)} />
        <Lbl p={[P12[0] + 86, (P12[1] + Op[1]) / 2 - 30]} text="12−y" color={CA} size={48} o={ease(f, l(4, 0.4), 8)} />
        <RightMark at={P12} toward={PA} along={Op} o={ease(f, l(4, 0.3), 8)} s={20} />
        <Dot p={Op} color={GO} r={12} />
        <Lbl p={[Op[0] + 40, Op[1] - 34]} text="O" color={GO} />
      </Stage>
      <Rw y={100} start={l(3, 0.3)} tex={T`OB^2=7^2+y^2`} color={CB} size={50} />
      <Rw y={190} start={l(5, 0.35)} tex={T`OA^2=2^2+(12-y)^2`} color={CA} size={50} />
      <Rw y={285} start={l(6, 0.45)} tex={T`(12-y)^2=144-24y+y^2`} size={46} color={CA} />
      <Rw y={385} start={l(6, 0.85)} tex={T`49+y^2=4+144-24y+y^2`} size={46} end={l(7, 0.2)} />
      <Rw y={385} start={l(7, 0.25)} tex={T`49+\cancel{y^2}=4+144-24y+\cancel{y^2}`} size={46} color={C.red} />
      <Rw y={485} start={l(7, 0.55)} tex={T`49=148-24y`} size={50} />
      <Rw y={580} start={l(7, 0.85)} tex={T`24y=99`} size={50} />
      <Rw y={680} start={l(8, 0.3)} tex={T`y=\dfrac{99}{24}=\dfrac{33}{8}`} size={56} color={C.green} />
      <Rw y={700} x={PX + 560} start={l(8, 0.6)} tex={T`O=\left(7,\dfrac{33}{8}\right)`} size={46} color={GO} />
    </>
  );
};

const Distance: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const lensO = 1 - ease(f, l(4, 0.0), 10);
  const legs = ease(f, l(1, 0.35), 20);
  const legs2 = ease(f, l(1, 0.65), 20);
  const badge = l(4, 0.97);
  return (
    <>
      <Stage>
        <GridG o={0.5} />
        <Tri />
        <Centers cI={0.35} cO={0.35} labels={1} dots={1} />
        <MagSvg cx={1620} cy={370} o={lensO * ease(f, l(1, 0), 12)} link={0} legs={legs} legs2={legs2} />
      </Stage>
      <MagTex cx={1620} cy={370} o={lensO} legs={legs} legs2={legs2} />
      <Rw y={75} start={l(0, 0.4)} tex={T`I=(6,4)`} color={GI} size={46} />
      <Rw y={170} start={l(0, 0.6)} tex={T`O=\left(7,\dfrac{33}{8}\right)`} color={GO} size={46} />
      <Rw y={330} start={l(1, 0.05)} tex={T`4=\dfrac{32}{8}`} end={l(4, 0)} />
      <Rw y={330} start={l(4, 0.15)} tex={T`\sqrt{65}>\sqrt{64}=8`} />
      <Rw y={450} start={l(4, 0.4)} tex={T`\Rightarrow\ d>1`} color={C.green} />
      <Rw y={545} start={l(2, 0.15)} tex={T`d^2=1^2+\left(\dfrac18\right)^2=1+\dfrac{1}{64}`} size={48} />
      <Rw y={690} start={l(3, 0.15)} tex={T`=\dfrac{65}{64}\ \Rightarrow\ d=\dfrac{\sqrt{65}}{8}`} size={48} />
      <Pill x={1440} y={440} color={C.green} style={{ fontSize: 44, opacity: ease(f, l(4, 0.5), 10) }}>
        just MORE than 1!
      </Pill>
      <Answer x={1620} y={310} value="A" start={badge} chime={CHIME} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const fadeMid = ease(f, l(8, 0), 10);
  const RO = ease(f, l(2, 0.3), 16);
  return (
    <>
      <Stage>
        <Tri />
        <Centers labels={1} />
        <Seg a={PO} b={PA} color={GO} w={9} prog={RO} />
        <Lbl p={[(PO[0] + PA[0]) / 2 - 36, (PO[1] + PA[1]) / 2 - 8]} text="R" color={GO} size={56} o={RO} />
        <Seg a={PI} b={TBC} color={GI} w={9} prog={ease(f, l(2, 0.6), 14)} />
        <Lbl p={[PI[0] + 30, (PI[1] + TBC[1]) / 2 + 20]} text="r" color={GI} size={56} o={ease(f, l(2, 0.7), 8)} />
      </Stage>
      <Box x={PX} y={120} w={860} start={l(0, 0.2)} color={C.violet} end={l(1, 0)}>
        Euler's shortcut
      </Box>
      <Rw y={70} start={l(1, 0.35)} tex={T`OI^2=R^2-2Rr`} size={60} color={C.violet} />
      <Rw y={165} start={l(2, 0.5)} tex={T`r=4`} color={GI} end={l(3, 0.2)} />
      <Rw y={165} start={l(3, 0.25)} tex={T`R=\dfrac{abc}{4\cdot\text{Area}}`} end={l(4, 0.1)} />
      <Rw y={165} start={l(4, 0.15)} tex={T`R=\dfrac{13\cdot14\cdot15}{4\cdot84}=\dfrac{2730}{336}=\dfrac{65}{8}`} size={46} end={l(8, 0)} />
      <Rw y={295} start={l(5, 0.2)} tex={T`R^2=\dfrac{4225}{64}`} size={46} end={l(8, 0)} />
      <Rw y={420} start={l(6, 0.1)} tex={T`2Rr=2\cdot\dfrac{65}{8}\cdot4=65=\dfrac{4160}{64}`} size={46} end={l(8, 0)} />
      <Rw y={540} start={l(7, 0.1)} tex={T`OI^2=\dfrac{4225-4160}{64}=\dfrac{65}{64}`} size={46} end={l(8, 0)} />
      <Rw y={665} start={l(7, 0.55)} tex={T`OI=\dfrac{\sqrt{65}}{8}`} size={56} color={C.green} end={l(8, 0)} />
      <div style={{ position: 'absolute', left: PX + 360, top: 690, opacity: ease(f, l(7, 0.7), 10) * (1 - fadeMid), transform: `scale(${pop(f, l(7, 0.7))})` }}>
        <svg width={64} height={64} viewBox="0 0 54 54">
          <circle cx={27} cy={27} r={27} fill={C.green} />
          <path d="M14 28 L23 37 L40 18" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div style={{ opacity: ease(f, l(8, 0.1), 10) }}>
        <Box x={PX} y={230} w={940} start={l(8, 0.25)} color={C.violet}>
          Shortcut: when <span style={{ color: GO }}>R</span> and <span style={{ color: GI }}>r</span> come easily
        </Box>
        <Box x={PX} y={470} w={940} start={l(8, 0.6)} color={C.primary}>
          Grid: works without any formula
        </Box>
      </div>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const s0 = 1 - ease(f, l(1, 0), 10);
  const lensO = ease(f, 6, 12) * s0;
  const fakeO = ease(f, l(2, 0.15), 10) * (1 - ease(f, l(4, 0), 10));
  const toM = ease(f, l(2, 0.3), 14);
  const bigC = ease(f, l(3, 0.15), 30) * (1 - ease(f, l(4, 0), 10));
  const diam = ease(f, l(4, 0.2), 16);
  const legsOn = ease(f, 10, 14);
  return (
    <>
      <Stage>
        <GridG o={0} />
        <Tri />
        <Centers cO={0.4 + 0.6 * (1 - bigC)} cI={1} />
        <MagSvg cx={1690} cy={330} o={lensO} legs={legsOn} legs2={legsOn} />
        {/* trap D: fake O at the middle of CA */}
        <Seg a={PI} b={[PM[0], PI[1]]} color={C.red} w={6} dash="10 8" prog={toM} o={fakeO} />
        <Seg a={[PM[0], PI[1]]} b={PM} color={C.red} w={6} dash="10 8" prog={ease(f, l(2, 0.5), 12)} o={fakeO} />
        <Seg a={PI} b={PM} color={C.red} w={5} dash="3 9" o={0.7 * fakeO * ease(f, l(2, 0.6), 10)} />
        <Dot p={PM} color={C.red} r={13} o={fakeO} />
        <Lbl p={[PM[0] + 44, PM[1] - 30]} text="M" color={C.red} o={fakeO} />
        <Lbl p={[(PI[0] + PM[0]) / 2, PI[1] + 38]} text="3.5" color={C.red} size={48} o={fakeO * ease(f, l(2, 0.5), 8)} />
        <Lbl p={[PM[0] + 54, (PI[1] + PM[1]) / 2]} text="2" color={C.red} size={48} o={fakeO * ease(f, l(2, 0.6), 8)} />
        <Circ c={PM} r={7.5 * K} color={C.red} prog={bigC} dash={bigC >= 1 ? '16 12' : undefined} w={6} />
        {/* trap B: both diameters */}
        <Seg a={[PO[0], PO[1] - R_O]} b={[PO[0], PO[1] + R_O]} color={GO} w={6} dash="12 9" o={diam} />
        <Seg a={[PI[0] - 20, PI[1] - R_I]} b={[PI[0] - 20, PI[1] + R_I]} color={GI} w={6} dash="12 9" o={diam} />
        <Lbl p={[PO[0] + 56, PO[1] + 210]} text="2R" color={GO} size={52} o={diam} />
        <Lbl p={[PI[0] - 90, PI[1] + 100]} text="2r" color={GI} size={52} o={diam} />
      </Stage>
      <MagTex cx={1690} cy={330} o={lensO} legs={legsOn} legs2={legsOn} />
      {/* B, C, D: too far */}
      <div style={{ opacity: s0 }}>
        <Chip i={1} x={PX} y={95} w={560} h={150} start={4} tex={T`\dfrac{\sqrt{65}}{4}\approx2.0`} strike={ease(f, l(0, 0.45), 12)} />
        <Chip i={2} x={PX} y={260} w={560} h={150} start={4} tex={T`\dfrac{3\sqrt{65}}{8}\approx3.0`} strike={ease(f, l(0, 0.6), 12)} />
        <Chip i={3} x={PX} y={425} w={560} h={150} start={4} tex={T`\dfrac{\sqrt{65}}{2}\approx4.0`} strike={ease(f, l(0, 0.75), 12)} />
        <Note from={l(0, 0.5)} y={600} size={52} color={C.red} w={560}>
          all too far
        </Note>
      </div>
      {/* E */}
      <Note from={l(1, 0.05)} to={l(2, 0)} y={110} size={48} color={C.red}>Choice E: R² left out</Note>
      <Chip i={4} x={PX} y={180} w={560} h={110} start={l(1, 0.1)} tex={T`\sqrt{65}\approx8.06`} strike={ease(f, l(1, 0.7), 12)} dim={ease(f, l(2, 0), 10)} />
      <Rw y={330} start={l(1, 0.4)} tex={T`OI^2=\cancel{R^2}-2Rr`} color={C.red} end={l(2, 0)} />
      <Rw y={450} start={l(1, 0.65)} tex={T`\sqrt{2Rr}=\sqrt{65}\approx8.06`} end={l(2, 0)} />
      {/* D */}
      <Note from={l(2, 0.05)} to={l(4, 0)} y={110} size={48} color={C.red}>Choice D: O put at the middle of the longest side</Note>
      <Rw y={260} start={l(2, 0.5)} tex={T`3.5^2+2^2=12.25+4=\dfrac{65}{4}`} size={50} end={l(4, 0)} />
      <Rw y={380} start={l(2, 0.75)} tex={T`\Rightarrow\ \dfrac{\sqrt{65}}{2}`} color={C.red} end={l(4, 0)} />
      <Rw y={520} start={l(3, 0.2)} tex={T`MB\approx11.2\ne7.5`} color={C.red} size={50} end={l(4, 0)} />
      <Note from={l(3, 0.5)} to={l(4, 0)} y={640} size={52} color={C.red}>Only in right triangles!</Note>
      {/* B */}
      <Note from={l(4, 0.05)} y={110} size={48} color={C.red}>Choice B: 2R and 2r, doubled</Note>
      <Rw y={230} start={l(4, 0.3)} tex={T`\left(\dfrac{65}{4}\right)^2-2\cdot\dfrac{65}{4}\cdot8=\dfrac{65}{16}`} size={50} />
      <Rw y={380} start={l(4, 0.6)} tex={T`\Rightarrow\ \dfrac{\sqrt{65}}{4}`} color={C.red} />
    </>
  );
};

// variant geometry: right triangle, scale 66 px/unit, origin (130, 700)
const KV = 66;
const mv = (x: number, y: number): Pt => [130 + KV * x, 700 - KV * y];
const V0 = mv(0, 0);
const VA = mv(0, 6);
const VC = mv(8, 0);
const VI = mv(2, 2);
const VO = mv(4, 3);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <TriP a={VA} b={V0} c={VC} sides={['6', '8', '10']} sideO={ease(f, l(0, 0.5), 12)} ia={[-44, -10]} ib={[-44, 30]} ic={[44, 30]} />
        <RightMark at={V0} toward={VA} along={VC} o={ease(f, l(0, 0.6), 10)} s={28} />
      </Stage>
      <Note from={l(0, 0.3)} y={150} size={52}>
        A right triangle with sides <b>6, 8, 10</b>.
      </Note>
      <Note from={l(1, 0.1)} y={330} size={52}>
        How far apart are the centers of its <span style={{ color: GI }}>inscribed circle</span> and the <span style={{ color: GO }}>circle through its corners</span>?
      </Note>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <TriP a={VA} b={V0} c={VC} sides={['6', '8', '10']} ia={[-44, -10]} />
        <RightMark at={V0} toward={VA} along={VC} o={1} s={28} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1440} y={400} tick={TICK} />
      <Note from={4} y={700} x={PX} size={48}>
        <span style={fadeUp(f, 4)}>Distance between the two centers?</span>
      </Note>
    </>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const touchA = mv(0, 2);
  const touchC = mv(2, 0);
  return (
    <>
      <Stage>
        <g stroke={C.line} strokeWidth={2.5} opacity={ease(f, 4, 16)}>
          {Array.from({ length: 9 }, (_, i) => (
            <line key={`v${i}`} x1={mv(i, 0)[0]} y1={mv(i, 0)[1]} x2={mv(i, 6)[0]} y2={mv(i, 6)[1]} />
          ))}
          {Array.from({ length: 7 }, (_, j) => (
            <line key={`h${j}`} x1={mv(0, j)[0]} y1={mv(0, j)[1]} x2={mv(8, j)[0]} y2={mv(8, j)[1]} />
          ))}
        </g>
        <TriP a={VA} b={V0} c={VC} ia={[-44, -10]} />
        <RightMark at={V0} toward={VA} along={VC} o={1} s={30} />
        {/* side lengths drawn inside / clear of the circles */}
        <Lbl p={[V0[0] + 44, VA[1] + (V0[1] - VA[1]) * 0.22]} text="6" size={46} />
        <Lbl p={[mv(5.2, 0.6)[0], mv(5.2, 0.6)[1]]} text="8" size={46} />
        <Lbl p={lerp(VA, VC, 0.8).map((v, i) => v + (i ? -34 : 30)) as Pt} text="10" size={46} />
        <Lbl p={[V0[0] - 42, V0[1] + 34]} text="(0,0)" size={44} o={ease(f, l(0, 0.3), 8)} />
        {/* incircle */}
        <Circ c={VI} r={2 * KV} color={GI} prog={ease(f, l(1, 0.5), 24)} fill fo={0.1} w={7} />
        <Seg a={VI} b={touchA} color={GI} w={5} o={ease(f, l(1, 0.65), 8)} />
        <Seg a={VI} b={touchC} color={GI} w={5} o={ease(f, l(1, 0.65), 8)} />
        <Dot p={VI} color={GI} r={11} o={ease(f, l(1, 0.75), 8)} />
        <Lbl p={[VI[0] - 28, VI[1] + 40]} text="I" color={GI} o={ease(f, l(1, 0.8), 8)} size={48} />
        {/* circumcircle: centre = middle of the longest side */}
        <Circ c={VO} r={5 * KV} color={GO} prog={ease(f, l(2, 0.3), 26)} w={7} />
        <Dot p={VO} color={GO} r={11} o={ease(f, l(2, 0.45), 8)} />
        <Lbl p={[VO[0] + 40, VO[1] - 38]} text="O" color={GO} o={ease(f, l(2, 0.45), 8)} size={48} />
        {/* legs 2 across, 1 up */}
        <Seg a={VI} b={[VO[0], VI[1]]} color={CB} w={7} prog={ease(f, l(3, 0.15), 14)} />
        <Seg a={[VO[0], VI[1]]} b={VO} color={CA} w={7} prog={ease(f, l(3, 0.4), 14)} />
        <Lbl p={[(VI[0] + VO[0]) / 2, VI[1] + 36]} text="2" color={CB} size={48} o={ease(f, l(3, 0.3), 8)} />
        <Lbl p={[VO[0] - 34, (VI[1] + VO[1]) / 2]} text="1" color={CA} size={48} o={ease(f, l(3, 0.5), 8)} />
      </Stage>
      <Rw y={110} start={l(1, 0.1)} tex={T`\text{Area}=24`} />
      <Rw y={110} x={PX + 420} start={l(1, 0.3)} tex={T`s=12`} />
      <Rw y={220} start={l(1, 0.5)} tex={T`r=\dfrac{24}{12}=2`} color={GI} />
      <Rw y={350} start={l(1, 0.78)} tex={T`I=(2,2)`} color={GI} />
      <Rw y={470} start={l(2, 0.5)} tex={T`O=(4,3)`} color={GO} />
      <Rw y={590} start={l(3, 0.3)} tex={T`d=\sqrt{2^2+1^2}=\sqrt5`} color={C.green} size={60} />
      <Rw y={710} start={l(3, 0.7)} tex={T`5^2-2\cdot5\cdot2=5\ \checkmark`} size={50} color={C.muted} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Tri />
        <Centers />
        <Ring p={PI} color={GI} o={pulse(f, l(0, 0.1), l(0, 0.45))} r={200} />
        <Ring p={PO} color={GO} o={pulse(f, l(0, 0.55), l(0, 0.9))} r={340} />
      </Stage>
      <Box x={PX} y={130} w={960} start={l(0, 0.1)} color={GI}>
        <span style={{ color: GI }}>I</span>: equally far from the 3 sides
      </Box>
      <Box x={PX} y={300} w={960} start={l(0, 0.55)} color={GO}>
        <span style={{ color: GO }}>O</span>: equally far from the 3 corners
      </Box>
      <Box x={PX} y={510} w={960} start={l(1, 0.2)} color={C.primary}>
        grid → each center → Pythagoras
      </Box>
      <SignOff start={l(2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-setup': Setup,
  'sol1-incenter': Incenter,
  'sol1-circum': Circum,
  'sol1-distance': Distance,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): triangle, both circles, I and O, a x4 magnifier on the gap. No answer, no decimals.
export const Thumb: React.FC = () => {
  const k = 32;
  const tm = (x: number, y: number): Pt => [40 + x * k, 440 - y * k];
  const tA = tm(5, 12);
  const tB = tm(0, 0);
  const tC = tm(14, 0);
  const tI = tm(6, 4);
  const tO = tm(7, 33 / 8);
  const mid: Pt = [(tI[0] + tO[0]) / 2, (tI[1] + tO[1]) / 2];
  const lc: Pt = [440, 108];
  const lr = 100;
  const z = 5;
  const li: Pt = [lc[0] - 0.5 * k * z, lc[1] + (k / 16) * z];
  const lo: Pt = [lc[0] + 0.5 * k * z, lc[1] - (k / 16) * z];
  const cen: Pt = [(tA[0] + tB[0] + tC[0]) / 3, (tA[1] + tB[1] + tC[1]) / 3];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['More Than', <span key="x"><span style={{ color: C.red }}>1</span> Apart?</span>]}>
      <svg viewBox="0 0 560 600" style={{ width: '100%', height: '100%' }}>
        <circle cx={tI[0]} cy={tI[1]} r={4 * k} fill={GI} fillOpacity={0.12} stroke={GI} strokeWidth={8} />
        <circle cx={tO[0]} cy={tO[1]} r={(65 / 8) * k} fill="none" stroke={GO} strokeWidth={8} />
        <polygon points={[tA, tB, tC].map((p) => p.join(',')).join(' ')} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
        <Lbl p={away(tA, tB, cen, 36)} text="13" size={46} />
        <Lbl p={away(tB, tC, cen, 38)} text="14" size={46} />
        <Lbl p={away(tC, tA, cen, 36)} text="15" size={46} />
        <circle cx={tI[0]} cy={tI[1]} r={9} fill={GI} />
        <circle cx={tO[0]} cy={tO[1]} r={9} fill={GO} />
        <circle cx={mid[0]} cy={mid[1]} r={24} fill="none" stroke={C.ink} strokeWidth={5} />
        <line x1={mid[0] + 20} y1={mid[1] - 14} x2={lc[0] - 80} y2={lc[1] + 90} stroke={C.ink} strokeWidth={4} strokeDasharray="9 8" opacity={0.6} />
        <circle cx={lc[0]} cy={lc[1]} r={lr} fill="#fff" stroke={C.ink} strokeWidth={8} />
        <line x1={li[0]} y1={li[1]} x2={lo[0]} y2={lo[1]} stroke={C.red} strokeWidth={7} strokeDasharray="12 9" />
        <circle cx={li[0]} cy={li[1]} r={14} fill={GI} />
        <circle cx={lo[0]} cy={lo[1]} r={14} fill={GO} />
        <Lbl p={[lc[0], lc[1] - 56]} text="?" color={C.red} size={92} />
        <Lbl p={[li[0] - 4, li[1] + 52]} text="I" color={GI} size={52} />
        <Lbl p={[lo[0] + 4, lo[1] + 52]} text="O" color={GO} size={52} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
