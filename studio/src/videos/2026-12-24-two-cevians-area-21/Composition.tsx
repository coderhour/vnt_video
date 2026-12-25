import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-two-cevians-area-21';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;
const INF = 1e9;

// ---------- word timing ----------
/** Scene-relative frame of a spoken phrase in line i (words.json). Throws if the phrase is not there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 3;

// ---------- geometry (screen y down) ----------
type Tri = { A: Pt; B: Pt; C: Pt };
type Geo = Tri & { D: Pt; E: Pt; P: Pt; F: Pt };
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const add = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];
const cen = (p: Pt[]): Pt => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
const MAIN: Tri = { A: [426, 194], B: [260, 776], C: [1008, 776] };
const shift = (t: Tri, dx: number): Tri => ({ A: add(t.A, dx, 0), B: add(t.B, dx, 0), C: add(t.C, dx, 0) });
/** tD = AD/AB, tE = BE/BC; F = foot on BC of the line through D parallel to AE. */
const geo = (tD: number, tE: number, t: Tri = MAIN): Geo => {
  const D = lerp(t.A, t.B, tD);
  const E = lerp(t.B, t.C, tE);
  const u: Pt = [D[0] - t.C[0], D[1] - t.C[1]];
  const v: Pt = [E[0] - t.A[0], E[1] - t.A[1]];
  const k = ((t.A[0] - t.C[0]) * v[1] - (t.A[1] - t.C[1]) * v[0]) / (u[0] * v[1] - u[1] * v[0]);
  return { ...t, D, E, P: [t.C[0] + u[0] * k, t.C[1] + u[1] * k], F: lerp(E, t.B, tD) };
};
const OFF: [number, number] = [0.44, 0.4];
const TRUE: [number, number] = [1 / 3, 1 / 3];
const VTRUE: [number, number] = [1 / 3, 1 / 4];
const glide = (a: [number, number], b: [number, number], k: number, t?: Tri) => geo(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, t);

// ---------- drawing ----------
const Lab: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number }> = ({ p, text, color = C.ink, size = 52, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
      {text}
    </text>
  );
const Ln: React.FC<{ a: Pt; b: Pt; color?: string; width?: number; p?: number; dashed?: boolean; opacity?: number }> = ({ a, b, color = C.ink, width = 5, p = 1, dashed, opacity = 1 }) =>
  p <= 0 || opacity <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? '14 12' : undefined} opacity={opacity} />
  );
const Dot: React.FC<{ p: Pt; color?: string; r?: number; opacity?: number }> = ({ p, color = C.ink, r = 10, opacity = 1 }) => (opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={opacity} />);
/** n equal-mark strokes across a-b at its middle. */
const Tk: React.FC<{ a: Pt; b: Pt; t?: number; n?: number; color?: string; opacity: number; len?: number }> = ({ a, b, t = 0.5, n = 1, color = C.ink, opacity, len = 15 }) => {
  if (opacity <= 0) return null;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: Pt = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const m = lerp(a, b, t);
  return (
    <g opacity={opacity} stroke={color} strokeWidth={6} strokeLinecap="round">
      {range(n).map((k) => {
        const c = add(m, u[0] * (k - (n - 1) / 2) * 15, u[1] * (k - (n - 1) / 2) * 15);
        return <line key={k} x1={c[0] + u[1] * len} y1={c[1] - u[0] * len} x2={c[0] - u[1] * len} y2={c[1] + u[0] * len} />;
      })}
    </g>
  );
};
const Chev: React.FC<{ a: Pt; b: Pt; t?: number; color?: string; opacity: number }> = ({ a, b, t = 0.5, color = C.violet, opacity }) => {
  if (opacity <= 0) return null;
  const m = lerp(a, b, t);
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  return (
    <g transform={`translate(${m[0]} ${m[1]}) rotate(${ang})`} opacity={opacity} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M -10 -16 L 8 0 L -10 16" />
    </g>
  );
};
const Fill: React.FC<{ pts: Pt[]; color: string; opacity: number; fo?: number; stroke?: number }> = ({ pts, color, opacity, fo = 0.3, stroke = 0 }) =>
  opacity <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={color} fillOpacity={fo} stroke={stroke ? color : 'none'} strokeWidth={stroke} strokeLinejoin="round" opacity={opacity} />;

/** Ratio marks: AD one, DB two; BE one, EC `ec`. */
const Marks: React.FC<{ g: Geo; ad?: number; be?: number; ec?: number; color?: string }> = ({ g, ad = 1, be = 1, ec = 2, color = C.ink }) => (
  <>
    <Tk a={g.A} b={g.D} opacity={ad} color={color} />
    <Tk a={g.D} b={g.B} n={2} opacity={ad} color={color} />
    <Tk a={g.B} b={g.E} opacity={be} color={color} />
    <Tk a={g.E} b={g.C} n={ec} opacity={be} color={color} />
  </>
);

/** Outline, D, E, the two cuts, P and the light-green slice APC. */
const Fig: React.FC<{ g: Geo; draw?: number; dOp?: number; eOp?: number; cd?: number; ae?: number; pOp?: number; shade?: number; size?: number }> = ({ g, draw = 1, dOp = 1, eOp = 1, cd = 1, ae = 1, pOp = 1, shade = 1, size = 52 }) => (
  <>
    <Fill pts={[g.A, g.P, g.C]} color={C.primary} opacity={shade} />
    <Poly pts={[g.A, g.B, g.C]} color={C.ink} width={6} progress={draw} />
    <Ln a={g.C} b={g.D} p={cd} />
    <Ln a={g.A} b={g.E} p={ae} />
    <Dot p={g.D} opacity={dOp} />
    <Dot p={g.E} opacity={eOp} />
    <Dot p={g.P} opacity={pOp} />
    <Lab p={add(g.A, 0, -40)} text="A" opacity={draw} size={size} />
    <Lab p={add(g.B, -36, 26)} text="B" opacity={draw} size={size} />
    <Lab p={add(g.C, 36, 26)} text="C" opacity={draw} size={size} />
    <Lab p={add(g.D, -42, -4)} text="D" opacity={dOp} size={size} />
    <Lab p={add(g.E, 0, size * 0.7 + 10)} text="E" opacity={eOp} size={size} />
    <Lab p={add(g.P, 30, -36)} text="P" opacity={pOp} size={size} />
  </>
);
const slice = (g: Geo): Pt => cen([g.A, g.P, g.C]);
const Q: React.FC<{ g: Geo; opacity?: number; size?: number }> = ({ g, opacity = 1, size = 68 }) => <Lab p={slice(g)} text="?" color={C.ink} size={size} opacity={opacity} />;

// ---------- html helpers ----------
const PANEL = 1100;
const Txt: React.FC<{ y: number; start: number; x?: number; size?: number; color?: string; opacity?: number; w?: number; children: React.ReactNode }> = ({ y, start, x = PANEL, size = 48, color = C.ink, opacity = 1, w = 780, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 900, lineHeight: 1.25, color, ...s, opacity: (s.opacity as number) * opacity }}>{children}</div>;
};
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PANEL, size = 58, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; opacity?: number }> = ({ x, y, opacity = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, fontSize: 48, fontWeight: 700, color: C.muted, whiteSpace: 'nowrap', opacity }}>Not to scale</div>
);
const CHOICES = ['6', '7', '8', '12', '14'];
const Chips: React.FC<{ x: number; y: number; start: number; right?: number; gap?: number }> = ({ x, y, start, right = INF, gap = 18 }) => {
  const f = useCurrentFrame();
  const ok = ease(f, right, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, start) }}>
      {CHOICES.map((c, i) => {
        const win = i === 0 && ok > 0;
        return (
          <div key={c} style={{ background: win ? C.green : C.card, color: win ? '#fff' : C.ink, borderRadius: 18, padding: '8px 16px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: win ? '#fff' : C.muted, fontSize: 48, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
            {win ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const chime = (from: number) => (
  <Sequence from={from} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.35} />
  </Sequence>
);
const card: React.CSSProperties = { background: C.card, borderRadius: 30, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' };
const nw = (s: string) => <span style={{ whiteSpace: 'nowrap' }}>{s}</span>;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(...OFF);
  const cuts = wf(scene, 0, 'cuts');
  return (
    <>
      <Txt x={1150} y={360} w={700} start={0} size={80}>
        Two cuts. How big is the slice?
      </Txt>
      <Stage>
        <Fig g={g} draw={ease(f, 0, 18)} dOp={ease(f, cuts, 10)} eOp={ease(f, cuts, 10)} cd={ease(f, cuts, 18)} ae={ease(f, cuts + 6, 18)} pOp={ease(f, cuts + 20, 8)} shade={ease(f, wf(scene, 0, 'shaded'), 12)} />
        <Q g={g} opacity={ease(f, wf(scene, 0, 'slice'), 10)} />
      </Stage>
      <Tag x={640} y={240} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(...OFF, shift(MAIN, 800));
  const dAt = wf(scene, 2, 'D');
  const eAt = wf(scene, 3, 'E');
  const cuts = wf(scene, 4, 'Segments');
  const apc = wf(scene, 4, 'triangle A P C');
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 140, width: 800, padding: '30px 44px', fontSize: 48, fontWeight: 700, lineHeight: 1.38, ...card, ...fadeUp(f, 0) }}>
        Triangle ABC has <Mark on={wf(scene, 1, 'twenty')}>area 21</Mark>. D is on AB with <Mark on={wf(scene, 2, 'one to two')}>{nw('AD : DB = 1 : 2')}</Mark>, and E is on BC with <Mark on={wf(scene, 3, 'one to two')}>{nw('BE : EC = 1 : 2')}</Mark>. Segments CD and AE meet at P. <Mark on={wf(scene, 4, 'What is')}>What is the area of triangle APC?</Mark>
      </div>
      <Chips x={80} y={755} start={14} />
      <Stage>
        <Fig g={g} draw={ease(f, 4, 18)} dOp={ease(f, dAt, 10)} eOp={ease(f, eAt, 10)} cd={ease(f, cuts, 16)} ae={ease(f, cuts + 8, 16)} pOp={ease(f, wf(scene, 4, 'point P'), 10)} shade={ease(f, apc, 14)} />
        <Fill pts={[g.A, g.P, g.C]} color={C.primary} opacity={ease(f, apc + 15, 10) * fadeTo(f, apc + 40)} fo={0.3} stroke={10} />
        <Marks g={g} ad={ease(f, wf(scene, 2, 'one to two'), 10)} be={ease(f, wf(scene, 3, 'one to two'), 10)} />
        <Lab p={[1640, 340]} text="area 21" color={C.violet} opacity={ease(f, wf(scene, 1, 'twenty'), 10)} />
        <Q g={g} opacity={ease(f, apc, 10)} />
      </Stage>
      <Tag x={1440} y={220} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(...OFF);
  const d = wf(scene, 0, 'D is one third');
  const e = wf(scene, 0, 'E is one third');
  const p = wf(scene, 1, 'Point P');
  const cut = wf(scene, 1, 'either cut');
  const bub = (q: Pt) => (
    <g opacity={ease(f, cut, 10)}>
      <circle cx={q[0]} cy={q[1]} r={34} fill={C.violet} />
      <text x={q[0]} y={q[1] + 3} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="middle">
        ?
      </text>
    </g>
  );
  const pulse = (q: Pt, s: number) => <Dot p={q} color={C.violet} r={10 + 14 * ease(f, s, 8) * (1 - ease(f, s + 24, 10))} opacity={ease(f, s, 4)} />;
  return (
    <>
      <Stage>
        <Fig g={g} />
        <Marks g={g} />
        <Q g={g} />
        {pulse(g.D, d)}
        {pulse(g.E, e)}
        {pulse(g.P, p)}
        {bub(add(lerp(g.P, g.C, 0.22), -10, 44))}
        {bub(add(lerp(g.P, g.A, 0.42), -50, 0))}
      </Stage>
      <Tag x={640} y={240} />
      <Eq y={180} start={d} tex={T`AD = \dfrac{1}{3}\,AB`} />
      <Eq y={350} start={e} tex={T`BE = \dfrac{1}{3}\,BC`} />
      <Txt y={520} start={p} color={C.violet}>
        Where is P on each cut?
      </Txt>
      <Eq y={700} start={cut} tex={T`\text{Goal: } [APC] = \,?`} />
    </>
  );
};

const PTRI: Tri = { A: [1046, 260], B: [915, 720], C: [1390, 720] };
const makePause = (vari: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(...OFF, PTRI);
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 140, width: 640, padding: '26px 38px', fontSize: 48, fontWeight: 700, lineHeight: 1.32, ...card, ...fadeUp(f, 0) }}>
        {vari ? (
          <>
            Triangle ABC has area 90. {nw('AD : DB = 1 : 2')} and {nw('BE : EC = 1 : 3')}. CD and AE meet at P. Area of triangle APC?
          </>
        ) : (
          <>
            Triangle ABC has area 21. D is on AB with {nw('AD : DB = 1 : 2')}, E is on BC with {nw('BE : EC = 1 : 2')}. CD and AE meet at P. Area of triangle APC?
          </>
        )}
      </div>
      {!vari && <Chips x={80} y={660} start={4} gap={10} />}
      <Stage>
        <Fig g={g} />
        <Marks g={g} ec={vari ? 3 : 2} />
        <Lab p={add(slice(g), 14, 14)} text="?" size={68} />
      </Stage>
      <Tag x={1100} y={140} />
      <Countdown scene={scene} seconds={5} x={1634} y={590} tick={TICK} />
    </>
  );
};

/** Side demo: one apex, one base line (areas compare like bases). */
const Demo: React.FC<{ opacity: number; hOp: number; ratio: number }> = ({ opacity, hOp, ratio }) => {
  const Qa: Pt = [1380, 290];
  const L0: Pt = [1150, 600];
  const L1: Pt = [1550, 600];
  const L2: Pt = [1750, 600];
  return opacity <= 0 ? null : (
    <g opacity={opacity}>
      <Fill pts={[Qa, L0, L1]} color={C.violet} opacity={1} stroke={5} />
      <Fill pts={[Qa, L1, L2]} color={C.amber} opacity={1} stroke={5} />
      <Ln a={[1110, 600]} b={[1800, 600]} />
      <Ln a={Qa} b={[Qa[0], 600]} dashed width={6} opacity={hOp} />
      <Lab p={[Qa[0] + 28, 500]} text="h" opacity={hOp} />
      <Lab p={[1350, 656]} text="base 2" color={C.violet} size={48} opacity={ratio} />
      <Lab p={[1660, 656]} text="base 1" color={C.ink} size={48} opacity={ratio} />
    </g>
  );
};

const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, wf(scene, 0, 'back'), 30);
  const g = glide(OFF, TRUE, k);
  const demo = ease(f, at(scene, 1), 14) * fadeTo(f, at(scene, 3) - 12);
  const adc = ease(f, wf(scene, 3, 'triangle A D C'), 12);
  const dbc = ease(f, wf(scene, 4, 'D B C'), 12);
  const abe = ease(f, wf(scene, 4, 'A B E'), 12);
  return (
    <>
      <Stage>
        <Fill pts={[g.A, g.D, g.C]} color={C.violet} opacity={adc} fo={0.25} />
        <Fill pts={[g.D, g.B, g.C]} color={C.amber} opacity={dbc * fadeTo(f, wf(scene, 4, 'A B E'))} fo={0.25} />
        <Fig g={g} shade={1 - adc} />
        <Marks g={g} />
        <Fill pts={[g.A, g.B, g.E]} color={C.blue} opacity={abe} fo={0.18} stroke={9} />
        <Q g={g} opacity={1 - adc} />
        <Lab p={[800, 420]} text="ADC: 7" color={C.violet} size={56} opacity={ease(f, wf(scene, 3, 'seven'), 10)} />
        <Lab p={add(cen([g.D, g.B, g.C]), 40, 10)} text="14" color={C.ink} size={68} opacity={ease(f, wf(scene, 4, 'fourteen'), 10) * fadeTo(f, wf(scene, 4, 'A B E'))} />
        <Demo opacity={demo} hOp={ease(f, wf(scene, 1, 'same height'), 10)} ratio={ease(f, at(scene, 2), 10)} />
      </Stage>
      <Tag x={640} y={240} opacity={1 - k} />
      <Txt y={150} start={at(scene, 1)} opacity={demo}>
        Same corner, bases on one line
      </Txt>
      <Eq y={710} start={wf(scene, 2, 'compare')} opacity={demo} color={C.violet} tex={T`\text{area ratio} = \text{base ratio}`} />
      <Eq y={170} start={wf(scene, 3, 'one third')} tex={T`[ADC] = \dfrac{1}{3} \times 21`} />
      <Eq y={204} x={PANEL + 530} start={wf(scene, 3, 'seven')} color={C.violet} tex={T`= 7`} />
      <Eq y={370} start={wf(scene, 4, 'fourteen')} tex={T`[DBC] = 21 - 7 = 14`} />
      <Eq y={530} start={wf(scene, 4, 'B E is one third')} tex={T`[ABE] = \dfrac{1}{3} \times 21`} />
      <Eq y={564} x={PANEL + 530} start={wf(scene, 4, 'seven')} color={C.blue} tex={T`= 7`} />
    </>
  );
};

const pieces = (g: Geo) => ({
  apd: [g.A, g.P, g.D] as Pt[],
  dpb: [g.D, g.P, g.B] as Pt[],
  bpe: [g.B, g.P, g.E] as Pt[],
  epc: [g.E, g.P, g.C] as Pt[],
});
/** Labels of the four small pieces. */
const PieceLabs: React.FC<{ g: Geo; t: [string, string, string, string]; op: [number, number, number, number] }> = ({ g, t, op }) => {
  const R = pieces(g);
  return (
    <>
      <Lab p={add(cen(R.apd), -3, 8)} text={t[0]} color={C.violet} size={56} opacity={op[0]} />
      <Lab p={add(cen(R.dpb), 27, -58)} text={t[1]} color={C.violet} size={52} opacity={op[1]} />
      <Lab p={add(cen(R.bpe), 0, 14)} text={t[2]} size={56} opacity={op[2]} />
      <Lab p={cen(R.epc)} text={t[3]} size={56} opacity={op[3]} />
    </>
  );
};

const Pieces: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(...TRUE);
  const R = pieces(g);
  const five = ease(f, wf(scene, 0, 'five pieces'), 14);
  const ad = ease(f, at(scene, 1), 12) * fadeTo(f, at(scene, 3));
  const bc = ease(f, at(scene, 3), 12);
  const x1 = ease(f, wf(scene, 2, 'x'), 10);
  const x2 = ease(f, wf(scene, 2, 'two x'), 10);
  const y1 = ease(f, wf(scene, 3, 'y'), 10);
  const y2 = ease(f, wf(scene, 3, 'two y'), 10);
  return (
    <>
      <Stage>
        <Fig g={g} />
        <Ln a={g.B} b={g.P} p={ease(f, wf(scene, 0, 'from B'), 20)} dashed color={C.blue} width={7} />
        {[...Object.values(R), [g.A, g.P, g.C]].map((p, i) => (
          <path key={i} d={`M ${p.map((q) => q.join(' ')).join(' L ')} Z`} fill="none" stroke={C.blue} strokeWidth={6} strokeLinejoin="round" opacity={five * fadeTo(f, at(scene, 1))} />
        ))}
        <Fill pts={R.apd} color={C.violet} opacity={ad} />
        <Fill pts={R.dpb} color={C.violet} opacity={ad} fo={0.18} />
        <Fill pts={R.bpe} color={C.amber} opacity={bc} />
        <Fill pts={R.epc} color={C.amber} opacity={bc} fo={0.18} />
        <Marks g={g} />
        <Q g={g} />
        <PieceLabs g={g} t={['x', '2x', 'y', '2y']} op={[x1, x2, y1, y2]} />
      </Stage>
      <Txt y={150} start={wf(scene, 1, 'Same corner P')}>
        Same corner P, DB = 2 × AD
      </Txt>
      <Eq y={260} start={wf(scene, 2, 'x')} color={C.violet} tex={T`[APD] = x`} />
      <Eq y={360} start={wf(scene, 2, 'two x')} color={C.violet} tex={T`[DPB] = 2x`} />
      <Txt y={500} start={at(scene, 3)}>
        Same along BC
      </Txt>
      <Eq y={590} start={wf(scene, 3, 'y')} tex={T`[BPE] = y`} />
      <Eq y={690} start={wf(scene, 3, 'two y')} tex={T`[EPC] = 2y`} />
    </>
  );
};

const Equations: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(...TRUE);
  const abe = ease(f, wf(scene, 0, 'Triangle A B E'), 12) * fadeTo(f, at(scene, 2));
  const dbc = ease(f, at(scene, 2), 12);
  return (
    <>
      <Stage>
        <Fig g={g} />
        <Fill pts={[g.A, g.B, g.E]} color={C.violet} opacity={abe} fo={0.2} stroke={9} />
        <Fill pts={[g.D, g.B, g.C]} color={C.amber} opacity={dbc} fo={0.22} stroke={9} />
        <Ln a={g.B} b={g.P} dashed color={C.blue} width={7} />
        <Marks g={g} />
        <Q g={g} />
        <PieceLabs g={g} t={['x', '2x', 'y', '2y']} op={[1, 1, 1, 1]} />
      </Stage>
      <Eq y={170} start={wf(scene, 0, 'its pieces')} tex={T`x + 2x + y = [ABE]`} />
      <Eq y={290} start={wf(scene, 1, 'three x')} size={68} color={C.violet} tex={T`3x + y = 7`} />
      <Eq y={490} start={wf(scene, 2, 'its pieces')} tex={T`2x + y + 2y = [DBC]`} />
      <Eq y={610} start={wf(scene, 3, 'two x')} size={68} color={C.green} tex={T`2x + 3y = 14`} />
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(...TRUE);
  const x1 = wf(scene, 1, 'x is one');
  const six = wf(scene, 3, 'Six');
  const chk = at(scene, 4);
  const rows = fadeTo(f, chk - 6);
  const y4 = wf(scene, 4, 'y is four');
  const y8 = wf(scene, 4, 'eight');
  const lx = ease(f, x1 + 6, 10);
  const ly = ease(f, y4, 10);
  const l8 = ease(f, y8, 10);
  const R = pieces(g);
  const ans = ease(f, six, 10);
  const fin = lineEnd(scene, 3);
  return (
    <>
      <Stage>
        <Fig g={g} />
        <Ln a={g.B} b={g.P} dashed color={C.blue} width={7} />
        <Marks g={g} />
        <PieceLabs g={g} t={['x', '2x', 'y', '2y']} op={[1 - lx, 1 - lx, 1 - ly, 1 - l8]} />
        <PieceLabs g={g} t={['1', '2', '4', '8']} op={[lx, lx, ly, l8]} />
        <Q g={g} opacity={1 - ans} />
        <Lab p={slice(g)} text="6" color={C.ink} size={76} opacity={ans} />
      </Stage>
      <div style={{ opacity: rows }}>
        <Eq y={130} start={wf(scene, 0, 'triple')} tex={T`(3x + y = 7) \times 3`} color={C.muted} />
        <Eq y={230} start={wf(scene, 0, 'nine x')} color={C.violet} tex={T`9x + 3y = 21`} />
        <Eq y={320} x={PANEL - 78} start={wf(scene, 1, 'Take it away')} tex={T`-`} />
        <Eq y={320} start={at(scene, 1)} color={C.green} tex={T`2x + 3y = 14`} />
        <div style={{ position: 'absolute', left: PANEL - 78, top: 412, width: 480, height: 5, background: C.ink, borderRadius: 3, ...fadeUp(f, wf(scene, 1, 'Take it away')) }} />
        <Eq y={430} start={wf(scene, 1, 'seven x')} tex={T`7x = 7`} />
        <Eq y={430} x={PANEL + 300} start={x1} color={C.violet} tex={T`x = 1`} />
        <Eq y={560} start={at(scene, 2)} size={56} tex={T`[APC] = [ADC] - [APD]`} />
        <Eq y={660} start={wf(scene, 2, 'seven minus one')} color={C.ink} tex={T`= 7 - 1`} />
        <Eq y={654} x={PANEL + 265} start={six} color={C.green} size={68} tex={T`= 6`} />
      </div>
      <Chips x={PANEL} y={750} start={at(scene, 2)} right={six} gap={10} />
      <Eq y={170} start={y4} tex={T`9 + 3y = 21`} />
      <Eq y={270} start={y4 + 4} color={C.violet} tex={T`y = 4`} />
      <Eq y={270} x={PANEL + 240} start={y8} color={C.violet} tex={T`2y = 8`} />
      <Txt y={420} start={wf(scene, 4, 'add up')}>
        Check all five pieces:
      </Txt>
      <Eq y={520} start={wf(scene, 4, 'add up')} color={C.green} size={62} tex={T`1 + 2 + 4 + 8 + 6 = 21`} />
      {chime(fin)}
      <Confetti x={1280} y={700} start={fin} seed={5} />
    </>
  );
};

/** Equal steps on BC: n parts. */
const Steps: React.FC<{ g: Geo; n: number; op: number }> = ({ g, n, op }) => (
  <>
    {range(n - 1).map((k) => (
      <Tk key={k} a={g.B} b={g.C} t={(k + 1) / n} opacity={op} color={C.violet} len={13} />
    ))}
  </>
);
const onBC = (g: Geo, a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, g.B[1] - 32];
const DF: React.FC<{ g: Geo; p: number }> = ({ g, p }) => (
  <>
    <Ln a={g.D} b={g.F} p={p} dashed color={C.violet} width={7} />
    <Dot p={g.F} color={C.violet} opacity={p >= 1 ? 1 : 0} />
    <Lab p={add(g.F, 0, 46)} text="F" color={C.violet} opacity={p >= 1 ? 1 : 0} />
    <Chev a={g.D} b={g.F} t={0.55} opacity={p >= 1 ? 1 : 0} />
    <Chev a={g.A} b={g.E} t={0.72} opacity={p >= 1 ? 1 : 0} />
  </>
);

const Parallel: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(...TRUE);
  const demo = ease(f, at(scene, 1), 12) * fadeTo(f, at(scene, 2) - 8);
  const Tp: Pt = [1450, 250];
  const Lb: Pt = [1180, 640];
  const Rb: Pt = [1720, 640];
  const Lp = lerp(Tp, Lb, 0.4);
  const Rp = lerp(Tp, Rb, 0.4);
  const lit3 = ease(f, at(scene, 3), 12) * fadeTo(f, at(scene, 4));
  const cdf = ease(f, at(scene, 5), 12) * fadeTo(f, at(scene, 6));
  const adc = ease(f, at(scene, 6), 12);
  const st = ease(f, at(scene, 4), 10);
  const rowsA = fadeTo(f, at(scene, 6) - 8);
  const ans = ease(f, wf(scene, 7, 'six', 1), 10);
  const cp = ease(f, wf(scene, 5, 'six to one'), 10);
  return (
    <>
      <Stage>
        <g opacity={demo}>
          <Poly pts={[Tp, Lb, Rb]} color={C.ink} width={6} />
          <Ln a={Lp} b={Rp} color={C.violet} width={7} p={ease(f, wf(scene, 1, 'parallel'), 14)} />
          <Chev a={Lp} b={Rp} opacity={ease(f, wf(scene, 1, 'parallel') + 14, 8)} />
          <Chev a={Lb} b={Rb} opacity={ease(f, wf(scene, 1, 'parallel') + 14, 8)} />
          {([[Tp, Lp, -44, '2'], [Lp, Lb, -44, '3'], [Tp, Rp, 44, '2'], [Rp, Rb, 44, '3']] as [Pt, Pt, number, string][]).map(([a, b, dx, t], i) => (
            <Lab key={i} p={add(lerp(a, b, 0.5), dx, 0)} text={t} color={C.violet} opacity={ease(f, wf(scene, 1, 'same ratio'), 10)} />
          ))}
        </g>
        <Fill pts={[g.A, g.B, g.E]} color={C.violet} opacity={lit3} fo={0.18} stroke={9} />
        <Fill pts={[g.C, g.D, g.F]} color={C.violet} opacity={cdf} fo={0.2} stroke={8} />
        <Fill pts={[g.A, g.D, g.C]} color={C.amber} opacity={adc} fo={0.2} stroke={8} />
        <Fig g={g} />
        <DF g={g} p={ease(f, wf(scene, 2, 'draw'), 24)} />
        <Steps g={g} n={9} op={st} />
        <Lab p={onBC(g, g.E, g.F)} text="1" color={C.violet} opacity={ease(f, wf(scene, 4, 'one step'), 10)} />
        <Lab p={onBC(g, g.B, g.F)} text="2" color={C.violet} opacity={ease(f, wf(scene, 4, 'two'), 10)} />
        <Lab p={onBC(g, g.E, g.C)} text="6" color={C.violet} opacity={ease(f, wf(scene, 4, 'six'), 10)} />
        <Lab p={add(lerp(g.D, g.P, 0.5), 8, 42)} text="1" color={C.violet} opacity={cp} />
        <Lab p={add(lerp(g.P, g.C, 0.5), -26, 38)} text="6" color={C.violet} opacity={cp} />
        <Q g={g} opacity={1 - ans} />
        <Lab p={slice(g)} text="6" size={76} opacity={ans} />
      </Stage>
      <Txt y={140} start={at(scene, 0)} opacity={fadeTo(f, at(scene, 1) - 8)}>
        A second way: one extra line
      </Txt>
      <Txt y={700} start={wf(scene, 1, 'same ratio')} opacity={demo} color={C.violet}>
        Parallel line: equal ratios
      </Txt>
      <Txt y={140} start={at(scene, 2)} opacity={fadeTo(f, at(scene, 3) - 8)} color={C.violet}>
        DF ∥ AE
      </Txt>
      <div style={{ opacity: rowsA }}>
        <Eq y={140} start={wf(scene, 3, 'F is one third')} tex={T`EF = \dfrac{1}{3}\,EB`} />
        <Eq y={320} start={wf(scene, 4, 'F B two')} color={C.violet} tex={T`EF : FB = 1 : 2`} />
        <Eq y={420} start={wf(scene, 4, 'B E is three')} color={C.violet} tex={T`BE = 3`} />
        <Eq y={420} x={PANEL + 310} start={wf(scene, 4, 'six')} color={C.violet} tex={T`EC = 6`} />
        <Eq y={560} start={wf(scene, 5, 'matches')} tex={T`CP : PD = CE : EF`} />
        <Eq y={660} start={wf(scene, 5, 'six to one')} color={C.green} size={68} tex={T`= 6 : 1`} />
      </div>
      <Eq y={140} start={at(scene, 6)} color={C.violet} tex={T`CP : PD = 6 : 1`} />
      <Eq y={250} start={wf(scene, 6, 'six sevenths')} tex={T`CP = \dfrac{6}{7}\,CD`} />
      <Eq y={420} start={wf(scene, 6, 'That makes')} tex={T`[APC] = \dfrac{6}{7}\,[ADC]`} />
      <Eq y={590} start={at(scene, 7)} color={C.green} tex={T`\dfrac{6}{7} \times 7`} />
      <Eq y={618} x={PANEL + 250} start={wf(scene, 7, 'six', 1)} color={C.green} size={68} tex={T`= 6`} />
      <Txt y={772} start={at(scene, 8)} color={C.primary} w={780}>
        Best for: a ratio on a line
      </Txt>
      {chime(wf(scene, 7, 'six', 1))}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(...TRUE);
  const lit = (i: number) => ease(f, at(scene, i), 12) * (i < 3 ? fadeTo(f, at(scene, i + 1)) : 1);
  const tris: Pt[][] = [[g.A, g.D, g.C], [g.A, g.E, g.C], [g.E, g.P, g.C], [g.B, g.P, g.C]];
  const rows: [string, string, string, number][] = [
    ['B  7', 'triangle ADC', 'APC is only part of it', wf(scene, 0, 'seven')],
    ['E  14', 'triangle AEC', 'APC is only part of it', wf(scene, 1, 'fourteen')],
    ['C  8', 'triangle EPC', 'the neighbor: 2y', wf(scene, 2, 'eight')],
    ['D  12', 'triangle BPC', '4 + 8, the wrong one', wf(scene, 3, 'twelve')],
  ];
  return (
    <>
      <Stage>
        {tris.map((t, i) => (
          <Fill key={i} pts={t} color={C.red} opacity={lit(i)} fo={0.2} stroke={8} />
        ))}
        <Fig g={g} />
        <Ln a={g.B} b={g.P} dashed color={C.blue} width={7} opacity={ease(f, at(scene, 3), 10)} />
        <Lab p={slice(g)} text="6" size={76} />
        <Lab p={cen([g.E, g.P, g.C])} text="8" size={60} opacity={ease(f, wf(scene, 2, 'two y'), 10) + ease(f, at(scene, 3), 10)} />
        <Lab p={add(cen([g.B, g.P, g.E]), 0, 14)} text="4" size={60} opacity={ease(f, wf(scene, 3, 'four'), 10)} />
      </Stage>
      {rows.map(([chip, tri, why, start], i) => (
        <div key={chip} style={{ position: 'absolute', left: PANEL, top: 135 + i * 182, width: 770, display: 'flex', alignItems: 'center', gap: 24, padding: '10px 20px', ...card, ...fadeUp(f, start) }}>
          <div style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '4px 0', width: 184, textAlign: 'center', fontSize: 52, fontWeight: 900, whiteSpace: 'pre', position: 'relative' }}>
            {chip}
            <div style={{ position: 'absolute', left: 14, right: 14, top: '48%', height: 7, borderRadius: 4, background: C.ink, transform: 'rotate(-18deg)' }} />
          </div>
          <div style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.2 }}>
            {tri}
            <div style={{ color: C.muted, whiteSpace: 'nowrap' }}>{why}</div>
          </div>
        </div>
      ))}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(...OFF);
  const ab = wf(scene, 1, 'one to two');
  const be = wf(scene, 1, 'one to three');
  const ask = ease(f, wf(scene, 2, 'triangle A P C'), 12);
  return (
    <>
      <Stage>
        <Fig g={g} draw={ease(f, 4, 20)} dOp={ease(f, 16, 10)} eOp={ease(f, 16, 10)} cd={ease(f, 20, 18)} ae={ease(f, 26, 18)} pOp={ease(f, 40, 10)} shade={ask} />
        <Marks g={g} ad={ease(f, ab, 10)} be={ease(f, be, 10)} ec={3} />
        <Q g={g} opacity={ask} />
      </Stage>
      <Tag x={640} y={240} />
      <Txt y={140} start={0} color={C.muted}>
        A new triangle
      </Txt>
      <Eq y={240} start={wf(scene, 0, 'ninety')} tex={T`[ABC] = 90`} />
      <Eq y={370} start={ab} tex={T`AD : DB = 1 : 2`} />
      <Eq y={500} start={be} color={C.violet} tex={T`BE : EC = 1 : 3`} />
      <Eq y={660} start={wf(scene, 2, 'triangle A P C')} tex={T`\text{Goal: } [APC] = \,?`} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 4, 26);
  const g = glide(OFF, VTRUE, k);
  const st = ease(f, wf(scene, 0, 'E F'), 10);
  const cp = ease(f, wf(scene, 1, 'nine to one'), 10);
  const adc = ease(f, wf(scene, 2, 'Triangle A D C'), 12);
  const ans = wf(scene, 3, 'Twenty');
  const a = ease(f, ans, 10);
  const fin = lineEnd(scene, 3);
  return (
    <>
      <Stage>
        <Fill pts={[g.A, g.D, g.C]} color={C.amber} opacity={adc} fo={0.2} stroke={8} />
        <Fig g={g} />
        <DF g={g} p={ease(f, Math.max(32, wf(scene, 0, 'Draw')), 24)} />
        <Steps g={g} n={12} op={st} />
        <Lab p={onBC(g, g.E, g.F)} text="1" color={C.violet} opacity={ease(f, wf(scene, 0, 'one step'), 10)} />
        <Lab p={onBC(g, g.B, g.F)} text="2" color={C.violet} opacity={ease(f, wf(scene, 0, 'two'), 10)} />
        <Lab p={onBC(g, g.E, g.C)} text="9" color={C.violet} opacity={ease(f, wf(scene, 1, 'nine steps'), 10)} />
        <Lab p={add(lerp(g.D, g.P, 0.5), 2, 42)} text="1" color={C.violet} opacity={cp} />
        <Lab p={add(lerp(g.P, g.C, 0.5), -26, 38)} text="9" color={C.violet} opacity={cp} />
        <Q g={g} opacity={1 - a} />
        <Lab p={add(slice(g), -24, 0)} text="27" size={68} opacity={a} />
      </Stage>
      <Tag x={640} y={240} opacity={1 - k} />
      <Eq y={130} start={wf(scene, 0, 'B E is three')} color={C.violet} size={56} tex={T`EF = 1,\; FB = 2,\; BE = 3`} />
      <Eq y={230} start={wf(scene, 1, 'nine steps')} color={C.violet} tex={T`EC = 3 \times 3 = 9`} />
      <Eq y={330} start={wf(scene, 1, 'nine to one')} color={C.violet} tex={T`CP : PD = 9 : 1`} />
      <Eq y={440} start={wf(scene, 2, 'thirty')} tex={T`[ADC] = \dfrac{90}{3} = 30`} />
      <Eq y={610} start={wf(scene, 2, 'nine tenths')} tex={T`[APC] = \dfrac{9}{10} \times 30`} />
      <Eq y={740} start={ans} color={C.green} size={72} tex={T`= 27`} />
      {chime(fin)}
      <Confetti x={1500} y={700} start={fin} seed={11} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 1));
  const g = geo(...TRUE, { A: [500, 490], B: [390, 756], C: [880, 756] });
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 140, width: 1680, height: 690, ...card, opacity: ease(f, 0, 14) * out }}>
        <div style={{ position: 'absolute', left: 70, top: 36, fontSize: 52, fontWeight: 900, color: C.primary }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 120, width: 1540, fontSize: 56, fontWeight: 900, lineHeight: 1.3, ...fadeUp(f, at(scene, 0, 0.1)) }}>
          Find how the crossing point splits a line. Then take that share of a bigger triangle.
        </div>
      </div>
      <Stage>
        <g opacity={ease(f, wf(scene, 0, 'take that share'), 12) * out}>
          <Fig g={g} />
          <Lab p={add(slice(g), -14, 0)} text="6" size={48} />
        </g>
      </Stage>
      <div style={{ opacity: out }}>
        <Eq x={1020} y={520} start={wf(scene, 0, 'splits')} color={C.violet} tex={T`CP : PD = 6 : 1`} />
        <Eq x={1020} y={650} start={wf(scene, 0, 'take that share')} color={C.green} tex={T`[APC] = \dfrac{6}{7}\,[ADC]`} />
      </div>
      <SignOff start={at(scene, 1, 0.1)} text="Keep exploring!" />
      <Confetti x={960} y={380} start={at(scene, 1, 0.3)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  rule: Rule,
  pieces: Pieces,
  equations: Equations,
  solve: Solve,
  parallel: Parallel,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: the off-scale figure, "21" beside it, "?" in the slice. No answer.
export const Thumb: React.FC = () => {
  const g = geo(...OFF);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Guess the', <span key="g" style={{ color: C.green }}>Green!</span>]}>
      <svg viewBox="200 130 880 760" style={{ width: '100%', height: '100%' }}>
        <Fig g={g} size={68} />
        <Q g={g} size={110} />
        <Lab p={[880, 370]} text="Area 21" color={C.violet} size={92} />
      </svg>
    </ThumbFrame>
  );
};
