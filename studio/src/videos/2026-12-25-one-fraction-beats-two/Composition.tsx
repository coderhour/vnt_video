import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { BAD, Cross, Eq, Lbl, Note, Pillx, QCard, Stage } from './parts';

export const SLUG = '2026-12-25-one-fraction-beats-two';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;

const PLUS = C.primary;
const MINUS = '#ff7a4d';
const XC = C.violet;
const GREY = '#e1e4ec';
const BASE = '#9aa1b2';
const NLY = 640;
const NX = (x: number) => 160 + 40 * x; // main number line
const VX = (x: number) => 160 + 26 * x; // variant number line

// ---------- maths (same numbers as verify.py) ----------
const g = (x: number) => 1 / (x - 10) + 1 / (x - 20) + 1 / (x - 30);
const SOL = Array.from({ length: 100 }, (_, i) => i + 1).filter((x) => ![10, 20, 30].includes(x) && g(x) < 0);
if (SOL.length !== 18) throw new Error('verify: expected 18 solutions');

// ---------- number line ----------
type Rule = { a: number; b: number; c: string; start: number; end?: number };
type Tint = { sx?: number; a: number; b: number; color: string; start: number; end?: number; sign?: string; op?: number };
type Band = { a: number; b: number; start: number; count?: string; color?: string; X?: (x: number) => number };
type Num = { x: number; t: string; start: number; color?: string; end?: number };

const Post: React.FC<{ px: number; label?: string; start: number; lblStart?: number }> = ({ px, label, start, lblStart }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  if (s <= 0) return null;
  return (
    <>
      <g transform={`translate(${px} ${NLY + 14}) scale(1 ${s})`}>
        <line x1={0} y1={0} x2={0} y2={-96} stroke={C.ink} strokeWidth={13} strokeLinecap="round" />
        <polygon points="0,-96 46,-80 0,-62" fill={C.amber} />
      </g>
      {label && <Lbl p={[px, NLY - 128]} size={52} opacity={ease(f, lblStart ?? start + 4, 10)}>{label}</Lbl>}
    </>
  );
};

const NumberLine: React.FC<{
  X?: (x: number) => number;
  max?: number;
  r?: number;
  posts?: { x: number; start: number; label?: string }[];
  cross?: (x: number) => number;
  rules?: Rule[];
  tints?: Tint[];
  bands?: Band[];
  nums?: Num[];
  endLabel?: { text: string; start: number; end?: number };
  opacity?: number;
}> = ({ X = NX, max = 40, r = 11, posts = [], cross, rules = [], tints = [], bands = [], nums = [], endLabel, opacity = 1 }) => {
  const f = useCurrentFrame();
  const isPost = (x: number) => posts.some((p) => p.x === x);
  const dots = Array.from({ length: max }, (_, i) => i + 1).filter((x) => !isPost(x));
  const last = X(max);
  return (
    <Stage>
      <g opacity={opacity}>
        {tints.map((t, i) => {
          const o = ease(f, t.start, 12) * (t.end === undefined ? 1 : fadeTo(f, t.end, 0, 10)) * (t.op ?? 0.2);
          if (o <= 0) return null;
          const x0 = Math.max(X(t.a - 0.5), X(0) - 4);
          const x1 = t.b >= max ? last + 60 : X(t.b + 0.5);
          const sg = ease(f, t.start, 12) * (t.end === undefined ? 1 : fadeTo(f, t.end, 0, 10));
          return (
            <g key={i}>
              <rect x={x0} y={NLY - 82} width={x1 - x0} height={112} rx={20} fill={t.color} opacity={o} />
              {t.sign && <Lbl p={[t.sx === undefined ? (x0 + x1) / 2 : X(t.sx), NLY - 118]} size={84} color={t.color} opacity={sg}>{t.sign}</Lbl>}
            </g>
          );
        })}
        <line x1={X(0)} y1={NLY} x2={last + 70} y2={NLY} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
        <polygon points={`${last + 90},${NLY} ${last + 62},${NLY - 18} ${last + 62},${NLY + 18}`} fill={C.muted} />
        {dots.map((x) => (
          <g key={x}>
            <circle cx={X(x)} cy={NLY} r={r} fill={BASE} />
            {rules.map((ru, i) => {
              if (x < ru.a || x > ru.b) return null;
              const o = ease(f, ru.start, 12) * (ru.end === undefined ? 1 : fadeTo(f, ru.end, 0, 10));
              return o > 0 ? <circle key={i} cx={X(x)} cy={NLY} r={r + (ru.c === XC ? 3 : 0)} fill={ru.c} opacity={o} /> : null;
            })}
          </g>
        ))}
        {posts.map((p, i) => {
          const cs = cross?.(p.x);
          const co = cs === undefined ? 0 : ease(f, Math.max(cs, p.start + 10), 12);
          return (
            <g key={i}>
              <Post px={X(p.x)} label={p.label} start={p.start} />
              {co > 0 && (
                <g opacity={co}>
                  <circle cx={X(p.x)} cy={NLY + 58} r={20} fill={C.card} stroke={C.ink} strokeWidth={6} />
                  <g strokeWidth={6}><line x1={X(p.x) - 10} y1={NLY + 48} x2={X(p.x) + 10} y2={NLY + 68} stroke={BAD} strokeLinecap="round" /><line x1={X(p.x) + 10} y1={NLY + 48} x2={X(p.x) - 10} y2={NLY + 68} stroke={BAD} strokeLinecap="round" /></g>
                </g>
              )}
            </g>
          );
        })}
        {endLabel && ease(f, endLabel.start, 10) > 0 && <Lbl p={[last + 30, NLY + 70]} size={48} color={C.muted} opacity={ease(f, endLabel.start, 10) * (endLabel.end === undefined ? 1 : fadeTo(f, endLabel.end, 0, 10))}>{endLabel.text}</Lbl>}
        {nums.map((n, i) => (
          <Lbl key={i} p={[X(n.x), NLY + 64]} size={48} color={n.color ?? C.ink} opacity={ease(f, n.start, 10) * (n.end === undefined ? 1 : fadeTo(f, n.end, 0, 10))}>{n.t}</Lbl>
        ))}
        {bands.map((b, i) => {
          const BX = b.X ?? X;
          const p = ease(f, b.start, 16);
          if (p <= 0) return null;
          const x0 = BX(b.a) - 16;
          const x1 = BX(b.b) + 16;
          return (
            <g key={i} opacity={p}>
              <rect x={x0} y={NLY + 100} width={(x1 - x0) * p} height={26} rx={13} fill={b.color ?? XC} />
              {b.count && <Lbl p={[(x0 + x1) / 2, NLY + 168]} size={68} color={b.color ?? XC}>{b.count}</Lbl>}
            </g>
          );
        })}
      </g>
    </Stage>
  );
};

/** The violet "x" token: its x-position (in px) is given per frame by `px`. */
const Token: React.FC<{ px: number; start: number; end?: number; label?: string; y?: number; auto?: boolean }> = ({ px, start, end, label, y = NLY - 62, auto }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (o <= 0) return null;
  return (
    <Stage>
      <g opacity={o}>
        <polygon points={`${px},${NLY - 22} ${px - 16},${y + 20} ${px + 16},${y + 20}`} fill={XC} />
        <circle cx={px} cy={y} r={30} fill={XC} />
        <text x={px} y={y + 2} fill="#fff" fontSize={40} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fontFamily="Nunito, sans-serif">x</text>
        {(label || auto) && <Lbl p={[px, y - 54]} size={50} color={XC}>{auto ? `x = ${Math.round((px - 160) / 40)}` : label}</Lbl>}
      </g>
    </Stage>
  );
};

const hop = (f: number, a: number, b: number, from: number, to: number) => from + (to - from) * ease(f, a, Math.max(6, b - a));

// ---------- tug-of-war bars ----------
const BY = 370;
const KNOT = 960;
const Rope: React.FC<{ start: number; end?: number; kx?: number }> = ({ start, end, kx = 0 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (o <= 0) return null;
  return (
    <Stage>
      <g opacity={o}>
        <line x1={300} y1={BY + 28} x2={1620} y2={BY + 28} stroke={C.line} strokeWidth={10} strokeLinecap="round" />
        <circle cx={KNOT + kx} cy={BY + 28} r={24} fill={C.ink} />
      </g>
    </Stage>
  );
};

/** A bar of width w px (scale 1200 px per 1), starting at x0, growing out of the knot. */
const Bar: React.FC<{
  x0: number;
  w: number;
  color: string;
  start: number;
  end?: number;
  side: 'R' | 'L';
  tex?: string;
  label?: React.ReactNode;
  lblDy?: number;
  lblSize?: number;
  slideAt?: number;
  dx?: number;
  ghost?: boolean;
  noLabel?: boolean;
  h?: number;
}> = ({ x0, w, color, start, end, side, tex, label, lblDy = 0, lblSize = 54, slideAt, dx = 0, ghost, noLabel, h = 56 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  const o = end === undefined ? 1 : fadeTo(f, end, 0, 10);
  if (p <= 0 || o <= 0) return null;
  const sh = slideAt === undefined ? 0 : dx * ease(f, slideAt, 18);
  const wd = w * p;
  const left = (side === 'R' ? x0 : x0 + w - wd) + sh;
  return (
    <>
      <div style={{ position: 'absolute', left, top: BY, width: wd, height: h, borderRadius: 14, background: ghost ? 'transparent' : color, border: ghost ? `6px dashed ${color}` : undefined, boxSizing: 'border-box', opacity: o }} />
      {(tex || label) && !noLabel && (
        <div style={{ position: 'absolute', left: x0 + w / 2 - 150 + sh, width: 300, textAlign: 'center', top: BY - 140 + lblDy, opacity: o * ease(f, start + 6, 10), whiteSpace: 'nowrap', fontSize: lblSize, fontWeight: 900, color }}>
          {tex ? <Tex tex={tex} size={lblSize} color={color} /> : label}
        </div>
      )}
    </>
  );
};

/** The 1/4-against-1/6-and-1/16 picture of mid1 as a small card (scale 0.25 of the big bars). */
const MiniCard: React.FC<{ x: number; y: number; start: number; flip?: boolean; slideFrom?: number }> = ({ x, y, start, flip, slideFrom = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 18);
  if (p <= 0) return null;
  const k = 0.3; // px per 1200-scale px
  const kn = 190; // knot x inside the card
  const big = 300 * k;
  const a = 200 * k;
  const b = 75 * k;
  const big1 = flip ? MINUS : PLUS;
  const small1 = flip ? PLUS : MINUS;
  const s = flip ? 1 : -1; // direction of the two small bars from the knot
  const bar = (x0: number, w: number, c: string) => <rect x={x0} y={70} width={w} height={26} rx={7} fill={c} />;
  return (
    <div style={{ position: 'absolute', left: x + (1 - p) * slideFrom, top: y, width: 380, height: 160, borderRadius: 26, background: C.card, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', opacity: p }}>
      <svg width={380} height={160} viewBox="0 0 380 160">
        <text x={190} y={46} fill={C.muted} fontSize={34} fontWeight={800} textAnchor="middle" fontFamily="Nunito, sans-serif">x = {flip ? 26 : 14}</text>
        {bar(flip ? kn - big : kn, big, big1)}
        {s === -1 ? <>{bar(kn - a - b, b, small1)}{bar(kn - a, a, small1)}</> : <>{bar(kn, a, small1)}{bar(kn + a, b, small1)}</>}
        <circle cx={kn} cy={83} r={9} fill={C.ink} />
      </svg>
    </div>
  );
};

// ---------- small pieces ----------
const ChoiceRow: React.FC<{ y: number; x?: number; lit?: (i: number) => number; win?: number; strike?: number }> = ({ y, x = 110, lit = () => 99999, win, strike }) => {
  const f = useCurrentFrame();
  const items = ['9', '14', '17', '18', '19'];
  const sp = strike === undefined ? 0 : ease(f, strike, 14);
  const wp = win === undefined ? 0 : ease(f, win, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 26 }}>
      {items.map((c, i) => {
        const l = ease(f, lit(i), 8) * (1 - ease(f, lit(i) + 14, 14));
        const w = i === 3 ? wp : 0;
        return (
          <div key={i} style={{ position: 'relative', background: w > 0 ? 'rgba(33,196,93,0.18)' : C.card, borderRadius: 20, padding: '4px 28px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${w > 0 ? C.green : `rgba(123,97,255,${l})`}`, transform: `scale(${1 + 0.06 * Math.max(l, w)})`, opacity: i === 3 ? 1 : 1 - 0.4 * sp }}>
            <span style={{ color: C.muted, fontSize: 36, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const SUM = T`\dfrac{1}{x-10}+\dfrac{1}{x-20}+\dfrac{1}{x-30}`;
const POSTS3 = (s: (i: number) => number) => [10, 20, 30].map((x, i) => ({ x, start: s(i), label: String(x) }));
const NINE = (f: number, start: number) => (
  <div style={{ position: 'absolute', left: 1640, top: 128, background: C.card, borderRadius: 22, padding: '4px 26px', border: `5px solid ${XC}`, fontSize: 54, fontWeight: 900, color: XC, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>1–9: 9</div>
);

const TwoSide: React.FC<{ left: string[]; right: string[]; start: number; end: number; lc: string; rc: string }> = ({ left, right, start, end, lc, rc }) => (
  <>
    <Rope start={start} end={end} />
    {left.map((t, i) => <Bar key={t} x0={KNOT - 210 * (i + 1)} w={210} color={lc} start={start + 4 + i * 5} end={end} side="L" label={t} lblDy={20} lblSize={46} h={80} />)}
    {right.map((t, i) => <Bar key={t} x0={KNOT + 210 * i} w={210} color={rc} start={start + 4 + i * 5} end={end} side="R" label={t} lblDy={20} lblSize={46} h={80} />)}
  </>
);

const Pillc: React.FC<{ x: number; y: number; start: number; end?: number; color: string; children: React.ReactNode; size?: number }> = ({ x, y, start, end, color, children, size = 52 }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : fadeTo(f, end, 0, 10);
  if (o <= 0) return null;
  return <div style={{ opacity: o }}><Pillx x={x} y={y} start={start} color={color} size={size}>{children}</Pillx></div>;
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardIn = pop(f, at(scene, 0, 0.25), 30);
  const x = ease(f, at(scene, 0, 0.75), 10);
  const cardOut = fadeTo(f, at(scene, 1, 0.0), 0, 10);
  return (
    <>
      <NumberLine posts={POSTS3(() => 0)} />
      <Eq x={420} y={95} tex={T`${SUM}<0`} start={0} size={64} />
      <div style={{ position: 'absolute', left: 780, top: 310, width: 360, height: 150, boxSizing: 'border-box', background: C.card, border: `9px solid ${BAD}`, borderRadius: 36, boxShadow: '0 10px 34px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: BAD, transform: `scale(${cardIn})`, opacity: cardIn > 0 ? cardOut : 0 }}>
        9?
        <svg viewBox="0 0 360 150" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: x }}>
          <line x1={110} y1={25} x2={110 + 140 * x} y2={25 + 100 * x} stroke={BAD} strokeWidth={10} strokeLinecap="round" />
          <line x1={250} y1={25} x2={250 - 140 * x} y2={25 + 100 * x} stroke={BAD} strokeWidth={10} strokeLinecap="round" />
        </svg>
      </div>
      <TwoSide left={['', '']} right={['']} start={at(scene, 1, 0.1)} end={99999} lc={C.muted} rc={C.muted} />
    </>
  );
};

const SumCard: React.FC<{ w?: number; start?: number; hl?: (i: number) => number; hlLt?: number; hlRange?: number }> = ({ w = 1700, hl = () => 99999, hlLt = 99999, hlRange = 99999 }) => (
  <QCard x={110} y={90} w={w} size={52}>
    <div>
      How many integers <Tex tex="x" size={54} /> with <Mark on={hlRange}><Tex tex={T`1\le x\le 100`} size={54} /></Mark> satisfy
    </div>
    <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
      <Mark on={hl(0)}><Tex tex={T`\dfrac{1}{x-10}`} size={56} /></Mark>
      <Tex tex="+" size={56} />
      <Mark on={hl(1)}><Tex tex={T`\dfrac{1}{x-20}`} size={56} /></Mark>
      <Tex tex="+" size={56} />
      <Mark on={hl(2)}><Tex tex={T`\dfrac{1}{x-30}`} size={56} /></Mark>
      <Mark on={hlLt}><Tex tex={T`<\,0`} size={56} /></Mark>
      <span style={{ fontSize: 52 }}>?</span>
    </div>
  </QCard>
);

const Question: SceneComponent = ({ scene }) => (
  <>
    <SumCard hl={(i) => at(scene, 0, 0.45 + i * 0.16)} hlRange={at(scene, 1, 0.35)} hlLt={at(scene, 1, 0.55)} />
    <ChoiceRow y={395} lit={(i) => at(scene, 1, 0.78 + i * 0.03)} />
    <NumberLine posts={POSTS3(() => 0)} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const note = (cx: number, p: number, k: number) => (
    <div key={p} style={{ position: 'absolute', left: cx - 230, top: 345, width: 460, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 2, 0.35 + k * 0.17)) }}>
      <Tex tex={T`x=${p}:\;\dfrac{1}{0}`} size={64} />
      <div style={{ position: 'absolute', left: '12%', top: '46%', height: 9, width: `${ease(f, at(scene, 2, 0.5 + k * 0.17), 12) * 76}%`, background: BAD, borderRadius: 5, transform: 'rotate(-10deg)' }} />
    </div>
  );
  return (
    <>
      <Eq x={420} y={95} tex={T`${SUM}<0`} start={0} size={60} />
      <Pillx x={1560} y={120} start={at(scene, 0, 0.2)} color={C.primary} size={54}>Hi!</Pillx>
      <Pillc x={190} y={270} start={at(scene, 1, 0.1)} end={at(scene, 2, 0)} color={XC} size={54}>sum &lt; 0 → negative</Pillc>
      <Pillc x={190 + 640} y={270} start={at(scene, 1, 0.6)} end={at(scene, 2, 0)} color={C.ink} size={54}>only the sign matters</Pillc>
      {[10, 20, 30].map((p, k) => note(560 + 400 * k, p, k))}
      <NumberLine posts={POSTS3(() => 0)} cross={(x) => at(scene, 2, 0.15 + (x / 10 - 1) * 0.17)} />
    </>
  );
};

const Try: SceneComponent = ({ scene }) => (
  <>
    <SumCard w={1290} />
    <ChoiceRow y={395} />
    <Countdown scene={scene} seconds={5} x={1660} y={500} tick={TICK} />
  </>
);

const Posts: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1, 0.1);
  const tkpx = hop(f, at(scene, 2, 0.48), at(scene, 2, 0.58), NX(14), NX(15));
  // minus side coral, plus side green; one post at a time, never overlaid
  const side = (s: number, e: number | undefined, m: [number, number, number], p: [number, number, number]) => [
    { a: m[0], b: m[1], sx: m[2], color: MINUS, start: s, end: e, sign: '−', op: 0.22 },
    { a: p[0], b: p[1], sx: p[2], color: PLUS, start: s, end: e, sign: '+', op: 0.22 },
  ];
  const tints = [
    ...side(t1, at(scene, 3, 0.18), [0.5, 9.5, 5], [10.5, 40, 25]),
    ...side(at(scene, 3, 0.3), at(scene, 3, 0.52), [0.5, 19.5, 6], [20.5, 40, 25]),
    ...side(at(scene, 3, 0.6), undefined, [0.5, 29.5, 25], [30.5, 40, 35]),
  ];
  const bar = (w: number, tex: string, s: number, e?: number) => <Bar x0={1000} w={w} color={PLUS} start={s} end={e} side="R" tex={tex} />;
  return (
    <>
      <NumberLine posts={POSTS3((i) => at(scene, 0, 0.35 + i * 0.2))} cross={() => 0} tints={tints} />
      <Eq x={600} y={100} tex={T`\dfrac{1}{x-10}`} start={t1} size={66} />
      {/* bars to scale: 1200 px per 1 */}
      {bar(300, T`\dfrac14`, at(scene, 2, 0.1), at(scene, 2, 0.5))}
      {bar(240, T`\dfrac15`, at(scene, 2, 0.55), at(scene, 3, 0.0))}
      <Pillc x={1400} y={260} start={at(scene, 2, 0.1)} end={at(scene, 2, 0.5)} color={XC} size={50}>4 steps</Pillc>
      <Pillc x={1400} y={260} start={at(scene, 2, 0.55)} end={at(scene, 3, 0.0)} color={XC} size={50}>5 steps</Pillc>
      <Token px={tkpx} start={at(scene, 2, 0.05)} auto />
      <Pillx x={1000} y={160} start={at(scene, 3, 0.1)} color={PLUS} size={54}>close → strong</Pillx>
      <Pillx x={1000} y={260} start={at(scene, 3, 0.4)} color={C.muted} size={54}>far → weak</Pillx>
    </>
  );
};

const Ends: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = (k: number) => 1 + 0.05 * Math.max(0, Math.sin((f - at(scene, 0, 0.55)) / 5 + k)) * ease(f, at(scene, 0, 0.5), 6) * fadeTo(f, at(scene, 1, 0), 0, 8);
  const names = [
    { a: 0.5, b: 9.5, t: 'below 10', k: 0 },
    { a: 10.5, b: 19.5, t: '10 to 20', k: 1 },
    { a: 20.5, b: 29.5, t: '20 to 30', k: 2 },
    { a: 30.5, b: 40, t: 'above 30', k: 3 },
  ];
  const zx = (a: number, b: number) => [Math.max(NX(a), NX(0)), b >= 40 ? NX(40) + 60 : NX(b)];
  const chips = (cx: number, s: string, c: string, st: number) =>
    [-70, 0, 70].map((d, i) => (
      <div key={i} style={{ position: 'absolute', left: cx + d - 32, top: 340 + (i === 1 ? -10 : 0), width: 64, height: 64, borderRadius: 32, background: c, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, st + i * 5) }}>{s}</div>
    ));
  return (
    <>
      <Stage>
        {names.map((n) => {
          const [x0, x1] = zx(n.a, n.b);
          const o = ease(f, at(scene, 0, 0.15 + n.k * 0.16), 12) * fadeTo(f, at(scene, 1, 0.0), 0.2, 10);
          const sc = n.k === 0 || n.k === 3 ? pulse(n.k) : 1;
          return (
            <g key={n.k} opacity={o} transform={`translate(${(x0 + x1) / 2} ${NLY - 160}) scale(${sc}) translate(${-(x0 + x1) / 2} ${-(NLY - 160)})`}>
              <rect x={x0 + 8} y={NLY - 120} width={x1 - x0 - 16} height={190} rx={22} fill="none" stroke={C.ink} strokeWidth={5} strokeDasharray="14 12" />
              <Lbl p={[(x0 + x1) / 2, NLY - 160]} size={50} opacity={fadeTo(f, at(scene, 1, 0.0), 0, 10)}>{n.t}</Lbl>
            </g>
          );
        })}
      </Stage>
      <NumberLine
        posts={POSTS3(() => 0)}
        cross={() => 0}
        rules={[
          { a: 1, b: 9, c: XC, start: at(scene, 2, 0.15) },
          { a: 31, b: 40, c: GREY, start: at(scene, 3, 0.5) },
        ]}
        tints={[{ a: 30.5, b: 40, color: C.muted, start: at(scene, 3, 0.5), op: 0.25 }]}
        bands={[{ a: 1, b: 9, start: at(scene, 2, 0.15), count: '9' }]}
        endLabel={{ text: '… 100', start: 0 }}
      />
      <Token px={NX(5)} start={at(scene, 1, 0.3)} end={at(scene, 2, 0.0)} label="x = 5" />
      <Token px={NX(35)} start={at(scene, 3, 0.12)} label="x = 35" />
      {chips(NX(5), '−', MINUS, at(scene, 1, 0.45)).map((c, i) => <div key={i} style={{ opacity: fadeTo(f, at(scene, 2, 0.0), 0, 10) }}>{c}</div>)}
      <Pillc x={560} y={330} start={at(scene, 1, 0.7)} end={at(scene, 2, 0.0)} color={C.green} size={54}>sum &lt; 0 ✓</Pillc>
      <div style={{ opacity: ease(f, at(scene, 3, 0.12), 10) }}>{chips(NX(35), '+', PLUS, at(scene, 3, 0.2))}</div>
      <Pillx x={1330} y={220} start={at(scene, 3, 0.35)} color={BAD} size={54}>sum &gt; 0 ✕</Pillx>
    </>
  );
};

const Mid1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // token: 15 (L1..L3), step to 16 (L3), 14 (L5..)
  let tpx = NX(15);
  if (f >= at(scene, 3, 0.0)) tpx = hop(f, at(scene, 3, 0.35), at(scene, 3, 0.5), NX(15), NX(16));
  if (f >= at(scene, 4, 0.0)) tpx = NX(16);
  if (f >= at(scene, 5, 0.0)) tpx = NX(14);
  const bars0 = at(scene, 1, 0.1);
  const cancel = at(scene, 2, 0.15);
  const l5 = at(scene, 5, 0.25);
  return (
    <>
      <NumberLine
        posts={POSTS3(() => 0)}
        cross={() => 0}
        tints={[{ a: 10.5, b: 19.5, color: XC, start: 0, op: 0.07 }]}
        rules={[
          { a: 15, b: 19, c: XC, start: at(scene, 4, 0.3) },
          { a: 11, b: 14, c: GREY, start: at(scene, 7, 0.2) },
        ]}
        bands={[{ a: 15, b: 19, start: at(scene, 4, 0.3), count: '5' }]}
        endLabel={{ text: '… 100', start: 0 }}
      />
      {NINE(f, 0)}
      <Token px={tpx} start={at(scene, 1, 0.1)} auto />
      {/* L0: teams, not to scale */}
      <TwoSide left={['post 20', 'post 30']} right={['post 10']} start={at(scene, 0, 0.3)} end={at(scene, 1, 0.05)} lc={MINUS} rc={PLUS} />
      {/* L1..L2: x = 15 */}
      <Rope start={bars0} end={at(scene, 3, 0.0)} />
      <Bar x0={KNOT} w={240} color={PLUS} start={bars0} end={cancel + 12} side="R" tex={T`\dfrac15`} />
      <Bar x0={KNOT - 240} w={240} color={MINUS} start={bars0 + 6} end={cancel + 12} side="L" tex={T`\dfrac15`} />
      <Bar x0={KNOT - 320} w={80} color={MINUS} start={bars0 + 12} end={at(scene, 3, 0.0)} side="L" tex={T`\dfrac1{15}`} slideAt={cancel + 6} dx={80} />
      <Eq x={600} y={92} tex={T`{\color{#0cc281}\dfrac15}\;{\color{#ff7a4d}-\dfrac15}\;{\color{#ff7a4d}-\dfrac1{15}}`} start={bars0} end={at(scene, 3, 0.0)} size={48} />
      <Pillc x={1100} y={250} start={at(scene, 2, 0.55)} end={at(scene, 3, 0.0)} color={C.green}>negative ✓</Pillc>
      {/* L3: arrows */}
      <Pillc x={140} y={230} start={at(scene, 3, 0.3)} end={at(scene, 4, 0.3)} color={PLUS} size={50}>away from 10: plus weaker</Pillc>
      <Pillc x={140} y={320} start={at(scene, 3, 0.55)} end={at(scene, 4, 0.3)} color={MINUS} size={50}>towards 20 and 30: minus stronger</Pillc>
      {/* L5: x = 14 */}
      <Rope start={l5} end={at(scene, 7, 0.1)} />
      <Bar x0={KNOT} w={300} color={PLUS} start={l5} end={at(scene, 7, 0.1)} side="R" tex={T`\dfrac14`} />
      <Bar x0={KNOT - 200} w={200} color={MINUS} start={l5 + 6} end={at(scene, 7, 0.1)} side="L" tex={T`\dfrac16`} />
      <Bar x0={KNOT - 275} w={75} color={MINUS} start={l5 + 10} end={at(scene, 7, 0.1)} side="L" tex={T`\dfrac1{16}`} />
      <Eq x={600} y={92} tex={T`{\color{#0cc281}\dfrac14}\;\text{vs}\;{\color{#ff7a4d}\dfrac16+\dfrac1{16}}`} start={l5} end={at(scene, 6, 0.05)} size={48} />
      {/* L6: working */}
      <Eq x={600} y={92} tex={T`\dfrac16+\dfrac1{12}=\dfrac2{12}+\dfrac1{12}=\dfrac3{12}=\dfrac14`} start={at(scene, 6, 0.08)} end={at(scene, 7, 0.0)} size={48} />
      <Bar x0={KNOT - 300} w={100} color={MINUS} start={at(scene, 6, 0.4)} end={at(scene, 7, 0.1)} side="L" tex={T`\dfrac1{12}`} ghost noLabel />
      <Pillc x={1250} y={300} start={at(scene, 6, 0.75)} end={at(scene, 7, 0.0)} color={BAD} size={50}>plus wins ✕</Pillc>
      <Pillc x={140} y={250} start={at(scene, 7, 0.05)} color={C.muted} size={52}>11 to 14 don't count</Pillc>
      <MiniCard x={1200} y={100} start={at(scene, 7, 0.2)} />
    </>
  );
};

const Mid2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  let tpx = NX(25);
  if (f >= at(scene, 3, 0.0)) tpx = hop(f, at(scene, 3, 0.3), at(scene, 3, 0.45), NX(25), NX(24));
  if (f >= at(scene, 4, 0.0)) tpx = NX(26);
  const b1 = at(scene, 1, 0.1);
  const cancel = at(scene, 2, 0.15);
  const l4 = at(scene, 4, 0.2);
  const aha = at(scene, 5, 0.25);
  const kx = -30 * ease(f, aha, 20);
  return (
    <>
      <NumberLine
        posts={POSTS3(() => 0)}
        cross={() => 0}
        tints={[{ a: 20.5, b: 29.5, color: XC, start: 0, op: 0.07 }]}
        rules={[
          { a: 21, b: 25, c: GREY, start: at(scene, 3, 0.55) },
          { a: 26, b: 29, c: XC, start: at(scene, 6, 0.3) },
        ]}
        bands={[{ a: 26, b: 29, start: at(scene, 6, 0.3), count: '4' }]}
        endLabel={{ text: '… 100', start: 0 }}
      />
      <div style={{ position: 'absolute', left: 1640, top: 128, background: C.card, borderRadius: 22, padding: '4px 22px', border: `5px solid ${XC}`, fontSize: 54, fontWeight: 900, color: XC, whiteSpace: 'nowrap', ...fadeUp(f, 0) }}>9 + 5</div>
      <Token px={tpx} start={b1} auto />
      <TwoSide left={['post 30']} right={['post 10', 'post 20']} start={at(scene, 0, 0.3)} end={at(scene, 1, 0.05)} lc={MINUS} rc={PLUS} />
      <Pillc x={1450} y={280} start={at(scene, 0, 0.6)} end={at(scene, 1, 0.05)} color={XC} size={54}>1 vs 2 ?</Pillc>
      {/* L1..L2 */}
      <Rope start={b1} end={at(scene, 3, 0.0)} />
      <Bar x0={KNOT} w={80} color={PLUS} start={b1} side="R" end={at(scene, 3, 0.0)} tex={T`\dfrac1{15}`} />
      <Bar x0={KNOT + 80} w={240} color={PLUS} start={b1 + 6} end={cancel + 12} side="R" tex={T`\dfrac15`} />
      <Bar x0={KNOT - 240} w={240} color={MINUS} start={b1 + 12} end={cancel + 12} side="L" tex={T`\dfrac15`} />
      <Eq x={600} y={92} tex={T`{\color{#0cc281}\dfrac1{15}}\;{\color{#0cc281}+\dfrac15}\;{\color{#ff7a4d}-\dfrac15}`} start={b1} end={at(scene, 3, 0.0)} size={48} />
      <Pillc x={1200} y={250} start={at(scene, 2, 0.55)} end={at(scene, 3, 0.0)} color={BAD}>positive ✕</Pillc>
      {/* L3 */}
      <Pillc x={140} y={230} start={at(scene, 3, 0.3)} end={at(scene, 4, 0.3)} color={PLUS} size={50}>nearer 10 and 20: plus stronger</Pillc>
      <Pillc x={140} y={320} start={at(scene, 3, 0.55)} end={at(scene, 4, 0.3)} color={MINUS} size={50}>further from 30: minus weaker</Pillc>
      {/* L4..L5: x = 26 */}
      <Rope start={l4} kx={kx} />
      <Bar x0={KNOT} w={75} color={PLUS} start={l4} side="R" tex={T`\dfrac1{16}`} />
      <Bar x0={KNOT + 75} w={200} color={PLUS} start={l4 + 6} side="R" tex={T`\dfrac16`} />
      <Bar x0={KNOT - 300} w={300} color={MINUS} start={l4 + 10} side="L" tex={T`\dfrac14`} slideAt={aha} dx={-30} />
      <Eq x={600} y={92} tex={T`{\color{#0cc281}\dfrac1{16}+\dfrac16}\;\text{vs}\;{\color{#ff7a4d}\dfrac14}`} start={l4} size={48} />
      <MiniCard x={1200} y={100} start={at(scene, 4, 0.45)} flip slideFrom={-300} />
      <Pillc x={110} y={190} start={aha + 8} color={MINUS} size={56}>one beats two</Pillc>
      <Pillc x={110} y={295} start={aha + 24} color={C.green} size={54}>sum &lt; 0 ✓</Pillc>
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chime = at(scene, 0, 0.9);
  const win = at(scene, 0, 0.78);
  return (
    <>
      <NumberLine
        posts={POSTS3(() => 0)}
        cross={() => 0}
        rules={[
          { a: 1, b: 9, c: XC, start: 0 },
          { a: 15, b: 19, c: XC, start: 0 },
          { a: 26, b: 29, c: XC, start: 0 },
        ]}
        bands={[
          { a: 1, b: 9, start: 4, count: '9' },
          { a: 15, b: 19, start: 10, count: '5' },
          { a: 26, b: 29, start: 16, count: '4' },
        ]}
        endLabel={{ text: '… 100', start: 0 }}
      />
      <div style={{ position: 'absolute', left: 110, top: 150, whiteSpace: 'nowrap' }}>
        <Eq x={0} y={0} tex={T`9+5+4`} start={at(scene, 0, 0.1)} size={110} />
        <Eq x={620} y={0} tex={T`=18`} start={win} size={110} />
      </div>
      <ChoiceRow y={340} x={110} win={win} />
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <div style={{ position: 'absolute', left: 1300, top: 170, background: C.green, color: '#fff', borderRadius: 70, padding: '10px 50px', fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, chime, 30)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>D · 18</div>
      <Confetti x={1500} y={240} start={chime} seed={5} />
    </>
  );
};

const THALF = (t: number) => 960 + 50 * t;
const Join: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nl = fadeTo(f, at(scene, 2, 0.0), 0, 12);
  const sw = ease(f, at(scene, 0, 0.55), 14);
  const lab = (p: number, a: string, b: string) => (
    <>
      <Lbl p={[NX(p), NLY - 128]} size={52} opacity={1 - sw}>{a}</Lbl>
      <Lbl p={[NX(p), NLY - 128]} size={52} color={XC} opacity={sw}>{b}</Lbl>
    </>
  );
  return (
    <>
      <div style={{ opacity: nl }}>
        <NumberLine posts={POSTS3(() => 0).map((p) => ({ ...p, label: undefined }))} cross={() => 0} endLabel={{ text: '… 100', start: 0, end: at(scene, 0, 0.55) }} />
        <Stage>{lab(10, '10', '−10')}{lab(20, '20', '0')}{lab(30, '30', '10')}</Stage>
      </div>
      <Eq x={110} y={110} tex={T`t=x-20`} start={at(scene, 1, 0.1)} size={58} />
      <Eq x={560} y={95} tex={T`\dfrac1{t+10}+\dfrac1t+\dfrac1{t-10}`} start={at(scene, 1, 0.45)} size={58} />
      <Eq x={110} y={250} tex={T`\dfrac{(t-10)+(t+10)}{(t+10)(t-10)}`} start={at(scene, 2, 0.1)} end={at(scene, 2, 0.45)} size={56} />
      <Eq x={110} y={250} tex={T`\dfrac{(t\cancel{-10})+(t\cancel{+10})}{(t+10)(t-10)}=\dfrac{2t}{t^2-100}`} start={at(scene, 2, 0.45)} size={56} />
      <Eq x={110} y={420} tex={T`\dfrac{2t}{t^2-100}+\dfrac1t=\dfrac{2t\cdot t+(t^2-100)}{t(t^2-100)}`} start={at(scene, 3, 0.1)} end={at(scene, 3, 0.5)} size={56} />
      <Eq x={110} y={420} tex={T`\dfrac{2t}{t^2-100}+\dfrac1t=\dfrac{2t^2+t^2-100}{t(t^2-100)}`} start={at(scene, 3, 0.5)} size={56} />
      <Eq x={140} y={610} tex={T`\dfrac{3t^2-100}{t(t^2-100)}`} start={at(scene, 4, 0.1)} size={60} box={C.green} />
    </>
  );
};

const Signs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R = 288.5; // t = ±5.77 (never printed)
  const spots = [-500, -R, 0, R, 500];
  const owner = [2, 0, 1, 0, 2]; // which factor box flips at each spot
  const farLeft = [1, -1, 1]; // signs of 3t²−100, t, t²−100 for t < −10
  const chipX = { a: 110, b: 560, c: 1010 };
  const L4 = at(scene, 4, 0.0);
  const chipsOn = (s: number, e: number) => ease(f, s, 12) * (1 - ease(f, e, 10));
  const blinkAt = (i: number) => at(scene, 4, 0.34 + i * 0.12) + 10; // peak of the blink = the flip
  const blink = (i: number) => Math.max(0, 1 - Math.abs(f - blinkAt(i)) / 14);
  const chip = (x: number, tex: string, k: number) => {
    const s0 = at(scene, 0, 0.15 + k * 0.2);
    const o = f < L4 ? chipsOn(s0, at(scene, 2, 0.0)) : ease(f, L4, 12) * fadeTo(f, at(scene, 6, 0.0), 0, 10);
    const hl = Math.max(...owner.map((w, i) => (w === k ? blink(i) : 0)));
    const flips = owner.filter((w, i) => w === k && f >= blinkAt(i)).length;
    const plus = farLeft[k] * (-1) ** flips > 0;
    return (
      <div key={k} style={{ position: 'absolute', left: x, top: 270, background: C.card, border: `6px solid ${XC}`, borderRadius: 26, padding: '8px 28px', whiteSpace: 'nowrap', opacity: o, transform: `scale(${1 + 0.08 * hl})`, boxShadow: `0 0 0 ${14 * hl}px rgba(123,97,255,0.35)` }}>
        <Tex tex={tex} size={56} />
        <div style={{ position: 'absolute', left: '50%', marginLeft: -32, top: '100%', marginTop: 20, width: 64, height: 64, borderRadius: 32, background: plus ? PLUS : MINUS, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L4 + k * 5, 10) * fadeTo(f, at(scene, 5, 0.0), 0, 10) }}>{plus ? '+' : '−'}</div>
      </div>
    );
  };
  const stripSigns = ['−', '+', '−', '+', '−', '+'];
  const bounds = [160, THALF(-10), THALF(-R / 50), THALF(0), THALF(R / 50), THALF(10), 1760];
  const strip = bounds.slice(0, 6).map((b0, i) => {
    const s = at(scene, 4, 0.3 + i * 0.12);
    const p = ease(f, s, 12);
    return { x0: b0, x1: bounds[i + 1], p, sg: stripSigns[i], i };
  });
  const addTo = at(scene, 5, 0.1);
  const names = ['1–9', '', '15–19', '', '26–29', ''];
  const counts = ['9', '', '5', '', '4', ''];
  return (
    <>
      <Eq x={640} y={56} tex={T`\dfrac{3t^2-100}{t(t^2-100)}`} start={0} size={48} box={C.green} />
      {chip(chipX.a, T`3t^2-100`, 0)}
      {chip(chipX.b, T`t`, 1)}
      {chip(chipX.c, T`t^2-100`, 2)}
      <Eq x={110} y={270} tex={T`3t^2-100=0\;\to\;t^2=\dfrac{100}{3}`} start={at(scene, 2, 0.1)} end={L4} size={48} />
      <Eq x={1000} y={270} tex={T`\underbrace{25}_{5^2}<\dfrac{100}{3}<\underbrace{36}_{6^2}`} start={at(scene, 2, 0.55)} end={L4} size={48} />
      {/* t-line */}
      <Stage>
        <line x1={160} y1={NLY} x2={1760} y2={NLY} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
        <polygon points={`1790,${NLY} 1762,${NLY - 18} 1762,${NLY + 18}`} fill={C.muted} />
        <polygon points={`130,${NLY} 158,${NLY - 18} 158,${NLY + 18}`} fill={C.muted} />
        {[-10, 0, 10].map((t, i) => {
          const o = ease(f, at(scene, 1, 0.25 + i * 0.12), 12);
          return o > 0 ? (
            <g key={t} opacity={o}>
              <line x1={THALF(t)} y1={NLY + 14} x2={THALF(t)} y2={NLY - 96} stroke={C.ink} strokeWidth={13} strokeLinecap="round" />
              <polygon points={`${THALF(t)},${NLY - 96} ${THALF(t) + 46},${NLY - 80} ${THALF(t)},${NLY - 62}`} fill={C.amber} />
              <Lbl p={[THALF(t), NLY - 128]} size={52}>{String(t).replace('-', '−')}</Lbl>
            </g>
          ) : null;
        })}
        {[-R, R].map((d, i) => {
          const o = ease(f, at(scene, 3, 0.2 + i * 0.3), 12);
          return o > 0 ? <line key={d} x1={960 + d} y1={NLY - 40} x2={960 + d} y2={NLY + 40} stroke={XC} strokeWidth={12} strokeLinecap="round" opacity={o} /> : null;
        })}
        {/* sign strip */}
        {strip.map((s) => (
          <g key={s.i} opacity={s.p}>
            <rect x={s.x0 + 6} y={NLY + 70} width={(s.x1 - s.x0 - 12) * s.p} height={64} rx={16} fill={s.sg === '−' ? MINUS : PLUS} opacity={0.9} />
            <Lbl p={[(s.x0 + s.x1) / 2, NLY + 102]} size={60} color="#fff">{s.sg}</Lbl>
          </g>
        ))}
        {/* spot markers on L4 */}
        {spots.map((d, i) => (blink(i) > 0 ? <circle key={i} cx={960 + d} cy={NLY} r={20 + 16 * blink(i)} fill="none" stroke={XC} strokeWidth={8} opacity={blink(i)} /> : null))}
        {/* L5 names */}
        {strip.map((s, i) => {
          if (!names[i]) return null;
          const o = ease(f, addTo + i * 6, 12);
          return (
            <g key={i} opacity={o}>
              <Lbl p={[(s.x0 + s.x1) / 2, NLY + 168]} size={50} color={XC}>{`${names[i]}  ·  ${counts[i]}`}</Lbl>
            </g>
          );
        })}
      </Stage>
      <Note x={1248 - 280} y={700} w={560} start={at(scene, 3, 0.2)} end={L4} size={48} color={XC}><div style={{ textAlign: 'center' }}>between 5 and 6</div></Note>
      <Note x={671 - 280} y={700} w={560} start={at(scene, 3, 0.5)} end={L4} size={48} color={XC}><div style={{ textAlign: 'center' }}>between −6 and −5</div></Note>
      <Pillx x={1100} y={120} start={at(scene, 5, 0.55)} color={C.green} size={64}>9 + 5 + 4 = 18</Pillx>
      <Note x={110} y={320} w={760} start={at(scene, 6, 0.1)} size={46} card>
        <b style={{ color: PLUS }}>Tug-of-war:</b> test a few numbers
      </Note>
      <Note x={950} y={320} w={800} start={at(scene, 6, 0.5)} size={46} card>
        <b style={{ color: XC }}>One fraction:</b> every sign change at once
      </Note>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; start: number; tag: string; children: React.ReactNode }> = ({ x, y, start, tag, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 820, height: 320, boxSizing: 'border-box', background: C.card, border: `7px solid ${BAD}`, borderRadius: 30, padding: '12px 34px', boxShadow: '0 8px 28px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      <div style={{ fontSize: 46, fontWeight: 900, color: BAD }}>{tag}</div>
      <div style={{ marginTop: 6, fontSize: 42, fontWeight: 800, lineHeight: 1.25, display: 'flex', alignItems: 'center', gap: 40 }}>{children}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const strike = (s: number) => <div style={{ position: 'absolute', left: '2%', top: '50%', height: 9, width: `${ease(f, s, 14) * 96}%`, background: BAD, borderRadius: 5, transform: 'rotate(-8deg)' }} />;
  const col: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: 4 };
  return (
    <>
      <ChoiceRow y={85} x={420} win={0} />
      <TrapCard x={90} y={185} start={at(scene, 0, 0.1)} tag="A · 9">
        <div style={col}>
          <Tex tex={T`\text{only }1\text{–}9`} size={60} />
          <div style={{ color: BAD, fontSize: 42 }}>missing: 15–19 and 26–29</div>
        </div>
      </TrapCard>
      <TrapCard x={1010} y={185} start={at(scene, 1, 0.1)} tag="B · 14">
        <div style={col}>
          <Tex tex={T`9+5=14`} size={60} />
          <div style={{ color: BAD, fontSize: 42 }}>26–29 missing</div>
        </div>
        <div style={{ ...col, gap: 14 }}>
          <div style={{ color: C.muted, fontSize: 38 }}>at 26:</div>
          <Tex tex={T`\dfrac1{16}+\dfrac16<\dfrac14`} size={48} />
        </div>
      </TrapCard>
      <TrapCard x={90} y={515} start={at(scene, 2, 0.1)} tag="C · 17">
        <div style={col}>
          <Tex tex={T`9+4+4=17`} size={48} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 42, color: C.muted }}>forgot <Tex tex={T`{\color{#ef4343}-\dfrac1{15}}`} size={48} /></div>
        </div>
        <Tex tex={T`\dfrac15-\dfrac15=0\;?`} size={48} />
      </TrapCard>
      <TrapCard x={1010} y={515} start={at(scene, 3, 0.1)} tag="E · 19">
        <Tex tex={T`18+1=19`} size={56} />
        <div style={{ position: 'relative' }}>
          <Tex tex={T`x=10:\;\dfrac{1}{0}`} size={56} />
          {strike(at(scene, 3, 0.6))}
        </div>
      </TrapCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 250, top: 100, background: C.card, border: `6px solid ${C.line}`, borderRadius: 34, padding: '10px 60px', boxShadow: '0 8px 28px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.15)) }}>
        <Tex tex={T`\dfrac{1}{x-10}+\dfrac{{\color{#7b61ff}2}}{x-40}`} size={84} />
        <span style={{ fontSize: 84, fontWeight: 600, marginLeft: 16 }}>
          <Mark on={at(scene, 1, 0.5)}>&gt; 0</Mark>
        </span>
      </div>
      <div style={{ position: 'absolute', left: 250, top: 370, fontSize: 60, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 1, 0.1)) }}>
        integers <Tex tex="x" size={60} />, <Mark on={at(scene, 1, 0.3)}><Tex tex={T`1\le x\le 60`} size={60} /></Mark>
      </div>
      <NumberLine X={VX} max={60} r={7} posts={[{ x: 10, start: 0, label: '10' }, { x: 40, start: 0, label: '40' }]} cross={() => 0} nums={[{ x: 1, t: '1', start: 0 }, { x: 60, t: '60', start: 0 }]} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={130} w={1160} size={54}>
      <div><Tex tex={T`\dfrac{1}{x-10}+\dfrac{2}{x-40}>0`} size={80} /></div>
      <div style={{ marginTop: 8 }}>integers <Tex tex="x" size={56} />, <Tex tex={T`1\le x\le 60`} size={60} /></div>
    </QCard>
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chime = at(scene, 4, 0.92);
  const l1 = at(scene, 1, 0.3);
  return (
    <>
      <NumberLine
        X={VX}
        max={60}
        r={7}
        posts={[{ x: 10, start: 0, label: '10' }, { x: 40, start: 0, label: '40' }]}
        cross={(x) => (x === 10 || x === 40 ? 99999 : 99999)}
        tints={[
          { a: 0.5, b: 9.5, color: C.muted, start: at(scene, 0, 0.12), op: 0.2, sign: '− −' },
          { a: 40.5, b: 60, color: PLUS, start: at(scene, 0, 0.4), op: 0.2, sign: '+ +' },
        ]}
        rules={[
          { a: 41, b: 60, c: XC, start: at(scene, 0, 0.7) },
          { a: 21, b: 39, c: GREY, start: at(scene, 3, 0.15) },
          { a: 11, b: 19, c: XC, start: at(scene, 3, 0.55) },
        ]}
        bands={[
          { a: 41, b: 60, start: at(scene, 0, 0.7), count: '20' },
          { a: 11, b: 19, start: at(scene, 3, 0.55), count: '9' },
        ]}
        nums={[{ x: 1, t: '1', start: 0 }, { x: 60, t: '60', start: 0 }]}
      />
      <Eq x={1100} y={110} tex={T`60-40=20`} start={at(scene, 0, 0.8)} end={l1} size={60} />
      {/* open circle at 20 */}
      <Stage>
        {ease(f, at(scene, 2, 0.3), 12) > 0 && (
          <g opacity={ease(f, at(scene, 2, 0.3), 12)}>
            <circle cx={VX(20)} cy={NLY} r={17} fill={C.card} stroke={C.ink} strokeWidth={6} />
            <Cross p={[VX(20), NLY]} opacity={1} size={22} />
          </g>
        )}
      </Stage>
      <Token px={VX(20)} start={l1} end={at(scene, 3, 0.1)} label="x = 20" />
      <Rope start={l1} end={at(scene, 3, 0.1)} />
      <Bar x0={KNOT} w={120} color={PLUS} start={l1} end={at(scene, 3, 0.1)} side="R" tex={T`\dfrac1{10}`} />
      <Bar x0={KNOT - 120} w={120} color={MINUS} start={l1 + 8} end={at(scene, 3, 0.1)} side="L" tex={T`\dfrac2{20}`} />
      <Eq x={330} y={110} tex={T`{\color{#0cc281}\dfrac1{10}}\;\text{vs}\;{\color{#ff7a4d}\dfrac2{20}=\dfrac1{10}}`} start={l1} end={at(scene, 3, 0.1)} size={60} />
      <Pillc x={1260} y={300} start={at(scene, 1, 0.75)} end={at(scene, 3, 0.1)} color={XC} size={56}>tie</Pillc>
      <Pillc x={140} y={300} start={at(scene, 2, 0.15)} end={at(scene, 3, 0.1)} color={BAD} size={52}>sum = 0, not &gt; 0 ✕</Pillc>
      <Eq x={110} y={330} tex={T`20+9=29`} start={at(scene, 4, 0.2)} size={96} />
      <Answer x={1620} y={250} value="29" start={chime} chime={CHIME} />
      <Confetti x={1620} y={230} start={chime} seed={9} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R = 5.77;
  const bounds = [0.5, 10, 20 - R, 20, 20 + R, 30, 40.4];
  const sg = ['−', '+', '−', '+', '−', '+'];
  const label = (x: number, y: number, t: string, c: string, s: number) => <Lbl p={[x, y]} size={48} color={c} opacity={ease(f, s, 12)}>{t}</Lbl>;
  return (
    <>
      <Stage>
        {bounds.slice(0, 6).map((b0, i) => {
          const p = ease(f, at(scene, 1, 0.05 + i * 0.15), 12);
          if (p <= 0) return null;
          const x0 = NX(b0);
          const x1 = NX(bounds[i + 1]);
          return (
            <g key={i} opacity={p}>
              <rect x={x0 + 4} y={NLY - 82} width={x1 - x0 - 8} height={112} rx={18} fill={sg[i] === '−' ? MINUS : PLUS} opacity={0.3} />
              <Lbl p={[(x0 + x1) / 2, NLY - 120]} size={76} color={sg[i] === '−' ? MINUS : PLUS}>{sg[i]}</Lbl>
            </g>
          );
        })}
      </Stage>
      <NumberLine posts={POSTS3(() => 0).map((p) => ({ ...p, label: undefined }))} cross={() => 0} endLabel={{ text: '… 100', start: 0 }} />
      <Stage>
        {[10, 20, 30].map((x) => (
          <g key={x} opacity={ease(f, at(scene, 0, 0.15), 12)}>
            <Lbl p={[NX(x), NLY - 200]} size={48} color={BAD}>bottom = 0</Lbl>
          </g>
        ))}
        {[20 - R, 20 + R].map((x, i) => (
          <g key={x} opacity={ease(f, at(scene, 0, 0.55 + i * 0.15), 12)}>
            <line x1={NX(x)} y1={NLY - 36} x2={NX(x)} y2={NLY + 36} stroke={XC} strokeWidth={12} strokeLinecap="round" />
          </g>
        ))}
        {label(NX(20 - R), NLY + 108, 'sum = 0', XC, at(scene, 0, 0.55))}
        {label(NX(20 + R), NLY + 108, 'sum = 0', XC, at(scene, 0, 0.7))}
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try,
  'sol1-posts': Posts,
  'sol1-ends': Ends,
  'sol1-mid1': Mid1,
  'sol1-mid2': Mid2,
  'sol1-total': Total,
  'sol2-join': Join,
  'sol2-signs': Signs,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a tug-of-war rope over the number line with its three posts. Two green "+" blocks pull right, one coral "−" block pulls left, all the same size, knot between them. No count, no zones coloured.
export const Thumb: React.FC = () => {
  const block = (x: number, w: number, c: string, t: string) => (
    <g key={x}>
      <rect x={x} y={150} width={w} height={150} rx={26} fill={c} />
      <text x={x + w / 2} y={228} fill="#fff" fontSize={120} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fontFamily="Nunito, sans-serif">{t}</text>
    </g>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: BAD }}>Minus</span>, <span key="b">Wins?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 700 }}>
        <svg viewBox="0 0 660 700" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <line x1={20} y1={225} x2={640} y2={225} stroke={C.line} strokeWidth={16} strokeLinecap="round" />
          {block(20, 190, MINUS, '−')}
          {block(256, 190, PLUS, '+')}
          {block(452, 190, PLUS, '+')}
          <circle cx={233} cy={225} r={26} fill={C.ink} />
          <line x1={40} y1={520} x2={620} y2={520} stroke={C.muted} strokeWidth={10} strokeLinecap="round" />
          {[0, 1, 2].map((i) => {
            const px = 150 + 180 * i;
            return (
              <g key={i}>
                <line x1={px} y1={532} x2={px} y2={410} stroke={C.ink} strokeWidth={18} strokeLinecap="round" />
                <polygon points={`${px},410 ${px + 54},430 ${px},452`} fill={C.amber} />
                <text x={px} y={600} fill={C.ink} fontSize={72} fontWeight={900} textAnchor="middle" fontFamily="Nunito, sans-serif">{10 * (i + 1)}</text>
              </g>
            );
          })}
        </svg>
      </div>
    </ThumbFrame>
  );
};
