import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Check, Choices, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-18-markup-then-sale';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const FULL = C.primary; // full-price boxes
const SALE = C.violet; // sale boxes
const GREY = '#8a91a0';
const SALE_SIGN = '#ff6b35';
const INF = 1e9;

const fc = (s: string) => `\\textcolor{${FULL}}{${s}}`;
const sc = (s: string) => `\\textcolor{${SALE}}{${s}}`;
const rc = (s: string) => `\\textcolor{${C.red}}{${s}}`;

// ---------- timing ----------
const strip = (s: string) => s.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
/** Frame (scene-relative) near where `word` is spoken in line i (estimated from its place in the text). */
const W = (scene: Scene, i: number, word: string, off = 0.03) => {
  const l = scene.lines[i];
  const t = strip(l.text).toLowerCase();
  const k = t.indexOf(word.toLowerCase());
  const frac = k < 0 ? 0.5 : k / t.length;
  return l.from + Math.round(l.frames * Math.min(0.96, Math.max(0, frac + off)));
};

// ---------- layout helpers ----------
const Win: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b = INF, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, a, 10) * (1 - ease(f, b - 7, 7)), transform: `translateY(${(1 - ease(f, a, 12)) * 14}px)` }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 58, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; weight?: number; strike?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 46, color = C.ink, center = true, weight = 800, strike, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sp = strike === undefined ? 0 : ease(f, strike, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
      {sp > 0 && <div style={{ position: 'absolute', left: -6, top: '52%', height: 7, width: `calc(${sp * 100}% + 12px)`, background: C.red, borderRadius: 4, transform: 'rotate(-4deg)' }} />}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color = C.ink, size = 48, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      <div style={{ background: C.card, border: `4px solid ${color}`, borderRadius: 22, padding: '6px 26px', fontSize: size, fontWeight: 900, color, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start, 12), opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
        {children}
      </div>
    </div>
  );
};

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string }> = ({ x1, y1, x2, y2, start, end = INF, color = SALE }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12) * (1 - ease(f, end - 7, 7));
  if (p <= 0.01) return null;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const ex = x1 + (x2 - x1) * ease(f, start, 12);
  const ey = y1 + (y2 - y1) * ease(f, start, 12);
  const h = 20;
  return (
    <g opacity={Math.min(1, p * 2)} stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={x1} y1={y1} x2={ex} y2={ey} />
      <path d={`M ${ex - h * Math.cos(a - 0.5)} ${ey - h * Math.sin(a - 0.5)} L ${ex} ${ey} L ${ex - h * Math.cos(a + 0.5)} ${ey - h * Math.sin(a + 0.5)}`} />
    </g>
  );
};

/** Red cross over something that is wrong. */
const Cross: React.FC<{ x: number; y: number; r?: number; start: number; end?: number }> = ({ x, y, r = 34, start, end = INF }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  if (p <= 0.01) return null;
  return (
    <g opacity={p} stroke={C.red} strokeWidth={12} strokeLinecap="round">
      <line x1={x - r} y1={y - r} x2={x + r} y2={y + r} />
      <line x1={x + r} y1={y - r} x2={x - r} y2={y + r} />
    </g>
  );
};

/** Answer badge: a green pill with the chime at its start (place the start at the END of the line). */
const Badge: React.FC<{ x: number; y: number; start: number; text: string }> = ({ x, y, start, text }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, background: C.green, color: '#fff', borderRadius: 999, padding: '14px 52px', fontSize: 92, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {text}
        </div>
      )}
    </>
  );
};

// ---------- gift boxes ----------
const Gift: React.FC<{ x: number; y: number; s?: number; color: string; o?: number; ribbon?: string; scale?: number }> = ({ x, y, s = 120, color, o = 1, ribbon, scale = 1 }) => {
  const rb = ribbon ?? color;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x={-s / 2} y={-s * 0.3} width={s} height={s * 0.7} rx={s * 0.07} fill="#fff" stroke={GREY} strokeWidth={s * 0.04} />
      <rect x={-s / 2 - s * 0.05} y={-s * 0.5} width={s * 1.1} height={s * 0.22} rx={s * 0.06} fill="#fff" stroke={GREY} strokeWidth={s * 0.04} />
      <rect x={-s * 0.09} y={-s * 0.5} width={s * 0.18} height={s * 0.9} fill={rb} />
      <ellipse cx={-s * 0.17} cy={-s * 0.6} rx={s * 0.18} ry={s * 0.11} fill="none" stroke={rb} strokeWidth={s * 0.06} transform={`rotate(-25 ${-s * 0.17} ${-s * 0.6})`} />
      <ellipse cx={s * 0.17} cy={-s * 0.6} rx={s * 0.18} ry={s * 0.11} fill="none" stroke={rb} strokeWidth={s * 0.06} transform={`rotate(25 ${s * 0.17} ${-s * 0.6})`} />
      <circle cx={0} cy={-s * 0.52} r={s * 0.07} fill={rb} />
    </g>
  );
};

// ---------- price ladder (cost / marked / sale) ----------
const LY = (v: number) => 800 - v * 3.6;
type Tick = { v: number; label: string; color: string; at: number };
const Ladder: React.FC<{ x: number; ticks: Tick[]; end?: number; start: number }> = ({ x, ticks, end = INF, start }) => {
  const f = useCurrentFrame();
  const fade = 1 - ease(f, end - 7, 7);
  if (fade <= 0 || f < start) return null;
  return (
    <>
      <Stage>
        <g opacity={fade * ease(f, start, 10)}>
          <line x1={x} y1={LY(0)} x2={x} y2={LY(165)} stroke={GREY} strokeWidth={8} strokeLinecap="round" />
        </g>
        {ticks.map((t, i) => (
          <g key={i} opacity={fade * ease(f, t.at, 10)}>
            <line x1={x - 24} y1={LY(t.v)} x2={x + 24} y2={LY(t.v)} stroke={t.color} strokeWidth={10} strokeLinecap="round" />
            <circle cx={x} cy={LY(t.v)} r={12} fill={t.color} />
          </g>
        ))}
      </Stage>
      {ticks.map((t, i) => (
        <Label key={i} x={x + 44} y={LY(t.v) - 28} start={t.at} end={end} size={42} color={t.color} center={false}>
          {t.label}
        </Label>
      ))}
    </>
  );
};

const ProfitBar: React.FC<{ x: number; w?: number; v0: number; v1: number; color: string; start: number; end?: number }> = ({ x, w = 64, v0, v1, color, start, end = INF }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * (1 - ease(f, end - 7, 7)) > 0 ? ease(f, start, 14) : 0;
  const fade = 1 - ease(f, end - 7, 7);
  if (p <= 0 || fade <= 0) return null;
  const top = LY(v0) - (LY(v0) - LY(v1)) * p;
  return <rect x={x} y={top} width={w} height={LY(v0) - top} rx={8} fill={color} opacity={0.85 * fade} />;
};

// ---------- balance line chart ----------
type BT = { line: number; full: number; sale: number; above?: number; below?: number };
const Balance: React.FC<{
  x0: number;
  y0: number;
  s: number;
  line: number;
  full: number;
  sale: number;
  t: BT;
  end?: number;
  lab?: { full?: string; sale?: string; above?: string; below?: string; line?: string };
  w?: number;
}> = ({ x0, y0, s, line, full, sale, t, end = INF, lab = {}, w = 800 }) => {
  const f = useCurrentFrame();
  const fade = 1 - ease(f, end - 7, 7);
  if (fade <= 0 || f < t.line - 6) return null;
  const yl = y0 - line * s;
  const fx = x0 + w * 0.3;
  const sx = x0 + w * 0.7;
  const bw = 150;
  const pf = ease(f, t.full, 16);
  const ps = ease(f, t.sale, 16);
  const ft = y0 - full * s * pf;
  const st = y0 - sale * s * ps;
  const pl = ease(f, t.line, 14);
  const pa = t.above === undefined ? 0 : ease(f, t.above, 12);
  const pb = t.below === undefined ? 0 : ease(f, t.below, 12);
  const font = { fontFamily: NUNITO, fontWeight: 900 } as const;
  return (
    <Stage>
      <g opacity={fade}>
        <line x1={x0} y1={y0} x2={x0 + w} y2={y0} stroke={GREY} strokeWidth={6} strokeLinecap="round" opacity={ease(f, t.line - 6, 8)} />
        {pf > 0 && <rect x={fx} y={ft} width={bw} height={y0 - ft} rx={10} fill={C.primarySoft} stroke={FULL} strokeWidth={6} />}
        {ps > 0 && <rect x={sx} y={st} width={bw} height={y0 - st} rx={10} fill={C.violetSoft} stroke={SALE} strokeWidth={6} />}
        {pa > 0 && full > line && <rect x={fx} y={yl - (yl - ft) * pa} width={bw} height={(yl - ft) * pa} rx={10} fill={FULL} opacity={0.8} />}
        {pb > 0 && <rect x={sx} y={yl} width={bw} height={(st - yl) * pb} fill="rgba(239,67,67,0.22)" stroke={C.red} strokeWidth={5} strokeDasharray="12 9" />}
        {pl > 0 && <line x1={x0} y1={yl} x2={x0 + w * pl} y2={yl} stroke={C.ink} strokeWidth={6} strokeDasharray="22 14" />}
        {lab.line && pl > 0.9 && (
          <text x={x0 + w} y={yl - 18} textAnchor="end" fontSize={42} fill={C.ink} {...font}>
            {lab.line}
          </text>
        )}
        {lab.full && pf > 0.95 && (
          <text x={fx + bw / 2} y={Math.max(ft - 60, 190) + 0} textAnchor="middle" fontSize={50} fill={FULL} {...font} display={ft - 20 > 170 ? undefined : 'none'}>
            {lab.full}
          </text>
        )}
        {lab.sale && ps > 0.95 && (
          <text x={sx + bw / 2} y={y0 + 56} textAnchor="middle" fontSize={50} fill={SALE} {...font}>
            {lab.sale}
          </text>
        )}
        {lab.above && pa > 0.9 && (
          <text x={fx - 20} y={(yl + ft) / 2 + 16} textAnchor="end" fontSize={44} fill={FULL} {...font}>
            {lab.above}
          </text>
        )}
        {lab.below && pb > 0.9 && (
          <text x={sx + bw + 18} y={yl + (st - yl) / 2 + 16} textAnchor="start" fontSize={44} fill={C.red} {...font}>
            {lab.below}
          </text>
        )}
      </g>
    </Stage>
  );
};

// ---------- question text ----------
const PROMPT = 'All gift boxes cost a shop the same amount. The shop marks each box 50% above its cost. On sale days it sells boxes at 20% off the marked price. One week it sold 40 boxes at the marked price and some boxes on sale. Its profit that week was exactly 25% of its cost for all the boxes it sold. How many boxes did it sell on sale?';
const VARIANT = 'Now the markup is 60% above cost, and the sale is 25% off the marked price. The shop sells 30 boxes at full price and its profit is 30% of its cost. How many sale boxes?';
const CHOICES = ['40', '80', '120', '160', '200'];

const PromptCard: React.FC<{ marks?: number[] }> = ({ marks }) => {
  const M = (i: number, t: React.ReactNode) => (marks ? <Mark on={marks[i]}>{t}</Mark> : t);
  return (
    <div style={{ position: 'absolute', left: 80, top: 130, width: 1760, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 42, fontWeight: 600, lineHeight: 1.3 }}>
      All gift boxes cost a shop {M(0, 'the same amount')}. The shop marks each box {M(0, '50% above its cost')}. On sale days it sells boxes at {M(1, '20% off the marked price')}. One week it sold {M(2, '40 boxes at the marked price')} and {M(2, 'some boxes on sale')}. Its profit that week was {M(3, 'exactly 25% of its cost')} for all the boxes it sold. {M(4, 'How many boxes did it sell on sale?')}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = W(scene, 0, 'twenty percent off', 0);
  const k = Math.max(0, f - t0);
  const ang = ease(f, t0, 4) * 16 * Math.cos(k * 0.28) * Math.exp(-k / 26);
  const slide = ease(f, t0, 14);
  return (
    <>
      <Stage>
        <rect x={340} y={650} width={1240} height={18} rx={9} fill="#d9dce6" />
        {Array.from({ length: 8 }, (_, i) => {
          const sale = i >= 4;
          return <Gift key={i} x={440 + i * 150} y={582} s={110} color={FULL} ribbon={sale && f >= t0 + 10 ? SALE : FULL} />;
        })}
        <g transform={`translate(1190 ${300 - 70}) rotate(${ang})`} opacity={slide}>
          <line x1={-120} y1={0} x2={-50} y2={140} stroke={GREY} strokeWidth={6} />
          <line x1={120} y1={0} x2={50} y2={140} stroke={GREY} strokeWidth={6} />
          <rect x={-190} y={130} width={380} height={120} rx={22} fill={SALE_SIGN} />
          <text x={0} y={216} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={92} fill="#fff">
            SALE
          </text>
        </g>
      </Stage>
      <Chip x={960} y={170} start={0} color={FULL} center size={66}>
        50% up, then 20% off
      </Chip>
      <Chip x={960} y={715} start={W(scene, 0, 'NOT', 0)} color={C.red} center size={66}>
        NOT 30% profit
      </Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.05 * Math.sin(Math.min(1, Math.max(0, (f - at(scene, 4, 0.5)) / 24)) * Math.PI);
  return (
    <>
      <div style={fadeUp(f, 0, 10)}>
        <PromptCard marks={[at(scene, 0, 0.45), at(scene, 1, 0.1), at(scene, 2, 0.1), at(scene, 3, 0.1), at(scene, 4, 0.1)]} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '960px 560px', transform: `scale(${pulse})`, ...fadeUp(f, 4, 10) }}>
        <Choices x={530} y={530} start={() => 4} items={CHOICES} />
      </div>
      <Chip x={110} y={650} start={at(scene, 0, 0.6)} color={FULL}>
        marked price: 50% above cost
      </Chip>
      <Chip x={1000} y={650} start={at(scene, 1, 0.3)} color={SALE}>
        sale price: 20% off marked
      </Chip>
      <Chip x={110} y={750} start={at(scene, 2, 0.3)} color={FULL}>
        40 boxes at the marked price
      </Chip>
      <Chip x={1000} y={750} start={at(scene, 3, 0.3)} color={C.ink}>
        profit = 25% of cost
      </Chip>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, p: number) => at(scene, i, p);
  const grow = (st: number) => ease(f, st, 18);
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 130, width: 1760, boxSizing: 'border-box', background: C.card, borderRadius: 22, padding: '10px 30px', fontSize: 34, fontWeight: 700, lineHeight: 1.3, color: '#555', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, 0, 8) }}>
        {PROMPT}
      </div>
      <Stage>
        <Gift x={420} y={540} s={190} color={FULL} o={ease(f, g(1, 0.05), 10)} />
        <rect x={580} y={616 - 180 * grow(g(1, 0.2))} width={70} height={180 * grow(g(1, 0.2))} rx={10} fill={FULL} opacity={0.85} />
        <Gift x={1000} y={540} s={190} color={SALE} o={ease(f, g(1, 0.5), 10)} />
        <rect x={1160} y={616 - 54 * grow(g(1, 0.65))} width={70} height={54 * grow(g(1, 0.65))} rx={10} fill={SALE} opacity={0.85} />
        {[0, 1, 2].map((i) => (
          <Gift key={i} x={1560} y={620 - i * 80} s={110} color={SALE} o={ease(f, g(2, 0.5 + i * 0.07), 8)} />
        ))}
      </Stage>
      <Label x={420} y={650} start={g(1, 0.1)} size={44} color={FULL}>
        full-price box
      </Label>
      <Label x={615} y={370} start={g(1, 0.25)} size={40} color={FULL}>
        big profit
      </Label>
      <Label x={1000} y={650} start={g(1, 0.55)} size={44} color={SALE}>
        sale box
      </Label>
      <Label x={1125} y={500} start={g(1, 0.7)} size={40} color={SALE} center={false}>
        small profit
      </Label>
      <Chip x={960} y={765} start={g(2, 0.1)} color={C.ink} center size={44}>
        total profit = 25% of total cost
      </Chip>
      <Chip x={1755} y={450} start={g(2, 0.55)} color={SALE} center size={80}>
        ?
      </Chip>
      <Label x={1755} y={565} start={g(2, 0.6)} size={44} color={SALE}>
        how many?
      </Label>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 150, width: 1130, fontSize: 42, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 4) }}>{variant ? VARIANT : PROMPT}</div>
      {!variant && <Choices x={80} y={620} start={() => 10} items={CHOICES} />}
      {variant && (
        <Stage>
          <Gift x={300} y={680} s={140} color={FULL} />
          <Gift x={520} y={680} s={140} color={SALE} />
        </Stage>
      )}
      <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
    </>
  );
};

// ---------- Solution 1 ----------
const Sol1Setup: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const L1 = t(1);
  const L4 = t(4);
  const RX = 1090;
  return (
    <>
      {/* L0: one box, cost $100 */}
      <Win a={0} b={L1}>
        <Stage>
          <Gift x={520} y={470} s={260} color={GREY} />
        </Stage>
      </Win>
      <Chip x={520} y={650} start={t(0, 0.6)} end={L1} color={GREY} center size={54}>
        cost = $100
      </Chip>
      <Chip x={520} y={760} start={t(0, 0.35)} end={L1} color={C.ink} center size={38}>
        same cost for every box: any cost works
      </Chip>
      {/* L1-L3: price ladder */}
      <Ladder
        x={150}
        start={t(1)}
        end={L4}
        ticks={[
          { v: 100, label: 'cost $100', color: GREY, at: t(1) },
          { v: 150, label: 'marked $150', color: FULL, at: t(1, 0.7) },
          { v: 120, label: 'sale $120', color: SALE, at: t(2, 0.7) },
        ]}
      />
      <Stage>
        <Arrow x1={500} y1={LY(150)} x2={500} y2={LY(120) - 6} start={t(2, 0.35)} end={L4} color={C.red} />
      </Stage>
      <Label x={525} y={(LY(150) + LY(120)) / 2 - 24} start={t(2, 0.4)} end={L4} size={40} color={C.red} center={false}>
        30 off
      </Label>
      <Stage>
        <ProfitBar x={720} v0={100} v1={150} color={FULL} start={t(3, 0.1)} end={L4} />
        <ProfitBar x={810} v0={100} v1={120} color={SALE} start={t(3, 0.5)} end={L4} />
      </Stage>
      <Label x={752} y={LY(150) - 70} start={t(3, 0.2)} end={L4} size={44} color={FULL}>
        $50
      </Label>
      <Label x={842} y={LY(120) - 70} start={t(3, 0.6)} end={L4} size={44} color={SALE}>
        $20
      </Label>
      <Chip x={500} y={500} start={t(3, 0.25)} end={L4} color={FULL} size={40}>
        full: $50 profit
      </Chip>
      <Chip x={500} y={575} start={t(3, 0.65)} end={L4} color={SALE} size={40}>
        sale: $20 profit
      </Chip>
      <Eq x={RX} y={190} start={t(1, 0.25)} end={L4} tex={`50\\% \\text{ of } 100 = 50`} />
      <Eq x={RX} y={275} start={t(1, 0.6)} end={L4} tex={`100 + 50 = ${fc('150')}`} />
      <Eq x={RX} y={380} start={t(2, 0.1)} end={L4} tex={`20\\% \\text{ of } 150 = 30`} />
      <Eq x={RX} y={465} start={t(2, 0.55)} end={L4} tex={`150 - 30 = ${sc('120')}`} />
      <Eq x={RX} y={570} start={t(3, 0.1)} end={L4} tex={`150 - 100 = ${fc('50')}`} />
      <Eq x={RX} y={655} start={t(3, 0.5)} end={L4} tex={`120 - 100 = ${sc('20')}`} />
      {/* L4-L7: profit equations */}
      <Chip x={110} y={200} start={L4} color={FULL} size={44}>
        full: $50 profit
      </Chip>
      <Chip x={110} y={290} start={L4} color={SALE} size={44}>
        sale: $20 profit
      </Chip>
      <Stage>
        <Gift x={190} y={520} s={120} color={FULL} o={ease(useCurrentFrame(), L4, 10)} />
        <Gift x={400} y={520} s={120} color={SALE} o={ease(useCurrentFrame(), L4, 10)} />
      </Stage>
      <Eq x={RX - 80} y={200} start={t(4, 0.35)} tex={`${fc('40 \\times 50 = 2{,}000')}`} />
      <Eq x={RX - 80} y={300} start={t(5, 0.35)} tex={`${sc('n \\times 20 = 20n')}`} />
      <Label x={RX + 370} y={312} start={t(5, 0.2)} size={40} color={SALE} center={false}>
        n sale boxes
      </Label>
      <Chip x={110} y={640} start={t(6, 0.2)} color={C.ink} size={42}>
        25% of $100 = $25 a box
      </Chip>
      <Eq x={RX - 80} y={410} start={t(6, 0.6)} tex={`\\text{boxes} = 40 + n`} />
      <Eq x={RX - 80} y={520} start={t(7, 0.55)} tex={`25(40 + n) = 1{,}000 + 25n`} />
      <Eq x={RX - 80} y={620} start={t(7, 0.15)} tex={`25 \\times 40 = 1{,}000`} size={50} color={GREY} />
    </>
  );
};

const Sol1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const L3 = t(3);
  const ans = t(2, 0.88);
  const X = 360;
  return (
    <>
      <Eq x={X} y={170} start={t(0, 0.35)} end={L3} size={70} tex={`${fc('2{,}000')} + ${sc('20n')} = 1{,}000 + 25n`} />
      <Label x={X + 230} y={265} start={t(0, 0.45)} end={L3} size={42} color={C.muted} center>
        profit
      </Label>
      <Label x={X + 680} y={265} start={t(0, 0.6)} end={L3} size={42} color={C.muted} center>
        goal
      </Label>
      <Eq x={X} y={350} start={t(1, 0.3)} end={L3} size={62} tex={`2{,}000 - 1{,}000 = 25n - ${sc('20n')}`} />
      <Eq x={X} y={460} start={t(1, 0.7)} end={L3} size={70} tex={`1{,}000 = 5n`} />
      <Eq x={X} y={580} start={t(2, 0.12)} end={L3} size={70} tex={`n = 1{,}000 \\div 5`} />
      <Eq x={X + 520} y={580} start={t(2, 0.6)} end={L3} size={70} tex={`= ${fc('200')}`} />
      {f >= ans - 20 && f < L3 && <Confetti x={1450} y={640} start={ans} seed={7} />}
      <Win a={ans - 8} b={L3}>
        <Badge x={1450} y={640} start={8} text="E · 200" />
      </Win>
      <Eq x={X} y={200} start={L3} size={62} tex={`\\text{profit} = 2{,}000 + 20 \\times 200 = 6{,}000`} />
      <Eq x={X} y={340} start={t(4, 0.15)} size={62} tex={`\\text{cost} = (40 + 200) \\times 100 = 24{,}000`} />
      <Eq x={X} y={500} start={t(5, 0.1)} size={70} tex={`\\dfrac{6{,}000}{24{,}000} = \\dfrac{1}{4} = 25\\%`} />
      <Check x={X + 900} y={518} start={t(5, 0.6)}>
        goal met
      </Check>
    </>
  );
};

// ---------- Solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const L5 = t(5);
  const L6 = t(6);
  const f = useCurrentFrame();
  const RX = 1090;
  return (
    <>
      <Balance
        x0={110}
        y0={730}
        s={8}
        line={25}
        full={50}
        sale={20}
        end={L5}
        t={{ line: t(0, 0.35), full: t(1, 0.15), sale: t(2, 0.15), above: t(1, 0.55), below: t(2, 0.55) }}
        lab={{ line: 'goal line: $25 a box', full: '$50', sale: '$20', above: '25 above', below: '5 below' }}
      />
      <Eq x={RX} y={200} start={t(1, 0.6)} end={L5} tex={`50 - 25 = ${fc('25')}`} />
      <Eq x={RX} y={290} start={t(2, 0.6)} end={L5} tex={`25 - 20 = ${sc('5')}`} />
      <Chip x={RX} y={400} start={t(3, 0.4)} end={L5} color={FULL} size={46}>
        above the line
      </Chip>
      <Eq x={RX} y={500} start={t(3, 0.55)} end={L5} tex={`40 \\times 25 = 1{,}000`} />
      <Eq x={RX} y={610} start={t(4, 0.55)} end={L5} tex={`1{,}000 \\div 5 = ${fc('200')}`} />
      <Win a={t(4, 0.8)} b={L5}>
        <Check x={RX} y={710} start={t(4, 0.8)}>
          same answer
        </Check>
      </Win>
      {/* L5: seesaw */}
      <Win a={L5} b={L6}>
        <Stage>
          <polygon points="620,720 560,790 680,790" fill={GREY} />
          <rect x={150} y={700} width={940} height={20} rx={10} fill="#c9cde0" />
          <Gift x={300} y={620} s={150} color={FULL} />
          {[0, 1, 2, 3, 4].map((i) => (
            <Gift key={i} x={730 + i * 85} y={640} s={70} color={SALE} o={ease(f, t(5, 0.5 + i * 0.06), 8)} />
          ))}
        </Stage>
        <Label x={300} y={780} start={t(5, 0.4)} size={42} color={FULL}>
          1 full
        </Label>
        <Label x={900} y={780} start={t(5, 0.6)} size={42} color={SALE}>
          5 sale
        </Label>
      </Win>
      <Eq x={RX} y={300} start={t(5, 0.4)} end={L6} tex={`25 \\div 5 = 5`} />
      <Chip x={960} y={430} start={L6} color={C.ink} center size={54}>
        two kinds, one goal in between: balance
      </Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const A_END = t(1);
  const B_END = t(4);
  const C_END = t(5);
  const D_END = t(6);
  const RX = 1060;
  const TC = (x: number, y: number, a: number, b: number, txt: string, size = 62) => (
    <Chip x={x} y={y} start={a} end={b} color={C.red} size={size}>
      {txt}
    </Chip>
  );
  return (
    <>
      {/* A */}
      {TC(110, 190, 0, A_END, 'A · 40')}
      <Label x={110} y={300} start={t(0, 0.1)} end={A_END} size={44} center={false}>
        equal numbers: 40 full-price, 40 sale
      </Label>
      <Eq x={RX} y={200} start={t(0, 0.5)} end={A_END} tex={`\\dfrac{50 + 20}{2} = 35`} size={64} />
      <Chip x={RX} y={380} start={t(0, 0.8)} end={A_END} color={C.red} size={46}>
        35% is not the goal
      </Chip>
      {/* B */}
      {TC(110, 190, t(1), B_END, 'B · 80')}
      <Label x={110} y={300} start={t(1, 0.15)} end={B_END} size={44} center={false}>
        25% of the sale price, not of the cost
      </Label>
      <Eq x={RX} y={200} start={t(2, 0.1)} end={B_END} tex={`25\\% \\text{ of } 120 = 30`} />
      <Balance
        x0={110}
        y0={760}
        s={5.5}
        line={30}
        full={50}
        sale={20}
        end={B_END}
        t={{ line: t(2, 0.1), full: t(2, 0.3), sale: t(2, 0.5), above: t(2, 0.55), below: t(2, 0.75) }}
        lab={{ full: '$50', sale: '$20', above: '20 above', below: '10 below' }}
        w={780}
      />
      <Label x={RX} y={300} start={t(2, 0.2)} end={B_END} size={42} color={C.muted} center={false}>
        line at 30
      </Label>
      <Eq x={RX} y={380} start={t(2, 0.55)} end={B_END} tex={`50 - 30 = ${fc('20')}`} />
      <Eq x={RX} y={470} start={t(2, 0.75)} end={B_END} tex={`30 - 20 = ${sc('10')}`} />
      <Eq x={RX} y={600} start={t(3, 0.1)} end={B_END} tex={`40 \\times 20 = 800`} />
      <Eq x={RX} y={690} start={t(3, 0.5)} end={B_END} tex={`800 \\div 10 = 80`} />
      <Stage>
        <Cross x={RX + 520} y={715} start={t(3, 0.8)} end={B_END} />
      </Stage>
      {/* C */}
      {TC(110, 190, B_END, C_END, 'C · 120')}
      <Chip x={110} y={310} start={B_END + 4} end={C_END} color={FULL} size={46}>
        above the line: 1,000
      </Chip>
      <Chip x={110} y={420} start={t(4, 0.1)} end={C_END} color={SALE} size={46}>
        $120 = sale price
      </Chip>
      <Eq x={RX} y={220} start={t(4, 0.25)} end={C_END} tex={`120 \\times 5 = 600`} />
      <Eq x={RX} y={330} start={t(4, 0.55)} end={C_END} tex={`1{,}000 - 600 = 400`} />
      <Label x={RX} y={440} start={t(4, 0.7)} end={C_END} size={46} color={C.red} center={false}>
        still above the line
      </Label>
      <Stage>
        <Cross x={RX + 650} y={360} start={t(4, 0.8)} end={C_END} />
      </Stage>
      {/* D */}
      {TC(110, 190, C_END, D_END, 'D · 160')}
      <Eq x={RX} y={240} start={t(5, 0.3)} end={D_END} tex={`200 - 40 = 160`} color={C.red} size={64} />
      <Label x={RX} y={350} start={t(5, 0.55)} end={D_END} size={44} color={C.ink} center={false}>
        200 = sale boxes only
      </Label>
      <Stage>
        <Cross x={RX + 650} y={270} start={t(5, 0.75)} end={D_END} />
      </Stage>
      {/* bonus */}
      <Chip x={110} y={190} start={D_END} color={C.red} size={50}>
        One more trap
      </Chip>
      <Eq x={110} y={300} start={t(6, 0.1)} tex={`50\\% \\text{ up, then } 20\\% \\text{ off}`} size={60} />
      <Eq x={110} y={410} start={t(6, 0.3)} tex={`\\neq`} size={64} color={C.red} />
      <Label x={230} y={410} start={t(6, 0.3)} strike={t(6, 0.45)} size={60} color={C.ink} center={false}>
        30% up
      </Label>
      <Chip x={110} y={560} start={t(6, 0.65)} color={FULL} size={52}>
        $120 is $20 above cost
      </Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Chip x={960} y={200} start={0} color={FULL} center size={60}>
        Markup: 60% above cost
      </Chip>
      <Chip x={960} y={310} start={t(0, 0.5)} color={SALE} center size={60}>
        Sale: 25% off the marked price
      </Chip>
      <Chip x={960} y={450} start={t(1, 0.05)} color={FULL} center size={56}>
        30 boxes at full price
      </Chip>
      <Chip x={960} y={570} start={t(1, 0.4)} color={C.ink} center size={56}>
        profit = 30% of cost
      </Chip>
      <Chip x={960} y={690} start={t(1, 0.75)} color={SALE} center size={58}>
        How many sale boxes?
      </Chip>
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const L3 = t(3);
  const L5 = t(5);
  const ans = t(4, 0.9);
  const RX = 1090;
  const RB = 1100;
  return (
    <>
      <Ladder
        x={150}
        start={0}
        end={L3}
        ticks={[
          { v: 100, label: 'cost $100', color: GREY, at: t(0, 0.1) },
          { v: 160, label: 'marked $160', color: FULL, at: t(0, 0.7) },
          { v: 120, label: 'sale $120', color: SALE, at: t(1, 0.7) },
        ]}
      />
      <Stage>
        <ProfitBar x={720} v0={100} v1={160} color={FULL} start={t(2, 0.05)} end={L3} />
        <ProfitBar x={810} v0={100} v1={120} color={SALE} start={t(2, 0.3)} end={L3} />
      </Stage>
      <Label x={752} y={LY(160) - 66} start={t(2, 0.15)} end={L3} size={44} color={FULL}>
        $60
      </Label>
      <Label x={842} y={LY(120) - 66} start={t(2, 0.4)} end={L3} size={44} color={SALE}>
        $20
      </Label>
      <Eq x={RX} y={180} start={t(0, 0.5)} end={L3} tex={`100 + 60 = ${fc('160')}`} />
      <Eq x={RX} y={265} start={t(1, 0.1)} end={L3} tex={`25\\% \\text{ of } 160 = 40`} />
      <Eq x={RX} y={350} start={t(1, 0.55)} end={L3} tex={`160 - 40 = ${sc('120')}`} />
      <Eq x={RX} y={455} start={t(2, 0.1)} end={L3} tex={`160 - 100 = ${fc('60')}`} />
      <Eq x={RX} y={540} start={t(2, 0.35)} end={L3} tex={`120 - 100 = ${sc('20')}`} />
      <Eq x={RX} y={645} start={t(2, 0.65)} end={L3} tex={`30\\% \\text{ of } 100 = 30`} />
      {/* L3-L4: balance line */}
      <Balance
        x0={110}
        y0={760}
        s={7}
        line={30}
        full={60}
        sale={20}
        t={{ line: L3 - 20, full: L3 - 20, sale: L3 - 10, above: t(3, 0.1), below: t(4, 0.1) }}
        lab={{ line: 'goal line: 30', full: '$60', sale: '$20', above: '30 above', below: '10 below' }}
        end={L5}
      />
      <Eq x={RB} y={200} start={t(3, 0.3)} end={L5} tex={`60 - 30 = ${fc('30')}`} />
      <Eq x={RB} y={290} start={t(3, 0.65)} end={L5} tex={`30 \\times 30 = 900`} />
      <Eq x={RB} y={420} start={t(4, 0.1)} end={L5} tex={`30 - 20 = ${sc('10')}`} />
      <Eq x={RB} y={510} start={t(4, 0.4)} end={L5} tex={`900 \\div 10 = 90`} />
      {f >= ans - 20 && f < L5 && <Confetti x={1450} y={660} start={ans} seed={11} />}
      <Win a={ans - 8} b={L5}>
        <Badge x={1450} y={690} start={8} text="90 sale boxes" />
      </Win>
      {/* L5-L6: check */}
      <Eq x={300} y={240} start={L5} tex={`30 \\times 60 + 90 \\times 20 = 3{,}600`} size={64} />
      <Eq x={300} y={380} start={t(6, 0.1)} tex={`(30 + 90) \\times 100 = 12{,}000`} size={64} />
      <Eq x={300} y={520} start={t(6, 0.55)} tex={`\\dfrac{3{,}600}{12{,}000} = 30\\%`} size={70} />
      <Check x={1000} y={540} start={t(6, 0.8)}>
        goal met
      </Check>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const card = (txt: React.ReactNode, a: number, b: number) => (
    <Win a={a} b={b}>
      <div style={{ position: 'absolute', left: 160, top: 170, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 44px', fontSize: 58, fontWeight: 800, lineHeight: 1.3, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{txt}</div>
    </Win>
  );
  return (
    <>
      {card(<>Pick an easy cost, $100. Find each box&apos;s profit.</>, 0, t(1))}
      <Win a={t(0, 0.3)} b={t(1)}>
        <Stage>
          <Gift x={960} y={600} s={200} color={GREY} />
        </Stage>
      </Win>
      <Chip x={960} y={740} start={t(0, 0.4)} end={t(1)} color={GREY} center size={52}>
        cost = $100
      </Chip>
      {card('What full boxes put above the goal, sale boxes take back.', t(1), t(2))}
      <Balance x0={560} y0={790} s={7} line={30} full={60} sale={20} t={{ line: t(1, 0.1), full: t(1, 0.15), sale: t(1, 0.3), above: t(1, 0.45), below: t(1, 0.65) }} end={t(2)} w={800} />
      <SignOff start={at(scene, 2, 0.1)} text="Run the numbers!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-setup': Sol1Setup,
  'sol1-solve': Sol1Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): a gift box with a struck-through $150 tag and a SALE tag; no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Up 50%,', 'Then 20%', 'Off!']}>
    <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
      <Gift x={330} y={400} s={300} color={FULL} />
      <g transform="translate(50 50) rotate(-8)">
        <rect x={-10} y={-10} width={230} height={100} rx={20} fill="#fff" stroke={GREY} strokeWidth={6} />
        <text x={105} y={62} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={66} fill={C.ink}>
          $150
        </text>
        <line x1={0} y1={78} x2={210} y2={6} stroke={C.red} strokeWidth={12} strokeLinecap="round" />
      </g>
      <g transform="translate(340 60) rotate(6)">
        <rect x={0} y={0} width={300} height={100} rx={22} fill={SALE} />
        <text x={150} y={68} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill="#fff">
          SALE −20%
        </text>
      </g>
      <rect x={150} y={565} width={360} height={74} rx={37} fill={C.card} stroke={FULL} strokeWidth={6} />
      <text x={330} y={617} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={46} fill={FULL}>
        25% profit?
      </text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
// Mark is used by PromptCard
void Mark;
