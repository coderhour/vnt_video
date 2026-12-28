import { staticFile, useCurrentFrame } from 'remotion';
import { range, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-medians-10-10-12-mirror-line';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- word timing (words.json): a phrase that is not spoken THROWS ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i. */
const wf = (s: Scene, i: number, phrase: string, skip = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k + skip][1];
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry (maths coordinates, y up): same as verify.py ----------
const A: Pt = [0, 12];
const B: Pt = [-16 / 3, 0];
const Cc: Pt = [16 / 3, 0];
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const D = mid(B, Cc);
const E = mid(A, Cc);
const F = mid(A, B);
const G: Pt = [0, 4];
const H: Pt = [2 * E[0] - F[0], 2 * E[1] - F[1]];
const M: Pt = mid(D, H);

type Mp = (p: Pt) => Pt;
const MA: Mp = (p) => [420 + 40 * p[0], 690 - 40 * p[1]]; // true to scale: from sol1-center on
const MQ: Mp = (p) => [375 + 54 * p[0] - 2 * p[1], 690 - 34 * p[1]]; // before the pause: off-scale on purpose (verify.py), so nobody can measure 64
const MT: Mp = (p) => [330 + 26 * p[0], 700 - 26 * p[1]];
const PTS: Record<string, Pt> = { A, B, C: Cc, D, E, F, G, H, M };
const OFF: Record<string, Pt> = { A: [0, -36], B: [-38, 14], C: [38, 14], D: [0, 54], E: [40, -30], F: [-42, -8], G: [-56, 0], H: [42, -8], M: [50, 14] };
const MEDS = [
  { a: A, b: D, c: C.blue, n: '12', name: 'AD' },
  { a: B, b: E, c: C.amber, n: '10', name: 'BE' },
  { a: Cc, b: F, c: C.violet, n: '10', name: 'CF' },
];
const CHIPS: Pt[] = MEDS.map((d) => MQ(lerp(d.a, d.b, 0.3))); // on each median of the MQ figure

// ---------- drawing helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; p?: number; o?: number; dash?: string }> = ({ a, b, color, w = 7, p = 1, o = 1, dash }) => {
  if (o <= 0 || p <= 0) return null;
  const e = lerp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};
const Shade: React.FC<{ pts: Pt[]; color: string; o: number }> = ({ pts, color, o }) =>
  o <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={color} opacity={o} />;
const Lbl: React.FC<{ p: Pt; t: string; color?: string; size?: number; o?: number; w?: number }> = ({ p, t, color = C.ink, size = 48, o = 1, w = 900 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={w} fontSize={size} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {t}
    </text>
  );
const Chip: React.FC<{ p: Pt; t: string; color: string; o?: number; size?: number; scale?: number }> = ({ p, t, color, o = 1, size = 48, scale = 1 }) => {
  if (o <= 0) return null;
  const w = t.length * size * 0.62 + 34;
  const h = size + 20;
  return (
    <g opacity={o} transform={`translate(${p[0]} ${p[1]}) scale(${scale})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={color} />
      <text fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{t}</text>
    </g>
  );
};
/** Equal-length tick marks (n strokes) across the middle of a→b. */
const Tk: React.FC<{ a: Pt; b: Pt; n: number; color?: string; o?: number }> = ({ a, b, n, color = C.ink, o = 1 }) => {
  if (o <= 0) return null;
  const m = mid(a, b);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const d: Pt = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const nn: Pt = [-d[1], d[0]];
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {range(n).map((i) => {
        const s = (i - (n - 1) / 2) * 13;
        return <line key={i} x1={m[0] + d[0] * s - nn[0] * 16} y1={m[1] + d[1] * s - nn[1] * 16} x2={m[0] + d[0] * s + nn[0] * 16} y2={m[1] + d[1] * s + nn[1] * 16} />;
      })}
    </g>
  );
};
/** Ticks on both halves of a side (the midpoint splits it). */
const Half: React.FC<{ a: Pt; b: Pt; n: number; color?: string; o?: number }> = ({ a, b, n, color, o }) => (
  <>
    <Tk a={a} b={mid(a, b)} n={n} color={color} o={o} />
    <Tk a={mid(a, b)} b={b} n={n} color={color} o={o} />
  </>
);
/** "These two are parallel" chevrons in the middle of a→b. */
const Par: React.FC<{ a: Pt; b: Pt; color?: string; o?: number }> = ({ a, b, color = C.ink, o = 1 }) => {
  if (o <= 0) return null;
  const m = mid(a, b);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const d: Pt = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const nn: Pt = [-d[1], d[0]];
  return (
    <g opacity={o} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {[-9, 9].map((k) => {
        const c: Pt = [m[0] + d[0] * k, m[1] + d[1] * k];
        return <path key={k} d={`M ${c[0] - d[0] * 9 + nn[0] * 14} ${c[1] - d[1] * 9 + nn[1] * 14} L ${c[0] + d[0] * 9} ${c[1] + d[1] * 9} L ${c[0] - d[0] * 9 - nn[0] * 14} ${c[1] - d[1] * 9 - nn[1] * 14}`} />;
      })}
    </g>
  );
};
const RightAngle: React.FC<{ at: Pt; o: number; mirror?: boolean }> = ({ at: p, o, mirror }) =>
  o <= 0 ? null : <path d={mirror ? `M ${p[0] + 26} ${p[1]} L ${p[0] + 26} ${p[1] - 26} L ${p[0]} ${p[1] - 26}` : `M ${p[0] - 26} ${p[1]} L ${p[0] - 26} ${p[1] - 26} L ${p[0]} ${p[1] - 26}`} stroke={C.ink} strokeWidth={5} fill="none" opacity={o} />;
const Letters: React.FC<{ m: Mp; show: Record<string, number> }> = ({ m, show }) => (
  <>
    {Object.entries(show).map(([k, o]) => {
      const p = m(PTS[k]);
      return <Lbl key={k} p={[p[0] + OFF[k][0], p[1] + OFF[k][1]]} t={k} o={o} />;
    })}
  </>
);
/** Triangle ABC with its three coloured medians (opacity each), the number chips and the point letters. */
const Base: React.FC<{ m: Mp; med?: [number, number, number]; chips?: number; fill?: number; letters?: Record<string, number>; medW?: number }> = ({ m, med = [1, 1, 1], chips = 0, fill = 1, letters = {}, medW = 7 }) => (
  <>
    <Shade pts={[A, B, Cc].map(m)} color={C.card} o={fill} />
    {MEDS.map((d, i) => <Seg key={i} a={m(d.a)} b={m(d.b)} color={d.c} w={medW} o={med[i]} />)}
    <path d={`M ${[A, B, Cc].map(m).map((p) => p.join(' ')).join(' L ')} Z`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
    {MEDS.map((d, i) => <Chip key={i} p={CHIPS[i]} t={d.n} color={d.c} o={chips * med[i]} />)}
    <Letters m={m} show={letters} />
  </>
);
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number }> = ({ x, y, tex, start, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
/** One row of maths whose parts appear one by one (each at its own frame). */
const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; lastColor?: string; out?: number }> = ({ x, y, parts, size = 56, color = C.ink, lastColor, out }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: out === undefined ? 1 : 1 - ease(f, out, 10) }}>
      {parts.map(([t, s], i) => {
        const c = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
            <Tex tex={t} size={size} color={c} />
          </span>
        );
      })}
    </div>
  );
};
const Note: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; w?: number; out?: number; children: React.ReactNode }> = ({ x, y, start, color = C.muted, size = 48, w = 700, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return <Text x={x} y={y} w={w} size={size} weight={800} color={color} style={{ ...s, opacity: (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 8)) }}>{children}</Text>;
};
/** A coloured length chip in the right panel ("AD = 12"). */
const Len: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode }> = ({ x, y, start, color, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) }}>{children}</div>
  );
};

const QUESTION = (on1: number, on2: number) => (
  <>
    A triangle has <Mark on={on1}>medians of lengths 10, 10 and 12</Mark>. What is the <Mark on={on2}>area</Mark> of the triangle?
  </>
);
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; on1?: number; on2?: number }> = ({ x, y, w, size = 48, on1 = 9999, on2 = 9999 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '26px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>{QUESTION(on1, on2)}</div>;
};
const Choices5: React.FC<{ x: number; y: number; start?: (i: number) => number }> = ({ x, y, start = () => 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'grid', gridTemplateColumns: '365px 365px', gap: 16 }}>
      {['36', '48', '64', '72', '96'].map((c, i) => (
        <div key={c} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '8px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 48, marginRight: 16 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = at(scene, 0, 0.3);
  const s1 = at(scene, 1, 0.05);
  const pulse = 0.5 + 0.5 * Math.sin(f / 5);
  const lit = ease(f, s0, 8) * (1 - ease(f, s1, 8));
  const q = ease(f, s0 + 10, 10);
  const sides: [Pt, Pt, Pt][] = [[B, Cc, [-6, 56]], [Cc, A, [60, -6]], [A, B, [-62, -10]]];
  return (
    <>
      <Stage>
        <Shade pts={[A, B, Cc].map(MQ)} color={C.primary} o={0.16 * ease(f, s1, 16)} />
        <Base m={MQ} chips={1} medW={7 + 4 * lit * pulse} />
        {sides.map(([p, q2, off], i) => {
          const m = MQ(mid(p, q2));
          return <Chip key={i} p={[m[0] + off[0], m[1] + off[1]]} t="?" color={C.muted} o={q} />;
        })}
        {MEDS.map((d, i) => <Chip key={i} p={CHIPS[i]} t={d.n} color={d.c} o={lit} scale={1 + 0.12 * pulse} />)}
      </Stage>
      <Text x={1000} y={260} w={860} size={64} weight={900} style={fadeUp(f, s0)}>Three medians: <span style={{ color: C.primary }}>known</span></Text>
      <Text x={1000} y={380} w={860} size={64} weight={900} color={C.red} style={fadeUp(f, s0 + 20)}>Side lengths: ?</Text>
      <Text x={1000} y={520} w={860} size={96} weight={900} style={fadeUp(f, s1)}>area = ?</Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <Stage><Base m={MQ} chips={1} /></Stage>
    <Note x={370} y={750} w={330} start={0}>not to scale</Note>
    <QCard x={1130} y={100} w={750} on1={wf(scene, 1, 'medians')} on2={wf(scene, 2, 'area')} />
    <Choices5 x={1130} y={460} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = [at(scene, 0, 0.12), at(scene, 0, 0.55), at(scene, 0, 0.75)];
  const op = on.map((s) => 0.18 + 0.82 * ease(f, s, 12)) as [number, number, number];
  const pulse = 0.5 + 0.5 * Math.sin((f - at(scene, 1)) / 5);
  const q = ease(f, at(scene, 1, 0.45), 10);
  const sides: [Pt, Pt][] = [[B, Cc], [Cc, A], [A, B]];
  return (
    <>
      <Stage>
        <Shade pts={[A, B, Cc].map(MQ)} color={C.card} o={1} />
        <Shade pts={[A, B, Cc].map(MQ)} color={C.primary} o={0.14 * ease(f, at(scene, 1, 0.55), 16)} />
        <Base m={MQ} fill={0} med={op} medW={7 + 3 * ease(f, at(scene, 1), 6) * pulse} chips={ease(f, on[0], 10)} />
        {sides.map(([p, q2], i) => <Half key={i} a={MQ(p)} b={MQ(q2)} n={i + 1} color={MEDS[i].c} o={ease(f, on[i] + 8, 10)} />)}
        {sides.map(([p, q2], i) => {
          const m = MQ(mid(p, q2));
          const out: Pt = i === 0 ? [-60, 50] : i === 1 ? [64, 0] : [-64, -10];
          return <Chip key={i} p={[m[0] + out[0], m[1] + out[1]]} t="?" color={C.muted} o={q} />;
        })}
      </Stage>
      <QCard x={1130} y={100} w={750} />
      <Choices5 x={1130} y={460} />
      <Note x={370} y={750} w={330} start={0}>not to scale</Note>
      <Text x={690} y={380} w={420} size={72} weight={900} style={fadeUp(f, at(scene, 1, 0.5))}>area = ?</Text>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage><Base m={MQ} chips={1} /></Stage>
    <Note x={370} y={750} w={330} start={0}>not to scale</Note>
    <QCard x={1130} y={100} w={750} />
    <Choices5 x={1130} y={460} />
    <Countdown scene={scene} seconds={5} x={880} y={560} tick={TICK} />
  </>
);

const Center: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (i: number, t: number, d = 10) => ease(f, at(scene, i, t), d);
  const g = o(2, 0.05, 8);
  const letters = { A: o(0, 0.1), B: o(0, 0.25), C: o(0, 0.4), D: o(0, 0.55), E: o(0, 0.7), F: o(0, 0.85), G: g };
  const [pa, pb, pc, pd, pe, pf, pg] = [A, B, Cc, D, E, F, G].map(MA);
  const br = (y1: number, y2: number, t: string, c: string, op: number) => (
    <g opacity={op}>
      <path d={`M 700 ${y1} L 714 ${y1} L 714 ${y2} L 700 ${y2}`} fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      <Lbl p={[800, (y1 + y2) / 2]} t={t} size={52} color={c} />
    </g>
  );
  return (
    <>
      <Stage>
        <Shade pts={[A, B, Cc].map(MA)} color={C.card} o={1} />
        <Shade pts={[G, D, E].map(MA)} color={C.primary} o={0.34 * o(4, 0.05, 16)} />
        <Shade pts={[G, A, B].map(MA)} color="#ec4899" o={0.2 * o(4, 0.05, 16)} />
        <Base m={MA} fill={0} chips={0} letters={letters} />
        <Half a={pb} b={pc} n={1} o={o(0, 0.55)} /><Half a={pc} b={pa} n={2} o={o(0, 0.7)} /><Half a={pa} b={pb} n={3} o={o(0, 0.85)} />
        <circle cx={pg[0]} cy={pg[1]} r={12} fill={C.ink} opacity={g} />
        {br(pa[1], pg[1], 'long', C.blue, o(2, 0.45))}
        {br(pg[1], pd[1], 'short', C.blue, o(2, 0.7))}
        <Seg a={pd} b={pe} color={C.ink} w={7} p={o(3, 0.1, 14)} dash="12 9" />
        <Par a={pd} b={lerp(pd, pe, 0.5)} o={o(3, 0.45)} /><Par a={pf} b={lerp(pf, pa, 0.45)} o={o(3, 0.45)} />
        {/* triangles GDE and GAB: matching sides light in pairs */}
        <Seg a={pg} b={pd} color={C.primary} w={12} o={o(4, 0.3)} /><Seg a={pg} b={pa} color="#ec4899" w={12} o={o(4, 0.3)} />
        <Seg a={pg} b={pe} color={C.primary} w={12} o={o(4, 0.65)} /><Seg a={pg} b={pb} color="#ec4899" w={12} o={o(4, 0.65)} />
        {/* AD as a bar of three equal parts */}
        {range(3).map((i) => <rect key={i} x={940 + i * 270} y={650} width={270} height={56} fill={C.blue} opacity={(i < 2 ? 0.95 : 0.55) * o(5, 0.1, 14)} stroke={C.bg} strokeWidth={4} />)}
      </Stage>
      <Len x={940} y={100} start={wf(scene, 1, 'twelve')} color={C.blue}>AD = 12</Len>
      <Len x={1240} y={100} start={wf(scene, 1, 'both')} color={C.amber}>BE = 10</Len>
      <Len x={1540} y={100} start={wf(scene, 1, 'both') + 5} color={C.violet}>CF = 10</Len>
      <Eq x={940} y={200} tex="DE=\dfrac12\,AB" start={wf(scene, 3, 'half')} />
      <Eq x={940} y={350} tex="GD=\dfrac12\,GA" start={at(scene, 4, 0.35)} color={C.primary} size={52} />
      <Eq x={1400} y={350} tex="GE=\dfrac12\,GB" start={at(scene, 4, 0.7)} color={C.primary} size={52} />
      <Eq x={940} y={500} tex="\text{long}=\dfrac23" start={wf(scene, 5, 'two thirds')} color={C.blue} size={52} />
      <Eq x={1400} y={500} tex="\text{short}=\dfrac13" start={wf(scene, 5, 'one third')} color={C.blue} size={52} />
      <Text x={940} y={722} w={900} size={48} weight={800} color={C.blue} style={fadeUp(f, at(scene, 5, 0.1))}>AD, cut in three equal parts</Text>
    </>
  );
};

const Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (i: number, t: number, d = 12) => ease(f, at(scene, i, t), d);
  const [pa, pb, pc, pd, pg] = [A, B, Cc, D, G].map(MA);
  const p = ease(f, at(scene, 1, 0.3), 36);
  const cx = Math.cos(Math.PI * p);
  const mb: Pt = [pd[0] + (pb[0] - pd[0]) * cx, pb[1]];
  const landed = o(1, 0.9, 6);
  return (
    <>
      <Stage>
        <Base m={MA} fill={1} med={[1, 1, 1]} letters={{ A: 1, B: 1, C: 1, D: 1, G: 1 }} />
        <Shade pts={[pg, pb, pc]} color={C.blue} o={0.2 * o(0, 0.05, 14)} />
        <Tk a={pg} b={pb} n={2} o={o(0, 0.4)} /><Tk a={pg} b={pc} n={2} o={o(0, 0.4)} />
        <circle cx={pg[0]} cy={pg[1]} r={12} fill={C.ink} />
        {/* the left half folds over GD */}
        <path d={`M ${pg.join(' ')} L ${pd.join(' ')} L ${pb.join(' ')} Z`} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="10 9" opacity={o(1, 0.1, 8)} />
        <path d={`M ${pg.join(' ')} L ${pd.join(' ')} L ${mb.join(' ')} Z`} fill={C.blue} fillOpacity={0.4} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" opacity={o(1, 0.1, 6)} />
        <circle cx={pc[0]} cy={pc[1]} r={17} fill="none" stroke={C.green} strokeWidth={7} opacity={landed} />
        <Seg a={pd} b={pg} color={C.ink} w={9} dash="14 10" o={o(2, 0.1)} />
        <Seg a={pg} b={pa} color={C.ink} w={9} dash="14 10" p={o(3, 0.1, 16)} />
        <RightAngle at={pd} mirror o={o(2, 0.5)} />
      </Stage>
      <Eq x={1130} y={130} tex="GB=GC" start={at(scene, 0, 0.5)} />
      <Note x={1130} y={260} w={740} start={at(scene, 1, 0.55)} color={C.blue}>fold along GD: B lands on C</Note>
      <Note x={1130} y={410} w={740} start={at(scene, 2, 0.15)}>GD is a mirror line</Note>
      <Note x={1130} y={480} w={740} start={at(scene, 2, 0.55)}>it meets BC at a right angle</Note>
      <Pill x={1130} y={640} color={C.blue} style={{ fontSize: 52, ...fadeUp(f, wf(scene, 3, 'the height')) }}>AD = height = 12</Pill>
    </>
  );
};

const BaseScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (i: number, t: number, d = 12) => ease(f, at(scene, i, t), d);
  const small = [B, D, G].map(MA);
  const big: Pt[] = [[1160, 500], [1640, 500], [1640, 140]];
  const lift = ease(f, at(scene, 0, 0.45), 30);
  const landed = Math.max(0, 4 * lift - 3); // labels and colours only once the copy has arrived
  const tri = small.map((s, i) => lerp(s, big[i], lift));
  const pulse = 0.5 + 0.5 * Math.sin(f / 5);
  const t16 = wf(scene, 4, 'sixteen');
  const bd = ease(f, t16, 8);
  return (
    <>
      <Stage>
        <Base m={MA} fill={1} med={[0.3, 0.3, 0.3]} letters={{ A: 1, B: 1, C: 1, D: 1, G: 1 }} />
        <Shade pts={small} color={C.blue} o={0.3} />
        <Seg a={MA(B)} b={MA(Cc)} color={C.primary} w={9 + 5 * pulse * (1 - o(1, 0, 8))} o={o(0, 0.05) * (1 - lift)} />
        <Chip p={[300, 750]} t="?" color={C.muted} o={o(0, 0.1) * (1 - o(1, 0, 8))} />
        <path d={`M ${tri.map((p) => p.join(' ')).join(' L ')} Z`} fill={C.blue} fillOpacity={0.2} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" opacity={ease(f, at(scene, 0, 0.45), 6)} />
        <g opacity={landed}>
          <RightAngle at={big[1]} o={1} />
          <Seg a={big[1]} b={big[2]} color={C.blue} w={11} /><Seg a={big[0]} b={big[2]} color={C.amber} w={11} />
          <Seg a={big[0]} b={big[1]} color={C.primary} w={11} />
          <Lbl p={[1122, 506]} t="B" /><Lbl p={[1680, 506]} t="D" /><Lbl p={[1680, 146]} t="G" />
        </g>
        <Chip p={[1400, 540]} t="?" color={C.muted} o={landed * (1 - bd)} />
      </Stage>
      <Eq x={1692} y={255} tex="\dfrac{12}{3}" start={wf(scene, 1, 'twelve over')} color={C.blue} />
      <Eq x={1230} y={215} tex="\dfrac{20}{3}" start={wf(scene, 2, 'twenty')} color={C.amber} />
      <Eq x={1365} y={515} tex="\dfrac{16}{3}" start={t16} color={C.primary} />
      <EqSplit x={1130} y={670} parts={[['\\dfrac13\\times12', wf(scene, 1, 'one third')], ['=4', wf(scene, 1, 'four')], ['=\\dfrac{12}{3}', wf(scene, 1, 'twelve over')]]} out={at(scene, 2, 0.05)} />
      <EqSplit x={1130} y={670} parts={[['\\dfrac23\\times10', wf(scene, 2, 'two thirds')], ['=\\dfrac{20}{3}', wf(scene, 2, 'twenty')]]} out={at(scene, 3, 0)} />
      <EqSplit x={1130} y={690} parts={[['12,\\ 16,\\ 20', at(scene, 3, 0.07)], ['=4\\times(3,\\ 4,\\ 5)', wf(scene, 3, 'four times')]]} out={at(scene, 4, 0.1)} size={50} />
      <EqSplit x={1130} y={670} parts={[['\\text{each}\\div3:\\ \\dfrac{12}{3},', wf(scene, 4, 'cut to one third')], ['\\dfrac{16}{3},', t16], ['\\dfrac{20}{3}', wf(scene, 4, 'cut to one third')]]} color={C.primary} size={52} />
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const [pb, pd, pc] = [B, D, Cc].map(MA);
  const f = useCurrentFrame();
  const o = (i: number, t: number) => ease(f, at(scene, i, t), 10);
  return (
    <>
      <Stage>
        <Base m={MA} med={[0.3, 0.3, 0.3]} letters={{ A: 1, B: 1, C: 1, D: 1 }} />
        <Seg a={pd} b={pb} color={C.primary} w={14} o={o(0, 0.2)} /><Seg a={pd} b={pc} color={C.primary} w={14} o={o(0, 0.3)} />
      </Stage>
      <EqSplit x={1130} y={120} parts={[['BC=2\\times\\dfrac{16}{3}', wf(scene, 0, 'twice')], ['=\\dfrac{32}{3}', wf(scene, 0, 'thirty two')]]} />
      <Eq x={1130} y={290} tex="\text{area}=\dfrac12\times\dfrac{32}{3}\times12" start={wf(scene, 1, 'one half')} />
      <Eq x={1130} y={450} tex="=6\times\dfrac{32}{3}" start={wf(scene, 2, 'half of twelve')} />
      <Eq x={1130} y={600} tex="=64" start={wf(scene, 2, 'sixty four')} color={C.green} size={72} />
      <Answer x={1700} y={680} value="C" start={lineEnd(scene, 2)} chime={CHIME} />
    </>
  );
};

const Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (i: number, t: number, d = 12) => ease(f, at(scene, i, t), d);
  const m = MA;
  const [pa, pb, pc, pd, pe, pf, ph] = [A, B, Cc, D, E, F, H].map(m);
  const half: Pt = m([0, 6]);
  const s1 = ease(f, at(scene, 3, 0.35), 40), s2 = ease(f, at(scene, 4, 0.45), 40);
  const d1: Pt = [pd[0] - pb[0], pd[1] - pb[1]];
  const d2: Pt = [pa[0] - pf[0], pa[1] - pf[1]];
  const sk = (p: Pt, d: Pt, k: number): Pt => [p[0] + d[0] * k, p[1] + d[1] * k];
  const sticksOut = 1 - o(5, 0.05, 10);
  const stick = [{ l: 10, c: C.amber }, { l: 10, c: C.violet }, { l: 12, c: C.blue }];
  const c6 = ease(f, wf(scene, 6, 'cuts'), 12);
  return (
    <>
      <Stage>
        <Shade pts={[A, B, Cc].map(m)} color={C.card} o={1} />
        <Shade pts={[B, D, H, E].map(m)} color={C.amber} o={0.18 * o(3, 0.05) * (1 - o(4, 0.05))} />
        <Shade pts={[A, F, Cc, H].map(m)} color={C.violet} o={0.16 * o(4, 0.05) * (1 - o(5, 0.4))} />
        <Shade pts={[A, D, H].map(m)} color={C.green} o={0.16 * o(7, 0.05)} />
        <Base m={m} fill={0} med={[1, 1, 1]} letters={{ A: 1, B: 1, C: 1, D: 1, E: 1, F: 1, H: o(2, 0.3, 8) }} medW={6} />
        <Seg a={pf} b={pe} color={C.ink} w={7} dash="12 9" p={o(1, 0.1, 16)} />
        <Par a={pf} b={lerp(pf, pe, 0.5)} o={o(1, 0.5) * (1 - c6)} /><Par a={pb} b={pd} o={o(1, 0.5) * (1 - c6)} />
        <Seg a={pe} b={ph} color={C.ink} w={7} dash="12 9" p={o(2, 0.1, 18)} />
        <Tk a={pf} b={pe} n={1} o={o(2, 0.5) * (1 - c6)} /><Tk a={pe} b={ph} n={1} o={o(2, 0.5) * (1 - c6)} />
        <Seg a={pd} b={ph} color={C.amber} w={7} dash="12 9" o={o(3, 0.1)} />
        <Seg a={pa} b={pc} color={C.ink} w={6} o={o(4, 0.1)} /><Seg a={pf} b={ph} color={C.ink} w={6} o={o(4, 0.1)} />
        <Tk a={pa} b={pe} n={2} o={o(4, 0.3) * (1 - c6)} /><Tk a={pe} b={pc} n={2} o={o(4, 0.3) * (1 - c6)} />
        <Seg a={sk(pb, d1, s1)} b={sk(pe, d1, s1)} color={C.amber} w={11} o={o(3, 0.3, 4)} />
        <Seg a={sk(pf, d2, s2)} b={sk(pc, d2, s2)} color={C.violet} w={11} o={o(4, 0.55, 4)} />
        <Seg a={pa} b={ph} color={C.violet} w={9} o={o(4, 0.9)} />
        <Seg a={pa} b={pd} color={C.blue} w={13} o={o(5, 0.1)} /><Seg a={pd} b={ph} color={C.amber} w={13} o={o(5, 0.1)} /><Seg a={pa} b={ph} color={C.violet} w={13} o={o(5, 0.1)} />
        <Lbl p={[698, 540]} t="10" color={C.amber} o={o(3, 0.75)} />
        <Lbl p={[610, 290]} t="10" color={C.violet} o={o(4, 0.9)} />
        <Lbl p={[352, 645]} t="12" color={C.blue} o={o(5, 0.15)} />
        {/* the height from H lands on the middle of AD */}
        <Seg a={ph} b={half} color={C.green} w={9} p={o(6, 0.2, 16)} />
        <RightAngle at={half} mirror o={o(6, 0.5)} />
        <Tk a={pa} b={half} n={1} o={c6} /><Tk a={half} b={pd} n={1} o={c6} />
        <g opacity={c6}>
          <path d={`M 118 ${pa[1]} L 104 ${pa[1]} L 104 ${pd[1]} L 118 ${pd[1]}`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <Lbl p={[64, (pa[1] + half[1]) / 2]} t="6" /><Lbl p={[64, (half[1] + pd[1]) / 2]} t="6" />
        </g>
        <Lbl p={[640, 490]} t="8" color={C.green} o={ease(f, wf(scene, 6, 'eight'), 8)} />
      </Stage>
      {stick.map((s, i) => (
        <div key={i} style={{ position: 'absolute', left: 1000, top: 130 + i * 90, display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, at(scene, 0, 0.3 + i * 0.2)), opacity: ease(f, at(scene, 0, 0.3 + i * 0.2), 8) * sticksOut }}>
          <div style={{ width: s.l * 30, height: 26, borderRadius: 13, background: s.c }} />
          <div style={{ fontSize: 50, fontWeight: 900, color: s.c }}>{s.l}</div>
        </div>
      ))}
      <Eq x={1000} y={420} tex="FE=\dfrac12\,BC" start={wf(scene, 1, 'half')} out={at(scene, 6, 0.1)} />
      <Eq x={1000} y={580} tex="EH=FE" start={at(scene, 2, 0.55)} out={at(scene, 6, 0.1)} />
      <Eq x={1000} y={160} tex="6,\ 8,\ 10" start={wf(scene, 6, 'six')} color={C.green} />
      <EqSplit x={1000} y={290} parts={[['\\dfrac12\\times12\\times8', wf(scene, 7, 'one half')], ['=48', wf(scene, 7, 'forty eight')]]} />
      <Note x={1000} y={450} start={wf(scene, 7, 'forty eight')} size={48} w={860} color={C.green}>area with sides 10, 10, 12</Note>
    </>
  );
};

const AreaScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (i: number, t: number, d = 12) => ease(f, at(scene, i, t), d);
  const m = MA;
  const [pa, pc, pd, pe, ph, pm] = [A, Cc, D, E, H, M].map(m);
  const X0 = 1000, W = 145;
  const q = (i: number) => X0 + i * W;
  const t16 = wf(scene, 4, 'sixteen');
  return (
    <>
      <Stage>
        <Shade pts={[D, Cc, H, E].map(m)} color={C.primary} o={0.16 * o(0, 0.1) * (1 - o(2, 0.05))} />
        <Shade pts={[A, D, Cc].map(m)} color={C.violet} o={0.22 * o(2, 0.15) * (1 - o(3, 0.05))} />
        <Shade pts={[A, D, M].map(m)} color={C.amber} o={0.3 * o(2, 0.6)} />
        <Shade pts={[A, M, H].map(m)} color="#ec4899" o={0.28 * o(3, 0.3)} />
        <Base m={m} med={[0, 0, 0]} fill={0} letters={{ A: 1, B: 1, C: 1, D: 1, E: 1, H: 1, M: o(1, 0.3) }} />
        <circle cx={pm[0]} cy={pm[1]} r={9} fill={C.ink} opacity={o(1, 0.3)} />
        <Seg a={pa} b={ph} color={C.violet} w={9} /><Seg a={pa} b={pd} color={C.blue} w={9} /><Seg a={pd} b={ph} color={C.amber} w={9} />
        <g opacity={o(0, 0.1)}>
          <Seg a={pd} b={pc} color={C.ink} w={5} dash="12 9" /><Seg a={pc} b={ph} color={C.ink} w={5} dash="12 9" /><Seg a={pe} b={ph} color={C.ink} w={5} dash="12 9" /><Seg a={pd} b={pe} color={C.ink} w={5} dash="12 9" />
        </g>
        <Seg a={pc} b={pe} color={C.ink} w={5} o={o(1, 0.1)} />
        <Tk a={pd} b={pm} n={1} o={o(3, 0.3)} /><Tk a={pm} b={ph} n={1} o={o(3, 0.3)} />
        <Tk a={pc} b={pm} n={2} o={o(1, 0.5)} /><Tk a={pm} b={pe} n={2} o={o(1, 0.5)} />
        {/* AC as four equal parts */}
        <g opacity={o(1, 0.4) * (1 - o(2, 0.05, 8))}>
          {range(4).map((i) => <rect key={i} x={q(i)} y={330} width={W} height={60} fill={i < 3 ? C.violet : C.line} opacity={i < 3 ? 0.55 : 1} stroke={C.bg} strokeWidth={4} />)}
          <Lbl p={[q(0), 440]} t="A" /><Lbl p={[q(2), 440]} t="E" /><Lbl p={[q(3), 440]} t="M" /><Lbl p={[q(4), 440]} t="C" />
        </g>
        {/* bar of four quarters */}
        <g opacity={o(4, 0.1) * (1 - o(6, 0.05, 8))}>
          {range(4).map((i) => <rect key={i} x={q(i)} y={300} width={W} height={90} fill={C.green} opacity={i < 3 ? 0.6 : 0.6 * ease(f, wf(scene, 5, 'four'), 16)} stroke={C.bg} strokeWidth={5} />)}
          <rect x={q(3)} y={300} width={W} height={90} fill="none" stroke={C.green} strokeWidth={5} strokeDasharray="10 8" />
          {range(3).map((i) => <Lbl key={i} p={[q(i) + 72, 345]} t="16" size={48} o={ease(f, t16 + i * 6, 8)} />)}
          <Lbl p={[q(3) + 72, 345]} t="16" size={48} o={ease(f, wf(scene, 5, 'four'), 8)} />
        </g>
      </Stage>
      <Eq x={1000} y={170} tex="EH=DC" start={wf(scene, 0, 'matches')} out={at(scene, 1, 0)} />
      <EqSplit x={1000} y={150} parts={[['AM', at(scene, 1, 0.45)], ['=\\dfrac34\\,AC', wf(scene, 1, 'three quarters')]]} out={at(scene, 2, 0.02)} />
      <Eq x={1000} y={95} tex="ADC=\dfrac12\ \text{of the whole}" start={wf(scene, 2, 'half of')} out={at(scene, 4, 0)} color={C.violet} size={52} />
      <EqSplit x={1000} y={250} parts={[['ADM=\\dfrac34\\times\\dfrac12', wf(scene, 2, 'three quarters')], ['=\\dfrac38', wf(scene, 2, 'three eighths')]]} out={at(scene, 4, 0)} color={C.amber} size={52} />
      <Note x={1000} y={400} start={wf(scene, 2, 'three quarters') + 15} out={at(scene, 4, 0)} size={48} w={780}>same height from D</Note>
      <EqSplit x={1000} y={490} parts={[['\\dfrac38+\\dfrac38', wf(scene, 3, 'together')], ['=\\dfrac68', wf(scene, 3, 'six eighths')], ['=\\dfrac34', wf(scene, 3, 'three quarters')]]} out={at(scene, 4, 0)} color="#ec4899" size={52} />
      <Eq x={1000} y={440} tex="3\times16=48" start={t16} out={at(scene, 6, 0.05)} />
      <EqSplit x={1000} y={560} parts={[['4\\times16', wf(scene, 5, 'four')], ['=64', wf(scene, 5, 'sixty four')]]} out={at(scene, 6, 0.05)} color={C.green} />
      <Eq x={1000} y={680} tex="48\times\dfrac43=64\ \checkmark" start={wf(scene, 5, 'forty eight')} out={at(scene, 6, 0.05)} color={C.green} />
      <div style={{ position: 'absolute', left: 1000, top: 300, display: 'flex', flexDirection: 'column', gap: 36, opacity: o(6, 0.3) }}>
        <Pill x={0} y={0} color={C.primary} style={{ position: 'relative', left: 0, top: 0, fontSize: 48 }}>Any three medians: build it</Pill>
        <Pill x={0} y={0} color={C.violet} style={{ position: 'relative', left: 0, top: 0, fontSize: 48 }}>Two that match: mirror line</Pill>
      </div>
    </>
  );
};

/** The 10-10-12 triangle (apex 8 above the middle of the 12), drawn at 40 px a unit. */
const T1: Pt[] = [[0, 0], [12, 0], [6, 8]];
const Traps: SceneComponent = ({ scene }) => {
  const o = (i: number, t: number, d = 10) => ease(useCurrentFrame(), at(scene, i, t), d);
  const card = (i: number) => o(i, 0, 10) * (i < 4 ? 1 - o(i + 1, 0, 8) : 1);
  const tm: Mp = (p) => [130 + 40 * p[0], 700 - 40 * p[1]];
  const [tl, tr, tt] = T1.map(tm);
  const foot: Pt = [tt[0], tl[1]];
  const triOp = card(0) + card(4);
  const figOp = o(1, 0, 10) * (1 - o(4, 0, 8));
  const Head: React.FC<{ i: number; ch: string; v: string }> = ({ i, ch, v }) => (
    <div style={{ position: 'absolute', left: 760, top: 110, display: 'flex', alignItems: 'center', gap: 24, opacity: card(i) }}>
      <div style={{ width: 90, height: 90, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{ch}</div>
      <div style={{ fontSize: 80, fontWeight: 900, color: C.red }}>{v}</div>
    </div>
  );
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <g opacity={figOp}>
          <Base m={MT} chips={0} med={[1, 1, 1]} medW={5} />
          <Seg a={MT(A)} b={MT(G)} color={C.red} w={11} o={o(3, 0.2) * (1 - o(4, 0, 8))} />
          <circle cx={MT(G)[0]} cy={MT(G)[1]} r={9} fill={C.ink} opacity={o(3, 0.2)} />
        </g>
        <g opacity={triOp}>
          <path d={`M ${tl.join(' ')} L ${tr.join(' ')} L ${tt.join(' ')} Z`} fill={C.red} fillOpacity={0.1} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <Lbl p={[(tl[0] + tt[0]) / 2 - 44, (tl[1] + tt[1]) / 2 - 6]} t="10" color={C.amber} />
          <Lbl p={[(tr[0] + tt[0]) / 2 + 44, (tr[1] + tt[1]) / 2 - 6]} t="10" color={C.violet} />
          <Lbl p={[(tl[0] + tr[0]) / 2, tl[1] + 52]} t="12" color={C.blue} />
          <g opacity={o(4, 0.3)}>
            <Seg a={tt} b={foot} color={C.muted} w={5} dash="10 9" />
            <RightAngle at={foot} o={1} />
            <Lbl p={[tt[0] + 34, (tt[1] + tl[1]) / 2]} t="8" />
          </g>
        </g>
      </Stage>
      <Head i={0} ch="B" v="48" /><Head i={1} ch="A" v="36" /><Head i={2} ch="D" v="72" /><Head i={3} ch="D" v="72" /><Head i={4} ch="E" v="96" />
      <div style={{ opacity: card(0) }}>
        <Eq x={760} y={260} tex="48=\text{area with SIDES } 10,\,10,\,12" start={at(scene, 0, 0.3)} size={52} color={C.red} />
        <Eq x={760} y={400} tex="48=\dfrac34\ \text{of ours}" start={at(scene, 0, 0.75)} size={60} />
      </div>
      <div style={{ opacity: card(1) }}>
        <Eq x={760} y={260} tex="\dfrac34\times48=36" start={at(scene, 1, 0.25)} color={C.red} size={64} />
        <Pill x={760} y={450} color={C.amber} style={{ fontSize: 48, ...fadeUp(f, at(scene, 1, 0.7)) }}>ours is bigger than 48</Pill>
      </div>
      <div style={{ opacity: card(2) }}>
        <Eq x={760} y={260} tex="48\times\cancel{\dfrac32}=72" start={wf(scene, 2, 'three over')} color={C.red} size={64} />
        <Eq x={760} y={450} tex="\text{should be}\times\dfrac43" start={wf(scene, 2, 'four over')} color={C.green} size={60} />
      </div>
      <div style={{ opacity: card(3) }}>
        <Eq x={760} y={260} tex="\text{long part}\times\dfrac32=\text{whole median}" start={at(scene, 3, 0.3)} size={50} />
        <Pill x={760} y={450} color={C.amber} style={{ fontSize: 48, ...fadeUp(f, at(scene, 3, 0.6)) }}>a length rule, not an area rule</Pill>
      </div>
      <div style={{ opacity: card(4) }}>
        <Eq x={760} y={260} tex="12\times8=96" start={wf(scene, 4, 'twelve times')} color={C.red} size={64} />
        <Eq x={760} y={400} tex="\text{missing }\dfrac12\text{ !}" start={wf(scene, 4, 'forgets')} color={C.red} size={64} />
      </div>
    </>
  );
};

const Sticks: React.FC<{ x: number; y: number; start: number; gap?: number }> = ({ x, y, start, gap = 0 }) => {
  const f = useCurrentFrame();
  const st = [{ l: 16, c: C.amber }, { l: 17, c: C.violet }, { l: 17, c: C.blue }];
  return (
    <>
      {st.map((s, i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: y + i * 96, display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, start + i * gap) }}>
          <div style={{ width: s.l * 30, height: 26, borderRadius: 13, background: s.c }} />
          <div style={{ fontSize: 50, fontWeight: 900, color: s.c }}>{s.l}</div>
        </div>
      ))}
    </>
  );
};
const VarCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: 130, width: 1000, background: C.card, borderRadius: 32, padding: '36px 46px', fontSize: 50, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      A triangle has medians of lengths <b>16, 17, and 17</b>. What is its area?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VarCard />
    <Sticks x={160} y={470} start={wf(scene, 0, 'sixteen')} gap={36} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VarCard />
    <Sticks x={160} y={470} start={0} />
    <Countdown scene={scene} seconds={5} x={1500} y={520} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (i: number, t: number, d = 12) => ease(f, at(scene, i, t), d);
  const m: Mp = (p) => [160 + 32 * p[0], 690 - 32 * p[1]];
  const [pl, pr, pt, ft] = [[0, 0], [16, 0], [8, 15], [8, 0]].map((p) => m(p as Pt));
  const t40 = wf(scene, 3, 'forty');
  return (
    <>
      <Stage>
        <Shade pts={[pl, pr, pt]} color={C.green} o={0.1 * o(0, 0.3)} />
        <Seg a={pl} b={pr} color={C.amber} w={11} p={o(0, 0.1, 20)} />
        <Seg a={pl} b={pt} color={C.violet} w={11} p={o(0, 0.25, 20)} />
        <Seg a={pr} b={pt} color={C.blue} w={11} p={o(0, 0.4, 20)} />
        <Lbl p={[(pl[0] + pr[0]) / 2, pl[1] + 100]} t="16" color={C.amber} o={o(0, 0.5)} />
        <Lbl p={[(pl[0] + pt[0]) / 2 - 56, (pl[1] + pt[1]) / 2]} t="17" color={C.violet} o={o(0, 0.55)} />
        <Lbl p={[(pr[0] + pt[0]) / 2 + 56, (pr[1] + pt[1]) / 2]} t="17" color={C.blue} o={o(0, 0.6)} />
        <Seg a={pt} b={ft} color={C.muted} w={6} dash="10 9" p={o(0, 0.75, 16)} />
        <RightAngle at={ft} o={o(0, 0.9)} />
        <Lbl p={[(pl[0] + ft[0]) / 2, pl[1] + 52]} t="8" size={48} o={o(0, 0.85)} /><Lbl p={[(ft[0] + pr[0]) / 2, pl[1] + 52]} t="8" size={48} o={o(0, 0.88)} />
        <Lbl p={[ft[0] + 46, (pt[1] + ft[1]) / 2]} t="15" color={C.green} size={48} o={ease(f, wf(scene, 1, 'height'), 10)} />
        {/* bar of four quarters */}
        {range(4).map((i) => <rect key={i} x={700 + i * 270} y={500} width={270} height={90} fill={C.green} opacity={i < 3 ? 0.6 * o(3, 0.05) : 0.6 * o(3, 0.5, 16)} stroke={C.bg} strokeWidth={5} />)}
        <rect x={700 + 3 * 270} y={500} width={270} height={90} fill="none" stroke={C.green} strokeWidth={5} strokeDasharray="10 8" opacity={o(3, 0.05)} />
        {range(4).map((i) => <Lbl key={i} p={[835 + i * 270, 545]} t="40" size={48} o={i < 3 ? ease(f, t40 + i * 6, 8) : o(3, 0.5, 16)} />)}
      </Stage>
      <Eq x={700} y={130} tex="8,\ 15,\ 17" start={at(scene, 1, 0.3)} />
      <Text x={1080} y={142} w={700} size={50} weight={800} color={C.green} style={fadeUp(f, wf(scene, 1, 'height'))}>height = 15</Text>
      <EqSplit x={700} y={230} parts={[['\\dfrac12\\times16\\times15', wf(scene, 2, 'one half')], ['=120', wf(scene, 2, 'one hundred')]]} />
      <Pill x={700} y={400} color={C.violet} style={{ fontSize: 48, ...fadeUp(f, wf(scene, 2, 'three quarters')) }}>that is 3/4 of the area</Pill>
      <Eq x={700} y={640} tex="4\times40=160" start={wf(scene, 3, 'one hundred sixty')} color={C.green} size={64} />
      <Answer x={1650} y={310} value="160" start={lineEnd(scene, 3)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (i: number, t: number, d = 12) => ease(f, at(scene, i, t), d);
  const [pa, pd, ph] = [A, D, H].map(MA);
  return (
    <>
      <Stage>
        <Base m={MA} med={[0, 0, 0]} fill={0.6} />
        <path d={`M ${pa.join(' ')} L ${pd.join(' ')} L ${ph.join(' ')} Z`} fill={C.green} fillOpacity={0.14} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" opacity={o(0, 0.1)} />
        <Seg a={pa} b={pd} color={C.blue} w={11} o={o(0, 0.1)} /><Seg a={pd} b={ph} color={C.amber} w={11} o={o(0, 0.1)} /><Seg a={pa} b={ph} color={C.violet} w={11} o={o(0, 0.1)} />
      </Stage>
      <Eq x={1000} y={150} tex="\text{median triangle}" start={at(scene, 0, 0.3)} size={52} />
      <Eq x={1000} y={250} tex="=\dfrac34\ \text{of the area}" start={at(scene, 0, 0.5)} color={C.green} size={56} />
      <Eq x={1000} y={450} tex="\text{area}=\dfrac43\times\text{median triangle}" start={wf(scene, 1, 'multiply')} size={56} />
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-center': Center,
  'sol1-mirror': Mirror,
  'sol1-base': BaseScene,
  'sol1-answer': Answer1,
  'sol2-build': Build,
  'sol2-area': AreaScene,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the triangle with its three medians and their lengths; no sides given, no answer.
export const Thumb: React.FC = () => {
  const cm: Mp = (p) => [340 + 54 * p[0] - 2 * p[1], 530 - 34 * p[1]];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['No side', <span style={{ color: C.red }}>lengths?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <path d={`M ${[A, B, Cc].map(cm).map((p) => p.join(' ')).join(' L ')} Z`} fill={C.card} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
        {MEDS.map((d, i) => <line key={i} x1={cm(d.a)[0]} y1={cm(d.a)[1]} x2={cm(d.b)[0]} y2={cm(d.b)[1]} stroke={d.c} strokeWidth={13} strokeLinecap="round" />)}
        <Chip p={cm(lerp(A, D, 0.3))} t="12" color={C.blue} size={60} />
        <Chip p={cm(lerp(B, E, 0.3))} t="10" color={C.amber} size={60} />
        <Chip p={cm(lerp(Cc, F, 0.3))} t="10" color={C.violet} size={60} />
      </svg>
    </ThumbFrame>
  );
};
