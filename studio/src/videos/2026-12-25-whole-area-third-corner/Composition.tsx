import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import type { CSSProperties, ReactNode } from 'react';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-whole-area-third-corner';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const ORG = '#f59e0b';
const VIO = '#7b61ff';
const GRN = '#21c45d';
const TEAL = '#0ea5a4';
const RED = '#ef4343';
const NEU = '#c3c9d4';
const U = 72;
const P = (x: number, y: number): Pt => [170 + U * x, 780 - U * y];
const HALO = '#f6f7fb';

// ---------- helpers ----------
const areaTxt = (B: Pt, Cp: Pt) => {
  const n = Math.abs(B[0] * Cp[1] - B[1] * Cp[0]);
  return n % 2 ? `${(n - 1) / 2 || ''}½` : String(n / 2);
};
const hop = (f: number, k: [number, number, number][]): Pt | null => {
  let r: Pt | null = null;
  for (const [t, x, y] of k) if (f >= t) r = [x, y];
  return r;
};
const vis = (f: number, a: number, b?: number) => ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b, 10));
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- SVG pieces ----------
const ST: React.FC<{ x: number; y: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; o?: number; children: ReactNode }> = ({ x, y, size = 44, color = C.ink, anchor = 'start', o = 1, children }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fontSize={size} fontWeight={800} fontFamily={NUNITO} fill={color} stroke={HALO} strokeWidth={size / 5} paintOrder="stroke" strokeLinejoin="round" textAnchor={anchor} dominantBaseline="central" opacity={o}>
      {children}
    </text>
  );

const Ln: React.FC<{ a: Pt; b: Pt; color: string; w?: number; dash?: string; o?: number }> = ({ a, b, color, w = 5, dash, o = 1 }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />;

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o?: number; w?: number }> = ({ a, b, color, o = 1, w = 7 }) => {
  if (o <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = (s: number) => `${b[0] - 24 * Math.cos(ang + s)} ${b[1] - 24 * Math.sin(ang + s)}`;
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={`M ${h(0.5)} L ${b[0]} ${b[1]} L ${h(-0.5)}`} />
    </g>
  );
};

const Ring: React.FC<{ at: Pt; color: string; o: number; r?: number }> = ({ at: p, color, o, r = 26 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r + (1 - o) * 14} fill="none" stroke={color} strokeWidth={7} opacity={o} />;

const RightAngle: React.FC<{ at: Pt; dx: number; dy: number; o: number }> = ({ at: p, dx, dy, o }) =>
  o <= 0 ? null : <path d={`M ${p[0] + dx * 22} ${p[1]} L ${p[0] + dx * 22} ${p[1] + dy * 22} L ${p[0]} ${p[1] + dy * 22}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;

type DotFn = (x: number, y: number) => { c: string; k: number; r?: number } | undefined;

const Board: React.FC<{ B?: Pt; dot?: DotFn; under?: ReactNode; over?: ReactNode; sweep?: [number, number]; pulse?: number; abHi?: number }> = ({ B = [3, 5], dot, under, over, sweep = [0, 0], pulse = 0, abHi = 0 }) => {
  const a = P(0, 0);
  const b = P(B[0], B[1]);
  return (
    <Stage>
      <rect x={150} y={808} width={sweep[0] * (9 * U + 40)} height={52} rx={10} fill={C.violetSoft} />
      <rect x={72} y={808 - sweep[1] * (9 * U + 56)} width={66} height={sweep[1] * (9 * U + 56)} rx={10} fill={C.violetSoft} />
      {range(10).map((i) => (
        <g key={i}>
          <text x={P(i, 0)[0]} y={824} fontSize={48} fontWeight={700} fill={C.muted} fontFamily={NUNITO} textAnchor="middle" dominantBaseline="central">{i}</text>
          <text x={105} y={P(0, i)[1] + (i === 9 ? 5 : 0)} fontSize={48} fontWeight={700} fill={C.muted} fontFamily={NUNITO} textAnchor="middle" dominantBaseline="central">{i}</text>
        </g>
      ))}
      {under}
      <Ln a={a} b={b} color={VIO} w={9} />
      {range(10).flatMap((y) =>
        range(10).map((x) => {
          const [cx, cy] = P(x, y);
          const d = dot?.(x, y);
          return (
            <g key={`${x}-${y}`}>
              <circle cx={cx} cy={cy} r={10 + pulse * 5} fill={NEU} />
              {d && d.k > 0 && <circle cx={cx} cy={cy} r={(d.r ?? 14) * (0.6 + 0.4 * d.k)} fill={d.c} opacity={d.k} />}
            </g>
          );
        }),
      )}
      <circle cx={a[0]} cy={a[1]} r={16} fill={VIO} />
      <circle cx={b[0]} cy={b[1]} r={16} fill={VIO} />
      {[a, b].map((q, i) => {
        const d = i ? dot?.(B[0], B[1]) : dot?.(0, 0);
        return d && d.k > 0 ? <circle key={`ab${i}`} cx={q[0]} cy={q[1]} r={23} fill="none" stroke={d.c} strokeWidth={8} opacity={d.k} /> : null;
      })}
      <Ring at={a} color={VIO} o={abHi} r={28} />
      <Ring at={b} color={VIO} o={abHi} r={28} />
      <ST x={120} y={840} color={VIO} anchor="middle">A</ST>
      <ST x={b[0] - 34} y={b[1] - 26} color={VIO} anchor="middle">B</ST>
      {over}
    </Stage>
  );
};

const Cmark: React.FC<{ p: Pt; o?: number; label?: boolean }> = ({ p, o = 1, label = true }) => {
  const [x, y] = P(p[0], p[1]);
  return (
    <g opacity={o}>
      <circle cx={x} cy={y} r={18} fill={ORG} stroke="#fff" strokeWidth={4} />
      {label && <ST x={x + 28} y={y - 28} color={ORG}>C</ST>}
    </g>
  );
};
const Tri: React.FC<{ B: Pt; p: Pt; o?: number }> = ({ B, p, o = 1 }) => {
  const pts = [P(0, 0), P(B[0], B[1]), P(p[0], p[1])];
  const flat = B[0] * p[1] - B[1] * p[0] === 0;
  return (
    <g opacity={o}>
      {!flat && <polygon points={pts.map((q) => q.join(',')).join(' ')} fill={ORG} fillOpacity={0.2} stroke={ORG} strokeWidth={5} strokeLinejoin="round" />}
      {flat && <Ln a={pts[0]} b={pts[1]} color={ORG} w={6} dash="4 12" />}
    </g>
  );
};
const Tag: React.FC<{ p: Pt; o: number; children: ReactNode; size?: number; color?: string; dx?: number; dy?: number; anchor?: 'start' | 'middle' }> = ({ p, o, children, size = 40, color = ORG, dx = 12, dy = -36, anchor }) => {
  const [x, y] = P(p[0], p[1]);
  return <ST x={x + dx} y={y + dy} size={size} color={color} o={o} anchor={anchor}>{children}</ST>;
};

// ---------- panel (HTML) pieces ----------
const Txt: React.FC<{ x: number; y: number; start: number; out?: number; size?: number; color?: string; weight?: number; w?: number; style?: CSSProperties; children: ReactNode }> = ({ x, y, start, out, size = 56, color = C.ink, weight = 800, w = 940, style, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, out);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, lineHeight: 1.25, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: o, ...style }}>
      {children}
    </div>
  );
};
const PX = 940;
const Pill: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; children: ReactNode }> = ({ x, y, start, out, color, size = 48, children }) => (
  <Txt x={x} y={y} start={start} out={out} w={760} style={{ width: 'auto' }}>
    <span style={{ background: color, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: size, fontWeight: 900 }}>{children}</span>
  </Txt>
);
const AreaTag: React.FC<{ text: string; start: number; out?: number }> = ({ text, start, out }) => (
  <Txt x={PX + 20} y={120} start={start} out={out} size={72} color={ORG}>area = {text}</Txt>
);
const Chips: React.FC<{ start: number }> = ({ start }) => (
  <>
    <Pill x={PX + 10} y={745} start={start} color={ORG} size={46}>→ step: 2½</Pill>
    <Pill x={PX + 450} y={745} start={start + 8} color={TEAL} size={46}>↑ step: 1½</Pill>
  </>
);
const Tx: React.FC<{ x?: number; y: number; start: number; out?: number; tex: string; size?: number; color?: string }> = ({ x = PX + 20, y, start, out, tex, size = 56, color }) => (
  <Txt x={x} y={y} start={start} out={out}><Tex tex={tex} size={size} color={color} /></Txt>
);
const cl = (c: string, s: string) => `{\\color{${c}}${s}}`;

// ---------- question card ----------
const QCard: React.FC<{ B: Pt; top?: number; size?: number; marks?: [number, number, number, number] }> = ({ B, top = 120, size = 46, marks = [1e9, 1e9, 1e9, 1e9] }) => (
  <div style={{ position: 'absolute', left: PX - 10, top, width: 930, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <div><Mark on={marks[0]}>A = (0, 0)</Mark> and <Mark on={marks[0]}>B = ({B[0]}, {B[1]})</Mark> stay put.</div>
    <div>Point C = (x, y) has whole numbers <span style={{ whiteSpace: 'nowrap' }}><Mark on={marks[1]}>0 ≤ x ≤ 9 and 0 ≤ y ≤ 9</Mark></span>.</div>
    <div>For how many points C is ABC a triangle with <Mark on={marks[2]}>positive area</Mark> whose area is a <Mark on={marks[3]}>whole number</Mark>?</div>
  </div>
);
const ChoiceRow: React.FC<{ from?: number; y: number; size?: number; lit?: (i: number) => number; q?: [number, number, number]; green?: [number, number]; x?: number }> = ({ from, y, size = 46, lit, q, green, x = PX - 10 }) => {
  const f = useCurrentFrame();
  const vals = [45, 48, 49, 50, 52];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: from === undefined ? 1 : ease(f, from, 10) }}>
      {vals.map((v, i) => {
        const l = lit ? lit(i) : 0;
        const g = green && green[0] === i ? ease(f, green[1], 8) : 0;
        const qq = q && q[0] === i ? vis(f, q[1], q[2]) : 0;
        return (
          <div key={i} style={{ position: 'relative', background: g > 0 ? `rgba(33,196,93,${0.25 + 0.6 * g})` : l > 0 || qq > 0 ? `rgba(123,97,255,${0.18 + 0.25 * Math.max(l, qq)})` : C.card, border: g > 0 ? `4px solid ${GRN}` : '4px solid transparent', borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * Math.max(l, qq, g)})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>{v}
            {qq > 0 && <span style={{ position: 'absolute', right: -6, top: -34, fontSize: 56, color: VIO, opacity: qq }}>?</span>}
          </div>
        );
      })}
    </div>
  );
};

const AnsBadge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>
  );
};

const checker: (a: number, d?: number, g?: number) => (f: number) => DotFn = (a, d = 3, g = 8) => (f) => (x, y) =>
  (x + y) % 2 === 0 ? { c: GRN, k: ease(f, a + (x + y) * d, g) } : undefined;

const sideTags = (f: number, a: number, b?: number) => {
  const o = vis(f, a, b);
  return (
    <g>
      <ST x={278 - 150} y={600} size={40} color={VIO} o={o}>5.830…</ST>
      <ST x={445} y={528} size={40} color={VIO} o={o}>3.162…</ST>
      <ST x={300} y={744} size={40} color={VIO} o={o}>4.472…</ST>
    </g>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const p = hop(f, [[0, 4, 2], [c(1, 0.3), 6, 3], [c(1, 0.6), 2, 7]])!;
  const pxy = P(p[0], p[1]);
  return (
    <>
      <Board
        over={
          <>
            <Tri B={[3, 5]} p={p} />
            {sideTags(f, c(0, 0.2), c(1, 0.05))}
            <Cmark p={p} />
            <ST x={pxy[0] + 28} y={pxy[1] + 30} size={44} color={ORG} o={vis(f, c(1, 0.08))}>area = ?</ST>
          </>
        }
      />
      <div style={{ opacity: ease(f, c(1, 0.05), 10) }}>
        <QCard B={[3, 5]} />
        <ChoiceRow y={600} />
      </div>
      <Txt x={PX + 40} y={400} start={c(0, 0.82)} out={c(1, 0.05)} size={120} color={ORG} style={{ transform: `scale(${pop(f, c(0, 0.82))})`, transformOrigin: 'left center' }}>area = 7</Txt>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const pl = ease(f, c(2, 0.4), 8) * (1 - ease(f, c(2, 0.4) + 14, 10));
  const lit = (i: number) => ease(f, c(4, i * 0.17), 6) * (1 - ease(f, c(4, i * 0.17) + 14, 8));
  const ab = ease(f, c(1, 0.3), 8) * (1 - ease(f, c(1, 0.3) + 30, 12));
  return (
    <>
      <Board pulse={pl} abHi={ab} />
      <QCard B={[3, 5]} marks={[c(1, 0.35), c(2, 0.45), c(3, 0.25), c(3, 0.6)]} />
      <ChoiceRow y={600} lit={lit} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const s0 = ease(f, c(0, 0.15), 20);
  const s1 = ease(f, c(0, 0.45), 20);
  const sw: [number, number] = [s0 * (1 - ease(f, c(0, 0.5), 8)), s1 * (1 - ease(f, c(0, 0.95), 8))];
  return (
    <>
      <Board sweep={sw} pulse={0} />
      <Txt x={PX + 20} y={150} start={c(0, 0.55)} size={84} color={VIO}><Tex tex="10 \times 10 = 100" size={84} color={VIO} /> dots</Txt>
      <Txt x={PX + 20} y={330} start={c(1, 0.1)} w={900}>
        <span style={{ background: C.card, borderRadius: 24, padding: '14px 36px', display: 'inline-flex', gap: 24, alignItems: 'center', boxShadow: '0 4px 16px rgba(30,40,80,0.08)' }}>area 3½ <span style={{ color: RED }}>✗</span></span>
      </Txt>
      <Txt x={PX + 20} y={470} start={c(1, 0.5)} w={900}>
        <span style={{ background: C.card, borderRadius: 24, padding: '14px 36px', display: 'inline-flex', gap: 24, alignItems: 'center', boxShadow: '0 4px 16px rgba(30,40,80,0.08)' }}>area 0 <span style={{ color: RED }}>✗</span></span>
      </Txt>
    </>
  );
};

const PauseBase: React.FC<{ scene: Scene; B: Pt; choices: boolean }> = ({ scene, B, choices }) => (
  <>
    <Board B={B} />
    <div style={{ position: 'absolute', left: PX - 10, top: 100, width: 930, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 34px', fontSize: 44, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div>A = (0, 0), B = ({B[0]}, {B[1]}).</div>
      <div>C = any dot, x and y from 0 to 9.</div>
      <div>How many C give a positive whole-number area?</div>
    </div>
    {choices && <ChoiceRow y={400} size={44} />}
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.6)', transformOrigin: `1400px ${choices ? 490 : 410}px` }}>
      <Countdown scene={scene} seconds={5} x={1400} y={choices ? 750 : 670} tick={TICK} />
    </div>
  </>
);
const Pause1: SceneComponent = ({ scene }) => <PauseBase scene={scene} B={[3, 5]} choices />;
const Pause2: SceneComponent = ({ scene }) => <PauseBase scene={scene} B={[4, 3]} choices={false} />;

const B0: Pt = [3, 5];
const SolSteps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const K: [number, number, number][] = [[c(1, 0.3), 0, 0], [c(2, 0.4), 1, 0], [c(4, 0.35), 2, 0], [c(4, 0.6), 3, 0], [c(5, 0.15), 0, 0], [c(5, 0.35), 0, 1]];
  const p = hop(f, K);
  const bx = P(3, 5);
  const foot = (k: number): Pt => P((9 * k) / 34, (15 * k) / 34);
  const o2 = vis(f, c(2, 0.45), c(4, 0.05));
  const o4 = (t: number) => vis(f, t, c(5, 0.05));
  const o5 = vis(f, c(5, 0.4), c(6, 0.6));
  const abPulse = ease(f, c(4, 0.05), 8) * (1 - ease(f, c(4, 0.5), 12));
  const tokenO = vis(f, c(0, 0.5), c(1, 0.3));
  return (
    <>
      <Board
        abHi={abPulse}
        under={
          <>
            {/* L4 accumulating pieces */}
            <polygon points={[P(1, 0), P(2, 0), bx].map((q) => q.join(',')).join(' ')} fill={ORG} fillOpacity={0.3 * o4(c(4, 0.3))} />
            <polygon points={[P(2, 0), P(3, 0), bx].map((q) => q.join(',')).join(' ')} fill={VIO} fillOpacity={0.22 * o4(c(4, 0.55))} />
          </>
        }
        over={
          <>
            {p && <Tri B={B0} p={p} />}
            {/* L2 height */}
            <Ln a={P(1, 0)} b={P(3, 0)} color={C.ink} w={4} dash="3 10" o={o2} />
            <Ln a={bx} b={P(3, 0)} color={C.ink} w={5} dash="14 10" o={o2} />
            <RightAngle at={P(3, 0)} dx={-1} dy={-1} o={o2} />
            <ST x={P(0.5, 0)[0]} y={P(0, 0)[1] - 36} size={44} color={ORG} anchor="middle" o={o2}>1</ST>
            <ST x={P(3, 0)[0] + 18} y={600} size={48} color={C.ink} o={o2}>5</ST>
            {/* L4 perpendiculars */}
            {[1, 2, 3].map((k) => (
              <Ln key={k} a={P(k, 0)} b={foot(k)} color={C.ink} w={4} dash="10 8" o={o4(k === 1 ? c(4, 0.12) : c(4, k === 2 ? 0.3 : 0.55))} />
            ))}
            {/* L5 */}
            <Ln a={P(0, 1)} b={P(0, 5)} color={C.ink} w={4} dash="3 10" o={o5} />
            <Ln a={bx} b={P(0, 5)} color={C.ink} w={5} dash="14 10" o={o5} />
            <RightAngle at={P(0, 5)} dx={1} dy={1} o={o5} />
            <ST x={P(0, 0)[0] + 24} y={P(0, 0)[1] - 108} size={44} color={ORG} o={o5}>1</ST>
            <ST x={P(1.5, 5)[0]} y={P(0, 5)[1] - 28} size={48} color={C.ink} anchor="middle" o={o5}>3</ST>
            {p && <Cmark p={p} />}
            <g opacity={tokenO}>
              <circle cx={880} cy={700} r={18} fill={ORG} stroke="#fff" strokeWidth={4} />
              <ST x={880} y={650} color={ORG} anchor="middle">C</ST>
            </g>
          </>
        }
      />
      {p && <AreaTag text={(f >= c(2, 0.4) && f < c(3, 0.7)) || (f >= c(5, 0.35) && f < c(5, 0.8)) ? '?' : areaTxt(B0, p)} start={c(1, 0.35)} />}
      <Tx y={230} start={c(3, 0.3)} out={c(5, 0.1)} tex="\dfrac12 \times 1 \times 5 = 2\tfrac12" />
      <Txt x={PX + 20} y={410} start={c(4, 0.3)} out={c(5, 0.1)} size={50} color={ORG}>+ same height → +2½</Txt>
      <Txt x={PX + 20} y={490} start={c(4, 0.58)} out={c(5, 0.1)} size={50} color={VIO}>+ same height → +2½</Txt>
      <Tx y={230} start={c(5, 0.7)} tex="\dfrac12 \times 1 \times 3 = 1\tfrac12" />
      <Chips start={c(6, 0.35)} />
    </>
  );
};

const SolWalk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const K: [number, number, number][] = [
    [0, 0, 0], [c(0, 0.38), 1, 0], [c(0, 0.52), 2, 0], [c(0, 0.68), 3, 0], [c(0, 0.88), 4, 0], [c(1, 0.4), 4, 1], [c(1, 0.7), 4, 2],
    [c(4, 0.05), 0, 0], [c(4, 0.25), 0, 1], [c(4, 0.4), 0, 2], [c(4, 0.55), 0, 3], [c(4, 0.7), 1, 3],
  ];
  const p = hop(f, K)!;
  const walk1: [number, number, number][] = [[1, 0, c(0, 0.38)], [2, 0, c(0, 0.52)], [3, 0, c(0, 0.68)], [4, 0, c(0, 0.88)], [4, 1, c(1, 0.4)], [4, 2, c(1, 0.7)]];
  const walk2: [number, number, number][] = [[0, 1, c(4, 0.25)], [0, 2, c(4, 0.4)], [0, 3, c(4, 0.55)], [1, 3, c(4, 0.7)]];
  const vals = ['0', '2½', '5', '7½', '10', '8½', '7'];
  const words = ['whole', 'half', 'whole', 'half', 'whole', 'half', 'whole'];
  return (
    <>
      <Board
        over={
          <>
            <Tri B={B0} p={p} />
            {walk1.map(([x, y, t], i) => (
              <Tag key={`a${i}`} p={[x, y]} o={vis(f, t + 4, c(4, 0.0))} dx={x === 4 && y > 0 ? 20 : y === 0 ? 0 : 8} dy={x === 4 && y > 0 ? 0 : -36} anchor={y === 0 ? 'middle' : undefined}>{areaTxt(B0, [x, y])}</Tag>
            ))}
            {walk2.map(([x, y, t], i) => (
              <Tag key={`b${i}`} p={[x, y]} o={vis(f, t + 4)} color={TEAL} dx={x === 1 ? 20 : 8} dy={x === 1 ? 0 : -36}>{areaTxt(B0, [x, y])}</Tag>
            ))}
            <Arrow a={[590, 760]} b={[590, 640]} color={VIO} o={vis(f, c(1, 0.1), c(2, 0.0))} />
            <Cmark p={p} label={false} />
          </>
        }
      />
      <AreaTag text={areaTxt(B0, p)} start={0} />
      <Txt x={PX + 20} y={230} start={c(1, 0.15)} out={c(2, 0.0)} size={48} color={VIO}>↑ toward line AB</Txt>
      {vals.map((v, i) => (
        <div key={i}>
          <Txt x={PX + i * 130} y={330} start={c(2, 0.05 + i * 0.05)} out={c(4, 0.05)} w={120} size={60} style={{ textAlign: 'center' }}>{v}</Txt>
          {i < 6 && <Txt x={PX + i * 130 + 112} y={330} start={c(2, 0.05 + i * 0.05)} out={c(4, 0.05)} w={20} size={60} color={C.muted} weight={400}>|</Txt>}
          <Txt x={PX + i * 130 - 6} y={410} start={c(2, 0.32 + i * 0.09)} out={c(4, 0.05)} w={132} size={34} color={i % 2 ? C.muted : GRN} style={{ textAlign: 'center' }}>{i === 0 ? '' : words[i]}</Txt>
        </div>
      ))}
      <Txt x={PX + 20} y={500} start={c(3, 0.3)} out={c(4, 0.05)} size={52}>whole ± (… + ½) → <span style={{ color: C.muted }}>half</span></Txt>
      <Txt x={PX + 20} y={580} start={c(3, 0.7)} out={c(4, 0.05)} size={52}><span style={{ color: C.muted }}>half</span> ± (… + ½) → <span style={{ color: GRN }}>whole</span></Txt>
      <Txt x={PX + 20} y={540} start={c(4, 0.74)} out={c(5, 0.0)} size={48} color={RED}>→ now pulls back 2½</Txt>
      <Txt x={PX + 20} y={260} start={c(5, 0.1)} size={56}>start: 0 <span style={{ color: GRN }}>(whole)</span></Txt>
      <Txt x={PX + 20} y={340} start={c(5, 0.4)} size={56}>even number of steps → <span style={{ color: GRN }}>whole</span></Txt>
      <Txt x={PX + 20} y={440} start={c(5, 0.6)} size={48} color={ORG}>first walk: 6 steps</Txt>
      <Txt x={PX + 20} y={510} start={c(5, 0.78)} size={48} color={TEAL}>second walk: 4 steps</Txt>
      <Chips start={0} />
    </>
  );
};

const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const a = P(0, 0);
  const b = P(3, 5);
  const row = P(0, 2);
  const lineEnd: Pt = [559, 132];
  const ghost: Pt = [602, 60];
  const flat = vis(f, c(3, 0.2), c(4, 0.0));
  return (
    <>
      <Board
        dot={checker(c(0, 0.3))(f)}
        over={
          <>
            <rect x={row[0] - 30} y={row[1] - 28} width={9 * U + 60} height={56} rx={18} fill="none" stroke={VIO} strokeWidth={6} opacity={vis(f, c(1, 0.05))} />
            <Ln a={a} b={lineEnd} color={VIO} w={5} dash="14 10" o={vis(f, c(4, 0.25))} />
            <Ln a={lineEnd} b={ghost} color={VIO} w={5} dash="4 10" o={vis(f, c(5, 0.55))} />
            <circle cx={ghost[0]} cy={ghost[1]} r={14} fill="none" stroke={VIO} strokeWidth={5} strokeDasharray="5 5" opacity={vis(f, c(5, 0.65))} />
            <XMark at={[ghost[0] + 4, ghost[1] + 40]} size={28} opacity={vis(f, c(5, 0.7))} />
            <ST x={ghost[0] + 40} y={ghost[1] + 4} size={40} color={RED} o={vis(f, c(5, 0.72))}>off the grid</ST>
            <Ring at={a} color={VIO} o={vis(f, c(5, 0.3), c(6, 0.0))} />
            <Ring at={b} color={VIO} o={vis(f, c(5, 0.45), c(6, 0.0))} />
            <g opacity={flat}>
              <Ln a={a} b={b} color={ORG} w={8} dash="4 12" />
              <circle cx={b[0]} cy={b[1]} r={26} fill="none" stroke={ORG} strokeWidth={7} />
              <ST x={b[0] + 36} y={b[1] - 26} color={ORG}>C</ST>
            </g>
            <XMark at={a} size={40} opacity={vis(f, c(6, 0.15))} />
            <XMark at={b} size={40} opacity={vis(f, c(6, 0.3))} />
          </>
        }
      />
      <Txt x={PX + 20} y={130} start={c(1, 0.3)} size={60} color={GRN}>5 green</Txt>
      <Tx y={205} start={c(1, 0.6)} tex="10 \times 5 = 50" size={64} />
      <ChoiceRow from={c(2, 0.0)} y={310} q={[3, c(2, 0.15), c(3, 0.0)]} green={[1, c(7, 0.2)]} />
      <Txt x={PX + 20} y={435} start={c(3, 0.3)} out={c(5, 0.0)} size={52} color={ORG}>flat triangle: area = 0</Txt>
      <Tx y={510} start={c(4, 0.25)} out={c(6, 0.0)} tex="y = \dfrac{5}{3}\,x" size={60} />
      <Tx y={665} start={c(4, 0.6)} out={c(6, 0.0)} tex="x = 0,\ 3,\ 6,\ \dots" size={56} />
      <Tx y={560} start={c(6, 0.4)} tex={`50 - 2 = ?`} size={72} />
      <AnsBadge x={1620} y={600} value="48" start={c(7, 0.12)} />
      <Chime start={c(7, 0.8)} />
      <Chips start={0} />
    </>
  );
};

const SolOdd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const tp: Pt = [4, 2];
  const evens = [0, 2, 4, 6, 8];
  const dot: DotFn = (x, y) => {
    if (x % 2 === 0 && y % 2 === 0) return { c: GRN, k: ease(f, c(7, 0.3) + x * 2 + y, 8) };
    if (x % 2 === 1 && y % 2 === 1) return { c: TEAL, k: ease(f, c(7, 0.65) + x * 2 + y, 8) };
    return undefined;
  };
  const a = P(0, 0);
  const b = P(3, 5);
  return (
    <>
      <Board
        dot={dot}
        over={
          <>
            <g opacity={vis(f, c(3, 0.1), c(5, 0.0))}>
              <Tri B={B0} p={tp} />
              <Cmark p={tp} />
            </g>
            <XMark at={a} size={40} opacity={vis(f, c(8, 0.35))} />
            <XMark at={b} size={40} opacity={vis(f, c(8, 0.5))} />
          </>
        }
      />
      <Txt x={PX + 20} y={110} start={c(0, 0.2)} size={72} color={VIO}>odd and even</Txt>
      {/* L1 */}
      <Txt x={PX + 20} y={225} start={c(1, 0.25)} out={c(3, 0.0)} size={56}><span style={{ color: ORG }}>→</span> 2½ × 2 = 5</Txt>
      <Txt x={PX + 20} y={310} start={c(1, 0.65)} out={c(3, 0.0)} size={56}><span style={{ color: TEAL }}>↑</span> 1½ × 2 = 3</Txt>
      {/* L2: 5x forward, 3y back, gap */}
      <svg style={{ position: 'absolute', inset: 0, width: 1920, height: 1080 }} viewBox="0 0 1920 1080">
        <g opacity={vis(f, c(2, 0.15), c(3, 0.0))}>
          <Arrow a={[990, 470]} b={[1450, 470]} color={ORG} o={ease(f, c(2, 0.15), 12)} />
          <ST x={1220} y={425} color={ORG} anchor="middle" size={52}>5x</ST>
          <Arrow a={[1450, 540]} b={[1200, 540]} color={TEAL} o={ease(f, c(2, 0.3), 12)} />
          <ST x={1325} y={595} color={TEAL} anchor="middle" size={52}>3y</ST>
          <Ln a={[990, 470]} b={[990, 640]} color={C.muted} w={3} dash="6 8" />
          <Ln a={[1200, 540]} b={[1200, 640]} color={C.muted} w={3} dash="6 8" />
          <Ln a={[990, 630]} b={[1200, 630]} color={VIO} w={6} o={ease(f, c(2, 0.5), 10)} />
          <ST x={1095} y={668} color={VIO} anchor="middle" size={46} o={ease(f, c(2, 0.5), 10)}>gap</ST>
        </g>
      </svg>
      <Tx y={720} start={c(2, 0.55)} out={c(5, 0.0)} tex="2 \times \text{area} = |5x - 3y|" />
      {/* L3, L4 */}
      <Tx y={220} start={c(3, 0.15)} out={c(5, 0.0)} tex="5 \times 4 = 20" />
      <Tx y={310} start={c(3, 0.4)} out={c(5, 0.0)} tex="3 \times 2 = 6" />
      <Tx y={400} start={c(3, 0.7)} out={c(5, 0.0)} tex="20 - 6 = 14" />
      <Tx y={500} start={c(4, 0.15)} out={c(5, 0.0)} tex={`14 \\div 2 = 7\\ ${cl(GRN, '\\checkmark')}`} />
      {/* L5 */}
      <Tx y={220} start={c(5, 0.2)} out={c(7, 0.0)} tex="\text{even} - \text{even} = \text{even}" />
      <Tx y={310} start={c(5, 0.6)} out={c(7, 0.0)} tex="\text{odd} - \text{odd} = \text{even}" />
      {/* L6 */}
      <Txt x={PX + 20} y={410} start={c(6, 0.15)} out={c(7, 0.0)} size={48} color={ORG}>5 × odd = odd, 5 × even = even</Txt>
      <Txt x={PX + 20} y={490} start={c(6, 0.35)} out={c(7, 0.0)} size={48} color={TEAL}>3 × odd = odd, 3 × even = even</Txt>
      <Pill x={PX + 20} y={600} start={c(6, 0.6)} out={c(7, 0.0)} color={VIO} size={48}>x, y both even or both odd</Pill>
      {/* L7 */}
      <Txt x={PX + 20} y={210} start={c(7, 0.08)} out={c(8, 0.0)} size={52} color={GRN}>evens: {evens.join('  ')}</Txt>
      <Tx y={280} start={c(7, 0.32)} out={c(8, 0.0)} tex={cl(GRN, '5 \\times 5 = 25')} />
      <Txt x={PX + 20} y={390} start={c(7, 0.45)} out={c(8, 0.0)} size={52} color={TEAL}>odds: 1  3  5  7  9</Txt>
      <Tx y={460} start={c(7, 0.68)} out={c(8, 0.0)} tex={cl(TEAL, '5 \\times 5 = 25')} />
      <Tx y={580} start={c(7, 0.86)} out={c(8, 0.0)} tex="25 + 25 = 50" size={64} />
      {/* L8 */}
      <Txt x={PX + 20} y={210} start={c(8, 0.1)} size={52}><span style={{ color: VIO }}>A:</span> <Tex tex="0 - 0 = 0" size={56} /></Txt>
      <Txt x={PX + 20} y={300} start={c(8, 0.3)} size={52}><span style={{ color: VIO }}>B:</span> <Tex tex="15 - 15 = 0" size={56} /></Txt>
      <Tx y={430} start={c(8, 0.55)} tex={`50 - 2 = ${cl(GRN, '48')}`} size={80} />
      <Chime start={c(8, 1)} />
      <Pill x={PX + 20} y={600} start={c(9, 0.3)} color={VIO} size={52}>big grid → odd and even</Pill>
    </>
  );
};

const TrapCard: React.FC<{ start: number; out?: number; head: string; tex: string; note: string }> = ({ start, out, head, tex, note }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, out);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: PX + 20, top: 200, width: 860, height: 430, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '30px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.1)', border: `6px solid ${RED}`, textAlign: 'center', ...fadeUp(f, start), opacity: o }}>
      <div style={{ fontSize: 56, fontWeight: 900, color: VIO }}>{head}</div>
      <div style={{ marginTop: 40 }}><Tex tex={tex} size={110} /></div>
      <div style={{ marginTop: 40, fontSize: 44, fontWeight: 800, color: C.muted }}>{note}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const a = P(0, 0);
  const b = P(3, 5);
  const dot: DotFn = (x, y) => {
    if ((x + y) % 2) return undefined;
    const grey = x === 0 ? ease(f, c(3, 0.2), 10) : 0;
    return { c: grey > 0 ? '#aeb4c0' : GRN, k: 1, r: 14 };
  };
  return (
    <>
      <Board
        dot={dot}
        over={
          <>
            <Ring at={a} color={RED} o={vis(f, c(0, 0.2), c(1, 0.0))} />
            <Ring at={b} color={RED} o={vis(f, c(0, 0.35), c(1, 0.0))} />
            <ST x={b[0] + 36} y={b[1] - 40} size={40} color={RED} o={vis(f, c(0, 0.4), c(1, 0.0))}>area 0</ST>
            <ST x={190} y={744} size={40} color={RED} o={vis(f, c(0, 0.3), c(1, 0.0))}>area 0</ST>
            <XMark at={a} size={40} opacity={vis(f, c(1, 0.3), c(2, 0.0))} />
            <Ring at={b} color={RED} o={vis(f, c(1, 0.5), c(2, 0.0))} />
            <ST x={b[0] + 36} y={b[1] - 40} size={40} color={RED} o={vis(f, c(1, 0.55), c(2, 0.0))}>forgot me!</ST>
            <rect x={140} y={102} width={60} height={716} rx={30} fill="none" stroke={C.muted} strokeWidth={6} opacity={vis(f, c(3, 0.2))} />
            <Ring at={b} color={RED} o={vis(f, c(3, 0.5))} />
            <ST x={b[0] + 36} y={b[1] - 40} size={40} color={RED} o={vis(f, c(3, 0.55))}>still flat</ST>
          </>
        }
      />
      <TrapCard start={c(0, 0.05)} out={c(1, 0.0)} head="Choice D" tex="50" note="keeps the flat dots A and B" />
      <TrapCard start={c(1, 0.05)} out={c(2, 0.0)} head="Choice C" tex="50 - 1 = 49" note="crossed out A, forgot B" />
      <TrapCard start={c(2, 0.05)} out={c(3, 0.0)} head="Choice E" tex={`50 ${cl(RED, '+')} 2 = 52`} note="added the two flat dots" />
      <TrapCard start={c(3, 0.05)} head="Choice A" tex="90 \div 2 = 45" note="skips column x = 0, keeps B" />
    </>
  );
};

const Variant: SceneComponent = () => {
  return (
    <>
      <Board B={[4, 3]} />
      <QCard B={[4, 3]} top={150} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const B: Pt = [4, 3];
  const bp = P(4, 3);
  const eight = P(8, 6);
  const o0 = vis(f, c(0, 0.3), c(1, 0.0));
  const o1 = vis(f, c(1, 0.3), c(2, 0.0));
  const dot: DotFn = (x, y) => (x % 2 === 0 ? { c: GRN, k: ease(f, c(3, 0.1) + x * 3 + y, 8), r: 14 } : undefined);
  return (
    <>
      <Board
        B={B}
        dot={dot}
        over={
          <>
            <Tri B={B} p={[1, 0]} o={o0} />
            <Ln a={P(1, 0)} b={P(4, 0)} color={C.ink} w={4} dash="3 10" o={o0} />
            <Ln a={bp} b={P(4, 0)} color={C.ink} w={5} dash="14 10" o={o0} />
            <RightAngle at={P(4, 0)} dx={-1} dy={-1} o={o0} />
            <ST x={P(0.5, 0)[0]} y={744} size={44} color={ORG} anchor="middle" o={o0}>1</ST>
            <ST x={bp[0] + 18} y={672} size={48} o={o0}>3</ST>
            <Tri B={B} p={[0, 1]} o={o1} />
            <Ln a={P(0, 1)} b={P(0, 3)} color={C.ink} w={4} dash="3 10" o={o1} />
            <Ln a={bp} b={P(0, 3)} color={C.ink} w={5} dash="14 10" o={o1} />
            <RightAngle at={P(0, 3)} dx={1} dy={1} o={o1} />
            <ST x={P(0, 0)[0] + 26} y={P(0, 0)[1] - 108} size={44} color={ORG} o={o1}>1</ST>
            <ST x={P(2, 3)[0]} y={bp[1] - 28} size={48} anchor="middle" o={o1}>4</ST>
            {[0, 2, 4, 6, 8].map((x, i) => (
              <rect key={x} x={P(x, 0)[0] - 26} y={120} width={52} height={684} rx={26} fill="none" stroke={VIO} strokeWidth={6} strokeDasharray="14 10" opacity={vis(f, c(2, 0.1 + i * 0.1), c(3, 0.1))} />
            ))}
            <Ln a={P(0, 0)} b={eight} color={VIO} w={5} dash="14 10" o={vis(f, c(4, 0.1))} />
            <Ring at={P(0, 0)} color={VIO} o={vis(f, c(4, 0.2), c(5, 0.0))} />
            <Ring at={bp} color={VIO} o={vis(f, c(4, 0.35), c(5, 0.0))} />
            <Arrow a={[bp[0] + 24, bp[1]]} b={[eight[0], bp[1]]} color={ORG} o={vis(f, c(4, 0.5))} />
            <Arrow a={[eight[0], bp[1] - 4]} b={[eight[0], eight[1] + 24]} color={TEAL} o={vis(f, c(4, 0.7))} />
            <ST x={(bp[0] + eight[0]) / 2} y={bp[1] + 38} size={40} color={ORG} anchor="middle" o={vis(f, c(4, 0.52))}>4 right</ST>
            <ST x={eight[0] + 20} y={(bp[1] + eight[1]) / 2} size={40} color={TEAL} o={vis(f, c(4, 0.72))}>3 up</ST>
            <XMark at={P(0, 0)} size={40} opacity={vis(f, c(5, 0.15))} />
            <XMark at={bp} size={40} opacity={vis(f, c(5, 0.3))} />
            <XMark at={eight} size={40} opacity={vis(f, c(5, 0.45))} />
          </>
        }
      />
      <Txt x={PX + 20} y={210} start={c(0, 0.5)} out={c(1, 0.0)} size={56}><Tex tex="\dfrac12 \times 1 \times 3 = 1\tfrac12" size={56} /></Txt>
      <Pill x={PX + 20} y={385} start={c(0, 0.75)} out={c(1, 0.0)} color={ORG}>flips</Pill>
      <Txt x={PX + 20} y={210} start={c(1, 0.55)} out={c(2, 0.0)} size={56}><Tex tex="\dfrac12 \times 1 \times 4 = 2" size={56} /></Txt>
      <Pill x={PX + 20} y={385} start={c(1, 0.8)} out={c(2, 0.0)} color={C.muted}>no flip</Pill>
      <Tx y={250} start={c(3, 0.45)} tex="5 \times 10 = 50" size={72} />
      <Tx y={400} start={c(5, 0.55)} tex="50 - 3 = ?" size={72} />
      <AnsBadge x={1600} y={620} value="47" start={c(6, 0.1)} />
      <Chime start={c(6, 1)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const p = hop(f, [[0, 2, 0], [c(0, 0.55), 3, 0]])!;
  const a = P(0, 0);
  const b = P(3, 5);
  const co = 1 - ease(f, c(1, 0.0), 8);
  return (
    <>
      <Board
        dot={checker(c(1, 0.05), 2, 8)(f)}
        over={
          <>
            <g opacity={co}>
              <Tri B={B0} p={p} />
              <Cmark p={p} />
            </g>
            <XMark at={a} size={40} opacity={vis(f, c(1, 0.5))} />
            <XMark at={b} size={40} opacity={vis(f, c(1, 0.62))} />
          </>
        }
      />
      <Txt x={PX + 20} y={160} start={c(0, 0.15)} out={c(1, 0.0)} size={80} color={ORG}>area = {f < c(0, 0.55) ? areaTxt(B0, [2, 0]) : areaTxt(B0, [3, 0])}</Txt>
      <Txt x={PX + 20} y={290} start={c(0, 0.6)} out={c(1, 0.0)} size={56} color={VIO}>one step flips whole ↔ half</Txt>
      <Txt x={PX + 20} y={190} start={c(1, 0.2)} size={60} color={GRN}>count the dots that work</Txt>
      <Txt x={PX + 20} y={290} start={c(1, 0.5)} size={60} color={RED}>cross out the flat ones</Txt>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-steps': SolSteps,
  'sol1-walk': SolWalk,
  'sol1-count': SolCount,
  sol2: SolOdd,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Whole or Half?" + the lower-left 6 x 6 part of the grid, side AB, T's two other sides dashed to C = (4, 2) with "?". No checkerboard, no 48, no choices.
const TP = (x: number, y: number): Pt => [60 + 100 * x, 580 - 100 * y];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Whole or</span>, <span key="b" style={{ color: RED, whiteSpace: 'nowrap' }}>Half?</span>]}>
    <svg width={640} height={640} viewBox="0 0 640 640">
      <polygon points={[TP(0, 0), TP(3, 5), TP(4, 2)].map((q) => q.join(',')).join(' ')} fill={ORG} fillOpacity={0.12} />
      <line x1={TP(0, 0)[0]} y1={TP(0, 0)[1]} x2={TP(3, 5)[0]} y2={TP(3, 5)[1]} stroke={VIO} strokeWidth={14} strokeLinecap="round" />
      <line x1={TP(0, 0)[0]} y1={TP(0, 0)[1]} x2={TP(4, 2)[0]} y2={TP(4, 2)[1]} stroke={ORG} strokeWidth={10} strokeDasharray="22 14" strokeLinecap="round" />
      <line x1={TP(3, 5)[0]} y1={TP(3, 5)[1]} x2={TP(4, 2)[0]} y2={TP(4, 2)[1]} stroke={ORG} strokeWidth={10} strokeDasharray="22 14" strokeLinecap="round" />
      {range(6).flatMap((y) => range(6).map((x) => <circle key={`${x}-${y}`} cx={TP(x, y)[0]} cy={TP(x, y)[1]} r={16} fill={NEU} />))}
      <circle cx={TP(0, 0)[0]} cy={TP(0, 0)[1]} r={24} fill={VIO} />
      <circle cx={TP(3, 5)[0]} cy={TP(3, 5)[1]} r={24} fill={VIO} />
      <circle cx={TP(4, 2)[0]} cy={TP(4, 2)[1]} r={30} fill={ORG} />
      <text x={TP(4, 2)[0]} y={TP(4, 2)[1] + 2} fontSize={44} fontWeight={900} fontFamily={NUNITO} fill="#fff" textAnchor="middle" dominantBaseline="central">?</text>
    </svg>
  </ThumbFrame>
);
