import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-box-216-twice';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PU = '#7b61ff'; // a
const BL = '#3c83f6'; // b
const AM = '#f59f0a'; // c
const GR = '#0cc281'; // tie / sum T
const RD = '#ef4343';
const GC = { a: PU, b: BL, c: AM };
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const A_ = cl(PU, 'a');
const B_ = cl(BL, 'b');
const C_ = cl(AM, 'c');
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));

// ---------- the box (Figure X): a = bottom front edge, c = left front edge, b = depth ----------
type G3 = { a?: number; b?: number; c?: number };
type BoxP = {
  fx: number; fy: number; w: number; h: number; dx: number; dy: number;
  o?: number; col?: number; hl?: G3; lab?: { a?: string; b?: string; c?: string }; labSize?: number;
  vol?: number; faces?: number; mono?: string; sw?: number; labCol?: string;
};
const Box3D: React.FC<BoxP> = ({ fx, fy, w, h, dx, dy, o = 1, col = 0, hl = {}, lab, labSize = 56, vol = 0, faces = 0, mono, sw = 7, labCol }) => {
  if (o <= 0) return null;
  const FTL: Pt = [fx, fy], FTR: Pt = [fx + w, fy], FBL: Pt = [fx, fy + h], FBR: Pt = [fx + w, fy + h];
  const BTL: Pt = [fx + dx, fy + dy], BTR: Pt = [fx + w + dx, fy + dy], BBL: Pt = [fx + dx, fy + h + dy], BBR: Pt = [fx + w + dx, fy + h + dy];
  const E: [keyof G3, Pt, Pt, boolean][] = [
    ['a', FTL, FTR, false], ['a', FBL, FBR, false], ['a', BTL, BTR, false], ['a', BBL, BBR, true],
    ['b', FTL, BTL, false], ['b', FTR, BTR, false], ['b', FBR, BBR, false], ['b', FBL, BBL, true],
    ['c', FTL, FBL, false], ['c', FTR, FBR, false], ['c', BTR, BBR, false], ['c', BTL, BBL, true],
  ];
  const poly = (ps: Pt[]) => ps.map((p) => p.join(',')).join(' ');
  const colOf = (g: keyof G3) => (mono ?? (col > 0.5 || (hl[g] ?? 0) > 0.05 ? GC[g] : C.ink));
  const lp: Record<string, Pt> = { a: [fx + w / 2, fy + h + 46], c: [fx - 44, fy + h / 2], b: [fx + w + dx / 2 + 42, fy + h + dy / 2 + 26] };
  return (
    <g opacity={o}>
      {vol > 0 && <polygon points={poly([FTL, BTL, BTR, BBR, FBR, FBL])} fill={PU} opacity={0.16 * vol} />}
      {faces > 0 && (
        <>
          <polygon points={poly([FTL, FTR, FBR, FBL])} fill={AM} opacity={0.4 * faces} />
          <polygon points={poly([FTL, BTL, BTR, FTR])} fill={GR} opacity={0.4 * faces} />
          <polygon points={poly([FTR, BTR, BBR, FBR])} fill={BL} opacity={0.4 * faces} />
        </>
      )}
      {E.map(([g, p, q, hid], i) => hid && <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={colOf(g)} strokeWidth={sw - 2} strokeDasharray="12 10" strokeLinecap="round" opacity={0.7} />)}
      {E.map(([g, p, q, hid], i) => !hid && <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={colOf(g)} strokeWidth={sw + 6 * (hl[g] ?? 0)} strokeLinecap="round" />)}
      {lab &&
        (['a', 'b', 'c'] as const).map((g) =>
          lab[g] ? (
            <text key={g} x={lp[g][0]} y={lp[g][1]} fill={labCol ?? (col > 0.5 || (hl[g] ?? 0) > 0.05 ? GC[g] : C.ink)} fontFamily={NUNITO} fontWeight={900} fontSize={labSize * (1 + 0.35 * (hl[g] ?? 0))} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
              {lab[g]}
            </text>
          ) : null,
        )}
    </g>
  );
};

const X0 = { fx: 300, fy: 400, w: 520, h: 320, dx: 190, dy: -130 }; // Figure X
const CUBE = { fx: 200, fy: 305, w: 310, h: 310, dx: 136, dy: -94 };

const NTS: React.FC<{ x?: number; y?: number; o?: number }> = ({ x = 300, y = 205, o = 1 }) => (
  <Pill x={x} y={y} color={C.muted} style={{ fontSize: 34, padding: '6px 22px', opacity: o }}>
    not drawn to scale
  </Pill>
);

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1120, size = 52, color = C.ink, out }) => {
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

const Card: React.FC<{ x: number; y: number; w: number; start: number; out?: number; color?: string; children: React.ReactNode; size?: number; pad?: string }> = ({ x, y, w, start, out, color = C.ink, children, size = 52, pad = '14px 30px' }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 24, padding: pad, fontSize: size, fontWeight: 800, color, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', ...s, opacity: o }}>
      {children}
    </div>
  );
};

/** Condition strip under the chapter pill: the two facts we found. */
const Strip: React.FC<{ start: number; out?: number }> = ({ start, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 640, top: 104, display: 'flex', gap: 24, opacity: o, transform: `translateY(${(1 - o) * -16}px)` }}>
      {['abc = 216', 'ab + bc + ca = 108'].map((t) => (
        <div key={t} style={{ background: C.card, borderRadius: 20, padding: '4px 26px', border: `4px solid ${GR}`, boxShadow: '0 4px 16px rgba(30,40,80,0.08)' }}>
          <Tex tex={t} size={48} />
        </div>
      ))}
    </div>
  );
};

const Dashed: React.FC<{ x: number; y: number; w: number; h: number; start: number; out?: number }> = ({ x, y, w, h, start, out }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${GR}`, borderRadius: 20, opacity: ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10)) }} />;
};

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; out?: number }> = ({ x, y, ok, start, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.primary : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** Big "72 · D" style chip with a chime at the end of the line. */
const Chip: React.FC<{ x: number; y: number; start: number; chime: number; children: React.ReactNode }> = ({ x, y, start, chime, children }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  return (
    <>
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: C.green, color: '#fff', borderRadius: 36, padding: '12px 44px', fontSize: 100, fontWeight: 900, transform: `scale(${0.6 + 0.4 * s})`, opacity: s, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
          {children}
        </div>
      )}
    </>
  );
};

const CHOICES = ['54', '60', '66', '72', '78'];
const ChoiceRow: React.FC<{ x: number; y: number; lit?: (i: number) => number; start?: number }> = ({ x, y, lit, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const l = lit ? pulse(f, lit(i), lit(i) + 22) : 0;
        return (
          <div key={c} style={{ background: C.card, borderRadius: 18, padding: '12px 24px', fontSize: 46, fontWeight: 800, border: `5px solid ${l > 0.05 ? C.violet : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.08 * l})` }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QTEXT = (
  <>
    A box has <b>volume 216</b> and <b>surface area 216</b>. What is the total length of its 12 edges?
  </>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = (i: number) => pulse(f, at(scene, 0, 0.1 + 0.2 * i), at(scene, 0, 0.1 + 0.2 * i + 0.2));
  return (
    <>
      <Stage>
        <Box3D {...X0} lab={{ a: '?', b: '?', c: '?' }} hl={{ a: q(0), b: q(1), c: q(2) }} labSize={72} />
      </Stage>
      <NTS />
      <Card x={1150} y={280} w={640} start={at(scene, 0, 0.45)} size={58}>volume 216</Card>
      <Card x={1150} y={420} w={640} start={at(scene, 0, 0.7)} size={58}>surface area 216</Card>
      <Pill x={1150} y={590} color={C.violet} style={{ ...fadeUp(f, at(scene, 1, 0.05)), fontSize: 46 }}>3 unknowns, 2 clues</Pill>
      <div style={{ position: 'absolute', left: 1150, top: 680, fontSize: 96, fontWeight: 900, color: GR, transform: `scale(${0.5 + 0.5 * ease(f, at(scene, 1, 0.45), 10)})`, opacity: ease(f, at(scene, 1, 0.45), 10), transformOrigin: 'left center' }}>1 answer</div>
    </>
  );
};

const QBOX = { fx: 1190, fy: 500, w: 380, h: 240, dx: 140, dy: -95 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 170, width: 1000, background: C.card, borderRadius: 32, padding: '36px 46px', fontSize: 52, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        A box has <Mark on={at(scene, 0, 0.3)}>volume 216</Mark> and <Mark on={at(scene, 0, 0.7)}>surface area 216</Mark>. What is{' '}
        <Mark on={at(scene, 1, 0.3)}>the total length of its 12 edges</Mark>?
      </div>
      <ChoiceRow x={90} y={600} lit={(i) => at(scene, 2, 0.28 + 0.12 * i)} />
      <Stage>
        <Box3D {...QBOX} lab={{ a: '?', b: '?', c: '?' }} labSize={60} />
      </Stage>
      <NTS x={1190} y={300} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const B = { fx: 300, fy: 400, w: 460, h: 280, dx: 170, dy: -110 };
  const vol = ease(f, at(scene, 0, 0.1), 20) * (1 - ease(f, at(scene, 0, 0.5), 10));
  const fa = pulse(f, at(scene, 0, 0.55), at(scene, 0, 0.95));
  const peel = (i: number) => ease(f, at(scene, 1, 0.45 + 0.04 * i), 14);
  return (
    <>
      <Stage>
        <Box3D {...B} vol={vol} faces={fa} />
        {Array.from({ length: 12 }, (_, i) => {
          const g = i % 3;
          const p = peel(i);
          const x = 300 + i * 118;
          return <rect key={i} x={x} y={800 - (1 - p) * 120} width={104} height={22} rx={11} fill={['#7b61ff', '#3c83f6', '#f59f0a'][g]} opacity={p} />;
        })}
      </Stage>
      <NTS y={205} />
      <Card x={1060} y={250} w={780} start={at(scene, 0, 0.1)} size={50}>volume: the space inside</Card>
      <Card x={1060} y={370} w={780} start={at(scene, 0, 0.55)} size={50}>surface area: all 6 faces</Card>
      <Pill x={1060} y={500} color={C.violet} style={{ ...fadeUp(f, at(scene, 1, 0.1)), fontSize: 40 }}>edges can be any positive numbers</Pill>
      <Text x={1060} y={690} w={760} size={56} weight={900} color={C.ink} style={fadeUp(f, at(scene, 1, 0.7))}>total = ?</Text>
    </>
  );
};

const TryScene: React.FC<{ scene: Scene; prompt: React.ReactNode; below?: React.ReactNode; fig?: boolean }> = ({ scene, prompt, below, fig }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 170, width: 1000, background: C.card, borderRadius: 32, padding: '36px 46px', fontSize: 52, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>{prompt}</div>
      {below}
      {fig && (
        <Stage>
          <Box3D {...QBOX} lab={{ a: '?', b: '?', c: '?' }} labSize={60} />
        </Stage>
      )}
      <Countdown scene={scene} seconds={5} x={1480} y={420} tick={TICK} />
    </>
  );
};
const Try1: SceneComponent = ({ scene }) => <TryScene scene={scene} prompt={QTEXT} below={<ChoiceRow x={90} y={600} />} />;

const SetupS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lab = ease(f, at(scene, 0, 0.1), 10);
  const hl = (i: number) => pulse(f, at(scene, 0, 0.3 + 0.2 * i), at(scene, 0, 0.3 + 0.2 * i + 0.18));
  const pair = (i: number) => pulse(f, at(scene, 3, 0.12 + 0.2 * i), at(scene, 3, 0.12 + 0.2 * i + 0.2));
  const faces = Math.max(pair(0), pair(1), pair(2));
  return (
    <>
      <Stage>
        <Box3D {...X0} lab={lab > 0.5 ? { a: 'a', b: 'b', c: 'c' } : { a: '?', b: '?', c: '?' }} col={ease(f, at(scene, 0, 0.2), 6)} hl={{ a: hl(0), b: hl(1), c: hl(2) }} faces={faces * 0.8} />
      </Stage>
      <NTS />
      <Pill x={1120} y={215} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.7)), fontSize: 40 }}>4 edges of each length</Pill>
      <Eq y={300} start={at(scene, 1, 0.2)} tex={`\\text{edge total} = 4(${A_} + ${B_} + ${C_})`} />
      <Eq y={400} start={at(scene, 2, 0.3)} tex={`${A_}${B_}${C_} = 216`} />
      <Eq y={500} start={at(scene, 3, 0.1)} tex={`2(${A_}${B_} + ${B_}${C_} + ${C_}${A_}) = 216`} />
      <Eq y={600} start={at(scene, 3, 0.45)} tex={`${A_}${B_} + ${B_}${C_} + ${C_}${A_} = 108`} />
      <Text x={1120} y={700} w={760} size={40} weight={800} color={C.muted} style={fadeUp(f, at(scene, 3, 0.15))}>front + back, top + bottom, left + right</Text>
      <Strip start={at(scene, 3, 0.7)} />
    </>
  );
};

const CubeS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = ease(f, at(scene, 2, 0.05), 12) * (1 - ease(f, at(scene, 4, 0.02), 10));
  const TB = { fx: 960, fy: 290, w: 486, h: 324, dx: 92, dy: -64 };
  const sil = ease(f, at(scene, 4, 0.05), 12);
  const shapes = [
    { w: 130, h: 250, dx: 40, dy: -28 },
    { w: 300, h: 90, dx: 80, dy: -56 },
    { w: 180, h: 180, dx: 60, dy: -42 },
    { w: 90, h: 320, dx: 30, dy: -21 },
    { w: 240, h: 130, dx: 100, dy: -70 },
  ];
  let sx = 780;
  return (
    <>
      <Strip start={0} />
      <Stage>
        <Box3D {...CUBE} o={ease(f, at(scene, 0, 0.1), 12)} lab={{ a: '6', b: '6', c: '6' }} labSize={52} />
        <Box3D {...TB} o={t1} lab={{ a: '9', b: '4', c: '6' }} labSize={52} />
        {shapes.map((s, i) => {
          const x0 = sx;
          sx += (s.w + s.dx + 40) * 0.75;
          return <Box3D key={i} fx={x0} fy={625 - s.h * 0.75} w={s.w * 0.75} h={s.h * 0.75} dx={s.dx * 0.75} dy={s.dy * 0.75} o={sil} mono="#b4bac8" sw={5} />;
        })}
      </Stage>
      <Eq x={200} y={700} start={at(scene, 0, 0.35)} tex={'6 \\times 6 \\times 6 = 216'} />
      <Eq x={200} y={768} start={at(scene, 1, 0.1)} tex={'6 \\text{ faces} \\times 36 = 216'} />
      <Check x={740} y={775} start={at(scene, 1, 0.75)}>fits</Check>
      <Eq x={960} y={700} start={at(scene, 3, 0.05)} out={at(scene, 4, 0)} tex={'4 \\times 6 \\times 9 = 216'} />
      <Mk x={1405} y={710} ok start={at(scene, 3, 0.2)} out={at(scene, 4, 0)} />
      <Eq x={960} y={768} start={at(scene, 3, 0.4)} out={at(scene, 4, 0)} size={48} tex={'2(24 + 36 + 54) = 2 \\times 114 = 228'} />
      <Eq x={1520} y={700} start={at(scene, 3, 0.8)} out={at(scene, 4, 0)} size={52} color={RD} tex={'228 > 216'} />
      <Mk x={1800} y={710} ok={false} start={at(scene, 3, 0.85)} out={at(scene, 4, 0)} />
      <Text x={1000} y={215} w={900} size={72} weight={900} color={C.violet} style={fadeUp(f, at(scene, 4, 0.4))}>why?</Text>
    </>
  );
};

const FacesS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tiles = [
    { t: `${A_}${B_}`, c: PU, w: 240, h: 130 },
    { t: `${B_}${C_}`, c: BL, w: 200, h: 130 },
    { t: `${C_}${A_}`, c: AM, w: 220, h: 130 },
  ];
  return (
    <>
      <Strip start={0} />
      {tiles.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: 140, top: 240 + i * 170, width: t.w + 60, height: t.h, background: `${t.c}33`, border: `5px solid ${t.c}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, at(scene, 0, 0.1 + 0.12 * i)) }}>
          <Tex tex={t.t} size={64} />
        </div>
      ))}
      <Eq x={620} y={215} start={at(scene, 0, 0.3)} tex={`${A_}${B_} + ${B_}${C_} + ${C_}${A_} = 108`} />
      <Eq x={620} y={300} start={at(scene, 0, 0.65)} tex={'108 \\div 3 = 36'} />
      <Pill x={1060} y={303} color={GR} style={{ ...fadeUp(f, at(scene, 0, 0.8)), fontSize: 38 }}>average</Pill>
      <Eq x={620} y={395} start={at(scene, 1, 0.1)} size={50} tex={`${A_}${B_} \\cdot ${B_}${C_} \\cdot ${C_}${A_} = ${A_} \\cdot ${A_} \\cdot ${B_} \\cdot ${B_} \\cdot ${C_} \\cdot ${C_}`} />
      <Eq x={620} y={470} start={at(scene, 1, 0.55)} size={50} tex={`= (${A_}${B_}${C_})(${A_}${B_}${C_}) = 216 \\times 216`} />
      <Pill x={1370} y={300} color={C.violet} style={{ ...fadeUp(f, at(scene, 1, 0.3)), fontSize: 36 }}>each edge is in 2 faces</Pill>
      <Eq x={620} y={555} start={at(scene, 2, 0.1)} tex={'216 = 6^3'} />
      <Eq x={620} y={630} start={at(scene, 2, 0.5)} size={50} tex={'216 \\times 216 = 6^3 \\times 6^3 = (6 \\times 6)^3 = 36^3'} />
      <Card x={620} y={725} w={440} start={at(scene, 3, 0.1)} size={44} color={C.ink}>average 36</Card>
      <Card x={1090} y={725} w={440} start={at(scene, 3, 0.3)} size={44}>
        product <Tex tex="36^3" size={48} />
      </Card>
      <Text x={1560} y={730} w={320} size={56} weight={900} color={C.violet} style={fadeUp(f, at(scene, 3, 0.65))}>all 36?</Text>
    </>
  );
};

// number line helper: value v -> x
const NL = (v: number) => 300 + (v - 10) * 25;
const Dot: React.FC<{ x: number; y: number; c: string; r?: number }> = ({ x, y, c, r = 18 }) => <circle cx={x} cy={y} r={r} fill={c} />;

const CloserS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y0 = 440;
  const l0 = ease(f, 4, 10) * (1 - ease(f, at(scene, 1, 0.02), 10));
  const slide = ease(f, at(scene, 0, 0.35), Math.round(scene.lines[0].frames * 0.5));
  const l1 = ease(f, at(scene, 1, 0.05), 12) * (1 - ease(f, at(scene, 2, 0.02), 10));
  const l2 = ease(f, at(scene, 2, 0.05), 12);
  const shrink = ease(f, at(scene, 3, 0.45), Math.round(scene.lines[3].frames * 0.4));
  const d = 8 - 6 * shrink;
  const rect = (w: number, h: number, x: number, color: string, label: string) => (
    <g>
      <rect x={x} y={560 - h * 7} width={w * 7} height={h * 7} fill={color} fillOpacity={0.2} stroke={color} strokeWidth={6} rx={6} />
      <text x={x + (w * 7) / 2} y={560 - (h * 7) / 2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={C.ink}>{label}</text>
    </g>
  );
  return (
    <>
      <Strip start={0} />
      <Stage>
        <g opacity={l0}>
          <line x1={NL(10)} y1={y0} x2={NL(62)} y2={y0} stroke={C.ink} strokeWidth={5} />
          <Dot x={NL(20 + 12 * slide)} y={y0} c={PU} />
          <Dot x={NL(52 - 12 * slide)} y={y0} c={BL} />
          <line x1={NL(36)} y1={y0 - 26} x2={NL(36)} y2={y0 + 26} stroke={GR} strokeWidth={5} />
        </g>
        <g opacity={l1}>
          {rect(40, 32, 300, PU, '40 × 32')}
          {rect(36, 36, 760, GR, '36 × 36')}
        </g>
        <g opacity={l2}>
          <line x1={NL(10)} y1={y0} x2={NL(62)} y2={y0} stroke={C.ink} strokeWidth={5} />
          <line x1={NL(36)} y1={y0 - 26} x2={NL(36)} y2={y0 + 26} stroke={GR} strokeWidth={5} />
          <Dot x={NL(36 - d)} y={y0} c={PU} />
          <Dot x={NL(36 + d)} y={y0} c={BL} />
          <line x1={NL(36 - d)} y1={y0 + 54} x2={NL(36)} y2={y0 + 54} stroke={C.muted} strokeWidth={5} />
          <line x1={NL(36)} y1={y0 + 54} x2={NL(36 + d)} y2={y0 + 54} stroke={C.muted} strokeWidth={5} />
          <rect x={1560} y={(660) - d * 14} width={d * 14} height={d * 14} fill={RD} fillOpacity={0.25} stroke={RD} strokeWidth={5} opacity={ease(f, at(scene, 3, 0.15), 10)} />
        </g>
      </Stage>
      <Eq x={300} y={585} start={at(scene, 1, 0.1)} out={at(scene, 2, 0.02)} size={48} tex={'40 \\times 32 = 1{,}280'} />
      <Eq x={760} y={585} start={at(scene, 1, 0.5)} out={at(scene, 2, 0.02)} size={48} tex={'36 \\times 36 = 1{,}296'} />
      <Pill x={NL(30)} y={290} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.4)), opacity: l0 * ease(f, at(scene, 0, 0.4), 10), fontSize: 40 }}>same sum</Pill>
      <div style={{ opacity: l2 }}>
        <div style={{ position: 'absolute', left: NL(36) - 24, top: y0 - 110, ...fadeUp(f, at(scene, 2, 0.35)) }}><Tex tex="m" size={56} color={GR} /></div>
        <div style={{ position: 'absolute', left: NL(36 - d) - 90, top: y0 - 110, whiteSpace: 'nowrap', opacity: 1 - ease(f, at(scene, 3, 0.4), 8) }}><Tex tex="m - d" size={52} color={PU} /></div>
        <div style={{ position: 'absolute', left: NL(36 + d) - 20, top: y0 - 110, whiteSpace: 'nowrap', opacity: 1 - ease(f, at(scene, 3, 0.4), 8) }}><Tex tex="m + d" size={52} color={BL} /></div>
        <div style={{ position: 'absolute', left: NL(36 - d / 2) - 14, top: y0 + 64, opacity: 1 - ease(f, at(scene, 3, 0.4), 8) }}><Tex tex="d" size={52} /></div>
        <div style={{ position: 'absolute', left: NL(36 + d / 2) - 14, top: y0 + 64, opacity: 1 - ease(f, at(scene, 3, 0.4), 8) }}><Tex tex="d" size={52} /></div>
      </div>
      <Eq x={300} y={700} start={at(scene, 1, 0.3)} out={at(scene, 2, 0.02)} tex={'40 + 32 = 72 = 36 + 36'} />
      <Text x={300} y={775} w={800} size={40} weight={800} color={C.muted} style={{ ...fadeUp(f, at(scene, 1, 0.45)), opacity: ease(f, at(scene, 1, 0.45), 10) * (1 - ease(f, at(scene, 2, 0.02), 10)) }}>the sum of the two sides</Text>
      <Eq x={300} y={660} start={at(scene, 3, 0.1)} tex={'(m + d)(m - d) = m^2 - d^2'} />
      <Text x={1500} y={700} w={300} size={44} weight={900} color={RD} style={fadeUp(f, at(scene, 3, 0.2))}>takes away d²</Text>
    </>
  );
};

const SlideS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const U = 6.3;
  const base = 780;
  const s1 = ease(f, at(scene, 1, 0.25), Math.round(scene.lines[1].frames * 0.45));
  const s2 = ease(f, at(scene, 2, 0.35), Math.round(scene.lines[2].frames * 0.5));
  const h = [60 - 16 * s1 - 8 * s2, 28 + 8 * s2, 20 + 16 * s1];
  const xs = [250, 480, 710];
  const prod = f < at(scene, 1, 0.85) ? '33{,}600' : f < at(scene, 3, 0) ? '44{,}352' : '46{,}656';
  const tag = ease(f, at(scene, 0, 0.1), 10);
  const labels = [
    { t: 'above', c: RD, i: 0 },
    { t: 'below', c: BL, i: 1 },
    { t: 'below', c: BL, i: 2 },
  ];
  const arrows = ease(f, at(scene, 1, 0.1), 10);
  return (
    <>
      <Strip start={0} />
      <Stage>
        {h.map((v, i) => (
          <rect key={i} x={xs[i]} y={base - v * U} width={170} height={v * U} rx={10} fill={PU} fillOpacity={0.85} opacity={tag} />
        ))}
        <line x1={200} y1={base - 36 * U} x2={940} y2={base - 36 * U} stroke={GR} strokeWidth={6} strokeDasharray="16 12" />
        <text x={190} y={base - 36 * U} textAnchor="end" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={GR}>36</text>
        <line x1={200} y1={base} x2={940} y2={base} stroke={C.ink} strokeWidth={5} />
        {h.map((v, i) => (
          <text key={i} x={xs[i] + 85} y={base - v * U - 30} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={C.ink} opacity={tag} paintOrder="stroke" stroke={C.bg} strokeWidth={9}>{Math.round(v)}</text>
        ))}
        {['face 1', 'face 2', 'face 3'].map((t, i) => (
          <text key={t} x={xs[i] + 85} y={base + 50} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={40} fill={C.muted}>{t}</text>
        ))}
      </Stage>
      <Pill x={250} y={215} color={C.muted} style={{ fontSize: 34, padding: '6px 22px', opacity: tag }}>pretend faces</Pill>
      {labels.map((l) => {
        const o = ease(f, at(scene, 0, 0.55 + 0.1 * l.i), 10) * (1 - ease(f, at(scene, 1, 0.1), 10));
        const top = base - 60 * U + 14 + (l.i === 0 ? 0 : l.i === 1 ? (60 - 28) * U + 14 - 14 : (60 - 20) * U);
        return (
          <Pill key={l.i} x={xs[l.i] + 22} y={l.i === 0 ? top + 90 : base - [60, 28, 20][l.i] * U + 14} color={l.c} style={{ opacity: o, fontSize: 34, padding: '4px 18px' }}>
            {l.t}
          </Pill>
        );
      })}
      <Text x={300} y={290} w={600} size={44} weight={900} color={C.violet} style={{ opacity: arrows * 0.9 }}>
        <span style={{ textDecoration: f >= at(scene, 4, 0.3) ? 'line-through' : 'none', textDecorationColor: RD, textDecorationThickness: 8 }}>slide ▼ ▲</span>
      </Text>
      <Pill x={960} y={215} color={GR} style={{ ...fadeUp(f, at(scene, 0, 0.6)), fontSize: 40 }}>sum 108</Pill>
      <Eq x={960} y={300} start={at(scene, 1, 0.1)} tex={`\\text{product } ${prod}`} />
      <Eq x={960} y={390} start={at(scene, 2, 0.1)} tex={'44 + 28 = 72'} />
      <Text x={1500} y={398} w={380} size={36} weight={800} color={C.muted} style={fadeUp(f, at(scene, 2, 0.15))}>the last two faces</Text>
      <Eq x={960} y={500} start={at(scene, 3, 0.2)} tex={'33{,}600 < 44{,}352 < 46{,}656 = 36^3'} />
      <Pill x={960} y={585} color={C.violet} style={{ ...fadeUp(f, at(scene, 3, 0.6)), fontSize: 36 }}>started smaller</Pill>
      <Eq x={960} y={660} start={at(scene, 4, 0.1)} size={50} tex={`${A_}${B_} \\cdot ${B_}${C_} \\cdot ${C_}${A_} = 36^3 \\text{ already}`} />
      <Eq x={960} y={750} start={at(scene, 4, 0.5)} color={GR} tex={`${A_}${B_} = ${B_}${C_} = ${C_}${A_} = 36`} />
    </>
  );
};

const CUBE2 = { fx: 1180, fy: 300, w: 300, h: 300, dx: 128, dy: -88 };
const AnswerS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Strip start={0} />
      <Eq x={120} y={215} start={at(scene, 0, 0.1)} tex={`${A_}\\cancel{${B_}} = \\cancel{${B_}}${C_} \\;\\Rightarrow\\; ${A_} = ${C_}`} />
      <Eq x={120} y={305} start={at(scene, 0, 0.35)} tex={`${B_}\\cancel{${C_}} = \\cancel{${C_}}${A_} \\;\\Rightarrow\\; ${B_} = ${A_}`} />
      <Eq x={120} y={395} start={at(scene, 0, 0.6)} tex={`${A_} = ${B_} = ${C_}`} />
      <Eq x={120} y={485} start={at(scene, 0, 0.8)} tex={`${A_}^2 = 36, \\quad ${A_} = 6`} color={GR} />
      <Stage>
        <Box3D {...CUBE2} o={ease(f, at(scene, 0, 0.7), 14)} lab={{ a: '6', b: '6', c: '6' }} labSize={52} />
      </Stage>
      <Eq x={120} y={640} start={at(scene, 1, 0.1)} tex={'6 + 6 + 6 = 18'} />
      <Eq x={120} y={730} start={at(scene, 1, 0.4)} tex={'4 \\times 18 = 72'} />
      <Chip x={1050} y={690} start={at(scene, 1, 0.8)} chime={at(scene, 1, 1)}>72 · D</Chip>
      <Confetti x={1300} y={560} start={at(scene, 1, 0.82)} seed={5} />
    </>
  );
};

const RULE = 'p^2 + q^2 + r^2';
const RuleS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fill = ease(f, at(scene, 4, 0.1), 14);
  return (
    <>
      <Strip start={0} />
      {['p', 'q', 'r'].map((t, i) => (
        <div key={t} style={{ position: 'absolute', left: 90 + i * 150, top: 230, width: 110, height: 110, borderRadius: '50%', background: '#c9cfdc', color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, at(scene, 0, 0.35 + 0.15 * i)) }}>{t}</div>
      ))}
      <Eq x={540} y={225} start={at(scene, 1, 0.1)} size={48} tex={'(p - q)^2 + (q - r)^2 + (r - p)^2 \\ge 0'} />
      <Eq x={540} y={315} start={at(scene, 2, 0.1)} size={48} tex={`2(${RULE}) - 2(pq + qr + rp) \\ge 0`} />
      <Eq x={540} y={405} start={at(scene, 2, 0.55)} size={48} tex={`${RULE} \\ge pq + qr + rp`} />
      <Eq x={540} y={495} start={at(scene, 3, 0.1)} size={48} tex={`${RULE} + 2(pq + qr + rp) \\ge 3(pq + qr + rp)`} />
      <div style={{ position: 'absolute', left: 100, top: 600, width: 1720, height: 170, border: `6px dashed ${fill > 0.5 ? GR : C.muted}`, borderRadius: 24, background: fill > 0.5 ? 'rgba(12,194,129,0.08)' : 'transparent' }}>
        <div style={{ position: 'absolute', left: 24, top: 8, fontSize: 36, fontWeight: 800, color: C.muted }}>the rule</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 50, textAlign: 'center', opacity: fill }}>
          <Tex tex={'(p + q + r)^2 \\ge 3(pq + qr + rp)'} size={64} />
        </div>
      </div>
      <Text x={100} y={790} w={1720} size={42} weight={800} color={GR} style={fadeUp(f, at(scene, 4, 0.55))}>tie only if p = q = r (all three differences are 0)</Text>
    </>
  );
};

// vertical T line: values 10..26 -> y
const TY = (v: number) => 840 - (v - 10) * 36;
const TLine: React.FC<{ floor: number; ceil: number }> = ({ floor, ceil }) => (
  <Stage>
    <line x1={170} y1={TY(10)} x2={170} y2={TY(26)} stroke={C.ink} strokeWidth={5} />
    {[10, 12, 14, 16, 18, 20, 22, 24, 26].map((v) => (
      <g key={v}>
        <line x1={150} y1={TY(v)} x2={190} y2={TY(v)} stroke={C.ink} strokeWidth={4} />
        {v !== 18 && <text x={130} y={TY(v)} textAnchor="end" dominantBaseline="central" fontFamily={NUNITO} fontWeight={800} fontSize={40} fill={C.muted}>{v}</text>}
      </g>
    ))}
    <rect x={150} y={TY(18)} width={40} height={TY(10) - TY(18)} fill={C.muted} opacity={0.3 * floor} />
    <rect x={150} y={TY(26)} width={40} height={TY(18) - TY(26)} fill={C.muted} opacity={0.3 * ceil} />
    <line x1={110} y1={TY(18)} x2={250} y2={TY(18)} stroke={GR} strokeWidth={10} strokeLinecap="round" opacity={Math.max(floor, ceil)} />
  </Stage>
);

const FloorS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fl = ease(f, at(scene, 2, 0.5), 14);
  return (
    <>
      <Strip start={0} />
      <Card x={360} y={205} w={1000} start={0} size={48} pad="8px 26px">
        <Tex tex={'(p + q + r)^2 \\ge 3(pq + qr + rp)'} size={52} />
      </Card>
      <TLine floor={fl} ceil={0} />
      <Eq x={560} y={330} start={at(scene, 0, 0.1)} tex={`T = ${A_} + ${B_} + ${C_}`} />
      <Eq x={560} y={420} start={at(scene, 0, 0.45)} tex={`p, q, r \\leftarrow ${A_}, ${B_}, ${C_}`} />
      <Eq x={560} y={510} start={at(scene, 0, 0.75)} tex={`${A_}${B_} + ${B_}${C_} + ${C_}${A_} = 108`} />
      <Eq x={560} y={620} start={at(scene, 1, 0.2)} tex={'T^2 \\ge 3 \\times 108 = 324 = 18^2'} />
      <Eq x={560} y={730} start={at(scene, 2, 0.1)} tex={'T \\ge 18'} color={GR} />
      <Text x={300} y={TY(18) - 30} w={200} size={44} weight={900} color={GR} style={{ opacity: fl }}>floor</Text>
      <Text x={60} y={TY(18) - 24} w={70} size={44} weight={900} color={GR} align="center" style={{ opacity: fl }}>18</Text>
    </>
  );
};

const CeilS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ce = ease(f, at(scene, 4, 0.7), 14);
  return (
    <>
      <Strip start={0} />
      <TLine floor={1} ceil={ce} />
      <Text x={300} y={TY(18) - 30} w={300} size={44} weight={900} color={GR}>floor</Text>
      <Text x={60} y={TY(18) - 24} w={70} size={44} weight={900} color={GR} align="center">18</Text>
      <Text x={300} y={TY(18) - 78} w={300} size={44} weight={900} color={GR} style={{ opacity: ce }}>ceiling</Text>
      <Eq x={560} y={215} start={at(scene, 0, 0.1)} size={50} out={at(scene, 6, 0.02)} tex={`p, q, r \\leftarrow ${A_}${B_}, ${B_}${C_}, ${C_}${A_}`} />
      <Eq x={560} y={285} start={at(scene, 0, 0.6)} size={50} out={at(scene, 6, 0.02)} tex={'p + q + r = 108'} />
      <Eq x={560} y={360} start={at(scene, 1, 0.3)} size={50} out={at(scene, 6, 0.02)} tex={`${A_}${B_} \\cdot ${B_}${C_} = ${B_} \\cdot ${A_}${B_}${C_} = 216${B_}`} />
      <Eq x={560} y={435} start={at(scene, 2, 0.1)} size={50} out={at(scene, 6, 0.02)} tex={`${B_}${C_} \\cdot ${C_}${A_} = 216${C_}, \\quad ${C_}${A_} \\cdot ${A_}${B_} = 216${A_}`} />
      <Eq x={560} y={510} start={at(scene, 2, 0.6)} size={50} out={at(scene, 6, 0.02)} tex={`pq + qr + rp = 216(${A_} + ${B_} + ${C_}) = 216T`} />
      <Eq x={560} y={585} start={at(scene, 3, 0.2)} size={50} out={at(scene, 6, 0.02)} tex={'108^2 \\ge 3 \\cdot 216 \\cdot T'} />
      <Eq x={560} y={660} start={at(scene, 4, 0.1)} size={50} out={at(scene, 6, 0.02)} tex={'108 \\cdot 108 \\ge 6 \\cdot 108 \\cdot T'} />
      <Eq x={560} y={735} start={at(scene, 4, 0.45)} size={50} out={at(scene, 6, 0.02)} tex={'108 \\ge 6T, \\quad T \\le 18'} />
      <Card x={1290} y={215} w={510} start={0} out={at(scene, 5, 0)} size={48}>
        <Tex tex={'(p + q + r)^2'} size={48} />
        <br />
        <Tex tex={'\\ge 3(pq + qr + rp)'} size={48} />
      </Card>
      <Eq x={1300} y={215} start={at(scene, 5, 0.1)} color={GR} tex={'T = 18'} size={60} />
      <Eq x={1300} y={300} start={at(scene, 5, 0.5)} color={GR} tex={'4 \\times 18 = 72'} size={60} />
      <Sequence from={at(scene, 5, 1)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Card x={560} y={400} w={1000} start={at(scene, 6, 0.15)} size={50}>a box that fits by a guess → slide</Card>
      <Card x={560} y={540} w={1000} start={at(scene, 6, 0.55)} size={50}>nothing jumps out → squeeze</Card>
    </>
  );
};

const MiniLine: React.FC<{ x: number; y: number; v: number; kind: 'floor' | 'ceil'; start: number }> = ({ x, y, v, kind, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  const X = (t: number) => x + (t - 14) * 30;
  return (
    <g opacity={o}>
      <line x1={X(14)} y1={y} x2={X(22)} y2={y} stroke={C.ink} strokeWidth={4} />
      <line x1={X(18)} y1={y - 16} x2={X(18)} y2={y + 16} stroke={GR} strokeWidth={8} />
      <text x={X(18)} y={y - 40} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={34} fill={GR}>{kind === 'floor' ? 'floor 18' : 'ceiling 18'}</text>
      <circle cx={X(v)} cy={y} r={14} fill={RD} />
    </g>
  );
};

const TrapsS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards = [
    { x: 80, y: 240, ch: 'A', val: '54', tex: '3 \\times 18 = 54', note: '\\text{not } 4 \\times 18', line: 0 },
    { x: 990, y: 240, ch: 'B', val: '60', tex: '12 \\times 5 = 60', note: '5 \\times 5 \\times 5 = 125 \\ne 216', line: 1 },
    { x: 80, y: 540, ch: 'C', val: '66', tex: '66 \\div 4 = 16\\tfrac{1}{2} < 18', note: '', line: 2 },
    { x: 990, y: 540, ch: 'E', val: '78', tex: '78 \\div 4 = 19\\tfrac{1}{2} > 18', note: '', line: 3 },
  ];
  return (
    <>
      <Strip start={0} />
      {cards.map((c) => {
        const st = at(scene, c.line, 0.04);
        const bad = ease(f, at(scene, c.line, 0.92), 10);
        return (
          <div key={c.ch}>
            <div style={{ position: 'absolute', left: c.x, top: c.y, width: 850, height: 270, background: C.card, borderRadius: 28, border: `6px solid ${bad > 0.1 ? RD : 'transparent'}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, st) }}>
              <div style={{ position: 'absolute', left: 30, top: 18, fontSize: 52, fontWeight: 900, color: bad > 0.1 ? RD : C.ink }}>{c.ch} · {c.val}</div>
              <div style={{ position: 'absolute', left: 30, top: 100 }}><Tex tex={c.tex} size={52} color={bad > 0.1 ? RD : C.ink} /></div>
              {c.note && <div style={{ position: 'absolute', left: 30, top: 175 }}><Tex tex={c.note} size={50} color={C.muted} /></div>}
            </div>
            <Mk x={c.x + 770} y={c.y + 20} ok={false} start={at(scene, c.line, 0.92)} />
          </div>
        );
      })}
      <Stage>
        <MiniLine x={640} y={780} v={16.5} kind="floor" start={at(scene, 2, 0.4)} />
        <MiniLine x={1550} y={780} v={19.5} kind="ceil" start={at(scene, 3, 0.4)} />
        <Box3D fx={640} fy={400} w={90} h={90} dx={40} dy={-28} o={ease(f, at(scene, 0, 0.3), 10)} hl={{ a: pulse(f, at(scene, 0, 0.5), at(scene, 0, 0.8)) }} col={1} sw={5} />
        <Box3D fx={1670} fy={400} w={90} h={90} dx={40} dy={-28} o={ease(f, at(scene, 1, 0.3), 10)} mono={C.ink} sw={5} />
      </Stage>
    </>
  );
};

const VarQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Box3D {...X0} lab={{ a: '?', b: '?', c: '?' }} labSize={72} />
      </Stage>
      <NTS />
      <div style={{ position: 'absolute', left: 1120, top: 300, width: 700, background: C.card, borderRadius: 32, padding: '36px 44px', fontSize: 54, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 0, 0.1)) }}>
        The 12 edges total <b>48</b>, and the surface area is <b>96</b>.
        <div style={{ marginTop: 14, color: C.violet, fontWeight: 900, ...fadeUp(f, at(scene, 1, 0.1)) }}>Volume = ?</div>
      </div>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <TryScene
    scene={scene}
    prompt={<>The 12 edges total <b>48</b> and the surface area is <b>96</b>. Volume = ?</>}
    below={
      <div style={{ position: 'absolute', left: 80, top: 450, width: 1000, height: 250, background: C.card, borderRadius: 28, border: `6px dashed ${GR}`, textAlign: 'center' }}>
        <div style={{ fontSize: 36, fontWeight: 800, color: C.muted, marginTop: 12 }}>the rule</div>
        <div style={{ marginTop: 16 }}><Tex tex={'(p + q + r)^2 \\ge 3(pq + qr + rp)'} size={58} /></div>
        <div style={{ fontSize: 38, fontWeight: 800, color: GR, marginTop: 10 }}>tie only if all match</div>
      </div>
    }
  />
);

const VarA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tie = f >= at(scene, 1, 0.65);
  return (
    <>
      <Eq x={120} y={215} start={at(scene, 0, 0.1)} tex={`${A_} + ${B_} + ${C_} = 48 \\div 4 = 12`} />
      <Eq x={120} y={295} start={at(scene, 0, 0.55)} tex={`${A_}${B_} + ${B_}${C_} + ${C_}${A_} = 96 \\div 2 = 48`} />
      <Eq x={120} y={395} start={at(scene, 1, 0.1)} tex={'12^2 = 144'} />
      <Eq x={120} y={470} start={at(scene, 1, 0.4)} tex={'3 \\times 48 = 144'} />
      <Eq x={120} y={555} start={at(scene, 1, 0.1)} size={50} tex={`(${A_} + ${B_} + ${C_})^2 \\;${tie ? '=' : '\\ge'}\\; 3(${A_}${B_} + ${B_}${C_} + ${C_}${A_})`} color={tie ? GR : C.ink} />
      {tie && (
        <div style={{ position: 'absolute', left: 1000, top: 535, border: `8px solid ${GR}`, color: GR, borderRadius: 16, padding: '0 22px', fontSize: 64, fontWeight: 900, transform: `rotate(-8deg) scale(${0.7 + 0.3 * ease(f, at(scene, 1, 0.65), 8)})` }}>TIE</div>
      )}
      <Eq x={120} y={655} start={at(scene, 2, 0.1)} tex={`${A_} = ${B_} = ${C_} = 12 \\div 3 = 4`} />
      <Eq x={120} y={740} start={at(scene, 2, 0.45)} tex={'4^3 = 64'} />
      <Stage>
        <Box3D fx={1240} fy={330} w={240} h={240} dx={100} dy={-70} o={ease(f, at(scene, 2, 0.6), 12)} lab={{ a: '4', b: '4', c: '4' }} labSize={52} />
      </Stage>
      <Answer x={1720} y={715} value="64" start={at(scene, 2, 1)} chime={CHIME} />
      <Confetti x={1500} y={560} start={at(scene, 2, 1)} seed={9} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = ease(f, at(scene, 0, 0.45), Math.round(scene.lines[0].frames * 0.5));
  const h = [4 * 1.5 ** s, 6, 9 * (2 / 3) ** s]; // edges 4, 6, 9 -> 6, 6, 6: product stays 216, sum 19 -> 18
  const items = ['product fixed', 'smallest sum', 'all equal'];
  return (
    <>
      {items.map((t, i) => (
        <div key={t} style={{ position: 'absolute', left: 130 + i * 590, top: 230, width: 470, textAlign: 'center', background: C.card, borderRadius: 28, padding: '18px 0', fontSize: 56, fontWeight: 900, color: i === 2 ? GR : C.ink, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 0, 0.08 + 0.2 * i)) }}>
          {t}
        </div>
      ))}
      {[0, 1].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 610 + i * 590, top: 235, fontSize: 64, fontWeight: 900, color: C.violet, ...fadeUp(f, at(scene, 0, 0.18 + 0.2 * i)) }}>→</div>
      ))}
      <Stage>
        {h.map((v, i) => (
          <rect key={i} x={640 + i * 220} y={820 - v * 40} width={170} height={v * 40} rx={10} fill={s > 0.95 ? GR : PU} fillOpacity={0.85} opacity={ease(f, at(scene, 0, 0.3), 10)} />
        ))}
        <line x1={600} y1={820} x2={1300} y2={820} stroke={C.ink} strokeWidth={5} />
      </Stage>
      <SignOff start={at(scene, 1, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-setup': SetupS,
  'sol1-cube': CubeS,
  'sol1-faces': FacesS,
  'sol1-closer': CloserS,
  'sol1-slide': SlideS,
  'sol1-answer': AnswerS,
  'sol2-rule': RuleS,
  'sol2-floor': FloorS,
  'sol2-ceiling': CeilS,
  traps: TrapsS,
  'variant-q': VarQ,
  try2: Try2,
  'variant-a': VarA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): Figure X with three unknowns and the two clues; no cube, no 6, no answer.
export const Thumb: React.FC = () => {
  const B = { fx: 85, fy: 330, w: 380, h: 250, dx: 170, dy: -120 };
  const tag = (x: number, y: number, t: string, w: string, c: string) => (
    <g>
      <rect x={x} y={y} width={190} height={118} rx={22} fill="#fff" stroke={c} strokeWidth={8} />
      <text x={x + 95} y={y + 52} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={64} fill={C.ink}>{t}</text>
      <text x={x + 95} y={y + 96} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={800} fontSize={30} fill={c}>{w}</text>
    </g>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Enough', <span style={{ color: C.red }}>Clues?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Box3D {...B} lab={{ a: '?', b: '?', c: '?' }} labSize={88} sw={10} labCol={C.red} />
        {tag(95, 360, '216', 'surface', AM)}
        {tag(335, 210, '216', 'volume', PU)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
