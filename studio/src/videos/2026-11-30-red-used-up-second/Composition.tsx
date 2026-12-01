import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, mulberry32, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Confetti, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-red-used-up-second';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const PUR = C.violet;
const GRN = C.green;

type Col = 'R' | 'W' | 'B';
const MC: Record<Col, string> = { R: '#ef4343', W: '#ffffff', B: '#3b82f6' };
const ROW_W: Col[] = 'B R W B W B R B W B R W'.split(' ') as Col[];
const ROW_B: Col[] = 'W R B W B R W B W R B B'.split(' ') as Col[];

const slotX = (k: number) => 300 + 120 * (k - 1);
const stripX = (j: number) => 660 + 90 * (j - 1);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const bump = (f: number, t: number, w = 8) => Math.max(0, 1 - Math.abs(f - t) / w);
const fr = (a: number | string, b: number | string) => T`\dfrac{${a}}{${b}}`;
const gc = (s: string) => T`\textcolor{#21c45d}{${s}}`;
/** slot k (1-based) -> strip index j (1-based) when colour `drop` is covered/removed */
const stripMap = (row: Col[], drop: Col) => {
  const m: Record<number, number> = {};
  let j = 0;
  row.forEach((c, i) => {
    if (c !== drop) m[i + 1] = ++j;
  });
  return m;
};

// ---------- svg pieces ----------
const Defs: React.FC = () => (
  <defs>
    <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="9" stroke="#5b6270" strokeWidth="3.5" />
    </pattern>
  </defs>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
    <Defs />
    {children}
  </svg>
);

const Marble: React.FC<{ x: number; y: number; c: Col; r?: number; o?: number; cover?: number; s?: number }> = ({ x, y, c, r = 30, o = 1, cover = 0, s = 1 }) => {
  if (o <= 0 || s <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g opacity={o * (1 - 0.85 * cover)}>
        <circle r={r} fill={MC[c]} stroke={c === 'W' ? '#9aa3ad' : 'rgba(0,0,0,0.16)'} strokeWidth={3} />
        <ellipse cx={-r * 0.32} cy={-r * 0.38} rx={r * 0.3} ry={r * 0.17} fill={c === 'W' ? '#dfe5ee' : '#ffffff'} opacity={c === 'W' ? 1 : 0.45} transform={`rotate(-30 ${-r * 0.32} ${-r * 0.38})`} />
      </g>
      {cover > 0 && <circle r={r} fill="url(#hatch)" opacity={cover * o} />}
    </g>
  );
};

const Ring: React.FC<{ x: number; y: number; r?: number; o?: number; dash?: boolean; color?: string; w?: number }> = ({ x, y, r = 41, o = 1, dash = true, color = PUR, w = 5 }) =>
  o > 0 ? <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash ? '12 8' : undefined} opacity={o} /> : null;

const SlotRow: React.FC<{
  row: Col[]; y?: number; o?: number; nums?: boolean;
  cover?: (k: number, c: Col) => number;
  pos?: (k: number) => [number, number] | null;
  glow?: (k: number) => number;
  appear?: (k: number) => number;
}> = ({ row, y = 330, o = 1, nums = true, cover, pos, glow, appear }) => (
  <g opacity={o}>
    {row.map((c, i) => {
      const k = i + 1;
      const p = pos?.(k) ?? [slotX(k), y];
      const ap = appear ? appear(k) : 1;
      const g = glow?.(k) ?? 0;
      return (
        <g key={k}>
          {nums && (
            <text x={slotX(k)} y={y + 60} fontSize={34} fontWeight={700} fill={C.muted} textAnchor="middle" dominantBaseline="central">
              {k}
            </text>
          )}
          {g > 0 && <circle cx={p[0]} cy={p[1]} r={45} fill="none" stroke={C.primary} strokeWidth={8} opacity={g} />}
          <Marble x={p[0]} y={p[1]} c={c} o={ap > 0 ? 1 : 0} s={ap > 0 ? Math.min(ap, 1.12) : 0} cover={cover?.(k, c) ?? 0} />
        </g>
      );
    })}
  </g>
);

type Fill = { c: Col; at: number; end?: number; q?: boolean; ghost?: number };
const Rank: React.FC<{ x: number; y: number; label: string; fills?: Fill[]; goal?: boolean; show?: number; end?: number; glow?: number }> = ({
  x, y, label, fills = [], goal = false, show = 0, end = INF, glow = 0,
}) => {
  const f = useCurrentFrameSafe();
  const o = ease(f, show, 12) * (1 - ease(f, end - 8, 8));
  if (o <= 0) return null;
  return (
    <g opacity={o} transform={`translate(${x} ${y})`}>
      {glow > 0 && <rect x={-147} y={-52} width={294} height={104} rx={52} fill="none" stroke={C.primary} strokeWidth={9} opacity={glow * 0.55} />}
      <rect x={-135} y={-40} width={270} height={80} rx={40} fill="#fff" stroke={goal ? C.primary : '#cfd5e1'} strokeWidth={goal ? 6 : 3} />
      <circle cx={-82} cy={0} r={26} fill="none" stroke="#cfd5e1" strokeWidth={3} strokeDasharray="6 6" />
      <text x={32} y={1} fontSize={38} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={C.ink}>
        {label}
      </text>
      {fills.map((fl, i) => {
        if (f < fl.at) return null;
        const p = Math.min(pop(f, fl.at), 1.15);
        const fade = (fl.end !== undefined ? 1 - ease(f, fl.end, 8) : 1) * (fl.ghost !== undefined ? 1 - 0.7 * ease(f, fl.ghost, 8) : 1);
        return (
          <g key={i} opacity={fade}>
            <Marble x={-82} y={-(1 - Math.min(p, 1)) * 44} c={fl.c} r={26} s={Math.max(p, 0.01)} />
            {fl.q && (
              <text x={-82} y={2} fontSize={36} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central" opacity={Math.min(p, 1)}>
                ?
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
};
function useCurrentFrameSafe() {
  return useCurrentFrame();
}

const OutTag: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (f < start) return null;
  return (
    <g transform={`translate(${x} ${y - 66}) scale(${Math.min(p, 1.1)})`}>
      <rect x={-40} y={-24} width={80} height={44} rx={12} fill="#2f3441" />
      <text y={-1} fontSize={32} fontWeight={800} fill="#fff" textAnchor="middle" dominantBaseline="central">out</text>
      <path d="M -9 20 L 0 32 L 9 20 Z" fill="#2f3441" />
    </g>
  );
};

type BM = { c: Col; x: number; y: number };
const makeBag = (counts: number[], rows: number[], seed: number): BM[] => {
  const cols: Col[] = [...range(counts[0]).map(() => 'R' as Col), ...range(counts[1]).map(() => 'W' as Col), ...range(counts[2]).map(() => 'B' as Col)];
  const rnd = mulberry32(seed);
  for (let i = cols.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [cols[i], cols[j]] = [cols[j], cols[i]];
  }
  const out: BM[] = [];
  let idx = 0;
  rows.forEach((n, r) => {
    for (let i = 0; i < n; i++) out.push({ c: cols[idx++], x: (i - (n - 1) / 2) * 80 + (rnd() - 0.5) * 14, y: -30 + 75 * r + (rnd() - 0.5) * 12 });
  });
  return out;
};
const BAG12 = makeBag([3, 4, 5], [4, 4, 4], 7);
const BAG10 = makeBag([2, 3, 5], [4, 3, 3], 11);
const bagPt = (cx: number, cy: number, s: number, m: BM): [number, number] => [cx + s * m.x, cy + s * m.y];

const Bag: React.FC<{ cx: number; cy: number; s: number; items: BM[]; vis?: (j: number) => number; o?: number }> = ({ cx, cy, s, items, vis, o = 1 }) => (
  <g transform={`translate(${cx} ${cy}) scale(${s})`} opacity={o}>
    <path d="M -90 -150 Q -60 -178 0 -168 Q 60 -178 90 -150 L 80 -120 Q 215 -60 205 70 Q 195 172 0 172 Q -195 172 -205 70 Q -215 -60 -80 -120 Z" fill="#e8c99a" stroke="#b08850" strokeWidth={6} />
    <path d="M -86 -120 Q 0 -98 86 -120" fill="none" stroke="#b08850" strokeWidth={11} strokeLinecap="round" />
    {items.map((m, j) => (
      <Marble key={j} x={m.x} y={m.y} c={m.c} r={27} o={vis ? vis(j) : 1} />
    ))}
  </g>
);

// ---------- html pieces ----------
const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; w?: number; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, w = 1300, weight = 800, align = 'center', children,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  if (o <= 0) return null;
  return (
    <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={align} style={{ opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: 'nowrap' }}>
      {children}
    </Text>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; soft?: boolean; ink?: string; children: React.ReactNode }> = ({
  x, y, start, end = INF, color = PUR, size = 40, center = false, soft = false, ink, children,
}) => {
  const f = useCurrentFrame();
  const p = Math.min(pop(f, start), 1.1);
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, 0) scale(${p})`, transformOrigin: center ? 'center' : 'left center', opacity: o, whiteSpace: 'nowrap', background: soft ? '#fff' : color, border: soft ? `4px solid ${color}` : 'none', color: soft ? ink ?? color : '#fff', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 62, color = C.ink, center = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqParts: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number; lastColor?: string }> = ({ x, y, parts, size = 62, center = true, end = INF, lastColor }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : C.ink} /> : t}
        </span>
      ))}
    </div>
  );
};

const Arr: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontSize: '1.35em', lineHeight: 0.8, margin: '0 6px' }}>{children}</span>;

const MarbleIcon: React.FC<{ c: Col; size?: number }> = ({ c, size = 44 }) => (
  <svg width={size} height={size} viewBox="-26 -26 52 52" style={{ verticalAlign: 'middle', margin: '0 4px' }}>
    <circle r={22} fill={MC[c]} stroke={c === 'W' ? '#9aa3ad' : 'rgba(0,0,0,0.16)'} strokeWidth={3} />
  </svg>
);

// ---------- question card ----------
const CHOICES = [fr(1, 4), fr(17, 56), fr(1, 3), fr(25, 56), fr(31, 56)];
const QuestionCard: React.FC<{ left: number; top: number; scale?: number; enter?: number; marks?: number[] }> = ({ left, top, scale = 1, enter = 0, marks = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  const p = ease(f, enter, 24);
  return (
    <div style={{ position: 'absolute', left, top, width: 1160, transform: `translateX(${(1 - p) * 900}px) scale(${scale})`, transformOrigin: 'top left', opacity: p, background: C.card, borderRadius: 28, padding: '30px 44px', fontSize: 44, lineHeight: 1.36, fontWeight: 600, boxShadow: '0 6px 24px rgba(30,40,80,0.09)' }}>
      A bag has <Mark on={marks[0]}>3 red, 4 white and 5 blue</Mark> marbles. <Mark on={marks[1]}>All 12 are drawn one at a time at random, without replacement.</Mark>{' '}
      <Mark on={marks[2]}>A color is used up when its last marble is drawn.</Mark> What is the probability that <Mark on={marks[3]}>red is the second color to be used up</Mark>?
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; scale?: number; start: number; pulse?: (i: number) => number; check?: number }> = ({ x, y, scale = 1, start, pulse, check }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, transform: `scale(${scale})`, transformOrigin: 'top left', opacity: ease(f, start, 12) }}>
      {CHOICES.map((c, i) => {
        const b = pulse ? pulse(i) : 0;
        const ck = check !== undefined && i === 1 ? ease(f, check, 8) : 0;
        return (
          <div key={i} style={{ transform: `scale(${1 + 0.14 * b})`, background: C.card, borderRadius: 18, padding: '10px 24px', fontSize: 44, fontWeight: 800, border: `5px solid ${ck > 0 ? GRN : b > 0.05 ? PUR : 'transparent'}`, boxShadow: `0 4px 14px rgba(30,40,80,${0.07 + 0.12 * b})` }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={54} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const mv = ease(f, L2, 22);
  const bx = lerp(960, 330, mv), by = lerp(320, 420, mv), bs = lerp(1, 0.6, mv);
  const barO = 1 - ease(f, L2, 10);
  const fillW = 800 * (25 / 56) * ease(f, 22, 70);
  return (
    <>
      <Svg>
        <Bag cx={bx} cy={by} s={bs} items={BAG12} />
        <g opacity={barO}>
          <rect x={560} y={735} width={800} height={42} rx={21} fill="#e3e6ee" />
          <rect x={560} y={735} width={Math.max(fillW, 0.01)} height={42} rx={21} fill={MC.R} />
          <line x1={960} y1={719} x2={960} y2={793} stroke={C.ink} strokeWidth={5} />
          <Marble x={512} y={756} c="R" r={28} />
        </g>
        <Rank x={660} y={590} label="1st out" show={L2 + 8} />
        <Rank x={960} y={590} label="2nd out" goal show={L2 + 12} fills={[{ c: 'R', at: L2 + 40, q: true }]} />
        <Rank x={1260} y={590} label="last out" show={L2 + 16} />
      </Svg>
      <QuestionCard left={700} top={130} enter={L2 + 6} />
      <Lbl x={960} y={603} start={4} end={L2} size={46} w={900}>P(red runs out first)</Lbl>
      <Lbl x={960} y={662} start={20} end={L2} size={42} w={200} color={C.muted}>1/2</Lbl>
      <Chip x={1215} y={658} start={at(scene, 0, 0.6)} end={L2} color={C.primary} size={36} center>less than half</Chip>
      <Chip x={960} y={510} start={10} end={L2 + 6} soft color={C.line} ink={C.ink} size={44} center>3 red · 4 white · 5 blue</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const hopI = BAG12.findIndex((m) => m.c === 'B');
  const hs = L(2, 0.2), hp = ease(f, hs, 34);
  const [hx, hy] = bagPt(330, 420, 0.6, BAG12[hopI]);
  const choiceT = [0.06, 0.17, 0.4, 0.51, 0.74].map((t) => L(5, t));
  return (
    <>
      <Svg>
        <Bag cx={330} cy={420} s={0.6} items={BAG12} vis={(j) => (j === hopI && f >= hs ? 0 : 1)} />
        {f >= hs && f < hs + 52 && <Marble x={lerp(hx, 600, hp)} y={lerp(hy, 380, hp) - 120 * Math.sin(Math.PI * hp)} c="B" o={1 - ease(f, hs + 36, 14)} />}
      </Svg>
      <Chip x={330} y={555} start={L(1, 0.45)} soft color={C.line} ink={C.ink} size={36} center>3 red · 4 white · 5 blue</Chip>
      <QuestionCard left={700} top={130} enter={-30} marks={[L(1, 0.5), L(2, 0.12), L(3, 0.1), L(4, 0.45)]} />
      <ChoiceRow x={700} y={600} start={L(5)} pulse={(i) => bump(f, choiceT[i], 9)} />
    </>
  );
};

// ---------- asked ----------
const FLY = (() => {
  const used = new Set<number>();
  return ROW_W.map((c) => {
    const i = BAG12.findIndex((m, j) => m.c === c && !used.has(j));
    used.add(i);
    return i;
  });
})();
const BAGA: [number, number, number] = [190, 660, 0.5];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const st = (k: number) => L(0, 0.08) + (k - 1) * 5;
  const mvb = 1 - ease(f, 0, 14);
  const bag: [number, number, number] = [lerp(BAGA[0], 330, mvb), lerp(BAGA[1], 420, mvb), lerp(BAGA[2], 0.6, mvb)];
  const posOf = (k: number): [number, number] | null => {
    const p = ease(f, st(k), 26);
    const [x0, y0] = bagPt(bag[0], bag[1], bag[2], BAG12[FLY[k - 1]]);
    return [lerp(x0, slotX(k), p), lerp(y0, 330, p) - 130 * Math.sin(Math.PI * p)];
  };
  const tagT = [0.15, 0.27, 0.39].map((t) => L(1, t));
  const fillT = [0.62, 0.76, 0.9].map((t) => L(1, t));
  const gl = bump(f, L(2, 0.4), 22) + 0.35 * ease(f, L(2, 0.2), 10);
  return (
    <>
      <Svg>
        <Bag cx={bag[0]} cy={bag[1]} s={bag[2]} items={BAG12} vis={(j) => (f >= st(FLY.indexOf(j) + 1) && FLY.indexOf(j) >= 0 ? 0 : 1)} />
        <SlotRow row={ROW_W} pos={posOf} appear={(k) => (f >= st(k) ? 1 : 0)} />
        <OutTag x={slotX(10)} y={330} start={tagT[0]} />
        <OutTag x={slotX(11)} y={330} start={tagT[1]} />
        <OutTag x={slotX(12)} y={330} start={tagT[2]} />
        <Rank x={660} y={520} label="1st out" show={L(1, 0.05)} fills={[{ c: 'B', at: fillT[0] }]} />
        <Rank x={960} y={520} label="2nd out" goal show={L(1, 0.05)} glow={Math.min(gl, 1)} fills={[{ c: 'R', at: fillT[1] }]} />
        <Rank x={1260} y={520} label="last out" show={L(1, 0.05)} fills={[{ c: 'W', at: fillT[2] }]} />
      </Svg>
      <Lbl x={760} y={185} start={L(0, 0.1)} size={40} w={800} color={C.muted} align="left">draw order →</Lbl>
      <Chip x={1500} y={150} start={L(1, 0.05)} soft color={C.muted} ink={C.muted} size={34} center>one possible order</Chip>
      <Lbl x={960} y={640} start={L(2, 0.25)} size={66} w={1200}>Goal: P(red is <span style={{ color: C.primary }}>2nd out</span>)</Lbl>
    </>
  );
};

// ---------- pause scenes ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard left={880} top={110} scale={0.8} enter={0} />
    <ChoiceRow x={880} y={520} scale={0.8} start={4} />
    <Countdown scene={scene} seconds={5} x={500} y={470} tick={TICK} />
  </>
);

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 900, top: 150, width: 900, background: C.card, borderRadius: 28, padding: '30px 44px', fontSize: 50, lineHeight: 1.38, fontWeight: 700, boxShadow: '0 6px 24px rgba(30,40,80,0.09)', ...fadeUp(f, 0) }}>
        A bag has 2 red, 3 white and 5 blue marbles, all drawn one at a time. What is the probability that red is the <span style={{ color: C.primary }}>second</span> color used up?
      </div>
      <Svg>
        <Bag cx={1020} cy={620} s={0.5} items={BAG10} />
        <Marble x={1250} y={640} c="R" />
        <Marble x={1330} y={640} c="W" />
        <Marble x={1410} y={640} c="B" />
      </Svg>
      <Countdown scene={scene} seconds={5} x={500} y={470} tick={TICK} />
    </>
  );
};

// ---------- sol1-last ----------
const Chip12: React.FC<{ y: number; c: Col; label: string; start: number; strike?: number }> = ({ y, c, label, start, strike }) => {
  const f = useCurrentFrame();
  const p = Math.min(pop(f, start), 1.1);
  if (f < start) return null;
  const st = strike !== undefined ? ease(f, strike, 12) : 0;
  return (
    <g transform={`translate(1480 ${y + 42}) scale(${p})`} opacity={1 - 0.55 * st}>
      <rect x={0} y={-42} width={340} height={84} rx={22} fill="#fff" stroke={st > 0 ? '#aeb4c0' : '#cfd5e1'} strokeWidth={4} />
      <Marble x={50} y={0} c={c} r={26} />
      <text x={235} y={2} fontSize={54} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central">{label}</text>
      {st > 0 && <line x1={150} y1={0} x2={150 + 170 * st} y2={0} stroke="#555c6b" strokeWidth={8} strokeLinecap="round" />}
    </g>
  );
};

const Sol1Last: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const sw = ease(f, 6, 60);
  const arrowO = ease(f, 4, 8) * (1 - ease(f, L(2), 10));
  const hx = lerp(1700, 270, sw);
  const t0 = L(2, 0.1);
  return (
    <>
      <Svg>
        <SlotRow row={ROW_W} glow={(k) => bump(f, t0 + 5 * (k - 1), 9) + (k === 12 ? 0.9 * ease(f, L(1, 0.05), 10) * (1 - ease(f, L(2), 8)) : 0)} />
        <Ring x={slotX(12)} y={330} o={ease(f, L(0, 0.3), 10)} />
        <g opacity={arrowO}>
          <line x1={1700} y1={445} x2={hx + 30} y2={445} stroke={PUR} strokeWidth={18} strokeLinecap="round" />
          <path d={`M ${hx + 50} 400 L ${hx - 10} 445 L ${hx + 50} 490 Z`} fill={PUR} />
        </g>
        <Rank x={660} y={540} label="1st out" show={L(1)} />
        <Rank x={960} y={540} label="2nd out" show={L(1)} />
        <Rank x={1260} y={540} label="last out" show={L(1)} fills={[{ c: 'W', at: L(1, 0.3) }]} />
        <Chip12 y={470} c="R" label="3/12" start={L(3, 0.28)} strike={L(4, 0.25)} />
        <Chip12 y={570} c="W" label="4/12" start={L(3, 0.52)} />
        <Chip12 y={670} c="B" label="5/12" start={L(3, 0.74)} />
      </Svg>
      <Lbl x={960} y={195} start={4} end={L(1)} size={58} color={PUR} w={900}>read from the END</Lbl>
      <Lbl x={960} y={645} start={L(1, 0.35)} end={L(2)} size={48} w={1400}>last marble's color = last color used up</Lbl>
      <Lbl x={960} y={645} start={L(2, 0.3)} end={L(3)} size={54} w={1400}>any marble: <span style={{ color: PUR }}>1 in 12</span> to be last</Lbl>
      <Lbl x={1650} y={772} start={L(4, 0.3)} size={38} color={C.red} w={400}>red last, not 2nd</Lbl>
    </>
  );
};

// ---------- sol1-white / sol1-blue ----------
const SWAPS: [number, number][] = [[0, 4], [2, 7], [1, 6], [4, 6], [2, 7]];
const shufflePos = (f: number, t0: number): [number, number][] => {
  const loc = range(8);
  const out: [number, number][] = [];
  const prog: Record<number, [number, number]> = {};
  for (let s = 0; s < SWAPS.length; s++) {
    const ts = t0 + s * 17;
    const [a, b] = SWAPS[s];
    const ia = loc.indexOf(a), ib = loc.indexOf(b);
    if (f >= ts + 14) {
      loc[ia] = b;
      loc[ib] = a;
      continue;
    }
    if (f > ts) {
      const p = ease(f, ts, 14);
      prog[ia] = [lerp(stripX(a + 1), stripX(b + 1), p), 560 - 42 * Math.sin(Math.PI * p)];
      prog[ib] = [lerp(stripX(b + 1), stripX(a + 1), p), 560 + 42 * Math.sin(Math.PI * p)];
    }
    break;
  }
  for (let id = 0; id < 8; id++) out.push(prog[id] ?? [stripX(loc[id] + 1), 560]);
  return out;
};

const JW = stripMap(ROW_W, 'W');
const JB = stripMap(ROW_B, 'B');

const Sol1White: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cov = L(0, 0.62);
  const slide = L(2, 0.15);
  const sh = L(4, 0.1);
  const sp = f >= sh ? shufflePos(f, sh) : null;
  const pos = (k: number): [number, number] | null => {
    const j = JW[k];
    if (!j || f < slide) return null;
    if (sp) return sp[j - 1];
    const p = ease(f, slide, 26);
    return [lerp(slotX(k), stripX(j), p), lerp(330, 560, p)];
  };
  const L6 = L(5);
  return (
    <>
      <Svg>
        <SlotRow row={ROW_W} cover={(k, c) => (c === 'W' ? ease(f, cov, 14) : 0)} pos={pos} />
        <Ring x={slotX(12)} y={330} />
        <Ring x={stripX(8)} y={560} o={ease(f, L(2, 0.55), 10)} />
      </Svg>
      <Chip x={1450} y={205} start={4} soft color={PUR} size={38} center>case 1: last = white</Chip>
      <Chip x={1700} y={132} start={8} color={PUR} size={44} center>4/12</Chip>
      <Lbl x={960} y={438} start={L(1, 0.2)} end={L6} size={50} w={1500}>red 2nd <Arr>⇔</Arr> red runs out <span style={{ color: PUR }}>after blue</span></Lbl>
      <Lbl x={stripX(8)} y={614} start={L(2, 0.6)} size={38} color={PUR} w={500}>latest of red &amp; blue</Lbl>
      <Lbl x={960} y={690} start={L(3, 0.15)} end={L(4)} size={44} w={1500} color={C.muted}>a white last marble doesn't change how red &amp; blue mix</Lbl>
      <Chip x={1455} y={516} start={L(4, 0.72)} color={C.primary} size={58}>3/8</Chip>
      <EqParts x={960} y={722} parts={[[fr(4, 12), L(5, 0.12)], [T`\times ${fr(3, 8)}`, L(5, 0.42)], [T`= ${fr(1, 8)}`, L(5, 0.76)]]} size={64} />
    </>
  );
};

const Sol1Blue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cov = L(0, 0.55);
  const slide = L(1, 0.18);
  const pos = (k: number): [number, number] | null => {
    const j = JB[k];
    if (!j || f < slide) return null;
    const p = ease(f, slide, 26);
    return [lerp(slotX(k), stripX(j), p), lerp(330, 560, p)];
  };
  return (
    <>
      <Svg>
        <SlotRow row={ROW_B} o={ease(f, 0, 12)} cover={(k, c) => (c === 'B' ? ease(f, cov, 14) : 0)} pos={pos} />
        <Ring x={slotX(12)} y={330} />
        <Ring x={stripX(7)} y={560} o={ease(f, L(1, 0.5), 10)} />
      </Svg>
      <Chip x={1450} y={205} start={4} soft color={PUR} size={38} center>case 2: last = blue</Chip>
      <Chip x={1700} y={132} start={8} color={PUR} size={44} center>5/12</Chip>
      <Lbl x={stripX(7)} y={614} start={L(1, 0.55)} size={38} color={PUR} w={500}>latest of red &amp; white</Lbl>
      <Chip x={1375} y={516} start={L(1, 0.55)} color={C.primary} size={58}>3/7</Chip>
      <EqParts x={960} y={722} parts={[[fr(5, 12), L(2, 0.12)], [T`\times ${fr(3, 7)}`, L(2, 0.42)], [T`= ${fr(5, 28)}`, L(2, 0.76)]]} size={64} />
    </>
  );
};

// ---------- sol1-sum ----------
const CaseCard: React.FC<{ x: number; label: string; tex: string; start: number }> = ({ x, label, tex, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: 120, width: 620, height: 176, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, background: C.card, border: `5px solid ${C.primary}`, borderRadius: 26, ...fadeUp(f, start) }}>
      <span style={{ fontSize: 42, fontWeight: 800 }}>{label}</span>
      <Tex tex={tex} size={58} />
    </div>
  );
};

const Sol1Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = L(2, 0.88);
  const done = f >= L(2, 0.06);
  return (
    <>
      <CaseCard x={280} label="last = white:" tex={fr(1, 8)} start={4} />
      <CaseCard x={1020} label="last = blue:" tex={fr(5, 28)} start={10} />
      <Eq x={590} y={330} start={L(0, 0.3)} tex={T`${fr(1, 8)} = ${fr(7, 56)}`} size={60} />
      <Eq x={1330} y={330} start={L(0, 0.62)} tex={T`${fr(5, 28)} = ${fr(10, 56)}`} size={60} />
      <EqParts x={960} y={520} size={64} parts={[[fr(7, 56), L(1, 0.04)], [T`+ ${fr(10, 56)}`, L(1, 0.4)], [done ? T`= ${gc(fr(17, 56))}` : T`= \,?`, done ? L(2, 0.06) : L(1, 0.76)]]} />
      <div style={{ position: 'absolute', left: 280, top: 730, width: 620, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted, opacity: 0.55 * ease(f, L(0, 0.8), 12), textDecoration: 'line-through' }}>last = red: red is last, not 2nd</div>
      {f >= end && <Check x={1000} y={730} start={end}>Choice B</Check>}
      <Answer x={1640} y={560} value="B" start={end} chime={CHIME} />
    </>
  );
};

// ---------- sol2-split ----------
const SY = 400;
const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const arr = [0.3, 0.55, 0.8].map((t) => L(0, t));
  const xs = [660, 960, 1260];
  // hopper position: sits at pill 1 from arr[0], hops to pill 2 then 3
  let hx = xs[0] - 82, hy = SY;
  if (f >= arr[1]) {
    const p = ease(f, arr[1], 14);
    hx = lerp(xs[0], xs[1], p) - 82; hy = SY - 70 * Math.sin(Math.PI * p);
    if (f >= arr[2]) {
      const q = ease(f, arr[2], 14);
      hx = lerp(xs[1], xs[2], q) - 82; hy = SY - 70 * Math.sin(Math.PI * q);
    }
  }
  const hopO = f >= arr[0] ? 1 : 0;
  return (
    <>
      <Svg>
        <Rank x={660} y={SY} label="1st out" show={4} fills={[{ c: 'R', at: arr[0], ghost: arr[1] }]} />
        <Rank x={960} y={SY} label="2nd out" goal show={4} fills={[{ c: 'R', at: arr[1], ghost: arr[2] }]} />
        <Rank x={1260} y={SY} label="last out" show={4} fills={[{ c: 'R', at: arr[2] }]} />
        {f >= L(2) && (
          <g opacity={ease(f, L(2), 10)}>
            {range(12).map((i) => (
              <circle key={i} cx={672 + 48 * i} cy={215} r={18} fill={i === 11 ? MC.R : '#dfe3ec'} stroke={i === 11 ? 'rgba(0,0,0,0.16)' : '#c3c9d6'} strokeWidth={3} />
            ))}
            <Ring x={672 + 48 * 11} y={215} r={27} w={4} />
          </g>
        )}
        {hopO > 0 && f < arr[2] + 18 && f >= arr[0] && <g opacity={f < arr[1] ? 0 : 1}><Marble x={hx} y={hy} c="R" r={26} /></g>}
      </Svg>
      <EqParts x={960} y={480} size={58} parts={[
        [<span key="a">P(<MarbleIcon c="R" />1st)</span>, L(1, 0.02)],
        [<span key="b">+ P(<MarbleIcon c="R" />2nd)</span>, L(1, 0.08)],
        [<span key="c">+ P(<MarbleIcon c="R" />last)</span>, L(1, 0.14)],
        [T`= 1`, L(1, 0.5)],
      ]} />
      <EqParts x={1180} y={590} size={64} parts={[[T`P(\text{last}) =`, L(2, 0.1)], [fr(3, 12), L(2, 0.42)], [T`= ${fr(14, 56)}`, L(2, 0.72)]]} />
      <Lbl x={960} y={240} start={L(2, 0.1)} size={34} color={C.muted} w={600} weight={700}>last marble is red</Lbl>
    </>
  );
};

// ---------- sol2-first ----------
const First: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rowsEnd = L(5);
  const Tag: React.FC<{ s: number; e: number; y: number; children: React.ReactNode }> = ({ s, e, y, children }) => (
    <Chip x={1000} y={y} start={s} end={e} soft color={PUR} size={36}>{children}</Chip>
  );
  return (
    <>
      <Svg>
        <Rank x={660} y={190} label="1st out" show={0} fills={[{ c: 'R', at: L(0, 0.3) }]} />
        <Rank x={960} y={190} label="2nd out" goal show={0} fills={[{ c: 'R', at: L(5, 0.3), q: f < L(6, 0.1) }]} />
        <Rank x={1260} y={190} label="last out" show={0} />
      </Svg>
      <Lbl x={960} y={310} start={L(0, 0.35)} end={L(1)} size={52} w={1700}>red 1st out <Arr>⇔</Arr> white and blue <span style={{ color: PUR }}>both outlast</span> red</Lbl>
      <Lbl x={660} y={238} start={L(4, 0.7)} size={46} w={300} color={C.ink}>25/56</Lbl>
      <Lbl x={1260} y={238} start={L(5, 0.05)} size={46} w={300} color={C.ink}>14/56</Lbl>
      <Lbl x={960} y={238} start={L(6, 0.35)} size={46} w={300} color={GRN}>17/56</Lbl>
      <EqParts x={160} y={300} center={false} end={rowsEnd} parts={[[T`${fr(4, 12)} \times ${fr(5, 8)}`, L(1, 0.3)], [T`= ${fr(5, 24)}`, L(1, 0.85)]]} size={52} />
      <Tag s={L(1, 0.15)} e={rowsEnd} y={345}>last = white, blue outlasts red</Tag>
      <EqParts x={160} y={452} center={false} end={rowsEnd} parts={[[T`${fr(5, 12)} \times ${fr(4, 7)}`, L(2, 0.3)], [T`= ${fr(5, 21)}`, L(2, 0.85)]]} size={52} />
      <Tag s={L(2, 0.15)} e={rowsEnd} y={490}>last = blue, white outlasts red</Tag>
      <EqParts x={160} y={604} center={false} end={rowsEnd} parts={[[T`${fr(35, 168)} + ${fr(40, 168)}`, L(3, 0.35)], [T`= ${fr(75, 168)}`, L(3, 0.75)], [T`= ${fr(25, 56)}`, L(4, 0.55)]]} size={52} />
      <Eq x={960} y={320} start={L(5, 0.15)} end={L(6)} tex={T`${fr('56 - 25 - 14', 56)}`} size={72} />
      <EqParts x={560} y={380} center={false} parts={[[T`${fr('56 - 25 - 14', 56)}`, L(6, 0.02)], [T`= ${gc(fr(17, 56))}`, L(6, 0.2)]]} size={66} end={L(7)} />
      {f >= L(6, 0.6) && <Check x={560} y={580} start={L(6, 0.6)}>same as Solution 1</Check>}
      <TipCard start={L(7, 0.1)} />
    </>
  );
};

const TipCard: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 360, top: 650, width: 1200, background: C.card, borderRadius: 28, border: `5px solid ${C.primary}`, padding: '22px 40px', fontSize: 48, fontWeight: 800, textAlign: 'center', lineHeight: 1.3, ...fadeUp(f, start) }}>
      Middle place hard? Find <span style={{ color: C.primary }}>first + last</span>, subtract from 1.
    </div>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; h: number; start: number; letter: string; children: React.ReactNode }> = ({ y, h, start, letter, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 620, top: y, width: 1240, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 28, padding: '0 36px', background: C.card, border: `6px solid ${C.red}`, borderRadius: 26, ...fadeUp(f, start) }}>
      <div style={{ background: C.red, color: '#fff', borderRadius: 14, width: 62, height: 62, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900, flex: 'none' }}>{letter}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const txt: React.CSSProperties = { fontSize: 46, fontWeight: 800, whiteSpace: 'nowrap' };
  return (
    <>
      <Svg>
        <Rank x={300} y={260} label="1st out" show={0} fills={[{ c: 'R', at: L(1, 0.1), end: L(2) }]} />
        <Rank x={300} y={380} label="2nd out" goal show={0} fills={[{ c: 'R', at: L(2, 0.1), end: L(3) }]} />
        <Rank x={300} y={500} label="last out" show={0} fills={[{ c: 'R', at: L(0, 0.1), end: L(1) }, { c: 'R', at: L(2, 0.1), end: L(3) }]} />
        {[260, 380, 500].map((y, i) => (
          <g key={i} opacity={ease(f, L(3, 0.2) + i * 6, 8)}>
            <rect x={450} y={y - 26} width={124} height={52} rx={26} fill={PUR} />
            <text x={512} y={y + 1} fontSize={36} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">1/3?</text>
          </g>
        ))}
      </Svg>
      <TrapCard y={125} h={104} start={L(0, 0.04)} letter="A"><Tex tex={'{1}/{4}'} size={56} /><span style={txt}>= P(red LAST)</span></TrapCard>
      <TrapCard y={245} h={104} start={L(1, 0.04)} letter="D"><Tex tex={'{25}/{56}'} size={56} /><span style={txt}>= P(red FIRST)</span></TrapCard>
      <TrapCard y={365} h={170} start={L(2, 0.04)} letter="E">
        <div>
          <Tex tex={T`{31}/{56} = {17}/{56} + {14}/{56}`} size={56} />
          <div style={txt}>= P(red 2nd) + P(red last)</div>
        </div>
      </TrapCard>
      <TrapCard y={551} h={104} start={L(3, 0.04)} letter="C"><Tex tex={'{1}/{3}'} size={56} /><span style={txt}>← if all 3 places were equally likely</span></TrapCard>
      <TrapCard y={671} h={104} start={L(4, 0.4)} letter="C"><Tex tex={T`\text{Blue last: } {5}/{12}\text{, not } \cancel{{4}/{12}}`} size={56} /></TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const L2 = L(1);
  const mv = ease(f, L2, 22);
  return (
    <>
      <Svg>
        <Bag cx={lerp(960, 330, mv)} cy={lerp(360, 420, mv)} s={lerp(1, 0.6, mv)} items={BAG10} />
        <Rank x={660} y={590} label="1st out" show={L2 + 8} />
        <Rank x={960} y={590} label="2nd out" goal show={L2 + 12} fills={[{ c: 'R', at: L2 + 36, q: true }]} />
        <Rank x={1260} y={590} label="last out" show={L2 + 16} />
      </Svg>
      <Chip x={960} y={555} start={L(0, 0.45)} end={L2 + 6} soft color={C.line} ink={C.ink} size={44} center>2 red · 3 white · 5 blue</Chip>
      <Lbl x={960} y={650} start={L2 + 50} size={60} w={1300}>P(red is <span style={{ color: C.primary }}>2nd out</span>) = ?</Lbl>
    </>
  );
};

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = L(4, 0.5);
  const fin = f >= end;
  return (
    <>
      <Chip x={160} y={190} start={L(0, 0.05)} soft color={PUR} size={38}>last = white</Chip>
      <EqParts x={520} y={150} center={false} size={56} parts={[[fr(3, 10), L(0, 0.3)], [T`\times ${fr(2, 7)}`, L(0, 0.7)], [T`= ${fr(6, 70)}`, L(1, 0.6)]]} />
      <Chip x={940} y={195} start={L(0, 0.72)} color={PUR} size={34}>factor: red outlasts blue</Chip>
      <Chip x={160} y={400} start={L(2, 0.04)} soft color={PUR} size={38}>last = blue</Chip>
      <EqParts x={520} y={350} center={false} size={56} parts={[[fr(5, 10), L(2, 0.2)], [T`\times ${fr(2, 5)}`, L(2, 0.5)], [T`= ${fr(14, 70)}`, L(2, 0.82)]]} />
      <Chip x={940} y={395} start={L(2, 0.52)} color={PUR} size={34}>factor: red outlasts white</Chip>
      <EqParts x={960} y={560} size={60} parts={[[fr(6, 70), L(3, 0.1)], [T`+ ${fr(14, 70)}`, L(3, 0.3)], [T`= ${fr(20, 70)}`, L(3, 0.62)], [fin ? T`= ${gc(fr(2, 7))}` : T`= \,?`, fin ? end : L(3, 0.85)]]} />
      <Confetti x={1500} y={640} start={end} seed={5} />
      <Sequence from={end} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const sw = ease(f, L(0, 0.3), 50);
  const hx = lerp(1700, 270, sw);
  const arrowO = ease(f, L(0, 0.25), 8) * (1 - ease(f, L(1, 0.05), 10));
  const cov = L(1, 0.55);
  return (
    <>
      <Svg>
        <SlotRow row={ROW_W} cover={(k, c) => (c === 'W' ? ease(f, cov, 14) : 0)} glow={() => 0} />
        <Ring x={slotX(12)} y={330} o={ease(f, L(1, 0.1), 10)} />
        <Ring x={slotX(11)} y={330} o={ease(f, L(1, 0.8), 10)} />
        <g opacity={arrowO}>
          <line x1={1700} y1={445} x2={hx + 30} y2={445} stroke={PUR} strokeWidth={18} strokeLinecap="round" />
          <path d={`M ${hx + 50} 400 L ${hx - 10} 445 L ${hx + 50} 490 Z`} fill={PUR} />
        </g>
        <Rank x={660} y={560} label="1st out" show={L(1)} />
        <Rank x={960} y={560} label="2nd out" goal show={L(1)} fills={[{ c: 'R', at: L(1, 0.9) }]} />
        <Rank x={1260} y={560} label="last out" show={L(1)} fills={[{ c: 'W', at: L(1, 0.3) }]} />
      </Svg>
      <Lbl x={960} y={185} start={4} size={70} w={1400} weight={900}>Read the order <span style={{ color: PUR }}>backward</span></Lbl>
      <Lbl x={960} y={655} start={L(1, 0.4)} size={46} w={1500} color={C.muted}>cover it, then look again</Lbl>
      <SignOff start={L(2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-last': Sol1Last,
  'sol1-white': Sol1White,
  'sol1-blue': Sol1Blue,
  'sol1-sum': Sol1Sum,
  'sol2-split': Split,
  'sol2-first': First,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): one row of 12 marbles, a purple arrow back from the last one, and the three ranks with a red "?" in 2nd.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Peek at', <span key="b">the <span style={{ color: C.primary }}>END</span></span>]}>
    <svg width={1280} height={720} style={{ position: 'absolute', left: 0, top: 0 }}>
      <Defs />
      {ROW_W.map((c, i) => (
        <Marble key={i} x={612 + 54 * i} y={330} c={c} r={25} />
      ))}
      <Ring x={612 + 54 * 11} y={330} r={34} w={6} />
      <path d="M 1226 282 C 1190 140 800 120 664 262" fill="none" stroke={PUR} strokeWidth={14} strokeLinecap="round" />
      <path d="M 640 296 L 640 238 L 700 262 Z" fill={PUR} transform="rotate(-8 660 262)" />
      {[['1st', 705], ['2nd', 910], ['last', 1115]].map(([t, x], i) => (
        <g key={t} transform={`translate(${x} 500)`}>
          <rect x={-100} y={-48} width={200} height={96} rx={48} fill="#fff" stroke={i === 1 ? C.primary : '#cfd5e1'} strokeWidth={i === 1 ? 8 : 4} />
          {i === 1 ? <Marble x={-48} y={0} c="R" r={30} /> : <circle cx={-48} cy={0} r={30} fill="none" stroke="#cfd5e1" strokeWidth={4} strokeDasharray="8 8" />}
          {i === 1 && <text x={-48} y={2} fontSize={44} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">?</text>}
          <text x={26} y={2} fontSize={42} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central">{t}</text>
        </g>
      ))}
      <text x={910} y={595} fontSize={40} fontWeight={800} fill={C.muted} textAnchor="middle" dominantBaseline="central">out</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
