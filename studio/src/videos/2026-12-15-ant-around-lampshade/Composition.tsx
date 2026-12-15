import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-ant-around-lampshade';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- unrolled half ring (maths y up): apex O at (620, 720), 1 unit = 120 px ----------
const rd = (d: number) => (d * Math.PI) / 180;
const R3 = Math.sqrt(3);
const O: Pt = [620, 720];
const U = 120;
const cart = (x: number, y: number): Pt => [O[0] + U * x, O[1] - U * y];
const pol = (rho: number, phi: number): Pt => cart(rho * Math.cos(rd(phi)), rho * Math.sin(rd(phi)));
const P = cart(4, 0);
const QQ = cart(-4, 0);
const T1 = cart(1, R3);
const T2 = cart(-1, R3);
const arcPts = (c: Pt, r: number, a0: number, a1: number, n = 48): Pt[] =>
  range(n + 1).map((i) => {
    const a = rd(a0 + ((a1 - a0) * i) / n);
    return [c[0] + r * Math.cos(a), c[1] - r * Math.sin(a)] as Pt;
  });
const dOf = (pts: Pt[]) => 'M ' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ');
const GREEN = C.primary;
const ORANGE = '#f08a1c';
const GREY = '#9aa0ae';
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Pl: React.FC<{ pts: Pt[]; color: string; w?: number; p?: number; dash?: string; o?: number; fill?: string }> = ({ pts, color, w = 8, p = 1, dash, o = 1, fill }) => {
  if (p <= 0 || o <= 0) return null;
  const common = { d: dOf(pts) + (fill ? ' Z' : ''), fill: fill ?? 'none', stroke: color, strokeWidth: w, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return dash ? <path {...common} strokeDasharray={dash} opacity={o * Math.min(1, p * 3)} /> : <path {...common} opacity={o} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 11, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />);
const Rng: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 30 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />);

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 22 }) => {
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

/** An ant, facing +x, at p. */
const Ant: React.FC<{ p: Pt; s?: number; rot?: number; o?: number }> = ({ p, s = 1, rot = 0, o = 1 }) => (
  <g transform={`translate(${p[0]} ${p[1]}) rotate(${rot}) scale(${s})`} opacity={o}>
    {[-1, 0, 1].map((i) => (
      <g key={i} stroke="#2b2b2b" strokeWidth={4} strokeLinecap="round">
        <line x1={i * 11} y1={0} x2={i * 15 - 5} y2={-20} />
        <line x1={i * 11} y1={0} x2={i * 15 - 5} y2={20} />
      </g>
    ))}
    <line x1={26} y1={-4} x2={40} y2={-16} stroke="#2b2b2b" strokeWidth={3.5} strokeLinecap="round" />
    <line x1={26} y1={4} x2={40} y2={16} stroke="#2b2b2b" strokeWidth={3.5} strokeLinecap="round" />
    <ellipse cx={-20} cy={0} rx={15} ry={11} fill="#2b2b2b" stroke="#fff" strokeWidth={2.5} />
    <ellipse cx={0} cy={0} rx={10} ry={8} fill="#2b2b2b" stroke="#fff" strokeWidth={2.5} />
    <circle cx={19} cy={0} r={10} fill="#2b2b2b" stroke="#fff" strokeWidth={2.5} />
  </g>
);

// ---------- the half ring ----------
const Ring2D: React.FC<{ sweep?: number; o?: number; holeO?: number; holeFill?: number; holeFillColor?: string }> = ({ sweep = 1, o = 1, holeO = 1, holeFill = 0, holeFillColor = C.red }) => {
  if (o <= 0) return null;
  const a1 = 180 * sweep;
  const outer = arcPts(O, 480, 0, a1);
  const inner = arcPts(O, 240, 0, a1).reverse();
  return (
    <g opacity={o}>
      <path d={dOf([...outer, ...inner]) + ' Z'} fill="rgba(123,97,255,0.10)" />
      <path d={dOf([cart(2, 0), cart(4, 0), ...outer.slice(1)])} fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
      {sweep >= 0.999 && <path d={dOf([cart(-4, 0), cart(-2, 0)])} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />}
      {sweep > 0.02 && sweep < 0.999 && <path d={dOf([pol(4, a1), pol(2, a1)])} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />}
      {holeO > 0 && sweep >= 0.999 && (
        <g opacity={holeO}>
          <path d={dOf(arcPts(O, 240, 0, 180)) + ' Z'} fill={GREY} fillOpacity={0.16} />
          {holeFill > 0 && <path d={dOf(arcPts(O, 240, 0, 180)) + ' Z'} fill={holeFillColor} fillOpacity={0.3 * holeFill} />}
          <path d={dOf(arcPts(O, 240, 0, 180))} fill="none" stroke={GREY} strokeWidth={6} strokeDasharray="14 11" />
          <path d={dOf([cart(-2, 0), cart(2, 0)])} fill="none" stroke={GREY} strokeWidth={4} strokeDasharray="14 11" />
        </g>
      )}
    </g>
  );
};

const HoleLabel: React.FC<{ o: number }> = ({ o }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <line x1={620} y1={742} x2={620} y2={786} stroke={GREY} strokeWidth={4} />
      <Lbl p={[620, 815]} text="hole (cut-off tip)" color="#6b7280" size={44} />
    </g>
  );

// ---------- the 3D lampshade ----------
type Sh = { cx: number; cy: number; k: number; h: number; tilt?: number }; // tilt = ellipse ry / rx (view from above)
/** (θ in degrees around the shade, t from bottom 0 to top 1). Front-centre is θ = 0; the back (θ = 180) is hidden. */
const p3 = (S: Sh, th: number, t: number): Pt => {
  const r = 2 - t;
  return [S.cx - S.k * r * Math.sin(rd(th)), S.cy - S.k * t * S.h + (S.tilt ?? 0.25) * S.k * r * Math.cos(rd(th))];
};
const S1: Sh = { cx: 480, cy: 700, k: 140, h: R3 };
/** S1 seen more from above, for the answer path: the back third of the top rim then reads as a third, not a half. */
const S1T: Sh = { cx: 480, cy: 680, k: 140, h: 1.5, tilt: 0.42 };
const H15 = Math.sqrt(15);

const Shade: React.FC<{ S: Sh; o?: number; apex?: number; children?: React.ReactNode }> = ({ S, o = 1, apex = 0, children }) => {
  const { cx, cy, k, h } = S;
  const tl = S.tilt ?? 0.25;
  const topY = cy - k * h;
  const apexY = cy - 2 * k * h;
  const body = `M ${cx - 2 * k} ${cy} L ${cx - k} ${topY} A ${k} ${tl * k} 0 0 1 ${cx + k} ${topY} L ${cx + 2 * k} ${cy} A ${2 * k} ${2 * tl * k} 0 0 1 ${cx - 2 * k} ${cy} Z`;
  const ex = (x0: number) => [x0, topY + (apexY - topY) * apex] as Pt;
  return (
    <g opacity={o}>
      <path d={body} fill="rgba(123,97,255,0.10)" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <ellipse cx={cx} cy={topY} rx={k} ry={tl * k} fill="#fff" fillOpacity={0.7} stroke={C.ink} strokeWidth={6} />
      <path d={`M ${cx - 2 * k} ${cy} A ${2 * k} ${2 * tl * k} 0 0 1 ${cx + 2 * k} ${cy}`} fill="none" stroke={GREY} strokeWidth={4} strokeDasharray="10 9" />
      {apex > 0 && (
        <g stroke={C.muted} strokeWidth={5} strokeDasharray="12 10" strokeLinecap="round">
          <line x1={cx - k} y1={topY} x2={cx - k + k * apex} y2={ex(0)[1]} />
          <line x1={cx + k} y1={topY} x2={cx + k - k * apex} y2={ex(0)[1]} />
        </g>
      )}
      {apex > 0.98 && <circle cx={cx} cy={apexY} r={9} fill={C.ink} />}
      {children}
    </g>
  );
};

type Smp = [number, number];
const segS = (a: Pt, b: Pt, n: number): Smp[] =>
  range(n + 1).map((i) => {
    const u = i / n;
    const x = a[0] + (b[0] - a[0]) * u;
    const y = a[1] + (b[1] - a[1]) * u;
    return [(2 * Math.atan2(y, x) * 180) / Math.PI, (4 - Math.hypot(x, y)) / 2] as Smp;
  });
const rimS = (a0: number, a1: number, t: number, n: number): Smp[] => range(n + 1).map((i) => [a0 + ((a1 - a0) * i) / n, t] as Smp);
const upS = (th: number, t0: number, t1: number, n: number): Smp[] => range(n + 1).map((i) => [th, t0 + ((t1 - t0) * i) / n] as Smp);
const ANSWER3D: Smp[] = [...segS([4, 0], [1, R3], 20), ...rimS(120, 240, 1, 24), ...segS([-1, R3], [-4, 0], 20)];
const D3D: Smp[] = [...upS(0, 0, 1, 12), ...rimS(0, 360, 1, 72), ...upS(360, 1, 0, 12)];
const RIM_BOTTOM: Smp[] = rimS(0, 360, 0, 72);
const RIM_TOP: Smp[] = rimS(0, 360, 1, 72);
const RIM_THIRD: Smp[] = rimS(120, 240, 1, 24);

/** A path on the shade; the parts on the far side are dashed. */
const Trace: React.FC<{ S: Sh; samples: Smp[]; color: string; w?: number; p?: number; o?: number }> = ({ S, samples, color, w = 9, p = 1, o = 1 }) => {
  if (p <= 0 || o <= 0) return null;
  const m = Math.max(1, Math.round(p * (samples.length - 1)));
  const s = samples.slice(0, m + 1);
  const runs: { hid: boolean; pts: Pt[] }[] = [];
  s.forEach(([th, t], i) => {
    const hid = Math.cos(rd(th)) < -0.0001;
    const pt = p3(S, th, t);
    const last = runs[runs.length - 1];
    if (last && last.hid === hid) last.pts.push(pt);
    else runs.push({ hid, pts: last ? [last.pts[last.pts.length - 1], pt] : [pt] });
  });
  return (
    <g opacity={o} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
      {runs.map((r, i) => (
        <path key={i} d={dOf(r.pts)} strokeDasharray={r.hid ? '4 14' : undefined} opacity={r.hid ? 0.9 : 1} />
      ))}
    </g>
  );
};

/** The third of the top rim the answer rides (θ 120°→240°, on the back): a wide band with a dot at each end,
 *  so it reads as a third, not as the half from silhouette to silhouette that the climbing legs reach. */
const RimThird: React.FC<{ S: Sh; o: number }> = ({ S, o }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <path d={dOf(RIM_THIRD.map(([th, t]) => p3(S, th, t)))} fill="none" stroke={GREEN} strokeWidth={22} strokeOpacity={0.35} strokeLinecap="round" />
      <Dot p={p3(S, 120, 1)} color={GREEN} r={12} />
      <Dot p={p3(S, 240, 1)} color={GREEN} r={12} />
    </g>
  );

const antAt = (S: Sh, th: number, t: number) => {
  const a = p3(S, th, t);
  const b = p3(S, th + 1, t);
  return { p: a, rot: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI };
};

// ---------- text helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1180, size = 54, color = C.ink, out }) => {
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

const Fade: React.FC<{ from?: number; out?: number; children: React.ReactNode }> = ({ from = 0, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const FadeSvg: React.FC<{ from?: number; out?: number; children: React.ReactNode }> = ({ from = 0, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <g opacity={o}>{children}</g>;
};

const Chip: React.FC<{ x: number; y: number; color: string; start: number; out?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, start, out, size = 46, children }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (o <= 0) return null;
  return <Pill x={x} y={y} color={color} style={{ ...fadeUp(f, start), opacity: ease(f, start, 12) * o, fontSize: size }}>{children}</Pill>;
};

const Marker: React.FC<{ x: number; y: number; letter: string; start: number; color?: string; struck?: number; glow?: number }> = ({ x, y, letter, start, color = C.violet, struck = 0, glow = 0 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  const fill = struck > 0 ? GREY : color;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - 0.45 * struck}>
      {glow > 0 && <circle r={34 + 26 * glow} fill={C.green} opacity={0.28 * glow} />}
      <circle r={38} fill={fill} />
      <text fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central">{letter}</text>
      {struck > 0 && (
        <g stroke={C.red} strokeWidth={9} strokeLinecap="round" opacity={struck}>
          <line x1={-30} y1={-30} x2={30} y2={30} />
          <line x1={30} y1={-30} x2={-30} y2={30} />
        </g>
      )}
    </g>
  );
};

const Cap: React.FC<{ children: React.ReactNode }> = ({ children }) => <>{children}</>;

// ---------- profile of the cone (radius ticks) ----------
const Profile: React.FC<{ cx: number; apexY: number; halfW: number; H: number; slants: [string, string, string]; start: [number, number, number]; out?: number }> = ({ cx, apexY, halfW, H, slants, start, out }) => {
  const f = useCurrentFrame();
  const baseY = apexY + H;
  const midY = apexY + H / 2;
  const lx = (y: number) => cx - halfW * ((y - apexY) / H);
  const rx = (y: number) => cx + halfW * ((y - apexY) / H);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  const q = (i: number) => ease(f, start[i], 12);
  return (
    <g opacity={o}>
      <path d={dOf([[cx, apexY], [cx - halfW, baseY], [cx + halfW, baseY], [cx, apexY]])} fill="rgba(123,97,255,0.08)" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" opacity={ease(f, start[0] - 6, 12)} />
      <line x1={cx} y1={apexY} x2={cx} y2={baseY} stroke={C.muted} strokeWidth={4} strokeDasharray="10 9" opacity={ease(f, start[0] - 6, 12)} />
      <g opacity={q(0)}>
        <line x1={cx} y1={baseY} x2={cx + halfW} y2={baseY} stroke={ORANGE} strokeWidth={9} strokeLinecap="round" />
        <Lbl p={[cx + halfW / 2 + 10, baseY + 52]} text="r = 2" color={ORANGE} size={46} />
        <Lbl p={[lx(baseY) - 110, baseY - 4]} text={slants[0]} color={C.muted} size={44} />
      </g>
      <g opacity={q(1)}>
        <line x1={cx} y1={midY} x2={rx(midY)} y2={midY} stroke={ORANGE} strokeWidth={9} strokeLinecap="round" />
        <Lbl p={[rx(midY) + 125, midY]} text="r = 1" color={ORANGE} size={46} />
        <Lbl p={[lx(midY) - 110, midY]} text={slants[1]} color={C.muted} size={44} />
      </g>
      <g opacity={q(2)}>
        <circle cx={cx} cy={apexY} r={10} fill={ORANGE} />
        <Lbl p={[cx, apexY - 42]} text="r = 0" color={ORANGE} size={46} />
        <Lbl p={[lx(apexY + 30) - 100, apexY + 20]} text={slants[2]} color={C.muted} size={44} />
      </g>
    </g>
  );
};

// ---------- scenes ----------

const SI: Sh = { cx: 600, cy: 700, k: 140, h: R3 };

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const walk = ease(f, at(scene, 1, 0.1), Math.round(scene.lines[1].frames * 0.55));
  const th = 360 * walk;
  const a = antAt(SI, th, 0);
  return (
    <>
      <Text x={960} y={125} w={1700} size={72} weight={900} align="center" style={fadeUp(f, 0)}>
        Shortest lap around a lampshade?
      </Text>
      <Stage>
        <Shade S={SI}>
          <Trace S={SI} samples={RIM_BOTTOM} color={ORANGE} w={12} p={walk} />
        </Shade>
        <Ant p={a.p} rot={a.rot} s={1.15} />
      </Stage>
      <Chip x={1200} y={330} color={ORANGE} start={at(scene, 1, 0.12)} size={50}>The rim works</Chip>
      <Chip x={1200} y={450} color={C.violet} start={at(scene, 1, 0.55)} size={50}>A much shorter way</Chip>
    </>
  );
};

const SQ: Sh = { cx: 1450, cy: 640, k: 130, h: R3 };
const CH_TEX = ['4\\sqrt3', '8', '4\\sqrt3+\\dfrac{2\\pi}{3}', '4+2\\pi', '4\\pi'];

/** The five answer chips (maths at 48 px, letters 36 px). */
const ChoiceRow: React.FC<{ x: number; y: number; starts: number[] }> = ({ x, y, starts }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, alignItems: 'center' }}>
      {CH_TEX.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, starts[i], 10), background: C.card, borderRadius: 18, padding: '10px 20px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: 36, marginRight: 10 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={48} />
        </div>
      ))}
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bottom = p3(SQ, 0, 0);
  const topY = SQ.cy - SQ.k * R3;
  const lab = (i: number, t = 0.5) => ease(f, at(scene, i, t), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 140, width: 1010, background: C.card, borderRadius: 32, padding: '30px 42px', fontSize: 48, fontWeight: 600, lineHeight: 1.42, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 6) }}>
        A lampshade is the side of a cone with its top cut off. <Mark on={at(scene, 2, 0.2)}>Bottom radius <Tex tex="2" size={50} />, <span style={{ whiteSpace: 'nowrap' }}>top radius <Tex tex="1" size={50} />,</span> slant height <Tex tex="2" size={50} /></Mark>. An ant starts on the bottom circle and walks on the curved side, <Mark on={at(scene, 3, 0.5)}>edges included</Mark>, <Mark on={at(scene, 4, 0.1)}>once around and back to its start</Mark>. What is the shortest such walk?
      </div>
      <ChoiceRow x={100} y={712} starts={CH_TEX.map((_, i) => (i < 3 ? at(scene, 5, 0.12 + i * 0.25) : at(scene, 6, 0.1 + (i - 3) * 0.4)))} />
      <Stage>
        <FadeSvg from={8}>
          <Shade S={SQ} />
        </FadeSvg>
        <line x1={SQ.cx} y1={SQ.cy} x2={SQ.cx + 2 * SQ.k} y2={SQ.cy} stroke={ORANGE} strokeWidth={7} strokeDasharray="12 9" opacity={lab(2, 0.15)} />
        <Lbl p={[SQ.cx + SQ.k + 6, SQ.cy - 34]} text="r = 2" color={ORANGE} size={46} o={lab(2, 0.15)} />
        <line x1={SQ.cx} y1={topY} x2={SQ.cx + SQ.k} y2={topY} stroke={ORANGE} strokeWidth={7} strokeDasharray="12 9" opacity={lab(2, 0.5)} />
        <Lbl p={[SQ.cx + 60, topY - 68]} text="r = 1" color={ORANGE} size={46} o={lab(2, 0.5)} />
        <Lbl p={[SQ.cx + 1.5 * SQ.k + 120, (SQ.cy + topY) / 2]} text="slant 2" color={C.violet} size={46} o={lab(2, 0.85)} />
        <Ant p={[bottom[0], bottom[1] + 4]} s={0.9} rot={180} o={lab(3, 0.1)} />
      </Stage>
    </>
  );
};

const SA: Sh = { cx: 1400, cy: 640, k: 130, h: R3 };
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bot = ease(f, at(scene, 0, 0.3), 24);
  const top = ease(f, at(scene, 0, 0.55), 24);
  const loop = ease(f, at(scene, 1, 0.2), 40);
  const a = antAt(SA, 360 * loop, 0);
  return (
    <>
      <Check x={100} y={260} start={at(scene, 0, 0.1)}>Both rims are OK to walk</Check>
      <Check x={100} y={370} start={at(scene, 1, 0.05)}>Once around, back to the start</Check>
      <Stage>
        <Shade S={SA}>
          <Trace S={SA} samples={RIM_BOTTOM} color={ORANGE} w={11} p={bot} />
          <Trace S={SA} samples={RIM_TOP} color={C.blue} w={11} p={top} />
        </Shade>
        <Ant p={a.p} rot={a.rot} s={1} />
      </Stage>
      <Fade from={at(scene, 1, 0.25)}>
        <Chip x={100} y={500} color={C.violet} start={at(scene, 1, 0.25)} size={46}>one loop, same point</Chip>
      </Fade>
    </>
  );
};

const makePause = (seconds: number, S: Sh, prompt: string, variant = false): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Shade S={S} />
        <Ant p={p3(S, 0, 0)} s={0.9} rot={180} />
      </Stage>
      <Text x={S.cx} y={variant ? 180 : 230} w={900} size={56} weight={900} align="center" color={C.violet} style={fadeUp(f, 4)}>{prompt}</Text>
      <Countdown scene={scene} seconds={seconds} x={1380} y={600} tick={TICK} />
    </>
  );
};

const ST: Sh = { cx: 470, cy: 510, k: 110, h: R3 };
const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const topY = ST.cy - ST.k * R3;
  return (
    <>
      <Stage>
        <Shade S={ST} />
        <line x1={ST.cx} y1={ST.cy} x2={ST.cx + 2 * ST.k} y2={ST.cy} stroke={ORANGE} strokeWidth={7} strokeDasharray="12 9" />
        <Lbl p={[ST.cx + ST.k + 6, ST.cy - 34]} text="r = 2" color={ORANGE} size={46} />
        <line x1={ST.cx} y1={topY} x2={ST.cx + ST.k} y2={topY} stroke={ORANGE} strokeWidth={7} strokeDasharray="12 9" />
        <Lbl p={[ST.cx + 60, topY - 62]} text="r = 1" color={ORANGE} size={46} />
        <Lbl p={[ST.cx + 1.5 * ST.k + 120, (ST.cy + topY) / 2]} text="slant 2" color={C.violet} size={46} />
        <Ant p={p3(ST, 0, 0)} s={0.85} rot={180} />
      </Stage>
      <Text x={ST.cx + 60} y={130} w={900} size={56} weight={900} align="center" color={C.violet} style={fadeUp(f, 4)}>Shortest lap?</Text>
      <ChoiceRow x={100} y={630} starts={[0, 0, 0, 0, 0]} />
      <Countdown scene={scene} seconds={5} x={1530} y={440} tick={TICK} />
    </>
  );
};

// ---------- Solution 1: unroll ----------
const U_PROFILE = { cx: 1500, apexY: 260, halfW: 240, H: 415 };
const SolUnroll: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const apex = ease(f, at(scene, 1, 0.05), 28);
  const cutStart = at(scene, 4, 0.05);
  const cut = ease(f, cutStart, 24);
  const flat = at(scene, 4, 0.45);
  const shadeO = 1 - ease(f, flat, 14);
  const sweep = ease(f, flat, Math.max(20, at(scene, 5, 0) - flat));
  const topY = S1.cy - S1.k * R3;
  const apexY = S1.cy - 2 * S1.k * R3;
  const half = ease(f, at(scene, 3, 0.2), 14) * (1 - ease(f, cutStart, 10));
  const ring = sweep;
  const outerArc = arcPts(O, 480, 0, 180);
  return (
    <>
      <Text x={1180} y={260} w={650} size={64} weight={900} color={C.violet} style={{ ...fadeUp(f, 4), opacity: ease(f, 4, 12) * (1 - ease(f, at(scene, 2, 0), 10)) }}>
        Curved → flat
      </Text>
      <Stage>
        <g opacity={shadeO}>
          <Shade S={S1} apex={apex}>
            <Ant p={p3(S1, 0, 0)} s={1} rot={180} />
            <line x1={S1.cx} y1={apexY} x2={S1.cx} y2={S1.cy + 0.5 * S1.k} stroke={C.blue} strokeWidth={9} strokeLinecap="round" strokeDasharray="1 0" opacity={cut} />
          </Shade>
          {apex > 0.98 && <Lbl p={[S1.cx, apexY - 40]} text="tip" color={C.ink} size={46} />}
          <ellipse cx={S1.cx} cy={topY} rx={S1.k} ry={0.25 * S1.k} fill="none" stroke={ORANGE} strokeWidth={9} opacity={half} />
          <Lbl p={[S1.cx - 2 * S1.k - 40, topY - 20]} text="halfway" color={ORANGE} size={46} o={half} />
        </g>
        <Profile {...U_PROFILE} slants={['slant 0', 'slant 2', 'slant 4']} start={[at(scene, 2, 0.05), at(scene, 2, 0.4), at(scene, 2, 0.72)]} out={cutStart} />
        {/* the flat shape */}
        {ring > 0 && <Ring2D sweep={ring} holeO={0} />}
        {ring >= 0.999 && (
          <>
            <path d={dOf(arcPts(O, 240, 0, 180))} fill="none" stroke={GREY} strokeWidth={6} strokeDasharray="14 11" opacity={ease(f, at(scene, 7, 0.1), 12)} />
            <path d={dOf(arcPts(O, 240, 0, 180)) + ' Z'} fill={GREY} fillOpacity={0.14 * ease(f, at(scene, 7, 0.1), 12)} />
            <Pl pts={outerArc} color={ORANGE} w={13} p={ease(f, at(scene, 5, 0.25), 30)} />
            <Pl pts={[O, P]} color={C.blue} w={9} p={ease(f, at(scene, 5, 0.1), 20)} />
            <Lbl p={[860, 772]} text="4" color={C.blue} o={ease(f, at(scene, 5, 0.2), 10)} />
            <Dot p={O} color={C.ink} r={10} o={ease(f, at(scene, 5, 0.05), 8)} />
            <Lbl p={[620, 772]} text="tip" o={ease(f, at(scene, 5, 0.05), 8)} />
            {/* ghost full circle, clipped above the captions */}
            <clipPath id="clipGhost"><rect x={0} y={0} width={1920} height={850} /></clipPath>
            <g clipPath="url(#clipGhost)" opacity={ease(f, at(scene, 6, 0.1), 16) * (1 - ease(f, at(scene, 7, 0.2), 12))}>
              <path d={dOf(arcPts(O, 480, 180, 360, 72))} fill="none" stroke={GREY} strokeWidth={7} strokeDasharray="16 12" />
            </g>
            <Dot p={P} color={C.amber} r={15} o={ease(f, at(scene, 8, 0.1), 8)} />
            <Dot p={QQ} color={C.amber} r={15} o={ease(f, at(scene, 8, 0.4), 8)} />
            <Lbl p={[P[0], P[1] + 56]} text="start" color={C.amber} size={44} o={ease(f, at(scene, 8, 0.1), 8)} />
            <Lbl p={[QQ[0], QQ[1] + 56]} text="start" color={C.amber} size={44} o={ease(f, at(scene, 8, 0.4), 8)} />
          </>
        )}
      </Stage>
      <Eq y={250} start={at(scene, 6, 0.1)} tex={'\\text{arc}=4\\pi'} color={ORANGE} out={at(scene, 7, 0.2)} />
      <Eq y={350} start={at(scene, 6, 0.55)} tex={'\\text{full circle}=8\\pi'} color="#6b7280" out={at(scene, 7, 0.2)} />
      <Chip x={1180} y={300} color={C.violet} start={at(scene, 7, 0.2)} size={46}>half a ring</Chip>
      <Eq y={400} start={at(scene, 7, 0.4)} tex={'\\text{radii } 4 \\text{ and } 2'} size={52} />
      <Chip x={1180} y={560} color={C.amber} start={at(scene, 8, 0.15)} size={44}>start, shown twice</Chip>
    </>
  );
};

// ---------- Solution 1: wrap ----------
const STRING: Pt[] = [P, T1, ...arcPts(O, 240, 60, 120, 24), T2, QQ];
const SolWrap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const redP = ease(f, at(scene, 0, 0.08), 26);
  const dim = ease(f, at(scene, 2, 0.05), 14);
  const strP = ease(f, at(scene, 2, 0.15), 80);
  const out2D = 1 - ease(f, at(scene, 11, 0), 14);
  const radP = ease(f, at(scene, 3, 0.1), 16);
  const triO = ease(f, at(scene, 4, 0.05), 14);
  const rowsOut = at(scene, 7, 0.0);
  const mid = ease(f, at(scene, 7, 0.1), 16);
  const pathP = ease(f, at(scene, 11, 0.1), Math.round(scene.lines[11].frames * 0.7));
  const three = ease(f, at(scene, 11, 0), 14);
  return (
    <>
      <Stage>
        <g opacity={out2D}>
          <Ring2D holeFill={pulse(f, at(scene, 1, 0.05), at(scene, 1, 0.9))} />
          {/* triangle O-T1-P */}
          <path d={dOf([O, T1, P]) + ' Z'} fill={GREEN} fillOpacity={0.14 * triO} />
          {mid > 0 && <path d={dOf([O, T2, QQ]) + ' Z'} fill={GREEN} fillOpacity={0.14 * mid} />}
          {/* middle wedge */}
          {mid > 0 && <path d={dOf([O, ...arcPts(O, 240, 60, 120, 24)]) + ' Z'} fill={GREEN} fillOpacity={0.28 * mid} />}
          <Pl pts={[QQ, P]} color={C.red} w={11} p={redP} o={1 - 0.65 * dim} />
          <Lbl p={[250, 720]} text="8" color={C.red} size={56} o={redP} />
          <HoleLabel o={ease(f, at(scene, 0, 0.3), 12)} />
          <Pl pts={STRING} color={GREEN} w={13} p={strP} />
          <Dot p={T1} color={GREEN} r={13} o={dim * ease(f, at(scene, 2, 0.4), 8)} />
          <Dot p={T2} color={GREEN} r={13} o={dim * ease(f, at(scene, 2, 0.6), 8)} />
          <Dot p={P} color={C.amber} r={14} />
          <Dot p={QQ} color={C.amber} r={14} />
          {/* radius O-T1 and the right angle */}
          <Pl pts={[O, T1]} color={C.ink} w={7} p={radP} dash="12 9" />
          <Lbl p={[672, 560]} text="2" color={C.ink} o={radP} />
          <RightMark at={T1} toward={O} along={P} o={radP} />
          <Lbl p={[860, 775]} text="4" color={C.blue} o={triO} />
          {/* 2 root 3 label */}
          <Lbl p={[893, 668]} text="2√3" color={GREEN} size={46} o={ease(f, at(scene, 5, 0.55), 10)} />
          {/* angles */}
          <Pl pts={arcPts(O, 70, 0, 60, 12)} color={C.amber} w={7} p={ease(f, at(scene, 6, 0.4), 12)} />
          <Lbl p={[722, 672]} text="60°" color={C.amber} size={44} o={ease(f, at(scene, 6, 0.45), 10)} />
          <Pl pts={arcPts(P, 80, 150, 180, 12)} color={C.blue} w={7} p={ease(f, at(scene, 6, 0.7), 12)} />
          <Lbl p={[1000, 768]} text="30°" color={C.blue} size={44} o={ease(f, at(scene, 6, 0.75), 10)} />
          {/* mirror */}
          <Pl pts={[O, T2]} color={C.ink} w={7} p={mid} dash="12 9" />
          <RightMark at={T2} toward={O} along={QQ} o={mid} />
          <Lbl p={[518, 672]} text="60°" color={C.amber} size={44} o={ease(f, at(scene, 7, 0.2), 10)} />
          <Lbl p={[620, 610]} text="60°" color={C.green} size={46} o={ease(f, at(scene, 7, 0.6), 10)} />
          <Lbl p={[620, 420]} text="2π/3" color={GREEN} size={50} o={ease(f, at(scene, 8, 0.7), 10)} />
        </g>
        {/* the real lampshade */}
        <g opacity={three}>
          {three > 0 && (
            <Shade S={S1T}>
              <Trace S={S1T} samples={ANSWER3D} color={GREEN} w={12} p={pathP} />
              <RimThird S={S1T} o={ease(f, at(scene, 11, 0.45), 12)} />
              <Ant p={p3(S1T, 0, 0)} s={0.9} rot={180} />
            </Shade>
          )}
          <Lbl p={[S1T.cx, 345]} text="1/3 of the rim" color={GREEN} size={48} o={ease(f, at(scene, 11, 0.5), 12)} />
        </g>
      </Stage>
      <Fade from={at(scene, 4, 0.1)} out={at(scene, 5, 0.0)}>
        <Check x={1180} y={230} start={at(scene, 4, 0.1)}>Long side 4</Check>
        <Check x={1180} y={330} start={at(scene, 4, 0.5)}>Short leg 2</Check>
      </Fade>
      <Eq y={200} start={at(scene, 5, 0.05)} tex={'4^2-2^2'} out={rowsOut} />
      <Eq y={290} start={at(scene, 5, 0.3)} tex={'=16-4=12'} out={rowsOut} />
      <Eq y={380} start={at(scene, 5, 0.6)} tex={'\\sqrt{12}=2\\sqrt3'} color={GREEN} out={rowsOut} />
      <Chip x={1180} y={500} color={C.violet} start={at(scene, 6, 0.1)} size={44} out={at(scene, 8, 0.0)}>30-60-90 triangle</Chip>
      <Eq y={165} start={at(scene, 7, 0.55)} tex={'180^\\circ-120^\\circ=60^\\circ'} out={at(scene, 11, 0)} />
      <Eq y={245} start={at(scene, 8, 0.05)} tex={'\\text{inner circle: }2\\pi\\cdot2=4\\pi'} color="#6b7280" out={at(scene, 11, 0)} />
      <Eq y={325} start={at(scene, 8, 0.6)} tex={'\\dfrac16\\cdot4\\pi=\\dfrac{2\\pi}{3}'} color={GREEN} out={at(scene, 11, 0)} />
      <Eq y={470} start={at(scene, 9, 0.35)} size={48} tex={'2\\sqrt3+2\\sqrt3+\\dfrac{2\\pi}{3}'} out={at(scene, 11, 0)} />
      <Eq y={590} start={at(scene, 10, 0.05)} size={54} tex={'=4\\sqrt3+\\dfrac{2\\pi}{3}'} color={C.green} />
      <Answer x={1770} y={680} value="C" start={at(scene, 10, 0.75)} chime={CHIME} />
      <Confetti x={1770} y={610} start={at(scene, 10, 0.78)} seed={5} />
      <Fade from={at(scene, 11, 0.1)}>
        <Check x={1050} y={190} start={at(scene, 11, 0.12)}>climb up</Check>
        <Check x={1050} y={280} start={at(scene, 11, 0.4)}>ride 1/3 of the top rim</Check>
        <Check x={1050} y={370} start={at(scene, 11, 0.7)}>climb down</Check>
      </Fade>
    </>
  );
};

// ---------- Solution 2: squeeze ----------
const V = { A: 4 * R3, B: 8, C: 4 * R3 + (2 * Math.PI) / 3, D: 4 + 2 * Math.PI, E: 4 * Math.PI };
const nx = (v: number) => 160 + (v - 5) * 188;
const D2D: Pt[] = [P, cart(2, 0), ...arcPts(O, 240, 0, 180, 48), QQ];
const SHORT: Pt[] = [P, cart(R3, 1), ...arcPts(O, 240, 30, 150, 36), cart(-R3, 1), QQ];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const compact = ease(f, at(scene, 5, 0), 20) * (1 - ease(f, at(scene, 7, 0), 20));
  const yN = 520 - 355 * compact;
  const wh = 130 - 75 * compact;
  const wallO = ease(f, at(scene, 1, 0.3), 14);
  const aOut = ease(f, at(scene, 3, 0.7), 10);
  const eOut = ease(f, at(scene, 4, 0.6), 10);
  const dOut = ease(f, at(scene, 6, 0.8), 10);
  const cGlow = pulse(f, at(scene, 7, 0.05), at(scene, 8, 0.9)) > 0 ? 0.5 + 0.5 * Math.sin(f / 6) : 0;
  const cOn = ease(f, at(scene, 7, 0.05), 8);
  const ringO = ease(f, at(scene, 5, 0.0), 12) * (1 - ease(f, at(scene, 7, 0.0), 12));
  const dP = ease(f, at(scene, 5, 0.25), 60);
  const sP = ease(f, at(scene, 6, 0.4), 40);
  const lbl = 1 - compact;
  return (
    <>
      <Stage>
        {/* number line */}
        <g>
          <line x1={150} y1={yN} x2={1770} y2={yN} stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={ease(f, 2, 10)} />
          {/* window between the wall and D */}
          {ease(f, at(scene, 4, 0.1), 10) > 0 && <rect x={nx(8)} y={yN - wh * 0.7} width={nx(V.D) - nx(8)} height={wh * 1.4} fill={C.green} opacity={0.14 * ease(f, at(scene, 4, 0.1), 10) * (1 - cOn)} />}
          {/* too short zone */}
          {wallO > 0 && <rect x={150} y={yN - wh} width={nx(8) - 150} height={2 * wh} fill={C.red} opacity={0.08 * wallO} />}
          {wallO > 0 && <line x1={nx(8)} y1={yN - wh} x2={nx(8)} y2={yN + wh} stroke={C.red} strokeWidth={10} strokeLinecap="round" opacity={wallO} />}
          <Lbl p={[nx(8), yN - 175]} text="8" color={C.red} size={56} o={wallO * lbl} />
          <Marker x={nx(V.A)} y={yN} letter="A" start={at(scene, 0, 0.15)} struck={aOut} />
          <Marker x={nx(V.B)} y={yN} letter="B" start={at(scene, 0, 0.3)} struck={aOut} />
          <Marker x={nx(V.C)} y={yN} letter="C" start={at(scene, 0, 0.45)} color={cOn > 0 ? C.green : C.violet} glow={cGlow * cOn} />
          <Marker x={nx(V.D)} y={yN} letter="D" start={at(scene, 0, 0.6)} struck={dOut} />
          <Marker x={nx(V.E)} y={yN} letter="E" start={at(scene, 0, 0.75)} struck={eOut} />
        </g>
        {/* D's unrolled path */}
        <g opacity={ringO}>
          <Ring2D holeFill={0} />
          <Pl pts={D2D} color={C.violet} w={12} p={dP} o={1 - 0.6 * sP} />
          <Rng p={cart(2, 0)} color={C.red} o={ease(f, at(scene, 6, 0.05), 8) * (1 - ease(f, at(scene, 6, 0.55), 8) * 0)} r={32} />
          <Rng p={cart(-2, 0)} color={C.red} o={ease(f, at(scene, 6, 0.05), 8)} r={32} />
          <Pl pts={SHORT} color={GREEN} w={13} p={sP} />
          <Dot p={cart(R3, 1)} color={GREEN} r={11} o={sP > 0.1 ? 1 : 0} />
          <Dot p={P} color={C.amber} r={14} />
          <Dot p={QQ} color={C.amber} r={14} />
        </g>
      </Stage>
      <Eq x={560} y={yN + 160} start={at(scene, 3, 0.1)} tex={'4\\sqrt3=\\sqrt{48}<8'} size={56} out={at(scene, 4, 0)} />
      <Eq x={640} y={yN + 160} start={at(scene, 4, 0.05)} tex={'\\text{answer}\\le D'} size={56} out={at(scene, 5, 0)} />
      <Eq x={640} y={yN + 250} start={at(scene, 4, 0.45)} tex={'E>D'} size={56} out={at(scene, 5, 0)} />
      <Eq x={680} y={yN + 160} start={at(scene, 2, 0.5)} tex={'\\text{answer}>8'} size={56} color={C.green} out={at(scene, 3, 0)} />
      <Chip x={1180} y={330} color={C.violet} start={at(scene, 5, 0.5)} size={44} out={at(scene, 7, 0)}>D: in, around, out</Chip>
      <Chip x={1180} y={440} color={C.green} start={at(scene, 6, 0.45)} size={44} out={at(scene, 7, 0)}>cut the corner: shorter</Chip>
      <Text x={960} y={700} w={1500} size={56} weight={900} align="center" color={C.violet} style={fadeUp(f, at(scene, 8, 0.15))}>
        Timed test, choices far apart? Squeeze!
      </Text>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to?: number; letter: string; tex: string; eq?: string; note: string; noteColor?: string; eqStart: number }> = ({ from, to, letter, tex, eq, note, noteColor = C.red, eqStart }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 12) * (to === undefined ? 1 : 1 - ease(f, to, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 1200, top: 230, width: 640, background: C.card, borderRadius: 30, padding: '28px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.09)', border: `6px solid ${C.red}`, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <div style={{ width: 84, height: 84, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
        <Tex tex={tex} size={66} />
        <div style={{ marginLeft: 'auto', fontSize: 72, color: C.red, fontWeight: 900 }}>✗</div>
      </div>
      {eq && (
        <div style={{ marginTop: 26, whiteSpace: 'nowrap', ...fadeUp(f, eqStart) }}>
          <Tex tex={eq} size={50} />
        </div>
      )}
      <div style={{ marginTop: 22, fontSize: 44, fontWeight: 800, color: noteColor, lineHeight: 1.25 }}>{note}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ringO = ease(f, 2, 10) * (1 - ease(f, at(scene, 2, 0), 12));
  const shadeO = ease(f, at(scene, 2, 0), 12);
  const w = (i: number) => ease(f, at(scene, i, 0.1), 22);
  const third = ease(f, at(scene, 3, 0.2), 30);
  const ePath = ease(f, at(scene, 4, 0.2), 40);
  const aNote = ease(f, at(scene, 1, 0.5), 10);
  return (
    <>
      <Stage>
        <g opacity={ringO}>
          <Ring2D holeFill={0} />
          <HoleLabel o={1} />
          <Pl pts={[QQ, P]} color={C.red} w={11} p={w(0)} o={1 - ease(f, at(scene, 1, 0), 10)} />
          <Lbl p={[250, 720]} text="8" color={C.red} size={56} o={w(0) * (1 - ease(f, at(scene, 1, 0), 10))} />
          <Pl pts={[P, T1]} color={C.red} w={12} p={w(1)} o={ease(f, at(scene, 1, 0), 6)} />
          <Pl pts={[T2, QQ]} color={C.red} w={12} p={w(1)} o={ease(f, at(scene, 1, 0), 6)} />
          <Rng p={[620, 512]} color={C.red} o={aNote * ease(f, at(scene, 1, 0), 6)} r={135} />
          <Dot p={P} color={C.amber} r={14} />
          <Dot p={QQ} color={C.amber} r={14} />
        </g>
        <g opacity={shadeO}>
          <Shade S={S1T}>
            <Trace S={S1T} samples={D3D} color={C.violet} w={11} p={ease(f, at(scene, 2, 0.15), 60)} o={1 - 0.6 * third} />
            <Trace S={S1T} samples={ANSWER3D} color={GREEN} w={14} p={third} />
            <RimThird S={S1T} o={ease(f, at(scene, 3, 0.6), 12)} />
            <Trace S={S1T} samples={RIM_BOTTOM} color={ORANGE} w={13} p={ePath} />
            <Ant p={p3(S1T, 0, 0)} s={0.9} rot={180} />
          </Shade>
          <Lbl p={[S1T.cx, 345]} text="the answer uses 1/3" color={GREEN} size={46} o={third} />
        </g>
      </Stage>
      <TrapCard from={2} to={at(scene, 1, 0)} letter="B" tex="8" note="Crosses the hole: no lampshade there" eqStart={0} />
      <TrapCard from={at(scene, 1, 0)} to={at(scene, 2, 0)} letter="A" tex="4\sqrt3" eq="2\sqrt3+2\sqrt3=4\sqrt3" note="The two pieces never meet" eqStart={at(scene, 1, 0.3)} />
      <TrapCard from={at(scene, 2, 0)} to={at(scene, 4, 0)} letter="D" tex="4+2\pi" eq="2+2\pi+2=4+2\pi" note="Whole top rim: 1/3 is enough" eqStart={at(scene, 2, 0.5)} />
      <TrapCard from={at(scene, 4, 0)} letter="E" tex="4\pi" eq="2\pi\times2=4\pi" note="The whole bottom rim: longest choice" eqStart={at(scene, 4, 0.3)} />
    </>
  );
};

// ---------- variant ----------
const SV: Sh = { cx: 480, cy: 730, k: 90, h: H15 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const topY = SV.cy - SV.k * H15;
  const lab = (i: number, t: number) => ease(f, at(scene, i, t), 10);
  return (
    <>
      <Stage>
        <FadeSvg from={4}>
          <Shade S={SV} />
        </FadeSvg>
        <line x1={SV.cx} y1={SV.cy} x2={SV.cx + 2 * SV.k} y2={SV.cy} stroke={ORANGE} strokeWidth={7} strokeDasharray="12 9" opacity={lab(0, 0.2)} />
        <Lbl p={[SV.cx + SV.k, SV.cy - 34]} text="r = 2" color={ORANGE} size={46} o={lab(0, 0.2)} />
        <line x1={SV.cx} y1={topY} x2={SV.cx + SV.k} y2={topY} stroke={ORANGE} strokeWidth={7} strokeDasharray="12 9" opacity={lab(0, 0.4)} />
        <Lbl p={[SV.cx + 60, topY - 62]} text="r = 1" color={ORANGE} size={46} o={lab(0, 0.4)} />
        <Lbl p={[SV.cx + 1.5 * SV.k + 135, (SV.cy + topY) / 2]} text="slant 4" color={C.violet} size={46} o={lab(0, 0.7)} />
        <Ant p={p3(SV, 0, 0)} s={0.9} rot={180} />
      </Stage>
      <Text x={1000} y={200} w={840} size={56} weight={900} color={C.violet} style={fadeUp(f, 6)}>A taller lampshade</Text>
      <Check x={1000} y={320} start={at(scene, 0, 0.3)}>radii 2 and 1, as before</Check>
      <Check x={1000} y={430} start={at(scene, 0, 0.7)}>slant height 4 now</Check>
      <Check x={1000} y={540} start={at(scene, 1, 0.3)}>shortest walk once around?</Check>
    </>
  );
};

// ---------- variant answer: quarter ring ----------
const OV: Pt = [620, 820];
const UV = 60;
const cv = (x: number, y: number): Pt => [OV[0] + UV * x, OV[1] - UV * y];
const polV = (rho: number, phi: number): Pt => cv(rho * Math.cos(rd(phi)), rho * Math.sin(rd(phi)));
const arcV = (r: number, a0: number, a1: number, n = 48): Pt[] => arcPts(OV, r * UV, a0, a1, n);
const E1 = polV(8, 45);
const E2 = polV(8, 135);
const MV: Pt = [620, 481];
const SVA: Sh = { cx: 480, cy: 760, k: 70, h: H15 };
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const apex = ease(f, at(scene, 0, 0.35), 30);
  const toRing = ease(f, at(scene, 1, 0.05), 14);
  const sweep = ease(f, at(scene, 1, 0.15), 40);
  const a0 = 45;
  const a1 = 45 + 90 * sweep;
  const outer = arcV(8, a0, a1);
  const inner = arcV(4, a0, a1).reverse();
  const g2 = ease(f, at(scene, 2, 0.1), 20);
  const chord = ease(f, at(scene, 3, 0.15), 24);
  const om = ease(f, at(scene, 4, 0.3), 18);
  const half = ease(f, at(scene, 5, 0.1), 14) * (1 - ease(f, at(scene, 7, 0), 12));
  const innerTop = cv(0, 4);
  const apexY = SVA.cy - 2 * SVA.k * H15;
  return (
    <>
      <Stage>
        <g opacity={1 - toRing}>
          <Shade S={SVA} apex={apex}>
            <Ant p={p3(SVA, 0, 0)} s={0.8} rot={180} />
          </Shade>
          {apex > 0.98 && <Lbl p={[SVA.cx, apexY - 38]} text="tip" size={46} />}
        </g>
        <Profile cx={1500} apexY={230} halfW={120} H={465} slants={['slant 0', 'slant 4', 'slant 8']} start={[at(scene, 0, 0.1), at(scene, 0, 0.45), at(scene, 0, 0.75)]} out={at(scene, 1, 0)} />
        <g opacity={toRing}>
          {/* ghost circle */}
          <clipPath id="clipGhostV"><rect x={0} y={0} width={1920} height={850} /></clipPath>
          <g clipPath="url(#clipGhostV)" opacity={g2 * (1 - ease(f, at(scene, 3, 0), 12) * 0.6)}>
            <path d={dOf([...arcV(8, 135, 405, 90)])} fill="none" stroke={GREY} strokeWidth={7} strokeDasharray="16 12" />
          </g>
          <path d={dOf([...outer, ...inner]) + ' Z'} fill="rgba(123,97,255,0.10)" />
          <path d={dOf([polV(4, a0), polV(8, a0), ...outer.slice(1), polV(8, a1)].filter((_, i, a) => i < a.length)) + (sweep > 0.99 ? '' : '')} fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          {sweep > 0.99 && <path d={dOf([polV(8, 135), polV(4, 135)])} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />}
          {sweep > 0.99 && (
            <>
              <path d={dOf(arcV(4, 45, 135))} fill="none" stroke={GREY} strokeWidth={6} strokeDasharray="14 11" />
              <path d={dOf([OV, ...arcV(4, 45, 135), OV])} fill={GREY} fillOpacity={0.14} />
              <Lbl p={[700, 655]} text="hole" color="#6b7280" size={44} />
            </>
          )}
          {/* radii of 8 and the right angle at O */}
          <Pl pts={[OV, E1]} color={C.blue} w={8} p={ease(f, at(scene, 1, 0.35), 18)} dash="12 9" />
          <Pl pts={[OV, E2]} color={C.blue} w={8} p={ease(f, at(scene, 1, 0.35), 18)} dash="12 9" />
          <Lbl p={[800, 600]} text="8" color={C.blue} o={ease(f, at(scene, 3, 0.1), 10)} />
          <Lbl p={[440, 600]} text="8" color={C.blue} o={ease(f, at(scene, 3, 0.1), 10)} />
          <RightMark at={OV} toward={E1} along={E2} o={ease(f, at(scene, 3, 0.05), 10)} s={30} />
          <Pl pts={[E1, E2]} color={C.red} w={11} p={chord} />
          <Dot p={E1} color={C.amber} r={14} />
          <Dot p={E2} color={C.amber} r={14} />
          <Dot p={OV} color={C.ink} r={9} />
          {/* OM and the inner radius */}
          <Pl pts={[OV, MV]} color={C.ink} w={7} p={om} dash="12 9" />
          <Dot p={MV} color={C.ink} r={9} o={om > 0.9 ? 1 : 0} />
          {/* tip, middle, end: half of a square */}
          <path d={dOf([OV, MV, E1]) + ' Z'} fill={C.amber} fillOpacity={0.22 * half} stroke={C.amber} strokeWidth={5} strokeOpacity={half} />
          <RightMark at={MV} toward={OV} along={E1} o={half} s={24} />
          <Lbl p={[708, 530]} text="4√2" color={C.red} size={48} o={ease(f, at(scene, 5, 0.75), 10)} />
          <Lbl p={[(MV[0] + E1[0]) / 2 + 10, (MV[1] + E1[1]) / 2 - 40]} text="4√2" color={C.amber} size={44} o={ease(f, at(scene, 5, 0.55), 10)} />
          <Dot p={innerTop} color={C.blue} r={11} o={ease(f, at(scene, 6, 0.4), 8)} />
          <Lbl p={[572, 640]} text="4" color={C.blue} size={48} o={ease(f, at(scene, 6, 0.45), 10)} />
        </g>
      </Stage>
      <Chip x={1180} y={200} color={C.violet} start={at(scene, 1, 0.1)} size={46} out={at(scene, 3, 0)}>slant 8</Chip>
      <Eq y={300} start={at(scene, 1, 0.6)} tex={'\\text{arc}=4\\pi'} color={ORANGE} out={at(scene, 3, 0)} />
      <Eq y={400} start={at(scene, 2, 0.15)} tex={'\\text{full circle}=16\\pi'} color="#6b7280" out={at(scene, 3, 0)} />
      <Eq y={500} start={at(scene, 2, 0.6)} tex={'4\\pi=\\dfrac14\\cdot16\\pi'} out={at(scene, 3, 0)} />
      <Eq y={250} start={at(scene, 3, 0.45)} size={52} tex={'\\sqrt{8^2+8^2}=8\\sqrt2'} />
      <Eq y={345} start={at(scene, 5, 0.45)} size={50} tex={'\\text{tip to middle}=\\dfrac{8\\sqrt2}{2}=4\\sqrt2'} />
      <Eq y={490} start={at(scene, 6, 0.1)} size={48} tex={'4\\sqrt2=\\sqrt{32}>\\sqrt{16}=4'} />
      <BadgeV start={at(scene, 7, 0.72)} />
    </>
  );
};

const BadgeV: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: 1300, top: 620, padding: '18px 56px', borderRadius: 999, background: C.green, color: '#fff', fontSize: 110, fontWeight: 900, transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
          <Tex tex="8\sqrt2" size={110} color="#fff" />
        </div>
      )}
    </>
  );
};

// ---------- recap ----------
const MiniRing: React.FC<{ tx: number; ty: number; s: number; red?: number; green?: number }> = ({ tx, ty, s, red = 0, green = 0 }) => (
  <g transform={`translate(${tx} ${ty}) scale(${s})`}>
    <Ring2D holeFill={0} />
    {red > 0 && <Pl pts={[QQ, P]} color={C.red} w={13} p={red} />}
    {green > 0 && <Pl pts={STRING} color={GREEN} w={15} p={green} />}
  </g>
);
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const card = (x: number): React.CSSProperties => ({ position: 'absolute', left: x, top: 200, width: 800, height: 520, background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' });
  return (
    <>
      <div style={{ ...card(110), ...fadeUp(f, at(scene, 0, 0.0)) }} />
      <div style={{ ...card(1010), ...fadeUp(f, at(scene, 1, 0.0)) }} />
      <Stage>
        <FadeSvg from={at(scene, 0, 0.0)}>
          <MiniRing tx={110 + 59} ty={128} s={0.55} red={ease(f, at(scene, 0, 0.4), 24)} />
        </FadeSvg>
        <FadeSvg from={at(scene, 1, 0.0)}>
          <MiniRing tx={1010 + 59} ty={128} s={0.55} green={ease(f, at(scene, 1, 0.35), 40)} />
        </FadeSvg>
      </Stage>
      <Text x={510} y={565} w={720} size={46} weight={900} align="center" color={C.violet} style={fadeUp(f, at(scene, 0, 0.3))}>
        Unroll it flat: the shortest path is a straight line
      </Text>
      <Text x={1410} y={565} w={720} size={46} weight={900} align="center" color={C.green} style={fadeUp(f, at(scene, 1, 0.3))}>
        Hole in the way? Pull it tight like a string
      </Text>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-unroll': SolUnroll,
  'sol1-wrap': SolWrap,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, { cx: 520, cy: 740, k: 90, h: H15 }, 'Slant height 4: shortest lap?', true),
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap (8 through the hole) on the half ring, a small shade and the ant. No answer.
export const Thumb: React.FC = () => {
  const m = (p: Pt): Pt => [(p[0] - 140) * 0.66 + 20, (p[1] - 240) * 0.66 + 40];
  const S: Sh = { cx: 170, cy: 585, k: 52, h: R3 };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span style={{ color: C.red }}>8?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <g transform="translate(20 40) scale(0.66) translate(-140 -240)">
          <Ring2D holeFill={0} />
          <Pl pts={[QQ, P]} color={C.red} w={18} />
          <Dot p={P} color={C.amber} r={20} />
          <Dot p={QQ} color={C.amber} r={20} />
        </g>
        <text x={470} y={480} fill={C.red} fontFamily={NUNITO} fontWeight={900} fontSize={110} textAnchor="middle" dominantBaseline="central">8 ?</text>
        <Shade S={S} />
        <Ant p={p3(S, 0, 0)} s={0.75} rot={180} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
