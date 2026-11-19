import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-17-subsets-no-neighbors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const NEVER = 1e9;
const VALUES = [2, 3, 5, 8, 13, 21, 34, 55, 89, 144];
const PROMPT = (
  <>
    How many subsets of <Tex tex="\{1, 2, 3, \ldots, 10\}" size={56} />, including the empty set, contain no two consecutive whole numbers?
  </>
);
const CHOICE_VALUES = ['89', '128', '144', '233', '1024'];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- number tiles ----------

/** One number tile centred at (x, y). `pick` 0..1 turns it green; `dim` 0..1 greys it out. */
const Tile: React.FC<{ x: number; y: number; n: number; s?: number; pick?: number; dim?: number; op?: number; fs?: number; ring?: string }> = ({ x, y, n, s = 104, pick = 0, dim = 0, op = 1, fs, ring }) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <rect x={x - s / 2} y={y - s / 2} width={s} height={s} rx={s * 0.2} fill={dim > 0.5 ? '#eceef4' : C.card} stroke={dim > 0.5 ? C.line : '#c3c9d6'} strokeWidth={5} />
      {pick > 0 && <rect x={x - s / 2} y={y - s / 2} width={s} height={s} rx={s * 0.2} fill={C.primary} opacity={pick} />}
      {ring && <rect x={x - s / 2 - 7} y={y - s / 2 - 7} width={s + 14} height={s + 14} rx={s * 0.25} fill="none" stroke={ring} strokeWidth={6} />}
      <text x={x} y={y + 2} fontFamily={NUNITO} fontWeight={900} fontSize={fs ?? Math.round(s * 0.54)} fill={pick > 0.5 ? '#fff' : dim > 0.5 ? C.muted : C.ink} textAnchor="middle" dominantBaseline="middle">
        {n}
      </text>
    </g>
  );

const Cross: React.FC<{ x: number; y: number; size?: number; op?: number; color?: string }> = ({ x, y, size = 36, op = 1, color = C.red }) =>
  op <= 0 ? null : (
    <g opacity={op} stroke={color} strokeWidth={10} strokeLinecap="round">
      <line x1={x - size / 2} y1={y - size / 2} x2={x + size / 2} y2={y + size / 2} />
      <line x1={x + size / 2} y1={y - size / 2} x2={x - size / 2} y2={y + size / 2} />
    </g>
  );

/** Red link bar between two neighbouring tiles (centres x1 < x2 at height y) with a small cross above. */
const Link: React.FC<{ x1: number; x2: number; y: number; s: number; op?: number; cross?: boolean }> = ({ x1, x2, y, s, op = 1, cross = true }) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <rect x={x1 + s / 2 - 14} y={y - 10} width={x2 - x1 - s + 28} height={20} rx={10} fill={C.red} />
      {cross && <Cross x={(x1 + x2) / 2} y={y - s / 2 - 30} size={30} />}
    </g>
  );

/** A row of tiles 1..n. `pick(n)` and `dim(n)` give per-tile progress. */
const NumRow: React.FC<{ x0: number; y: number; pitch: number; s: number; count?: number; from?: number; pick?: (n: number) => number; dim?: (n: number) => number; op?: number; fs?: number }> = ({
  x0, y, pitch, s, count = 10, from = 1, pick = () => 0, dim = () => 0, op = 1, fs,
}) => (
  <g opacity={op}>
    {range(count).map((i) => (
      <Tile key={i} x={x0 + i * pitch} y={y} n={from + i} s={s} pick={pick(from + i)} dim={dim(from + i)} fs={fs} />
    ))}
  </g>
);

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; opacity?: number; style?: React.CSSProperties }> = ({ x, y, tex, start, size = 64, color = C.ink, opacity = 1, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity, ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Shows `pre` until `at`, then swaps in `post` (same spot), so a result never appears before it is spoken. */
const Reveal: React.FC<{ x: number; y: number; pre: string; post: string; start: number; swap: number; size?: number; color?: string; opacity?: number }> = ({ x, y, pre, post, start, swap, size = 64, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const a = ease(f, start, 12);
  const b = ease(f, swap, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: opacity * a, transform: `translateY(${(1 - a) * 24}px)` }}>
      <div style={{ opacity: 1 - b }}>
        <Tex tex={pre} size={size} color={color} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: b }}>
        <Tex tex={post} size={size} color={color} />
      </div>
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; border?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, border, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, boxShadow: '0 8px 28px rgba(30,40,80,0.07)', border: border ? `6px solid ${border}` : undefined, boxSizing: 'border-box', ...style }}>{children}</div>
);

/** A subset chip, e.g. {1, 3}. */
const SetChip: React.FC<{ x: number; y: number; tex: string; start: number; strike?: number; color?: string; op?: number; size?: number }> = ({ x, y, tex, start, strike = 0, color = C.ink, op = 1, size = 52 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, borderRadius: 18, padding: '8px 22px', whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', border: `4px solid ${strike > 0 ? C.red : C.line}`, ...s, opacity: (s.opacity as number) * op }}>
      <Tex tex={tex} size={size} color={strike > 0 ? C.muted : color} />
      {strike > 0 && <div style={{ position: 'absolute', left: 10, right: 10, top: '50%', height: 8, borderRadius: 4, background: C.red, transform: 'translateY(-50%)', opacity: strike }} />}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number; color?: string; size?: number }> = ({ x, y, value, start, r = 52, color = C.green, size = 54 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return s <= 0 ? null : (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})` }}>{value}</div>
  );
};

// ---------- the count table ----------

const TBL = { x0: 380, cw: 150, y: 150 };

type Plus = { k: number; start: number; end?: number };

/** Two rows: "numbers 1 to n" header and "count". `shows[i]` = frame when cell i fills. Brackets: each new cell is the sum of the two before it. */
const CountTable: React.FC<{
  x0?: number; cw?: number; y?: number; shows: number[]; hi?: Record<number, string>; q?: { idx: number; start: number }; plus?: Plus[];
  op?: number; extra?: { start: number }; fill?: number;
}> = ({ x0 = TBL.x0, cw = TBL.cw, y = TBL.y, shows, hi = {}, q, plus = [], op = 1, extra, fill = 1 }) => {
  const f = useCurrentFrame();
  const cy = y + 66;
  const cx = (i: number) => x0 + i * cw + (cw - 12) / 2;
  const yb = cy + 84;
  return (
    <>
      <div style={{ position: 'absolute', left: x0 - 330, top: y, width: 310, textAlign: 'right', fontSize: 38, fontWeight: 800, color: C.muted, opacity: op, lineHeight: '60px' }}>numbers 1 to n</div>
      <div style={{ position: 'absolute', left: x0 - 330, top: cy, width: 310, textAlign: 'right', fontSize: 38, fontWeight: 800, color: C.muted, opacity: op, lineHeight: '84px' }}>count</div>
      {range(extra ? 11 : 10).map((i) => {
        const isExtra = i === 10;
        const v = isExtra ? 233 : VALUES[i];
        const p = isExtra ? ease(f, extra!.start, 10) : ease(f, shows[i], 10);
        const showQ = q && q.idx === i && f >= q.start && p < 0.5;
        const h = hi[i];
        const grey = isExtra;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x0 + i * cw, top: y, width: cw - 12, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 800, color: C.muted, opacity: op * (isExtra ? p : 1) }}>
              {i + 1}
            </div>
            <div
              style={{
                position: 'absolute', left: x0 + i * cw, top: cy, width: cw - 12, height: 84, borderRadius: 18, boxSizing: 'border-box',
                background: h ? `${h}22` : grey ? '#eceef4' : C.card,
                border: `4px ${p < 0.5 && !showQ ? 'dashed' : 'solid'} ${h ?? (p < 0.5 && !showQ ? '#c3c9d6' : C.line)}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900,
                color: grey ? C.muted : C.ink, opacity: op * (isExtra ? p : fill),
              }}
            >
              <span style={{ opacity: Math.max(p, 0), transform: `scale(${0.8 + 0.2 * p})`, display: 'inline-block' }}>{p > 0.01 ? v : ''}</span>
              {showQ && <span style={{ position: 'absolute', color: C.violet }}>?</span>}
            </div>
          </div>
        );
      })}
      <Stage>
        {plus.map(({ k, start, end }) => {
          const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * op;
          if (o <= 0) return null;
          const a = cx(k - 2), b = cx(k - 1), c = cx(k);
          return (
            <g key={k} opacity={o} stroke={C.violet} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d={`M ${a} ${yb + 6} v 34 H ${c - 14} v -30`} />
              <path d={`M ${b} ${yb + 6} v 16 H ${c + 14} v -12`} />
              <path d={`M ${c - 14} ${yb + 6} l -8 14 M ${c - 14} ${yb + 6} l 8 14`} />
              <path d={`M ${c + 14} ${yb + 6} l -8 12 M ${c + 14} ${yb + 6} l 8 12`} />
              <text x={(a + b) / 2} y={yb + 82} fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={C.violet} stroke="none" textAnchor="middle">+</text>
            </g>
          );
        })}
      </Stage>
    </>
  );
};

// ---------- pinecone ----------

const Pinecone: React.FC<{ cx: number; cy: number; op: number; a8: number; a13: number; id: string }> = ({ cx, cy, op, a8, a13, id }) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <defs>
        <clipPath id={id}>
          <ellipse cx={cx} cy={cy} rx={92} ry={130} />
        </clipPath>
      </defs>
      <ellipse cx={cx} cy={cy} rx={92} ry={130} fill="#c98f52" stroke="#8a5a2b" strokeWidth={6} />
      <g clipPath={`url(#${id})`} stroke="#8a5a2b" strokeWidth={4} fill="#dcaa6b">
        {range(8).flatMap((r) =>
          range(5).map((c) => {
            const px = cx + (c - 2 + (r % 2 ? 0.5 : 0)) * 46;
            const py = cy - 125 + r * 36;
            return <path key={`${r}-${c}`} d={`M ${px} ${py - 22} L ${px + 24} ${py} L ${px} ${py + 22} L ${px - 24} ${py} Z`} />;
          }),
        )}
      </g>
      <path d={`M ${cx - 6} ${cy - 130} v -24`} stroke="#8a5a2b" strokeWidth={10} strokeLinecap="round" />
      {/* spiral arrows */}
      <g opacity={a8}>
        <path d={`M ${cx - 150} ${cy + 100} Q ${cx - 205} ${cy} ${cx - 140} ${cy - 90}`} stroke={C.violet} strokeWidth={8} fill="none" strokeLinecap="round" />
        <path d={`M ${cx - 140} ${cy - 90} l -4 24 M ${cx - 140} ${cy - 90} l 24 6`} stroke={C.violet} strokeWidth={8} strokeLinecap="round" />
        <text x={cx - 235} y={cy + 8} fontFamily={NUNITO} fontWeight={900} fontSize={76} fill={C.violet} textAnchor="middle" dominantBaseline="middle">8</text>
      </g>
      <g opacity={a13}>
        <path d={`M ${cx + 150} ${cy + 100} Q ${cx + 205} ${cy} ${cx + 140} ${cy - 90}`} stroke={C.blue} strokeWidth={8} fill="none" strokeLinecap="round" />
        <path d={`M ${cx + 140} ${cy - 90} l 4 24 M ${cx + 140} ${cy - 90} l -24 6`} stroke={C.blue} strokeWidth={8} strokeLinecap="round" />
        <text x={cx + 250} y={cy + 8} fontFamily={NUNITO} fontWeight={900} fontSize={76} fill={C.blue} textAnchor="middle" dominantBaseline="middle">13</text>
      </g>
    </g>
  );

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (t: number) => at(scene, 0, t);
  const X0 = 960 - 4.5 * 140;
  const Y = 260;
  const pa = ease(f, L(0.06), 8) * (1 - ease(f, L(0.17), 8));
  const pb = ease(f, L(0.17), 8) * (1 - ease(f, L(0.28), 8));
  const pc = ease(f, L(0.28), 8) * (1 - ease(f, L(0.4), 8));
  const A = [2, 5, 9], B = [4, 5], Cc = [1, 3, 7, 10];
  const pick = (n: number) => (A.includes(n) ? pa : 0) + (B.includes(n) ? pb : 0) + (Cc.includes(n) ? pc : 0);
  const px = (n: number) => X0 + (n - 1) * 140;
  const pine = ease(f, L(0.42), 12);
  return (
    <>
      <Stage>
        <NumRow x0={X0} y={Y} pitch={140} s={116} pick={pick} fs={64} />
        <Link x1={px(4)} x2={px(5)} y={Y} s={116} op={pb} />
        <Pinecone cx={960} cy={640} op={pine} a8={ease(f, L(0.6), 10)} a13={ease(f, L(0.72), 10)} id="pc-intro" />
      </Stage>
      <div style={{ position: 'absolute', left: 960 - 45, top: 400, opacity: Math.max(pa, pc) }}>
        <svg width={90} height={90} viewBox="0 0 54 54">
          <circle cx={27} cy={27} r={27} fill={C.primary} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={110} y={150} w={1700} h={270} style={fadeUp(f, 0)}>
        <div style={{ position: 'absolute', left: 52, right: 52, top: 40, fontSize: 52, fontWeight: 600, lineHeight: 1.55 }}>
          How many subsets of <Mark on={at(scene, 0, 0.45)}><Tex tex="\{1, 2, 3, \ldots, 10\}" size={56} /></Mark>, <Mark on={at(scene, 1, 0.55)}>including the empty set</Mark>, contain <Mark on={at(scene, 1, 0.1)}>no two consecutive whole numbers</Mark>?
        </div>
      </Card>
      <Choices x={110} y={470} items={CHOICE_VALUES.map((c) => <span key={c}>{c}</span>)} start={(i) => at(scene, 2, 0.1 + i * 0.12)} />
      <Stage>
        <NumRow x0={960 - 4.5 * 110} y={700} pitch={110} s={88} op={ease(f, 6, 14)} fs={48} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X0 = 960 - 4.5 * 140;
  const Y = 440;
  const px = (n: number) => X0 + (n - 1) * 140;
  const l1 = at(scene, 1, 0.5);
  const l2 = at(scene, 2, 0.05);
  const goodP = ease(f, l1, 10) * (1 - ease(f, l2 + 4, 10));
  const badP = ease(f, l2 + 8, 10);
  const pick = (n: number) => ([2, 5, 9].includes(n) ? goodP : 0) + ([4, 5].includes(n) ? badP : 0);
  return (
    <>
      <Card x={110} y={140} w={1700} h={200} style={fadeUp(f, 0)}>
        <div style={{ position: 'absolute', left: 40, right: 40, top: 22, fontSize: 40, fontWeight: 600, lineHeight: 1.5 }}>
          How many subsets of <Tex tex="\{1, 2, 3, \ldots, 10\}" size={44} />, including the empty set, contain <b>no two consecutive whole numbers</b>?
        </div>
      </Card>
      <Stage>
        <NumRow x0={X0} y={Y} pitch={140} s={104} pick={pick} fs={58} op={ease(f, at(scene, 1, 0.1), 12)} />
        <Link x1={px(4)} x2={px(5)} y={Y} s={104} op={badP} />
      </Stage>
      <Eq x={560} y={535} tex="\text{a subset: } \{2, 5, 9\}" start={l1 + 6} size={60} opacity={goodP} />
      <Text x={960} y={545} w={1300} size={52} weight={900} color={C.red} align="center" style={{ opacity: badP }}>neighbors: not allowed</Text>
      <div style={{ position: 'absolute', left: 560, top: 680, display: 'flex', alignItems: 'center', gap: 30, opacity: ease(f, at(scene, 2, 0.55), 12) }}>
        <div style={{ background: C.card, borderRadius: 18, padding: '8px 26px', border: `4px solid ${C.line}` }}>
          <Tex tex="\{\ \}" size={64} />
        </div>
        <div style={{ fontSize: 48, fontWeight: 900, color: C.primary }}>picking nothing = 1 subset</div>
      </div>
    </>
  );
};

const makePause = (circle: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  if (circle) {
    return (
      <>
        <Stage>
          <Circle cx={460} cy={560} R={200} s={80} />
        </Stage>
        <Card x={790} y={300} w={520} h={420} style={fadeUp(f, 0)}>
          <div style={{ position: 'absolute', left: 36, right: 36, top: 36, fontSize: 46, fontWeight: 700, lineHeight: 1.4 }}>
            How many subsets have no two neighbors around the circle?
          </div>
        </Card>
        <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
      </>
    );
  }
  return (
    <>
      <Card x={110} y={160} w={1150} h={330} style={fadeUp(f, 0)}>
        <div style={{ position: 'absolute', left: 44, right: 44, top: 34, fontSize: 46, fontWeight: 600, lineHeight: 1.5 }}>
          How many subsets of <Tex tex="\{1, 2, 3, \ldots, 10\}" size={50} />, including the empty set, contain no two consecutive whole numbers?
        </div>
      </Card>
      <Choices x={110} y={560} items={CHOICE_VALUES.map((c) => <span key={c}>{c}</span>)} start={() => 4} />
      <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
    </>
  );
};

// ---- Solution 1: start small ----

/** A mini row of tiles from..to at the left of a case row. */
const SMALL_Y = [440, 560, 680];
const Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sx = (c: number) => 330 + c * 215;
  const row = (i: number, n: number, chips: { tex: string; strike?: boolean }[], line: number, label: string) => (
    <>
      <Stage>
        <g opacity={ease(f, at(scene, line, 0.02), 10)}>
          {range(n).map((k) => (
            <Tile key={k} x={110 + k * 82} y={SMALL_Y[i] + 36} n={k + 1} s={72} fs={48} />
          ))}
        </g>
      </Stage>
      {chips.map((c, k) => (
        <SetChip key={k} x={sx(k) + 20} y={SMALL_Y[i]} tex={c.tex} start={at(scene, line, 0.15 + k * 0.09)} strike={c.strike ? ease(f, at(scene, line, 0.7), 10) : 0} />
      ))}
      <Eq x={1560} y={SMALL_Y[i] + 2} tex={label} start={at(scene, line, 0.8)} size={60} color={C.green} />
    </>
  );
  return (
    <>
      <CountTable
        shows={[at(scene, 1, 0.8), at(scene, 2, 0.92), at(scene, 3, 0.9), NEVER, NEVER, NEVER, NEVER, NEVER, NEVER, NEVER]}
        op={ease(f, at(scene, 0, 0.3), 14)}
        hi={f >= at(scene, 4, 0.3) ? { 0: C.primary, 1: C.primary, 2: C.primary } : {}}
        q={{ idx: 3, start: at(scene, 4, 0.5) }}
      />
      <Pill x={60} y={340} color={C.violet} style={fadeUp(f, at(scene, 0, 0.5))}>start small</Pill>
      {row(0, 1, [{ tex: '\\{\\ \\}' }, { tex: '\\{1\\}' }], 1, '= 2')}
      {row(1, 2, [{ tex: '\\{\\ \\}' }, { tex: '\\{1\\}' }, { tex: '\\{2\\}' }, { tex: '\\{1,2\\}', strike: true }], 2, '= 3')}
      {row(2, 3, [{ tex: '\\{\\ \\}' }, { tex: '\\{1\\}' }, { tex: '\\{2\\}' }, { tex: '\\{3\\}' }, { tex: '\\{1,3\\}' }], 3, '= 5')}
    </>
  );
};

// ---- split ----

const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const colOut = fadeTo(f, at(scene, 4, 0.05), 0.0);
  const l3 = at(scene, 3, 0.55);
  const hi: Record<number, string> = {};
  if (f >= at(scene, 1, 0.5) && f < at(scene, 3, 0.1)) hi[2] = C.primary;
  if (f >= at(scene, 2, 0.5) && f < at(scene, 3, 0.1)) hi[1] = C.amber;
  const cx = (n: number) => 100 + (n % 4) * 215;
  const leftChips = ['\\{\\ \\}', '\\{1\\}', '\\{2\\}', '\\{3\\}', '\\{1,3\\}'];
  const G = '\\textcolor{#21c45d}{4}';
  const rightChips = [`\\{${G}\\}`, `\\{1,${G}\\}`, `\\{2,${G}\\}`];
  const rx0 = 1000;
  const T4 = (n: number) => rx0 + (n - 1) * 84;
  return (
    <>
      <CountTable
        shows={[0, 0, 0, l3, NEVER, NEVER, NEVER, NEVER, NEVER, NEVER]}
        hi={hi}
        q={{ idx: 3, start: 0 }}
        plus={[{ k: 3, start: l3 }]}
      />
      <div style={{ opacity: colOut }}>
        <Pill x={780} y={350} color={C.violet} style={{ ...fadeUp(f, 0), fontSize: 56, opacity: ease(f, 0, 14) * fadeTo(f, at(scene, 3, 0.02), 0) }}>Is 4 in it?</Pill>
        <Text x={100} y={460} w={500} size={56} weight={900} style={fadeUp(f, at(scene, 1, 0.05))}>4 out</Text>
        <Text x={1000} y={460} w={500} size={56} weight={900} color={C.primary} style={fadeUp(f, at(scene, 2, 0.05))}>4 in</Text>
        {leftChips.map((t, i) => (
          <SetChip key={i} x={cx(i % 4) - 100 + 100 + (i % 4) * 0} y={560 + Math.floor(i / 4) * 100} tex={t} start={at(scene, 1, 0.35 + i * 0.08)} />
        ))}
        <Badge x={660} y={485} value="5" start={at(scene, 1, 0.75)} color={C.primary} />
        <Stage>
          <g opacity={ease(f, at(scene, 2, 0.1), 10)}>
            {[1, 2, 3, 4].map((n) => (
              <Tile key={n} x={T4(n) + 40} y={580} n={n} s={72} fs={48} pick={n === 4 ? 1 : 0} dim={n === 3 ? 1 : 0} />
            ))}
            <Cross x={T4(3) + 40} y={580} size={40} op={ease(f, at(scene, 2, 0.15), 8)} />
          </g>
        </Stage>
        {rightChips.map((t, i) => (
          <SetChip key={i} x={1000 + i * 230} y={680} tex={t} start={at(scene, 2, 0.5 + i * 0.12)} />
        ))}
        <Badge x={1420} y={485} value="3" start={at(scene, 2, 0.88)} color={C.amber} />
        <Text x={1000} y={625} w={800} size={40} weight={800} color={C.red} style={{ ...fadeUp(f, at(scene, 2, 0.25)), opacity: ease(f, at(scene, 2, 0.25), 10) }}>
          <span style={{ marginLeft: 0 }}>3 must be out</span>
        </Text>
      </div>
      <Eq x={460} y={700} tex="5 + 3 = 8" start={at(scene, 3, 0.1)} size={72} color={C.green} opacity={fadeTo(f, at(scene, 4, 0.05))} />
      <Card x={300} y={430} w={1320} h={220} style={{ ...fadeUp(f, at(scene, 4, 0.1)) }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 54, textAlign: 'center', fontSize: 62, fontWeight: 900 }}>
          each count = <span style={{ color: C.violet }}>the two before it</span> added
        </div>
      </Card>
    </>
  );
};

// ---- table ----

const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s13 = at(scene, 0, 0.5), s21 = at(scene, 0, 0.9), s34 = at(scene, 1, 0.45), s55 = at(scene, 1, 0.9), s89 = at(scene, 2, 0.5);
  const s144 = at(scene, 3, 0.52);
  const eqOut = fadeTo(f, at(scene, 4, 0.05), 0);
  const eqs: [number, number, string, number][] = [
    [160, 410, '5 + 8 = 13', at(scene, 0, 0.3)],
    [1000, 410, '8 + 13 = 21', at(scene, 0, 0.65)],
    [160, 510, '13 + 21 = 34', at(scene, 1, 0.05)],
    [1000, 510, '21 + 34 = 55', at(scene, 1, 0.5)],
    [160, 610, '34 + 55 = 89', at(scene, 2, 0.05)],
  ];
  const glow = f >= at(scene, 5, 0.4);
  const fib = f >= at(scene, 4, 0.3);
  const hi: Record<number, string> = {};
  if (fib) range(10).forEach((i) => (hi[i] = C.violet));
  if (glow) { hi[3] = C.amber; hi[4] = C.amber; }
  const done = at(scene, 3, 0.9);
  return (
    <>
      <CountTable
        shows={[0, 0, 0, 0, s13, s21, s34, s55, s89, s144]}
        hi={hi}
        plus={[
          { k: 4, start: s13, end: s21 },
          { k: 5, start: s21, end: s34 },
          { k: 6, start: s34, end: s55 },
          { k: 7, start: s55, end: s89 },
          { k: 8, start: s89, end: s144 },
          { k: 9, start: s144 },
        ]}
      />
      {eqs.map(([x, y, t, s]) => (
        <Eq key={t} x={x} y={y} tex={t} start={s} size={64} opacity={eqOut} />
      ))}
      <Text x={1000} y={620} w={600} size={44} weight={800} color={C.muted} style={{ ...fadeUp(f, at(scene, 2, 0.6)), opacity: ease(f, at(scene, 2, 0.6), 10) * eqOut }}>
        1 to 9
      </Text>
      <Reveal x={160} y={710} pre="55 + 89 = \;?" post="55 + 89 = 144" start={at(scene, 3, 0.08)} swap={s144} size={64} opacity={eqOut} />
      <Pill x={1000} y={345} color={C.violet} style={{ ...fadeUp(f, at(scene, 4, 0.2)), opacity: ease(f, at(scene, 4, 0.2), 10) }}>Fibonacci numbers</Pill>
      <Stage>
        <Pinecone cx={760} cy={620} op={ease(f, at(scene, 5, 0.05), 14)} a8={ease(f, at(scene, 5, 0.35), 10)} a13={ease(f, at(scene, 5, 0.55), 10)} id="pc-table" />
      </Stage>
      <Confetti x={1700} y={600} start={done} seed={7} />
      <Answer x={1700} y={600} value="144" chime={CHIME} start={done} />
      <Text x={1700} y={735} w={300} size={48} weight={900} color={C.green} align="center" style={{ opacity: ease(f, done + 6, 10) }}>Choice C</Text>
    </>
  );
};

// ---- Solution 2: count by size ----

const TX0 = 300;
const TP = 120;
const tx = (n: number) => TX0 + (n - 1) * TP;
const TY = 400;
const Tiles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const eleven = ease(f, at(scene, 1, 0.45), 14);
  const D = [[2, 3], [5, 6], [9, 10]];
  const ds = [at(scene, 2, 0.3), at(scene, 2, 0.45), at(scene, 2, 0.6)];
  const glue = D.map((_, k) => ease(f, ds[k], 12));
  const pickIn = (n: number) => { const k = D.findIndex((d) => d[0] === n); return k < 0 ? 0 : ease(f, ds[k] - 6, 8); };
  const lines3 = ease(f, at(scene, 3, 0.1), 12);
  return (
    <>
      <Pill x={780} y={150} color={C.violet} style={fadeUp(f, at(scene, 0, 0.4))}>sort by size</Pill>
      <Stage>
        <NumRow x0={TX0} y={TY} pitch={TP} s={106} pick={pickIn} fs={58} />
        {/* the extra square */}
        <g opacity={eleven} transform={`translate(${(1 - eleven) * 60} 0)`}>
          <rect x={tx(11) - 53} y={TY - 53} width={106} height={106} rx={21} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="14 10" />
          <text x={tx(11)} y={TY + 2} fontFamily={NUNITO} fontWeight={900} fontSize={58} fill={C.muted} textAnchor="middle" dominantBaseline="middle">11</text>
        </g>
        {/* dominoes */}
        {D.map(([a, b], k) => (
          <g key={k} opacity={glue[k]}>
            <rect x={tx(a) - 60} y={TY - 62} width={TP * (b - a) + 120} height={124} rx={30} fill={C.violet} fillOpacity={0.18} stroke={C.violet} strokeWidth={7} />
          </g>
        ))}
        {/* picked numbers on top again so the number stays bold */}
        {D.map(([a], k) => (
          <Tile key={k} x={tx(a)} y={TY} n={a} s={106} fs={58} pick={glue[k]} op={glue[k]} />
        ))}
        {D.map(([, b], k) => (
          <text key={k} x={tx(b)} y={TY + 2} fontFamily={NUNITO} fontWeight={800} fontSize={52} fill={C.violet} opacity={glue[k] * 0.9} textAnchor="middle" dominantBaseline="middle">{b}</text>
        ))}
        {/* "11 squares long" brace */}
        <g opacity={lines3}>
          <path d={`M ${tx(1) - 53} ${TY - 80} v -16 H ${tx(11) + 53} v 16`} stroke={C.muted} strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      </Stage>
      <Text x={960} y={TY - 165} w={800} size={48} weight={900} color={C.muted} align="center" style={{ opacity: lines3 }}>11 squares long</Text>
      {D.map(([, b], k) => (
        <Text key={k} x={tx(b) - 100} y={TY + 70} w={200} size={40} weight={800} color={C.violet} align="center" style={{ opacity: ease(f, at(scene, 2, 0.78 + k * 0.05), 10) * fadeTo(f, at(scene, 3, 0.6), 0) }}>never picked</Text>
      ))}
      <Pill x={420} y={650} color={C.violet} style={fadeUp(f, at(scene, 4, 0.55))}>3 dominoes</Pill>
      <Pill x={800} y={650} color="#6f7686" style={fadeUp(f, at(scene, 4, 0.7))}>5 squares</Pill>
      <Eq x={1220} y={640} tex="11 - 3 = 8" start={at(scene, 5, 0.55)} size={72} color={C.green} />
      <Pill x={1220} y={745} color={C.primary} style={fadeUp(f, at(scene, 5, 0.75))}>8 pieces</Pill>
    </>
  );
};

// ---- choose ----

const ARR: { slots: number[]; label: string }[] = [
  { slots: [2, 4, 7], label: '\\{2, 5, 9\\}' },
  { slots: [1, 2, 3], label: '\\{1, 3, 5\\}' },
  { slots: [6, 7, 8], label: '\\{6, 8, 10\\}' },
];
const Choose: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const SX = 200, SP = 190, SY = 330;
  const sc = (i: number) => SX + (i - 1) * SP + 70;
  const times = [at(scene, 0, 0.18), at(scene, 0, 0.4), at(scene, 0, 0.62)];
  const act = (k: number) => ease(f, times[k], 8) * (1 - (k < 2 ? ease(f, times[k + 1], 8) : 0));
  return (
    <>
      <Stage>
        {range(8).map((i) => {
          const lit = ARR.reduce((m, a, k) => Math.max(m, a.slots.includes(i + 1) ? act(k) : 0), 0);
          return (
            <g key={i}>
              <rect x={sc(i + 1) - 70} y={SY} width={140} height={110} rx={26} fill={C.violet} fillOpacity={0.2 * lit} stroke={lit > 0.5 ? C.violet : '#c3c9d6'} strokeWidth={6} strokeDasharray={lit > 0.5 ? undefined : '12 9'} />
              <text x={sc(i + 1)} y={SY + 57} fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={C.violet} opacity={lit} textAnchor="middle" dominantBaseline="middle">D</text>
            </g>
          );
        })}
      </Stage>
      {ARR.map((a, k) => (
        <div key={k} style={{ position: 'absolute', left: 0, right: 0, top: 460, textAlign: 'center', opacity: act(k) * fadeTo(f, at(scene, 1, 0.02), 0) }}>
          <Tex tex={a.label} size={60} color={C.violet} />
        </div>
      ))}
      <Text x={960} y={555} w={1400} size={48} weight={800} color={C.muted} align="center" style={{ opacity: ease(f, at(scene, 0, 0.7), 12) * fadeTo(f, at(scene, 1, 0.02), 0) }}>every choice gives a good subset</Text>
      <Eq x={300} y={520} tex="8 \times 7 \times 6 = 336" start={at(scene, 1, 0.2)} size={72} />
      <Text x={300} y={615} w={640} size={40} weight={800} color={C.muted} style={fadeUp(f, at(scene, 1, 0.45))}>1st, 2nd, 3rd domino</Text>
      <Eq x={1080} y={560} tex="\dfrac{336}{3 \times 2 \times 1} = \dfrac{336}{6} = 56" start={at(scene, 2, 0.1)} size={56} opacity={1} style={{ top: 505 }} />
      <Text x={1080} y={660} w={800} size={40} weight={800} color={C.muted} style={{ ...fadeUp(f, at(scene, 2, 0.35)) }}>each group counted 6 times (orders)</Text>
      <Pill x={1080} y={740} color={C.primary} style={{ ...fadeUp(f, at(scene, 2, 0.8)), opacity: ease(f, at(scene, 2, 0.8), 10) }}>3 numbers: 56</Pill>
    </>
  );
};

// ---- sizes ----

const SZ = { y: 125, rh: 96 };
const Sizes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cols = [100, 440, 680, 900];
  const rowY = (r: number) => SZ.y + 62 + r * SZ.rh;
  type R = { k: number; ways: string; line: number; t: number; note?: string };
  const rows: R[] = [
    { k: 0, ways: '1', line: 0, t: 0.25 },
    { k: 1, ways: '10', line: 0, t: 0.8 },
    { k: 2, ways: '\\tfrac{9 \\times 8}{2} = 36', line: 1, t: 0.4 },
    { k: 3, ways: '56', line: -1, t: 0 },
    { k: 4, ways: '\\tfrac{7 \\times 6 \\times 5}{6} = 35', line: 2, t: 0.35, note: 'choose the 3 squares' },
    { k: 5, ways: '6', line: 3, t: 0.2, note: 'choose the 1 square' },
  ];
  const hdr = (x: number, w: number, t: string) => (
    <div style={{ position: 'absolute', left: x, top: SZ.y, width: w, fontSize: 40, fontWeight: 800, color: C.muted, opacity: ease(f, 0, 10) }}>{t}</div>
  );
  const sumOut = fadeTo(f, at(scene, 5, 0.05), 0);
  const l4 = at(scene, 4, 0.8);
  return (
    <>
      {hdr(cols[0], 360, 'numbers picked')}
      {hdr(cols[1], 260, 'dominoes')}
      {hdr(cols[2], 240, 'pieces')}
      {hdr(cols[3], 300, 'ways')}
      {rows.map((r, i) => {
        const s = r.line < 0 ? 0 : at(scene, r.line, r.t);
        const p = ease(f, s, 12);
        return (
          <div key={r.k} style={{ position: 'absolute', left: 80, top: rowY(i), width: 1760, height: SZ.rh - 6, borderRadius: 18, background: i % 2 ? 'transparent' : 'rgba(30,40,80,0.04)', opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
            <div style={{ position: 'absolute', left: cols[0] - 80 + 40, top: 0, lineHeight: `${SZ.rh - 6}px`, fontSize: 56, fontWeight: 900 }}>{r.k}</div>
            <div style={{ position: 'absolute', left: cols[1] - 80 + 40, top: 0, lineHeight: `${SZ.rh - 6}px`, fontSize: 56, fontWeight: 900, color: C.violet }}>{r.k}</div>
            <div style={{ position: 'absolute', left: cols[2] - 80 + 30, top: 0, lineHeight: `${SZ.rh - 6}px`, fontSize: 56, fontWeight: 900 }}>{11 - r.k}</div>
            <div style={{ position: 'absolute', left: cols[3] - 80, top: 0, height: SZ.rh - 6, display: 'flex', alignItems: 'center' }}>
              <Tex tex={r.ways} size={r.ways.length > 3 ? 46 : 58} color={r.ways.length > 3 ? C.ink : C.green} />
            </div>
            {r.note && <div style={{ position: 'absolute', left: 1380, top: 0, lineHeight: `${SZ.rh - 6}px`, fontSize: 40, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>{r.note}</div>}
          </div>
        );
      })}
      <Text x={80} y={rowY(6) + 2} w={1760} size={44} weight={900} color={C.red} style={{ opacity: ease(f, at(scene, 3, 0.55), 12) * fadeTo(f, at(scene, 4, 0.02), 0), whiteSpace: 'nowrap' }}>
        <span style={{ marginLeft: 0 }}>✗ 6 dominoes = 12 squares: too many for 11</span>
      </Text>
      <Reveal x={120} y={rowY(6) + 2} pre="1 + 10 + 36 + 56 + 35 + 6 = \;?" post="1 + 10 + 36 + 56 + 35 + 6 = 144" start={at(scene, 4, 0.1)} swap={l4} size={58} opacity={sumOut} />
      <div style={{ opacity: sumOut }}>
        <Check x={1230} y={rowY(6) + 6} start={l4 + 8}><span style={{ color: C.green }}>144 again</span></Check>
      </div>
      <Pill x={560} y={rowY(6) + 8} color={C.violet} style={{ ...fadeUp(f, at(scene, 5, 0.3)), opacity: ease(f, at(scene, 5, 0.3), 10), whiteSpace: 'nowrap' }}>use it when: an exact number of picks</Pill>
    </>
  );
};

// ---- traps ----

const TrapCard: React.FC<{ letter: string; value: string; start: number; end: number; children?: React.ReactNode; h?: number }> = ({ letter, value, start, end, children, h = 400 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <Card x={210} y={400} w={1500} h={h} border={C.red} />
      <div style={{ position: 'absolute', left: 250, top: 430, display: 'flex', alignItems: 'baseline', gap: 20 }}>
        <span style={{ fontSize: 48, fontWeight: 900, color: C.red }}>Choice {letter}</span>
        <span style={{ fontSize: 96, fontWeight: 900, color: C.ink }}>{value}</span>
      </div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A0 = at(scene, 0), A1 = at(scene, 2), B0 = at(scene, 2), B1 = at(scene, 4), D1 = at(scene, 5), E1 = at(scene, 6);
  const hi: Record<number, string> = {};
  if (f >= at(scene, 0, 0.15) && f < A1) hi[8] = C.red;
  if (f >= at(scene, 3, 0.3) && f < B1) { hi[8] = C.amber; hi[9] = C.amber; }
  if (f >= at(scene, 4, 0.2) && f < D1) { hi[8] = C.red; hi[9] = C.red; }
  const tableOut = fadeTo(f, at(scene, 6, 0.05), 0);
  const note = (t: string, s: number, y = 560, color = C.red, x = 250, size = 52) => (
    <Text x={x} y={y} w={1400} size={size} weight={800} color={color} style={fadeUp(f, s)}>{t}</Text>
  );
  const Dx = 140, Dcx = 330, Dc0 = 40;
  void Dx; void Dcx; void Dc0;
  return (
    <>
      <CountTable x0={330} cw={140} y={140} shows={range(10).map(() => 0)} hi={hi} op={tableOut} extra={{ start: at(scene, 4, 0.5) }} fill={tableOut} />
      <TrapCard letter="A" value="89" start={A0} end={A1} h={430}>
        {note('1 to 9: one step early', at(scene, 0, 0.3), 560)}
        <div style={{ opacity: ease(f, at(scene, 1, 0.1), 10) }}>
          {note('forgot subsets using 10', at(scene, 1, 0.1), 630, C.ink)}
          <div style={{ position: 'absolute', left: 250, top: 715, display: 'flex', gap: 40, alignItems: 'center' }}>
            <div style={{ background: C.primarySoft, border: `4px solid ${C.primary}`, borderRadius: 18, padding: '6px 26px', fontSize: 52, fontWeight: 900, ...fadeUp(f, at(scene, 1, 0.45)) }}>10 out: 89</div>
            <div style={{ background: C.card, border: `4px solid ${C.red}`, borderRadius: 18, padding: '6px 26px', fontSize: 52, fontWeight: 900, color: C.muted, textDecoration: 'line-through', textDecorationColor: C.red, textDecorationThickness: 6, ...fadeUp(f, at(scene, 1, 0.7)) }}>10 in: ?</div>
          </div>
        </div>
      </TrapCard>
      <TrapCard letter="B" value="128" start={B0} end={B1}>
        <div style={{ position: 'absolute', left: 250, top: 560, display: 'flex', alignItems: 'center', gap: 40, ...fadeUp(f, at(scene, 2, 0.4)) }}>
          <Tex tex="128 = 2^7" size={64} />
          <div style={{ background: C.violetSoft, color: C.violet, borderRadius: 999, padding: '8px 28px', fontSize: 44, fontWeight: 900 }}>a power of two</div>
        </div>
        <div style={{ position: 'absolute', left: 250, top: 680, display: 'flex', alignItems: 'center', gap: 24, fontSize: 52, fontWeight: 900, color: C.red, ...fadeUp(f, at(scene, 3, 0.45)) }}>
          <Cross x={20} y={20} size={0} op={0} />
          <svg width={50} height={50}><g stroke={C.red} strokeWidth={10} strokeLinecap="round"><line x1={8} y1={8} x2={42} y2={42} /><line x1={42} y1={8} x2={8} y2={42} /></g></svg>
          128 is not in the table
        </div>
      </TrapCard>
      <TrapCard letter="D" value="233" start={B1} end={D1}>
        <div style={{ position: 'absolute', left: 250, top: 560, ...fadeUp(f, at(scene, 4, 0.35)) }}>
          <Tex tex="89 + 144 = 233" size={64} />
        </div>
        {note('1 to 11: one step too far', at(scene, 4, 0.6), 665)}
      </TrapCard>
      <TrapCard letter="E" value="1024" start={D1} end={E1} h={440}>
        <div style={{ position: 'absolute', left: 250, top: 570, fontSize: 48, fontWeight: 800, color: C.ink, ...fadeUp(f, at(scene, 5, 0.3)) }}>2 choices per number: in or out</div>
        <div style={{ position: 'absolute', left: 250, top: 625, ...fadeUp(f, at(scene, 5, 0.55)) }}>
          <Tex tex="\underbrace{2 \times 2 \times \cdots \times 2}_{\text{ten 2s}} = 2^{10} = 1024" size={60} />
        </div>
      </TrapCard>
      <Card x={210} y={400} w={1500} h={300} border={C.primary} style={{ ...fadeUp(f, at(scene, 6, 0.1)), opacity: ease(f, at(scene, 6, 0.1), 12) }}>
        <div style={{ position: 'absolute', left: 50, right: 50, top: 60, textAlign: 'center', fontSize: 70, fontWeight: 900, lineHeight: 1.25 }}>
          Too big to list?
          <br />
          <span style={{ color: C.primary }}>Split on the last number, build up.</span>
        </div>
      </Card>
    </>
  );
};

// ---- variant: numbers in a circle ----

const circlePos = (cx: number, cy: number, R: number, n: number): [number, number] => {
  const a = ((-90 + 36 * (n - 1)) * Math.PI) / 180;
  return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
};

const Circle: React.FC<{ cx: number; cy: number; R: number; s: number; pulse?: number }> = ({ cx, cy, R, s, pulse = 0 }) => {
  const [x1, y1] = circlePos(cx, cy, R, 1);
  const [x10, y10] = circlePos(cx, cy, R, 10);
  return (
    <g>
      <line x1={x10} y1={y10} x2={x1} y2={y1} stroke={C.red} strokeWidth={14 + 10 * pulse} strokeLinecap="round" opacity={pulse > 0 ? 0.6 + 0.4 * pulse : 0} />
      {range(10).map((i) => {
        const [x, y] = circlePos(cx, cy, R, i + 1);
        return <Tile key={i} x={x} y={y} n={i + 1} s={s} fs={48} />;
      })}
    </g>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 0.5 + 0.5 * Math.sin((f - at(scene, 0, 0.45)) / 5);
  const on = ease(f, at(scene, 0, 0.4), 8);
  return (
    <>
      <Stage>
        <Circle cx={460} cy={560} R={200} s={80} pulse={on * pulse} />
      </Stage>
      <Text x={460} y={225} w={800} size={46} weight={900} color={C.red} align="center" style={{ opacity: on }}>10 and 1 are neighbors too</Text>
      <Card x={790} y={300} w={520} h={330} style={fadeUp(f, at(scene, 1, 0.1))}>
        <div style={{ position: 'absolute', left: 36, right: 36, top: 36, fontSize: 46, fontWeight: 700, lineHeight: 1.4 }}>
          How many subsets have no two neighbors around the circle?
        </div>
      </Card>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const CX = 330, CY = 625, R = 170, S = 70;
  const pA = ease(f, at(scene, 0, 0.55), 18) * (1 - ease(f, at(scene, 2, 0.0), 14));
  const pB = ease(f, at(scene, 2, 0.55), 18);
  const row9 = (n: number): [number, number] => [640 + (n - 2) * 110, 625];
  const row7 = (n: number): [number, number] => [640 + (n - 3) * 110, 625];
  const pos = (n: number): [number, number] => {
    const c = circlePos(CX, CY, R, n);
    if (n === 1) return c;
    const a = [lerp(c[0], row9(n)[0], pA), lerp(c[1], row9(n)[1], pA)];
    if (n >= 3 && n <= 9) return [lerp(a[0], row7(n)[0], pB), lerp(a[1], row7(n)[1], pB)];
    return [a[0], a[1]];
  };
  const one = ease(f, at(scene, 2, 0.05), 10); // tile 1 picked in the second case
  const dim1 = 1 - one;
  const dimNeighbors = ease(f, at(scene, 2, 0.2), 10);
  const hi: Record<number, string> = {};
  if (f >= at(scene, 1, 0.3) && f < at(scene, 2, 0)) hi[8] = C.primary;
  if (f >= at(scene, 3, 0.1)) hi[6] = C.primary;
  const done = at(scene, 3, 0.92);
  return (
    <>
      <CountTable shows={range(10).map(() => 0)} hi={hi} />
      <div style={{ position: 'absolute', left: 90, top: 318, ...fadeUp(f, 0) }}>
        <Pill x={0} y={0} color={C.violet} style={{ position: 'relative', fontSize: 52 }}>Is 1 in it?</Pill>
      </div>
      <Stage>
        <circle cx={CX} cy={CY} r={R} fill="none" stroke={C.line} strokeWidth={6} strokeDasharray="10 12" />
        {range(10).map((i) => {
          const n = i + 1;
          const [x, y] = pos(n);
          const dim = n === 1 ? dim1 : n === 2 || n === 10 ? dimNeighbors : 0;
          return <Tile key={n} x={x} y={y} n={n} s={S} fs={48} pick={n === 1 ? one : 0} dim={n === 1 ? Math.max(dim, 0) : dim} />;
        })}
        <Cross x={pos(2)[0] + 30} y={pos(2)[1] - 30} size={26} op={dimNeighbors} />
        <Cross x={pos(10)[0] + 30} y={pos(10)[1] - 30} size={26} op={dimNeighbors} />
        <Cross x={pos(1)[0] + 30} y={pos(1)[1] - 30} size={26} op={ease(f, at(scene, 0, 0.1), 8) * (1 - one)} />
      </Stage>
      <Text x={1100} y={685} w={700} size={52} weight={900} color={C.violet} align="center" style={{ opacity: ease(f, at(scene, 0, 0.7), 12) * (1 - ease(f, at(scene, 2, 0), 8)) }}>9 in a row</Text>
      <Text x={980} y={685} w={700} size={52} weight={900} color={C.violet} align="center" style={{ opacity: ease(f, at(scene, 2, 0.75), 12) }}>7 in a row</Text>
      <div style={{ opacity: 1 - ease(f, done - 14, 10) }}>
      <Badge x={1740} y={625} value="89" start={at(scene, 1, 0.6)} color={C.primary} r={56} />
      <div style={{ opacity: 1 - ease(f, at(scene, 2, 0.05), 8) }} />
      <Badge x={1500} y={625} value="34" start={at(scene, 3, 0.2)} color={C.amber} r={56} />
      </div>
            <Reveal x={560} y={758} pre="89 + 34 = \;?" post="89 + 34 = 123" start={at(scene, 3, 0.4)} swap={at(scene, 3, 0.8)} size={72} color={C.ink} />
      <Confetti x={1620} y={640} start={done} seed={21} />
      <Answer x={1620} y={640} value="123" chime={CHIME} start={done} />
    </>
  );
};

// ---- recap ----

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, at(scene, 2, 0.05));
  const x0 = 380, cw = 150;
  const shows = range(10).map((i) => at(scene, 1, 0.1 + i * 0.07));
  return (
    <>
      <div style={{ opacity: ease(f, 0, 12) * (1 - ease(f, at(scene, 1, 0.02), 10)) }}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 170, display: 'flex', justifyContent: 'center' }}><div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '14px 44px', fontSize: 64, fontWeight: 900 }}>Is the last number in?</div></div>
        <Stage>
          <g stroke={C.muted} strokeWidth={8} fill="none" strokeLinecap="round" opacity={ease(f, at(scene, 0, 0.25), 10)}>
            <path d="M 820 290 L 600 430" />
            <path d="M 1100 290 L 1320 430" />
          </g>
        </Stage>
        <Text x={560} y={450} w={600} size={64} weight={900} color={C.red} align="center" style={fadeUp(f, at(scene, 0, 0.3))}>out</Text>
        <Text x={1360} y={450} w={600} size={64} weight={900} color={C.primary} align="center" style={fadeUp(f, at(scene, 0, 0.45))}>in</Text>
        <Text x={960} y={640} w={1500} size={56} weight={800} color={C.violet} align="center" style={fadeUp(f, at(scene, 0, 0.7))}>then build up one number at a time</Text>
      </div>
      <div style={{ opacity: cardOut }}>
        <CountTable x0={x0} cw={cw} y={300} shows={shows} op={ease(f, at(scene, 1, 0.02), 10)} plus={range(8).map((k) => ({ k: k + 2, start: shows[k + 2], end: k < 7 ? shows[k + 3] : undefined }))} />
        <Text x={960} y={650} w={1500} size={56} weight={900} color={C.ink} align="center" style={fadeUp(f, at(scene, 1, 0.6))}>no-neighbor subsets of a row</Text>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  small: Small,
  split: Split,
  table: Table,
  tiles: Tiles,
  choose: Choose,
  sizes: Sizes,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): two rows of numbers, a banned neighbor pair, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['No', <span style={{ color: C.red }}>neighbors</span>, 'allowed!']}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <NumRow x0={70} y={180} pitch={135} s={116} count={5} from={1} pick={(n) => (n === 4 || n === 5 ? 1 : 0)} fs={68} />
      <Link x1={70 + 3 * 135} x2={70 + 4 * 135} y={180} s={116} />
      <NumRow x0={70} y={430} pitch={135} s={116} count={5} from={6} pick={(n) => (n === 7 || n === 9 ? 1 : 0)} fs={68} />
      <circle cx={590} cy={585} r={52} fill={C.violet} />
      <text x={590} y={590} fontFamily={NUNITO} fontWeight={900} fontSize={72} fill="#fff" textAnchor="middle" dominantBaseline="middle">?</text>
    </svg>
  </ThumbFrame>
);
