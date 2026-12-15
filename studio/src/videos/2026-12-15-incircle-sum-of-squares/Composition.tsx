import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-incircle-sum-of-squares';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y up; C at the origin) ----------
type G = { a: number; b: number; r: number; k: number; ox: number; oy: number };
const G1: G = { a: 8, b: 6, r: 2, k: 80, ox: 260, oy: 800 };
const G2: G = { a: 12, b: 9, r: 3, k: 52, ox: 260, oy: 800 };
const mp = (g: G, x: number, y: number): Pt => [g.ox + g.k * x, g.oy - g.k * y];
const PU = C.violet; // PA
const AM = C.amber; // PB
const GR = C.primary; // PC
const SQ3 = Math.sqrt(3);
/** Point on the incircle at angle th (degrees, counter-clockwise from the +x direction), in maths coords. */
const onC = (g: G, th: number): [number, number] => [g.r + g.r * Math.cos((th * Math.PI) / 180), g.r + g.r * Math.sin((th * Math.PI) / 180)];
const TH0 = 120; // P = (1, 2 + sqrt 3) on the 6-8-10 circle (x = 1, clear of the tangent point on AB)

const tc = (hex: string, s: string) => `\\textcolor{${hex}}{${s}}`;
const tPA = tc(PU, 'PA^2');
const tPB = tc(AM, 'PB^2');
const tPC = tc(GR, 'PC^2');

// The whole figure sits 50 px above the brief's coordinates so the 2-line captions never clip the bottom labels.
const FStage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Stage>
    <g transform="translate(0,-50)">{children}</g>
  </Stage>
);

// ---------- drawing helpers (pixels, inside <FStage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

const Star: React.FC<{ p: Pt; o: number; s?: number }> = ({ p, o, s = 30 }) => {
  if (o <= 0) return null;
  const pts = Array.from({ length: 10 }, (_, i) => {
    const rr = i % 2 === 0 ? s : s * 0.45;
    const a = (-90 + i * 36) * (Math.PI / 180);
    return `${p[0] + rr * Math.cos(a)},${p[1] + rr * Math.sin(a)}`;
  }).join(' ');
  return <polygon points={pts} fill="#ffc83d" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" opacity={o} />;
};

const ArrowV: React.FC<{ x: number; y1: number; y2: number; o: number; color?: string }> = ({ x, y1, y2, o, color = C.ink }) => {
  if (o <= 0) return null;
  const h = 22;
  return (
    <g opacity={o} stroke={color} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={x} y1={y1} x2={x} y2={y2} />
      <path d={`M ${x - h} ${y1 + h * 1.3} L ${x} ${y1} L ${x + h} ${y1 + h * 1.3}`} />
      <path d={`M ${x - h} ${y2 - h * 1.3} L ${x} ${y2} L ${x + h} ${y2 - h * 1.3}`} />
    </g>
  );
};

type Opts = {
  tri?: number;
  circ?: number;
  glow?: number;
  axes?: number;
  tickLabels?: number;
  legs?: number;
  coords?: number;
  ten?: number;
  center?: number;
  children?: React.ReactNode;
};

/** Triangle (right angle at C), incircle, vertex letters, optional axes. Overlays go in `children`. */
const Fig: React.FC<{ g: G } & Opts> = ({ g, tri = 1, circ = 1, glow = 0, axes = 0, tickLabels = 0, legs = 1, coords = 0, ten = 0, center = 0, children }) => {
  const Cc = mp(g, 0, 0);
  const A = mp(g, g.a, 0);
  const B = mp(g, 0, g.b);
  const I = mp(g, g.r, g.r);
  const rr = g.r * g.k;
  const s = g.k === 80 ? 24 : 20;
  const d = `M ${A.join(' ')} L ${B.join(' ')} L ${Cc.join(' ')} Z`;
  const ticksX = Array.from({ length: g.a + 1 }, (_, i) => i);
  const ticksY = Array.from({ length: g.b + 1 }, (_, i) => i);
  return (
    <>
      {axes > 0 && (
        <g opacity={axes} stroke="#b9bfcd" strokeWidth={3}>
          <line x1={Cc[0] - 40} y1={Cc[1]} x2={A[0] + 50} y2={Cc[1]} />
          <line x1={Cc[0]} y1={Cc[1] + 40} x2={Cc[0]} y2={B[1] - 40} />
          {ticksX.map((i) => (
            <line key={`x${i}`} x1={Cc[0] + i * g.k} y1={Cc[1] - 8} x2={Cc[0] + i * g.k} y2={Cc[1] + 8} />
          ))}
          {ticksY.map((i) => (
            <line key={`y${i}`} x1={Cc[0] - 8} y1={Cc[1] - i * g.k} x2={Cc[0] + 8} y2={Cc[1] - i * g.k} />
          ))}
        </g>
      )}
      <path d={d} fill={C.card} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tri} fillOpacity={tri} />
      <path d={`M ${Cc[0] + s} ${Cc[1]} L ${Cc[0] + s} ${Cc[1] - s} L ${Cc[0]} ${Cc[1] - s}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={tri} />
      <circle cx={I[0]} cy={I[1]} r={rr} fill={GR} fillOpacity={0.08 * circ + 0.12 * glow} stroke={GR} strokeWidth={6 + 8 * glow} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - circ} transform={`rotate(-90 ${I[0]} ${I[1]})`} />
      {tickLabels > 0 &&
        [2, 4, 6].map((i) => <Lbl key={`tx${i}`} p={[Cc[0] + i * g.k, Cc[1] + 40]} text={String(i)} size={36} color={C.muted} o={tickLabels} />)}
      {tickLabels > 0 && [2, 4].map((i) => <Lbl key={`ty${i}`} p={[Cc[0] - 34, Cc[1] - i * g.k]} text={String(i)} size={36} color={C.muted} o={tickLabels} />)}
      {legs > 0 && (
        <>
          <Lbl p={[(Cc[0] + A[0]) / 2, Cc[1] + 40]} text={String(g.a)} o={legs} />
          <Lbl p={[Cc[0] - 40, (Cc[1] + B[1]) / 2]} text={String(g.b)} o={legs} />
        </>
      )}
      {ten > 0 && <Lbl p={[(A[0] + B[0]) / 2 + 52, (A[1] + B[1]) / 2 - 40]} text="10" color={C.muted} o={ten} />}
      {children}
      {center > 0 && <Dot p={I} color={C.ink} r={9} o={center} />}
      {coords > 0 ? (
        <>
          <Lbl p={[Cc[0] - 70, Cc[1] + 12]} text="C (0, 0)" size={40} o={coords} />
          <Lbl p={[A[0] + 70, A[1] - 52]} text="A (8, 0)" size={40} o={coords} />
          <Lbl p={[B[0] + 100, B[1] - 36]} text="B (0, 6)" size={40} o={coords} />
        </>
      ) : (
        <>
          <Lbl p={[Cc[0] - 36, Cc[1] + 34]} text="C" o={1} />
          <Lbl p={[A[0] + 36, A[1] + 30]} text="A" o={1} />
          <Lbl p={[B[0] - 30, B[1] - 34]} text="B" o={1} />
        </>
      )}
    </>
  );
};

/** P with its three distance segments to A, B, C in their fixed colours. */
const PSegs: React.FC<{ g: G; p: Pt; o?: number; w?: number; skip?: 'A' | 'B' | 'C'; dashSkip?: boolean; glow?: 'A' | 'B' | 'C'; dot?: boolean; label?: string }> = ({ g, p, o = 1, w = 7, skip, dashSkip, glow, dot = true, label }) => {
  const A = mp(g, g.a, 0);
  const B = mp(g, 0, g.b);
  const Cc = mp(g, 0, 0);
  const one = (id: 'A' | 'B' | 'C', q: Pt, col: string) => {
    if (skip === id && !dashSkip) return null;
    const dashed = skip === id && dashSkip;
    return <Seg key={id} a={p} b={q} color={dashed ? C.red : col} w={glow === id ? w + 8 : w} o={o * (glow && glow !== id ? 0.45 : 1)} dash={dashed ? '14 12' : undefined} />;
  };
  return (
    <>
      {one('A', A, PU)}
      {one('B', B, AM)}
      {one('C', Cc, GR)}
      {dot && <Dot p={p} color={C.ink} r={12} o={o} />}
      {label && <Lbl p={[p[0] + 100, p[1] - 34]} text={label} size={44} o={o} />}
    </>
  );
};

const pt = (g: G, m: [number, number]) => mp(g, m[0], m[1]);
const P60 = (g: G) => pt(g, onC(g, TH0));

// ---------- panel helpers ----------
const PX = 1000;
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = PX, size = 52, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = C.green }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: 20, opacity: ease(f, start, 12) }} />;
};

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; out?: number; children: React.ReactNode }> = ({ x, y, start, color = C.violet, size = 40, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <Pill x={x} y={y} color={color} style={{ ...s, opacity: o, fontSize: size, whiteSpace: 'nowrap' }}>
      {children}
    </Pill>
  );
};

const CH = ['72', '80', '84', '88', '100'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: (i: number) => number; hl?: (i: number) => number; right?: number }> = ({ x, y, start = () => 0, hl = () => 0, right = -1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CH.map((c, i) => {
        const h = hl(i);
        const ok = i === 3 && right >= 0 ? ease(f, right, 10) : 0;
        return (
          <div
            key={c}
            style={{
              ...fadeUp(f, start(i), 10),
              background: ok > 0 ? C.green : C.card,
              color: ok > 0 ? '#fff' : C.ink,
              borderRadius: 18,
              padding: '12px 24px',
              fontSize: 46,
              fontWeight: 800,
              boxShadow: h > 0 ? `0 0 0 6px ${C.violet}` : '0 4px 14px rgba(30,40,80,0.07)',
              transform: `scale(${1 + 0.06 * h})`,
            }}
          >
            <span style={{ opacity: 0.55, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));


// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const P = P60(g);
  const Pp = pt(g, [1, 2 - SQ3]);
  const l1 = at(scene, 1, 0);
  const pO = ease(f, 14, 12);
  const glide = ease(f, l1 + 6, Math.max(20, scene.lines[1] ? scene.lines[1].frames - 10 : 40));
  const th = TH0 + 360 * glide;
  const Pg = pt(g, onC(g, th));
  const moving = f >= l1 + 4;
  const Pshow = moving ? Pg : P;
  const ppO = ease(f, 14, 12) * (1 - ease(f, l1, 8));
  return (
    <>
      <FStage>
        <Fig g={g}>
          <PSegs g={g} p={Pshow} w={7} />
          <g>
            <PSegs g={g} p={Pp} o={ppO * 0.5} w={6} dot={false} />
            <Dot p={Pp} color={C.ink} r={12} o={ppO} />
            <Lbl p={[Pp[0] + 56, Pp[1] - 4]} text="P′" size={44} o={ppO} />
            <line x1={P[0]} y1={P[1]} x2={Pp[0]} y2={Pp[1]} stroke={C.red} strokeWidth={6} strokeDasharray="14 12" opacity={ppO} />
          </g>
          <Lbl p={[Pshow[0] + 48, Pshow[1] - 30]} text="P" size={48} o={pO} />
        </Fig>
      </FStage>
      <div style={{ position: 'absolute', left: PX, top: 190, display: 'flex', alignItems: 'center', gap: 26, ...fadeUp(f, at(scene, 0, 0.45)), opacity: (fadeUp(f, at(scene, 0, 0.45)).opacity as number) * (1 - ease(f, l1, 8)) }}>
        <div style={{ width: 120, height: 120, borderRadius: '50%', background: C.card, border: `6px solid ${PU}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: PU }}>Σ</div>
        <div style={{ fontSize: 110, fontWeight: 900 }}>=</div>
        <div style={{ width: 120, height: 120, borderRadius: '50%', background: C.card, border: `6px solid ${AM}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: AM }}>Σ</div>
        <Pill x={0} y={0} color={C.red} style={{ position: 'relative', fontSize: 46, whiteSpace: 'nowrap' }}>
          same total
        </Pill>
      </div>
      <div style={{ position: 'absolute', left: PX, top: 420, fontSize: 48, fontWeight: 800, ...fadeUp(f, at(scene, 0, 0.6)), opacity: (fadeUp(f, at(scene, 0, 0.6)).opacity as number) * (1 - ease(f, l1, 8)) }}>
        <div>
          <span style={{ color: C.green }}>↔</span> left–right: matters
        </div>
        <div style={{ marginTop: 16, color: C.red }}>↕ height: doesn&apos;t</div>
      </div>
      <Tag x={PX} y={260} start={l1 + 20} color={C.violet} size={56}>
        biggest total?
      </Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const P = P60(g);
  const legP = pulse(f, at(scene, 0, 0.35), at(scene, 0, 0.95));
  const glow = pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.9));
  const segO = ease(f, at(scene, 2, 0.45), 14);
  const hlIdx = (i: number) => {
    const s = at(scene, 3, 0.1 + i * 0.16);
    const e = at(scene, 3, 0.1 + (i + 1) * 0.16);
    return pulse(f, s, e);
  };
  return (
    <>
      <FStage>
        <Fig g={g} tri={ease(f, 0, 24)} circ={ease(f, 0, 24)} glow={glow}>
          <PSegs g={g} p={P} o={segO} />
          <Lbl p={[P[0] + 48, P[1] - 30]} text="P" size={48} o={segO} />
        </Fig>
        {legP > 0 && (
          <g>
            <circle cx={580} cy={840} r={46} fill="none" stroke={C.violet} strokeWidth={6} opacity={legP} />
            <circle cx={220} cy={560} r={46} fill="none" stroke={C.violet} strokeWidth={6} opacity={legP} />
          </g>
        )}
      </FStage>
      <div style={{ position: 'absolute', left: PX, top: 160, width: 880, background: C.card, borderRadius: 32, padding: '34px 44px', fontSize: 42, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Triangle ABC has a <Mark on={at(scene, 0, 0.1)}>right angle at C</Mark>, with <Mark on={at(scene, 0, 0.45)}>CA = 8</Mark> and <Mark on={at(scene, 0, 0.7)}>CB = 6</Mark>. Point P lies on the{' '}
        <Mark on={at(scene, 1, 0.2)}>circle inscribed in the triangle</Mark>. What is the{' '}
        <Mark on={at(scene, 2, 0.35)}>largest possible value of <Tex tex={`${tPA}+${tPB}+${tPC}`} size={46} /></Mark>?
      </div>
      <ChoiceRow x={PX} y={560} start={(i) => at(scene, 3, 0.05 + i * 0.1)} hl={hlIdx} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const q = ease(f, at(scene, 0, 0.1), Math.max(20, scene.lines[0].frames - 20));
  const th = TH0 + 90 * q;
  const P = pt(g, onC(g, th));
  const l1 = at(scene, 1, 0);
  return (
    <>
      <FStage>
        <Fig g={g}>
          <PSegs g={g} p={P} />
          <Lbl p={[P[0] + 48, P[1] - 30]} text="P" size={48} />
        </Fig>
      </FStage>
      <div style={{ position: 'absolute', left: PX, top: 160, width: 880, background: C.card, borderRadius: 26, padding: '22px 36px', fontSize: 42, fontWeight: 700, boxShadow: '0 6px 22px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        P on the incircle: largest total
      </div>
      <Tag x={PX} y={270} start={at(scene, 0, 0.3)} color={C.primary}>
        P stays on the circle
      </Tag>
      <Eq y={430} start={l1 + 6} size={72} tex={`${tPA} + ${tPB} + ${tPC}`} />
      <div style={{ position: 'absolute', left: PX, top: 560, display: 'flex', alignItems: 'center', gap: 20, fontSize: 52, fontWeight: 900, color: C.violet, ...fadeUp(f, l1 + 40) }}>
        <span style={{ fontSize: 80 }}>↑</span> make it as BIG as possible
      </div>
    </>
  );
};

const makePause = (seconds: number, g: G, head: React.ReactNode, sub: React.ReactNode, showChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <FStage>
        <Fig g={g} tickLabels={0} legs={1} />
      </FStage>
      <div style={{ position: 'absolute', left: PX, top: 150, width: 880, background: C.card, borderRadius: 26, padding: '22px 36px', fontSize: 42, fontWeight: 700, boxShadow: '0 6px 22px rgba(30,40,80,0.07)', ...fadeUp(f, 6) }}>
        {head}
      </div>
      {showChoices && <ChoiceRow x={PX} y={262} />}
      <Countdown scene={scene} seconds={seconds} x={1440} y={showChoices ? 636 : 520} tick={TICK} />
    </>
  );
};

const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const co = ease(f, at(scene, 0, 0.1), 12);
  const l1 = at(scene, 1, 0);
  const ab = pulse(f, l1 + 4, l1 + 70);
  const A = mp(g, 8, 0);
  const B = mp(g, 0, 6);
  return (
    <>
      <FStage>
        <Fig g={g} axes={ease(f, 2, 12)} tickLabels={ease(f, 12, 12)} legs={0} coords={co} ten={ease(f, l1 + 8, 10)}>
          <Seg a={A} b={B} color={C.red} w={14} o={ab * 0.8} />
        </Fig>
      </FStage>
      <Eq y={250} start={l1 + 24} size={60} tex="6^2 + 8^2 = 10^2" />
      <Tag x={PX} y={370} start={l1 + 44} color={C.primary} size={46}>
        6, 8, 10 ✓
      </Tag>
    </>
  );
};

const Radius: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const I = mp(g, 2, 2);
  const T1 = mp(g, 2, 0);
  const T2 = mp(g, 0, 2);
  const T3: Pt = mp(g, 3.2, 3.6);
  const A = mp(g, 8, 0);
  const B = mp(g, 0, 6);
  const Cc = mp(g, 0, 0);
  const rad = ease(f, at(scene, 0, 0.15), 12);
  const fA = pulse(f, at(scene, 1, 0.05), at(scene, 1, 0.5));
  const fB = pulse(f, at(scene, 1, 0.5), at(scene, 1, 0.95));
  const sq = ease(f, at(scene, 1, 0.9), 14);
  const sqL = ease(f, at(scene, 1, 0.9), 14);
  const split = ease(f, at(scene, 2, 0.15), 12);
  const cen = ease(f, at(scene, 4, 0.2), 10);
  const nrm = (p: Pt, q: Pt, d: number): Pt => {
    // point d px outside the triangle from the middle of segment pq (the figure's centroid is to the lower left of AB)
    const mx = (p[0] + q[0]) / 2;
    const my = (p[1] + q[1]) / 2;
    return [mx + 0.6 * d, my - 0.8 * d];
  };
  return (
    <>
      <FStage>
        <Fig g={g} axes={1} legs={0} ten={1} center={cen}>
          <rect x={Cc[0]} y={T2[1]} width={160} height={160} fill={GR} fillOpacity={0.16 * sq} />
          <Seg a={I} b={T1} color={C.ink} w={6} o={rad} dash="12 9" />
          <Seg a={I} b={T2} color={C.ink} w={6} o={rad} dash="12 9" />
          <Lbl p={[I[0] + 34, (I[1] + T1[1]) / 2 + 4]} text="r" color={C.ink} size={48} o={rad} />
          <Seg a={A} b={T1} color={PU} w={14} o={fA * 0.9} />
          <Seg a={A} b={T3} color={PU} w={14} o={fA * 0.9} />
          <Seg a={B} b={T2} color={AM} w={14} o={fB * 0.9} />
          <Seg a={B} b={T3} color={AM} w={14} o={fB * 0.9} />
          <Lbl p={[(Cc[0] + T1[0]) / 2, Cc[1] - 40]} text="r" size={48} color={GR} o={sqL} />
          <Lbl p={[Cc[0] + 36, (Cc[1] + T2[1]) / 2 + 4]} text="r" size={48} color={GR} o={sqL} />
          <Seg a={A} b={T3} color={PU} w={14} o={split} />
          <Seg a={B} b={T3} color={AM} w={14} o={split} />
          <Seg a={A} b={T1} color={PU} w={14} o={split} />
          <Seg a={B} b={T2} color={AM} w={14} o={split} />
          <Lbl p={nrm(A, T3, 62)} text="8 − r" size={44} color={PU} o={split} />
          <Lbl p={nrm(T3, B, 62)} text="6 − r" size={44} color={AM} o={split} />
          <Lbl p={[(A[0] + T1[0]) / 2, A[1] + 44]} text="8 − r" size={40} color={PU} o={split} />
          <Lbl p={[B[0] - 100, (B[1] + T2[1]) / 2]} text="6 − r" size={40} color={AM} o={split} />
          {cen > 0 && <Lbl p={[I[0] + 12, I[1] + 52]} text="(2, 2)" size={44} o={cen} />}
        </Fig>
        {/* equal-tangent tick marks */}
        {[
          [A, T1, 1, fA],
          [A, T3, 1, fA],
          [B, T2, 2, fB],
          [B, T3, 2, fB],
        ].map(([p, q, n, o], i) => {
          const pp = p as Pt;
          const qq = q as Pt;
          const len = Math.hypot(qq[0] - pp[0], qq[1] - pp[1]);
          const ux = (qq[0] - pp[0]) / len;
          const uy = (qq[1] - pp[1]) / len;
          const mx = (pp[0] + qq[0]) / 2;
          const my = (pp[1] + qq[1]) / 2;
          return (
            <g key={i} opacity={(o as number) * (1 - split)} stroke={C.ink} strokeWidth={6} strokeLinecap="round">
              {Array.from({ length: n as number }, (_, j) => {
                const c = (j - ((n as number) - 1) / 2) * 16;
                return <line key={j} x1={mx + ux * c - uy * 18} y1={my + uy * c + ux * 18} x2={mx + ux * c + uy * 18} y2={my + uy * c - ux * 18} />;
              })}
            </g>
          );
        })}
      </FStage>
      <Eq y={160} start={at(scene, 0, 0.3)} size={56} tex="\text{radius} = r" />
      <Tag x={PX} y={260} start={at(scene, 1, 0.1)} color={C.violet} size={42} out={at(scene, 2, 0)}>
        tangents from one corner: equal
      </Tag>
      <Eq y={260} start={at(scene, 2, 0.45)} size={56} tex={`(${tc(PU, '8 - r')}) + (${tc(AM, '6 - r')}) = 10`} />
      <Eq y={370} start={at(scene, 3, 0.35)} size={56} tex="14 - 2r = 10" />
      <Eq y={470} start={at(scene, 3, 0.75)} size={64} tex="r = 2" />
    </>
  );
};

const Expand: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const P = P60(g);
  const p0 = ease(f, at(scene, 0, 0.2), 10);
  const glow: 'C' | 'A' | 'B' | undefined = f >= at(scene, 3, 0) && f < at(scene, 4, 0) ? 'B' : f >= at(scene, 2, 0) && f < at(scene, 3, 0) ? 'A' : f >= at(scene, 1, 0) && f < at(scene, 2, 0) ? 'C' : undefined;
  return (
    <>
      <FStage>
        <Fig g={g} axes={1} legs={0} center={1}>
          <PSegs g={g} p={P} o={p0} glow={glow} />
          <Lbl p={[P[0] + 96, P[1] - 34]} text="P (x, y)" size={44} o={p0} />
        </Fig>
      </FStage>
      <Eq y={150} start={at(scene, 1, 0.3)} tex={`${tPC} = x^2 + y^2`} />
      <Eq y={245} start={at(scene, 2, 0.3)} tex={`${tPA} = (x-8)^2 + y^2`} />
      <Eq y={340} start={at(scene, 3, 0.3)} tex={`${tPB} = x^2 + (y-6)^2`} />
      <Eq y={510} start={at(scene, 4, 0.3)} size={44} tex="\text{Sum} = 3x^2 + 3y^2 - 16x - 12y + 100" />
    </>
  );
};

const Swap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const P = P60(g);
  const l4 = at(scene, 4, 0);
  const cancelled = f >= at(scene, 4, 0.35);
  const arrow = ease(f, at(scene, 4, 0.5), 10);
  return (
    <>
      <FStage>
        <Fig g={g} axes={1} legs={0} center={1}>
          <PSegs g={g} p={P} />
          <ArrowV x={P[0]} y1={P[1] - 78} y2={P[1] + 78} o={arrow} color={C.red} />
        </Fig>
      </FStage>
      <Eq y={150} size={44} start={2} tex="\text{Sum} = 3x^2 + 3y^2 - 16x - 12y + 100" />
      <Tag x={PX} y={240} start={at(scene, 0, 0.55)} color={C.primary} size={40} out={at(scene, 1, 0.2)}>
        shortcut
      </Tag>
      <Eq y={235} size={50} start={at(scene, 1, 0.3)} tex="(x-2)^2 + (y-2)^2 = 4" />
      <Eq y={320} size={44} color={C.muted} start={at(scene, 2, 0.2)} tex="x^2 - 4x + 4 + y^2 - 4y + 4 = 4" />
      <Eq y={395} size={52} start={at(scene, 2, 0.6)} tex="x^2 + y^2 = 4x + 4y - 4" />
      <Eq y={500} size={50} start={at(scene, 3, 0.45)} tex="3(x^2 + y^2) = 12x + 12y - 12" color={C.violet} />
      {!cancelled ? (
        <Eq y={590} size={46} start={at(scene, 3, 0.8)} tex="12x + 12y - 12 - 16x - 12y + 100" />
      ) : (
        <Eq y={590} size={46} start={0} tex={`12x + ${tc(C.red, '\\cancel{12y}')} - 12 - 16x ${tc(C.red, '\\cancel{- 12y}')} + 100`} />
      )}
      <Tag x={PX} y={685} start={l4 + Math.round(scene.lines[4].frames * 0.55)} color={C.red} size={40} out={at(scene, 5, 0)}>
        height drops out
      </Tag>
      <Eq y={690} size={72} start={at(scene, 5, 0.25)} tex="\text{Sum} = 88 - 4x" color={C.green} />
      <Boxed x={PX - 24} y={672} w={680} h={120} start={at(scene, 5, 0.55)} />
    </>
  );
};

const Max: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const mv = ease(f, at(scene, 2, 0.1), Math.max(24, scene.lines[2].frames - 30));
  const th = TH0 + (180 - TH0) * mv;
  const P = pt(g, onC(g, th));
  const far = mp(g, 0, 2);
  const A = mp(g, 8, 0);
  const B = mp(g, 0, 6);
  const Cc = mp(g, 0, 0);
  const star = ease(f, at(scene, 2, 0.8), 10);
  const br = ease(f, at(scene, 1, 0.1), 14);
  const sq = ease(f, at(scene, 3, 0.15), 12);
  const l3 = at(scene, 3, 0);
  return (
    <>
      <FStage>
        <Fig g={g} axes={1} legs={0} center={0}>
          {br > 0 && (
            <g opacity={br}>
              <line x1={260} y1={830} x2={580} y2={830} stroke={C.violet} strokeWidth={8} />
              <line x1={260} y1={816} x2={260} y2={844} stroke={C.violet} strokeWidth={8} />
              <line x1={580} y1={816} x2={580} y2={844} stroke={C.violet} strokeWidth={8} />
              <line x1={580} y1={816} x2={580} y2={640} stroke={C.violet} strokeWidth={4} strokeDasharray="10 10" />
            </g>
          )}
          <PSegs g={g} p={P} o={f >= l3 ? 1 : 1} />
          <Star p={far} o={star} />
          <Lbl p={[150, 640]} text="(0, 2)" size={44} o={star} />
          <Lbl p={[130, 500]} text="PB² = 16" size={42} color={AM} o={sq} />
          <Lbl p={[130, 770]} text="PC² = 4" size={42} color={GR} o={sq} />
          <Lbl p={[790, 835]} text="PA² = 68" size={42} color={PU} o={sq} />
        </Fig>
      </FStage>
      <Eq y={150} size={64} start={0} tex="\text{Sum} = 88 - 4x" />
      <div style={{ position: 'absolute', left: PX, top: 270, fontSize: 52, fontWeight: 900, color: C.violet, ...fadeUp(f, at(scene, 0, 0.4)) }}>big Sum ⇐ small x</div>
      <Eq y={340} size={56} start={at(scene, 1, 0.3)} tex="0 \le x \le 4" color={C.violet} />
      <Tag x={PX} y={440} start={at(scene, 2, 0.75)} color={C.primary} size={40}>
        (0, 2) touches CB
      </Tag>
      <Eq y={530} size={64} start={at(scene, 3, 0.3)} tex={`${tc(PU, '68')} + ${tc(AM, '16')} + ${tc(GR, '4')}`} />
      <Eq y={530} x={1400} size={64} start={at(scene, 3, 0.62)} tex="= 88" color={C.green} />
      <ChoiceRow x={PX} y={690} right={at(scene, 3, 0.85)} />
      <Answer x={1730} y={400} value="88" start={at(scene, 3, 0.9)} chime={CHIME} />
    </>
  );
};

const SolG: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const P = P60(g);
  const Gp = mp(g, 8 / 3, 2);
  const I = mp(g, 2, 2);
  const A = mp(g, 8, 0);
  const B = mp(g, 0, 6);
  const Cc = mp(g, 0, 0);
  const arr = ease(f, at(scene, 1, 0.1), 16);
  const gd = ease(f, at(scene, 1, 0.45), 10);
  const pg = ease(f, at(scene, 5, 0.3), 12);
  return (
    <>
      <FStage>
        <Fig g={g} axes={1} legs={0}>
          {[Cc, A, B].map((q, i) => (
            <Seg key={i} a={q} b={[q[0] + (Gp[0] - q[0]) * arr, q[1] + (Gp[1] - q[1]) * arr]} color={C.muted} w={5} o={0.55 * arr} dash="10 9" />
          ))}
          <Dot p={I} color={C.muted} r={7} o={gd} />
          <Seg a={P} b={Gp} color={C.ink} w={6} o={pg} dash="14 10" />
          <PSegs g={g} p={P} o={pg * 0.8} w={5} />
          <Dot p={Gp} color={C.ink} r={13} o={gd} />
          <circle cx={Gp[0]} cy={Gp[1]} r={26} fill="none" stroke={C.ink} strokeWidth={5} opacity={gd} />
          <Lbl p={[Gp[0] + 40, Gp[1] + 56]} text="G (8/3, 2)" size={40} o={gd} />
        </Fig>
      </FStage>
      <Tag x={PX} y={150} start={at(scene, 0, 0.35)} color={C.violet} size={42} out={at(scene, 1, 0.0)}>
        balance point
      </Tag>
      <Eq y={150} size={48} start={at(scene, 1, 0.25)} out={at(scene, 2, 0.0)} tex="G = \left(\dfrac{8+0+0}{3},\ \dfrac{0+6+0}{3}\right)" />
      <Eq y={275} size={48} start={at(scene, 1, 0.6)} out={at(scene, 2, 0.0)} tex="= \left(\dfrac{8}{3},\ 2\right)" />
      <Eq y={150} size={44} start={at(scene, 2, 0.4)} tex="x^2 + (x-8)^2 + x^2 = 3x^2 - 16x + 64" />
      <Eq y={240} size={48} start={at(scene, 3, 0.4)} tex="= 3\left(x - \dfrac{8}{3}\right)^2 + \dfrac{128}{3}" />
      <Eq y={390} size={48} start={at(scene, 4, 0.3)} tex="y^2 + y^2 + (y-6)^2 = 3(y-2)^2 + 24" />
      <Eq y={510} size={58} start={at(scene, 5, 0.45)} tex="\text{Sum} = 3\cdot PG^2 + \dfrac{200}{3}" />
      <Boxed x={PX - 24} y={484} w={700} h={205} start={at(scene, 5, 0.6)} />
      <Eq y={715} size={46} color={C.muted} start={at(scene, 5, 0.7)} tex="\dfrac{128}{3} + 24 = \dfrac{200}{3}" x={PX} />
    </>
  );
};

const SolFar: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const Gp = mp(g, 8 / 3, 2);
  const I = mp(g, 2, 2);
  const far = mp(g, 0, 2);
  const rings = ease(f, at(scene, 0, 0.2), 14);
  const ray = ease(f, at(scene, 1, 0.1), Math.max(16, scene.lines[1].frames - 20));
  const end: Pt = [Gp[0] + (far[0] - Gp[0]) * ray, Gp[1]];
  const star = ease(f, at(scene, 2, 0.5), 10);
  const lab = ease(f, at(scene, 2, 0.2), 10);
  return (
    <>
      <FStage>
        <Fig g={g} axes={1} legs={0}>
          <circle cx={Gp[0]} cy={Gp[1]} r={80} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray="10 10" opacity={rings * 0.8} />
          <circle cx={Gp[0]} cy={Gp[1]} r={160} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray="10 10" opacity={rings * 0.8} />
          <Lbl p={[Gp[0] + 175, Gp[1] - 110]} text="bigger →" size={36} color={C.muted} o={rings} />
          <Seg a={Gp} b={end} color={C.red} w={9} o={ray} />
          <Dot p={Gp} color={C.ink} r={12} />
          <Dot p={I} color={C.ink} r={8} />
          <Lbl p={[Gp[0] + 46, Gp[1] + 44]} text="G" size={44} o={1} />
          <Star p={far} o={star} />
          <Lbl p={[Gp[0] + 6, Gp[1] + 100]} text="2/3" size={48} color={C.ink} o={lab} />
          <Lbl p={[340, 595]} text="r = 2" size={40} color={C.ink} o={lab} />
        </Fig>
      </FStage>
      <Eq y={150} size={52} start={at(scene, 3, 0.35)} tex="PG = 2 + \dfrac{2}{3} = \dfrac{8}{3}" />
      <Eq y={300} size={52} start={at(scene, 4, 0.35)} tex="3 \cdot \left(\dfrac{8}{3}\right)^2 = \dfrac{64}{3}" />
      <Eq y={480} size={52} start={at(scene, 5, 0.25)} tex="\dfrac{64}{3} + \dfrac{200}{3} = \dfrac{264}{3} = 88" />
      <Answer x={1740} y={720} value="88" start={at(scene, 5, 0.9)} chime={CHIME} />
      <div style={{ position: 'absolute', left: PX, top: 640, width: 620, background: C.card, borderRadius: 26, padding: '22px 34px', fontSize: 40, fontWeight: 800, border: `5px solid ${C.violet}`, boxShadow: '0 6px 22px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 6, 0.3)) }}>
        squared distances + circle → aim away from G
      </div>
    </>
  );
};

type TrapLine = { tex?: string; text?: string; start: [number, number]; size?: number; top: number };
type TrapCard = { y: number; h: number; letter: string; value: string; line: number; pill?: string; lines: TrapLine[] };
const TRAPS: TrapCard[] = [
  { y: 140, h: 120, letter: 'A', value: '72', line: 0, pill: 'the SMALLEST', lines: [{ tex: '88 - 4\\cdot 4 = 72', start: [0, 0.5], top: 34 }] },
  { y: 280, h: 120, letter: 'B', value: '80', line: 1, lines: [{ tex: 'x = 2:\\ 88 - 8 = 80', start: [1, 0.55], top: 34 }] },
  { y: 420, h: 120, letter: 'C', value: '84', line: 2, lines: [{ tex: '68 + 16 = 84\\ (\\text{no } PC^2 = 4)', start: [2, 0.55], top: 34, size: 42 }] },
  {
    y: 560,
    h: 250,
    letter: 'E',
    value: '100',
    line: 3,
    lines: [
      { tex: '64 + 36 + 0 = 100', start: [3, 0.45], top: 34 },
      { text: 'C is not on the circle', start: [3, 0.7], top: 112 },
      { tex: '\\text{no } -4:\\ 100 - 4x \\to 100', start: [4, 0.35], top: 175 },
    ],
  },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const pA = mp(g, 4, 2);
  const pB1 = mp(g, 2, 4);
  const pB2 = mp(g, 2, 0);
  const pC = mp(g, 0, 2);
  const Cc = mp(g, 0, 0);
  const win = (i: number, extend = false) => {
    const s = at(scene, i, 0);
    const e = extend ? at(scene, i + 2, 0) : at(scene, i + 1, 0);
    return ease(f, s, 8) * (1 - ease(f, e, 8));
  };
  const o0 = win(0);
  const o1 = win(1);
  const o2 = win(2);
  const o3 = ease(f, at(scene, 3, 0), 8);
  return (
    <>
      <FStage>
        <Fig g={g} axes={1} legs={0}>
          <Dot p={pA} color={C.red} r={16} o={o0} />
          <Lbl p={[pA[0] + 70, pA[1] - 40]} text="x = 4" size={40} color={C.red} o={o0} />
          <Dot p={pB1} color={C.red} r={16} o={o1} />
          <Dot p={pB2} color={C.red} r={16} o={o1} />
          <Lbl p={[pB1[0] + 80, pB1[1] - 8]} text="x = 2" size={40} color={C.red} o={o1} />
          <g opacity={o2}>
            <Seg a={pC} b={mp(g, 8, 0)} color={PU} w={7} />
            <Seg a={pC} b={mp(g, 0, 6)} color={AM} w={7} />
            <Seg a={pC} b={Cc} color={C.red} w={7} dash="14 12" />
            <Dot p={pC} color={C.red} r={16} />
            <Lbl p={[130, 725]} text="forgot!" size={40} color={C.red} />
          </g>
          <Dot p={Cc} color={C.red} r={18} o={o3} />
          <circle cx={Cc[0]} cy={Cc[1]} r={36} fill="none" stroke={C.red} strokeWidth={6} opacity={o3} />
          <Lbl p={[Cc[0] + 28, Cc[1] - 58]} text="PC = 0" size={40} color={C.red} o={o3} />
        </Fig>
      </FStage>
      {TRAPS.map((t) => {
        const s = at(scene, t.line, 0);
        const st = fadeUp(f, s, 12);
        return (
          <div key={t.letter} style={{ position: 'absolute', left: PX, top: t.y, width: 880, height: t.h, background: C.card, borderRadius: 28, border: `5px solid ${C.red}`, boxShadow: '0 6px 22px rgba(239,67,67,0.12)', ...st }}>
            <div style={{ position: 'absolute', left: 26, top: 24, display: 'flex', alignItems: 'baseline', gap: 16 }}>
              <span style={{ fontSize: 40, fontWeight: 900, color: '#fff', background: C.red, borderRadius: 14, padding: '2px 16px' }}>{t.letter}</span>
              <span style={{ fontSize: 64, fontWeight: 900, color: C.red }}>{t.value}</span>
            </div>
            {t.pill && (
              <div style={{ position: 'absolute', right: 26, top: -26, background: C.violet, color: '#fff', borderRadius: 999, padding: '4px 20px', fontSize: 30, fontWeight: 900, ...fadeUp(f, at(scene, 0, 0.3), 10) }}>{t.pill}</div>
            )}
            {t.lines.map((l, j) => {
              const ls = fadeUp(f, at(scene, l.start[0], l.start[1]), 10);
              return (
                <div key={j} style={{ position: 'absolute', left: l.tex && l.top < 100 ? 250 : 30, top: l.top, whiteSpace: 'nowrap', ...ls }}>
                  {l.tex ? <Tex tex={l.tex} size={l.size ?? 44} /> : <span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>{l.text}</span>}
                </div>
              );
            })}
          </div>
        );
      })}
    </>
  );
};

const VFig: React.FC<{ extra?: React.ReactNode; legs?: number; tri?: number; circ?: number }> = ({ extra, legs = 1, tri = 1, circ = 1 }) => (
  <FStage>
    <Fig g={G2} legs={legs} tri={tri} circ={circ}>
      {extra}
    </Fig>
  </FStage>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VFig tri={ease(f, 0, 22)} circ={ease(f, 8, 22)} />
      <div style={{ position: 'absolute', left: PX, top: 200, width: 880, background: C.card, borderRadius: 32, padding: '34px 44px', fontSize: 48, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        <div style={{ whiteSpace: 'nowrap' }}>
          Now <Mark on={at(scene, 0, 0.4)}>CA = 12</Mark> and <Mark on={at(scene, 0, 0.7)}>CB = 9</Mark>.
        </div>
        <div style={{ marginTop: 14, ...fadeUp(f, at(scene, 1, 0.0)) }}>
          Find the <Mark on={at(scene, 1, 0.3)}>SMALLEST</Mark> value of <Tex tex={`${tPA}+${tPB}+${tPC}`} size={50} />.
        </div>
      </div>
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G2;
  const I = mp(g, 3, 3);
  const mv = ease(f, at(scene, 3, 0.05), 40);
  const th = 60 * (1 - mv); // glide from 60 degrees round to 0 degrees (right edge)
  const P = pt(g, onC(g, mv > 0 ? th : 60));
  const showP = ease(f, at(scene, 3, 0), 8);
  const star = ease(f, at(scene, 3, 0.35), 10);
  const cen = ease(f, at(scene, 1, 0.1), 10);
  const cancelled = f >= at(scene, 2, 0.5);
  const right = mp(g, 6, 3);
  return (
    <>
      <FStage>
        <Fig g={g} center={cen} legs={1} ten={0}>
          <PSegs g={g} p={P} o={showP} w={6} />
          <Star p={right} o={star} s={26} />
          {cen > 0 && <Lbl p={[I[0] - 8, I[1] + 54]} text="(3, 3)" size={42} o={cen} />}
        </Fig>
      </FStage>
      <Eq y={150} size={50} start={at(scene, 0, 0.2)} tex="AB = 15" />
      <Eq y={235} size={50} start={at(scene, 0, 0.55)} tex="r = \dfrac{12 + 9 - 15}{2} = 3" />
      <Eq y={370} size={50} start={at(scene, 1, 0.5)} tex="x^2 + y^2 = 6x + 6y - 9" />
      <Eq y={455} size={42} color={C.muted} start={at(scene, 1, 0.9)} tex="\text{Sum} = 3x^2 + 3y^2 - 24x - 18y + 225" />
      {!cancelled ? (
        <Eq y={540} size={46} start={at(scene, 2, 0.25)} tex="3(6x + 6y - 9) - 24x - 18y + 225" />
      ) : (
        <Eq y={540} size={46} start={0} tex={`18x + ${tc(C.red, '\\cancel{18y}')} - 27 - 24x ${tc(C.red, '\\cancel{- 18y}')} + 225`} />
      )}
      <Eq y={630} size={58} start={at(scene, 2, 0.7)} tex="\text{Sum} = 198 - 6x" color={C.green} />
      <Eq y={740} size={46} start={at(scene, 3, 0.4)} tex="x = 6:\ 198 - 6\cdot 6 = 162" />
      <Answer x={1810} y={745} value="162" start={at(scene, 3, 0.9)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const far = mp(g, 0, 2);
  const star = ease(f, at(scene, 1, 0.3), 10);
  return (
    <>
      <FStage>
        <Fig g={g} legs={0}>
          <Star p={far} o={star} />
        </Fig>
      </FStage>
      <div style={{ position: 'absolute', left: PX, top: 170, width: 880, background: C.card, borderRadius: 28, padding: '28px 40px', boxShadow: '0 6px 22px rgba(30,40,80,0.07)', border: `5px solid ${C.violet}`, ...fadeUp(f, at(scene, 0, 0.1)) }}>
        <div style={{ fontSize: 46, fontWeight: 900, color: C.violet }}>On a circle: swap <Tex tex="x^2 + y^2" size={50} /> with the circle&apos;s equation</div>
        <div style={{ marginTop: 14 }}>
          <Tex tex="x^2 + y^2 = 4x + 4y - 4" size={48} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: PX, top: 470, width: 880, fontSize: 52, fontWeight: 900, ...fadeUp(f, at(scene, 1, 0.1)) }}>
        squares vanish → check the edge
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const G1_ = G1;
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, G1_, <>Biggest total on the incircle?</>, <span style={{ color: C.muted, fontSize: 36 }}>Comment your answer!</span>, true),
  'sol1-setup': Setup,
  'sol1-radius': Radius,
  'sol1-expand': Expand,
  'sol1-swap': Swap,
  'sol1-max': Max,
  'sol2-g': SolG,
  'sol2-far': SolFar,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, G2, <>CA = 12, CB = 9: smallest total?</>, <span style={{ color: C.muted, fontSize: 36 }}>Comment your answer!</span>, false),
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 6-8-10 triangle, its incircle, P and its three segments, a bold vertical arrow. No answer.
export const Thumb: React.FC = () => {
  const g: G = { a: 8, b: 6, r: 2, k: 70, ox: 60, oy: 560 };
  const P = mp(g, 1, 2 + SQ3);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Height', "Doesn't", <span style={{ color: C.red }}>Matter?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Fig g={g} legs={1}>
          <PSegs g={g} p={P} w={9} />
          <ArrowV x={P[0]} y1={P[1] - 84} y2={P[1] + 84} o={1} color={C.red} />
          <Lbl p={[P[0] + 52, P[1] - 84]} text="?" size={72} color={C.red} />
        </Fig>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
