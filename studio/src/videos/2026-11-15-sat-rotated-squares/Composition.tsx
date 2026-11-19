import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Confetti, Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-15-sat-rotated-squares';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- the maths (same numbers as verify.py), feet, center at the origin, y up ----------
export const R2 = Math.SQRT2;
export const A5 = 5 * R2; // 7.0711: center to a tip of the turned stone
export const D = 5 * R2 - 5; // 2.0711: how far a tip pokes out
export const VIO = C.violet;
export const GREEN = C.primary;
export const GOLD = C.amber;
export const BLUE = C.blue;
export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

type View = { k: number; cx: number; cy: number };
const MAIN: View = { k: 44, cx: 520, cy: 500 }; // equal px/ft on x and y, so the octagon looks regular
export const mk = (v: View) => (x: number, y: number): Pt => [v.cx + x * v.k, v.cy - y * v.k];
type Mapper = ReturnType<typeof mk>;
export const OCT: Pt[] = [[5, -D], [5, D], [D, 5], [-D, 5], [-5, D], [-5, -D], [-D, -5], [D, -5]];
export const VOCT: Pt[] = [[5, -1], [5, 1], [1, 5], [-1, 5], [-5, 1], [-5, -1], [-1, -5], [1, -5]];
export const FSQ: Pt[] = [[5, 5], [-5, 5], [-5, -5], [5, -5]];
export const rot = (p: Pt, a: number): Pt => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
/** Turned stone with center-to-tip `h`, rotated `deg` away from the flat stone (45 = the diamond). */
export const turned = (h: number, deg: number): Pt[] => FSQ.map((p) => rot([(p[0] / 5) * (h / R2), (p[1] / 5) * (h / R2)], (deg * Math.PI) / 180));
export const pts = (m: Mapper, ps: Pt[]) => ps.map(([x, y]) => m(x, y).join(',')).join(' ');
const TIP: Pt[] = [[A5, 0], [5, D], [5, -D]];
export const tipPoly = (i: number): Pt[] => TIP.map((p) => rot(p, (i * Math.PI) / 2));

export const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; rotate?: number }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle', rotate = 0 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round" transform={rotate ? `rotate(${rotate} ${p[0]} ${p[1]})` : undefined}>
      {text}
    </text>
  );

export const Seg: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color = C.ink, w = 6, o = 1, dash, p = 1 }) =>
  o <= 0 || p <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} opacity={o} strokeDasharray={dash} strokeLinecap="round" />
  );

/** Bracket from a to b with perpendicular end ticks. */
export const Brk: React.FC<{ a: Pt; b: Pt; color?: string; o?: number; w?: number }> = ({ a, b, color = C.ink, o = 1, w = 6 }) => {
  if (o <= 0) return null;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const nx = (-dy / L) * 13, ny = (dx / L) * 13;
  return (
    <g stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <line x1={a[0] - nx} y1={a[1] - ny} x2={a[0] + nx} y2={a[1] + ny} />
      <line x1={b[0] - nx} y1={b[1] - ny} x2={b[0] + nx} y2={b[1] + ny} />
    </g>
  );
};

type FigProps = {
  v?: View; deg?: number; half?: number; oct?: Pt[]; fp?: number; tp?: number; fFill?: number; tFill?: number; fLine?: number; tLine?: number;
  octFill?: number; octLine?: number; children?: (m: Mapper) => React.ReactNode; under?: (m: Mapper) => React.ReactNode;
};
/** The two stones and their overlap. Same px per foot on both axes. */
export const Fig: React.FC<FigProps> = ({ v = MAIN, deg = 45, half = A5, oct = OCT, fp = 1, tp = 1, fFill = 0.14, tFill = 0.14, fLine = 1, tLine = 1, octFill = 0, octLine = 1, children, under }) => {
  const m = mk(v);
  const draw = (p: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p });
  return (
    <>
      {under?.(m)}
      <polygon points={pts(m, FSQ)} fill={VIO} fillOpacity={fFill * fp} />
      <polygon points={pts(m, turned(half, deg))} fill={GREEN} fillOpacity={tFill * tp} />
      <polygon points={pts(m, oct)} fill={GOLD} fillOpacity={octFill} />
      {fp > 0 && <polygon points={pts(m, FSQ)} fill="none" stroke={VIO} strokeWidth={7} strokeLinejoin="round" opacity={fLine} {...draw(fp)} />}
      {tp > 0 && <polygon points={pts(m, turned(half, deg))} fill="none" stroke={GREEN} strokeWidth={7} strokeLinejoin="round" opacity={tLine} {...draw(tp)} />}
      {octLine > 0 && octFill > 0 && <polygon points={pts(m, oct)} fill="none" stroke={GOLD} strokeWidth={7} strokeLinejoin="round" opacity={octLine} />}
      {children?.(m)}
    </>
  );
};

/** A tex row on the right panel. */
const TexRow: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string }> = ({ x = 1000, y, tex, start, size = 54, color }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const TextRow: React.FC<{ x?: number; y: number; start: number; size?: number; color?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ x = 1000, y, start, size = 46, color = C.ink, children, style }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color, ...fadeUp(f, start), ...style }}>{children}</div>;
};

const Tag: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; size?: number }> = ({ x, y, start, color, children, size = 44 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

// 45 degree mark where the turned stone's edge leaves the flat stone's edge
const Deg45: React.FC<{ m: Mapper; o: number }> = ({ m, o }) => {
  const [vx, vy] = m(5, D);
  const r = 46;
  const q = r / R2;
  return (
    <g opacity={o}>
      <path d={`M ${vx} ${vy - r} A ${r} ${r} 0 0 0 ${vx - q} ${vy - q}`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
      <Lbl p={m(3.85, 4.0)} text="45°" size={48} o={o} />
    </g>
  );
};

// ---------- the right tip triangle, zoomed ----------
type TipProps = {
  cx: number; cy: number; k: number; o?: number; fill?: string; line?: string; ra?: number; ticks?: number; ht?: number; labs?: number; arcs?: number;
  legTop?: string; legBot?: string; legColor?: string; legO?: number; htTxt?: string; htColor?: string; htO?: number; cutO?: number;
};
export const TipTri: React.FC<TipProps> = ({ cx, cy, k, o = 1, fill = C.red, line = C.red, ra = 0, ticks = 0, ht = 0, labs = 0, arcs = 0, legTop, legBot, legColor = C.red, legO = 0, htTxt, htColor = BLUE, htO = 0, cutO = 1 }) => {
  if (o <= 0) return null;
  const s = D * k;
  const a: Pt = [cx, cy - s], b: Pt = [cx, cy + s], t: Pt = [cx + s, cy];
  const u1: Pt = [-1 / R2, -1 / R2], u2: Pt = [-1 / R2, 1 / R2];
  const q = 38;
  const mid1: Pt = [(a[0] + t[0]) / 2, (a[1] + t[1]) / 2];
  const mid2: Pt = [(b[0] + t[0]) / 2, (b[1] + t[1]) / 2];
  const tk = 15;
  const ar = 100;
  return (
    <g opacity={o}>
      <polygon points={`${a} ${b} ${t}`} fill={fill} fillOpacity={0.16} stroke={line} strokeWidth={7} strokeLinejoin="round" />
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={GOLD} strokeWidth={11} strokeLinecap="round" opacity={cutO} />
      {ra > 0 && <path d={`M ${t[0] + u1[0] * q} ${t[1] + u1[1] * q} L ${t[0] + (u1[0] + u2[0]) * q} ${t[1] + (u1[1] + u2[1]) * q} L ${t[0] + u2[0] * q} ${t[1] + u2[1] * q}`} fill="none" stroke={C.ink} strokeWidth={6} opacity={ra} />}
      {ticks > 0 && (
        <g stroke={C.ink} strokeWidth={7} strokeLinecap="round" opacity={ticks}>
          <line x1={mid1[0] - tk / R2} y1={mid1[1] + tk / R2} x2={mid1[0] + tk / R2} y2={mid1[1] - tk / R2} />
          <line x1={mid2[0] - tk / R2} y1={mid2[1] - tk / R2} x2={mid2[0] + tk / R2} y2={mid2[1] + tk / R2} />
        </g>
      )}
      {ht > 0 && <Seg a={t} b={[cx, cy]} color={BLUE} w={6} dash="12 9" p={ht} />}
      {labs > 0 && (
        <g opacity={labs}>
          <Lbl p={[cx - 30, cy - s / 2]} text="d" color={BLUE} anchor="end" />
          <Lbl p={[cx - 30, cy + s / 2]} text="d" color={BLUE} anchor="end" />
          <Brk a={[cx - 86, cy - s]} b={[cx - 86, cy + s]} color={C.ink} />
          <Lbl p={[cx - 108, cy]} text="2d" anchor="end" />
        </g>
      )}
      {ht > 0.9 && htTxt === undefined && labs > 0 && <Lbl p={[cx + s / 2, cy]} text="d" color={BLUE} o={labs} />}
      {arcs > 0 && (
        <g opacity={arcs}>
          <path d={`M ${t[0] - ar} ${t[1]} A ${ar} ${ar} 0 0 1 ${t[0] - ar / R2} ${t[1] - ar / R2}`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <path d={`M ${t[0] - ar} ${t[1]} A ${ar} ${ar} 0 0 0 ${t[0] - ar / R2} ${t[1] + ar / R2}`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <Lbl p={[t[0] - 168, t[1] - 66]} text="45°" size={48} />
          <Lbl p={[t[0] - 168, t[1] + 66]} text="45°" size={48} />
        </g>
      )}
      {legTop && <Lbl p={[mid1[0] + 62, mid1[1] - 50]} text={legTop} color={legColor} o={legO} anchor="start" />}
      {legBot && <Lbl p={[mid2[0] + 62, mid2[1] + 50]} text={legBot} color={legColor} o={legO} anchor="start" />}
      {htTxt && <Lbl p={[cx + s / 2, cy - 30]} text={htTxt} color={htColor} o={htO} />}
    </g>
  );
};

// ---------- prompt card pieces ----------
export const CHOICES = ['300 - 200\\sqrt{2}', '800\\sqrt{2} - 1100', '200\\sqrt{2} - 200', '100\\sqrt{2} - 50'];
const ChoiceGrid: React.FC<{ x: number; y: number; start: (i: number) => number; hot?: number[]; hotColor?: string; w?: number; cols?: number; gap?: number; size?: number }> = ({ x, y, start, hot = [], hotColor = VIO, w = 460, cols = 2, gap = 18, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: cols * w + (cols - 1) * gap, display: 'flex', flexWrap: 'wrap', gap }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), width: w, boxSizing: 'border-box', background: C.card, borderRadius: 18, padding: '10px 24px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${hot.includes(i) ? hotColor : 'transparent'}`, whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: 36, marginRight: 14 }}>{'ABCD'[i]}</span>
          <Tex tex={c} size={size} />
        </div>
      ))}
    </div>
  );
};

const PROMPT = "A monument's floor has two square stones, each 10 feet on a side, with the same center. One stone is turned 45 degrees about that center.";

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const deg = 45 * ease(f, at(scene, 0, 0.35), 50);
  const done = f >= at(scene, 0, 0.35) + 50;
  const octO = ease(f, at(scene, 1, 0.0), 14);
  const pulse = done ? 0.7 + 0.15 * Math.sin((f - at(scene, 1, 0.0)) * 0.25) : 0.7;
  return (
    <>
      <Stage>
        <Fig deg={deg} fp={ease(f, 2, 24)} tp={ease(f, 12, 24)} octFill={octO * pulse} octLine={octO} />
      </Stage>
      <div style={{ position: 'absolute', left: 1000, top: 300, width: 800, fontSize: 70, fontWeight: 900, lineHeight: 1.25, ...fadeUp(f, at(scene, 1, 0.1)) }}>
        How much floor do <span style={{ color: GOLD }}>both</span> stones cover?
      </div>
    </>
  );
};

const DimLabels: React.FC<{ m: Mapper; o10: number; o45: number; variant?: boolean }> = ({ m, o10, o45, variant }) => (
  <>
    <Lbl p={m(-3.4, 5.95)} text="10 ft" color={VIO} o={o10} />
    {!variant && <Lbl p={m(4.0, -4.0)} text="10 ft" color={GREEN} o={o10} rotate={45} />}
    {!variant && <Deg45 m={m} o={o45} />}
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o10 = ease(f, at(scene, 1, 0.5), 12);
  const o45 = ease(f, at(scene, 2, 0.4), 12);
  const hot = f >= at(scene, 6, 0) ? [2, 3] : f >= at(scene, 4, 0) ? [0, 1] : [];
  return (
    <>
      <Pill x={940} y={118} color={VIO} style={fadeUp(f, 0)}>SAT-style · Level 5</Pill>
      <div style={{ position: 'absolute', left: 940, top: 190, width: 940, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 42px', fontSize: 40, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
        <span>{PROMPT}</span>
        <div style={{ marginTop: 6, fontWeight: 700 }}>What is the area, in square feet, of the region <Mark on={at(scene, 3, 0.5)}>covered by both stones</Mark>?</div>
      </div>
      <ChoiceGrid x={940} y={585} start={(i) => at(scene, 3, 0.6) + i * 3} hot={hot} />
      <Stage>
        <Fig>{(m) => <DimLabels m={m} o10={o10} o45={o45} />}</Fig>
      </Stage>
      <div style={{ position: 'absolute', left: 940, top: 765, ...fadeUp(f, at(scene, 7, 0.05)) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 80, color: VIO }}>Vantee</span>
        <span style={{ fontSize: 38, fontWeight: 700, color: C.muted, marginLeft: 20 }}>your math tutor</span>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const leg = (i: number, col: string, txt: string, t: number) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 54, fontWeight: 900, ...fadeUp(f, at(scene, 0, t)) }}>
      <div style={{ width: 34, height: 34, borderRadius: 8, background: col, opacity: 0.85 }} />
      <span style={{ color: col === GOLD ? '#c47f00' : col }}>{txt}</span>
    </div>
  );
  return (
    <>
      <Stage>
        <Fig octFill={0.7}>
          {(m) => <DimLabels m={m} o10={1} o45={0} />}
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: 1000, top: 190, display: 'flex', flexDirection: 'column', gap: 28 }}>
        {leg(0, VIO, 'flat stone', 0.1)}
        {leg(1, GREEN, 'turned stone', 0.35)}
        {leg(2, GOLD, 'overlap: the octagon', 0.7)}
      </div>
      <div style={{ position: 'absolute', left: 1000, top: 480, width: 860, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 38px', fontSize: 46, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 1, 0.1)) }}>
        Area of the region <Mark on={at(scene, 1, 0.5)}>covered by both stones</Mark> = ?
      </div>
    </>
  );
};

const makePause: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig octFill={0.7}>{(m) => <DimLabels m={m} o10={1} o45={0} />}</Fig>
      </Stage>
      <div style={{ position: 'absolute', left: 940, top: 150, width: 940, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 38px', fontSize: 44, fontWeight: 800, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        What is the area of the region covered by both stones?
      </div>
      <ChoiceGrid x={940} y={320} start={() => 10} cols={1} w={450} gap={14} />
      <Countdown scene={scene} seconds={5} x={1640} y={600} tick={TICK} />
    </>
  );
};

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hl = ease(f, at(scene, 0, 0.3), 14);
  const tipO = ease(f, at(scene, 1, 0.1), 12) * (0.55 + 0.2 * Math.sin(f * 0.3));
  return (
    <>
      <Stage>
        <Fig tFill={0.14 + 0.24 * hl} fFill={0.14 - 0.08 * hl} fLine={1 - 0.5 * hl} octFill={0.0}>
          {(m) => (
            <>
              <polygon points={pts(m, turned(A5, 45))} fill="none" stroke={GREEN} strokeWidth={7 + 3 * hl} />
              {[0, 1, 2, 3].map((i) => <polygon key={i} points={pts(m, tipPoly(i))} fill={C.red} fillOpacity={tipO} stroke={C.red} strokeWidth={5} strokeOpacity={tipO > 0 ? 1 : 0} />)}
            </>
          )}
        </Fig>
      </Stage>
      <TexRow y={190} start={at(scene, 0, 0.5)} tex={'\\text{turned stone} = 10 \\times 10 = 100'} />
      <TexRow y={330} start={at(scene, 1, 0.5)} tex={`\\text{overlap} = 100 - 4 ${cl(C.red, '\\text{ corners}')}`} />
    </>
  );
};

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(MAIN);
  const e0 = ease(f, at(scene, 0, 0.5), 14);
  const e1 = ease(f, at(scene, 1, 0.3), 16);
  const e2 = ease(f, at(scene, 1, 0.75), 12);
  const e3 = ease(f, at(scene, 2, 0.45), 14);
  return (
    <>
      <Stage>
        <Fig>
          {(mm) => (
            <>
              <Seg a={mm(5, -5)} b={mm(5, 5)} color={VIO} w={11} o={e0} />
              <Seg a={mm(0, 0)} b={mm(5, 0)} color={C.ink} w={6} dash="12 9" p={e0} />
              <Lbl p={mm(2.5, -0.75)} text="5" o={e0} />
              <Seg a={mm(-A5, 0)} b={mm(A5, 0)} color={GREEN} w={6} dash="12 9" p={e1} o={e1 > 0 ? 1 : 0} />
              <Lbl p={mm(3.4, 0.75)} text="5√2" color={GREEN} o={e2} />
              <Brk a={mm(5, -0.55)} b={mm(A5, -0.55)} color={BLUE} o={e3} />
              <Lbl p={mm(6.05, -1.45)} text="d" color={BLUE} o={e3} />
            </>
          )}
        </Fig>
      </Stage>
      <TexRow y={170} start={at(scene, 0, 0.5)} tex={'\\text{center to flat side} = 5'} />
      <TexRow y={290} start={at(scene, 1, 0.25)} tex={'\\text{diagonal} = \\sqrt{10^2 + 10^2} = 10\\sqrt{2}'} />
      <TexRow y={400} start={at(scene, 1, 0.75)} tex={'\\text{center to tip} = 5\\sqrt{2}'} />
      <TexRow y={540} start={at(scene, 2, 0.45)} tex={`${cl(BLUE, 'd')} = 5\\sqrt{2} - 5`} size={64} />
      <TextRow y={650} start={at(scene, 2, 0.7)} color={C.muted}>how far the corner pokes out</TextRow>
      {void m}
    </>
  );
};

const Sol1c: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = { cx: 430, cy: 470, k: 130 };
  const grey = ease(f, at(scene, 4, 0.1), 12);
  return (
    <>
      <Stage>
        <TipTri {...z} o={ease(f, 2, 12)} ra={ease(f, at(scene, 0, 0.35), 10)} ticks={ease(f, at(scene, 0, 0.7), 10)}
          ht={ease(f, at(scene, 1, 0.1), 18)} labs={ease(f, at(scene, 1, 0.55), 12)} arcs={ease(f, at(scene, 1, 0.3), 12)} />
      </Stage>
      <TexRow y={140} start={at(scene, 2, 0.45)} tex={`\\text{area} = \\tfrac{1}{2} \\cdot 2${cl(BLUE, 'd')} \\cdot ${cl(BLUE, 'd')} = ${cl(BLUE, 'd')}^2`} />
      <TexRow y={235} start={at(scene, 3, 0.05)} tex={`${cl(BLUE, 'd')}^2 = (5\\sqrt{2} - 5)^2`} />
      <TexRow y={320} start={at(scene, 3, 0.35)} tex={'= 50 - 50\\sqrt{2} + 25'} />
      <TexRow y={405} start={at(scene, 3, 0.65)} tex={'= 75 - 50\\sqrt{2}'} />
      <TexRow y={500} start={at(scene, 4, 0.1)} tex={'\\text{4 corners} = 300 - 200\\sqrt{2}'} color={grey > 0.5 ? C.muted : undefined} />
      <Tag x={1000} y={585} start={at(scene, 4, 0.55)} color={C.muted}>don't stop!</Tag>
      <TexRow y={665} start={at(scene, 5, 0.1)} tex={'100 - (300 - 200\\sqrt{2})'} size={52} />
      <TexRow y={745} start={at(scene, 5, 0.5)} tex={`= ${cl(C.green, '200\\sqrt{2} - 200')}`} size={58} />
      <Answer x={1730} y={700} value="C" start={at(scene, 5, 0.88)} chime={CHIME} />
      <Confetti x={1730} y={700} start={at(scene, 5, 0.88)} seed={21} />
    </>
  );
};

const OctO = 0.62;
const GOLD2 = '#fbd27a';
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v: View = { k: 56, cx: 520, cy: 500 };
  const m = mk(v);
  const mids: Pt[] = OCT.map((p, i) => { const q = OCT[(i + 1) % 8]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; });
  const apO = ease(f, at(scene, 1, 0.2), 14) * fadeTo(f, at(scene, 4, 0.0), 0, 12);
  const tickO = ease(f, at(scene, 2, 0.2), 12);
  const spokeO = ease(f, at(scene, 4, 0.1), 14);
  const top = ease(f, at(scene, 5, 0.1), 12);
  const topPx = (i: number) => (i === 2 ? 1 : 1 - 0.65 * top);
  return (
    <>
      <Stage>
        <polygon points={pts(m, OCT)} fill={GOLD} fillOpacity={OctO * (1 - spokeO)} />
        {OCT.map((p, i) => (
          <polygon key={i} points={`${m(0, 0)} ${m(p[0], p[1])} ${m(...OCT[(i + 1) % 8])}`} fill={i % 2 ? GOLD2 : GOLD} fillOpacity={spokeO * 0.9 * topPx(i)} stroke="#fff" strokeWidth={5 * spokeO} strokeLinejoin="round" />
        ))}
        <polygon points={pts(m, OCT)} fill="none" stroke={GOLD} strokeWidth={8} strokeLinejoin="round" />
        {mids.map((p, i) => {
          const a = Math.atan2(p[1], p[0]);
          const lp = m(Math.cos(a) * 2.7, Math.sin(a) * 2.7);
          const off: Pt = [-Math.sin(a) * -28, Math.cos(a) * -28];
          return (
            <g key={i}>
              <Seg a={m(0, 0)} b={m(p[0], p[1])} color={C.ink} w={5} dash="10 8" o={apO} />
              <Lbl p={[lp[0] + off[0], lp[1] + off[1]]} text="5" o={apO} size={44} />
              <Seg a={[m(p[0], p[1])[0] - Math.sin(a) * 15, m(p[0], p[1])[1] - Math.cos(a) * 15]} b={[m(p[0], p[1])[0] + Math.sin(a) * 15, m(p[0], p[1])[1] + Math.cos(a) * 15]} color={C.red} w={8} o={tickO * fadeTo(f, at(scene, 4, 0.0), 0, 10)} />
            </g>
          );
        })}
        {/* the one slice we work on */}
        <Seg a={m(0, 0)} b={m(0, 5)} color={C.ink} w={6} dash="10 8" o={top} />
        <Lbl p={m(0.55, 2.4)} text="5" o={top} />
        <Brk a={m(-D, 5.35)} b={m(D, 5.35)} color={C.red} o={top} />
        <Lbl p={m(0, 5.95)} text="10√2 − 10" color={C.red} o={top} />
        <Lbl p={m(0, 5.95)} text="2d = 10√2 − 10" color={C.red} o={ease(f, at(scene, 3, 0.3), 12) * (1 - top)} />
      </Stage>
      <div style={{ opacity: fadeTo(f, at(scene, 1, 0.2), 0, 8) }}><Tag x={1000} y={150} start={4} color={C.primary}>no squaring needed</Tag></div>
      <TexRow y={150} start={at(scene, 1, 0.5)} tex={'\\text{every side is 5 from the center}'} size={50} />
      <div style={{ opacity: fadeTo(f, at(scene, 3, 0.2), 0, 8) }}><TextRow y={250} start={at(scene, 2, 0.45)} size={44} color={GOLD}>45° turn swaps the two stones</TextRow></div>
      <TexRow y={245} start={at(scene, 3, 0.5)} tex={'\\text{side} = 2d = 10\\sqrt{2} - 10'} size={52} />
      <TextRow y={345} start={at(scene, 4, 0.4)} color={GOLD}>8 slices, all the same</TextRow>
      <TexRow y={440} start={at(scene, 5, 0.5)} tex={'\\tfrac{1}{2} \\cdot 5 \\cdot (10\\sqrt{2} - 10)'} />
      <TexRow y={535} start={at(scene, 6, 0.1)} tex={'= 25\\sqrt{2} - 25'} />
      <TexRow y={630} start={at(scene, 6, 0.6)} tex={`\\times\\, 8 = ${cl(C.green, '200\\sqrt{2} - 200')}`} />
      <div style={{ opacity: fadeTo(f, at(scene, 7, 0.05), 0, 8) }}><Check x={1000} y={730} start={at(scene, 6, 0.85)}>matches Solution 1</Check></div>
      <div style={{ position: 'absolute', left: 1000, top: 730, ...fadeUp(f, at(scene, 7, 0.1)), opacity: ease(f, at(scene, 7, 0.1), 12) }} />
      <div style={{ position: 'absolute', left: 1000, top: 730, width: 860, background: C.card, border: `5px solid ${C.primary}`, borderRadius: 24, padding: '10px 28px', fontSize: 44, fontWeight: 900, boxShadow: '0 6px 20px rgba(12,194,129,0.18)', ...fadeUp(f, at(scene, 7, 0.1)), opacity: ease(f, at(scene, 7, 0.1), 12) }}>
        same distance to every side → <span style={{ color: C.primary }}>slice it</span>
      </div>
    </>
  );
};

const Sol3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v: View = { k: 40, cx: 1240, cy: 480 };
  const m = mk(v);
  const sh = ease(f, at(scene, 1, 0.3), 16);
  const cornerO = ease(f, at(scene, 2, 0.1), 14);
  const rowsO = ease(f, at(scene, 3, 0.2), 10);
  const choiceO = ease(f, at(scene, 4, 0.1), 12);
  const L = (top: number, o: number, dot: string | null, tex: string, extra?: React.ReactNode) => (
    <div style={{ position: 'absolute', left: 120, top, width: 600, display: 'flex', alignItems: 'center', gap: 20, opacity: o, whiteSpace: 'nowrap' }}>
      {dot && <div style={{ width: 22, height: 22, borderRadius: 11, background: dot, flexShrink: 0 }} />}
      <Tex tex={tex} size={48} />
      {extra}
    </div>
  );
  const choiceTex = ['300 - 200\\sqrt{2} \\approx 17', '800\\sqrt{2} - 1100 \\approx 31', '200\\sqrt{2} - 200 \\approx 83', '100\\sqrt{2} - 50 \\approx 91'];
  const grid: React.ReactNode[] = [];
  for (let i = -10; i <= 10; i++) {
    grid.push(<line key={`v${i}`} x1={m(i, 0)[0]} y1={170} x2={m(i, 0)[0]} y2={790} stroke={C.line} strokeWidth={i === 0 ? 5 : 2} />);
  }
  for (let j = -7; j <= 7; j++) {
    grid.push(<line key={`h${j}`} x1={740} y1={m(0, j)[1]} x2={1740} y2={m(0, j)[1]} stroke={C.line} strokeWidth={j === 0 ? 5 : 2} />);
  }
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 150, width: 1640, height: 660, background: C.card, borderRadius: 26, border: `4px solid ${C.line}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 0, 0.2)) }}>
        <div style={{ height: 66, borderBottom: `4px solid ${C.line}`, padding: '10px 28px', fontSize: 36, fontWeight: 800, color: C.muted }}>graphing calculator</div>
      </div>
      {L(240, ease(f, at(scene, 1, 0.1), 10), VIO, '\\max(|x|,\\,|y|) \\le 5')}
      {L(335, ease(f, at(scene, 1, 0.3), 10), GREEN, '|x| + |y| \\le 5\\sqrt{2}')}
      {L(405, ease(f, at(scene, 2, 0.5), 10) * (1 - choiceO), null, '\\text{leg} \\approx 2.93 \\;(\\text{almost } 3)')}
      {L(480, ease(f, at(scene, 3, 0.05), 10) * (1 - choiceO), null, '\\tfrac{1}{2} \\cdot 2.93^2 \\approx 4.3')}
      {L(555, ease(f, at(scene, 3, 0.25), 10) * (1 - choiceO), null, '\\text{each corner} \\approx 4')}
      {L(630, ease(f, at(scene, 3, 0.45), 10) * (1 - choiceO), null, '\\text{4 corners} \\approx 17')}
      {L(705, ease(f, at(scene, 3, 0.75), 10) * (1 - choiceO), GOLD, '\\underset{\\text{flat stone}}{100} - 17 \\approx 83')}
      {CHOICES.map((_, i) => (
        <div key={i} style={{ position: 'absolute', left: 105, top: 420 + i * 92, width: 625, height: 76, boxSizing: 'border-box', opacity: ease(f, at(scene, 4, 0.1 + i * 0.1), 10), background: i === 2 && f >= at(scene, 4, 0.75) ? 'rgba(33,196,93,0.14)' : 'transparent', borderRadius: 14, padding: '10px 15px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 36, fontWeight: 800, width: 30 }}>{'ABCD'[i]}</span>
            <Tex tex={choiceTex[i]} size={44} />
            {i === 2 && <span style={{ fontSize: 46, color: C.green, fontWeight: 900, opacity: ease(f, at(scene, 4, 0.75), 8) }}>✓</span>}
          </div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 740, top: 154, width: 4, height: 652, background: C.line }} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(f, at(scene, 0, 0.3), 14) }}>
        <defs><clipPath id="calc"><rect x={744} y={170} width={992} height={620} /></clipPath></defs>
        <g clipPath="url(#calc)">
          {grid}
          <Fig v={v} fFill={0.28 * sh} tFill={0.28 * sh} fp={sh} tp={sh} octFill={0.55 * sh} octLine={0}>
            {(mm) => (
              <>
                {[0, 1, 2, 3].map((i) => {
                  const cs: Pt[] = [[5, 5], [-5, 5], [-5, -5], [5, -5]];
                  const c = cs[i];
                  const sx = Math.sign(c[0]), sy = Math.sign(c[1]);
                  return <polygon key={i} points={pts(mm, [c, [c[0], sy * D], [sx * D, c[1]]])} fill={C.red} fillOpacity={0.2 * cornerO} stroke={C.red} strokeWidth={5} strokeOpacity={cornerO} />;
                })}
                <circle cx={mm(5, D)[0]} cy={mm(5, D)[1]} r={11} fill={GOLD} stroke={C.card} strokeWidth={4} opacity={cornerO} />
                <Brk a={mm(D, 5.5)} b={mm(5, 5.5)} color={C.red} o={cornerO} />
                <Lbl p={mm(3.4, 6.3)} text="≈ 2.93" color={C.red} o={cornerO} size={44} />
                <Lbl p={mm(6.6, 1.2)} text="(5, 2.07)" size={40} o={cornerO} />
              </>
            )}
          </Fig>
        </g>
      </svg>
    </>
  );
};

const TrapBadge: React.FC<{ x: number; y: number; letter: string; start: number }> = ({ x, y, letter, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 96, height: 96, borderRadius: 48, background: C.red, color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, start) }}>{letter}</div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m0 = mk(MAIN);
  const circO = ease(f, at(scene, 1, 0.3), 14) * fadeTo(f, at(scene, 3, 0.6), 0, 12);
  const nlO = ease(f, at(scene, 2, 0.2), 14) * fadeTo(f, at(scene, 3, 0.6), 0, 12);
  const cardA = ease(f, at(scene, 3, 0.6), 10) * fadeTo(f, at(scene, 4, 0.5), 0, 10);
  const cardB = ease(f, at(scene, 4, 0.5), 10) * fadeTo(f, at(scene, 6, 0.0), 0, 10);
  const cardD = ease(f, at(scene, 6, 0.0), 10);
  const tipsA = ease(f, at(scene, 3, 0.7), 12);
  const nx = (v: number) => 1000 + v * 8.2;
  const NLY = 600;
  const mkNum = (v: number, label: string, col: string, up: boolean, o: number, cross = false) => (
    <g key={label} opacity={o}>
      <circle cx={nx(v)} cy={NLY} r={13} fill={col} />
      <Lbl p={[nx(v), NLY + (up ? -52 : 52)]} text={label} color={col} size={46} />
      {cross && <text x={nx(v)} y={NLY - 100} fontSize={56} fontWeight={900} fill={C.red} textAnchor="middle" fontFamily={NUNITO}>✗</text>}
    </g>
  );
  const nlOp = ease(f, at(scene, 2, 0.2), 12);
  const cOp = ease(f, at(scene, 2, 0.75), 12);
  const fadeAll = fadeTo(f, at(scene, 3, 0.6), 0, 10);
  const barS = 40; // px per foot
  const bx = 1400;
  return (
    <>
      <Stage>
        <Fig octFill={0.55}>
          {(m) => (
            <>
              <circle cx={m(0, 0)[0]} cy={m(0, 0)[1]} r={5 * MAIN.k} fill="none" stroke={C.ink} strokeWidth={7} strokeDasharray="1 0" opacity={circO} pathLength={1} />
              {[0, 1, 2, 3].map((i) => <polygon key={i} points={pts(m, tipPoly(i))} fill={C.red} fillOpacity={0.45 * tipsA * (1 - ease(f, at(scene, 4, 0.5), 10))} />)}
              {[0, 2].map((i) => <polygon key={`b${i}`} points={pts(m, tipPoly(i))} fill={GOLD} fillOpacity={0.55 * ease(f, at(scene, 5, 0.6), 12) * fadeTo(f, at(scene, 6, 0.6), 0, 10)} />)}
            </>
          )}
        </Fig>
        {/* number line */}
        <g opacity={nlO}>
          <line x1={nx(0)} y1={NLY} x2={nx(100)} y2={NLY} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <circle cx={nx(79)} cy={NLY} r={13} fill={C.ink} opacity={nlOp} />
          <Lbl p={[nx(79) - 10, NLY + 100]} text="circle 79" size={44} anchor="end" o={nlOp} />
          {mkNum(17, 'A 17', C.red, true, nlOp, true)}
          {mkNum(31, 'B 31', C.red, true, nlOp, true)}
          {mkNum(83, 'C 83', C.green, false, cOp)}
          {mkNum(91, 'D 91', C.green, true, cOp)}
        </g>
        {/* card B: widths */}
        <g opacity={cardB}>
          <rect x={bx - 10 * R2 * barS / 2} y={290} width={10 * R2 * barS} height={44} rx={10} fill={GREEN} fillOpacity={0.35} stroke={GREEN} strokeWidth={5} />
          <rect x={bx - 5 * barS} y={360} width={10 * barS} height={44} rx={10} fill={VIO} fillOpacity={0.35} stroke={VIO} strokeWidth={5} />
          <Lbl p={[bx - 10 * R2 * barS / 2 - 14, 312]} text="10√2" color={GREEN} anchor="end" size={44} />
          <Lbl p={[bx + 10 * R2 * barS / 2 + 14, 382]} text="10" color={VIO} anchor="start" size={44} />
          <rect x={bx - 10 * R2 * barS / 2} y={360} width={(10 * R2 - 10) * barS / 2} height={44} rx={8} fill={GOLD} fillOpacity={ease(f, at(scene, 4, 0.75), 10) * 0.8} />
          <rect x={bx + 5 * barS} y={360} width={(10 * R2 - 10) * barS / 2} height={44} rx={8} fill={GOLD} fillOpacity={ease(f, at(scene, 4, 0.75), 10) * 0.8} />
          <Brk a={[bx - 10 * R2 * barS / 2, 440]} b={[bx - 5 * barS, 440]} color={C.red} o={ease(f, at(scene, 4, 0.8), 10)} />
          <Brk a={[bx + 5 * barS, 440]} b={[bx + 10 * R2 * barS / 2, 440]} color={C.red} o={ease(f, at(scene, 4, 0.8), 10)} />
          <Brk a={[bx - 10 * R2 * barS / 2, 500]} b={[bx - 5 * barS, 500]} color={BLUE} o={ease(f, at(scene, 5, 0.5), 10)} />
          <Lbl p={[bx - 10 * R2 * barS / 2 + 40, 548]} text="d" color={BLUE} o={ease(f, at(scene, 5, 0.5), 10)} />
        </g>
        <TipTri cx={1530} cy={440} k={100} o={cardD} fill={C.red} line={C.red} ht={ease(f, at(scene, 7, 0.2), 14)}
          legTop="d" legBot="d" legColor={C.red} legO={ease(f, at(scene, 6, 0.4), 10) * (f >= at(scene, 7, 0) ? 0 : 1)} cutO={0} />
        <TipTri cx={1530} cy={440} k={100} o={cardD * ease(f, at(scene, 7, 0.0), 8)} fill={C.green} line={C.green} ht={1}
          legTop="d√2" legBot="d√2" legColor={C.green} legO={ease(f, at(scene, 7, 0.3), 10)} htTxt="d" htColor={BLUE} htO={ease(f, at(scene, 7, 0.55), 10)} cutO={0} />
      </Stage>
      <div style={{ opacity: fadeAll }}>
      <TexRow y={170} start={at(scene, 1, 0.45)} tex={'\\text{circle} = \\pi \\cdot 5^2 = 25\\pi \\approx 79'} size={52} />
      </div>
      <div style={{ position: 'absolute', left: 1000, top: 280, opacity: fadeAll }}>
        <TexRow x={0} y={0} start={at(scene, 2, 0.1)} tex={`${cl(GOLD, '\\text{overlap}')} > \\text{circle}`} size={56} />
      </div>
      {/* card A */}
      <div style={{ opacity: cardA }}>
        <TrapBadge x={1000} y={170} letter="A" start={at(scene, 3, 0.6)} />
        <TexRow y={290} start={at(scene, 3, 0.7)} tex={`${cl(C.red, '300 - 200\\sqrt{2}')}`} size={60} />
        <TextRow y={400} start={at(scene, 3, 0.85)} color={C.red}>= just the 4 corners</TextRow>
        <TextRow y={480} start={at(scene, 3, 0.95)} color={C.muted}>stopped one step early</TextRow>
      </div>
      {/* card B */}
      <div style={{ opacity: cardB }}>
        <TrapBadge x={1000} y={160} letter="B" start={at(scene, 4, 0.5)} />
        <TexRow x={1130} y={170} start={at(scene, 4, 0.55)} tex={'100 - 4(10\\sqrt{2} - 10)^2'} size={50} color={C.red} />
        <TextRow x={1180} y={590} start={at(scene, 4, 0.85)} color={C.red} size={44}>10√2 − 10 = two corners</TextRow>
        <TextRow x={1180} y={660} start={at(scene, 5, 0.6)} color={BLUE} size={44}>÷ 2 = d, one corner</TextRow>
      </div>
      {/* card D */}
      <div style={{ opacity: cardD }}>
        <TrapBadge x={1000} y={160} letter="D" start={at(scene, 6, 0.0)} />
        <TexRow x={1000} y={290} start={at(scene, 6, 0.15)} tex={'100 - 4 \\cdot \\tfrac{d^2}{2}'} size={50} color={C.red} />
        <TextRow x={1000} y={420} start={at(scene, 6, 0.4)} color={C.red} size={44}>d as a leg ✗</TextRow>
        <TexRow x={1000} y={520} start={at(scene, 7, 0.35)} tex={`\\text{legs } d\\sqrt{2}, \\text{ height } d`} size={50} color={C.green} />
        <TexRow x={1000} y={620} start={at(scene, 7, 0.75)} tex={`\\text{area} = d^2 \\;\\checkmark`} size={56} color={C.green} />
      </div>
      {void m0}
      {void nlOp}
    </>
  );
};

const VPROMPT = 'Flat stone: 10 ft on a side. Turned stone: diagonals 12 ft. Same center, turned 45°.';
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig half={6} oct={VOCT} octFill={0.7} fp={ease(f, 2, 20)} tp={ease(f, 10, 20)}>
          {(m) => (
            <>
              <DimLabels m={m} o10={ease(f, at(scene, 1, 0.2), 12)} o45={0} variant />
              <Seg a={m(-6, 0)} b={m(6, 0)} color={GREEN} w={6} dash="12 9" o={ease(f, at(scene, 1, 0.5), 12)} />
              <Lbl p={m(0, 0.95)} text="12 ft" color={GREEN} o={ease(f, at(scene, 1, 0.6), 12)} />
            </>
          )}
        </Fig>
      </Stage>
      <Pill x={940} y={120} color={VIO} style={fadeUp(f, at(scene, 0, 0.1))}>the turned stone is smaller</Pill>
      <div style={{ position: 'absolute', left: 940, top: 215, width: 940, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 44, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 0, 0.4)) }}>
        <span>{VPROMPT}</span>
        <div style={{ fontWeight: 900, marginTop: 8 }}>Area covered by <Mark on={at(scene, 2, 0.4)}>both</Mark> = ?</div>
      </div>
    </>
  );
};

const VPause: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig half={6} oct={VOCT} octFill={0.7}>
          {(m) => (
            <>
              <DimLabels m={m} o10={1} o45={0} variant />
              <Seg a={m(-6, 0)} b={m(6, 0)} color={GREEN} w={6} dash="12 9" />
              <Lbl p={m(0, 0.95)} text="12 ft" color={GREEN} />
            </>
          )}
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: 940, top: 140, width: 940, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: 44, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        {VPROMPT}
        <div style={{ fontWeight: 900 }}>Area covered by both = ?</div>
      </div>
      <Countdown scene={scene} seconds={5} x={1410} y={680} tick={TICK} />
    </>
  );
};

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e3 = ease(f, at(scene, 2, 0.45), 14);
  const tipO = ease(f, at(scene, 3, 0.3), 12) * (0.55 + 0.2 * Math.sin(f * 0.3));
  return (
    <>
      <Stage>
        <Fig half={6} oct={VOCT} octFill={0.0} tFill={0.14 + 0.1 * ease(f, 4, 10)}>
          {(m) => (
            <>
              {[0, 1, 2, 3].map((i) => <polygon key={i} points={pts(m, [[6, 0], [5, 1], [5, -1]].map((p) => rot(p as Pt, (i * Math.PI) / 2)))} fill={C.red} fillOpacity={tipO} />)}
              <Brk a={m(0, 0.6)} b={m(6, 0.6)} color={GREEN} o={e3} />
              <Lbl p={m(3, 1.55)} text="6" color={GREEN} o={e3} />
              <Brk a={m(0, -0.6)} b={m(5, -0.6)} color={VIO} o={e3} />
              <Lbl p={m(2.5, -1.55)} text="5" color={VIO} o={e3} />
              <Brk a={m(5, -0.6)} b={m(6, -0.6)} color={BLUE} o={e3} />
              <Lbl p={m(6.45, -0.6)} text="d = 1" color={BLUE} o={e3} anchor="start" />
            </>
          )}
        </Fig>
      </Stage>
      <TexRow y={150} start={at(scene, 0, 0.5)} tex={'\\text{area} = \\text{diagonal}^2 \\div 2'} size={54} />
      <TexRow y={250} start={at(scene, 1, 0.3)} tex={'12^2 \\div 2 = 144 \\div 2 = 72'} size={54} />
      <TexRow y={360} start={at(scene, 2, 0.5)} tex={`${cl(BLUE, 'd')} = 6 - 5 = 1`} />
      <TexRow y={480} start={at(scene, 3, 0.3)} tex={`\\text{each corner} = ${cl(BLUE, 'd')}^2 = 1`} />
      <TexRow y={575} start={at(scene, 4, 0.05)} tex={'72 - 4 = \\phantom{68}'} size={66} />
      <TexRow y={575} start={at(scene, 4, 0.62)} tex={`\\phantom{72 - 4 = }${cl(C.green, '68')}`} size={66} />
      <Answer x={1740} y={705} value="68" start={at(scene, 4, 0.88)} chime={CHIME} />
      <Confetti x={1740} y={705} start={at(scene, 4, 0.88)} seed={5} />
      <TextRow y={690} start={at(scene, 5, 0.3)} size={42} color={C.red}>got 70? use d², not d²/2</TextRow>
      <TextRow y={750} start={at(scene, 5, 0.55)} size={42} color={C.red}>got 56? halve the difference</TextRow>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: { tex: string; label: string; color: string }[] = [
    { tex: '\\text{whole} - \\text{pieces}', label: 'overlap', color: GREEN },
    { tex: 'h = d \\;\\Rightarrow\\; \\text{area} = d^2', label: 'right isosceles', color: VIO },
    { tex: '\\text{equal distance} \\Rightarrow \\text{slice}', label: 'octagon', color: GOLD },
  ];
  return (
    <>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 220, top: 190 + i * 190, width: 1480, background: C.card, borderRadius: 28, padding: '24px 40px', borderLeft: `14px solid ${r.color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', ...fadeUp(f, at(scene, i, 0.15)) }}>
          <div style={{ fontSize: 46, fontWeight: 800, color: r.color === GOLD ? '#c47f00' : r.color, width: 500, whiteSpace: 'nowrap' }}>{r.label}</div>
          <Tex tex={r.tex} size={54} />
        </div>
      ))}
      <SignOff start={at(scene, 3, 0.1)} text="Spot the hidden octagon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause,
  sol1: Sol1,
  sol1b: Sol1b,
  sol1c: Sol1c,
  sol2: Sol2,
  sol3: Sol3,
  traps: Traps,
  variant: Variant,
  try2: VPause,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="SAT-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the star with the octagon shaded; no numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="SAT Math Practice" lines={['Covered', <span style={{ color: GOLD }}>by both?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Fig v={{ k: 42, cx: 340, cy: 320 }} octFill={0.8} fFill={0.2} tFill={0.2} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void clamp;
void interpolate;
