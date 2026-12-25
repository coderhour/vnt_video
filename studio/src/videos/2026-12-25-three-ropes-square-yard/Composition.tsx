import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-three-ropes-square-yard';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GA = C.primary; // rope PA
const GB = C.violet; // rope PB
const GC = '#f59e0b'; // rope PC
const RC = [GA, GB, GC];
const OK = C.green;
const RED = C.red;
const FENCE = '#a9794b';
const PX = 900; // right panel left edge

// ---------- geometry (screen px, y down). A bottom-left, B bottom-right, C top-right, D top-left ----------
type G = { side: number; S: number };
const MAING: G = { side: 5, S: 120 };
const VARG: G = { side: 4, S: 150 };
const PM: [number, number] = [1, 2]; // P in both figures (maths coordinates)
const AX = 190, AY = 810;
const M = (g: G, x: number, y: number): Pt => [AX + g.S * x, AY - g.S * y];
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const mid = (p: Pt, q: Pt): Pt => lerp(p, q, 0.5);
const corners = (g: G): Pt[] => [M(g, 0, 0), M(g, g.side, 0), M(g, g.side, g.side), M(g, 0, g.side)];
const pOf = (g: G) => M(g, PM[0], PM[1]);

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 8, o = 1, dash, p = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  const e = lerp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const TexL: React.FC<{ p: Pt; tex: string; color?: string; size?: number; o?: number }> = ({ p, tex, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <foreignObject x={p[0] - 170} y={p[1] - 70} width={340} height={140} opacity={o} style={{ pointerEvents: 'none' }}>
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, textShadow: `0 0 4px ${C.bg}, 0 0 4px ${C.bg}, 0 0 4px ${C.bg}, 0 0 8px ${C.bg}` }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </foreignObject>
  );

const T = (s: string, size = 46) => <Tex tex={s} size={size} />;
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const win = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));

// ---------- panel pieces ----------
/** An equation row that cross-fades through `steps` (each shown from its frame). */
const EqS: React.FC<{ y: number; steps: { tex: string; at: number }[]; x?: number; size?: number; color?: string; out?: number; box?: string }> = ({ y, steps, x = PX, size = 46, color = C.ink, out, box }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <>
      {steps.map((s, i) => {
        const nxt = steps[i + 1];
        const o = ease(f, s.at, 8) * (nxt ? 1 - ease(f, nxt.at, 8) : 1) * fo;
        if (o <= 0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, ...(box ? { border: `6px solid ${box}`, borderRadius: 22, padding: '2px 22px', background: C.card } : {}) }}>
            <Tex tex={s.tex} size={size} color={color} />
          </div>
        );
      })}
    </>
  );
};
const Eq1: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; box?: string }> = ({ tex, start, ...r }) => (
  <EqS steps={[{ tex, at: start }]} {...r} />
);

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = PX, y, w = 940, start, out, border, children, size = 46 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color, out, children, size = 46 }) => {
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

const Cross: React.FC<{ s?: number; o?: number }> = ({ s = 56, o = 1 }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ opacity: o, flex: 'none' }}><path d="M3 3L17 17M17 3L3 17" stroke={RED} strokeWidth={3.6} strokeLinecap="round" fill="none" /></svg>
);
const Tick: React.FC<{ s?: number; o?: number; color?: string }> = ({ s = 56, o = 1, color = OK }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ opacity: o, flex: 'none' }}><path d="M3 11L8 16L17 4" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
);

const MarkCard: React.FC<{ x?: number; y: number; start: number; mark: 'X' | 'V'; mstart?: number; children: React.ReactNode; size?: number; w?: number; out?: number }> = ({ x = PX, y, start, mark, mstart, children, size = 46, w = 900, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const m = mstart === undefined ? 1 : ease(f, mstart, 10);
  const c2 = mark === 'X' ? RED : OK;
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', border: `7px solid ${c2}`, background: C.card, color: C.ink, borderRadius: 28, padding: '6px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, transform: s.transform, opacity: o }}>
      <span>{children}</span>
      {mark === 'X' ? <Cross s={size * 0.9} o={m} /> : <Tick s={size * 0.9} o={m} />}
    </div>
  );
};

const CH = ['5', '20', '25', '30', '35'];
const ChoiceRow: React.FC<{ y: number; start: number; hi?: number; hs?: number; x?: number; size?: number; out?: number }> = ({ y, start, hi, hs = 0, x = PX, size = 64, out }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: out === undefined ? 1 : 1 - ease(f, out, 10) }}>
      {CH.map((c, i) => {
        const on = i === hi ? ease(f, hs, 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 6, 10), background: on > 0 ? OK : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.62, marginRight: 8 }}>{'ABCDE'[i]}</span>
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

// ---------- figure pieces (inside <Stage>) ----------
const Yard: React.FC<{ g: G; draw?: number; letters?: number; letterOff?: number }> = ({ g, draw = 1, letters = 1 }) => {
  const [A, B, Cc, D] = corners(g);
  const d = `M ${A[0]} ${A[1]} L ${B[0]} ${B[1]} L ${Cc[0]} ${Cc[1]} L ${D[0]} ${D[1]} Z`;
  return (
    <g>
      <path d={d} fill={C.card} opacity={Math.min(1, draw * 2)} />
      <path d={d} fill="none" stroke={FENCE} strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      {[A, B, Cc, D].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={14} fill={FENCE} opacity={draw >= 1 ? 1 : 0} />)}
      <Lbl p={[A[0] - 42, A[1] - 22]} text="A" o={letters} />
      <Lbl p={[B[0] + 44, B[1] - 22]} text="B" o={letters} />
      <Lbl p={[Cc[0] + 44, Cc[1] + 6]} text="C" o={letters} />
      <Lbl p={[D[0] - 42, D[1] + 6]} text="D" o={letters} />
    </g>
  );
};

const Ropes: React.FC<{ g: G; draw?: number[]; w?: number[]; colors?: string[]; to?: Pt[] }> = ({ g, draw = [1, 1, 1], w = [9, 9, 9], colors = RC, to }) => {
  const P = pOf(g);
  const [A, B, Cc] = to ?? corners(g);
  return (
    <>
      <Seg a={P} b={A} color={colors[0]} w={w[0]} p={draw[0]} />
      <Seg a={P} b={B} color={colors[1]} w={w[1]} p={draw[1]} />
      <Seg a={P} b={Cc} color={colors[2]} w={w[2]} p={draw[2]} />
    </>
  );
};

const Chest: React.FC<{ p: Pt; o?: number; s?: number }> = ({ p, o = 1, s = 1 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`} opacity={o}>
      <rect x={-38} y={-16} width={76} height={46} rx={7} fill="#b9803e" stroke="#6b4420" strokeWidth={5} />
      <path d="M -38 -16 Q -38 -46 0 -46 Q 38 -46 38 -16 Z" fill="#d49a52" stroke="#6b4420" strokeWidth={5} strokeLinejoin="round" />
      <rect x={-8} y={-22} width={16} height={22} rx={4} fill="#ffd15c" stroke="#6b4420" strokeWidth={4} />
    </g>
  );

const PDot: React.FC<{ p: Pt; o?: number; label?: boolean }> = ({ p, o = 1, label = true }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={p[0]} cy={p[1]} r={16} fill={C.ink} />
      {label && <Lbl p={[p[0] - 38, p[1] - 36]} text="P" />}
    </g>
  );

const ROFF: Pt[] = [[-112, 0], [10, -70], [58, 12]];
const RopeLabs: React.FC<{ g: G; o?: number[]; tex?: string[]; size?: number }> = ({ g, o = [1, 1, 1], tex = ['\\sqrt5', '2\\sqrt5', '5'], size = 52 }) => {
  const P = pOf(g);
  const cs = corners(g);
  return (
    <>
      {range(3).map((i) => {
        const m = mid(P, cs[i]);
        return <TexL key={i} p={[m[0] + ROFF[i][0] - (i === 0 && g.S === 150 ? 18 : 0), m[1] + ROFF[i][1]]} tex={tex[i]} color={RC[i]} size={size} o={o[i]} />;
      })}
    </>
  );
};

const RA: React.FC<{ p: Pt; d1: Pt; d2: Pt; s?: number; color?: string; o?: number }> = ({ p, d1, d2, s = 28, color = C.ink, o = 1 }) =>
  o <= 0 ? null : (
    <path d={`M ${p[0] + d1[0] * s} ${p[1] + d1[1] * s} L ${p[0] + (d1[0] + d2[0]) * s} ${p[1] + (d1[1] + d2[1]) * s} L ${p[0] + d2[0] * s} ${p[1] + d2[1] * s}`} fill="none" stroke={color} strokeWidth={6} opacity={o} />
  );

const poly = (pts: Pt[]) => `M ${pts.map((p) => p.join(' ')).join(' L ')} Z`;

/** Symbolic figure for solution 1: P with x, y, t, right triangles. All numbers are letters. */
type Sym = { d?: number[]; tri?: number[]; ra?: number; lab?: number[]; names?: string[]; hiY?: number; hiTX?: number; hiLeg?: number; sideT?: number };
const FOOT = (g: G) => ({ F1: M(g, 1, 0), L: M(g, 0, 2), R: M(g, g.side, 2), Tp: M(g, 1, g.side) });
const SymFig: React.FC<{ s: Sym; ropes?: number[] }> = ({ s, ropes = [1, 1, 1] }) => {
  const g = MAING;
  const P = pOf(g);
  const [A, B, Cc] = corners(g);
  const { F1, L, R, Tp } = FOOT(g);
  const d = s.d ?? [1, 1, 1, 1];
  const tri = s.tri ?? [0, 0, 0];
  const lab = s.lab ?? [1, 1, 1, 1, 1];
  const nm = s.names ?? ['x', 'y', 't', 't − x', 't − y'];
  const dash = '14 11';
  const ink = C.ink;
  return (
    <>
      <Yard g={g} />
      {[[A, F1, P], [B, F1, P], [P, R, Cc]].map((pts, i) => <path key={i} d={poly(pts)} fill={RC[i]} opacity={tri[i]} />)}
      <Seg a={P} b={L} color={ink} w={6} dash={dash} p={d[0]} />
      <Seg a={P} b={F1} color={ink} w={6} dash={dash} p={d[1]} />
      <Seg a={P} b={R} color={ink} w={6} dash={dash} p={d[2]} />
      <Seg a={P} b={Tp} color={ink} w={6} dash={dash} p={d[3]} />
      <Seg a={P} b={F1} color={RED} w={14} o={s.hiY ?? 0} />
      <Seg a={P} b={R} color={RED} w={14} o={s.hiTX ?? 0} />
      <Ropes g={g} draw={ropes} />
      <Lbl p={[250, 616]} text={nm[0]} o={lab[0]} />
      <Lbl p={[354, 700]} text={nm[1]} o={lab[1]} />
      <Lbl p={[752, 690]} text={nm[2]} color={GB} o={lab[2] * (s.sideT ?? 1)} />
      <Lbl p={[550, 532]} text={nm[3]} o={lab[3]} />
      <Lbl p={[395, 390]} text={nm[4]} o={lab[4]} />
      <RA p={F1} d1={[-1, 0]} d2={[0, -1]} color={GA} o={s.ra ?? 0} />
      <RA p={F1} d1={[1, 0]} d2={[0, -1]} color={GB} o={s.ra ?? 0} />
      <RA p={R} d1={[-1, 0]} d2={[0, -1]} color={GC} o={s.ra ?? 0} />
      <PDot p={P} />
    </>
  );
};

/** The outside picture (area 5): P sits on line AB extended to the left of A. */
const OutFig: React.FC<{ f: number; o: number; labs?: number; cross?: number }> = ({ o, labs = 1, cross = 0 }) => {
  const sc = 130, s = Math.sqrt(5) * sc, y0 = 640, x0 = 170;
  const P: Pt = [x0, y0], A: Pt = [x0 + s, y0], B: Pt = [x0 + 2 * s, y0], Cc: Pt = [x0 + 2 * s, y0 - s], D: Pt = [x0 + s, y0 - s];
  const d = `M ${A[0]} ${A[1]} L ${B[0]} ${B[1]} L ${Cc[0]} ${Cc[1]} L ${D[0]} ${D[1]} Z`;
  const off = 120;
  return (
    <g opacity={o}>
      <path d={d} fill={C.card} stroke={FENCE} strokeWidth={13} strokeLinejoin="round" />
      <Lbl p={[A[0] + 36, A[1] - 30]} text="A" />
      <Lbl p={[B[0] + 42, B[1] + 6]} text="B" />
      <Lbl p={[Cc[0] + 42, Cc[1] + 6]} text="C" />
      <Lbl p={[D[0] - 6, D[1] - 36]} text="D" />
      <Seg a={P} b={A} color={GA} w={11} />
      <Seg a={[P[0], P[1] + off]} b={[B[0], B[1] + off]} color={GB} w={11} />
      <Seg a={[P[0], P[1] + off - 14]} b={[P[0], P[1] + off + 14]} color={GB} w={8} />
      <Seg a={[B[0], B[1] + off - 14]} b={[B[0], B[1] + off + 14]} color={GB} w={8} />
      <Seg a={P} b={Cc} color={GC} w={11} />
      <PDot p={P} />
      <TexL p={[mid(P, A)[0], P[1] + 62]} tex="\sqrt5" color={GA} o={labs} />
      <TexL p={[mid(P, B)[0] + 40, P[1] + off + 52]} tex="2\sqrt5" color={GB} o={labs} />
      <TexL p={[mid(P, Cc)[0] - 40, mid(P, Cc)[1] - 52]} tex="5" color={GC} o={labs} />
      <Lbl p={[P[0], P[1] - 150]} text="outside!" color={RED} size={56} o={cross} />
    </g>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = MAING;
  const P = pOf(g);
  const pl = (i: number) => win(f, c(0, 0.45 + 0.17 * i), c(0, 0.45 + 0.17 * i + 0.16));
  return (
    <Stage>
      <g transform="translate(470 0)">
        <Yard g={g} letters={0} />
        <Ropes g={g} draw={[ease(f, c(0, 0.45), 10), ease(f, c(0, 0.62), 10), ease(f, c(0, 0.79), 10)]} w={[9 + 9 * pl(0), 9 + 9 * pl(1), 9 + 9 * pl(2)]} />
        <Chest p={[P[0], P[1] - 4]} />
        <Lbl p={[600, 545]} text="?" color={GB} size={190 + 24 * win(f, c(1, 0.2), c(1, 0.6))} o={ease(f, c(1, 0.1), 10)} />
      </g>
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = MAING;
  const lo = [ease(f, c(1, 0.12), 10), ease(f, c(1, 0.45), 10), ease(f, c(1, 0.78), 10)];
  return (
    <>
      <Card y={150} start={2} size={54}>
        Point P lies <Mark on={c(0, 0.45)}>inside</Mark> square ABCD with {T('\\mathrm{PA}=\\sqrt5', 54)}, {T('\\mathrm{PB}=2\\sqrt5', 54)}, and {T('\\mathrm{PC}=5', 54)}.{' '}
        <Mark on={c(2, 0.1)}>What is the area of the square?</Mark>
      </Card>
      <ChoiceRow y={500} start={c(4, 0.5)} />
      <Stage>
        <Yard g={g} letters={ease(f, c(0, 0.5), 10)} />
        <Ropes g={g} />
        <PDot p={pOf(g)} o={ease(f, c(0, 0.3), 10)} />
        <RopeLabs g={g} o={lo} />
        <Lbl p={[360, 330]} text="?" color={GB} size={170} o={ease(f, c(2, 0.5), 10)} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = MAING;
  const P = pOf(g);
  const sw = ease(f, c(0, 0.2), 14);
  return (
    <>
      <Card y={170} start={c(0, 0.2)} border={GB}>
        <svg width={86} height={70} viewBox="-50 -60 100 100" style={{ verticalAlign: 'middle', marginRight: 16 }}><Chest p={[0, 0]} /></svg>
        the treasure is the point P
      </Card>
      <Card y={290} start={c(0, 0.55)} border={GA}>
        the ropes are {T('\\mathrm{PA}', 46)}, {T('\\mathrm{PB}', 46)} and {T('\\mathrm{PC}', 46)}
      </Card>
      <Card y={450} start={c(1, 0.12)} border={GC}>goal: <Mark on={c(1, 0.2)}>side × side</Mark> = area</Card>
      <Card y={570} start={c(1, 0.6)} border={RED}>P is <Mark on={c(1, 0.65)}>INSIDE</Mark> the square</Card>
      <Stage>
        <Yard g={g} />
        <Ropes g={g} />
        <Chest p={[P[0], P[1] - 4]} o={1 - sw} />
        <PDot p={P} o={sw} />
        <RopeLabs g={g} />
      </Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAING;
  return (
    <>
      <div style={{ position: 'absolute', left: PX, top: 110, width: 940, textAlign: 'center', fontSize: 50, fontWeight: 800, ...fadeUp(f, 6) }}>What is the area of the square?</div>
      <ChoiceRow y={230} start={10} x={PX + 30} size={60} />
      <Countdown scene={scene} seconds={5} x={1390} y={640} tick={TICK} />
      <Stage>
        <Yard g={g} />
        <Ropes g={g} />
        <PDot p={pOf(g)} />
        <RopeLabs g={g} />
      </Stage>
    </>
  );
};

const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const flash = (i: number) => win(f, c(2, 0.08 + 0.3 * i), c(2, 0.08 + 0.3 * i + 0.26)) * 0.32;
  const foc = (i: number) => ease(f, c(3 + i, 0), 8) * (i < 2 ? 1 - ease(f, c(4 + i, 0), 8) : 1);
  const base = ease(f, c(3, 0), 8) * 0.06;
  const tri = range(3).map((i) => Math.max(flash(i), base, foc(i) * 0.22));
  const s: Sym = {
    d: [ease(f, c(0, 0.3), 14), ease(f, c(0, 0.62), 14), ease(f, c(1, 0.45), 14), ease(f, c(1, 0.72), 14)],
    lab: [ease(f, c(0, 0.5), 8), ease(f, c(0, 0.8), 8), ease(f, c(1, 0.15), 8), ease(f, c(1, 0.65), 8), ease(f, c(1, 0.9), 8)],
    tri,
    ra: ease(f, c(2, 0.1), 10),
  };
  return (
    <>
      <Card y={110} start={c(0, 0.25)} border={GB} size={44}>P is x across and y up</Card>
      <Card y={210} start={c(1, 0.1)} border={GB} size={44}>the side of the square is t</Card>
      <Eq1 y={330} start={c(3, 0.55)} tex={col(GA, 'x^2+y^2=5')} size={52} />
      <Eq1 y={425} start={c(4, 0.4)} tex={`{\\color{${C.muted}}(2\\sqrt5)^2=4\\cdot5=20}`} size={40} />
      <Eq1 y={480} start={c(4, 0.6)} tex={col(GB, '(t-x)^2+y^2=20')} size={52} />
      <Eq1 y={595} start={c(5, 0.5)} tex={col(GC, '(t-x)^2+(t-y)^2=5^2=25')} size={52} />
      <Stage>
        <SymFig s={s} />
      </Stage>
    </>
  );
};

const Subtract: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const hiy = (s: string) => `{\\color{${RED}}${s}}`;
  const sym: Sym = { ra: 1, hiY: win(f, c(0, 0.3), c(1, 0.1)) * 0.9, hiTX: win(f, c(3, 0.05), c(3, 0.55)) * 0.9, tri: [0.06, 0.06, 0.06], lab: [1, 1, 1, 1, 1] };
  return (
    <>
      <EqS y={100} size={42} steps={[
        { tex: col(GA, 'x^2+y^2=5'), at: 4 },
        { tex: `x^2+${hiy('y^2')}=5`, at: c(0, 0.3) },
        { tex: col(GA, 'x^2+\\cancel{y^2}=5'), at: c(1, 0.1) },
        { tex: col(GA, 'x^2+y^2=5'), at: c(3, 0.0) },
      ]} />
      <EqS y={162} size={42} steps={[
        { tex: col(GB, '(t-x)^2+y^2=20'), at: 8 },
        { tex: `(t-x)^2+${hiy('y^2')}=20`, at: c(0, 0.3) },
        { tex: col(GB, '(t-x)^2+\\cancel{y^2}=20'), at: c(1, 0.1) },
        { tex: col(GB, '(t-x)^2+y^2=20'), at: c(3, 0.0) },
        { tex: `${hiy('(t-x)^2')}+y^2=20`, at: c(3, 0.08) },
        { tex: col(GB, '\\cancel{(t-x)^2}+y^2=20'), at: c(3, 0.55) },
      ]} />
      <EqS y={224} size={42} steps={[
        { tex: col(GC, '(t-x)^2+(t-y)^2=25'), at: 12 },
        { tex: `${hiy('(t-x)^2')}+(t-y)^2=25`, at: c(3, 0.08) },
        { tex: col(GC, '\\cancel{(t-x)^2}+(t-y)^2=25'), at: c(3, 0.55) },
      ]} />
      <Eq1 y={300} start={c(1, 0.45)} tex="(t-x)^2-x^2=20-5=15" size={44} />
      <EqS y={368} size={44} steps={[
        { tex: 't^2-2tx+x^2-x^2=15', at: c(2, 0.1) },
        { tex: 't^2-2tx+\\cancel{x^2}-\\cancel{x^2}=15', at: c(2, 0.4) },
        { tex: 't^2-2tx=15', at: c(2, 0.75) },
      ]} />
      <Eq1 y={448} start={c(3, 0.6)} tex="(t-y)^2-y^2=25-20=5" size={44} />
      <Eq1 y={516} start={c(3, 0.85)} tex="t^2-2ty=5" size={44} />
      <Chip x={PX} y={595} start={c(4, 0.35)} color={GB}>K = t²</Chip>
      <Chip x={1150} y={600} start={c(4, 0.6)} color={C.muted} size={40}>the area</Chip>
      <Eq1 y={700} start={c(5, 0.25)} tex={col(GA, '2tx=K-15')} size={50} box={GA} />
      <Eq1 y={700} x={1380} start={c(5, 0.6)} tex={col(GB, '2ty=K-5')} size={50} box={GB} />
      <Stage>
        <SymFig s={sym} />
      </Stage>
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const numLabs = ease(f, c(7, 0.15), 10);
  const outO = ease(f, c(6, 0.0), 10) * (1 - ease(f, c(7, 0.0), 10));
  const symO = 1 - ease(f, c(6, 0.0), 10) + ease(f, c(7, 0.0), 10);
  const sym: Sym = f >= c(7, 0.0) - 2
    ? { ra: 1, names: ['1', '2', '5', '', ''], lab: [numLabs, numLabs, numLabs, 0, 0], d: [1, 1, 1, 1], tri: [0.06, 0.06, 0.06] }
    : { ra: 1, d: [1, 1, 1, 1], tri: [0.06, 0.06, 0.06] };
  const g7 = c(7, 0.0);
  const dead = ease(f, c(6, 0.0), 10);
  return (
    <>
      <Eq1 y={90} start={2} tex={col(GA, '2tx=K-15')} size={40} box={GA} out={g7} />
      <Eq1 y={90} x={1380} start={2} tex={col(GB, '2ty=K-5')} size={40} box={GB} out={g7} />
      <Eq1 y={235} start={4} tex={col(GA, 'x^2+y^2=5')} size={42} out={c(4, 0.0)} />
      <Eq1 y={300} start={c(0, 0.45)} tex={'\\times 4t^2:\\;\\; 4t^2x^2+4t^2y^2=20t^2'} size={42} out={c(4, 0.0)} />
      <Eq1 y={365} start={c(1, 0.4)} tex={'(2tx)^2+(2ty)^2=20K'} size={42} out={c(4, 0.0)} />
      <Eq1 y={430} start={c(2, 0.45)} tex={'(K-15)^2+(K-5)^2=20K'} size={42} out={c(4, 0.0)} />
      <Eq1 y={495} start={c(3, 0.1)} tex={'K^2-30K+225+K^2-10K+25=20K'} size={38} out={c(4, 0.0)} />
      <Eq1 y={560} start={c(3, 0.4)} tex={'2K^2-60K+250=0'} size={42} out={g7} />
      <Eq1 y={625} start={c(3, 0.7)} tex={'K^2-30K+125=0'} size={42} out={g7} />
      <Eq1 y={690} start={c(4, 0.25)} tex={'(K-5)(K-25)=0'} size={46} out={g7} />
      <Chip x={1500} y={620} start={c(4, 0.55)} color={C.muted} out={g7}>K = 5</Chip>
      <Chip x={1500} y={700} start={c(4, 0.8)} color={C.muted} out={g7}>K = 25</Chip>
      <Eq1 y={235} start={c(5, 0.55)} tex={col(RED, '2tx=5-15=-10')} size={48} out={g7} />
      <Eq1 y={315} start={c(5, 0.85)} tex={col(RED, 'x<0')} size={52} out={g7} />
      {dead > 0 && <div style={{ position: 'absolute', left: 1730, top: 612, opacity: dead * (1 - ease(f, g7, 10)) }}><Cross s={70} /></div>}
      <ChoiceRow y={420} start={c(6, 0.35)} hi={2} hs={c(6, 0.62)} x={PX} size={58} out={g7} />
      <Eq1 y={250} start={g7 + 6} tex={'t=5'} size={60} />
      <Eq1 y={350} start={c(7, 0.35)} tex={col(GA, '2\\cdot5\\cdot x=10\\;\\Rightarrow\\;x=1')} size={54} />
      <Eq1 y={450} start={c(7, 0.6)} tex={col(GB, '2\\cdot5\\cdot y=20\\;\\Rightarrow\\;y=2')} size={54} />
      <Chip x={PX} y={560} start={c(7, 0.8)} color={OK}><Tick s={44} color="#fff" /> P is inside</Chip>
      <Chime start={c(6, 1)} />
      <Stage>
        <g opacity={symO}><SymFig s={sym} /></g>
        <OutFig f={f} o={outO} labs={1} cross={ease(f, c(6, 0.1), 10)} />
      </Stage>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = MAING;
  const P = pOf(g);
  const [A, B, Cc] = corners(g);
  const F1 = M(g, 1, 0), R = M(g, 5, 2);
  const out8 = c(8, 0.0);
  const pc = win(f, c(5, 0.1), c(6, 0.9));
  const sh = (i: number, a: number, b: number) => win(f, a, b) * 0.22;
  const lg = win(f, c(3, 0.2), c(4, 0.1));
  return (
    <>
      <Card y={110} start={c(0, 0.5)} size={54} border={GB} out={out8}>whole-number legs?</Card>
      <Eq1 y={235} start={c(1, 0.5)} tex={col(GA, '5=1^2+2^2')} size={52} out={out8} />
      <Eq1 y={315} start={c(2, 0.5)} tex={col(GB, '20=2^2+4^2')} size={52} out={out8} />
      <Chip x={PX} y={398} start={c(3, 0.55)} color={RED} out={out8}>y = 2</Chip>
      <Eq1 y={485} start={c(4, 0.35)} tex={'1+4=5=\\text{side}'} size={52} out={out8} />
      <Eq1 y={560} start={c(5, 0.5)} tex={'4^2+(5-2)^2=4^2+3^2'} size={50} out={out8} />
      <Eq1 y={635} start={c(6, 0.1)} tex={col(GC, '=16+9=25=\\mathrm{PC}^2')} size={50} out={out8} />
      <Chip x={1580} y={635} start={c(6, 0.7)} color={OK} out={out8}><Tick s={44} color="#fff" />fits</Chip>
      <Card y={730} start={c(7, 0.4)} size={44} border={OK} out={out8} w={940}>fits all three clues → area 25</Card>
      <Card y={250} start={c(8, 0.2)} size={50} border={OK}>splits nicely → whole legs</Card>
      <Card y={390} start={c(8, 0.65)} size={50} border={GB}>doesn&apos;t → the equations</Card>
      <Stage>
        <Yard g={g} />
        <path d={poly([A, F1, P])} fill={GA} opacity={sh(0, c(1, 0.2), c(2, 0.0))} />
        <path d={poly([B, F1, P])} fill={GB} opacity={sh(1, c(2, 0.2), c(3, 0.0))} />
        <path d={poly([P, R, Cc])} fill={GC} opacity={pc * 0.22} />
        <Seg a={P} b={F1} color={RED} w={14} o={lg * 0.9} />
        <Ropes g={g} />
        <RopeLabs g={g} />
        <PDot p={P} />
        <Lbl p={[262, 778]} text="1" color={GA} o={ease(f, c(1, 0.4), 8)} />
        <Lbl p={[356, 640]} text="2" color={GA} o={ease(f, c(1, 0.55), 8)} />
        <Lbl p={[550, 778]} text="4" color={GB} o={ease(f, c(2, 0.4), 8)} />
        <Lbl p={[356, 740]} text="2" color={GB} o={ease(f, c(2, 0.6), 8)} />
        <Lbl p={[752, 690]} text="5" color={C.ink} o={ease(f, c(4, 0.45), 8)} />
        <Lbl p={[550, 532]} text="4" color={GC} o={ease(f, c(5, 0.25), 8)} />
        <Lbl p={[840, 390]} text="3" color={GC} o={ease(f, c(5, 0.55), 8)} />
        <RA p={R} d1={[-1, 0]} d2={[0, -1]} color={GC} o={ease(f, c(5, 0.3), 8)} />
      </Stage>
      {[0, 1, 2].map((i) => {
        const m = mid(P, corners(g)[i]);
        const pos = [m[0] + ROFF[i][0] + [-85, 95, 55][i] - 26, m[1] + ROFF[i][1] - 26];
        return (
          <div key={i} style={{ position: 'absolute', left: pos[0], top: pos[1], opacity: ease(f, c(7, 0.2 + 0.15 * i), 8) }}>
            <Tick s={52} />
          </div>
        );
      })}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = MAING;
  const P = pOf(g);
  const [A, B, Cc] = corners(g);
  const out5 = c(5, 0.0);
  const outFig = ease(f, c(0, 0.0), 6) * (1 - ease(f, c(1, 0.0), 10));
  const mainO = 1 - outFig;
  const hiB = win(f, c(1, 0.2), c(2, 0.0)) ;
  const diag = ease(f, c(3, 0.25), 14) * (1 - ease(f, c(4, 0.0), 10));
  return (
    <>
      <MarkCard y={125} start={c(0, 0.1)} mark="X" mstart={c(0, 0.55)} out={out5}><b>A</b>&nbsp; 5 · outside the yard</MarkCard>
      <MarkCard y={215} start={c(1, 0.1)} mark="X" mstart={c(1, 0.6)} out={out5}><b>B</b>&nbsp; {T('20=\\mathrm{PB}^2', 44)}</MarkCard>
      <MarkCard y={305} start={c(2, 0.15)} mark="X" mstart={c(3, 0.7)} out={out5}><b>D</b>&nbsp; {T('30=\\mathrm{PA}^2+\\mathrm{PC}^2=5+25', 40)}</MarkCard>
      <MarkCard y={395} start={c(4, 0.05)} mark="X" mstart={c(4, 0.8)} out={out5}><b>E</b>&nbsp; 35</MarkCard>
      <Eq1 y={505} start={c(4, 0.1)} tex={'35\\;\\Rightarrow\\;(K-15)^2+(K-5)^2=20K\\;?'} size={38} out={out5} />
      <Eq1 y={570} start={c(4, 0.3)} tex={'(35-15)^2+(35-5)^2=400+900=1300'} size={42} out={out5} />
      <Eq1 y={635} start={c(4, 0.6)} tex={'20\\cdot35=700\\;\\ne\\;1300'} size={42} out={out5} />
      <Eq1 y={240} start={c(5, 0.35)} tex={'\\mathrm{PA}^2+\\mathrm{PB}^2=5+20=25'} size={54} />
      <Chip x={PX} y={340} start={c(5, 0.6)} color={GB}>right answer, but is it a reason?</Chip>
      <Card y={470} start={c(6, 0.3)} size={46} border={GB}>true here: the ropes meet at a right angle. Nobody told us that.</Card>
      <Stage>
        <g opacity={mainO}>
          <Yard g={g} />
          <Seg a={A} b={B} color={GC} w={20} o={hiB * 0.9} />
          <Seg a={A} b={Cc} color={C.ink} w={7} dash="16 12" o={diag} />
          <Ropes g={g} colors={[GA, f >= c(1, 0.2) && f < c(2, 0.0) ? RED : GB, GC]} />
          <RopeLabs g={g} />
          <PDot p={P} />
          <RA p={P} d1={[-0.447, 0.894]} d2={[0.894, 0.447]} s={34} color={C.ink} o={ease(f, c(6, 0.2), 10)} />
          <Lbl p={[440, 270]} text="opposite corners" size={48} color={C.ink} o={diag} />
        </g>
        <OutFig f={f} o={outFig} labs={1} cross={0} />
      </Stage>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = VARG;
  return (
    <>
      <Card y={170} start={c(0, 0.4)} size={52}>
        Point P lies inside square ABCD with {T('\\mathrm{PA}=\\sqrt5', 52)}, {T('\\mathrm{PB}=\\sqrt{13}', 52)} and {T('\\mathrm{PC}=\\sqrt{13}', 52)}.{' '}
        <Mark on={c(1, 0.5)}>What is the area?</Mark>
      </Card>
      <Stage>
        <Yard g={g} />
        <Ropes g={g} />
        <PDot p={pOf(g)} />
        <RopeLabs g={g} tex={['\\sqrt5', '\\sqrt{13}', '\\sqrt{13}']} o={[ease(f, c(1, 0.2), 8), ease(f, c(1, 0.35), 8), ease(f, c(1, 0.5), 8)]} />
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VARG;
  return (
    <>
      <Card y={130} start={4} size={50}>
        {T('\\mathrm{PA}=\\sqrt5', 50)}, {T('\\mathrm{PB}=\\sqrt{13}', 50)}, {T('\\mathrm{PC}=\\sqrt{13}', 50)}: what is the area?
      </Card>
      <Countdown scene={scene} seconds={5} x={1390} y={640} tick={TICK} />
      <Stage>
        <Yard g={g} />
        <Ropes g={g} />
        <PDot p={pOf(g)} />
        <RopeLabs g={g} tex={['\\sqrt5', '\\sqrt{13}', '\\sqrt{13}']} />
      </Stage>
    </>
  );
};

const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = VARG;
  const P = pOf(g);
  const F1 = M(g, 1, 0), R = M(g, 4, 2);
  const [A, B, Cc] = corners(g);
  const gone = c(4, 0.0);
  const l5 = c(5, 0.0);
  const o5 = ease(f, l5, 10);
  return (
    <>
      <Eq1 y={100} start={4} tex={col(GA, 't^2-2tx=13-5=8')} size={48} out={gone} />
      <Eq1 y={175} start={c(0, 0.55)} tex={col(GA, '2tx=K-8')} size={50} box={GA} out={gone} />
      <Eq1 y={285} start={c(1, 0.3)} tex={col(GB, 't^2-2ty=13-13=0')} size={48} out={gone} />
      <Eq1 y={360} start={c(1, 0.65)} tex={col(GB, '2ty=K')} size={50} box={GB} out={gone} />
      <Eq1 y={470} start={c(2, 0.45)} tex={'(K-8)^2+K^2=20K'} size={50} out={gone} />
      <Eq1 y={560} start={c(3, 0.1)} tex={'2K^2-36K+64=0'} size={46} out={gone} />
      <Eq1 y={630} start={c(3, 0.4)} tex={'K^2-18K+32=0'} size={46} out={gone} />
      <Eq1 y={700} start={c(3, 0.65)} tex={'(K-2)(K-16)=0'} size={50} out={gone} />
      <Eq1 y={250} start={c(4, 0.15)} tex={col(RED, 'K=2:\\; 2tx=2-8=-6')} size={50} out={l5} />
      <div style={{ position: 'absolute', left: 1660, top: 245, opacity: ease(f, c(4, 0.45), 10) * (1 - o5) }}><Cross s={70} /></div>
      <Chip x={PX} y={360} start={c(4, 0.6)} color={OK} out={l5}><Tick s={44} color="#fff" /> K = 16</Chip>
      <Eq1 y={150} start={c(5, 0.15)} tex={col(GA, '5=1^2+2^2')} size={52} />
      <Eq1 y={230} start={c(5, 0.35)} tex={col(GB, '13=3^2+2^2\\;\\;\\text{twice}')} size={52} />
      <Eq1 y={330} start={c(5, 0.6)} tex={'1+3=4\\;\\text{across}'} size={52} />
      <Eq1 y={410} start={c(5, 0.8)} tex={'2+2=4\\;\\text{up}'} size={52} />
      <Chime start={c(4, 1)} />
      <Stage>
        <Yard g={g} />
        <g opacity={1 - o5}>
          <RopeLabs g={g} tex={['\\sqrt5', '\\sqrt{13}', '\\sqrt{13}']} />
          <Seg a={P} b={M(g, 0, 2)} color={C.ink} w={6} dash="14 11" />
          <Seg a={P} b={F1} color={C.ink} w={6} dash="14 11" />
          <Lbl p={[mid(M(g, 0, 2), P)[0] - 6, P[1] + 30]} text="x" />
          <Lbl p={[P[0] + 40, mid(P, F1)[1] + 10]} text="y" />
          <Lbl p={[mid(A, B)[0], 778]} text="t" color={GB} />
        </g>
        <path d={poly([A, F1, P])} fill={GA} opacity={0.12 * o5} />
        <path d={poly([B, F1, P])} fill={GB} opacity={0.12 * o5} />
        <path d={poly([P, R, Cc])} fill={GC} opacity={0.12 * o5} />
        <Ropes g={g} />
        <PDot p={P} />
        <Lbl p={[mid(A, F1)[0], 778]} text="1" color={GA} o={ease(f, c(5, 0.2), 8)} />
        <Lbl p={[mid(F1, B)[0], 778]} text="3" color={GB} o={ease(f, c(5, 0.4), 8)} />
        <Lbl p={[P[0] + 44, mid(P, F1)[1]]} text="2" color={C.ink} o={ease(f, c(5, 0.45), 8)} />
        <Lbl p={[mid(P, R)[0], P[1] - 38]} text="3" color={GC} o={ease(f, c(5, 0.65), 8)} />
        <Lbl p={[R[0] + 48, mid(R, Cc)[1]]} text="2" color={GC} o={ease(f, c(5, 0.8), 8)} />
        <Seg a={P} b={R} color={C.ink} w={6} dash="14 11" o={o5} />
        <Seg a={P} b={F1} color={C.ink} w={6} dash="14 11" o={o5} />
        <Seg a={R} b={Cc} color={C.ink} w={6} dash="14 11" o={o5} />
        <RA p={F1} d1={[-1, 0]} d2={[0, -1]} color={GA} o={o5} />
        <RA p={F1} d1={[1, 0]} d2={[0, -1]} color={GB} o={o5} />
        <RA p={R} d1={[-1, 0]} d2={[0, -1]} color={GC} o={o5} />
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = MAING;
  return (
    <>
      <Eq1 y={150} start={c(0, 0.2)} tex={col(GA, 'x^2+\\cancel{y^2}=5')} size={54} />
      <Eq1 y={240} start={c(0, 0.4)} tex={col(GB, '(t-x)^2+\\cancel{y^2}=20')} size={54} />
      <Eq1 y={330} start={c(0, 0.65)} tex={'(t-x)^2-x^2=15'} size={54} />
      <MarkCard y={470} start={c(1, 0.15)} mark="V" mstart={c(1, 0.4)}>K = 25 · P inside</MarkCard>
      <MarkCard y={575} start={c(1, 0.3)} mark="X" mstart={c(1, 0.6)}>K = 5 · P outside</MarkCard>
      <Stage>
        <Yard g={g} />
        <Ropes g={g} />
        <PDot p={pOf(g)} />
        <RopeLabs g={g} />
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-setup': Setup,
  'sol1-subtract': Subtract,
  'sol1-solve': Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "How Big?", the square yard with chest at P and the three roped distances. No side length, no answer.
export const Thumb: React.FC = () => {
  const S = 105, ox = 70, oy = 590;
  const m = (x: number, y: number): Pt => [ox + S * x, oy - S * y];
  const A = m(0, 0), B = m(5, 0), Cc = m(5, 5), D = m(0, 5), P = m(1, 2);
  const mm = (q: Pt, dx: number, dy: number): Pt => [(P[0] + q[0]) / 2 + dx, (P[1] + q[1]) / 2 + dy];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How', <span key="b" style={{ color: RED }}>Big?</span>]}>
      <svg viewBox="0 0 720 660" style={{ width: '100%', height: '100%' }}>
        <path d={poly([A, B, Cc, D])} fill={C.card} stroke={FENCE} strokeWidth={20} strokeLinejoin="round" />
        <Seg a={P} b={A} color={GA} w={20} />
        <Seg a={P} b={B} color={GB} w={20} />
        <Seg a={P} b={Cc} color={GC} w={20} />
        <Chest p={[P[0], P[1] - 4]} s={1.5} />
        <TexL p={mm(A, 70, 12)} tex="\sqrt5" color={GA} size={60} />
        <TexL p={mm(B, 25, -75)} tex="2\sqrt5" color={GB} size={60} />
        <TexL p={mm(Cc, 54, 18)} tex="5" color={GC} size={60} />
        <Lbl p={[D[0] + 130, D[1] + 120]} text="?" color={GB} size={190} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
