import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Poly, Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Check, Choices, Mark, Pill, Text } from '../../lib/ui';

export const SLUG = '2026-12-25-medians-cross-square';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;
const VIO = C.violet;
const BLU = C.blue;
const AMB = C.amber;
const PANEL = 860;

// ---------- geometry (maths coordinates, y up; same numbers as verify.py) ----------
type P = [number, number];
type Mp = (p: P) => P;
const lin = (ox: number, oy: number, s: number): Mp => (p) => [ox + s * p[0], oy - s * p[1]];
const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const unit = (a: P, b: P): P => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
const geo = (ab: number, ac: number, bc: number) => {
  const x = (bc * bc + ab * ab - ac * ac) / (2 * bc);
  const A: P = [x, Math.sqrt(ab * ab - x * x)];
  const B: P = [0, 0];
  const Cc: P = [bc, 0];
  return { A, B, C: Cc, D: mid(B, Cc), E: mid(A, Cc), F: mid(A, B), G: [(A[0] + B[0] + Cc[0]) / 3, (A[1] + B[1] + Cc[1]) / 3] as P };
};
type Geo = ReturnType<typeof geo>;
const GA = geo(38, 44, 26);
const GV = geo(44, 62, 34);
const MA = lin(280, 770, 15); // Map A
const MV = lin(330, 770, 13); // variant
// Map G: Map A turned t * 52 degrees clockwise about G, then eased to scale 14 with G at (420, 480).
const GS: P = MA(GA.G);
const mapT = (t: number): Mp => (p) => {
  const th = (52 * t * Math.PI) / 180;
  const qx = p[0] - GA.G[0];
  const qy = p[1] - GA.G[1];
  const rx = qx * Math.cos(th) + qy * Math.sin(th);
  const ry = -qx * Math.sin(th) + qy * Math.cos(th);
  const o = lerp(GS, [420, 480], t);
  const s = 15 - t;
  return [o[0] + s * rx, o[1] - s * ry];
};
const MG = mapT(1);
// Map Z (rectangle scene) and Map T (median laid flat)
const MZ = lin(200, 480, 22);
const MT: Mp = (p) => [150 + 10 * p[0], 450 - 10 * p[1]];

// ---------- drawing primitives (inside <Stage>) ----------
const pl = (f: number, s: number, d = 36) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
const Ln: React.FC<{ a: P; b: P; c: string; w?: number; p?: number; o?: number; dash?: boolean }> = ({ a, b, c, w = 6, p = 1, o = 1, dash }) =>
  o <= 0 || p <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '14 11' : undefined} opacity={o} />
  );
const Tx: React.FC<{ p: P; t: string; c?: string; s?: number; o?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ p, t, c = C.ink, s = 52, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={c} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={s} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {t}
    </text>
  );
const Tk: React.FC<{ a: P; b: P; n: number; c: string; o?: number }> = ({ a, b, n, c, o = 1 }) => {
  if (o <= 0) return null;
  const u = unit(a, b);
  const nr = [-u[1], u[0]];
  const m = mid(a, b);
  return (
    <g stroke={c} strokeWidth={6} strokeLinecap="round" opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const k = (i - (n - 1) / 2) * 15;
        const cx = m[0] + u[0] * k;
        const cy = m[1] + u[1] * k;
        return <line key={i} x1={cx - nr[0] * 15} y1={cy - nr[1] * 15} x2={cx + nr[0] * 15} y2={cy + nr[1] * 15} />;
      })}
    </g>
  );
};
const Ra: React.FC<{ v: P; a: P; b: P; c?: string; o?: number; s?: number }> = ({ v, a, b, c = C.ink, o = 1, s = 26 }) => {
  if (o <= 0) return null;
  const u1 = unit(v, a);
  const u2 = unit(v, b);
  return <path d={`M ${v[0] + u1[0] * s} ${v[1] + u1[1] * s} L ${v[0] + (u1[0] + u2[0]) * s} ${v[1] + (u1[1] + u2[1]) * s} L ${v[0] + u2[0] * s} ${v[1] + u2[1] * s}`} fill="none" stroke={c} strokeWidth={5} opacity={o} />;
};
/** Parallel-arrow chevrons (n of them) at the middle of a -> b. */
const Chev: React.FC<{ a: P; b: P; c: string; n?: number; o?: number; fr?: number }> = ({ a, b, c, n = 1, o = 1, fr = 0.5 }) => {
  if (o <= 0) return null;
  const u = unit(a, b);
  const nr = [-u[1], u[0]];
  const m = lerp(a, b, fr);
  return (
    <g stroke={c} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const k = (i - (n - 1) / 2) * 24;
        const t: P = [m[0] + u[0] * (k + 10), m[1] + u[1] * (k + 10)];
        return <path key={i} d={`M ${t[0] - u[0] * 20 + nr[0] * 15} ${t[1] - u[1] * 20 + nr[1] * 15} L ${t[0]} ${t[1]} L ${t[0] - u[0] * 20 - nr[0] * 15} ${t[1] - u[1] * 20 - nr[1] * 15}`} />;
      })}
    </g>
  );
};
/** Label near the middle of a segment, pushed (dx, dy) pixels. */
const SL: React.FC<{ a: P; b: P; t: string; c?: string; d?: P; o?: number; s?: number }> = ({ a, b, t, c = C.ink, d = [0, 0], o = 1, s = 52 }) => {
  const m = mid(a, b);
  return <Tx p={[m[0] + d[0], m[1] + d[1]]} t={t} c={c} o={o} s={s} />;
};

type Hl = Partial<Record<'AB' | 'AC' | 'AD' | 'BE' | 'CF', number>>;
/** The triangle with its medians. `lt` = opacity per point letter (dot + letter). `m` is the map to pixels. */
const Fig: React.FC<{
  g: Geo; m: Mp; draw?: number; med?: number; bo?: number; ad?: number; adDash?: boolean; q?: number; rg?: number; rgBig?: number;
  lt?: Partial<Record<'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G', number>>; sides?: number; txt?: [string, string]; hl?: Hl; bcT?: string; bco?: number; gOff?: P; bcX?: number;
}> = ({ g, m, draw = 1, med = 1, bo = 1, ad = 0, adDash, q, rg = 0, rgBig = 0, lt = {}, sides = 0, txt = ['38', '44'], hl = {}, bcT = '?', bco = 0, gOff = [0, 44], bcX = 0 }) => {
  const S = (k: keyof Geo) => m(g[k]);
  const gs = S('G');
  const qo = q ?? ad;
  const out = (p: P, d: number): P => {
    const u = unit(gs, p);
    return [p[0] + u[0] * d, p[1] + u[1] * d];
  };
  const side = (a: keyof Geo, b: keyof Geo, text: string) => {
    const pa = S(a);
    const pb = S(b);
    const p = lerp(pa, pb, 0.3);
    const u = unit(gs, lerp(pa, pb, 0.5));
    return <Tx p={[p[0] + u[0] * 50, p[1] + u[1] * 50]} t={text} o={sides} />;
  };
  const H = (a: keyof Geo, b: keyof Geo, k: keyof Hl, c: string) => <Ln a={S(a)} b={S(b)} c={c} w={20} o={0.4 * (hl[k] ?? 0)} />;
  return (
    <g>
      <Poly pts={[S('A'), S('B'), S('C')]} color={C.ink} width={6} fill={C.card} fillOpacity={1} progress={draw} opacity={bo} />
      {H('A', 'B', 'AB', C.primary)}
      {H('A', 'C', 'AC', C.primary)}
      {H('B', 'E', 'BE', VIO)}
      {H('C', 'F', 'CF', BLU)}
      {H('A', 'D', 'AD', AMB)}
      <Ln a={S('B')} b={S('E')} c={VIO} w={7} p={med} o={bo} />
      <Ln a={S('C')} b={S('F')} c={BLU} w={7} p={med} o={bo} />
      <Ln a={S('A')} b={S('D')} c={AMB} w={7} o={ad} dash={adDash} />
      <Tx p={lerp(S('A'), S('D'), 0.38)} t="?" c={AMB} s={64} o={qo} />
      <Ra v={gs} a={S('B')} b={S('C')} c={C.ink} o={rg} s={26 * (1 + 0.7 * rgBig)} />
      {side('A', 'B', txt[0])}
      {side('A', 'C', txt[1])}
      {(['D', 'E', 'F', 'G'] as const).map((k) => ((lt[k] ?? 0) > 0 ? <circle key={k} cx={S(k)[0]} cy={S(k)[1]} r={9} fill={C.ink} opacity={lt[k]} /> : null))}
      {(['A', 'B', 'C', 'D', 'E', 'F'] as const).map((k) => (lt[k] ? <Tx key={k} p={out(S(k), 54)} t={k} o={lt[k]} /> : null))}
      {lt.G ? <Tx p={[gs[0] + gOff[0], gs[1] + gOff[1]]} t="G" o={lt.G} /> : null}
      <Tx p={[(S('B')[0] + S('C')[0]) / 2 + bcX, S('B')[1] + 98]} t={`BC = ${bcT}`} c={bcT === '?' ? C.muted : C.green} s={50} o={bco} />
    </g>
  );
};

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PANEL, size = 54, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Strike: React.FC<{ x: number; y: number; w: number; start: number; h?: number }> = ({ x, y, w, start, h = 10 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: h, background: C.red, borderRadius: 5 }} />;
};
const Card: React.FC<{ x: number; y: number; w: number; size?: number; children: React.ReactNode; start?: number }> = ({ x, y, w, size = 44, children, start = -14 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '34px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};
const tri = (g: Geo, m: Mp, ks: (keyof Geo)[]) => ks.map((k) => m(g[k]));

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Fig g={GA} m={MA} ad={1} adDash rg={1} lt={{ A: 1, B: 1, C: 1 }} sides={1} />
      </Stage>
      <Text x={1330} y={190} w={800} size={210} weight={900} align="center" style={{ transform: `scale(${Math.max(0.01, pop(f, 6))})` }}>
        41?
      </Text>
      <Strike x={1130} y={310} w={400} start={L(0, 0.6)} h={14} />
      <Eq x={900} y={520} tex={T`(38 + 44) \div 2 = 41`} start={L(1, 0.05)} size={64} />
      <Strike x={900} y={552} w={640} start={L(1, 0.35)} />
      <Pill x={1000} y={680} color={C.red} style={{ ...fadeUp(f, L(1, 0.45)), fontSize: 42 }}>
        a median isn't an average
      </Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Fig
          g={GA} m={MA} ad={1} adDash rg={1} rgBig={pl(f, L(2, 0.5))} lt={{ A: 1, B: 1, C: 1 }} sides={1}
          hl={{ AB: pl(f, L(1, 0.12)), AC: pl(f, L(1, 0.55)), BE: pl(f, L(2, 0.4)), CF: pl(f, L(2, 0.4)), AD: pl(f, L(3, 0.3)) }}
        />
      </Stage>
      <Card x={PANEL} y={150} w={1000}>
        In triangle ABC, <Mark on={L(1, 0.2)}>AB = 38</Mark> and <Mark on={L(1, 0.6)}>AC = 44</Mark>. <Mark on={L(2, 0.35)}>The medians from B and C are perpendicular</Mark> to each other.
        What is the length of <Mark on={L(3, 0.35)}>the median from A</Mark> to BC?
      </Card>
      <Choices x={PANEL} y={620} start={() => -10} items={['39', '41', '52', '57', '66']} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = GA;
  const bo = 0.35 + 0.65 * ease(f, L(1, 0), 12);
  return (
    <>
      <Stage>
        <Fig g={g} m={MA} bo={bo} ad={1} lt={{ A: 1, B: 1, C: 1 }} rg={ease(f, L(1, 0), 10)} rgBig={pl(f, L(1, 0.1))} bcT="?" bco={ease(f, L(1, 0.7), 10)} />
        <Tk a={MA(g.B)} b={MA(g.D)} n={1} c={AMB} o={ease(f, L(0, 0.35), 8)} />
        <Tk a={MA(g.D)} b={MA(g.C)} n={1} c={AMB} o={ease(f, L(0, 0.35), 8)} />
        <Tk a={MA(g.A)} b={MA(g.F)} n={2} c={VIO} o={ease(f, L(0, 0.75), 8)} />
        <Tk a={MA(g.F)} b={MA(g.B)} n={2} c={VIO} o={ease(f, L(0, 0.75), 8)} />
        <Tk a={MA(g.A)} b={MA(g.E)} n={3} c={BLU} o={ease(f, L(0, 0.75), 8)} />
        <Tk a={MA(g.E)} b={MA(g.C)} n={3} c={BLU} o={ease(f, L(0, 0.75), 8)} />
      </Stage>
      <Text x={PANEL} y={170} w={1000} size={48} weight={800} style={fadeUp(f, L(0, 0.05))}>
        median = corner to the <span style={{ color: AMB }}>midpoint</span> of the opposite side
      </Text>
      <Check x={PANEL} y={340} start={L(1, 0.05)}>Two medians cross at 90°</Check>
      <Eq y={460} tex={T`\text{median from } A = \,?`} color={AMB} start={L(1, 0.55)} size={64} />
      <Eq y={570} tex={T`BC = \,?`} color={C.muted} start={L(1, 0.7)} size={64} />
    </>
  );
};

const makePause = (variant: boolean, prompt: string): SceneComponent => ({ scene }) => {
  const g = variant ? GV : GA;
  return (
    <>
      <Stage>
        <Fig g={g} m={variant ? MV : MA} ad={1} adDash rg={1} lt={{ A: 1, B: 1, C: 1 }} sides={1} txt={variant ? ['44', '62'] : ['38', '44']} />
      </Stage>
      <Card x={PANEL} y={110} w={1020} size={36}>{prompt}</Card>
      <Countdown scene={scene} seconds={5} x={1380} y={612} tick={TICK} />
    </>
  );
};

const Center: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = GA;
  const m = MA;
  const Gs = m(g.G);
  const e = ease(f, L(2, 0.3), 45);
  const ghost = `translate(${Gs[0]} ${Gs[1]}) rotate(${180 * e}) scale(${1 - 0.5 * e}) translate(${-Gs[0]} ${-Gs[1]})`;
  const poly = (ks: (keyof Geo)[]) => tri(g, m, ks).map((p) => p.join(',')).join(' ');
  return (
    <>
      <Stage>
        <Fig
          g={g} m={m} ad={1} bcT="?" bco={1}
          lt={{ A: 1, B: 1, C: 1, D: ease(f, L(0, 0.15), 8), E: ease(f, L(0, 0.3), 8), F: ease(f, L(0, 0.45), 8), G: ease(f, L(0, 0.75), 8) }}
        />
        <polygon points={poly(['G', 'E', 'F'])} fill={VIO} opacity={0.26 * ease(f, L(2, 0.1), 12)} />
        <polygon points={poly(['G', 'B', 'C'])} fill={BLU} opacity={0.2 * ease(f, L(2, 0.1), 12)} />
        <Tk a={m(g.B)} b={m(g.D)} n={1} c={AMB} o={ease(f, L(0, 0.3), 8)} />
        <Tk a={m(g.D)} b={m(g.C)} n={1} c={AMB} o={ease(f, L(0, 0.3), 8)} />
        <Tk a={m(g.A)} b={m(g.F)} n={2} c={VIO} o={ease(f, L(0, 0.45), 8)} />
        <Tk a={m(g.F)} b={m(g.B)} n={2} c={VIO} o={ease(f, L(0, 0.45), 8)} />
        <Tk a={m(g.A)} b={m(g.E)} n={3} c={BLU} o={ease(f, L(0, 0.3), 8)} />
        <Tk a={m(g.E)} b={m(g.C)} n={3} c={BLU} o={ease(f, L(0, 0.3), 8)} />
        <Ln a={m(g.F)} b={m(g.E)} c={C.primary} w={8} p={ease(f, L(1, 0.1), 20)} />
        <Chev a={m(g.F)} b={m(g.E)} c={C.primary} fr={0.3} o={ease(f, L(1, 0.45), 8)} />
        <Chev a={m(g.B)} b={m(g.C)} c={C.primary} fr={0.62} o={ease(f, L(1, 0.45), 8)} />
        <g opacity={0.7 * ease(f, L(2, 0.2), 8) * fadeTo(f, L(3, 0.1), 0.3)}>
          <polygon points={poly(['G', 'B', 'C'])} transform={ghost} fill="none" stroke={BLU} strokeWidth={5} strokeDasharray="12 9" />
        </g>
        <Tk a={Gs} b={m(g.E)} n={1} c={VIO} o={ease(f, L(3, 0.3), 8)} />
        <Tk a={Gs} b={m(g.B)} n={2} c={VIO} o={ease(f, L(3, 0.3), 8)} />
        <Tk a={Gs} b={m(g.F)} n={1} c={BLU} o={ease(f, L(3, 0.45), 8)} />
        <Tk a={Gs} b={m(g.C)} n={2} c={BLU} o={ease(f, L(3, 0.45), 8)} />
        <Tk a={Gs} b={m(g.D)} n={1} c={AMB} o={ease(f, L(3, 0.6), 8)} />
        <Tk a={m(g.A)} b={Gs} n={2} c={AMB} o={ease(f, L(3, 0.6), 8)} />
      </Stage>
      <Eq y={170} tex={T`EF = \tfrac12\,BC`} color={C.primary} start={L(1, 0.4)} size={60} />
      <Text x={PANEL} y={270} w={1000} size={46} weight={800} style={fadeUp(f, L(2, 0.1))}>
        GEF: half-size, upside down
      </Text>
      <Eq y={400} tex={T`BG = 2\,GE`} color={VIO} start={L(3, 0.3)} size={58} />
      <Eq y={490} tex={T`CG = 2\,GF`} color={BLU} start={L(3, 0.45)} size={58} />
      <Eq y={580} tex={T`AG = 2\,GD`} color={AMB} start={L(3, 0.6)} size={58} />
    </>
  );
};

const LETTERS = { A: 1, B: 1, C: 1, D: 1, E: 1, F: 1, G: 1 };

const Label: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = GA;
  const m = MA;
  const Gs = m(g.G);
  const a = ease(f, L(0, 0.3), 10);
  const b = ease(f, L(1, 0.3), 10);
  return (
    <>
      <Stage>
        <Fig g={g} m={m} ad={0.25} lt={LETTERS} bcT="?" bco={1} />
        <SL a={Gs} b={m(g.E)} t="x" c={VIO} d={[34, 24]} o={a} s={60} />
        <SL a={m(g.B)} b={Gs} t="2x" c={VIO} d={[38, 32]} o={a} s={60} />
        <SL a={Gs} b={m(g.F)} t="y" c={BLU} d={[-14, 26]} o={b} s={60} />
        <SL a={m(g.C)} b={Gs} t="2y" c={BLU} d={[-30, 40]} o={b} s={60} />
      </Stage>
      <Text x={PANEL} y={190} w={1000} size={50} weight={800} style={fadeUp(f, L(0, 0.1))}>
        <span style={{ color: VIO }}>median from B:</span> short <Tex tex="x" size={54} color={VIO} />, long <Tex tex="2x" size={54} color={VIO} />
      </Text>
      <Text x={PANEL} y={330} w={1000} size={50} weight={800} style={fadeUp(f, L(1, 0.1))}>
        <span style={{ color: BLU }}>median from C:</span> short <Tex tex="y" size={54} color={BLU} />, long <Tex tex="2y" size={54} color={BLU} />
      </Text>
    </>
  );
};

const Equations: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = GA;
  const m = MA;
  const Gs = m(g.G);
  const p1 = ease(f, L(0, 0.1), 12) * (1 - ease(f, L(3, 0.05), 10));
  const p2 = ease(f, L(3, 0.05), 12);
  const poly = (ks: (keyof Geo)[]) => tri(g, m, ks).map((p) => p.join(',')).join(' ');
  return (
    <>
      <Stage>
        <Fig g={g} m={m} ad={0.2} lt={LETTERS} />
        <polygon points={poly(['B', 'G', 'F'])} fill={VIO} opacity={0.26 * p1} />
        <polygon points={poly(['C', 'G', 'E'])} fill={BLU} opacity={0.26 * p2} />
        <Tk a={m(g.A)} b={m(g.F)} n={2} c={VIO} />
        <Tk a={m(g.F)} b={m(g.B)} n={2} c={VIO} />
        <Tk a={m(g.A)} b={m(g.E)} n={3} c={BLU} />
        <Tk a={m(g.E)} b={m(g.C)} n={3} c={BLU} />
        <Ra v={Gs} a={m(g.B)} b={m(g.F)} o={p1} />
        <Ra v={Gs} a={m(g.C)} b={m(g.E)} o={p2} />
        <SL a={m(g.B)} b={Gs} t="2x" c={VIO} d={[38, 32]} o={p1} s={60} />
        <SL a={Gs} b={m(g.F)} t="y" c={BLU} d={[-14, 26]} o={p1} s={60} />
        <SL a={Gs} b={m(g.E)} t="x" c={VIO} d={[34, 24]} o={p2} s={60} />
        <SL a={m(g.C)} b={Gs} t="2y" c={BLU} d={[-30, 40]} o={p2} s={60} />
        <SL a={m(g.B)} b={m(g.F)} t="19" c={VIO} d={[-48, 0]} o={ease(f, L(1, 0.35), 10)} />
        <SL a={m(g.C)} b={m(g.E)} t="22" c={BLU} d={[50, -12]} o={ease(f, L(3, 0.3), 10)} />
      </Stage>
      <Eq y={150} tex={T`BF = \tfrac12 \times 38 = 19`} color={VIO} start={L(1, 0.35)} />
      <Eq y={245} tex={T`(2x)^2 + y^2 = 19^2`} start={L(2, 0.15)} />
      <Eq y={335} tex={T`4x^2 + y^2 = 361`} color={VIO} start={L(2, 0.6)} size={60} />
      <Eq y={470} tex={T`CE = \tfrac12 \times 44 = 22`} color={BLU} start={L(3, 0.3)} />
      <Eq y={565} tex={T`x^2 + (2y)^2 = 22^2`} start={L(4, 0.15)} />
      <Eq y={655} tex={T`x^2 + 4y^2 = 484`} color={BLU} start={L(4, 0.6)} size={60} />
    </>
  );
};

const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = GA;
  const m = MA;
  const Gs = m(g.G);
  const poly = (ks: (keyof Geo)[]) => tri(g, m, ks).map((p) => p.join(',')).join(' ');
  const s3 = ease(f, L(3, 0.1), 12);
  const s4 = ease(f, L(4, 0.1), 10);
  const flash = pl(f, L(0, 0.3), 40);
  return (
    <>
      <Stage>
        <Fig g={g} m={m} ad={0.2} q={0} lt={LETTERS} bcT={f >= L(4, 0.6) ? '26' : '?'} bco={1} />
        <polygon points={poly(['G', 'E', 'F'])} fill={C.primary} opacity={0.3 * s3} />
        <Ln a={m(g.F)} b={m(g.E)} c={C.primary} w={8} />
        <Ra v={Gs} a={m(g.E)} b={m(g.F)} o={s3} />
        <SL a={Gs} b={m(g.E)} t="x" c={VIO} d={[34, 24]} o={s3} s={60} />
        <SL a={Gs} b={m(g.F)} t="y" c={BLU} d={[-14, 26]} o={s3} s={60} />
        <SL a={m(g.F)} b={m(g.E)} t="13" c={C.primary} d={[0, -52]} o={ease(f, L(3, 0.7), 10)} s={60} />
        <Chev a={m(g.F)} b={m(g.E)} c={C.primary} fr={0.3} o={s4} />
        <Chev a={m(g.B)} b={m(g.C)} c={C.primary} fr={0.62} o={s4} />
      </Stage>
      <Eq y={140} tex={T`4x^2 + y^2 = 361`} color={VIO} start={-12} x={900} size={58} />
      <Eq y={230} tex={T`x^2 + 4y^2 = 484`} color={BLU} start={-12} x={900} size={58} />
      <Eq y={235} tex="+" start={L(0, 0.25)} x={PANEL - 30} size={58} />
      <div style={{ position: 'absolute', left: PANEL, top: 322, width: 640 * ease(f, L(0, 0.35), 14), height: 6, background: C.ink, borderRadius: 3 }} />
      <Eq y={345} tex={T`5x^2 + 5y^2 = 845`} start={L(1, 0.25)} x={900} size={58} opacity={1} />
      <div style={{ position: 'absolute', left: 880, top: 140, width: 700, height: 310, border: `6px solid ${C.green}`, borderRadius: 24, opacity: 0.7 * flash }} />
      <Eq y={450} tex={T`x^2 + y^2 = 169 = 13^2`} color={C.green} start={L(2, 0.3)} x={900} size={58} />
      <Eq y={565} tex={T`EF^2 = x^2 + y^2`} start={L(3, 0.2)} x={900} size={58} />
      <Eq y={675} tex={T`BC = 2 \times 13 = 26`} color={C.green} start={L(4, 0.45)} x={900} size={62} />
    </>
  );
};

const Rectangle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const m = MZ;
  const Bz = m(GA.B);
  const Cz = m(GA.C);
  const Gz = m(GA.G);
  const Dz = m(GA.D);
  const Pz = m([2 * GA.D[0] - GA.G[0], -GA.G[1]]);
  const rot = ease(f, L(0, 0.35), 50);
  const pts = (a: P[]) => a.map((p) => p.join(',')).join(' ');
  const r1 = ease(f, L(1, 0.15), 10);
  const r2 = ease(f, L(2, 0.1), 10);
  const done = ease(f, L(0, 0.95), 8);
  return (
    <>
      <Stage>
        <polygon points={pts([Gz, Bz, Cz])} fill={VIO} fillOpacity={0.2} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <g transform={`rotate(${180 * rot} ${Dz[0]} ${Dz[1]})`} opacity={0.9 - 0.4 * done}>
          <polygon points={pts([Gz, Bz, Cz])} fill={BLU} fillOpacity={0.2} stroke={BLU} strokeWidth={6} strokeLinejoin="round" strokeDasharray="12 9" />
        </g>
        <polygon points={pts([Bz, Gz, Cz, Pz])} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" opacity={r1} />
        <Ln a={Bz} b={Cz} c={C.ink} w={6} />
        <Ln a={Gz} b={Pz} c={AMB} w={7} dash p={r2} />
        <Chev a={Gz} b={Bz} c={C.primary} o={r1} />
        <Chev a={Cz} b={Pz} c={C.primary} o={r1} />
        <Chev a={Gz} b={Cz} c={C.primary} n={2} o={r1} />
        <Chev a={Bz} b={Pz} c={C.primary} n={2} o={r1} />
        <Ra v={Gz} a={Bz} b={Cz} o={ease(f, L(0, 0.1), 8)} />
        <Ra v={Cz} a={Gz} b={Pz} o={r1} />
        <Ra v={Pz} a={Cz} b={Bz} o={r1} />
        <Ra v={Bz} a={Pz} b={Gz} o={r1} />
        <Tk a={Bz} b={Dz} n={1} c={AMB} o={ease(f, L(0, 0.15), 8)} />
        <Tk a={Dz} b={Cz} n={1} c={AMB} o={ease(f, L(0, 0.15), 8)} />
        <Tk a={Gz} b={Dz} n={1} c={AMB} o={r2} />
        <Tk a={Dz} b={Pz} n={1} c={AMB} o={r2} />
        <Ln a={Gz} b={Dz} c={AMB} w={12} o={ease(f, L(3, 0.55), 10)} />
        <circle cx={Dz[0]} cy={Dz[1]} r={9} fill={C.ink} />
        <Tx p={[Bz[0] - 40, Bz[1] + 30]} t="B" />
        <Tx p={[Cz[0] + 42, Cz[1] + 30]} t="C" />
        <Tx p={[Gz[0], Gz[1] - 48]} t="G" />
        <Tx p={[Dz[0] - 40, Dz[1] + 44]} t="D" />
        <Tx p={[Pz[0] + 8, Pz[1] + 50]} t="P" o={done} />
        <Tx p={[Dz[0] - 38, Dz[1] - 70]} t="13" c={AMB} s={60} o={ease(f, L(3, 0.6), 10)} />
      </Stage>
      <Pill x={PANEL} y={150} color={BLU} style={{ ...fadeUp(f, L(0, 0.3)), fontSize: 40 }}>half turn around D</Pill>
      <Check x={PANEL} y={265} start={L(1, 0.3)}>Opposite sides are parallel</Check>
      <Check x={PANEL} y={350} start={L(1, 0.55)}>The corner at G is a right angle</Check>
      <Check x={PANEL} y={435} start={L(2, 0.25)}>Equal diagonals, cut in half</Check>
      <Eq y={535} tex={T`GP = BC = 26`} start={L(2, 0.6)} size={58} />
      <Eq y={640} tex={T`GD = \tfrac12 \times 26 = 13`} color={AMB} start={L(3, 0.5)} size={58} />
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = GA;
  const m = MA;
  const Gs = m(g.G);
  return (
    <>
      <Stage>
        <Fig g={g} m={m} ad={1} q={0} lt={{ A: 1, B: 1, C: 1, D: 1, G: 1 }} bcT="26" bco={1} />
        <Tk a={Gs} b={m(g.D)} n={1} c={AMB} />
        <Tk a={m(g.A)} b={Gs} n={2} c={AMB} />
        <SL a={Gs} b={m(g.D)} t="13" c={AMB} d={[46, 8]} o={ease(f, L(0, 0.35), 10)} s={56} />
        <SL a={m(g.A)} b={Gs} t="26" c={AMB} o={ease(f, L(0, 0.65), 10)} s={56} />
      </Stage>
      <Eq y={190} tex={T`AG = 2 \times 13 = 26`} color={AMB} start={L(0, 0.55)} size={62} />
      <Eq y={320} tex={T`13 + 26 = 39`} color={C.green} start={L(1, 0.5)} size={72} />
      <Answer x={1560} y={600} value="A" chime={CHIME} start={L(1, 0.92)} />
    </>
  );
};

// ---------- solution 2: the grid ----------
const Grid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const t = ease(f, L(1, 0.06), 50);
  const m = mapT(t);
  const g = GA;
  const gridO = ease(f, L(1, 0.5), 20);
  const ax = (a: keyof Geo, b: keyof Geo, u0: number, u1: number): [P, P] => {
    const A0 = g[a];
    const B0 = g[b];
    return [m([A0[0] + (B0[0] - A0[0]) * u0, A0[1] + (B0[1] - A0[1]) * u0]), m([A0[0] + (B0[0] - A0[0]) * u1, A0[1] + (B0[1] - A0[1]) * u1])];
  };
  const [v0, v1] = ax('G', 'E', -2.5, 2.2);
  const [b0, b1] = ax('G', 'F', -2.5, 2.2);
  const A1 = MG(g.A);
  const G1 = MG(g.G);
  const lab = ease(f, L(1, 0.6), 12);
  const fo = ease(f, L(2, 0.1), 10);
  const eo = ease(f, L(3, 0.1), 10);
  const lines = Array.from({ length: 15 }, (_, i) => i - 7);
  return (
    <>
      <Stage>
        <g opacity={0.8 * gridO}>
          {lines.map((k) => (
            <g key={k}>
              <line x1={420 + 56 * k} y1={90} x2={420 + 56 * k} y2={820} stroke={C.line} strokeWidth={2.5} />
              <line x1={40} y1={480 + 56 * k} x2={820} y2={480 + 56 * k} stroke={C.line} strokeWidth={2.5} />
            </g>
          ))}
        </g>
        <Poly pts={[m(g.A), m(g.B), m(g.C)]} color={C.ink} width={6} fill={C.card} fillOpacity={0.9} />
        <Ln a={v0} b={v1} c={VIO} w={7} />
        <Ln a={b0} b={b1} c={BLU} w={7} />
        <Ln a={m(g.A)} b={m(g.D)} c={AMB} w={7} o={0.18} />
        <Ra v={m(g.G)} a={m(g.B)} b={m(g.C)} o={1} />
        <circle cx={m(g.G)[0]} cy={m(g.G)[1]} r={9} fill={C.ink} />
        <Ln a={G1} b={[A1[0], G1[1]]} c={C.primary} w={7} dash p={lab} o={lab} />
        <Ln a={[A1[0], G1[1]]} b={A1} c={C.primary} w={7} dash p={lab} o={lab} />
        <Tx p={[(G1[0] + A1[0]) / 2, G1[1] + 34]} t="p" c={C.primary} s={56} o={lab} />
        <Tx p={[A1[0] + 32, (G1[1] + A1[1]) / 2]} t="q" c={C.primary} s={56} o={lab} />
        <Tx p={[m(g.G)[0] + 26 * t, m(g.G)[1] + 44 - 4 * t]} t="G" o={1} />
        <Tx p={[m(g.A)[0] - 40, m(g.A)[1] - 40]} t="A" o={1 - lab} />
        <Tx p={[m(g.A)[0] + 12, m(g.A)[1] - 50]} t="A (p, q)" c={C.primary} s={52} o={lab} />
        <Tx p={[m(g.B)[0] - 56, m(g.B)[1] + 40]} t="B" o={1 - fo} />
        <Tx p={[m(g.B)[0] - 46, m(g.B)[1] - 50]} t="B (−p, 0)" c={VIO} s={52} o={fo} />
        <Tx p={[m(g.C)[0] + 50, m(g.C)[1] + 10]} t="C" o={1 - eo} />
        <Tx p={[m(g.C)[0] + 160, m(g.C)[1] + 18]} t="C (0, −q)" c={BLU} s={52} o={eo} />
        <circle cx={MG(g.F)[0]} cy={MG(g.F)[1]} r={9} fill={C.ink} opacity={fo} />
        <Tx p={[MG(g.F)[0] - 40, MG(g.F)[1] - 6]} t="F" o={fo} />
        <circle cx={MG(g.E)[0]} cy={MG(g.E)[1]} r={9} fill={C.ink} opacity={eo} />
        <Tx p={[MG(g.E)[0] + 6, MG(g.E)[1] - 44]} t="E" o={eo} />
        <Tk a={MG(g.A)} b={MG(g.F)} n={2} c={VIO} o={fo} />
        <Tk a={MG(g.F)} b={MG(g.B)} n={2} c={VIO} o={fo} />
        <Tk a={MG(g.A)} b={MG(g.E)} n={3} c={BLU} o={eo} />
        <Tk a={MG(g.E)} b={MG(g.C)} n={3} c={BLU} o={eo} />
      </Stage>
      <Check x={PANEL} y={200} start={L(1, 0.2)}>Perpendicular medians = the axes</Check>
      <Eq y={360} tex={T`F:\ \tfrac{p + x_B}{2} = 0 \;\Rightarrow\; x_B = -p`} color={VIO} start={L(2, 0.35)} size={52} />
      <Eq y={500} tex={T`E:\ \tfrac{q + y_C}{2} = 0 \;\Rightarrow\; y_C = -q`} color={BLU} start={L(3, 0.35)} size={52} />
    </>
  );
};

const Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = GA;
  const m = MG;
  const A = m(g.A);
  const B = m(g.B);
  const Cc = m(g.C);
  const G = m(g.G);
  const bTrip = ease(f, L(0, 0.2), 14) * (1 - ease(f, L(2, 0.05), 10));
  const cTrip = ease(f, L(2, 0.2), 14);
  const lines = Array.from({ length: 15 }, (_, i) => i - 7);
  return (
    <>
      <Stage>
        <g opacity={0.8}>
          {lines.map((k) => (
            <g key={k}>
              <line x1={420 + 56 * k} y1={90} x2={420 + 56 * k} y2={820} stroke={C.line} strokeWidth={2.5} />
              <line x1={40} y1={480 + 56 * k} x2={820} y2={480 + 56 * k} stroke={C.line} strokeWidth={2.5} />
            </g>
          ))}
        </g>
        <Poly pts={[A, B, Cc]} color={C.ink} width={6} fill={C.card} fillOpacity={0.9} />
        <Ln a={[B[0] - 60, G[1]]} b={[G[0] + 250, G[1]]} c={VIO} w={7} />
        <Ln a={[G[0], Cc[1] + 60]} b={[G[0], G[1] - 330]} c={BLU} w={7} />
        <Ra v={G} a={B} b={Cc} />
        <circle cx={G[0]} cy={G[1]} r={9} fill={C.ink} />
        {/* B to A: 2p across, q up */}
        <Ln a={B} b={[A[0], B[1]]} c={VIO} w={9} dash p={bTrip} o={bTrip} />
        <Ln a={[A[0], B[1]]} b={A} c={VIO} w={9} dash p={bTrip} o={bTrip} />
        <Tx p={[(B[0] + A[0]) / 2, B[1] - 66]} t="2p" c={VIO} s={56} o={bTrip} />
        <Tx p={[A[0] + 40, (B[1] + A[1]) / 2 - 20]} t="q" c={VIO} s={56} o={bTrip} />
        {/* C to A: p across, 2q up */}
        <Ln a={Cc} b={[A[0], Cc[1]]} c={BLU} w={9} dash p={cTrip} o={cTrip} />
        <Ln a={[A[0], Cc[1]]} b={A} c={BLU} w={9} dash p={cTrip} o={cTrip} />
        <Tx p={[(Cc[0] + A[0]) / 2, Cc[1] + 44]} t="p" c={BLU} s={56} o={cTrip} />
        <Tx p={[A[0] + 56, (Cc[1] + A[1]) / 2 + 80]} t="2q" c={BLU} s={56} o={cTrip} />
        <SL a={A} b={B} t="38" c={VIO} d={[-44, -30]} o={ease(f, L(0, 0.6), 10)} />
        <SL a={A} b={Cc} t="44" c={BLU} d={[-40, -60]} o={ease(f, L(2, 0.6), 10)} />
        <Tx p={[A[0] + 8, A[1] - 48]} t="A" />
        <Tx p={[B[0] - 20, B[1] - 50]} t="B" />
        <Tx p={[Cc[0] - 44, Cc[1]]} t="C" />
        <Tx p={[G[0] + 26, G[1] + 40]} t="G" />
      </Stage>
      <Eq y={130} tex={T`(2p)^2 + q^2 = 38^2`} color={VIO} start={L(1, 0.15)} size={52} />
      <Eq y={215} tex={T`4p^2 + q^2 = 1444`} color={VIO} start={L(1, 0.55)} size={56} />
      <Eq y={340} tex={T`p^2 + (2q)^2 = 44^2`} color={BLU} start={L(3, 0.15)} size={52} />
      <Eq y={425} tex={T`p^2 + 4q^2 = 1936`} color={BLU} start={L(3, 0.55)} size={56} />
      <Eq y={560} tex={T`5p^2 + 5q^2 = 3380`} start={L(4, 0.2)} size={56} />
      <Eq y={655} tex={T`p^2 + q^2 = 676`} color={C.green} start={L(4, 0.65)} size={62} />
    </>
  );
};

const Answer2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = GA;
  const m = MG;
  const A = m(g.A);
  const B = m(g.B);
  const Cc = m(g.C);
  const G = m(g.G);
  const D = m(g.D);
  const o0 = ease(f, L(0, 0.15), 12);
  const o1 = ease(f, L(1, 0.05), 14);
  const lines = Array.from({ length: 15 }, (_, i) => i - 7);
  return (
    <>
      <Stage>
        <g opacity={0.8}>
          {lines.map((k) => (
            <g key={k}>
              <line x1={420 + 56 * k} y1={90} x2={420 + 56 * k} y2={820} stroke={C.line} strokeWidth={2.5} />
              <line x1={40} y1={480 + 56 * k} x2={820} y2={480 + 56 * k} stroke={C.line} strokeWidth={2.5} />
            </g>
          ))}
        </g>
        <Poly pts={[A, B, Cc]} color={C.ink} width={6} fill={C.card} fillOpacity={0.9} />
        <Ln a={[B[0] - 60, G[1]]} b={[G[0] + 250, G[1]]} c={VIO} w={7} />
        <Ln a={[G[0], Cc[1] + 60]} b={[G[0], G[1] - 330]} c={BLU} w={7} />
        <Ra v={G} a={B} b={Cc} />
        <Ln a={Cc} b={B} c={C.muted} w={8} o={pl(f, L(2, 0.35), 50) * 0.9} />
        <Ln a={G} b={[A[0], G[1]]} c={C.primary} w={9} dash o={o0} />
        <Ln a={[A[0], G[1]]} b={A} c={C.primary} w={9} dash o={o0} />
        <Ln a={G} b={A} c={C.primary} w={8} o={o0} />
        <Tx p={[(G[0] + A[0]) / 2, G[1] + 34]} t="p" c={C.primary} s={56} o={o0} />
        <Tx p={[A[0] + 32, (G[1] + A[1]) / 2]} t="q" c={C.primary} s={56} o={o0} />
        <Ln a={A} b={D} c={AMB} w={8} o={o1} p={1} />
        <SL a={A} b={G} t="26" c={C.primary} o={o1} s={56} />
        <SL a={G} b={D} t="13" c={AMB} o={o1} s={56} />
        <circle cx={G[0]} cy={G[1]} r={9} fill={C.ink} />
        <Tx p={[A[0] + 8, A[1] - 48]} t="A" />
        <Tx p={[D[0] - 40, D[1] + 24]} t="D" o={o1} />
        <Tx p={[G[0] + 30, G[1] + 40]} t="G" />
        <Tx p={[B[0] - 20, B[1] - 50]} t="B" />
        <Tx p={[Cc[0] - 44, Cc[1]]} t="C" />
        <Tx p={[190, 700]} t="not needed" c={C.muted} s={44} o={ease(f, L(2, 0.4), 10)} />
      </Stage>
      <Eq y={140} tex={T`AG^2 = p^2 + q^2 = 676`} start={L(0, 0.35)} size={56} />
      <Eq y={235} tex={T`AG = 26`} color={C.primary} start={L(0, 0.75)} size={62} />
      <Eq y={365} tex={T`GD = \tfrac12 \times 26 = 13`} color={AMB} start={L(1, 0.4)} size={56} />
      <Eq y={460} tex={T`26 + 13 = 39 \;\checkmark`} color={C.green} start={L(1, 0.7)} size={64} />
      <Pill x={PANEL} y={620} color={C.primary} style={{ ...fadeUp(f, L(2, 0.1)), fontSize: 40 }}>like coordinates? → use a grid</Pill>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = GA;
  const m = MT;
  const A = m([0, 0]);
  const D = m([39, 0]);
  const Q = m([78, 0]);
  const Bt = m([35.846, -12.612]);
  const Ct = m([42.154, 12.612]);
  const ph1 = 1 - ease(f, L(4, 0), 12);
  const ph2 = ease(f, L(4, 0.15), 14);
  const rot = ease(f, L(1, 0.3), 50);
  const pts = (a: P[]) => a.map((p) => p.join(',')).join(' ');
  const tr = ease(f, L(2, 0.1), 40);
  const tr2 = ease(f, L(3, 0.1), 40);
  const ms = lin(150, 760, 10); // small Map A figure
  const gs = ms(g.G);
  const chip = (i: number) => ease(f, L(4, 0.2 + i * 0.1), 10);
  return (
    <>
      <Stage>
        <g opacity={ph1}>
          <polygon points={pts([A, Bt, Ct])} fill={C.card} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <g transform={`rotate(${180 * rot} ${D[0]} ${D[1]})`} opacity={ease(f, L(1, 0.15), 8) * 0.95}>
            <polygon points={pts([A, Bt, Ct])} fill={BLU} fillOpacity={0.14} stroke={BLU} strokeWidth={6} strokeLinejoin="round" strokeDasharray="12 9" />
          </g>
          <Ln a={A} b={D} c={AMB} w={8} />
          <Ln a={D} b={Q} c={AMB} w={8} o={ease(f, L(1, 0.8), 8)} dash />
          <Tk a={A} b={D} n={1} c={AMB} o={ease(f, L(1, 0.85), 8)} />
          <Tk a={D} b={Q} n={1} c={AMB} o={ease(f, L(1, 0.85), 8)} />
          <Ln a={A} b={Ct} c={C.red} w={11} p={tr} o={tr > 0 ? 0.9 : 0} />
          <Ln a={Ct} b={Q} c={C.red} w={11} p={Math.max(0, tr * 2 - 1)} o={tr > 0.5 ? 0.9 : 0} />
          <Ln a={A} b={Q} c={C.green} w={11} p={tr2} o={tr2 > 0 ? 0.95 : 0} />
          <circle cx={D[0]} cy={D[1]} r={9} fill={C.ink} />
          <Tx p={[A[0] - 42, A[1]]} t="A" />
          <Tx p={[Bt[0], Bt[1] + 48]} t="B" />
          <Tx p={[Ct[0], Ct[1] - 48]} t="C" />
          <Tx p={[D[0] + 4, D[1] - 46]} t="D" o={1} />
          <Tx p={[Q[0] + 44, Q[1]]} t="Q" o={ease(f, L(1, 0.85), 8)} />
          <SL a={A} b={Bt} t="38" d={[-30, 44]} />
          <SL a={A} b={Ct} t="44" d={[-10, -48]} />
          <SL a={Ct} b={Q} t="38" d={[34, -42]} o={ease(f, L(2, 0.25), 10)} />
        </g>
        <g opacity={ph2}>
          <Poly pts={tri(g, ms, ['A', 'B', 'C'])} color={C.ink} width={5} fill={C.card} fillOpacity={1} />
          <Ln a={ms(g.B)} b={ms(g.E)} c={VIO} w={5} o={0.35 + 0.65 * ease(f, L(6, 0.1), 10)} />
          <Ln a={ms(g.C)} b={ms(g.F)} c={BLU} w={5} o={0.35 + 0.65 * ease(f, L(6, 0.1), 10)} />
          <Ln a={ms(g.A)} b={ms(g.D)} c={AMB} w={7} />
          <Ln a={ms(g.A)} b={gs} c={AMB} w={12} o={ease(f, L(5, 0.3), 10)} />
          <Ln a={gs} b={ms(g.D)} c={AMB} w={12} o={ease(f, L(5, 0.6), 10)} />
          <Ln a={ms(g.B)} b={ms(g.F)} c={VIO} w={12} o={ease(f, L(6, 0.3), 10)} />
          <Ln a={ms(g.C)} b={ms(g.E)} c={BLU} w={12} o={ease(f, L(6, 0.5), 10)} />
          <Tx p={[gs[0] + 56, gs[1] + 28]} t="G" s={48} />
          <Tx p={[ms(g.A)[0] - 30, ms(g.A)[1] - 44]} t="A" s={48} />
          <Tx p={[ms(g.D)[0], ms(g.D)[1] + 44]} t="D" s={48} />
          <SL a={ms(g.A)} b={gs} t="26" c={AMB} d={[44, -16]} o={ease(f, L(5, 0.3), 10)} s={52} />
          <SL a={gs} b={ms(g.D)} t="13" c={AMB} d={[-44, 0]} o={ease(f, L(5, 0.6), 10)} s={52} />
          <SL a={ms(g.B)} b={ms(g.F)} t="19" c={VIO} d={[-46, 0]} o={ease(f, L(6, 0.3), 10)} s={52} />
          <SL a={ms(g.C)} b={ms(g.E)} t="22" c={BLU} d={[50, 0]} o={ease(f, L(6, 0.5), 10)} s={52} />
        </g>
      </Stage>
      {/* phase 1 panel */}
      <div style={{ opacity: ph1 }}>
        <Eq x={1180} y={170} tex={T`(38 + 44) \div 2 = 41`} color={C.red} start={L(0, 0.1)} size={56} />
        <Strike x={1180} y={202} w={560} start={L(0, 0.6)} />
        <Eq x={1180} y={420} tex={T`44 + 38 = 82`} start={L(2, 0.5)} size={60} />
        <Eq x={1180} y={560} tex={T`2 \times AD < 82`} color={C.green} start={L(3, 0.35)} size={58} />
        <Eq x={1180} y={680} tex={T`AD < 41`} color={C.green} start={L(3, 0.7)} size={64} />
      </div>
      {/* phase 2 panel */}
      <div style={{ opacity: ph2 }}>
        <div style={{ position: 'absolute', left: 560, top: 150, display: 'flex', gap: 20 }}>
          {[['B', '41'], ['C', '52'], ['D', '57'], ['E', '66']].map(([k, v], i) => (
            <div key={k} style={{ position: 'relative', opacity: chip(i), background: C.card, borderRadius: 18, padding: '12px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <span style={{ color: C.muted, fontSize: 34, marginRight: 10 }}>{k}</span>
              {v}
              <Strike x={8} y={38} w={150} start={L(4, 0.4 + i * 0.07)} />
            </div>
          ))}
        </div>
        <Text x={560} y={260} w={1000} size={48} weight={800} color={C.red} style={fadeUp(f, L(4, 0.6))}>
          all 41 or more, so none of them
        </Text>
        <Eq x={560} y={400} tex={T`2 \times 26 = 52`} color={C.red} start={L(5, 0.15)} size={58} />
        <Strike x={560} y={432} w={370} start={L(5, 0.4)} />
        <Eq x={1080} y={400} tex={T`26 + 13`} color={C.green} start={L(5, 0.7)} size={58} />
        <Eq x={560} y={520} tex={T`3 \times 19 = 57`} color={C.red} start={L(6, 0.15)} size={58} />
        <Strike x={560} y={552} w={370} start={L(6, 0.4)} />
        <Eq x={560} y={620} tex={T`3 \times 22 = 66`} color={C.red} start={L(6, 0.25)} size={58} />
        <Strike x={560} y={652} w={370} start={L(6, 0.45)} />
        <Eq x={560} y={740} tex={T`3 \times GD = 3 \times 13 = 39`} color={C.green} start={L(6, 0.75)} size={58} />
      </div>
    </>
  );
};

// ---------- variant ----------
const VARQ = 'In triangle ABC, AB = 44 and AC = 62. The medians from B and C are perpendicular. How long is the median from A?';
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Fig g={GV} m={MV} ad={1} adDash rg={1} lt={{ A: 1, B: 1, C: 1 }} sides={1} txt={['44', '62']} hl={{ AB: pl(f, L(0, 0.4)), AC: pl(f, L(0, 0.6)), AD: pl(f, L(1, 0.5)) }} />
      </Stage>
      <Card x={PANEL} y={190} w={1000} start={L(0, 0.2)}>{VARQ}</Card>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = GV;
  const m = MV;
  const Gs = m(g.G);
  const poly = (ks: (keyof Geo)[]) => tri(g, m, ks).map((p) => p.join(',')).join(' ');
  const s1 = ease(f, L(1, 0.2), 12);
  const s2 = ease(f, L(2, 0.2), 12);
  return (
    <>
      <Stage>
        <Fig g={g} m={m} ad={0.3} q={0} lt={{ A: 1, B: 1, C: 1, D: s2, E: 1, F: 1, G: 1 }} bcT="34" bco={s2} />
        <polygon points={poly(['G', 'E', 'F'])} fill={C.primary} opacity={0.3 * s1} />
        <Ln a={m(g.F)} b={m(g.E)} c={C.primary} w={8} o={s1} />
        <Ra v={Gs} a={m(g.E)} b={m(g.F)} o={s1} />
        <SL a={m(g.B)} b={m(g.F)} t="22" c={VIO} d={[-48, 0]} o={ease(f, L(0, 0.25), 10)} />
        <SL a={m(g.C)} b={m(g.E)} t="31" c={BLU} d={[50, 0]} o={ease(f, L(0, 0.45), 10)} />
        <SL a={m(g.F)} b={m(g.E)} t="17" c={C.primary} d={[0, -50]} o={ease(f, L(1, 0.6), 10)} s={56} />
        <Ln a={Gs} b={m(g.D)} c={AMB} w={12} o={ease(f, L(2, 0.6), 10)} />
        <SL a={Gs} b={m(g.D)} t="17" c={AMB} d={[48, -6]} o={ease(f, L(2, 0.7), 10)} s={56} />
      </Stage>
      <Eq y={140} tex={T`22^2 + 31^2 = 484 + 961 = 1445`} start={L(0, 0.5)} size={52} />
      <Eq y={245} tex={T`1445 \div 5 = 289 = 17^2`} color={C.primary} start={L(1, 0.25)} size={56} />
      <Eq y={360} tex={T`BC = 34`} start={L(2, 0.25)} size={58} />
      <Eq y={450} tex={T`GD = 17`} color={AMB} start={L(2, 0.65)} size={58} />
      <Eq y={570} tex={T`3 \times 17 = 51`} color={C.green} start={L(3, 0.4)} size={72} />
      <Answer x={1600} y={760} value="51" chime={CHIME} start={L(3, 0.9)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = GA;
  const m = MA;
  const Gs = m(g.G);
  const cardOut = fadeTo(f, L(2, 0.0), 0);
  return (
    <>
      <div style={{ opacity: cardOut }}>
        <Stage>
          <Fig g={g} m={m} ad={0} lt={{ G: 1 }} rg={1} rgBig={pl(f, L(0, 0.4))} />
          <SL a={Gs} b={m(g.E)} t="x" c={VIO} d={[34, 24]} s={60} />
          <SL a={m(g.B)} b={Gs} t="2x" c={VIO} d={[38, 32]} s={60} />
          <SL a={Gs} b={m(g.F)} t="y" c={BLU} d={[-14, 26]} s={60} />
          <SL a={m(g.C)} b={Gs} t="2y" c={BLU} d={[-30, 40]} s={60} />
        </Stage>
        <Eq y={200} tex={T`\text{long} : \text{short} = 2 : 1`} start={L(0, 0.1)} size={64} />
        <Eq y={340} tex={T`\text{add} \;\to\; BC`} color={C.primary} start={L(1, 0.15)} size={64} />
        <Eq y={450} tex={T`\text{third median} = 3 \times \tfrac12\,BC`} color={AMB} start={L(1, 0.5)} size={58} />
      </div>
      <SignOff start={L(2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false, 'AB = 38, AC = 44, and the medians from B and C are perpendicular. How long is the median from A?'),
  'sol1-center': Center,
  'sol1-label': Label,
  'sol1-equations': Equations,
  'sol1-add': Add,
  'sol1-rectangle': Rectangle,
  'sol1-answer': Answer1,
  'sol2-grid': Grid,
  'sol2-sum': Sum,
  'sol2-answer': Answer2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true, VARQ),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the triangle to scale, sides 38 and 44, the two perpendicular medians and the amber median with "?". No answer. */
export const Thumb: React.FC = () => {
  const m = lin(120, 625, 15);
  const g = GA;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How', <span key="l" style={{ color: C.red }}>long?</span>]}>
      <svg viewBox="0 0 640 680" style={{ width: '100%', height: '100%' }}>
        <Poly pts={tri(g, m, ['A', 'B', 'C'])} color={C.ink} width={11} fill={C.card} fillOpacity={1} />
        <Ln a={m(g.B)} b={m(g.E)} c={VIO} w={11} />
        <Ln a={m(g.C)} b={m(g.F)} c={BLU} w={11} />
        <Ln a={m(g.A)} b={m(g.D)} c={AMB} w={11} dash />
        <Ra v={m(g.G)} a={m(g.B)} b={m(g.C)} s={34} />
        <Tx p={lerp(m(g.A), m(g.D), 0.38)} t="?" c={AMB} s={110} />
        <Tx p={[m(lerp(g.A, g.B, 0.3))[0] - 56, m(lerp(g.A, g.B, 0.3))[1]]} t="38" s={64} />
        <Tx p={[m(lerp(g.A, g.C, 0.3))[0] + 64, m(lerp(g.A, g.C, 0.3))[1] - 6]} t="44" s={64} />
      </svg>
    </ThumbFrame>
  );
};
