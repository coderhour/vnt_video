import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage, makeGrid, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';

export const SLUG = '2026-12-15-sixteen-dot-isosceles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y up) ----------
const U = 160;
const G = (p: Pt): Pt => [300 + U * p[0], 760 - U * p[1]];
const G3 = (p: Pt): Pt => [360 + U * p[0], 700 - U * p[1]];
type GF = (p: Pt) => Pt;
const PX = 940; // right panel x
const GREY = '#c3c8d4';
const PINK = '#e0539a';
const TEAL = '#14b8c6';
const BROWN = '#9a6b3a';
const PAL = [C.primary, C.blue, C.amber, PINK, TEAL, BROWN];
const d2 = (a: Pt, b: Pt) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
const key = (p: Pt) => `${p[0]},${p[1]}`;
const allPts = (n: number): Pt[] => range(n).flatMap((y) => range(n).map((x): Pt => [x, y]));
const groupsOf = (tip: Pt, n: number) => {
  const m = new Map<number, Pt[]>();
  for (const p of allPts(n)) if (key(p) !== key(tip)) m.set(d2(tip, p), [...(m.get(d2(tip, p)) ?? []), p]);
  return [...m.entries()].sort((a, b) => a[0] - b[0]).map(([d, pts]) => ({ d, pts }));
};
const pairs = (pts: Pt[]) => pts.flatMap((a, i) => pts.slice(i + 1).map((b): [Pt, Pt] => [a, b]));

// ---------- drawing pieces ----------
const Clip: React.FC = () => (
  <defs>
    <clipPath id="figclip">
      <rect x={200} y={170} width={700} height={680} />
    </clipPath>
  </defs>
);

type Sty = { fill?: string; r?: number; o?: number };
const GDots: React.FC<{ n?: number; g?: GF; sty?: Record<string, Sty>; start?: number }> = ({ n = 4, g = G, sty = {}, start }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {allPts(n).map((p) => {
        const s = sty[key(p)] ?? {};
        const idx = (n - 1 - p[1]) * n + p[0];
        const sc = start === undefined ? 1 : ease(f, start + idx * 2, 8);
        const [cx, cy] = g(p);
        return <circle key={key(p)} cx={cx} cy={cy} r={(s.r ?? 14) * sc} fill={s.fill ?? C.ink} opacity={s.o ?? 1} />;
      })}
    </g>
  );
};

const Ring: React.FC<{ tip: Pt; d: number; color: string; p: number; g?: GF; o?: number; w?: number }> = ({ tip, d, color, p, g = G, o = 1, w = 5 }) => {
  if (p <= 0 || o <= 0) return null;
  const [cx, cy] = g(tip);
  const r = U * Math.sqrt(d);
  return (
    <g clipPath="url(#figclip)" opacity={o}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={w} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} transform={`rotate(-90 ${cx} ${cy})`} />
    </g>
  );
};

const Link: React.FC<{ a: Pt; b: Pt; color: string; p: number; g?: GF; w?: number; o?: number }> = ({ a, b, color, p, g = G, w = 5, o = 1 }) => {
  if (p <= 0 || o <= 0) return null;
  const [x1, y1] = g(a);
  const [x2, y2] = g(b);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

const Tri: React.FC<{ pts: Pt[]; color: string; p: number; g?: GF; o?: number; fill?: boolean }> = ({ pts, color, p, g = G, o = 1, fill = true }) => {
  if (p <= 0 || o <= 0) return null;
  const q = pts.map(g);
  const d = `M ${q.map((z) => z.join(' ')).join(' L ')} Z`;
  return (
    <g opacity={o}>
      {fill && <path d={d} fill={color} opacity={0.16 * Math.min(1, p * 1.4)} />}
      <path d={d} fill="none" stroke={color} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    </g>
  );
};

const Tick: React.FC<{ a: Pt; b: Pt; color: string; o: number; g?: GF }> = ({ a, b, color, o, g = G }) => {
  if (o <= 0) return null;
  const [x1, y1] = g(a);
  const [x2, y2] = g(b);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const L = Math.hypot(x2 - x1, y2 - y1);
  const nx = -(y2 - y1) / L;
  const ny = (x2 - x1) / L;
  return <line x1={mx + nx * 18} y1={my + ny * 18} x2={mx - nx * 18} y2={my - ny * 18} stroke={color} strokeWidth={8} strokeLinecap="round" opacity={o} />;
};

const Tag: React.FC<{ x: number; y: number; t: string; color: string; o?: number; size?: number }> = ({ x, y, t, color, o = 1, size = 36 }) => {
  if (o <= 0) return null;
  const w = t.length * size * 0.56 + 34;
  return (
    <g opacity={o}>
      <rect x={x - w / 2} y={y - size * 0.75} width={w} height={size * 1.5} rx={size * 0.75} fill={color} />
      <text x={x} y={y + 1} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="middle">
        {t}
      </text>
    </g>
  );
};

const TipDot: React.FC<{ p: Pt; o: number; g?: GF; tag?: boolean; tagDy?: number }> = ({ p, o, g = G, tag = true, tagDy = -52 }) => {
  if (o <= 0) return null;
  const [x, y] = g(p);
  return (
    <g opacity={o}>
      <circle cx={x} cy={y} r={24} fill={C.violet} />
      {tag && <Tag x={x} y={y + tagDy} t="tip" color={C.violet} size={34} />}
    </g>
  );
};

/** A flat line-up: red dashed line through 3 dots + optional "flat" tag. */
const Flat: React.FC<{ a: Pt; b: Pt; p: number; g?: GF; o?: number; tag?: boolean; tagDy?: number }> = ({ a, b, p, g = G, o = 1, tag = false, tagDy = -46 }) => {
  if (p <= 0 || o <= 0) return null;
  const [x1, y1] = g(a);
  const [x2, y2] = g(b);
  const L = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / L;
  const uy = (y2 - y1) / L;
  const sx = x1 - ux * 40;
  const sy = y1 - uy * 40;
  const ex = x2 + ux * 40;
  const ey = y2 + uy * 40;
  const cx = sx + (ex - sx) * p;
  const cy = sy + (ey - sy) * p;
  return (
    <g opacity={o}>
      <line x1={sx} y1={sy} x2={cx} y2={cy} stroke={C.red} strokeWidth={8} strokeDasharray="20 14" strokeLinecap="round" />
      {tag && p > 0.9 && <Tag x={(x1 + x2) / 2} y={(y1 + y2) / 2 + tagDy} t="flat" color={C.red} size={32} />}
    </g>
  );
};

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; p: number; label?: string; dx?: number; dy?: number }> = ({ a, b, color, p, label, dx = 0, dy = 0 }) => {
  if (p <= 0) return null;
  const A = G(a);
  const B0 = G(b);
  const L = Math.hypot(B0[0] - A[0], B0[1] - A[1]);
  const ang = Math.atan2(B0[1] - A[1], B0[0] - A[0]);
  const B: Pt = [B0[0] - (24 * (B0[0] - A[0])) / L, B0[1] - (24 * (B0[1] - A[1])) / L];
  const E: Pt = [A[0] + (B[0] - A[0]) * p, A[1] + (B[1] - A[1]) * p];
  const head = (s: number) => [E[0] - 24 * Math.cos(ang + s), E[1] - 24 * Math.sin(ang + s)].join(' ');
  return (
    <g stroke={color} strokeWidth={7} strokeLinecap="round" fill="none">
      <line x1={A[0]} y1={A[1]} x2={E[0]} y2={E[1]} />
      {p > 0.95 && <path d={`M ${head(0.5)} L ${E[0]} ${E[1]} L ${head(-0.5)}`} />}
      {label && p > 0.95 && (
        <text x={(A[0] + B[0]) / 2 + dx} y={(A[1] + B[1]) / 2 + dy} fill={color} stroke="#f6f7fb" strokeWidth={9} paintOrder="stroke" fontFamily={NUNITO} fontWeight={900} fontSize={44} textAnchor="middle" dominantBaseline="middle">
          {label}
        </text>
      )}
    </g>
  );
};

/** Plain maths line in the right panel. */
const Eq: React.FC<{ y: number; tex: string; o?: React.CSSProperties; color?: string; size?: number; x?: number }> = ({ y, tex, o, color = C.ink, size = 64, x = PX }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...o }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);

const Panel: React.FC<{ y: number; h: number; children: React.ReactNode; style?: React.CSSProperties; border?: string; x?: number; w?: number }> = ({ y, h, children, style, border, x = PX, w = 900 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `6px solid ${border}` : undefined, padding: '14px 34px', boxSizing: 'border-box', ...style }}>{children}</div>
);

const pulseAt = (f: number, start: number, dur = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / dur)));

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pc = pulseAt(f, 14, 40) + pulseAt(f, 60, 40);
  const pm = pulseAt(f, 34, 40) + pulseAt(f, 80, 40);
  const sty: Record<string, Sty> = {
    '0,0': { fill: C.primary, r: 14 + 12 * pc },
    '1,1': { fill: C.violet, r: 14 + 12 * pm },
  };
  return (
    <>
      <Stage>
        <Clip />
        <Tri pts={[[1, 1], [0, 0], [2, 0]]} color={C.violet} p={ease(f, at(scene, 1, 0.25), 24)} o={0.45} />
        <GDots sty={sty} />
        <Tag x={300} y={680} t="corner?" color={C.primary} o={ease(f, 20, 10)} size={38} />
        <Tag x={460} y={515} t="middle?" color={C.violet} o={ease(f, 40, 10)} size={38} />
      </Stage>
      <Text x={PX} y={200} w={900} size={64} weight={900} style={fadeUp(f, 4)}>
        Which dot is the tip of <span style={{ color: C.violet }}>more</span> isosceles triangles?
      </Text>
      <Text x={PX} y={470} w={900} size={52} weight={800} color={C.muted} style={fadeUp(f, 30)}>
        a corner dot, or a middle dot?
      </Text>
      <Pill x={PX} y={600} color={C.violet} style={{ fontSize: 80, padding: '14px 52px', ...fadeUp(f, at(scene, 1, 0.05)) }}>
        Guess!
      </Pill>
    </>
  );
};

const CHOICES = ['96', '124', '148', '172', '196'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Clip />
        <GDots start={0} />
      </Stage>
      <Panel x={PX} y={170} w={900} h={330} style={fadeUp(f, 0)}>
        <div style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.5, paddingTop: 18 }}>
          <Mark on={at(scene, 0, 0.5)}>16 dots in a 4 by 4 grid</Mark>. How many <Mark on={at(scene, 1, 0.3)}>isosceles triangles</Mark> have{' '}
          <Mark on={at(scene, 1, 0.6)}>all three corners on these dots</Mark>?
        </div>
      </Panel>
      <div style={{ position: 'absolute', left: PX, top: 540, width: 900, display: 'flex', flexWrap: 'wrap', gap: 20 }}>
        {CHOICES.map((c, i) => (
          <div key={c} style={{ ...fadeUp(f, at(scene, 1, 0.55) + i * 6, 10), background: C.card, borderRadius: 20, padding: '10px 28px', fontSize: 56, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        ))}
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T: Pt[] = [[1, 0], [0, 3], [2, 3]];
  const tipO = ease(f, at(scene, 1, 0.1), 12);
  return (
    <>
      <Stage>
        <Clip />
        <Tri pts={T} color={C.primary} p={ease(f, at(scene, 0, 0.1), 30)} />
        <Tick a={[1, 0]} b={[0, 3]} color={C.primary} o={ease(f, at(scene, 0, 0.6), 10)} />
        <Tick a={[1, 0]} b={[2, 3]} color={C.primary} o={ease(f, at(scene, 0, 0.7), 10)} />
        <GDots />
        <TipDot p={[1, 0]} o={tipO} tagDy={52} />
      </Stage>
      <div style={{ position: 'absolute', left: PX, top: 240, fontSize: 56, fontWeight: 800, ...fadeUp(f, at(scene, 0, 0.3)) }}>
        <span style={{ color: C.primary }}>Isosceles</span> = two equal sides
      </div>
      <div style={{ position: 'absolute', left: PX, top: 380, fontSize: 56, fontWeight: 800, ...fadeUp(f, at(scene, 1, 0.1)) }}>
        <span style={{ color: C.violet }}>Tip</span> = where the equal sides meet
      </div>
    </>
  );
};

const makePause = (n: number, g: GF, prompt: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Clip />
        <GDots n={n} g={g} />
      </Stage>
      <Text x={1330} y={640} w={700} size={50} weight={800} align="center" style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <Countdown scene={scene} seconds={5} x={1330} y={400} tick={TICK} />
    </>
  );
};

const Sol1Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hi = ease(f, at(scene, 1, 0.4), 12);
  const ringP = ease(f, at(scene, 3, 0.5), 30);
  const sty: Record<string, Sty> = {
    '2,3': { fill: hi > 0 ? C.blue : C.ink, r: 14 + 8 * hi },
    '3,0': { fill: hi > 0 ? C.primary : C.ink, r: 14 + 8 * hi },
  };
  return (
    <>
      <Stage>
        <Clip />
        <Ring tip={[1, 1]} d={5} color={C.amber} p={ringP} />
        <Arrow a={[1, 1]} b={[2, 3]} color={C.blue} p={ease(f, at(scene, 2, 0.4), 20)} />
        <Arrow a={[1, 1]} b={[3, 0]} color={C.primary} p={ease(f, at(scene, 3, 0.1), 20)} />
        <GDots sty={sty} />
        <TipDot p={[1, 1]} o={ease(f, at(scene, 0, 0.5), 10)} />
        <Tag x={730} y={520} t="same distance?" color={C.amber} o={hi * fadeTo(f, at(scene, 3, 0.4))} size={38} />
      </Stage>
      <Eq y={230} tex={'\\text{1 across, 2 up}'} color={C.blue} size={56} o={fadeUp(f, at(scene, 2, 0.3))} />
      <Eq y={330} tex={'\\text{2 across, 1 down}'} color={C.primary} size={56} o={fadeUp(f, at(scene, 3, 0.1))} />
      <Eq y={470} tex={'(1,\\,2)\\text{ steps} = (2,\\,1)\\text{ steps}'} size={58} o={fadeUp(f, at(scene, 3, 0.45))} />
    </>
  );
};

const Sol1Corner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tip: Pt = [0, 0];
  const twins: [Pt, Pt][] = [[[1, 0], [0, 1]], [[2, 0], [0, 2]], [[2, 1], [1, 2]], [[3, 0], [0, 3]], [[3, 1], [1, 3]], [[3, 2], [2, 3]]];
  const sty: Record<string, Sty> = {};
  const diagO = ease(f, at(scene, 1, 0.05), 14);
  for (const p of [[1, 1], [2, 2], [3, 3]] as Pt[]) if (diagO > 0) sty[key(p)] = { fill: GREY };
  const t0 = (i: number) => at(scene, 1, 0.2 + i * 0.12);
  twins.forEach(([a, b], i) => {
    const s = ease(f, t0(i), 8);
    if (s > 0) { sty[key(a)] = { fill: PAL[i], r: 14 + 8 * s }; sty[key(b)] = { fill: PAL[i], r: 14 + 8 * s }; }
  });
  const flash = pulseAt(f, at(scene, 3, 0.3), 26);
  for (const p of [[3, 0], [0, 3], [3, 3]] as Pt[]) if (flash > 0) sty[key(p)] = { fill: C.violet, r: 14 + 14 * flash };
  const pairsShown = twins.filter((_, i) => f >= t0(i)).length;
  return (
    <>
      <Stage>
        <Clip />
        <g opacity={diagO}>
          <line x1={G([0, 0])[0]} y1={G([0, 0])[1]} x2={G([3.35, 3.35])[0]} y2={G([3.35, 3.35])[1]} stroke={C.muted} strokeWidth={6} strokeDasharray="16 12" strokeLinecap="round" />
        </g>
        {twins.map(([a, b], i) => (
          <g key={i}>
            <Ring tip={tip} d={d2(tip, a)} color={PAL[i]} p={ease(f, t0(i), 14)} o={0.35} w={4} />
            <Link a={a} b={b} color={PAL[i]} p={ease(f, t0(i) + 6, 10)} w={4} o={0.7} />
          </g>
        ))}
        <GDots sty={sty} />
        <TipDot p={tip} o={ease(f, at(scene, 0, 0.4), 10)} tagDy={-52} />
        <Tag x={850} y={330} t="no twin" color={C.muted} o={diagO} size={34} />
      </Stage>
      <Eq y={200} tex={'\\text{diagonal}'} color={C.muted} size={64} o={fadeUp(f, at(scene, 1, 0.05))} />
      <Eq y={330} tex={`${pairsShown}\\text{ twin pairs}`} color={C.primary} size={62} o={{ opacity: ease(f, t0(0), 8) * fadeTo(f, at(scene, 2, 0.1)) }} />
      <Eq y={330} tex={'12\\text{ dots} \\to 6\\text{ pairs}'} size={62} o={fadeUp(f, at(scene, 2, 0.35))} />
      <Eq y={450} tex={'6 \\text{ triangles}'} size={62} color={C.primary} o={fadeUp(f, at(scene, 2, 0.75))} />
      <Eq y={600} tex={'4 \\times 6 = 24'} size={84} color={C.green} o={fadeUp(f, at(scene, 3, 0.55))} />
    </>
  );
};

const Sol1Edge: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tip: Pt = [1, 0];
  const gs = groupsOf(tip, 4);
  const real = gs.filter((x) => x.pts.length > 1);
  const sty: Record<string, Sty> = {};
  const rt = (k: number) => at(scene, 1, 0.1 + k * 0.17);
  gs.forEach((x) => {
    if (x.pts.length === 1) {
      if (f >= rt(0)) sty[key(x.pts[0])] = { fill: GREY };
    }
  });
  real.forEach((x, k) => {
    const s = ease(f, rt(k), 8);
    if (s > 0) x.pts.forEach((p) => (sty[key(p)] = { fill: PAL[k], r: 14 + 8 * s }));
  });
  const dim = fadeTo(f, at(scene, 4, 0.05), 0.12);
  const flat = ease(f, at(scene, 4, 0.35), 24);
  const edgeFlash = pulseAt(f, at(scene, 6, 0.3), 30);
  if (edgeFlash > 0) for (const p of [[2, 0], [0, 1], [3, 1], [0, 2], [3, 2], [1, 3], [2, 3]] as Pt[]) sty[key(p)] = { fill: C.violet, r: 14 + 12 * edgeFlash };
  return (
    <>
      <Stage>
        <Clip />
        <g opacity={dim}>
          {real.map((x, k) => (
            <g key={k}>
              <Ring tip={tip} d={x.d} color={PAL[k]} p={ease(f, rt(k), 16)} o={0.6} w={4} />
              {pairs(x.pts).map(([a, b], j) => (
                <Link key={j} a={a} b={b} color={PAL[k]} p={ease(f, at(scene, 2, 0.15 + (k * 3 + j) * 0.05), 10)} w={5} o={0.85} />
              ))}
            </g>
          ))}
        </g>
        <Flat a={[0, 0]} b={[2, 0]} p={flat} tag />
        <GDots sty={sty} />
        <TipDot p={tip} o={ease(f, at(scene, 0, 0.5), 10)} tagDy={52} />
      </Stage>
      <Eq y={170} tex={'\\text{corners: } 4 \\times 6 = 24'} size={52} color={C.muted} o={{ opacity: ease(f, 6, 10) }} />
      <Eq y={290} tex={'3 + 1 + 1 + 3 + 1 = 9'} size={66} o={fadeUp(f, at(scene, 3, 0.5))} />
      <Eq y={410} tex={'9 - 1 = 8'} size={72} o={fadeUp(f, at(scene, 5, 0.45))} color={C.red} />
      <Eq y={560} tex={'8 \\times 8 = 64'} size={84} color={C.green} o={fadeUp(f, at(scene, 6, 0.55))} />
      <Text x={PX} y={680} w={900} size={48} weight={800} color={C.muted} style={{ ...fadeUp(f, at(scene, 2, 0.3)), opacity: ease(f, at(scene, 2, 0.3), 12) * fadeTo(f, at(scene, 5, 0.3), 0) }}>
        3 dots → 3 pairs · 2 dots → 1 pair
      </Text>
    </>
  );
};

const Sol1Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tip: Pt = [1, 1];
  const gs = groupsOf(tip, 4);
  const big = gs.filter((x) => x.pts.length === 4);
  const two = gs.find((x) => x.pts.length === 2)!;
  const lone = gs.find((x) => x.pts.length === 1)!;
  const cols = [C.primary, C.blue, C.amber];
  const starts = [at(scene, 0, 0.2), at(scene, 2, 0.15), at(scene, 2, 0.55)];
  const sty: Record<string, Sty> = {};
  big.forEach((x, k) => {
    const s = ease(f, starts[k], 8);
    if (s > 0) x.pts.forEach((p) => (sty[key(p)] = { fill: cols[k], r: 14 + 8 * s }));
  });
  const s4 = ease(f, at(scene, 3, 0.1), 8);
  if (s4 > 0) two.pts.forEach((p) => (sty[key(p)] = { fill: PINK, r: 14 + 8 * s4 }));
  if (f >= at(scene, 3, 0.35)) sty[key(lone.pts[0])] = { fill: GREY };
  const dim = fadeTo(f, at(scene, 4, 0.05), 0.1);
  const flats: [Pt, Pt][] = [[[0, 1], [2, 1]], [[1, 0], [1, 2]], [[0, 0], [2, 2]], [[0, 2], [2, 0]]];
  const cardOut = ease(f, at(scene, 5, 0.1), 14);
  const rowO = 1 - cardOut;
  const label = (t: string, c: string, y: number, s: number) => (
    <div style={{ position: 'absolute', left: PX, top: y, display: 'flex', alignItems: 'center', gap: 22, fontSize: 48, fontWeight: 800, color: c, opacity: ease(f, s, 10) * rowO }}>
      {t}
    </div>
  );
  return (
    <>
      <Stage>
        <Clip />
        <g opacity={dim}>
          {big.map((x, k) => (
            <g key={k}>
              <Ring tip={tip} d={x.d} color={cols[k]} p={ease(f, starts[k], 16)} o={0.55} w={4} />
              {pairs(x.pts).map(([a, b], j) => (
                <Link key={j} a={a} b={b} color={cols[k]} p={ease(f, (k === 0 ? at(scene, 1, 0.1) : starts[k] + 8) + j * 6, 10)} w={5} o={0.85} />
              ))}
            </g>
          ))}
          <Ring tip={tip} d={two.d} color={PINK} p={ease(f, at(scene, 3, 0.1), 14)} o={0.55} w={4} />
          <Link a={two.pts[0]} b={two.pts[1]} color={PINK} p={ease(f, at(scene, 3, 0.2), 10)} w={5} o={0.85} />
        </g>
        {flats.map(([a, b], i) => (
          <Flat key={i} a={a} b={b} p={ease(f, at(scene, 4, 0.3 + i * 0.12), 14)} tag={i === 3} tagDy={52} />
        ))}
        <GDots sty={sty} />
        <TipDot p={tip} o={ease(f, 4, 10)} tagDy={-52} />
      </Stage>
      {label('one step: 6 handshakes', C.primary, 180, at(scene, 1, 0.3))}
      {label('diagonal: 6', C.blue, 250, at(scene, 2, 0.3))}
      {label('one-and-two steps: 6', C.amber, 320, at(scene, 2, 0.7))}
      {label('two steps: 1', PINK, 390, at(scene, 3, 0.3))}
      <Eq y={470} tex={'6 + 6 + 6 + 1 = 19'} size={64} o={{ ...fadeUp(f, at(scene, 3, 0.6)), opacity: ease(f, at(scene, 3, 0.6), 12) * rowO }} />
      <Eq y={580} tex={'19 - 4 = 15'} size={72} color={C.red} o={{ ...fadeUp(f, at(scene, 4, 0.7)), opacity: ease(f, at(scene, 4, 0.7), 12) * rowO }} />
      <Panel y={200} h={190} border={C.violet} style={{ opacity: cardOut, transform: `scale(${0.9 + 0.1 * cardOut})` }}>
        <div style={{ display: 'flex', gap: 40, alignItems: 'center', justifyContent: 'center', height: '100%', fontSize: 60, fontWeight: 900 }}>
          <span style={{ color: C.violet }}>middle 15</span>
          <span style={{ color: C.muted }}>vs</span>
          <span style={{ color: C.primary }}>corner 6</span>
        </div>
      </Panel>
      <Eq y={470} tex={'4 \\times 15 = 60'} size={92} color={C.green} o={{ ...fadeUp(f, at(scene, 5, 0.6)), opacity: ease(f, at(scene, 5, 0.6), 12) }} />
    </>
  );
};

const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const eqO = ease(f, at(scene, 0, 0.1), 12) * fadeTo(f, at(scene, 1, 0.1), 0);
  return (
    <>
      <Stage>
        <Clip />
        <GDots sty={{}} />
        <g opacity={eqO}>
          <path d="M 1150 600 L 1450 600 L 1300 340 Z" fill={C.red} fillOpacity={0.1} stroke={C.red} strokeWidth={8} strokeLinejoin="round" />
          <g stroke={C.red} strokeWidth={14} strokeLinecap="round" opacity={ease(f, at(scene, 0, 0.6), 8)}>
            <line x1={1230} y1={430} x2={1370} y2={570} />
            <line x1={1370} y1={430} x2={1230} y2={570} />
          </g>
        </g>
      </Stage>
      <Text x={PX + 150} y={650} w={800} size={50} weight={800} color={C.red} style={{ opacity: eqO }}>
        equilateral: not on grid dots
      </Text>
      <Text x={PX} y={200} w={900} size={62} weight={900} color={C.violet} style={fadeUp(f, at(scene, 1, 0.3))}>
        every triangle has one tip
      </Text>
      <Eq y={400} tex={'24 + 64 + 60 = 148'} size={78} color={C.ink} o={fadeUp(f, at(scene, 2, 0.15))} />
      <Answer x={1620} y={640} value="148" chime={CHIME} start={at(scene, 2, 0.97)} />
      <Confetti x={1620} y={640} start={at(scene, 2, 0.97)} seed={5} />
    </>
  );
};

const Sol2Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T: Pt[] = [[0, 0], [1, 2], [2, 1]];
  const glow = ease(f, at(scene, 1, 0.3), 14);
  const glowSide = (a: Pt, b: Pt) => {
    const [x1, y1] = G(a);
    const [x2, y2] = G(b);
    return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.amber} strokeWidth={8 + 8 * glow} opacity={glow * 0.8} strokeLinecap="round" />;
  };
  const [bx, by] = G([0, 2]);
  return (
    <>
      <Stage>
        <Clip />
        <g>
          {glowSide([0, 0], [2, 0])}
          {glowSide([0, 0], [0, 2])}
          {glowSide([0, 2], [2, 2])}
          {glowSide([2, 0], [2, 2])}
          <rect x={bx} y={by} width={2 * U} height={2 * U} fill="none" stroke={C.amber} strokeWidth={6} strokeDasharray="18 12" opacity={ease(f, at(scene, 0, 0.5), 14)} />
        </g>
        <Tri pts={T} color={C.primary} p={ease(f, at(scene, 1, 0.05), 26)} />
        <GDots />
      </Stage>
      <Text x={PX} y={230} w={900} size={58} weight={900} style={fadeUp(f, at(scene, 0, 0.3))}>
        Sort triangles by their <span style={{ color: C.amber }}>snug box</span>
      </Text>
      <Text x={PX} y={420} w={900} size={52} weight={800} color={C.muted} style={fadeUp(f, at(scene, 1, 0.3))}>
        the triangle touches all 4 sides of its box
      </Text>
    </>
  );
};

// ---- sol2-boxes ----
type Shape = Pt[];
type BoxDef = { w: number; h: number; shapes: Shape[]; rowLabel: string; tex: string; n: number; turnsOf?: boolean };
const BOXES: BoxDef[] = [
  { w: 1, h: 1, shapes: [[[0, 0], [1, 0], [0, 1]]], rowLabel: '1 × 1', tex: '4 \\times 9 = 36', n: 9 },
  { w: 2, h: 1, shapes: [[[0, 0], [1, 1], [2, 0]]], rowLabel: '2 × 1', tex: '2 \\times 12 = 24', n: 12 },
  { w: 3, h: 1, shapes: [], rowLabel: '3 × 1', tex: '0', n: 6 },
  { w: 2, h: 2, shapes: [[[0, 0], [2, 0], [0, 2]], [[0, 0], [1, 2], [2, 1]], [[0, 0], [2, 0], [1, 2]]], rowLabel: '2 × 2', tex: '12 \\times 4 = 48', n: 4 },
  { w: 3, h: 2, shapes: [[[0, 0], [1, 2], [3, 1]], [[0, 0], [0, 2], [3, 1]]], rowLabel: '3 × 2', tex: '6 \\times 4 = 24', n: 4 },
  { w: 3, h: 3, shapes: [[[0, 0], [2, 3], [3, 2]], [[0, 0], [1, 2], [3, 3]], [[0, 0], [1, 3], [3, 1]], [[0, 0], [0, 3], [3, 0]]], rowLabel: '3 × 3', tex: '16 \\times 1 = 16', n: 1 },
];
const SHAPE_COLS = [C.primary, C.blue, PINK, TEAL];
type Spot = { x: number; y: number; tr: boolean };
const spotsOf = (b: BoxDef): Spot[] => {
  const out: Spot[] = [];
  const orient = (w: number, h: number, tr: boolean) => {
    for (let y = 0; y + h <= 3; y++) for (let x = 0; x + w <= 3; x++) out.push({ x, y, tr });
  };
  orient(b.w, b.h, false);
  if (b.w !== b.h) orient(b.h, b.w, true);
  return out;
};
const orbit = (shape: Shape, w: number, h: number): Shape[] => {
  const ops: ((p: Pt) => Pt)[] = w === h
    ? [(p) => p, (p) => [h - p[1], p[0]], (p) => [w - p[0], h - p[1]], (p) => [p[1], w - p[0]]]
    : [(p) => p, (p) => [w - p[0], p[1]], (p) => [p[0], h - p[1]], (p) => [w - p[0], h - p[1]]];
  const seen = new Set<string>();
  const out: Shape[] = [];
  for (const op of ops) {
    const s = shape.map(op);
    const k = s.map(key).sort().join('|');
    if (!seen.has(k)) { seen.add(k); out.push(s); }
  }
  return out;
};
const tr = (s: Shape): Shape => s.map((p): Pt => [p[1], p[0]]);

const BoxSlide: React.FC<{ b: BoxDef; start: number; end: number; opacity: number; turnsFrom: number }> = ({ b, start, end, opacity, turnsFrom }) => {
  const f = useCurrentFrame();
  if (f < start || opacity <= 0) return null;
  const spots = spotsOf(b);
  const step = (end - start) / spots.length;
  const i = Math.min(spots.length - 1, Math.floor((f - start) / step));
  const dims = (s: Spot) => (s.tr ? [b.h, b.w] : [b.w, b.h]);
  const boxRect = (s: Spot, ghost: boolean) => {
    const [w, h] = dims(s);
    const [x, y] = G([s.x, s.y + h]);
    return <rect key={`${s.x}-${s.y}-${s.tr}`} x={x} y={y} width={w * U} height={h * U} fill="none" stroke={C.amber} strokeWidth={ghost ? 4 : 7} strokeDasharray="16 10" opacity={ghost ? 0.28 : 1} />;
  };
  const cur = spots[i];
  const [cw, ch] = dims(cur);
  const turning = f >= turnsFrom && b.shapes.length > 0;
  const turnIdx = Math.floor((f - turnsFrom) / 12);
  const orb = b.shapes.length ? orbit(b.shapes[0], b.w, b.h) : [];
  const place = (s: Shape): Shape => (cur.tr ? tr(s) : s).map((p): Pt => [p[0] + cur.x, p[1] + cur.y]);
  return (
    <g opacity={opacity * ease(f, start, 10)}>
      {spots.slice(0, i).map((s) => boxRect(s, true))}
      {boxRect(cur, false)}
      {!turning && b.shapes.map((s, k) => <Tri key={k} pts={place(s)} color={SHAPE_COLS[k]} p={1} o={0.9} fill={false} />)}
      {turning && orb.length > 0 && <Tri pts={place(orb[turnIdx % orb.length])} color={C.violet} p={1} />}
      {b.shapes.length === 0 && <Tag x={G([cur.x + cw / 2, cur.y + ch / 2])[0]} y={G([cur.x + cw / 2, cur.y + ch / 2])[1] - 60} t="none" color={C.muted} size={34} />}
    </g>
  );
};

const slideN = (f: number, start: number, end: number, n: number) => Math.min(n, 1 + Math.floor(Math.max(0, f - start) / ((end - start) / n)));

const Sol2Boxes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const win = BOXES.map((_, i) => {
    const s = at(scene, i, 0.08);
    const e = at(scene, i, i === 5 ? 0.35 : 0.62);
    return [s, e] as const;
  });
  return (
    <>
      <Stage>
        <Clip />
        {BOXES.map((b, i) => (
          <BoxSlide key={i} b={b} start={win[i][0]} end={win[i][1]} turnsFrom={i === 5 ? at(scene, 5, 0.5) : at(scene, i, 0.75)} opacity={i === 5 ? 1 : fadeTo(f, at(scene, i + 1, 0.0), 0, 8)} />
        ))}
        <GDots />
      </Stage>
      {BOXES.map((b, i) => {
        const n = slideN(f, win[i][0], win[i][1], b.n);
        const nOpacity = ease(f, win[i][0], 8) * fadeTo(f, at(scene, i + 1, 0), 0, 8);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: 560, top: 150, fontSize: 64, fontWeight: 900, color: C.amber, opacity: i === 5 ? 0 : nOpacity }}>×{n}</div>
            <div style={{ position: 'absolute', left: PX, top: 170 + i * 92, display: 'flex', alignItems: 'center', gap: 30, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, i, i === 2 ? 0.5 : i === 5 ? 0.45 : 0.8)) }}>
              <div style={{ width: 170, fontSize: 48, fontWeight: 800, color: C.muted }}>{b.rowLabel}</div>
              <Tex tex={b.tex} size={60} />
            </div>
          </div>
        );
      })}
      <Text x={PX} y={740} w={900} size={44} weight={800} color={C.muted} style={{ opacity: ease(f, at(scene, 3, 0.1), 10) }}>
        shapes in each box × boxes (turns count)
      </Text>
    </>
  );
};

const Sol2Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardsOut = (i: number) => ease(f, at(scene, i, 0.1), 14);
  return (
    <>
      <Stage>
        <Clip />
        <GDots />
      </Stage>
      <Eq y={190} tex={'36 + 24 + 48 + 24 + 16'} size={58} o={fadeUp(f, at(scene, 0, 0.5))} />
      <Eq y={310} tex={'= 148'} size={92} color={C.green} o={fadeUp(f, at(scene, 1, 0.1))} />
      <div style={{ position: 'absolute', left: PX + 330, top: 300, opacity: ease(f, at(scene, 1, 0.5), 10) }}>
        <svg width={100} height={100} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <Answer x={1700} y={480} value="148" chime={CHIME} start={at(scene, 1, 0.97)} />
      <Panel y={470} h={130} border={C.amber} style={{ opacity: cardsOut(2), transform: `translateY(${(1 - cardsOut(2)) * 24}px)`, width: 640 }}>
        <div style={{ fontSize: 52, fontWeight: 900, lineHeight: '100px' }}>small grid → <span style={{ color: C.amber }}>boxes</span></div>
      </Panel>
      <Panel y={640} h={130} border={C.violet} style={{ opacity: cardsOut(3), transform: `translateY(${(1 - cardsOut(3)) * 24}px)`, width: 640 }}>
        <div style={{ fontSize: 52, fontWeight: 900, lineHeight: '100px' }}>big grid → <span style={{ color: C.violet }}>tips</span></div>
      </Panel>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const card = (i: number, y: number, h: number, head: string, body: React.ReactNode) => (
    <Panel y={y} h={h} border={C.red} style={{ ...fadeUp(f, at(scene, i, 0.05)), padding: '8px 30px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 28, height: '100%' }}>
        <div style={{ fontSize: 52, fontWeight: 900, color: C.red, width: 150 }}>{head}</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>{body}</div>
      </div>
    </Panel>
  );
  const flats: [Pt, Pt][] = [[[0, 0], [2, 0]], [[0, 1], [2, 1]], [[1, 0], [1, 2]]];
  const dOn = fadeTo(f, at(scene, 1, 0.0), 0);
  const a1 = ease(f, at(scene, 1, 0.3), 20);
  const a2 = ease(f, at(scene, 2, 0.15), 24);
  return (
    <>
      <Stage>
        <Clip />
        {flats.map(([a, b], i) => <Flat key={i} a={a} b={b} p={ease(f, at(scene, 0, 0.35 + i * 0.15), 14)} o={dOn} tag={i === 2} />)}
        <Tri pts={[[0, 0], [1, 0], [0, 1]]} color={C.green} p={a1} o={fadeTo(f, at(scene, 2, 0.05), 0, 10)} />
        <Tri pts={[[1, 0], [0, 3], [2, 3]]} color={C.green} p={a2} />
        <GDots />
      </Stage>
      {card(0, 150, 120, 'D 172', <Tex tex={'24 \\text{ flat: } 8 \\times 1 + 4 \\times 4'} size={52} />)}
      {card(1, 290, 130, 'A 96', (
        <div>
          <div style={{ fontSize: 46 }}>right-angled ones only</div>
        </div>
      ))}
      {card(3, 520, 120, 'B 124', <Tex tex={'148 - 24 = 124'} size={56} />)}
      {card(4, 660, 120, 'E 196', <Tex tex={'172 + 24 = 196'} size={56} />)}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Clip />
        <GDots n={3} g={G3} start={0} />
      </Stage>
      <Text x={PX} y={230} w={900} size={64} weight={900} style={fadeUp(f, at(scene, 0, 0.2))}>
        <span style={{ color: C.violet }}>9 dots</span>, 3 by 3
      </Text>
      <Text x={PX} y={380} w={900} size={52} weight={700} style={fadeUp(f, at(scene, 1, 0.1))}>
        How many isosceles triangles have all three corners on these dots?
      </Text>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G3;
  const n = 3;
  // L0 corner twins
  const tw: [Pt, Pt][] = [[[1, 0], [0, 1]], [[2, 0], [0, 2]], [[2, 1], [1, 2]]];
  const l0 = (i: number) => at(scene, 0, 0.15 + i * 0.15);
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const sty: Record<string, Sty> = {};
  const sec = f < l1 ? 0 : f < l2 ? 1 : 2;
  const tip: Pt = sec === 0 ? [0, 0] : sec === 1 ? [1, 0] : [1, 1];
  if (sec === 0) {
    sty['1,1'] = { fill: GREY };
    tw.forEach(([a, b], i) => { const s = ease(f, l0(i), 8); if (s > 0) { sty[key(a)] = { fill: PAL[i], r: 14 + 8 * s }; sty[key(b)] = { fill: PAL[i], r: 14 + 8 * s }; } });
  }
  const eg = groupsOf([1, 0], n);
  const mg = groupsOf([1, 1], n);
  if (sec === 1) {
    const real = eg.filter((x) => x.pts.length > 1);
    eg.filter((x) => x.pts.length === 1).forEach((x) => (sty[key(x.pts[0])] = { fill: GREY }));
    real.forEach((x, k) => x.pts.forEach((p) => (sty[key(p)] = { fill: PAL[k], r: 22 })));
  }
  if (sec === 2) mg.forEach((x, k) => x.pts.forEach((p) => (sty[key(p)] = { fill: PAL[k], r: 22 })));
  const rowO = (i: number, t = 0.55) => ({ ...fadeUp(f, at(scene, i, t)) });
  return (
    <>
      <Stage>
        <Clip />
        {sec === 0 && tw.map(([a, b], i) => (
          <g key={i}>
            <Ring tip={tip} d={d2(tip, a)} color={PAL[i]} p={ease(f, l0(i), 14)} g={g} o={0.55} w={4} />
            <Link a={a} b={b} color={PAL[i]} p={ease(f, l0(i) + 6, 10)} g={g} w={4} o={0.7} />
          </g>
        ))}
        {sec === 1 && eg.filter((x) => x.pts.length > 1).map((x, k) => (
          <g key={k}>
            <Ring tip={tip} d={x.d} color={PAL[k]} p={ease(f, l1 + 10 + k * 14, 14)} g={g} o={0.55} w={4} />
            {pairs(x.pts).map(([a, b], j) => <Link key={j} a={a} b={b} color={PAL[k]} p={ease(f, l1 + 20 + k * 14 + j * 5, 10)} g={g} w={5} o={0.8} />)}
          </g>
        ))}
        {sec === 1 && <Flat a={[0, 0]} b={[2, 0]} p={ease(f, at(scene, 1, 0.5), 20)} g={g} tag />}
        {sec === 2 && mg.filter((x) => x.pts.length === 4).map((x, k) => (
          <g key={k}>
            <Ring tip={tip} d={x.d} color={PAL[k]} p={ease(f, l2 + 8 + k * 30, 16)} g={g} o={0.55} w={4} />
            {pairs(x.pts).map(([a, b], j) => <Link key={j} a={a} b={b} color={PAL[k]} p={ease(f, l2 + 14 + k * 30 + j * 4, 10)} g={g} w={5} o={0.75} />)}
          </g>
        ))}
        {sec === 2 && ([[[0, 1], [2, 1]], [[1, 0], [1, 2]], [[0, 0], [2, 2]], [[0, 2], [2, 0]]] as [Pt, Pt][]).map(([a, b], i) => <Flat key={i} a={a} b={b} p={ease(f, at(scene, 2, 0.45 + i * 0.1), 12)} g={g} tag={i === 3} tagDy={52} />)}
        <GDots n={n} g={g} sty={sty} />
        <TipDot p={tip} o={1} g={g} tagDy={-52} />
      </Stage>
      <Eq y={200} tex={'3 \\times 4 = 12'} size={72} o={rowO(0)} />
      <Eq y={200} tex={'5 - 1 = 4'} size={72} o={{ opacity: 0 }} x={-999} />
      <Eq y={330} tex={'5 - 1 = 4'} size={64} color={C.red} o={rowO(1, 0.25)} />
      <Eq y={330} tex={'4 \\times 4 = 16'} size={64} o={{ opacity: 0 }} x={-999} />
      <Eq y={430} tex={'4 \\times 4 = 16'} size={72} o={rowO(1, 0.7)} />
      <Eq y={560} tex={'6 + 6 - 4 = 8'} size={72} o={rowO(2, 0.6)} />
      <Eq y={700} tex={'12 + 16 + 8 = 36'} size={80} color={C.green} o={rowO(3, 0.3)} />
      <Answer x={1700} y={640} value="36" chime={CHIME} start={at(scene, 3, 0.97)} />
      <Confetti x={1700} y={640} start={at(scene, 3, 0.97)} seed={9} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, at(scene, 2, 0.0));
  const steps = [['tip', C.violet], ['equal pairs', C.primary], ['drop line-ups', C.red], ['no double counts', C.blue]] as const;
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 160, width: 1600, height: 560, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * cardOut }}>
        <div style={{ position: 'absolute', left: 70, top: 50, fontSize: 48, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 150, display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center', width: 1520 }}>
          {steps.map(([t, c], i) => (
            <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 12, ...fadeUp(f, at(scene, i < 2 ? 0 : 1, i % 2 === 0 ? 0.25 : 0.6)) }}>
              <div style={{ background: c, color: '#fff', borderRadius: 999, padding: '10px 24px', fontSize: 42, fontWeight: 900 }}>{t}</div>
              {i < 3 && <div style={{ fontSize: 52, fontWeight: 900, color: C.muted }}>→</div>}
            </div>
          ))}
        </div>
        <div style={{ position: 'absolute', left: 70, top: 400, width: 1400, fontSize: 52, fontWeight: 800, color: C.muted, ...fadeUp(f, at(scene, 1, 0.5)) }}>
          Pair up dots that are equally far from the tip.
        </div>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="You've got this!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(4, G, 'How many isosceles triangles?'),
  'sol1-idea': Sol1Idea,
  'sol1-corner': Sol1Corner,
  'sol1-edge': Sol1Edge,
  'sol1-middle': Sol1Middle,
  'sol1-total': Sol1Total,
  'sol2-idea': Sol2Idea,
  'sol2-boxes': Sol2Boxes,
  'sol2-total': Sol2Total,
  traps: Traps,
  variant: Variant,
  try2: makePause(3, G3, '9 dots. How many isosceles triangles?'),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: big 4x4 grid, two green isosceles triangles and a red flat line-up with a cross. No answer.
const TG = makeGrid(90, 560, 150);
const tg = (p: Pt): Pt => { const q = TG([p[0], -p[1]]); return q; };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span key="a" style={{ color: C.red }}>172?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Tri pts={[[1, 0], [0, 3], [2, 3]]} color={C.green} p={1} g={tg} />
      <Flat a={[0, 1]} b={[2, 1]} p={1} g={tg} />
      <GDots g={tg} sty={Object.fromEntries(allPts(4).map((p) => [key(p), { r: 17 }]))} />
      <g stroke={C.red} strokeWidth={18} strokeLinecap="round">
        <line x1={tg([1, 1])[0] - 28} y1={tg([1, 1])[1] - 28} x2={tg([1, 1])[0] + 28} y2={tg([1, 1])[1] + 28} />
        <line x1={tg([1, 1])[0] + 28} y1={tg([1, 1])[1] - 28} x2={tg([1, 1])[0] - 28} y2={tg([1, 1])[1] + 28} />
      </g>
    </svg>
  </ThumbFrame>
);
