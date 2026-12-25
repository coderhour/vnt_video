import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-curved-path-two-arcs';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const INK = '#333333';
const VIO = C.violet; // inner edge
const GRN = C.primary; // outer edge
const OK = C.green;
const RED = C.red;
const AMB = '#f59e0b'; // width
const FILL = 'rgba(12,194,129,0.18)';

type Pt = [number, number];
/** Ring piece: centre, first ray angle (deg, y up), span (deg), inner and outer radius in px. */
type FP = { cx: number; cy: number; a0: number; span: number; r1: number; r2: number };
const OFF_I: FP = { cx: 960, cy: 800, a0: 20, span: 140, r1: 368, r2: 528 }; // intro: off scale
const OFF_Q: FP = { cx: 500, cy: 700, a0: 20, span: 140, r1: 276, r2: 396 }; // question: off scale
const TRUE: FP = { cx: 150, cy: 800, a0: 0, span: 90, r1: 312, r2: 520 }; // 26 px per metre
const CIRC: FP = { cx: 400, cy: 480, a0: 0, span: 90, r1: 192, r2: 320 }; // 16 px per metre, whole circles fit
const VAR_Q: FP = { cx: 500, cy: 700, a0: 40, span: 100, r1: 230, r2: 400 }; // variant, off scale
const VAR_A: FP = { cx: 150, cy: 800, a0: 0, span: 60, r1: 300, r2: 420 }; // 20 px per metre
const mix = (a: FP, b: FP, t: number): FP => ({
  cx: a.cx + (b.cx - a.cx) * t, cy: a.cy + (b.cy - a.cy) * t, a0: a.a0 + (b.a0 - a.a0) * t,
  span: a.span + (b.span - a.span) * t, r1: a.r1 + (b.r1 - a.r1) * t, r2: a.r2 + (b.r2 - a.r2) * t,
});
const P = (p: FP, r: number, a: number): Pt => [p.cx + r * Math.cos((a * Math.PI) / 180), p.cy - r * Math.sin((a * Math.PI) / 180)];
const arcD = (p: FP, r: number, a: number, b: number, rev = false) => {
  const A = P(p, r, rev ? b : a), B = P(p, r, rev ? a : b);
  return `M ${A[0]} ${A[1]} A ${r} ${r} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${rev ? 1 : 0} ${B[0]} ${B[1]}`;
};

/** Frame in the scene where `phrase` (a char-share estimate) is spoken in line i. */
const cp = (s: Scene, i: number, phrase: string, off = 0) => {
  const l = s.lines[i];
  const t = l.text.replace(/<[^>]*>/g, '').toLowerCase();
  const k = t.indexOf(phrase.toLowerCase());
  return l.from + Math.round((l.frames * Math.max(0, k)) / t.length) + off;
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;
const vis = (f: number, start: number, end = INF, d = 10) => (f < start ? 0 : ease(f, start, d) * (1 - ease(f, end - 7, 7)));
const bump = (f: number, start: number, dur = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / dur)));

// ---------------------------------------------------------------- SVG pieces (inside <Stage>)
const Fig: React.FC<{ p: FP; s1?: number; s2?: number; h1?: number; h2?: number; fill?: string; fillStart?: number; c1?: string; c2?: string; end?: number }> = ({
  p, s1 = -99, s2 = -99, h1, h2, fill = FILL, fillStart = -99, c1 = VIO, c2 = GRN, end = INF,
}) => {
  const f = useCurrentFrame();
  const a1 = p.a0, a2 = p.a0 + p.span;
  const o = vis(f, fillStart, end);
  const q1 = ease(f, s1, 26), q2 = ease(f, s2, 26);
  const ring = `${arcD(p, p.r2, a1, a2)} L ${P(p, p.r1, a2)[0]} ${P(p, p.r1, a2)[1]} ${arcD(p, p.r1, a1, a2, true).replace(/^M [^A]*/, '')} Z`;
  const e = (a: number) => <line x1={P(p, p.r1, a)[0]} y1={P(p, p.r1, a)[1]} x2={P(p, p.r2, a)[0]} y2={P(p, p.r2, a)[1]} stroke="#2b3a4a" strokeWidth={6} strokeLinecap="round" />;
  return (
    <g opacity={o}>
      <path d={ring} fill={fill} />
      {e(a1)}
      {e(a2)}
      <path d={arcD(p, p.r1, a1, a2)} fill="none" stroke={c1} strokeWidth={9 + 8 * (h1 === undefined ? 0 : bump(f, h1))} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - q1} />
      <path d={arcD(p, p.r2, a1, a2)} fill="none" stroke={c2} strokeWidth={9 + 8 * (h2 === undefined ? 0 : bump(f, h2))} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - q2} />
    </g>
  );
};
const Circ: React.FC<{ p: FP; r: number; color: string; start: number; end?: number; w?: number }> = ({ p, r, color, start, end = INF, w = 6 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return <circle cx={p.cx} cy={p.cy} r={r} fill="none" stroke={color} strokeWidth={w} strokeDasharray="16 12" opacity={o} />;
};
const Ln: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; start: number; end?: number; dash?: boolean; grow?: number }> = ({ a, b, color = INK, w = 6, start, end = INF, dash = false, grow = 0 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  const k = grow ? ease(f, start, grow) : 1;
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * k} y2={a[1] + (b[1] - a[1]) * k} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '4 14' : undefined} opacity={o} />;
};
/** Width bracket along the end ray at angle `a`, pushed out by `off` on the side away from the path. */
const Brace: React.FC<{ p: FP; a: number; out: number; off?: number; start: number; end?: number; label?: string; lc?: string }> = ({ p, a, out, off = 28, start, end = INF, label, lc = AMB }) => {
  const u: Pt = [Math.cos((out * Math.PI) / 180), -Math.sin((out * Math.PI) / 180)];
  const A = P(p, p.r1, a), B = P(p, p.r2, a);
  const A2: Pt = [A[0] + u[0] * off, A[1] + u[1] * off], B2: Pt = [B[0] + u[0] * off, B[1] + u[1] * off];
  const m: Pt = [(A2[0] + B2[0]) / 2 + u[0] * 46, (A2[1] + B2[1]) / 2 + u[1] * 46];
  return (
    <>
      <Stage>
        <Ln a={A2} b={B2} color={AMB} w={8} start={start} end={end} grow={14} />
        <Ln a={A2} b={[A2[0] + u[0] * 14, A2[1] + u[1] * 14]} color={AMB} w={8} start={start} end={end} />
        <Ln a={B2} b={[B2[0] + u[0] * 14, B2[1] + u[1] * 14]} color={AMB} w={8} start={start} end={end} />
      </Stage>
      {label !== undefined && <Lab x={m[0]} y={m[1]} color={lc} start={start + 6} end={end}>{label}</Lab>}
    </>
  );
};

// ---------------------------------------------------------------- HTML pieces
const Lab: React.FC<{ x: number; y: number; size?: number; color?: string; start?: number; end?: number; children: React.ReactNode }> = ({ x, y, size = 56, color = INK, start = -99, end = INF, children }) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end);
  if (v <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, lineHeight: 1.1, opacity: v, textShadow: color === '#fff' ? 'none' : '0 0 6px #fff, 0 0 6px #fff, 0 0 10px #fff' }}>{children}</div>;
};
const T: React.FC<{ tex: string; size?: number; color?: string }> = ({ tex, size = 56, color }) => <Tex tex={tex} size={size} color={color} />;
const Pl: React.FC<{ x: number; y: number; start?: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start = -99, end = INF, color, size = 48, soft = false, children }) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end, 8);
  if (v <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, opacity: v, whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{children}</div>
  );
};
type Part = [string, number];
/** KaTeX parts on one baseline, each fading in at its own frame. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; end?: number; center?: boolean }> = ({ x, y, parts, size = 64, color = INK, end = INF, center = false }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, -50%)`, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 ? color : INK} />
        </span>
      ))}
    </div>
  );
};
const Note: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end = INF, color = INK, size = 52, children }) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end);
  if (v <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, color, lineHeight: 1.25, opacity: v, transform: `translateY(${(1 - v) * 14}px)` }}>{children}</div>;
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const QMark: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 130 }) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end, 8);
  if (v <= 0) return null;
  const k = pop(f, start) * (1 + 0.05 * Math.sin(f / 6));
  return <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900, opacity: v, transform: `scale(${k})`, boxShadow: '0 10px 28px rgba(123,97,255,0.35)' }}>?</div>;
};
const ScaleTag: React.FC<{ text: string; start?: number; end?: number }> = ({ text, start = -99, end = INF }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 60, top: 124, background: '#ece9ff', color: VIO, borderRadius: 999, padding: '4px 24px', fontSize: 40, fontWeight: 800, opacity: vis(f, start, end, 8) }}>{text}</div>;
};
/** Answer choices A–E; `state[i]` = [colour, from-frame] turns a chip red / green. */
const VALS = ['45', '60', '90', '120', '180'];
const ChoiceRow: React.FC<{ y: number; start: number; step?: number; state?: Record<number, [string, number]> }> = ({ y, start, step = 8, state = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 200, top: y, display: 'flex', gap: 30, transform: 'translateY(-50%)' }}>
      {VALS.map((v, i) => {
        const st = state[i];
        const on = st && f >= st[1];
        const col = on ? st[0] : INK;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * step, 10), whiteSpace: 'nowrap', background: on ? col : '#fff', color: on ? '#fff' : INK, border: `4px solid ${col}`, borderRadius: 999, padding: '6px 28px', fontSize: 48, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            {'ABCDE'[i]} · {v}
          </div>
        );
      })}
    </div>
  );
};
const Seq: React.FC<{ s: Scene; i: number; parts: [React.ReactNode, string][] }> = ({ s, i, parts }) => {
  const f = useCurrentFrame();
  return (
    <>
      {parts.map(([n, ph], k) => (
        <span key={k} style={{ opacity: ease(f, cp(s, i, ph), 10) }}>{n} </span>
      ))}
    </>
  );
};
const Fx: React.FC<{ tex: string }> = ({ tex }) => <T tex={tex} size={52} />;
/** The question text card; each sentence appears with its line. */
const QCard: React.FC<{ s: Scene; x?: number; y?: number; w?: number; withAsk?: boolean; i0?: number }> = ({ s, x = 960, y = 140, w = 900, i0 = 1 }) => {
  const f = useCurrentFrame();
  const o = (i: number) => ease(f, at(s, i, 0), 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 46, fontWeight: 700, lineHeight: 1.4, opacity: ease(f, at(s, i0, 0), 8) }}>
      <span style={{ opacity: o(i0) }}>A curved path has two edges that are arcs with the <b>same center</b> and the <b>same angle</b>. </span>
      <span style={{ opacity: o(i0 + 1) }}>The inner edge is <Fx tex={String.raw`6\pi`} /> m long, the outer edge is <Fx tex={String.raw`10\pi`} /> m long, </span>
      <span style={{ opacity: o(i0 + 2) }}>and the path is 8 m wide. <span style={{ background: C.primarySoft, borderRadius: 8, padding: '0 6px' }}>What is the angle of the arcs, in degrees?</span></span>
    </div>
  );
};
const Facts: React.FC<{ lines: [string, string][]; x: number; y: number }> = ({ lines, x, y }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: 'column', gap: 6 }}>
    {lines.map(([l, t], i) => (
      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 48, fontWeight: 800, color: INK }}>
        <span style={{ minWidth: 150 }}>{l}</span>
        <T tex={t} size={56} />
      </div>
    ))}
  </div>
);

// figure labels: 6π inside the inner arc, 10π outside the outer arc
const Labels: React.FC<{ p: FP; inner: string; outer: string; start: number; startO?: number; width?: string; sw?: number; wa?: number; wout?: number; di?: number; dout?: number }> = ({ p, inner, outer, start, startO, width, sw = start, wa, wout, di = 62, dout = 58 }) => {
  const m = p.a0 + p.span / 2;
  const a = P(p, p.r1 - di, m), b = P(p, p.r2 + dout, m);
  return (
    <>
      <Lab x={a[0]} y={a[1]} color={VIO} start={start}><T tex={inner} size={60} color={VIO} /></Lab>
      <Lab x={b[0]} y={b[1]} color={GRN} start={startO ?? start}><T tex={outer} size={60} color={GRN} /></Lab>
      {width !== undefined && wa !== undefined && wout !== undefined && <Brace p={p} a={wa} out={wout} start={sw} label={width} />}
    </>
  );
};

// ================================================================ intro
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig p={OFF_I} s1={4} s2={14} />
    </Stage>
    <ScaleTag text="not to scale" />
    <Pl x={960} y={205} color={GRN} soft start={cp(scene, 0, 'three measurements') - 10}>outer edge</Pl>
    <Pl x={960} y={515} color={VIO} soft start={cp(scene, 0, 'three measurements')}>inner edge</Pl>
    <Pl x={1640} y={590} color={AMB} soft start={cp(scene, 0, 'three measurements') + 10}>width</Pl>
    <QMark x={960} y={730} start={cp(scene, 0, 'one missing angle')} />
  </>
);

// ================================================================ question / asked / try1
const Question: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig p={OFF_Q} h1={cp(scene, 1, 'two edges', 8)} h2={cp(scene, 1, 'same center', 8)} />
      <circle cx={500} cy={700} r={12 * pop(useCurrentFrame(), cp(scene, 1, 'same center'))} fill={INK} />
    </Stage>
    <ScaleTag text="not to scale" />
    <QCard s={scene} />
    <Pl x={1270} y={650} color={VIO} soft size={48} start={cp(scene, 1, 'same center')}>same center, same angle</Pl>
    <Labels p={OFF_Q} inner={String.raw`6\pi`} outer={String.raw`10\pi`} start={at(scene, 2, 0.25)} startO={at(scene, 2, 0.7)} width="8" sw={at(scene, 3, 0.1)} wa={OFF_Q.a0} wout={OFF_Q.a0 - 90} />
    <ChoiceRow y={775} start={at(scene, 4, 0.15)} step={14} />
  </>
);
const Asked: SceneComponent = ({ scene }) => {
  const q: FP = { cx: 1400, cy: 690, a0: 70, span: 40, r1: 200, r2: 520 };
  return (
    <>
      <Stage>
        <Fig p={OFF_Q} />
        <Fig p={q} fill="rgba(245,158,11,0.28)" fillStart={0} s1={cp(scene, 0, 'bitten off')} s2={cp(scene, 0, 'outer edge')} />
        <path d={`M ${q.cx} ${q.cy} L ${P(q, 200, 70)[0]} ${P(q, 200, 70)[1]} ${arcD(q, 200, 70, 110).replace(/^M [^A]*/, '')} Z`} fill="none" stroke="#9aa5b1" strokeWidth={5} strokeDasharray="12 10" opacity={ease(useCurrentFrame(), cp(scene, 0, 'bitten off'), 10)} />
        <Ln a={P(OFF_Q, OFF_Q.r1, OFF_Q.a0)} b={[OFF_Q.cx, OFF_Q.cy]} color={INK} w={7} dash start={cp(scene, 1, 'straight sides')} grow={20} />
        <Ln a={P(OFF_Q, OFF_Q.r1, OFF_Q.a0 + OFF_Q.span)} b={[OFF_Q.cx, OFF_Q.cy]} color={INK} w={7} dash start={cp(scene, 1, 'straight sides')} grow={20} />
        <circle cx={500} cy={700} r={12} fill={INK} />
      </Stage>
      <ScaleTag text="not to scale" />
      <Lab x={1700} y={250} color={GRN} start={cp(scene, 0, 'outer edge')} size={56}>crust</Lab>
      <Lab x={1650} y={520} color={VIO} start={cp(scene, 0, 'inner edge')} size={56}>bite</Lab>
      <QMark x={500} y={650} start={cp(scene, 1, 'the tip')} size={110} />
      <ChoiceRow y={775} start={-30} step={0} />
    </>
  );
};
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig p={OFF_Q} />
    </Stage>
    <ScaleTag text="not to scale" />
    <Labels p={OFF_Q} inner={String.raw`6\pi`} outer={String.raw`10\pi`} start={-30} width="8" wa={OFF_Q.a0} wout={OFF_Q.a0 - 90} sw={-30} />
    <Facts x={900} y={150} lines={[['inner', String.raw`6\pi`], ['outer', String.raw`10\pi`], ['width', '8'], ['angle', '?']]} />
    <ChoiceRow y={775} start={-30} step={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={410} tick={TICK} />
  </>
);

// ================================================================ solution 1
const SolRadii: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = ease(f, 8, 34);
  const p = mix(OFF_Q, TRUE, t);
  const demo: FP = { cx: 1050, cy: 790, a0: 20, span: 60, r1: 110, r2: 220 };
  const d0 = cp(scene, 0, 'twice as big'), d1 = cp(scene, 0, 'twice as long');
  const L1 = at(scene, 1, 0);
  const blk = (k: number) => TRUE.cy - (k + 1) * 104;
  const bs = [0, 1, 2, 3, 4].map((k) => (k < 3 ? cp(scene, 2, 'three equal', 6 + k * 14) : cp(scene, 2, 'and the outer', 6 + (k - 3) * 14)));
  return (
    <>
      <Stage>
        <Fig p={p} />
        {/* small demo: two arcs, one angle */}
        <Ln a={[demo.cx, demo.cy]} b={P(demo, 225, 20)} start={d0 - 20} end={L1} w={5} />
        <Ln a={[demo.cx, demo.cy]} b={P(demo, 225, 80)} start={d0 - 20} end={L1} w={5} />
        <g opacity={vis(f, d0 - 20, L1)}>
          <path d={arcD(demo, 110, 20, 80)} fill="none" stroke={VIO} strokeWidth={10} strokeLinecap="round" />
          <path d={arcD(demo, 220, 20, 80)} fill="none" stroke={GRN} strokeWidth={10} strokeLinecap="round" opacity={ease(f, d0, 10)} />
        </g>
        {bs.map((s, k) => {
          const y0 = blk(k), col = k < 3 ? VIO : AMB;
          const o = vis(f, s);
          return o > 0 ? <rect key={k} x={TRUE.cx} y={y0} width={70} height={104} fill={col} opacity={0.88 * o} stroke="#fff" strokeWidth={4} /> : null;
        })}
        {/* radii on the figure */}
        <Ln a={[TRUE.cx, TRUE.cy]} b={P(TRUE, 312, 0)} color={VIO} w={9} start={cp(scene, 4, 'three times four')} grow={14} />
        <Ln a={[TRUE.cx, TRUE.cy]} b={P(TRUE, 520, 90)} color={GRN} w={9} start={cp(scene, 4, 'five times four')} grow={14} />
      </Stage>
      <ScaleTag text="not to scale" end={40} />
      <ScaleTag text="to scale" start={40} />
      <Labels p={TRUE} inner={String.raw`6\pi`} outer={String.raw`10\pi`} start={42} width="8" wa={TRUE.a0 + TRUE.span} wout={180} sw={42} dout={90} />
      {/* L0 demo labels */}
      <Lab x={1450} y={600} start={d0} end={L1} size={56}><T tex={String.raw`\text{radius} \times 2`} size={56} /></Lab>
      <Lab x={1450} y={690} start={d1} end={L1} size={56}><T tex={String.raw`\text{arc} \times 2`} size={56} color={GRN} /></Lab>
      {/* ratio rows */}
      <Eq x={820} y={190} parts={[[String.raw`6\pi : 10\pi`, cp(scene, 1, 'six pi')], [String.raw`= 3 : 5`, cp(scene, 1, 'or three', -4)]]} />
      {[0, 1, 2, 3, 4].map((k) => (
        <Lab key={k} x={TRUE.cx + 35} y={blk(k) + 52} size={48} color="#fff" start={bs[k] + 6} end={at(scene, 3, 0)}>{k + 1}</Lab>
      ))}
      <Eq x={820} y={320} parts={[[String.raw`2 \text{ parts} = 8 \text{ m}`, cp(scene, 3, 'two parts make')]]} color={AMB} />
      <Eq x={820} y={470} parts={[[String.raw`\dfrac{8}{2} = 4 \text{ m per part}`, cp(scene, 3, 'each part')]]} />
      <Eq x={820} y={600} parts={[[String.raw`3 \times 4 = 12 \text{ m}`, cp(scene, 4, 'three times four')]]} color={VIO} />
      <Eq x={820} y={710} parts={[[String.raw`5 \times 4 = 20 \text{ m}`, cp(scene, 4, 'five times four')]]} color={GRN} />
      <Lab x={306} y={770} start={cp(scene, 4, 'twelve')} color={VIO}><T tex="12" size={56} color={VIO} /></Lab>
      <Lab x={92} y={540} start={cp(scene, 4, 'twenty', -22)} color={GRN}><T tex="20" size={56} color={GRN} /></Lab>
      {/* the width: the two outer blocks */}
    </>
  );
};

const SolAngle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = mix(TRUE, CIRC, ease(f, 4, 26));
  const c1 = cp(scene, 0, 'whole inner circle');
  const o4 = at(scene, 4, 0);
  const sq = 46;
  return (
    <>
      <Stage>
        <Fig p={p} />
        <Circ p={CIRC} r={192} color={VIO} start={c1} />
        <Circ p={CIRC} r={320} color={GRN} start={cp(scene, 4, 'outer edge')} />
        {/* the circle splits into four quarters */}
        <Ln a={[CIRC.cx - 192, CIRC.cy]} b={[CIRC.cx + 192, CIRC.cy]} color="#9aa5b1" w={5} start={cp(scene, 2, 'quarter')} grow={14} end={o4} />
        <Ln a={[CIRC.cx, CIRC.cy - 192]} b={[CIRC.cx, CIRC.cy + 192]} color="#9aa5b1" w={5} start={cp(scene, 2, 'quarter')} grow={14} end={o4} />
        <path d={`M ${CIRC.cx} ${CIRC.cy} L ${CIRC.cx + 192} ${CIRC.cy} ${arcD(CIRC, 192, 0, 90).replace(/^M [^A]*/, '')} Z`} fill={VIO} opacity={0.2 * vis(f, cp(scene, 2, 'a quarter of its'), o4)} />
        <Ln a={[CIRC.cx, CIRC.cy]} b={P(CIRC, 192, 0)} color={VIO} w={8} start={c1 + 20} grow={12} />
        {/* right-angle mark, from the answer */}
        <path d={`M ${CIRC.cx + sq} ${CIRC.cy} L ${CIRC.cx + sq} ${CIRC.cy - sq} L ${CIRC.cx} ${CIRC.cy - sq}`} fill="none" stroke={OK} strokeWidth={7} opacity={vis(f, at(scene, 3, 0.1))} />
      </Stage>
      <Lab x={CIRC.cx + 96} y={CIRC.cy + 36} start={c1 + 24} color={VIO}><T tex="12" size={52} color={VIO} /></Lab>
      <Lab x={CIRC.cx + 92} y={CIRC.cy - 118} start={cp(scene, 1, 'six pi')} end={o4} color={VIO}><T tex={String.raw`6\pi`} size={56} color={VIO} /></Lab>
      <Eq x={820} y={160} parts={[[String.raw`2 \times \pi \times 12`, cp(scene, 0, 'two times')], [String.raw`= 24\pi`, cp(scene, 0, 'twenty-four pi')]]} end={o4} />
      <Eq x={820} y={330} parts={[[String.raw`\dfrac{6}{24}`, cp(scene, 1, 'six over')], [String.raw`= \dfrac{1}{4}`, cp(scene, 1, 'is one over')]]} end={o4} />
      <Eq x={820} y={540} parts={[[String.raw`\dfrac{1}{4} \times 360 = ?`, cp(scene, 2, 'a quarter of three')]]} end={o4} />
      <Lab x={1480} y={700} size={190} start={at(scene, 3, 0)} color={OK}><T tex={String.raw`90^\circ`} size={190} color={OK} /></Lab>
      <Pl x={1000} y={760} color={OK} start={at(scene, 3, 0.4)}>C · 90 ✓</Pl>
      <Eq x={820} y={190} parts={[[String.raw`2 \times \pi \times 20 = 40\pi`, cp(scene, 4, 'whole circle')]]} />
      <Eq x={820} y={340} parts={[[String.raw`\dfrac{1}{4} \times 40\pi = 10\pi`, cp(scene, 4, 'a quarter of that')]]} color={OK} />
      <Chime at={lineEnd(scene, 3)} />
    </>
  );
};

// ================================================================ solution 2
const Bar: React.FC<{ x: number; y: number; w: number; frac: number; color: string; start: number; label?: React.ReactNode; shade?: React.ReactNode; h?: number }> = ({ x, y, w, frac, color, start, label, shade, h = 70 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start);
  if (o <= 0) return null;
  const g = ease(f, start, 18);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w * g, height: h, opacity: o }}>
      <div style={{ position: 'absolute', inset: 0, border: `5px solid ${color}`, borderRadius: 14, background: '#fff' }} />
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: w * frac * ease(f, start + 22, 16), background: color, opacity: 0.85, borderRadius: '14px 0 0 14px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 52, fontWeight: 900 }}>{shade}</div>
      {label && <div style={{ position: 'absolute', left: 0, top: -72, fontSize: 48, fontWeight: 800, color, whiteSpace: 'nowrap' }}>{label}</div>}
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3, 0);
  const g = (e: number) => 1 - ease(f, e, 8);
  return (
    <>
      <Stage>
        <g opacity={g(L3)}>
          <Fig p={CIRC} />
          <Circ p={CIRC} r={192} color={VIO} start={-30} />
          <Circ p={CIRC} r={320} color={GRN} start={at(scene, 0, 0.5)} />
        </g>
      </Stage>
      <div style={{ opacity: g(L3) }}>
        <Brace p={CIRC} a={0} out={-90} off={34} start={cp(scene, 1, 'eight meters')} label="8" />
      </div>
      <div style={{ opacity: g(L3) }}>
        <Eq x={820} y={190} parts={[[String.raw`2 \times \pi \times 8 = 16\pi`, cp(scene, 1, 'two pi times')]]} color={AMB} />
        <Eq x={820} y={330} parts={[[String.raw`10\pi - 6\pi = 4\pi`, cp(scene, 2, 'ten pi minus')]]} color={GRN} />
      </div>
      {/* L3: both circles as straight bars, a share of each */}
      <Bar x={250} y={220} w={1400} frac={0.25} color={GRN} start={L3 + 6} label="outer circle" shade={<T tex={String.raw`10\pi`} size={52} color="#fff" />} />
      <Bar x={250} y={380} w={840} frac={0.25} color={VIO} start={L3 + 26} label="inner circle" shade={<T tex={String.raw`6\pi`} size={52} color="#fff" />} />
      <Bar x={250} y={570} w={560} frac={0.25} color={AMB} start={L3 + 46} label={<T tex={String.raw`\text{extra} = 16\pi`} size={52} color={AMB} />} shade={<T tex={String.raw`4\pi`} size={52} color="#fff" />} />
      <Lab x={1260} y={605} size={52} start={L3 + 70} color={INK}>same share of each</Lab>
      <Eq x={250} y={740} parts={[[String.raw`\dfrac{4}{16} = \dfrac{1}{4}`, cp(scene, 4, 'four over')]]} end={at(scene, 5, 0)} />
      <Lab x={1100} y={725} size={150} start={cp(scene, 4, 'ninety degrees')} end={at(scene, 5, 0)} color={OK}><T tex={String.raw`90^\circ`} size={150} color={OK} /></Lab>
      <Note x={250} y={720} w={1500} start={at(scene, 5, 0.1)} size={52} color={INK}>Know the width, not the radii? Compare the extra length.</Note>
      <Chime at={lineEnd(scene, 4)} />
    </>
  );
};

// ================================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2, 0);
  const small: FP = { cx: 400, cy: 560, a0: 0, span: 360, r1: 0, r2: 160 };
  const t0 = cp(scene, 0, 'as a diameter');
  const st: Record<number, [string, number]> = { 2: [OK, -30], 4: [RED, at(scene, 0, 0.3)], 0: [RED, at(scene, 3, 0.15)], 1: [RED, at(scene, 4, 0.15)], 3: [RED, at(scene, 5, 0.15)] };
  const crossAt = cp(scene, 1, 'but eight');
  const gone = ease(f, L2, 8);
  return (
    <>
      <Stage>
        <g opacity={1 - gone}>
          <circle cx={small.cx} cy={small.cy} r={160} fill="rgba(239,67,67,0.08)" stroke={RED} strokeWidth={8} opacity={ease(f, t0, 12)} />
          <Ln a={[small.cx - 160, small.cy]} b={[small.cx + 160, small.cy]} color={AMB} w={9} start={t0} grow={14} />
          <path d={arcD({ ...small, a0: 0 }, 160, 0, 180)} fill="none" stroke={GRN} strokeWidth={16} strokeLinecap="round" opacity={ease(f, cp(scene, 1, 'half of it'), 10)} />
          <Ln a={[small.cx - 190, small.cy - 190]} b={[small.cx + 190, small.cy + 190]} color={RED} w={14} start={crossAt} grow={10} />
          <Ln a={[small.cx + 190, small.cy - 190]} b={[small.cx - 190, small.cy + 190]} color={RED} w={14} start={crossAt + 6} grow={10} />
        </g>
      </Stage>
      <div style={{ opacity: 1 - gone }}>
        <Lab x={small.cx} y={small.cy + 36} size={56} start={t0 + 6} color={AMB}>8</Lab>
        <Eq x={720} y={380} parts={[[String.raw`\text{around} = 8\pi`, cp(scene, 1, 'eight pi around')]]} color={RED} />
        <Eq x={720} y={520} parts={[[String.raw`\dfrac{1}{2} \times 8\pi = 4\pi`, cp(scene, 1, 'four pi looks')]]} color={RED} />
        <Note x={720} y={640} w={1000} start={crossAt} size={52} color={RED}>8 is a gap between radii, not a diameter</Note>
      </div>
      <ChoiceRow y={175} start={-30} step={0} state={st} />
      <Pl x={960} y={278} color={VIO} soft size={56} start={L2 + 10}>the outer arc must be 4π longer</Pl>
      <Eq x={300} y={400} size={56} parts={[[String.raw`\dfrac{1}{8} \times 16\pi = 2\pi`, cp(scene, 3, 'one over eight', 20)], [String.raw`\text{too short}`, cp(scene, 3, 'too short')]]} color={RED} />
      <Eq x={300} y={570} size={56} parts={[[String.raw`\dfrac{1}{6} \times 16\pi < 3\pi`, cp(scene, 4, 'one over six', 20)], [String.raw`\text{too short}`, cp(scene, 4, 'still too short')]]} color={RED} />
      <Eq x={300} y={740} size={56} parts={[[String.raw`\dfrac{1}{3} \times 16\pi > 5\pi`, cp(scene, 5, 'one over three', 20)], [String.raw`\text{too long}`, cp(scene, 5, 'too long')]]} color={RED} />
    </>
  );
};

// ================================================================ variant
const VarFig: React.FC<{ s: Scene; show: number; sw?: number }> = ({ s, show, sw = show + 60 }) => (
  <>
    <Stage>
      <Fig p={VAR_Q} />
    </Stage>
    <ScaleTag text="not to scale" />
    <Labels p={VAR_Q} inner={String.raw`5\pi`} outer={String.raw`7\pi`} start={show} startO={show + 30} width="6" wa={VAR_Q.a0} wout={VAR_Q.a0 - 90} sw={sw} />
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (i: number) => ease(f, at(scene, i, 0), 10);
  return (
    <>
      <VarFig s={scene} show={at(scene, 0, 0.4)} sw={cp(scene, 1, 'six meters')} />
      <div style={{ position: 'absolute', left: 960, top: 150, width: 900, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 46, fontWeight: 700, lineHeight: 1.4, opacity: o(0) }}>
        <span>Inner edge <Fx tex={String.raw`5\pi`} /> m, outer edge <Fx tex={String.raw`7\pi`} /> m. </span>
        <span style={{ opacity: o(1) }}>Same center, same angle, and the path is 6 m wide. </span>
        <span style={{ opacity: o(2), background: C.primarySoft, borderRadius: 8, padding: '0 6px' }}>What is the angle of the arcs, in degrees?</span>
      </div>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VarFig s={scene} show={-30} />
    <Facts x={900} y={150} lines={[['inner', String.raw`5\pi`], ['outer', String.raw`7\pi`], ['width', '6'], ['angle', '?']]} />
    <Countdown scene={scene} seconds={5} x={1600} y={410} tick={TICK} />
  </>
);
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = mix(VAR_Q, VAR_A, ease(f, 8, 34));
  return (
    <>
      <Stage>
        <Fig p={p} />
        <Ln a={[VAR_A.cx, VAR_A.cy]} b={P(VAR_A, 300, 0)} color={VIO} w={9} start={cp(scene, 4, 'fifteen')} grow={14} />
        <Ln a={[VAR_A.cx, VAR_A.cy]} b={P(VAR_A, 420, 60)} color={GRN} w={9} start={cp(scene, 4, 'twenty-one')} grow={14} />
      </Stage>
      <ScaleTag text="not to scale" end={40} />
      <ScaleTag text="to scale" start={40} />
      <Labels p={VAR_A} inner={String.raw`5\pi`} outer={String.raw`7\pi`} start={42} width="6" wa={VAR_A.a0 + VAR_A.span} wout={VAR_A.a0 + VAR_A.span + 90} sw={42} dout={80} />
      <Eq x={820} y={190} parts={[[String.raw`7\pi - 5\pi = 2\pi`, cp(scene, 0, 'seven pi minus')]]} color={GRN} />
      <Eq x={820} y={320} parts={[[String.raw`2 \times \pi \times 6 = 12\pi`, cp(scene, 1, 'two times pi')]]} color={AMB} />
      <Eq x={820} y={450} parts={[[String.raw`\dfrac{2}{12} = \dfrac{1}{6}`, cp(scene, 2, 'two over')]]} />
      <Eq x={820} y={610} parts={[[String.raw`360 \div 6 = ?`, cp(scene, 2, 'one over six of three')]]} />
      <Lab x={1560} y={470} size={170} start={at(scene, 3, 0)} color={OK}><T tex={String.raw`60^\circ`} size={170} color={OK} /></Lab>
      <Lab x={VAR_A.cx + 150} y={VAR_A.cy - 30} start={cp(scene, 4, 'fifteen')} color={VIO} size={52}><T tex="15" size={56} color={VIO} /></Lab>
      <Lab x={P(VAR_A, 470, 60)[0]} y={P(VAR_A, 470, 60)[1]} start={cp(scene, 4, 'twenty-one')} color={GRN} size={52}><T tex="21" size={56} color={GRN} /></Lab>
      <Eq x={820} y={740} parts={[[String.raw`15 + 6 = 21`, cp(scene, 4, 'six apart')]]} />
      <Chime at={lineEnd(scene, 3)} />
    </>
  );
};

// ================================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const p: FP = { cx: 560, cy: 480, a0: 0, span: 90, r1: 190, r2: 320 };
  const t1 = at(scene, 1, 0);
  return (
    <>
      <Stage>
        <Circ p={p} r={190} color={VIO} start={-30} />
        <Circ p={p} r={320} color={GRN} start={-30} />
        <Fig p={p} fillStart={at(scene, 0, 0.3)} s1={at(scene, 0, 0.3)} s2={at(scene, 0, 0.5)} />
      </Stage>
      <Brace p={p} a={0} out={-90} off={34} start={cp(scene, 1, 'two pi times')} />
      <Lab x={965} y={522} size={48} color={AMB} start={cp(scene, 1, 'two pi times')}>width</Lab>
      <Note x={1010} y={190} w={820} start={at(scene, 0, 0.5)} size={56} color={INK}>same angle = same share of each circle</Note>
      <Note x={1010} y={380} w={820} start={t1} size={56} color={AMB}>so the same share of the extra length</Note>
      <Eq x={1010} y={600} parts={[[String.raw`\text{extra} = 2 \times \pi \times \text{width}`, cp(scene, 1, 'two pi times')]]} color={AMB} size={56} />
      <SignOff start={at(scene, 2, 0.1)} text="Stay curious!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-radii': SolRadii,
  'sol1-angle': SolAngle,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: the off-scale path with 6π, 10π, 8 and a "?" at the centre. Hook "How Big a Turn?". No right angle, no choices. */
export const Thumb: React.FC = () => {
  const p: FP = { cx: 320, cy: 500, a0: 20, span: 140, r1: 225, r2: 325 };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>How Big</span>, <span key="b" style={{ color: RED, whiteSpace: 'nowrap' }}>a Turn?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        <svg width={660} height={600} style={{ position: 'absolute', left: 0, top: 0 }}>
          <Fig p={p} />
        </svg>
        <Lab x={330} y={100} size={72} color={GRN}><T tex={String.raw`10\pi`} size={72} color={GRN} /></Lab>
        <Lab x={330} y={330} size={72} color={VIO}><T tex={String.raw`6\pi`} size={72} color={VIO} /></Lab>
        <Lab x={P(p, p.r2, p.a0)[0] - 10} y={P(p, p.r2, p.a0)[1] + 85} size={72} color={AMB}>8</Lab>
        <QMark x={330} y={470} start={-30} size={110} />
      </div>
    </ThumbFrame>
  );
};
