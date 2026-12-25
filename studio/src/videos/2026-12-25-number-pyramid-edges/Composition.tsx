import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices, Confetti, Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Audio, Sequence, interpolate } from 'remotion';

export const SLUG = '2026-12-25-number-pyramid-edges';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const FLOOR = '\\lfloor\\sqrt{k}\\rfloor';
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- small pieces ----------

/** Tex positioned at (x, y), fades up at `start`. `w` + `center` centre it on x. */
const T: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; center?: boolean; o?: number }> = ({ x, y, start, tex, size = 56, color = C.ink, center, o = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: center ? x - 450 : x, top: y, width: center ? 900 : undefined, textAlign: center ? 'center' : 'left', whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Plain bold text at (x, y). */
const W: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, size = 44, color = C.ink, center, w = 900, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: center ? w : undefined, textAlign: center ? 'center' : 'left', whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color, ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; ok: boolean }> = ({ x, y, start, ok }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  return (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: p, transform: `scale(${0.6 + 0.4 * p})` }}>
      <circle cx={27} cy={27} r={27} fill={ok ? GREEN : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

const Soft: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, color = C.card, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: color, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>{children}</div>;
};

// ---------- figure A: the number pyramid ----------

const px = (m: number, j: number): [number, number] => [720 + 96 * (j - m), 220 + 104 * (m - 1)];
const isHit = (m: number, j: number) => j === 0 || j === m || j === 2 * m;
type PathCol = (m: number, j: number) => string;

const Pyr: React.FC<{
  rows?: number;
  appear: (m: number, j: number) => number;
  hit?: (m: number, j: number) => number;
  hitColor?: PathCol;
  labels?: boolean;
  scale?: number;
  tx?: number;
  ty?: number;
  dots?: number;
  children?: React.ReactNode;
}> = ({ rows = 5, appear, hit = () => 0, hitColor = () => GREEN, labels = true, scale = 1, tx = 0, ty = 0, dots = 0, children }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${scale})` }}>
    {Array.from({ length: rows }, (_, i) => i + 1).map((m) => {
      const a0 = appear(m, 0);
      return (
        <div key={m}>
          {labels && a0 > 0 && (
            <div style={{ position: 'absolute', left: 20, top: px(m, 0)[1] - 30, width: 140, textAlign: 'center', fontSize: 40, fontWeight: 900, color: VIO, opacity: a0 }}>m = {m}</div>
          )}
          {Array.from({ length: 2 * m + 1 }, (_, j) => {
            const a = appear(m, j);
            if (a <= 0) return null;
            const h = isHit(m, j) ? hit(m, j) : 0;
            const [x, y] = px(m, j);
            return (
              <div key={j} style={{ position: 'absolute', left: x - 44, top: y - 42, width: 88, height: 84, borderRadius: 16, background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', opacity: a, transform: `translateY(${(1 - a) * -44}px)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, color: h > 0.5 ? '#fff' : C.ink, overflow: 'hidden' }}>
                <div style={{ position: 'absolute', inset: 0, background: hitColor(m, j), opacity: h }} />
                <span style={{ position: 'relative' }}>{m * m + j}</span>
              </div>
            );
          })}
        </div>
      );
    })}
    {dots > 0 && <div style={{ position: 'absolute', left: 720 - 40, top: px(rows, 0)[1] + 62, width: 80, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.muted, opacity: dots }}>⋮</div>}
    {children}
  </div>
);

const full = () => 1;
const stag = (f: number, s: number, step: number, j: number, dur = 12) => ease(f, s + j * step, dur);

// ---------- figure B: the last row as a long bar ----------

type Arc = { a: number; b: number; label: string; color: string; p: number };
const Arcs: React.FC<{ y: number; arcs: Arc[] }> = ({ y, arcs }) => (
  <>
    {arcs.map((r, i) =>
      r.p <= 0 ? null : (
        <g key={i}>
          <path d={`M ${r.a} ${y - 6} Q ${(r.a + r.b) / 2} ${y - 130} ${r.b} ${y - 6}`} fill="none" stroke={r.color} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - r.p} />
          <text x={(r.a + r.b) / 2} y={y - 80} textAnchor="middle" fontSize={52} fontWeight={900} fill={r.color} opacity={Math.min(1, r.p * 2)}>
            {r.label}
          </text>
        </g>
      ),
    )}
  </>
);

const HATCH = 'hatchgrey';
const BarDefs: React.FC = () => (
  <defs>
    <pattern id={HATCH} width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width={16} height={16} fill="#e9ebf1" />
      <line x1={0} y1={0} x2={0} y2={16} stroke="#b9bfcd" strokeWidth={5} />
    </pattern>
  </defs>
);

const SvgT: React.FC<{ x: number; y: number; text: string; color?: string; o?: number; size?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ x, y, text, color = C.ink, o = 1, size = 52, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={900} fill={color} opacity={o}>
      {text}
    </text>
  );

/** The long bar: x0..x1, hatched right of cutX. */
const Bar: React.FC<{ x0?: number; x1?: number; y?: number; h?: number; cutX: number; cut: number; hatch: number }> = ({ x0 = 260, x1 = 1660, y = 560, h = 90, cutX, cut, hatch }) => (
  <g>
    <rect x={x0} y={y} width={x1 - x0} height={h} rx={14} fill={C.card} stroke={C.line} strokeWidth={4} />
    <rect x={cutX} y={y} width={x1 - cutX} height={h} fill={`url(#${HATCH})`} opacity={hatch} />
    <rect x={x0} y={y} width={x1 - x0} height={h} rx={14} fill="none" stroke={C.muted} strokeWidth={4} />
    <line x1={cutX} x2={cutX} y1={y - 30} y2={y + h + 14} stroke={RED} strokeWidth={8} strokeDasharray="14 10" opacity={cut} />
  </g>
);

const Dot: React.FC<{ x: number; y: number; color: string; o: number; r?: number }> = ({ x, y, color, o, r = 20 }) => (o <= 0 ? null : <circle cx={x} cy={y} r={r * (0.5 + 0.5 * o)} fill={color} opacity={o} stroke="#fff" strokeWidth={4} />);

const Cross: React.FC<{ x: number; y: number; o: number; s?: number }> = ({ x, y, o, s = 26 }) =>
  o <= 0 ? null : (
    <g stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={o}>
      <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
      <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} />
    </g>
  );

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stamp = at(scene, 0, 0.45);
  const cross = at(scene, 0, 0.85);
  const pulse = ease(f, at(scene, 1, 0.45), 8) * (1 - ease(f, at(scene, 1, 0.45) + 14, 14));
  const sp = interpolate(f, [stamp, stamp + 5, stamp + 11], [2, 0.9, 1], clamp);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 150, textAlign: 'center' }}>
        <Tex tex={`k \\div ${FLOOR}`} size={170} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 400, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 26, fontSize: 92, fontWeight: 800, color: C.ink }}>
        <span>1, 2, 3, …,</span>
        <span style={{ display: 'inline-block', transform: `scale(${1 + 0.35 * pulse})`, color: pulse > 0.3 ? RED : C.ink }}>2000</span>
      </div>
      <div style={{ position: 'absolute', left: 660, top: 600, width: 600, height: 190, display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.card, border: `8px solid ${RED}`, borderRadius: 30, fontSize: 130, fontWeight: 900, color: RED, opacity: ease(f, stamp, 4), transform: `scale(${sp}) rotate(-4deg)`, boxShadow: '0 10px 34px rgba(239,67,67,0.2)' }}>
        132?
      </div>
      <Stage>
        <g opacity={ease(f, cross, 6)}>
          <line x1={700} y1={620} x2={1220} y2={770} stroke={RED} strokeWidth={16} strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - ease(f, cross, 8))} />
          <line x1={1220} y1={620} x2={700} y2={770} stroke={RED} strokeWidth={16} strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - ease(f, cross + 6, 8))} />
        </g>
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 130, width: 1480, background: C.card, borderRadius: 32, padding: '36px 50px', fontSize: 52, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        For how many integers <Tex tex="k" size={52} /> with <Mark on={at(scene, 0, 0.5)}><Tex tex="1 \le k \le 2000" size={52} /></Mark> is <Tex tex="k" size={52} /> <Mark on={at(scene, 1, 0.5)}>divisible by <Tex tex={FLOOR} size={52} /></Mark>?
        <div style={{ fontSize: 42, fontWeight: 600, color: C.muted, marginTop: 8 }}>
          <Mark on={at(scene, 3, 0.2)}>(Here <Tex tex="\lfloor t \rfloor" size={48} /> is the greatest integer that is not larger than <Tex tex="t" size={48} />.)</Mark>
        </div>
      </div>
      <T x={120} y={500} start={at(scene, 3, 0.55)} tex={'\\lfloor 3.16 \\rfloor = 3'} size={60} color={VIO} />
      <div style={{ position: 'absolute', left: 1640, top: 150, textAlign: 'center', ...fadeUp(f, at(scene, 2, 0.1)) }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 84, color: VIO }}>Vantee</div>
        <div style={{ fontSize: 34, fontWeight: 700, color: C.muted, marginTop: -6 }}>your math tutor</div>
      </div>
      <Choices x={100} y={680} start={(i) => (i < 3 ? at(scene, 4, 0.12 + i * 0.3) : at(scene, 5, 0.1 + (i - 3) * 0.4))} items={['129', '130', '131', '132', '133']} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const rowY = [150, 270, 390, 510];
  return (
    <>
      <Soft x={70} y={110} w={800} h={540} start={0} />
      <T x={110} y={rowY[0]} start={a(0, 0.05)} tex="k = 10" />
      <T x={110} y={rowY[1]} start={a(0, 0.3)} tex={'\\sqrt{10} \\approx 3.16'} />
      <T x={110} y={rowY[2]} start={a(0, 0.6)} tex={'\\lfloor\\sqrt{10}\\rfloor = 3'} />
      <T x={110} y={rowY[3]} start={a(1, 0.08)} tex={'10 = 3 \\times 3 + 1'} />
      <Tick x={780} y={rowY[3] + 14} start={a(1, 0.2)} ok={false} />
      <Soft x={960} y={110} w={900} h={540} start={a(1, 0.3)} />
      <T x={1000} y={rowY[0]} start={a(1, 0.32)} tex="k = 12" />
      <T x={1000} y={rowY[1]} start={a(1, 0.4)} tex={'\\sqrt{12} \\approx 3.46'} />
      <T x={1000} y={rowY[2]} start={a(1, 0.5)} tex={'\\lfloor\\sqrt{12}\\rfloor = 3'} />
      <T x={1000} y={rowY[3]} start={a(1, 0.62)} tex={'12 = 3 \\times 4'} />
      <Tick x={1500} y={rowY[3] + 14} start={a(1, 0.72)} ok />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 720, display: 'flex', justifyContent: 'center', ...fadeUp(f, a(1, 0.85)) }}>
        <Pill x={0} y={0} color={C.primary} style={{ position: 'static' }}>Count every k that passes</Pill>
      </div>
    </>
  );
};

const Pause: (prompt: React.ReactNode, items: React.ReactNode[]) => SceneComponent = (prompt, items) => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: 1000, background: C.card, borderRadius: 32, padding: '36px 46px', fontSize: 54, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>{prompt}</div>
      {items.length > 0 && <Choices x={100} y={560} start={(i) => 10 + i * 4} items={items} />}
      <Countdown scene={scene} seconds={5} x={1450} y={500} tick={TICK} />
    </>
  );
};

const Try1 = Pause(
  <>
    How many <Tex tex="k" size={54} /> from <Tex tex="1" size={54} /> to <Tex tex="2000" size={54} /> are divisible by <Tex tex={FLOOR} size={54} />?
  </>,
  ['129', '130', '131', '132', '133'],
);

const SolRows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const s1 = a(1, 0.45);
  const s2 = a(2, 0.1);
  const s3 = a(3, 0.12);
  const s4 = a(3, 0.4);
  const s5 = a(3, 0.62);
  const strip = fadeTo(f, a(1, 0.3), 0, 10);
  const appear = (m: number, j: number) => (m === 1 ? stag(f, s1, 6, j) : m === 2 ? stag(f, s2, 5, j) : m === 3 ? stag(f, s3, 4, j) : m === 4 ? stag(f, s4, 3, j) : stag(f, s5, 3, j));
  return (
    <>
      {/* loose strip that breaks up */}
      {Array.from({ length: 9 }, (_, i) => i + 1).map((n) => (
        <div key={n} style={{ position: 'absolute', left: 130 + 100 * (n - 1) - 44 + (n === 9 ? 0 : 0), top: 220 - 42 + ease(f, a(1, 0.1), 20) * (n % 2 ? -22 : 14) * 1, width: 88, height: 84, borderRadius: 16, background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, opacity: strip * ease(f, 0, 8), transform: `rotate(${ease(f, a(1, 0.1), 20) * (n % 3 - 1) * 9}deg)` }}>
          {n}
        </div>
      ))}
      <W x={1585} y={150} start={a(0, 0.35)} size={40} color={VIO} center w={560}>rounded root = row number</W>
      <Pyr appear={appear} dots={ease(f, s5 + 14, 10)} />
      {/* ghost 9 waiting at the start of row 3 */}
      <div style={{ position: 'absolute', left: px(3, 0)[0] - 44, top: px(3, 0)[1] - 42, width: 88, height: 84, borderRadius: 16, border: `5px dashed ${C.muted}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, a(2, 0.65), 10) * (1 - ease(f, s3, 6)) * 0.8 }}>9</div>
      <T x={1310} y={250} start={a(1, 0.55)} tex={'\\sqrt{3} \\approx 1.73 \\to 1'} size={50} />
      <T x={1310} y={350} start={a(2, 0.15)} tex={'2^2 = 4'} />
      <T x={1310} y={430} start={a(2, 0.55)} tex={'3^2 = 9'} />
      <T x={1310} y={510} start={a(3, 0.3)} tex={'4^2 = 16'} />
      <T x={1310} y={590} start={a(3, 0.6)} tex={'5^2 = 25'} />
    </>
  );
};

const SolHits: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const starts = [a(0, 0.35), a(1, 0.45), a(2, 0.45), a(3, 0.0), a(3, 0.75)];
  const hit = (m: number, j: number) => ease(f, starts[m - 1] + (j === 0 ? 0 : j === m ? 6 : 12), 10);
  const g = (i: number) => ease(f, a(3, 0.3) + i * 14, 24);
  const guide = (j: (m: number) => number, p: number, key: string) => {
    if (p <= 0) return null;
    const x0 = 720 + 96 * (j(0.6) - 0.6), y0 = 220 + 104 * (0.6 - 1);
    const x1 = 720 + 96 * (j(5.4) - 5.4), y1 = 220 + 104 * (5.4 - 1);
    return <line key={key} x1={x0} y1={y0} x2={x0 + (x1 - x0) * p} y2={y0 + (y1 - y0) * p} stroke={C.primary} strokeWidth={10} strokeLinecap="round" opacity={0.45} strokeDasharray="4 18" />;
  };
  return (
    <>
      <Stage>
        {guide(() => 0, g(0), 'l')}
        {guide((m) => m, g(1), 'm')}
        {guide((m) => 2 * m, g(2), 'r')}
      </Stage>
      <Pyr appear={full} hit={hit} dots={1} />
      <W x={1585} y={150} start={a(0, 0.1)} size={44} center w={560}>
        hit = k divisible by <span style={{ color: VIO }}>m</span>
      </W>
      <T x={1310} y={250} start={a(1, 0.5)} tex={'4 = 2 \\cdot 2'} size={50} />
      <T x={1310} y={320} start={a(1, 0.65)} tex={'6 = 2 \\cdot 3'} size={50} />
      <T x={1310} y={390} start={a(1, 0.8)} tex={'8 = 2 \\cdot 4'} size={50} />
      <T x={1310} y={500} start={a(2, 0.5)} tex={'9 = 3 \\cdot 3'} size={50} />
      <T x={1310} y={570} start={a(2, 0.65)} tex={'12 = 3 \\cdot 4'} size={50} />
      <T x={1310} y={640} start={a(2, 0.8)} tex={'15 = 3 \\cdot 5'} size={50} />
    </>
  );
};

const SolWhy: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const p = ease(f, 0, 22);
  const s = 1 - 0.5 * p;
  const hit = () => 1;
  // general bar
  const bx0 = 800, bx1 = 1640, by = 215, bh = 90, bm = (bx0 + bx1) / 2;
  const barP = ease(f, a(0, 0.35), 16);
  // square of side m (5 cells x 60) + strips
  const q = 50, sx = 120, sy = 510, n = 6;
  const sq = ease(f, a(1, 0.15), 12);
  const rs = ease(f, a(1, 0.4), 12);
  const ts = ease(f, a(1, 0.55), 12);
  const cn = ease(f, a(1, 0.75), 12);
  const move = ease(f, a(2, 0.15), 34);
  const cx0 = sx + n * q + q / 2, cy0 = sy - q / 2;
  const cx1 = 1705, cy1 = by + bh / 2;
  const cx = cx0 + (cx1 - cx0) * move, cy = cy0 + (cy1 - cy0) * move;
  const arcs: Arc[] = [
    { a: bx0, b: bm, label: 'm', color: VIO, p: ease(f, a(3, 0.3), 22) },
    { a: bm, b: bx1, label: 'm', color: VIO, p: ease(f, a(3, 0.5), 22) },
  ];
  const mk = (x: number, st: number) => <Dot key={x} x={x} y={by + bh / 2} color={GREEN} o={ease(f, st, 8)} r={24} />;
  return (
    <>
      <div style={{ opacity: 1 - ease(f, a(0, 0.5), a(1, 0) - a(0, 0.5)) }}>
        <Pyr appear={full} hit={hit} dots={1} scale={s} tx={40 * p} ty={42 * p} />
      </div>
      <Stage>
        <BarDefs />
        <g opacity={barP}>
          <rect x={bx0} y={by} width={bx1 - bx0} height={bh} rx={14} fill={C.card} stroke={C.muted} strokeWidth={4} />
        </g>
        <SvgT x={bx0 - 44} y={by + 62} text="row m" color={VIO} o={barP} anchor="end" />
        <Arcs y={by} arcs={arcs} />
        {mk(bx0, a(4, 0.1))}
        {mk(bm, a(4, 0.3))}
        {mk(bx1, a(4, 0.5))}
        {/* square and strips */}
        <g opacity={sq}>
          <rect x={sx} y={sy} width={n * q} height={n * q} fill={C.violetSoft} stroke={VIO} strokeWidth={5} />
        </g>
        <rect x={sx + n * q} y={sy} width={q * rs} height={n * q} fill="rgba(60,131,246,0.20)" stroke={C.blue} strokeWidth={5} opacity={rs} />
        <rect x={sx} y={sy - q * ts} width={n * q} height={q * ts} fill="rgba(60,131,246,0.20)" stroke={C.blue} strokeWidth={5} opacity={ts} />
        <SvgT x={sx - 42} y={sy + (n * q) / 2 + 18} text="m" o={sq} color={VIO} />
        <SvgT x={sx + (n * q) / 2} y={sy - q - 14} text="m" o={ts} color={C.blue} />
        <SvgT x={sx + n * q + q + 42} y={sy + (n * q) / 2 + 18} text="m" o={rs} color={C.blue} />
        <SvgT x={sx + (n * q) / 2} y={sy + (n * q) / 2 + 20} text="m²" o={sq} color={VIO} size={60} />
        {cn > 0 && <rect x={cx - q / 2} y={cy - q / 2} width={q} height={q} rx={6} fill={AMB} opacity={cn} stroke="#fff" strokeWidth={3} />}
      </Stage>
      <T x={bx0} y={by + 105} start={a(0, 0.5)} tex="m^2" size={54} center o={1} />
      <T x={bm} y={by + 105} start={a(4, 0.35)} tex="m^2 + m" size={54} center />
      <T x={bx1} y={by + 105} start={a(2, 0.7)} tex={'m^2 + 2m'} size={54} center />
      <T x={620} y={430} start={a(1, 0.6)} tex={'(m+1)^2 = m^2 + m + m + 1'} size={54} />
      <W x={1735} y={by - 108} start={a(2, 0.2)} size={36} color={AMB} center w={260}>next row<br />starts here</W>
      <T x={620} y={520} start={a(2, 0.6)} tex={'m^2 + 2m = (m+1)^2 - 1'} size={54} />
      <T x={620} y={610} start={a(3, 0.15)} tex={'m^2 = m \\times m'} size={54} color={VIO} />
      <div style={{ position: 'absolute', left: 620, top: 710, ...fadeUp(f, a(4, 0.7)) }}>
        <Pill x={0} y={0} color={C.primary} style={{ position: 'static' }}>3 hits in every full row</Pill>
      </div>
    </>
  );
};

const SolLast: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const x0 = 260, y = 560, h = 90, cutX = 1278;
  const u = (n: number) => x0 + n * 15.9;
  const barO = ease(f, a(1, 0.4), 14);
  return (
    <>
      <T x={250} y={130} start={a(0, 0.5)} tex={'44^2 = 1936'} />
      <T x={250} y={230} start={a(1, 0.1)} tex={`45^2 = 2025 \\;${col('#ef4343', '> 2000')}`} />
      <W x={1000} y={140} start={a(2, 0.15)} size={52}>rows 1 to 43: full</W>
      <T x={1000} y={230} start={a(2, 0.55)} tex={'43 \\times 3 = 129'} />
      <T x={1000} y={320} start={a(5, 0.43)} tex={'129 + 2'} color={GREEN} size={66} />
      <T x={1285} y={320} start={a(5, 0.7)} tex={'= 131'} color={GREEN} size={66} />
      <div style={{ position: 'absolute', left: 250, top: 330, ...fadeUp(f, a(5, 0.9)) }}>
        <div style={{ background: GREEN, color: '#fff', borderRadius: 18, padding: '12px 30px', fontSize: 52, fontWeight: 900 }}>C &nbsp;131</div>
      </div>
      <Sequence from={a(5, 1)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Stage>
        <BarDefs />
        <g opacity={barO}>
          <Bar x0={x0} y={y} h={h} cutX={cutX} cut={ease(f, a(1, 0.55), 12)} hatch={ease(f, a(1, 0.7), 14)} />
          <SvgT x={x0 - 44} y={y + 58} text="row 44" color={VIO} anchor="end" size={44} />
          <rect x={1690} y={y + 5} width={130} height={80} rx={14} fill={C.card} stroke={C.muted} strokeWidth={4} />
          <SvgT x={1755} y={y + 62} text="2025" color={C.muted} size={46} />
        </g>
        <SvgT x={x0} y={y + 150} text="1936" o={ease(f, a(1, 0.5), 10)} />
        <SvgT x={cutX} y={y + 150} text="2000" color={RED} o={ease(f, a(1, 0.6), 10)} />
        <Dot x={x0} y={y + h / 2} color={GREEN} o={ease(f, a(3, 0.5), 8)} r={26} />
        <Arcs y={y} arcs={[{ a: x0, b: u(44), label: '+44', color: VIO, p: ease(f, a(3, 0.65), 22) }, { a: u(44), b: u(88), label: '+44', color: VIO, p: ease(f, a(4, 0.45), 22) }]} />
        <Dot x={u(44)} y={y + h / 2} color={GREEN} o={ease(f, a(4, 0.1), 8)} r={26} />
        <SvgT x={u(44)} y={y + 150} text="1980" o={ease(f, a(4, 0.1), 10)} />
        <Dot x={u(88)} y={y + h / 2} color={RED} o={ease(f, a(4, 0.75), 8)} r={26} />
        <SvgT x={u(88)} y={y + 150} text="2024" color={RED} o={ease(f, a(4, 0.75), 10)} />
        <SvgT x={u(88) - 40} y={y + 210} text="past the end" color={RED} o={ease(f, a(4, 0.85), 10)} size={44} />
      </Stage>
    </>
  );
};

const SolPaths: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const pc: PathCol = (m, j) => (j === 0 ? GREEN : j === m ? VIO : AMB);
  const lit = (m: number, j: number) => ease(f, a(1, 0.2) + (j === 0 ? 0 : j === m ? 14 : 28), 12);
  const ar = ease(f, a(0, 0.5), 20);
  return (
    <>
      <Pyr appear={full} hit={lit} hitColor={pc} dots={1} />
      <Stage>
        <g opacity={ar}>
          <line x1={1380} y1={150} x2={1380} y2={130 + 640 * ar} stroke={C.muted} strokeWidth={10} strokeLinecap="round" />
          <path d={`M 1345 ${100 + 640 * ar} L 1380 ${140 + 640 * ar} L 1415 ${100 + 640 * ar}`} fill="none" stroke={C.muted} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Stage>
      <T x={1450} y={190} start={a(2, 0.1)} tex={col('#21c45d', 'm \\times m')} size={56} />
      <T x={1450} y={265} start={a(2, 0.3)} tex={col('#21c45d', '1\\cdot1,\\ 2\\cdot2,\\ 3\\cdot3') } size={48} />
      <T x={1450} y={400} start={a(2, 0.65)} tex={col('#7b61ff', 'm \\times (m+1)')} size={56} />
      <T x={1450} y={475} start={a(2, 0.8)} tex={col('#7b61ff', '1\\cdot2,\\ 2\\cdot3,\\ 3\\cdot4')} size={48} />
      <T x={1450} y={610} start={a(3, 0.15)} tex={col('#f59f0a', 'm \\times (m+2)')} size={56} />
      <T x={1450} y={685} start={a(3, 0.35)} tex={col('#f59f0a', '1\\cdot3,\\ 2\\cdot4,\\ 3\\cdot5')} size={48} />
    </>
  );
};

const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const cols: { x: number; c: string; hex: string; head: string; rows: { tex: string; ok: boolean; at: number }[]; res: string; pill: string; resAt: number }[] = [
    { x: 80, c: GREEN, hex: '#21c45d', head: 'm \\times m', rows: [{ tex: '44 \\times 44 = 1936', ok: true, at: a(0, 0.3) }, { tex: '45 \\times 45 = 2025', ok: false, at: a(0, 0.55) }], res: '44', pill: 'm = 1 to 44: 44 hits', resAt: a(0, 0.85) },
    { x: 690, c: VIO, hex: '#7b61ff', head: 'm \\times (m+1)', rows: [{ tex: '44 \\times 45 = 1980', ok: true, at: a(1, 0.3) }, { tex: '45 \\times 46 = 2070', ok: false, at: a(1, 0.7) }], res: '44', pill: 'm = 1 to 44: 44 hits', resAt: a(1, 0.85) },
    { x: 1300, c: AMB, hex: '#f59f0a', head: 'm \\times (m+2)', rows: [{ tex: '44 \\times 46 = 2024', ok: false, at: a(2, 0.4) }, { tex: '43 \\times 45 = 1935', ok: true, at: a(3, 0.3) }], res: '43', pill: 'm = 1 to 43: 43 hits', resAt: a(3, 0.8) },
  ];
  return (
    <>
      {cols.map((c, i) => (
        <div key={i}>
          <Soft x={c.x - 10} y={120} w={600} h={460} start={a(0, 0.05) + i * 4} />
          <T x={c.x + 20} y={140} start={a(0, 0.1)} tex={col(c.hex, c.head)} size={56} />
          {c.rows.map((r, k) => (
            <div key={k}>
              <T x={c.x + 20} y={265 + k * 110} start={r.at} tex={r.tex} size={50} />
              <Tick x={c.x + 500} y={272 + k * 110} start={r.at + 10} ok={r.ok} />
            </div>
          ))}
          <div style={{ position: 'absolute', left: c.x + 20, top: 490, background: c.c, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 40, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, c.resAt) }}>{c.pill}</div>
        </div>
      ))}
      <T x={900} y={625} start={a(4, 0.3)} tex={'44 + 44 + 43 = 131'} size={70} color={GREEN} center />
      <Answer x={1700} y={700} value="C" start={a(4, 0.8)} chime={CHIME} />
      <Soft x={150} y={740} w={560} h={80} start={a(5, 0.1)} />
      <W x={430} y={752} start={a(5, 0.12)} size={44} center w={540} color={C.ink}>Rows: show why</W>
      <Soft x={800} y={740} w={620} h={80} start={a(5, 0.5)} />
      <W x={1110} y={752} start={a(5, 0.52)} size={44} center w={600} color={C.ink}>Edges: quick count</W>
    </>
  );
};

// ---------- traps ----------

const MiniBar: React.FC<{ x: number; y: number; marks: { u: number; color: string; kind?: 'dot' | 'ring' | 'x'; o: number }[]; cut?: number }> = ({ x, y, marks, cut = 1 }) => {
  const w = 760, k = w / 89;
  const cutX = x + 64 * k;
  return (
    <>
      <rect x={x} y={y} width={89 * k} height={44} rx={10} fill={C.card} stroke={C.muted} strokeWidth={4} />
      <rect x={cutX} y={y} width={x + 88 * k - cutX} height={44} fill={`url(#${HATCH})`} />
      <line x1={cutX} x2={cutX} y1={y - 14} y2={y + 58} stroke={RED} strokeWidth={6} strokeDasharray="10 7" opacity={cut} />
      {marks.map((m, i) =>
        m.kind === 'x' ? (
          <Cross key={i} x={x + m.u * k} y={y + 22} o={m.o} s={18} />
        ) : m.kind === 'ring' ? (
          m.o > 0 && <circle key={i} cx={x + m.u * k} cy={y + 22} r={26} fill="none" stroke={m.color} strokeWidth={7} opacity={m.o} />
        ) : (
          <Dot key={i} x={x + m.u * k} y={y + 22} color={m.color} o={m.o} r={16} />
        ),
      )}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const cw = 860, ch = 345;
  const cards = [
    { x: 60, y: 120, hd: 'D · 132', tex: '44 \\times 3 = 132', note: '2024 > 2000', i: 0, marks: (o: number) => [{ u: 0, color: GREEN, o: 1 }, { u: 44, color: GREEN, o: 1 }, { u: 88, color: RED, kind: 'dot' as const, o: 1 }, { u: 88, color: RED, kind: 'x' as const, o }] },
    { x: 990, y: 120, hd: 'A · 129', tex: '43 \\times 3 = 129', note: 'row 44 forgotten', i: 1, marks: (o: number) => [{ u: 0, color: C.muted, kind: 'ring' as const, o }, { u: 44, color: C.muted, kind: 'ring' as const, o }] },
    { x: 60, y: 490, hd: 'B · 130', tex: '129 + 1 = 130', note: '1980: missed', i: 2, marks: (o: number) => [{ u: 0, color: GREEN, o: 1 }, { u: 44, color: RED, kind: 'ring' as const, o }] },
    { x: 990, y: 490, hd: 'E · 133', tex: '131 + 2 = 133', note: '2024, 2025 > 2000', i: 3, marks: (o: number) => [{ u: 0, color: GREEN, o: 1 }, { u: 44, color: GREEN, o: 1 }, { u: 87, kind: 'x' as const, color: RED, o }, { u: 92, kind: 'x' as const, color: RED, o: ease(f, a(3, 0.8), 8) }] },
  ];
  return (
    <>
      {cards.map((c) => {
        const s = a(c.i, 0);
        const o2 = ease(f, a(c.i, 0.6), 8);
        return (
          <div key={c.i}>
            <Soft x={c.x} y={c.y} w={cw} h={ch} start={s} />
            <div style={{ position: 'absolute', left: c.x + 24, top: c.y + 20, background: RED, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 42, fontWeight: 900, ...fadeUp(f, s + 4) }}>{c.hd}</div>
            <T x={c.x + 290} y={c.y + 12} start={s + 12} tex={c.tex} size={56} />
            <Stage>
              <g opacity={ease(f, s + 20, 10)}>
                <MiniBar x={c.x + 50} y={c.y + 255} marks={c.marks(c.i === 3 ? ease(f, a(3, 0.55), 8) : o2)} />
              </g>
            </Stage>
            <W x={c.x + 36} y={c.y + 160} start={a(c.i, 0.7)} size={42} color={RED}>{c.note}</W>
          </div>
        );
      })}
      <Stage>
        <BarDefs />
      </Stage>
    </>
  );
};

// ---------- variant ----------

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 200, width: 1600, background: C.card, borderRadius: 32, padding: '44px 56px', fontSize: 58, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        For how many integers <Tex tex="k" size={58} /> with <Tex tex="1 \le k \le " size={58} />
        <span style={{ marginLeft: 10 }}><Mark on={at(scene, 0, 0.7)}><Tex tex="500" size={58} /></Mark></span> is <Tex tex="k" size={58} /> <Mark on={at(scene, 1, 0.3)}>divisible by <Tex tex={FLOOR} size={58} /></Mark>?
      </div>
      <div style={{ position: 'absolute', left: 160, top: 540, ...fadeUp(f, at(scene, 1, 0.6)) }}>
        <Pill x={0} y={0} color={VIO} style={{ position: 'static' }}>Watch the last row!</Pill>
      </div>
    </>
  );
};

const Try2 = Pause(
  <>
    For how many <Tex tex="k" size={54} /> from <Tex tex="1" size={54} /> to <Tex tex="500" size={54} /> is <Tex tex="k" size={54} /> divisible by <Tex tex={FLOOR} size={54} />?
  </>,
  [],
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const x0 = 260, y = 520, h = 90, cutX = 769;
  const u = (n: number) => x0 + n * (1400 / 44);
  return (
    <>
      <T x={250} y={130} start={a(0, 0.4)} tex={'22^2 = 484'} />
      <T x={250} y={230} start={a(0, 0.7)} tex={`23^2 = 529 \\;${col('#ef4343', '> 500')}`} />
      <W x={1000} y={140} start={a(1, 0.2)} size={52}>rows 1 to 21: full</W>
      <T x={1000} y={230} start={a(1, 0.6)} tex={'21 \\times 3 = 63'} />
      <T x={1000} y={320} start={a(3, 0.45)} tex={'63 + 1'} color={GREEN} size={70} />
      <T x={1235} y={320} start={a(3, 0.68)} tex={'= 64'} color={GREEN} size={70} />
      <Check x={1150} y={740} start={a(3, 0.8)}>
        <Tex tex={'\\text{edges: } 22 + 21 + 21 = 64'} size={50} />
      </Check>
      <Sequence from={a(3, 1)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Stage>
        <BarDefs />
        <g opacity={ease(f, a(2, 0.05), 14)}>
          <Bar x0={x0} y={y} h={h} cutX={cutX} cut={ease(f, a(2, 0.1), 12)} hatch={1} />
          <SvgT x={x0 - 44} y={y + 58} text="row 22" color={VIO} anchor="end" size={44} />
          <rect x={1690} y={y + 5} width={130} height={80} rx={14} fill={C.card} stroke={C.muted} strokeWidth={4} />
          <SvgT x={1755} y={y + 62} text="529" color={C.muted} size={46} />
        </g>
        <SvgT x={x0} y={y + 150} text="484" o={ease(f, a(2, 0.1), 10)} />
        <SvgT x={cutX} y={y + 150} text="500" color={RED} o={ease(f, a(2, 0.15), 10)} />
        <Dot x={x0} y={y + h / 2} color={GREEN} o={ease(f, a(2, 0.2), 8)} r={26} />
        <Arcs y={y} arcs={[{ a: x0, b: u(22), label: '+22', color: VIO, p: ease(f, a(2, 0.45), 22) }]} />
        <Dot x={u(22)} y={y + h / 2} color={RED} o={ease(f, a(2, 0.8), 8)} r={26} />
        <SvgT x={u(22)} y={y + 150} text="506" color={RED} o={ease(f, a(2, 0.8), 10)} />
        <SvgT x={u(22) + 20} y={y + 210} text="past the end" color={RED} o={ease(f, a(2, 0.9), 10)} size={44} />
      </Stage>
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const pyr = fadeTo(f, a(1, 0.0), 0, 14);
  const x0 = 260, y = 480, h = 90, cutX = 1278;
  const o2 = ease(f, a(1, 0.1), 14);
  return (
    <>
      <div style={{ opacity: pyr }}>
        <Pyr appear={full} hit={(m, j) => ease(f, 6 + (j === 0 ? 0 : j === m ? 8 : 16) + m * 3, 10)} dots={1} />
        <W x={1585} y={380} start={a(0, 0.5)} size={52} center w={560} color={GREEN}>3 per full row</W>
      </div>
      <Stage>
        <BarDefs />
        <g opacity={o2}>
          <Bar x0={x0} y={y} h={h} cutX={cutX} cut={ease(f, a(1, 0.3), 12)} hatch={1} />
          <SvgT x={x0 - 44} y={y + 58} text="last row" color={VIO} anchor="end" size={44} />
          <Dot x={x0} y={y + h / 2} color={GREEN} o={1} r={26} />
          <Dot x={(x0 + 1660) / 2} y={y + h / 2} color={GREEN} o={1} r={26} />
          <Dot x={1660} y={y + h / 2} color={RED} o={1} r={26} />
        </g>
      </Stage>
      <W x={960} y={680} start={a(1, 0.5)} size={52} center w={1400} color={RED}>cut off? count it by itself</W>
      <SignOff start={a(2, 0.1)} text="Keep exploring!" />
      <Confetti x={960} y={380} start={a(2, 0.3)} seed={7} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rows': SolRows,
  'sol1-hits': SolHits,
  'sol1-why': SolWhy,
  'sol1-last': SolLast,
  'sol2-paths': SolPaths,
  'sol2-count': SolCount,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the puzzle's object + the 10-fails / 12-passes pair, no answer, no trap named.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Count', 'the', <span style={{ color: C.red }}>hits?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      <Tex tex={`k \\div ${FLOOR}`} size={92} />
      <div style={{ display: 'flex', gap: 36 }}>
        {[{ n: 10, c: RED }, { n: 12, c: GREEN }].map(({ n, c }) => (
          <div key={n} style={{ position: 'relative', width: 230, height: 170, borderRadius: 26, background: C.card, border: `8px solid ${c}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }}>
            {n}
            <svg width={80} height={80} viewBox="0 0 54 54" style={{ position: 'absolute', right: -22, bottom: -26 }}>
              <circle cx={27} cy={27} r={27} fill={c} />
              {c === GREEN ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
            </svg>
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
