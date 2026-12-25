import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Check } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-half-circle-window-bars';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const BLUE = C.blue;
const VIO = C.violet;
const GRN = C.primary;
const ORG = C.amber;
const RED = C.red;
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const norm = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const off = (p: Pt, d: Pt, n: number): Pt => [p[0] + d[0] * n, p[1] + d[1] * n];
const lp = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const PX0 = 1110; // right panel next to the plain figure
const PXB = 860; // right panel next to the big (P) figure
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 8, o = 1, dash, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], p)} y2={lerp(a[1], b[1], p)} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 50, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);
const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 28 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />);

const Shade: React.FC<{ pts: Pt[]; color: string; o: number }> = ({ pts, color, o }) =>
  o <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={color} opacity={o} />;

const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  if (o <= 0) return null;
  const [ux, uy] = norm(p, q);
  const [mx, my] = mid(p, q);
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
  const d1 = norm(t, toward);
  const d2 = norm(t, along);
  const a = off(t, d1, s);
  const b = off(a, d2, s);
  const c = off(t, d2, s);
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4.5} opacity={o} />;
};


const Eq: React.FC<{ y: number; start: number; tex: string; tex2?: string; swap?: number; size?: number; x?: number; color?: string; out?: number }> = ({ y, start, tex, tex2, swap, size = 52, x = PX0, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const t = tex2 !== undefined && swap !== undefined && f >= swap ? tex2 : tex;
  const vis = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (vis <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 14) * vis }}>
      <Tex tex={t} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; out?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 44, out, children }) => {
  const f = useCurrentFrame();
  const vis = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (vis <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 12) * vis }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; out?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, start, out, color = RED, children }) => {
  const f = useCurrentFrame();
  const vis = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (vis <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 26, padding: '18px 28px', boxShadow: '0 8px 30px rgba(239,67,67,0.14)', ...fadeUp(f, start), opacity: ease(f, start, 14) * vis }}>
      {children}
    </div>
  );
};

const Reveal: React.FC<{ x: number; y: number; start: number; label: string }> = ({ x, y, start, label }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, background: C.green, color: '#fff', borderRadius: 999, padding: '12px 56px', fontSize: 92, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          {label}
        </div>
      )}
    </>
  );
};

// ---------- scenes ----------

// ---------- geometry (maths units, y up; true to scale) ----------
type U = Record<'A' | 'B' | 'O' | 'D' | 'C' | 'P', Pt>;
const UP: U = { A: [0, 0], B: [65, 0], O: [32.5, 0], D: [9.615, 23.077], C: [48.246, 28.431], P: [26.923, 64.615] };
const UV: U = { ...UP, D: [3.938, 15.508], C: [55.385, 23.077] }; // variant: AD 16, BC 25
type Cam = { k: number; x: number; y: number };
const PLAIN: Cam = { k: 14, x: 100, y: 600 };
const BIG: Cam = { k: 9.3, x: 80, y: 810 };
const lerpCam = (a: Cam, b: Cam, t: number): Cam => ({ k: lerp(a.k, b.k, t), x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
const mk = (cam: Cam, u: U = UP) => {
  const m = (p: Pt): Pt => [cam.x + cam.k * p[0], cam.y - cam.k * p[1]];
  return { A: m(u.A), B: m(u.B), O: m(u.O), D: m(u.D), C: m(u.C), P: m(u.P), R: 32.5 * cam.k, k: cam.k, m };
};
type G = ReturnType<typeof mk>;

const WOOD = '#a9743a';
const GLASS = '#cfe6fb';
const pt = (g: G, th: number): Pt => [g.O[0] + g.R * Math.cos(th), g.O[1] - g.R * Math.sin(th)]; // th: maths angle at O
const thOf = (u: Pt) => Math.atan2(u[1], u[0] - 32.5);

// ---------- more drawing helpers ----------
const Ang: React.FC<{ v: Pt; p: Pt; q: Pt; r: number; color: string; o: number; w?: number }> = ({ v, p, q, r, color, o, w = 7 }) => {
  if (o <= 0) return null;
  const a = norm(v, p);
  const b = norm(v, q);
  const sweep = a[0] * b[1] - a[1] * b[0] > 0 ? 1 : 0;
  const s = off(v, a, r);
  const e = off(v, b, r);
  return <path d={`M ${s[0]} ${s[1]} A ${r} ${r} 0 0 ${sweep} ${e[0]} ${e[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

const Brk: React.FC<{ p: Pt; q: Pt; side: number; color: string; text: string; o: number; d?: number; t?: number }> = ({ p, q, side, color, text, o, d = 34, t = 0.5 }) => {
  if (o <= 0) return null;
  const u = norm(p, q);
  const n: Pt = [-u[1] * side, u[0] * side];
  const a = off(p, n, d);
  const b = off(q, n, d);
  const m = off(lp(a, b, t), n, 58);
  return (
    <g opacity={o}>
      <path d={`M ${off(a, n, -12)[0]} ${off(a, n, -12)[1]} L ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${off(b, n, -12)[0]} ${off(b, n, -12)[1]}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <Lbl p={m} text={text} color={color} size={54} />
    </g>
  );
};

type LetterO = number | { A?: number; B?: number; C?: number; D?: number; P?: number };

/** The semicircle, base, chords AD / DC / CB and the letters. `win` = half-circle window styling. */
const Fig: React.FC<{
  g: G;
  win?: number;
  chords?: number;
  dFade?: number;
  dcO?: number;
  lower?: number;
  letters?: LetterO;
  arcGlow?: number;
  children?: React.ReactNode;
}> = ({ g, win = 0, chords = 1, dFade = 1, dcO = 0, lower = 0, letters = 1, arcGlow = 0, children }) => {
  const { A, B, O, D, C: Cc, P, R } = g;
  const arc = `M ${A[0]} ${A[1]} A ${R} ${R} 0 0 1 ${B[0]} ${B[1]}`;
  const low = `M ${A[0]} ${A[1]} A ${R} ${R} 0 0 0 ${B[0]} ${B[1]}`;
  const lo = typeof letters === 'number' ? { A: letters, B: letters, C: letters, D: letters, P: 0 } : { A: 0, B: 0, C: 0, D: 0, P: 0, ...letters };
  const L = (p: Pt, n: number): Pt => off(p, norm(O, p), n);
  const chord = (a: Pt, b: Pt, o: number) => (
    <>
      <Seg a={a} b={b} color={C.ink} w={7} o={(1 - win) * o} />
      <Seg a={a} b={b} color={WOOD} w={16} o={win * o} />
    </>
  );
  return (
    <>
      {win > 0 && <rect x={A[0] - 46} y={A[1] - 2} width={B[0] - A[0] + 92} height={36} rx={10} fill={WOOD} opacity={win} />}
      <path d={arc + ' Z'} fill={C.card} fillOpacity={0.7 * (1 - win)} />
      <path d={arc + ' Z'} fill={GLASS} fillOpacity={0.85 * win} />
      {lower > 0 && <path d={low} fill="none" stroke={C.ink} strokeWidth={5} strokeDasharray="14 12" opacity={lower} />}
      <path d={arc} fill="none" stroke={C.ink} strokeWidth={7} opacity={1 - win} />
      <path d={arc} fill="none" stroke={WOOD} strokeWidth={22} opacity={win} />
      {arcGlow > 0 && <path d={arc} fill="none" stroke={BLUE} strokeWidth={26} opacity={0.3 * arcGlow} />}
      <Seg a={A} b={B} color={C.ink} w={7} o={1 - win} />
      {chord(A, D, chords * dFade)}
      {chord(D, Cc, chords * dFade)}
      {chord(Cc, B, chords)}
      {dcO > 0 && <Seg a={D} b={Cc} color={ORG} w={16} o={dcO} />}
      {children}
      <Lbl p={[A[0] - 42, A[1] + 50]} text="A" o={lo.A} />
      <Lbl p={[B[0] + 42, B[1] + 50]} text="B" o={lo.B} />
      <Lbl p={L(Cc, 52)} text="C" o={lo.C} />
      <Lbl p={L(D, 52)} text="D" o={lo.D} />
      <Lbl p={[P[0], P[1] - 50]} text="P" o={lo.P} />
    </>
  );
};

/** Side labels: 65 under the base, 25 / 33 outside AD / CB (or inside), "?" under DC. */
const Sides: React.FC<{ g: G; o: [number, number, number, number]; txt?: [string, string, string]; inside?: boolean; size?: number }> = ({ g, o, txt = ['65', '25', '33'], inside = false, size = 58 }) => {
  const { A, B, O, D, C: Cc, R } = g;
  const side = (a: Pt, b: Pt) => {
    const m = mid(a, b);
    const u = norm(O, m);
    const sag = R - Math.hypot(m[0] - O[0], m[1] - O[1]);
    return inside ? off(m, u, -62) : off(m, u, sag + 56);
  };
  const dm = mid(D, Cc);
  return (
    <>
      {!inside && <Lbl p={[(A[0] + B[0]) / 2, A[1] + 78]} text={txt[0]} color={BLUE} size={size} o={o[0]} />}
      <Lbl p={side(A, D)} text={txt[1]} color={BLUE} size={size} o={o[1]} />
      <Lbl p={side(Cc, B)} text={txt[2]} color={BLUE} size={size} o={o[2]} />
      <Lbl p={off(dm, norm(O, dm), -64)} text="?" color={ORG} size={96} o={o[3]} />
    </>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hi?: number }> = ({ x, y, start, hi = -1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
      {['7', '25', '33', '39', '56'].map((c, i) => {
        const on = i === 3 && hi >= 0 && f >= hi;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 18px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 34, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Tag: React.FC<{ x: number; y: number; start: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 52, children }) => (
  <Chip x={x} y={y} start={start} color={color} size={size}>
    {children}
  </Chip>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mk({ k: 14, x: 505, y: 600 });
  const ad = ease(f, at(scene, 1, 0.12), 8);
  const bc = ease(f, at(scene, 1, 0.42), 8);
  const dc = ease(f, at(scene, 1, 0.72), 8);
  const wa = ease(f, at(scene, 0, 0.55), 12);
  const ay = g.A[1] + 112;
  return (
    <>
      <Stage>
        <Fig g={g} win={1} letters={0} dcO={dc}>
          <Seg a={g.A} b={g.D} color={BLUE} w={30} o={0.4 * ad} />
          <Seg a={g.C} b={g.B} color={BLUE} w={30} o={0.4 * bc} />
        </Fig>
        <Sides g={g} o={[0, ad, bc, dc]} />
        <g opacity={wa}>
          <path d={`M ${g.A[0]} ${ay} L ${g.B[0]} ${ay} M ${g.A[0] + 28} ${ay - 18} L ${g.A[0]} ${ay} L ${g.A[0] + 28} ${ay + 18} M ${g.B[0] - 28} ${ay - 18} L ${g.B[0]} ${ay} L ${g.B[0] - 28} ${ay + 18}`} fill="none" stroke={BLUE} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          <Lbl p={[(g.A[0] + g.B[0]) / 2, ay + 58]} text="65 in" color={BLUE} size={62} />
        </g>
      </Stage>
    </>
  );
};

const Q = (s: string) => <span style={{ fontWeight: 800 }}>{s}</span>;

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = ease(f, 0, 28);
  const g = mk({ k: 14, x: lerp(505, 100, t), y: 600 });
  const win = 1 - ease(f, 4, 26);
  const glow = pulse(f, at(scene, 1, 0.05), at(scene, 1, 0.85));
  // dot along the arc A, D, C, B (times follow the spoken letters)
  const s2 = (k: number) => at(scene, 2, k);
  const thD = thOf(UP.D) * (180 / Math.PI);
  const thC = thOf(UP.C) * (180 / Math.PI);
  const kf = [s2(0.5), s2(0.66), s2(0.8), s2(0.95)];
  const deg = f < kf[0] ? 180 : f > kf[3] ? 0 : f < kf[1] ? lerp(180, thD, (f - kf[0]) / (kf[1] - kf[0])) : f < kf[2] ? lerp(thD, thC, (f - kf[1]) / (kf[2] - kf[1])) : lerp(thC, 0, (f - kf[2]) / (kf[3] - kf[2]));
  const dot = pt(g, (deg * Math.PI) / 180);
  const dotO = ease(f, kf[0] - 4, 4) * (1 - ease(f, kf[3] + 14, 8));
  const l3 = (k: number) => ease(f, at(scene, 3, k), 8);
  const dc = ease(f, at(scene, 4, 0.2), 8);
  return (
    <>
      <div style={{ position: 'absolute', left: PX0, top: 125, width: 770, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 36px', fontSize: 44, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        In the figure, points {Q('D')} and {Q('C')} lie on a <Mark2 on={at(scene, 1, 0.2)}>semicircle with diameter {Q('AB')}</Mark2>, in the order {Q('A, D, C, B')}. {Q('AB = 65')}, {Q('AD = 25')} and {Q('BC = 33')}. What is {Q('DC')}?
      </div>
      <ChoiceRow x={PX0} y={640} start={(i) => at(scene, 5, 0.18 + i * 0.16)} />
      <Stage>
        <Fig g={g} win={win} letters={{ D: ease(f, at(scene, 1, 0.08), 6), C: ease(f, at(scene, 1, 0.08), 6), A: ease(f, at(scene, 1, 0.35), 6), B: ease(f, at(scene, 1, 0.35), 6) }} dcO={dc} arcGlow={glow}>
          <Ring p={g.D} color={ORG} o={glow} />
          <Ring p={g.C} color={ORG} o={glow} />
          <Dot p={dot} color={RED} r={14} o={dotO} />
        </Fig>
        <Sides g={g} o={[l3(0.12), l3(0.42), l3(0.75), dc]} />
      </Stage>
    </>
  );
};

const Mark2: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>
      {children}
    </span>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mk(PLAIN);
  const base = ease(f, at(scene, 0, 0.1), 10) * (1 - ease(f, at(scene, 0, 0.4), 10)) + pulse(f, at(scene, 1, 0.05), at(scene, 1, 0.5));
  const outer = ease(f, at(scene, 0, 0.35), 10);
  const dc = ease(f, at(scene, 0, 0.75), 10);
  return (
    <>
      <Stage>
        <Fig g={g} dcO={dc}>
          <Seg a={g.A} b={g.B} color={BLUE} w={24} o={0.4 * Math.min(1, base)} />
          <Seg a={g.A} b={g.D} color={BLUE} w={26} o={0.35 * outer} />
          <Seg a={g.C} b={g.B} color={BLUE} w={26} o={0.35 * outer} />
        </Fig>
        <Sides g={g} o={[1, 1, 1, dc]} />
      </Stage>
      <Chip x={PX0} y={150} start={at(scene, 0, 0.12)} color={BLUE}>AB = 65</Chip>
      <Chip x={PX0} y={260} start={at(scene, 0, 0.4)} color={BLUE}>AD = 25</Chip>
      <Chip x={PX0} y={370} start={at(scene, 0, 0.55)} color={BLUE}>BC = 33</Chip>
      <Chip x={PX0} y={500} start={at(scene, 0, 0.78)} color={ORG} size={52}>goal: DC = ?</Chip>
      <Chip x={PX0} y={650} start={at(scene, 1, 0.5)} color={VIO} size={52}>AB is a diameter</Chip>
    </>
  );
};

const makePause = (seconds: number, v: boolean): SceneComponent => ({ scene }) => {
  const g = mk(PLAIN, v ? UV : UP);
  return (
    <>
      <Stage>
        <Fig g={g} dcO={1}>{null}</Fig>
        <Sides g={g} o={[1, 1, 1, 1]} txt={v ? ['65', '16', '25'] : ['65', '25', '33']} />
      </Stage>
      {!v && <ChoiceRow x={PX0} y={130} start={() => 0} />}
      <Countdown scene={scene} seconds={seconds} x={1440} y={v ? 480 : 560} tick={TICK} />
    </>
  );
};

const Right: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mk(PLAIN);
  const { A, B, O, D, C: Cc } = g;
  const e = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  const dBack = e(5, 0.05);
  const merge = e(4, 0.3);
  return (
    <>
      <Stage>
        <Shade pts={[A, O, Cc]} color={GRN} o={0.14 * e(2, 0.5)} />
        <Shade pts={[Cc, O, B]} color={VIO} o={0.14 * e(2, 0.5)} />
        <Fig g={g} chords={1} dFade={0.2 + 0.8 * dBack} letters={{ A: 1, B: 1, C: 1, D: dBack }}>
          <Seg a={A} b={Cc} color={C.ink} w={7} p={e(0, 0.1, 24)} />
          <Seg a={Cc} b={B} color={C.ink} w={7} p={e(0, 0.4, 24)} />
          <Seg a={O} b={Cc} color={C.ink} w={6} dash="12 9" p={e(2, 0.1, 16)} />
          <Dot p={O} color={C.ink} r={10} o={e(1, 0.5)} />
          <Lbl p={[O[0], O[1] + 52]} text="O" o={e(1, 0.5)} />
          <Ticks p={A} q={O} n={2} color={C.ink} o={e(2, 0.3)} />
          <Ticks p={O} q={B} n={2} color={C.ink} o={e(2, 0.3)} />
          <Ticks p={O} q={Cc} n={2} color={C.ink} o={e(2, 0.3)} />
          <Lbl p={[Cc[0] - 10, Cc[1] + 78]} text="?" color={RED} size={70} o={e(1, 0.1) * (1 - e(3, 0.02))} />
          <Ang v={A} p={O} q={Cc} r={110} color={GRN} o={e(3, 0.1)} />
          <Ang v={Cc} p={O} q={A} r={64} color={GRN} o={e(3, 0.1) * (1 - merge)} />
          <Ang v={B} p={O} q={Cc} r={80} color={VIO} o={e(3, 0.3)} />
          <Ang v={Cc} p={O} q={B} r={86} color={VIO} o={e(3, 0.3) * (1 - merge)} />
          <RightMark at={Cc} toward={A} along={B} o={merge} s={30} />
          <Seg a={B} b={D} color={C.ink} w={7} p={e(5, 0.15, 20)} />
          <RightMark at={D} toward={A} along={B} o={e(5, 0.6)} s={30} />
        </Fig>
      </Stage>
      <Eq y={170} start={at(scene, 3, 0.5)} tex={`2${cl(GRN, 'g')}+2${cl(VIO, 'p')}=180^\\circ`} />
      <Eq y={290} start={at(scene, 4, 0.1)} tex={`${cl(GRN, 'g')}+${cl(VIO, 'p')}=90^\\circ`} />
      <Eq y={410} start={at(scene, 4, 0.5)} tex={'\\angle ACB = 90^\\circ'} />
      <Check x={PX0} y={560} start={at(scene, 5, 0.6)}>
        <Tex tex={'\\angle ADB = 90^\\circ'} size={52} />
      </Check>
    </>
  );
};

const lab = (g: G, a: Pt, b: Pt, t: number, d: Pt) => off(lp(a, b, t), d, 1);

const Diagonals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mk(PLAIN);
  const { A, B, D, C: Cc } = g;
  const e = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  const r1 = (y: number, i: number, t: number, tex: string, color = C.ink) => <Eq y={y} start={at(scene, i, t)} tex={tex} color={color} />;
  return (
    <>
      <Stage>
        <Shade pts={[A, B, Cc]} color={GRN} o={0.13 * e(0, 0.02) * (1 - e(1, 0.0))} />
        <Shade pts={[A, B, D]} color={VIO} o={0.13 * e(1, 0.02)} />
        <Fig g={g}>
          <Seg a={A} b={Cc} color={GRN} w={9} />
          <Seg a={B} b={D} color={VIO} w={9} />
          <RightMark at={Cc} toward={A} along={B} o={1} s={30} />
          <RightMark at={D} toward={A} along={B} o={1} s={30} />
          <Lbl p={lab(g, A, Cc, 0.2, [30, 52])} text="56" color={GRN} size={56} o={e(0, 0.9)} />
          <Lbl p={lab(g, B, D, 0.25, [10, -56])} text="60" color={VIO} size={56} o={e(1, 0.9)} />
        </Fig>
        <Sides g={g} o={[1, 1, 1, 0]} />
      </Stage>
      {r1(130, 0, 0.1, `AC^2 = 65^2 - 33^2`, GRN)}
      {r1(225, 0, 0.45, `= 4225 - 1089 = 3136`)}
      {r1(320, 0, 0.85, `AC = 56`, GRN)}
      {r1(470, 1, 0.1, `BD^2 = 65^2 - 25^2`, VIO)}
      {r1(565, 1, 0.45, `= 4225 - 625 = 3600`)}
      {r1(660, 1, 0.85, `BD = 60`, VIO)}
    </>
  );
};

/** The big figure with P; `t` = how far the camera has zoomed out. */
const BigFig: React.FC<{ t: number; ext?: number; children?: (g: G) => React.ReactNode; letters?: LetterO; dcO?: number; diag?: number }> = ({ t, ext = 1, children, letters, dcO = 0, diag = 0 }) => {
  const g = mk(lerpCam(PLAIN, BIG, t));
  const { A, B, D, C: Cc, P } = g;
  return (
    <Fig g={g} letters={letters ?? { A: 1, B: 1, C: 1, D: 1, P: ext }} dcO={dcO}>
      <Seg a={D} b={P} color={C.ink} w={6} dash="14 10" p={ext} o={t} />
      <Seg a={Cc} b={P} color={C.ink} w={6} dash="14 10" p={ext} o={t} />
      <Seg a={A} b={Cc} color={GRN} w={7} o={0.55 * diag} />
      <Seg a={B} b={D} color={VIO} w={7} o={0.55 * diag} />
      {children?.(g)}
    </Fig>
  );
};

const MINI = 6;
const MiniTri: React.FC<{ x: number; y: number; leg: number; hyp: number; color: string; o: number; top: string; side: string; hypL: string; legColor?: string }> = ({ x, y, leg, hyp, color, o, top, side, hypL }) => {
  // right angle at (x, y); short leg PR vertical (up to P), long leg R-A horizontal
  const sh = (hyp === 70 ? 42 : 45) * MINI;
  const lg = leg * MINI;
  const R: Pt = [x, y];
  const Pp: Pt = [x, y - sh];
  const Aa: Pt = [x + lg, y];
  return (
    <g opacity={o}>
      <path d={`M ${Pp[0]} ${Pp[1]} L ${R[0]} ${R[1]} L ${Aa[0]} ${Aa[1]} Z`} fill={color} fillOpacity={0.12} stroke={color} strokeWidth={8} strokeLinejoin="round" />
      <RightMark at={R} toward={Pp} along={Aa} o={1} s={26} />
      <Lbl p={[Pp[0] - 36, Pp[1] - 4]} text="P" size={52} />
      <Lbl p={[Aa[0] + 40, Aa[1] + 4]} text={hyp === 70 ? 'A' : 'B'} size={52} />
      <Lbl p={[R[0] - 36, R[1] + 28]} text={hyp === 70 ? 'C' : 'D'} size={52} />
      <Lbl p={[(R[0] + Aa[0]) / 2, R[1] + 48]} text={side} color={color} size={56} />
      <Lbl p={[R[0] + 62, (R[1] + Pp[1]) / 2]} text={top} color={color} size={52} />
      <Lbl p={[(Pp[0] + Aa[0]) / 2 + 66, (Pp[1] + Aa[1]) / 2 - 36]} text={hypL} color={color} size={56} />
    </g>
  );
};

const Extend: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  const zoom = e(0, 0.05, 40);
  const ext = e(0, 0.5, 40);
  const tri = e(1, 0.1, 24);
  const pull = e(1, 0.55, 30);
  return (
    <>
      <Stage>
        <BigFig t={zoom} ext={ext} diag={zoom}>
          {(g) => (
            <>
              <g opacity={tri * (1 - 0.5 * pull)}>
                <path d={`M ${g.P[0]} ${g.P[1]} L ${g.C[0]} ${g.C[1]} L ${g.A[0]} ${g.A[1]} Z`} fill={GRN} fillOpacity={0.12} stroke={GRN} strokeWidth={9} strokeLinejoin="round" />
              </g>
              <g opacity={e(1, 0.4)}>
                <path d={`M ${g.P[0]} ${g.P[1]} L ${g.D[0]} ${g.D[1]} L ${g.B[0]} ${g.B[1]} Z`} fill={VIO} fillOpacity={0.1} stroke={VIO} strokeWidth={9} strokeLinejoin="round" />
              </g>
              <Ang v={g.P} p={g.A} q={g.B} r={90} color={ORG} o={e(1, 0.15)} w={8} />
              <RightMark at={g.C} toward={g.P} along={g.A} o={e(1, 0.3)} s={26} />
              <RightMark at={g.D} toward={g.P} along={g.B} o={e(1, 0.5)} s={26} />
            </>
          )}
        </BigFig>
        <MiniTri x={PXB + 90} y={400} leg={56} hyp={70} color={GRN} o={pull} top={e(4, 0.5) > 0 ? '14y' : ''} side="56" hypL={e(3, 0.5) > 0 ? '14x' : ''} />
        <MiniTri x={PXB + 560} y={400} leg={60} hyp={75} color={VIO} o={pull} top={e(4, 0.5) > 0 ? '15y' : ''} side="60" hypL={e(3, 0.5) > 0 ? '15x' : ''} />
      </Stage>
      <Eq x={PXB} y={490} start={at(scene, 2, 0.3)} tex={'\\dfrac{AC}{BD} = \\dfrac{56}{60} = \\dfrac{14}{15}'} />
      <Eq x={PXB} y={630} start={at(scene, 3, 0.3)} tex={'PA = 14x,\\quad PB = 15x'} />
      <Eq x={PXB} y={725} start={at(scene, 4, 0.3)} tex={'PC = 14y,\\quad PD = 15y'} />
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  const hi = (a: Pt, b: Pt, o: number) => <Seg a={a} b={b} color={ORG} w={26} o={0.45 * o} />;
  return (
    <>
      <Stage>
        <BigFig t={1} ext={1} letters={{ A: 1, B: 1, C: 1, D: 1, P: 1 }}>
          {(g) => (
            <>
              {hi(g.A, g.D, e(0, 0.1) * (1 - e(1, 0)))}
              {hi(g.C, g.B, e(1, 0.1) * (1 - e(2, 0)))}
              <Brk p={g.P} q={g.A} side={1} color={GRN} text="14x" o={e(0, 0.3)} />
              <Brk p={g.P} q={g.B} side={-1} color={VIO} text="15x" o={e(0, 0.3)} t={0.78} />
              <Lbl p={off(lp(g.P, g.D, 0.62), [0.92, 0.38], 48)} text="15y" color={VIO} size={50} o={e(0, 0.3)} />
              <Lbl p={off(lp(g.P, g.C, 0.62), [-0.86, 0.5], 48)} text="14y" color={GRN} size={50} o={e(0, 0.3)} />
              <Lbl p={off(mid(g.A, g.D), norm(g.O, mid(g.A, g.D)), -60)} text="25" color={BLUE} size={54} o={1} />
              <Lbl p={off(mid(g.C, g.B), norm(g.O, mid(g.C, g.B)), -60)} text="33" color={BLUE} size={54} o={1} />
            </>
          )}
        </BigFig>
      </Stage>
      <Eq x={PXB} y={140} start={at(scene, 0, 0.55)} tex={'14x - 15y = 25'} />
      <Eq x={PXB} y={235} start={at(scene, 1, 0.55)} tex={'15x - 14y = 33'} />
      <Eq x={PXB} y={350} start={at(scene, 2, 0.35)} tex={'29x - 29y = 58'} />
      <Eq x={PXB} y={440} start={at(scene, 2, 0.75)} tex={'x - y = 2'} />
      <Eq x={PXB} y={545} start={at(scene, 3, 0.1)} tex={'(15x - 14y) - (14x - 15y) = 33 - 25'} size={48} />
      <Eq x={PXB} y={635} start={at(scene, 3, 0.4)} tex={'x + y = 8'} />
      <Eq x={PXB} y={740} start={at(scene, 3, 0.75)} tex={'x = 5,\\quad y = 3'} />
    </>
  );
};

const Shrink: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  const flip = e(2, 0.15, 30);
  const shr = e(2, 0.5, 40);
  const done = e(3, 0.0, 10);
  return (
    <>
      <Stage>
        <BigFig t={1} ext={1}>
          {(g) => {
            const { P, A, B, D, C: Cc } = g;
            const uA = norm(P, A);
            const uB = norm(P, B);
            const bis = norm([0, 0], [uA[0] + uB[0], uA[1] + uB[1]]);
            const n: Pt = [-bis[1], bis[0]];
            const c = 1 - 2 * flip;
            const s = 1 - 0.4 * shr;
            const xf = (q: Pt): Pt => {
              const v: Pt = [q[0] - P[0], q[1] - P[1]];
              const d = v[0] * n[0] + v[1] * n[1];
              return [P[0] + s * (v[0] - (1 - c) * d * n[0]), P[1] + s * (v[1] - (1 - c) * d * n[1])];
            };
            const cb = xf(B);
            const ca = xf(A);
            return (
              <>
                <Shade pts={[P, D, Cc]} color={ORG} o={0.4 * e(2, 0.0)} />
                <path d={`M ${P[0]} ${P[1]} L ${B[0]} ${B[1]} L ${A[0]} ${A[1]} Z`} fill="none" stroke={C.ink} strokeWidth={6} opacity={e(2, 0.0)} strokeLinejoin="round" />
                {e(2, 0.1) > 0 && <path d={`M ${P[0]} ${P[1]} L ${cb[0]} ${cb[1]} L ${ca[0]} ${ca[1]} Z`} fill={BLUE} fillOpacity={0.28} stroke={BLUE} strokeWidth={8} strokeLinejoin="round" opacity={e(2, 0.1) * (1 - 0.0 * done)} />}
                <Seg a={D} b={Cc} color={ORG} w={18} o={done} />
                <Lbl p={off(lp(P, D, 0.62), [0.92, 0.38], 48)} text="45" color={VIO} size={52} o={e(0, 0.1)} />
                <Lbl p={off(lp(P, Cc, 0.62), [-0.86, 0.5], 48)} text="42" color={GRN} size={52} o={e(1, 0.45)} />
                <Brk p={P} q={B} side={-1} color={VIO} text="75" o={e(0, 0.6)} t={0.78} />
                <Brk p={P} q={A} side={1} color={GRN} text="70" o={e(1, 0.7)} />
              </>
            );
          }}
        </BigFig>
      </Stage>
      <Eq x={PXB} y={130} start={at(scene, 0, 0.1)} tex={'PD = 15 \\cdot 3 = 45'} />
      <Eq x={PXB} y={225} start={at(scene, 0, 0.55)} tex={'PB = 15 \\cdot 5 = 75'} />
      <Eq x={PXB} y={340} start={at(scene, 1, 0.1)} tex={'\\dfrac{PD}{PB} = \\dfrac{45}{75} = \\dfrac{3}{5}'} out={at(scene, 3, 0)} />
      <Eq x={PXB} y={500} start={at(scene, 1, 0.5)} tex={'\\dfrac{PC}{PA} = \\dfrac{42}{70} = \\dfrac{3}{5}'} out={at(scene, 3, 0)} />
      <Chip x={PXB} y={650} start={at(scene, 2, 0.15)} color={BLUE} size={46} out={at(scene, 3, 0)}>flip the copy, shrink it to 3/5</Chip>
      <Eq x={PXB} y={340} start={at(scene, 3, 0.15)} tex={'DC = \\dfrac{3}{5} \\cdot 65'} tex2={'DC = \\dfrac{3}{5} \\cdot 65 = 39'} swap={at(scene, 3, 0.65)} />
      <ChoiceRow x={PXB} y={620} start={() => at(scene, 3, 0.4)} hi={at(scene, 3, 0.95)} />
      <Reveal x={1660} y={400} start={at(scene, 3, 0.95)} label="39" />
    </>
  );
};

const Ptolemy: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mk(PLAIN);
  const { A, B, D, C: Cc } = g;
  const e = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  const rect = e(2, 0.0) * (1 - e(3, 0.0));
  const calc = (1 - e(8, 0.0));
  const T = (y: number, i: number, t: number, tex: string, size = 52) => <Eq y={y} start={at(scene, i, t)} tex={tex} size={size} out={at(scene, 8, 0)} />;
  const gl = (a: Pt, b: Pt, o: number, col: string) => <Seg a={a} b={b} color={col} w={24} o={0.4 * o} />;
  const ring = e(0, 0.5);
  return (
    <>
      <Stage>
        <Fig g={g} lower={e(0, 0.1, 30) * (1 - e(1, 0))} dcO={1}>
          {[A, D, Cc, B].map((p, i) => <Ring key={i} p={p} color={ORG} o={ring * (1 - e(1, 0.0))} r={26} />)}
          <Seg a={A} b={Cc} color={GRN} w={8} o={e(1, 0.15)} />
          <Seg a={B} b={D} color={VIO} w={8} o={e(1, 0.15)} />
          {gl(A, Cc, e(3, 0.1) * (1 - e(4, 0)), GRN)}
          {gl(B, D, e(3, 0.1) * (1 - e(4, 0)), VIO)}
          {gl(A, D, e(4, 0.1) * (1 - e(5, 0)), BLUE)}
          {gl(Cc, B, e(4, 0.1) * (1 - e(5, 0)), BLUE)}
          {gl(A, B, e(5, 0.1) * (1 - e(6, 0)), BLUE)}
          {gl(D, Cc, e(5, 0.1) * (1 - e(6, 0)), ORG)}
          <Lbl p={lab(g, A, Cc, 0.2, [30, 52])} text="56" color={GRN} size={56} o={e(3, 0.6)} />
          <Lbl p={lab(g, B, D, 0.25, [10, -56])} text="60" color={VIO} size={56} o={e(3, 0.6)} />
        </Fig>
        <Sides g={g} o={[1, 1, 1, 1 - e(7, 0.9)]} />
        <Lbl p={off(mid(D, Cc), norm(g.O, mid(D, Cc)), -64)} text="39" color={C.green} size={70} o={e(7, 0.9)} />
      </Stage>
      <Chip x={PX0} y={125} start={at(scene, 0, 0.55)} color={VIO} size={50}>Ptolemy's theorem</Chip>
      <Eq x={PX0} y={215} start={at(scene, 1, 0.15)} size={50} tex={`${cl(GRN, 'AC')} \\cdot ${cl(VIO, 'BD')} =`} />
      <Eq x={PX0} y={285} start={at(scene, 1, 0.35)} size={50} tex={`AD \\cdot BC + AB \\cdot ${cl(ORG, 'DC')}`} />
      {rect > 0 && (
        <div style={{ position: 'absolute', left: PX0, top: 380, width: 770, opacity: rect * (1 - e(3, 0.0, 8)) }}>
          <svg viewBox="0 0 770 250" style={{ width: 770, height: 250 }}>
            <circle cx={385} cy={125} r={115} fill={C.card} stroke={C.ink} strokeWidth={6} />
            <path d="M 285 70 L 485 70 L 485 180 L 285 180 Z" fill="none" stroke={ORG} strokeWidth={8} />
            <line x1={285} y1={70} x2={485} y2={180} stroke={GRN} strokeWidth={6} />
            <line x1={485} y1={70} x2={285} y2={180} stroke={VIO} strokeWidth={6} />
            <Lbl p={[385, 38]} text="a" size={56} />
            <Lbl p={[525, 125]} text="b" size={56} />
            <Lbl p={[385, 146]} text="c" size={52} />
          </svg>
          <div style={{ textAlign: 'center', ...fadeUp(f, at(scene, 2, 0.45)), whiteSpace: 'nowrap', marginTop: 6 }}><Tex tex={'c \\cdot c = a \\cdot a + b \\cdot b'} size={50} /></div>
          <div style={{ textAlign: 'center', ...fadeUp(f, at(scene, 2, 0.75)), whiteSpace: 'nowrap', marginTop: 10 }}><Tex tex={'c^2 = a^2 + b^2'} size={56} /></div>
        </div>
      )}
      {T(380, 3, 0.55, '56 \\cdot 60 = 3360')}
      {T(465, 4, 0.55, '25 \\cdot 33 = 825')}
      {T(550, 5, 0.5, '3360 = 825 + 65 \\cdot DC')}
      {T(635, 6, 0.3, '65 \\cdot DC = 3360 - 825 = 2535', 48)}
      {T(715, 7, 0.4, 'DC = \\dfrac{2535}{65} = 39')}
      {f < at(scene, 8, 0) && e(7, 0.9) > 0 && (
        <Check x={PX0 + 540} y={735} start={at(scene, 7, 0.9)}>
          <span style={{ color: C.green }}>39</span>
        </Check>
      )}
      <Chime start={at(scene, 7, 0.93)} />
      {calc < 1 && (
        <div style={{ position: 'absolute', left: PX0, top: 410, width: 770, boxSizing: 'border-box', background: C.card, border: `6px solid ${GRN}`, borderRadius: 28, padding: '22px 34px', fontSize: 46, fontWeight: 800, lineHeight: 1.5, ...fadeUp(f, at(scene, 8, 0.35)) }}>
          <div style={{ color: GRN, fontSize: 54 }}>Pick it when:</div>
          <div>4 points on a circle</div>
          <div>6 lengths: 4 sides, 2 diagonals</div>
          <div>only 1 missing</div>
        </div>
      )}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mk({ k: 14, x: 100, y: 560 });
  const { A, B, O, D, C: Cc, R } = g;
  const e = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  const y2 = 790;
  const x0 = A[0];
  const k = g.k;
  const flat = e(0, 0.5) * (1 - e(1, 0.0));
  const bent = e(1, 0.3) * (1 - e(2, 0));
  const sector = (p: Pt, q: Pt, col: string, o: number) => {
    if (o <= 0) return null;
    const sw = 1;
    return <path d={`M ${O[0]} ${O[1]} L ${p[0]} ${p[1]} A ${R} ${R} 0 0 ${sw} ${q[0]} ${q[1]} Z`} fill={col} opacity={o} />;
  };
  const midArc = (p: Pt, q: Pt): Pt => {
    const th = (Math.atan2(O[1] - p[1], p[0] - O[0]) + Math.atan2(O[1] - q[1], q[0] - O[0])) / 2;
    return [O[0] + R * 0.58 * Math.cos(th), O[1] - R * 0.58 * Math.sin(th)];
  };
  return (
    <>
      <Stage>
        {sector(A, D, RED, 0.16 * e(3, 0.2) * (1 - e(5, 0)))}
        {sector(Cc, B, RED, 0.16 * e(3, 0.5) * (1 - e(5, 0)))}
        {sector(D, Cc, ORG, 0.22 * e(4, 0.2) * (1 - e(5, 0)))}
        <Fig g={g} dcO={e(4, 0.4)}>
          <Seg a={A} b={D} color={RED} w={16} o={e(2, 0.1) * (1 - e(3, 0.0))} />
          <Seg a={Cc} b={B} color={RED} w={16} o={e(2, 0.55) * (1 - e(3, 0.0))} />
          <Seg a={A} b={Cc} color={RED} w={12} o={e(5, 0.2)} />
          <g opacity={flat}>
            <Seg a={[x0, y2]} b={[x0 + 25 * k, y2]} color={C.ink} w={18} />
            <Seg a={[x0 + 25 * k, y2]} b={[x0 + 32 * k, y2]} color={RED} w={18} />
            <Seg a={[x0 + 32 * k, y2]} b={[x0 + 65 * k, y2]} color={C.ink} w={18} />
            <Lbl p={[x0 + 12.5 * k, y2 - 46]} text="25" color={BLUE} size={54} />
            <Lbl p={[x0 + 28.5 * k, y2 - 46]} text="7" color={RED} size={54} />
            <Lbl p={[x0 + 48.5 * k, y2 - 46]} text="33" color={BLUE} size={54} />
          </g>
          <g opacity={bent}>
            <Seg a={A} b={D} color={RED} w={14} />
            <Seg a={D} b={Cc} color={RED} w={14} />
            <Seg a={Cc} b={B} color={RED} w={14} />
          </g>
          <Seg a={O} b={D} color={C.ink} w={5} dash="10 8" o={e(3, 0.15) * (1 - e(5, 0))} />
          <Seg a={O} b={Cc} color={C.ink} w={5} dash="10 8" o={e(3, 0.15) * (1 - e(5, 0))} />
          <Lbl p={midArc(A, D)} text="≈45°" color={RED} size={50} o={e(3, 0.3) * (1 - e(5, 0))} />
          <Lbl p={midArc(Cc, B)} text="≈61°" color={RED} size={50} o={e(3, 0.6) * (1 - e(5, 0))} />
          <Lbl p={midArc(D, Cc)} text="≈74°" color={ORG} size={50} o={e(4, 0.3) * (1 - e(5, 0))} />
          <Lbl p={lab(g, A, Cc, 0.2, [30, 52])} text="56" color={RED} size={54} o={e(5, 0.6)} />
        </Fig>
        <Sides g={g} o={[1, 1, 1, 0]} />
      </Stage>
      <Card x={PX0} y={125} w={770} start={at(scene, 0, 0.1)}>
        <div style={{ fontSize: 46, fontWeight: 900, color: RED }}>A: 7</div>
        <Tex tex={'65 - 25 - 33 = 7'} size={52} />
        <div style={{ opacity: e(1, 0.4) }}><Tex tex={'25 + DC + 33 > 65'} size={52} /></div>
      </Card>
      <Card x={PX0} y={410} w={370} start={at(scene, 2, 0.05)}>
        <div style={{ fontSize: 46, fontWeight: 900, color: RED }}>B: 25</div>
        <Tex tex={'= AD'} size={52} />
      </Card>
      <Card x={PX0 + 400} y={410} w={370} start={at(scene, 2, 0.5)}>
        <div style={{ fontSize: 46, fontWeight: 900, color: RED }}>C: 33</div>
        <Tex tex={'= BC'} size={52} />
      </Card>
      <div style={{ position: 'absolute', left: 100, top: 695, width: 700, fontSize: 36, fontWeight: 700, color: C.muted, ...fadeUp(f, at(scene, 3, 0.3)), opacity: ease(f, at(scene, 3, 0.3), 14) * (1 - ease(f, at(scene, 5, 0), 10)) }}>Angles measured on the scale drawing</div>
      <Card x={PX0} y={615} w={770} start={at(scene, 4, 0.15)} color={ORG} out={at(scene, 5, 0)}>
        <Tex tex={'180^\\circ - 45^\\circ - 61^\\circ = 74^\\circ'} size={52} />
        <div style={{ fontSize: 46, fontWeight: 900, color: ORG, opacity: e(4, 0.7) }}>DC is the longest bar</div>
      </Card>
      <Card x={PX0} y={615} w={770} start={at(scene, 5, 0.1)}>
        <div style={{ fontSize: 46, fontWeight: 900, color: RED }}>E: 56</div>
        <Tex tex={'= AC'} size={52} />
      </Card>
    </>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mk(PLAIN, UV);
  const win = ease(f, 0, 12) * (1 - ease(f, at(scene, 1, 0.0), 24));
  return (
    <>
      <Stage>
        <Fig g={g} win={win} dcO={ease(f, at(scene, 1, 0.55), 8)}>{null}</Fig>
        <Sides g={g} o={[ease(f, at(scene, 0, 0.7), 8), ease(f, at(scene, 1, 0.12), 8), ease(f, at(scene, 1, 0.3), 8), ease(f, at(scene, 1, 0.55), 8)]} txt={['65', '16', '25']} />
      </Stage>
      <Chip x={PX0} y={150} start={at(scene, 0, 0.7)} color={BLUE}>AB = 65</Chip>
      <Chip x={PX0} y={260} start={at(scene, 1, 0.12)} color={BLUE}>AD = 16</Chip>
      <Chip x={PX0} y={370} start={at(scene, 1, 0.3)} color={BLUE}>BC = 25</Chip>
      <Chip x={PX0} y={500} start={at(scene, 1, 0.55)} color={ORG} size={52}>goal: DC = ?</Chip>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mk(PLAIN, UV);
  const { A, B, D, C: Cc } = g;
  const e = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  const dc = e(3, 0.75);
  const dm = mid(D, Cc);
  const qp = off(dm, norm(g.O, dm), 80);
  return (
    <>
      <Stage>
        <Fig g={g} dcO={1}>
          <Seg a={A} b={Cc} color={GRN} w={9} p={e(0, 0.05, 20)} />
          <Seg a={B} b={D} color={VIO} w={9} p={e(0, 0.1, 20)} />
          <RightMark at={Cc} toward={A} along={B} o={e(0, 0.25)} s={30} />
          <RightMark at={D} toward={A} along={B} o={e(0, 0.4)} s={30} />
          <Lbl p={lab(g, A, Cc, 0.4, [-20, -50])} text="60" color={GRN} size={56} o={e(0, 0.55)} />
          <Lbl p={lab(g, B, D, 0.22, [10, -56])} text="63" color={VIO} size={56} o={e(0, 0.8)} />
        </Fig>
        <Sides g={g} o={[1, 1, 1, 0]} txt={['65', '16', '25']} />
        <Lbl p={qp} text="?" color={ORG} size={96} o={1 - dc} />
        <Lbl p={qp} text="52" color={C.green} size={70} o={dc} />
      </Stage>
      <Eq y={130} start={at(scene, 0, 0.2)} tex={'AC = \\sqrt{65^2 - 25^2} = 60'} color={GRN} />
      <Eq y={225} start={at(scene, 0, 0.6)} tex={'BD = \\sqrt{65^2 - 16^2} = 63'} color={VIO} />
      <Eq y={320} start={at(scene, 1, 0.0)} size={48} tex={'AC \\cdot BD ='} />
      <Eq y={385} start={at(scene, 1, 0.1)} size={48} tex={'AD \\cdot BC + AB \\cdot DC'} />
      <Eq y={475} start={at(scene, 1, 0.5)} tex={'60 \\cdot 63 = 3780'} />
      <Eq y={560} start={at(scene, 2, 0.1)} tex={'16 \\cdot 25 = 400'} />
      <Eq y={645} start={at(scene, 2, 0.5)} tex={'65 \\cdot DC = 3780 - 400 = 3380'} size={48} />
      <Eq y={735} start={at(scene, 3, 0.1)} tex={'DC = \\dfrac{3380}{65}'} tex2={'DC = \\dfrac{3380}{65} = 52'} swap={at(scene, 3, 0.75)} />
      <Reveal x={480} y={800} start={at(scene, 3, 0.92)} label="52" />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mk({ k: 9, x: 70, y: 600 });
  const e = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d);
  const { A, B, D, C: Cc } = g;
  const T = 4.8;
  const m = (p: Pt): Pt => [270 + (p[0] - 32.5) * T, 330 - p[1] * T * 1];
  const mp = (p: Pt): Pt => [270 + (p[0] - 32.5) * T, 330 - p[1] * T];
  void m;
  const Pm = mp(UP.P);
  const Am = mp(UP.A);
  const Bm = mp(UP.B);
  const Dm = mp(UP.D);
  const Cm = mp(UP.C);
  const tri = (a: Pt, b: Pt, c: Pt) => `M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]} Z`;
  return (
    <>
      <Stage>
        <Fig g={g} dcO={1}>
          <Seg a={A} b={Cc} color={GRN} w={8} o={e(0, 0.5)} />
          <Seg a={B} b={D} color={VIO} w={8} o={e(0, 0.5)} />
          <RightMark at={Cc} toward={A} along={B} o={e(0, 0.1)} s={24} />
          <RightMark at={D} toward={A} along={B} o={e(0, 0.25)} s={24} />
          <Lbl p={lab(g, A, Cc, 0.4, [-24, -46])} text="56" color={GRN} size={50} o={e(0, 0.7)} />
          <Lbl p={lab(g, B, D, 0.25, [10, -50])} text="60" color={VIO} size={50} o={e(0, 0.7)} />
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: 790, top: 130, width: 520, height: 680, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `5px solid ${GRN}`, padding: '24px 20px', textAlign: 'center', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 1, 0.1)) }}>
        <div style={{ fontSize: 44, fontWeight: 900, color: GRN, lineHeight: 1.2, height: 110 }}>Big triangle, shrunk copy</div>
        <svg viewBox="0 0 540 340" style={{ width: 500, height: 316 }}>
          <path d={tri(Pm, Bm, Am)} fill="none" stroke={C.ink} strokeWidth={6} transform="translate(0 0)" />
          <path d={tri(Pm, Dm, Cm)} fill={ORG} fillOpacity={0.4} stroke={ORG} strokeWidth={6} />
        </svg>
        <div style={{ marginTop: 14 }}><Tex tex={'\\dfrac{DC}{AB} = \\dfrac{PD}{PB}'} size={50} /></div>
      </div>
      <div style={{ position: 'absolute', left: 1350, top: 130, width: 520, height: 680, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `5px solid ${VIO}`, padding: '24px 20px', textAlign: 'center', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 1, 0.5)) }}>
        <div style={{ fontSize: 44, fontWeight: 900, color: VIO, lineHeight: 1.2, height: 110 }}>Ptolemy's theorem</div>
        <div style={{ marginTop: 30 }}><Tex tex={'AC \\cdot BD ='} size={54} /></div>
        <div style={{ marginTop: 22 }}><Tex tex={'AD \\cdot BC +'} size={54} /></div>
        <div style={{ marginTop: 22 }}><Tex tex={'AB \\cdot DC'} size={54} /></div>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, false),
  'sol1-right': Right,
  'sol1-diagonals': Diagonals,
  'sol1-extend': Extend,
  'sol1-solve': Solve,
  'sol1-shrink': Shrink,
  sol2: Ptolemy,
  traps: Traps,
  'variant-q': VariantQ,
  try2: makePause(5, true),
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap "7?" + the window figure with DC = "?", no answer.
export const Thumb: React.FC = () => {
  const g = mk({ k: 9.2, x: 62, y: 430 });
  const ins = (a: Pt, b: Pt): Pt => off(mid(a, b), norm(g.O, mid(a, b)), -66);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It\u2019s', <span key="t" style={{ color: C.red }}>7?</span>]}>
      <svg viewBox="0 0 720 640" style={{ width: '100%', height: '100%' }}>
        <Fig g={g} win={0} letters={0} dcO={1}>
          <Seg a={g.D} b={g.C} color={ORG} w={26} />
        </Fig>
        <Lbl p={[g.O[0], g.O[1] - 130]} text="?" color={ORG} size={230} />
        <Lbl p={ins(g.A, g.D)} text="25" color={BLUE} size={84} />
        <Lbl p={ins(g.C, g.B)} text="33" color={BLUE} size={84} />
        <Lbl p={[(g.A[0] + g.B[0]) / 2, g.A[1] + 80]} text="65" color={BLUE} size={90} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
