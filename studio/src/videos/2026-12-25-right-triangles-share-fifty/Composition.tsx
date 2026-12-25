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

export const SLUG = '2026-12-25-right-triangles-share-fifty';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281'; // triangle ABD
const PUR = '#7b61ff'; // triangle ADC
const AMB = '#f59f0a'; // twin AFB, letter x
const BLU = '#3c83f6'; // twin BGC
const TEAL = '#0ea5a5'; // letter y
const GL = '#ffd23f';
const OK = C.green;
const RED = C.red;
const INK = C.ink;

// ---------- geometry: screen px, y down (see brief.md and verify.py) ----------
type Pts = { D: Pt; A: Pt; F: Pt; B: Pt; G: Pt; C: Pt };
const M: Pts = { D: [300, 770], A: [468, 770], F: [684, 770], B: [684, 482], G: [684, 194], C: [300, 194] };
const V: Pts = { D: [250, 770], A: [580, 770], F: [730, 770], B: [730, 410], G: [730, 210], C: [250, 210] };
const LOFF: Record<string, Pt> = { D: [-40, 46], A: [18, 50], F: [40, 46], B: [48, 0], G: [48, -34], C: [-40, -34] };

const sub = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]];
const add = (p: Pt, q: Pt): Pt => [p[0] + q[0], p[1] + q[1]];
const mul = (p: Pt, k: number): Pt => [p[0] * k, p[1] * k];
const unit = (p: Pt): Pt => mul(p, 1 / Math.hypot(p[0], p[1]));
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const mid = (p: Pt, q: Pt): Pt => lerp(p, q, 0.5);
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const poly = (ps: Pt[]) => `M ${ps.map((p) => `${p[0]} ${p[1]}`).join(' L ')} Z`;
const px = (P: Pts, k: string): Pt[] => k.split('').map((ch) => P[ch as keyof Pts]);

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 8, o = 1, dash, p = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  const e = lerp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};
const Glow: React.FC<{ a: Pt; b: Pt; o: number }> = ({ a, b, o }) => <Seg a={a} b={b} color={GL} w={28} o={0.75 * o} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = INK, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );

/** A triangle or any polygon of the figure, by corner letters. */
const Tri: React.FC<{ P: Pts; k: string; fill?: string; fo?: number; stroke?: string; so?: number; sw?: number }> = ({ P, k, fill = GRN, fo = 0, stroke = fill, so = 1, sw = 8 }) =>
  fo <= 0 && so <= 0 ? null : <path d={poly(px(P, k))} fill={fill} fillOpacity={fo} stroke={stroke} strokeOpacity={so} strokeWidth={sw} strokeLinejoin="round" />;

const Letters: React.FC<{ P: Pts; keys: string; o?: number; color?: string }> = ({ P, keys, o = 1, color = INK }) => (
  <>
    {keys.split('').map((k) => (
      <Lbl key={k} p={add(P[k as keyof Pts], LOFF[k])} text={k} size={52} color={color} o={o} />
    ))}
  </>
);

/** Right-angle mark at v between the directions to a and b. */
const RA: React.FC<{ v: Pt; a: Pt; b: Pt; s?: number; o?: number; color?: string; dash?: string; w?: number }> = ({ v, a, b, s = 30, o = 1, color = INK, dash, w = 6 }) => {
  if (o <= 0) return null;
  const u = mul(unit(sub(a, v)), s), t = mul(unit(sub(b, v)), s);
  const p1 = add(v, u), p2 = add(add(v, u), t), p3 = add(v, t);
  return <path d={`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]}`} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash} opacity={o} strokeLinejoin="miter" />;
};

const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; color: string; o: number; n?: number }> = ({ v, a, b, r, color, o, n = 1 }) => {
  if (o <= 0) return null;
  const da = unit(sub(a, v)), db = unit(sub(b, v));
  const cross = da[0] * db[1] - da[1] * db[0];
  return (
    <>
      {range(n).map((i) => {
        const rr = r + 14 * i;
        const p = add(v, mul(da, rr)), q = add(v, mul(db, rr));
        return <path key={i} d={`M ${p[0]} ${p[1]} A ${rr} ${rr} 0 0 ${cross > 0 ? 1 : 0} ${q[0]} ${q[1]}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" opacity={o} />;
      })}
    </>
  );
};

const Dot: React.FC<{ p: Pt; r?: number; color?: string; o?: number }> = ({ p, r = 12, color = INK, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);
const Ring: React.FC<{ p: Pt; t: number; color: string }> = ({ p, t, color }) =>
  t <= 0 || t >= 1 ? null : <circle cx={p[0]} cy={p[1]} r={26 + 40 * t} fill="none" stroke={color} strokeWidth={8} opacity={1 - t} />;

// ---------- HTML pieces ----------
const T = (s: string, size = 44) => <Tex tex={s} size={size} />;
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; dim?: number }> = ({ y, tex, start, x = 960, size = 52, color = INK, out, dim }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10)) * (dim === undefined ? 1 : 1 - 0.6 * ease(f, dim, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: s.transform, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** One equation built token by token: each token appears at its own frame. */
const Inc: React.FC<{ y: number; toks: [string, number][]; x?: number; size?: number; out?: number; dim?: number; color?: string }> = ({ y, toks, x = 960, size = 52, out, dim, color = INK }) => {
  const f = useCurrentFrame();
  const shown = toks.filter(([, t]) => f >= t);
  if (shown.length === 0) return null;
  const o = ease(f, toks[0][1], 10) * (out === undefined ? 1 : 1 - ease(f, out, 10)) * (dim === undefined ? 1 : 1 - 0.6 * ease(f, dim, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o }}>
      <Tex tex={shown.map(([s]) => s).join(' ')} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 960, y, w = 920, start, out, border, children, size = 44 }) => {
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

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color, out, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Cross: React.FC<{ s?: number; color?: string }> = ({ s = 50, color = RED }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ flex: 'none' }}><path d="M3 3L17 17M17 3L3 17" stroke={color} strokeWidth={3.6} strokeLinecap="round" fill="none" /></svg>
);
const Tick: React.FC<{ s?: number; color?: string }> = ({ s = 50, color = OK }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ flex: 'none' }}><path d="M3 11L8 16L17 4" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
);

const CH = ['126', '168', '210', '264', '336'];
const ChoiceRow: React.FC<{ y: number; start: number; hi?: number; hs?: number; x?: number; size?: number }> = ({ y, start, hi, hs = 0, x = 960, size = 46 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10 }}>
      {CH.map((c, i) => {
        const on = i === hi ? ease(f, hs, 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 5, 10), background: on > 0 ? OK : C.card, color: on > 0 ? '#fff' : INK, borderRadius: 18, padding: '6px 18px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.7, marginRight: 8 }}>{'ABCDE'[i]}</span>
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

const PROMPT = 'Right triangles ABC and ADC, with right angles at B and D, share hypotenuse AC of length 50 and lie on opposite sides of line AC. Given that AB = 30 and AD = 14, what is the area of triangle ABD?';
const VPROMPT = 'Right triangles ABC and ADC, with right angles at B and D, share hypotenuse AC = 65 and lie on opposite sides of line AC. AB = 39, AD = 33. Area of triangle ABD = ?';

// ---------- main-figure labels ----------
const LenLabels: React.FC<{ P?: Pts; o?: Record<string, number>; txt?: Record<string, string> }> = ({ o = {}, txt = {} }) => {
  const sp: Record<string, [Pt, string, string]> = {
    AC: [[339, 482], '50', INK],
    AB: [[610, 652], '30', GRN],
    AD: [[384, 822], '14', INK],
    BC: [[519, 300], '40', INK],
    CD: [[236, 482], '48', INK],
    BD: [[470, 590], '40', GRN],
  };
  return (
    <>
      {Object.keys(sp).map((k) => (
        <Lbl key={k} p={sp[k][0]} text={txt[k] ?? sp[k][1]} color={sp[k][2]} o={o[k] ?? 0} />
      ))}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const gAD = pulse(f, c(0, 0.04), c(0, 0.22));
  const g1 = pulse(f, c(0, 0.3), c(0, 0.48));
  const g2 = pulse(f, c(0, 0.54), c(0, 0.72));
  return (
    <>
      <Chip x={980} y={440} start={c(0, 0.3)} color={GRN} size={72}>ABD</Chip>
      <div style={{ position: 'absolute', left: 1290, top: 400, fontSize: 150, fontWeight: 900, color: INK, ...fadeUp(f, c(0, 0.62)) }}>?</div>
      <Chip x={1420} y={440} start={c(0, 0.5)} color={PUR} size={72}>ADC</Chip>
      <Stage>
        <Tri P={M} k="ADC" fill={PUR} fo={0.2} sw={8 + 12 * g2} />
        <Tri P={M} k="ABD" fill={GRN} fo={0.22} sw={8 + 12 * g1} />
        <Glow a={M.A} b={M.D} o={gAD} />
        <Seg a={M.A} b={M.C} color={INK} w={10} />
        <Letters P={M} keys="DABC" />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const abc = ease(f, c(0, 0.08), 14), adc = ease(f, c(0, 0.3), 14), ra = ease(f, c(0, 0.6), 10);
  const ac = pulse(f, c(1, 0.05), c(1, 0.4));
  const tint = ease(f, c(1, 0.4), 14);
  const gr = ease(f, c(2, 0.4), 14);
  return (
    <>
      <Card y={90} start={3} size={42}>
        Right triangles <Mark on={c(0, 0.2)}>ABC and ADC</Mark>, with <Mark on={c(0, 0.6)}>right angles at B and D</Mark>, share <Mark on={c(1, 0.2)}>hypotenuse AC of length 50</Mark> and lie on opposite sides of line AC.
        Given that <Mark on={c(2, 0.2)}>AB = 30 and AD = 14</Mark>, <Mark on={c(2, 0.6)}>what is the area of triangle ABD?</Mark>
      </Card>
      <ChoiceRow y={500} start={3} />
      <Chip x={960} y={620} start={c(2, 0.55)} color={GRN} size={52}>area of ABD = ?</Chip>
      <Stage>
        <Tri P={M} k="ABC" fill={BLU} fo={0.12 * tint} stroke={BLU} so={abc} sw={7} />
        <Tri P={M} k="ADC" fill={PUR} fo={0.16 * tint} stroke={PUR} so={adc} sw={7} />
        <Tri P={M} k="ABD" fill={GRN} fo={0.3 * gr} stroke={GRN} so={gr} sw={9} />
        <Glow a={M.A} b={M.C} o={ac} />
        <Seg a={M.A} b={M.C} color={INK} w={10} o={Math.max(abc, adc, 0.0)} />
        <RA v={M.B} a={M.A} b={M.C} o={ra} />
        <RA v={M.D} a={M.A} b={M.C} o={ra} />
        <Letters P={M} keys="DABC" />
        <LenLabels o={{ AC: ease(f, c(1, 0.3), 8), AB: ease(f, c(2, 0.15), 8), AD: ease(f, c(2, 0.3), 8) }} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const X: Pt = [(32 * 14) / 39 * 12 + 300, 770 - (24 * 14 / 39) * 12];
  const l0a = pulse(f, c(0, 0.05), c(0, 0.45)), l0b = pulse(f, c(0, 0.5), c(0, 0.95));
  const cut = ease(f, c(1, 0.1), 14);
  return (
    <>
      <Card y={170} start={c(1, 0.3)} size={48} border={GRN}>Triangle ABD uses a piece of <b style={{ color: BLU }}>ABC</b> and a piece of <b style={{ color: PUR }}>ADC</b>.</Card>
      <Chip x={960} y={420} start={c(1, 0.55)} color={GRN} size={64}>BD = ?</Chip>
      <Stage>
        <Tri P={M} k="ABC" fill={BLU} fo={0.12 + 0.2 * l0a} stroke={BLU} so={1} sw={7 + 8 * l0a} />
        <Tri P={M} k="ADC" fill={PUR} fo={0.14 + 0.2 * l0b} stroke={PUR} so={1} sw={7 + 8 * l0b} />
        <path d={poly([M.A, M.B, X])} fill={BLU} fillOpacity={0.4 * cut} />
        <path d={poly([M.A, X, M.D])} fill={PUR} fillOpacity={0.4 * cut} />
        <Tri P={M} k="ABD" fill={GRN} fo={0} stroke={GRN} so={cut} sw={9} />
        <Seg a={M.A} b={M.C} color={INK} w={10} />
        <Seg a={M.B} b={M.D} color={GRN} w={9} o={cut} dash="16 10" />
        <RA v={M.B} a={M.A} b={M.C} o={ease(f, c(0, 0.1), 8)} />
        <RA v={M.D} a={M.A} b={M.C} o={ease(f, c(0, 0.1), 8)} />
        <Letters P={M} keys="DABC" />
        <LenLabels o={{ AC: 1, AB: ease(f, c(0, 0.05), 8), AD: ease(f, c(0, 0.5), 8) }} />
        <Lbl p={[504, 664]} text="?" color={GRN} size={64} o={ease(f, c(1, 0.55), 8)} />
      </Stage>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 110, width: 920, textAlign: 'center', fontSize: 46, fontWeight: 800, ...fadeUp(f, 6) }}>
        What is the area of triangle ABD?
      </div>
      <ChoiceRow y={230} start={10} />
      <Countdown scene={scene} seconds={5} x={1420} y={600} tick={TICK} />
      <Stage>
        <Tri P={M} k="ABD" fill={GRN} fo={0.28} sw={9} />
        <Tri P={M} k="ADC" fill={PUR} fo={0.1} sw={6} />
        <Tri P={M} k="ABC" fill={BLU} fo={0} stroke={BLU} sw={6} />
        <Seg a={M.A} b={M.C} color={INK} w={10} />
        <RA v={M.B} a={M.A} b={M.C} />
        <RA v={M.D} a={M.A} b={M.C} />
        <Letters P={M} keys="DABC" />
        <LenLabels o={{ AC: 1, AB: 1, AD: 1 }} />
      </Stage>
    </>
  );
};

const Legs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const l1 = win(f, c(1, 0), c(2, 0)), l2 = win(f, c(2, 0));
  const bcv = ease(f, c(1, 0.75), 8), cdv = ease(f, c(2, 0.75), 8);
  return (
    <>
      <Chip x={960} y={120} start={c(0, 0.1)} color={PUR} size={50}>Pythagorean theorem</Chip>
      <Eq y={250} start={c(1, 0.2)} tex={'50^2-30^2=2500-900=1600'} out={undefined} dim={c(2, 0)} />
      <Eq y={330} start={c(1, 0.6)} tex={'BC=40'} color={INK} dim={c(2, 0)} />
      <Eq y={470} start={c(2, 0.2)} tex={'50^2-14^2=2500-196=2304'} />
      <Eq y={550} start={c(2, 0.6)} tex={'CD=48'} />
      <Stage>
        <Tri P={M} k="ABC" fill={BLU} fo={0.2 * l1} stroke={BLU} so={0.4 + 0.6 * l1} sw={7 + 4 * l1} />
        <Tri P={M} k="ADC" fill={PUR} fo={0.2 * l2} stroke={PUR} so={0.4 + 0.6 * l2} sw={7 + 4 * l2} />
        <Seg a={M.A} b={M.B} color={INK} w={8} />
        <Seg a={M.A} b={M.D} color={INK} w={8} />
        <Seg a={M.A} b={M.C} color={INK} w={10} />
        <RA v={M.B} a={M.A} b={M.C} />
        <RA v={M.D} a={M.A} b={M.C} />
        <Letters P={M} keys="DABC" />
        <LenLabels o={{ AC: 1, AB: 1, AD: 1, BC: bcv, CD: cdv }} />
        <Lbl p={[519, 300]} text="?" color={BLU} o={ease(f, c(0, 0.3), 8) * (1 - bcv)} />
        <Lbl p={[236, 482]} text="?" color={PUR} o={ease(f, c(0, 0.45), 8) * (1 - cdv)} />
      </Stage>
    </>
  );
};

const Height: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const ext = ease(f, c(1, 0.05), 16), drop = ease(f, c(1, 0.3), 14);
  const fm = ease(f, c(1, 0.6), 8);
  return (
    <>
      <Eq y={170} start={c(0, 0.45)} size={60} tex={'\\text{area}=\\tfrac12\\cdot 14\\cdot\\text{height}'} />
      <Card y={330} start={c(1, 0.7)} size={48} border={GRN}>The height can land outside: that's fine!</Card>
      <Stage>
        <Tri P={M} k="ABD" fill={GRN} fo={0.25} sw={9} />
        <Seg a={M.D} b={M.A} color={GRN} w={16} />
        <Seg a={M.A} b={M.F} color={INK} w={6} dash="14 10" p={ext} />
        <Seg a={M.B} b={M.F} color={INK} w={7} dash="14 10" p={drop} />
        <RA v={M.F} a={M.A} b={M.B} o={fm} />
        <Letters P={M} keys="DAB" />
        <Letters P={M} keys="F" o={fm} />
        <Lbl p={[384, 822]} text="14" color={GRN} size={52} o={ease(f, c(0, 0.3), 8)} />
      </Stage>
    </>
  );
};

/** The box figure, used from sol1-box on. Each part has its own opacity or progress. */
const BoxFig: React.FC<{ P?: Pts; o: Record<string, number> }> = ({ P = M, o }) => {
  const g = (k: string, d = 0) => o[k] ?? d;
  return (
    <>
      <Tri P={P} k="AFB" fill={AMB} fo={0.38 * g('afb')} stroke={AMB} so={g('afb')} sw={7} />
      <Tri P={P} k="BGC" fill={BLU} fo={0.3 * g('bgc')} stroke={BLU} so={g('bgc')} sw={7} />
      <Tri P={P} k="ABD" fill={GRN} fo={0.24 * g('abd', 1)} stroke={GRN} so={g('abd', 1)} sw={8} />
      <Seg a={P.D} b={P.F} color={INK} w={6} p={g('df', 1)} />
      <Seg a={P.F} b={P.B} color={INK} w={6} dash="14 10" p={g('fb', 1)} />
      <Seg a={P.F} b={P.G} color={INK} w={6} p={g('fg')} dash={g('fg') > 0 ? undefined : undefined} />
      <Seg a={P.C} b={P.G} color={INK} w={6} p={g('cg')} />
      <Seg a={P.D} b={P.C} color={INK} w={6} p={g('dc', 1)} />
      <Seg a={P.B} b={P.C} color={INK} w={6} p={g('bc')} />
      <Seg a={P.A} b={P.C} color={INK} w={10} p={g('ac')} />
    </>
  );
};

const Box: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const fb = pulse(f, c(0, 0.25), c(0, 0.5));
  const ra = pulse(f, c(0, 0.6), c(0, 0.9));
  const up = ease(f, c(1, 0.05), 18), across = ease(f, c(1, 0.45), 18);
  const gm = ease(f, c(1, 0.85), 8);
  const tw = ease(f, c(2, 0.2), 14);
  return (
    <>
      <Card y={170} start={c(0, 0.5)} out={c(1, 0)} size={46} border={GRN}>angle D = 90°: build a box</Card>
      <Card y={170} start={c(2, 0.5)} size={46} border={AMB}>two new right triangles</Card>
      <Stage>
        <BoxFig o={{ fg: up, cg: across, afb: tw, bgc: tw }} />
        <Glow a={M.F} b={M.B} o={fb} />
        <Lbl p={[744, 626]} text="?" color={GRN} size={64} o={ease(f, c(0, 0.2), 8) * (1 - ease(f, c(1, 0), 8))} />
        <RA v={M.D} a={M.A} b={M.C} s={30 + 12 * ra} color={ra > 0.02 ? GL : INK} w={6 + 6 * ra} />
        <RA v={M.G} a={M.F} b={M.C} o={gm} />
        <Letters P={M} keys="DABCF" />
        <Letters P={M} keys="G" o={ease(f, c(1, 0.8), 8)} />
      </Stage>
    </>
  );
};

const Twins: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const l1 = ease(f, c(1, 0.05), 10);
  const arcsO = ease(f, c(0, 0.55), 10);
  const lift = lin(f, c(2, 0.45), c(2, 0.97));
  const t = ease(f, c(2, 0.45), c(2, 0.97) - c(2, 0.45));
  const A = M.A, B = M.B;
  const eqA = ease(f, c(2, 0.12), 8);
  const blocks = ease(f, c(3, 0.45), 12);
  const lab = (a: number, b: number) => pulse(f, c(4, a), c(4, b));
  const sh = (a: number) => ease(f, c(4, a), 8);
  const ab3 = [1, 2].map((k) => lerp(M.A, M.B, k / 3));
  const bc4 = [1, 2, 3].map((k) => lerp(M.B, M.C, k / 4));
  return (
    <>
      <Eq y={150} start={c(1, 0.05)} tex={'\\angle ABF+\\angle CBG=90^\\circ'} size={50} dim={c(2, 0)} out={c(3, 0)} />
      <Eq y={230} start={c(1, 0.55)} tex={'\\angle ABF+\\angle BAF=90^\\circ'} size={50} dim={c(2, 0)} out={c(3, 0)} />
      <Eq y={330} start={c(2, 0.2)} tex={'\\angle BAF=\\angle CBG'} size={60} color={INK} out={c(3, 0)} />
      <Chip x={960} y={440} start={c(2, 0.75)} color={AMB} size={48} out={c(3, 0)}>same shape!</Chip>
      <Eq y={150} start={c(3, 0.15)} tex={'30:40=3:4'} size={64} />
      <Eq y={260} start={c(3, 0.6)} tex={'AB:BC=3:4'} size={52} />
      <Stage>
        <BoxFig o={{ fg: 1, cg: 1, afb: 0.7, bgc: 0.7, abd: 0.5, bc: 1, ac: 1 }} />
        <Arc v={B} a={M.A} b={M.F} r={50} color={AMB} o={arcsO} />
        <Arc v={B} a={M.C} b={M.G} r={50} color={BLU} o={arcsO} />
        <RA v={B} a={M.A} b={M.C} s={36} o={arcsO} />
        <Arc v={A} a={M.B} b={M.F} r={52} color={AMB} o={eqA} n={2} />
        <Arc v={B} a={M.C} b={M.G} r={50} color={AMB} o={eqA} n={2} />
        <Letters P={M} keys="DABCFG" />
        {ab3.map((p, i) => <Dot key={i} p={p} r={9} color={AMB} o={blocks} />)}
        {bc4.slice(0, 3).map((p, i) => <Dot key={i} p={p} r={9} color={BLU} o={blocks} />)}
        <Lbl p={[610, 652]} text="30" color={GRN} o={ease(f, c(3, 0.05), 8)} />
        <Lbl p={[519, 300]} text="40" o={ease(f, c(3, 0.05), 8)} />
        <Lbl p={[576, 822]} text="3x" color={AMB} o={sh(0.08)} />
        <Lbl p={[748, 338]} text="4x" color={AMB} o={sh(0.08)} />
        <Lbl p={[748, 626]} text="3y" color={TEAL} o={sh(0.55)} />
        <Lbl p={[492, 150]} text="4y" color={TEAL} o={sh(0.55)} />
        <Glow a={M.A} b={M.F} o={lab(0.05, 0.35) * 0.9} />
        <Glow a={M.B} b={M.G} o={lab(0.05, 0.35) * 0.9} />
        <Glow a={M.F} b={M.B} o={lab(0.5, 0.8) * 0.9} />
        <Glow a={M.G} b={M.C} o={lab(0.5, 0.8) * 0.9} />
        {lift > 0 && lift < 1.001 && f < c(3, 0) && (
          <g transform={`translate(${A[0] + (B[0] - A[0]) * t} ${A[1] + (B[1] - A[1]) * t}) rotate(${-90 * t}) scale(${1 + t / 3}) translate(${-A[0]} ${-A[1]})`} opacity={0.85}>
            <path d={poly([M.A, M.F, M.B])} fill={AMB} fillOpacity={0.45} stroke={AMB} strokeWidth={7 / (1 + t / 3)} />
          </g>
        )}
      </Stage>
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const Y = (i: number) => 100 + 74 * i;
  const g0 = win(f, c(0, 0.1), c(1, 0)), g1 = win(f, c(1, 0.1), c(2, 0));
  const ps = (i: number) => [c(0, 0.35), c(1, 0.35), c(2, 0.3), c(2, 0.7), c(3, 0.3), c(3, 0.65), c(4, 0.3), c(4, 0.7), c(5, 0.3), c(5, 0.7)][i];
  return (
    <>
      <Eq y={Y(0)} start={ps(0)} tex={`14+${col(AMB, '3x')}=${col(TEAL, '4y')}`} dim={c(2, 0)} />
      <Eq y={Y(1)} start={ps(1)} tex={`${col(TEAL, '3y')}+${col(AMB, '4x')}=48`} dim={c(2, 0)} />
      <Eq y={Y(2)} start={ps(2)} tex={`\\times 3:\\;42+9x=12y`} dim={c(3, 0)} />
      <Eq y={Y(3)} start={ps(3)} tex={`\\times 4:\\;12y+16x=192`} dim={c(3, 0)} />
      <Eq y={Y(4)} start={ps(4)} tex={'42+9x+16x=192'} dim={c(4, 0)} />
      <Eq y={Y(5)} start={ps(5)} tex={'42+25x=192'} dim={c(4, 0)} />
      <Eq y={Y(6)} start={ps(6)} tex={'25x=192-42=150'} dim={c(5, 0)} />
      <Eq y={Y(7)} start={ps(7)} tex={`${col(AMB, 'x=6')}`} dim={c(5, 0)} />
      <Eq y={Y(8)} start={ps(8)} tex={'4y=14+3\\cdot 6=14+18=32'} />
      <Eq y={Y(9)} start={ps(9)} tex={`${col(TEAL, 'y=8')}`} />
      <Stage>
        <BoxFig o={{ fg: 1, cg: 1, afb: 0.5, bgc: 0.5, bc: 1, ac: 1 }} />
        <Glow a={M.D} b={M.F} o={g0} />
        <Glow a={M.C} b={M.G} o={g0} />
        <Glow a={M.F} b={M.G} o={g1} />
        <Glow a={M.D} b={M.C} o={g1} />
        <Letters P={M} keys="DABCFG" />
        <Lbl p={[384, 822]} text="14" />
        <Lbl p={[576, 822]} text="3x" color={AMB} />
        <Lbl p={[748, 338]} text="4x" color={AMB} />
        <Lbl p={[748, 626]} text="3y" color={TEAL} />
        <Lbl p={[492, 150]} text="4y" color={TEAL} />
        <Lbl p={[236, 482]} text="48" />
      </Stage>
    </>
  );
};

const AreaS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const fill = ease(f, c(1, 0.1), 14);
  const hl = pulse(f, c(0, 0.3), c(0, 0.8));
  return (
    <>
      <Eq y={170} start={c(0, 0.25)} size={60} tex={`FB=3\\cdot ${col(TEAL, '8')}=24`} />
      <Eq y={290} start={c(1, 0.3)} size={60} tex={'\\tfrac12\\cdot 14\\cdot 24=168'} color={OK} />
      <ChoiceRow y={450} start={c(0, 0.5)} hi={1} hs={c(1, 0.7)} />
      <Chime start={Math.max(0, at(scene, 1, 0.86))} />
      <Stage>
        <BoxFig o={{ fg: 0, cg: 0, abd: 1, dc: 0, df: 1 }} />
        <Tri P={M} k="ABD" fill={GRN} fo={0.45 * fill} stroke={GRN} so={1} sw={9} />
        <Glow a={M.F} b={M.B} o={hl} />
        <Seg a={M.F} b={M.B} color={GRN} w={10} dash="14 10" o={ease(f, c(0, 0.25), 8)} />
        <Seg a={M.A} b={M.F} color={INK} w={6} dash="14 10" />
        <RA v={M.F} a={M.A} b={M.B} />
        <Letters P={M} keys="DABF" />
        <Lbl p={[744, 626]} text="24" color={GRN} size={56} o={ease(f, c(0, 0.3), 8)} />
        <Lbl p={[384, 822]} text="14" />
      </Stage>
    </>
  );
};

// ---------- Solution 2 ----------
const O: Pt = [384, 482];
const circ = 2 * Math.PI * 300;
const CircleFig: React.FC<{ p: number; o?: number }> = ({ p, o = 1 }) => (
  <circle cx={O[0]} cy={O[1]} r={300} fill="none" stroke={PUR} strokeWidth={7} opacity={o} strokeDasharray={circ} strokeDashoffset={circ * (1 - p)} transform={`rotate(-90 ${O[0]} ${O[1]})`} />
);
const SOL2LEN = { AC: 1, AB: 1, AD: 1, BC: 1, CD: 1 };

const Circle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const cp = ease(f, c(0, 0.15), 30);
  const dot = ease(f, c(0, 0.6), 8);
  const m1 = ease(f, c(1, 0.05), 10);
  const ph = lin(f, c(1, 0.2), c(1, 0.8));
  const th = ((40 - 125 * ph) * Math.PI) / 180;
  const Pp: Pt = [O[0] + 300 * Math.cos(th), O[1] + 300 * Math.sin(th)];
  const pO = win(f, c(1, 0.2), c(1, 0.85));
  const lit = (i: number) => pulse(f, c(2, 0.45 + 0.13 * i), c(2, 0.58 + 0.13 * i));
  const dg = win(f, c(3, 0.02), c(3, 0.4));
  const g1 = win(f, c(3, 0.45), c(3, 0.72)), g2 = win(f, c(3, 0.74));
  const toks = (a: number, b: number, d: number): [string, number][] => [
    [col(INK, 'AC\\cdot BD'), c(3, 0.08)],
    ['=', c(3, a)],
    [col(AMB, 'AB\\cdot CD'), c(3, a)],
    ['+', c(3, b)],
    [col(BLU, 'BC\\cdot AD'), c(3, d)],
  ];
  return (
    <>
      <Chip x={960} y={120} start={c(2, 0.15)} color={PUR} size={50}>Ptolemy's theorem</Chip>
      <Inc x={940} y={280} size={48} toks={toks(0.5, 0.75, 0.78)} />
      <Stage>
        <CircleFig p={cp} />
        <Tri P={M} k="ABD" fill={GRN} fo={0.14} sw={7} />
        <Seg a={M.A} b={M.B} color={INK} w={7} />
        <Seg a={M.B} b={M.C} color={INK} w={7} />
        <Seg a={M.C} b={M.D} color={INK} w={7} />
        <Seg a={M.D} b={M.A} color={INK} w={7} />
        <Seg a={M.A} b={M.C} color={INK} w={10} />
        <Seg a={M.B} b={M.D} color={GRN} w={8} dash="14 10" o={ease(f, c(3, 0), 8)} />
        <Glow a={M.A} b={M.C} o={dg} />
        <Glow a={M.B} b={M.D} o={dg} />
        <Glow a={M.A} b={M.B} o={g1} />
        <Glow a={M.C} b={M.D} o={g1} />
        <Glow a={M.B} b={M.C} o={g2} />
        <Glow a={M.A} b={M.D} o={g2} />
        <Dot p={O} r={13} color={PUR} o={dot} />
        <RA v={M.B} a={M.A} b={M.C} o={m1} />
        <RA v={M.D} a={M.A} b={M.C} o={m1} />
        <Ring p={M.B} t={lin(f, c(1, 0.05), c(1, 0.25))} color={PUR} />
        <Ring p={M.D} t={lin(f, c(1, 0.1), c(1, 0.3))} color={PUR} />
        {pO > 0 && (
          <g opacity={0.6 * pO}>
            <Seg a={Pp} b={M.A} color={PUR} w={5} />
            <Seg a={Pp} b={M.C} color={PUR} w={5} />
            <RA v={Pp} a={M.A} b={M.C} s={24} color={PUR} />
            <Dot p={Pp} r={11} color={PUR} />
          </g>
        )}
        <Letters P={M} keys="DABC" />
        {['A', 'B', 'C', 'D'].map((k, i) => (
          <g key={k}>
            <Ring p={M[k as 'A']} t={lin(f, c(2, 0.45 + 0.13 * i), c(2, 0.65 + 0.13 * i))} color={GL} />
            <Dot p={M[k as 'A']} r={14} color={GL} o={lit(i)} />
          </g>
        ))}
        <LenLabels o={SOL2LEN} txt={{ AC: '' }} />
        <Lbl p={[360, 560]} text="50" size={44} o={1} />
      </Stage>
    </>
  );
};

const Bd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const t = (a: number): number => c(0, a);
  const lit = (a: number, b: number) => pulse(f, c(0, a), c(0, b));
  const lp = ease(f, c(1, 0.8), 10);
  return (
    <>
      <Inc y={130} toks={[['50', t(0.08)], ['\\cdot', t(0.2)], ['BD', t(0.22)], ['=', t(0.35)], ['30', t(0.4)], ['\\cdot', t(0.5)], ['48', t(0.52)], ['+', t(0.65)], ['40', t(0.7)], ['\\cdot', t(0.8)], ['14', t(0.82)]]} dim={c(1, 0)} />
      <Eq y={260} start={c(1, 0.12)} tex={'=1440+560=2000'} />
      <Eq y={360} start={c(1, 0.5)} tex={'BD=2000\\div 50=40'} color={GRN} />
      <Stage>
        <CircleFig p={1} o={0.5} />
        <Tri P={M} k="ABD" fill={GRN} fo={0.14} sw={7} />
        <Seg a={M.A} b={M.B} color={INK} w={7} />
        <Seg a={M.B} b={M.C} color={INK} w={7} />
        <Seg a={M.C} b={M.D} color={INK} w={7} />
        <Seg a={M.D} b={M.A} color={INK} w={7} />
        <Seg a={M.A} b={M.C} color={INK} w={10} />
        <Seg a={M.B} b={M.D} color={GRN} w={9} />
        <Glow a={M.A} b={M.C} o={lit(0.08, 0.3)} />
        <Glow a={M.A} b={M.B} o={lit(0.4, 0.55)} />
        <Glow a={M.C} b={M.D} o={lit(0.52, 0.66)} />
        <Glow a={M.B} b={M.C} o={lit(0.7, 0.8)} />
        <Glow a={M.A} b={M.D} o={lit(0.82, 0.96)} />
        <Letters P={M} keys="DABC" />
        <LenLabels o={{ ...SOL2LEN, BD: lp }} txt={{ AC: '' }} />
        <Lbl p={[360, 560]} text="50" size={44} />
      </Stage>
    </>
  );
};

const Heron: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const out4 = c(4, 0);
  const ck = ease(f, c(3, 0.6), 10);
  return (
    <>
      <Chip x={960} y={100} start={c(0, 0.12)} color={GRN} size={40} out={out4}>Heron's formula</Chip>
      <Eq y={205} start={c(0, 0.45)} size={52} tex={'\\text{area}=\\sqrt{s(s-a)(s-b)(s-c)}'} out={out4} />
      <Eq y={280} start={c(0, 0.75)} size={40} tex={'s=\\text{half the perimeter}'} color={C.muted} out={out4} />
      <Eq y={342} start={c(1, 0.1)} size={50} tex={'s=(14+30+40)\\div 2=42'} out={out4} />
      <Eq y={405} start={c(1, 0.5)} size={46} tex={'42-14=28'} out={out4} />
      <Eq y={465} start={c(1, 0.65)} size={46} tex={'42-30=12'} out={out4} />
      <Eq y={525} start={c(1, 0.8)} size={46} tex={'42-40=2'} out={out4} />
      <Eq y={600} start={c(2, 0.15)} size={46} tex={'42\\cdot 28\\cdot 12\\cdot 2=(6\\cdot 7)(4\\cdot 7)(6\\cdot 4)'} out={out4} />
      <Eq y={675} start={c(2, 0.45)} size={46} tex={'=6^2\\cdot 7^2\\cdot 4^2'} out={out4} />
      <Eq y={745} start={c(3, 0.15)} size={56} tex={'\\sqrt{\\;}=6\\cdot 7\\cdot 4=168'} color={OK} />
      <div style={{ position: 'absolute', left: 1530, top: 735, opacity: ck }}><Tick s={70} /></div>
      <Card y={250} start={c(4, 0.2)} size={52} border={PUR} w={920}>Two right angles facing one long side? Think <b style={{ color: PUR }}>circle</b>.</Card>
      <Chime start={Math.max(0, at(scene, 3, 0.86))} />
      <Stage>
        <CircleFig p={1} o={0.35 * (1 - ease(f, 14, 14))} />
        <Tri P={M} k="ABD" fill={GRN} fo={0.25} sw={9} />
        <Letters P={M} keys="DAB" />
        <Lbl p={[384, 822]} text="14" />
        <Lbl p={[610, 652]} text="30" color={GRN} />
        <Lbl p={[470, 590]} text="40" color={GRN} />
      </Stage>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const hd = (txt: string, a: number, b: number | undefined, tc = RED) => (
    <Card y={110} w={920} start={a} out={b} border={tc} size={50}>{txt}</Card>
  );
  const wC = win(f, c(0, 0.0), c(1, 0)), wE = win(f, c(1, 0), c(3, 0)), wD = win(f, c(3, 0), c(5, 0)), wA = win(f, c(5, 0));
  const w2 = win(f, c(2, 0), c(3, 0));
  const raO = ease(f, c(0, 0.3), 10);
  const strike = ease(f, c(0, 0.45), 10);
  const A = M.A;
  const ra: Pt[] = [add(A, mul(unit(sub(M.D, A)), 34)), add(add(A, mul(unit(sub(M.D, A)), 34)), mul(unit(sub(M.B, A)), 34)), add(A, mul(unit(sub(M.B, A)), 34))];
  const rc = mul(add(add(ra[0], ra[1]), ra[2]), 1 / 3);
  const aF = ease(f, c(5, 0.2), 14);
  return (
    <>
      {hd('Choice C: 210', c(0, 0.05), c(1, 0))}
      <Eq y={230} start={c(0, 0.25)} size={56} tex={'\\tfrac12\\cdot 14\\cdot 30=210'} color={RED} out={c(1, 0)} />
      <Chip x={960} y={330} start={c(0, 0.5)} color={RED} out={c(1, 0)} size={44}>needs a right angle at A <Cross s={40} color="#fff" /></Chip>
      <Eq y={450} start={c(0, 0.7)} size={46} tex={'14^2+30^2=1096,\\;\\text{but } BD^2=1600'} out={c(1, 0)} />

      {hd('Choice E: 336', c(1, 0.05), c(3, 0))}
      <Eq y={230} start={c(1, 0.4)} size={56} tex={'\\tfrac12\\cdot 14\\cdot 48=336'} color={RED} out={c(3, 0)} />
      <Chip x={960} y={330} start={c(1, 0.6)} color={PUR} out={c(3, 0)} size={44}>that is triangle ADC</Chip>
      <Eq y={450} start={c(2, 0.15)} size={64} tex={`336=2\\cdot 168`} out={c(3, 0)} />
      <Chip x={960} y={580} start={c(2, 0.3)} color={GRN} out={c(3, 0)} size={56}>ABD</Chip>
      <Chip x={1190} y={580} start={c(2, 0.45)} color={PUR} out={c(3, 0)} size={56}>ADC</Chip>
      <Chip x={1450} y={580} start={c(2, 0.6)} color={PUR} out={c(3, 0)} size={64}>2× as big</Chip>

      {hd('Choice D: 264', c(3, 0.05), c(5, 0))}
      <Eq y={230} start={c(3, 0.3)} size={50} tex={'\\tfrac12\\cdot 30\\cdot 40=600'} out={c(5, 0)} />
      <Eq y={310} start={c(3, 0.55)} size={50} tex={'\\tfrac12\\cdot 14\\cdot 48=336'} out={c(5, 0)} />
      <Eq y={390} start={c(3, 0.8)} size={50} tex={'600-336=264'} color={RED} out={c(5, 0)} />
      <Chip x={960} y={500} start={c(4, 0.25)} color={RED} out={c(5, 0)} size={44}>side by side, not one inside the other</Chip>

      {hd('Choice A: 126', c(5, 0.05), undefined)}
      <Eq y={230} start={c(5, 0.2)} size={52} tex={'AF=3\\cdot 6=18'} />
      <Eq y={310} start={c(5, 0.45)} size={56} tex={'\\tfrac12\\cdot 14\\cdot 18=126'} color={RED} />
      <Chip x={960} y={420} start={c(5, 0.65)} color={GRN} size={44}>the real height is FB = 24</Chip>
      <Stage>
        <Tri P={M} k="ABD" fill={GRN} fo={0.26} sw={9} />
        <Tri P={M} k="ADC" fill={PUR} fo={0.2 * wE * (1 - w2 * 0)} stroke={PUR} so={wE + wD * 0.4 + 0.15} sw={7} />
        <Tri P={M} k="ABC" fill={BLU} fo={0.2 * wD} stroke={BLU} so={wD * 0.9} sw={7} />
        <Seg a={M.A} b={M.C} color={INK} w={10} />
        <Seg a={M.A} b={M.F} color={INK} w={5} dash="14 10" o={wE + wA} />
        <Seg a={M.F} b={M.B} color={wA > 0.5 ? GRN : INK} w={wA > 0.5 ? 10 : 6} dash="14 10" o={wE + wA} />
        <Seg a={M.D} b={M.C} color={PUR} w={9} dash="14 10" o={wE} />
        <Seg a={M.D} b={M.A} color={INK} w={14} o={wE} />
        <Glow a={M.F} b={M.B} o={wA * pulse(f, c(5, 0.65), c(5, 0.99))} />
        <Glow a={M.A} b={M.F} o={wA * pulse(f, c(5, 0.15), c(5, 0.45))} />
        <path d={`M ${ra[0][0]} ${ra[0][1]} L ${ra[1][0]} ${ra[1][1]} L ${ra[2][0]} ${ra[2][1]}`} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="8 7" opacity={raO * wC} />
        <Seg a={[rc[0] - 24, rc[1] - 24]} b={[rc[0] + 24, rc[1] + 24]} color={RED} w={10} o={wC} p={strike} />
        <Seg a={[rc[0] + 24, rc[1] - 24]} b={[rc[0] - 24, rc[1] + 24]} color={RED} w={10} o={wC} p={strike} />
        <RA v={M.B} a={M.A} b={M.C} />
        <RA v={M.D} a={M.A} b={M.C} />
        <Letters P={M} keys="DABC" />
        <Letters P={M} keys="F" o={wE + wA} />
        <Lbl p={[730, 626]} text="24" color={GRN} size={50} o={wE + wA * aF} />
        <Lbl p={[250, 482]} text="48" color={PUR} size={50} o={wE} />
        <Lbl p={[576, 822]} text="18" color={RED} size={50} o={wA * aF} />
        <Lbl p={[384, 822]} text="14" o={1} />
        <Lbl p={[610, 652]} text="30" color={GRN} o={wC} />
        <Lbl p={[470, 590]} text="40" color={GRN} o={wC} />
        <Lbl p={[519, 300]} text="40" o={wD} />
        <Lbl p={[250, 400]} text="48" o={wD} />
      </Stage>
    </>
  );
};

// ---------- variant ----------
const VLen: React.FC<{ o: Record<string, number>; txt?: Record<string, string> }> = ({ o, txt = {} }) => {
  const sp: Record<string, [Pt, string, string]> = {
    AC: [[390, 482], '65', INK],
    AB: [[690, 600], '39', GRN],
    AD: [[415, 822], '33', INK],
    BC: [[510, 270], '52', INK],
    CD: [[190, 490], '56', INK],
  };
  return (
    <>
      {Object.keys(sp).map((k) => (
        <Lbl key={k} p={sp[k][0]} text={txt[k] ?? sp[k][1]} color={sp[k][2]} o={o[k] ?? 0} />
      ))}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const gr = ease(f, c(1, 0.2), 14);
  return (
    <>
      <Card y={120} start={4} size={42} border={PUR}>
        Right triangles ABC and ADC, with right angles at B and D, share hypotenuse AC = <Mark on={c(0, 0.4)}>65</Mark> and lie on opposite sides of line AC. <Mark on={c(0, 0.6)}>AB = 39, AD = 33</Mark>. <Mark on={c(1, 0.2)}>Area of triangle ABD = ?</Mark>
      </Card>
      <Stage>
        <Tri P={V} k="ADC" fill={PUR} fo={0.14} sw={7} />
        <Tri P={V} k="ABC" fill={BLU} fo={0.08} stroke={BLU} sw={7} />
        <Tri P={V} k="ABD" fill={GRN} fo={0.3 * gr} stroke={GRN} so={gr} sw={9} />
        <Seg a={V.A} b={V.C} color={INK} w={10} />
        <RA v={V.B} a={V.A} b={V.C} />
        <RA v={V.D} a={V.A} b={V.C} />
        <Letters P={V} keys="DABC" />
        <VLen o={{ AC: ease(f, c(0, 0.35), 8), AB: ease(f, c(0, 0.55), 8), AD: ease(f, c(0, 0.78), 8) }} />
        <Lbl p={[520, 725]} text="?" color={GRN} size={70} o={gr} />
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card y={110} start={4} size={42} border={PUR}>{VPROMPT}</Card>
      <Countdown scene={scene} seconds={5} x={1420} y={640} tick={TICK} />
      <Stage>
        <Tri P={V} k="ADC" fill={PUR} fo={0.14} sw={7} />
        <Tri P={V} k="ABC" fill={BLU} fo={0.08} stroke={BLU} sw={7} />
        <Tri P={V} k="ABD" fill={GRN} fo={0.3} sw={9} />
        <Seg a={V.A} b={V.C} color={INK} w={10} />
        <RA v={V.B} a={V.A} b={V.C} />
        <RA v={V.D} a={V.A} b={V.C} />
        <Letters P={V} keys="DABC" />
        <VLen o={{ AC: 1, AB: 1, AD: 1 }} />
        <Lbl p={[520, 725]} text="?" color={GRN} size={70} o={ease(f, 8, 10)} />
      </Stage>
    </>
  );
};

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const Y = (i: number) => 100 + 66 * i;
  const box = ease(f, c(1, 0.1), 18);
  const sh = ease(f, c(1, 0.65), 8);
  const fb = ease(f, c(4, 0.35), 8);
  const fill = ease(f, c(5, 0.3), 14);
  return (
    <>
      <Eq y={Y(0)} start={c(0, 0.15)} size={46} tex={'65^2-39^2=2704=52^2'} dim={c(1, 0)} />
      <Eq y={Y(1)} start={c(0, 0.55)} size={46} tex={'65^2-33^2=3136=56^2'} dim={c(1, 0)} />
      <Eq y={Y(2)} start={c(1, 0.5)} size={46} tex={'39:52=3\\cdot 13:4\\cdot 13=3:4'} dim={c(2, 0)} />
      <Eq y={Y(3)} start={c(2, 0.2)} size={46} tex={`33+${col(AMB, '3x')}=${col(TEAL, '4y')}`} dim={c(3, 0)} />
      <Eq y={Y(4)} start={c(2, 0.6)} size={46} tex={`${col(TEAL, '3y')}+${col(AMB, '4x')}=56`} dim={c(3, 0)} />
      <Eq y={Y(5)} start={c(3, 0.1)} size={46} tex={'99+9x+16x=224,\\;99+25x=224'} dim={c(4, 0)} />
      <Eq y={Y(6)} start={c(3, 0.4)} size={46} tex={`25x=125,\\;${col(AMB, 'x=5')}`} dim={c(4, 0)} />
      <Eq y={Y(7)} start={c(3, 0.7)} size={46} tex={`4y=33+15=48,\\;${col(TEAL, 'y=12')}`} dim={c(4, 0)} />
      <Eq y={Y(8)} start={c(4, 0.3)} size={50} tex={'FB=3\\cdot 12=36'} dim={c(5, 0)} />
      <Eq y={Y(9)} start={c(5, 0.2)} size={52} tex={'\\tfrac12\\cdot 33\\cdot 36=594'} color={OK} />
      <Chip x={1560} y={Y(9) + 4} start={c(5, 0.5)} color={OK} size={48}>594</Chip>
      <Chime start={Math.max(0, at(scene, 5, 0.86))} />
      <Stage>
        <BoxFig P={V} o={{ fg: box, cg: box, afb: 0.4 * box, bgc: 0.3 * box, abd: 1, bc: 1, ac: 1 }} />
        <Tri P={V} k="ABD" fill={GRN} fo={0.3 * fill} stroke={GRN} so={0} />
        <RA v={V.B} a={V.A} b={V.C} />
        <RA v={V.D} a={V.A} b={V.C} />
        <Letters P={V} keys="DABC" />
        <Letters P={V} keys="FG" o={box} />
        <VLen o={{ AC: 1, AB: 1, AD: 1, BC: ease(f, c(0, 0.4), 8), CD: ease(f, c(0, 0.85), 8) }} />
        <Lbl p={[V.F[0] + 60, 590]} text="3y" color={TEAL} o={sh * (1 - fb)} />
        <Lbl p={[V.F[0] + 60, 310]} text="4x" color={AMB} o={sh} />
        <Lbl p={[655, 822]} text="3x" color={AMB} o={sh} />
        <Lbl p={[490, 170]} text="4y" color={TEAL} o={sh} />
        <Lbl p={[V.F[0] + 60, 590]} text="36" color={GRN} o={fb} />
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const bx = ease(f, c(0, 0.25), 14) * (1 - ease(f, c(1, 0.02), 12));
  const tw = ease(f, c(0, 0.6), 12) * (1 - ease(f, c(1, 0.02), 12));
  const cp = ease(f, c(1, 0.1), 24);
  const tg = pulse(f, c(0, 0.65), c(0, 0.95));
  return (
    <>
      <Card x={120} y={160} w={760} start={c(0, 0.3)} out={c(1, 0)} size={44} border={AMB}>tilted right angle? Build a box, find twin triangles</Card>
      <Card x={120} y={160} w={760} start={c(1, 0.3)} size={44} border={PUR}>two right angles on one hypotenuse? Think circle</Card>
      <Stage>
        <g transform="translate(820 0) scale(0.8)">
          <BoxFig o={{ fg: bx, cg: bx, afb: 0.7 * tw, bgc: 0.7 * tw, abd: 1, bc: 1, ac: 1, dc: 1, df: bx, fb: bx }} />
          <g opacity={1 - 0}>
            <g transform={`translate(${O[0]} ${O[1]})`}><circle r={300} fill="none" stroke={PUR} strokeWidth={7} opacity={cp} strokeDasharray={circ} strokeDashoffset={circ * (1 - cp)} /></g>
          </g>
          <Glow a={M.A} b={M.F} o={tg * 0.5} />
          <RA v={M.B} a={M.A} b={M.C} />
          <RA v={M.D} a={M.A} b={M.C} />
          <Letters P={M} keys="DABC" />
          <Letters P={M} keys="FG" o={bx} />
        </g>
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-legs': Legs,
  'sol1-height': Height,
  'sol1-box': Box,
  'sol1-twins': Twins,
  'sol1-solve': Solve,
  'sol1-area': AreaS,
  'sol2-circle': Circle,
  'sol2-bd': Bd,
  'sol2-heron': Heron,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Which is / bigger?", both triangles with a "?" each. No letters, lengths, box or answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Which is', <span style={{ color: RED }}>bigger?</span>]}>
    <svg viewBox="230 130 540 700" style={{ width: '100%', height: '100%' }}>
      <Tri P={M} k="ADC" fill={PUR} fo={0.3} sw={16} />
      <Tri P={M} k="ABD" fill={GRN} fo={0.32} sw={16} />
      <Seg a={M.A} b={M.D} color={INK} w={26} />
      <Seg a={M.A} b={M.C} color={INK} w={14} />
      <Seg a={M.B} b={M.C} color={INK} w={9} />
      <RA v={M.B} a={M.A} b={M.C} s={44} w={9} />
      <RA v={M.D} a={M.A} b={M.C} s={44} w={9} />
      <Lbl p={[350, 440]} text="?" color={PUR} size={170} />
      <Lbl p={[505, 690]} text="?" color={GRN} size={130} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
