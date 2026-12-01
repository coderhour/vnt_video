import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Choices, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-two-two-seven-diameter';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry ----------
// A(-r,0) D(r,0) O(0,0); chords AB = BC = a walk up the upper arc. Pixel points (y down), k px per unit.
const geom = (r: number, a: number, k: number, cx: number, cy: number) => {
  const th = 2 * Math.asin(a / (2 * r));
  const mp = (x: number, y: number): Pt => [cx + x * k, cy - y * k];
  const A = mp(-r, 0);
  const B = mp(-r * Math.cos(th), r * Math.sin(th));
  const Cc = mp(-r * Math.cos(2 * th), r * Math.sin(2 * th));
  const D = mp(r, 0);
  const O = mp(0, 0);
  const M: Pt = [(A[0] + Cc[0]) / 2, (A[1] + Cc[1]) / 2];
  return { A, B, C: Cc, D, O, M, R: r * k };
};
type G = ReturnType<typeof geom>;
const G1 = geom(4, 2, 85, 520, 470); // main figure: r = 4, A(180,470) D(860,470)
const G2 = geom(9, 3, 340 / 9, 520, 470); // variant: r = 9

type Cam = (p: Pt) => Pt;
const ID: Cam = (p) => p;
/** Uniform zoom s about base point `src`, which lands on `dest`. */
const mkCam = (s: number, dest: Pt, src: Pt = [350, 390]): Cam => (p) => [dest[0] + s * (p[0] - src[0]), dest[1] + s * (p[1] - src[1])];

const BLUE = C.blue;
const VIO = C.violet;
const GRN = C.primary;
const AMB = C.amber;
const RED = C.red;
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const strike = (s: string) => `{\\color{#ef4343}\\cancel{${s}}}`;

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const norm = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const off = (p: Pt, d: Pt, n: number): Pt => [p[0] + d[0] * n, p[1] + d[1] * n];

// ---------- drawing helpers (pixels, inside <Stage>) ----------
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

/** Small ">" arrow marks along a segment, to say "parallel". */
const Chev: React.FC<{ p: Pt; q: Pt; color: string; o: number }> = ({ p, q, color, o }) => {
  if (o <= 0) return null;
  const u = norm(p, q);
  const m = mid(p, q);
  const tip = off(m, u, 14);
  const nrm: Pt = [-u[1], u[0]];
  const a = off(off(tip, u, -26), nrm, 18);
  const b = off(off(tip, u, -26), nrm, -18);
  return <path d={`M ${a[0]} ${a[1]} L ${tip[0]} ${tip[1]} L ${b[0]} ${b[1]}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
};

type LetterO = number | { A?: number; B?: number; C?: number; D?: number };

/** The circle, quadrilateral ABCD and letters. Overlays go in `children` (same pixel space, same camera). */
const Fig: React.FC<{
  g: G;
  cam?: Cam;
  s?: number;
  circ?: number;
  quad?: number;
  quadO?: number;
  letters?: LetterO;
  tint?: number;
  clip?: boolean;
  children?: React.ReactNode;
}> = ({ g, cam = ID, s = 1, circ = 1, quad = 1, quadO = 1, letters = 1, tint = 0, clip = false, children }) => {
  const [ox, oy] = cam(g.O);
  const R = g.R * s;
  const A = cam(g.A);
  const B = cam(g.B);
  const Cc = cam(g.C);
  const D = cam(g.D);
  const lo = typeof letters === 'number' ? { A: letters, B: letters, C: letters, D: letters } : { A: 0, B: 0, C: 0, D: 0, ...letters };
  const L = (p: Pt, base: Pt, n: number): Pt => off(p, norm(g.O, base), n);
  return (
    <>
      <defs>
        <clipPath id="figclip">
          <rect x={0} y={0} width={945} height={870} />
        </clipPath>
      </defs>
      <g clipPath={clip ? 'url(#figclip)' : undefined}>
        <circle cx={ox} cy={oy} r={R} fill={C.card} fillOpacity={clip ? 0 : 0.7 * Math.min(1, circ * 2)} stroke={C.ink} strokeWidth={7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - circ} transform={`rotate(-90 ${ox} ${oy})`} />
        {tint > 0 && (
          <>
            <path d={`M ${A[0]} ${A[1]} A ${R} ${R} 0 0 1 ${D[0]} ${D[1]} Z`} fill={GRN} opacity={0.12 * tint} />
            <path d={`M ${A[0]} ${A[1]} A ${R} ${R} 0 0 0 ${D[0]} ${D[1]} Z`} fill={VIO} opacity={0.12 * tint} />
          </>
        )}
        <Poly pts={[A, B, Cc, D]} color={C.ink} width={7} progress={quad} opacity={quadO} />
        {children}
        <Lbl p={L(A, g.A, 46)} text="A" o={lo.A} />
        <Lbl p={L(B, g.B, 48)} text="B" o={lo.B} />
        <Lbl p={L(Cc, g.C, 50)} text="C" o={lo.C} />
        <Lbl p={L(D, g.D, 46)} text="D" o={lo.D} />
      </g>
    </>
  );
};

/** Side-length labels "2", "2", "7" outside the chords. */
const Sides: React.FC<{ g: G; cam?: Cam; o: [number, number, number]; txt?: [string, string, string]; col?: [string, string, string] }> = ({ g, cam = ID, o, txt = ['2', '2', '7'], col = [BLUE, BLUE, GRN] }) => {
  const A = cam(g.A);
  const B = cam(g.B);
  const Cc = cam(g.C);
  const D = cam(g.D);
  const O = cam(g.O);
  return (
    <>
      <Lbl p={off(mid(A, B), norm(O, mid(A, B)), 46)} text={txt[0]} color={col[0]} size={58} o={o[0]} />
      <Lbl p={off(mid(B, Cc), norm(O, mid(B, Cc)), 46)} text={txt[1]} color={col[1]} size={58} o={o[1]} />
      <Lbl p={off(mid(Cc, D), norm(O, mid(Cc, D)), 48)} text={txt[2]} color={col[2]} size={58} o={o[2]} />
    </>
  );
};

// ---------- panel helpers ----------
const PX0 = 980;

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
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const slip = at(scene, 0, 0.62);
  const wob = f > slip ? Math.sin((f - slip) * 0.8) * 5 * Math.max(0, 1 - (f - slip) / 40) : 0;
  const cardOut = 1 - ease(f, at(scene, 1, 0), 10);
  const ad = pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.55)) + ease(f, at(scene, 1, 0.55), 10) * 0.6;
  return (
    <>
      <Stage>
        <Fig g={g}>
          <Seg a={g.A} b={g.D} color={VIO} w={14} o={Math.min(1, ad)} />
          <Lbl p={[520, 410]} text="?" color={VIO} size={110} o={ease(f, at(scene, 1, 0.1), 8)} />
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: 1100, top: 250, width: 640, transform: `rotate(${wob}deg)`, opacity: cardOut, textAlign: 'center' }}>
        <div style={{ background: C.card, border: `7px solid ${RED}`, borderRadius: 30, padding: '24px 20px', boxShadow: '0 8px 30px rgba(239,67,67,0.2)', ...fadeUp(f, 0, 8) }}>
          <Tex tex={'\\sqrt{53}\\,?'} size={150} color={RED} />
        </div>
        <div style={{ fontSize: 66, fontWeight: 900, color: RED, marginTop: 24, ...fadeUp(f, slip, 8) }}>It's wrong.</div>
      </div>
      <Stage>
        <XMark at={[1730, 262]} size={80} opacity={ease(f, slip, 6) * cardOut} />
      </Stage>
    </>
  );
};

const CH = ['\\sqrt{53}', '8', '9', '2\\sqrt{21}', '11'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const q0 = at(scene, 0, 0.08);
  const q1 = at(scene, 0, 0.92);
  const qp = ease(f, q0, q1 - q0);
  const circ = ease(f, 0, 18);
  const adHi = pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.9)) + ease(f, at(scene, 1, 0.9), 10) * 0.5;
  const so = (i: number) => ease(f, at(scene, 2, 0.1 + i * 0.18), 8);
  const T = (n: string) => <Tex tex={n} size={46} />;
  return (
    <>
      <div style={{ position: 'absolute', left: PX0, top: 125, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 40px', fontSize: 44, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        <Mark on={at(scene, 0, 0.2)}>Quadrilateral {T('ABCD')} is inscribed in a circle</Mark>, and <Mark on={at(scene, 1, 0.4)}>{T('AD')} is a diameter</Mark>. {T('AB = BC = 2')} and {T('CD = 7')}. How long is {T('AD')}?
      </div>
      <Choices x={PX0} y={560} start={(i) => at(scene, 2, 0.35 + i * 0.1)} items={CH.map((c) => <Tex key={c} tex={c} size={46} />)} />
      <div style={{ position: 'absolute', left: PX0 + 40, top: 680, ...fadeUp(f, at(scene, 3, 0.05)) }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 84, color: VIO }}>Vantee</div>
        <div style={{ fontSize: 38, fontWeight: 700, color: C.muted, marginTop: -6 }}>your math tutor</div>
      </div>
      <Stage>
        <Fig g={g} circ={circ} quad={qp} letters={{ A: ease(f, q0, 6), B: ease(f, lerp(q0, q1, 0.3), 6), C: ease(f, lerp(q0, q1, 0.55), 6), D: ease(f, lerp(q0, q1, 0.78), 6) }}>
          <Seg a={g.A} b={g.D} color={VIO} w={14} o={Math.min(1, adHi)} />
          <Sides g={g} o={[so(0), so(1), so(2)]} />
          <Lbl p={[520, 410]} text="AD = ?" color={VIO} size={62} o={ease(f, at(scene, 2, 0.88), 8)} />
        </Fig>
      </Stage>
    </>
  );
};

const Chips: React.FC<{ scene: Scene }> = ({ scene }) => (
  <>
    <Chip x={PX0} y={150} start={at(scene, 0, 0.1)} color={BLUE}>AB = 2</Chip>
    <Chip x={PX0} y={260} start={at(scene, 0, 0.4)} color={BLUE}>BC = 2</Chip>
    <Chip x={PX0} y={370} start={at(scene, 0, 0.7)} color={GRN}>CD = 7</Chip>
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const hl = ease(f, at(scene, 1, 0.1), 10);
  return (
    <>
      <Stage>
        <Fig g={g} tint={ease(f, at(scene, 1, 0.3), 16)}>
          <Seg a={g.A} b={g.D} color={VIO} w={14} o={hl} />
          <Sides g={g} o={[1, 1, 1]} />
        </Fig>
      </Stage>
      <Chips scene={scene} />
      <Chip x={PX0} y={510} start={at(scene, 1, 0.5)} color={VIO} size={52}>goal: AD = ?</Chip>
    </>
  );
};

const makePause = (seconds: number, g: G, labels: [string, string, string], qy: number): SceneComponent => ({ scene }) => {
  return (
    <>
      <Stage>
        <Fig g={g}>
          <Seg a={g.A} b={g.D} color={VIO} w={14} />
          <Sides g={g} o={[1, 1, 1]} txt={labels} />
          <Lbl p={[520, qy]} text="AD = ?" color={VIO} size={62} />
        </Fig>
      </Stage>
      <Countdown scene={scene} seconds={seconds} x={1400} y={520} tick={TICK} />
    </>
  );
};

const THALES_ANG = [165, 110, 70, 28, 145, 122.1];

const Thales: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const times = [at(scene, 0, 0.18), at(scene, 0, 0.5), at(scene, 0, 0.8), at(scene, 1, 0.12), at(scene, 1, 0.55), at(scene, 2, 0.1)];
  let a = THALES_ANG[0];
  for (let i = 1; i < times.length; i++) if (f >= times[i]) a = lerp(THALES_ANG[i - 1], THALES_ANG[i], ease(f, times[i], 12));
  const R = g.R;
  const P: Pt = [g.O[0] + R * Math.cos((a * Math.PI) / 180), g.O[1] - R * Math.sin((a * Math.PI) / 180)];
  const po = ease(f, times[0], 8);
  const mk = ease(f, at(scene, 1, 0.05), 8);
  const u1 = norm(P, g.A);
  const u2 = norm(P, g.D);
  const bis = norm([0, 0], [u1[0] + u2[0], u1[1] + u2[1]]);
  const settle = ease(f, times[5] + 8, 14);
  return (
    <>
      <Stage>
        <Fig g={g} quadO={0.25} letters={{ A: 1, D: 1, B: 0.35, C: settle }}>
          <Seg a={g.A} b={g.D} color={C.ink} w={8} />
          <Shade pts={[g.A, g.C, g.D]} color={GRN} o={0.14 * settle} />
          <Seg a={g.A} b={g.C} color={AMB} w={9} dash="16 12" o={settle} />
          <Seg a={g.C} b={g.D} color={C.ink} w={8} o={settle} />
          <Seg a={P} b={g.A} color={VIO} w={8} o={po} />
          <Seg a={P} b={g.D} color={VIO} w={8} o={po} />
          <RightMark at={P} toward={g.A} along={g.D} o={mk} s={Math.min(24, 0.5 * Math.hypot(P[0] - g.A[0], P[1] - g.A[1]), 0.5 * Math.hypot(P[0] - g.D[0], P[1] - g.D[1]))} />
          <Dot p={P} color={VIO} r={13} o={po} />
          <Lbl p={off(P, bis, 78)} text="90°" color={VIO} size={50} o={mk} />
          <Lbl p={off(P, norm(g.O, P), 52)} text="P" color={VIO} size={50} o={po * (1 - settle)} />
        </Fig>
      </Stage>
      <Eq y={150} start={at(scene, 1, 0.1)} tex={'\\angle APD = 90^\\circ'} />
      <Eq y={270} start={at(scene, 2, 0.35)} tex={'\\angle ACD = 90^\\circ'} />
    </>
  );
};

const Center: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const o0 = ease(f, at(scene, 0, 0.25), 10);
  const o1 = pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.9)) * 0.9;
  const t1 = ease(f, at(scene, 1, 0.3), 10);
  const o2 = ease(f, at(scene, 2, 0.2), 12);
  const bs = ease(f, at(scene, 3, 0.2), 20);
  const ob = norm(g.O, g.B);
  const farB = off(g.B, ob, 36);
  const M = g.M;
  const m4 = ease(f, at(scene, 4, 0.1), 10);
  return (
    <>
      <Stage>
        <Fig g={g} letters={1}>
          <Shade pts={[g.A, g.C, g.D]} color={GRN} o={0.1} />
          <Seg a={g.A} b={g.C} color={AMB} w={8} dash="16 12" />
          <RightMark at={g.C} toward={g.A} along={g.D} o={1} s={20} />
          <Seg a={g.B} b={g.A} color={BLUE} w={13} o={o1} />
          <Seg a={g.B} b={g.C} color={BLUE} w={13} o={o1} />
          <Ticks p={g.A} q={g.B} n={1} color={BLUE} o={t1} />
          <Ticks p={g.B} q={g.C} n={1} color={BLUE} o={t1} />
          <Seg a={g.O} b={g.D} color={VIO} w={9} o={o0} />
          <Seg a={g.O} b={g.A} color={VIO} w={9} o={o2} />
          <Seg a={g.O} b={g.C} color={VIO} w={9} o={o2} />
          <Ticks p={g.O} q={g.A} n={2} color={VIO} o={o2} />
          <Ticks p={g.O} q={g.C} n={2} color={VIO} o={o2} />
          <Ticks p={g.O} q={g.D} n={2} color={VIO} o={o0} />
          <Lbl p={[g.O[0] + 20, g.O[1] + 38]} text="O" size={50} o={o0} />
          <Lbl p={[690, 438]} text="r" color={VIO} size={52} o={o0} />
          <Lbl p={[350, 506]} text="r" color={VIO} size={52} o={o2} />
          <Lbl p={[472, 306]} text="r" color={VIO} size={52} o={o2} />
          <Seg a={g.O} b={farB} color={RED} w={7} dash="14 10" p={bs} />
          <Dot p={g.O} color={C.ink} r={10} o={o0} />
          <RightMark at={M} toward={g.A} along={g.O} o={m4} s={18} />
          <Ticks p={g.A} q={M} n={3} color={AMB} o={m4} />
          <Ticks p={M} q={g.C} n={3} color={AMB} o={m4} />
          <Dot p={M} color={RED} r={10} o={m4} />
          <Lbl p={[M[0] + 46, M[1] - 22]} text="M" size={50} o={m4} />
          <Sides g={g} o={[t1, t1, 0]} />
        </Fig>
      </Stage>
      <Eq y={160} start={at(scene, 1, 0.3)} tex={`BA = BC = ${cl('#3c83f6', '2')}`} />
      <Eq y={270} start={at(scene, 2, 0.3)} tex={`OA = OC = ${cl('#7b61ff', 'r')}`} />
      <Eq y={390} start={at(scene, 4, 0.2)} tex={'AM = MC,\\quad OB \\perp AC'} />
    </>
  );
};

const Midline: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const ring = ease(f, at(scene, 0, 0.2), 10);
  const om = ease(f, at(scene, 1, 0.1), 16);
  const cd = ease(f, at(scene, 1, 0.1), 10);
  const par = ease(f, at(scene, 1, 0.45), 10);
  const half = ease(f, at(scene, 1, 0.7), 10);
  return (
    <>
      <Stage>
        <Fig g={g} letters={1}>
          <Shade pts={[g.A, g.C, g.D]} color={GRN} o={0.1} />
          <Seg a={g.A} b={g.C} color={AMB} w={8} dash="16 12" />
          <RightMark at={g.C} toward={g.A} along={g.D} o={1} s={20} />
          <Seg a={g.C} b={g.D} color={GRN} w={13} o={cd} />
          <Seg a={g.O} b={g.M} color={VIO} w={13} o={1} p={om} />
          <Chev p={g.O} q={g.M} color={VIO} o={par} />
          <Chev p={g.C} q={g.D} color={GRN} o={par} />
          <Ring p={g.O} color={VIO} o={ring} />
          <Ring p={g.M} color={VIO} o={ring} />
          <Dot p={g.O} color={C.ink} />
          <Dot p={g.M} color={C.ink} />
          <Lbl p={[g.O[0] + 20, g.O[1] + 40]} text="O" size={50} o={ring} />
          <Lbl p={[g.M[0] + 46, g.M[1] - 22]} text="M" size={50} o={ring} />
          <Lbl p={[366, 438]} text="half" color={VIO} size={50} o={half} />
          <Sides g={g} o={[0, 0, 1]} />
        </Fig>
      </Stage>
      <Eq y={150} start={at(scene, 1, 0.45)} tex={`${cl('#7b61ff', 'OM')} \\parallel ${cl('#21c45d', 'CD')}`} />
      <Eq y={270} start={at(scene, 1, 0.7)} tex={`OM = \\dfrac{1}{2}\\, CD`} />
      <Eq y={440} start={at(scene, 2, 0.45)} tex={`OM = \\dfrac{1}{2} \\cdot 7 = \\dfrac{7}{2}`} />
    </>
  );
};

const zoomCam = (s: number, t: number): Cam => mkCam(s, [lerp(470, 350, t), lerp(520, 390, t)]);

const Pyth: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const s = 1.8;
  const cam = zoomCam(s, 0);
  const [A, B, O, M, Cc] = [g.A, g.B, g.O, g.M, g.C].map(cam) as Pt[];
  const ob = ease(f, at(scene, 0, 0.1), 12);
  const bm = pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.9)) + ease(f, at(scene, 1, 0.9), 10) * 0.5;
  const amo = ease(f, at(scene, 2, 0.15), 14);
  const amb = ease(f, at(scene, 3, 0.15), 14);
  return (
    <>
      <Stage>
        <Fig g={g} cam={cam} s={s} clip letters={{ A: 1, B: 1, C: 0, D: 0 }}>
          <Seg a={A} b={Cc} color={AMB} w={8} dash="16 12" />
          <Seg a={cam(g.O)} b={cam(g.D)} color={C.ink} w={8} o={0.6} />
          <Shade pts={[A, M, O]} color={VIO} o={0.2 * amo * (1 - amb * 0.5)} />
          <Shade pts={[A, M, B]} color={RED} o={0.28 * amb} />
          <Seg a={O} b={B} color={VIO} w={12} o={ob} />
          <Seg a={B} b={M} color={RED} w={16} o={Math.min(1, bm)} />
          <Seg a={O} b={M} color={C.ink} w={7} />
          <Seg a={A} b={O} color={C.ink} w={7} />
          <RightMark at={M} toward={A} along={O} o={1} s={22} />
          <Dot p={O} color={C.ink} r={10} />
          <Dot p={M} color={C.ink} r={10} />
          <Lbl p={[O[0] + 20, O[1] + 40]} text="O" size={50} />
          <Lbl p={[M[0] + 44, M[1] - 34]} text="M" size={50} />
          <Lbl p={off(mid(O, B), [0.6, -0.8], 52)} text="r" color={VIO} size={52} o={ob} />
          <Lbl p={[mid(O, M)[0] - 24, mid(O, M)[1] + 54]} text="7/2" color={C.ink} size={52} />
          <Lbl p={[mid(A, O)[0], mid(A, O)[1] + 44]} text="r" color={VIO} size={52} o={amo} />
          <Lbl p={off(mid(A, B), [-1, 0.15], 58)} text="2" color={BLUE} size={52} o={amb} />
        </Fig>
      </Stage>
      <Eq y={110} start={at(scene, 0, 0.3)} tex={`OB = ${cl('#7b61ff', 'r')}`} />
      <Eq y={220} start={at(scene, 1, 0.3)} tex={`${cl('#ef4343', 'BM')} = r - \\dfrac{7}{2}`} />
      <Eq y={350} start={at(scene, 2, 0.3)} size={50} tex={'AM^2 = r^2 - \\left(\\dfrac{7}{2}\\right)^2 = r^2 - \\dfrac{49}{4}'} />
      <Eq y={530} start={at(scene, 3, 0.35)} tex={'AM^2 + BM^2 = 2^2 = 4'} />
    </>
  );
};

const Solve1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const t = ease(f, at(scene, 4, 0), 24);
  const s = lerp(1.8, 1, t);
  const cam = zoomCam(s, t);
  const [A, B, O, M, Cc] = [g.A, g.B, g.O, g.M, g.C].map(cam) as Pt[];
  const D = cam(g.D);
  const ad = ease(f, at(scene, 4, 0.12), 12);
  return (
    <>
      <Stage>
        <Fig g={g} cam={cam} s={s} clip letters={{ A: 1, B: 1, C: t, D: t }}>
          <Seg a={A} b={Cc} color={AMB} w={8} dash="16 12" o={1 - 0.0} />
          <Shade pts={[A, M, B]} color={RED} o={0.2 * (1 - t)} />
          <Seg a={O} b={D} color={C.ink} w={8} />
          <Seg a={O} b={B} color={VIO} w={10} />
          <Seg a={A} b={O} color={VIO} w={12} o={ad} />
          <Seg a={O} b={D} color={VIO} w={12} o={ad} />
          <RightMark at={M} toward={A} along={O} o={1} s={Math.max(14, 22 * s * 0.6)} />
          <Dot p={O} color={C.ink} r={10} />
          <Dot p={M} color={C.ink} r={10} />
          <Lbl p={[O[0] + 20, O[1] + 40]} text="O" size={50} />
          <Lbl p={[M[0] + 44, M[1] - 34]} text="M" size={50} o={1 - t * 0.0} />
          <Lbl p={[mid(A, O)[0], mid(A, O)[1] + 46]} text="4" color={VIO} size={56} o={ad} />
          <Lbl p={[mid(O, D)[0], mid(O, D)[1] + 46]} text="4" color={VIO} size={56} o={ad} />
        </Fig>
      </Stage>
      <Eq y={95} x={960} start={at(scene, 0, 0.1)} size={48} tex={'\\left(r^2 - \\dfrac{49}{4}\\right) + \\left(r^2 - 7r + \\dfrac{49}{4}\\right) = 4'} tex2={`\\left(r^2 - ${strike('\\dfrac{49}{4}')}\\right) + \\left(r^2 - 7r + ${strike('\\dfrac{49}{4}')}\\right) = 4`} swap={at(scene, 0, 0.62)} />
      <Eq y={265} start={at(scene, 1, 0.3)} tex={'2r^2 - 7r - 4 = 0'} />
      <Eq y={365} start={at(scene, 2, 0.3)} tex={'(2r + 1)(r - 4) = 0'} />
      <Eq y={465} start={at(scene, 3, 0.0)} tex={'r = -\\dfrac{1}{2}'} tex2={`r = ${strike('-\\dfrac{1}{2}')}`} swap={at(scene, 3, 0.2)} />
      <Eq y={480} x={1420} start={at(scene, 3, 0.55)} tex={`r = ${cl('#21c45d', '4')}`} />
      <Eq y={620} start={at(scene, 4, 0.2)} tex={'AD = 2r'} tex2={'AD = 2r = 8'} swap={at(scene, 4, 0.58)} />
      <Reveal x={1560} y={775} start={at(scene, 4, 0.9)} label="B  8" />
    </>
  );
};

const Ptolemy: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const dg = ease(f, at(scene, 1, 0.25), 18);
  const marks = ease(f, at(scene, 2, 0.45), 10);
  const acd = ease(f, at(scene, 3, 0.1), 14) * (1 - ease(f, at(scene, 4, 0.0), 10));
  const abd = ease(f, at(scene, 4, 0.1), 14);
  const dl = ease(f, at(scene, 2, 0.1), 10);
  return (
    <>
      <Stage>
        <Fig g={g}>
          <Seg a={g.A} b={g.B} color={BLUE} w={11} o={dg} />
          <Seg a={g.C} b={g.D} color={BLUE} w={11} o={dg} />
          <Seg a={g.B} b={g.C} color={AMB} w={11} o={dg} />
          <Seg a={g.A} b={g.D} color={AMB} w={11} o={dg} />
          <Shade pts={[g.A, g.C, g.D]} color={GRN} o={0.16 * acd} />
          <Shade pts={[g.A, g.B, g.D]} color={RED} o={0.16 * abd} />
          <Seg a={g.A} b={g.C} color={VIO} w={9} p={dg} />
          <Seg a={g.B} b={g.D} color={VIO} w={9} p={abd > 0 ? 1 : dg} />
          <RightMark at={g.B} toward={g.A} along={g.D} o={marks} s={22} />
          <RightMark at={g.C} toward={g.A} along={g.D} o={marks} s={22} />
          <Sides g={g} o={[1, 1, 1]} col={[BLUE, AMB, BLUE]} />
          <Lbl p={[520, 515]} text="d" color={AMB} size={60} o={dl} />
        </Fig>
      </Stage>
      <Chip x={PX0} y={120} start={at(scene, 0, 0.2)} color={VIO} size={46}>Ptolemy's theorem</Chip>
      <Eq y={225} start={at(scene, 1, 0.3)} size={50} tex={`${cl('#7b61ff', 'AC \\cdot BD')} = ${cl('#3c83f6', 'AB \\cdot CD')} + ${cl('#f59f0a', 'BC \\cdot AD')}`} />
      <Eq y={340} start={at(scene, 2, 0.1)} tex={'AD = d'} />
      <Eq y={445} start={at(scene, 3, 0.3)} tex={'AC = \\sqrt{d^2 - 49}'} />
      <Eq y={550} start={at(scene, 4, 0.3)} tex={'BD = \\sqrt{d^2 - 4}'} />
      <Eq y={665} start={at(scene, 5, 0.3)} size={50} tex={'\\sqrt{d^2 - 49}\\,\\sqrt{d^2 - 4} = 2 \\cdot 7 + 2 \\cdot d'} />
    </>
  );
};

const HL = (s: string) => cl('#7b61ff', s);

const Solve2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const fadeAll = at(scene, 4, 0.0);
  const fig = 1 - ease(f, at(scene, 5, 0.0), 12);
  return (
    <>
      <div style={{ opacity: fig }}>
        <Stage>
          <Fig g={g}>
            <Seg a={g.A} b={g.C} color={VIO} w={8} />
            <Seg a={g.B} b={g.D} color={VIO} w={8} />
            <Sides g={g} o={[1, 1, 1]} col={[BLUE, AMB, BLUE]} />
            <Lbl p={[520, 515]} text="d" color={AMB} size={60} />
          </Fig>
        </Stage>
      </div>
      <Eq y={95} start={at(scene, 0, 0.1)} out={fadeAll} tex={'(d^2 - 49)(d^2 - 4) = (14 + 2d)^2'} size={48} />
      <Eq y={173} start={at(scene, 0, 0.3)} out={fadeAll} tex={'\\phantom{(d^2 - 49)(d^2 - 4)} = 4(d + 7)^2'} size={48} />
      <Eq y={251} start={at(scene, 0, 0.5)} out={fadeAll} tex={`(d - 7)${HL('(d + 7)')}(d^2 - 4)`} size={48} />
      <Eq y={329} start={at(scene, 0, 0.6)} out={fadeAll} tex={`\\phantom{(d-7)(d+7)} = 4${HL('(d + 7)')}(d + 7)`} size={48} />
      <Eq y={407} start={at(scene, 1, 0.2)} out={fadeAll} tex={'(d - 7)(d^2 - 4) = 4(d + 7)'} size={48} />
      <Eq y={485} start={at(scene, 2, 0.0)} out={fadeAll} size={48} tex={'d^3 - 7d^2 - 4d + 28 = 4d + 28'} tex2={`d^3 - 7d^2 - 4d + ${strike('28')} = 4d + ${strike('28')}`} swap={at(scene, 2, 0.3)} />
      <Eq y={563} start={at(scene, 2, 0.45)} out={fadeAll} size={48} tex={'d^3 - 7d^2 - 8d = 0'} />
      <Eq y={641} start={at(scene, 2, 0.7)} out={fadeAll} size={48} tex={'d^2 - 7d - 8 = 0'} />
      <Eq y={719} start={at(scene, 3, 0.2)} out={fadeAll} size={48} tex={'(d - 8)(d + 1) = 0 \\;\\Rightarrow\\; d = 8'} />
      <Eq y={110} start={at(scene, 4, 0.0)} tex={'d = 8'} size={60} />
      <Eq y={210} start={at(scene, 4, 0.15)} tex={'AC\\cdot BD = \\sqrt{64-49}\\cdot\\sqrt{64-4}'} size={48} />
      <Eq y={290} start={at(scene, 4, 0.25)} tex={'= \\sqrt{15}\\cdot\\sqrt{60} = 30'} size={48} />
      <Eq y={390} start={at(scene, 4, 0.5)} tex={'14 + 16 = 30'} />
      <Chip x={PX0 + 400} y={395} start={at(scene, 4, 0.8)} color={C.green} size={44}>✓ matches</Chip>
      <WhichOne scene={scene} />
    </>
  );
};

const WhichOne: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const s = at(scene, 5, 0.1);
  return (
    <div style={{ position: 'absolute', left: 90, top: 150, width: 760, display: 'flex', flexDirection: 'column', gap: 24, ...fadeUp(f, s) }}>
      <div style={{ fontSize: 60, fontWeight: 900, textAlign: 'center', color: VIO }}>Which one?</div>
      <div style={{ background: C.card, borderRadius: 24, padding: '22px 30px', fontSize: 46, fontWeight: 800, border: `5px solid ${GRN}` }}>
        <div style={{ color: GRN, fontSize: 38 }}>Midpoints</div>
        only Pythagoras
      </div>
      <div style={{ background: C.card, borderRadius: 24, padding: '22px 30px', fontSize: 46, fontWeight: 800, border: `5px solid ${VIO}`, ...fadeUp(f, s + 22) }}>
        <div style={{ color: VIO, fontSize: 38 }}>Ptolemy</div>
        fewer steps
      </div>
    </div>
  );
};

const FakeTri: React.FC<{ o: number; x: number }> = ({ o, x }) => {
  // right triangle with legs 7 (horizontal) and 2 (vertical), hypotenuse "root 53?"
  const a: Pt = [x, 640];
  const b: Pt = [x + 420, 640];
  const c: Pt = [x + 420, 640 - 120];
  return (
    <g opacity={o}>
      <Poly pts={[a, b, c]} color={RED} width={7} fill={RED} fillOpacity={0.1} />
      <RightMark at={b} toward={a} along={c} o={1} s={22} />
      <Lbl p={[x + 210, 690]} text="7" color={GRN} size={52} />
      <Lbl p={[x + 470, 580]} text="2" color={BLUE} size={52} />
      <Lbl p={[x + 185, 548]} text="√53?" color={RED} size={48} />
    </g>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const sA = at(scene, 0, 0.05);
  const sC = at(scene, 2, 0.05);
  const sD = at(scene, 4, 0.05);
  const sE = at(scene, 5, 0.05);
  const nA = at(scene, 2, 0);
  const nC = at(scene, 4, 0);
  const nD = at(scene, 5, 0);
  const touch = pulse(f, at(scene, 1, 0.45), at(scene, 1, 0.95)) * 0.9;
  const tri = ease(f, at(scene, 1, 0.05), 12) * (1 - ease(f, nA, 10));
  const bent = ease(f, at(scene, 6, 0.1), 24);
  const lab = (tex: string, color = RED) => <Tex tex={tex} size={66} color={color} />;
  return (
    <>
      <Stage>
        <Fig g={g}>
          <Seg a={g.A} b={g.B} color={RED} w={14} o={touch} />
          <Seg a={g.C} b={g.D} color={RED} w={14} o={touch} />
          <Seg a={g.A} b={g.B} color={RED} w={12} o={bent} />
          <Seg a={g.B} b={g.C} color={RED} w={12} o={bent} />
          <Seg a={g.C} b={g.D} color={RED} w={12} o={bent} />
          <Seg a={g.A} b={g.D} color={C.green} w={14} o={bent} />
          <Sides g={g} o={[1, 1, 1]} />
          <Lbl p={[520, 520]} text="AD < 11" color={C.green} size={54} o={ease(f, at(scene, 6, 0.55), 10)} />
        </Fig>
        <FakeTri o={tri} x={1040} />
        <XMark at={[1690, 560]} size={100} opacity={ease(f, at(scene, 1, 0.6), 6) * (1 - ease(f, nA, 10))} />
      </Stage>
      {/* A */}
      <Chip x={PX0} y={120} start={sA} color={RED} size={40} out={nA}>Choice A</Chip>
      <Card x={PX0 + 250} y={115} w={650} start={sA} out={nA}>{lab('\\sqrt{7^2 + 2^2} = \\sqrt{53}')}</Card>
      {/* C */}
      <Chip x={PX0} y={120} start={sC} color={RED} size={40} out={nC}>Choice C</Chip>
      <Card x={PX0 + 250} y={115} w={420} start={sC} out={nC}>{lab('2 + 7 = 9')}</Card>
      <Card x={PX0} y={300} w={880} start={at(scene, 3, 0.15)} out={nC}>{lab('\\sqrt{32}\\cdot\\sqrt{77} \\approx 50 \\ne 32')}</Card>
      <Stage>
        <XMark at={[1835, 305]} size={70} opacity={ease(f, at(scene, 3, 0.55), 6) * (1 - ease(f, nC, 10))} />
      </Stage>
      {/* D */}
      <Chip x={PX0} y={120} start={sD} color={RED} size={40} out={nD}>Choice D</Chip>
      <Card x={PX0 + 250} y={115} w={520} start={sD} out={nD}>{lab('d = 2\\sqrt{21}')}</Card>
      <Card x={PX0} y={300} w={880} start={at(scene, 4, 0.4)} out={nD}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Tex tex={'\\sqrt{35}\\cdot\\sqrt{80} = \\sqrt{2800} \\approx 53'} size={54} color={RED} />
          <Tex tex={'14 + 4\\sqrt{21} \\approx 32'} size={54} color={RED} />
        </div>
      </Card>
      <Stage>
        <XMark at={[1835, 305]} size={70} opacity={ease(f, at(scene, 4, 0.8), 6) * (1 - ease(f, nD, 10))} />
      </Stage>
      {/* E */}
      <Chip x={PX0} y={120} start={sE} color={RED} size={40}>Choice E</Chip>
      <Card x={PX0 + 250} y={115} w={650} start={sE}>{lab('2 + 2 + 7 = 11')}</Card>
      <Eq y={330} start={at(scene, 6, 0.55)} tex={`${cl('#ef4343', '\\text{bent path}')} > ${cl('#21c45d', 'AD')}`} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G2;
  const dr = ease(f, 4, 26);
  const so = (i: number) => ease(f, at(scene, 0, 0.45 + i * 0.18), 8);
  return (
    <>
      <Stage>
        <Fig g={g} circ={dr} quad={ease(f, 10, 24)} letters={ease(f, 22, 10)}>
          <Seg a={g.A} b={g.D} color={VIO} w={14} o={ease(f, at(scene, 1, 0.1), 10)} />
          <Sides g={g} o={[so(0), so(1), so(2)]} txt={['3', '3', '17']} />
          <Lbl p={[520, 530]} text="AD = ?" color={VIO} size={62} o={ease(f, at(scene, 1, 0.3), 10)} />
        </Fig>
      </Stage>
      <Chip x={PX0} y={170} start={at(scene, 0, 0.4)} color={BLUE} size={52}>AB = BC = 3</Chip>
      <Chip x={PX0} y={290} start={at(scene, 0, 0.8)} color={GRN} size={52}>CD = 17</Chip>
      <Chip x={PX0} y={440} start={at(scene, 1, 0.3)} color={VIO} size={56}>AD = ?</Chip>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G2;
  const o = ease(f, at(scene, 0, 0.1), 10);
  return (
    <>
      <Stage>
        <Fig g={g}>
          <Seg a={g.A} b={g.C} color={AMB} w={7} dash="14 10" o={o} />
          <Seg a={g.O} b={g.B} color={VIO} w={6} dash="12 8" o={o} />
          <Seg a={g.O} b={g.M} color={VIO} w={11} o={o} />
          <Dot p={g.O} color={C.ink} r={9} o={o} />
          <Dot p={g.M} color={C.ink} r={8} o={o} />
          <Lbl p={[g.O[0] + 20, g.O[1] + 40]} text="O" size={50} o={o} />
          <Lbl p={[g.M[0] + 62, g.M[1] + 8]} text="M" size={50} o={o} />
          <Sides g={g} o={[1, 1, 1]} txt={['3', '3', '17']} />
          <Seg a={g.A} b={g.D} color={VIO} w={12} o={ease(f, at(scene, 4, 0.3), 10)} />
        </Fig>
      </Stage>
      <Eq y={95} start={at(scene, 0, 0.2)} tex={'OM = \\dfrac{17}{2},\\; BM = r - \\dfrac{17}{2}'} size={50} />
      <Eq y={245} start={at(scene, 1, 0.1)} tex={'\\left(r^2 - \\dfrac{289}{4}\\right) + \\left(r - \\dfrac{17}{2}\\right)^2'} size={50} />
      <Eq y={412} start={at(scene, 1, 0.5)} tex={'= 3^2 = 9'} size={50} />
      <Eq y={485} start={at(scene, 2, 0.3)} tex={'2r^2 - 17r - 9 = 0'} />
      <Eq y={575} start={at(scene, 3, 0.3)} tex={'(2r + 1)(r - 9) = 0'} />
      <Eq y={665} start={at(scene, 4, 0.1)} tex={'r = 9'} tex2={'r = 9,\\ AD = 18'} swap={at(scene, 4, 0.62)} />
      <Reveal x={1560} y={795} start={at(scene, 4, 0.9)} label="18" />
    </>
  );
};

const Mini: React.FC<{ kind: 1 | 2 | 3; cx: number; cy: number; o: number }> = ({ kind, cx, cy, o }) => {
  const g = geom(4, 2, 28, cx, cy);
  const P = g.C;
  return (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={g.R} fill={C.bg} stroke={C.ink} strokeWidth={5} />
      <Seg a={g.A} b={g.D} color={C.ink} w={5} />
      {kind === 1 && (
        <>
          <Seg a={g.A} b={P} color={VIO} w={6} />
          <Seg a={P} b={g.D} color={VIO} w={6} />
          <RightMark at={P} toward={g.A} along={g.D} o={1} s={12} />
          <Dot p={P} color={VIO} r={7} />
        </>
      )}
      {kind === 2 && (
        <>
          <Seg a={g.A} b={g.B} color={BLUE} w={7} />
          <Seg a={g.B} b={g.C} color={BLUE} w={7} />
          <Seg a={g.A} b={g.C} color={AMB} w={5} dash="10 8" />
          <Seg a={g.O} b={g.B} color={VIO} w={5} dash="10 8" />
          <RightMark at={g.M} toward={g.A} along={g.O} o={1} s={9} />
          <Dot p={g.M} color={RED} r={7} />
        </>
      )}
      {kind === 3 && (
        <>
          <Seg a={g.A} b={g.C} color={AMB} w={5} />
          <Seg a={g.C} b={g.D} color={GRN} w={8} />
          <Seg a={g.O} b={g.M} color={VIO} w={8} />
          <Dot p={g.O} color={C.ink} r={7} />
          <Dot p={g.M} color={C.ink} r={7} />
        </>
      )}
    </g>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards: { x: number; kind: 1 | 2 | 3; title: string; tex: string }[] = [
    { x: 80, kind: 1, title: 'Right angle in a semicircle', tex: '\\angle ACD = 90^\\circ' },
    { x: 680, kind: 2, title: 'Equal chords AB = BC', tex: 'OB \\perp AC' },
    { x: 1280, kind: 3, title: 'Midpoints, then Pythagoras', tex: 'OM = \\dfrac{1}{2}\\, CD' },
  ];
  return (
    <>
      {cards.map((c, i) => {
        const st = at(scene, i, 0.1);
        return (
          <div key={i} style={{ position: 'absolute', left: c.x, top: 130, width: 560, height: 650, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `5px solid ${[GRN, BLUE, VIO][i]}`, padding: '24px 20px', textAlign: 'center', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, st) }}>
            <div style={{ fontSize: 42, fontWeight: 900, color: [GRN, BLUE, VIO][i], lineHeight: 1.2, height: 100 }}>{c.title}</div>
            <svg viewBox="0 0 520 300" style={{ width: 520, height: 300 }}>
              <Mini kind={c.kind} cx={260} cy={150} o={1} />
            </svg>
            <div style={{ marginTop: 20 }}>
              <Tex tex={c.tex} size={56} />
            </div>
          </div>
        );
      })}
      <SignOff start={at(scene, 3, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, G1, ['2', '2', '7'], 410),
  'sol1-thales': Thales,
  'sol1-center': Center,
  'sol1-midline': Midline,
  'sol1-pyth': Pyth,
  'sol1-solve': Solve1,
  'sol2-ptolemy': Ptolemy,
  'sol2-solve': Solve2,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, G2, ['3', '3', '17'], 530),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the trap + the figure with AD = "?", no answer.
export const Thumb: React.FC = () => {
  const g = geom(4, 2, 62, 340, 320);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think it\u2019s', <Tex key="t" tex={'\\sqrt{53}?'} size={104} color={C.red} />]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Fig g={g}>
          <Seg a={g.A} b={g.D} color={VIO} w={18} />
          <Lbl p={[340, 440]} text="?" color={VIO} size={200} />
          <Sides g={g} o={[1, 1, 1]} />
        </Fig>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
