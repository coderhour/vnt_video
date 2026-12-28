import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-segment-through-p';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const T = String.raw;
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- word cues ----------
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (its nth match); throws if the phrase isn't there. */
const cue = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.split(' ');
  const hits = ws.map((_, k) => k).filter((k) => toks.every((t, j) => ws[k + j]?.[0] === t));
  if (hits[nth] === undefined) throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
  return s.lines[i].from + ws[hits[nth]][1];
};
/** Just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- the maths (same formulas as verify.py) ----------
// Maths plane, y up: A(0,0) B(ab,0) C(slant+dc,h) D(slant,h); the diagonals AC and BD cross at P.
type G = Record<'A' | 'B' | 'C' | 'D' | 'P' | 'E' | 'F' | 'ML' | 'MR', Pt> & { h: number };
const geom = (ab: number, dc: number, slant: number, h: number): G => {
  const t = dc / (dc + ab); // fraction of the way down
  const y = h * (1 - t);
  return {
    h,
    A: [0, 0], B: [ab, 0], C: [slant + dc, h], D: [slant, h],
    P: [(slant + dc) * (1 - t), y],
    E: [slant * (1 - t), y],
    F: [ab + (slant + dc - ab) * (1 - t), y],
    ML: [slant / 2, h / 2], MR: [(ab + slant + dc) / 2, h / 2],
  };
};
/** The question's figure: k = 0 off scale (before the pause), k = 1 true scale. */
const main = (k: number) => geom(12, 3.6 + 2.4 * k, 2.4 - 0.9 * k, 6);
const OFF = main(0);
const TRUE = main(1);
/** The variant's figure, same rule: k = 0 off scale (before the pause), k = 1 true scale. */
const vari = (k: number) => geom(30, 12 + 8 * k, 6 - 3.5 * k, 14);
const VOFF = vari(0);

type M = (p: Pt) => Pt;
const mk = (ox: number, oy: number, k: number): M => (p) => [ox + p[0] * k, oy - p[1] * k];
const MM = mk(110, 690, 76);
const VM = mk(110, 690, 30.4);
const AX = 1066; // x of the height arrow
const PX = 1130; // right panel
const PXA = 1210; // right panel when the height arrow has a label

const pathOf = (pts: Pt[]) => `M ${pts.map((p) => p.join(' ')).join(' L ')} Z`;
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const off = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];

// ---------- drawing helpers ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; halo?: string }> = ({ p, text, color = C.ink, size = 56, o = 1, halo = C.bg }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={halo} strokeWidth={11} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = AMB, r = 14, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke={C.card} strokeWidth={4} opacity={Math.min(1, o)} />;

/** A straight segment that draws itself on (p) or, dashed, fades in. */
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; p?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, p = 1, o = 1, dash }) =>
  p <= 0 || o <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap={dash ? 'butt' : 'round'} opacity={o}
      {...(dash ? { strokeDasharray: dash } : { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p })} />
  );

const Tri: React.FC<{ pts: Pt[]; color: string; fill: string; o: number }> = ({ pts, color, fill, o }) =>
  o <= 0 ? null : <path d={pathOf(pts)} fill={fill} stroke={color} strokeWidth={7} strokeLinejoin="round" opacity={o} />;

const Arc: React.FC<{ p: Pt; a: Pt; b: Pt; color: string; o: number }> = ({ p, a, b, color, o }) => {
  if (o <= 0) return null;
  const r = 60;
  const on = (q: Pt): Pt => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return [p[0] + ((q[0] - p[0]) * r) / l, p[1] + ((q[1] - p[1]) * r) / l];
  };
  const [u, v] = [on(a), on(b)];
  const sweep = (u[0] - p[0]) * (v[1] - p[1]) - (u[1] - p[1]) * (v[0] - p[0]) > 0 ? 1 : 0;
  return <path d={`M ${p.join(' ')} L ${u.join(' ')} A ${r} ${r} 0 0 ${sweep} ${v.join(' ')} Z`} fill={color} fillOpacity={0.35} stroke={color} strokeWidth={6} opacity={o} strokeLinejoin="round" />;
};

/** Small ">" mark = "these lines are parallel". */
const ParMark: React.FC<{ p: Pt; o: number }> = ({ p, o }) =>
  o <= 0 ? null : <path d={`M ${p[0] - 9} ${p[1] - 16} L ${p[0] + 9} ${p[1]} L ${p[0] - 9} ${p[1] + 16}`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

/** Vertical height arrow right of the figure, with ticks (y in maths units). */
const HArrow: React.FC<{ m: M; h: number; o: number; ticks: { y: number; color: string; o: number }[] }> = ({ m, h, o, ticks }) => {
  const [y0, y1] = [m([0, h])[1], m([0, 0])[1]];
  return o <= 0 ? null : (
    <g opacity={o} strokeLinecap="round">
      <path d={`M ${AX} ${y0} V ${y1} M ${AX - 16} ${y0} H ${AX + 16} M ${AX - 16} ${y1 - 20} L ${AX} ${y1} L ${AX + 16} ${y1 - 20}`} fill="none" stroke={C.muted} strokeWidth={5} strokeLinejoin="round" />
      {ticks.map((t) => <line key={t.y} x1={AX - 22} x2={AX + 22} y1={m([0, t.y])[1]} y2={m([0, t.y])[1]} stroke={t.color} strokeWidth={9} opacity={t.o} />)}
    </g>
  );
};

/** The trapezoid with whatever parts a scene asks for (0 = hidden). */
const Fig: React.FC<{
  g: G; m?: M; body?: number; diags?: number; diagO?: number; ef?: number; efO?: number; dot?: number; pO?: number; eO?: number; fO?: number;
  names?: boolean; top?: string; bot?: string; topO?: number; botO?: number; q?: number; par?: number; under?: React.ReactNode; children?: React.ReactNode;
}> = ({ g, m = MM, body = 1, diags = 1, diagO = 1, ef = 1, efO = 1, dot = 1, pO = 1, eO = 1, fO = 1, names = true, top = '6', bot = '12', topO = 1, botO = 1, q = 0, par = 0, under, children }) => {
  const [A, B, C2, D, P, E, F] = [g.A, g.B, g.C, g.D, g.P, g.E, g.F].map(m);
  return (
    <Stage>
      <path d={pathOf([A, B, C2, D])} fill={C.blue} opacity={0.08 * body} />
      {under}
      <path d={pathOf([A, B, C2, D])} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - body} />
      <Seg a={A} b={C2} color={VIO} w={7} p={diags} o={diagO} />
      <Seg a={B} b={D} color={VIO} w={7} p={diags} o={diagO} />
      <Seg a={E} b={F} color={GREEN} w={12} p={ef} o={efO} />
      <ParMark p={off(mid(A, B), 90, 0)} o={par} />
      <ParMark p={off(mid(D, C2), 55, 0)} o={par} />
      <Dot p={P} o={dot} />
      {names && (
        <>
          <Lbl p={off(A, -8, 50)} text="A" />
          <Lbl p={off(B, 8, 50)} text="B" />
          <Lbl p={off(C2, 16, -44)} text="C" />
          <Lbl p={off(D, -16, -44)} text="D" />
          <Lbl p={off(P, 4, 56)} text="P" o={pO} />
          <Lbl p={off(E, -44, -6)} text="E" color={GREEN} o={eO * efO} />
          <Lbl p={off(F, 44, -6)} text="F" color={GREEN} o={fO * efO} />
        </>
      )}
      <Lbl p={off(mid(D, C2), 0, -46)} text={top} size={60} o={topO} />
      <Lbl p={off(mid(A, B), 0, 50)} text={bot} size={60} o={botO} />
      <Lbl p={off(F, -68, 40)} text="?" color={GREEN} size={66} o={q} />
      {children}
    </Stage>
  );
};

const Tag: React.FC<{ o?: number; children: React.ReactNode }> = ({ o = 1, children }) => (
  <div style={{ position: 'absolute', left: 750, top: 150, fontSize: 48, fontWeight: 700, fontStyle: 'italic', color: C.muted, whiteSpace: 'nowrap', opacity: o }}>{children}</div>
);

type Part = [string, number, string?];
/** Parts on one baseline, each fading in at its own frame (a number shows only when said). */
const Eq: React.FC<{ x?: number; y: number; parts: Part[]; size?: number }> = ({ x = PX, y, parts, size = 60 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: size * 0.26, alignItems: 'center' }}>
      {parts.map(([t, s, color], i) => <span key={i} style={fadeUp(f, s, 8)}><Tex tex={t} size={size} color={color} /></span>)}
    </div>
  );
};

const Note: React.FC<{ x?: number; y: number; start: number; color?: string; size?: number; children: React.ReactNode }> = ({ x = PX, y, start, color = C.ink, size = 50, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color, ...fadeUp(f, start) }}>{children}</div>;
};

const Tagged: React.FC<{ x?: number; y: number; start: number; color: string; children: React.ReactNode }> = ({ x = PX, y, start, color, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 48, fontWeight: 900, ...fadeUp(f, start) }}>{children}</div>;
};

const CHOICES = ['4', '8', '9', '12', '18'];
/** Answer chips without letters (A–F are points here). `pulse` = frame each one is read out; `hit` = 8 turns green. */
const Chips: React.FC<{ x: number; y: number; start?: number; pulse?: number[]; hit?: number; grid?: boolean }> = ({ x, y, start = -30, pulse, hit, grid }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', ...(grid ? { flexWrap: 'wrap', width: 264, gap: 14 } : { gap: 24 }) }}>
      {CHOICES.map((c, i) => {
        const p = pulse ? ease(f, pulse[i] - 3, 6) * (1 - ease(f, pulse[i] + 12, 10)) : 0;
        const h = i === 1 && hit !== undefined && f >= hit;
        return (
          <div key={c} style={fadeUp(f, start + i * 3, 10)}>
            <div style={{ transform: `scale(${1 + 0.14 * p})`, minWidth: 124, boxSizing: 'border-box', textAlign: 'center', background: h ? C.green : C.card, borderRadius: 20, padding: '4px 20px', border: `4px solid ${h ? C.green : p > 0.3 ? VIO : C.line}`, color: h ? '#fff' : C.ink }}>
              <Tex tex={c} size={56} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const PCard: React.FC<{ y?: number; start?: number; children: React.ReactNode }> = ({ y = 125, start = -30, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1110, top: y, width: 770, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 34px', fontSize: 48, fontWeight: 600, lineHeight: 1.36, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};
const I: React.FC<{ children: string }> = ({ children }) => <span style={{ whiteSpace: 'nowrap' }}><Tex tex={children} size={42} /></span>;
const Prompt = () => (
  <>
    In trapezoid <I>ABCD</I>, <I>AB = 12</I> is parallel to <I>DC = 6</I>. The diagonals meet at <I>P</I>. A segment through <I>P</I>, parallel to <I>AB</I>, has ends <I>E</I> on <I>AD</I> and <I>F</I> on <I>BC</I>. <b>What is <I>EF</I>?</b>
  </>
);

const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  return (
    <Fig g={OFF} m={mk(390, 760, 95)} names={false} topO={0} botO={0} body={ease(f, -14, 20)} diags={ease(f, -8, 20)} dot={pop(f, 8)}
      ef={ease(f, cue(s, 0, 'slips'), cue(s, 0, 'point') - cue(s, 0, 'slips') + 12)} q={ease(f, cue(s, 0, 'how'), 10)} />
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const glow = (a: number) => ease(f, a, 8) * (1 - ease(f, a + 40, 12));
  const ab = cue(s, 1, 'side');
  const dc = cue(s, 1, 'side', 1);
  const m = MM;
  return (
    <>
      <Fig g={OFF} body={ease(f, 0, 20)} botO={ease(f, cue(s, 1, 'twelve'), 8)} topO={ease(f, cue(s, 1, 'six'), 8)} par={ease(f, cue(s, 2, 'parallel'), 10)}
        diags={ease(f, cue(s, 2, 'diagonals'), 18)} dot={pop(f, cue(s, 2, 'point'))} pO={ease(f, cue(s, 2, 'p'), 8)}
        ef={ease(f, cue(s, 3, 'segment'), 26)} eO={ease(f, cue(s, 3, 'e'), 8)} fO={ease(f, cue(s, 3, 'f'), 8)} q={ease(f, cue(s, 4, 'how'), 10)}>
        <Seg a={m(OFF.A)} b={m(OFF.B)} color={AMB} w={14} o={glow(ab)} />
        <Seg a={m(OFF.D)} b={m(OFF.C)} color={AMB} w={14} o={glow(dc)} />
      </Fig>
      <Tag o={ease(f, 10, 10)}>not to scale</Tag>
      <PCard start={2}><Prompt /></PCard>
      <Chips x={1110} y={650} start={8} pulse={['four', 'eight', 'nine', 'twelve', 'eighteen'].map((w) => cue(s, 4, w))} />
      <div style={{ position: 'absolute', left: 1110, top: 748, whiteSpace: 'nowrap', ...fadeUp(f, cue(s, 0, "i'm")), ...(f >= s.lines[1].from && { opacity: 1 - ease(f, s.lines[1].from, 8) }) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 64, color: VIO }}>Vantee</span>
        <span style={{ fontSize: 48, fontWeight: 700, color: C.muted, marginLeft: 18 }}>your math tutor</span>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const m = MM;
  const g = OFF;
  const glow = (a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 10));
  const d0 = cue(s, 1, 'draw');
  const seg = cue(s, 1, 'segment');
  return (
    <>
      <Fig g={g} par={1} diagO={fadeTo(f, 0, 0.25, 8) + 0.75 * ease(f, d0, 10)} efO={fadeTo(f, 0, 0.25, 8) + 0.75 * ease(f, seg, 10)} q={ease(f, cue(s, 2, 'length'), 10)}>
        <Seg a={m(g.D)} b={m(g.C)} color={AMB} w={14} o={glow(cue(s, 0, 'short'), cue(s, 0, 'and'))} />
        <Seg a={m(g.A)} b={m(g.B)} color={AMB} w={14} o={glow(cue(s, 0, 'long'), d0)} />
        <Seg a={m(g.A)} b={m(g.C)} color={VIO} w={14} p={ease(f, d0, 24)} o={1 - ease(f, seg, 10)} />
        <Seg a={m(g.B)} b={m(g.D)} color={VIO} w={14} p={ease(f, d0 + 8, 24)} o={1 - ease(f, seg, 10)} />
        <Seg a={m(g.E)} b={m(g.F)} color={GREEN} w={16} p={ease(f, cue(s, 1, 'goes'), 34)} />
        <Dot p={m(g.P)} r={14 + 8 * glow(cue(s, 1, 'crossing'), cue(s, 1, 'point') + 12)} />
        <Dot p={m(g.E)} color={GREEN} o={ease(f, cue(s, 2, 'leg'), 8)} />
        <Dot p={m(g.F)} color={GREEN} o={ease(f, cue(s, 2, 'leg', 1), 8)} />
      </Fig>
      <Tag>not to scale</Tag>
      <PCard><Prompt /></PCard>
      <Chips x={1110} y={650} />
      <Note x={1110} y={756} start={cue(s, 2, 'need')} color={GREEN} size={60}><Tex tex="EF" size={64} /> = ?</Note>
    </>
  );
};

/** The shared countdown at 85 %, so the question card and the choices fit beside it. */
const Ring: React.FC<{ s: Scene; x: number; y: number }> = ({ s, x, y }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.85)', transformOrigin: `${x}px ${y}px` }}>
    <Countdown scene={s} seconds={5} x={x} y={y} tick={TICK} />
  </div>
);

const Pause: SceneComponent = ({ scene: s }) => (
  <>
    <Fig g={OFF} par={1} q={1} />
    <Tag>not to scale</Tag>
    <PCard>
      <I>AB = 12</I> is parallel to <I>DC = 6</I>. <I>EF</I> goes through <I>P</I>, parallel to <I>AB</I>. <b>What is <I>EF</I>?</b>
    </PCard>
    <Chips x={1120} y={460} grid />
    <Ring s={s} x={1650} y={632} />
  </>
);

const Sol1: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const m = MM;
  const hunt = cue(s, 0, 'back');
  const g = main(ease(f, hunt, 40));
  const [A, B, C2, D, P] = [g.A, g.B, g.C, g.D, g.P].map(m);
  const topO = ease(f, cue(s, 1, 'top triangle'), 12);
  const botO = ease(f, cue(s, 1, 'bottom triangle'), 12);
  const ang = cue(s, 2, 'angles');
  const one = ease(f, cue(s, 4, 'one part'), 8);
  const two = ease(f, cue(s, 4, 'two parts'), 8);
  const third = cue(s, 5, 'one third');
  const arcs = 1 - ease(f, cue(s, 4, 'cuts'), 10);
  return (
    <>
      <Fig g={g} par={ease(f, cue(s, 2, 'parallel'), 10)} efO={fadeTo(f, hunt, 0, 12)}
        under={<><Tri pts={[D, C2, P]} color={GREEN} fill="rgba(12,194,129,0.24)" o={topO} /><Tri pts={[A, B, P]} color={VIO} fill="rgba(123,97,255,0.16)" o={botO} /></>}>
        <Arc p={D} a={C2} b={P} color={AMB} o={ease(f, ang, 10) * arcs} />
        <Arc p={B} a={A} b={P} color={AMB} o={ease(f, ang, 10) * arcs} />
        <Arc p={C2} a={D} b={P} color={C.blue} o={ease(f, ang + 10, 10) * arcs} />
        <Arc p={A} a={B} b={P} color={C.blue} o={ease(f, ang + 10, 10) * arcs} />
        <Seg a={D} b={P} color={AMB} w={14} p={ease(f, third, 16)} />
        <Seg a={C2} b={P} color={AMB} w={14} p={ease(f, third, 16)} />
        <Lbl p={off(mid(D, P), -26, 36)} text="1" color={AMB} o={one} />
        <Lbl p={off(mid(C2, P), 26, 36)} text="1" color={AMB} o={one} />
        <Lbl p={off(mid(A, P), -26, -36)} text="2" color={AMB} o={two} />
        <Lbl p={off(mid(B, P), 26, -36)} text="2" color={AMB} o={two} />
        <Dot p={P} />
      </Fig>
      {f < hunt + 20 ? <Tag o={1 - ease(f, hunt + 8, 12)}>not to scale</Tag> : <Tag o={ease(f, hunt + 28, 12)}>now to scale</Tag>}
      <Tagged y={130} start={cue(s, 1, 'top triangle')} color={GREEN}>top: <Tex tex="DCP" size={50} /></Tagged>
      <Tagged x={PX + 350} y={130} start={cue(s, 1, 'bottom triangle')} color={VIO}>bottom: <Tex tex="ABP" size={50} /></Tagged>
      <Note y={225} start={ang}>parallel bases, equal angles</Note>
      <Eq y={294} parts={[[T`\triangle DCP \sim \triangle ABP`, cue(s, 2, 'similar')]]} />
      <Eq y={384} parts={[[T`12 = 2 \times 6`, cue(s, 3, 'twice')]]} />
      <Note y={470} start={cue(s, 3, 'so')}>bottom sides = 2 × top sides</Note>
      <Eq y={552} parts={[['1', cue(s, 4, 'one part'), AMB], [':', cue(s, 4, 'two parts')], ['2', cue(s, 4, 'two parts'), AMB], [T`\text{on each diagonal}`, cue(s, 4, 'two parts') + 4]]} />
      <Eq y={650} parts={[[`P\\text{ is }${cl(AMB, T`\dfrac{1}{3}`)}`, third], [T`\text{of the way down}`, cue(s, 5, 'way')]]} />
    </>
  );
};

const Sol1b: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const g = TRUE;
  const m = MM;
  const [A, B, C2, D, P, E, F] = [g.A, g.B, g.C, g.D, g.P, g.E, g.F].map(m);
  const sw = cue(s, 4, 'right side');
  const L = 1 - ease(f, sw - 4, 10); // the left triangles leave when the right side starts
  const [ep, small, d3] = [cue(s, 1, 'left piece'), cue(s, 1, 'smaller'), cue(s, 2, 'reaches')];
  const pf = cue(s, 4, 'same way');
  const eight = cue(s, 6, 'eight');
  const done = f >= eight;
  const end = lineEnd(s, 6);
  const edge = (w: string) => ease(f, cue(s, 0, w), 12) * (1 - ease(f, ep, 12));
  return (
    <>
      <Fig g={g} ef={0} eO={ease(f, ep, 8)} fO={ease(f, pf, 8)}
        under={<>
          <Tri pts={[A, B, D]} color={AMB} fill="rgba(245,159,10,0.16)" o={ease(f, cue(s, 0, 'big'), 12) * L} />
          <Tri pts={[D, E, P]} color={GREEN} fill="rgba(12,194,129,0.32)" o={ease(f, small, 12) * L} />
          <Tri pts={[A, B, C2]} color={AMB} fill="rgba(245,159,10,0.16)" o={ease(f, sw, 12)} />
          <Tri pts={[C2, P, F]} color={GREEN} fill="rgba(12,194,129,0.32)" o={ease(f, pf, 12)} />
        </>}>
        <Seg a={D} b={A} color={AMB} w={14} p={edge('left leg')} o={edge('left leg')} />
        <Seg a={A} b={B} color={AMB} w={14} p={edge('long base')} o={edge('long base')} />
        <Seg a={B} b={D} color={AMB} w={14} p={edge('one diagonal')} o={edge('one diagonal')} />
        <Seg a={D} b={P} color={AMB} w={14} p={ease(f, d3, 24)} o={L} />
        <Seg a={C2} b={P} color={AMB} w={14} p={ease(f, cue(s, 4, 'other diagonal'), 18)} o={1 - ease(f, cue(s, 5, 'four'), 10)} />
        <Seg a={E} b={P} color={GREEN} w={16} p={ease(f, ep, 16)} />
        <Seg a={P} b={F} color={GREEN} w={16} p={ease(f, pf, 16)} />
        <ParMark p={off(mid(E, P), 10, 0)} o={ease(f, cue(s, 1, 'parallel'), 8)} />
        <ParMark p={off(mid(A, B), 90, 0)} o={ease(f, cue(s, 1, 'parallel'), 8)} />
        <Dot p={P} />
        <Lbl p={off(mid(E, P), -36, -44)} text="4" color={GREEN} size={64} o={ease(f, cue(s, 3, 'four'), 8)} />
        <Lbl p={off(mid(P, F), 36, -44)} text="4" color={GREEN} size={64} o={ease(f, cue(s, 4, 'four'), 8)} />
        <Lbl p={off(P, 0, -58)} text="8" color={C.green} size={84} o={ease(f, eight, 6)} />
      </Fig>
      <Eq y={130} parts={[[`\\text{small} = ${cl(AMB, T`\dfrac{1}{3}`)}\\text{ of big}`, cue(s, 2, 'one third', 1)]]} size={56} />
      <Eq y={300} parts={[['EP =', cue(s, 3, 'one')], [T`\dfrac{1}{3} \times 12`, cue(s, 3, 'one')], ['=', cue(s, 3, 'four')], ['4', cue(s, 3, 'four'), GREEN]]} />
      <Eq y={460} parts={[['PF =', cue(s, 4, 'that piece')], ['4', cue(s, 4, 'four'), GREEN]]} />
      <Eq y={562} size={84} parts={[['4', cue(s, 5, 'four')], ['+', cue(s, 5, 'plus')], ['4', cue(s, 5, 'four', 1)], ['=', cue(s, 5, 'so')], [done ? '8' : T`\square`, cue(s, 5, 'so'), done ? C.green : C.ink]]} />
      <Chips x={1110} y={725} hit={eight} />
      <Chime at={end} />
      <Confetti x={1760} y={590} start={end} seed={11} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const g = TRUE;
  const m = MM;
  const bar = (y: number): [Pt, Pt] => [m([(1.5 * y) / 6, y]), m([12 - (4.5 * y) / 6, y])];
  const [g0, g1] = [cue(s, 1, 'six') + 14, cue(s, 1, 'twelve')];
  const st = cue(s, 2, 'legs');
  const back = cue(s, 3, 'crossing');
  const y = 6 - 6 * ease(f, g0, g1 - g0) * (1 - ease(f, st - 16, 16)) - 2 * ease(f, back + 8, 30);
  const [a, b] = bar(y);
  const steps = [cue(s, 2, 'equal steps'), cue(s, 2, 'steps') + 14];
  const bits = cue(s, 2, 'equal', 1);
  const stepO = ease(f, st, 8) * (1 - ease(f, back, 10));
  const third = cue(s, 3, 'one third', 1);
  const eight = cue(s, 5, 'eight');
  const w6 = cue(s, 1, 'six');
  const legs = ease(f, st, 10) * (1 - ease(f, back, 10));
  const card = cue(s, 6, 'when', 1);
  return (
    <>
      <Fig g={g} ef={0} pO={ease(f, back, 10)} dot={ease(f, back, 10)} eO={ease(f, eight, 8)} fO={ease(f, eight, 8)} diagO={0.12 + 0.88 * ease(f, back, 10)}>
        <Seg a={m(g.D)} b={m(g.A)} color={VIO} w={14} o={legs} />
        <Seg a={m(g.C)} b={m(g.B)} color={VIO} w={14} o={legs} />
        {/* two equal steps down: each bar is the one above plus the same extra bits */}
        {[4, 2].map((yy, i) => {
          const [p0, p1] = bar(yy);
          const [u0, u1] = bar(yy + 2);
          const o = ease(f, steps[i], 10) * stepO;
          const bo = ease(f, bits + i * 8, 8);
          return (
            <g key={yy} opacity={o}>
              <Seg a={p0} b={p1} color={AMB} w={12} />
              <Seg a={u0} b={[u0[0], p0[1]]} color={C.muted} w={4} dash="10 8" o={bo} />
              <Seg a={u1} b={[u1[0], p1[1]]} color={C.muted} w={4} dash="10 8" o={bo} />
              <Seg a={p0} b={[u0[0], p0[1]]} color={RED} w={18} o={bo} />
              <Seg a={[u1[0], p1[1]]} b={p1} color={RED} w={18} o={bo} />
            </g>
          );
        })}
        <Seg a={a} b={b} color={y < 4.01 && f > eight ? GREEN : AMB} w={14} o={ease(f, cue(s, 0, 'width'), 10)} />
        <Dot p={m(g.P)} o={ease(f, back, 10)} />
        <HArrow m={m} h={6} o={ease(f, cue(s, 3, 'down', 1) - 20, 10)} ticks={[{ y: 4, color: AMB, o: ease(f, third, 8) }]} />
        <Lbl p={off(m(g.P), 0, -58)} text="8" color={C.green} size={84} o={ease(f, eight, 8)} />
      </Fig>
      <div style={{ position: 'absolute', left: AX + 32, top: m([0, 4])[1] - 66, ...fadeUp(f, third) }}><Tex tex={T`\dfrac{1}{3}`} size={56} color={AMB} /></div>
      <Eq x={PXA} y={125} parts={[[T`\text{top width} = 6`, w6]]} />
      <Eq x={PXA} y={200} parts={[[T`\text{bottom width} = 12`, g1]]} />
      <Note x={PXA} y={282} start={cue(s, 1, 'grows')} color={VIO}>grows at a steady rate</Note>
      <div style={{ opacity: 1 - ease(f, s.lines[4].from, 10) }}>
      <Note x={PXA} y={342} start={steps[0]}>equal steps down,</Note>
      <Note x={PXA} y={398} start={bits} color={RED}>equal bits of width</Note>
      </div>
      <Note x={PXA} y={336} start={cue(s, 4, 'six', 1)} color={VIO}>growth: 12 − 6 = 6</Note>
      <Eq x={PXA} y={418} parts={[['6', cue(s, 4, 'six')], ['+', cue(s, 4, 'plus')], [T`\dfrac{1}{3}`, cue(s, 4, 'one third'), AMB], [T`\times\, 6`, cue(s, 4, 'six', 1)]]} />
      <Eq x={PXA} y={572} parts={[['6', cue(s, 5, 'six')], ['+', cue(s, 5, 'plus')], ['2', cue(s, 5, 'two')], ['=', cue(s, 5, 'eight')], ['8', cue(s, 5, 'eight'), C.green]]} />
      <div style={{ position: 'absolute', left: PXA - 20, top: 670, width: 690, boxSizing: 'border-box', background: C.card, borderLeft: `12px solid ${VIO}`, borderRadius: 20, padding: '4px 22px', fontSize: 48, lineHeight: 1.2, fontWeight: 800, ...fadeUp(f, card) }}>
        <span style={{ color: VIO }}>Pick this when</span> you know how far down the line sits
      </div>
    </>
  );
};

// ---- traps: one big figure, the four wrong choices listed on the right ----
const TRAPS: { v: string; a: React.ReactNode; b: React.ReactNode }[] = [
  { v: '9', a: 'the midsegment:', b: 'halfway down, not 1/3' },
  { v: '4', a: 'half of the segment:', b: 'only the left piece' },
  { v: '12', a: 'the bottom side:', b: 'the segment is shorter' },
  { v: '18', a: 'both bases added:', b: 'longer than the bottom' },
];

const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const g = TRUE;
  const m = MM;
  const [t9, t4, t12, t18] = [cue(s, 1, 'nine'), cue(s, 4, 'four'), cue(s, 5, 'twelve'), cue(s, 6, 'eighteen')];
  const from = [t9, t4, t12, t18];
  const second = [cue(s, 2, 'halfway'), cue(s, 4, 'left piece'), cue(s, 5, 'so'), cue(s, 6, 'even')];
  const first = [cue(s, 1, 'midsegment'), cue(s, 4, 'half'), cue(s, 5, 'bottom side'), cue(s, 6, 'two parallel')];
  const strike = [cue(s, 3, 'only'), cue(s, 4, 'stopped'), cue(s, 5, 'shorter'), cue(s, 6, 'longer')];
  const during = (a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b - 8, 8));
  const midO = during(first[0], t4);
  const half = during(cue(s, 2, 'halfway'), t4);
  const third = during(cue(s, 3, 'one third'), t4);
  const four = during(cue(s, 4, 'left piece'), t12);
  const right = during(cue(s, 4, 'right piece'), t12);
  const bot = during(first[2], t18);
  const higher = f >= cue(s, 3, 'e') && f < t4 ? ease(f, cue(s, 3, 'e'), 8) : 0;
  const bars = ease(f, t18, 12);
  const wrong = cue(s, 0, 'each');
  const BX = 110;
  const K = 50;
  const Bar: React.FC<{ x: number; y: number; n: number; color: string; label: string; o: number }> = ({ x, y, n, color, label, o }) => (
    <g opacity={o}>
      <rect x={x} y={y} width={n * K} height={84} rx={14} fill={color} stroke={C.bg} strokeWidth={4} />
      <Lbl p={[x + (n * K) / 2, y + 44]} text={label} color="#fff" halo={color} />
    </g>
  );
  return (
    <>
      <div style={{ opacity: 1 - bars }}>
        <Fig g={g} efO={1 - 0.75 * four} pO={1 - midO}>
          <Seg a={m(g.E)} b={m(g.F)} color={GREEN} w={18} o={higher} />
          <Seg a={m(g.ML)} b={m(g.MR)} color={RED} w={9} dash="18 12" o={midO} />
          <Dot p={m(g.ML)} color={RED} o={during(cue(s, 2, 'middles'), t4)} />
          <Dot p={m(g.MR)} color={RED} o={during(cue(s, 2, 'middles'), t4)} />
          <Lbl p={off(mid(m(g.ML), m(g.MR)), 0, 44)} text="9" color={RED} size={64} o={midO} />
          <HArrow m={m} h={6} o={half} ticks={[{ y: 3, color: RED, o: 1 }, { y: 4, color: GREEN, o: third }]} />
          <Seg a={m(g.E)} b={m(g.P)} color={GREEN} w={18} o={four} />
          <Seg a={m(g.P)} b={m(g.F)} color={GREEN} w={18} p={ease(f, cue(s, 4, 'right piece'), 14)} o={right} />
          <Dot p={m(g.P)} />
          <Lbl p={off(mid(m(g.E), m(g.P)), -36, -44)} text="4" color={RED} size={64} o={four} />
          <Lbl p={off(mid(m(g.P), m(g.F)), 36, -44)} text="+ 4" color={GREEN} size={64} o={right} />
          <Lbl p={off(m(g.E), -44, -6)} text="E" color={GREEN} o={four} />
          <Lbl p={off(m(g.F), 44, -6)} text="F" color={GREEN} o={four} />
          <Seg a={m(g.A)} b={m(g.B)} color={RED} w={16} o={bot} />
        </Fig>
      </div>
      <div style={{ position: 'absolute', left: AX + 28, top: m([0, 3])[1] - 8, opacity: half }}><Tex tex={T`\dfrac{1}{2}`} size={50} color={RED} /></div>
      <div style={{ position: 'absolute', left: AX + 28, top: m([0, 4])[1] - 114, opacity: third }}><Tex tex={T`\dfrac{1}{3}`} size={50} color={GREEN} /></div>
      <Stage>
        <Bar x={BX} y={230} n={6} color={VIO} label="6" o={ease(f, first[3], 10)} />
        <Bar x={BX + 6 * K} y={230} n={12} color={VIO} label="12" o={ease(f, first[3] + 8, 10)} />
        <Lbl p={[BX + 9 * K, 366]} text="6 + 12 = 18" color={RED} size={60} o={ease(f, cue(s, 6, 'added'), 10)} />
        <Bar x={BX} y={450} n={12} color={C.ink} label="bottom side 12" o={ease(f, second[3], 10)} />
        <Bar x={BX} y={590} n={8} color={GREEN} label="segment EF" o={ease(f, second[3] + 10, 10)} />
      </Stage>
      {TRAPS.map((t, i) => {
        const on = ease(f, from[i], 10);
        return (
          <div key={t.v} style={{ position: 'absolute', left: PXA - 30, top: 125 + i * 180, width: 700, height: 164, boxSizing: 'border-box', background: C.card, borderRadius: 24, border: `5px solid ${on > 0.5 ? RED : C.line}`, ...fadeUp(f, wrong + i * 5) }}>
            <div style={{ position: 'absolute', left: 6, width: 124, top: 34, textAlign: 'center', fontSize: 70, lineHeight: '84px', fontWeight: 900, color: RED }}>{t.v}</div>
            <svg width={124} height={150} style={{ position: 'absolute', left: 6, top: 0 }}><XMark at={[62, 77]} size={84} opacity={0.75 * ease(f, strike[i], 8)} /></svg>
            <div style={{ position: 'absolute', left: 136, top: 14, fontSize: 48, lineHeight: '62px', fontWeight: 800, whiteSpace: 'nowrap' }}>
              <div style={fadeUp(f, first[i])}>{t.a}</div>
              <div style={{ color: RED, ...fadeUp(f, second[i]) }}>{t.b}</div>
            </div>
          </div>
        );
      })}
    </>
  );
};

// ---- variant ----
const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig g={VOFF} m={VM} names={false} top="20" bot="30" body={ease(f, 0, 22)} par={ease(f, cue(s, 0, 'parallel'), 8)} topO={ease(f, cue(s, 0, 'twenty'), 8)} botO={ease(f, cue(s, 0, 'thirty'), 8)}
        diags={ease(f, cue(s, 1, 'diagonals\''), 14)} dot={pop(f, cue(s, 1, 'crossing'))} ef={ease(f, cue(s, 1, 'segment'), 24)} q={ease(f, cue(s, 2, 'how'), 8)} />
      <Tag o={ease(f, 10, 10)}>not to scale</Tag>
      <Tagged x={1110} y={125} start={cue(s, 0, 'your')} color={VIO}>Your turn!</Tagged>
      <PCard y={225} start={cue(s, 0, 'a')}>
        A trapezoid has parallel bases of <b>20</b> and <b>30</b>. A segment runs parallel to the bases, through the diagonals&apos; crossing point, from leg to leg. <b>How long is that segment?</b>
      </PCard>
    </>
  );
};

const Pause2: SceneComponent = ({ scene: s }) => (
  <>
    <Fig g={VOFF} m={VM} names={false} top="20" bot="30" par={1} q={1} />
    <Tag>not to scale</Tag>
    <PCard>Bases <b>20</b> and <b>30</b>. A parallel segment goes through the crossing point. <b>How long is it?</b></PCard>
    <Ring s={s} x={1495} y={625} />
  </>
);

const VSol: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const g = vari(ease(f, 6, 40));
  const m = VM;
  const [A, B, C2, D, P, E, F] = [g.A, g.B, g.C, g.D, g.P, g.E, g.F].map(m);
  const two = ease(f, cue(s, 0, 'two'), 8);
  const three = ease(f, cue(s, 0, 'three'), 8);
  const fifths = cue(s, 1, 'two fifths');
  const gone = 1 - ease(f, cue(s, 2, 'left piece'), 10);
  const midF = cue(s, 5, 'twenty five');
  const r = cue(s, 4, 'twenty four');
  const done = f >= r;
  const end = lineEnd(s, 4);
  return (
    <>
      <Fig g={g} m={m} names={false} top="20" bot="30" par={1}>
        <Seg a={m(g.ML)} b={m(g.MR)} color={RED} w={9} dash="18 12" o={ease(f, cue(s, 5, 'midsegment'), 10)} />
        <Seg a={D} b={P} color={AMB} w={14} p={ease(f, fifths, 16)} o={gone} />
        <Seg a={C2} b={P} color={AMB} w={14} p={ease(f, fifths, 16)} o={gone} />
        <Lbl p={off(mid(D, P), -20, 38)} text="2" color={AMB} o={two * gone} />
        <Lbl p={off(mid(C2, P), 20, 38)} text="2" color={AMB} o={two * gone} />
        <Lbl p={off(mid(A, P), -22, -36)} text="3" color={AMB} o={three * gone} />
        <Lbl p={off(mid(B, P), 22, -36)} text="3" color={AMB} o={three * gone} />
        <Seg a={E} b={P} color={GREEN} w={18} p={ease(f, cue(s, 2, 'left piece'), 14)} />
        <Seg a={P} b={F} color={GREEN} w={18} p={ease(f, cue(s, 2, 'right piece'), 14)} />
        <Dot p={P} />
        <Lbl p={off(mid(E, P), -60, -44)} text="12" color={GREEN} size={64} o={ease(f, cue(s, 2, 'twelve'), 8)} />
        <Lbl p={off(mid(P, F), 60, -44)} text="12" color={GREEN} size={64} o={ease(f, cue(s, 2, 'twelve', 1), 8)} />
        <Lbl p={off(P, 0, -62)} text="24" color={C.green} size={80} o={ease(f, r, 6)} />
        <Lbl p={off(mid(m(g.ML), m(g.MR)), 0, 48)} text="25" color={RED} size={64} o={ease(f, cue(s, 5, 'midsegment'), 10)} />
      </Fig>
      {f < 26 ? <Tag o={1 - ease(f, 14, 12)}>not to scale</Tag> : <Tag o={ease(f, 34, 12)}>now to scale</Tag>}
      <Eq y={130} parts={[['20', cue(s, 0, 'twenty')], [': 30', cue(s, 0, 'thirty')], ['=', cue(s, 0, 'two')], ['2', cue(s, 0, 'two'), AMB], [':', cue(s, 0, 'three')], ['3', cue(s, 0, 'three'), AMB]]} />
      <Note x={PX + 490} y={138} start={cue(s, 0, 'five parts')} color={AMB}>5 parts</Note>
      <Eq y={225} parts={[[cl(AMB, T`\dfrac{2}{5}`), fifths], [T`\text{of the way down}`, cue(s, 1, 'way')]]} />
      <Eq y={414} parts={[[T`\dfrac{2}{5} \times 30`, cue(s, 2, 'two fifths')], ['=', cue(s, 2, 'twelve')], ['12', cue(s, 2, 'twelve'), GREEN]]} />
      <Eq y={590} size={84} parts={[['12', cue(s, 3, 'twelve')], ['+', cue(s, 3, 'plus')], ['12', cue(s, 3, 'twelve', 1)], ['=', cue(s, 3, 'so')], [done ? '24' : T`\square`, cue(s, 3, 'so'), done ? C.green : C.ink]]} />
      <Note y={738} start={midF} color={RED} size={52}>25 is the midsegment, a trap</Note>
      <Chime at={end} />
      <Confetti x={1790} y={470} start={end} seed={21} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const g = TRUE;
  const m = MM;
  const [A, B, C2, D, P, E, F] = [g.A, g.B, g.C, g.D, g.P, g.E, g.F].map(m);
  const r = ease(f, cue(s, 0, 'same ratio'), 10);
  const sim = ease(f, cue(s, 1, 'similar triangles'), 10);
  const card = (i: number, start: number, color: string, body: React.ReactNode) => (
    <div style={{ position: 'absolute', left: 1130, top: 170 + i * 300, width: 750, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 34px', borderLeft: `14px solid ${color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 50, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, start) }}>{body}</div>
  );
  return (
    <>
      <Fig g={g} efO={sim} under={<><Tri pts={[D, E, P]} color={GREEN} fill="rgba(12,194,129,0.28)" o={sim} /><Tri pts={[C2, P, F]} color={GREEN} fill="rgba(12,194,129,0.28)" o={sim} /></>}>
        <Lbl p={off(mid(A, P), -26, -36)} text="2" color={AMB} o={r} />
        <Lbl p={off(mid(B, P), 26, -36)} text="2" color={AMB} o={r} />
        <Lbl p={off(mid(D, P), 26, -34)} text="1" color={AMB} o={r} />
        <Lbl p={off(mid(C2, P), -26, -34)} text="1" color={AMB} o={r} />
      </Fig>
      {card(0, cue(s, 0, 'the'), AMB, 'The diagonals cut each other in the same ratio as the bases.')}
      {card(1, cue(s, 1, 'that'), GREEN, 'The ratio tells where they cross. Similar triangles give each piece.')}
      <SignOff start={cue(s, 2, 'next')} text="Look for the hidden triangles!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause, sol1: Sol1, sol1b: Sol1b, sol2: Sol2, traps: Traps,
  variant: Variant, try2: Pause2, 'variant-sol': VSol, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: the off-scale trapezoid, no answer.
export const Thumb: React.FC = () => {
  const m = mk(35, 490, 51);
  const g = OFF;
  const p = (q: Pt) => m(q);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Find the', 'Green', <span key="n" style={{ color: RED }}>Line</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <path d={pathOf([g.A, g.B, g.C, g.D].map(p))} fill="rgba(60,131,246,0.1)" stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
        <Seg a={p(g.A)} b={p(g.C)} color={VIO} w={9} />
        <Seg a={p(g.B)} b={p(g.D)} color={VIO} w={9} />
        <Seg a={p(g.E)} b={p(g.F)} color={GREEN} w={18} />
        <Dot p={p(g.P)} r={16} />
        <Lbl p={off(mid(p(g.D), p(g.C)), 0, -56)} text="6" size={88} />
        <Lbl p={off(mid(p(g.A), p(g.B)), 0, 66)} text="12" size={88} />
        <Lbl p={off(p(g.F), 62, -20)} text="?" color={GREEN} size={110} />
      </svg>
    </ThumbFrame>
  );
};
