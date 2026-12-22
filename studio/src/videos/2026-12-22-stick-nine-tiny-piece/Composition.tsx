import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { NUNITO } from '../../lib/fonts';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Choices, Mark, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-stick-nine-tiny-piece';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = '#0cc281';
const PURPLE = '#7b61ff';
const ORANGE = '#f59f0a';
const COL = [GREEN, PURPLE, ORANGE];
const RED = C.red;
const GREY = '#9aa3b5';
const OKG = C.green;
const GRIDC = '#c9d0de';

// ---------- geometry (maths coordinates, y up; every count is asserted in verify.py) ----------
type M = (x: number, y: number) => Pt;
const mk = (N: number): M => {
  const u = 660 / N;
  return (x, y) => [190 + u * x, 820 - u * y];
};
const M9 = mk(9);
const M10 = mk(10);
const tp = (ps: Pt[], m: M): Pt[] => ps.map((p) => m(p[0], p[1]));
const pathOf = (ps: Pt[]) => `M ${ps.map((p) => p.join(' ')).join(' L ')} Z`;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const cen = (ps: Pt[]): Pt => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];

const TRI9: Pt[] = [[0, 0], [0, 9], [9, 9]];
const COR9: Pt[][] = [[[5, 5], [5, 9], [9, 9]], [[0, 0], [0, 4], [4, 4]], [[0, 5], [0, 9], [4, 9]]];
const OUT9: Pt[] = [[0, 4], [0, 5], [4, 9], [5, 9], [5, 5], [4, 4]];
const INT9: Pt[] = [[1, 2], [1, 8], [7, 8]];
const ICOR9: Pt[][] = [[[5, 6], [5, 8], [7, 8]], [[1, 2], [1, 4], [3, 4]], [[1, 6], [1, 8], [3, 8]]];
const IHEX9: Pt[] = [[1, 4], [1, 6], [3, 8], [5, 8], [5, 6], [3, 4]];
const STRIPS9: Pt[][] = [[[0, 4], [0, 5], [1, 6], [1, 4]], [[3, 8], [4, 9], [5, 9], [5, 8]], [[3, 4], [4, 4], [5, 5], [5, 6]]];
// the 2-triangle part of each strip, and its third small triangle
const SQ9: Pt[][] = [[[0, 4], [0, 5], [1, 5], [1, 4]], [[4, 8], [5, 8], [5, 9], [4, 9]], [[4, 4], [5, 5], [5, 6], [4, 5]]];
const TR9: Pt[][] = [[[0, 5], [1, 5], [1, 6]], [[3, 8], [4, 8], [4, 9]], [[3, 4], [4, 4], [4, 5]]];
const ROWS9: Pt[][] = [5, 6, 7, 8].map((a): Pt[] => [[5, a], [5, a + 1], [a + 1, a + 1], [a, a]]);

const COR10: Pt[][] = [[[6, 6], [6, 10], [10, 10]], [[0, 0], [0, 4], [4, 4]], [[0, 6], [0, 10], [4, 10]]];
const OUT10: Pt[] = [[0, 4], [0, 6], [4, 10], [6, 10], [6, 6], [4, 4]];
const INT10: Pt[] = [[1, 2], [1, 9], [8, 9]];
const ICOR10: Pt[][] = [[[6, 7], [6, 9], [8, 9]], [[1, 2], [1, 4], [3, 4]], [[1, 7], [1, 9], [3, 9]]];
const IHEX10: Pt[] = [[1, 4], [1, 7], [3, 9], [6, 9], [6, 7], [3, 4]];
const STRIP10: Pt[] = [[0, 4], [0, 6], [1, 7], [1, 4]];

// ---------- small helpers ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; opacity?: number }> = ({ x, y, tex, start, size = 56, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  if (opacity <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity, ...fadeUp(f, start) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; opacity?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, color = C.ink, size = 46, opacity = 1, w, center, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      {children}
    </div>
  );
};
const Pg: React.FC<{ pts: Pt[]; fill?: string; fo?: number; stroke?: string; sw?: number; op?: number; dash?: string }> = ({ pts, fill = 'none', fo = 1, stroke = 'none', sw = 5, op = 1, dash }) =>
  op <= 0 ? null : <path d={pathOf(pts)} fill={fill} fillOpacity={fo} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} opacity={op} />;
const Ln: React.FC<{ a: Pt; b: Pt; color?: string; sw?: number; op?: number; dash?: string; prog?: number }> = ({ a, b, color = C.ink, sw = 4, op = 1, dash, prog = 1 }) => {
  if (op <= 0 || prog <= 0) return null;
  const e: Pt = [lerp(a[0], b[0], prog), lerp(a[1], b[1], prog)];
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray={dash} opacity={op} />;
};
const T: React.FC<{ x: number; y: number; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; op?: number; halo?: boolean; children: React.ReactNode }> = ({ x, y, size = 48, fill = C.ink, anchor = 'middle', weight = 900, op = 1, halo = true, children }) =>
  op <= 0 ? null : (
    <text x={x} y={y} fontFamily={NUNITO} fontSize={size} fontWeight={weight} fill={fill} textAnchor={anchor} dominantBaseline="middle" opacity={op} stroke={halo ? C.bg : 'none'} strokeWidth={halo ? 8 : 0} paintOrder="stroke">
      {children}
    </text>
  );
const Dot: React.FC<{ p: Pt; r?: number; color?: string; op?: number }> = ({ p, r = 15, color = C.ink, op = 1 }) =>
  op <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={4} opacity={op} />;
/** A dimension bracket between screen points a and b, pushed (dx, dy) away; label at the middle pushed (lx, ly) further. */
const Bracket: React.FC<{ a: Pt; b: Pt; dx: number; dy: number; lx: number; ly: number; label: string; op: number; color?: string; size?: number }> = ({ a, b, dx, dy, lx, ly, label, op, color = C.ink, size = 48 }) => {
  if (op <= 0) return null;
  const A: Pt = [a[0] + dx, a[1] + dy], B: Pt = [b[0] + dx, b[1] + dy];
  const tk = 14;
  const h = Math.hypot(dx, dy) || 1;
  const ux = dx / h, uy = dy / h;
  return (
    <g opacity={op}>
      <Ln a={A} b={B} color={color} sw={6} />
      <Ln a={[A[0] - ux * tk, A[1] - uy * tk]} b={[A[0] + ux * tk, A[1] + uy * tk]} color={color} sw={6} />
      <Ln a={[B[0] - ux * tk, B[1] - uy * tk]} b={[B[0] + ux * tk, B[1] + uy * tk]} color={color} sw={6} />
      <T x={(A[0] + B[0]) / 2 + lx} y={(A[1] + B[1]) / 2 + ly} size={size} fill={color}>{label}</T>
    </g>
  );
};
const Cross: React.FC<{ x: number; y: number; r?: number; op?: number }> = ({ x, y, r = 27, op = 1 }) => (
  <g opacity={op}>
    <circle cx={x} cy={y} r={r} fill={RED} />
    <path d={`M ${x - r * 0.4} ${y - r * 0.4} L ${x + r * 0.4} ${y + r * 0.4} M ${x + r * 0.4} ${y - r * 0.4} L ${x - r * 0.4} ${y + r * 0.4}`} stroke="#fff" strokeWidth={r * 0.22} fill="none" strokeLinecap="round" />
  </g>
);
const Badge: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, background: OKG, color: '#fff', borderRadius: 999, padding: '10px 50px', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {children}
        </div>
      )}
    </>
  );
};

// ---------- the stick (a, b are fractions of N) ----------
const Stick: React.FC<{
  x0: number; y: number; w: number; a: number; b: number; N?: number; h?: number; gap?: number; opacity?: number;
  labels?: (React.ReactNode | null)[]; lsize?: number; marks?: { v: number; label: string }[]; ruler?: boolean; crack?: number;
  tags?: { i: number; text: string; color: string; op?: number }[];
}> = ({ x0, y, w, a, b, N = 9, h = 50, gap = 0, opacity = 1, labels = [], lsize = 46, marks = [], ruler = false, crack = 0, tags = [] }) => {
  if (opacity <= 0) return null;
  const bounds = [0, a, b, 1];
  const cx = (i: number) => x0 + ((bounds[i] + bounds[i + 1]) / 2) * w + (i - 1) * gap;
  return (
    <div style={{ opacity }}>
      <Stage>
        {[0, 1, 2].map((i) => {
          const px = x0 + bounds[i] * w + (i - 1) * gap;
          const pw = (bounds[i + 1] - bounds[i]) * w;
          return <rect key={i} x={px + 1} y={y} width={Math.max(0, pw - 2)} height={h} rx={10} fill={COL[i]} />;
        })}
        {ruler && Array.from({ length: N + 1 }, (_, k) => k).map((k) => (
          <g key={k}>
            <Ln a={[x0 + (k / N) * w, y + h + 8]} b={[x0 + (k / N) * w, y + h + 26]} color={C.muted} sw={4} />
            <T x={x0 + (k / N) * w} y={y + h + 52} size={38} fill={C.muted} weight={800} halo={false}>{k}</T>
          </g>
        ))}
        {marks.map((m, i) => (
          <g key={i}>
            <Ln a={[x0 + m.v * w, y - 10]} b={[x0 + m.v * w, y + h + 8]} color={C.ink} sw={6} />
            <T x={x0 + m.v * w} y={y - 34} size={46}>{m.label}</T>
          </g>
        ))}
        {crack > 0 && [a, b].map((v, i) => (
          <path key={i} d={`M ${x0 + v * w + (i === 0 ? 0 : gap) - 14} ${y - 22} l 14 18 l -14 18 l 14 18 l -14 18 l 14 18`} stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={crack} />
        ))}
      </Stage>
      {labels.map((l, i) =>
        l === null || l === undefined ? null : (
          <div key={i} style={{ position: 'absolute', left: cx(i), top: y - 8, transform: 'translate(-50%, -100%)', fontSize: lsize, fontWeight: 900, color: COL[i], whiteSpace: 'nowrap' }}>
            {l}
          </div>
        ),
      )}
      {tags.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: cx(t.i), top: y - 14, transform: 'translate(-50%, -100%)', fontSize: 54, fontWeight: 900, color: t.color, whiteSpace: 'nowrap', opacity: t.op ?? 1 }}>
          {t.text}
        </div>
      ))}
    </div>
  );
};
const A0 = 2.3 / 9, B0 = 6.1 / 9;
const PANEL = { x0: 1080, y: 170, w: 740 };

// ---------- the plane ----------
const Grid: React.FC<{ m: M; N: number; op?: number }> = ({ m, N, op = 1 }) => {
  const ls: [Pt, Pt][] = [];
  for (let k = 1; k < N; k++) {
    ls.push([m(k, k), m(k, N)]);
    ls.push([m(0, k), m(k, k)]);
    ls.push([m(0, k), m(N - k, N)]);
  }
  return (
    <g>
      <g opacity={op}>{ls.map((l, i) => <Ln key={i} a={l[0]} b={l[1]} color={GRIDC} sw={2.5} />)}</g>
      <Pg pts={tp([[0, 0], [0, N], [N, N]], m)} stroke={C.ink} sw={5} />
    </g>
  );
};
const Ticks: React.FC<{ m: M; N: number; op?: number }> = ({ m, N, op = 1 }) => (
  <g opacity={op}>
    {Array.from({ length: N + 1 }, (_, k) => k).map((k) => (
      <g key={k}>
        <T x={m(k, 0)[0]} y={m(0, 0)[1] + 30} size={36} fill={C.muted} weight={800} halo={false}>{k}</T>
        {k > 0 && <T x={m(0, k)[0] - 16} y={m(0, k)[1]} size={36} fill={C.muted} weight={800} anchor="end" halo={false}>{k}</T>}
      </g>
    ))}
    <T x={m(N, 0)[0] + 40} y={m(0, 0)[1] + 30} size={44} fill={C.ink}>x</T>
    <T x={m(0, 0)[0] - 30} y={m(0, N)[1] - 30} size={44} fill={C.ink}>y</T>
  </g>
);
const Wall: React.FC<{ a: Pt; b: Pt; color: string; m: M; f: number; start: number; sw?: number }> = ({ a, b, color, m, f, start, sw = 9 }) => (
  <Ln a={m(a[0], a[1])} b={m(b[0], b[1])} color={color} sw={sw} prog={ease(f, start, 18)} />
);
const Reg: React.FC<{ pts: Pt[]; m: M; f: number; start: number; color?: string; fo?: number; sw?: number; mul?: number }> = ({ pts, m, f, start, color = RED, fo = 0.4, sw = 5, mul = 1 }) => {
  const p = ease(f, start, 14) * mul;
  return <Pg pts={tp(pts, m)} fill={color} fo={fo * p} stroke={color} sw={sw} op={p} />;
};
const Num: React.FC<{ p: Pt; m: M; label: string; op: number; color?: string; size?: number; halo?: boolean }> = ({ p, m, label, op, color = C.ink, size = 46, halo = true }) => {
  const q = m(p[0], p[1]);
  return <T x={q[0]} y={q[1] + 2} size={size} fill={color} op={op} halo={halo}>{label}</T>;
};

// ---------- Scene: intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const snap = at(scene, 0, 0.55);
  const gap = ease(f, snap, 16) * 26;
  const l2 = at(scene, 1, 0);
  return (
    <>
      <Stick x0={360} y={420} w={1200} a={A0} b={B0} h={70} gap={gap} ruler crack={ease(f, snap - 6, 6) * (1 - ease(f, snap + 40, 20))}
        tags={[{ i: 0, text: '< 1 ?', color: GREEN, op: ease(f, l2 + 10, 12) }, { i: 1, text: '< 5 ?', color: PURPLE, op: ease(f, l2 + 40, 12) }]} />
      <Tag x={0} y={650} w={1920} center start={at(scene, 1, 0.55)} size={60} color={PURPLE}>Guess now!</Tag>
    </>
  );
};

// ---------- Scene: question ----------
const CH = ['\\dfrac1{27}', '\\dfrac2{27}', '\\dfrac19', '\\dfrac8{27}', '\\dfrac{11}{27}'];
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number) => at(scene, 0, 0.45 + 0.1 * i);
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 110, width: 1720, height: 520, background: C.card, borderRadius: 36, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) }} />
      <Text x={150} y={130} w={600} size={42} color={C.primary} weight={900} style={fadeUp(f, 4)}>Question</Text>
      <Text x={150} y={190} w={1640} size={48} weight={700} style={{ ...fadeUp(f, 8), lineHeight: 1.4 }}>
        A stick of length 9 is cut at 2 points, chosen independently at random. That makes 3 pieces. What is the probability that the{' '}
        <Mark on={at(scene, 1, 0.3)}>shortest piece is shorter than 1</Mark>, and the <Mark on={at(scene, 2, 0.3)}>longest piece is shorter than 5</Mark>?
      </Text>
      <Stick x0={360} y={450} w={1200} a={A0} b={B0} h={50} ruler opacity={ease(f, at(scene, 0, 0.3), 14)} />
      <Choices x={160} y={680} start={c} items={CH.map((t) => <Tex key={t} tex={t} size={56} />)} />
    </>
  );
};

// ---------- Scene: asked ----------
const Chip: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode }> = ({ x, y, start, color, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, border: `6px solid ${color}`, borderRadius: 28, padding: '14px 40px', whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stick x0={360} y={250} w={1200} a={A0} b={B0} h={60} gap={14} ruler
        tags={[0, 1, 2].map((i) => ({ i, text: '< 5', color: COL[i], op: ease(f, at(scene, 1, 0.45 + 0.12 * i), 10) }))} />
      <Chip x={300} y={470} start={at(scene, 0, 0.2)} color={GREEN}><Tex tex={'\\text{some piece}<1'} size={58} /></Chip>
      <Chip x={300} y={620} start={at(scene, 1, 0.1)} color={PURPLE}><Tex tex={'\\text{longest}<5\\iff\\text{every piece}<5'} size={58} /></Chip>
    </>
  );
};

// ---------- pause ----------
const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={100} y={130} w={1150} size={46} style={{ ...fadeUp(f, 4), lineHeight: 1.35 }}>
        {variant ? (
          <>A stick of length <b>10</b> is cut at 2 random points. What is the chance the shortest piece is under <b>1</b> and the longest is under <b>6</b>?</>
        ) : (
          <>A stick of length <b>9</b> is cut at 2 random points. What is the chance the shortest piece is under <b>1</b> and the longest is under <b>5</b>?</>
        )}
      </Text>
      <Stick x0={100} y={440} w={1000} a={variant ? 0.3 : A0} b={variant ? 0.67 : B0} N={variant ? 10 : 9} ruler opacity={ease(f, 8, 12)} />
      {!variant && <Choices x={100} y={650} start={() => 10} items={CH.map((t) => <Tex key={t} tex={t} size={50} />)} />}
      <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
    </>
  );
};

// ---------- Scene: sol1-setup ----------
const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const m = M9;
  const l2 = s(1), l3 = s(2), l4 = s(3), l5 = s(4), l6 = s(5);
  const s2 = ease(f, l2, 28);
  const x0 = lerp(360, PANEL.x0, s2), w = lerp(1200, PANEL.w, s2), y = lerp(430, PANEL.y, s2);
  const d: Pt = [2.3, 6.1];
  const pm = m(d[0], d[1]);
  const mir = ease(f, l3 + 10, 18);
  const dimB = 1 - ease(f, l3 + 60, 24);
  const gridOn = ease(f, l5, 18);
  const diagHalves: Pt[][] = Array.from({ length: 9 }, (_, i): Pt[] => [[i, i], [i, i + 1], [i + 1, i + 1]]);
  const flash = ease(f, l6, 10) * (0.5 + 0.5 * Math.sin(((f - l6) / 30) * 2 * Math.PI * 1.5));
  return (
    <>
      <Stage>
        <g opacity={ease(f, l2 + 12, 16)}>
          <Pg pts={tp([[0, 0], [9, 0], [9, 9], [0, 9]], m)} fill={GREY} fo={0.08} stroke={GREY} sw={4} />
          <Pg pts={tp([[0, 0], [9, 0], [9, 9]], m)} fill={GREY} fo={0.12 * dimB} op={dimB} />
          <Pg pts={tp(TRI9, m)} fill={C.blue} fo={0.16 * ease(f, l3 + 40, 20) * (1 - 0.7 * gridOn)} stroke={C.blue} sw={5} op={ease(f, l3 + 40, 20)} />
          <Ln a={m(0, 0)} b={m(9, 9)} color={C.ink} sw={6} prog={ease(f, l3, 24)} />
          <Ticks m={m} N={9} />
          <Ln a={pm} b={m(d[0], 0)} color={C.muted} sw={4} dash="10 10" />
          <Ln a={pm} b={m(0, d[1])} color={C.muted} sw={4} dash="10 10" />
          <Dot p={pm} r={17} op={ease(f, l2 + 30, 8)} />
          <Dot p={m(d[1], d[0])} r={15} color={GREY} op={mir * dimB} />
          <Ln a={m(d[0], d[1])} b={m(d[1], d[0])} color={C.muted} sw={4} dash="4 10" prog={mir} op={dimB} />
          <T x={m(d[0], 0)[0]} y={m(0, 0)[1] - 22} size={44} fill={C.ink} op={ease(f, l2 + 30, 8)}>x</T>
          <T x={m(0, 0)[0] + 28} y={m(0, d[1])[1]} size={44} fill={C.ink} op={ease(f, l2 + 30, 8)}>y</T>
        </g>
        <g opacity={gridOn}><Grid m={m} N={9} /></g>
        {diagHalves.map((p, i) => <Pg key={i} pts={tp(p, m)} fill={PURPLE} fo={0.55 * flash} op={flash} />)}
      </Stage>
      <Tag x={m(5.6, 1.6)[0]} y={m(5.6, 1.6)[1]} start={l3 + 20} size={44} color={C.muted} opacity={dimB}>mirror image</Tag>
      <Stick x0={x0} y={y} w={w} a={A0} b={B0} ruler={f >= l2}
        labels={f >= l4 ? ['x', 'y − x', '9 − y'] : []} lsize={50} marks={f < l4 ? [{ v: A0, label: 'x' }, { v: B0, label: 'y' }] : []} />
      <Eq x={1000} y={360} start={l5 + 20} size={56} tex={'36\\times2=72'} />
      <Eq x={1000} y={450} start={l6 + 10} size={56} tex={'72+9=81'} />
      <Eq x={1000} y={560} start={s(6, 0.15)} size={62} color={PURPLE} tex={'\\text{chance}=\\dfrac{\\text{winners}}{81}'} />
    </>
  );
};

// ---------- Scene: sol1-all5 ----------
const All5: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const m = M9;
  const rowS = (k: number) => s(2, 0.12 + 0.17 * k);
  const rowsFade = fadeTo(f, s(3, 0.1), 0, 10);
  const hexOn = ease(f, s(5, 0.55), 18);
  const cnt = [1, 3, 5, 7];
  return (
    <>
      <Stage>
        <Grid m={m} N={9} />
        <Ticks m={m} N={9} />
        <Reg pts={COR9[0]} m={m} f={f} start={s(1, 0.45)} fo={0.22} sw={5} mul={1 - hexOn * 0.55} />
        {ROWS9.map((r, k) => <Reg key={k} pts={r} m={m} f={f} start={rowS(k)} fo={0.45} sw={3} mul={(1 - hexOn) * 0.9} />)}
        <Wall a={[5, 5]} b={[5, 9]} color={GREEN} m={m} f={f} start={s(1, 0.2)} />
        <Bracket a={m(5, 5)} b={m(5, 9)} dx={-34} dy={0} lx={-34} ly={0} label="4" op={ease(f, s(1, 0.6), 12)} color={GREEN} />
        {ROWS9.map((r, k) => (
          <Num key={k} p={[5 + k + 1.5, 5 + k + 0.5]} m={m} label={`${cnt[k]}`} op={ease(f, rowS(k) + 6, 8) * rowsFade} color={RED} />
        ))}
        {[1, 2].map((i) => <Reg key={i} pts={COR9[i]} m={m} f={f} start={s(3, 0.2 + 0.3 * (i - 1))} fo={0.4} mul={1 - hexOn * 0.55} />)}
        <Wall a={[0, 4]} b={[4, 4]} color={ORANGE} m={m} f={f} start={s(3, 0.12)} sw={8} />
        <Wall a={[0, 5]} b={[4, 9]} color={PURPLE} m={m} f={f} start={s(3, 0.42)} sw={8} />
        {COR9.map((c, i) => <Num key={i} p={cen(c)} m={m} label="16" op={ease(f, i === 0 ? s(3, 0.1) : s(3, 0.3 + 0.3 * (i - 1)) + 10, 8) * (1 - hexOn * 0.6)} color={RED} size={50} />)}
        <Pg pts={tp(OUT9, m)} fill={GREEN} fo={0.3 * hexOn} stroke={GREEN} sw={8} op={hexOn} />
        <Num p={[3, 6.4]} m={m} label="33" op={hexOn} color={C.ink} size={56} />
      </Stage>
      <Tag x={1000} y={200} start={s(0, 0.5)} size={50}>left piece = x ≥ 5 ?</Tag>
      <Eq x={1000} y={290} start={s(1, 0.55)} size={56} color={GREEN} tex={'x\\ge5\\;\\Rightarrow\\;\\text{side }4'} />
      <Eq x={1000} y={385} start={s(2, 0.7)} size={56} tex={'1+3+5+7=16'} />
      <Eq x={1000} y={470} start={s(2, 0.88)} size={56} tex={'4\\times4=16'} />
      <Tag x={1000} y={560} start={s(3, 0.4)} size={46} color={RED}>3 corners × 16 each</Tag>
      <Eq x={1000} y={620} start={s(4, 0.3)} size={56} color={OKG} tex={'5+5=10>9'} />
      <Tag x={1480} y={632} start={s(4, 0.55)} size={44} color={OKG}>no overlap!</Tag>
      <Eq x={1000} y={720} start={s(5, 0.2)} size={58} tex={'81-3\\times16=33'} />
    </>
  );
};

// ---------- Scene: sol1-min1 ----------
const Min1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const m = M9;
  const wall = (i: number) => s(1, 0.12 + 0.25 * i) + 20;
    return (
    <>
      <Stage>
        <Grid m={m} N={9} />
        <Ticks m={m} N={9} />
        <Pg pts={tp(OUT9, m)} stroke={GREY} sw={3} op={0.7} />
        <Wall a={[1, 1]} b={[1, 9]} color={PURPLE} m={m} f={f} start={wall(0)} sw={7} />
        <Wall a={[0, 8]} b={[8, 8]} color={PURPLE} m={m} f={f} start={wall(1)} sw={7} />
        <Wall a={[0, 1]} b={[8, 9]} color={PURPLE} m={m} f={f} start={wall(2)} sw={7} />
        <T x={m(1, 9)[0]} y={m(1, 9)[1] - 34} size={44} fill={PURPLE} op={ease(f, wall(0) + 12, 8)}>x = 1</T>
        <T x={m(8, 8)[0] + 18} y={m(8, 8)[1] + 44} size={44} fill={PURPLE} anchor="start" op={ease(f, wall(1) + 12, 8)}>y = 8</T>
        <T x={m(8, 9)[0] + 52} y={m(8, 9)[1] - 14} size={44} fill={PURPLE} anchor="start" op={ease(f, wall(2) + 12, 8)}>y − x = 1</T>
        <Reg pts={INT9} m={m} f={f} start={s(2, 0.3)} color={PURPLE} fo={0.14} sw={8} />
        <Bracket a={m(1, 2)} b={m(1, 8)} dx={34} dy={0} lx={32} ly={0} label="6" op={ease(f, s(2, 0.6), 12)} color={PURPLE} />
        {ICOR9.map((c, i) => <Reg key={i} pts={c} m={m} f={f} start={i === 0 ? s(4, 0.25) : s(5, 0.15 + 0.2 * (i - 1))} fo={0.5} />)}
        <Bracket a={m(5, 6)} b={m(5, 8)} dx={-30} dy={0} lx={-26} ly={0} label="2" op={ease(f, s(4, 0.45), 12)} size={44} />
        {ICOR9.map((c, i) => <Num key={i} p={cen(c)} m={m} label="4" op={ease(f, i === 0 ? s(4, 0.6) : s(5, 0.3 + 0.2 * (i - 1)), 8)} color="#fff" size={44} halo={false} />)}
        <Pg pts={tp(IHEX9, m)} fill={PURPLE} fo={0.45 * ease(f, s(5, 0.7), 16)} stroke={PURPLE} sw={7} op={ease(f, s(5, 0.7), 16)} />
        <Num p={cen(IHEX9)} m={m} label="24" op={ease(f, s(5, 0.8), 10)} size={58} />
      </Stage>
      <Tag x={1000} y={190} start={s(0, 0.3)} size={48} color={PURPLE}>don't want: every piece ≥ 1</Tag>
      <Eq x={1000} y={270} start={s(1, 0.3)} size={52} tex={'x\\ge1'} />
      <Eq x={1000} y={345} start={s(1, 0.55)} size={52} tex={'y\\le8'} />
      <Eq x={1000} y={420} start={s(1, 0.8)} size={52} tex={'y-x\\ge1'} />
      <Eq x={1000} y={520} start={s(3, 0.3)} size={58} tex={'6\\times6=36'} />
      <Eq x={1000} y={610} start={s(5, 0.15)} size={56} color={RED} tex={'3\\times4=12'} />
      <Eq x={1000} y={700} start={s(5, 0.55)} size={58} color={PURPLE} tex={'36-12=24'} />
    </>
  );
};

// ---------- Scene: sol1-answer ----------
const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const m = M9;
  const grey = ease(f, s(0, 0.55), 18);
  const ring = ease(f, s(1, 0.5), 20);
  const ringPath = `${pathOf(tp(OUT9, m))} ${pathOf(tp(IHEX9, m))}`;
  return (
    <>
      <Stage>
        <Grid m={m} N={9} />
        <Ticks m={m} N={9} />
        <Pg pts={tp(OUT9, m)} fill={GREEN} fo={0.22 * (1 - ring)} stroke={GREEN} sw={7} />
        <Pg pts={tp(IHEX9, m)} fill={grey > 0.5 ? GREY : PURPLE} fo={0.45 * (1 - grey) + 0.14 * grey} stroke={grey > 0.5 ? GREY : PURPLE} sw={7} op={ease(f, 0, 10)} />
        <Cross x={m(3, 6)[0]} y={m(3, 6)[1]} r={34} op={grey} />
        {ring > 0 && <path d={ringPath} fillRule="evenodd" fill={OKG} fillOpacity={0.6 * ring} stroke={OKG} strokeWidth={6} opacity={ring} />}
      </Stage>
      <Tag x={1000} y={200} start={s(0, 0.5)} size={46} color={PURPLE}>every piece in [1, 5): 24</Tag>
      <Tag x={1000} y={270} start={s(0, 0.6)} size={46} color={RED}>no piece under 1: remove!</Tag>
      <Eq x={1000} y={400} start={s(1, 0.3)} size={70} tex={'33-24=9'} />
      <Badge x={1440} y={560} start={s(2, 0.88)}>
        <span>C</span>
        <span>9/81 = 1/9</span>
      </Badge>
    </>
  );
};

// ---------- Scene: sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const m = M9;
  const mz: M = (x, y) => [1100 + 200 * x, 740 - 200 * (y - 3.8)];
  const pulse = (i: number) => (f >= s(i, 0.1) && f < s(i, 0.1) + 40 ? 0.18 * Math.max(0, Math.sin(((f - s(i, 0.1)) / 30) * Math.PI * 2 * 0.9)) : 0);
  const band = ease(f, s(2, 0.4), 16) * (1 - ease(f, s(6, 0), 12));
  const insetOn = ease(f, s(2, 0.8), 16) * (1 - ease(f, s(6, 0), 10));
  const split = ease(f, s(5, 0.2), 14);
  const l4 = (t: number) => ease(f, s(3, t), 14);
  return (
    <>
      <Stage>
        <Grid m={m} N={9} />
        <Ticks m={m} N={9} />
        {STRIPS9.map((p, i) => (
          <Pg key={i} pts={tp(p, m)} fill={OKG} fo={0.5 + pulse(i === 0 ? 0 : 1)} stroke={OKG} sw={6} op={ease(f, i === 0 ? s(0, 0.15) : s(1, 0.1 + 0.3 * (i - 1)), 14)} />
        ))}
        <Pg pts={tp([[0, 0], [0, 9], [1, 9], [1, 1]], m)} fill={PURPLE} fo={0.12 * band} op={band} />
        <Ln a={m(1, 1)} b={m(1, 9)} color={PURPLE} sw={6} op={band} />
        <g opacity={insetOn}>
          <rect x={1060} y={150} width={820} height={660} rx={30} fill={C.card} stroke={C.line} strokeWidth={4} />
          <Pg pts={tp(STRIPS9[0], mz)} fill={OKG} fo={0.35} stroke={OKG} sw={6} />
          <Ln a={mz(0, 5)} b={mz(1, 5)} color={split > 0 ? C.ink : GRIDC} sw={split > 0 ? 5 : 3} dash={split > 0 ? '10 8' : undefined} />
          <Ln a={mz(0, 3.8)} b={mz(0, 6.2)} color={C.ink} sw={6} />
          <Ln a={mz(1, 3.8)} b={mz(1, 6.2)} color={C.ink} sw={6} />
          <Ln a={mz(0, 4)} b={mz(1, 4)} color={ORANGE} sw={8} prog={l4(0.1)} />
          <Ln a={mz(0, 5)} b={mz(1, 6)} color={PURPLE} sw={8} prog={l4(0.5)} />
          <T x={mz(0.5, 4)[0]} y={mz(0.5, 4)[1] + 38} size={46} fill={ORANGE} op={l4(0.2)}>y = 4</T>
          <T x={mz(1, 6)[0] + 64} y={mz(1, 6)[1] - 30} size={46} fill={PURPLE} anchor="start" op={l4(0.6)}>y = x + 5</T>
          <T x={mz(0, 3.8)[0]} y={mz(0, 3.8)[1] + 40} size={42} fill={C.muted} halo={false} op={ease(f, s(2, 0.8), 10)}>x = 0</T>
          <T x={mz(1, 3.8)[0]} y={mz(1, 3.8)[1] + 40} size={42} fill={C.muted} halo={false} op={ease(f, s(2, 0.8), 10)}>x = 1</T>
          <Bracket a={mz(0, 4)} b={mz(0, 5)} dx={-34} dy={0} lx={-52} ly={0} label="4→5" op={ease(f, s(4, 0.2), 12)} color={C.blue} size={44} />
          <Bracket a={mz(1, 4)} b={mz(1, 6)} dx={34} dy={0} lx={62} ly={0} label="4→6" op={ease(f, s(4, 0.55), 12)} color={C.blue} size={44} />
          <T x={mz(0.5, 4.5)[0]} y={mz(0.5, 4.5)[1]} size={54} fill={C.ink} op={split}>2</T>
          <T x={mz(0.75, 5.3)[0]} y={mz(0.75, 5.3)[1]} size={50} fill={C.ink} op={split}>1</T>
        </g>
      </Stage>
      <Tag x={1000} y={100} start={s(2, 0.4)} size={46} color={PURPLE} opacity={fadeTo(f, s(6, 0), 0, 8)}>left piece x &lt; 1</Tag>
      <Eq x={1480} y={620} start={s(5, 0.6)} size={60} color={OKG} opacity={fadeTo(f, s(6, 0), 0, 8)} tex={'2+1=3'} />
      <Eq x={1000} y={200} start={s(6, 0.35)} size={42} tex={'\\text{two pieces}<1+1=2\\;\\Rightarrow\\;\\text{third}>7'} />
      <Tag x={1000} y={290} start={s(7, 0.1)} size={44} color={OKG}>strips never overlap</Tag>
      <Eq x={1000} y={380} start={s(7, 0.35)} size={64} tex={'3\\times3=9'} />
      <Eq x={1000} y={490} start={s(7, 0.6)} size={64} color={OKG} tex={'\\dfrac9{81}=\\dfrac19'} />
      <Badge x={1700} y={470} start={s(7, 0.9)}>
        <span>C</span>
        <span>1/9</span>
      </Badge>
      <div style={{ position: 'absolute', left: 1000, top: 720, width: 840, opacity: ease(f, s(8, 0.2), 14) }}>
        <div style={{ background: C.violetSoft, border: `4px solid ${PURPLE}`, borderRadius: 24, padding: '8px 24px', fontSize: 44, fontWeight: 900, textAlign: 'center' }}>winners hug the edges: count strips</div>
      </div>
    </>
  );
};

// ---------- Scene: traps ----------
const TrapCard: React.FC<{ letter: string; value: string; start: number; y?: number }> = ({ letter, value, start, y = 130 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1000, top: y, display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, start) }}>
      <div style={{ width: 84, height: 84, borderRadius: 42, background: RED, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <Tex tex={value} size={72} color={RED} />
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const m = M9;
  const which = f < s(2) ? 0 : f < s(4) ? 1 : f < s(5) ? 2 : 3;
  const show = (k: number) => (which === k ? 1 : 0);
  const dashOn = ease(f, s(6, 0.2), 14);
  return (
    <>
      <Stage>
        <Grid m={m} N={9} />
        <Ticks m={m} N={9} />
        <Pg pts={tp(OUT9, m)} fill={RED} fo={0.32 * show(0)} stroke={RED} sw={7} op={show(0)} />
        <Pg pts={tp(IHEX9, m)} fill={RED} fo={0.32 * show(1)} stroke={RED} sw={7} op={show(1)} />
        <Pg pts={tp(STRIPS9[0], m)} fill={RED} fo={0.4 * show(2)} stroke={RED} sw={7} op={show(2)} />
        <g opacity={show(3)}>
          {SQ9.map((p, i) => <Pg key={i} pts={tp(p, m)} fill={RED} fo={0.45} stroke={RED} sw={6} />)}
          {TR9.map((p, i) => <Pg key={i} pts={tp(p, m)} fill="none" stroke={RED} sw={6} dash="12 9" op={dashOn} />)}
        </g>
      </Stage>
      <div style={{ opacity: show(0) }}>
        <TrapCard letter="E" value={'\\dfrac{11}{27}=\\dfrac{33}{81}'} start={s(0, 0.05)} />
        <Tag x={1000} y={360} start={s(0, 0.5)} size={50}>every piece under 5</Tag>
        <Tag x={1000} y={440} start={s(1, 0.2)} size={46} color={RED}>forgets: shortest under 1</Tag>
      </div>
      <div style={{ opacity: show(1) }}>
        <TrapCard letter="D" value={'\\dfrac8{27}=\\dfrac{24}{81}'} start={s(2, 0.05)} />
        <Tag x={1000} y={360} start={s(2, 0.5)} size={50}>the 24 we took away</Tag>
        <Tag x={1000} y={440} start={s(3, 0.2)} size={46} color={RED}>flipped: shortest at least 1</Tag>
      </div>
      <div style={{ opacity: show(2) }}>
        <TrapCard letter="A" value={'\\dfrac1{27}=\\dfrac3{81}'} start={s(4, 0.05)} />
        <Tag x={1000} y={360} start={s(4, 0.35)} size={50}>just one strip</Tag>
        <Tag x={1000} y={440} start={s(4, 0.6)} size={46} color={RED}>any piece can be the short one</Tag>
      </div>
      <div style={{ opacity: show(3) }}>
        <TrapCard letter="B" value={'\\dfrac2{27}=\\dfrac6{81}'} start={s(5, 0.05)} />
        <Tag x={1000} y={360} start={s(5, 0.45)} size={48}>only the square part of each strip</Tag>
        <Eq x={1000} y={480} start={s(6, 0.55)} size={58} color={RED} tex={'3\\times2=6\\text{, not }9'} />
        <Tag x={1000} y={570} start={s(6, 0.3)} size={44} color={RED}>third triangle missed (dashed)</Tag>
      </div>
    </>
  );
};

// ---------- Scene: variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 140, width: 1640, height: 600, background: C.card, borderRadius: 36, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) }} />
      <Text x={200} y={165} w={1500} size={64} weight={900} color={PURPLE} style={fadeUp(f, 4)}>Your turn!</Text>
      <Text x={200} y={260} w={1520} size={54} weight={800} style={{ ...fadeUp(f, at(scene, 0, 0.2)), lineHeight: 1.3 }}>
        Stick of length <b>10</b>. Shortest piece <Mark on={at(scene, 0, 0.5)}>under 1</Mark>, longest piece <Mark on={at(scene, 0, 0.75)}>under 6</Mark>. Chance = ?
      </Text>
      <Stick x0={360} y={500} w={1200} a={0.3} b={0.67} N={10} ruler opacity={ease(f, at(scene, 0, 0.3), 14)} />
    </>
  );
};

// ---------- Scene: variant-answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const m = M10;
  const ring = ease(f, s(4, 0.45), 18);
  const hexOn = ease(f, s(3, 0.7), 14) * (1 - ring);
  const outHex = ease(f, s(1, 0.8), 14);
  const strip = ease(f, s(5, 0.15), 16);
  const cl = ease(f, s(3, 0.85), 10);
  const ringPath = `${pathOf(tp(OUT10, m))} ${pathOf(tp(IHEX10, m))}`;
  return (
    <>
      <Stage>
        <Grid m={m} N={10} />
        <Ticks m={m} N={10} />
        {COR10.map((c, i) => <Reg key={i} pts={c} m={m} f={f} start={s(1, 0.2 + 0.2 * i)} fo={0.4} mul={1 - 0.6 * outHex} />)}
        <Pg pts={tp(OUT10, m)} fill={GREEN} fo={0.22 * outHex * (1 - ring)} stroke={GREEN} sw={7} op={outHex} />
        <Bracket a={m(6, 6)} b={m(6, 10)} dx={-32} dy={0} lx={-30} ly={0} label="4" op={ease(f, s(1, 0.25), 12) * (1 - outHex)} size={46} color={RED} />
        <Reg pts={INT10} m={m} f={f} start={s(2, 0.25)} color={PURPLE} fo={0.14} sw={8} mul={1 - cl * 0.5} />
        <Bracket a={m(1, 2)} b={m(1, 9)} dx={34} dy={0} lx={32} ly={0} label="7" op={ease(f, s(2, 0.5), 12) * (1 - ease(f, s(3, 0), 10))} color={PURPLE} />
        {ICOR10.map((c, i) => <Reg key={i} pts={c} m={m} f={f} start={s(3, 0.25 + 0.15 * i)} fo={0.5} mul={1 - cl} />)}
        <Bracket a={m(6, 7)} b={m(6, 9)} dx={-28} dy={0} lx={-26} ly={0} label="2" op={ease(f, s(3, 0.2), 12) * (1 - cl)} size={42} />
        <Pg pts={tp(IHEX10, m)} fill={PURPLE} fo={0.45 * hexOn} stroke={PURPLE} sw={7} op={hexOn} />
        {ring > 0 && <path d={ringPath} fillRule="evenodd" fill={OKG} fillOpacity={0.6 * ring} stroke={OKG} strokeWidth={6} opacity={ring} />}
        <Pg pts={tp(STRIP10, m)} fill="none" stroke={C.ink} sw={7} op={strip} />
        <Num p={cen(STRIP10)} m={m} label="5" op={strip} size={54} />
      </Stage>
      <Eq x={1000} y={190} start={s(0, 0.3)} size={58} tex={'10\\times10=100'} />
      <Eq x={1000} y={270} start={s(1, 0.55)} size={56} tex={'100-3\\times16=52'} />
      <Eq x={1000} y={350} start={s(2, 0.55)} size={56} tex={'7\\times7=49'} />
      <Eq x={1000} y={430} start={s(3, 0.5)} size={56} tex={'49-3\\times4=37'} />
      <Eq x={1000} y={510} start={s(4, 0.3)} size={58} tex={'52-37=15'} />
      <Eq x={1000} y={590} start={s(4, 0.65)} size={58} color={OKG} tex={'15/100=3/20'} />
      <Eq x={1000} y={700} start={s(5, 0.4)} size={56} color={OKG} tex={'3\\times5=15\\;\\checkmark'} />
      <Badge x={1640} y={610} start={s(4, 0.9)}>
        <span>3/20</span>
      </Badge>
    </>
  );
};

// ---------- Scene: recap ----------
const Card: React.FC<{ op: number; children: React.ReactNode }> = ({ op, children }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 860, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: op }}>{children}</div>
);
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const c1 = ease(f, s(0, 0.05), 12) * fadeTo(f, s(1, 0), 0, 10);
  const c2 = ease(f, s(1, 0.05), 12) * fadeTo(f, s(2, 0), 0, 10);
  const c3 = ease(f, s(2, 0.05), 12) * fadeTo(f, s(3, 0), 0, 8);
  const mt: M = (x, y) => [360 + 40 * x, 720 - 40 * y];
  return (
    <>
      <Card op={c1}>
        <svg width={1400} height={420} viewBox="0 0 1400 420">
          {[A0, B0 - A0, 1 - B0].map((v, i) => {
            const x0 = [0, A0, B0][i] * 520 + i * 8;
            return <rect key={i} x={20 + x0} y={190} width={v * 520} height={46} rx={9} fill={COL[i]} />;
          })}
          <T x={290} y={290} size={46} fill={C.muted} halo={false}>2 cuts</T>
          <path d="M 590 213 L 690 213 M 668 191 L 690 213 L 668 235" stroke={C.muted} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Pg pts={[[760, 40], [960, 40], [960, 240], [760, 240]]} fill={GREY} fo={0.12} stroke={C.ink} sw={5} />
          <Dot p={[760 + 200 * (2.3 / 9), 240 - 200 * (6.1 / 9)]} r={13} />
          <T x={860} y={290} size={46} fill={C.muted} halo={false}>1 dot</T>
          <path d="M 1010 213 L 1110 213 M 1088 191 L 1110 213 L 1088 235" stroke={C.muted} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Pg pts={[[1150, 240], [1150, 40], [1350, 40]]} fill={C.blue} fo={0.2} stroke={C.blue} sw={6} />
          <T x={1250} y={290} size={46} fill={C.muted} halo={false}>in a triangle</T>
        </svg>
      </Card>
      <div style={{ opacity: c2 }}>
        <Stage>
          <Grid m={mt} N={9} />
        </Stage>
        <div style={{ position: 'absolute', left: 900, top: 330 }}>
          <Tex tex={'\\text{chance}=\\dfrac{\\text{count}}{\\text{total}}'} size={72} />
        </div>
      </div>
      <Card op={c3}>
        <div style={{ background: C.card, border: `5px solid ${PURPLE}`, borderRadius: 36, padding: '40px 70px', boxShadow: '0 10px 40px rgba(30,40,80,0.08)', textAlign: 'center' }}>
          <Tex tex={'\\text{some piece}<1'} size={80} />
          <div style={{ height: 14 }} />
          <Tex tex={'=\\;\\text{all}-(\\text{every piece}\\ge1)'} size={80} />
        </div>
      </Card>
      <SignOff start={at(scene, 3, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-setup': Setup,
  'sol1-all5': All5,
  'sol1-min1': Min1,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the stick snapped twice, tagged, above the plain 81-triangle grid. No shading, no answer.
export const Thumb: React.FC = () => {
  const bounds = [0, A0, B0, 1];
  const x0 = 30, w = 570;
  const m: M = (x, y) => [115 + 45 * x, 620 - 45 * y];
  const tags = ['< 1?', '< 5?'];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Snap It', <span key="t" style={{ color: PURPLE }}>Twice!</span>]}>
      <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
        {[0, 1, 2].map((i) => {
          const px = x0 + bounds[i] * w + (i - 1) * 16;
          return <rect key={i} x={px} y={40} width={(bounds[i + 1] - bounds[i]) * w} height={70} rx={14} fill={COL[i]} />;
        })}
        {tags.map((t, i) => (
          <text key={i} x={x0 + ((bounds[i] + bounds[i + 1]) / 2) * w + (i - 1) * 16} y={170} fontSize={58} fontWeight={900} fill={i === 0 ? GREEN : PURPLE} fontFamily={NUNITO} textAnchor="middle">{t}</text>
        ))}
        <g transform="translate(0 -30)">
          <Grid m={m} N={9} />
        </g>
      </svg>
    </ThumbFrame>
  );
};
