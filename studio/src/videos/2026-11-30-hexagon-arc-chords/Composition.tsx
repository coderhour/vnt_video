import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Check, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-hexagon-arc-chords';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (screen px, y down). Centre O, radius R = hexagon side s ----------
const rad = (d: number) => (d * Math.PI) / 180;
const O: Pt = [520, 470];
const R = 330;
const pt = (d: number, r = R): Pt => [O[0] + r * Math.cos(rad(d)), O[1] - r * Math.sin(rad(d))];
const [A, B, Cc, D, E, F] = [0, 60, 120, 180, 240, 300].map((d) => pt(d)) as Pt[];
const CORNERS: Pt[] = [A, B, Cc, D, E, F];
const PM = pt(23.86); // main P (PA = 2, PB = 3)
const PV = pt(19.79); // variant P (PA = 1, PB = 2)
const foot = (a: Pt, b: Pt, c: Pt): Pt => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const t = ((c[0] - a[0]) * dx + (c[1] - a[1]) * dy) / (dx * dx + dy * dy);
  return [a[0] + t * dx, a[1] + t * dy];
};
const H = foot(B, PM, A);
const LET_POS: Pt[] = [[885, 485], [700, 150], [330, 150], [150, 485], [330, 805], [700, 805]];
const LETTERS = 'ABCDEF';

const GREEN = C.primary;
const VIO = C.violet;
const INK = C.ink;
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const dirDeg = (a: Pt, b: Pt) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

/** Point d px from the middle of pq, on the side away from `from`. */
const away = (p: Pt, q: Pt, from: Pt, d: number): Pt => {
  const [mx, my] = mid(p, q);
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  let nx = -(q[1] - p[1]) / len;
  let ny = (q[0] - p[0]) / len;
  if ((mx - from[0]) * nx + (my - from[1]) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [mx + nx * d, my + ny * d];
};

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = INK, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = INK, r = 9, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);
const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 34 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;

const circArc = (from: number, to: number, r = R) => {
  const a = pt(from, r);
  const b = pt(to, r);
  const span = (((to - from) % 360) + 360) % 360;
  return `M ${a[0]} ${a[1]} A ${r} ${r} 0 ${span > 180 ? 1 : 0} 0 ${b[0]} ${b[1]}`;
};

const Wedge: React.FC<{ v: Pt; to1: Pt; to2: Pt; r: number; color: string; o?: number; w?: number }> = ({ v, to1, to2, r, color, o = 1, w = 7 }) => {
  if (o <= 0) return null;
  let a1 = dirDeg(v, to1);
  let a2 = dirDeg(v, to2);
  if ((((a2 - a1) % 360) + 360) % 360 > 180) [a1, a2] = [a2, a1];
  const p1: Pt = [v[0] + r * Math.cos(rad(a1)), v[1] + r * Math.sin(rad(a1))];
  const p2: Pt = [v[0] + r * Math.cos(rad(a2)), v[1] + r * Math.sin(rad(a2))];
  return <path d={`M ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 1 ${p2[0]} ${p2[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 24 }) => {
  if (o <= 0) return null;
  const n = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward);
  const d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={5} opacity={o} />;
};

const polyPts = (ps: Pt[]) => ps.map((p) => p.join(',')).join(' ');

/** Circle + hexagon + corner letters. Overlays go in children. */
const Fig: React.FC<{ hex?: number; circ?: number; letters?: number | number[]; p?: Pt; plabel?: number; children?: React.ReactNode; hexFill?: boolean }> = ({
  hex = 1,
  circ = 1,
  letters = 1,
  p = PM,
  plabel = 1,
  children,
  hexFill = true,
}) => (
  <>
    <circle cx={O[0]} cy={O[1]} r={R} fill={C.card} stroke="#c9ceda" strokeWidth={7} opacity={circ} />
    {hex > 0 && <polygon points={polyPts(CORNERS)} fill={hexFill ? 'rgba(12,194,129,0.05)' : 'none'} stroke={INK} strokeWidth={7} strokeLinejoin="round" opacity={hex} />}
    {children}
    {CORNERS.map((c, i) => {
      const lo = Array.isArray(letters) ? letters[i] : letters;
      return (
        <g key={i}>
          <Dot p={c} o={lo} r={8} />
          <Lbl p={LET_POS[i]} text={LETTERS[i]} o={lo} />
        </g>
      );
    })}
    <Dot p={p} r={10} o={plabel} />
    <Lbl p={[p[0] + 38, p[1] - 20]} text="P" size={52} o={plabel} />
  </>
);

/** PA (green), PB (violet), PD (dark) from P, with length tags. */
const Chords: React.FC<{ p?: Pt; pa?: number; pb?: number; pd?: number; tags?: [string, string] | null; pdTag?: number; hl?: number; pdW?: number; hlA?: number; hlB?: number }> = ({
  p = PM,
  pa = 1,
  pb = 1,
  pd = 1,
  tags = ['2', '3'],
  pdTag = 0,
  hl = 0,
  pdW = 9,
  hlA = 0,
  hlB = 0,
}) => {
  const ta = away(p, A, O, 36);
  const tb = away(p, B, O, 38);
  const pm = mid(p, D);
  return (
    <>
      <Seg a={p} b={D} color={INK} w={pdW + hl * 8} o={pd} />
      <Seg a={p} b={A} color={GREEN} w={11 + hlA * 8} o={pa} />
      <Seg a={p} b={B} color={VIO} w={11 + hlB * 8} o={pb} />
      {tags && <Lbl p={ta} text={tags[0]} color={GREEN} size={52} o={pa} />}
      {tags && <Lbl p={tb} text={tags[1]} color={VIO} size={52} o={pb} />}
      {pdTag > 0 && <Lbl p={[pm[0] - 40, pm[1] - 62]} text="PD = ?" size={54} o={pdTag} />}
    </>
  );
};

// ---------- panel helpers ----------
const OkMark: React.FC<{ o: number }> = ({ o }) => (
  <svg width={54} height={54} viewBox="0 0 54 54" style={{ opacity: o, flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={C.primary} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; box?: number; ok?: number; fix?: boolean }> = ({
  y,
  tex,
  start,
  x = 1000,
  size = 52,
  color = C.ink,
  out,
  box,
  ok,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (out === undefined ? 1 : 1 - ease(f, out, 10)) * (s.opacity as number);
  if (o <= 0) return null;
  const bx = box === undefined ? 0 : ease(f, box, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: s.transform, opacity: o, display: 'flex', alignItems: 'center', gap: 20 }}>
      <div style={{ border: `6px solid rgba(33,196,93,${bx})`, borderRadius: 20, padding: '4px 22px', margin: '-10px -28px', background: bx > 0 ? 'rgba(33,196,93,0.08)' : 'transparent' }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
      {ok !== undefined && <div style={{ marginLeft: 30 }}><OkMark o={ease(f, ok, 8)} /></div>}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 6;

const Chip: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; color?: string }> = ({ x, y, start, children, color = C.violet }) => {
  const f = useCurrentFrame();
  return (
    <Pill x={x} y={y} color={color} style={{ ...fadeUp(f, start), fontSize: 42, whiteSpace: 'nowrap' }}>
      {children}
    </Pill>
  );
};

// ---------- question card ----------
const CHOICES = ['6-2\\sqrt3', '6\\sqrt2', '4+3\\sqrt3', '6+2\\sqrt3', '6+3\\sqrt3'];

const QCard: React.FC<{ start?: number; size?: number; ps?: number; top?: number; hl?: number[]; good?: number; bad?: number[]; short?: boolean }> = ({ start = 0, size = 46, ps = 38, top = 90, short = false, hl = [], good, bad = [] }) => {
  const f = useCurrentFrame();
  const t = (s: string) => <Tex tex={s} size={Math.max(ps + 2, 48)} />;
  return (
    <div style={{ position: 'absolute', left: 980, top, width: 900, display: 'flex', flexDirection: 'column', gap: 22, ...fadeUp(f, start) }}>
      <div style={{ background: C.card, borderRadius: 28, padding: '26px 34px', fontSize: ps, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        {short ? (
          <>{t('PA=2')}, {t('PB=3')}, {t('PD=\\,?')}</>
        ) : (<>
        Regular hexagon {t('ABCDEF')} has its corners on a circle. Point {t('P')} is on the arc from {t('A')} to {t('B')} that contains no other corner, with {t('PA=2')} and {t('PB=3')}. The figure is not drawn to
        scale. What is {t('PD')}?
        </>)}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        {CHOICES.map((c, i) => {
          const h = hl[i] ?? 0;
          const isGood = good === i;
          const isBad = bad.includes(i);
          return (
            <div
              key={i}
              style={{
                background: isGood ? C.green : C.card,
                color: isGood ? '#fff' : INK,
                borderRadius: 18,
                padding: '8px 16px',
                fontSize: size,
                fontWeight: 800,
                border: `5px solid ${isBad ? C.red : h > 0 ? C.primary : 'transparent'}`,
                transform: `scale(${1 + 0.07 * h})`,
                boxShadow: h > 0 ? '0 6px 20px rgba(12,194,129,0.35)' : '0 4px 14px rgba(30,40,80,0.07)',
                whiteSpace: 'nowrap',
              }}
            >
              <span style={{ opacity: 0.6, fontSize: size * 0.75, marginRight: 10 }}>{'ABCDE'[i]}</span>
              <Tex tex={c} size={size + 2} color={isGood ? '#fff' : INK} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const strikeAt = at(scene, 0, 0.88);
  const sw = ease(f, strikeAt, 10);
  return (
    <>
      <Stage>
        <Fig>
          <Chords pdTag={0} />
        </Fig>
      </Stage>
      <Text x={1000} y={330} w={880} size={78} weight={900} style={fadeUp(f, 4)}>
        Hexagon in a circle
      </Text>
      <Text x={1000} y={430} w={880} size={78} weight={900} color={C.violet} style={fadeUp(f, 12)}>
        How long is PD?
      </Text>
      <div style={{ position: 'absolute', left: 330, top: 535, background: C.card, border: `6px solid ${C.red}`, borderRadius: 26, padding: '14px 36px', fontSize: 62, fontWeight: 900, color: C.red, boxShadow: '0 8px 30px rgba(239,67,67,0.18)', ...fadeUp(f, at(scene, 0, 0.25)) }}>
        <Tex tex="6-2\sqrt3\,?" size={62} color={C.red} />
        <div style={{ position: 'absolute', left: 14, top: '50%', height: 9, width: `${sw * 100}%`, maxWidth: 'calc(100% - 28px)', background: C.red, borderRadius: 6, transform: 'rotate(-4deg)' }} />
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const letterPulse = CORNERS.map((_, i) => pulse(f, at(scene, 1, 0.36 + i * 0.07), at(scene, 1, 0.36 + i * 0.07 + 0.06)));
  const circP = pulse(f, at(scene, 1, 0.86), at(scene, 1, 0.99));
  const arcP = pulse(f, at(scene, 2, 0.02), at(scene, 2, 0.4));
  const pP = pulse(f, at(scene, 2, 0.28), at(scene, 2, 0.5));
  const aP = pulse(f, at(scene, 2, 0.52), at(scene, 2, 0.7));
  const bP = pulse(f, at(scene, 2, 0.8), at(scene, 2, 0.98));
  const pdP = pulse(f, at(scene, 3, 0.45), at(scene, 3, 0.95));
  const hl = [
    pulse(f, at(scene, 4, 0.12), at(scene, 4, 0.3)),
    pulse(f, at(scene, 4, 0.42), at(scene, 4, 0.58)),
    pulse(f, at(scene, 4, 0.7), at(scene, 4, 0.95)),
    pulse(f, at(scene, 5, 0.08), at(scene, 5, 0.32)),
    pulse(f, at(scene, 5, 0.65), at(scene, 5, 0.95)),
  ];
  return (
    <>
      <QCard start={2} hl={hl} />
      <Stage>
        <Fig>
          <path d={circArc(0, 60)} fill="none" stroke={C.primary} strokeWidth={22} strokeLinecap="round" opacity={arcP * 0.9} />
          <circle cx={O[0]} cy={O[1]} r={R} fill="none" stroke={C.primary} strokeWidth={14} opacity={circP * 0.7} />
          <Chords hl={pdP} pdTag={ease(f, at(scene, 3, 0.4), 10)} hlA={aP} hlB={bP} />
          {CORNERS.map((c, i) => (
            <Ring key={i} p={c} color={C.primary} o={letterPulse[i]} />
          ))}
          <Ring p={PM} color={C.primary} o={pP} r={30} />
        </Fig>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = ease(f, at(scene, 0, 0.12), 10);
  const sideP = ease(f, at(scene, 0, 0.55), 10);
  const l2 = ease(f, at(scene, 1, 0.1), 12);
  const pd = pulse(f, at(scene, 1, 0.15), at(scene, 1, 0.9));
  return (
    <>
      <Stage>
        <Fig letters={1}>
          <Seg a={A} b={B} color={C.amber} w={14} o={sideP} />
          <Seg a={A} b={D} color={C.muted} w={6} dash="14 12" o={l2 * 0.9} />
          <Chords hlA={s1} hlB={s1} hl={pd} pdTag={ease(f, at(scene, 1, 0.1), 10)} />
          <Ring p={D} color={C.red} o={pd} />
          <Lbl p={[520, 528]} text="across from A" size={46} color={C.muted} o={l2} />
        </Fig>
      </Stage>
      <Check x={1000} y={200} start={at(scene, 0, 0.1)}>Two chords from P: 2 and 3</Check>
      <Check x={1000} y={320} start={at(scene, 0, 0.5)}>Hexagon side: unknown</Check>
      <Check x={1000} y={440} start={at(scene, 1, 0.1)}>Find PD, across from A</Check>
      <Chip x={775} y={98} start={at(scene, 0, 0.55)} color={C.amber}>
        side = ?
      </Chip>
    </>
  );
};

const makePause = (seconds: number, variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const p = variant ? PV : PM;
  const o = ease(f, at(scene, 0, 0.9), 10);
  return (
    <>
      <Stage>
        <Fig p={p}>
          <Chords p={p} tags={variant ? ['1', '2'] : ['2', '3']} pdTag={1} />
        </Fig>
      </Stage>
      {variant ? (
        <>
          <Text x={1000} y={200} w={880} size={64} weight={900}>
            Same hexagon and circle
          </Text>
          <Text x={1000} y={290} w={880} size={64} weight={900} color={GREEN}>
            PA = 1
          </Text>
          <Text x={1000} y={380} w={880} size={64} weight={900} color={VIO}>
            PB = 2
          </Text>
          <Text x={1000} y={470} w={880} size={64} weight={900}>
            PD = ?
          </Text>
          <div style={{ position: 'absolute', inset: 0, opacity: o }}>
            <Countdown scene={scene} seconds={seconds} x={1640} y={640} tick={TICK} />
          </div>
        </>
      ) : (
        <>
          <QCard short top={110} />
          <div style={{ position: 'absolute', inset: 0, opacity: o, transform: 'scale(0.8)', transformOrigin: '1430px 760px' }}>
            <Countdown scene={scene} seconds={seconds} x={1430} y={790} tick={TICK} />
          </div>
        </>
      )}
    </>
  );
};

// ---- Solution 1: angles ----
const SolAngle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rad1 = CORNERS.map((_, i) => ease(f, at(scene, 0, 0.3 + i * 0.07), 8));
  const radFade = 1 - 0.6 * ease(f, at(scene, 0, 0.92), 12);
  const t60 = ease(f, at(scene, 1, 0.45), 10);
  const band = ease(f, at(scene, 2, 0.35), 18);
  const wedge = ease(f, at(scene, 4, 0.1), 10);
  const sectors: [number, number][] = [[30, 120], [90, 240], [150, 240], [210, 120], [270, 120], [330, 120]];
  const sec = (i: number) => (i === 0 ? 1 : ease(f, at(scene, 1, 0.45 + i * 0.07), 10));
  return (
    <>
      <Stage>
        <Fig>
          {CORNERS.map((c, i) => (
            <Seg key={i} a={O} b={c} color={C.muted} w={5} dash="12 10" o={rad1[i] * radFade} />
          ))}
          <path d={circArc(60, 360)} fill="none" stroke={VIO} strokeWidth={24} opacity={band * 0.35} />
          <Chords pdW={7} />
          <Dot p={O} r={8} o={rad1[0]} />
          <Lbl p={[548, 498]} text="O" size={50} o={rad1[0]} />
          {sectors.map(([a, r], i) => (
            <Lbl key={i} p={pt(a, r)} text="60°" size={46} color={GREEN} o={t60 * sec(i)} />
          ))}
          <Lbl p={[335, 575]} text="300°" size={52} color={VIO} o={band} />
          <Wedge v={PM} to1={A} to2={B} r={66} color={VIO} o={wedge} w={9} />
          <Lbl p={[757, 426]} text="150°" size={50} color={VIO} o={wedge} />
        </Fig>
      </Stage>
      <Eq y={150} tex="360° \div 6 = 60°" start={at(scene, 1, 0.1)} />
      <Eq y={290} tex="\text{angle} = \dfrac12 \times \text{arc}" start={at(scene, 3, 0.55)} />
      <Eq y={450} tex="\angle APB = \dfrac12 \times 300° = 150°" start={at(scene, 4, 0.12)} />
    </>
  );
};

const IK = 2.0;
const TI = (p: Pt): Pt => [1650 + IK * (p[0] - PM[0]), 245 + IK * (p[1] - PM[1])];
const Inset: React.FC<{ w30: number; t2: number; t14: number }> = ({ w30, t2, t14 }) => {
  const [p, a, h] = [PM, A, H].map(TI) as Pt[];
  return (
    <g opacity={w30}>
      <polygon points={polyPts([p, a, h])} fill={GREEN} fillOpacity={0.15} />
      <Seg a={p} b={h} color={INK} w={6} />
      <Seg a={a} b={h} color={INK} w={6} />
      <Seg a={p} b={a} color={GREEN} w={10} />
      <RightMark at={h} toward={a} along={p} o={1} s={20} />
      <Wedge v={p} to1={a} to2={h} r={50} color={C.red} w={8} />
      <Seg a={[1675, 289]} b={[1752, 262]} color={C.red} w={4} />
      <Lbl p={[1800, 238]} text="30°" size={50} color={C.red} />
      <Lbl p={[p[0] - 30, p[1] - 22]} text="P" size={50} />
      <Lbl p={[a[0] + 26, a[1] + 26]} text="A" size={50} />
      <Lbl p={[h[0] + 38, h[1] - 6]} text="H" size={50} />
      <Lbl p={[p[0] - 50, mid(p, a)[1]]} text="2" color={GREEN} size={50} o={t2} />
      <Lbl p={away(a, h, p, 38)} text="1" color={GREEN} size={50} o={t14} />
      <Lbl p={away(p, h, a, 40)} text="√3" color={GREEN} size={50} o={t14} />
    </g>
  );
};

const SolAB: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ext = ease(f, at(scene, 0, 0.35), 16);
  const ah = ease(f, at(scene, 0, 0.62), 12);
  const hh = ease(f, at(scene, 0, 0.8), 10);
  const w30 = ease(f, at(scene, 1, 0.1), 10);
  const tri = ease(f, at(scene, 2, 0.3), 14);
  const t14 = ease(f, at(scene, 3, 0.2), 10);
    const br = ease(f, at(scene, 4, 0.2), 14);
  const tri2 = ease(f, at(scene, 4, 0.5), 14);
  const Hx: Pt = [P_X(ext), P_Y(ext)];
  const ta = away(PM, A, O, 36);
  const nB: Pt = [0.743, -0.669];
  const off = 72;
  const b1: Pt = [B[0] + nB[0] * off, B[1] + nB[1] * off];
  const h1: Pt = [H[0] + nB[0] * off, H[1] + nB[1] * off];
  return (
    <>
      <Stage>
        <Fig>
          <polygon points={polyPts([PM, A, H])} fill={GREEN} fillOpacity={0.2 * tri} />
          <polygon points={polyPts([B, A, H])} fill={VIO} fillOpacity={0.12 * tri2} />
          <Chords pdW={7} pd={0.5} tags={null} />
          <Lbl p={[ta[0] - 62, ta[1] - 26]} text="2" color={GREEN} size={52} />
          <Lbl p={away(PM, B, O, 38)} text="3" color={VIO} size={52} />
          <Seg a={PM} b={Hx} color={C.muted} w={7} dash="14 10" o={ext} />
          <Seg a={A} b={H} color={C.muted} w={7} dash="14 10" o={ah} />
          <RightMark at={H} toward={A} along={PM} o={hh} />
          <Dot p={H} r={8} o={hh} />
          <Lbl p={[945, 418]} text="H" size={52} o={hh} />
          <Wedge v={PM} to1={A} to2={H} r={46} color={C.red} o={w30} w={8} />
          <Inset w30={w30} t2={ease(f, at(scene, 2, 0.3), 10)} t14={t14} />
          <g opacity={br}>
            <Seg a={b1} b={h1} color={VIO} w={7} />
            <Seg a={B} b={b1} color={VIO} w={4} />
            <Seg a={H} b={h1} color={VIO} w={4} />
            <Lbl p={[mid(b1, h1)[0] + 50, mid(b1, h1)[1] - 36]} text="3 + √3" color={VIO} size={48} />
          </g>
        </Fig>
      </Stage>
      <Eq y={140} tex="180° - 150° = 30°" start={at(scene, 1, 0.45)} />
      <Chip x={1560} y={118} start={at(scene, 2, 0.45)}>
        30-60-90
      </Chip>
      <Eq y={250} tex="AH = 1,\;\; PH = \sqrt3" start={at(scene, 3, 0.7)} />
      <Eq y={360} tex="BH = 3 + \sqrt3" start={at(scene, 4, 0.35)} />
      <Eq y={470} tex="AB^2 = 1^2 + (3+\sqrt3)^2" start={at(scene, 5, 0.45)} />
      <Eq y={580} tex="(3+\sqrt3)^2 = 9 + 6\sqrt3 + 3" start={at(scene, 6, 0.4)} />
      <Eq y={690} tex="AB^2 = 13 + 6\sqrt3" start={at(scene, 7, 0.45)} box={at(scene, 7, 0.85)} />
    </>
  );
};
// the extension P -> H grows from P toward H
const P_X = (t: number) => PM[0] + (H[0] - PM[0]) * t;
const P_Y = (t: number) => PM[1] + (H[1] - PM[1]) * t;

const SolPD: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rads = CORNERS.map((_, i) => ease(f, at(scene, 0, 0.35 + i * 0.07), 8));
  const tint = ease(f, at(scene, 0, 0.75), 14);
  const diam = ease(f, at(scene, 1, 0.15), 12);
  const tags = ease(f, at(scene, 1, 0.45), 10);
  const tri = ease(f, at(scene, 3, 0.2), 14);
  const rt = ease(f, at(scene, 3, 0.55), 10);
  const semi = ease(f, at(scene, 4, 0.25), 16);
  const clearA = at(scene, 7, 0.05);
  return (
    <>
      <Stage>
        <Fig>
          {CORNERS.map((c, i) => (
            <polygon key={i} points={polyPts([O, c, CORNERS[(i + 1) % 6]])} fill={i % 2 ? VIO : GREEN} fillOpacity={0.13 * tint} />
          ))}
          {CORNERS.map((c, i) => (
            <Seg key={i} a={O} b={c} color={C.muted} w={5} dash="12 10" o={rads[i] * 0.7} />
          ))}
          <polygon points={polyPts([PM, A, D])} fill={C.amber} fillOpacity={0.14 * tri} />
          <path d={`${circArc(180, 360)} Z`} fill={VIO} fillOpacity={0.2 * semi} />
          <Seg a={D} b={A} color={C.amber} w={11} o={diam} />
          <Chords tags={['2', '3']} />
          <Dot p={O} r={8} o={rads[0]} />
          <Lbl p={[355, 507]} text="s" size={52} color={GREEN} o={tags} />
          <Lbl p={[685, 507]} text="s" size={52} color={GREEN} o={tags} />
          <RightMark at={PM} toward={A} along={D} o={rt} s={30} />
          <Lbl p={[520, 655]} text="180°" size={52} color={VIO} o={semi} />
        </Fig>
      </Stage>
      <Eq y={120} tex="AB^2 = 13 + 6\sqrt3" start={0} out={clearA} />
      <Eq y={225} tex="AD = 2\,AB" start={at(scene, 1, 0.5)} out={clearA} />
      <Eq y={330} tex="AD^2 = 4\,AB^2 = 52 + 24\sqrt3" start={at(scene, 2, 0.55)} out={clearA} />
      <Eq y={435} tex="\text{half of } 180° = 90°" start={at(scene, 4, 0.4)} out={clearA} />
      <Eq y={600} tex="PD^2 = AD^2 - PA^2" start={at(scene, 5, 0.5)} />
      <Eq y={705} tex="= 52 + 24\sqrt3 - 4 = 48 + 24\sqrt3" start={at(scene, 6, 0.5)} />
      <Eq y={120} tex="(6 + 2\sqrt3)^2 = \; ?" start={at(scene, 7, 0.5)} />
      <Eq y={220} tex="= 36 + 24\sqrt3 + 12 = 48 + 24\sqrt3" size={46} start={at(scene, 8, 0.15)} ok={at(scene, 8, 0.85)} />
      <Eq y={330} tex="PD = 6 + 2\sqrt3" start={at(scene, 9, 0.35)} box={at(scene, 9, 0.8)} />
      <ChoiceD scene={scene} />
      <Chime start={endOf(scene, 9)} />
    </>
  );
};

const ChoiceD: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const s = at(scene, 9, 0.8);
  const o = ease(f, s, 10);
  return (
    <div style={{ position: 'absolute', left: 1000, top: 440, opacity: o, transform: `scale(${0.9 + 0.1 * o})`, transformOrigin: 'left center', background: C.green, color: '#fff', borderRadius: 22, padding: '10px 30px', fontSize: 52, fontWeight: 900, display: 'flex', gap: 18, alignItems: 'center' }}>
      <span style={{ opacity: 0.8 }}>✓ Choice D</span>
      <Tex tex="6+2\sqrt3" size={54} color="#fff" />
    </div>
  );
};

// ---- Solution 2: Ptolemy ----
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fade = ease(f, at(scene, 0, 0.3), 14);
  const quad = ease(f, at(scene, 0, 0.45), 16);
  const diag = ease(f, at(scene, 3, 0.15), 14);
  const pair = ease(f, at(scene, 3, 0.55), 14);
  const t5 = ease(f, at(scene, 4, 0.3), 10);
  const rt = ease(f, at(scene, 5, 0.3), 10);
  const bd = ease(f, at(scene, 5, 0.55), 10);
  const lets = [1 - 0.15 * fade, 1 - 0.15 * fade, 1 - 0.75 * fade, 1 - 0.15 * fade, 1 - 0.75 * fade, 1 - 0.75 * fade];
  const sABpos: Pt = [772, 420];
  const bdPos: Pt = away(B, D, O, 52);
  return (
    <>
      <Stage>
        <Fig hex={1 - 0.8 * fade} letters={[lets[0], lets[1], lets[2], lets[3], lets[4], lets[5]]} hexFill={false}>
          <polygon points={polyPts([A, PM, B, D])} fill={C.amber} fillOpacity={0.1 * quad} stroke={INK} strokeWidth={9} strokeLinejoin="round" opacity={quad} />
          <Seg a={PM} b={A} color={GREEN} w={13} o={quad} />
          <Seg a={B} b={D} color={GREEN} w={13} o={Math.max(0, pair)} />
          <Seg a={PM} b={B} color={VIO} w={13} o={quad} />
          <Seg a={D} b={A} color={VIO} w={13} o={Math.max(0, pair)} />
          <Seg a={A} b={B} color={C.blue} w={8} dash="14 10" o={diag} />
          <Seg a={PM} b={D} color={C.blue} w={8} dash="14 10" o={diag} />
          {[A, PM, B, D].map((c, i) => (
            <Dot key={i} p={c} r={12} o={quad} />
          ))}
          <Lbl p={away(PM, A, O, 36)} text="2" color={GREEN} size={52} />
          <Lbl p={away(PM, B, O, 38)} text="3" color={VIO} size={52} />
          <Lbl p={sABpos} text="s" size={52} color={C.blue} o={t5} />
          <Lbl p={[520, 520]} text="2s" size={52} color={VIO} o={t5} />
          <RightMark at={B} toward={A} along={D} o={rt} s={28} />
          <Lbl p={bdPos} text="s√3" size={50} color={GREEN} o={bd} />
        </Fig>
      </Stage>
      <Chip x={1000} y={120} start={at(scene, 1, 0.5)}>
        Ptolemy's theorem
      </Chip>
      <Eq y={225} tex="d_1\,d_2 = (\text{opp})(\text{opp}) + (\text{opp})(\text{opp})" start={at(scene, 2, 0.5)} size={46} />
      <Eq y={330} tex="AB \cdot PD = {\color{#0cc281}PA \cdot BD} + {\color{#7b61ff}PB \cdot AD}" start={at(scene, 3, 0.5)} size={50} />
      <Eq y={430} tex="BD^2 = (2s)^2 - s^2 = 3s^2" start={at(scene, 5, 0.6)} />
      <Eq y={535} tex="s \cdot PD = 2 \cdot s\sqrt3 + 3 \cdot 2s" start={at(scene, 6, 0.45)} />
      <Eq y={640} tex="\cancel{s} \cdot PD = 2 \cdot \cancel{s}\sqrt3 + 3 \cdot 2\cancel{s}" start={at(scene, 7, 0.4)} size={50} />
      <Eq y={745} tex="PD = 2\sqrt3 + 6" start={at(scene, 8, 0.2)} box={endOf(scene, 8) - 6} />
      <Chip x={1000} y={120} start={at(scene, 9, 0.5)} color={C.primary}>
        4 points on a circle + lengths → Ptolemy
      </Chip>
      <Chime start={endOf(scene, 8)} />
    </>
  );
};

// ---- traps ----
const TrapCard: React.FC<{ title: string; tex: string; show: number; hide: number; rows: { tex: string; start: number; color?: string }[] }> = ({ title, tex, show, hide, rows }) => {
  const f = useCurrentFrame();
  const o = ease(f, show, 12) * (1 - ease(f, hide, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 980, top: 130, width: 880, opacity: o, background: C.card, border: `6px solid ${C.red}`, borderRadius: 30, padding: '24px 34px 34px', boxShadow: '0 10px 34px rgba(239,67,67,0.16)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 14, fontSize: 48, fontWeight: 900, color: C.red }}>
        <span>✗ {title}</span>
        <Tex tex={tex} size={54} color={C.red} />
      </div>
      {rows.map((r, i) => (
        <div key={i} style={{ ...fadeUp(f, r.start), marginTop: 22, whiteSpace: 'nowrap' }}>
          <Tex tex={r.tex} size={50} color={r.color ?? INK} />
        </div>
      ))}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = ease(f, at(scene, 1, 0.05), 12) * (1 - ease(f, at(scene, 2, 0), 10));
  const band = ease(f, at(scene, 1, 0.15), 16) * (1 - ease(f, at(scene, 2, 0), 10));
  const c5 = ease(f, at(scene, 4, 0.1), 14) * (1 - ease(f, at(scene, 5, 0), 10));
  const geom = ease(f, at(scene, 3, 0.2), 10) * (1 - ease(f, at(scene, 5, 0), 10));
  return (
    <>
      <Stage>
        <Fig>
          <path d={circArc(60, 360)} fill="none" stroke={VIO} strokeWidth={24} opacity={band * 0.35} />
          <polygon points={polyPts([PM, A, D])} fill={C.amber} fillOpacity={0.14 * c5} />
          <Chords pdW={7 + 4 * c5} hlA={c5} />
          <Wedge v={PM} to1={A} to2={B} r={66} color={C.green} o={l2} w={9} />
          <Lbl p={[757, 426]} text="150°" size={50} color={C.green} o={l2} />
          <Lbl p={[335, 575]} text="300°" size={52} color={VIO} o={band} />
          <RightMark at={PM} toward={A} along={D} o={c5} s={30} />
          <Seg a={D} b={A} color={C.amber} w={11} o={c5} />
          <Lbl p={[520, 440]} text="AD" size={44} color={C.amber} o={c5} />
        </Fig>
      </Stage>
      <TrapCard
        title="Choice A"
        tex="6-2\sqrt3"
        show={0}
        hide={at(scene, 2, 0)}
        rows={[
          { tex: '\\angle APB = 30°', start: at(scene, 0, 0.55), color: C.red },
          { tex: 'AB^2 = 13 - 6\\sqrt3', start: at(scene, 0, 0.75) },
          { tex: 'PD^2 = 48 - 24\\sqrt3', start: at(scene, 0, 0.92) },
        ]}
      />
      <TrapCard
        title="Choice B"
        tex="6\sqrt2"
        show={at(scene, 2, 0)}
        hide={at(scene, 3, 0)}
        rows={[
          { tex: '\\angle APB = 120°', start: at(scene, 2, 0.55), color: C.red },
          { tex: 'AB^2 = 4 + 9 + 6 = 19', start: at(scene, 2, 0.7) },
          { tex: 'PD^2 = 4 \\cdot 19 - 4 = 72', start: at(scene, 2, 0.86) },
        ]}
      />
      <TrapCard
        title="Choice C"
        tex="4+3\sqrt3"
        show={at(scene, 3, 0)}
        hide={at(scene, 5, 0)}
        rows={[
          { tex: 'PD^2 = 4AB^2 - {\\color{#ef4343}3^2}', start: at(scene, 3, 0.5) },
          { tex: '= 43 + 24\\sqrt3', start: at(scene, 3, 0.8) },
          { tex: 'PD^2 = AD^2 - {\\color{#0cc281}PA^2}', start: at(scene, 4, 0.5), color: INK },
        ]}
      />
      <TrapCard
        title="Choice E"
        tex="6+3\sqrt3"
        show={at(scene, 5, 0)}
        hide={scene.frames + 20}
        rows={[
          { tex: 's \\cdot PD = {\\color{#ef4343}3} \\cdot s\\sqrt3 + 3 \\cdot 2s', start: at(scene, 5, 0.5) },
          { tex: '\\text{first product: } PA = {\\color{#0cc281}2}', start: at(scene, 5, 0.8) },
        ]}
      />
      <span style={{ display: 'none' }}>{geom}</span>
    </>
  );
};

// ---- variant ----
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pd = pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.9));
  return (
    <>
      <Stage>
        <Fig p={PV}>
          <Chords p={PV} tags={['1', '2']} hl={pd} pdTag={ease(f, at(scene, 1, 0.05), 10)} />
        </Fig>
      </Stage>
      <Text x={1000} y={200} w={880} size={64} weight={900} style={fadeUp(f, at(scene, 0, 0.3))}>
        Same hexagon and circle
      </Text>
      <Text x={1000} y={300} w={880} size={64} weight={900} color={GREEN} style={fadeUp(f, at(scene, 0, 0.55))}>
        PA = 1
      </Text>
      <Text x={1000} y={400} w={880} size={64} weight={900} color={VIO} style={fadeUp(f, at(scene, 0, 0.75))}>
        PB = 2
      </Text>
      <Text x={1000} y={500} w={880} size={64} weight={900} style={fadeUp(f, at(scene, 1, 0.05))}>
        PD = ?
      </Text>
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const quad = ease(f, at(scene, 0, 0.2), 16);
  return (
    <>
      <Stage>
        <Fig p={PV} hexFill={false}>
          <polygon points={polyPts([A, PV, B, D])} fill={C.amber} fillOpacity={0.1 * quad} stroke={INK} strokeWidth={9} strokeLinejoin="round" opacity={quad} />
          <Chords p={PV} tags={['1', '2']} pd={0.9} />
          {[A, PV, B, D].map((c, i) => (
            <Dot key={i} p={c} r={12} o={quad} />
          ))}
        </Fig>
      </Stage>
      <Eq y={140} tex="s \cdot PD = 1 \cdot s\sqrt3 + 2 \cdot 2s" start={at(scene, 0, 0.5)} />
      <Eq y={250} tex="PD = \sqrt3 + 4" start={at(scene, 1, 0.25)} box={endOf(scene, 1) - 6} />
      <Eq y={400} tex="AB^2 = 5 + 2\sqrt3" start={at(scene, 2, 0.6)} />
      <Eq y={500} tex="PD^2 = 4(5 + 2\sqrt3) - 1^2" start={at(scene, 3, 0.55)} />
      <Eq y={600} tex="= 19 + 8\sqrt3" start={at(scene, 3, 0.8)} />
      <Eq y={720} tex="(4+\sqrt3)^2 = 16 + 8\sqrt3 + 3" start={at(scene, 4, 0.4)} ok={at(scene, 4, 0.85)} />
      <Chime start={endOf(scene, 1)} />
    </>
  );
};

// ---- recap ----
const MiniCircle: React.FC<{ c: Pt; r: number; children?: React.ReactNode; o: number }> = ({ c, r, children, o }) => (
  <g opacity={o}>
    <circle cx={c[0]} cy={c[1]} r={r} fill={C.card} stroke="#c9ceda" strokeWidth={7} />
    {children}
  </g>
);

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r = 190;
  const c1: Pt = [480, 440];
  const c2: Pt = [1380, 440];
  const on = (c: Pt, d: number): Pt => [c[0] + r * Math.cos(rad(d)), c[1] - r * Math.sin(rad(d))];
  const o1 = ease(f, 6, 14);
  const o2 = ease(f, at(scene, 1, 0.05), 14);
  const q1 = on(c1, 90);
  const a1 = on(c1, 215);
  const b1 = on(c1, 325);
  const q2 = on(c2, 65);
  const a2 = on(c2, 0);
  const b2 = on(c2, 180);
  return (
    <>
      <Stage>
        <MiniCircle c={c1} r={r} o={o1}>
          <path d={`M ${a1[0]} ${a1[1]} A ${r} ${r} 0 0 0 ${b1[0]} ${b1[1]}`} fill="none" stroke={VIO} strokeWidth={22} opacity={0.5} />
          <Seg a={q1} b={a1} color={GREEN} w={10} />
          <Seg a={q1} b={b1} color={GREEN} w={10} />
          <Wedge v={q1} to1={a1} to2={b1} r={60} color={GREEN} w={9} />
          <Dot p={q1} r={10} />
          <Dot p={a1} r={10} />
          <Dot p={b1} r={10} />
          <Lbl p={[c1[0], c1[1] + 125]} text="arc" size={50} color={VIO} />
          <Lbl p={[q1[0], q1[1] + 215]} text="angle" size={50} color={GREEN} />
        </MiniCircle>
        <MiniCircle c={c2} r={r} o={o2}>
          <Seg a={a2} b={b2} color={C.amber} w={10} />
          <Seg a={q2} b={a2} color={GREEN} w={10} />
          <Seg a={q2} b={b2} color={GREEN} w={10} />
          <RightMark at={q2} toward={a2} along={b2} o={1} s={30} />
          <Dot p={q2} r={10} />
          <Dot p={a2} r={10} />
          <Dot p={b2} r={10} />
          <Lbl p={[c2[0], c2[1] + 50]} text="diameter" size={50} color={C.amber} />
        </MiniCircle>
      </Stage>
      <div style={{ position: 'absolute', left: 190, top: 700, width: 580, textAlign: 'center', ...fadeUp(f, at(scene, 0, 0.55)) }}>
        <Tex tex="\text{angle} = \dfrac12 \times \text{arc}" size={52} />
      </div>
      <div style={{ position: 'absolute', left: 1090, top: 700, width: 580, textAlign: 'center', ...fadeUp(f, at(scene, 1, 0.5)) }}>
        <Tex tex="\text{on a diameter} \Rightarrow 90°" size={52} />
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, false),
  'sol1-angle': SolAngle,
  'sol1-ab': SolAB,
  'sol1-pd': SolPD,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, true),
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 30-degree trap on the figure, no answer, no 150, no 90.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think it’s', <span style={{ color: C.red }}>30°?</span>]}>
    <svg viewBox="100 90 1030 780" style={{ width: '100%', height: '100%' }}>
      <circle cx={O[0]} cy={O[1]} r={R} fill={C.card} stroke="#c9ceda" strokeWidth={9} />
      <polygon points={polyPts(CORNERS)} fill="rgba(12,194,129,0.05)" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <Seg a={PM} b={D} color={INK} w={14} />
      <Seg a={PM} b={A} color={GREEN} w={20} />
      <Seg a={PM} b={B} color={VIO} w={20} />
      <Wedge v={PM} to1={A} to2={B} r={60} color={C.red} w={12} />
      <Dot p={PM} r={14} />
      <Lbl p={away(PM, A, O, 48)} text="2" color={GREEN} size={80} />
      <Lbl p={away(PM, B, O, 52)} text="3" color={VIO} size={80} />
      <Lbl p={[mid(PM, D)[0] - 30, mid(PM, D)[1] - 70]} text="PD = ?" size={84} />
      <Lbl p={[985, 350]} text="30°?" size={88} color={C.red} />
      {CORNERS.map((c, i) => (
        <Lbl key={i} p={LET_POS[i]} text={LETTERS[i]} size={72} />
      ))}
      <Lbl p={[PM[0] + 8, PM[1] - 62]} text="P" size={72} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
