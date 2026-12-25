import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import type { Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-equal-perimeter-cut';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // top walk
const PUR = C.violet; // bottom walk
const RED = C.red;
const AMB = C.amber;
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const poly = (ps: Pt[]) => ps.map((q) => q.join(',')).join(' ');
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- geometry (px, y down) ----------
type G = { A: Pt; B: Pt; C: Pt; lab: [string, string, string] };
// the bank's triangle 10 : 15 : 20 (40 px per unit of 2)
const MAIN: G = { A: [385, 410], B: [110, 700], C: [910, 700], lab: ['10', '15', '20'] };
// variant 17, 19, 12 (tall)
const VAR: G = { A: [380, 228], B: [290, 730], C: [650, 730], lab: ['17', '19', '12'] };
const K_OFF = 0.58; // off-scale cut
const K_TRUE = 0.9;
const cutAt = (g: G, k: number) => ({ D: lerp(g.A, g.B, k), E: lerp(g.A, g.C, k) });

// ---------- drawing helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 12, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} stroke="#fff" strokeWidth={3} />);

const unit = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};

/** Angle arc at v between the rays to a and b. */
const Ang: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; color: string; o: number }> = ({ v, a, b, r = 50, color, o }) => {
  if (o <= 0) return null;
  const u1 = unit(v, a);
  const u2 = unit(v, b);
  const p0: Pt = [v[0] + u1[0] * r, v[1] + u1[1] * r];
  const p1: Pt = [v[0] + u2[0] * r, v[1] + u2[1] * r];
  const sweep = u1[0] * u2[1] - u1[1] * u2[0] > 0 ? 1 : 0;
  return <path d={`M ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 ${sweep} ${p1[0]} ${p1[1]}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" opacity={o} />;
};

/** Parallel chevrons on a horizontal segment. */
const Par: React.FC<{ p: Pt; o: number }> = ({ p, o }) =>
  o <= 0 ? null : <path d={`M ${p[0] - 8} ${p[1] - 20} L ${p[0] + 10} ${p[1]} L ${p[0] - 8} ${p[1] + 20} M ${p[0] - 30} ${p[1] - 20} L ${p[0] - 12} ${p[1]} L ${p[0] - 30} ${p[1] + 20}`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

/** Partial stroke along a polyline, p = 0..1 */
const Trace: React.FC<{ pts: Pt[]; color: string; p: number; w?: number }> = ({ pts, color, p, w = 14 }) =>
  p <= 0 ? null : <polyline points={poly(pts)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} opacity={0.9} />;

const along = (pts: Pt[], p: number): Pt => {
  const ls = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  let d = Math.min(Math.max(p, 0), 1) * ls.reduce((s, x) => s + x, 0);
  for (let i = 0; i < ls.length; i++) {
    if (d <= ls[i]) return lerp(pts[i], pts[i + 1], d / ls[i]);
    d -= ls[i];
  }
  return pts[pts.length - 1];
};

/** A side's length, set outside the triangle on a thin bracket. */
const SideLbl: React.FC<{ a: Pt; b: Pt; third: Pt; text: string; o: number; f?: number }> = ({ a, b, third, text, o, f = 0.5 }) => {
  if (o <= 0) return null;
  const m = lerp(a, b, f);
  let n: Pt = [-(b[1] - a[1]), b[0] - a[0]];
  const l = Math.hypot(n[0], n[1]);
  n = [n[0] / l, n[1] / l];
  if ((third[0] - m[0]) * n[0] + (third[1] - m[1]) * n[1] > 0) n = [-n[0], -n[1]];
  const o1: Pt = [a[0] + n[0] * 30, a[1] + n[1] * 30];
  const o2: Pt = [b[0] + n[0] * 30, b[1] + n[1] * 30];
  return (
    <g opacity={o}>
      <Seg a={o1} b={o2} color={C.muted} w={4} />
      <Seg a={o1} b={[o1[0] - n[0] * 14, o1[1] - n[1] * 14]} color={C.muted} w={4} />
      <Seg a={o2} b={[o2[0] - n[0] * 14, o2[1] - n[1] * 14]} color={C.muted} w={4} />
      <Lbl p={[m[0] + n[0] * 76, m[1] + n[1] * 76]} text={text} />
    </g>
  );
};

/** Point p on side a-b, pushed 80 px past the bracket along the outward normal. */
const out = (p: Pt, a: Pt, b: Pt, third: Pt, d: number): Pt => {
  let n: Pt = [-(b[1] - a[1]), b[0] - a[0]];
  const l = Math.hypot(n[0], n[1]);
  n = [n[0] / l, n[1] / l];
  if ((third[0] - p[0]) * n[0] + (third[1] - p[1]) * n[1] > 0) n = [-n[0], -n[1]];
  return [p[0] + n[0] * d, p[1] + n[1] * d];
};

type SegId = 'AD' | 'AE' | 'DE' | 'DB' | 'BC' | 'CE';
type FigP = {
  g?: G; k?: number; top?: number; bot?: number; part?: number; lift?: number; lab?: number; de?: number; deT?: string; deQ?: number;
  par?: number; pts?: number; seg?: Partial<Record<SegId, number>>; outline?: number; marks?: number; ac?: number;
  t1?: number; t2?: number; dots?: boolean; children?: React.ReactNode;
};
const Fig: React.FC<FigP> = ({ g = MAIN, k = K_OFF, top = 0.22, bot = 0.22, part = 0, lift = 0, lab = 1, de = 1, deT = 'DE', deQ = 0, par = 0, pts = 1, seg = {}, outline = 0, marks = 0, ac = 0, t1 = 0, t2 = 0, dots = false, children }) => {
  const { A, B, C: Cc } = g;
  const { D, E } = cutAt(g, k);
  const up = part + lift;
  const sh = (p: Pt): Pt => [p[0], p[1] - up];
  const hl = (id: SegId) => seg[id] ?? 0;
  const topPath: Pt[] = [A, D, E, A];
  const botPath: Pt[] = [D, B, Cc, E, D];
  return (
    <g>
      <polygon points={poly([D, B, Cc, E])} fill={PUR} fillOpacity={bot * de} />
      <g transform={`translate(0 ${-up})`}>
        <polygon points={poly([A, D, E])} fill={GRN} fillOpacity={top * de} />
      </g>
      {outline > 0 && <polyline points={poly([B, A, Cc, B])} fill="none" stroke={AMB} strokeWidth={40} strokeLinejoin="round" strokeLinecap="round" opacity={0.5 * outline} />}
      <polygon points={poly([A, B, Cc])} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      {de > 0 && <Seg a={D} b={E} color={C.ink} w={8} o={de} />}
      {ac > 0 && <Seg a={A} b={Cc} color={AMB} w={18} o={ac} />}
      {hl('AD') > 0 && <Seg a={A} b={D} color={GRN} w={18} o={hl('AD')} />}
      {hl('AE') > 0 && <Seg a={A} b={E} color={GRN} w={18} o={hl('AE')} />}
      {hl('DB') > 0 && <Seg a={D} b={B} color={PUR} w={18} o={hl('DB')} />}
      {hl('CE') > 0 && <Seg a={Cc} b={E} color={PUR} w={18} o={hl('CE')} />}
      {hl('BC') > 0 && <Seg a={B} b={Cc} color={PUR} w={18} o={hl('BC')} />}
      {hl('DE') > 0 && (
        <>
          <Seg a={D} b={E} color={GRN} w={18} o={hl('DE')} />
          <Seg a={D} b={E} color={PUR} w={18} o={hl('DE')} dash="26 26" />
        </>
      )}
      <Trace pts={topPath} color={GRN} p={t1} />
      <Trace pts={botPath} color={PUR} p={t2} />
      {dots && t1 > 0 && t1 < 1 && <Dot p={along(topPath, t1)} color={GRN} r={20} />}
      {dots && t2 > 0 && t2 < 1 && <Dot p={along(botPath, t2)} color={PUR} r={20} />}
      <Par p={lerp(D, E, 0.35)} o={par} />
      <Par p={lerp(B, Cc, 0.35)} o={par} />
      <Ang v={D} a={E} b={A} color={C.blue} o={marks} />
      <Ang v={B} a={Cc} b={A} color={C.blue} o={marks} />
      <Ang v={E} a={D} b={A} color={AMB} o={marks} />
      <Ang v={Cc} a={B} b={A} color={AMB} o={marks} />
      <Lbl p={[A[0], A[1] - 58 - up]} text="A" />
      <Lbl p={[B[0] - 44, B[1] + 40]} text="B" />
      <Lbl p={[Cc[0] + 44, Cc[1] + 40]} text="C" />
      <Dot p={D} color={C.ink} r={10} o={pts * de} />
      <Dot p={E} color={C.ink} r={10} o={pts * de} />
      <Lbl p={[lerp(D, E, 0.5)[0], D[1] + (g === VAR ? 52 : -44)]} text={deT} color={deT === '18' || deT === '8' ? C.green : C.ink} o={de * (1 - deQ)} />
      <Lbl p={[lerp(D, E, 0.5)[0], D[1] + (g === VAR ? 56 : -52)]} text="?" color={RED} size={90} o={deQ} />
      <SideLbl a={B} b={A} third={Cc} text={g.lab[0]} o={lab} f={0.78} />
      <SideLbl a={A} b={Cc} third={B} text={g.lab[1]} o={lab} f={0.22} />
      <SideLbl a={B} b={Cc} third={A} text={g.lab[2]} o={lab} />
      <Lbl p={out(D, A, B, Cc, 80)} text="D" o={pts} />
      <Lbl p={out(E, A, Cc, B, 80)} text="E" o={pts} />
      {children}
    </g>
  );
};

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; out?: number }> = ({ y, tex, start, x = 1000, size = 56, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Lead: React.FC<{ y: number; x?: number; color?: string; start: number; out?: number; size?: number; children: React.ReactNode }> = ({ y, x = 1000, color = PUR, start, out, size = 52, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return <Text x={x} y={y} w={870} size={size} weight={900} color={color} style={{ ...s, opacity: o }}>{children}</Text>;
};

const Chip: React.FC<{ x: number; y: number; color: string; start: number; out?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, start, out, size = 42, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <Pill x={x} y={y} color={color} style={{ ...s, opacity: (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10)), fontSize: size, whiteSpace: 'nowrap' }}>
      {children}
    </Pill>
  );
};

/** A labelled box in a walk row. */
const Box: React.FC<{ x: number; y: number; w?: number; color: string; start: number; out?: number; cross?: number; size?: number; children: React.ReactNode }> = ({ x, y, w = 190, color, start, out, cross = 0, size = 52, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 90, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 22, background: color, color: '#fff', fontSize: size, fontWeight: 900, ...s, opacity: o * (1 - 0.5 * cross) }}>
      {children}
      {cross > 0 && <div style={{ position: 'absolute', left: 10, right: 10, top: 40, height: 10, borderRadius: 5, background: RED, transform: `scaleX(${cross})`, transformOrigin: 'left' }} />}
    </div>
  );
};

const CH = ['10', '12', '15', '16', '18'];
const Chs: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number }> = ({ x, y, start, hl = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH.map((c, i) => {
        const on = i === 4 && hl > 0;
        return (
          <div key={c} style={{ position: 'absolute', left: x + i * 170, top: y, ...fadeUp(f, start(i), 10), background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 18px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </>
  );
};

const Tag: React.FC<{ start: number; text?: string }> = ({ start, text = 'not drawn to scale' }) => <Chip x={110} y={190} color={RED} start={start} size={44}>{text}</Chip>;

const QCard: React.FC<{ f: number; m: number[]; v?: boolean }> = ({ f, m, v }) => {
  const q = (s: string) => <Tex tex={s} size={40} />;
  const hi = (on: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px' });
  return (
    <div style={{ position: 'absolute', left: 1000, top: 115, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '24px 40px', fontSize: 40, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
      {v ? (
        <>
          <span style={hi(m[0])}>Now {q('AB = 17')}, {q('AC = 19')} and {q('BC = 12')}.</span>{' '}
          <span style={hi(m[1])}>{q('DE')} is parallel to {q('BC')} again, and the perimeters are equal. {q('DE = ?')}</span>
        </>
      ) : (
        <>
          <span style={hi(m[0])}>Triangle {q('ABC')} has {q('AB = 10')}, {q('AC = 15')} and {q('BC = 20')}.</span>{' '}
          <span style={hi(m[1])}>A segment {q('DE')} parallel to {q('BC')}, with {q('D')} on {q('AB')} and {q('E')} on {q('AC')},</span>{' '}
          <span style={hi(m[2])}>cuts the triangle into triangle {q('ADE')} and quadrilateral {q('DBCE')} with equal perimeters.</span>{' '}
          <span style={hi(m[3])}>The figure is not drawn to scale. What is {q('DE')}?</span>
        </>
      )}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const de = ease(f, 14, 14);
  const glow = 0.4 * pulse(f, 26, 50);
  return (
    <>
      <Stage>
        <Fig k={K_OFF} de={de} top={0.22 + glow} bot={0.22 + glow} pts={0} lab={1} />
      </Stage>
      <Lead y={250} color={C.ink} size={76} start={at(scene, 0, 0.05)}>One cut. Two pieces.</Lead>
      <Lead y={370} color={PUR} size={64} start={at(scene, 0, 0.35)}>Equal perimeters.</Lead>
      <Chip x={1000} y={520} color={RED} start={at(scene, 0, 0.6)} size={56}>How long is the cut?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lab = ease(f, at(scene, 1, 0.5), 10);
  const de = ease(f, at(scene, 2, 0.15), 12);
  const par = ease(f, at(scene, 2, 0.6), 10);
  const t1 = ease(f, at(scene, 3, 0.1), 40);
  const t2 = ease(f, at(scene, 3, 0.45), 40);
  const done = ease(f, at(scene, 4, 0.0), 12);
  const name = ease(f, at(scene, 0, 0.05), 12) * (1 - ease(f, at(scene, 1, 0), 8));
  return (
    <>
      <Stage>
        <Fig k={K_OFF} lab={lab} de={de} par={par} t1={t1 * (1 - done)} t2={t2 * (1 - done)} deQ={ease(f, at(scene, 4, 0.5), 10)} pts={de} dots={false} />
      </Stage>
      <QCard f={f} m={[at(scene, 1, 0.1), at(scene, 2, 0.1), at(scene, 3, 0.1), at(scene, 4, 0.1)]} />
      <Tag start={at(scene, 4, 0.25)} />
      <Chs x={1000} y={640} start={(i) => at(scene, 5, 0.12 + i * 0.15)} />
      <div style={{ position: 'absolute', left: 1000, top: 730, width: 880, textAlign: 'center', opacity: name }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 80, color: C.violet }}>Vantee</div>
        <div style={{ fontSize: 40, fontWeight: 700, color: C.muted, marginTop: -4 }}>your math tutor</div>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = ease(f, at(scene, 0, 0.2), 55);
  const t2 = ease(f, at(scene, 0, 0.55), 55);
  const gl = pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.9));
  return (
    <>
      <Stage>
        <Fig k={K_OFF} t1={t1} t2={t2} dots seg={{ DE: gl }} deQ={ease(f, at(scene, 1, 0.1), 10)} />
      </Stage>
      <Tag start={0} />
      <Lead y={125} color={C.ink} size={56} start={at(scene, 0, 0.05)} x={1000}>perimeter = the walk around</Lead>
      <Lead y={240} color={GRN} size={52} start={at(scene, 0, 0.25)}>top triangle</Lead>
      <Lead y={320} color={PUR} size={52} start={at(scene, 0, 0.6)}>bottom piece</Lead>
      <Chip x={1000} y={450} color={C.ink} start={at(scene, 0, 0.8)} size={48}>both walks are equally long</Chip>
      <Lead y={600} color={RED} size={64} start={at(scene, 1, 0.15)}>DE = ?</Lead>
    </>
  );
};

const PauseQ: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: 'absolute', left: 1000, top: 655, width: 880, textAlign: 'center', color: C.violet, whiteSpace: 'nowrap', ...fadeUp(f, 6) }}>
    <Tex tex={`DE \\parallel BC,\\ \\text{equal perimeters.}\\ DE = ?`} size={42} />
  </div>
);

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig k={K_OFF} deQ={1} par={1} />
      </Stage>
      <Tag start={0} />
      <Countdown scene={scene} seconds={5} x={1440} y={385} tick={TICK} />
      <PauseQ f={f} />
      <Chs x={1000} y={745} start={() => 0} />
    </>
  );
};

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 1000;
  const step = 214;
  const dOut = at(scene, 3, 0.5);
  const dCross = ease(f, at(scene, 3, 0.15), 12);
  const topSeg = (i: number) => (i === 0 ? 'AD' : i === 1 ? 'AE' : 'DE') as SegId;
  const botSeg = (i: number) => (['DB', 'BC', 'CE', 'DE'][i]) as SegId;
  const deHi = pulse(f, at(scene, 2, 0.6), at(scene, 3, 0.1)) * 0 + ease(f, at(scene, 1, 0.5), 10) * (1 - ease(f, dOut, 10));
  const seg: Partial<Record<SegId, number>> = {
    AD: ease(f, at(scene, 1, 0.25), 10),
    AE: ease(f, at(scene, 1, 0.5), 10),
    DE: deHi,
    DB: ease(f, at(scene, 2, 0.2), 10),
    BC: ease(f, at(scene, 2, 0.4), 10),
    CE: ease(f, at(scene, 2, 0.6), 10),
  };
  void topSeg;
  void botSeg;
  const outline = ease(f, at(scene, 5, 0.1), 14);
  return (
    <>
      <Stage>
        <Fig k={K_OFF} seg={seg} outline={outline} />
      </Stage>
      {/* top walk */}
      <Box x={x0} y={110} color={GRN} start={at(scene, 1, 0.25)}>AD</Box>
      <Box x={x0 + step} y={110} color={GRN} start={at(scene, 1, 0.5)}>AE</Box>
      <Box x={x0 + 2 * step} y={110} color={GRN} start={at(scene, 1, 0.7)} out={dOut} cross={dCross}>DE</Box>
      {/* bottom walk */}
      <Box x={x0} y={230} color={PUR} start={at(scene, 2, 0.2)}>DB</Box>
      <Box x={x0 + step} y={230} color={PUR} start={at(scene, 2, 0.4)}>BC</Box>
      <Box x={x0 + 2 * step} y={230} color={PUR} start={at(scene, 2, 0.55)}>CE</Box>
      <Box x={x0 + 3 * step} y={230} color={PUR} start={at(scene, 2, 0.75)} out={dOut} cross={dCross}>DE</Box>
      <Eq y={380} start={at(scene, 4, 0.2)} tex={`AD + AE = DB + BC + CE`} size={50} />
      <Eq y={490} start={at(scene, 5, 0.3)} tex={`10 + 15 + 20 = 45`} size={62} />
      <div style={{ position: 'absolute', left: x0, top: 620, width: 840, height: 80, borderRadius: 20, background: AMB, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, at(scene, 6, 0.1)), opacity: (fadeUp(f, at(scene, 6, 0.1)).opacity as number) * (1 - ease(f, at(scene, 6, 0.45), 8)) }}>45</div>
      <Box x={x0} y={620} w={410} color={GRN} start={at(scene, 6, 0.5)} size={56}>22½</Box>
      <Box x={x0 + 430} y={620} w={410} color={PUR} start={at(scene, 6, 0.5)} size={56}>22½</Box>
    </>
  );
};

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slide = ease(f, at(scene, 2, 0.45), 45);
  const k = K_OFF + (K_TRUE - K_OFF) * slide;
  const glow = 0.4 * pulse(f, at(scene, 2, 0.1), at(scene, 2, 0.4));
  const marks = ease(f, at(scene, 2, 0.15), 12);
  const par = ease(f, at(scene, 2, 0.05), 10);
  const cells = Array.from({ length: 10 }, (_, i) => ease(f, at(scene, 3, 0.45 + i * 0.04), 10));
  const hl = ease(f, at(scene, 4, 0.45), 6);
  return (
    <>
      <Stage>
        <Fig k={k} top={0.22 + glow} bot={0.22 + glow} marks={marks} par={par} deT={hl > 0.5 ? '18' : 'DE'} />
      </Stage>
      <Eq y={120} start={1} tex={`AD + AE = 22\\tfrac{1}{2}`} size={54} out={at(scene, 3, 0.0)} />
      <Eq y={200} start={at(scene, 0, 0.45)} tex={`AB + AC = 10 + 15 = 25`} size={54} out={at(scene, 3, 0.0)} />
      <Eq y={290} start={at(scene, 1, 0.4)} out={at(scene, 3, 0.0)} tex={`\\dfrac{22\\tfrac{1}{2}}{25} = \\dfrac{45}{50} = \\dfrac{9}{10}`} size={60} />
      <Lead y={485} color={C.blue} start={at(scene, 2, 0.3)} size={50} out={at(scene, 3, 0.0)}>same angles: a smaller copy</Lead>
      <Eq y={300} start={at(scene, 3, 0.15)} tex={`DE = \\dfrac{9}{10} \\text{ of } 20`} size={60} />
      {cells.map((o, i) => (
        <div key={i} style={{ position: 'absolute', left: 1000 + i * 84, top: 560, width: 78, height: 70, borderRadius: 14, boxSizing: 'border-box', background: i < 9 ? GRN : C.card, border: `4px solid ${i < 9 ? GRN : C.line}`, color: i < 9 ? '#fff' : C.muted, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>
          2
        </div>
      ))}
      <Chs x={1000} y={740} start={() => 0} hl={hl} />
      <Answer x={770} y={270} value="18" start={at(scene, 4, 0.97)} chime={CHIME} />
      <Confetti x={770} y={270} start={at(scene, 4, 0.97)} seed={4} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const seg: Partial<Record<SegId, number>> = {
    AD: ease(f, at(scene, 1, 0.1), 10) * (1 - ease(f, at(scene, 2, 0.0), 10)),
    AE: ease(f, at(scene, 1, 0.3), 10) * (1 - ease(f, at(scene, 2, 0.0), 10)),
    DE: ease(f, at(scene, 1, 0.5), 10) * (1 - ease(f, at(scene, 2, 0.0), 10)),
    DB: ease(f, at(scene, 2, 0.15), 10) * (1 - ease(f, at(scene, 3, 0.0), 10)),
    CE: ease(f, at(scene, 2, 0.4), 10) * (1 - ease(f, at(scene, 3, 0.0), 10)),
    BC: ease(f, at(scene, 3, 0.15), 10) * (1 - ease(f, at(scene, 4, 0.0), 10)),
  };
  return (
    <>
      <Stage>
        <Fig k={K_TRUE} seg={seg} lab={0.9} />
      </Stage>
      <Eq y={125} start={at(scene, 0, 0.4)} tex={`\\text{top side} = k \\times \\text{big side}`} size={50} />
      <Eq y={205} start={at(scene, 1, 0.25)} tex={`AD = 10k,\\; AE = 15k`} size={50} />
      <Eq y={285} start={at(scene, 1, 0.55)} tex={`DE = 20k,\\;\\; \\text{top} = ${cl(GRN, '45k')}`} size={50} />
      <Eq y={370} start={at(scene, 2, 0.4)} tex={`DB + CE = 25 - 25k`} size={50} />
      <Eq y={450} start={at(scene, 3, 0.35)} tex={`${cl(PUR, '25 - 25k + 20 + 20k = 45 - 5k')}`} size={48} />
      <Eq y={525} start={at(scene, 4, 0.1)} tex={`45k = 45 - 5k`} size={52} out={at(scene, 5, 0.0)} />
      <Eq y={590} start={at(scene, 4, 0.5)} tex={`50k = 45`} size={52} out={at(scene, 5, 0.0)} />
      <Eq y={660} start={at(scene, 4, 0.75)} tex={`k = \\dfrac{9}{10}`} size={56} out={at(scene, 5, 0.0)} />
      <Eq y={520} start={at(scene, 5, 0.08)} tex={`k = \\dfrac{9}{10}`} size={56} />
      <Eq y={670} start={at(scene, 5, 0.2)} tex={`DE = 20 \\times \\dfrac{9}{10} = ${cl(C.green, '18')}`} size={56} />
      <Chip x={110} y={190} color={PUR} start={at(scene, 6, 0.3)} size={38}>no shortcut? a letter still works</Chip>
      <Confetti x={600} y={230} start={at(scene, 5, 0.85)} seed={7} />
      <Chime start={at(scene, 5, 0.85)} />
    </>
  );
};

const TrapCard: React.FC<{ y: number; letter: string; num: string; a: string; b: string; start: number; cross?: number; ok?: boolean; note?: string }> = ({ y, letter, num, a, b, start, cross = 0, ok, note }) => {
  const f = useCurrentFrame();
  const col = ok ? C.green : RED;
  return (
    <div style={{ position: 'absolute', left: 1000, top: y, width: 880, height: 120, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 22, padding: '0 34px', background: C.card, borderRadius: 26, border: `6px solid ${cross > 0 || ok ? col : C.line}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      <div style={{ fontSize: 34, fontWeight: 800, color: C.muted }}>{letter}</div>
      <div style={{ fontSize: 72, fontWeight: 900, color: col, width: 110, position: 'relative' }}>
        {num}
        {cross > 0 && <div style={{ position: 'absolute', left: -6, right: 0, top: 40, height: 10, background: RED, borderRadius: 5, transform: `scaleX(${cross})`, transformOrigin: 'left' }} />}
      </div>
      {note ? (
        <div style={{ fontSize: 46, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap' }}>{note}</div>
      ) : (
        <div style={{ fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>
          <span style={{ color: GRN }}>{a}</span> <span style={{ color: C.muted }}>|</span> <span style={{ color: PUR }}>{b}</span>
        </div>
      )}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = 0.5 + 0.1 * ease(f, at(scene, 2, 0.0), 14) + 0.2 * ease(f, at(scene, 3, 0.0), 14) + 0.1 * ease(f, at(scene, 4, 0.0), 14);
  const ac = ease(f, at(scene, 1, 0.1), 10) * (1 - ease(f, at(scene, 2, 0.0), 10));
  return (
    <>
      <Stage>
        <Fig k={k} ac={ac} deT="" lab={1} />
      </Stage>
      <TrapCard y={115} letter="A" num="10" a="top 22½" b="bottom 42½" start={at(scene, 0, 0.1)} cross={ease(f, at(scene, 0, 0.9), 10)} />
      <TrapCard y={245} letter="C" num="15" a="" b="" note="the length of AC" start={at(scene, 1, 0.1)} cross={ease(f, at(scene, 1, 0.9), 10)} />
      <TrapCard y={375} letter="B" num="12" a="top 27" b="bottom 42" start={at(scene, 2, 0.2)} cross={ease(f, at(scene, 2, 0.95), 10)} />
      <TrapCard y={505} letter="D" num="16" a="top 36" b="bottom 41" start={at(scene, 3, 0.2)} cross={ease(f, at(scene, 3, 0.95), 10)} />
      <TrapCard y={635} letter="E" num="18" a="top 40½" b="bottom 40½" start={at(scene, 4, 0.3)} ok />
      <Lead x={110} y={135} color={C.ink} start={at(scene, 5, 0.1)} size={54}>1/10 × 25 = 2½</Lead>
      <Lead x={110} y={225} color={C.ink} start={at(scene, 5, 0.5)} size={54}>2½ + 20 + 18 = 40½</Lead>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={VAR} k={0.45} deQ={ease(f, at(scene, 1, 0.5), 10)} />
      </Stage>
      <QCard f={f} m={[at(scene, 0, 0.1), at(scene, 1, 0.1), 0, 0]} v />
      <Chip x={1000} y={450} color={RED} start={at(scene, 1, 0.3)} size={44}>not to scale</Chip>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={VAR} k={0.45} deQ={1} par={1} />
      </Stage>
      <Chip x={1360} y={740} color={RED} start={0} size={44}>not to scale</Chip>
      <Countdown scene={scene} seconds={5} x={1440} y={385} tick={TICK} />
      <PauseQ f={f} />
    </>
  );
};

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = 0.45 + (2 / 3 - 0.45) * ease(f, at(scene, 3, 0.1), 40);
  const dn = f >= at(scene, 3, 0.97);
  return (
    <>
      <Stage>
        <Fig g={VAR} k={k} deT={dn ? '8' : 'DE'} />
      </Stage>
      <Eq y={120} start={at(scene, 0, 0.3)} tex={`17 + 19 + 12 = 48`} size={58} />
      <Eq y={205} start={at(scene, 0, 0.65)} tex={`AD + AE = 48 \\div 2 = 24`} size={58} />
      <Eq y={305} start={at(scene, 1, 0.2)} tex={`AB + AC = 36`} size={58} />
      <Eq y={395} start={at(scene, 1, 0.55)} tex={`\\dfrac{24}{36} = \\dfrac{2}{3}`} size={62} />
      <Eq y={560} start={at(scene, 2, 0.45)} tex={`DE = \\dfrac{2}{3} \\times 12`} size={62} />
      <Answer x={1660} y={640} value="8" start={at(scene, 3, 0.97)} chime={CHIME} />
      <Confetti x={1660} y={640} start={at(scene, 3, 0.97)} seed={6} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dOut = at(scene, 0, 0.5);
  const dCross = ease(f, at(scene, 0, 0.2), 12);
  const x0 = 1000;
  const step = 214;
  return (
    <>
      <Stage>
        <Fig k={K_TRUE} par={ease(f, at(scene, 1, 0.1), 10)} marks={ease(f, at(scene, 1, 0.4), 10)} />
      </Stage>
      <Box x={x0} y={110} color={GRN} start={0}>AD</Box>
      <Box x={x0 + step} y={110} color={GRN} start={0}>AE</Box>
      <Box x={x0 + 2 * step} y={110} color={GRN} start={0} out={dOut} cross={dCross}>DE</Box>
      <Box x={x0} y={230} color={PUR} start={0}>DB</Box>
      <Box x={x0 + step} y={230} color={PUR} start={0}>BC</Box>
      <Box x={x0 + 2 * step} y={230} color={PUR} start={0}>CE</Box>
      <Box x={x0 + 3 * step} y={230} color={PUR} start={0} out={dOut} cross={dCross}>DE</Box>
      <Lead y={400} color={C.ink} start={at(scene, 1, 0.2)} size={52}>one fraction, every side</Lead>
      <Eq y={500} start={at(scene, 1, 0.5)} tex={`\\dfrac{AD}{AB} = \\dfrac{AE}{AC} = \\dfrac{DE}{BC}`} size={60} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.15)} seed={5} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  sol1b: Sol1b,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 10-15-20 triangle, off-scale cut, red "?"; no 22½, no 9/10.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Fair</span>, <span key="b" style={{ color: RED }}>Walk?</span>]}>
    <svg viewBox="40 300 960 560" style={{ width: '100%', height: '100%' }}>
      <Fig k={K_OFF} deQ={1} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
