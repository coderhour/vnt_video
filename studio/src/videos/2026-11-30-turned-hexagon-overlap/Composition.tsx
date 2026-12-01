import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-turned-hexagon-overlap';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- the maths (same numbers as verify.py), center at the origin, y up ----------
const S3 = Math.sqrt(3);
const H = 2 - S3; // tip height
const W = H * S3; // half base of a tip = 2*sqrt3 - 3
const VIO = C.violet;
const GREEN = C.primary;
const RED = C.red;
const BLUE = C.blue;
const INK = C.ink;
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

type Mapper = (x: number, y: number) => Pt;
const mk = (cx: number, cy: number, k: number): Mapper => (x, y) => [cx + x * k, cy - y * k];
const M0 = mk(540, 470, 175);
const rotP = (p: Pt, deg: number): Pt => {
  const a = (deg * Math.PI) / 180;
  return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
};
const HEX: Pt[] = [0, 60, 120, 180, 240, 300].map((a) => rotP([2, 0], a));
const hexAt = (deg: number): Pt[] => HEX.map((p) => rotP(p, deg));
const pts = (m: Mapper, ps: Pt[]) => ps.map(([x, y]) => m(x, y).join(',')).join(' ');
const TIPS: Pt[][] = [0, 1, 2, 3, 4, 5].map((i) => [[0, 2], [-W, S3], [W, S3]].map((p) => rotP(p as Pt, 60 * i)));
const DODEC: Pt[] = Array.from({ length: 12 }, (_, k) => {
  const a = ((15 + 30 * k) * Math.PI) / 180;
  const r = S3 / Math.cos(Math.PI / 12);
  return [r * Math.cos(a), r * Math.sin(a)] as Pt;
});

/** Sutherland-Hodgman clip of convex polygon `subj` by convex CCW polygon `clip`. */
const clipPoly = (subj: Pt[], clip: Pt[]): Pt[] => {
  let out = subj;
  for (let i = 0; i < clip.length; i++) {
    const a = clip[i], b = clip[(i + 1) % clip.length];
    const side = (p: Pt) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    const inp = out;
    out = [];
    for (let j = 0; j < inp.length; j++) {
      const p = inp[j], q = inp[(j + 1) % inp.length];
      const sp = side(p), sq = side(q);
      if (sp >= 0) out.push(p);
      if ((sp >= 0) !== (sq >= 0)) {
        const t = sp / (sp - sq);
        out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
      }
    }
    if (!out.length) break;
  }
  return out;
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = INK, size = 48, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color = INK, w = 6, o = 1, dash, p = 1 }) =>
  o <= 0 || p <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} opacity={o} strokeDasharray={dash} strokeLinecap="round" />
  );

/** Bracket from a to b with perpendicular end ticks. */
const Brk: React.FC<{ a: Pt; b: Pt; color?: string; o?: number; w?: number }> = ({ a, b, color = INK, o = 1, w = 6 }) => {
  if (o <= 0) return null;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const nx = (-dy / L) * 12, ny = (dx / L) * 12;
  return (
    <g stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <line x1={a[0] - nx} y1={a[1] - ny} x2={a[0] + nx} y2={a[1] + ny} />
      <line x1={b[0] - nx} y1={b[1] - ny} x2={b[0] + nx} y2={b[1] + ny} />
    </g>
  );
};

const RightAngle: React.FC<{ v: Pt; u1: Pt; u2: Pt; q?: number; o?: number }> = ({ v, u1, u2, q = 24, o = 1 }) =>
  o <= 0 ? null : (
    <path d={`M ${v[0] + u1[0] * q} ${v[1] + u1[1] * q} L ${v[0] + (u1[0] + u2[0]) * q} ${v[1] + (u1[1] + u2[1]) * q} L ${v[0] + u2[0] * q} ${v[1] + u2[1] * q}`} fill="none" stroke={INK} strokeWidth={5} opacity={o} />
  );

/** Arc centered at v of radius r from screen angle a0 to a1 (degrees, screen coords, y down). */
const Arc: React.FC<{ v: Pt; r: number; a0: number; a1: number; color?: string; o?: number; w?: number }> = ({ v, r, a0, a1, color = INK, o = 1, w = 5 }) => {
  if (o <= 0) return null;
  const p = (a: number) => [v[0] + r * Math.cos((a * Math.PI) / 180), v[1] + r * Math.sin((a * Math.PI) / 180)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return <path d={`M ${x0} ${y0} A ${r} ${r} 0 0 ${a1 > a0 ? 1 : 0} ${x1} ${y1}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

type FigProps = {
  deg?: number; p1?: number; p2?: number; o2?: number; ovO?: number; ovLine?: number; tipO?: number[]; m?: Mapper; children?: (m: Mapper) => React.ReactNode;
};
/** The two hexagons (flat one dark, turned one purple), their overlap shaded green, optional red tips. */
const Fig: React.FC<FigProps> = ({ deg = 30, p1 = 1, p2 = 1, o2 = 1, ovO = 0.25, ovLine = 0, tipO = [], m = M0, children }) => {
  const turned = hexAt(deg);
  const ov = clipPoly(turned, HEX);
  const draw = (p: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p });
  return (
    <>
      <polygon points={pts(m, HEX)} fill={INK} fillOpacity={0.05 * p1} />
      <polygon points={pts(m, turned)} fill={VIO} fillOpacity={0.07 * p2 * o2} />
      {ovO > 0 && <polygon points={pts(m, ov)} fill={GREEN} fillOpacity={ovO} />}
      {tipO.map((o, i) => o > 0 && <polygon key={i} points={pts(m, TIPS[i])} fill={RED} fillOpacity={o} />)}
      {p1 > 0 && <polygon points={pts(m, HEX)} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" {...draw(p1)} />}
      {p2 > 0 && o2 > 0 && <polygon points={pts(m, turned)} fill="none" stroke={VIO} strokeWidth={7} strokeLinejoin="round" opacity={o2} {...draw(p2)} />}
      {ovLine > 0 && <polygon points={pts(m, ov)} fill="none" stroke={GREEN} strokeWidth={8} strokeLinejoin="round" opacity={ovLine} />}
      {children?.(m)}
    </>
  );
};

// ---------- text pieces on the right ----------
const TexRow: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number }> = ({ x = 1000, y, tex, start, size = 56, color, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 14) * (end ? fadeTo(f, end, 0, 10) : 1) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const TextRow: React.FC<{ x?: number; y: number; start: number; size?: number; color?: string; children: React.ReactNode; end?: number }> = ({ x = 1000, y, start, size = 46, color = INK, children, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color, ...fadeUp(f, start), opacity: ease(f, start, 14) * (end ? fadeTo(f, end, 0, 10) : 1) }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; size?: number; children: React.ReactNode }> = ({ x, y, w, start, size = 44, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '24px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const PROMPT = 'A regular hexagon with side length 2 is turned 30° about its center. What is the area of the region covered by both the original hexagon and the turned hexagon?';
const CHOICES = ['36 - 18\\sqrt{3}', '48 - 24\\sqrt{3}', '72 - 36\\sqrt{3}', '84 - 42\\sqrt{3}', '96 - 48\\sqrt{3}'];

const ChoiceList: React.FC<{ x: number; y: number; start: (i: number) => number; hot?: number[]; size?: number }> = ({ x, y, start, hot = [], size = 54 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), width: 430, boxSizing: 'border-box', background: C.card, borderRadius: 18, padding: '2px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${hot.includes(i) ? VIO : 'transparent'}`, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
          <span style={{ color: C.muted, fontSize: 40, marginRight: 14, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={size} />
        </div>
      ))}
    </div>
  );
};

/** The side label "2" on the original hexagon's upper-right side (and the turned hexagon's matching side). */
const SideLabels: React.FC<{ m: Mapper; o: number }> = ({ m, o }) => (
  <>
    <Lbl p={m(1.95, 1.12)} text="2" color={INK} o={o} />
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x = ease(f, at(scene, 0, 0.75), 8);
  return (
    <>
      <Stage>
        <Fig p1={1} p2={1} ovO={0.25 + 0.0} ovLine={0}>{(m) => <SideLabels m={m} o={1} />}</Fig>
      </Stage>
      <div style={{ position: 'absolute', left: 1040, top: 300, display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'flex-start' }}>
        <div style={{ ...fadeUp(f, 6), opacity: ease(f, 6, 14), background: RED, color: '#fff', borderRadius: 28, padding: '12px 36px', fontSize: 70, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14 }}>
          <Tex tex={'36 - 18\\sqrt{3}\\,?'} size={70} color="#fff" />
        </div>
        <div style={{ position: 'absolute', left: 0, top: 130, opacity: x, color: RED, fontSize: 130, fontWeight: 900, lineHeight: 1, transform: `scale(${0.6 + 0.4 * x})` }}>✗</div>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 1, 0.5);
  const deg = 30 * ease(f, at(scene, 1, 0.45), 60);
  const hot = f >= at(scene, 5, 0) ? [4] : f >= at(scene, 4, 0) ? [2, 3] : f >= at(scene, 3, 0) ? [0, 1] : [];
  return (
    <>
      <Pill x={940} y={110} color={VIO} style={fadeUp(f, 0)}>AMC 10-style · Level 5</Pill>
      <Card x={940} y={180} w={940} start={4} size={36}>
        <span>A regular hexagon with side length 2 is turned 30° about its center.</span>
        <div style={{ marginTop: 6, fontWeight: 700 }}>
          What is the area of the region <Mark on={at(scene, 2, 0.5)}>covered by both</Mark> the original hexagon and the turned hexagon?
        </div>
      </Card>
      <ChoiceList x={940} y={480} start={(i) => at(scene, 1, 0.6) + i * 4} hot={hot} />
      <Stage>
        <Fig deg={deg} p1={1} p2={1} ovO={0.25}>{(m) => <SideLabels m={m} o={ease(f, t0, 10)} />}</Fig>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 0.25 + 0.17 * ease(f, at(scene, 1, 0.1), 10) * (0.6 + 0.4 * Math.sin((f - at(scene, 1, 0.1)) * 0.3));
  const both = ease(f, at(scene, 1, 0.3), 12);
  return (
    <>
      <Stage>
        <Fig ovO={f >= at(scene, 1, 0) ? pulse : 0.25} ovLine={ease(f, at(scene, 1, 0.1), 10)}>
          {(m) => {
            const o = ease(f, at(scene, 0, 0.1), 10);
            const [ox, oy] = m(0, 0);
            return (
              <>
                <circle cx={ox} cy={oy} r={14 * o} fill={INK} />
                <Lbl p={[ox - 40, oy + 40]} text="O" o={o} />
                <Lbl p={m(1.95, 1.12)} text="2" color={INK} o={ease(f, at(scene, 0, 0.3), 10)} />
                <Lbl p={m(-1.0, 1.9)} text="2" color={VIO} o={ease(f, at(scene, 0, 0.5), 10)} />
              </>
            );
          }}
        </Fig>
      </Stage>
      <TextRow x={1000} y={170} start={at(scene, 0, 0.2)} color={INK}>
        <span style={{ color: INK }}>■</span> original hexagon
      </TextRow>
      <TextRow x={1000} y={250} start={at(scene, 0, 0.5)} color={VIO}>
        <span>■</span> turned hexagon
      </TextRow>
      <Card x={1000} y={400} w={860} start={at(scene, 1, 0.1)} size={48}>
        <span style={{ color: '#0a9a67', fontWeight: 900, fontSize: 60, opacity: both }}>BOTH</span>
        <div style={{ fontWeight: 700 }}>area inside <Mark on={at(scene, 1, 0.4)}>both hexagons</Mark> = ?</div>
      </Card>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig>{(m) => <SideLabels m={m} o={1} />}</Fig>
      </Stage>
      <Card x={940} y={100} w={940} start={4} size={34}>
        <span>{PROMPT}</span>
      </Card>
      <Countdown scene={scene} seconds={5} x={1410} y={610} tick={TICK} />
    </>
  );
};

const Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 0, 0.45);
  const lift = ease(f, at(scene, 1, 0.1), 20);
  const tipO = TIPS.map((_, i) => 0.5 * ease(f, t1 + i * 5, 6) * (1 - lift));
  const back = TIPS.map((_, i) => 0.14 * ease(f, t1 + i * 5, 6) * (1 - lift));
  void back;
  return (
    <>
      <Stage>
        <Fig ovO={0.25} tipO={tipO} ovLine={lift}>
          {(m) => (
            <>
              {TIPS.map((t, i) => {
                const o = ease(f, t1 + i * 5, 6) * (1 - lift);
                return o > 0 ? <polygon key={i} points={pts(m, t)} fill="none" stroke={RED} strokeWidth={6} opacity={o} /> : null;
              })}
            </>
          )}
        </Fig>
      </Stage>
      <TextRow x={1000} y={220} start={at(scene, 0, 0.5)} color={RED}>6 red tips stick out</TextRow>
      <TexRow x={1000} y={380} start={at(scene, 1, 0.5)} tex={`${cl(GREEN, '\\text{overlap}')} = \\text{hexagon} - ${cl(RED, '6\\text{ tips}')}`} size={56} />
    </>
  );
};

const SPOKES = HEX;
const Hex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sp = (i: number) => ease(f, at(scene, 0, 0.1) + i * 4, 10);
  const cut = ease(f, at(scene, 1, 0.1), 16);
  const hl = ease(f, at(scene, 1, 0.0), 10);
  const fillAll = ease(f, at(scene, 4, 0.0), 20);
  const e3 = ease(f, at(scene, 2, 0.2), 12);
  return (
    <>
      <Stage>
        <Fig o2={0.2} ovO={0} p2={1}>
          {(m) => {
            const O = m(0, 0), F = m(0, S3), A = m(1, S3), B = m(-1, S3);
            return (
              <>
                {SPOKES.map((p, i) => <Seg key={i} a={O} b={m(p[0], p[1])} color={INK} w={5} p={sp(i)} />)}
                {[0, 1, 2, 3, 4, 5].map((i) => {
                  const a = SPOKES[i], b = SPOKES[(i + 1) % 6];
                  return <polygon key={i} points={pts(m, [[0, 0], a, b])} fill={i === 1 ? GREEN : INK} fillOpacity={i === 1 ? 0.22 * hl + 0.18 * fillAll : 0.1 * fillAll} />;
                })}
                <Seg a={F} b={O} color={GREEN} w={9} p={e3} o={1} />
                <Seg a={O} b={F} color={INK} w={5} dash="10 8" p={cut} />
                <RightAngle v={F} u1={[0, 1]} u2={[1, 0]} q={26} o={cut} />
                <Lbl p={[O[0] + 70, O[1] - 150]} text="2" color={INK} o={ease(f, at(scene, 0, 0.8), 10) * (1 - cut)} />
                <Lbl p={[(O[0] + A[0]) / 2 + 40, (O[1] + A[1]) / 2 + 22]} text="2" o={cut} />
                <Lbl p={[(F[0] + A[0]) / 2, F[1] + 38]} text="1" color={INK} o={cut} />
                <Lbl p={[F[0] - 75, F[1] + 75]} text="√3" color={GREEN} o={e3} />
                <circle cx={F[0]} cy={F[1]} r={8} fill={INK} opacity={cut} />
                <Lbl p={[F[0] - 32, F[1] - 34]} text="F" o={cut} size={44} />
                <Lbl p={[O[0] + 30, O[1] + 36]} text="O" o={1} size={44} />
                {void B}
              </>
            );
          }}
        </Fig>
      </Stage>
      <TexRow y={170} start={at(scene, 2, 0.45)} tex={`\\sqrt{4 - 1} = ${cl(GREEN, '\\sqrt{3}')}`} />
      <TexRow y={290} start={at(scene, 3, 0.4)} tex={`\\dfrac{1}{2} \\times 2 \\times \\sqrt{3} = \\sqrt{3}`} />
      <TexRow y={470} start={at(scene, 4, 0.4)} tex={'\\text{hexagon} = 6\\sqrt{3}'} size={62} color={GREEN} />
    </>
  );
};

/** The zoomed tip (x4-ish): maps (x, y) near the top corner T = (0, 2) into the inset box. */
const INX = 1560, INY = 385, INK_ = 480;
const mi: Mapper = (x, y) => [INX + x * INK_, INY - (y - S3) * INK_];
const BOX = { x: 1280, y: 130, w: 560, h: 340 };

const Tip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const opn = ease(f, L(3, 0.5), 14);
  const T0 = M0(0, 2), F0 = M0(0, S3), O0 = M0(0, 0);
  const e1 = ease(f, L(0, 0.15), 16), e2 = ease(f, L(1, 0.15), 14), e3 = ease(f, L(2, 0.15), 14), e4 = ease(f, L(3, 0.15), 12);
  const e5 = ease(f, L(4, 0.25), 12), e6 = ease(f, L(5, 0.25), 12), e7 = ease(f, L(6, 0.4), 12);
  const lastPulse = f >= L(9, 0.4) ? 0.4 + 0.25 * Math.sin((f - L(9, 0.4)) * 0.3) : 0.45;
  const Ti = mi(0, 2), Fi = mi(0, S3), B1i = mi(-W, S3), B2i = mi(W, S3);
  return (
    <>
      <Stage>
        <Fig ovO={0.2} tipO={[0.18 * e4 + (f >= L(9, 0.4) ? lastPulse - 0.18 : 0), 0, 0, 0, 0, 0]}>
          {(m) => (
            <>
              <Seg a={O0} b={T0} color={VIO} w={7} p={e1} />
              <Seg a={O0} b={F0} color={GREEN} w={10} p={e2} />
              <Seg a={F0} b={T0} color={RED} w={10} p={e4} />
              <Seg a={m(0, -2.1)} b={m(0, 2.25)} color={INK} w={4} dash="9 9" o={e3 * 0.8} />
              <Brk a={[O0[0] - 34, O0[1]]} b={[T0[0] - 34, T0[1]]} color={VIO} o={e1} />
              <Lbl p={[O0[0] - 60, (O0[1] + T0[1]) / 2 + 60]} text="2" color={VIO} o={e1} anchor="end" />
              <Brk a={[O0[0] + 30, O0[1]]} b={[F0[0] + 30, F0[1]]} color={GREEN} o={e2} />
              <Lbl p={[O0[0] + 56, (O0[1] + F0[1]) / 2 + 40]} text="√3" color={GREEN} o={e2} anchor="start" />
              <circle cx={O0[0]} cy={O0[1]} r={10} fill={INK} opacity={e1} />
              <Lbl p={[O0[0] - 26, O0[1] + 34]} text="O" size={44} o={e1} />
              <circle cx={F0[0]} cy={F0[1]} r={9} fill={INK} opacity={e3} />
              <Lbl p={[F0[0] + 36, F0[1] + 26]} text="F" size={44} o={e3} />
              <circle cx={T0[0]} cy={T0[1]} r={10} fill={VIO} opacity={e3} />
              <Lbl p={[T0[0] + 38, T0[1] - 18]} text="T" size={44} color={VIO} o={e3} />
              {opn > 0 && <line x1={T0[0] + 14} y1={T0[1] - 4} x2={BOX.x} y2={BOX.y + BOX.h / 2} stroke={C.muted} strokeWidth={3} opacity={opn * 0.8} />}
            </>
          )}
        </Fig>
        {/* the zoom inset */}
        <g opacity={opn}>
          <clipPath id="tipbox">
            <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} rx={26} />
          </clipPath>
          <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} rx={26} fill={C.card} stroke={C.line} strokeWidth={4} />
          <g clipPath="url(#tipbox)">
            <line x1={BOX.x} y1={Fi[1]} x2={BOX.x + BOX.w} y2={Fi[1]} stroke={INK} strokeWidth={6} />
            <polygon points={`${Ti} ${B1i} ${B2i}`} fill={RED} fillOpacity={0.2} />
            <path d={`M ${mi(-0.6, 2 - 0.6 / S3)} L ${Ti} L ${mi(0.6, 2 - 0.6 / S3)}`} fill="none" stroke={VIO} strokeWidth={7} strokeLinejoin="round" />
            <Seg a={Ti} b={Fi} color={RED} w={8} dash={e6 > 0.5 ? '14 9' : undefined} />
            <Seg a={Fi} b={B2i} color={BLUE} w={8} o={e7} />
            <RightAngle v={Fi} u1={[1, 0]} u2={[0, -1]} q={26} o={e6} />
            <g opacity={e5 * (1 - e6)}>
              <Arc v={Ti} r={78} a0={30} a1={150} color={INK} />
              <Lbl p={[Ti[0], Ti[1] - 44]} text="120°" size={48} />
            </g>
            <g opacity={e6}>
              <Lbl p={[Ti[0] + 16, Ti[1] + 66]} text="60°" size={48} anchor="start" />
              <Lbl p={[Fi[0] - 6, Fi[1] + 46]} text="90°" size={48} anchor="end" />
              <Lbl p={[B2i[0] + 2, B2i[1] + 46]} text="30°" size={48} anchor="end" />
              <Lbl p={[B1i[0] - 2, B1i[1] + 46]} text="30°" size={48} anchor="start" />
            </g>
            <Lbl p={[Ti[0] - 22, (Ti[1] + Fi[1]) / 2]} text="h" color={RED} size={52} anchor="end" o={e4} />
            <Lbl p={[(Fi[0] + B2i[0]) / 2 - 10, Fi[1] - 20]} text="h√3" color={BLUE} size={48} o={e7} />
            <circle cx={Ti[0]} cy={Ti[1]} r={8} fill={VIO} />
            <circle cx={Fi[0]} cy={Fi[1]} r={7} fill={INK} />
          </g>
        </g>
      </Stage>
      <TexRow x={980} y={480} start={L(3, 0.5)} tex={`${cl(RED, 'h')} = 2 - \\sqrt{3}`} size={50} />
      <TexRow x={980} y={550} start={L(6, 0.6)} tex={`\\text{half base} = ${cl(BLUE, 'h\\sqrt{3}')}`} size={48} />
      <TexRow x={980} y={620} start={L(7, 0.4)} tex={'\\text{tip} = h \\times h\\sqrt{3} = \\sqrt{3}\\,h^2'} size={48} />
      <TexRow x={980} y={690} start={L(8, 0.4)} tex={'h^2 = 4 - 4\\sqrt{3} + 3 = 7 - 4\\sqrt{3}'} size={48} />
      <TexRow x={980} y={760} start={L(9, 0.3)} tex={`\\text{tip} = \\sqrt{3}(7 - 4\\sqrt{3}) = ${cl(RED, '7\\sqrt{3} - 12')}`} size={48} />
      <TextRow x={1660} y={470} start={L(9, 0.7)} color={RED} size={52}>tiny!</TextRow>
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fl = (f - at(scene, 0, 0.1)) % 24;
  const flash = f >= at(scene, 0, 0.1) && f < at(scene, 1, 0) ? 0.25 + 0.3 * (fl < 12 ? fl / 12 : (24 - fl) / 12) : 0;
  const fillT = at(scene, 2, 0.1);
  return (
    <>
      <Stage>
        <Fig ovO={0.2} tipO={TIPS.map(() => flash)} />
      </Stage>
      <TexRow y={150} start={at(scene, 0, 0.5)} tex={`6\\text{ tips} = ${cl(RED, '42\\sqrt{3} - 72')}`} />
      <TexRow y={280} start={at(scene, 1, 0.15)} tex={'6\\sqrt{3} - (42\\sqrt{3} - 72)'} size={54} />
      <TexRow y={370} start={at(scene, 1, 0.6)} tex={'6\\sqrt{3} - 42\\sqrt{3} + 72 ='} size={54} />
      <div style={{ position: 'absolute', left: 1000, top: 470, width: 560, height: 96, borderRadius: 20, border: `5px dashed ${C.muted}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, at(scene, 1, 0.7), 12) }}>
        <div style={{ opacity: ease(f, fillT, 10), whiteSpace: 'nowrap' }}>
          <Tex tex={'72 - 36\\sqrt{3}'} size={62} color={C.green} />
        </div>
      </div>
      <Answer x={1700} y={600} value="C" start={at(scene, 2, 0.88)} chime={CHIME} />
    </>
  );
};

const Fan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const corner = (k: number) => ease(f, L(0, 0.1) + k * 5, 8);
  const count = Math.min(12, Math.floor(Math.max(0, (f - L(0, 0.1)) / 5) + 1));
  const cnt = f < L(0, 0.1) ? 0 : count;
  const spoke = (k: number) => ease(f, L(2, 0.05) + k * 5, 8);
  const hlT = ease(f, L(2, 0.7), 10);
  const edgeA = ease(f, L(1, 0.15), 10);
  const edgeB = ease(f, L(1, 0.55), 10) * (1 - ease(f, L(2, 0), 8));
  const edgeBoth = f >= L(1, 0.55);
  const ends = (k: number): [Pt, Pt] => [DODEC[k], DODEC[(k + 1) % 12]];
  // edge k=5 (between corner angles 165 and 195) sits on x = -sqrt3? Use the edge on the turned side x = sqrt3: corners at -15 and 15 (k=11,0)
  return (
    <>
      <Stage>
        <Fig ovO={0.15} ovLine={0.9} o2={0.5}>
          {(m) => {
            const O = m(0, 0);
            const topA = m(DODEC[2][0], DODEC[2][1]), topB = m(DODEC[3][0], DODEC[3][1]); // 75 and 105 deg: the top edge
            const [e0, e1] = ends(11);
            return (
              <>
                {DODEC.map((p, k) => {
                  const q = m(p[0], p[1]);
                  const a = (15 + 30 * k) * Math.PI / 180;
                  const lp: Pt = [q[0] + 36 * Math.cos(a), q[1] - 36 * Math.sin(a)];
                  return (
                    <g key={k}>
                      <Seg a={O} b={q} color={VIO} w={4} p={spoke(k)} o={0.7} />
                      <circle cx={q[0]} cy={q[1]} r={9 * corner(k)} fill={RED} />
                      <Lbl p={lp} text={String(k + 1)} size={46} color={INK} o={corner(k) * (1 - spoke(0) * 0)} />
                    </g>
                  );
                })}
                <polygon points={pts(m, [[0, 0], DODEC[2], DODEC[3]])} fill={GREEN} fillOpacity={0.35 * hlT} />
                <Seg a={topA} b={topB} color={INK} w={12} o={edgeA} />
                <Seg a={m(0, 0)} b={m(0, S3)} color={GREEN} w={9} p={edgeA} />
                <Lbl p={[O[0] - 60, O[1] - 110]} text="√3" color={GREEN} o={Math.max(edgeA * (1 - hlT * 0), 0)} anchor="end" />
                <Seg a={m(e0[0], e0[1])} b={m(e1[0], e1[1])} color={VIO} w={13} o={edgeB} />
                <Seg a={m(0, 0)} b={m(S3, 0)} color={GREEN} w={7} dash="10 8" o={edgeB} />
                {void edgeBoth}
              </>
            );
          }}
        </Fig>
      </Stage>
      <Pill x={1000} y={130} color={RED} style={{ ...fadeUp(f, L(0, 0.1)), minWidth: 340 }}>
        <span style={{ display: 'inline-block', minWidth: 60, textAlign: 'right' }}>{cnt}</span> corners
      </Pill>
      <TexRow y={250} start={L(1, 0.4)} tex={`\\text{center} \\to \\text{edge} = ${cl(GREEN, '\\sqrt{3}')}`} size={50} end={L(2, 0.0)} />
      <TexRow y={250} start={L(3, 0.4)} tex={`\\text{edge} = 2 \\times h\\sqrt{3} = 4\\sqrt{3} - 6`} size={50} />
      <TexRow y={340} start={L(4, 0.4)} tex={`\\dfrac{1}{2} \\times (4\\sqrt{3} - 6) \\times \\sqrt{3}`} size={50} />
      <TexRow y={475} start={L(5, 0.4)} tex={`\\dfrac{1}{2}(12 - 6\\sqrt{3}) = 6 - 3\\sqrt{3}`} size={50} />
      <TexRow y={610} start={L(6, 0.35)} tex={`12 \\times (6 - 3\\sqrt{3}) = ${cl(C.green, '72 - 36\\sqrt{3}')}`} size={50} />
      <div style={{ position: 'absolute', left: 1790, top: 600, ...fadeUp(f, L(6, 0.8)) }}>
        <svg width={70} height={70} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <Pill x={1000} y={750} color={VIO} style={{ ...fadeUp(f, L(7, 0.3)), fontSize: 38 }}>same distance → a fan</Pill>
    </>
  );
};

const NumLine: React.FC<{ start: number; end: number; xmark: number }> = ({ start, end, xmark }) => {
  const f = useCurrentFrame();
  const X0 = 1000, K = 60, Y = 540;
  const px = (v: number) => X0 + v * K;
  const o = ease(f, start, 14);
  const hexO = ease(f, start + 20, 12), dO = ease(f, start + 8, 10), eO = ease(f, start + 14, 10), br = ease(f, end, 12);
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <g opacity={o}>
        <line x1={px(0)} y1={Y} x2={px(14)} y2={Y} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        {[0, 2, 4, 6, 8, 10, 12, 14].map((v) => (
          <g key={v}>
            <line x1={px(v)} y1={Y - 12} x2={px(v)} y2={Y + 12} stroke={INK} strokeWidth={5} />
            <text x={px(v)} y={Y + 46} fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.muted} textAnchor="middle">{v}</text>
          </g>
        ))}
      </g>
      <g opacity={hexO}>
        <circle cx={px(10.392)} cy={Y} r={14} fill={GREEN} />
        <Lbl p={[px(10.39) - 70, Y - 120]} text="one hexagon" size={40} color="#0a9a67" anchor="end" />
        <Lbl p={[px(10.39) - 70, Y - 76]} text="6√3 ≈ 10.39" size={46} color="#0a9a67" anchor="end" />
      </g>
      <g opacity={dO}>
        <circle cx={px(11.25)} cy={Y} r={14} fill={RED} />
        <Lbl p={[px(11.25), Y + 150]} text="D: about 11" size={48} color={RED} />
      </g>
      <g opacity={eO}>
        <circle cx={px(12.86)} cy={Y} r={14} fill={RED} />
        <Lbl p={[px(12.86) + 70, Y - 76]} text="E: about 13" size={48} color={RED} anchor="end" />
      </g>
      <g opacity={br}>
        <Brk a={[px(0), Y + 96]} b={[px(10.5), Y + 96]} color={INK} />
        <Lbl p={[px(5.25), Y + 150]} text="under 10½" size={44} />
      </g>
      <XMark at={[px(11.25), Y + 215]} o={xmark} />
      <XMark at={[px(12.86), Y - 130]} o={xmark} />
    </svg>
  );
};
const XMark: React.FC<{ at: Pt; o: number }> = ({ at: a, o }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={RED} strokeWidth={12} strokeLinecap="round">
      <line x1={a[0] - 22} y1={a[1] - 22} x2={a[0] + 22} y2={a[1] + 22} />
      <line x1={a[0] + 22} y1={a[1] - 22} x2={a[0] - 22} y2={a[1] + 22} />
    </g>
  );

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const inA = fadeTo(f, L(2, 0), 0, 10);
  const inB = ease(f, L(2, 0), 10) * fadeTo(f, L(4, 0), 0, 10);
  const nl = ease(f, L(4, 0), 10);
  const alt = ease(f, L(0, 0.6), 14);
  // two squares turned 45 degrees (icon): octagon overlap
  const sq: Pt[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const ico = (cx: number, cy: number, k: number, d: number) => sq.map((p) => { const r = rotP(p, d); return [cx + r[0] * k, cy - r[1] * k].join(','); }).join(' ');
  const oct: Pt[] = Array.from({ length: 8 }, (_, i) => { const a = ((22.5 + 45 * i) * Math.PI) / 180; const r = 1 / Math.cos(Math.PI / 8); return [1330 + 70 * r * Math.cos(a), 600 - 70 * r * Math.sin(a)] as Pt; });
  const showIcon = ease(f, L(3, 0.05), 12);
  const our = ease(f, L(3, 0.65), 12);
  return (
    <>
      <Stage>
        <g opacity={fadeTo(f, L(4, 0.0), 0.35, 12)}>
          <Fig ovO={0.15} ovLine={0.8} o2={0.5}>
            {() => (
              <>
                {DODEC.map((p, k) => {
                  const nx = DODEC[(k + 1) % 12];
                  const on = k % 2 === 0 ? alt * (1 - ease(f, L(2, 0.3), 10)) : 0;
                  const on8 = k < 8 ? ease(f, L(2, 0.4) + k * 3, 8) * (1 - our) : 0;
                  return (
                    <g key={k}>
                      <polygon points={pts(M0, [[0, 0], p, nx])} fill={RED} fillOpacity={0.4 * on} />
                      <polygon points={pts(M0, [[0, 0], p, nx])} fill={RED} fillOpacity={0.4 * on8} />
                    </g>
                  );
                })}
                {DODEC.map((p, k) => <Seg key={k} a={M0(0, 0)} b={M0(p[0], p[1])} color={VIO} w={3} o={0.45} />)}
                {inA > 0.01 && null}
              </>
            )}
          </Fig>
        </g>
        {/* icon: two squares turned 45 degrees with an octagon */}
        <g opacity={showIcon * (1 - nl)}>
          <polygon points={ico(1330, 600, 70, 0)} fill="none" stroke={INK} strokeWidth={5} />
          <polygon points={ico(1330, 600, 70, 45)} fill="none" stroke={VIO} strokeWidth={5} />
          <polygon points={pts(((x: number, y: number) => [x, y]) as Mapper, oct)} fill={RED} fillOpacity={0.35} stroke={RED} strokeWidth={4} />
        </g>
        <g opacity={our * (1 - nl)}>
          <polygon points={pts(((x: number, y: number) => [x, y]) as Mapper, Array.from({ length: 12 }, (_, i) => { const a = ((15 + 30 * i) * Math.PI) / 180; return [1700 + 105 * Math.cos(a), 600 - 105 * Math.sin(a)] as Pt; }))} fill={GREEN} fillOpacity={0.3} stroke={GREEN} strokeWidth={5} />
        </g>
      </Stage>
      <div style={{ opacity: inA }}>
        <Pill x={1000} y={150} color={RED} style={fadeUp(f, L(0, 0.1))}>A</Pill>
        <TexRow y={260} start={L(0, 0.35)} tex={`6 \\times (6 - 3\\sqrt{3}) = ${cl(RED, '36 - 18\\sqrt{3}')}`} size={50} />
        <TextRow y={380} start={L(1, 0.2)} color={RED} size={44}>only 6 of the 12 triangles</TextRow>
      </div>
      <div style={{ opacity: inB }}>
        <Pill x={1000} y={150} color={RED} style={fadeUp(f, L(2, 0.05))}>B</Pill>
        <TexRow y={260} start={L(2, 0.2)} tex={`8 \\times (6 - 3\\sqrt{3}) = ${cl(RED, '48 - 24\\sqrt{3}')}`} size={50} />
        <TextRow x={1130} y={440} start={L(3, 0.05)} color={RED} size={46}>8 sides: two squares</TextRow>
        <TextRow x={1540} y={730} start={L(3, 0.65)} color="#0a9a67" size={46}>ours: 12 sides</TextRow>
      </div>
      <div style={{ opacity: nl }}>
        <TextRow x={1000} y={140} start={L(4, 0.1)} color={INK} size={46}>Where do the areas land?</TextRow>
      </div>
      {nl > 0 && <NumLine start={L(4, 0.05)} end={L(4, 0.8)} xmark={ease(f, L(5, 0.5), 8)} />}
    </>
  );
};

// ---------- the variant: equilateral triangle, side 6, turned 60 degrees ----------
const MV = mk(540, 465, 100);
const TRI1: Pt[] = [[0, 2 * S3], [-3, -S3], [3, -S3]];
const TRI2: Pt[] = [[-3, S3], [0, -2 * S3], [3, S3]];
const VHEX: Pt[] = [[2, 0], [1, S3], [-1, S3], [-2, 0], [-1, -S3], [1, -S3]];
const VTIPS: Pt[][] = [[[0, 2 * S3], [-1, S3], [1, S3]], [[-3, -S3], [-2, 0], [-1, -S3]], [[3, -S3], [1, -S3], [2, 0]]];
const VFig: React.FC<{ tipO?: number; extra?: (m: Mapper) => React.ReactNode; p1?: number; p2?: number }> = ({ tipO = 0, extra, p1 = 1, p2 = 1 }) => (
  <>
    <polygon points={pts(MV, VHEX)} fill={GREEN} fillOpacity={0.18} />
    {tipO > 0 && VTIPS.map((t, i) => <polygon key={i} points={pts(MV, t)} fill={RED} fillOpacity={tipO} />)}
    <polygon points={pts(MV, TRI1)} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p1} />
    <polygon points={pts(MV, TRI2)} fill="none" stroke={VIO} strokeWidth={7} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p2} />
    {extra?.(MV)}
  </>
);

const VPROMPT = 'An equilateral triangle with side 6 is turned 60° about its center.';

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <VFig p1={ease(f, 2, 18)} p2={ease(f, 10, 18)} extra={(m) => <Lbl p={m(1.85, 1.05)} text="6" color={INK} o={ease(f, at(scene, 0, 0.7), 10)} />} />
      </Stage>
      <Card x={960} y={240} w={920} start={at(scene, 0, 0.2)} size={46}>
        <span>{VPROMPT}</span>
        <div style={{ fontWeight: 800, marginTop: 8 }}>
          Area covered by <Mark on={at(scene, 1, 0.4)}>both triangles</Mark> = ?
        </div>
      </Card>
    </>
  );
};

const VPause: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <VFig extra={(m) => <Lbl p={m(1.85, 1.05)} text="6" color={INK} />} />
    </Stage>
    <Card x={960} y={110} w={920} start={4} size={40}>
      <span>{VPROMPT}</span>
      <div style={{ fontWeight: 800, marginTop: 8 }}>Area covered by both triangles = ?</div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1410} y={610} tick={TICK} />
  </>
);

const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tipO = 0.45 * ease(f, L(0, 0.3), 14);
  const e3 = ease(f, L(2, 0.2), 14), e4 = ease(f, L(3, 0.2), 12), e4b = ease(f, L(3, 0.5), 12);
  const e5 = ease(f, L(4, 0.3), 12), e6 = ease(f, L(5, 0.2), 12), e7 = ease(f, L(6, 0.2), 12);
  // zoomed tip: equilateral triangle side 2 at (1250, 470), 100 px/unit
  const zk = 100, zx = 1230, zy = 560;
  const zt: Pt = [zx, zy - S3 * zk], zl: Pt = [zx - zk, zy], zr: Pt = [zx + zk, zy];
  const zo = ease(f, L(5, 0.05), 14);
  return (
    <>
      <Stage>
        <VFig tipO={tipO} extra={(m) => {
          const O = m(0, 0), Tt = m(0, 2 * S3), Bt = m(0, -S3), Ft = m(0, S3);
          return (
            <>
              <Seg a={Tt} b={Bt} color={INK} w={4} dash="9 9" o={e3} />
              <Brk a={[Tt[0] + 350, Tt[1]]} b={[Bt[0] + 350, Bt[1]]} color={INK} o={e3} />
              <Lbl p={[Tt[0] + 372, (Tt[1] + Bt[1]) / 2]} text="3√3" size={46} anchor="start" o={e3} />
              <circle cx={O[0]} cy={O[1]} r={10} fill={INK} opacity={e3} />
              <Lbl p={[O[0] + 30, O[1] + 34]} text="O" size={44} o={e3} />
              <Seg a={O} b={Ft} color={GREEN} w={10} p={e4} />
              <Seg a={Ft} b={Tt} color={VIO} w={10} p={e4b} o={0.0} />
              <Seg a={O} b={Tt} color={VIO} w={6} p={e4b} o={e4b > 0 ? 0.9 : 0} />
              <Seg a={O} b={Ft} color={GREEN} w={10} p={e4} />
              <Lbl p={[O[0] - 20, (O[1] + Ft[1]) / 2 + 10]} text="√3" color={GREEN} size={44} anchor="end" o={e4} />
              <Lbl p={[Tt[0] - 28, Tt[1] + 56]} text="2√3" color={VIO} size={44} anchor="end" o={e4b} />
              <Seg a={Ft} b={Tt} color={RED} w={12} p={e5} />
              <Lbl p={[Tt[0] - 70, (Ft[1] + Tt[1]) / 2 + 5]} text="√3" color={RED} size={44} anchor="end" o={e5 * 0} />
            </>
          );
        }} />
        <g opacity={zo}>
          <polygon points={`${zt} ${zl} ${zr}`} fill={RED} fillOpacity={0.25} stroke={RED} strokeWidth={6} strokeLinejoin="round" />
          <Lbl p={[zt[0], zt[1] - 42]} text="60°" size={44} o={e6} />
          <Lbl p={[zl[0] - 24, zl[1] + 44]} text="60°" size={44} o={e6} anchor="middle" />
          <Lbl p={[zr[0] + 24, zr[1] + 44]} text="60°" size={44} o={e6} anchor="middle" />
          <Lbl p={[zx, zy + 44]} text="2" size={46} color={RED} o={e7} />
          <Lbl p={[zx + 36, zy - 60]} text="√3" size={44} color={RED} o={e7} anchor="start" />
          <Seg a={zt} b={[zx, zy]} color={RED} w={4} dash="8 8" o={e7} />
        </g>
      </Stage>
      <TexRow y={130} start={L(1, 0.4)} tex={'\\sqrt{3}/4 \\times 36 = 9\\sqrt{3}'} size={54} />
      <TexRow y={215} start={L(4, 0.45)} tex={`2\\sqrt{3} - \\sqrt{3} = ${cl(RED, '\\sqrt{3}')}`} size={54} />
      <TexRow y={655} start={L(6, 0.45)} tex={`\\text{tip} = \\sqrt{3}/4 \\times 2^2 = ${cl(RED, '\\sqrt{3}')}`} size={50} />
      <TexRow y={745} start={L(7, 0.45)} tex={`9\\sqrt{3} - 3\\sqrt{3} = ${cl(C.green, '6\\sqrt{3}')}`} size={56} />
      <Answer x={1740} y={500} value="✓" start={L(7, 0.88)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Fig ovO={0.2} tipO={TIPS.map(() => 0.4 * ease(f, L(0, 0.3), 14))}>
          {(m) => {
            const T = m(0, 2), F = m(0, S3), O = m(0, 0);
            const o = ease(f, L(1, 0.2), 14);
            return (
              <>
                <Seg a={O} b={F} color={GREEN} w={10} o={o} />
                <Seg a={F} b={T} color={RED} w={12} o={o} />
                <Lbl p={[O[0] + 56, (O[1] + F[1]) / 2]} text="√3" color={GREEN} o={o} anchor="start" />
                <Lbl p={[T[0] - 56, O[1] - 300]} text="2" color={VIO} o={0} />
              </>
            );
          }}
        </Fig>
      </Stage>
      <Card x={1000} y={170} w={860} start={L(0, 0.2)} size={46}>
        <span style={{ fontWeight: 800 }}>A turned copy pokes its <span style={{ color: RED }}>corners</span> out past the other shape&apos;s sides.</span>
      </Card>
      <Pill x={1000} y={450} color={VIO} style={{ ...fadeUp(f, L(1, 0.3)), fontSize: 36, whiteSpace: 'normal', borderRadius: 32, width: 860, boxSizing: 'border-box' }}>
        tip height = center→corner − center→side
      </Pill>
      <TexRow x={1000} y={620} start={L(1, 0.7)} tex={`${cl(RED, 'h')} = ${cl(VIO, '2')} - ${cl(GREEN, '\\sqrt{3}')}`} size={60} />
      <SignOff start={L(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-plan': Plan,
  'sol1-hex': Hex1,
  'sol1-tip': Tip,
  'sol1-total': Total,
  sol2: Fan,
  traps: Traps,
  variant: Variant,
  try2: VPause,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): both hexagons, overlap green, six red tips, a 30° arrow. No answer.
export const Thumb: React.FC = () => {
  const m = mk(290, 320, 112);
  const turned = hexAt(30);
  const ov = clipPoly(turned, HEX);
  const A0 = m(2.3, 0), A1 = rotP([2.3, 0], 30);
  const a1 = m(A1[0], A1[1]);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['What’s', <span style={{ color: GREEN }}>Shared?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <polygon points={pts(m, HEX)} fill={INK} fillOpacity={0.05} />
        <polygon points={pts(m, ov)} fill={GREEN} fillOpacity={0.45} />
        {TIPS.map((t, i) => <polygon key={i} points={pts(m, t)} fill={RED} fillOpacity={0.75} />)}
        <polygon points={pts(m, HEX)} fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <polygon points={pts(m, turned)} fill="none" stroke={VIO} strokeWidth={9} strokeLinejoin="round" />
        <path d={`M ${A0[0]} ${A0[1]} A ${2.3 * 112} ${2.3 * 112} 0 0 0 ${a1[0]} ${a1[1]}`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <text x={m(2.85, 0.75)[0]} y={m(2.85, 0.75)[1]} fontFamily={NUNITO} fontWeight={900} fontSize={50} fill={INK} textAnchor="middle" dominantBaseline="central">30°</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
