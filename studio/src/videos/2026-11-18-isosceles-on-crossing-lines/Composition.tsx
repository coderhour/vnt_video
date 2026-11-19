import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-18-isosceles-on-crossing-lines';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = C.primary; // case 1
const V = C.violet; // case 2
const A = '#f59f0a'; // case 3 (amber)
const R = C.red;
const INK = C.ink;
const ROAD = '#cfd4de';

// ---------- geometry: unit coordinates (O = (0,0), P = (1,0), y up); a Frame maps units to pixels ----------
type Fr = { ox: number; oy: number; S: number };
const FULL: Fr = { ox: 760, oy: 540, S: 300 };
const SMALL: Fr = { ox: 470, oy: 540, S: 186 };
const MID: Fr = { ox: 430, oy: 560, S: 200 };
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const mixFr = (a: Fr, b: Fr, p: number): Fr => ({ ox: lerp(a.ox, b.ox, p), oy: lerp(a.oy, b.oy, p), S: lerp(a.S, b.S, p) });
const px = (fr: Fr, u: number, v: number): Pt => [fr.ox + fr.S * u, fr.oy - fr.S * v];
const cs = (deg: number) => Math.cos((deg * Math.PI) / 180);
const sn = (deg: number) => Math.sin((deg * Math.PI) / 180);
const mp = (fr: Fr, deg: number, t: number): Pt => px(fr, t * cs(deg), t * sn(deg));
const TQ = { q1: 1, q2: -1, q3: 2 * cs(40), q4: 1 / (2 * cs(40)) };
const MT: Record<number, [number, number]> = { 40: [-1.35, 1.85], 60: [-1.15, 1.6] };

const PX = 1390; // right panel x

// ---------- primitives ----------
const Ln: React.FC<{ a: Pt; b: Pt; color?: string; width?: number; p?: number; opacity?: number; dash?: string }> = ({ a, b, color = INK, width = 7, p = 1, opacity = 1, dash }) =>
  p <= 0 || opacity <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} opacity={opacity} />;

const Lines: React.FC<{ fr: Fr; deg: number; o?: number; ml?: [number, number]; glowM?: number; width?: number }> = ({ fr, deg, o = 1, ml, glowM = 0, width = 7 }) => {
  const [t0, t1] = ml ?? MT[deg];
  return (
    <g>
      <Ln a={px(fr, -1.27, 0)} b={px(fr, 1.67, 0)} color={INK} width={width} opacity={o} />
      {glowM > 0 && <Ln a={mp(fr, deg, t0)} b={mp(fr, deg, t1)} color={G} width={26} opacity={0.22 * glowM * o} />}
      <Ln a={mp(fr, deg, t0)} b={mp(fr, deg, t1)} color={INK} width={width} opacity={o} />
    </g>
  );
};

/** Two grey roads with a dashed centre line (intro / question L1 only). */
const Roads: React.FC<{ fr: Fr; o: number }> = ({ fr, o }) => {
  if (o <= 0) return null;
  const [t0, t1] = MT[40];
  const a1 = px(fr, -1.27, 0);
  const b1 = px(fr, 1.67, 0);
  const a2 = mp(fr, 40, t0);
  const b2 = mp(fr, 40, t1);
  const w = fr.S * 0.26;
  return (
    <g opacity={o}>
      <Ln a={a1} b={b1} color={ROAD} width={w} />
      <Ln a={a2} b={b2} color={ROAD} width={w} />
      <Ln a={a1} b={b1} color="#fff" width={5} dash="22 18" />
      <Ln a={a2} b={b2} color="#fff" width={5} dash="22 18" />
    </g>
  );
};

const Arc: React.FC<{ c: Pt; r: number; a0: number; a1: number; color?: string; width?: number; opacity?: number; fill?: string }> = ({ c, r, a0, a1, color = INK, width = 5, opacity = 1, fill }) => {
  if (opacity <= 0) return null;
  const p0: Pt = [c[0] + r * cs(a0), c[1] - r * sn(a0)];
  const p1: Pt = [c[0] + r * cs(a1), c[1] - r * sn(a1)];
  const sweep = a1 > a0 ? 0 : 1;
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  const d = fill ? `M ${c[0]} ${c[1]} L ${p0[0]} ${p0[1]} A ${r} ${r} 0 ${large} ${sweep} ${p1[0]} ${p1[1]} Z` : `M ${p0[0]} ${p0[1]} A ${r} ${r} 0 ${large} ${sweep} ${p1[0]} ${p1[1]}`;
  return <path d={d} fill={fill ?? 'none'} stroke={fill ? 'none' : color} strokeWidth={width} opacity={opacity} strokeLinecap="round" />;
};

const Circ: React.FC<{ c: Pt; r: number; color: string; p?: number; rot?: number; opacity?: number; width?: number }> = ({ c, r, color, p = 1, rot = 0, opacity = 1, width = 7 }) =>
  p <= 0 || opacity <= 0 ? null : (
    <g opacity={opacity}>
      <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={color} strokeWidth={width + 16} opacity={0.14} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} transform={`rotate(${rot} ${c[0]} ${c[1]})`} />
      <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} transform={`rotate(${rot} ${c[0]} ${c[1]})`} />
    </g>
  );

const Dot: React.FC<{ p: Pt; color: string; start: number; r?: number; opacity?: number; ring?: number }> = ({ p, color, start, r = 15, opacity = 1, ring = 0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (s <= 0 || opacity <= 0) return null;
  return (
    <g opacity={opacity}>
      {ring > 0 && <circle cx={p[0]} cy={p[1]} r={r + 12 + 10 * ring} fill="none" stroke={color} strokeWidth={5} opacity={1 - 0.6 * ring} />}
      <circle cx={p[0]} cy={p[1]} r={r * Math.max(0, s)} fill={color} stroke="#fff" strokeWidth={4} />
    </g>
  );
};

const Poly: React.FC<{ pts: Pt[]; fill: string; opacity?: number; stroke?: string }> = ({ pts, fill, opacity = 1, stroke }) =>
  opacity <= 0 ? null : <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} opacity={opacity} stroke={stroke} strokeWidth={stroke ? 6 : 0} strokeLinejoin="round" />;

const Cross: React.FC<{ p: Pt; start: number; size?: number; color?: string }> = ({ p, start, size = 22, color = R }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  if (s <= 0) return null;
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`}>
      <circle r={size + 6} fill={color} stroke="#fff" strokeWidth={4} />
      <path d={`M ${-size / 2} ${-size / 2} L ${size / 2} ${size / 2} M ${size / 2} ${-size / 2} L ${-size / 2} ${size / 2}`} stroke="#fff" strokeWidth={7} strokeLinecap="round" />
    </g>
  );
};

/** Compass: pivot ring at c, arm to e, little pencil tip. */
const Compass: React.FC<{ c: Pt; e: Pt; color: string; opacity?: number }> = ({ c, e, color, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity}>
      <Ln a={c} b={e} color={color} width={9} />
      <circle cx={c[0]} cy={c[1]} r={20} fill="#fff" stroke={color} strokeWidth={8} />
      <circle cx={c[0]} cy={c[1]} r={6} fill={color} />
      <circle cx={e[0]} cy={e[1]} r={9} fill={color} />
    </g>
  );

/** HTML figure label (centred on x, y). */
const Lab: React.FC<{ x: number; y: number; o?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, o = 1, size = 52, color = INK, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: o, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1, textShadow: `0 0 6px ${C.bg}, 0 0 6px ${C.bg}, 0 0 6px ${C.bg}, 0 0 10px ${C.bg}` }}>{children}</div>
  );

const Ell: React.FC<{ size?: number }> = ({ size = 56 }) => <Tex tex={String.raw`\ell`} size={size} />;
const Em: React.FC<{ size?: number }> = ({ size = 56 }) => <Tex tex="m" size={size} />;

/** Labels for the clean figure: ℓ, m, O, P, 40° (positions follow the frame). */
const FigLabels: React.FC<{ fr: Fr; deg: number; lab?: { l?: number; m?: number; o?: number; p?: number; arc?: number }; arcColor?: string }> = ({ fr, deg, lab, arcColor = INK }) => {
  const [, t1] = MT[deg];
  const O = px(fr, 0, 0);
  const Pp = px(fr, 1, 0);
  const l = lab ?? {};
  const lm = mp(fr, deg, t1);
  const lp = px(fr, 1.67, 0);
  const arcR = 0.23 * fr.S;
  const lx = O[0] + (deg === 40 ? 0.52 : 0.42) * fr.S;
  const ly = O[1] - (deg === 40 ? 0.12 : 0.17) * fr.S;
  return (
    <>
      <Lab x={lp[0] - 18} y={lp[1] - 40} o={l.l ?? 1}><Ell /></Lab>
      <Lab x={lm[0] + 36} y={lm[1] - 8} o={l.m ?? 1}><Em /></Lab>
      <Lab x={O[0] - 38} y={O[1] - 40} o={l.o ?? 1}>O</Lab>
      <Lab x={Pp[0] + 30} y={Pp[1] + 44} o={l.p ?? 1}>P</Lab>
      <Lab x={lx} y={ly} o={l.arc ?? 1} size={46} color={arcColor}>{deg}°</Lab>
      <div style={{ display: 'none' }}>{arcR}</div>
    </>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; fill?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, fill = true, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.85 + 0.15 * pop(f, start, 30)})`, transformOrigin: '0 50%', background: fill ? color : C.card, color: fill ? '#fff' : color, border: fill ? 'none' : `4px solid ${color}`, borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  );
};

const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; strike?: number }> = ({ x, y, tex, start, end, size = 54, color, strike }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  const sp = strike === undefined ? 0 : ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o * (1 - 0.35 * sp), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      <Tex tex={tex} size={size} color={sp > 0 ? R : color} />
      {sp > 0 && <div style={{ position: 'absolute', left: -6, top: '50%', height: 7, width: `calc(${sp * 100}% + 12px)`, background: R, borderRadius: 4 }} />}
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = INK, weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>{children}</div>
  );
};

const QCard: React.FC<{ x: number; y: number; w?: number; size?: number; border?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w = 900, size = 42, border, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `5px solid ${border}` : undefined, ...style }}>{children}</div>
);

const XMark: React.FC<{ size?: number }> = ({ size = 46 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={R} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
  </svg>
);
const OkMark: React.FC<{ size?: number }> = ({ size = 46 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={C.green} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Case chip on the right panel. */
const CaseChip: React.FC<{ y: number; color: string; start: number; end?: number; children: React.ReactNode; x?: number; size?: number }> = ({ y, color, start, end, children, x = PX, size = 46 }) => (
  <Tag x={x} y={y} start={start} end={end} color={color} size={size}>{children}</Tag>
);

const CHOICES = ['2', '3', '4', '5', '6'];
const ChoiceRow: React.FC<{ x: number; y: number; start: number; ring?: number; size?: number; gap?: number; pulse?: number }> = ({ x, y, start, ring = 0, size = 44, gap = 22, pulse = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, transform: `scale(${1 + 0.04 * pulse})`, transformOrigin: '0 50%' }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start, 10), background: C.card, borderRadius: 18, padding: size < 44 ? '10px 16px' : '12px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: ring > 0 && i === 2 ? `6px solid ${C.green}` : '6px solid transparent', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 8 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

const QTEXT = (marks: [number, number, number]) => (
  <>
    <Mark on={marks[0]}>
      Lines <Ell size={46} /> and <Em size={46} /> cross at O at a 40° angle.
    </Mark>{' '}
    <Mark on={marks[1]}>
      Point P is on <Ell size={46} />, not at O.
    </Mark>{' '}
    <Mark on={marks[2]}>
      How many points Q on line <Em size={46} /> make triangle OPQ isosceles?
    </Mark>
  </>
);
const QTEXT60 = (
  <>
    Same setup, but lines <Ell size={46} /> and <Em size={46} /> cross at a <b>60°</b> angle. How many points Q on line <Em size={46} /> make triangle OPQ isosceles?
  </>
);

/** Question card with no highlights (after the question scene). */
const PLAIN = QTEXT([1e9, 1e9, 1e9]);

// ---------- the base figure ----------
const Base: React.FC<{ fr: Fr; deg?: number; o?: number; labels?: boolean; glowM?: number; arc?: boolean; lab?: { l?: number; m?: number; o?: number; p?: number; arc?: number }; arcOn?: number }> = ({ fr, deg = 40, o = 1, labels = true, glowM = 0, arc = true, lab, arcOn = 1 }) => {
  const O = px(fr, 0, 0);
  return (
    <>
      <Stage>
        <Lines fr={fr} deg={deg} o={o} glowM={glowM} />
        {arc && <Arc c={O} r={0.23 * fr.S} a0={0} a1={deg} color={INK} width={5} opacity={o * arcOn} />}
        <circle cx={O[0]} cy={O[1]} r={11} fill={INK} opacity={o} />
        <circle cx={px(fr, 1, 0)[0]} cy={px(fr, 1, 0)[1]} r={13} fill={V} stroke="#fff" strokeWidth={4} opacity={o} />
      </Stage>
      {labels && <FigLabels fr={fr} deg={deg} lab={lab ? { l: (lab.l ?? 1) * o, m: (lab.m ?? 1) * o, o: (lab.o ?? 1) * o, p: (lab.p ?? 1) * o, arc: (lab.arc ?? 1) * o * arcOn } : { l: o, m: o, o: o, p: o, arc: o * arcOn }} />}
    </>
  );
};

const Pin: React.FC<{ p: Pt; color: string; label: string; o?: number; size?: number }> = ({ p, color, label, o = 1, size = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${p[0]} ${p[1]}) scale(${size})`}>
      <path d="M 0 0 L -22 -34 A 30 30 0 1 1 22 -34 Z" fill={color} stroke="#fff" strokeWidth={4} transform="translate(0 -14)" />
      <text x={0} y={-62} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={900} fontSize={label.length > 1 ? 24 : 38} fill="#fff">{label}</text>
    </g>
  );

const Fountain: React.FC<{ p: Pt; o?: number }> = ({ p, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${p[0]} ${p[1]})`}>
      <circle r={44} fill="#fff" stroke="#9db4d6" strokeWidth={6} />
      <circle r={32} fill="#bcd8f5" />
      <path d="M 0 0 L -2 -30 M 0 0 L -16 -22 M 0 0 L 16 -22 M 0 0 L 2 -30" stroke="#3c83f6" strokeWidth={6} strokeLinecap="round" fill="none" />
      <circle r={8} fill="#3c83f6" />
    </g>
  );

// ---------- pause ----------
const makePause = (prompt: React.ReactNode, deg: number, choices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Base fr={SMALL} deg={deg} />
      <QCard x={960} y={120} style={fadeUp(f, 4)}>{prompt}</QCard>
      {choices && <ChoiceRow x={960} y={490} start={0} />}
      <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.5)', transformOrigin: '0 0' }}>
        <Countdown scene={scene} seconds={5} x={2760} y={1450} tick={TICK} />
      </div>
    </>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (k: number) => at(scene, 0, k);
  const p = ease(f, t(0.62), 26);
  const fr = mixFr(FULL, SMALL, p);
  const O = px(fr, 0, 0);
  const Pp = px(fr, 1, 0);
  // friend pin hops between three spots on road m (none of them one of the four answers)
  const spots = [-0.6, 0.42, 1.15];
  const h1 = ease(f, t(0.3), 8);
  const h2 = ease(f, t(0.55), 8);
  const tt = spots[0] + (spots[1] - spots[0]) * h1 + (spots[2] - spots[1]) * h2;
  const hop = Math.sin(h1 * Math.PI) * 24 + Math.sin(h2 * Math.PI) * 24;
  const fp = mp(fr, 40, tt);
  return (
    <>
      <Stage>
        <Roads fr={fr} o={1} />
        <Fountain p={O} o={ease(f, t(0.05), 10)} />
        <circle cx={Pp[0]} cy={Pp[1]} r={10} fill={V} />
        <Pin p={[Pp[0], Pp[1] - 8]} color={V} label="You" o={ease(f, t(0.12), 10)} size={fr.S / 300 + 0.25} />
        <Pin p={[fp[0], fp[1] - hop]} color={G} label="?" o={ease(f, t(0.2), 10)} size={fr.S / 300 + 0.25} />
      </Stage>
      <QCard x={960} y={150} style={{ ...fadeUp(f, t(0.7), 16) }}>{PLAIN}</QCard>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const pulse = Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - t(3, 0.45)) / 20)) * Math.PI));
  const roads = 1 - ease(f, t(0, 0.05), 20);
  const O = px(SMALL, 0, 0);
  const Pp = px(SMALL, 1, 0);
  return (
    <>
      <Stage>
        <Roads fr={SMALL} o={roads} />
        <Fountain p={O} o={roads} />
      </Stage>
      <Base fr={SMALL} o={ease(f, t(0, 0.05), 20)} lab={{ p: 0, o: ease(f, t(0, 0.35), 10) }} arcOn={ease(f, t(0, 0.6), 10)} />
      <Stage>
        <Pin p={[Pp[0], Pp[1] - 8]} color={V} label="You" o={roads} size={0.87} />
      </Stage>
      <Stage><Dot p={Pp} color={V} start={t(1, 0.1)} r={13} /></Stage>
      <Lab x={Pp[0] + 30} y={Pp[1] + 44} o={ease(f, t(1, 0.15), 10)}>P</Lab>
      <Tag x={Pp[0] + 20} y={Pp[1] + 80} start={t(1, 0.5)} color={V} size={40}>you</Tag>
      <Tag x={mp(SMALL, 40, 1.2)[0] + 40} y={mp(SMALL, 40, 1.2)[1] - 20} start={t(2, 0.4)} color={G} size={52}>Q?</Tag>
      <QCard x={960} y={150}>{QTEXT([t(0, 0.1), t(1, 0.05), t(2, 0.05)])}</QCard>
      <ChoiceRow x={960} y={530} start={0} pulse={pulse} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const O = px(SMALL, 0, 0);
  const aU = mp(SMALL, 40, 1.75);
  const aD = mp(SMALL, 40, -1.25);
  const glow = ease(f, t(1, 0.1), 14);
  const chip = (txt: string, k: number, c: string) => (
    <Tag key={txt} x={960 + (txt === 'OP' ? 0 : txt === 'OQ' ? 190 : 380)} y={570} start={t(0, k)} color={c} size={52}>{txt}</Tag>
  );
  return (
    <>
      <Base fr={SMALL} glowM={glow} lab={{ l: 1, m: 1 }} />
      <Stage>
        {/* arrows either side of O along m */}
        <Ln a={mp(SMALL, 40, 0.55)} b={aU} color={G} width={12} p={ease(f, t(1, 0.1), 16)} opacity={ease(f, t(1, 0.1), 10)} />
        <Ln a={mp(SMALL, 40, -0.55)} b={aD} color={G} width={12} p={ease(f, t(1, 0.18), 16)} opacity={ease(f, t(1, 0.18), 10)} />
        <Cross p={O} start={t(1, 0.45)} />
      </Stage>
      <Note x={O[0] + 40} y={O[1] + 60} start={t(1, 0.5)} size={48} color={R}>not O</Note>
      <Note x={aD[0] + 50} y={aD[1] - 10} start={t(1, 0.25)} size={44} color={G}>either side</Note>
      <QCard x={960} y={150} style={{ opacity: 1 }}>
        {PLAIN}
      </QCard>
      <Note x={960} y={490} start={t(0, 0.2)} size={46} weight={800}>
        <span style={{ background: C.primarySoft, borderRadius: 14, padding: '6px 20px' }}>isosceles: at least 2 sides equal</span>
      </Note>
      {chip('OP', 0.55, INK)}
      {chip('OQ', 0.72, INK)}
      {chip('PQ', 0.88, INK)}
      <Tag x={960} y={690} start={t(1, 0.7)} color={G} size={48} fill={false}>count the Q's</Tag>
    </>
  );
};

const Sol1: SceneComponent = ({ scene }) => {
  const t = (i: number, k = 0) => at(scene, i, k);
  const f = useCurrentFrame();
  const glow = ease(f, t(1, 0.3), 14);
  return (
    <>
      <Base fr={FULL} glowM={glow} />
      <CaseChip y={190} color={G} start={t(0, 0.35)}>Case 1: OQ = OP</CaseChip>
      <CaseChip y={300} color={V} start={t(0, 0.6)}>Case 2: PO = PQ</CaseChip>
      <CaseChip y={410} color={A} start={t(0, 0.82)}>Case 3: QO = QP</CaseChip>
    </>
  );
};

/** Tally row on the right panel. */
const Tally: React.FC<{ items: { txt: string; color: string; start: number }[]; y?: number }> = ({ items, y = 560 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: y, display: 'flex', gap: 24 }}>
      {items.map((it, i) => (
        <div key={i} style={{ transform: `scale(${pop(f, it.start, 30)})`, opacity: ease(f, it.start, 6), background: it.color, color: '#fff', borderRadius: 999, minWidth: 100, padding: '4px 30px', fontSize: 72, fontWeight: 900, textAlign: 'center' }}>{it.txt}</div>
      ))}
    </div>
  );
};

const Case1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const O = px(FULL, 0, 0);
  const Pp = px(FULL, 1, 0);
  const q1 = mp(FULL, 40, TQ.q1);
  const q2 = mp(FULL, 40, TQ.q2);
  const fill = ease(f, t(3, 0.05), 14);
  return (
    <>
      <Base fr={FULL} />
      <Stage>
        <Poly pts={[O, Pp, q1]} fill={G} opacity={0.2 * fill * (1 - ease(f, t(3, 0.45), 10) * 0.5)} />
        <Poly pts={[O, Pp, q2]} fill={G} opacity={0.2 * ease(f, t(3, 0.45), 14)} />
        <Circ c={O} r={300} color={G} p={ease(f, t(1, 0.1), 40)} />
        <Compass c={O} e={Pp} color={G} opacity={ease(f, t(0, 0.35), 10) * (1 - ease(f, t(1, 0.6), 12))} />
        <Dot p={q1} color={G} start={t(2, 0.55)} />
        <Dot p={q2} color={G} start={t(2, 0.68)} />
      </Stage>
      <CaseChip y={190} color={G} start={0}>Case 1: OQ = OP</CaseChip>
      <TexRow x={PX} y={300} tex={String.raw`OQ = OP`} start={t(0, 0.3)} size={68} color={G} />
      <Tally items={[{ txt: '2', color: G, start: t(2, 0.6) }]} y={460} />
      <Tag x={PX} y={640} start={t(3, 0.45)} color={C.green} size={50}>✓ counts</Tag>
    </>
  );
};

const Case2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const O = px(FULL, 0, 0);
  const Pp = px(FULL, 1, 0);
  const q1 = mp(FULL, 40, TQ.q1);
  const q2 = mp(FULL, 40, TQ.q2);
  const q3 = mp(FULL, 40, TQ.q3);
  const pulse = Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - t(1, 0.62)) / 24)) * Math.PI));
  return (
    <>
      <Base fr={FULL} />
      <Stage>
        <Circ c={Pp} r={300} color={V} rot={180} p={ease(f, t(1, 0.08), 40)} />
        <Compass c={Pp} e={O} color={V} opacity={ease(f, t(0, 0.35), 10) * (1 - ease(f, t(1, 0.5), 12))} />
        <Dot p={q1} color={G} start={-999} r={13} />
        <Dot p={q2} color={G} start={-999} r={13} />
        <Dot p={O} color={R} start={t(2, 0.5)} r={0} ring={pulse} />
        <Dot p={q3} color={V} start={t(2, 0.55)} />
        <Cross p={O} start={t(2, 0.62)} />
      </Stage>
      <CaseChip y={190} color={V} start={0}>Case 2: PO = PQ</CaseChip>
      <TexRow x={PX} y={300} tex={String.raw`PO = PQ`} start={t(0, 0.3)} size={68} color={V} />
      <Note x={PX} y={440} start={t(1, 0.45)} end={t(2, 0)} size={46} color={C.muted}>circle meets line</Note>
      <Note x={PX} y={500} start={t(1, 0.52)} end={t(2, 0)} size={46} color={C.muted}>at most twice</Note>
      <Tag x={PX} y={470} start={t(2, 0.6)} color={R} size={44}>O: no triangle</Tag>
      <Tally items={[{ txt: '2', color: G, start: -99 }, { txt: '+1', color: V, start: t(2, 0.58) }]} y={600} />
    </>
  );
};

const Case3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const O = px(FULL, 0, 0);
  const Pp = px(FULL, 1, 0);
  const q1 = mp(FULL, 40, TQ.q1);
  const q2 = mp(FULL, 40, TQ.q2);
  const q3 = mp(FULL, 40, TQ.q3);
  const q4 = mp(FULL, 40, TQ.q4);
  const bx = px(FULL, 0.5, 0)[0];
  const bp = ease(f, t(1, 0.1), 30);
  const tk = ease(f, t(1, 0.55), 12);
  const ra = ease(f, t(1, 0.7), 10);
  return (
    <>
      <Base fr={FULL} lab={{ arc: 1 - ease(f, t(1, 0.05), 8) }} />
      <Stage>
        <Ln a={[bx, O[1] - 290]} b={[bx, O[1] + 290]} color={A} width={7} p={bp} />
        {/* halves of OP: one tick each + right angle */}
        <Ln a={[px(FULL, 0.25, 0)[0], O[1] - 16]} b={[px(FULL, 0.25, 0)[0], O[1] + 16]} color={A} width={7} opacity={tk} />
        <Ln a={[px(FULL, 0.75, 0)[0], O[1] - 16]} b={[px(FULL, 0.75, 0)[0], O[1] + 16]} color={A} width={7} opacity={tk} />
        <path d={`M ${bx} ${O[1] - 28} H ${bx + 28} V ${O[1]}`} fill="none" stroke={A} strokeWidth={5} opacity={ra} />
        <Dot p={q1} color={G} start={-999} r={13} />
        <Dot p={q2} color={G} start={-999} r={13} />
        <Dot p={q3} color={V} start={-999} r={13} />
        <Dot p={q4} color={A} start={t(2, 0.62)} />
      </Stage>
      <CaseChip y={190} color={A} start={0}>Case 3: QO = QP</CaseChip>
      <TexRow x={PX} y={300} tex={String.raw`QO = QP`} start={t(0, 0.3)} size={68} color="#b87400" />
      <Note x={PX} y={420} start={t(2, 0.12)} size={50} color={INK}>m: 40°</Note>
      <Note x={PX} y={485} start={t(2, 0.3)} size={50} color="#b87400">new line: 90°</Note>
      <Tally items={[{ txt: '2', color: G, start: -99 }, { txt: '+1', color: V, start: -99 }, { txt: '+1', color: A, start: t(2, 0.62) }]} y={620} />
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const q = [
    { p: mp(FULL, 40, TQ.q1), c: G },
    { p: mp(FULL, 40, TQ.q2), c: G },
    { p: mp(FULL, 40, TQ.q3), c: V },
    { p: mp(FULL, 40, TQ.q4), c: A },
  ];
  return (
    <>
      <Base fr={FULL} />
      <Stage>
        {q.map((d, i) => (
          <Dot key={i} p={d.p} color={d.c} start={-999} r={15} ring={Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - t(0, 0.05 + i * 0.1)) / 20)) * Math.PI))} />
        ))}
      </Stage>
      <TexRow x={1380} y={200} tex={String.raw`2 + 1 + 1 = 4`} start={t(0, 0.35)} size={62} color={C.ink} />
      <ChoiceRow x={1360} y={340} start={-99} ring={ease(f, t(1, 0.75), 10)} size={40} gap={12} />
      <Confetti x={1640} y={620} start={t(1, 0.8)} seed={21} />
      <Answer x={1640} y={620} value="4" start={t(1, 0.8)} chime={CHIME} />
      <Tag x={1530} y={755} start={t(1, 0.82)} color={C.green} size={52}>Choice C</Tag>
    </>
  );
};

// ----- triangle cards -----
type TriSpec = { t: number; vals: [number, number, number]; match?: [number, number] };
const TRI: Record<string, TriSpec> = {
  q2: { t: TQ.q2, vals: [140, 20, 20], match: [1, 2] },
  q1: { t: TQ.q1, vals: [40, 70, 70], match: [1, 2] },
  q4: { t: TQ.q4, vals: [40, 40, 100], match: [0, 1] },
  q3: { t: TQ.q3, vals: [40, 100, 40], match: [0, 2] },
};
const TriCard: React.FC<{ x: number; y: number; w?: number; h?: number; spec: TriSpec; start: number; ls: [number, number, number]; arcs?: number; ringP?: number; fillc?: string; dim?: number }> = ({ x, y, w = 430, h = 330, spec, start, ls, arcs = 0, ringP = 0, fillc, dim = 1 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * dim;
  if (o <= 0) return null;
  const q: Pt = [spec.t * cs(40), spec.t * sn(40)];
  const raw: Pt[] = [[0, 0], [1, 0], q];
  const xs = raw.map((p) => p[0]);
  const ys = raw.map((p) => p[1]);
  const bw = Math.max(...xs) - Math.min(...xs);
  const bh = Math.max(...ys) - Math.min(...ys);
  const k = Math.min(235 / bw, 165 / bh);
  const cx = w / 2;
  const cy = h / 2 + 8;
  const mx = (Math.max(...xs) + Math.min(...xs)) / 2;
  const my = (Math.max(...ys) + Math.min(...ys)) / 2;
  const pts: Pt[] = raw.map((p) => [cx + (p[0] - mx) * k, cy - (p[1] - my) * k]);
  const names = ['O', 'P', 'Q'];
  const arcCol = [G, V, A];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: o, transform: `translateY(${(1 - ease(f, start, 14)) * 20}px)` }}>
      <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fillc ?? 'rgba(123,97,255,0.10)'} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {pts.map((v, i) => {
          const a = pts[(i + 1) % 3];
          const b = pts[(i + 2) % 3];
          const ua: Pt = [a[0] - v[0], a[1] - v[1]];
          const ub: Pt = [b[0] - v[0], b[1] - v[1]];
          const la = Math.hypot(ua[0], ua[1]);
          const lb = Math.hypot(ub[0], ub[1]);
          const na: Pt = [ua[0] / la, ua[1] / la];
          const nb: Pt = [ub[0] / lb, ub[1] / lb];
          const isMatch = spec.match?.includes(i);
          const r = isMatch ? 30 : 22;
          const p0: Pt = [v[0] + r * na[0], v[1] + r * na[1]];
          const p1: Pt = [v[0] + r * nb[0], v[1] + r * nb[1]];
          const sweep = na[0] * nb[1] - na[1] * nb[0] > 0 ? 1 : 0;
          const show = ease(f, ls[i], 8);
          const mAlpha = isMatch ? arcs : 0;
          return (
            <g key={i}>
              {show > 0 && <path d={`M ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 ${sweep} ${p1[0]} ${p1[1]}`} fill="none" stroke={isMatch && arcs > 0 ? arcCol[2] : INK} strokeWidth={isMatch && arcs > 0 ? 7 : 4} opacity={show * (isMatch ? 0.4 + 0.6 * mAlpha : 0.6)} />}
            </g>
          );
        })}
      </svg>
      {pts.map((v, i) => {
        const a = pts[(i + 1) % 3];
        const b = pts[(i + 2) % 3];
        const ua: Pt = [a[0] - v[0], a[1] - v[1]];
        const ub: Pt = [b[0] - v[0], b[1] - v[1]];
        const na: Pt = [ua[0] / Math.hypot(ua[0], ua[1]), ua[1] / Math.hypot(ua[0], ua[1])];
        const nb: Pt = [ub[0] / Math.hypot(ub[0], ub[1]), ub[1] / Math.hypot(ub[0], ub[1])];
        let dx = na[0] + nb[0];
        let dy = na[1] + nb[1];
        const dl = Math.hypot(dx, dy) || 1;
        dx /= dl;
        dy /= dl;
        const dist = 58;
        const lx = v[0] - dx * dist;
        const ly = v[1] - dy * dist;
        const show = ease(f, ls[i], 8);
        const circ = i === 1 && ringP > 0;
        return (
          <div key={i} style={{ position: 'absolute', left: lx, top: ly, transform: 'translate(-50%, -50%)', textAlign: 'center', opacity: show, lineHeight: 1 }}>
            <div style={{ fontSize: 30, fontWeight: 800, color: C.muted }}>{names[i]}</div>
            <div style={{ fontSize: 48, fontWeight: 900, color: i === 1 ? V : INK, borderRadius: 999, border: circ ? `6px solid ${R}` : '6px solid transparent', padding: '0 10px', opacity: 1, transform: circ ? `scale(${0.8 + 0.2 * ringP})` : undefined }}>{spec.vals[i]}°</div>
          </div>
        );
      })}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const O = px(MID, 0, 0);
  const up = ease(f, t(1, 0.1), 14);
  const dn = ease(f, t(2, 0.1), 14);
  const tri = ease(f, t(4, 0.05), 14);
  const q2 = mp(MID, 40, -1);
  const Pp = px(MID, 1, 0);
  const [t0, t1] = MT[40];
  return (
    <>
      <Base fr={MID} />
      <Stage>
        <Poly pts={[O, Pp, q2]} fill={A} opacity={0.2 * tri} />
        <Ln a={O} b={mp(MID, 40, t1)} color={G} width={18} p={up} opacity={0.35 * (1 - ease(f, t(2, 0.0), 10) * 0.7)} />
        <Ln a={O} b={mp(MID, 40, t0)} color={V} width={18} p={dn} opacity={0.35} />
        <Arc c={O} r={0.4 * MID.S} a0={0} a1={-140} color={V} width={7} opacity={dn} />
      </Stage>
      <Tag x={900} y={170} start={t(0, 0.4)} color={V} size={52}>angles</Tag>
      <TexRow x={900} y={290} tex={String.raw`180° - 40° = 140°`} start={t(2, 0.5)} end={t(3, 0.02)} size={64} />
      <TexRow x={900} y={290} tex={String.raw`\text{angles sum} = 180°`} start={t(3, 0.05)} end={t(4, 0)} size={64} />
      <TexRow x={900} y={410} tex={String.raw`140° + 140° > 180°`} start={t(3, 0.55)} end={t(4, 0)} size={64} strike={t(3, 0.8)} />
      <TriCard x={900} y={140} spec={TRI.q2} start={t(4, 0.02)} ls={[t(4, 0.12), t(4, 0.72), t(4, 0.78)]} />
      <TexRow x={900} y={500} tex={String.raw`180° - 140° = 40°`} start={t(4, 0.55)} size={56} />
      <TexRow x={900} y={590} tex={String.raw`40° \div 2 = 20°`} start={t(4, 0.72)} size={56} color={G} />
    </>
  );
};

const SLOT = (i: number) => 45 + i * 460;
const Sol2Forty: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const ringP = ease(f, t(3, 0.45), 14);
  const matchArc = ease(f, t(1, 0.45), 12);
  return (
    <>
      <TriCard x={SLOT(0)} y={150} spec={TRI.q2} start={-99} ls={[-99, -99, -99]} ringP={ringP} />
      <TriCard x={SLOT(1)} y={150} spec={TRI.q1} start={t(0, 0.02)} ls={[t(0, 0.1), t(0, 0.6), t(0, 0.68)]} ringP={ringP} />
      <TriCard x={SLOT(2)} y={150} spec={TRI.q4} start={t(1, 0.25)} ls={[t(1, 0.3), t(1, 0.38), t(2, 0.75)]} arcs={matchArc} ringP={ringP} />
      <TriCard x={SLOT(3)} y={150} spec={TRI.q3} start={t(1, 0.25)} ls={[t(1, 0.3), t(2, 0.75), t(1, 0.38)]} arcs={matchArc} ringP={ringP} />
      <TexRow x={SLOT(1)} y={510} tex={String.raw`180° - 40° = 140°`} start={t(0, 0.35)} end={t(1, 0)} size={48} />
      <TexRow x={SLOT(1)} y={590} tex={String.raw`140° \div 2 = 70°`} start={t(0, 0.6)} end={t(1, 0)} size={48} color={G} />
      <TexRow x={SLOT(2)} y={510} tex={String.raw`180° - 40° - 40° = 100°`} start={t(2, 0.3)} end={t(3, 0)} size={52} />
      <Tag x={90} y={580} start={t(3, 0.7)} color={G} size={52}>all different → 4 different Q</Tag>
      <Tag x={90} y={690} start={t(4, 0.4)} color={V} size={50} fill={false}>proof that nothing is counted twice</Tag>
      <Note x={90} y={770} start={t(4, 0.1)} size={44} color={C.muted}>{' '}</Note>
    </>
  );
};

const Trap: React.FC<{ letter: string; value: string; start: number; end?: number; y?: number }> = ({ letter, value, start, end, y = 150 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: PX, top: y, width: 470, boxSizing: 'border-box', background: C.card, border: `6px solid ${R}`, borderRadius: 28, padding: '12px 28px', display: 'flex', alignItems: 'center', gap: 22, opacity: o, transform: `translateY(${(1 - ease(f, start, 14)) * 20}px)`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <span style={{ fontSize: 56, fontWeight: 900, color: C.muted }}>{letter}</span>
      <span style={{ fontSize: 100, fontWeight: 900, lineHeight: 1 }}>{value}</span>
      <div style={{ marginLeft: 'auto' }}><XMark size={64} /></div>
    </div>
  );
};

const Traps: React.FC<{ scene: Parameters<SceneComponent>[0] }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const O = px(FULL, 0, 0);
  const Pp = px(FULL, 1, 0);
  const q1 = mp(FULL, 40, TQ.q1);
  const q2 = mp(FULL, 40, TQ.q2);
  const q3 = mp(FULL, 40, TQ.q3);
  const q4 = mp(FULL, 40, TQ.q4);
  const bx = px(FULL, 0.5, 0)[0];
  // which lines of the figure are visible
  const L1 = t(0, 0);
  const L2 = t(1, 0);
  const L3 = t(2, 0);
  const L4 = t(3, 0);
  const L5 = t(4, 0);
  const L6 = t(5, 0);
  const fig = 1 - ease(f, L6, 12);
  const circO = f < L3 ? 1 : f < L4 ? 0.2 : f < L5 ? 0.35 : 0;
  const circP = f < L3 ? 0 : f < L4 ? 1 : f < L5 ? 0.35 : 1;
  const bis = f < L4 ? 0 : f < L5 ? 0.35 : 1;
  const q2fade = f >= L2 && f < t(1, 0.55) ? 0.12 : 1;
  const q2flash = ease(f, t(1, 0.55), 8);
  return (
    <>
      <div style={{ opacity: fig }}>
        <Base fr={FULL} />
        <Stage>
          <g opacity={fig}>
            <Poly pts={[O, Pp, q2]} fill={G} opacity={0.22 * q2flash * (f < L3 ? 1 : 0)} />
            <Circ c={O} r={300} color={G} opacity={circO * ease(f, L1 + 4, 10)} p={ease(f, L1, 30)} />
            <Circ c={Pp} r={300} color={V} rot={180} opacity={circP} p={f < L3 ? 0 : 1} />
            <Ln a={[bx, O[1] - 290]} b={[bx, O[1] + 290]} color={A} width={7} opacity={bis} />
            <Dot p={q1} color={G} start={-999} r={14} opacity={f < L3 ? 1 : f < L4 ? 0.3 : f < L5 ? 0.4 : 0} />
            <Dot p={q2} color={G} start={-999} r={14} opacity={(f < L2 ? 1 : f < L3 ? q2fade * (f >= t(1, 0.55) ? q2flash : 1) : f < L4 ? 0.3 : f < L5 ? 0.4 : 0)} />
            <Dot p={q3} color={V} start={-999} r={14} opacity={f < L3 ? 0 : 1} />
            <Dot p={q4} color={A} start={-999} r={14} opacity={f < L5 ? 0 : 1} />
            {/* trap B: dashed ghost where Q2 was */}
            {f >= L2 && f < t(1, 0.55) && <circle cx={q2[0]} cy={q2[1]} r={18} fill="none" stroke={G} strokeWidth={5} strokeDasharray="8 7" />}
            {/* trap D: O as an extra red dot */}
            {f >= L3 && f < L4 && <Dot p={O} color={R} start={t(2, 0.45)} r={15} />}
            {f >= L5 && <Cross p={O} start={L5 + 8} />}
          </g>
        </Stage>
      </div>
      <Trap letter="A" value="2" start={t(0, 0.02)} end={L2} />
      <Note x={PX} y={340} start={t(0, 0.45)} end={L2} size={46}>compass on O only: 2</Note>
      <Trap letter="B" value="3" start={t(1, 0.02)} end={L3} />
      <Note x={PX} y={340} start={t(1, 0.2)} end={t(1, 0.55)} size={44}>missed the far side of O → 3</Note>
      <Tag x={PX} y={340} start={t(1, 0.58)} end={L3} color={C.green} size={46}>counts too</Tag>
      <Trap letter="D" value="5" start={t(2, 0.02)} end={L4} />
      <Tag x={PX} y={340} start={t(2, 0.35)} end={L4} color={R} size={46}>Q = O?</Tag>
      <TexRow x={PX} y={430} tex={String.raw`+ \text{ O} \to 5`} start={t(2, 0.5)} end={L4} size={60} strike={t(2, 0.72)} />
      <Note x={PX} y={540} start={t(2, 0.75)} end={L4} size={44} color={R}>no triangle</Note>
      <Trap letter="E" value="6" start={t(3, 0.02)} end={L6} />
      <TexRow x={PX} y={340} tex={String.raw`3 \text{ cases} \times 2 = 6`} start={t(3, 0.55)} end={L6} size={56} strike={t(4, 0.05)} />
      <Tag x={PX} y={440} start={t(4, 0.35)} end={L6} color={V} size={42}>Case 2: 1 real point</Tag>
      <Tag x={PX} y={530} start={t(4, 0.68)} end={L6} color={A} size={42}>Case 3: 1 real point</Tag>
      <QCard x={360} y={190} w={1200} size={50} border={G} style={{ ...fadeUp(f, L6 + 6, 14), padding: '30px 50px' }}>
        <div style={{ fontWeight: 900, fontSize: 56, marginBottom: 14 }}>The habit</div>
        {[['1', 'list each equal pair'], ['2', 'find its spots'], ['3', 'cross out the fakes and repeats']].map(([n, s], i) => (
          <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 22, margin: '10px 0', opacity: ease(f, t(5, 0.2 + i * 0.2), 10), fontWeight: 800 }}>
            <span style={{ width: 58, height: 58, borderRadius: '50%', background: [G, V, A][i], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900 }}>{n}</span>
            {s}
          </div>
        ))}
      </QCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  return (
    <>
      <Base fr={SMALL} deg={60} o={ease(f, 0, 14)} />
      <QCard x={960} y={150} style={fadeUp(f, t(0, 0.05), 14)}>{QTEXT60}</QCard>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const O = px(FULL, 0, 0);
  const Pp = px(FULL, 1, 0);
  const qn = mp(FULL, 60, 1);
  const qf = mp(FULL, 60, -1);
  const tri = ease(f, t(1, 0.1), 14);
  const tk = ease(f, t(2, 0.15), 12);
  const circ = ease(f, t(2, 0.35), 24);
  const ring = Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - t(2, 0.7)) / 24)) * Math.PI));
  const tick = (a: Pt, b: Pt, n: number) => {
    const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const d: Pt = [b[0] - a[0], b[1] - a[1]];
    const l = Math.hypot(d[0], d[1]);
    const nrm: Pt = [-d[1] / l, d[0] / l];
    const u: Pt = [d[0] / l, d[1] / l];
    return [...Array(n)].map((_, i) => {
      const off = (i - (n - 1) / 2) * 12;
      return <line key={i} x1={m[0] + u[0] * off - nrm[0] * 16} y1={m[1] + u[1] * off - nrm[1] * 16} x2={m[0] + u[0] * off + nrm[0] * 16} y2={m[1] + u[1] * off + nrm[1] * 16} stroke={INK} strokeWidth={7} strokeLinecap="round" opacity={tk} />;
    });
  };
  const bx = px(FULL, 0.5, 0)[0];
  return (
    <>
      <Base fr={FULL} deg={60} lab={{ l: 1, m: 1, arc: 0 }} />
      <Stage>
        <Poly pts={[O, Pp, qn]} fill={G} opacity={0.18 * tri} />
        <Circ c={O} r={300} color={G} p={ease(f, t(0, 0.1), 36)} />
        <Circ c={Pp} r={300} color={V} rot={180} p={circ} />
        <Ln a={[bx, O[1] - 290]} b={[bx, O[1] + 290]} color={A} width={7} p={circ} />
        {tick(O, Pp, 1)}
        {tick(O, qn, 1)}
        {tick(Pp, qn, 1)}
        <Dot p={qf} color={G} start={t(0, 0.62)} />
        <Dot p={qn} color={G} start={t(0, 0.55)} />
        <circle cx={qn[0]} cy={qn[1]} r={30} fill="none" stroke={V} strokeWidth={6} opacity={ease(f, t(2, 0.7), 8)} />
        <circle cx={qn[0]} cy={qn[1]} r={42 + 6 * ring} fill="none" stroke={A} strokeWidth={6} opacity={ease(f, t(2, 0.78), 8)} />
        <Ln a={px(FULL, 0, 0)} b={px(FULL, 0, 0)} />
      </Stage>
      <Lab x={O[0] + 104} y={O[1] - 30} o={1} size={46} color={INK}>60°</Lab>
      <Lab x={qn[0] - 30} y={qn[1] - 60} o={ease(f, t(1, 0.45), 10)} size={46} color={G}>60°</Lab>
      <Lab x={Pp[0] - 64} y={Pp[1] - 34} o={ease(f, t(1, 0.65), 10)} size={46} color={G}>60°</Lab>
      <Tag x={PX} y={200} start={t(0, 0.6)} end={t(1, 0)} color={G} size={46}>compass on O: 2</Tag>
      <TexRow x={1130} y={140} tex={String.raw`(180° - 60°) \div 2 = 60°`} start={t(1, 0.3)} end={t(2, 0)} size={50} />
      <Tag x={PX} y={200} start={t(2, 0.45)} end={t(3, 0)} color={G} size={46}>3 equal sides</Tag>
      <Tag x={PX} y={200} start={t(3, 0.1)} end={t(3, 0.62)} color={C.muted} size={46}>repeats, not new spots</Tag>
      <Confetti x={1640} y={330} start={t(3, 0.85)} seed={33} />
      <Answer x={1640} y={400} value="2" start={t(3, 0.85)} chime={CHIME} />
      <Note x={1580} y={520} start={t(3, 0.85) + 45} size={60} weight={900} color={INK}>points</Note>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const q = [
    { p: mp(MID, 40, TQ.q1), c: G },
    { p: mp(MID, 40, TQ.q2), c: G },
    { p: mp(MID, 40, TQ.q3), c: V },
    { p: mp(MID, 40, TQ.q4), c: A },
  ];
  return (
    <>
      <Base fr={MID} />
      <Stage>
        {q.map((d, i) => (
          <Dot key={i} p={d.p} color={d.c} start={t(1, 0.35 + i * 0.08)} r={15} />
        ))}
        <Cross p={px(MID, 0, 0)} start={t(1, 0.7)} size={16} />
      </Stage>
      <QCard x={900} y={140} w={960} border={G} style={{ ...fadeUp(f, t(0, 0.3), 14), padding: '22px 40px' }}>
        <div style={{ fontWeight: 900, fontSize: 50, marginBottom: 10 }}>Isosceles → 3 cases</div>
        <div style={{ display: 'flex', gap: 26, whiteSpace: 'nowrap' }}>
          <Tex tex={String.raw`OQ = OP`} size={46} color={G} />
          <Tex tex={String.raw`PO = PQ`} size={46} color={V} />
          <Tex tex={String.raw`QO = QP`} size={46} color="#b87400" />
        </div>
      </QCard>
      <QCard x={900} y={440} w={960} border={V} style={{ ...fadeUp(f, t(1, 0.1), 14), padding: '22px 40px', fontWeight: 800 }}>
        <div style={{ fontSize: 48 }}>find where each case meets the line</div>
        <div style={{ fontSize: 48, marginTop: 10, color: R }}>cross out O and repeats</div>
      </QCard>
      <SignOff start={t(2, 0.1)} text="Grab a compass!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(PLAIN, 40, true),
  sol1: Sol1,
  case1: Case1,
  case2: Case2,
  case3: Case3,
  total: Total,
  sol2: Sol2,
  'sol2-forty': Sol2Forty,
  traps: Traps,
  variant: Variant,
  try2: makePause(QTEXT60, 60, false),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): crossing lines, 40° arc, O and P, three "?" pins on m at non-answer spots. No answer.
const TF: Fr = { ox: 230, oy: 330, S: 190 };
export const Thumb: React.FC = () => {
  const O = px(TF, 0, 0);
  const Pp = px(TF, 1, 0);
  const [t0, t1] = [-1.1, 2.3];
  const pins = [-0.55, 0.95, 1.6];
  const lab = (x: number, y: number, s: string, c = INK, size = 76) => (
    <text x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={c} stroke={C.bg} strokeWidth={12} paintOrder="stroke">{s}</text>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<div>Where Can</div>, <div><span style={{ color: G }}>Q</span> Go?</div>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Ln a={px(TF, -1.1, 0)} b={px(TF, 2.2, 0)} width={11} />
        <Ln a={mp(TF, 40, t0)} b={mp(TF, 40, t1)} width={11} />
        <Arc c={O} r={52} a0={0} a1={40} width={8} />
        {lab(O[0] + 96, O[1] - 24, '40°', INK, 44)}
        <circle cx={O[0]} cy={O[1]} r={15} fill={INK} />
        <circle cx={Pp[0]} cy={Pp[1]} r={17} fill={V} stroke="#fff" strokeWidth={5} />
        {lab(O[0] - 44, O[1] - 44, 'O')}
        {lab(Pp[0], Pp[1] + 62, 'P', V)}
        {pins.map((tt, i) => {
          const p = mp(TF, 40, tt);
          return (
            <g key={i}>
              <circle cx={p[0]} cy={p[1]} r={34} fill={G} stroke="#fff" strokeWidth={6} />
              <text x={p[0]} y={p[1] + 2} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={900} fontSize={50} fill="#fff">?</text>
            </g>
          );
        })}
      </svg>
    </ThumbFrame>
  );
};
