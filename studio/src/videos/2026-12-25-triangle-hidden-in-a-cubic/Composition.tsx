import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';

export const SLUG = '2026-12-25-triangle-hidden-in-a-cubic';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet; // q
const PG = C.primary; // p
const AM = C.amber; // r
const OK = C.green;
const RED = C.red;
const MUT = C.muted;
const cl = (hex: string, s: string) => T`{\textcolor{${hex}}{${s}}}`;

// ---------- building blocks ----------
const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: fade(f, from, to) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end) }}>{children}</div>
  );
};

type Stages = [number, string][];
const E: React.FC<{ x: number; y: number; start?: number; end?: number; tex?: string; stages?: Stages; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, stages, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  const s0 = start ?? (stages ? stages[0][0] : 0);
  if (f < s0 || f >= end) return null;
  let cur = tex ?? '';
  if (stages) for (const [st, t] of stages) if (f >= st) cur = t;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, s0, 12)) * 16}px)`, opacity: fade(f, s0, end) }}>
      <Tex tex={cur} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: fade(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; width?: number; dashed?: boolean; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff', width = 6, dashed = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `${width}px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 26, boxShadow: dashed ? 'none' : '0 6px 24px rgba(30,40,80,0.08)', opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number; volume?: number }> = ({ start, volume = 0.3 }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number; color?: string }> = ({ x, y, value, start, r = 110, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 0.62, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', whiteSpace: 'nowrap' }}>{value}</div>
  );
};

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; w?: number }> = ({ x1, y1, x2, y2, start, end = INF, color = MUT, w = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hx = (a: number) => ex - 22 * Math.cos(ang + a), hy = (a: number) => ey - 22 * Math.sin(ang + a);
  return (
    <Ov>
      <g opacity={fade(f, start, end)} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none">
        <line x1={x1} y1={y1} x2={ex} y2={ey} />
        {p > 0.9 && <polyline points={`${hx(0.5)},${hy(0.5)} ${ex},${ey} ${hx(-0.5)},${hy(-0.5)}`} />}
      </g>
    </Ov>
  );
};

const Ring: React.FC<{ cx: number; cy: number; rx: number; ry: number; start: number; end?: number; color?: string }> = ({ cx, cy, rx, ry, start, end = INF, color = AM }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <Ov><ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={color} strokeWidth={6} opacity={fade(f, start, end)} /></Ov>;
};

// ---------- maths strings ----------
const p = cl(PG, 'p');
const q = cl(VIO, 'q');
const r = cl(AM, 'r');
const mu = (s: string) => cl(MUT, s);
const CUB = T`x^3-12x^2+45x-51`;
const SUM3 = `${p}+${q}+${r}`;
const PAIRS = `${p}${q}+${p}${r}+${q}${r}`;
const FACT = (v: string) => `(${v}-${p})(${v}-${q})(${v}-${r})`;
const HERON = (v: string) => `(${v}-${p})(${v}-${q})(${v}-${r})`;

// ---------- the triangle (true shape, maths coordinates y up) ----------
type Pt = [number, number];
const MAIN: Pt[] = [[0, 0], [5.53, 0], [4.07, 1.53]];
const VAR: Pt[] = [[0, 0], [8.78, 0], [5.54, 1.37]];
const SIDE_COL = [AM, VIO, PG]; // base = r (longest), left = q, right = p (shortest)
const SIDE_LET = ['r', 'q', 'p'];
const sidePts = (pts: Pt[]): [Pt, Pt][] => [[pts[0], pts[1]], [pts[0], pts[2]], [pts[1], pts[2]]];
const labPos = (pts: Pt[], ox: number, oy: number, k: number, i: number, off = 54): [number, number] => {
  const [a, b] = sidePts(pts)[i];
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3, cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
  let nx = -(b[1] - a[1]), ny = b[0] - a[0];
  const L = Math.hypot(nx, ny); nx /= L; ny /= L;
  if (nx * (mx - cx) + ny * (my - cy) < 0) { nx = -nx; ny = -ny; }
  return [ox + mx * k + nx * off, oy - (my * k + ny * off)];
};

const PLANTS: Pt[] = [[1.5, 0.22], [2.3, 0.4], [3.1, 0.25], [3.7, 0.55], [4.4, 0.3], [4.9, 0.18], [2.9, 0.6], [1.9, 0.12]];

const Tri: React.FC<{ ox: number; oy: number; k: number; pts?: Pt[]; fill?: string; colorAt?: number; letters?: number; labels?: boolean; labelStart?: number; trace?: number; plants?: boolean; fs?: number; sw?: number }> = ({
  ox, oy, k, pts = MAIN, fill = 'rgba(12,194,129,0.20)', colorAt, letters, labels = true, labelStart = 0, trace, plants = false, fs = 56, sw = 8,
}) => {
  const f = useCurrentFrame();
  const sp = (a: Pt) => `${ox + a[0] * k},${oy - a[1] * k}`;
  const poly = pts.map(sp).join(' ');
  const colored = colorAt !== undefined && f >= colorAt;
  const cp = colored ? ease(f, colorAt!, 14) : 0;
  const tp = trace === undefined ? 0 : ease(f, trace, 50);
  const showLetters = letters !== undefined && f >= letters;
  return (
    <>
      <Ov>
        <polygon points={poly} fill={fill} stroke={C.ink} strokeWidth={sw} strokeLinejoin="round" />
        {plants && PLANTS.map(([x, y], i) => (
          <g key={i} transform={`translate(${ox + x * k} ${oy - y * k})`} opacity={ease(f, 4 + i * 2, 10)}>
            <circle r={14} fill="#0a9a67" /><circle r={8} cy={-10} fill="#34d399" /><circle r={8} cx={-10} cy={-2} fill="#34d399" />
          </g>
        ))}
        {colored && sidePts(pts).map(([a, b], i) => (
          <line key={i} x1={ox + a[0] * k} y1={oy - a[1] * k} x2={ox + b[0] * k} y2={oy - b[1] * k} stroke={SIDE_COL[i]} strokeWidth={sw + 6 * cp} strokeLinecap="round" opacity={cp} />
        ))}
        {trace !== undefined && f >= trace && (
          <polygon points={poly} fill="none" stroke={C.blue} strokeWidth={sw + 8} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tp} opacity={0.55 * (1 - ease(f, trace + 55, 15))} />
        )}
      </Ov>
      {labels && [0, 1, 2].map((i) => {
        const [lx, ly] = labPos(pts, ox, oy, k, i, fs * 0.95);
        const o = ease(f, labelStart + i * 4, 10);
        return (
          <div key={i} style={{ position: 'absolute', left: lx, top: ly, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * o})`, opacity: o, fontSize: fs, fontWeight: 900, fontStyle: showLetters ? 'italic' : 'normal', color: showLetters ? SIDE_COL[i] : MUT, lineHeight: 1 }}>
            {showLetters ? SIDE_LET[i] : '?'}
          </div>
        );
      })}
    </>
  );
};

// ---------- checklist (two boxes, filled over the solution) ----------
const Checklist: React.FC<{ start: number; sAt?: number; prodAt?: number }> = ({ start, sAt = INF, prodAt = INF }) => {
  const f = useCurrentFrame();
  const row = (y: number, label: string, ans: string, at_: number) => (
    <>
      <Box x={90} y={y} w={700} h={100} start={start} color={f >= at_ ? OK : MUT} fill={f >= at_ ? '#f2fff7' : '#fff'} width={5} />
      <E x={120} y={y + 14} stages={[[start, `${label}=\\,?`], [at_, `${label}=${ans}`]]} size={48} />
    </>
  );
  return (
    <>
      {row(620, 's', '6', sAt)}
      {row(740, HERON('s'), '3', prodAt)}
    </>
  );
};

// ---------- choices ----------
const CH_TEX = [T`\sqrt3`, T`3\sqrt2`, T`3\sqrt3`, '6', '18'];
const ChoiceRow: React.FC<{ x: number; y: number; show: (i: number) => number; lit?: number; size?: number; green?: number }> = ({ x, y, show, lit = -1, size = 56, green = -1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH_TEX.map((c, i) => {
        const on = i === lit, gr = i === green;
        return (
          <div key={i} style={{ ...fadeUp(f, show(i), 10), display: 'flex', alignItems: 'center', background: gr ? OK : on ? VIO : C.card, color: on || gr ? '#fff' : C.ink, borderRadius: 18, padding: '8px 24px', fontWeight: 900, fontSize: size, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: on || gr ? '#fff' : MUT, fontSize: size * 0.75, marginRight: 14 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={on || gr ? '#fff' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

const underline = (h: number, color = VIO): React.CSSProperties => ({ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${h * 100}% 6px`, backgroundPosition: 'left bottom', backgroundRepeat: 'no-repeat', paddingBottom: 4 });

const CubicTerms: React.FC<{ x: number; y: number; size: number; starts?: number[] }> = ({ x, y, size, starts }) => {
  const f = useCurrentFrame();
  const terms = [T`x^3`, T`-12x^2`, T`+45x`, T`-51`, T`=0`];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 8, whiteSpace: 'nowrap' }}>
      {terms.map((t, i) => {
        const h = starts ? ease(f, starts[i], 10) : 0;
        return <span key={i} style={{ background: `rgba(123,97,255,${0.2 * h})`, borderRadius: 12, padding: '0 8px' }}><Tex tex={t} size={size} /></span>;
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const slide = ease(f, S(0, 0.7), 18);
  return (
    <>
      <Tri ox={90} oy={640} k={150} plants fs={64} sw={9} labelStart={-14} />
      <Box x={1920 - slide * 900} y={170} w={860} h={150} start={S(0, 0.7) - 2} color={VIO} width={7} fill="#f6f3ff">
        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tex tex={`${CUB}=0`} size={62} /></div>
      </Box>
      <E x={1350} y={560} tex={T`\text{Area}=\,?`} start={S(1, 0.15)} size={92} center />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const rd = (i: number) => S(3, [0.06, 0.28, 0.5, 0.68, 0.84][i]);
  const lit = [0, 1, 2, 3, 4].filter((i) => f >= rd(i) && f < (i < 4 ? rd(i + 1) : S(4, 0)))[0] ?? -1;
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 110, width: 1800, height: 730, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 12) }} />
      <div style={{ position: 'absolute', left: 100, top: 132, width: 1250, fontSize: 46, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 12) }}>
        The side lengths of a triangle are the <span style={underline(ease(f, S(0, 0.45), 14))}>three roots</span> of this equation:
      </div>
      <CubicTerms x={100} y={300} size={64} starts={[S(1, 0.12), S(1, 0.3), S(1, 0.5), S(1, 0.68), S(1, 0.82)]} />
      <div style={{ position: 'absolute', left: 100, top: 440, fontSize: 50, fontWeight: 800, ...fadeUp(f, S(2, 0), 12) }}>
        What is the <span style={underline(ease(f, S(2, 0.45), 14), PG)}>area</span> of the triangle?
      </div>
      <Tri ox={1440} oy={340} k={68} labels={false} />
      <ChoiceRow x={290} y={600} show={(i) => rd(i)} lit={lit} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const strike = ease(f, S(2, 0.45), 12);
  const pulse = f >= S(2, 0.6) ? 1 + 0.08 * Math.sin((f - S(2, 0.6)) / 4) : 1;
  const OX = 110, OY = 700, K = 100;
  const tgt = [0, 1, 2].map((i) => labPos(MAIN, OX, OY, K, i, 70));
  return (
    <>
      <Label x={90} y={115} start={S(0, 0.05)} size={46} color={MUT}>a root makes the equation true</Label>
      <E x={90} y={185} tex={`${CUB}=0`} start={S(0, 0.15)} size={64} />
      <Ov>
        {[
          { d: `M 190,290 C -60,430 -60,790 ${tgt[0][0] - 50},${tgt[0][1] + 4}`, c: AM, a: [tgt[0][0] - 50, tgt[0][1] + 4, 0] },
          { d: `M 470,290 L ${tgt[1][0] + 5},${tgt[1][1] - 52}`, c: VIO, a: [tgt[1][0] + 5, tgt[1][1] - 52, Math.atan2(tgt[1][1] - 52 - 290, tgt[1][0] + 5 - 470)] },
          { d: `M 640,290 L ${tgt[2][0]},${tgt[2][1] - 52}`, c: PG, a: [tgt[2][0], tgt[2][1] - 52, Math.atan2(tgt[2][1] - 52 - 290, tgt[2][0] - 640)] },
        ].map((ar, i) => {
          const pr = ease(f, S(0, 0.45 + i * 0.12), 16);
          const [ex, ey, ang] = ar.a;
          return (
            <g key={i} opacity={pr} stroke={ar.c} strokeWidth={7} fill="none" strokeLinecap="round">
              <path d={ar.d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pr} />
              {pr > 0.95 && <polyline points={`${ex - 24 * Math.cos(ang + 0.5)},${ey - 24 * Math.sin(ang + 0.5)} ${ex},${ey} ${ex - 24 * Math.cos(ang - 0.5)},${ey - 24 * Math.sin(ang - 0.5)}`} />}
            </g>
          );
        })}
      </Ov>
      <Tri ox={OX} oy={OY} k={K} letters={S(1, 0.35)} labelStart={4} />
      <Win from={S(2, 0)}>
        <E x={1130} y={380} tex={T`${p},\ ${q},\ ${r}=\,?`} start={S(2, 0.1)} size={72} />
        {f >= S(2, 0.45) && <Ov><line x1={1110} y1={442} x2={1110 + 275 * strike} y2={442} stroke={RED} strokeWidth={9} strokeLinecap="round" /></Ov>}
        <Chip x={1420} y={490} start={S(2, 0.55)} color={RED} size={44} soft center>not needed</Chip>
        <div style={{ position: 'absolute', left: 1420, top: 680, transform: `translateX(-50%) scale(${pulse})`, opacity: ease(f, S(2, 0.6), 10), whiteSpace: 'nowrap' }}>
          <Tex tex={T`\text{Area}=\,?`} size={92} color={PG} />
        </div>
      </Win>
    </>
  );
};

// ---------- pause cards ----------
const Pause: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; children: React.ReactNode }> = ({ scene, children }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 110, width: 1200, height: 730, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    {children}
    <Countdown scene={scene} seconds={5} x={1590} y={560} tick={TICK} />
  </>
);

const Pause1: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <div style={{ position: 'absolute', left: 100, top: 128, width: 1100, fontSize: 44, fontWeight: 700, lineHeight: 1.35 }}>The sides of a triangle are the three roots of</div>
    <E x={100} y={215} tex={`${CUB}=0`} start={-30} size={60} />
    <E x={100} y={320} tex={T`\text{Area}=\,?`} start={-30} size={64} color={PG} />
    <Tri ox={640} oy={480} k={95} labels={false} />
    <ChoiceRow x={100} y={640} show={() => -30} size={52} />
  </Pause>
);

// ---------- solution 1: Heron ----------
const RX = 830; // right-hand rows
const Sol1Heron: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tri ox={90} oy={520} k={100} colorAt={S(0, 0.45)} letters={-30} trace={S(1, 0.55)} labelStart={-30} />
      <Label x={RX} y={115} start={S(1, 0.05)} size={58} color={VIO} weight={900}>Heron&apos;s formula</Label>
      <E x={RX} y={205} tex={T`s=\dfrac{${p}+${q}+${r}}{2}`} start={S(1, 0.3)} size={64} />
      <Label x={RX + 520} y={225} start={S(1, 0.5)} size={44} color={MUT}>half the perimeter</Label>
      <E x={RX} y={380} stages={[
        [S(2, 0.05), T`\text{Area}=\sqrt{s}`],
        [S(2, 0.3), T`\text{Area}=\sqrt{s\,(s-${p})}`],
        [S(2, 0.5), T`\text{Area}=\sqrt{s\,(s-${p})(s-${q})}`],
        [S(2, 0.7), T`\text{Area}=\sqrt{s\,(s-${p})(s-${q})(s-${r})}`],
      ]} size={54} />
      <Label x={RX} y={520} start={S(3, 0.1)} size={44} color={MUT}>two things to find</Label>
      <Checklist start={S(3, 0.1)} />
    </>
  );
};

// ---------- solution 1: the sum ----------
const brk = (a: ('6' | 's' | 'x' | '-')[], six: string) => {
  const sides = [p, q, r];
  return sides.map((sd, i) => `(${a[i] === '6' ? `\\boxed{${six}}` : six}-${a[i] === 's' ? `\\boxed{${sd}}` : sd})`).join('');
};
const Sol1Sum: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const hi = (xa: boolean[], sa: number) => `(${xa[0] ? '\\boxed{x}' : 'x'}-${sa === 0 ? `\\boxed{${p}}` : p})(${xa[1] ? '\\boxed{x}' : 'x'}-${sa === 1 ? `\\boxed{${q}}` : q})(${xa[2] ? '\\boxed{x}' : 'x'}-${sa === 2 ? `\\boxed{${r}}` : r})`;
  return (
    <>
      <Tri ox={90} oy={520} k={100} colorAt={-30} letters={-30} labelStart={-30} />
      <Checklist start={-30} sAt={S(4, 0.8)} />
      <E x={RX} y={115} stages={[[S(0, 0.15), CUB], [S(1, 0.2), `${mu(T`x^3`)}-12x^2${mu('+45x-51')}`]]} size={60} />
      <E x={RX} y={200} stages={[
        [S(0, 0.45), `=${FACT('x')}`],
        [S(2, 0.1), `=${hi([true, true, false], 2)}`],
        [S(3, 0.1), `=${hi([true, false, true], 1)}`],
        [S(3, 0.4), `=${hi([false, true, true], 0)}`],
      ]} size={60} />
      <E x={RX} y={320} stages={[
        [S(2, 0.2), `x\\cdot x\\cdot(-${r})=-${r}x^2`],
        [S(3, 0.15), `-${r}x^2\\ -${q}x^2`],
        [S(3, 0.5), `-${r}x^2\\ -${q}x^2\\ -${p}x^2`],
        [S(3, 0.8), `-(${SUM3})x^2`],
      ]} size={56} />
      <E x={RX} y={430} tex={T`-12x^2`} start={S(4, 0.1)} size={56} />
      <E x={RX} y={540} tex={`${SUM3}=12`} start={S(4, 0.35)} size={64} />
      <E x={RX} y={650} tex={T`s=12\div2=6`} start={S(4, 0.65)} size={68} color={OK} />
    </>
  );
};

// ---------- solution 1: plug in ----------
const Sol1Plug: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const six = (n: number) => [0, 1, 2].map((i) => `(${i < n ? cl(OK, '6') : 'x'}-${[p, q, r][i]})`).join('');
  const landed = f >= S(2, 0.75);
  return (
    <>
      <Tri ox={90} oy={520} k={100} colorAt={-30} letters={-30} labelStart={-30} />
      <Checklist start={-30} sAt={-30} />
      <E x={RX} y={125} stages={[[S(1, 0.1), `${FACT('x')}`], [S(2, 0.15), six(1)], [S(2, 0.35), six(2)], [S(2, 0.55), six(3)]]} size={60} />
      <E x={RX} y={250} tex={`${HERON('6')}`} start={S(0, 0.2)} size={60} />
      <Chip x={1560} y={130} start={S(1, 0.4)} end={S(2, 0.1)} color={VIO} size={44} soft>x = 6 ?</Chip>
      <Label x={1560} y={140} start={S(2, 0.75)} size={42} color={MUT}>the cubic at 6</Label>
      <Box x={RX - 30} y={105} w={720} h={245} start={S(2, 0.75)} color={OK} width={7} fill="transparent" />
      {landed && <Label x={1560} y={260} start={S(2, 0.75)} size={50} color={OK} weight={900}>same!</Label>}
      <E x={RX} y={400} stages={[
        [S(3, 0.3), T`6^3-12\cdot6^2+45\cdot6-51`],
        [S(3, 0.75), T`216-12\cdot6^2+45\cdot6-51`],
        [S(4, 0.05), T`216-12\cdot36+45\cdot6-51`],
        [S(4, 0.3), T`216-432+45\cdot6-51`],
        [S(4, 0.7), T`216-432+270-51`],
        [S(5, 0.6), T`216-432+270-51=3`],
      ]} size={64} />
    </>
  );
};

// ---------- solution 1: finish ----------
const Sol1Finish: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tri ox={90} oy={520} k={100} colorAt={-30} letters={-30} labelStart={-30} />
      <Checklist start={-30} sAt={-30} prodAt={S(0, 0.15)} />
      <E x={RX} y={125} stages={[[S(0, 0.3), T`\text{Area}=\sqrt{6\cdot3}`], [S(0, 0.75), T`\text{Area}=\sqrt{6\cdot3}=\sqrt{18}`]]} size={68} />
      <E x={RX} y={265} stages={[
        [S(1, 0.15), T`\sqrt{18}=\sqrt{9\cdot2}`],
        [S(1, 0.5), T`\sqrt{18}=\sqrt{9\cdot2}=\sqrt9\cdot\sqrt2`],
      ]} size={64} />
      <E x={RX} y={380} stages={[[S(1, 0.8), T`\sqrt9=3`]]} size={64} color={MUT} />
      <E x={RX} y={500} tex={T`\text{Area}=3\sqrt2`} start={S(2, 0.25)} size={84} />
      <Chip x={RX + 40} y={650} start={S(2, 0.7)} color={OK} size={76}>B · 3√2</Chip>
      <Confetti x={1560} y={600} start={S(2, 0.75)} seed={5} />
      <Chime start={at(scene, 2, 1) - 4} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const B = (a: ('6' | 's')[]) => [p, q, r].map((sd, i) => `(${a[i] === '6' ? '\\boxed{6}' : '6'}-${a[i] === 's' ? `\\boxed{${sd}}` : sd})`).join('');
  return (
    <>
      <E x={110} y={118} stages={[
        [S(0, 0.5), B(['-' as any, '-' as any, '-' as any])],
        [S(1, 0.1), B(['6', '6', '6'])],
        [S(2, 0.1), B(['6', '6', 's'])],
        [S(2, 0.4), B(['6', 's', '6'])],
        [S(2, 0.7), B(['s', '6', '6'])],
        [S(3, 0.1), B(['6', 's', 's'])],
        [S(3, 0.4), B(['s', '6', 's'])],
        [S(3, 0.7), B(['s', 's', '6'])],
        [S(4, 0.2), B(['s', 's', 's'])],
      ]} size={64} />
      <E x={110} y={228} tex={T`6\cdot6\cdot6=216`} start={S(1, 0.3)} size={60} />
      <E x={110} y={328} stages={[
        [S(2, 0.2), `-36${r}`], [S(2, 0.5), `-36${r}-36${q}`], [S(2, 0.8), `-36${r}-36${q}-36${p}`],
        [S(2, 0.95), `-36(${SUM3})`],
      ]} size={58} />
      <E x={110} y={428} stages={[[S(3, 0.2), `+6${q}${r}+6${p}${r}+6${p}${q}`], [S(3, 0.8), `+6(${PAIRS})`]]} size={58} />
      <E x={110} y={528} tex={`-${p}${q}${r}`} start={S(4, 0.35)} size={58} />
      <Box x={980} y={185} w={880} h={290} start={S(5, 0.15)} color={VIO} width={6} fill="#f6f3ff" />
      <E x={1000} y={205} tex={`x^3-(${SUM3})x^2`} start={S(5, 0.2)} size={48} />
      <E x={1000} y={280} tex={`+(${PAIRS})x-${p}${q}${r}`} start={S(5, 0.2)} size={48} />
      <E x={1000} y={385} tex={CUB} start={S(5, 0.6)} size={50} />
      <E x={1000} y={500} tex={`${SUM3}=12`} start={S(6, 0.15)} size={52} color={OK} />
      <E x={1000} y={590} tex={`${PAIRS}=45`} start={S(6, 0.45)} size={52} color={OK} />
      <E x={1000} y={680} tex={`${p}${q}${r}=51`} start={S(6, 0.75)} size={52} color={OK} />
      <E x={110} y={640} stages={[[S(7, 0.1), T`216-36\cdot12+6\cdot45-51`], [S(7, 0.4), T`216-432+270-51`], [S(7, 0.6), T`216-432+270-51=3`]]} size={58} />
      <E x={110} y={745} tex={T`\text{Area}=\sqrt{6\cdot3}=3\sqrt2`} start={S(7, 0.78)} size={60} color={OK} />
      <Chime start={at(scene, 7, 1) - 4} />
      {f >= S(8, 0) - 6 && <Box x={60} y={110} w={1800} h={730} start={S(8, 0)} color={C.line} width={4} fill="#fff" />}
      <Chip x={960} y={330} start={S(8, 0.15)} color={OK} size={50} soft center>{`(number − p)(number − q)(number − r)`} → plug in</Chip>
      <Chip x={960} y={500} start={S(8, 0.6)} color={VIO} size={50} soft center>other mixes, like p² + q² + r² → use the sums</Chip>
    </>
  );
};

// ---------- check ----------
const XS = [2, 3, 4, 5, 6];
const VALS = [-1, 3, 1, -1, 3];
const CX = (i: number) => 760 + i * 240;
const GX = 110, GY = 150, GSX = 180, GSY = 80;
const gx = (x: number) => (x - 1.8) * GSX;
const gy = (y: number) => (4 - y) * GSY;
const FC = (x: number) => x ** 3 - 12 * x ** 2 + 45 * x - 51;
const ROOTS = [2.1213, 4.3473, 5.5314];
const Swing: React.FC<{ ox: number; oy: number; k: number; start: number }> = ({ ox, oy, k, start }) => {
  const f = useCurrentFrame();
  const t = ease(f, start, 40);
  const [a, b, c] = MAIN;
  const lq = Math.hypot(c[0], c[1]), lp = Math.hypot(b[0] - c[0], b[1] - c[1]);
  const aq = Math.atan2(c[1], c[0]) * t, ap = Math.atan2(c[1], b[0] - c[0]) * t;
  const sx = (x: number) => ox + x * k, sy = (y: number) => oy - y * k;
  const q2: Pt = [lq * Math.cos(aq), lq * Math.sin(aq)];
  const p2: Pt = [b[0] - lp * Math.cos(ap), lp * Math.sin(ap)];
  return (
    <Ov>
      <line x1={sx(a[0])} y1={sy(0)} x2={sx(b[0])} y2={sy(0)} stroke={AM} strokeWidth={14} strokeLinecap="round" />
      <line x1={sx(0)} y1={sy(0)} x2={sx(q2[0])} y2={sy(q2[1])} stroke={VIO} strokeWidth={14} strokeLinecap="round" />
      <line x1={sx(b[0])} y1={sy(0)} x2={sx(p2[0])} y2={sy(p2[1])} stroke={PG} strokeWidth={14} strokeLinecap="round" />
    </Ov>
  );
};

const Check: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const draw = ease(f, S(2, 0.05), 50);
  const d = Array.from({ length: 101 }, (_, i) => 1.8 + (4.3 * i) / 100).map((v, i) => `${i ? 'L' : 'M'}${gx(v).toFixed(1)},${gy(FC(v)).toFixed(1)}`).join(' ');
  const flips = [[0, '− to +', PG], [2, '+ to −', VIO], [3, '− to +', AM]] as const;
  return (
    <>
      <Win from={0} to={S(2, 0) + 8}>
        <Label x={90} y={140} start={S(0, 0.2)} size={52} color={MUT}>x</Label>
        <Label x={90} y={250} start={S(0, 0.2)} size={46} color={MUT}>the cubic</Label>
        {XS.map((x, i) => <E key={x} x={CX(i)} y={130} tex={`${x}`} start={S(0, 0.3 + i * 0.1)} size={64} center />)}
        {VALS.map((v, i) => <E key={i} x={CX(i)} y={245} tex={`${v < 0 ? '-' : ''}${Math.abs(v)}`} start={S(0, 0.55 + i * 0.09)} size={64} center color={v < 0 ? RED : OK} />)}
        {flips.map(([i, txt, col], n) => (
          <Chip key={i} x={(CX(i) + CX(i + 1)) / 2} y={370} start={S(1, 0.25 + n * 0.22)} color={col} size={44} center>{txt}</Chip>
        ))}
        <Label x={(CX(1) + CX(2)) / 2} y={385} start={S(1, 0.3)} size={40} color={MUT} center>no flip</Label>
      </Win>
      <Win from={S(2, 0)}>
        <svg style={{ position: 'absolute', left: GX, top: GY, overflow: 'visible' }} width={800} height={600}>
          <line x1={0} y1={gy(0)} x2={gx(6.1)} y2={gy(0)} stroke={MUT} strokeWidth={4} />
          {XS.map((x) => <text key={x} x={gx(x)} y={gy(0) + (x === 3 || x === 6 ? 46 : -16)} fontSize={36} fontWeight={800} fill={MUT} fontFamily="Nunito, sans-serif" textAnchor="middle">{x}</text>)}
          <path d={d} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
          {XS.map((x, i) => <circle key={x} cx={gx(x)} cy={gy(VALS[i])} r={9} fill={MUT} opacity={ease(f, S(2, 0.05), 10)} />)}
          {ROOTS.map((x, i) => {
            const col = [PG, VIO, AM][i];
            const s = f >= S(2, 0.55 + i * 0.12) ? pop(f, S(2, 0.55 + i * 0.12)) : 0;
            return (
              <g key={i} transform={`translate(${gx(x)} ${gy(0)}) scale(${s})`}>
                <circle r={17} fill={col} stroke="#fff" strokeWidth={4} />
                <text y={i === 1 ? -34 : i === 0 ? 64 : 58} x={i === 0 ? 40 : 0} fontSize={50} fontWeight={900} fontStyle="italic" fill={col} fontFamily="Nunito, sans-serif" textAnchor="middle">{'pqr'[i]}</text>
              </g>
            );
          })}
        </svg>
      </Win>
      <Win from={S(3, 0)}>
        <E x={1010} y={140} tex={`${p}+${q}>2+4=6`} start={S(3, 0.1)} size={58} />
        <E x={1010} y={235} tex={`${r}<6`} start={S(3, 0.4)} size={58} />
        <Swing ox={1050} oy={640} k={125} start={S(3, 0.5)} />
        <Chip x={1380} y={700} start={S(3, 0.9)} color={OK} size={50}>closes up ✓</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ start: number; end: number; letter: string; value: string; rows: { tex: string; at: number; color?: string }[]; note?: { at: number; text: string }; extra?: React.ReactNode }> = ({ start, end, letter, value, rows, note, extra }) => (
  <>
    <Box x={140} y={250} w={1640} h={570} start={start} end={end} color={RED} width={7} />
    <Chip x={190} y={275} start={start + 2} end={end} color={RED} size={64}>{letter} {value}  ✗</Chip>
    {rows.map((rw, i) => <E key={i} x={190} y={400 + i * 100} tex={rw.tex} start={rw.at} end={end} size={60} color={rw.color} />)}
    {note && <Label x={190} y={730} start={note.at} end={end} size={46} color={OK}>✓ {note.text}</Label>}
    {extra}
  </>
);

const StrikeAt: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pr = ease(f, start, 10);
  return <Ov><line x1={258} y1={474} x2={258 + 68 * pr} y2={474 - 62 * pr} stroke={C.ink} strokeWidth={8} strokeLinecap="round" /></Ov>;
};

const Traps: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <ChoiceRow x={290} y={125} show={() => -30} green={1} />
      <TrapCard start={S(0, 0)} end={S(1, 0) - 2} letter="E" value="18"
        rows={[{ tex: T`6\cdot3=18`, at: S(0, 0.35), color: RED }]}
        note={{ at: S(0, 0.7), text: 'The square root is missing.' }}
        extra={<>
          <Box x={600} y={395} w={160} h={90} start={S(0, 0.6)} end={S(1, 0) - 2} color={RED} width={6} dashed fill="transparent" />
          <E x={640} y={405} tex={T`\sqrt{\ \ }`} start={S(0, 0.6)} end={S(1, 0) - 2} size={56} color={MUT} />
        </>} />
      <TrapCard start={S(1, 0)} end={S(2, 0) - 2} letter="D" value="6"
        rows={[{ tex: T`\sqrt{12\cdot3}=\sqrt{36}=6`, at: S(1, 0.2), color: RED }, { tex: T`s=\text{half of }12=6`, at: S(1, 0.7), color: OK }]}
        note={{ at: S(1, 0.85), text: 'Heron needs HALF the perimeter.' }}
        extra={<StrikeAt start={S(1, 0.5)} end={S(2, 0) - 2} />} />
      <TrapCard start={S(2, 0)} end={S(3, 0) - 2} letter="A" value="√3"
        rows={[{ tex: T`\sqrt{3}`, at: S(2, 0.2), color: RED }, { tex: T`\sqrt{\,${cl(OK, '6')}\cdot3\,}`, at: S(2, 0.55) }]}
        note={{ at: S(2, 0.8), text: 'The s in front is missing.' }} />
      <TrapCard start={S(3, 0)} end={INF} letter="C" value="3√3"
        rows={[{ tex: T`(3\sqrt3)^2=9\cdot3=27`, at: S(3, 0.2), color: RED }, { tex: T`\text{Area}^2=6\cdot3=18`, at: S(3, 0.5) }, { tex: T`27\neq18`, at: S(3, 0.75), color: RED }]} />
    </>
  );
};

// ---------- variant ----------
const VCUBIC = T`x^3-18x^2+101x-176`;
const Variant: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Box x={110} y={120} w={1700} h={720} start={0} color={VIO} width={7} />
      <Label x={960} y={140} start={4} size={60} color={VIO} center weight={900}>Your turn</Label>
      <Tri ox={420} oy={470} k={120} pts={VAR} fill="rgba(12,194,129,0.20)" labelStart={S(0, 0.3)} fs={52} />
      <E x={960} y={575} tex={`${VCUBIC}=0`} start={S(1, 0.25)} size={76} center />
      <E x={960} y={700} tex={T`\text{Area}=\,?`} start={S(2, 0.2)} size={84} center color={PG} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <div style={{ position: 'absolute', left: 100, top: 128, width: 1100, fontSize: 44, fontWeight: 700, lineHeight: 1.35 }}>Your turn: the sides are the roots of</div>
    <E x={100} y={225} tex={`${VCUBIC}=0`} start={-30} size={64} />
    <E x={100} y={400} tex={T`\text{Area}=\,?`} start={-30} size={80} color={PG} />
  </Pause>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <E x={1000} y={118} tex={`${VCUBIC}=0`} start={0} size={56} />
      <E x={110} y={118} tex={`${SUM3}=18`} start={S(0, 0.15)} size={60} />
      <E x={110} y={208} tex={T`s=18\div2=9`} start={S(0, 0.6)} size={64} color={OK} />
      <E x={110} y={318} tex={T`9^3=729`} start={S(1, 0.5)} size={60} />
      <E x={110} y={418} stages={[[S(2, 0.15), T`18\cdot9^2=18\cdot81=1458`], [S(2, 0.55), T`18\cdot9^2=18\cdot81=1458,\quad 9\cdot101=909`]]} size={60} />
      <E x={110} y={518} tex={T`729-1458+909-176=4`} start={S(3, 0.4)} size={64} />
      <E x={110} y={628} stages={[[S(4, 0.1), T`\text{Area}=\sqrt{9\cdot4}`], [S(4, 0.4), T`\text{Area}=\sqrt{9\cdot4}=\sqrt{36}`], [S(4, 0.68), T`\text{Area}=\sqrt{9\cdot4}=\sqrt{36}=6`]]} size={64} />
      <Badge x={1560} y={560} value="6" start={S(4, 0.7)} r={95} />
      <Label x={110} y={750} start={S(4, 0.75)} size={40} color={MUT}>sides between 3 and 4, 5 and 6, 8 and 9 ✓</Label>
      <Chime start={at(scene, 4, 1) - 4} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={S(2, 0) + 4}>
        <E x={960} y={140} tex={`${CUB}=${FACT('x')}`} start={S(0, 0.15)} size={62} center />
        <E x={960} y={290} tex={`${CUB.replace(/x/g, 's')}=${FACT('s')}`} start={S(1, 0.1)} size={62} center />
        <Label x={960} y={400} start={S(1, 0.2)} size={46} color={MUT} center>x becomes s</Label>
        <Box x={330} y={500} w={1260} h={190} start={S(1, 0.45)} color={OK} width={7} fill="#f2fff7" />
        <E x={960} y={530} tex={T`\text{Area}=\sqrt{s\cdot${cl(OK, FACT('s'))}}`} start={S(1, 0.45)} size={62} center />
      </Win>
      <SignOff start={S(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-heron': Sol1Heron,
  'sol1-sum': Sol1Sum,
  'sol1-plug': Sol1Plug,
  'sol1-finish': Sol1Finish,
  sol2: Sol2,
  check: Check,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the garden triangle with a "?" on each side and the cubic under it. No s, no 3, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: RED }}>Skip</span>, 'the sides?']}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Tri ox={40} oy={290} k={100} fs={84} sw={12} labelStart={-14} />
      <div style={{ position: 'absolute', left: 0, top: 445, width: 660, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 26, padding: '14px 0', display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
        <Tex tex={`${CUB}=0`} size={46} />
      </div>
    </div>
  </ThumbFrame>
);
