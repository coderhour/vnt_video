import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-biggest-cone-in-sphere';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry: the slice through the sphere's centre (y down on screen) ----------
// Frame: sphere centre column cx, top pole y `top`, circle radius R px, sphere radius Rn units.
type Fr = { cx: number; top: number; R: number; Rn: number };
const F6: Fr = { cx: 560, top: 110, R: 330, Rn: 6 };
const F9: Fr = { cx: 560, top: 110, R: 330, Rn: 9 };
const centre = (fr: Fr): Pt => [fr.cx, fr.top + fr.R];

/** Cone of height h (units) with its tip at the top pole and its rim on the sphere: r^2 = h(2Rn - h), as in verify.py. */
const geo = (h: number, fr: Fr = F6) => {
  const s = fr.R / fr.Rn;
  const r = Math.sqrt(Math.max(0, h * (2 * fr.Rn - h)));
  const y = fr.top + s * h;
  const hw = s * r;
  return { s, r, y, hw, A: [fr.cx, fr.top] as Pt, M: [fr.cx, y] as Pt, B: [fr.cx + hw, y] as Pt, L: [fr.cx - hw, y] as Pt };
};

/** Height that steps from key to key: [frame, value] pairs, each move eased over `dur` frames. */
const stepH = (f: number, keys: [number, number][], dur = 20) => {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) v += (keys[i][1] - keys[i - 1][1]) * ease(f, keys[i][0], dur);
  return v;
};

const Lab: React.FC<{ p: Pt; text: string; color?: string; size?: number; op?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ p, text, color = C.ink, size = 52, op = 1, anchor = 'middle' }) =>
  op <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={op} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9}>
      {text}
    </text>
  );

/** Dimension line from a to b with end caps and a label. */
const Dim: React.FC<{ a: Pt; b: Pt; label: string; color: string; lab: Pt; op?: number; p?: number; size?: number }> = ({ a, b, label, color, lab, op = 1, p = 1, size = 52 }) => {
  if (op <= 0 || p <= 0) return null;
  const e: Pt = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const nx = -Math.sin(ang) * 14;
  const ny = Math.cos(ang) * 14;
  return (
    <g opacity={op}>
      <g stroke={color} strokeWidth={6} strokeLinecap="round">
        <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} />
        <line x1={a[0] - nx} y1={a[1] - ny} x2={a[0] + nx} y2={a[1] + ny} />
        <line x1={e[0] - nx} y1={e[1] - ny} x2={e[0] + nx} y2={e[1] + ny} />
      </g>
      <Lab p={lab} text={label} color={color} size={size} op={p > 0.6 ? 1 : 0} />
    </g>
  );
};

const Dot: React.FC<{ p: Pt; color?: string; r?: number; op?: number }> = ({ p, color = C.ink, r = 11, op = 1 }) =>
  op <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={op} />;

const Guide: React.FC<{ a: Pt; b: Pt; op: number }> = ({ a, b, op }) =>
  op <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={C.muted} strokeWidth={3} strokeDasharray="4 9" strokeLinecap="round" opacity={op} />;

/** The sphere and one cone. d3 = 1 draws the faint 3D hints (dashed equator and base ellipse). */
const Fig: React.FC<{ h: number; fr?: Fr; d3?: number; color?: string; fillOp?: number; op?: number }> = ({ h, fr = F6, d3 = 0, color = C.primary, fillOp = 0.16, op = 1 }) => {
  const g = geo(h, fr);
  const O = centre(fr);
  return (
    <g opacity={op}>
      <circle cx={O[0]} cy={O[1]} r={fr.R} fill="#fff" fillOpacity={0.9} stroke={C.ink} strokeWidth={Math.max(3, fr.R / 80)} />
      {d3 > 0 && <ellipse cx={O[0]} cy={O[1]} rx={fr.R} ry={fr.R * 0.212} fill="none" stroke={C.muted} strokeWidth={3} strokeDasharray="10 9" opacity={d3} />}
      <path d={`M ${g.A.join(' ')} L ${g.L.join(' ')} L ${g.B.join(' ')} Z`} fill={color} fillOpacity={fillOp} stroke={color} strokeWidth={Math.max(4, fr.R / 47)} strokeLinejoin="round" />
      {d3 > 0 && g.hw > 4 && <ellipse cx={g.M[0]} cy={g.M[1]} rx={g.hw} ry={Math.max(2, g.hw / 4.7)} fill="none" stroke={color} strokeWidth={Math.max(3, fr.R / 80)} strokeDasharray="9 8" opacity={d3} />}
    </g>
  );
};

/** Outline of another cone, dashed (a ghost). */
const Ghost: React.FC<{ h: number; fr?: Fr; color: string; op: number }> = ({ h, fr = F6, color, op }) => {
  const g = geo(h, fr);
  return op <= 0 ? null : <path d={`M ${g.A.join(' ')} L ${g.L.join(' ')} L ${g.B.join(' ')} Z`} fill="none" stroke={color} strokeWidth={6} strokeDasharray="14 10" strokeLinejoin="round" opacity={op} />;
};

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; op?: number }> = ({ y, tex, start, x = 1040, size = 56, color = C.ink, op = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * op }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; op?: number; color?: string }> = ({ x, y, w, h, start, op = 1, color = C.green }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: 20, opacity: ease(f, start, 12) * op }} />;
};

const Tag: React.FC<{ x: number; y: number; color: string; start: number; op?: number; children: React.ReactNode; size?: number }> = ({ x, y, color, start, op = 1, children, size = 38 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <Pill x={x} y={y} color={color} style={{ ...s, opacity: (s.opacity as number) * op, fontSize: size, whiteSpace: 'nowrap' }}>
      {children}
    </Pill>
  );
};

// ---------- answer choices ----------
const CHS = ['72\\pi', '81\\pi', '\\dfrac{256\\pi}{3}', '90\\pi', '96\\pi'];

const ChoiceGrid: React.FC<{ x: number; y: number; w: number; size: number; start: number; hl?: (i: number) => [number, number]; glow?: number; glowAt?: number }> = ({ x, y, w, size, start, hl, glow = -1, glowAt = 1e9 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 16 }}>
      {CHS.map((c, i) => {
        const [a, b] = hl ? hl(i) : [1e9, 1e9];
        const on = f >= a && f < b;
        const g = glow === i && f >= glowAt;
        return (
          <div
            key={i}
            style={{
              ...fadeUp(f, start + i * 3, 10),
              display: 'flex',
              alignItems: 'center',
              background: g ? 'rgba(33,196,93,0.22)' : on ? C.primarySoft : C.card,
              border: `5px solid ${g ? C.green : on ? C.primary : 'transparent'}`,
              borderRadius: 18,
              padding: '8px 22px',
              boxShadow: g ? '0 0 40px rgba(33,196,93,0.6)' : '0 4px 14px rgba(30,40,80,0.07)',
              fontWeight: 800,
            }}
          >
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- bars (AM-GM) ----------
type Part = { w: number; label: string; color: string; val?: string };
const Bar: React.FC<{ x: number; y: number; unit: number; parts: Part[]; op?: number; valOp?: number }> = ({ x, y, unit, parts, op = 1, valOp = 0 }) => {
  let cx = x;
  return (
    <g opacity={op}>
      {parts.map((p, i) => {
        const w = Math.max(0, p.w * unit);
        const x0 = cx;
        cx += w;
        return (
          <g key={i}>
            <rect x={x0 + 2} y={y} width={Math.max(0, w - 4)} height={80} rx={12} fill={p.color} fillOpacity={0.28} stroke={p.color} strokeWidth={5} />
            <Lab p={[x0 + w / 2, y - 34]} text={p.label} color={p.color} size={48} />
            {p.val && <Lab p={[x0 + w / 2, y + 42]} text={p.val} color={C.ink} size={56} op={valOp} />}
          </g>
        );
      })}
    </g>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const strike = at(scene, 0, 0.55);
  return (
    <>
      <Stage>
        <Fig h={6} d3={1} color={C.red} fillOp={0.14} />
        <Ghost h={8} color={C.primary} op={ease(f, strike + 14, 16)} />
      </Stage>
      <Text x={1000} y={250} w={800} size={170} weight={900} color={C.red} style={fadeUp(f, 6)}>
        72π?
      </Text>
      <div style={{ position: 'absolute', left: 990, top: 362, height: 16, borderRadius: 8, background: C.red, width: 460 * ease(f, strike, 12), opacity: 0.9 }} />
      <Text x={1000} y={470} w={800} size={56} weight={800} color={C.muted} style={fadeUp(f, 20)}>
        the widest base
      </Text>
      <Text x={1000} y={580} w={860} size={84} weight={900} color={C.primary} style={fadeUp(f, strike + 10)}>
        Not the biggest!
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(8);
  const pulse = (i: number) => {
    const a = at(scene, 1, 0);
    const b = at(scene, 1, 1) + 20;
    const w = ease(f, a, 8) * (1 - ease(f, b - 10, 10));
    return w * (0.65 + 0.35 * Math.sin(f / 4 + i));
  };
  const rim = range(8).map((k): Pt => [g.M[0] + g.hw * Math.cos((k / 8) * Math.PI * 2), g.M[1] + (g.hw / 4.7) * Math.sin((k / 8) * Math.PI * 2)]);
  const hl = (i: number): [number, number] => {
    if (i < 3) return [at(scene, 3, 0.02 + i * 0.3), at(scene, 3, 0.3 + i * 0.3) + (i === 2 ? 30 : 0)];
    return [at(scene, 4, 0.02 + (i - 3) * 0.5), at(scene, 4, 0.5 + (i - 3) * 0.5) + (i === 4 ? 30 : 0)];
  };
  return (
    <>
      <Stage>
        <Fig h={8} d3={1} />
        <Lab p={[272, 405]} text="6" op={ease(f, at(scene, 0, 0.55), 10)} />
        <line x1={230} y1={440} x2={560} y2={440} stroke={C.ink} strokeWidth={5} opacity={ease(f, at(scene, 0, 0.55), 10)} />
        <Dot p={centre(F6)} op={ease(f, at(scene, 0, 0.55), 10)} />
        <Dot p={g.A} color={C.amber} r={17} op={pulse(0)} />
        {rim.map((p, i) => (
          <Dot key={i} p={p} color={C.amber} r={14} op={pulse(i + 1)} />
        ))}
      </Stage>
      <div style={{ position: 'absolute', left: 1000, top: 130, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 40px', fontSize: 44, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        A right circular cone sits inside a sphere of <Mark on={at(scene, 0, 0.6)}>radius 6</Mark>. Its tip and every point on the rim of its base touch the sphere. What is the{' '}
        <Mark on={at(scene, 2, 0.35)}>largest possible volume</Mark> of the cone?
      </div>
      <ChoiceGrid x={1000} y={590} w={880} size={50} start={at(scene, 3, 0)} hl={hl} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h = interpolate(f, [18, at(scene, 0, 0.92)], [11, 4], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  return (
    <>
      <Stage>
        <Fig h={h} d3={1} />
      </Stage>
      <Text x={1000} y={200} w={860} size={64} weight={900} color={C.violet} style={fadeUp(f, 14)}>
        Tall and thin
      </Text>
      <Text x={1000} y={290} w={860} size={64} weight={900} color={C.primary} style={fadeUp(f, at(scene, 0, 0.55))}>
        or short and wide
      </Text>
      <div style={{ position: 'absolute', left: 1000, top: 480, fontSize: 52, fontWeight: 700, ...fadeUp(f, at(scene, 1, 0.1)) }}>
        <Mark on={at(scene, 1, 0.25)}>The most space inside</Mark>
      </div>
      <Tag x={1000} y={590} color={C.violet} start={at(scene, 1, 0.5)} size={46}>
        max volume
      </Tag>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>{variant ? <Fig h={9} fr={F9} d3={1} /> : <Fig h={8} d3={1} />}</Stage>
      {variant ? (
        <Text x={1000} y={140} w={880} size={52} weight={800} style={fadeUp(f, 4)}>
          Sphere of radius 9: what is the largest cone volume?
        </Text>
      ) : (
        <ChoiceGrid x={1000} y={130} w={880} size={42} start={2} />
      )}
      <Countdown scene={scene} seconds={5} x={1440} y={610} tick={TICK} />
    </>
  );
};

const Slice: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(8);
  const O = centre(F6);
  const flat = ease(f, at(scene, 0, 0.55), 30);
  const plane = interpolate(f, [8, at(scene, 0, 0.55)], [140, 560], clamp);
  const planeOp = ease(f, 8, 10) * (1 - ease(f, at(scene, 0, 0.55), 30));
  return (
    <>
      <Stage>
        <Fig h={8} d3={1 - flat} />
        {planeOp > 0 && <rect x={plane - 14} y={80} width={28} height={720} rx={8} fill={C.violet} fillOpacity={0.3 * planeOp} stroke={C.violet} strokeWidth={4} opacity={planeOp} />}
        <line x1={560} y1={110} x2={560} y2={g.y} stroke={C.ink} strokeWidth={4} strokeDasharray="14 10" opacity={ease(f, at(scene, 0, 0.6), 14)} />
        <Dot p={O} op={ease(f, at(scene, 1, 0.1), 10)} />
        <line x1={230} y1={440} x2={560} y2={440} stroke={C.ink} strokeWidth={5} opacity={ease(f, at(scene, 1, 0.3), 14)} />
        <Lab p={[272, 405]} text="6" op={ease(f, at(scene, 1, 0.4), 10)} />
        <Guide a={g.A} b={[935, 110]} op={ease(f, at(scene, 2, 0.1), 10)} />
        <Guide a={g.B} b={[935, g.y]} op={ease(f, at(scene, 2, 0.1), 10)} />
        <Dim a={[935, 110]} b={[935, g.y]} label="h" color={C.violet} lab={[966, 330]} p={ease(f, at(scene, 2, 0.15), 16)} />
        <Dim a={g.M} b={g.B} label="r" color={C.primary} lab={[715, g.y + 42]} p={ease(f, at(scene, 2, 0.5), 16)} />
      </Stage>
      <Eq y={180} start={at(scene, 3, 0.15)} tex="V=\dfrac{1}{3}\pi r^{2}h" />
      <Tag x={1040} y={320} color={C.amber} start={at(scene, 3, 0.65)} size={44}>
        need r in terms of h
      </Tag>
    </>
  );
};

const Pyth: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const O = centre(F6);
  const h = stepH(f, [[0, 8], [at(scene, 5, 0.2), 6]], 40);
  const g = geo(h);
  const ov = fadeTo(f, at(scene, 5, 0.2), 0, 20);
  const dir = O[1] < g.M[1] ? -1 : 1;
  const insetOp = ease(f, at(scene, 1, 0.45), 12) * (1 - ease(f, at(scene, 3, 0), 10));
  const mini: Fr = { cx: 1150, top: 185, R: 100, Rn: 6 };
  const mg = geo(3, mini);
  return (
    <>
      <Stage>
        <Fig h={h} />
        <line x1={560} y1={110} x2={560} y2={g.y} stroke={C.ink} strokeWidth={4} strokeDasharray="14 10" />
        <Dot p={O} />
        <Lab p={[O[0] - 30, O[1] - 32]} text="O" size={46} />
        {/* right triangle O-M-B */}
        <g opacity={ease(f, at(scene, 3, 0), 14) * ov}>
          <path d={`M ${O.join(' ')} L ${g.M.join(' ')} L ${g.B.join(' ')} Z`} fill={C.violet} fillOpacity={0.22} stroke={C.violet} strokeWidth={4} />
          <path d={`M ${g.M[0]} ${g.M[1] + dir * 30} L ${g.M[0] + 30} ${g.M[1] + dir * 30} L ${g.M[0] + 30} ${g.M[1]}`} fill="none" stroke={C.ink} strokeWidth={4} />
        </g>
        {/* radius O to the rim */}
        <line x1={O[0]} y1={O[1]} x2={O[0] + (g.B[0] - O[0]) * ease(f, at(scene, 2, 0.1), 16)} y2={O[1] + (g.B[1] - O[1]) * ease(f, at(scene, 2, 0.1), 16)} stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={ov} />
        <Lab p={[742, 468]} text="6" op={ease(f, at(scene, 2, 0.45), 10) * ov} />
        <Dot p={g.B} color={C.ink} r={9} op={ease(f, at(scene, 2, 0.3), 8)} />
        <Dim a={g.M} b={g.B} label="r" color={C.primary} lab={[715, g.y + 42]} op={ease(f, at(scene, 3, 0), 10) * ov} />
        {/* left brackets: A to O is 6, O to M is h - 6 */}
        <Guide a={g.A} b={[185, 110]} op={ease(f, at(scene, 0, 0.3), 10)} />
        <Guide a={O} b={[185, 440]} op={ease(f, at(scene, 0, 0.3), 10)} />
        <Guide a={g.L} b={[185, g.y]} op={ease(f, at(scene, 1, 0.05), 10) * ov} />
        <Dim a={[185, 110]} b={[185, 440]} label="6" color={C.ink} lab={[132, 275]} p={ease(f, at(scene, 0, 0.35), 16)} />
        <Dim a={[185, 440]} b={[185, g.y]} label="h−6" color={C.violet} lab={[100, (440 + g.y) / 2 + 30]} p={ease(f, at(scene, 1, 0.1), 16)} op={ov} size={48} />
        <Guide a={g.A} b={[935, 110]} op={0.6} />
        <Guide a={g.B} b={[935, g.y]} op={0.6 * ov} />
        <Dim a={[935, 110]} b={[935, g.y]} label="h" color={C.violet} lab={[966, 330]} />
        {/* inset: a short cone, base above O */}
        <g opacity={insetOp}>
          <rect x={1000} y={150} width={880} height={270} rx={28} fill="#fff" stroke={C.line} strokeWidth={4} />
          <Fig h={3} fr={mini} color={C.violet} fillOp={0.16} />
          <Dot p={centre(mini)} r={7} />
          <Dim a={[centre(mini)[0] + 108, mg.y]} b={[centre(mini)[0] + 108, centre(mini)[1]]} label="6−h" color={C.violet} lab={[centre(mini)[0] + 175, (mg.y + centre(mini)[1]) / 2]} size={48} />
        </g>
      </Stage>
      <Text x={1400} y={190} w={470} size={34} weight={800} color={C.muted} style={{ opacity: insetOp }}>
        short cone: base above O
      </Text>
      <Eq x={1290} y={290} start={at(scene, 1, 0.55)} size={48} color={C.violet} op={insetOp} tex="(6-h)^2=(h-6)^2" />
      <Eq y={170} start={at(scene, 3, 0.35)} tex="r^{2}+(h-6)^{2}=36" />
      <Eq y={258} start={at(scene, 4, 0.1)} tex="r^{2}=36-(h^{2}-12h+36)" />
      <Eq y={346} start={at(scene, 4, 0.4)} tex="r^{2}=12h-h^{2}" />
      <Eq y={434} start={at(scene, 4, 0.72)} tex="r^{2}=h(12-h)" color={C.green} />
      <Boxed x={1018} y={420} w={490} h={98} start={at(scene, 4, 0.8)} />
      <Eq y={560} start={at(scene, 5, 0.45)} size={52} tex="h=6:\; r^{2}=6\cdot 6=36\;\checkmark" color={C.primary} />
      <Eq y={655} start={at(scene, 6, 0.3)} tex="V=\dfrac{\pi}{3}\,h^{2}(12-h)" />
      <Boxed x={1018} y={632} w={580} h={185} start={at(scene, 6, 0.5)} color={C.primary} />
    </>
  );
};

const TABLE = [
  [6, 36, 6, 216],
  [7, 49, 5, 245],
  [8, 64, 4, 256],
  [9, 81, 3, 243],
  [10, 100, 2, 200],
];
const COLW = [120, 150, 250, 290];

const TableScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h = stepH(f, [[0, 6], [at(scene, 2, 0), 7], [at(scene, 3, 0), 8], [at(scene, 4, 0), 9], [at(scene, 5, 0), 10], [at(scene, 6, 0.1), 8]], 22);
  const rowY = (i: number) => 236 + i * 80;
  return (
    <>
      <Stage>
        <Fig h={h} />
      </Stage>
      <Text x={100} y={150} w={400} size={60} weight={900} color={C.violet}>
        h = {Math.round(h)}
      </Text>
      <div style={{ position: 'absolute', left: 1000, top: 150, display: 'flex', ...fadeUp(f, at(scene, 0, 0.3)) }}>
        {['h', 'h^{2}', '12-h', 'h^{2}(12-h)'].map((t, i) => (
          <div key={i} style={{ width: COLW[i], color: C.violet }}>
            <Tex tex={t} size={52} />
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 1000, top: 224, width: 810, height: 4, background: C.line }} />
      {TABLE.map((row, i) => (
        <div key={i} style={{ position: 'absolute', left: 1000, top: rowY(i), display: 'flex', fontSize: 54, fontWeight: 800, color: i === 2 && f > at(scene, 6, 0.1) ? C.green : C.ink, ...fadeUp(f, at(scene, i + 1, 0.2)) }}>
          {row.map((v, j) => (
            <div key={j} style={{ width: COLW[j] }}>
              {v}
            </div>
          ))}
        </div>
      ))}
      {[3, 4].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 1835, top: rowY(i) - 6, fontSize: 64, fontWeight: 900, color: C.red, ...fadeUp(f, at(scene, i + 1, 0.55)) }}>
          ↓
        </div>
      ))}
      <Boxed x={985} y={rowY(2) - 8} w={835} h={80} start={at(scene, 6, 0.1)} />
      <Eq x={1000} y={625} start={at(scene, 6, 0.55)} color={C.green} tex="V=\dfrac{256\pi}{3}\;?" />
      <Tag x={1000} y={775} color={C.amber} start={at(scene, 7, 0.3)} size={42}>
        between the rows?
      </Tag>
      <div style={{ position: 'absolute', left: 905, top: 440, width: 64, height: 64, borderRadius: '50%', background: C.amber, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, at(scene, 7, 0.3), 10), transform: `scale(${0.6 + 0.4 * ease(f, at(scene, 7, 0.3), 14)})` }}>
        ?
      </div>
    </>
  );
};

const AmGm: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hh = stepH(f, [[0, 6], [at(scene, 3, 0.35), 10], [at(scene, 3, 0.65), 8], [at(scene, 4, 0.5), 10], [at(scene, 4, 0.8), 6], [at(scene, 5, 0.3), 8]], 24);
  const split = ease(f, at(scene, 4, 0.1), 30);
  const parts: Part[] = [
    { w: hh * (1 - 0.5 * split), label: split > 0.5 ? 'h/2' : 'h', color: C.violet },
    { w: hh * (1 - 0.5 * split), label: split > 0.5 ? 'h/2' : 'h', color: C.violet },
    { w: 12 - hh, label: '12−h', color: C.primary },
  ];
  const total = 2 * hh * (1 - 0.5 * split) + 12 - hh;
  const bx = 190;
  const U = 30;
  const rects: [number, number][] = [[2, 6], [3, 5], [4, 4]];
  const rx = [170, 340, 555];
  const rectOp = ease(f, at(scene, 2, 0.05), 12) * (1 - ease(f, at(scene, 3, 0), 12));
  const barOp = ease(f, at(scene, 3, 0.05), 12);
  const cardOp = 1 - ease(f, at(scene, 3, 0), 10);
  return (
    <>
      <Stage>
        {rects.map(([a, b], i) => (
          <g key={i} opacity={rectOp * ease(f, at(scene, 2, 0.1 + i * 0.22), 10)}>
            <rect x={rx[i]} y={700 - b * 45} width={a * 45} height={b * 45} rx={6} fill={i === 2 ? C.green : C.violet} fillOpacity={0.25} stroke={i === 2 ? C.green : C.violet} strokeWidth={6} />
            <Lab p={[rx[i] + (a * 45) / 2, 752]} text={`${a}×${b}=${a * b}`} size={44} color={i === 2 ? C.green : C.ink} />
          </g>
        ))}
        <Lab p={[460, 330]} text="perimeter 16" size={52} color={C.violet} op={rectOp} />
        <g opacity={barOp}>
          <Bar x={bx} y={450} unit={U} parts={parts} />
          <Dim a={[bx, 590]} b={[bx + total * U, 590]} label="" color={split > 0.9 ? C.green : C.red} lab={[0, 0]} />
          <Lab p={[bx + (total * U) / 2, 645]} text={split > 0.9 ? '12' : 'h + 12'} size={56} color={split > 0.9 ? C.green : C.red} />
        </g>
      </Stage>
      <Text x={1000} y={140} w={800} size={90} weight={900} color={C.violet} style={{ ...fadeUp(f, 4), opacity: ease(f, 4, 14) * cardOp }}>
        AM-GM
      </Text>
      <div style={{ position: 'absolute', left: 1000, top: 270, width: 860, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 36px', fontSize: 46, fontWeight: 800, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: `5px solid ${C.primary}`, ...fadeUp(f, at(scene, 1, 0.45)), opacity: ease(f, at(scene, 1, 0.45), 14) * cardOp }}>
        Fixed sum: the product is biggest when the parts are <span style={{ color: C.primary }}>equal</span>
        <div style={{ fontSize: 36, color: C.muted, marginTop: 8 }}>(positive numbers)</div>
      </div>
      <Eq y={160} start={at(scene, 3, 0.1)} tex="h\cdot h\cdot(12-h)" />
      <Eq y={245} start={at(scene, 3, 0.4)} tex="h+h+(12-h)=h+12" />
      <Tag x={1040} y={335} color={C.red} start={at(scene, 3, 0.7)}>
        not fixed
      </Tag>
      <Eq y={430} start={at(scene, 4, 0.1)} tex="(h/2)\cdot(h/2)\cdot(12-h)" color={C.violet} />
      <Eq y={520} start={at(scene, 5, 0.1)} tex="h/2+h/2+(12-h)=12" color={C.green} />
      <Tag x={1040} y={615} color={C.green} start={at(scene, 5, 0.45)}>
        fixed!
      </Tag>
      <Eq x={1260} y={605} start={at(scene, 5, 0.6)} size={52} tex="12-h>0" />
    </>
  );
};

const Max: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const done = at(scene, 6, 0.97);
  const barOp = 1 - ease(f, at(scene, 5, 0), 12);
  const figOp = ease(f, at(scene, 5, 0), 14);
  const g = geo(8);
  const parts: Part[] = [
    { w: 4, label: 'h/2', color: C.violet, val: '4' },
    { w: 4, label: 'h/2', color: C.violet, val: '4' },
    { w: 4, label: '12−h', color: C.primary, val: '4' },
  ];
  return (
    <>
      <Stage>
        <g opacity={barOp}>
          <Bar x={190} y={400} unit={42} parts={parts} valOp={ease(f, at(scene, 0, 0.5), 12)} />
          <Dim a={[190, 530]} b={[190 + 12 * 42, 530]} label="" color={C.green} lab={[0, 0]} />
          <Lab p={[190 + 6 * 42, 585]} text="12" size={56} color={C.green} />
        </g>
        <g opacity={figOp}>
          <Fig h={8} />
          <line x1={560} y1={110} x2={560} y2={g.y} stroke={C.ink} strokeWidth={4} strokeDasharray="14 10" />
          <Guide a={g.A} b={[935, 110]} op={1} />
          <Guide a={g.B} b={[935, g.y]} op={1} />
          <Dim a={[935, 110]} b={[935, g.y]} label="h" color={C.violet} lab={[966, 330]} />
          <Dim a={g.M} b={g.B} label="r" color={C.primary} lab={[715, g.y + 42]} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 250, top: 770, display: 'flex', gap: 48, opacity: figOp }}>
        <div style={{ fontSize: 52, fontWeight: 900, color: C.violet }}>h = 8</div>
        <div style={{ fontSize: 52, fontWeight: 900, color: C.primary }}>r² = 32</div>
      </div>
      <Eq y={150} start={at(scene, 1, 0.45)} size={52} tex="(h/2)(h/2)(12-h)\le 4^{3}=64" />
      <Eq y={235} start={at(scene, 2, 0.4)} size={52} tex="(h/2)(h/2)=h^{2}/4" />
      <Eq y={320} start={at(scene, 3, 0.5)} size={52} tex="h^{2}(12-h)\le 4\cdot 64=256" />
      <Eq y={405} start={at(scene, 4, 0.35)} size={52} tex="h/2=4\;\Rightarrow\; h=8" color={C.violet} />
      <Eq y={490} start={at(scene, 5, 0.35)} size={52} tex="r^{2}=8\cdot 4=32" color={C.primary} />
      <Eq y={575} start={at(scene, 6, 0.25)} size={52} tex="V=\dfrac{1}{3}\pi\cdot 32\cdot 8=\dfrac{256\pi}{3}" color={C.green} />
      <Sequence from={done} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <div style={{ position: 'absolute', left: 1040, top: 715, display: 'flex', alignItems: 'center', gap: 16, padding: '8px 26px', borderRadius: 18, background: 'rgba(33,196,93,0.22)', border: `5px solid ${C.green}`, boxShadow: '0 0 40px rgba(33,196,93,0.6)', opacity: ease(f, done, 8), transform: `scale(${0.8 + 0.2 * ease(f, done, 12)})` }}>
        <span style={{ color: C.green, fontSize: 56, fontWeight: 900 }}>C</span>
        <Tex tex="256\pi/3" size={56} />
      </div>
      <Confetti x={1170} y={750} start={done} seed={7} />
      <Tag x={1470} y={725} color={C.violet} start={at(scene, 7, 0.4)} size={36}>
        split to a fixed sum
      </Tag>
    </>
  );
};

const TRI_TICK = (a: Pt, b: Pt) => {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const nx = (-(b[1] - a[1]) / len) * 16;
  const ny = ((b[0] - a[0]) / len) * 16;
  return [mx - nx, my - ny, mx + nx, my + ny] as const;
};

const NL = { x0: 1030, x1: 1830, y: 330 };
const nlx = (v: number) => NL.x0 + ((NL.x1 - NL.x0) * (v - 70)) / 30;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h = stepH(f, [[0, 6], [at(scene, 1, 0.1), 8], [at(scene, 2, 0.05), 9], [at(scene, 4, 0.05), 8]], 26);
  const g = geo(h);
  const wrong = at(scene, 6, 0.35);
  const cardA = 1 - ease(f, at(scene, 2, 0), 10);
  const cardB = ease(f, at(scene, 2, 0), 10) * (1 - ease(f, at(scene, 4, 0), 10));
  const cardDE = ease(f, at(scene, 4, 0), 10);
  const card = (op: number, chip: string, col: string, hgt = 480) => (
    <>
      <div style={{ position: 'absolute', left: 990, top: 130, width: 890, height: hgt, boxSizing: 'border-box', border: `6px solid ${col}`, borderRadius: 32, background: C.card, opacity: op }} />
      <div style={{ position: 'absolute', left: 1030, top: 150, background: col, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 52, fontWeight: 900, opacity: op }}>{chip}</div>
    </>
  );
  const tick = ease(f, at(scene, 2, 0.75), 10) * cardB;
  return (
    <>
      {cardA > 0 && card(cardA, 'Choice A', C.red)}
      {cardB > 0 && card(cardB, 'Choice B', C.red)}
      {cardDE > 0 && card(cardDE, 'Choices D, E', C.red, 700)}
      <Stage>
        <Fig h={h} color={C.primary} />
        <Ghost h={6} color={C.red} op={ease(f, at(scene, 1, 0.1), 12) * cardA} />
        <g stroke={C.violet} strokeWidth={7} strokeLinecap="round" opacity={tick}>
          {[[g.A, g.L], [g.A, g.B], [g.L, g.B]].map(([a, b], i) => {
            const t = TRI_TICK(a as Pt, b as Pt);
            return <line key={i} x1={t[0]} y1={t[1]} x2={t[2]} y2={t[3]} />;
          })}
        </g>
        {/* the "r = 6" base that would not fit */}
        <g opacity={ease(f, wrong, 14)}>
          <line x1={230} y1={g.y} x2={890} y2={g.y} stroke={C.red} strokeWidth={7} strokeDasharray="14 10" />
          <Dot p={[230, g.y]} color={C.red} r={12} />
          <Dot p={[890, g.y]} color={C.red} r={12} />
          <Lab p={[560, g.y + 56]} text="r = 6: sticks out" color={C.red} size={46} />
        </g>
      </Stage>
      {/* A */}
      <Eq x={1030} y={250} start={at(scene, 0, 0.35)} size={52} op={cardA} tex="V=\dfrac{1}{3}\pi\cdot 36\cdot 6=72\pi" />
      <Eq x={1030} y={400} start={at(scene, 1, 0.3)} size={52} op={cardA} color={C.red} tex="r^{2}:\;36\to 32" />
      <Text x={1500} y={415} w={360} size={40} weight={800} color={C.muted} style={{ ...fadeUp(f, at(scene, 1, 0.35)), opacity: ease(f, at(scene, 1, 0.35), 14) * cardA }}>
        a little less
      </Text>
      <Eq x={1030} y={520} start={at(scene, 1, 0.55)} size={52} op={cardA} color={C.primary} tex="h:\;6\to 8" />
      <Text x={1500} y={535} w={360} size={40} weight={800} color={C.primary} style={{ ...fadeUp(f, at(scene, 1, 0.6)), opacity: ease(f, at(scene, 1, 0.6), 14) * cardA }}>
        a lot more
      </Text>
      {/* B */}
      <Eq x={1030} y={250} start={at(scene, 2, 0.5)} size={52} op={cardB} tex="V=\dfrac{1}{3}\pi\cdot 27\cdot 9=81\pi" />
      <Text x={1030} y={395} w={800} size={44} weight={800} color={C.violet} style={{ ...fadeUp(f, at(scene, 2, 0.75)), opacity: ease(f, at(scene, 2, 0.75), 14) * cardB }}>
        3 equal sides: perfectly balanced
      </Text>
      <Eq x={1030} y={470} start={at(scene, 3, 0.45)} size={52} op={cardB} color={C.red} tex="h=9\to 243<256" />
      {/* D, E */}
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <g opacity={cardDE}>
          <rect x={nlx(256 / 3)} y={NL.y - 50} width={NL.x1 + 30 - nlx(256 / 3)} height={100} fill={C.muted} fillOpacity={0.22 * ease(f, at(scene, 5, 0.3), 14)} />
          <line x1={NL.x0} y1={NL.y} x2={NL.x1} y2={NL.y} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          {[72, 81, 90, 96].map((v, i) => (
            <g key={v} opacity={ease(f, at(scene, 4, 0.2 + i * 0.12), 10) * (v > 85 ? 1 : 0.8)}>
              <line x1={nlx(v)} y1={NL.y - 22} x2={nlx(v)} y2={NL.y + 22} stroke={v > 85 ? C.red : C.muted} strokeWidth={7} strokeLinecap="round" />
              <Lab p={[nlx(v), NL.y + 62]} text={`${v}π`} size={48} color={v > 85 ? C.red : C.muted} />
            </g>
          ))}
          <g opacity={ease(f, at(scene, 5, 0.3), 10)}>
            <line x1={nlx(256 / 3)} y1={NL.y - 30} x2={nlx(256 / 3)} y2={NL.y + 30} stroke={C.green} strokeWidth={9} strokeLinecap="round" />
            <Lab p={[nlx(256 / 3) - 20, NL.y - 78]} text="max = 256/3" size={48} color={C.green} />
          </g>
          <Lab p={[1700, NL.y - 70]} text="too big" size={40} color={C.muted} op={ease(f, at(scene, 5, 0.5), 12)} />
        </g>
        <XMark at={[1830, 685]} size={56} opacity={ease(f, at(scene, 6, 0.6), 10)} />
      </svg>
      <Eq x={1030} y={470} start={at(scene, 5, 0.45)} size={52} op={cardDE} color={C.green} tex="\dfrac{256}{3}=85\tfrac{1}{3}" />
      <Eq x={1030} y={625} start={at(scene, 6, 0.3)} size={50} op={cardDE} color={C.red} tex="\dfrac{1}{3}\pi\cdot 6^{2}\cdot 8=96\pi" />
      <Text x={1030} y={760} w={800} size={48} weight={800} color={C.red} style={{ ...fadeUp(f, at(scene, 6, 0.65)), opacity: ease(f, at(scene, 6, 0.65), 14) * cardDE }}>
        r = 6 needs h = 6, not 8
      </Text>
    </>
  );
};

const Variant: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig h={9} fr={F9} d3={1} />
        <line x1={230} y1={440} x2={560} y2={440} stroke={C.ink} strokeWidth={5} opacity={ease(f, 20, 10)} />
        <Dot p={centre(F9)} op={ease(f, 20, 10)} />
        <Lab p={[395, 405]} text="9" op={ease(f, 26, 10)} />
      </Stage>
      <Text x={1000} y={200} w={860} size={84} weight={900} color={C.violet} style={fadeUp(f, 6)}>
        Same idea,
      </Text>
      <Text x={1000} y={310} w={860} size={84} weight={900} color={C.ink} style={fadeUp(f, 14)}>
        sphere of radius 9
      </Text>
      <Text x={1000} y={460} w={860} size={56} weight={800} color={C.primary} style={fadeUp(f, 30)}>
        Largest cone volume?
      </Text>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h = stepH(f, [[0, 9], [at(scene, 2, 0.1), 12]], 40);
  const g = geo(h, F9);
  const done = at(scene, 4, 0.97);
  const cmp = ease(f, at(scene, 5, 0), 14);
  const rowsOp = 1 - cmp;
  const mini: Fr = { cx: 1440, top: 400, R: 150, Rn: 6 };
  const mg = geo(8, mini);
  const U = 38;
  const p1 = at(scene, 1, 0.3);
  const bparts: Part[] = f < at(scene, 2, 0.05)
    ? [
        { w: 6, label: 'h/2', color: C.violet },
        { w: 6, label: 'h/2', color: C.violet },
        { w: 6, label: '18−h', color: C.primary },
      ]
    : [
        { w: 6, label: 'h/2', color: C.violet, val: '6' },
        { w: 6, label: 'h/2', color: C.violet, val: '6' },
        { w: 6, label: '18−h', color: C.primary, val: '6' },
      ];
  const sp = stepH(f, [[p1, 8], [p1 + 30, 12], [p1 + 60, 7]], 22);
  const dynParts: Part[] = [
    { w: sp / 2, label: 'h/2', color: C.violet },
    { w: sp / 2, label: 'h/2', color: C.violet },
    { w: 18 - sp, label: '18−h', color: C.primary },
  ];
  const useDyn = f < at(scene, 2, 0.05);
  return (
    <>
      <Stage>
        <Fig h={h} fr={F9} />
        <line x1={560} y1={110} x2={560} y2={g.y} stroke={C.ink} strokeWidth={4} strokeDasharray="14 10" opacity={ease(f, at(scene, 2, 0.2), 12)} />
        <Guide a={g.A} b={[935, 110]} op={cmp} />
        <Guide a={g.B} b={[935, g.y]} op={cmp} />
        <Dim a={[935, 110]} b={[935, g.y]} label="12" color={C.violet} lab={[972, 330]} op={cmp} />
        <Guide a={[560, 110]} b={[185, 110]} op={cmp} />
        <Guide a={[560, 770]} b={[185, 770]} op={cmp} />
        <Dim a={[185, 110]} b={[185, 770]} label="18" color={C.ink} lab={[128, 440]} op={cmp} />
        <Lab p={[560, 72]} text="radius 9" size={44} color={C.ink} op={cmp} />
        {/* the radius-6 sphere beside it */}
        <g opacity={cmp}>
          <Fig h={8} fr={mini} />
          <Guide a={mg.A} b={[1250, 400]} op={1} />
          <Guide a={[1440, 700]} b={[1250, 700]} op={1} />
          <Dim a={[1250, 400]} b={[1250, 700]} label="12" color={C.ink} lab={[1210, 550]} size={48} />
          <Guide a={mg.A} b={[1650, 400]} op={1} />
          <Guide a={mg.B} b={[1650, mg.y]} op={1} />
          <Dim a={[1650, 400]} b={[1650, mg.y]} label="8" color={C.violet} lab={[1695, 500]} size={48} />
          <Lab p={[1440, 745]} text="radius 6" size={44} color={C.ink} />
        </g>
        <g opacity={rowsOp}>
          <Bar x={1040} y={375} unit={U} parts={useDyn ? dynParts : bparts} valOp={ease(f, at(scene, 2, 0.4), 12)} op={ease(f, p1, 12)} />
          <Lab p={[1040 + 18 * U + 24, 415]} text="= 18" size={52} color={C.green} op={ease(f, p1 + 8, 12)} anchor="start" />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 250, top: 770, fontSize: 52, fontWeight: 900, color: C.violet, opacity: ease(f, at(scene, 2, 0.4), 12) * rowsOp }}>h = 12</div>
      <div style={{ position: 'absolute', left: 560, top: 770, fontSize: 52, fontWeight: 900, color: C.primary, opacity: ease(f, at(scene, 3, 0.35), 12) * rowsOp }}>r² = 72</div>
      <Eq y={150} start={at(scene, 0, 0.2)} size={52} op={rowsOp} tex="r^{2}=h(18-h)" />
      <Eq y={230} start={at(scene, 0, 0.6)} size={52} op={rowsOp} tex="\max\; h^{2}(18-h)" />
      <Eq y={500} start={at(scene, 2, 0.5)} size={52} op={rowsOp} color={C.violet} tex="h/2=6\;\Rightarrow\; h=12" />
      <Eq y={580} start={at(scene, 3, 0.35)} size={52} op={rowsOp} color={C.primary} tex="r^{2}=12\cdot 6=72" />
      <Eq y={660} start={at(scene, 4, 0.15)} size={52} op={rowsOp} color={C.green} tex="V=\dfrac{1}{3}\pi\cdot 72\cdot 12=288\pi" />
      <Sequence from={done} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Eq y={160} start={at(scene, 5, 0.2)} size={56} op={cmp} tex="\dfrac{8}{12}=\dfrac{12}{18}=\dfrac{2}{3}" color={C.green} />
      <Text x={1060} y={295} w={820} size={44} weight={800} color={C.green} style={{ ...fadeUp(f, at(scene, 5, 0.5)), opacity: ease(f, at(scene, 5, 0.5), 14) * cmp }}>
        two thirds of the diameter, both times
      </Text>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, at(scene, 1, 0));
  const parts: Part[] = [
    { w: 4, label: 'equal', color: C.violet, val: '4' },
    { w: 4, label: 'equal', color: C.violet, val: '4' },
    { w: 4, label: 'equal', color: C.primary, val: '4' },
  ];
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 150, width: 1600, height: 620, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * cardOut }}>
        <div style={{ position: 'absolute', left: 70, top: 50, fontSize: 44, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 130, width: 1460, fontSize: 62, fontWeight: 900, lineHeight: 1.2, ...fadeUp(f, at(scene, 0, 0.15)) }}>
          Split the product into parts with a <span style={{ color: C.violet }}>fixed sum</span>,
        </div>
        <div style={{ position: 'absolute', left: 70, top: 280, width: 1460, fontSize: 62, fontWeight: 900, lineHeight: 1.2, ...fadeUp(f, at(scene, 0, 0.55)) }}>
          then make the parts <span style={{ color: C.primary }}>equal</span>.
        </div>
      </div>
      <Stage>
        <g opacity={ease(f, at(scene, 0, 0.7), 14) * cardOut} transform="translate(708 590)">
          <Bar x={0} y={0} unit={42} parts={parts} valOp={1} />
        </g>
      </Stage>
      <SignOff start={at(scene, 1, 0.1)} text="You have got this!" />
      <Confetti x={960} y={380} start={at(scene, 1, 0.2)} seed={5} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-slice': Slice,
  'sol1-pyth': Pyth,
  'sol1-table': TableScene,
  'sol2-amgm': AmGm,
  'sol2-max': Max,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the wide cone (red) and the taller cone (green) in one sphere. No numbers, no answer.
export const Thumb: React.FC = () => {
  const fr: Fr = { cx: 340, top: 40, R: 290, Rn: 6 };
  const O = centre(fr);
  const a = geo(6, fr);
  const b = geo(8, fr);
  const tri = (g: ReturnType<typeof geo>) => `M ${g.A.join(' ')} L ${g.L.join(' ')} L ${g.B.join(' ')} Z`;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span style={{ color: C.red }}>Widest</span>, 'Wins?']}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <circle cx={O[0]} cy={O[1]} r={fr.R} fill="#fff" stroke={C.ink} strokeWidth={8} />
        <ellipse cx={O[0]} cy={O[1]} rx={fr.R} ry={fr.R * 0.212} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="14 12" />
        <path d={tri(b)} fill={C.green} fillOpacity={0.18} stroke={C.green} strokeWidth={11} strokeLinejoin="round" />
        <path d={tri(a)} fill={C.red} fillOpacity={0.12} stroke={C.red} strokeWidth={11} strokeLinejoin="round" />
      </svg>
    </ThumbFrame>
  );
};
